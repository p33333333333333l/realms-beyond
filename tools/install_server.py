"""Install the locked server pack into a NeoForge instance."""

import argparse
from concurrent.futures import ThreadPoolExecutor
from contextlib import contextmanager
import hashlib
from http.client import HTTPException
import json
import os
from pathlib import Path
import re
import shutil
import stat
import subprocess
import sys
import tempfile
import time
from urllib.error import HTTPError
from urllib.parse import quote, urlsplit, urlunsplit
from urllib.request import Request, urlopen
from zipfile import BadZipFile, ZipFile
import zlib


BUNDLE = Path(__file__).resolve().parent
CHUNK = 1024 * 1024
BUILD_HASHES = ("sha1", "sha256", "sha512")
# From the official NeoForge Maven .jar.sha256 sidecar for each installer.
NEOFORGE_INSTALLER_SHA256 = {
    "21.1.268": "6e9da1f350ab34b303ebdec2d446389bd176632d84b61f7ba52eb5a80086c8ff",
}
SOURCE_HOSTS = {
    "modrinth": {"cdn.modrinth.com"},
    "curseforge": {"edge.forgecdn.net", "mediafilez.forgecdn.net"},
    "github": {"github.com"},
}
# Self-hosted patched JARs may only come from this repository's release assets.
GITHUB_PREFIX = "/p33333333333333l/realms-beyond/releases/download/"
LEGACY_GITHUB_PREFIX = "/p33333333333333l/modpack-neoforge-1.21.1/releases/download/"
TERRAIN_PRESET = Path("world/datapacks/reterraforged-preset-1.21.1.zip")
INSTALL_IF_MISSING = {
    Path("config/CSC/config.toml"),
    Path("config/createfastschematiccannon-common.toml"),
    Path("config/fight_club.toml"),
    Path("config/vouch/vouch.toml"),
    Path("config/moogs_structures.json"),
    Path("config/quark-common.toml"),
    Path("config/sprintify-common.toml"),
    Path("config/tlm_agent_tweaks-common.toml"),
}
# Published server overrides from before Super Powers was removed in 82f54d5.
RETIRED_OVERRIDES = {
    Path("kubejs/data/minecraft/tags/function/load.json"):
        b'{\n  "values": ["wanzi:command_feedback"]\n}\n',
    Path("kubejs/data/wanzi/function/command_feedback.mcfunction"):
        b"# Initialize the Super Powers toggle regardless of which load function runs first.\n"
        b"scoreboard objectives add svm_ep.gamerule dummy\n"
        b"execute unless score sendCommandFeedback svm_ep.gamerule matches 0..1 run gamerule sendCommandFeedback true\n"
        b"execute unless score sendCommandFeedback svm_ep.gamerule matches 0..1 run scoreboard players set sendCommandFeedback svm_ep.gamerule 1\n",
}


def source_url(entry):
    source = entry["source"]
    provider = source.get("provider")
    key = {"modrinth": "url", "curseforge": "download_url", "github": "url"}.get(provider)
    raw = source.get(key)
    if not isinstance(raw, str):
        raise ValueError(f"{entry['path']}: missing official download URL")
    parts = urlsplit(raw)
    if parts.scheme != "https" or parts.netloc not in SOURCE_HOSTS[provider]:
        raise ValueError(f"{entry['path']}: unsupported download URL {raw}")
    if provider == "github":
        # Resolve historical locks against the renamed repository, never a reused old slug.
        for prefix in (GITHUB_PREFIX, LEGACY_GITHUB_PREFIX):
            if parts.path.startswith(prefix):
                asset = parts.path[len(prefix):]
                if re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9._-]*/[A-Za-z0-9][A-Za-z0-9._+-]*\.jar", asset):
                    return f"https://github.com{GITHUB_PREFIX}{asset}"
        raise ValueError(f"{entry['path']}: unsupported download URL {raw}")
    path = quote(parts.path, safe="/%!$&'()*+,;=:@")
    query = quote(parts.query, safe="/?%!$&'()*+,;=:@")
    return urlunsplit((parts.scheme, parts.netloc, path, query, ""))


def hash_stream(stream, output=None, *, algorithms=BUILD_HASHES):
    hashes = {name: hashlib.new(name) for name in algorithms}
    size = 0
    while chunk := stream.read(CHUNK):
        size += len(chunk)
        for digest in hashes.values():
            digest.update(chunk)
        if output is not None:
            output.write(chunk)
    return {name: digest.hexdigest() for name, digest in hashes.items()}, size


def check_hashes(hashes, expected):
    for name, digest in expected.items():
        if hashes[name] != digest:
            raise ValueError(f"{name.upper()} mismatch (expected {digest}, got {hashes[name]})")


def download(url, target, expected, *, algorithms=None):
    """Verify bytes before replacing the target, and retry transient transfer errors."""
    if algorithms is None:
        algorithms = expected
    request = Request(url, headers={"User-Agent": "realms-beyond release downloader"})
    for attempt in range(3):
        try:
            with tempfile.NamedTemporaryFile(dir=target.parent, delete=False) as output:
                pending = Path(output.name)
                try:
                    with urlopen(request, timeout=45) as stream:
                        if urlsplit(stream.geturl()).scheme != "https":
                            raise ValueError("download redirected away from HTTPS")
                        hashes, size = hash_stream(stream, output, algorithms=algorithms)
                    check_hashes(hashes, expected)
                    output.close()
                    pending.replace(target)
                    return hashes, size
                finally:
                    output.close()
                    pending.unlink(missing_ok=True)
        except HTTPError as exc:
            if attempt == 2 or (exc.code not in (408, 429) and exc.code < 500):
                raise
        except (OSError, HTTPException):
            if attempt == 2:
                raise
        time.sleep(2 ** attempt)


def regular_file_mode(path):
    """Return the mode of an existing regular file, or None for a missing path."""
    try:
        mode = path.lstat().st_mode
    except FileNotFoundError:
        return None
    if not stat.S_ISREG(mode):
        raise ValueError(f"expected a regular file at {path}")
    return mode


def mod_hashes(entry):
    expected = {"sha256": entry["sha256"].lower()}
    source = entry["source"]
    if "sha512" in source:
        digest = source["sha512"]
        if not isinstance(digest, str) or not re.fullmatch(r"[0-9a-fA-F]{128}", digest):
            raise ValueError(f"{entry['path']}: invalid source SHA-512")
        expected["sha512"] = digest.lower()
    return expected


def fetch_mod(entry, target, *, strict_cache=False):
    url = source_url(entry)
    expected = mod_hashes(entry)
    try:
        if regular_file_mode(target) is not None:
            with target.open("rb") as stream:
                hashes, size = hash_stream(stream)
            try:
                check_hashes(hashes, expected)
                return url, hashes, size
            except ValueError:
                if strict_cache:
                    raise
        hashes, size = download(url, target, expected, algorithms=BUILD_HASHES)
        return url, hashes, size
    except (ValueError, OSError, HTTPException) as exc:
        raise ValueError(f"{entry['path']} ({url}): {exc}") from exc


def run_mod_jobs(entries, submit):
    results, errors = {}, []
    with ThreadPoolExecutor(max_workers=10) as pool:
        jobs = [(entry, submit(pool, entry)) for entry in entries if entry["source"] is not None]
        for entry, job in jobs:
            try:
                results[entry["side"], entry["path"]] = job.result()
            except (OSError, ValueError) as exc:
                errors.append(str(exc))
    if errors:
        raise ValueError(f"{len(errors)} mod download(s) failed:\n" + "\n".join(errors))
    return results


def fetch_mods(entries, target_for, *, strict_cache=False):
    return run_mod_jobs(entries, lambda pool, entry: pool.submit(
        fetch_mod, entry, target_for(entry), strict_cache=strict_cache))


def stage_bundled_mod(relative, pending, expected):
    source = BUNDLE
    # Check the actual spelling even on case-insensitive filesystems.
    for name in ("bundled", *relative.split("/")):
        if not any(child.name == name for child in source.iterdir()):
            raise ValueError(f"missing or incorrectly cased path: {source / name}")
        source = source / name
        if source.is_symlink():
            raise ValueError(f"refusing to follow symlinks for {source}")
    regular_file_mode(source)
    with source.open("rb") as stream, pending.open("xb") as output:
        hashes, _ = hash_stream(stream, output, algorithms=expected)
    check_hashes(hashes, expected)


def stage_mod(entry, mods, staging):
    bundled = entry["source"].get("provider") == "bundled"
    if bundled:
        from verify_pack import JAR_PATH, SHA256

        if not JAR_PATH.fullmatch(entry["path"]):
            raise ValueError(f"invalid bundled JAR path: {entry['path']}")
        digest = entry.get("sha256")
        if not isinstance(digest, str) or not SHA256.fullmatch(digest):
            raise ValueError(f"{entry['path']}: invalid SHA-256")
    url = None if bundled else source_url(entry)
    expected = mod_hashes(entry)
    target = mods / Path(entry["path"]).name
    pending = staging / target.name
    try:
        if regular_file_mode(target) is not None:
            with target.open("rb") as stream:
                hashes, _ = hash_stream(stream, algorithms=expected)
            if hashes == expected:
                return None
        if bundled:
            stage_bundled_mod(entry["path"], pending, expected)
        else:
            download(url, pending, expected)
        return pending, target
    except (ValueError, OSError, HTTPException) as exc:
        raise ValueError(f"{entry['path']} ({url or 'bundled'}): {exc}") from exc


@contextmanager
def publish_files():
    """Keep the original files until the entire batch commits."""
    backups = {}
    published = {}
    committed = False

    def replace(pending, target):
        if target in published:
            pending.replace(target)
            return
        backup = None
        if regular_file_mode(target) is not None:
            # Keep recovery files on the same filesystem for atomic restoration.
            if target.parent not in backups:
                backups[target.parent] = Path(tempfile.mkdtemp(prefix=".install-backups-", dir=target.parent))
            backup = backups[target.parent] / target.name
            try:
                os.link(target, backup)
            except OSError:
                shutil.copy2(target, backup)
        pending.replace(target)
        published[target] = backup

    def commit():
        nonlocal committed
        committed = True

    try:
        yield replace, commit
    finally:
        rollback_errors = []
        if not committed:
            for target, backup in reversed(published.items()):
                try:
                    if backup is not None:
                        backup.replace(target)
                    else:
                        target.unlink(missing_ok=True)
                except OSError as exc:
                    rollback_errors.append(f"{target}: {exc}")
        if rollback_errors:
            recovery = "\n".join(f"recovery directory: {path}" for path in backups.values())
            raise OSError(f"file rollback failed\n{recovery}\n" + "\n".join(rollback_errors))
        for directory in backups.values():
            try:
                shutil.rmtree(directory)
            except OSError as exc:
                print(f"warning: could not clean up backups at {directory}: {exc}", file=sys.stderr)


def instance_path(instance, relative):
    path = instance / relative
    if path.resolve() != path:
        raise ValueError(f"refusing to follow symlinks for {path}")
    return path


def override_sources(directory):
    # Unlike rglob, iterdir propagates directory read errors.
    for source in directory.iterdir():
        if stat.S_ISDIR(source.lstat().st_mode):
            yield from override_sources(source)
        else:
            yield source


def check_terrain_preset(path):
    if not path.stat().st_size:
        raise ValueError(f"empty terrain preset: {path}")
    try:
        with path.open("rb") as stream, ZipFile(stream) as archive:
            bad = archive.testzip()
            if bad is not None:
                raise ValueError(f"corrupt entry: {bad}")
            for name, key in (("pack.mcmeta", "pack"),
                              ("data/reterraforged/reterraforged/worldgen/preset/preset.json", "world")):
                data = json.loads(archive.read(name))
                if not isinstance(data, dict) or not isinstance(data.get(key), dict):
                    raise ValueError(f"expected {key} object in {name}")
    except (BadZipFile, EOFError, KeyError, RuntimeError, ValueError, zlib.error) as exc:
        raise ValueError(f"invalid terrain preset: {path}: {exc}") from exc


def plan_overrides(instance, *, force=False):
    overrides = BUNDLE / "overrides" / "server"
    if overrides.is_symlink() or not overrides.is_dir():
        raise ValueError("bundle must contain an overrides/server directory")
    world = configured_world(instance)
    needs_terrain = not world_initialized(instance / world)
    sources = sorted(override_sources(overrides))
    terrain = overrides / TERRAIN_PRESET
    if needs_terrain and terrain not in sources:
        raise ValueError(f"missing required terrain preset file: {terrain}")
    files = []
    for source in sources:
        relative = source.relative_to(overrides)
        if relative in RETIRED_OVERRIDES:
            continue
        if source.suffix.lower() == ".jar":
            raise ValueError(f"JAR not allowed in overrides: {relative}")
        if regular_file_mode(source) is None:
            raise ValueError(f"missing override file: {source}")
        if relative == TERRAIN_PRESET:
            if not needs_terrain:
                continue
            check_terrain_preset(source)
            relative = world / "datapacks" / TERRAIN_PRESET.name
        target = instance_path(instance, relative)
        for parent in relative.parents:
            directory = instance / parent
            if directory.exists() and not directory.is_dir():
                raise ValueError(f"expected an override directory at {directory}")
        if regular_file_mode(target) is not None and source == terrain and not force:
            check_terrain_preset(target)
        files.append((source, target))
    return files


@contextmanager
def atomic_output(target, mode, replace=None):
    with tempfile.TemporaryDirectory(dir=target.parent) as directory:
        pending = Path(directory) / target.name
        with pending.open("wb") as output:
            yield output
            if mode is not None and os.name == "posix":
                os.fchmod(output.fileno(), mode & 0o777)
            output.flush()
            os.fsync(output.fileno())
        if replace is None:
            pending.replace(target)
        else:
            replace(pending, target)


def apply_overrides(instance, files, force, *, replace=None):
    kept = {}
    for source, target in files:
        if source == BUNDLE / "overrides" / "server" / TERRAIN_PRESET and world_initialized(target.parent.parent):
            continue
        relative = target.relative_to(instance)
        target = instance_path(instance, relative)
        mode = regular_file_mode(target)
        if mode is not None and (not force or relative in INSTALL_IF_MISSING):
            kept[relative] = source
            print(f"Kept existing {relative}")
            continue
        target.parent.mkdir(parents=True, exist_ok=True)
        with source.open("rb") as stream, atomic_output(target, mode, replace) as output:
            shutil.copyfileobj(stream, output)
    return kept


# Files from older releases that may still reference removed mods.
VILLAGE_TAG = Path("kubejs/data/minecraft/tags/worldgen/structure/village.json")
EPIC_SCRIPT = Path("kubejs/server_scripts/epic_villages.js")
OLD_STARTER_HOUSE = Path("kubejs/server_scripts/starter_house.js")
OLD_COPPER_FILES = tuple(Path("kubejs/data") / name for name in (
    "wanzi/recipe/unify/copper_nugget_manual_only.json", "c/tags/item/nuggets.json", "c/tags/item/nuggets/copper.json",
))
OLD_QUEST_HINT = Path("kubejs/server_scripts/quest_hint.js")
BACKROOMS_TAGS = [Path(f"kubejs/data/wanzi/tags/item/backrooms_{name}.json")
                  for name in ("drawer", "pantry", "garden")]
EPIC_IDS = {f"epic:village_{biome}" for biome in ("desert", "plains", "savanna", "snowy", "taiga")}
REMOVED_BACKROOMS_IDS = {
    "hexalia:shelf", "hexalia:ladle", "hexalia:mortar_and_pestle", "hexalia:rustic_bottle",
    "hexalia:herb_jar", "hexalia:salt_lamp", "hexalia:dahlia", "hexalia:begonia",
    "untitledduckmod:empty_duck_sack",
}


WITHER_FUNCTIONS = Path("kubejs/data/wither/function")
WITHER_SCRIPT = Path("kubejs/startup_scripts/wither_drops.js")
OLD_TOWERS = "Towers_Of_The_Wild_Reworked-v4.4.4+1.21-26.2-Regular.zip"


def warn_upgrade_files(instance, kept):
    issues = []
    for relative in (VILLAGE_TAG, *BACKROOMS_TAGS, EPIC_SCRIPT, OLD_QUEST_HINT, OLD_STARTER_HOUSE, *OLD_COPPER_FILES):
        try:
            target = instance_path(instance, relative)
            if regular_file_mode(target) is None:
                continue
            text = target.read_text(encoding="utf-8-sig")
            if relative in OLD_COPPER_FILES:
                if "turnkey_factory:copper_nugget" in text:
                    issues.append(f"{relative}: remove the old Turnkey Factory copper conversion or tag reference")
                continue
            if relative == EPIC_SCRIPT:
                if "mr_epic_structuresvillagesstandaloneedition" in text and "epic:worldgen/template_pool/" in text:
                    issues.append(f"{relative}: move the old Epic Villages script outside kubejs/")
                continue
            if relative == OLD_STARTER_HOUSE:
                if "PlayerEvents.loggedIn" in text and "wanziStarterHouse" in text:
                    issues.append(f"{relative}: move the old starter gift script outside kubejs/")
                continue
            if relative == OLD_QUEST_HINT:
                if "PlayerEvents.loggedIn" in text and "默认按 H 查看任务。" in text:
                    issues.append(f"{relative}: move the old quest hint script outside kubejs/")
                continue
            tag = json.loads(text)
            values = tag.get("values") if isinstance(tag, dict) else None
            if not isinstance(values, list):
                raise ValueError("expected a tag values array")
            required = set()
            for entry in values:
                if isinstance(entry, dict) and entry.get("required", True):
                    entry = entry.get("id")
                if isinstance(entry, str):
                    required.add(entry)
            stale = required & (EPIC_IDS if relative == VILLAGE_TAG else REMOVED_BACKROOMS_IDS)
            if stale:
                issues.append(f"{relative}: replace or merge from overrides/server/ to remove {', '.join(sorted(stale))}")
        except (OSError, ValueError, RuntimeError) as exc:
            issues.append(f"{relative}: could not check file, please inspect manually ({exc})")
    try:
        if regular_file_mode(BUNDLE / "overrides/server" / WITHER_SCRIPT) is not None:
            for relative, source in kept.items():
                if relative != WITHER_SCRIPT and WITHER_FUNCTIONS not in relative.parents:
                    continue
                target = instance_path(instance, relative)
                if regular_file_mode(target) is None or target.read_bytes() != source.read_bytes():
                    issues.append(f"{relative} differs from this release. Merge the complete kubejs/data/wither/ "
                                  f"and {WITHER_SCRIPT} together from overrides/server/")
                    break
    except (OSError, ValueError, RuntimeError) as exc:
        issues.append(f"could not check Wither functions and {WITHER_SCRIPT}, please inspect manually ({exc})")
    try:
        towers = configured_world(instance) / "datapacks" / OLD_TOWERS
        if regular_file_mode(instance_path(instance, towers)) is not None:
            issues.append(f"{towers}: disable this old Towers pack only on a copy of the world")
    except (OSError, ValueError, RuntimeError) as exc:
        issues.append(f"could not check {OLD_TOWERS}, please inspect manually ({exc})")
    if issues:
        print("warning: installation succeeded, but upgrade files need review before startup. "
              "Back up the instance first:\n  " + "\n  ".join(issues), file=sys.stderr)


def remove_retired_overrides(instance):
    targets = []
    # The tag calls the function. Keep both if either file is custom or missing.
    for relative, published in RETIRED_OVERRIDES.items():
        try:
            target = instance_path(instance, relative)
            if not stat.S_ISREG(target.lstat().st_mode):
                return
            with target.open("rb") as stream:
                if stream.read(len(published) + 1) != published:
                    return
        except (FileNotFoundError, NotADirectoryError, ValueError):
            return
        except OSError as exc:
            raise OSError(f"could not check {relative}: {exc}") from exc
        targets.append(target)

    # Remove the tag first so an interrupted cleanup cannot leave a dangling reference.
    for target in targets:
        try:
            target.unlink()
        except OSError as exc:
            raise OSError(f"could not remove {target.relative_to(instance)}: {exc}") from exc
        print(f"Removed retired {target.relative_to(instance)}")


DEFAULT_WORLD_PROPERTIES = b"level-type=minecraft:normal\nlevel-name=world\n"
NEW_WORLD_DEFAULTS = {"difficulty": b"difficulty=normal", "allow-flight": b"allow-flight=true"}
DEFAULT_SERVER_PROPERTIES = DEFAULT_WORLD_PROPERTIES + b"\n".join(NEW_WORLD_DEFAULTS.values()) + b"\n"
LEGACY_TRANSLATION_URL = re.compile(
    rf"https://github\.com{re.escape(LEGACY_GITHUB_PREFIX)}[A-Za-z0-9][A-Za-z0-9._-]*/"
    r"modpack-neoforge-1\.21\.1-zh_cn-[0-9a-f]{12}\.zip"
)
LEGACY_TRANSLATION_KEYS = {"resource-pack", "resource-pack-sha1", "require-resource-pack", "resource-pack-prompt"}


def unescape_property(value, encoding):
    escapes = {"t": "\t", "n": "\n", "r": "\r", "f": "\f"}

    def decode(match):
        if match[1]:
            return chr(int(match[1], 16))
        if match[2] == "u":
            raise ValueError(r"server.properties: invalid Unicode escape; expected \u followed by four hex digits")
        return escapes.get(match[2], match[2])

    return re.sub(r"\\(?:u([0-9a-fA-F]{4})|(.))", decode, value.decode(encoding))


def property_records(text):
    """Yield raw bytes and the logical key and value of each property."""
    # Minecraft loads UTF-8 properties and falls back to ISO-8859-1 for older files.
    try:
        text.decode("utf-8")
    except UnicodeDecodeError:
        encoding = "latin-1"
    else:
        encoding = "utf-8"
    lines = iter(re.findall(rb"([^\r\n]*)(\r\n|\r|\n)|([^\r\n]+)\Z", text))
    for body, ending, tail in lines:
        body = body or tail
        raw = [body + ending]
        logical = body.lstrip(b" \t\f")
        # A lone continuation leaves Java's logical line empty, so the next line can start a comment.
        if logical in (b"", b"\\") or logical.startswith((b"#", b"!")):
            yield raw[0], None, None
            continue
        continued = (len(body) - len(body.rstrip(b"\\"))) % 2
        while continued:
            logical = logical[:-1]
            next_line = next(lines, None)
            if next_line is None:
                break
            body, ending, tail = next_line
            body = body or tail
            raw.append(body + ending)
            logical += body.lstrip(b" \t\f")
            continued = (len(body) - len(body.rstrip(b"\\"))) % 2
        match = re.match(rb"((?:\\.|[^\\ \t\f:=])*)[ \t\f]*[:=]?[ \t\f]*(.*)", logical)
        yield b"".join(raw), unescape_property(match[1], encoding), unescape_property(match[2], encoding)


def configured_world(instance):
    properties = instance_path(instance, "server.properties")
    if regular_file_mode(properties) is None:
        return Path("world")
    return world_from_records(property_records(properties.read_bytes()))


def world_from_records(records):
    name = "world"
    for _, key, value in records:
        if key == "level-name":
            name = value
    # Java properties encode supplemental characters as pairs of UTF-16 escapes.
    world = Path(name.encode("utf-16", "surrogatepass").decode("utf-16"))
    if world.anchor or ".." in world.parts or "\0" in name:
        raise ValueError(f"level-name must identify a world within the instance: {name!r}")
    return world


def world_initialized(world):
    for filename in ("level.dat", "level.dat_old"):
        try:
            (world / filename).lstat()
        except (FileNotFoundError, NotADirectoryError):
            continue
        return True
    return False


def update_server_properties(path, *, replace=None):
    mode = regular_file_mode(path)
    if mode is None:
        initialized = world_initialized(path.parent / "world")
        with atomic_output(path, mode, replace) as output:
            output.write(DEFAULT_WORLD_PROPERTIES if initialized else DEFAULT_SERVER_PROPERTIES)
        return

    original = path.read_bytes()
    records = list(property_records(original))
    urls = [value for _, key, value in records if key == "resource-pack"]
    # Leave mixed duplicate URLs alone because the companion properties may belong to a custom pack.
    remove_pack = bool(urls) and all(LEGACY_TRANSLATION_URL.fullmatch(url) for url in urls)
    keys = {key for _, key, _ in records}
    missing = [line for key, line in NEW_WORLD_DEFAULTS.items() if key not in keys]
    if missing and world_initialized(path.parent / world_from_records(records)):
        missing.clear()
    if not remove_pack and not missing:
        return
    with atomic_output(path, mode, replace) as output:
        if missing:
            # Prepend so an unfinished continuation at EOF cannot absorb the new key.
            ending = re.search(rb"\r\n|\r|\n", original)
            for line in missing:
                output.write(line + (ending[0] if ending else b"\n"))
        for raw, key, _ in records:
            if not remove_pack or key not in LEGACY_TRANSLATION_KEYS:
                output.write(raw)
    if remove_pack:
        print(f"Removed legacy translation resource pack settings from {path.name}")


def check_mod_targets(instance, mods, expected):
    if mods.exists():
        for jar in sorted(mods.iterdir()):
            relative = f"mods/{jar.name}"
            if (jar.name.lower().endswith(".jar") and relative not in expected
                    and not stat.S_ISDIR(jar.lstat().st_mode)):
                if jar.name.lower().startswith("heracles-neoforge-"):
                    raise ValueError(f"extra: {relative}; move the old Heracles JAR outside mods/ before retrying")
                raise ValueError(f"extra: {relative}")
    for relative in expected:
        regular_file_mode(instance / relative)


def install_neoforge(instance, version):
    digest = NEOFORGE_INSTALLER_SHA256.get(version)
    if digest is None:
        raise ValueError(f"no pinned NeoForge installer SHA-256 for {version}")
    filename = f"neoforge-{version}-installer.jar"
    url = f"https://maven.neoforged.net/releases/net/neoforged/neoforge/{version}/{filename}"
    with tempfile.TemporaryDirectory() as directory:
        installer = Path(directory) / filename
        download(url, installer, {"sha256": digest})
        subprocess.run(["java", "-jar", str(installer), "--installServer"], cwd=instance, check=True)


# Country Roads: cap scan threads; deferAll lets chunks loaded by tickets (Infinite Railways)
# generate without waiting for road plans, the roads are painted in afterwards.
JVM_ARGS = ("-Dcountryroads.scanThreads=3", "-Dcountryroads.deferAll=true")


def ensure_jvm_args(path, *, replace=None):
    mode = regular_file_mode(path)
    text = path.read_bytes() if mode is not None else b""
    keys = set()
    for line in text.splitlines():
        # Keep quoted arguments together, including spaces and '#' in values.
        for token in re.findall(rb'''(?:[^\s'"#]+|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')+|#''', line):
            if token == b"#":
                break
            keys.add(token.partition(b"=")[0].replace(b'"', b'').replace(b"'", b''))
    missing = [arg for arg in JVM_ARGS if arg.partition("=")[0].encode("ascii") not in keys]
    if missing:
        newline = b"\r\n" if b"\r\n" in text else b"\n"
        with atomic_output(path, mode, replace) as output:
            output.write(text)
            if text and not text.endswith((b"\n", b"\r")):
                output.write(newline)
            for arg in missing:
                output.write(arg.encode("ascii") + newline)
        print(f"Added {' '.join(missing)} to {path.name}")


def check_manual_mods(instance, manual):
    from verify_pack import sha256_of

    errors = []
    for relative, entry in sorted(manual.items()):
        target = instance / relative
        if regular_file_mode(target) is None:
            errors.append(f"missing: {relative}")
            continue
        wanted, got = entry["sha256"].lower(), sha256_of(target)
        if wanted != got:
            errors.append(f"SHA256 mismatch: {relative} (expected {wanted}, got {got})")
    return errors


def report_mod_errors(instance, manual, errors, allowed):
    for path, entry in sorted(manual.items()):
        if any(error == f"missing: {path}" or error.startswith((f"SHA256 mismatch: {path} (",
                                                                f"not a regular JAR file: {path}"))
               for error in errors):
            print(f"Manual install: obtain the exact locked JAR and place it at {instance / path} "
                  f"(SHA-256 {entry['sha256']}).", file=sys.stderr)
    for error in errors:
        print(error + (" (allowed manual install)" if error in allowed else ""), file=sys.stderr)


def install(args):
    from verify_pack import BASELINE, load_lock, verify

    expected = load_lock(BUNDLE / "pack.lock.json")["server"]
    manual = {path: entry for path, entry in expected.items() if entry["source"] is None}
    allowed = {f"missing: {path}" for path in manual} if args.allow_missing else set()
    instance = args.target.resolve()
    mods = instance_path(instance, "mods")
    check_mod_targets(instance, mods, expected)
    overrides = plan_overrides(instance, force=args.force)
    regular_file_mode(instance_path(instance, "server.properties"))
    regular_file_mode(instance_path(instance, "user_jvm_args.txt"))
    if args.accept_eula:
        regular_file_mode(instance_path(instance, "eula.txt"))
    errors = check_manual_mods(instance, manual)
    if any(error not in allowed for error in errors):
        report_mod_errors(instance, manual, errors, allowed)
        return 1

    mods.mkdir(parents=True, exist_ok=True)
    if not args.skip_neoforge:
        install_neoforge(instance, BASELINE["neoforge"])
    with tempfile.TemporaryDirectory(prefix=".jar-staging-", dir=mods) as directory:
        staging = Path(directory)
        staged = run_mod_jobs(expected.values(), lambda pool, entry: pool.submit(stage_mod, entry, mods, staging))
        changes = [change for change in staged.values() if change is not None]
        print(f"Checked {len(staged)} automatically managed server JAR(s)")

        with publish_files() as (replace, commit):
            for pending, target in changes:
                replace(pending, target)
            errors = verify(instance, expected)
            report_mod_errors(instance, manual, errors, allowed)
            if any(error not in allowed for error in errors):
                return 1
            kept = apply_overrides(instance, overrides, args.force, replace=replace)
            ensure_jvm_args(instance_path(instance, "user_jvm_args.txt"), replace=replace)
            update_server_properties(instance_path(instance, "server.properties"), replace=replace)
            if args.accept_eula:
                eula = instance_path(instance, "eula.txt")
                with atomic_output(eula, regular_file_mode(eula), replace) as output:
                    output.write(b"eula=true\n")
            commit()
    try:
        remove_retired_overrides(instance)
    except OSError as exc:
        print(f"warning: installation succeeded, but retired override cleanup failed: {exc}", file=sys.stderr)
    warn_upgrade_files(instance, kept)
    print(f"server: verified {len(expected) - len(errors)} of {len(expected)} locked JAR(s)")
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("target", type=Path, help="NeoForge instance directory")
    parser.add_argument("--skip-neoforge", action="store_true", help="skip NeoForge installation")
    parser.add_argument("--force", action="store_true",
                        help="replace existing override files except "
                             + ", ".join(path.as_posix() for path in sorted(INSTALL_IF_MISSING)) + " "
                             "and the terrain preset of an initialized world")
    parser.add_argument("--accept-eula", action="store_true", help="accept the Minecraft EULA and write eula.txt")
    parser.add_argument("--allow-missing", action="store_true", help="allow missing source=null JARs only")
    try:
        return install(parser.parse_args())
    except (ValueError, OSError, RuntimeError, HTTPException, subprocess.CalledProcessError) as exc:
        print(f"error: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
