"""Set EPIC_VILLAGES_JAR, MMV_JAR and MINECRAFT_UNPACKED_JAR for the full asset check."""

import json
import os
from pathlib import Path
import subprocess
import unittest
from zipfile import ZipFile


SCRIPT = Path(__file__).resolve().parents[1] / 'overrides/server/kubejs/server_scripts/epic_villages.js'
PREFIX = 'epic:worldgen/template_pool/village/'
HARNESS = '''
const version = process.argv[2]
const pools = {}
global.Platform = {
    isLoaded: id => id === 'mr_epic_structuresvillagesstandaloneedition' && !!version,
    getInfo: () => ({ getVersion: () => version })
}
global.ServerEvents = { generateData(stage, generate) {
    if (stage !== 'after_mods') throw Error(stage)
    generate({ json(id, value) {
        if (id in pools) throw Error(id)
        pools[id] = value
    } })
} }
require(process.argv[1])
console.log(JSON.stringify(pools))
'''


def generate(version):
    return json.loads(subprocess.check_output(['node', '-e', HARNESS, str(SCRIPT), version]))


class EpicVillagesTest(unittest.TestCase):
    @unittest.skipUnless(os.getenv('EPIC_VILLAGES_JAR') and os.getenv('MMV_JAR'), 'requires both village JARs')
    def test_village_tag_covers_both_mods(self):
        tag = SCRIPT.parents[1] / 'data/minecraft/tags/worldgen/structure/village.json'
        villages = []
        for namespace, env in [('epic', 'EPIC_VILLAGES_JAR'), ('mmv', 'MMV_JAR')]:
            with ZipFile(os.environ[env]) as jar:
                prefix = f'data/{namespace}/worldgen/structure/village_'
                villages.extend(f'{namespace}:{Path(path).stem}' for path in jar.namelist()
                                if path.startswith(prefix) and path.endswith('.json'))
        self.assertEqual(len(villages), 8)
        self.assertEqual(json.loads(tag.read_text()), {'replace': False, 'values': sorted(villages)})

    def test_scope(self):
        self.assertEqual(generate(''), {})
        self.assertEqual(generate('1.0.2'), {})
        pools = generate('1.0.1')
        self.assertEqual({key.removeprefix(PREFIX): len(pool['elements']) for key, pool in pools.items()}, {
            'savanna/houses': 31, 'snowy/houses': 30, 'snowy/streets': 16,
            'taiga/houses': 27, 'taiga/streets': 16,
        })

    @unittest.skipUnless(os.getenv('EPIC_VILLAGES_JAR') and os.getenv('MINECRAFT_UNPACKED_JAR'),
                         'requires the village and unpacked Minecraft JARs')
    def test_only_missing_templates_change(self):
        pools = generate('1.0.1')
        changed = 0
        with ZipFile(os.environ['EPIC_VILLAGES_JAR']) as epic, ZipFile(os.environ['MINECRAFT_UNPACKED_JAR']) as vanilla:
            for key, pool in pools.items():
                original = json.loads(epic.read('data/' + key.replace(':', '/') + '.json'))
                for old, new in zip(original['elements'], pool['elements'], strict=True):
                    before = old['element']['location']
                    after = new['element']['location']
                    if before != after:
                        self.assertNotIn('data/epic/structure/' + before.split(':')[1] + '.nbt', epic.NameToInfo)
                        old['element']['location'] = after
                        changed += 1
                    namespace, path = after.split(':')
                    jar = {'epic': epic, 'minecraft': vanilla}[namespace]
                    self.assertTrue(jar.read(f'data/{namespace}/structure/{path}.nbt'))
                self.assertEqual(original, pool, key)
        self.assertEqual(changed, 7)


if __name__ == '__main__':
    unittest.main()
