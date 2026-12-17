"""Check the additive village tag against Minecraft and Moog's Missing Villages."""

import json
import os
from pathlib import Path
import unittest
from zipfile import ZipFile


TAG = 'data/minecraft/tags/worldgen/structure/village.json'
OVERRIDE = Path(__file__).resolve().parents[1] / 'overrides/server/kubejs' / TAG


class VillageTagTest(unittest.TestCase):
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
