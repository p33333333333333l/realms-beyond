import hashlib
import io
import json
import os
import tempfile
from argparse import Namespace
from contextlib import contextmanager
from pathlib import Path
from threading import Event
import unittest
from unittest.mock import patch
from zipfile import ZipFile

from tools import install_server
import verify_pack


LEGACY_PACK_URL = ("https://github.com/p33333333333333l/modpack-neoforge-1.21.1/releases/download/v1.0.0/"
                   "modpack-neoforge-1.21.1-zh_cn-012345abcdef.zip").encode("ascii")
TERRAIN_PRESET_NAME = "reterraforged-preset-1.21.1.zip"
RETIRED_LOAD_TAG = "kubejs/data/minecraft/tags/function/load.json"
RETIRED_FUNCTION = "kubejs/data/wanzi/function/command_feedback.mcfunction"
PUBLISHED_LOAD_TAG = b'{\n  "values": ["wanzi:command_feedback"]\n}\n'
PUBLISHED_FUNCTION = (
    b"# Initialize the Super Powers toggle regardless of which load function runs first.\n"
    b"scoreboard objectives add svm_ep.gamerule dummy\n"
    b"execute unless score sendCommandFeedback svm_ep.gamerule matches 0..1 run gamerule sendCommandFeedback true\n"
    b"execute unless score sendCommandFeedback svm_ep.gamerule matches 0..1 run scoreboard players set sendCommandFeedback svm_ep.gamerule 1\n"
)


class JarResponse(io.BytesIO):
    def geturl(self):
        return "https://cdn.modrinth.com/"


class InstallServerTests(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        root = Path(temporary.name).resolve()
        self.instance = root / "instance"
        self.bundle = root / "bundle"
        self.override = self.bundle / "overrides" / "server" / "config" / "preset.toml"
        self.override.parent.mkdir(parents=True)
        self.override.write_bytes(b"bundled preset")
        self.terrain = self.bundle / "overrides" / "server" / "world" / "datapacks" / TERRAIN_PRESET_NAME
        self.terrain.parent.mkdir(parents=True)
        with ZipFile(self.terrain, "w") as archive:
            archive.writestr("pack.mcmeta", '{"pack": {"pack_format": 48}}')
            archive.writestr("data/reterraforged/reterraforged/worldgen/preset/preset.json", '{"world": {}}')
            archive.writestr("data/extra.json", '{"value": 1}')
        self.target = self.instance / "config" / "preset.toml"
        bundle = patch.object(install_server, "BUNDLE", self.bundle)
        bundle.start()
        self.addCleanup(bundle.stop)

    def test_neoforge_uses_pinned_digest(self):
        with patch.object(install_server, "download") as download, \
                patch.object(install_server.subprocess, "run") as java:
            install_server.install_neoforge(self.instance, "21.1.268")
        url, target, hashes = download.call_args.args
        self.assertEqual(url, "https://maven.neoforged.net/releases/net/neoforged/neoforge/"
                              "21.1.268/neoforge-21.1.268-installer.jar")
        self.assertEqual(hashes, {
            "sha256": "6e9da1f350ab34b303ebdec2d446389bd176632d84b61f7ba52eb5a80086c8ff",
        })
        java.assert_called_once_with(["java", "-jar", str(target), "--installServer"],
                                     cwd=self.instance, check=True)

    def test_corrupt_installer_is_never_executed(self):
        class Response(io.BytesIO):
            def geturl(self):
                return "https://maven.neoforged.net/"

        with patch.object(install_server, "urlopen", return_value=Response(b"corrupt")), \
                patch.object(install_server.subprocess, "run") as java:
            with self.assertRaisesRegex(ValueError, "SHA256 mismatch"):
                install_server.install_neoforge(self.instance, "21.1.268")
            java.assert_not_called()

    def test_unpinned_version_stops_before_download(self):
        with patch.object(install_server, "download") as download, \
                patch.object(install_server.subprocess, "run") as java:
            with self.assertRaisesRegex(ValueError, "no pinned NeoForge installer"):
                install_server.install_neoforge(self.instance, "21.1.999")
            download.assert_not_called()
            java.assert_not_called()

    def test_partial_override_copy_preserves_old_file(self):
        self.target.parent.mkdir(parents=True)
        self.target.write_bytes(b"local preset")
        files = install_server.plan_overrides(self.instance)

        def fail_after_writing(source, output):
            output.write(source.read(4))
            raise OSError("disk full")

        with patch.object(install_server.shutil, "copyfileobj", side_effect=fail_after_writing):
            with self.assertRaisesRegex(OSError, "disk full"):
                install_server.apply_overrides(self.instance, files, force=True)
        self.assertEqual(self.target.read_bytes(), b"local preset")
        self.assertEqual(list(self.target.parent.iterdir()), [self.target])

        install_server.apply_overrides(self.instance, files, force=True)
        self.assertEqual(self.target.read_bytes(), b"bundled preset")

    def test_install_preserves_existing_configs_with_force(self):
        presets = ("config/CSC/config.toml", "config/createfastschematiccannon-common.toml",
                   "config/vouch/vouch.toml", "config/moogs_structures.json", "config/quark-common.toml",
                   "config/fight_club.toml", "config/sprintify-common.toml", "config/tlm_agent_tweaks-common.toml")
        for relative in presets:
            source = self.bundle / "overrides" / "server" / relative
            source.parent.mkdir(parents=True, exist_ok=True)
            source.write_bytes(b"bundled default")

        self.assertEqual(self.install_jars([]), 0)
        for relative in presets:
            target = self.instance / relative
            self.assertEqual(target.read_bytes(), b"bundled default")
            target.write_bytes(b"local settings\r\n")
        self.target.write_bytes(b"old preset")

        self.assertEqual(self.install_jars([], force=True), 0)
        for relative in presets:
            self.assertEqual((self.instance / relative).read_bytes(), b"local settings\r\n")
        self.assertEqual(self.target.read_bytes(), b"bundled preset")

    def assert_new_install_rejected(self, error, message):
        with patch.object(install_server, "install_neoforge") as neoforge:
            with self.assertRaisesRegex(error, message):
                self.install_jars([], skip_neoforge=False, accept_eula=True)
            neoforge.assert_not_called()
        self.assertFalse(self.instance.exists())

    def test_missing_terrain_stops_before_writes(self):
        self.terrain.unlink()
        self.assert_new_install_rejected(ValueError, TERRAIN_PRESET_NAME)

    def test_empty_terrain_stops_before_writes(self):
        self.terrain.write_bytes(b"")
        self.assert_new_install_rejected(ValueError, "empty terrain preset")

    def test_broken_terrain_stops_before_writes(self):
        original = self.terrain.read_bytes()
        for contents in (original[:96], original.replace(b'"value": 1', b'"value": 2')):
            with self.subTest(size=len(contents)):
                self.terrain.write_bytes(contents)
                self.assert_new_install_rejected(ValueError, "invalid terrain preset")

    def test_unrelated_or_malformed_datapack_is_not_a_terrain_preset(self):
        for preset in (None, '{', '{"world": null}'):
            with self.subTest(preset=preset):
                with ZipFile(self.terrain, "w") as archive:
                    archive.writestr("pack.mcmeta", '{"pack": {"pack_format": 48}}')
                    if preset is not None:
                        archive.writestr("data/reterraforged/reterraforged/worldgen/preset/preset.json", preset)
                self.assert_new_install_rejected(ValueError, "invalid terrain preset")

    def test_force_can_repair_invalid_preset_only_before_world_creation(self):
        preset = self.instance / "custom" / "datapacks" / TERRAIN_PRESET_NAME
        preset.parent.mkdir(parents=True)
        (self.instance / "server.properties").write_bytes(b"level-name=custom\n")
        preset.touch()
        self.assert_install_stops_before_writes("empty terrain preset", force=False)
        self.assertFalse((self.instance / "mods").exists())
        self.assertEqual(preset.read_bytes(), b"")
        self.assertEqual(self.install_jars([], force=True), 0)
        self.assertEqual(preset.read_bytes(), self.terrain.read_bytes())

    def test_terrain_directory_stops_before_writes(self):
        self.terrain.unlink()
        self.terrain.mkdir()
        self.assert_new_install_rejected(ValueError, TERRAIN_PRESET_NAME)

    def test_unreadable_terrain_stops_before_writes(self):
        original_open = Path.open

        def fail_open(path, *args, **kwargs):
            if path == self.terrain:
                raise PermissionError("unreadable terrain")
            return original_open(path, *args, **kwargs)

        with patch.object(Path, "open", fail_open):
            self.assert_new_install_rejected(PermissionError, "unreadable terrain")

    def test_unreadable_override_directory_stops_before_writes(self):
        original_iterdir = Path.iterdir

        def fail_iterdir(path):
            if path == self.override.parent:
                raise PermissionError("unreadable config directory")
            return original_iterdir(path)

        with patch.object(Path, "iterdir", fail_iterdir):
            self.assert_new_install_rejected(PermissionError, "unreadable config directory")

    def test_install_preserves_initialized_world_terrain_with_force(self):
        world = self.instance / "world"
        preset = world / "datapacks" / TERRAIN_PRESET_NAME
        preset.parent.mkdir(parents=True)
        preset.write_bytes(b"old terrain")
        (world / "level.dat").write_bytes(b"existing world")
        self.assertEqual(self.install_jars([], force=True), 0)
        self.assertEqual(preset.read_bytes(), b"old terrain")
        self.assertEqual(self.target.read_bytes(), b"bundled preset")

    def test_install_skips_missing_preset_in_configured_existing_world(self):
        world = self.instance / "custom map"
        world.mkdir(parents=True)
        (world / "level.dat").write_bytes(b"existing world")
        properties = self.instance / "server.properties"
        original = b"level-name=world\r\nlevel\\u002dname : custom\\\r\n    \\ map\r\n"
        properties.write_bytes(original)
        self.assertEqual(self.install_jars([], force=True), 0)
        self.assertEqual(properties.read_bytes(), original)
        self.assertFalse((world / "datapacks").exists())
        self.assertFalse((self.instance / "world").exists())

    def test_comment_after_empty_continuation_does_not_hide_existing_world(self):
        world = self.instance / "saved"
        world.mkdir(parents=True)
        (world / "level.dat").touch()
        properties = self.instance / "server.properties"
        for marker in (b"#", b"!"):
            with self.subTest(marker=marker):
                original = b"level-name=first\n  \\\n  " + marker + b" comment\\\nlevel-name=saved\n"
                properties.write_bytes(original)
                self.assertEqual(self.install_jars([], force=True), 0)
                self.assertFalse((self.instance / "first").exists())
                self.assertEqual(properties.read_bytes(), original)

    def test_invalid_unicode_escape_stops_before_install(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        for original in (br"motd=\u123", br"level-\u00XX=map", br"level-name=bad\unicode"):
            with self.subTest(original=original):
                path.write_bytes(original)
                with self.assertRaisesRegex(ValueError, "server.properties.*Unicode"):
                    self.install_jars([])
                self.assertEqual(path.read_bytes(), original)
                self.assertEqual(list(self.instance.iterdir()), [path])

    def test_escaped_backslash_and_continued_comment_marker_are_literal(self):
        text = b"# \\uXYZ\nlevel-name=\\u4e16\\u754c\\\n #map\nmotd=\\\\user\n"
        self.assertEqual(install_server.world_from_records(install_server.property_records(text)), Path("世界#map"))

    def test_install_seeds_new_custom_world_even_if_default_world_exists(self):
        default_world = self.instance / "world"
        default_world.mkdir(parents=True)
        (default_world / "level.dat").write_bytes(b"unrelated world")
        properties = self.instance / "server.properties"
        properties.write_bytes("level-name=自定义\n".encode())
        self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(properties.read_bytes(), "difficulty=normal\nallow-flight=true\nlevel-name=自定义\n".encode())
        self.assertEqual((self.instance / "自定义" / "datapacks" / TERRAIN_PRESET_NAME).read_bytes(), self.terrain.read_bytes())
        self.assertFalse((default_world / "datapacks").exists())

    def test_install_seeds_new_default_world(self):
        self.assertEqual(self.install_jars([]), 0)
        preset = self.instance / "world" / "datapacks" / TERRAIN_PRESET_NAME
        self.assertEqual(preset.read_bytes(), self.terrain.read_bytes())

    def test_existing_world_does_not_require_bundled_terrain(self):
        self.terrain.unlink()
        world = self.instance / "world"
        world.mkdir(parents=True)
        (world / "level.dat").write_bytes(b"existing world")
        self.assertEqual(self.install_jars([], force=True), 0)
        self.assertFalse((world / "datapacks").exists())

    def test_install_preserves_world_with_only_recovery_metadata(self):
        world = self.instance / "world"
        world.mkdir(parents=True)
        (world / "level.dat_old").write_bytes(b"recoverable world")
        self.assertEqual(self.install_jars([], force=True), 0)
        properties = (self.instance / "server.properties").read_bytes()
        self.assertNotIn(b"difficulty", properties)
        self.assertNotIn(b"allow-flight", properties)
        self.assertFalse((world / "datapacks").exists())

    def test_new_world_preserves_explicit_difficulty(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        for original in (b"difficulty=hard", b"difficulty", b"  diff\\u0069cul\\\r\n ty : easy\r\n"):
            with self.subTest(original=original):
                path.write_bytes(original)
                self.assertEqual(self.install_jars([], force=True), 0)
                ending = b"\r\n" if b"\r\n" in original else b"\n"
                self.assertEqual(path.read_bytes(), b"allow-flight=true" + ending + original)

    def test_new_world_preserves_explicit_allow_flight(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        for original in (b"allow-flight=false", b"allow-flight", b"  allow\\u002dfl\\\n ight : false\n"):
            with self.subTest(original=original):
                path.write_bytes(original)
                self.assertEqual(self.install_jars([], force=True), 0)
                self.assertEqual(path.read_bytes(), b"difficulty=normal\n" + original)

    def test_new_world_adds_defaults_once_without_changing_custom_properties(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        original = b"!difficulty=hard\rresource-pack=https://example.com/custom.zip\rmotd=\xff\\"
        path.write_bytes(original)
        for _ in range(2):
            self.assertEqual(self.install_jars([]), 0)
            self.assertEqual(path.read_bytes(), b"difficulty=normal\rallow-flight=true\r" + original)

    def test_kubejs_upgrade_warns_once_for_preserved_files_and_rechecks_after_force(self):
        tags = {
            'kubejs/data/minecraft/tags/worldgen/structure/village.json': [
                'epic:village_desert', 'epic:village_plains', 'epic:village_savanna',
                'epic:village_snowy', 'epic:village_taiga'],
            'kubejs/data/wanzi/tags/item/backrooms_drawer.json': [
                'hexalia:shelf', 'hexalia:ladle', 'hexalia:mortar_and_pestle', 'hexalia:rustic_bottle',
                'untitledduckmod:empty_duck_sack'],
            'kubejs/data/wanzi/tags/item/backrooms_pantry.json': ['hexalia:herb_jar', 'hexalia:salt_lamp'],
            'kubejs/data/wanzi/tags/item/backrooms_garden.json': ['hexalia:dahlia', 'hexalia:begonia'],
        }
        current = b'{"values":["minecraft:example"]}'
        for relative in tags:
            source = self.bundle / 'overrides/server' / relative
            source.parent.mkdir(parents=True, exist_ok=True)
            source.write_bytes(current)
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue(), '')

        originals = {path: json.dumps({'values': ids + ['custom:extra']}).encode() for path, ids in tags.items()}
        hint = Path('kubejs/server_scripts/quest_hint.js')
        originals[hint] = "PlayerEvents.loggedIn(e => e.player.tell('默认按 H 查看任务。'))".encode()
        sickle = Path('kubejs/data/wanzi_sickle.zip')
        originals[sickle] = b'PK\x80'
        starter = Path('kubejs/server_scripts/starter_house.js')
        originals[starter] = b"PlayerEvents.loggedIn(e => e.player.persistentData.getBoolean('wanziStarterHouse'))"
        script = 'kubejs/server_scripts/epic_villages.js'
        originals[script] = (b"const mod = 'mr_epic_structuresvillagesstandaloneedition'\n"
                             b"event.json('epic:worldgen/template_pool/' + path, {})")
        for relative, data in originals.items():
            target = self.instance / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        warning = stderr.getvalue()
        self.assertEqual(warning.count('warning:'), 1)
        for phrase in ('Back up', 'replace or merge', 'move the old Epic Villages script',
                       'move the old quest hint script'):
            self.assertIn(phrase, warning)
        for relative, data in originals.items():
            self.assertIn(str(Path(relative)), warning)
            self.assertEqual((self.instance / relative).read_bytes(), data)
            for identifier in tags.get(relative, []):
                self.assertIn(identifier, warning)

        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([], force=True), 0)
        self.assertIn(str(hint), stderr.getvalue())
        self.assertEqual((self.instance / hint).read_bytes(), originals[hint])
        self.assertIn(str(Path(script)), stderr.getvalue())
        self.assertEqual((self.instance / script).read_bytes(), originals[script])
        for relative in tags:
            self.assertNotIn(str(Path(relative)), stderr.getvalue())
            self.assertEqual((self.instance / relative).read_bytes(), current)

        self.assertIn('move the obsolete sickle tag filter', stderr.getvalue())
        self.assertIn('move the old starter gift script', stderr.getvalue())
        self.assertEqual((self.instance / starter).read_bytes(), originals[starter])
        self.assertEqual((self.instance / sickle).read_bytes(), originals[sickle])
        (self.instance / sickle).unlink()
        (self.instance / starter).unlink()
        (self.instance / hint).unlink()
        (self.instance / script).unlink()
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue(), '')

    def test_old_copper_files_warn_without_deleting_custom_data(self):
        for relative in install_server.OLD_COPPER_FILES:
            target = self.instance / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_text('{"remove":["turnkey_factory:copper_nugget"]}')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([], force=True), 0)
        for relative in install_server.OLD_COPPER_FILES:
            self.assertIn(str(relative), stderr.getvalue())
            self.assertIn('turnkey_factory:copper_nugget', (self.instance / relative).read_text())
            (self.instance / relative).write_text('{"values":["custom:copper"]}')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue(), '')

    def test_kubejs_upgrade_ignores_custom_script_and_optional_or_unrelated_ids(self):
        custom = {
            install_server.EPIC_SCRIPT: b"console.log('custom')",
            install_server.VILLAGE_TAG: b'{"values":["epic:igloo","epic:village_custom"],"note":"epic:village_desert"}',
            install_server.BACKROOMS_TAGS[0]: (
                b'{"values":[{"id":"hexalia:shelf","required":false},'
                b'{"id":"untitledduckmod:empty_duck_sack","required":false}]}'),
            install_server.OLD_STARTER_HOUSE: b"PlayerEvents.loggedIn(e => e.player.tell('custom'))",
            install_server.OLD_QUEST_HINT: b"PlayerEvents.loggedIn(e => e.player.tell('custom'))",
            Path('config/heracles/quests/wanzi/wanzi_scabbard.json'): b'{"item":"scabbards:scabbard"}',
        }
        for relative, data in custom.items():
            target = self.instance / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            target.write_bytes(data)
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue(), '')
        for relative, data in custom.items():
            self.assertEqual((self.instance / relative).read_bytes(), data)

    def test_kubejs_upgrade_reports_unreadable_tag_and_continues_checking(self):
        drawer, pantry, _ = install_server.BACKROOMS_TAGS
        (self.instance / drawer).parent.mkdir(parents=True)
        (self.instance / drawer).write_bytes(b'\xff')
        (self.instance / pantry).write_bytes(b'{"values":[{"id":"hexalia:herb_jar"}]}')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertIn(f'{drawer}: could not check', stderr.getvalue())
        self.assertIn('hexalia:herb_jar', stderr.getvalue())
        self.assertEqual((self.instance / drawer).read_bytes(), b'\xff')

    def test_wither_upgrade_only_warns_for_different_preserved_files(self):
        functions = [Path('kubejs/data/wither/function/boss') / name for name in ('a.mcfunction', 'b.mcfunction')]
        script = Path('kubejs/startup_scripts/wither_drops.js')
        for relative in [script, *functions]:
            source = self.bundle / 'overrides/server' / relative
            source.parent.mkdir(parents=True, exist_ok=True)
            source.write_bytes(b'current')
        for _ in range(2):
            with patch('sys.stderr', io.StringIO()) as stderr:
                self.assertEqual(self.install_jars([]), 0)
            self.assertEqual(stderr.getvalue(), '')

        for relative in functions:
            (self.instance / relative).write_bytes(b'older function')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue().count('Merge the complete kubejs/data/wither/'), 1)
        self.assertIn(str(script), stderr.getvalue())
        for relative in functions:
            self.assertEqual((self.instance / relative).read_bytes(), b'older function')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([], force=True), 0)
        self.assertEqual(stderr.getvalue(), '')

    def test_towers_upgrade_checks_only_configured_world_and_preserves_datapacks(self):
        world = self.instance / 'saves' / 'custom'
        world.mkdir(parents=True)
        (world / 'level.dat').write_bytes(b'initialized')
        (self.instance / 'server.properties').write_bytes(b'level-name=saves/custom\n')
        name = 'Towers_Of_The_Wild_Reworked-v4.4.4+1.21-26.2-Regular.zip'
        unrelated = self.instance / 'world/datapacks' / name
        unrelated.parent.mkdir(parents=True)
        unrelated.write_bytes(b'unrelated')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(stderr.getvalue(), '')
        towers = world / 'datapacks' / name
        towers.parent.mkdir()
        terrain = towers.parent / TERRAIN_PRESET_NAME
        towers.write_bytes(b'old Towers')
        terrain.write_bytes(b'original terrain')
        with patch('sys.stderr', io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([], force=True), 0)
        self.assertIn(str(towers.relative_to(self.instance)), stderr.getvalue())
        self.assertIn('Back up', stderr.getvalue())
        self.assertIn('only on a copy', stderr.getvalue())
        self.assertEqual(towers.read_bytes(), b'old Towers')
        self.assertEqual(terrain.read_bytes(), b'original terrain')

    def test_install_removes_exact_retired_files_and_ignores_stale_bundle_copies(self):
        retired = {RETIRED_LOAD_TAG: PUBLISHED_LOAD_TAG, RETIRED_FUNCTION: PUBLISHED_FUNCTION}
        for relative, published in retired.items():
            for root in (self.instance, self.bundle / "overrides" / "server"):
                path = root / relative
                path.parent.mkdir(parents=True)
                path.write_bytes(published)
        for _ in range(2):
            self.assertEqual(self.install_jars([], force=True), 0)
            for relative in retired:
                self.assertFalse((self.instance / relative).exists())

    def test_unreadable_retired_function_warns_and_preserves_pair(self):
        tag = self.instance / RETIRED_LOAD_TAG
        function = self.instance / RETIRED_FUNCTION
        for path, contents in ((tag, PUBLISHED_LOAD_TAG), (function, PUBLISHED_FUNCTION)):
            path.parent.mkdir(parents=True)
            path.write_bytes(contents)
        original_open = Path.open

        def fail_open(path, *args, **kwargs):
            if path == function:
                raise PermissionError("unreadable file")
            return original_open(path, *args, **kwargs)

        with patch.object(Path, "open", fail_open), patch("sys.stderr", io.StringIO()) as stderr:
            self.assertEqual(self.install_jars([]), 0)
        self.assertIn(str(function.relative_to(self.instance)), stderr.getvalue())
        self.assertEqual(tag.read_bytes(), PUBLISHED_LOAD_TAG)
        self.assertEqual(function.read_bytes(), PUBLISHED_FUNCTION)

    def test_retired_cleanup_failure_warns_and_keeps_committed_jar(self):
        tag = self.instance / RETIRED_LOAD_TAG
        function = self.instance / RETIRED_FUNCTION
        entry = self.jar_entry("updated.jar", b"new")
        jar = self.instance / entry["path"]
        for path in (tag, function, jar):
            path.parent.mkdir(parents=True)
        unlink = Path.unlink

        def fail_unlink(path, *args, **kwargs):
            if path == blocked:
                raise PermissionError("read-only file")
            return unlink(path, *args, **kwargs)

        for blocked in (tag, function):
            with self.subTest(blocked=blocked):
                tag.write_bytes(PUBLISHED_LOAD_TAG)
                function.write_bytes(PUBLISHED_FUNCTION)
                jar.write_bytes(b"old")
                with patch.object(Path, "unlink", fail_unlink), \
                        patch.object(install_server, "urlopen", return_value=JarResponse(b"new")), \
                        patch("sys.stderr", io.StringIO()) as stderr:
                    self.assertEqual(self.install_jars([entry]), 0)
                self.assertIn("warning: installation succeeded", stderr.getvalue())
                self.assertIn(str(blocked.relative_to(self.instance)), stderr.getvalue())
                self.assertIn("read-only file", stderr.getvalue())
                self.assertEqual(jar.read_bytes(), b"new")
                self.assertEqual(tag.exists(), blocked == tag)
                self.assertEqual(function.read_bytes(), PUBLISHED_FUNCTION)
        self.assertEqual(self.install_jars([entry]), 0)
        self.assertEqual(function.read_bytes(), PUBLISHED_FUNCTION)

    def test_install_preserves_retired_pair_if_either_file_is_custom_or_missing(self):
        tag = self.instance / RETIRED_LOAD_TAG
        function = self.instance / RETIRED_FUNCTION
        for path in (tag, function):
            path.parent.mkdir(parents=True)
        for tag_bytes, function_bytes in (
            (PUBLISHED_LOAD_TAG + b"\n", PUBLISHED_FUNCTION),
            (PUBLISHED_LOAD_TAG, PUBLISHED_FUNCTION.replace(b"\n", b"\r\n")),
            (None, PUBLISHED_FUNCTION),
            (PUBLISHED_LOAD_TAG, None),
        ):
            with self.subTest(tag_bytes=tag_bytes, function_bytes=function_bytes):
                pair = ((tag, tag_bytes), (function, function_bytes))
                for path, contents in pair:
                    if contents is None:
                        path.unlink(missing_ok=True)
                    else:
                        path.write_bytes(contents)
                self.assertEqual(self.install_jars([], force=True), 0)
                for path, contents in pair:
                    if contents is None:
                        self.assertFalse(path.exists())
                    else:
                        self.assertEqual(path.read_bytes(), contents)

    def assert_install_stops_before_writes(self, message, *, force, accept_eula=False):
        args = Namespace(target=self.instance, skip_neoforge=False, force=force,
                         allow_missing=False, accept_eula=accept_eula)
        expected = {"mods/locked.jar": {"source": None}}
        with patch("verify_pack.load_lock", return_value={"server": expected}), \
                patch.object(install_server, "install_neoforge") as neoforge, \
                patch.object(install_server, "stage_mod") as fetch:
            with self.assertRaisesRegex(ValueError, message):
                install_server.install(args)
            neoforge.assert_not_called()
            fetch.assert_not_called()

    def test_extra_jar_stops_before_installation(self):
        mods = self.instance / "mods"
        mods.mkdir(parents=True)
        (mods / "extra.JAR").write_bytes(b"untracked")
        self.assert_install_stops_before_writes(r"extra: mods/extra\.JAR", force=True)

    def test_old_heracles_jar_requires_manual_removal(self):
        jar = self.instance / "mods/heracles-neoforge-1.21.1-2.0.3.jar"
        jar.parent.mkdir(parents=True)
        jar.write_bytes(b"old")
        self.assert_install_stops_before_writes(r"extra: mods/heracles-.*move .* outside mods/", force=True)
        self.assertEqual(jar.read_bytes(), b"old")
        jar.rename(jar.with_suffix(".jar.disabled"))
        self.assertEqual(self.install_jars([]), 0)

    def test_override_directory_in_place_of_file_stops_before_installation(self):
        self.target.mkdir(parents=True)
        for force in (False, True):
            with self.subTest(force=force):
                self.assert_install_stops_before_writes("expected a regular file", force=force)
                self.assertFalse((self.instance / "mods").exists())

    def test_override_parent_file_stops_before_installation(self):
        self.instance.mkdir()
        self.target.parent.write_bytes(b"local file")
        self.assert_install_stops_before_writes("expected an override directory", force=True)

    def test_non_regular_server_file_stops_before_installation(self):
        for filename, accept_eula in (("server.properties", False), ("user_jvm_args.txt", False),
                                      ("eula.txt", True)):
            with self.subTest(filename=filename):
                target = self.instance / filename
                target.mkdir(parents=True)
                self.assert_install_stops_before_writes(f"expected a regular file at .*{filename}",
                                                       force=False, accept_eula=accept_eula)
                target.rmdir()

    def test_jvm_args_appended_once_and_user_lines_kept(self):
        path = self.instance / "user_jvm_args.txt"
        path.parent.mkdir(parents=True)
        original = b"# comment\r\n-Xmx8G\r\n-Dcountryroads.scanThreads=3"
        path.write_bytes(original)
        with patch("sys.stdout", io.StringIO()):
            install_server.ensure_jvm_args(path)
            install_server.ensure_jvm_args(path)
        self.assertEqual(path.read_bytes(), original + b"\r\n-Dcountryroads.deferAll=true\r\n")

    def test_jvm_args_preserves_custom_value_and_ignores_comments(self):
        path = self.instance / "user_jvm_args.txt"
        path.parent.mkdir(parents=True)
        original = b"# -Dcountryroads.deferAll=true\n-Xmx8G -Dcountryroads.scanThreads=6 # tuned\n"
        path.write_bytes(original)
        with patch("sys.stdout", io.StringIO()):
            install_server.ensure_jvm_args(path)
            install_server.ensure_jvm_args(path)
        self.assertEqual(path.read_bytes(), original + b"-Dcountryroads.deferAll=true\n")

    def test_quoted_jvm_args_keep_custom_values(self):
        path = self.instance / "user_jvm_args.txt"
        path.parent.mkdir(parents=True)
        original = b'"-Dcountryroads.scanThreads=6"\n\'-Dcountryroads.deferAll=false\'\n'
        path.write_bytes(original)
        install_server.ensure_jvm_args(path)
        self.assertEqual(path.read_bytes(), original)

    def test_failed_jvm_args_write_keeps_original(self):
        path = self.instance / "user_jvm_args.txt"
        path.parent.mkdir(parents=True)
        path.write_bytes(b"-Xmx8G\n")
        with patch.object(install_server.os, "fsync", side_effect=OSError("disk full")):
            with self.assertRaisesRegex(OSError, "disk full"):
                install_server.ensure_jvm_args(path)
        self.assertEqual(path.read_bytes(), b"-Xmx8G\n")
        self.assertEqual(list(path.parent.iterdir()), [path])

    def test_install_removes_legacy_properties_and_keeps_unrelated_bytes(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        escaped_url = LEGACY_PACK_URL.replace(b":", b"\\:", 1)
        origin, asset = escaped_url.rsplit(b"/", 1)
        path.write_bytes(
            b"# resource-pack=comment\\\r\n"
            b"motd=Test server\r\n"
            b"  resource-pack : " + origin + b"/\\\r\n"
            b"    " + asset + b"\r\n"
            b"level-name=custom\\\r\n"
            b"    world\n"
            b"resource-pack-sha\\u0031=old\r\n"
            b"require-resource-pack false\r\n"
            b"resource-pack-prompt=old\r\n"
            b"resource-pack-id=local\r"
            b"# keep this line")
        if os.name == "posix":
            path.chmod(0o640)
        self.assertEqual(self.install_jars([]), 0)
        expected = (b"difficulty=normal\r\nallow-flight=true\r\n"
                    b"# resource-pack=comment\\\r\nmotd=Test server\r\nlevel-name=custom\\\r\n"
                    b"    world\nresource-pack-id=local\r# keep this line")
        self.assertEqual(path.read_bytes(), expected)
        if os.name == "posix":
            self.assertEqual(path.stat().st_mode & 0o777, 0o640)
        inode = path.stat().st_ino
        self.assertEqual(self.install_jars([]), 0)
        self.assertEqual(path.read_bytes(), expected)
        self.assertEqual(path.stat().st_ino, inode)

    def test_new_install_ignores_leftover_resource_pack_metadata(self):
        metadata = self.bundle / "server-resource-pack.json"
        metadata.write_bytes(b"not JSON")
        self.assertEqual(self.install_jars([]), 0)
        self.assertEqual((self.instance / "server.properties").read_bytes(),
                         b"level-type=minecraft:normal\nlevel-name=world\ndifficulty=normal\nallow-flight=true\n")

    def test_server_properties_keeps_custom_packs(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        for urls in (
            (),
            (b"",),
            (LEGACY_PACK_URL.replace(b"github.com", b"example.com"),),
            (LEGACY_PACK_URL.replace(b"releases/download", b"releases/other"),),
            (LEGACY_PACK_URL.replace(b"012345abcdef", b"012345ABCDEF"),),
            (LEGACY_PACK_URL + b"?custom=true",),
            (b"https\\://example.com/custom.zip",),
            (LEGACY_PACK_URL, b"https://example.com/custom.zip"),
            (b"https://example.com/custom.zip", LEGACY_PACK_URL),
        ):
            with self.subTest(urls=urls):
                original = (b"difficulty=easy\r\nallow-flight=false\r\n# resource-pack=" + LEGACY_PACK_URL + b"\r\n"
                            + b"".join(b"resource-pack=" + url + b"\r\n" for url in urls)
                            + b"resource-pack-sha1=custom\r\nrequire-resource-pack=true\r\n"
                              b"resource-pack-prompt=custom")
                path.write_bytes(original)
                with patch.object(install_server, "atomic_output") as write:
                    install_server.update_server_properties(path)
                    write.assert_not_called()
                self.assertEqual(path.read_bytes(), original)

    def test_failed_legacy_resource_pack_cleanup_keeps_original(self):
        self.instance.mkdir()
        path = self.instance / "server.properties"
        original = b"resource-pack=" + LEGACY_PACK_URL + b"\nmotd=existing\n"
        path.write_bytes(original)
        with patch.object(install_server.os, "fsync", side_effect=OSError("disk full")):
            with self.assertRaisesRegex(OSError, "disk full"):
                install_server.update_server_properties(path)
        self.assertEqual(path.read_bytes(), original)
        self.assertEqual(list(self.instance.iterdir()), [path])

    def test_current_lock_bundles_patches_without_github_downloads(self):
        lock = json.loads((Path(__file__).resolve().parents[1] / "pack.lock.json").read_text(encoding="utf-8"))
        bundled = []
        for entry in lock["files"]:
            source = entry["source"] or {}
            self.assertNotEqual(source.get("provider"), "github", entry["path"])
            if source.get("provider") == "bundled":
                self.assertNotIn("url", source)
                self.assertNotIn("download_url", source)
                bundled.append((entry["side"], entry["path"]))
        self.assertCountEqual(bundled, [
            ("client", "mods/RoughlyEnoughItems-16.0.799-neoforge.jar"),
            ("both", "mods/wanzi-compat-1.4.33.jar"),
        ])
        for repository in ("realms-beyond", "modpack-neoforge-1.21.1"):
            self.assertNotIn(f"https://github.com/p33333333333333l/{repository}/releases/download/", json.dumps(lock))

    def test_legacy_patch_downloads_resolve_only_to_renamed_repository(self):
        name = "wanzi-compat-1.4.2.jar"
        url = f"https://github.com/p33333333333333l/realms-beyond/releases/download/latest/{name}"
        for raw in (url, url.replace("realms-beyond", "modpack-neoforge-1.21.1")):
            entry = {"path": f"mods/{name}", "source": {"provider": "github", "url": raw}}
            self.assertEqual(install_server.source_url(entry), url)

    def test_source_url_validates_host_scheme_and_quotes_spaces(self):
        entry = {
            "path": "mods/a.jar",
            "source": {"provider": "modrinth", "url": "https://cdn.modrinth.com/data/a b.jar"},
        }
        self.assertEqual(install_server.source_url(entry), "https://cdn.modrinth.com/data/a%20b.jar")
        for bad_source in (
            {"provider": "modrinth", "url": "http://cdn.modrinth.com/data/a.jar"},
            {"provider": "modrinth", "url": "https://evil.example/a.jar"},
            {"provider": "github", "url": "https://github.com/other/repo/releases/download/latest/a.jar"},
            {"provider": "github", "url": "https://github.com/p33333333333333l/realms-beyond-fork/releases/download/latest/a.jar"},
            {"provider": "curseforge", "download_url": "https://example.com/a.jar"},
        ):
            with self.subTest(bad_source=bad_source):
                with self.assertRaisesRegex(ValueError, "unsupported download URL"):
                    install_server.source_url({"path": "mods/a.jar", "source": bad_source})

    def test_download_rejects_http_redirect(self):
        class HttpRedirectResponse(io.BytesIO):
            def geturl(self):
                return "http://cdn.modrinth.com/downgraded.jar"

        self.instance.mkdir()
        target = self.instance / "mod.jar"
        with patch.object(install_server, "urlopen", return_value=HttpRedirectResponse(b"data")):
            with self.assertRaisesRegex(ValueError, "redirected away from HTTPS"):
                install_server.download("https://cdn.modrinth.com/mod.jar", target, {})
        self.assertFalse(target.exists())
        self.assertEqual(list(self.instance.iterdir()), [])

    def test_fetch_mod_redownloads_corrupt_file_unless_strict_cache(self):
        good = b"valid-mod"
        sha256 = hashlib.sha256(good).hexdigest()
        sha512 = hashlib.sha512(good).hexdigest()
        entry = {
            "path": "mods/a.jar",
            "sha256": sha256,
            "source": {
                "provider": "modrinth",
                "url": "https://cdn.modrinth.com/data/a.jar",
                "sha512": sha512,
            },
        }
        self.instance.mkdir()
        target = self.instance / "a.jar"
        target.write_bytes(b"corrupt")

        with patch.object(install_server, "download") as dl:
            with self.assertRaisesRegex(ValueError, "SHA256 mismatch"):
                install_server.fetch_mod(entry, target, strict_cache=True)
            dl.assert_not_called()

        expected_hashes = {"sha1": hashlib.sha1(good).hexdigest(), "sha256": sha256, "sha512": sha512}
        with patch.object(install_server, "download", return_value=(expected_hashes, len(good))) as dl:
            url, hashes, size = install_server.fetch_mod(entry, target, strict_cache=False)
        dl.assert_called_once()
        self.assertEqual(url, "https://cdn.modrinth.com/data/a.jar")
        self.assertEqual(hashes, expected_hashes)
        self.assertEqual(size, len(good))

    def jar_entry(self, name, contents, *, manual=False, with_sha512=False):
        source = None if manual else {"provider": "modrinth", "url": f"https://cdn.modrinth.com/{name}"}
        if with_sha512:
            source["sha512"] = hashlib.sha512(contents).hexdigest()
        return {"side": "server", "path": f"mods/{name}", "source": source,
                "sha256": hashlib.sha256(contents).hexdigest()}

    def install_jars(self, entries, *, allow_missing=False, skip_neoforge=True, force=False, accept_eula=False):
        args = Namespace(target=self.instance, skip_neoforge=skip_neoforge, force=force,
                         allow_missing=allow_missing, accept_eula=accept_eula)
        with patch("verify_pack.load_lock", return_value={"server": {entry["path"]: entry for entry in entries}}), \
                patch("sys.stdout", io.StringIO()):
            return install_server.install(args)

    def bundled_jar(self):
        entry = self.jar_entry("compat.jar", b"locked", with_sha512=True)
        entry["source"] = {"provider": "bundled", "sha512": entry["source"]["sha512"]}
        source = self.bundle / "bundled" / entry["path"]
        source.parent.mkdir(parents=True)
        return entry, source

    def test_bundled_jar_installs_offline_and_skips_matching_target(self):
        entry, source = self.bundled_jar()
        source.write_bytes(b"locked")
        target = self.instance / entry["path"]
        with patch.object(install_server, "urlopen") as network:
            self.assertEqual(self.install_jars([entry]), 0)
            self.assertEqual(target.read_bytes(), b"locked")
            source.unlink()
            self.assertEqual(self.install_jars([entry]), 0)
            network.assert_not_called()

    def test_invalid_bundled_jar_preserves_existing_install(self):
        entry, source = self.bundled_jar()
        target = self.instance / entry["path"]
        target.parent.mkdir(parents=True)
        target.write_bytes(b"old")
        with patch.object(install_server, "urlopen") as network:
            with self.assertRaisesRegex(ValueError, "missing"):
                self.install_jars([entry])
            source.mkdir()
            with self.assertRaisesRegex(ValueError, "regular file"):
                self.install_jars([entry])
            source.rmdir()
            source.with_name("Compat.jar").write_bytes(b"locked")
            with self.assertRaisesRegex(ValueError, "incorrectly cased"):
                self.install_jars([entry])
            source.with_name("Compat.jar").unlink()
            source.write_bytes(b"corrupt")
            with self.assertRaisesRegex(ValueError, "SHA256 mismatch"):
                self.install_jars([entry])
            source.write_bytes(b"locked")
            entry["source"]["sha512"] = "0" * 128
            with self.assertRaisesRegex(ValueError, "SHA512 mismatch"):
                self.install_jars([entry])
            network.assert_not_called()
        self.assertEqual(target.read_bytes(), b"old")
        self.assertFalse(self.target.exists())
        self.assertEqual(list(target.parent.iterdir()), [target])

    def test_bundled_jar_rejects_file_and_parent_symlinks(self):
        entry, source = self.bundled_jar()
        other = self.bundle / "other" / source.name
        other.parent.mkdir()
        other.write_bytes(b"locked")
        source.symlink_to(other)
        with self.assertRaisesRegex(ValueError, "symlink"):
            self.install_jars([entry])
        source.unlink()
        source.parent.rmdir()
        source.parent.symlink_to(other.parent, target_is_directory=True)
        with self.assertRaisesRegex(ValueError, "symlink"):
            self.install_jars([entry])
        self.assertFalse((self.instance / entry["path"]).exists())

    def test_override_jar_cannot_replace_verified_mod_even_with_force(self):
        entry = self.jar_entry("present.jar", b"locked")
        jar = self.instance / entry["path"]
        jar.parent.mkdir(parents=True)
        jar.write_bytes(b"locked")
        stale = self.bundle / "overrides/server" / entry["path"]
        stale.parent.mkdir()
        stale.write_bytes(b"old")
        with patch.object(install_server, "install_neoforge") as java:
            with self.assertRaisesRegex(ValueError, "JAR.*present.jar"):
                self.install_jars([entry], force=True, skip_neoforge=False)
            java.assert_not_called()
        self.assertEqual(jar.read_bytes(), b"locked")
        self.assertFalse(self.target.exists())

    def test_disk_full_at_eula_restores_jar_and_configs_then_retry_commits_all(self):
        entry = self.jar_entry("upgrade.jar", b"new")
        jar = self.instance / entry["path"]
        jvm = self.instance / "user_jvm_args.txt"
        properties = self.instance / "server.properties"
        eula = self.instance / "eula.txt"
        originals = {jar: b"old", self.target: b"custom", jvm: b"-Xmx4G\n",
                     properties: b"motd=custom\n", eula: b"eula=false\n"}
        for path, data in originals.items():
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(data)
        self.override.with_name("extra.toml").write_bytes(b"added")
        extra = self.target.with_name("extra.toml")

        def check_upgrade():
            self.assertEqual(jar.read_bytes(), b"new")
            self.assertEqual(self.target.read_bytes(), b"bundled preset")
            self.assertEqual(extra.read_bytes(), b"added")
            self.assertIn(b"-Dcountryroads.scanThreads=3", jvm.read_bytes())
            self.assertIn(b"allow-flight=true", properties.read_bytes())

        def fail_last_sync(fd):
            if b"allow-flight=true" in properties.read_bytes():
                check_upgrade()
                self.assertEqual(eula.read_bytes(), originals[eula])
                raise OSError("disk full")

        with patch.object(install_server, "urlopen", side_effect=lambda *args, **kwargs: JarResponse(b"new")):
            with patch.object(install_server.os, "fsync", fail_last_sync), self.assertRaisesRegex(OSError, "disk full"):
                self.install_jars([entry], force=True, accept_eula=True)
            self.assertEqual({p: p.read_bytes() for p in self.instance.rglob("*") if p.is_file()}, originals)
            self.assertEqual(self.install_jars([entry], force=True, accept_eula=True), 0)
        check_upgrade()
        self.assertEqual(eula.read_bytes(), b"eula=true\n")
        self.assertFalse(list(self.instance.rglob(".install-backups-*")))

    def test_failure_after_eula_publication_restores_original_or_removes_new_file(self):
        eula = self.instance / "eula.txt"
        atomic_output = install_server.atomic_output

        @contextmanager
        def fail_after_write(target, *args, **kwargs):
            with atomic_output(target, *args, **kwargs) as output:
                yield output
            if target == eula:
                self.assertEqual(eula.read_bytes(), b"eula=true\n")
                raise OSError("temporary directory cleanup failed")

        for original in (None, b"eula=false\n"):
            with self.subTest(original=original):
                if original is not None:
                    eula.write_bytes(original)
                with patch.object(install_server, "atomic_output", fail_after_write):
                    with self.assertRaisesRegex(OSError, "temporary directory cleanup failed"):
                        self.install_jars([], accept_eula=True)
                files = {p: p.read_bytes() for p in self.instance.rglob("*") if p.is_file()}
                self.assertEqual(files, {} if original is None else {eula: original})

    def test_failed_restore_keeps_recovery_copy_and_rolls_back_other_files(self):
        self.target.parent.mkdir(parents=True)
        self.target.write_bytes(b"custom")
        properties = self.instance / "server.properties"
        properties.write_bytes(b"motd=original\n")
        eula = self.instance / "eula.txt"
        real_replace = Path.replace

        def replace(pending, target):
            if target == eula:
                raise OSError("disk full")
            if target == properties and pending.parent.name.startswith(".install-backups-"):
                raise OSError("restore blocked")
            return real_replace(pending, target)

        with patch.object(Path, "replace", replace), self.assertRaisesRegex(OSError, "restore blocked") as error:
            self.install_jars([], force=True, accept_eula=True)
        backup, = self.instance.glob(".install-backups-*/server.properties")
        self.assertIn(str(backup.parent), str(error.exception))
        self.assertEqual(backup.read_bytes(), b"motd=original\n")
        self.assertFalse((self.instance / "user_jvm_args.txt").exists())
        self.assertFalse(eula.exists())
        self.assertEqual(self.target.read_bytes(), b"custom")

    def test_manual_preflight_rejects_missing_and_corrupt_before_work(self):
        manual = self.jar_entry("manual.jar", b"locked", manual=True)
        auto = self.jar_entry("auto.jar", b"downloadable")
        target = self.instance / manual["path"]
        for corrupt in (False, True):
            with self.subTest(corrupt=corrupt):
                if corrupt:
                    target.parent.mkdir(parents=True)
                    target.write_bytes(b"corrupt")
                with patch.object(install_server, "install_neoforge") as neoforge, \
                        patch.object(install_server, "stage_mod") as stage, \
                        patch("sys.stderr", io.StringIO()) as errors:
                    self.assertEqual(self.install_jars([auto, manual], allow_missing=corrupt, skip_neoforge=False), 1)
                neoforge.assert_not_called()
                stage.assert_not_called()
                self.assertIn("Manual install:", errors.getvalue())
                self.assertIn("SHA256 mismatch:" if corrupt else "missing:", errors.getvalue())
                self.assertFalse(self.target.exists())

    def test_failed_download_discards_successfully_staged_replacement(self):
        good = self.jar_entry("good.jar", b"new")
        bad = self.jar_entry("bad.jar", b"valid", with_sha512=True)
        bad["source"]["sha512"] = hashlib.sha512(b"different").hexdigest()
        target = self.instance / good["path"]
        target.parent.mkdir(parents=True)
        target.write_bytes(b"old")
        staged = Event()
        original_stage = install_server.stage_mod

        def tracked_stage(entry, mods, staging):
            result = original_stage(entry, mods, staging)
            if entry == good:
                self.assertEqual(result[0].read_bytes(), b"new")
                staged.set()
            return result

        def respond(request, timeout):
            if request.full_url == good["source"]["url"]:
                return JarResponse(b"new")
            self.assertTrue(staged.wait(2), "good download was not staged")
            self.assertEqual(target.read_bytes(), b"old")
            return JarResponse(b"valid")

        with patch.object(install_server, "urlopen", side_effect=respond), \
                patch.object(install_server, "stage_mod", side_effect=tracked_stage):
            with self.assertRaisesRegex(ValueError, r"mods/bad\.jar.*SHA512 mismatch"):
                self.install_jars([good, bad])
        self.assertEqual(target.read_bytes(), b"old")
        self.assertEqual(list(target.parent.iterdir()), [target])
        self.assertFalse(self.target.exists())

    def test_success_preserves_matching_jar_and_computes_only_required_digests(self):
        cached = self.jar_entry("cached.jar", b"cached")
        replaced = self.jar_entry("replaced.jar", b"new", with_sha512=True)
        added = self.jar_entry("added.jar", b"added")
        manual = self.jar_entry("manual.jar", b"manual", manual=True)
        matched = self.instance / cached["path"]
        old = self.instance / replaced["path"]
        matched.parent.mkdir(parents=True)
        matched.write_bytes(b"cached")
        old.write_bytes(b"old")
        cached_inode = matched.stat().st_ino
        responses = {replaced["source"]["url"]: b"new", added["source"]["url"]: b"added"}

        def respond(request, timeout):
            return JarResponse(responses[request.full_url])

        with patch.object(install_server, "urlopen", side_effect=respond) as urlopen, \
                patch.object(install_server.hashlib, "new", wraps=hashlib.new) as digest, \
                patch("verify_pack.verify", wraps=verify_pack.verify) as verify, \
                patch("sys.stderr", io.StringIO()) as errors:
            self.assertEqual(self.install_jars([cached, replaced, added, manual], allow_missing=True), 0)
        self.assertCountEqual([call.args[0] for call in digest.call_args_list], ["sha256"] * 4 + ["sha512"] * 2)
        self.assertEqual(urlopen.call_count, 2)
        verify.assert_called_once()
        self.assertIn("missing: mods/manual.jar (allowed manual install)", errors.getvalue())
        self.assertEqual(matched.stat().st_ino, cached_inode)
        self.assertEqual(old.read_bytes(), b"new")
        self.assertEqual((self.instance / added["path"]).read_bytes(), b"added")
        self.assertCountEqual([path.name for path in matched.parent.iterdir()], ["cached.jar", "replaced.jar", "added.jar"])

    def test_failed_final_verification_restores_replaced_and_removes_new_jar(self):
        replaced = self.jar_entry("replaced.jar", b"new")
        added = self.jar_entry("added.jar", b"new")
        manual = self.jar_entry("manual.jar", b"manual", manual=True)
        old = self.instance / replaced["path"]
        new = self.instance / added["path"]
        old.parent.mkdir(parents=True)
        old.write_bytes(b"old")
        (self.instance / manual["path"]).write_bytes(b"manual")
        retired = {self.instance / RETIRED_LOAD_TAG: PUBLISHED_LOAD_TAG,
                   self.instance / RETIRED_FUNCTION: PUBLISHED_FUNCTION}
        for path, contents in retired.items():
            path.parent.mkdir(parents=True)
            path.write_bytes(contents)
        real_verify = verify_pack.verify

        def reject_installed(instance, expected):
            self.assertEqual(old.read_bytes(), b"new")
            self.assertEqual(new.read_bytes(), b"new")
            (self.instance / manual["path"]).write_bytes(b"externally corrupted")
            return real_verify(instance, expected)

        with patch.object(install_server, "urlopen", side_effect=lambda *args, **kwargs: JarResponse(b"new")), \
                patch("verify_pack.verify", side_effect=reject_installed) as verify, \
                patch("sys.stderr", io.StringIO()) as errors:
            self.assertEqual(self.install_jars([replaced, added, manual], allow_missing=True), 1)
        verify.assert_called_once()
        self.assertIn("SHA256 mismatch: mods/manual.jar", errors.getvalue())
        self.assertEqual(old.read_bytes(), b"old")
        for path, contents in retired.items():
            self.assertEqual(path.read_bytes(), contents)
        self.assertFalse(self.target.exists())
        self.assertCountEqual([path.name for path in old.parent.iterdir()], ["replaced.jar", "manual.jar"])

    def test_failed_second_replace_restores_first_jar(self):
        first = self.jar_entry("first.jar", b"new")
        second = self.jar_entry("second.jar", b"new")
        targets = [self.instance / entry["path"] for entry in (first, second)]
        mods = targets[0].parent
        mods.mkdir(parents=True)
        for target in targets:
            target.write_bytes(target.name.encode())
        real_replace = Path.replace

        def replace(pending, target):
            if target == targets[1]:
                self.assertEqual(targets[0].read_bytes(), b"new")
                raise OSError("simulated second replacement failure")
            return real_replace(pending, target)

        with patch.object(install_server, "urlopen", side_effect=lambda *args, **kwargs: JarResponse(b"new")), \
                patch.object(Path, "replace", replace):
            with self.assertRaisesRegex(OSError, "simulated second replacement failure"):
                self.install_jars([first, second])
        for target in targets:
            self.assertEqual(target.read_bytes(), target.name.encode())
        self.assertCountEqual(list(mods.iterdir()), targets)

    def test_fetch_mods_returns_all_build_digests_for_download_and_cache_hit(self):
        contents = b"build artifact"
        entry = self.jar_entry("build.jar", contents)
        self.instance.mkdir()
        target = self.instance / "build-cache"
        result = {("server", entry["path"]): (entry["source"]["url"], {
            "sha1": hashlib.sha1(contents).hexdigest(), "sha256": hashlib.sha256(contents).hexdigest(),
            "sha512": hashlib.sha512(contents).hexdigest(),
        }, len(contents))}
        with patch.object(install_server, "urlopen", return_value=JarResponse(contents)) as urlopen:
            self.assertEqual(install_server.fetch_mods([entry], lambda entry: target, strict_cache=True), result)
            self.assertEqual(install_server.fetch_mods([entry], lambda entry: target, strict_cache=True), result)
        urlopen.assert_called_once()


if __name__ == "__main__":
    unittest.main()
