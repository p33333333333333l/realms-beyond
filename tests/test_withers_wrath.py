"""Focused checks for the Wither's Wrath 1.17.1 build patch."""

import os
import re
import unittest
import zipfile

from tools.withers_wrath import ROOT, _command, _defaults, patch_rules


class WitherRulesTest(unittest.TestCase):
    def test_first_install_only(self):
        options = [f'toggle{i}' for i in range(9)] + ['toggleweather', 'toggledestruction']
        fields = {key: 'Enabled' for key in options}
        fields.update({key + '_string': "'\"#13e800\"'" for key in options})
        fields['initialized'] = '3'
        source = ''.join(f'data modify storage wither:options {key} set value {value}\r\n'
                         for key, value in fields.items())
        result = _defaults(source)
        for key in ('toggleweather', 'toggledestruction'):
            fields[key] = 'Disabled'
            fields[key + '_string'] = "'\"#e80f00\"'"
        self.assertEqual(result.splitlines(), [
            f'execute unless data storage wither:options {key} run '
            f'data modify storage wither:options {key} set value {value}'
            for key, value in fields.items() if key != 'initialized'
        ] + ['data modify storage wither:options initialized set value 3'])
        with self.assertRaises(ValueError):
            _defaults(result)

    def test_global_rule_and_weather(self):
        for command in ('gamerule mobGriefing false', 'gamerule doDaylightCycle true',
                        'gamerule sendCommandFeedback true', 'gamerule doFireTick true'):
            self.assertEqual(_command('execute if score x rules matches 1 run ' + command), '')
        line = 'execute unless data storage wither:options {toggleanimation:Bedrock} run weather clear'
        self.assertIn('if data storage wither:options {toggleweather:Enabled}', _command(line))
        self.assertEqual(_command(_command(line)), _command(line))

    def test_cleanup(self):
        for mob, radius in [('zombie', 80), ('creeper', 80), ('wither_skeleton', 100)]:
            self.assertEqual(_command(f'execute at @s run kill @e[type={mob},distance=..{radius}]'), '')
        self.assertEqual(_command('kill @e[type=minecraft:small_fireball]'),
                         'kill @e[type=minecraft:small_fireball,tag=wFire]')
        self.assertEqual(_command('kill @e[type=minecraft:wither_skull,distance=96..]'),
                         'kill @e[type=minecraft:wither_skull,tag=wanzi_wrath_skull,distance=96..]')
        self.assertIn('"wSkel"', _command('summon minecraft:wither_skeleton ~ ~ ~ {Team:"Wither"}'))

    def test_terrain_guard(self):
        for line in ('summon tnt ~ ~ ~ {fuse:0}', 'execute at @s run fill ~ ~ ~ ~ ~1 ~ air',
                     'execute at @s run summon minecraft:creeper ~ ~ ~ {}'):
            patched = _command(line)
            self.assertIn('if data storage wither:options {toggledestruction:Enabled}', patched)
            self.assertEqual(_command(patched), patched)
        line = 'execute at @s run summon wither_skeleton ~ ~ ~ {}'
        self.assertEqual(_command(line), line)

    @unittest.skipUnless(os.environ.get('WITHERS_WRATH_JAR'), 'set WITHERS_WRATH_JAR for upstream audit')
    def test_upstream(self):
        with zipfile.ZipFile(os.environ['WITHERS_WRATH_JAR']) as jar:
            files = {path: jar.read(path).decode() for path in jar.namelist()
                     if path.startswith('data/wither/') and path.endswith(('.json', '.mcfunction'))}
        original = files.copy()
        patch_rules(files)
        self.assertEqual(files.keys(), original.keys())
        self.assertEqual(files[ROOT + 'load.mcfunction'], original[ROOT + 'load.mcfunction'])
        self.assertEqual(sum(files[key] != original[key] for key in files), 23)
        cleanup = files[ROOT + 'wither/lifecycle/cleanup.mcfunction']
        self.assertIn('kill @e[tag=wSkel]', cleanup)
        self.assertNotRegex(cleanup, r'kill @e\[type=(?:minecraft:)?(?:zombie|creeper|wither_skeleton)[,\]]')
        self.assertIn('tag=wanzi_wrath_skull,distance=96..', files[ROOT + 'wither/passive/skull.mcfunction'])
        for key, text in files.items():
            if not key.endswith('.mcfunction'):
                self.assertEqual(text, original[key])
                continue
            for line in text.splitlines():
                if line.strip().startswith('#'):
                    continue
                self.assertNotRegex(line, r'\bgamerule \w+ (?:true|false)')
                if re.search(r'\bsummon (?:minecraft:)?wither_skull ', line):
                    self.assertIn('"wanzi_wrath_skull"', line)
                if re.search(r'\bsummon (?:minecraft:)?wither_skeleton ', line):
                    self.assertIn('"wSkel"', line)
                if re.search(r'kill @e\[type=(?:minecraft:)?wither_skull[,\]]', line):
                    self.assertIn('tag=wanzi_wrath_skull', line)
                if 'kill @e[type=minecraft:small_fireball' in line:
                    self.assertIn('tag=wFire', line)
                if re.search(r'\b(?:weather (?:clear|thunder)|time add) ', line + ' '):
                    self.assertIn('{toggleweather:Enabled}', line)
                if re.search(r'\b(?:fill|setblock) |\bExplosionRadius\b', line):
                    self.assertIn('{toggledestruction:Enabled}', line)
        with self.assertRaises(ValueError):
            patch_rules(files)
        del original[ROOT + 'wither/unstuck/push.mcfunction']
        before = original.copy()
        with self.assertRaises(ValueError):
            patch_rules(original)
        self.assertEqual(original, before)
