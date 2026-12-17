"""Build-time multiplayer rules for ImHer0's Wither's Wrath 1.17.1."""

from collections import Counter
from hashlib import sha256
import re


ROOT = 'data/wither/function/'
# The reward chain spans scheduled functions, macros and selectors. Reject even
# same-count changes before rewriting it or moving commands between functions.
FUNCTIONS_SHA256 = '1bf45f46c3b2652868e231fd3e43f3a4af10a2f3bbda7b50fa3c37009b5f97ff'
NOTICE = (
    "# Wither's Wrath 1.17.1 by ImHer0, https://modrinth.com/mod/qqIrLnDt/version/frzQvaZN\n"
    "# CC BY-NC 4.0 https://creativecommons.org/licenses/by-nc/4.0/\n"
    "# Realms Beyond: modified defaults, world rules and combat effects.\n"
)
STORAGE = 'data storage wither:options '
TERRAIN = 'if ' + STORAGE + '{toggledestruction:Enabled}'
WEATHER = 'if ' + STORAGE + '{toggleweather:Enabled}'
RULE_WRITE = re.compile(r'\bgamerule \w+ (?:true|false)$')
DESTRUCTIVE = re.compile(
    r'\b(?:fill |setblock |summon (?:minecraft:)?(?:creeper|tnt|lightning_bolt|wither_skull|small_fireball) )'
)
# Number of unguarded commands in the pinned version, including the 24-skull volley.
EXPECTED = {
    'wither/safemode': 3,
    'wither/fight_start/init': 4,
    'wither/lifecycle/cleanup': 8,
    'wither/fix': 2,
    'wither/passive/skull': 1,
    'wither/midpoint/midpointbedrock_skeletons': 3,
    'wither/midpoint/midpoint': 2,
    'wither/toggle/toggle1': 1,
    'wither/unstuck/push': 1,
    'wither/hit/prehit': 1,
    'wither/hit/checks/100hp': 1,
    'wither/hit/checks/50hp': 1,
    'wither/lifecycle/spawn': 1,
    'wither/midpoint/midpoint2.5': 2,
    'wither/passive/skull_black': 1,
    'wither/passive/skull_blue': 1,
    'wither/passive/variants/magus_fireball': 1,
    'wither/phase1/homing/homing_boom': 1,
    'wither/phase2/enraged/skulls/explode': 1,
    'wither/phase2/enraged/skulls/skulls': 24,
    'wither/skull/launch': 1,
    'wither/skull/burst/launch_burst': 1,
}


def _defaults(text: str) -> str:
    # Upstream load also invokes this initializer on older storage versions.
    # Backfill missing fields individually, without resetting any existing option.
    for key in ('toggledestruction', 'toggleweather'):
        for field, before, after in ((key, 'Enabled', 'Disabled'),
                                     (key + '_string', "'\"#13e800\"'", "'\"#e80f00\"'")):
            old = f'{field} set value {before}'
            if text.count(old) != 1:
                raise ValueError(f'Unexpected Wither default: {field}')
            text = text.replace(old, f'{field} set value {after}')
    text, count = re.subn(
        r'^data modify storage wither:options (?!initialized )(\w+) set value ',
        r'execute unless data storage wither:options \1 run \g<0>', text, flags=re.M,
    )
    marker = 'data modify storage wither:options initialized set value 3'
    if count != 22 or text.splitlines().count(marker) != 1:
        raise ValueError('Unexpected Wither storage schema')
    return text


def _command(line: str) -> str:
    if not line or line.startswith('#'):
        return line
    # Never borrow server-wide gamerules, even temporarily or on reload.
    if RULE_WRITE.search(line):
        return ''
    # Existing wSkel cleanup covers the summoning wave once Bedrock adds are tagged.
    if 'summon minecraft:wither_skeleton ' in line and line.endswith('{Team:"Wither"}'):
        return line.replace('{Team:"Wither"}', '{Team:"Wither",Tags:["wSkel"]}')
    if line.endswith(('kill @e[type=wither_skeleton,distance=..100]',
                      'kill @e[type=zombie,distance=..80]', 'kill @e[type=creeper,distance=..80]')):
        return ''
    if line == 'kill @e[type=minecraft:small_fireball]':
        return 'kill @e[type=minecraft:small_fireball,tag=wFire]'
    # Launch tags are temporary and wsSeen also marks vanilla skulls.
    if 'summon minecraft:wither_skull ' in line and 'wanzi_wrath_skull' not in line:
        if line.count('Tags:[') != 1:
            raise ValueError('Unexpected Wither skull summon')
        line = line.replace('Tags:[', 'Tags:["wanzi_wrath_skull",')
    if re.search(r'kill @e\[type=(?:minecraft:)?wither_skull[,\]]', line) and 'tag=wanzi_wrath_skull' not in line:
        return line.replace('wither_skull', 'wither_skull,tag=wanzi_wrath_skull')
    if line == 'stopsound @a music':
        return 'execute at @e[type=minecraft:wither,limit=1] run stopsound @a[distance=..100] music'
    if 'run weather ' in line and WEATHER not in line:
        return line.replace('execute ', f'execute {WEATHER} ', 1)
    if DESTRUCTIVE.search(line) and TERRAIN not in line:
        if line.startswith('execute '):
            return line.replace('execute ', f'execute {TERRAIN} ', 1)
        return f'execute {TERRAIN} run {line}'
    return line


def _combat(name: str, line: str) -> str:
    if line.endswith('run function wither:wither/rubble'):
        return ''  # Nearby player drops have no reliable terrain-break provenance.
    if name == 'wither/lifecycle/prevent_multiple':
        if line == 'kill @s':
            return 'tag @s add wanzi_wrath_extra\nkill @s'
        if line.startswith('kill @e[type=item,'):
            return ''
        return line.replace('stopsound @a hostile', 'stopsound @a[distance=..100] hostile')
    if name == 'wither/fight_start/showcase/tear_fx':
        if 'run kill @e[' in line:
            return ''
        return line.replace('minecraft:air destroy', 'minecraft:air replace')
    if line == 'stopsound @a record':
        return '\n'.join(f'stopsound @a record minecraft:wither.phase{i}' for i in (1, 2))
    if line.startswith('execute as @a run stopsound @a record '):
        return line.removeprefix('execute as @a run ')
    if 'minecraft:generic.gravity modifier ' in line:
        return line.replace('modifier add 1 ', 'modifier add wanzi:wrath ').replace(
            'modifier remove 1', 'modifier remove wanzi:wrath')
    if name == 'wither/passive/variants/tick':
        return line.replace('type=minecraft:small_fireball]', 'type=minecraft:small_fireball,tag=wFire]')
    if 'run effect give @s levitation ' in line:
        prefix, effect = line.split('run effect give ')
        return (prefix + 'unless data entity @s active_effects[{id:"minecraft:levitation"}] '
                'run tag @s add wanzi_wrath_lift\n' + prefix + 'if entity @s[tag=wanzi_wrath_lift] '
                'run effect give ' + effect)
    if line == 'effect clear @a minecraft:levitation':
        return ('effect clear @a[tag=wanzi_wrath_lift] minecraft:levitation\n'
                'tag @a[tag=wanzi_wrath_lift] remove wanzi_wrath_lift')
    if name == 'wither/fix' and 'kill @e[type=experience_orb' in line:
        return ''
    if line in ('schedule function wither:nether_star/main 1t', 'schedule function wither:xp/xp 1t'):
        return ''
    if name == 'wither_check':
        return line.replace(' unless entity @e[type=minecraft:item,tag=nether_star,limit=1]', '')
    return line


def _rewards(files: dict[str, str], updates: dict[str, str]) -> None:
    def source(name):
        return files[ROOT + name + '.mcfunction']

    def write(name, lines):
        updates[ROOT + name + '.mcfunction'] = NOTICE + '\n'.join(lines) + '\n'

    # The startup hook invokes main once as/at the actual drop. Keep its stack,
    # components and existing entity tags, including in Bedrock animation mode.
    selector = re.compile(r'@e\[type=item,.*?\]')
    main = ['execute unless entity @s[type=item,nbt={Item:{id:"minecraft:nether_star",count:1}}] run return 0']
    for line in source('nether_star/main').splitlines():
        line = line.strip()
        if not line.startswith('execute ') or 'distance=..10]' in line:
            continue
        line = selector.sub('@s', line).replace(' as @s', '').replace(' at @s', '')
        line = line.replace('execute run ', '').replace('Tags: ["nether_star"], ', '')
        line = line.replace(',Item:{id:"minecraft:nether_star",count:1}', '')
        if 'summon item_display ' in line:
            line = '$' + line.replace('Tags:["nether_star"]', 'Tags:["wanzi_wrath_display"]').replace(
                'count:1}', 'count:1,components:{"minecraft:custom_data":{star:"$(star)"}}}')
        if 'summon armor_stand ' in line:
            line = line.split('summon ')[0] + 'summon marker ~ ~ ~ {Tags:["wanzi_wrath_xp"]}'
        if 'function wither:nether_star/tick' in line:
            line = line.replace('run function wither:nether_star/tick', 'run schedule function wither:nether_star/tick 1t')
        main.append(line.replace('hostile @a ', 'hostile @a[distance=..100] '))
    write('nether_star/trophy', [selector.sub('@s', line) for line in source('nether_star/trophy').splitlines()])

    # Cleanup is also called on abandonment/uninstall. Only a real drop may
    # anchor victory sounds and the nearby combat-entity cleanup.
    path = ROOT + 'wither/lifecycle/cleanup.mcfunction'
    cleanup = []
    for line in updates[path].splitlines():
        if 'tag=nether_star' not in line:
            cleanup.append(line)
            continue
        command = line.split(' run ')[1]
        if command.startswith('playsound minecraft:wither.death '):
            continue
        if command.startswith('kill ') and 'distance=' not in command:
            command = command.replace(']', ',distance=..128]')
        main.append(command.replace(' @a', ' @a[distance=..100]').replace(' @s ', ' @a[distance=..100] '))
    updates[path] = '\n'.join(cleanup) + '\n'
    write('nether_star/main', main)

    # Each display resolves its own UUID every tick. A picked-up star cannot
    # transfer the animation to another star, even at exactly the same position.
    display = '@e[type=item_display,tag=wanzi_wrath_display]'
    xp = '@e[type=marker,tag=wanzi_wrath_xp]'
    write('nether_star/tick', [
        f'execute as {display} at @s run function wither:nether_star/endloop with entity @s item.components."minecraft:custom_data"',
        f'execute as {xp} at @s run function wither:xp/xp',
        f'execute unless entity {display} unless entity {xp} run return 0',
        'schedule function wither:nether_star/tick 1t',
    ])
    write('nether_star/endloop', [
        'scoreboard players add @s wither.stats 1',
        'execute if score @s wither.stats matches 4800.. run return run kill @s',
        '$execute unless entity $(star) run return run kill @s',
        '$execute as $(star) at @s run function wither:nether_star/tick_star',
        '$tp @s $(star)',
    ])
    write('nether_star/tick_star', [line for line in source('nether_star/tick_star').splitlines()
                                  if not line.startswith('tp @e[')])

    # Keep the original 5-tick cleanup offset and ten XP bursts, independent of
    # star pickup. A new fight must never replay XP at a previous anchor.
    burst = ['scoreboard players add @s wither.stats 1']
    for name, delay in re.findall(r'schedule function wither:(xp/xp\d+) (\d+)t', source('xp/xp')):
        burst.append(f'execute if score @s wither.stats matches {int(delay) + 5} run function wither:{name}')
        write(name, [line.replace('execute at @e[type=armor_stand,tag=starxp] ', 'execute at @s ')
                     for line in source(name).splitlines() if not line.startswith('kill ')])
    burst.append('execute if score @s wither.stats matches 31.. run kill @s')
    write('xp/xp', burst)


def patch_rules(files: dict[str, str]) -> None:
    """Patch the pinned upstream data in place, rejecting partial or repeated input."""
    digest = sha256()
    for path in sorted(files):
        if path.startswith(ROOT) and path.endswith('.mcfunction'):
            digest.update(path.encode() + b'\0' + files[path].encode() + b'\0')
    if digest.hexdigest() != FUNCTIONS_SHA256:
        raise ValueError('Unexpected Wither function sources')
    gate = 'execute unless data storage wither:options {initialized:3} run function wither:initialize_storage'
    if files.get(ROOT + 'load.mcfunction', '').splitlines().count(gate) != 1:
        raise ValueError('Unexpected Wither initialization gate')
    init = ROOT + 'initialize_storage.mcfunction'
    updates = {init: NOTICE + _defaults(files.get(init, ''))}
    counts = Counter()
    for path, text in files.items():
        if not path.startswith(ROOT) or not path.endswith('.mcfunction') or path == init:
            continue
        name = path[len(ROOT):-len('.mcfunction')]
        output = []
        for line in text.splitlines(keepends=True):
            command = line.strip()
            patched = _command(command)
            if patched != command:
                counts[name] += 1
            patched = _combat(name, patched)
            if patched != command:
                line = line.replace(command, patched)
            output.append(line)
        if ''.join(output) != text:
            updates[path] = NOTICE + ''.join(output)
    if counts != EXPECTED:
        raise ValueError(f'Unexpected Wither rule changes: {dict(counts)}')
    _rewards(files, updates)
    files.update(updates)
