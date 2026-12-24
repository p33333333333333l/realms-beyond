import json
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest
from zipfile import ZipFile

from tools.build_release import ROOT
from tools.i18n_fallback import FALLBACK_FILENAME
from verify_pack import load_lock


class ResourcePackDefaultsTests(unittest.TestCase):
    def test_default_selection_matches_client_downloads_and_priority(self):
        defaults = ROOT / 'overrides/client/configureddefaults/options.txt'
        options = dict(line.split(':', 1) for line in defaults.read_text(encoding='utf-8').splitlines() if ':' in line)
        selected = json.loads(options['resourcePacks'])
        incompatible = json.loads(options['incompatibleResourcePacks'])
        client = load_lock(ROOT / 'pack.lock.json')['client']
        locked = {path.replace('resourcepacks/', 'file/', 1) for path in client if path.startswith('resourcepacks/')}
        fallback = f'file/{FALLBACK_FILENAME}'
        online = 'file/Minecraft-Mod-Language-Modpack-Converted-1.21.1.zip'

        self.assertEqual(len(selected), len(set(selected)))
        optional = {'file/SPBR_Legacy-261218.zip', 'file/SPBR-GlowingOre.zip',
                    'file/SPBR-Kaleidoscope Cookery1.1.0.zip'}
        self.assertTrue(optional <= locked)
        self.assertEqual({p for p in selected if p.startswith('file/')}, (locked - optional) | {fallback, online})
        self.assertEqual({p for p in selected if not p.startswith('file/')}, {
            'vanilla', 'mod_resources',
            'mod/extractrooms:resourcepacks/lootr_models', 'mod/punchy:resourcepacks/punchy',
            'mod/crittersandcompanions:resourcepacks/friendlyart',
            'alterna:packs/salmon', 'alterna:packs/trident',
            'builtin/spawn/respawned', 'builtin/spawn/respawned_eggs',
        })
        self.assertEqual(selected[0], fallback)
        self.assertCountEqual(incompatible, ['file/Punchy Fix Swimming.zip', 'file/探险者指南针结构汉化 v3.5.zip'])
        self.assertTrue(set(incompatible) <= locked)
        self.assertLess(selected.index('mod_resources'), selected.index('mod/crittersandcompanions:resourcepacks/friendlyart'))
        self.assertLess(selected.index('mod_resources'), min(selected.index(p) for p in locked - optional))
        self.assertLess(selected.index('file/Vanilla_Ultra_1.0.1.zip'), selected.index('file/Create_Ultra_2.8.zip'))
        self.assertLess(selected.index('mod/punchy:resourcepacks/punchy'), selected.index('file/Punchy Fix Swimming.zip'))
        self.assertLess(selected.index('file/waystones_update_7.zip'), selected.index(online))
        self.assertLess(selected.index(online), selected.index('file/SodiumTranslations.zip'))
        self.assertLess(selected.index(online), selected.index('file/探险者指南针结构汉化 v3.5.zip'))

    def test_compass_short_names_override_the_translation_pack(self):
        path = ROOT / 'translations/zh_cn/assets/explorerscompass/lang/zh_cn.json'
        names = json.loads(path.read_text(encoding='utf-8'))
        short = {k: v for k, v in names.items() if k.startswith('structure.illagerstructures.')}
        self.assertEqual(len(short), 37)
        self.assertEqual(short['structure.illagerstructures.monastery'], '修道院')
        for name in short.values():
            self.assertNotIn('[灾厄结构]', name)

    def test_labpbr_uses_locked_shader_defaults_for_reflections_and_parallax(self):
        defaults = ROOT / 'overrides/client/configureddefaults'

        def properties(path):
            lines = (defaults / path).read_text(encoding='utf-8').splitlines()
            return dict(line.split('=', 1) for line in lines if '=' in line and not line.startswith('#'))

        iris = properties('config/iris.properties')
        shader, = (path for path in load_lock(ROOT / 'pack.lock.json')['client'] if path.startswith('shaderpacks/'))
        self.assertEqual(iris['enableShaders'], 'true')
        self.assertEqual(iris['shaderPack'], shader.removeprefix('shaderpacks/'))
        settings = properties(shader + '.txt')
        self.assertEqual(settings['RP_MODE'], '3')
        self.assertEqual(settings['NORMAL_MAP_STRENGTH'], '140')
        self.assertNotIn('BLOCK_REFLECT_QUALITY', settings)
        self.assertNotIn('POM', settings)
        self.assertEqual(settings['POM_DISTANCE'], '16')

    def test_shader_check_excludes_only_the_game_advancement(self):
        with TemporaryDirectory() as directory:
            shader = Path(directory) / 'shader.zip'
            language = Path(directory) / 'zh_cn.json'
            with ZipFile(shader, 'w') as archive:
                archive.writestr('shaders/lang/en_US.lang', 'option.SKY=§aSky\n')
            for options, status, message in (
                ({'option.SKY': '§a天空'}, 0, 'extra: 0'),
                ({'option.SKY': '§a天空', 'option.OLD': '旧设置'}, 1, 'extra: 1'),
                ({}, 1, 'missing: 1'),
                ({'option.SKY': '天空'}, 1, 'format codes differ: 1'),
            ):
                with self.subTest(options=options):
                    options['advancements.adventure.very_very_frightening.description'] = '游戏进度'
                    language.write_text(json.dumps(options), encoding='utf-8')
                    result = subprocess.run([sys.executable, '-B', ROOT / 'tools/shader_lang.py', shader, language],
                                            capture_output=True, text=True, encoding='utf-8')
                    self.assertEqual(result.returncode, status, result.stderr)
                    self.assertIn(message, result.stdout)
