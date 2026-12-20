import json
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from bluemap.tile_updates import publish


class TileUpdatesTest(unittest.TestCase):
    def test_changes_since_previous_scan(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            web = root / 'web'
            (web / 'assets').mkdir(parents=True)
            (web / 'settings.json').write_text('{"maps":["world","nether","end"]}')
            public = web / 'assets' / 'tile-updates.json'

            def scan():
                publish(root)
                return json.loads(public.read_text())

            def tile(path):
                file = web / 'maps' / path
                file.parent.mkdir(parents=True, exist_ok=True)
                file.write_bytes(b'tile')
                return file

            hires = tile('world/tiles/0/x-6/6/z-3/2.prbm.gz')
            far = tile('nether/tiles/2/x1/z0.png')
            initial = scan()
            self.assertIsNone(initial['changed'])
            tile('private/tiles/1/x1/z0.png')
            tile('nether/tiles/2/x1/z0.tmp.png')
            tile('world/live/players.json')
            self.assertEqual(scan(), initial)

            hires.write_bytes(b'updated')
            far.unlink()
            tile('end/tiles/1/x0/z1/0.png')
            delta = scan()
            self.assertEqual(delta['previous'], initial['version'])
            self.assertNotEqual(delta['version'], initial['version'])
            self.assertEqual(delta['changed'], ['end:1:x0z10', 'nether:2:x1z0', 'world:0:x-66z-32'])
            self.assertEqual(scan(), delta)
