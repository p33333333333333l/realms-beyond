from configparser import ConfigParser
from contextlib import contextmanager
import hashlib
from io import BytesIO
import json
import os
from pathlib import Path
import re
import shutil
import tomllib
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch
from zipfile import ZIP_DEFLATED, ZipFile

from tools import build_release
from verify_pack import BASELINE, load_lock


class TranslationPackTests(unittest.TestCase):
    def setUp(self):
        temporary = TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name).resolve()
        self.source = root / "zh_cn"
        self.client = root / "client.mrpack"
        self.lang = self.source / "assets" / "example" / "lang" / "zh_cn.json"
        self.lang.parent.mkdir(parents=True)
        self.credits = self.source / "CREDITS.md"
        self.credits.write_text("译文署名", encoding="utf-8")
        (self.source / "assets" / ".gitkeep").touch()

    def build_client(self):
        with ZipFile(self.client, "w", ZIP_DEFLATED) as archive:
            build_release.add_client_translations(archive, self.source)

    def test_deterministic_archive_and_canonical_json(self):
        self.lang.write_text('{\n  "z": "末尾", "a": "开头"\n}\n', encoding="utf-8")
        self.build_client()
        before = self.client.read_bytes()
        self.lang.write_text('{"a":"开头","z":"末尾"}', encoding="utf-8")
        os.utime(self.lang, (1700000000, 1700000000))
        self.lang.chmod(0o600)
        self.build_client()
        self.assertEqual(before, self.client.read_bytes())
        with ZipFile(self.client) as archive:
            lang = "overrides/kubejs/assets/example/lang/zh_cn.json"
            self.assertEqual(archive.namelist(), [lang, "overrides/kubejs/zh_cn-CREDITS.md"])
            self.assertEqual(archive.read(lang), '{"a":"开头","z":"末尾"}'.encode("utf-8"))
            for entry in archive.infolist():
                self.assertEqual(entry.date_time, (1980, 1, 1, 0, 0, 0))
                self.assertEqual(entry.external_attr >> 16, 0o100644)
                self.assertEqual(entry.compress_type, ZIP_DEFLATED)

    def test_translation_checks_existing_names_once_and_rejects_duplicates(self):
        self.lang.write_text('{"hello":"你好"}', encoding="utf-8")
        credits = "overrides/kubejs/zh_cn-CREDITS.md"
        for existing in (credits, "overrides/kubejs/assets/Example/lang/zh_cn.json"):
            with self.subTest(existing=existing), ZipFile(self.client, "w") as archive:
                archive.writestr(existing, b"existing")
                with patch.object(archive, "namelist", wraps=archive.namelist) as names:
                    with self.assertRaisesRegex(ValueError, "duplicate client resource"):
                        build_release.add_client_translations(archive, self.source)
                    names.assert_called_once_with()
                self.assertEqual(archive.read(existing), b"existing")

    def test_invalid_namespace_never_reaches_either_archive(self):
        self.lang.write_bytes(b'{"a":"b"}')
        directory = self.lang.parents[1]
        for namespace in ("Bad", "bad name"):
            directory = directory.rename(directory.with_name(namespace))
            for package in (build_release.add_client_translations, build_release.add_client_i18n_fallback):
                with self.subTest(namespace=namespace, package=package), ZipFile(self.client, "w") as archive:
                    with self.assertRaisesRegex(ValueError, "resource path"):
                        package(archive, self.source)
                    self.assertEqual(archive.namelist(), [])

    def test_unreadable_namespace_is_not_skipped_by_either_packager(self):
        self.lang.write_bytes(b'{"hello":"hello"}')
        hidden = self.source / "assets/hidden/lang/zh_cn.json"
        hidden.parent.mkdir(parents=True)
        hidden.write_bytes(b'{"hidden":"hidden"}')
        lstat = Path.lstat

        def check_access(path):
            if path == hidden:
                raise PermissionError(str(path))
            return lstat(path)

        for package in (build_release.add_client_translations, build_release.add_client_i18n_fallback):
            with self.subTest(package=package.__name__), ZipFile(self.client, "w") as archive, \
                    patch.object(Path, "lstat", check_access):
                with self.assertRaisesRegex(PermissionError, "hidden"):
                    package(archive, self.source)

    def test_both_packagers_reject_invalid_translation_namespaces(self):
        self.lang.write_text('{"hello":"你好"}', encoding="utf-8")
        namespace = self.lang.parents[1]
        for name in ("Example", "bad name"):
            namespace = namespace.rename(namespace.with_name(name))
            for package in (build_release.add_client_translations, build_release.add_client_i18n_fallback):
                with self.subTest(name=name, package=package.__name__), ZipFile(self.client, "w") as archive:
                    with self.assertRaisesRegex(ValueError, "resource path"):
                        package(archive, self.source)
                    self.assertFalse(archive.namelist())

    def test_invalid_language_json(self):
        for content in ('{"invalid": 123}', '["string"]'):
            with self.subTest(content=content):
                self.lang.write_text(content, encoding="utf-8")
                with self.assertRaisesRegex(ValueError, "zh_cn.json: expected a JSON object of string values"):
                    self.build_client()

    def test_translation_symlink_is_rejected(self):
        self.lang.symlink_to(self.credits)
        with self.assertRaisesRegex(ValueError, "symlinked translation file"):
            self.build_client()

    def test_missing_translations_or_credits_are_rejected(self):
        with self.assertRaisesRegex(ValueError, "missing client translations"):
            self.build_client()
        self.lang.write_text('{"a":"测试"}', encoding="utf-8")
        self.credits.unlink()
        with self.assertRaisesRegex(ValueError, "CREDITS.md"):
            self.build_client()

    def test_release_uses_local_git_tag_when_env_unset(self):
        env = {k: v for k, v in os.environ.items() if k not in ("GITHUB_REF_TYPE", "GITHUB_REF_NAME")}
        with patch.dict(os.environ, env, clear=True), \
                patch.object(build_release, "git", return_value="v1.2.3"):
            self.assertEqual(build_release.release_version(), "v1.2.3")

    def test_tag_build_requires_a_ref_name(self):
        with patch.dict(os.environ, {"GITHUB_REF_TYPE": "tag"}, clear=True):
            with self.assertRaisesRegex(ValueError, "GITHUB_REF_NAME"):
                build_release.release_version()

    def test_branch_build_uses_seven_commit_digits_even_with_long_git_abbreviations(self):
        with patch.dict(os.environ, GITHUB_REF_TYPE="branch"), \
                patch.object(build_release, "git", return_value="20261218-" + "abcdef01" * 5) as git:
            self.assertEqual(build_release.release_version(), "20261218-abcdef0")
            self.assertIn("--format=%cd-%H", git.call_args.args)


class BuildReleaseTests(unittest.TestCase):
    SCRIPTS = ("tools/install_server.py", "verify_pack.py")
    CLIENT_RAILWAY = "overrides/client/configureddefaults/config/infiniterailways-common.toml"
    SERVER_RAILWAY = "overrides/server/config/infiniterailways-common.toml"

    def test_documented_client_jars_match_bundle(self):
        root = build_release.ROOT
        readme = (root / "README.md").read_text(encoding="utf-8")
        jars = [path for path, entry in load_lock(root / "pack.lock.json")["client"].items()
                if build_release.bundled(entry)]
        for pattern in re.findall(r"`overrides/(mods/[^`]+\.jar)`", readme):
            with self.subTest(pattern=pattern):
                self.assertEqual(sum(Path(jar).match(pattern) for jar in jars), 1)

    def create_required_overrides(self, root, *, omit):
        for side, paths in build_release.REQUIRED_OVERRIDES.items():
            for relative in paths:
                source = root / "overrides" / side / relative
                if source == omit or omit in source.parents:
                    continue
                source.parent.mkdir(parents=True, exist_ok=True)
                source.touch()

    def test_required_preset_cannot_be_a_directory(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            preset = root / "overrides/server" / build_release.SERVER_PRESET
            self.create_required_overrides(root, omit=preset)
            preset.mkdir(parents=True)
            with patch.object(build_release, "ROOT", root), \
                    patch.object(build_release, "fetch_mods") as fetch:
                with self.assertRaisesRegex(ValueError, "regular server override file: .*reterraforged"):
                    build_release.build()
                fetch.assert_not_called()

    def test_truncated_preset_fails_before_fetch(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            for side, paths in build_release.REQUIRED_OVERRIDES.items():
                for relative in paths:
                    source = root / "overrides" / side / relative
                    source.parent.mkdir(parents=True, exist_ok=True)
                    source.touch()
            preset = root / "overrides/server" / build_release.SERVER_PRESET
            preset.write_bytes(b"PK\x03\x04")
            with patch.object(build_release, "ROOT", root), \
                    patch.object(build_release, "fetch_mods") as fetch:
                with self.assertRaisesRegex(ValueError, re.escape(preset.name)):
                    build_release.build()
                fetch.assert_not_called()

    def test_invalid_railway_override_fails_before_fetch(self):
        for relative in (self.CLIENT_RAILWAY, self.SERVER_RAILWAY):
            for invalid in ("missing", "missing parent", "directory", "file link", "parent link"):
                with self.subTest(path=relative, invalid=invalid), TemporaryDirectory() as directory:
                    root = Path(directory).resolve()
                    source = root / relative
                    self.create_required_overrides(root, omit=source.parent if invalid == "missing parent" else source)
                    if invalid != "missing parent":
                        source.parent.mkdir(parents=True, exist_ok=True)
                    if invalid == "directory":
                        source.mkdir()
                    elif invalid == "file link":
                        target = root / "railway.toml"
                        target.touch()
                        source.symlink_to(target)
                    elif invalid == "parent link":
                        target = root / "other-config"
                        source.parent.rename(target)
                        (target / source.name).touch()
                        source.parent.symlink_to(target, target_is_directory=True)
                    with patch.object(build_release, "ROOT", root), \
                            patch.object(build_release, "fetch_mods") as fetch:
                        with self.assertRaisesRegex(ValueError, re.escape(relative)):
                            build_release.build()
                        fetch.assert_not_called()

    @contextmanager
    def offline_build(self):
        repo = build_release.ROOT
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            cache, dist = root / ".release-cache", root / "dist"
            cache.mkdir()
            for relative in ("overrides", "translations/zh_cn", "translations/i18n_fallback"):
                shutil.copytree(repo / relative, root / relative, symlinks=True)
            for relative in self.SCRIPTS:
                (root / relative).parent.mkdir(exist_ok=True)
                shutil.copyfile(repo / relative, root / relative)
            license_path = "licenses/offline-test.txt"
            (root / license_path).parent.mkdir()
            (root / license_path).write_text("Fixture license", encoding="utf-8")

            dist.mkdir()
            fixtures = (
                ("both", "mods/shared.jar", {"provider": "bundled",
                                             "build_tool": "tools/wanzi_compat/build.py"}),
                ("client", "mods/patched.jar", {"provider": "bundled", "patch_tool": "tools/PatchReiTags.java",
                                                "license": license_path}),
                ("both", "mods/external.jar", {"provider": "modrinth", "url": "https://cdn.modrinth.com/external.jar"}),
                ("server", "mods/server.jar", {"provider": "modrinth", "url": "https://cdn.modrinth.com/server.jar"}),
                ("client", "mods/manual.jar", None),
            )
            entries = []
            for side, path, source in fixtures:
                content = path.encode("utf-8")
                digest = hashlib.sha256(content).hexdigest()
                entries.append({"side": side, "path": path, "version": "1", "sha256": digest, "source": source})
                if source and source.get("build_tool"):
                    (dist / Path(path).name).write_bytes(content)
                elif source is not None:
                    (cache / digest).write_bytes(content)
            lock = json.dumps({**BASELINE, "files": entries}).encode("utf-8")
            (root / "pack.lock.json").write_bytes(lock)

            with patch.multiple(build_release, ROOT=root, CACHE=cache, DIST=dist), \
                    patch.object(build_release.sys, "path", list(build_release.sys.path)), \
                    patch.dict(os.environ, GITHUB_REF_TYPE="tag", GITHUB_REF_NAME="v1"), \
                    patch("tools.install_server.download", side_effect=AssertionError("offline build attempted a download")):
                yield root, dist

    def test_better_loot_only_exempts_undamageable_items_in_worn_groups(self):
        prefix = 'data/better_loot_zibura/better_loot_zibura/loot_pools/'
        files = {'group.json': {'tools': [{'damage': [0.7, 0.8], 'items': ['materials',
                                 {'id': 'minecraft:iron_axe'}, {'id': 'minecraft:hopper', 'ratio': 5}]}]},
                 'common.json': {'materials': [{'id': 'minecraft:diamond', 'ratio': 10},
                                               {'id': 'minecraft:shield', 'damage': 0.9}]},
                 'other.json': {'decorations': [{'id': 'minecraft:diamond'}]}}
        jar = BytesIO()
        with ZipFile(jar, 'w') as archive:
            for name, data in files.items():
                archive.writestr(prefix + name, json.dumps(data))
        with ZipFile(jar) as archive:
            changed = build_release.undamageable_loot(archive)
        files['group.json']['tools'][0]['items'][2]['damage'] = None
        files['common.json']['materials'][0]['damage'] = None
        del files['other.json']
        self.assertEqual({name.removeprefix(prefix): json.loads(data) for name, data in changed.items()}, files)

    def test_maid_rewards_restore_only_empty_stubs_and_avoid_second_rolls(self):
        entries = [{'side': 'both', 'source': {'project_id': project, 'version_id': version}}
                   for project, version in [('XdmLK51k', '9tenXnid'), ('R0bDWFAW', 'OWz8ZVwo')]]
        names = ['loot_modifiers/pillager_outpost_gift.json', 'loot_modifiers/woodland_mansion_bauble.json',
                 'loot_table/chest/structure_spawn_maid_gift.json', 'loot_modifiers/simple_dungeon.json',
                 *(f'loot_modifiers/test_{i}.json' for i in range(10))]

        def generate(stub):
            jars = {'XdmLK51k': BytesIO(), 'R0bDWFAW': BytesIO()}
            with ZipFile(jars['XdmLK51k'], 'w') as loot, ZipFile(jars['R0bDWFAW'], 'w') as maid:
                for name in names:
                    path = 'data/touhou_little_maid/' + name
                    loot.writestr('packs/touhou_little_maid/' + path, stub)
                    maid.writestr(path, json.dumps({'table': name}))
            return build_release.maid_loot_overrides(entries, lambda e: jars[e['source']['project_id']])

        script = generate('{}')['server_scripts/maid_chests.js'].decode()
        self.assertIn("generateData('last'", script)
        self.assertEqual(script.count('event.text('), len(names))
        for line in script.splitlines()[1:-1]:
            target, text = json.loads('[' + line.strip()[11:-1] + ']')
            record = json.loads(text)
            self.assertEqual(target, 'touhou_little_maid:' + record['table'])
            self.assertEqual(record.get('neoforge:conditions', []),
                             [{'type': 'neoforge:false'}] if record['table'] in names[:2] else [])
        with self.assertRaisesRegex(ValueError, 'nonempty'):
            generate('{"pools": []}')
        entries[1]['source']['version_id'] = 'next'
        with self.assertRaisesRegex(ValueError, 'Review'):
            generate('{}')

    def test_nether_looting_uses_attacker_and_preserves_other_pools(self):
        entry = {'side': 'both', 'source': {'project_id': 'O4YuhMsI', 'version_id': 'Xk6e2JID'}}
        jar = BytesIO()
        chance = {'condition': 'minecraft:random_chance', 'chance': 0.2}
        pools = [{'rolls': 1}]
        for level in (1, 2, 3):
            enchant = {'enchantments': 'minecraft:looting', 'levels': {'min': level}}
            tool = {'condition': 'minecraft:match_tool', 'predicate': {'enchantments': [enchant]}}
            pools.append({'conditions': [chance, tool]})
        with ZipFile(jar, 'w') as archive:
            for mob in ('blaze', 'hoglin'):
                archive.writestr(f'data/kaleidoscope_nether/loot_table/{mob}.json', json.dumps({'pools': pools}))
        changed = build_release.nether_loot_overrides([entry], lambda _: jar)
        self.assertEqual(len(changed), 2)
        for content in changed.values():
            patched = json.loads(content)['pools']
            self.assertEqual(patched[0], pools[0])
            for index, pool in enumerate(patched[1:], 1):
                roll, check = pool['conditions']
                self.assertEqual(roll, chance)
                self.assertEqual((check['condition'], check['entity']), ('minecraft:entity_properties', 'attacker'))
                weapon = check['predicate']['equipment']['mainhand']
                self.assertEqual(weapon['predicates']['minecraft:enchantments'],
                                 pools[index]['conditions'][1]['predicate']['enchantments'])

    def test_compat_requires_valid_empty_sickle_tags(self):
        entry = {'side': 'both', 'source': {'project_id': 'Xm1eP54z', 'version_id': 'wZmJLRBT'}}
        paths = ['tags/block/sickle_breakable_no_drops.json', 'tags/block/sickle_breakable_with_drops.json']

        def generate(content):
            jar = BytesIO()
            with ZipFile(jar, 'w') as archive:
                for path in paths:
                    archive.writestr('data/kaleidoscope_cookery/' + path, content)
            build_release.check_kaleidoscope_compat([entry], lambda _: jar)

        generate(b'{"values": []}')
        with self.assertRaises(json.JSONDecodeError):
            generate(b'')
        with self.assertRaisesRegex(ValueError, 'Unexpected sickle tag'):
            generate(b'{"values": ["minecraft:wheat"]}')
        entry['source']['version_id'] = 'new'
        with self.assertRaisesRegex(ValueError, 'Review'):
            generate(b'')

    def test_tower_advancements_require_their_own_structure_without_overrides(self):
        with self.offline_build() as (root, dist):
            jar = root / 'towers.jar'
            with ZipFile(jar, 'w') as archive:
                for kind in ('regular', 'jungle', 'ice', 'derelict', 'derelict_grass'):
                    path = f'data/totw_modded/advancement/{kind}_tower.json'
                    location = {'structures': f'totw_modded:{kind}'}
                    criterion = {'trigger': 'minecraft:location', 'conditions': {'player': {'location': location}}}
                    archive.writestr(path, json.dumps({'criteria': {kind: criterion}, 'parent': 'totw_modded:root'}))
            digest = hashlib.sha256(jar.read_bytes()).hexdigest()
            jar.rename(root / '.release-cache' / digest)
            lock = root / 'pack.lock.json'
            data = json.loads(lock.read_bytes())
            data['files'].append({'side': 'both', 'path': 'mods/towers.jar', 'version': '1.1.6', 'sha256': digest,
                                  'source': {'provider': 'modrinth', 'project_id': '54eqfZSC',
                                             'version_id': 'ptcTaPb3', 'url': 'https://cdn.modrinth.com/towers.jar'}})
            lock.write_text(json.dumps(data), encoding='utf-8')
            build_release.build()
            for file in ('realms-beyond-v1.mrpack', 'realms-beyond-server-v1.zip'):
                with ZipFile(dist / file) as archive:
                    self.assertFalse(any('/data/totw_modded/advancement/' in name for name in archive.namelist()))
            with ZipFile(jar, 'w') as archive:
                location = {'structure': 'totw_modded:regular'}
                criterion = {'trigger': 'minecraft:location', 'conditions': {'player': {'location': location}}}
                archive.writestr('data/totw_modded/advancement/regular_tower.json',
                                 json.dumps({'criteria': {'regular': criterion}}))
            with self.assertRaisesRegex(ValueError, 'Unexpected structure condition'):
                build_release.check_tower_advancements(data['files'], lambda entry: jar)

    def test_failed_release_replacement_restores_previous_assets(self):
        with self.offline_build() as (_, dist):
            client = dist / "realms-beyond-v1.mrpack"
            client.write_bytes(b"previous build")
            (dist / "RELEASE_NOTES.md").mkdir()
            with self.assertRaises((OSError, ValueError)):
                build_release.build()
            self.assertEqual(client.read_bytes(), b"previous build")
            self.assertFalse((dist / "realms-beyond-server-v1.zip").exists())

    def test_shared_preset_cannot_overwrite_locked_client_pack(self):
        with self.offline_build() as (root, dist):
            lock = root / "pack.lock.json"
            data = json.loads(lock.read_bytes())
            manual, = (entry for entry in data["files"] if entry["source"] is None)
            manual["path"] = "datapacks/RETERRAFORGED-preset-1.21.1.zip"
            lock.write_text(json.dumps(data), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "locked client.*reterraforged"):
                build_release.build()
            self.assertFalse((dist / "realms-beyond-v1.mrpack").exists())

    def test_file_cannot_also_be_an_install_directory(self):
        for relative, conflict in (
            ("client/kubejs/data/wanzi/advancement", "advancement/discovery"),
            ("client/kubejs/assets/wither/lang/zh_cn.json/notes", "zh_cn.json/notes"),
            ("client/mods/PATCHED.jar/notes", "PATCHED.jar/notes"),
            ("server/mods", "mods/"),
        ):
            with self.subTest(relative=relative), self.offline_build() as (root, dist):
                source = root / "overrides" / relative
                source.parent.mkdir(parents=True, exist_ok=True)
                source.write_bytes(b"conflict")
                with self.assertRaisesRegex(ValueError, re.escape(conflict)):
                    build_release.build()
                self.assertFalse((dist / "realms-beyond-v1.mrpack").exists())
                self.assertFalse((dist / "realms-beyond-server-v1.zip").exists())

    def test_missing_local_jar_fails_without_release_download(self):
        with self.offline_build() as (_, dist):
            (dist / "shared.jar").unlink()
            with self.assertRaisesRegex(ValueError, "mods/shared.jar"):
                build_release.build()

    def test_bundled_jar_must_match_both_locked_hashes(self):
        with self.offline_build() as (root, dist):
            lock = root / "pack.lock.json"
            data = json.loads(lock.read_bytes())
            client, = (item for item in data["files"] if item["path"] == "mods/patched.jar")
            client["source"]["sha512"] = "0" * 128
            lock.write_text(json.dumps(data), encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "SHA512 mismatch"):
                build_release.build()
            (build_release.CACHE / client["sha256"]).write_bytes(b"wrong patch")
            with self.assertRaisesRegex(ValueError, "SHA256 mismatch"):
                build_release.build()
            self.assertFalse((dist / "realms-beyond-v1.mrpack").exists())

    def test_terrain_export_matches_preset_and_snow_line(self):
        root = build_release.ROOT
        preset = json.loads((root / "presets/reterraforged/fta-isles-v2.json").read_bytes())
        with ZipFile(root / "overrides/server" / build_release.SERVER_PRESET) as terrain:
            data = "data/reterraforged/"
            self.assertEqual(json.loads(terrain.read(data + "reterraforged/worldgen/preset/preset.json")), preset)
            snow = json.loads(terrain.read(data + "worldgen/configured_feature/decorate_snow.json"))["config"]
        line = preset["miscellaneous"]["snowLine"]
        self.assertEqual(snow.get("snow_line", -1), line["height"] if line["enabled"] else -1)
        self.assertEqual(snow["snow_line_variation"], line["variation"])

    def test_offline_build_packages_side_specific_presets_and_release_assets(self):
        repo = build_release.ROOT
        with self.offline_build() as (root, dist):
            lock = (root / "pack.lock.json").read_bytes()
            self.assertEqual(build_release.build(), 0)

            client_asset = "realms-beyond-v1.mrpack"
            server_asset = "realms-beyond-server-v1.zip"
            preset = "reterraforged-preset-1.21.1.zip"
            with ZipFile(dist / client_asset) as client, ZipFile(dist / server_asset) as server:
                for archive in (client, server):
                    names = archive.namelist()
                    self.assertEqual(len(names), len(set(names)))
                    self.assertIsNone(archive.testzip())

                index = json.loads(client.read("modrinth.index.json"))
                self.assertEqual(index["versionId"], "v1")
                self.assertEqual([entry["path"] for entry in index["files"]], ["mods/external.jar"])
                for archive, prefix, files in ((client, "overrides", ["mods/patched.jar", "mods/shared.jar"]),
                                               (server, "bundled", ["mods/shared.jar"])):
                    self.assertEqual({n for n in archive.namelist() if n.lower().endswith(".jar")},
                                     {f"{prefix}/{path}" for path in files})
                    for path in files:
                        self.assertEqual(archive.read(f"{prefix}/{path}"), path.encode())
                self.assertEqual(client.read("licenses/offline-test.txt"), b"Fixture license")
                self.assertEqual(server.read("pack.lock.json"), lock)
                for relative in self.SCRIPTS:
                    self.assertEqual(server.read(Path(relative).name), (root / relative).read_bytes())

                client_rail = "overrides/configureddefaults/config/infiniterailways-common.toml"
                self.assertEqual([name for name in client.namelist() if name.endswith("infiniterailways-common.toml")],
                                 [client_rail])
                self.assertEqual([name for name in server.namelist() if name.endswith("infiniterailways-common.toml")],
                                 [self.SERVER_RAILWAY])
                for archive, name, threads in ((client, client_rail, 0), (server, self.SERVER_RAILWAY, 4)):
                    railway = ConfigParser()
                    railway.read_string(archive.read(name).decode("utf-8"))
                    self.assertEqual(railway.getint("Performance", "backgroundThreads"), threads)
                    self.assertTrue(railway.getboolean("Performance", "avoidStructures"))
                    self.assertFalse(railway.getboolean("Tunnels", "tunnelPortalFacade"))
                    self.assertEqual(railway.getint("Scanning", "precomputeRadius"), 8000)
                    self.assertEqual(railway.getint("Scanning", "rescanDistance"), 4000)
                    self.assertFalse(railway.getboolean("Network", "useMainLines"))
                    self.assertEqual(railway.getint("Network", "maxConnectDist"), 4000)

                for archive, prefix in ((client, "overrides/configureddefaults"), (server, "overrides/server")):
                    dh = ConfigParser()
                    dh.read_string("[root]\n" + archive.read(f"{prefix}/config/DistantHorizons.toml").decode())
                    if archive is client:
                        self.assertFalse(dh.getboolean("client", "quickEnableRendering"))
                        self.assertFalse(dh.getboolean("client.advanced.graphics", "overrideVanillaGraphicsSettings"))
                    self.assertEqual(dh.getint("common.multiThreading", "numberOfThreads"), 2)
                    self.assertEqual(dh["common.worldGenerator"]["generatorPlan"], '"CHUNKS_ONLY"')
                    self.assertEqual(dh["common.worldGenerator"]["chunkGeneratorMode"], '"PRE_EXISTING_ONLY"')
                for name in server.namelist():
                    if name.startswith("overrides/server/kubejs/data/"):
                        self.assertEqual(client.read(name.replace("overrides/server/", "overrides/")), server.read(name))
                server_root = root / "overrides/server"
                for path in (server_root / "kubejs/data/wanzi/advancement").rglob("*.json"):
                    relative = path.relative_to(server_root).as_posix()
                    self.assertEqual(server.read(f"overrides/server/{relative}"), path.read_bytes(), relative)
                    self.assertEqual(client.read(f"overrides/{relative}"), path.read_bytes(), relative)
                self.assertEqual(client.read(f"overrides/datapacks/{preset}"),
                                 server.read(f"overrides/server/world/datapacks/{preset}"))
                configs = {}
                for name in ("CSC/config.toml", "createfastschematiccannon-common.toml",
                             "promaid-common.toml", "millager.json", "itemphysic.json", "curios-server.toml",
                             "create-stuff-additions.toml", "moogs_structures.json", "quark-common.toml",
                             "fight_club.toml", "sprintify-common.toml", "tlm_agent_tweaks-common.toml"):
                    configs[name] = client.read(f"overrides/configureddefaults/config/{name}")
                    self.assertEqual(configs[name], server.read(f"overrides/server/config/{name}"))
                    self.assertNotIn(f"overrides/config/{name}", client.namelist())
                cannon = tomllib.loads(configs["createfastschematiccannon-common.toml"].decode())
                self.assertIs(cannon["EnableCannonSpeedUp"], False)
                self.assertEqual(cannon["lazyTick"], 1)
                self.assertCountEqual(cannon["blocks_unbreak"], [
                    "create:blaze_burner", "create:lit_blaze_burner", "minecraft:lava", "minecraft:magma_block",
                    "minecraft:fire", "minecraft:soul_fire", "minecraft:campfire", "minecraft:soul_campfire",
                    "kaleidoscope_cookery:stove", "kaleidoscope_end:end_stove", "kaleidoscope_sculk:deepslate_stove",
                    "create:fluid_tank", "create:creative_fluid_tank", "create:item_vault", "create:steam_engine",
                    "create:steam_whistle", "create:steam_whistle_extension", "create:large_water_wheel",
                    "create:water_wheel_structure", "create:crushing_wheel", "create:crushing_wheel_controller",
                ])
                checker = tomllib.loads(configs["CSC/config.toml"].decode())
                self.assertEqual(checker["ConfigVersion"], "3.34.78")
                self.assertEqual(checker["online"], {"enableAutoUpdate": False, "UpdateInfo": False, "report": False})
                self.assertEqual(json.loads(configs["millager.json"])["patrol"]["command_post_scan_radius"], 2)
                items = json.loads(configs["itemphysic.json"])["general"]
                self.assertEqual(items["swimmingItems"], {"entries": [], "isWhitelist": False})
                self.assertIs(items["vanillaFlowBehavior"], False)
                self.assertIs(items["disableCactusDamage"], False)
                self.assertIn(b'keepCurios = "ON"', configs["curios-server.toml"].splitlines())
                fight_club = ConfigParser()
                fight_club.read_string(configs["fight_club.toml"].decode())
                self.assertEqual(dict(fight_club["gameplay"]), {"sword_blocking": "false"})
                sprint = ConfigParser()
                sprint.read_string(configs["sprintify-common.toml"].decode())
                self.assertEqual(sprint.getint("common", "ticks_to_max_speed"), 100)
                self.assertEqual(sprint.getfloat("common", "max_speed_multiplier"), 0.25)
                self.assertEqual(sprint.getfloat("common", "max_step_height_addition"), 0.6)
                agent = ConfigParser()
                agent.read_string(configs["tlm_agent_tweaks-common.toml"].decode())
                self.assertFalse(agent.getboolean("retry", "enabled"))
                jetpacks = ConfigParser()
                jetpacks.read_string(configs["create-stuff-additions.toml"].decode())
                self.assertTrue(jetpacks.getboolean('"Jetpack Height Restriction"', "enableAboveCloudEnchant"))
                presets = json.loads(configs["moogs_structures.json"])["presets"]
                self.assertIs(presets["mns"]["replace_nether_fortress"], True)
                quark = ConfigParser()
                quark.optionxform = str
                quark.read_string(configs["quark-common.toml"].decode())
                self.assertTrue(quark.getboolean("oddities", '"Totem Of Holding"'))
                self.assertFalse(quark.getboolean("client.variant_animal_textures", '"Enable L G B T Bees"'))
                self.assertNotIn("overrides/configureddefaults/config/yagm.yaml", client.namelist())
                self.assertNotIn("overrides/server/config/yagm.yaml", server.namelist())
                totem = quark["oddities.totem_of_holding"]
                self.assertEqual(totem['"Allow Anyone To Collect"'], "false")
                self.assertEqual(totem['"Dark Souls Mode"'], "false")
                self.assertEqual(totem['"Spawn Totem on PVP Kill"'], "true")
                self.assertFalse(any(name.endswith("/vouch.toml") for name in client.namelist()))
                vouch = ConfigParser()
                vouch.read_string(server.read("overrides/server/config/vouch/vouch.toml").decode())
                self.assertFalse(vouch.getboolean("ui.effects", "hide_from_tab_list"))
                self.assertTrue(vouch.getboolean("ui.effects", "hide_from_others"))
                for shared in (
                    "kubejs/server_scripts/country_roads.js",
                    "kubejs/server_scripts/field_guide.js",
                    "kubejs/startup_scripts/field_events.js",
                    "kubejs/data/wanzi/advancement/discovery/root.json",
                    "kubejs/data/tumbleweed/function/.tumbleweed/.tick/_main_.mcfunction",
                    "kubejs/data/wanzi/function/tumbleweed/attach.mcfunction",
                    "kubejs/data/wanzi/function/tumbleweed/break.mcfunction",
                    "kubejs/data/wanzi/loot_table/tumbleweed.json",
                    "kubejs/data/wanzi/structure/resin_camp.nbt",
                    "kubejs/server_scripts/recipe_conflicts.js",
                    "kubejs/server_scripts/kaleidoscope_compat.js",
                    "kubejs/data/c/tags/item/flour.json",
                    "kubejs/startup_scripts/wither_drops.js",
                    "kubejs/data/minecraft/tags/worldgen/structure/village.json",
                    "kubejs/server_scripts/ltab_functions.js",
                    "kubejs/startup_scripts/ltab_mills.js",
                    "kubejs/startup_scripts/satchel_return.js",
                    "kubejs/startup_scripts/alterna_return.js",
                    "kubejs/startup_scripts/maid_friendly_fire.js",
                    "kubejs/startup_scripts/backrooms_loot.js",
                    "kubejs/data/spawn/loot_table/archaeology/anthill.json",
                    "kubejs/data/wanzi/recipe/matrix_enchanter.json",
                    "kubejs/data/easymagic/tags/block/unaltered_enchanting_tables.json",
                ):
                    self.assertEqual(client.read(f"overrides/{shared}"), server.read(f"overrides/server/{shared}"))
                for archive in (client, server):
                    self.assertFalse(any("/kubejs/data/subwild/" in name for name in archive.namelist()))
                    self.assertFalse(any("/heracles" in name or name.endswith("/quest_hint.js")
                                         for name in archive.namelist()))
                self.assertNotIn("server-resource-pack.json", server.namelist())
                self.assertFalse(any(name.endswith("/lang/zh_cn.json") for name in server.namelist()))
                source = root / "translations/zh_cn"
                self.assertIn("overrides/kubejs/assets/infiniterailways/lang/zh_cn.json", client.namelist())
                for path in source.glob("assets/*/lang/zh_cn.json"):
                    target = f"overrides/kubejs/{path.relative_to(source).as_posix()}"
                    self.assertEqual(json.loads(client.read(target)), json.loads(path.read_bytes()))
                self.assertEqual(client.read("overrides/kubejs/zh_cn-CREDITS.md"), (source / "CREDITS.md").read_bytes())
                profet = "overrides/kubejs/assets/profet_settings"
                for face in ("five", "five_bold", "ten"):
                    providers = json.loads(client.read(f"{profet}/font/profet_{face}.json"))["providers"]
                    self.assertEqual(providers[0]["file"], f"profet_settings:{face}.ttf")
                    self.assertEqual(providers[-1], {"type": "reference", "id": "minecraft:include/unifont"})
                    if face == "five_bold":
                        bitmap = providers[-2]
                        self.assertEqual(bitmap["chars"], ["已安装"])
                        self.assertEqual(bitmap["file"], "profet_settings:font/installed.png")
                        png = client.read(f"{profet}/textures/font/installed.png")
                        self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
                for namespace, attack, sound in (
                    ("spawn", "entity.angler_fish.attack", "entity.angler_fish.bite"),
                    ("slopstrocity", "slopstrocity_rolling_blunder_attack_pinwheel_hit",
                     "slopstrocity_rolling_blunder_pinwheel_hit"),
                ):
                    path = f"kubejs/assets/{namespace}/sounds.json"
                    events = json.loads(client.read("overrides/" + path))
                    self.assertEqual(list(events), [attack])
                    self.assertEqual(events[attack]["sounds"], [{"type": "event", "name": f"{namespace}:{sound}"}])
                    lang = json.loads(client.read(f"overrides/kubejs/assets/{namespace}/lang/zh_cn.json"))
                    self.assertIn(events[attack]["subtitle"], lang)
                    self.assertFalse(any(name.endswith(path) for name in server.namelist()))
                atlas = "kubejs/assets/wanzi/textures/gui/guide.png"
                guide = client.read("overrides/" + atlas)
                self.assertEqual(guide[16:26], bytes.fromhex("000000e0 00000030 08 06"))
                self.assertFalse(any("kubejs/assets/wanzi/" in name for name in server.namelist()))
                scrap = "kubejs/assets/archeological/textures/item/nether_ceramic_scrap.png"
                png = client.read("overrides/" + scrap)
                self.assertEqual(png[:8], b"\x89PNG\r\n\x1a\n")
                self.assertEqual(png[16:26], bytes.fromhex("00000010 00000010 08 06"))
                self.assertFalse(any(name.endswith(scrap) for name in server.namelist()))
                self.assertFalse(any("/assets/profet_settings/" in name for name in server.namelist()))
                self.assertIn("overrides/kubejs/assets/minecraft/lang/zh_cn.json", client.namelist())
                self.assertNotIn("overrides/kubejs/assets/scabbards/lang/zh_cn.json", client.namelist())
                self.assertFalse(any("/packmenu/resources/" in name for name in client.namelist()))
                fml = tomllib.loads(client.read("overrides/config/fml.toml").decode())
                self.assertIs(fml["versionCheck"], False)
                self.assertNotIn("overrides/server/config/fml.toml", server.namelist())
                menu = client.read("overrides/configureddefaults/config/packmenu.cfg").decode()
                self.assertIn('B:"Draw Panorama"=true', menu)
                self.assertIn('B:"Enable Logo"=false', menu)
                self.assertNotIn("overrides/kubejs/client_scripts/wanzi_guide.js", client.namelist())
                self.assertNotIn("overrides/kubejs/client_scripts/food_preview.js", client.namelist())
                self.assertNotIn("overrides/configureddefaults/config/appleskin-client.toml", client.namelist())
                self.assertNotIn("overrides/kubejs/assets/appleskin/lang/zh_cn.json", client.namelist())
                self.assertFalse(any("/kubejs/client_scripts/" in name for name in server.namelist()))
                self.assertNotIn("overrides/server/kubejs/startup_scripts/soft_imprints.js", server.namelist())
                self.assertNotIn("overrides/server/kubejs/startup_scripts/tavern_tap.js", server.namelist())
                for path in ("kubejs/client_scripts/main_menu.js", "kubejs/client_scripts/hand_animations.js",
                             "kubejs/startup_scripts/soft_imprints.js", "kubejs/startup_scripts/tavern_tap.js",
                             "kubejs/client_scripts/glider_perspective.js",
                             "kubejs/client_scripts/field_guide.js",
                             "kubejs/client_scripts/field_ponder.js",
                             "config/i18nupdatemod.json", "kubejs/assets/packmenu/texts/supporters.txt"):
                    self.assertEqual(client.read(f"overrides/{path}"), (root / "overrides/client" / path).read_bytes())
                self.assertNotIn("overrides/configureddefaults/config/i18nupdatemod.json", client.namelist())
                fallback = "Wanzi-I18n-Fallback-1.21.1.zip"
                self.assertIn(f"overrides/resourcepacks/{fallback}", client.namelist())
                self.assertNotIn(f"overrides/server/resourcepacks/{fallback}", server.namelist())
                options = client.read("overrides/configureddefaults/options.txt").decode().splitlines()
                packs = json.loads(next(line.split(':', 1)[1] for line in options if line.startswith('resourcePacks:')))
                profile_dir = 'overrides/configureddefaults/config/packed_packs/profiles/resourcepacks/'
                for name in ('default', 'light', 'spbr'):
                    profile = json.loads(client.read(f'{profile_dir}realms-beyond-{name}.profile.json'))
                    self.assertTrue(profile['locked'])
                    expected = packs.copy()
                    if name == 'light':
                        expected.remove('file/Vanilla_Ultra_1.0.1.zip')
                        expected.remove('file/Create_Ultra_2.8.zip')
                    elif name == 'spbr':
                        expected.remove('file/Vanilla_Ultra_1.0.1.zip')
                        index = expected.index('file/Create_Ultra_2.8.zip')
                        expected[index:index] = ['file/SPBR_Legacy-261218.zip', 'file/SPBR-GlowingOre.zip',
                                                 'file/SPBR-Kaleidoscope Cookery1.1.0.zip']
                    self.assertEqual(profile['packIds'][::-1], expected)
                self.assertFalse(any('packed_packs/profiles/' in p for p in server.namelist()))
                self.assertIn("tutorialStep:none", options)
                self.assertIn("joinedFirstServer:true", options)
                for setting in ("fullscreen:true", "enableVsync:true", "maxFps:260", "gamma:0.5", "graphicsMode:1",
                                "renderDistance:10", "simulationDistance:10", "particles:0", 'renderClouds:"true"',
                                "guiScale:5", "forceUnicodeFont:true", "fov:0.5", "menuBackgroundBlurriness:5",
                                "advancedItemTooltips:false"):
                    self.assertIn(setting, options)
                self.assertFalse(any(line.startswith(("fullscreenResolution:", "lastServer:", "soundDevice:"))
                                     for line in options))
                tabs = json.loads(client.read("overrides/configureddefaults/config/PaginatedAdvancements.json5"))
                self.assertEqual(tabs["LastSelectedTab"], "wanzi:discovery/root")
                self.assertIn(tabs["LastSelectedTab"], tabs["PinnedTabs"])
                bindings = [line.split(":", 1) for line in options if line.startswith("key_")]
                self.assertEqual(len(bindings), len(dict(bindings)))
                self.assertNotIn("key_key.scabbards.scabbard_key", dict(bindings))
                for key in ("substrate.toggle", "gnetum.config.keyMapping",
                            "dynamicrenderdistance.key.open_config",
                            "dynamicrenderdistance.key.toggle_enabled", "dynamicrenderdistance.key.toggle_hud",
                            "key.mc2_interactivefoliage.open_config", "key.mc2_interactivefoliage.toggle",
                            "key.travelers_lantern.flame", "key.saveToolbarActivator", "key.loadToolbarActivator",
                            "tools_on_my_back.keybinding.openEditor", "key.simple_music_control.toggle_music",
                            "key.keybindatlas.open_controller", "key.keybindatlas.cycle_controller_sets",
                            "quark.keybind.lock_rotation", "quark.keybind.back",
                            "key.punchy.triggerable.sword_inspect_old",
                            "key.liubai.open_config", "key.cinematic_respawn.skip_cinematic"):
                    self.assertEqual([value for name, value in bindings if name == "key_" + key], ["key.keyboard.unknown"])
                defaults = "overrides/configureddefaults/config/"
                shader, = (path for path in load_lock(repo / "pack.lock.json")["client"] if path.startswith("shaderpacks/"))
                rei = "config/roughlyenoughitems/config.json5"
                self.assertEqual(json.loads(client.read("overrides/configureddefaults/" + rei)),
                                 {"appearance": {"hideEntryPanelIfIdle": True, "scrollingEntryListWidget": True}})
                for path in ("options.txt", "config/iris.properties", "config/chloride-client.toml", rei,
                             "config/mc2_interactivefoliage.json", shader + ".txt"):
                    preset_path = "configureddefaults/" + path
                    self.assertEqual(client.read("overrides/" + preset_path), (root / "overrides/client" / preset_path).read_bytes())
                    self.assertNotIn("overrides/" + path, client.namelist())
                    self.assertFalse(any(name.endswith("/" + path) for name in server.namelist()))
                spyglass = "config/spyglass-improvements/settings.json"
                self.assertEqual(json.loads(client.read("overrides/configureddefaults/" + spyglass))["overlay"], 1)
                self.assertNotIn("overrides/" + spyglass, client.namelist())
                self.assertFalse(any(name.endswith("/" + spyglass) for name in server.namelist()))
                self.assertFalse(json.loads(client.read(defaults + "dynamicrenderdistance.json"))["enabled"])
                foliage = json.loads(client.read(defaults + "mc2_interactivefoliage.json"))
                self.assertEqual(foliage["blacklist"], [
                    {"block": "nomansland:frosted_grass[snowlogged=true]", "mode": "disabled"},
                ])
                chloride = ConfigParser()
                chloride.optionxform = str
                chloride.read_string(client.read(defaults + "chloride-client.toml").decode())
                self.assertEqual(chloride["fullscreen"]["mode"], '"BORDERLESS"')
                self.assertTrue(chloride.getboolean("fullscreen", "adaptiveSync"))
                self.assertEqual(chloride["overlay.fps"]["mode"], '"OFF"')
                self.assertEqual(chloride["world"]["leavesCulling"], '"ALL"')
                self.assertEqual(chloride["world"]["trueBrightness"], '"BRIGHTER"')
                self.assertTrue(chloride.getboolean("player", "clearSpectator"))
                self.assertEqual(chloride["darkness"]["mode"], '"DIM"')
                self.assertIn(b"auto_respawn=false", client.read(defaults + "cinematic_respawn.properties").splitlines())
                self.assertIn(b"enableAutoScale = false", client.read(defaults + "guiscaler-client.toml").splitlines())
                for key, action in (
                    ("l", "key_key.advancements"),
                    ("j", "key_key.promaid.angel_surrender"),
                    ("g", "key_key.punchy.triggerable.sword_inspect_rework"),
                    ("u", "key_key.punchy.triggerable.hyperpunchy_map_look"),
                    ("x", "key_key.touhou_little_maid.stt_chat.desc"),
                    ("h", "key_cos.key.opencosarmorinventory"),
                    ("k:ALT", "key_key.keybindatlas.cycle_sets"),
                    ("comma", "key_key.touhou_little_maid.dismount.desc"),
                    ("period", "key_key.ponderer.trigger_ponder"),
                ):
                    self.assertEqual([name for name, value in bindings if value == f"key.keyboard.{key}"], [action])
                self.assertCountEqual([name for name, value in bindings if value == "key.keyboard.z"],
                                      ["key_key.kubejs.wanzi.quick_help", "key_key.spyglass-improvements.use"])
                self.assertCountEqual([name for name, value in bindings if value == "key.keyboard.c"],
                                      ["key_quark.keybind.change_hotbar", "key_chloride.zoom"])
                self.assertEqual(dict(bindings)["key_key.renourisheddelight.view_nutrition"], "key.keyboard.left.shift")
                self.assertEqual([name for name, value in bindings if value == "key.mouse.4"], ["key_key.curios.open.desc"])
                self.assertEqual([name for name, value in bindings if value == "key.mouse.5"], ["key_key.satchels.toggle_satchel"])
                self.assertFalse(any(name.startswith(("key_key.mcgcore.", "key_key.stardewcraft.", "key_key.relics.",
                                                      "key_key.heracles.", "key_key.rpgprefabhouses."))
                                     for name, _ in bindings))
                packs = json.loads(next(line.split(":", 1)[1] for line in options if line.startswith("resourcePacks:")))
                self.assertEqual(packs[0], f"file/{fallback}")

            self.assertEqual(set(path.name for path in dist.iterdir()), {
                client_asset, server_asset, "RELEASE_NOTES.md", "shared.jar",
            })
            notes = (dist / "RELEASE_NOTES.md").read_text(encoding="utf-8")
            for text in (client_asset, server_asset, "补充汉化随客户端更新", "mods/manual.jar", "Fixture license",
                         "allow-flight=true", "server.properties", "启动前补齐对应端和双端的手动安装项"):
                self.assertIn(text, notes)
            self.assertNotIn("-zh_cn-", notes)
            self.assertIn("5. 拿到灯笼后，把鼠标移到它上面，看看怎么挂在腰间。想找些灵感，可以按 `L` 翻看「未至之境」进度。",
                          notes.splitlines())
            for obsolete in ("Heracles", "按 `H`", "按 H", "查看任务", "新手入门", "双击书本", "打开任务"):
                self.assertNotIn(obsolete, notes)

    def test_make_index_sets_env_and_skips_null_source(self):
        entries = [
            {"side": "both", "path": "mods/both.jar", "source": {"provider": "modrinth"}},
            {"side": "client", "path": "mods/client.jar", "source": {"provider": "modrinth"}},
            {"side": "client", "path": "mods/manual.jar", "source": None},
        ]
        downloads = {
            ("both", "mods/both.jar"): ("https://cdn.modrinth.com/both.jar", {"sha1": "a" * 40, "sha512": "b" * 128}, 10),
            ("client", "mods/client.jar"): ("https://cdn.modrinth.com/client.jar", {"sha1": "c" * 40, "sha512": "d" * 128}, 20),
        }
        index = build_release.make_index(entries, downloads, {"minecraft": "1.21.1", "neoforge": "21.1.268"}, "v1")
        self.assertEqual([f["path"] for f in index["files"]], ["mods/both.jar", "mods/client.jar"])
        self.assertEqual(index["files"][0]["env"], {"client": "required", "server": "required"})
        self.assertEqual(index["files"][1]["env"], {"client": "required", "server": "unsupported"})
        self.assertEqual(index["files"][0]["fileSize"], 10)

    def test_add_override_tree_packages_files_and_rejects_jars_and_symlinks(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            overrides = root / "overrides" / "server"
            (overrides / "config").mkdir(parents=True)
            cfg = overrides / "config" / "a.toml"
            cfg.write_text("k = 1\n", encoding="utf-8")
            archive_path = root / "out.zip"
            with patch.object(build_release, "ROOT", root):
                with ZipFile(archive_path, "w", ZIP_DEFLATED) as archive:
                    build_release.add_override_tree(archive, cfg, "overrides/configureddefaults/config/a.toml")
                    build_release.add_override_tree(archive, overrides / "config", "overrides/config")
                with ZipFile(archive_path) as archive:
                    self.assertEqual(sorted(archive.namelist()), [
                        "overrides/config/a.toml",
                        "overrides/configureddefaults/config/a.toml",
                    ])

                jar = overrides / "config" / "bad.jar"
                jar.write_bytes(b"jar")
                with ZipFile(archive_path, "w", ZIP_DEFLATED) as archive:
                    with self.assertRaisesRegex(ValueError, "cannot include override"):
                        build_release.add_override_tree(archive, overrides / "config", "overrides/config")
                jar.unlink()

                link = overrides / "config" / "link.toml"
                link.symlink_to(cfg)
                with ZipFile(archive_path, "w", ZIP_DEFLATED) as archive:
                    with self.assertRaisesRegex(ValueError, "cannot include override"):
                        build_release.add_override_tree(archive, overrides / "config", "overrides/config")

    def test_override_collision_preserves_original_entry(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            tree = root / "config"
            tree.mkdir()
            (tree / "a.toml").write_bytes(b"new")
            target = "overrides/config/a.toml"
            with patch.object(build_release, "ROOT", root), ZipFile(root / "out.zip", "w") as archive:
                archive.writestr(target, b"original")
                for source, prefix in ((tree, "overrides/config"), (tree / "a.toml", target.upper())):
                    with self.subTest(source=source), self.assertRaisesRegex(ValueError, re.escape(prefix)):
                        build_release.add_override_tree(archive, source, prefix)
                self.assertEqual(archive.namelist(), [target])
                self.assertEqual(archive.read(target), b"original")

    def test_unreadable_override_subdirectory_fails_build(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            tree = root / "overrides/server"
            nested = tree / "optional"
            nested.mkdir(parents=True)
            iterdir = Path.iterdir

            def read_directory(path):
                if path == nested:
                    raise PermissionError(str(path))
                return iterdir(path)

            with patch.object(build_release, "ROOT", root), ZipFile(root / "out.zip", "w") as archive, \
                    patch.object(Path, "iterdir", read_directory):
                with self.assertRaisesRegex(PermissionError, "optional"):
                    build_release.add_overrides(archive, "server", "overrides/server")

    def test_install_notes_describe_requirements_without_naming_launchers(self):
        notes = build_release.release_notes([], BASELINE, "v1", "c.mrpack", "s.zip")
        client = notes.split("## 安装客户端", 1)[1].split("## 安装服务端", 1)[0]
        for requirement in ("c.mrpack", "NeoForge", "`.mrpack`", "64 位 Java 21"):
            self.assertIn(requirement, client)
        for text in ("Axolotl Launcher", "Prism Launcher", "旧档", "升级前", "旧实例", "旧服", "只用副本"):
            self.assertNotIn(text, notes)

    def test_server_notes_link_locked_world_datapacks(self):
        client = load_lock(build_release.ROOT / "pack.lock.json")["client"]
        packs = [entry for path, entry in client.items() if path.startswith("datapacks/")]
        self.assertTrue(packs)
        self.assertFalse(any('Towers_Of_The_Wild_Reworked' in entry['path'] for entry in packs))
        notes = build_release.release_notes(packs, BASELINE, "v1", "c.mrpack", "s.zip")
        server = notes.split("## 安装服务端", 1)[1]
        kept = next(line for line in server.splitlines() if "`--force`" in line)
        self.assertEqual(set(re.findall(r"`(config/[^`]+)`", kept)), {
            "config/CSC/config.toml", "config/createfastschematiccannon-common.toml",
            "config/fight_club.toml", "config/vouch/vouch.toml", "config/moogs_structures.json",
            "config/quark-common.toml", "config/sprintify-common.toml", "config/tlm_agent_tweaks-common.toml",
        })
        self.assertIn('"Totem Of Holding" = true', server)
        self.assertNotIn("yagm.yaml", notes)
        self.assertIn("会被覆盖，包括 `config/curios-server.toml`", server)
        for entry in packs:
            self.assertIn(f"[`{Path(entry['path']).name}`]({entry['source']['release_url']})", server)
        for text in ("<level-name>/datapacks/", "/datapack list enabled", "/datapack enable", "保留原地形预设"):
            self.assertIn(text, server)

    def test_release_notes_uses_license_filename_stem(self):
        with TemporaryDirectory() as directory:
            root = Path(directory).resolve()
            lic = root / "licenses" / "Custom-Apache-2.0.txt"
            lic.parent.mkdir(parents=True)
            lic.write_text("Apache License", encoding="utf-8")
            entries = [{
                "side": "client",
                "path": "mods/patched.jar",
                "version": "1.0",
                "sha256": "0" * 64,
                "source": {
                    "provider": "bundled",
                    "upstream": {"patch_commit": "deadbeef"},
                    "license": "licenses/Custom-Apache-2.0.txt",
                },
            }]
            baseline = {"minecraft": "1.21.1", "neoforge": "21.1.268", "java": 21}
            with patch.object(build_release, "ROOT", root):
                notes = build_release.release_notes(entries, baseline, "v1", "c.mrpack", "s.zip")
            self.assertIn("<summary>Custom-Apache-2.0</summary>", notes)
            self.assertIn("Apache License", notes)
            self.assertIn("上游补丁提交 `deadbeef`", notes)
            entries[0]["source"]["patch_tool"] = "tools/PatchReiTags.java"
            del entries[0]["source"]["upstream"]["patch_commit"]
            with patch.object(build_release, "ROOT", root):
                notes = build_release.release_notes(entries, baseline, "v1", "c.mrpack", "s.zip")
            self.assertIn("整合包补丁 `tools/PatchReiTags.java`", notes)
            self.assertNotIn("上游补丁提交", notes)


if __name__ == "__main__":
    unittest.main()
