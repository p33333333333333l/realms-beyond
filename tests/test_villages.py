"""Check village membership and which structures yield to inhabited sites."""

import json
import os
from pathlib import Path
import unittest
from zipfile import ZipFile


TAG = 'data/minecraft/tags/worldgen/structure/village.json'
ROOT = Path(__file__).resolve().parents[1]
OVERRIDE = ROOT / 'overrides/server/kubejs' / TAG
SITES = ROOT / 'tools/wanzi_compat/src/main/resources/data/wanzi_compat/tags/worldgen/structure'


class VillageTagTest(unittest.TestCase):
    def test_settlement_buffer(self):
        homes = json.loads((SITES / 'settlements.json').read_text())['values']
        enemies = json.loads((SITES / 'raider_sites.json').read_text())['values']
        self.assertEqual(len(homes + enemies), len(set(homes + enemies)))
        self.assertIn('#minecraft:village', homes)
        self.assertNotIn('explorify:farmstead', json.loads(OVERRIDE.read_text())['values'])
        # The latter two pairs share their placement sets. Occupied bridges are selected by template.
        for home, enemy in [('explorify:farmstead', 'takesapillage:pillager_camp'),
                            ('illagerstructures:lone_house', 'illagerstructures:illager_camp'),
                            ('adorabuild_structures:oak_ship_1', 'adorabuild_structures:dark_oak_ship_1')]:
            self.assertIn(home, homes)
            self.assertIn(enemy, enemies)
        self.assertNotIn('abridged:bridge', enemies)

    @unittest.skipUnless(os.getenv('MINECRAFT_UNPACKED_JAR'), 'requires the unpacked Minecraft JAR')
    def test_vanilla_villages(self):
        self.assertIs(json.loads(OVERRIDE.read_text())['replace'], False)
        with ZipFile(os.environ['MINECRAFT_UNPACKED_JAR']) as jar:
            villages = json.loads(jar.read(TAG))['values']
            self.assertEqual(len(villages), 5)
            for village in villages:
                namespace, path = village.split(':')
                self.assertTrue(jar.read(f'data/{namespace}/worldgen/structure/{path}.json'))

    @unittest.skipUnless(os.getenv('MMV_JAR'), 'requires the MMV JAR')
    def test_mmv_villages(self):
        with ZipFile(os.environ['MMV_JAR']) as jar:
            villages = sorted(f'mmv:{Path(path).stem}' for path in jar.namelist()
                              if path.startswith('data/mmv/worldgen/structure/village_') and path.endswith('.json'))
        self.assertEqual(len(villages), 3)
        self.assertEqual(json.loads(OVERRIDE.read_text()), {'replace': False, 'values': villages})
