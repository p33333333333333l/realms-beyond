"""Static checks for the resin camp; no game or third-party NBT library."""

import gzip
import json
import unittest

from tools import resin_camp


def worldgen(registry):
    path = resin_camp.DATA / 'worldgen' / registry / 'resin_camp.json'
    return json.loads(path.read_text(encoding='utf-8'))


class ResinCampTest(unittest.TestCase):
    def setUp(self):
        self.root = resin_camp.template()
        self.blocks = {tuple(b['pos']): self.root['palette'][b['state']] for b in self.root['blocks']}

    def test_artifact(self):
        # Ignore compressor version differences, but compare every NBT byte.
        with gzip.open(resin_camp.OUTPUT, 'rb') as stream:
            self.assertEqual(stream.read(), resin_camp.build())
        self.assertEqual(self.root['DataVersion'], 3955)
        self.assertEqual(self.root['entities'], [])
        self.assertEqual(len(self.blocks), len(self.root['blocks']))
        self.assertEqual(self.root['size'], [5, 11, 5])
        for pos in self.blocks:
            self.assertTrue(all(0 <= n < limit for n, limit in zip(pos, self.root['size'])))

    def test_placement(self):
        registry_id = 'wanzi:resin_camp'
        entries = worldgen('structure_set')
        self.assertEqual(entries['structures'], [{'structure': registry_id, 'weight': 1}])
        self.assertEqual(entries['placement']['exclusion_zone']['other_set'], 'minecraft:villages')
        structure = worldgen('structure')
        self.assertEqual(structure['start_pool'], registry_id)
        # At depth zero 1.21.1 returns before adding even the starting piece.
        self.assertEqual(structure['size'], 1)
        self.assertEqual(structure['start_height'], {'absolute': -1})
        self.assertEqual(structure['project_start_to_heightmap'], 'WORLD_SURFACE_WG')
        self.assertTrue(all(b.startswith('minecraft:') and b.endswith('taiga') for b in structure['biomes']))
        entry, = worldgen('template_pool')['elements']
        self.assertEqual(entry['element']['location'], registry_id)
        self.assertEqual(entry['element']['projection'], 'rigid')
        self.assertNotIn('minecraft:jigsaw', {s['Name'] for s in self.root['palette']})

    def test_live_tree_and_tap(self):
        self.assertEqual(self.blocks[2, 1, 2]['Name'], 'minecraft:podzol')
        for y in range(2, 9):
            self.assertEqual(self.blocks[2, y, 2], {'Name': 'minecraft:spruce_log', 'Properties': {'axis': 'y'}})
        leaves = {p: s['Properties'] for p, s in self.blocks.items() if s['Name'] == 'minecraft:spruce_leaves'}
        self.assertGreaterEqual(len(leaves), 12)
        for (x, y, z), props in leaves.items():
            self.assertEqual(props['persistent'], 'false')
            self.assertLess(int(props['distance']), 7)
            self.assertEqual(int(props['distance']), abs(x - 2) + abs(z - 2) + max(0, y - 8))
        self.assertEqual(self.blocks[2, 3, 3], {
            'Name': 'nomansland:tap', 'Properties': {'facing': 'south', 'closed': 'false'}})
        self.assertEqual(self.blocks[2, 2, 3], {
            'Name': 'nomansland:resin_cauldron', 'Properties': {'level': '2'}})
        for y in (2, 3):
            self.assertEqual(self.blocks[2, y, 4]['Name'], 'minecraft:air')

    def test_apple_plate(self):
        self.assertEqual(self.blocks[4, 2, 3]['Name'], 'minecraft:spruce_log')
        self.assertEqual(self.blocks[4, 3, 3]['Name'], 'dinnerware:birch_plate_block')
        entities = {tuple(b['pos']): b['nbt'] for b in self.root['blocks'] if 'nbt' in b}
        self.assertEqual(set(entities), {(2, 3, 3), (4, 3, 3)})
        self.assertEqual(entities[2, 3, 3]['id'], 'nomansland:tap')
        plate = entities[4, 3, 3]
        self.assertEqual(plate['id'], 'dinnerware:plate_block')
        self.assertEqual(plate['Inventory']['Size'], 3)
        self.assertEqual(plate['Inventory']['Items'], [
            {'Slot': slot, 'id': 'minecraft:apple', 'count': 1} for slot in (b'\0', b'\1', b'\2')])
