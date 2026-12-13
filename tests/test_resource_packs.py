import json
import unittest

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
        self.assertEqual({p for p in selected if p.startswith('file/')}, locked | {fallback, online})
        self.assertEqual({p for p in selected if not p.startswith('file/')}, {
            'vanilla', 'mod_resources', 'generated/fragmentum_layer', 'serilum_mod_translations',
            'mod/extractrooms:resourcepacks/lootr_models', 'mod/punchy:resourcepacks/punchy',
            'mod/crittersandcompanions:resourcepacks/friendlyart',
        })
        self.assertEqual(selected[0], fallback)
        self.assertCountEqual(incompatible, ['file/Punchy Fix Swimming.zip', 'file/探险者指南针结构汉化 v3.3.zip'])
        self.assertTrue(set(incompatible) <= locked)
        self.assertLess(selected.index('mod_resources'), selected.index('mod/crittersandcompanions:resourcepacks/friendlyart'))
        self.assertLess(selected.index('mod_resources'), min(selected.index(p) for p in locked))
        self.assertLess(selected.index('file/Vanilla_Ultra_0.9.zip'), selected.index('file/Create_Ultra_2.8.zip'))
        self.assertLess(selected.index('mod/punchy:resourcepacks/punchy'), selected.index('file/Punchy Fix Swimming.zip'))
        self.assertLess(selected.index('file/waystones_update_7.zip'), selected.index(online))
        self.assertLess(selected.index(online), selected.index('file/SodiumTranslations.zip'))
        self.assertLess(selected.index(online), selected.index('file/探险者指南针结构汉化 v3.3.zip'))

    def test_labpbr_is_enabled_for_the_locked_shader(self):
        defaults = ROOT / 'overrides/client/configureddefaults'
        iris = (defaults / 'config/iris.properties').read_text(encoding='utf-8').splitlines()
        shader, = (path for path in load_lock(ROOT / 'pack.lock.json')['client'] if path.startswith('shaderpacks/'))
        self.assertIn('enableShaders=true', iris)
        self.assertIn('shaderPack=' + shader.removeprefix('shaderpacks/'), iris)
        settings = (defaults / (shader + '.txt')).read_text(encoding='utf-8').splitlines()
        self.assertIn('RP_MODE=3', settings)
        self.assertIn('POM=false', settings)
