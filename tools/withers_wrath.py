"""Build-time multiplayer rules for ImHer0's Wither's Wrath 1.17.1."""

from collections import Counter
import re


ROOT = 'data/wither/function/'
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


def patch_rules(files: dict[str, str]) -> None:
    """Patch the pinned upstream data in place, rejecting partial or repeated input."""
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
                line = line.replace(command, patched)
            output.append(line)
        if counts[name]:
            updates[path] = NOTICE + ''.join(output)
    if counts != EXPECTED:
        raise ValueError(f'Unexpected Wither rule changes: {dict(counts)}')
    files.update(updates)
