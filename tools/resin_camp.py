"""Rebuild the original 1.21.1 template: python3 tools/resin_camp.py."""

import gzip
import struct
from pathlib import Path


DATA = Path(__file__).resolve().parents[1] / 'overrides/server/kubejs/data/wanzi'
OUTPUT = DATA / 'structure/resin_camp.nbt'


def template():
    palette = []
    cells = {}

    def put(x, y, z, name, nbt=None, **properties):
        state = {'Name': name if ':' in name else 'minecraft:' + name}
        if properties:
            state['Properties'] = properties
        if state not in palette:
            palette.append(state)
        block = {'pos': [x, y, z], 'state': palette.index(state)}
        if nbt:
            block['nbt'] = nbt
        if (x, y, z) in cells:
            raise ValueError(f'Overlapping blocks at {x, y, z}')
        cells[x, y, z] = block

    # Rigid pool ground delta 1 + start height -1 puts local y=2 at foot level.
    # Only clear the little walkable apron, leaving the surrounding forest intact.
    for z, row in enumerate(('..ppc', '.pcpc', '..ccp'), start=2):
        for x, tile in enumerate(row):
            if tile == '.':
                continue
            put(x, 0, z, 'dirt')
            if tile == 'p':
                put(x, 1, z, 'podzol', snowy='false')
            else:
                put(x, 1, z, 'coarse_dirt')
            if (x, z) not in ((2, 2), (2, 3), (4, 3)):
                put(x, 3, z, 'air')
                if x != 4:
                    put(x, 2, z, 'air')

    for y in range(2, 9):
        put(2, y, 2, 'spruce_log', axis='y')
    # Alternating skirts with clipped corners; natural leaves decay if cut down.
    for y, radius in enumerate((2, 1, 2, 1, 1, 0), start=5):
        for dx in range(-radius, radius + 1):
            for dz in range(-radius, radius + 1):
                distance = abs(dx) + abs(dz) + max(0, y - 8)
                if not distance or (radius and abs(dx) == abs(dz) == radius):
                    continue
                put(2 + dx, y, 2 + dz, 'spruce_leaves', distance=str(distance),
                    persistent='false', waterlogged='false')

    put(2, 2, 3, 'nomansland:resin_cauldron', level='2')
    put(2, 3, 3, 'nomansland:tap', {'id': 'nomansland:tap'}, facing='south', closed='false')
    put(4, 2, 2, 'lantern', hanging='false', waterlogged='false')
    put(4, 2, 3, 'spruce_log', axis='y')
    put(4, 3, 3, 'dinnerware:birch_plate_block', {
        'id': 'dinnerware:plate_block',
        'Inventory': {'Size': 3, 'Items': [
            {'Slot': bytes([slot]), 'id': 'minecraft:apple', 'count': 1}
            for slot in range(3)
        ]},
    }, facing='west', waterlogged='false')
    put(4, 2, 4, 'spruce_stairs', facing='east', half='bottom', shape='straight', waterlogged='false')

    blocks = sorted(cells.values(), key=lambda b: (b['pos'][1], b['pos'][0], b['pos'][2]))
    return {'DataVersion': 3955, 'size': [5, 11, 5], 'palette': palette,
            'blocks': blocks, 'entities': []}


def encode(value):
    """Big-endian NBT subset used here. Strings and names are ASCII identifiers."""
    if isinstance(value, bytes) and len(value) == 1:
        return 1, value
    if isinstance(value, int):
        return 3, struct.pack('>i', value)
    if isinstance(value, str):
        return 8, struct.pack('>H', len(value)) + value.encode('ascii')
    if isinstance(value, list):
        entries = [encode(item) for item in value]
        kind = entries[0][0] if entries else 0
        if any(tag != kind for tag, _ in entries):
            raise ValueError('Mixed NBT list')
        return 9, struct.pack('>Bi', kind, len(entries)) + b''.join(data for _, data in entries)
    if isinstance(value, dict):
        fields = []
        for key, item in value.items():
            kind, data = encode(item)
            fields.append(bytes([kind]) + encode(key)[1] + data)
        return 10, b''.join(fields) + b'\0'
    raise TypeError(value)


def build():
    return b'\x0a\0\0' + encode(template())[1]


if __name__ == '__main__':
    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    with OUTPUT.open('wb') as target, gzip.GzipFile(filename='', fileobj=target, mode='wb', mtime=0) as stream:
        stream.write(build())
