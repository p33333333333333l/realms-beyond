"""Build both packs with their locked compatibility fixes included."""

import argparse
from collections import Counter
from io import BytesIO
import json
import os
from pathlib import Path
import re
import stat
import struct
import subprocess
import sys
import tempfile
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo
import zlib

if __package__:
    from .install_server import (INSTALL_IF_MISSING, TERRAIN_PRESET, check_terrain_preset,
                                 check_hashes, fetch_mods, hash_stream, mod_hashes, override_sources, publish_files)
    from .i18n_fallback import add_client_i18n_fallback, language_files, resource_json, write_resource_entry
else:
    from install_server import (INSTALL_IF_MISSING, TERRAIN_PRESET, check_terrain_preset,
                                check_hashes, fetch_mods, hash_stream, mod_hashes, override_sources, publish_files)
    from i18n_fallback import add_client_i18n_fallback, language_files, resource_json, write_resource_entry


ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"
CACHE = ROOT / ".release-cache"
SLUG = "realms-beyond"
NAME = "未至之境 Realms Beyond"
SERVER_PRESET = TERRAIN_PRESET.as_posix()
SHARED_CONFIGS = (
    "config/CSC/config.toml",
    "config/createfastschematiccannon-common.toml",
    "config/create-stuff-additions.toml",
    "config/curios-server.toml",
    "config/fight_club.toml",
    "config/itemphysic.json",
    "config/millager.json",
    "config/moogs_structures.json",
    "config/promaid-common.toml",
    "config/quark-common.toml",
    "config/sprintify-common.toml",
    "config/tlm_agent_tweaks-common.toml",
)
SHARED_SCRIPTS = (
    "kubejs/server_scripts/starter_house.js",
    "kubejs/server_scripts/country_roads.js",
    "kubejs/server_scripts/ltab_functions.js",
    "kubejs/startup_scripts/ltab_mills.js",
    "kubejs/server_scripts/field_guide.js",
    "kubejs/startup_scripts/field_events.js",
    "kubejs/server_scripts/recipe_conflicts.js",
    "kubejs/server_scripts/kaleidoscope_compat.js",
    "kubejs/startup_scripts/wither_drops.js",
    "kubejs/startup_scripts/satchel_return.js",
    "kubejs/startup_scripts/alterna_return.js",
    "kubejs/startup_scripts/maid_friendly_fire.js",
    "kubejs/startup_scripts/backrooms_loot.js",
)
# Shared files kept once under overrides/server/ and copied into the client .mrpack at build time.
CLIENT_SHARED_FROM_SERVER = (
    (SERVER_PRESET, f"datapacks/{Path(SERVER_PRESET).name}"),
    *((path, f"configureddefaults/{path}") for path in SHARED_CONFIGS),
    *((path, path) for path in SHARED_SCRIPTS),
    ("kubejs/data", "kubejs/data"),
)
REQUIRED_OVERRIDES = {
    "client": ("configureddefaults/config/infiniterailways-common.toml", "kubejs/client_scripts/field_guide.js",
               "kubejs/client_scripts/field_ponder.js"),
    "server": ("config/infiniterailways-common.toml", SERVER_PRESET, "config/DistantHorizons.toml",
               "kubejs/data/wanzi/advancement/discovery/root.json",
               "kubejs/data/wanzi/structure/resin_camp.nbt",
               "kubejs/data/wanzi/recipe/matrix_enchanter.json",
               "kubejs/data/minecraft/tags/worldgen/structure/village.json",
               "kubejs/data/easymagic/tags/block/unaltered_enchanting_tables.json",
               *SHARED_CONFIGS, "config/vouch/vouch.toml", *SHARED_SCRIPTS),
}
SIDE_NAMES = {"client": "仅客户端", "server": "仅服务端", "both": "双端"}


def git(*args):
    return subprocess.check_output(["git", *args], cwd=ROOT, text=True).strip()


def release_version():
    ref_type = os.environ.get("GITHUB_REF_TYPE")
    tags = [] if ref_type else git("tag", "--points-at", "HEAD", "--list", "v*").splitlines()
    if ref_type == "tag":
        version = os.environ.get("GITHUB_REF_NAME")
        if not version:
            raise ValueError("Set GITHUB_REF_NAME to the tag name when GITHUB_REF_TYPE=tag")
    elif tags:
        version = tags[0]
    else:
        # The release cleanup matches seven digits; Git's %h varies with core.abbrev and repo size.
        day, commit = git("show", "-s", "--format=%cd-%H", "--date=format:%Y%m%d", "HEAD").split("-")
        version = f"{day}-{commit[:7]}"
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*", version):
        raise ValueError(f"Git version is not usable in an asset filename: {version!r}")
    return version


def add_override_tree(archive, source, prefix):
    if not source.exists() or source.is_symlink() or source.resolve() != source:
        raise ValueError(f"missing or symlinked override: {source.relative_to(ROOT)}")
    paths = sorted(override_sources(source)) if source.is_dir() else [source]
    written = {name.casefold() for name in archive.namelist()}
    for path in paths:
        if not stat.S_ISREG(path.lstat().st_mode) or path.suffix.lower() == ".jar":
            raise ValueError(f"cannot include override {path.relative_to(ROOT)}")
        target = prefix if path == source else f"{prefix}/{path.relative_to(source).as_posix()}"
        if target.casefold() in written:
            raise ValueError(f"duplicate override: {target}")
        archive.write(path, target)
        written.add(target.casefold())


def add_overrides(archive, side, prefix):
    root = ROOT / "overrides" / side
    if not root.is_dir() or root.resolve() != root:
        raise ValueError(f"missing or symlinked overrides/{side}")
    add_override_tree(archive, root, prefix)


def check_install_paths(archive, side, locked):
    # Overrides and locked downloads share one filesystem after installation.
    prefix = "overrides/" if side == "client" else "overrides/server/"
    files = {name.casefold(): name for name in archive.namelist() if name.startswith(prefix)}
    for path in locked:
        target = prefix + path
        key = target.casefold()
        if key in files:
            raise ValueError(f"override conflicts with locked {side} file: {files[key]}")
        files[key] = target
    for key, name in files.items():
        parent = key.rpartition("/")[0]
        while parent:
            if parent in files:
                raise ValueError(f"{side} file {files[parent]} is also a directory for {name}")
            parent = parent.rpartition("/")[0]


def check_required_overrides():
    for side, paths in REQUIRED_OVERRIDES.items():
        for relative in paths:
            source = Path("overrides") / side / relative
            error = f"expected a regular {side} override file: {source.as_posix()}"
            parent = ROOT
            try:
                for component in source.parts[:-1]:
                    parent /= component
                    if not stat.S_ISDIR(parent.lstat().st_mode):
                        raise ValueError(error)
                if not stat.S_ISREG((ROOT / source).lstat().st_mode):
                    raise ValueError(error)
            except FileNotFoundError as exc:
                raise ValueError(error) from exc
    check_terrain_preset(ROOT / "overrides/server" / TERRAIN_PRESET)


def add_client_translations(archive, root):
    if not root.is_dir() or root.resolve() != root.absolute():
        raise ValueError(f"missing or symlinked translation directory: {root}")
    languages = language_files(root / "assets")
    if not languages:
        raise ValueError(f"missing client translations in {root}")
    written = {name.casefold() for name in archive.namelist()}
    for path in [*languages, root / "CREDITS.md"]:
        relative = path.relative_to(root)
        if path.resolve() != path or not path.is_file():
            raise ValueError(f"missing or symlinked translation file: {relative}")
        if path.name == "CREDITS.md":
            name = "zh_cn-CREDITS.md"
            content = path.read_bytes()
        else:
            name = relative.as_posix()
            data = json.loads(path.read_text(encoding="utf-8"))
            if not isinstance(data, dict) or any(not isinstance(value, str) for value in data.values()):
                raise ValueError(f"{relative}: expected a JSON object of string values")
            content = resource_json(data)
        target = f"overrides/kubejs/{name}"
        if target.casefold() in written:
            raise ValueError(f"duplicate client resource: {target}")
        write_resource_entry(archive, target, content)
        written.add(target.casefold())


def guide_atlas_png():
    # 224×32 coastal railway above a strip of 16×16 guide controls.
    palette, *rows = Path(__file__).with_name('guide_atlas.txt').read_text(encoding='ascii').splitlines()
    if len(rows) != 48 or any(len(row) != 224 for row in rows):
        raise ValueError('expected a 224x48 guide atlas')
    return pixel_art_png(rows, dict(pair.split(':') for pair in palette.split()), 6)


def profet_sidebar_png():
    # Profet draws 已安装 at 11–13 px. Downsampling 16px Unifont drops whole strokes.
    rows = (
        '........... .....#..... ...#...#...',
        '.#########. .#########. .#.#.#####.',
        '.........#. .#.......#. ..##...#...',
        '.#.......#. ....#...... .#.#..###..',
        '.#########. ....#...... #..#.#.....',
        '.#......... ########### ###########',
        '.#......... ...#...#... ....#.#....',
        '.#......... ..###..#... ..##...#.#.',
        '.#........# .....##.... ##.#....#..',
        '.#........# ...##..##.. ...#.##..#.',
        '..########. .##......#. ...##.....#',
    )

    return pixel_art_png([row.replace(' ', '') for row in rows], {'.': '0000', '#': 'ffff'}, 4)


def nether_scrap_png():
    # Original 16px sherd with a glazed rim and a chipped lower edge.
    rows = (
        '................',
        '.........####...',
        '......###hhhm#..',
        '...###hhhmrrd#..',
        '..#hhhmrrd##d#..',
        '..#mrrd##mrr#...',
        '..#d##mrrgdr#...',
        '...#mrgdggrrd#..',
        '...#mrrgdrd##...',
        '...#rrgdrd#.....',
        '....#rrrd#......',
        '....#mrd#.......',
        '.....#rd#.......',
        '......#d#.......',
        '.......#........',
        '................',
    )
    return pixel_art_png(rows, {'.': '00000000', '#': '2d1723ff', 'd': '56202cff', 'r': '873036ff',
                                'm': 'bf4939ff', 'h': 'ec7751ff', 'g': 'ffb454ff'}, 6)


def pixel_art_png(rows, palette, color_type):
    def chunk(kind, data):
        return struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))

    # PNG color types 4 (gray + alpha) and 6 (RGBA); no scanline filters.
    header = struct.pack('>IIBBBBB', len(rows[0]), len(rows), 8, color_type, 0, 0, 0)
    pixels = b''.join(b'\0' + bytes.fromhex(''.join(palette[c] for c in row)) for row in rows)
    return (b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', header) + chunk(b'IDAT', zlib.compress(pixels))
            + chunk(b'IEND', b''))


def add_pack_profiles(archive):
    # Derive each preset from the actual first-run selection, lowest priority first.
    options = archive.read('overrides/configureddefaults/options.txt').decode().splitlines()
    packs = json.loads(next(line.split(':', 1)[1] for line in options if line.startswith('resourcePacks:')))
    light = [p for p in packs if not p.startswith(('file/Vanilla_Ultra_', 'file/Create_Ultra_'))]
    spbr = packs.copy()
    index = spbr.index('file/Vanilla_Ultra_0.9.zip')
    spbr[index:index + 1] = ['file/SPBR_Legacy-261218.zip', 'file/SPBR-GlowingOre.zip',
                             'file/SPBR-Kaleidoscope Cookery1.1.0.zip']
    base = 'overrides/configureddefaults/config/packed_packs/profiles/resourcepacks/'
    for key, selected, title, description in (
        ('default', packs, '未至之境 · 默认', '恢复整合包的资源包顺序，含原版和机械动力的 PBR 材质。'),
        ('light', light, '未至之境 · 轻材质', '去掉两套 Ultra 材质，保留汉化、手持动画和状态图标。光影需在视频设置里单独关闭。'),
        ('spbr', spbr, '未至之境 · SPBR', '换用 SPBR 原版材质，开启发光矿石和森罗厨房材质，保留机械动力的 Create Ultra。'),
    ):
        target = f'{base}realms-beyond-{key}.profile.json'
        if target.casefold() in {name.casefold() for name in archive.namelist()}:
            raise ValueError(f'duplicate profile: {target}')
        # Packed Packs stores the visible, highest-priority-first list. Options stores the reverse.
        profile = dict(name=title, description=description, locked=True, packIds=selected[::-1])
        write_resource_entry(archive, target, resource_json(profile))


def wither_overrides(entries, artifact):
    if __package__:
        from . import wither_text, withers_wrath
    else:
        import wither_text, withers_wrath

    for entry in entries:
        source = entry['source'] or {}
        if source.get('project_id') != 'qqIrLnDt':
            continue
        if source.get('version_id') != 'frzQvaZN' or entry['side'] != 'both':
            raise ValueError("Review Wither's Wrath rules and translations for the new version")
        with ZipFile(artifact(entry)) as jar:
            original = {name: jar.read(name).decode() for name in jar.namelist()
                        if re.fullmatch(r'data/wither/[a-z0-9_/-][a-z0-9_./-]*\.(?:mcfunction|json)', name)
                        and '..' not in name}
        files = original.copy()
        withers_wrath.patch_rules(files)
        wither_text.translate(files)
        return {name: text.encode() for name, text in files.items() if text != original[name]}
    return {}


def tower_overrides(entries, artifact):
    changes = {}
    for entry in entries:
        source = entry['source'] or {}
        if source.get('project_id') != '54eqfZSC':
            continue
        if source.get('version_id') != 'gmNDu7iI' or entry['side'] != 'both':
            raise ValueError('Review Towers of the Wild Modded advancement conditions')
        with ZipFile(artifact(entry)) as jar:
            for kind in ('regular', 'jungle', 'ice', 'derelict', 'derelict_grass'):
                name = f'data/totw_modded/advancement/{kind}_tower.json'
                advancement = json.loads(jar.read(name))
                location = advancement['criteria'][kind]['conditions']['player']['location']
                if location != {'structure': f'totw_modded:{kind}'}:
                    raise ValueError(f'Unexpected structure condition in {name}')
                # 1.21.1 silently discards the singular field, leaving no location check.
                location['structures'] = location.pop('structure')
                changes[name] = resource_json(advancement)
    return changes


def nether_loot_overrides(entries, artifact):
    # Entity loot contexts have an attacker, but no mining tool. Keep the three
    # independent bonus rolls and check Looting on the attacker's main hand.
    changes = {}
    for entry in entries:
        source = entry['source'] or {}
        if source.get('project_id') != 'O4YuhMsI':
            continue
        if source.get('version_id') != 'Xk6e2JID' or entry['side'] != 'both':
            raise ValueError('Review Kaleidoscope Nether looting conditions')
        with ZipFile(artifact(entry)) as jar:
            for mob in ('blaze', 'hoglin'):
                name = f'data/kaleidoscope_nether/loot_table/{mob}.json'
                table = json.loads(jar.read(name))
                for level, pool in enumerate(table['pools'][-3:], 1):
                    enchantments = [{'enchantments': 'minecraft:looting', 'levels': {'min': level}}]
                    if pool['conditions'][1] != {'condition': 'minecraft:match_tool',
                                                 'predicate': {'enchantments': enchantments}}:
                        raise ValueError(f'Unexpected looting condition in {name}')
                    weapon = {'predicates': {'minecraft:enchantments': enchantments}}
                    pool['conditions'][1] = {'condition': 'minecraft:entity_properties', 'entity': 'attacker',
                                             'predicate': {'equipment': {'mainhand': weapon}}}
                changes[name] = resource_json(table)
    return changes


def undamageable_loot(loot):
    # In 2.2.3 an omitted damage field inherits the group roll. Explicit null
    # opts just that item out. These registered stacks have max damage zero.
    items = {'minecraft:' + item for item in (
        'andesite barrel bone bowl bucket chiseled_sandstone clay_ball cobblestone cobblestone_slab cod '
        'compass cracked_stone_bricks cut_sandstone diamond diamond_horse_armor enchanted_golden_apple '
        'feather flint flower_pot glass_bottle gold_ingot golden_apple golden_carrot golden_horse_armor '
        'gravel hopper ink_sac iron_horse_armor kelp lead leather map oak_boat paper rotten_flesh saddle '
        'salmon sand sandstone sea_pickle seagrass smooth_sandstone stick stone stone_bricks string tnt '
        'tripwire_hook water_bucket').split()}
    items.update({'explorerscompass:explorerscompass', 'naturescompass:naturescompass',
                  'kaleidoscope_cookery:chopping_board', 'kaleidoscope_cookery:pot',
                  'kaleidoscope_cookery:stockpot', 'kaleidoscope_end:end_stove',
                  'touhou_little_maid:item_magnet_bauble', 'touhou_little_maid:maid_backpack_middle',
                  'touhou_little_maid:wireless_io'})
    prefix = 'data/better_loot_zibura/better_loot_zibura/loot_pools/'
    files = {name: json.loads(loot.read(name)) for name in loot.namelist()
             if name.startswith(prefix) and name.endswith('.json')}
    pools = {key: (name, pool) for name, data in files.items() for key, pool in data.items()}
    visited = set()
    changed = set()

    def visit(name, node, inherited=False):
        if isinstance(node, list):
            for value in node:
                visit(name, value, inherited)
        elif isinstance(node, dict):
            if inherited and node.get('id') in items and 'damage' not in node:
                node['damage'] = None
                changed.add(name)
            for key, value in node.items():
                visit(name, value, inherited or (key == 'items' and 'damage' in node))
        elif inherited and isinstance(node, str) and node in pools and node not in visited:
            visited.add(node)
            visit(*pools[node], True)

    for name, data in files.items():
        visit(name, data)
    return {name: json.dumps(files[name], ensure_ascii=False, separators=(',', ':')).encode()
            for name in sorted(changed)}


def maid_loot_overrides(entries, artifact):
    # Better Loot's required packs load above static KubeJS files. Restore the
    # matching Maid resources in the last data event, without patching either JAR.
    mods = {(entry['source'] or {}).get('project_id'): entry for entry in entries}
    if 'XdmLK51k' not in mods:
        return {}
    for project, version in (('XdmLK51k', 'YeJuQGcu'), ('R0bDWFAW', 'OWz8ZVwo')):
        entry = mods.get(project)
        if not entry or entry['side'] != 'both' or entry['source'].get('version_id') != version:
            raise ValueError('Review Better Loot and Touhou Little Maid chest rewards')

    prefix = 'packs/touhou_little_maid/data/touhou_little_maid/'
    # These two rewards already come from Better Loot's own pools.
    duplicates = {'loot_modifiers/pillager_outpost_gift.json', 'loot_modifiers/woodland_mansion_bauble.json'}
    script = ["ServerEvents.generateData('last', event => {"]
    with ZipFile(artifact(mods['XdmLK51k'])) as loot, ZipFile(artifact(mods['R0bDWFAW'])) as maid:
        changes = undamageable_loot(loot)
        names = {name.removeprefix(prefix) for name in loot.namelist()
                 if name.startswith(prefix) and name.endswith('.json')}
        if len(names) != 14 or not duplicates <= names:
            raise ValueError('Unexpected Better Loot overrides for Touhou Little Maid')
        for name in sorted(names):
            if json.loads(loot.read(prefix + name)) != {}:
                raise ValueError(f'Refusing to replace nonempty Better Loot data: {name}')
            original = json.loads(maid.read('data/touhou_little_maid/' + name))
            if name in duplicates:
                original['neoforge:conditions'] = [{'type': 'neoforge:false'}]
            target = json.dumps('touhou_little_maid:' + name)
            payload = json.dumps(resource_json(original).decode())
            script.append(f'    event.text({target}, {payload})')
    script.append('})')
    changes['server_scripts/maid_chests.js'] = ('\n'.join(script) + '\n').encode()
    return changes


def sickle_overrides(entries, artifact):
    # TagLoader parses every contributing file, even below a replacing tag.
    # KubeJS loads ZIPs in data/ as packs, so their metadata can filter empty files.
    names = {f'data/kaleidoscope_cookery/tags/block/sickle_breakable_{kind}_drops.json'
             for kind in ('no', 'with')}
    for entry in entries:
        source = entry['source'] or {}
        if source.get('project_id') != 'Xm1eP54z':
            continue
        if source.get('version_id') != 'K9qzZOOA' or entry['side'] != 'both':
            raise ValueError('Review Kaleidoscope Compat sickle tags for the new version')
        with ZipFile(artifact(entry)) as jar:
            if any(jar.read(name) for name in names):
                raise ValueError('Refusing to filter nonempty sickle tags')
        metadata = {
            'pack': {'pack_format': 48, 'description': '未至之境 · 森罗镰刀标签修复'},
            'filter': {'block': [{'namespace': '^kaleidoscope_cookery$',
                                  'path': r'^tags/block/sickle_breakable_(no|with)_drops\.json$'}]},
        }
        buffer = BytesIO()
        with ZipFile(buffer, 'w') as pack:
            write_resource_entry(pack, 'pack.mcmeta', resource_json(metadata))
        return {'data/wanzi_sickle.zip': buffer.getvalue()}
    return {}


def add_data_overrides(archive, prefix, changes):
    written = {name.casefold() for name in archive.namelist()}
    for name, content in changes.items():
        target = f'{prefix}/kubejs/{name}'
        if target.casefold() in written:
            raise ValueError(f'duplicate override: {target}')
        write_resource_entry(archive, target, content)
        written.add(target.casefold())


def make_index(entries, downloads, baseline, version):
    index = {
        "formatVersion": 1,
        "game": "minecraft",
        "versionId": version,
        "name": NAME,
        "dependencies": {key: baseline[key] for key in ("minecraft", "neoforge")},
        "files": [],
    }
    for entry in entries:
        if entry["source"] is None or bundled(entry):
            continue
        path, side = entry["path"], entry["side"]
        url, hashes, size = downloads[side, path]
        index["files"].append({
            "path": path,
            "hashes": {name: hashes[name] for name in ("sha1", "sha512")},
            "env": {"client": "required", "server": "required" if side == "both" else "unsupported"},
            "downloads": [url],
            "fileSize": size,
        })
    return index


def bundled(entry):
    return (entry["source"] or {}).get("provider") == "bundled"


def bundled_jar(entry, server, artifact, libraries):
    """Return the exact bytes checked against the lock, never an unchecked override."""
    path = entry["path"]
    source = entry["source"]
    target = artifact(entry)

    def checked(jar):
        if not jar.is_file() or jar.is_symlink():
            hint = ("Build Wanzi Compat with tools/wanzi_compat/build.py." if entry["side"] == "both"
                    else "Pass --libraries to rebuild the REI client patch.")
            raise ValueError(f"Missing or invalid {path}. {hint}")
        content = jar.read_bytes()
        hashes, _ = hash_stream(BytesIO(content))
        check_hashes(hashes, mod_hashes(entry))
        return content

    if (source.get("build_tool") == "tools/wanzi_compat/build.py" and entry["side"] == "both"
            and path.startswith("mods/")):
        return checked(DIST / Path(path).name)
    tool = source.get("patch_tool")
    if entry["side"] != "client" or tool != "tools/PatchReiTags.java":
        raise ValueError(f"Unsupported bundled patch: {path}")
    if libraries is None:
        return checked(target)
    asm = libraries / "org/ow2/asm/asm/9.10.1/asm-9.10.1.jar"
    with tempfile.TemporaryDirectory(dir=CACHE) as work:
        raw = Path(work) / "patched.jar"
        output = Path(work) / "locked.jar"
        subprocess.run(["java", "-cp", asm, ROOT / tool, artifact(server[path]), raw], check=True)
        # Only the outer .mrpack uses compression. Different JVMs ship different deflaters.
        with ZipFile(raw) as patched, ZipFile(output, "w") as jar:
            for name in patched.namelist():
                info = ZipInfo(name)
                info.create_system = 3
                jar.writestr(info, patched.read(name))
        content = checked(output)
        output.replace(target)
        return content


def release_notes(entries, baseline, version, client_asset, server_asset):
    packs = [entry for entry in entries if not entry["path"].startswith("mods/")]
    datapacks = [entry for entry in packs if entry["path"].startswith("datapacks/")]
    jars = [entry for entry in entries if entry["path"].startswith("mods/")]
    counts = Counter(entry["side"] for entry in jars)
    manual = [entry for entry in entries if entry["source"] is None]
    manual_counts = Counter(entry["side"] for entry in jars if entry["source"] is None)
    lines = [
        f"# {NAME} {version}", "",
        f"Minecraft **{baseline['minecraft']}** · NeoForge **{baseline['neoforge']}** · Java **{baseline['java']}**", "",
        "| 安装端 | 锁定 JAR | 自动安装 | 手动安装 |", "| --- | ---: | ---: | ---: |",
    ]
    for side in ("client", "server"):
        total = counts[side] + counts["both"]
        missing = manual_counts[side] + manual_counts["both"]
        lines.append(f"| {'客户端' if side == 'client' else '服务端'} | {total} | {total - missing} | {missing} |")
    lines += ["", "新实例默认启用预设的资源包和 Complementary Unbound 光影。光影可在「视频设置 → 光影包」关闭。"
              "单人新建世界时，从「更多 → 数据包」拖入数据包。联机以服务器世界为准。", ""]
    lines += [f"- `{entry['path']}`（{entry['version']}）" for entry in packs]
    lines.append(f"- `datapacks/{Path(SERVER_PRESET).name}`（FTA 地形预设）")
    lines += ["", "补充汉化随客户端更新，单人和联机都能用。"]
    lines += ["", "## 手动安装", ""]
    if manual:
        lines.append("启动前补齐对应端和双端的手动安装项。")
    else:
        lines.append("本版本无需手动补装模组 JAR。自建服的世界数据包见[安装服务端](#安装服务端)。")
    for entry in manual:
        path = entry["path"]
        lines.append(f"- `{path}`（{SIDE_NAMES[entry['side']]}，锁定清单没有自动下载来源）。取得匹配的文件后放入实例对应路径。SHA-256 `{entry['sha256']}`。")
    included = [entry for entry in entries if bundled(entry)]
    if included:
        lines += ["", "## 内置补丁", ""]
        for entry in included:
            asset = Path(entry["path"]).name
            if entry["source"].get("build_tool"):
                lines.append(f"- `{asset}`（{SIDE_NAMES[entry['side']]}）：整合包自有兼容模组，"
                             f"由 `{entry['source']['build_tool']}` 构建。")
                continue
            upstream = entry["source"].get("upstream", {})
            tool = entry["source"].get("patch_tool")
            origin = (f"上游补丁提交 `{upstream['patch_commit']}`" if "patch_commit" in upstream
                      else f"整合包补丁 `{tool}`")
            lines.append(f"- `{asset}`（{SIDE_NAMES[entry['side']]}）：{origin}，"
                         "导入 `.mrpack` 时自动安装。上游许可证全文见下方。")
            license_path = ROOT / entry["source"]["license"]
            license_text = license_path.read_text(encoding="utf-8").strip()
            lines += ["", f"<details><summary>{license_path.stem}</summary>", "", "```text", license_text, "```", "", "</details>", ""]
    protected = "、".join(f"`{path.as_posix()}`" for path in sorted(INSTALL_IF_MISSING))
    lines += [
        "", "## 安装客户端", "",
        f"1. 下载 `{client_asset}`，用支持 NeoForge 和 `.mrpack` 的启动器导入为新实例。",
        "2. 模组下载完后，用 64 位 Java 21 启动游戏。若下载中断，请检查启动器是否限制从 CurseForge 下载。",
        "3. 单人世界默认延后绘制道路，无需添加 Java 参数。保留 `config/countryroads.json` 中的 `roadsInOldChunks=true`，让已加载的区块能补绘道路。",
        "4. 复活后左键敲自己的 Quark 留存图腾取回掉落物，图腾不保存经验。",
        "5. 拿到灯笼后，把鼠标移到它上面，看看怎么挂在腰间。想找些灵感，可以按 `L` 翻看「未至之境」进度。",
        "6. 默认按鼠标 4 键打开饰品栏，按鼠标 5 键切换挎包。",
        "7. `J` 用于天使挑战投降，`G` 检视武器，`U` 观察地图。",
        "", "## 安装服务端", "",
        f"1. 安装 Python 3.8+ 和 Java 21，将 `{server_asset}` 解压到独立目录。",
        "2. 把服务端需要手动安装的 JAR 放进目标实例的 `mods/`。",
        "3. 自定义世界目录请先在 `server.properties` 设置 `level-name`。在解压目录运行 `python3 -B install_server.py /path/to/server`。确认接受 Minecraft EULA 后可加 `--accept-eula`。已有对应版本 NeoForge 的实例可加 `--skip-neoforge`。",
        f"   - `--force` 对已建档的世界保留原地形预设（FTA），并保留已有的 {protected}。",
        "   - 其他同名预置文件会被覆盖，包括 `config/curios-server.toml`。如有自定义设置，重启前请对照备份合并。",
        f"4. 新服首次启动前，核对 `level-type=minecraft:normal`、`difficulty=normal` 和地形包 `{SERVER_PRESET}`。自定义世界请将 `world` 换成 `level-name` 的值。",
        "   - 新世界默认使用 `allow-flight=true`，避免长时间滑翔时被误踢。这会放宽全服的悬空检查。安装器保留已有存档和显式设置。",
        "   - `config/moogs_structures.json` 中将 `presets.mns.replace_nether_fortress` 设为 `true` 可启用巨型下界要塞。",
        "   - `config/sprintify-common.toml` 的 `[common]` 下预设了 `ticks_to_max_speed = 100`、`max_speed_multiplier = 0.25` 和 `max_step_height_addition = 0.6`。",
        "   - `config/fight_club.toml` 的 `[gameplay]` 下默认设置 `sword_blocking = false`。",
        "   - `config/vouch/vouch.toml` 的 `[ui.effects]` 下应有 `hide_from_tab_list=false`。",
        '   - 按[玩法表](https://github.com/p33333333333333l/realms-beyond#单人开图)在 `config/quark-common.toml` 的 `[oddities]` 下设 `"Totem Of Holding" = true`，核对领取权限。',
    ]
    if datapacks:
        lines.append("   - 新世界只自动安装 FTA 地形包。要生成改版废弃传送门和熊猫神殿，首次启动前从同版客户端实例的 `datapacks/` 复制下列 ZIP，或按链接下载。放入 `<level-name>/datapacks/`，不要解压。")
        for entry in datapacks:
            filename = Path(entry["path"]).name
            url = (entry["source"] or {}).get("release_url")
            lines.append(f"     - [`{filename}`]({url})" if url else f"     - `{filename}`")
    lines += [
        "5. 安装脚本会在目标实例的 `user_jvm_args.txt` 补上 `-Dcountryroads.scanThreads=3` 和 `-Dcountryroads.deferAll=true`，已有的行保留不动。前者限制 Country Roads 的扫描线程数，后者让铁路等后台加载的区块不必等道路规划就生成，道路随后补画。用自己的启动命令开服时，把这两项加进 Java 参数。",
        "6. 进入目标实例目录运行 `./run.sh`（Linux）或 `run.bat`（Windows）。", "",
        "启动后用 `/datapack list enabled` 核对数据包。若结构包只出现在 `/datapack list available`，用 `/datapack enable \"file/文件名.zip\"` 启用，再重启核对。", "",
        "测试安装可以加 `--allow-missing`，它仅允许缺少手动安装项。实际开服前请补齐，并从解压目录运行 `python3 -B verify_pack.py pack.lock.json server /path/to/server`。", "",
    ]
    return "\n".join(lines)


def build(libraries=None):
    check_required_overrides()
    sys.path.insert(0, str(ROOT))
    from verify_pack import BASELINE, load_lock

    lock = ROOT / "pack.lock.json"
    by_side = load_lock(lock)
    entries = sorted({(entry["side"], entry["path"]): entry
                      for side in by_side.values() for entry in side.values()}.values(),
                     key=lambda entry: (entry["path"], entry["side"]))
    version = release_version()
    client_asset = f"{SLUG}-{version}.mrpack"
    server_asset = f"{SLUG}-server-{version}.zip"
    notes_asset = "RELEASE_NOTES.md"
    CACHE.mkdir(exist_ok=True)

    def artifact(entry):
        return CACHE / entry["sha256"].lower()

    external = [entry for entry in entries if not bundled(entry)]
    downloads = fetch_mods(external, artifact, strict_cache=True)
    jars = {entry["path"]: bundled_jar(entry, by_side["server"], artifact, libraries)
            for entry in entries if bundled(entry)}
    changes = wither_overrides(entries, artifact)
    changes.update(tower_overrides(entries, artifact))
    changes.update(nether_loot_overrides(entries, artifact))
    changes.update(maid_loot_overrides(entries, artifact))
    changes.update(sickle_overrides(entries, artifact))
    computed = sum(entry["source"] is not None and "sha512" not in entry["source"] for entry in external)
    print(f"Verified {len(downloads)} downloadable file(s) against SHA-256, "
          f"including {len(downloads) - computed} against a locked SHA-512.")
    index = make_index(sorted(by_side["client"].values(), key=lambda entry: entry["path"]),
                       downloads, BASELINE, version)
    DIST.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=DIST) as directory:
        staging = Path(directory)
        with ZipFile(staging / client_asset, "w", ZIP_DEFLATED) as archive:
            archive.writestr("modrinth.index.json", json.dumps(index, indent=2, ensure_ascii=False) + "\n")
            write_resource_entry(archive, 'overrides/kubejs/assets/profet_settings/textures/font/installed.png',
                                 profet_sidebar_png())
            write_resource_entry(archive, 'overrides/kubejs/assets/archeological/textures/item/nether_ceramic_scrap.png',
                                 nether_scrap_png())
            write_resource_entry(archive, 'overrides/kubejs/assets/wanzi/textures/gui/guide.png', guide_atlas_png())
            add_overrides(archive, "client", "overrides")
            add_pack_profiles(archive)
            add_data_overrides(archive, "overrides", changes)
            add_client_translations(archive, ROOT / "translations" / "zh_cn")
            add_client_i18n_fallback(archive, ROOT / "translations" / "i18n_fallback")
            for source_rel, target_rel in CLIENT_SHARED_FROM_SERVER:
                add_override_tree(archive, ROOT / "overrides" / "server" / source_rel, f"overrides/{target_rel}")
            check_install_paths(archive, "client", by_side["client"])
            for path, entry in by_side["client"].items():
                if bundled(entry):
                    archive.writestr(f"overrides/{path}", jars[path])
                    if "license" in entry["source"]:
                        license_path = entry["source"]["license"]
                        archive.write(ROOT / license_path, license_path)
        with ZipFile(staging / server_asset, "w", ZIP_DEFLATED) as archive:
            archive.write(ROOT / "tools" / "install_server.py", "install_server.py")
            archive.write(lock, "pack.lock.json")
            archive.write(ROOT / "verify_pack.py", "verify_pack.py")
            add_overrides(archive, "server", "overrides/server")
            add_data_overrides(archive, "overrides/server", changes)
            check_install_paths(archive, "server", by_side["server"])
            for path, entry in by_side["server"].items():
                if bundled(entry):
                    archive.writestr(f"bundled/{path}", jars[path])
        (staging / notes_asset).write_text(
            release_notes(entries, BASELINE, version, client_asset, server_asset), encoding="utf-8")
        assets = (client_asset, server_asset, notes_asset)
        with publish_files() as (replace, commit):
            for name in assets:
                replace(staging / name, DIST / name)
            commit()
        for name in assets:
            print(f"dist/{name}")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--libraries", type=Path, help="NeoForge libraries for rebuilding the REI client patch with Java 21")
    try:
        sys.exit(build(parser.parse_args().libraries))
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        sys.exit(f"error: {exc}")
