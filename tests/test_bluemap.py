import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from bluemap.tile_updates import publish


class MapFixesTest(unittest.TestCase):
    def test_easyanvils_models_and_facings(self):
        root = Path(__file__).resolve().parents[1] / 'bluemap/wanzi-map-fixes/assets/easyanvils/blockstates/minecraft'
        rotations = {'south': 0, 'west': 90, 'north': 180, 'east': 270}
        for block in ('anvil', 'chipped_anvil', 'damaged_anvil'):
            with self.subTest(block=block):
                variants = json.loads((root / f'{block}.json').read_text())['variants']
                for facing, angle in rotations.items():
                    variant = variants[f'facing={facing}']
                    self.assertEqual(variant['model'], f'minecraft:block/{block}')
                    self.assertEqual(variant.get('y', 0), angle)


class TileUpdatesTest(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.web = self.root / 'web'
        (self.web / 'assets').mkdir(parents=True)
        (self.web / 'settings.json').write_text('{"maps":["world","nether","end"]}')
        self.public = self.web / 'assets' / 'tile-updates.json'
        self.state = self.root / 'tile-state.json'

    def scan(self):
        publish(self.root)
        return json.loads(self.public.read_text())

    def tile(self, path):
        file = self.web / 'maps' / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(b'tile')
        return file

    def test_changes_since_previous_scan(self):
        hires = self.tile('world/tiles/0/x-6/6/z-3/2.prbm.gz')
        far = self.tile('nether/tiles/2/x1/z0.png')
        initial = self.scan()
        self.assertIsNone(initial['changed'])
        self.tile('private/tiles/1/x1/z0.png')
        self.tile('nether/tiles/2/x1/z0.tmp.png')
        self.tile('world/live/players.json')
        self.assertEqual(self.scan(), initial)

        hires.write_bytes(b'updated')
        far.unlink()
        self.tile('end/tiles/1/x0/z1/0.png')
        delta = self.scan()
        self.assertEqual(delta['previous'], initial['version'])
        self.assertNotEqual(delta['version'], initial['version'])
        self.assertEqual(delta['changed'], ['end:1:x0z10', 'nether:2:x1z0', 'world:0:x-66z-32'])
        self.assertEqual(self.scan(), delta)

    def test_scan_error_does_not_publish_deletions(self):
        self.tile('world/tiles/1/x1/z0.png')
        initial = self.scan()
        state = self.state.read_bytes()
        with patch('os.scandir', side_effect=PermissionError), self.assertRaises(PermissionError):
            self.scan()
        self.assertEqual(json.loads(self.public.read_text()), initial)
        self.assertEqual(self.state.read_bytes(), state)
        self.assertEqual(self.scan(), initial)

    def test_interrupted_publish_then_tile_reverted(self):
        initial = self.scan()
        state = self.state.read_bytes()
        tile = self.tile('world/tiles/1/x1/z0.png')
        partial = self.scan()
        self.state.write_bytes(state)  # Simulate stopping between the two replacements.
        tile.unlink()
        repaired = self.scan()
        self.assertNotIn(repaired['version'], (initial['version'], partial['version']))
        self.assertIsNone(repaired['previous'])
        self.assertIsNone(repaired['changed'])
        self.assertEqual(repaired['version'], json.loads(self.state.read_text())['version'])
        self.assertEqual(self.scan(), repaired)

    def test_broken_record_is_replaced_without_tile_changes(self):
        self.scan()
        for record in (self.public, self.state):
            with self.subTest(record=record.name):
                record.write_text('{')
                repaired = self.scan()
                self.assertIsNone(repaired['changed'])
                self.assertEqual(repaired['version'], json.loads(self.state.read_text())['version'])
                self.assertEqual(self.scan(), repaired)

    def test_malformed_delta_with_matching_version_is_replaced(self):
        self.scan()
        tile = self.tile('world/tiles/1/x1/z0.png')
        for i, changed in enumerate(('world:0:x1z0', {'tile': 0}, [123], ['bad'], [], ['world:1:x2z0'])):
            with self.subTest(changed=changed):
                tile.write_bytes(b'x' * (i + 1))
                delta = self.scan()
                self.assertEqual(delta['changed'], ['world:1:x1z0'])
                self.public.write_text(json.dumps(dict(delta, changed=changed)))
                repaired = self.scan()
                self.assertNotEqual(repaired['version'], delta['version'])
                self.assertIsNone(repaired['previous'])
                self.assertIsNone(repaired['changed'])
                self.assertEqual(self.scan(), repaired)
