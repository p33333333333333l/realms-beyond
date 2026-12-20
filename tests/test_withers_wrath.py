"""Focused checks for the Wither's Wrath 1.17.1 build patch."""

import os
from pathlib import Path
import re
import shutil
import subprocess
import unittest
import zipfile

from tools.wither_text import translate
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

    hook = Path(__file__).resolve().parents[1] / 'overrides/server/kubejs/startup_scripts/wither_drops.js'

    def test_rhino_loop_scope(self):
        # Node accepts repeated block declarations that fail on the server's Rhino.
        source = self.hook.read_text(encoding='utf-8')
        self.assertNotRegex(source, r'\b(?:while|for)\s*\([^{}]*\)\s*\{[^}]*\b(?:const|let)\s+')

    @unittest.skipUnless(shutil.which('node'), 'node required for the startup hook mock')
    def test_drop_source(self):
        subprocess.run(['node', '-e', '''
const assert = require('node:assert/strict')
const events = {}
global.NativeEvents = {onEvent(name, callback) { events[name.split('.').pop()] = callback }}
require(process.argv[1])
const commands = [], callbacks = []
const server = {
    scheduleInTicks(ticks, fn) { assert.equal(ticks, 1); callbacks.push(fn) },
    runCommandSilent(command) { commands.push(command) }
}
function item(uuid, count = 1, id = 'minecraft:nether_star') {
    return {getStringUuid: () => uuid, getItem: () => ({id, getCount: () => count}), isAlive: () => true}
}
function death(tag, drops, hit = true) {
    events.LivingDropsEvent({entity: {type: 'minecraft:wither', server, getTags: () => ({contains: t => t === tag})},
        isRecentlyHit: () => hit, getDrops: () => ({
            removeIf(test) { for (let i = drops.length - 1; i >= 0; --i) if (test(drops[i])) drops.splice(i, 1) },
            iterator() { let i = 0; return {hasNext: () => i < drops.length, next: () => drops[i++]} }
        })})
}
const other = item('other', 1, 'minecraft:diamond')
const drops = [item('extra'), other]
death('wanzi_wrath_extra', drops, false)
assert.deepEqual(drops, [other])
death('', [item('unrelated')])
death('Bedrock', [item('uncredited')], false)
death('Bedrock', [other])
death('Bedrock', [item('stack', 2)])
death('Bedrock', [item('a'), item('b')])
assert.equal(callbacks.length, 0)
const gone = item('gone')
death('Bedrock', [gone])
gone.isAlive = () => false
const ids = ['14213d35-b3cf-49d7-90aa-309cb690ea1c', '20d002d4-7573-4293-8655-f3cbed683fbe']
death('Bedrock', [other, item(ids[0]), item('last', 1, 'minecraft:bone')])
death('Bedrock', [item(ids[1])])
assert.equal(commands.length, 0)
callbacks.forEach(fn => fn({server}))
assert.deepEqual(commands, ids.map(id =>
    `execute as ${id} at @s run function wither:nether_star/main {star:"${id}"}`))
commands.length = 0
function load(type, tag, disk = true, client = false) {
    events.EntityJoinLevelEvent({loadedFromDisk: () => disk, level: {isClientSide: () => client},
        entity: {type: `minecraft:${type}`, server, getTags: () => ({contains: t => t === tag})}})
}
load('marker', 'wanzi_wrath_display')
load('item_display', 'other')
load('item', 'wanzi_wrath_xp')
load('marker', 'wanzi_wrath_xp', false)
load('item_display', 'wanzi_wrath_display', true, true)
assert.deepEqual(commands, [])
load('marker', 'wanzi_wrath_xp')
load('item_display', 'wanzi_wrath_display')
assert.deepEqual(commands, Array(2).fill('schedule function wither:nether_star/tick 1t replace'))
''', str(self.hook)], check=True)

    @unittest.skipUnless(os.environ.get('WITHERS_WRATH_JAR'), 'set WITHERS_WRATH_JAR for upstream audit')
    def test_upstream(self):
        with zipfile.ZipFile(os.environ['WITHERS_WRATH_JAR']) as jar:
            files = {path: jar.read(path).decode() for path in jar.namelist()
                     if path.startswith('data/wither/') and path.endswith(('.json', '.mcfunction'))}
        original = files.copy()
        patch_rules(files)
        self.assertEqual(files.keys(), original.keys())
        self.assertEqual(files[ROOT + 'load.mcfunction'], original[ROOT + 'load.mcfunction'])
        self.assertEqual(sum(files[key] != original[key] for key in files), 53)
        cleanup = files[ROOT + 'wither/lifecycle/cleanup.mcfunction']
        self.assertNotIn('nether_star', cleanup)
        main = files[ROOT + 'nether_star/main.mcfunction']
        self.assertIn('kill @e[tag=wSkel,distance=..128]', main)
        self.assertIn('star:"$(star)"', main)
        self.assertIn('unless data storage wither:options {toggleanimation:Bedrock} run function wither:nether_star/trophy', main)
        self.assertIn('run data merge entity @s {Motion:[0.0,0.1,0.0],Age:-32768s}', main)
        self.assertIn('as $(star) at @s run function wither:nether_star/tick_star', files[ROOT + 'nether_star/endloop.mcfunction'])
        self.assertIn('tag @s add wanzi_wrath_extra\nkill @s', files[ROOT + 'wither/lifecycle/prevent_multiple.mcfunction'])
        tear = files[ROOT + 'wither/fight_start/showcase/tear_fx.mcfunction']
        self.assertEqual(tear.count('minecraft:air replace'), 2)
        self.assertNotIn('kill ', tear)
        self.assertIn('effect clear @a[tag=wanzi_wrath_lift]', files[ROOT + 'wither/midpoint/particles/clearlev.mcfunction'])
        timer = files[ROOT + 'xp/xp.mcfunction']
        for i, delay in enumerate((6, 7, 10, 13, 16, 19, 22, 25, 28, 31), 1):
            self.assertIn(f'matches {delay} run function wither:xp/xp{i}\n', timer)
            self.assertIn('execute at @s run summon minecraft:experience_orb ~ ~ ~ {Value:145,',
                          files[ROOT + f'xp/xp{i}.mcfunction'])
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
                self.assertNotRegex(line, r'@e\[type=(?:minecraft:)?item[,\]]|kill @e\[type=experience_orb')
                self.assertNotRegex(line, r'effect clear @a |execute as @a run stopsound|stopsound @a record\s*$')
                self.assertNotIn('type=minecraft:small_fireball]', line)
                self.assertNotIn('schedule function wither:nether_star/main', line)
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
        translate(files)
        self.assertIn('wanzi.wither.trophy', files[ROOT + 'nether_star/trophy.mcfunction'])
        self.assertEqual(files[ROOT + 'nether_star/main.mcfunction'], main)
        changed = original.copy()
        path = ROOT + 'wither/lifecycle/prevent_multiple.mcfunction'
        changed[path] = changed[path].replace('sort=nearest', 'sort=random')
        with self.assertRaises(ValueError):
            patch_rules(changed)
        del original[ROOT + 'wither/unstuck/push.mcfunction']
        before = original.copy()
        with self.assertRaises(ValueError):
            patch_rules(original)
        self.assertEqual(original, before)
