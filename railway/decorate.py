import argparse
import gzip
import io
import json
from copy import deepcopy
from pathlib import Path

import nbtlib as nbt

if __package__:
    from .check import parked_train
else:
    from check import parked_train


def position(x, y, z):
    return nbt.Long((x << 38) | ((z & 0x3ffffff) << 12) | y)


def block(name, **properties):
    state = nbt.Compound(Name=nbt.String(name))
    if properties:
        state['Properties'] = nbt.Compound({k: nbt.String(v) for k, v in properties.items()})
    return state


def index_blocks(blocks):
    return {entry['Pos']: entry for entry in blocks['BlockList']}


def templates(front):
    blocks = front['Blocks']
    entries = index_blocks(blocks)

    def sample(pos, name, item=None):
        entry = entries[position(*pos)]
        state = blocks['Palette'][entry['State']]
        if state['Name'] != name or (item and entry['Data']['Item']['id'] != item):
            raise ValueError(f'车头装饰样板不符：{pos}')
        return entry, state

    models = {
        'bell': sample((0, 0, -3), 'create:placard', 'minecraft:bell'),
        'snow': sample((0, 4, 5), 'create:copycat_panel', 'minecraft:snow_block'),
    }
    for side, x in [('west', -2), ('east', 2)]:
        models[side] = sample((x, 3, 5), 'nightlights:fairy_lights_default')
    return models


def decorate_frame(car, z, models):
    blocks = car['Blocks']
    palette = blocks['Palette']
    entries = index_blocks(blocks)

    def state_id(state):
        if state not in palette:
            palette.append(state)
        return nbt.Int(palette.index(state))

    def paint(x, y, original, state):
        entry = entries[position(x, y, z)]
        if set(entry) != {'Pos', 'State'} or palette[entry['State']] != block(original):
            raise ValueError(f'原车接缝已变更：{x}, {y}, {z}')
        entry['State'] = state_id(state)

    def extend(x, y, support, source, facing=None):
        pos = position(x, y, z)
        if pos in entries or position(*support, z) not in entries:
            raise ValueError(f'装饰位置被占用或缺少支撑：{x}, {y}, {z}')
        entry, state = deepcopy(models[source])
        if facing:
            state['Properties']['facing'] = nbt.String(facing)
        entry['State'] = state_id(state)
        entry['Pos'] = pos
        blocks['BlockList'].append(entry)
        lo, hi = sorted(((x, y, z), (*support, z)))
        car['Superglue'].append(nbt.Compound(
            From=nbt.List[nbt.Double](lo), To=nbt.List[nbt.Double]([v + 1 for v in hi])))

    middle = z == 7
    red = block('minecraft:red_wool')
    green = block('minecraft:green_wool')
    roof = 'minecraft:black_wool' if middle else 'minecraft:polished_deepslate'
    wall = 'minecraft:black_wool' if middle else 'minecraft:gray_wool'
    if any(position(0, y, z) in entries for y in (1, 2)):
        raise ValueError('原车过道不通')
    paint(0, 0, 'create:industrial_iron_block', red)
    paint(0, 3, roof, block('minecraft:ochre_froglight', axis='y') if middle else red)
    for x, side in [(-1, 'west'), (1, 'east')]:
        paint(x, 0, 'minecraft:polished_deepslate', block('create:brass_casing'))
        paint(x, 1, wall, green if middle else red)
        paint(x, 2, wall, green if middle else block('minecraft:white_wool'))
        paint(x, 3, roof, green if middle else red)
        extend(2 * x, 3, (x, 3), side)
        if middle:
            extend(2 * x, 2, (x, 2), 'bell', side)
    for x in (-1, 0, 1):
        extend(x, 4, (x, 3), 'snow')


def decorate(data):
    train, _ = parked_train(data)
    if json.loads(train['Name']) != '圣诞列车':
        raise ValueError('仅支持已停站的圣诞列车')
    cars = train['Carriages']
    riders = [entity.get('id') for car in cars for entity in car['Passengers'].values()]
    if riders.count('minecraft:snow_golem') != 1 or any(not k or k == 'minecraft:player' for k in riders):
        raise ValueError('请确认车上有一名雪人司机，且所有玩家都已下车')
    front, center, rear = [car['Entity']['Contraption'] for car in cars]
    models = templates(front)
    for left, right in ((front, center), (center, rear)):
        decorate_frame(left, 6, models)
        decorate_frame(left, 7, models)
        decorate_frame(right, -3, models)


def main():
    parser = argparse.ArgumentParser(description='给圣诞列车的两处车厢接缝加装饰，只写入新文件')
    parser.add_argument('source', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    raw = gzip.decompress(args.source.read_bytes())
    world = nbt.File.parse(io.BytesIO(raw))
    check = io.BytesIO()
    world.write(check)
    if check.getvalue() != raw:
        raise ValueError('存档无法无损读写')
    decorate(world['data'])
    with gzip.open(args.output, 'xb') as out:
        world.write(out)


if __name__ == '__main__':
    main()
