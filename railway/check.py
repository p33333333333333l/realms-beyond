import argparse
import io
from pathlib import Path
import zlib


def dimension(data, index):
    palette = data.get('DimensionPalette', [])
    if not 0 <= index < len(palette):
        raise ValueError(f'轨网维度编号无效：{index}')
    return palette[index]['Id']


def stations(data, graph):
    return {
        tuple(point['Id']): (str(point['Name']), tuple(point['BlockEntityPos']))
        for point in graph['Points'].get('create:station', [])
        if dimension(data, point['BlockEntityDimension']) == 'minecraft:overworld'
    }


def signals(data):
    return {
        tuple(point['Id'])
        for graph in data['RailGraphs']
        for point in graph['Points'].get('create:signal', [])
    }


def main_signals(data, graph):
    return {
        (tuple(point['Id']), frozenset(dimension(data, end['D']) for end in point.get('Edge', []))):
            {tuple(tile['Pos']) for key in ('Tiles1', 'Tiles2') for tile in point.get(key, [])}
        for point in graph['Points'].get('create:signal', [])
    }


def verify_diagonal(data, main, x, y, z, end_x, end_z):
    if end_x - x < 2 or abs(end_z - z) != end_x - x:
        raise ValueError('请按 X 递增指定斜向直桥的两个中心点，X 至少相差两格')
    slope = 1 if z < end_z else -1
    nodes = main['Nodes']

    def straight(link):
        return 'Starts' not in link.get('EdgeData', {})

    for side in (-1, 1):
        def on_line(node):
            location = node['Location']
            i, h, k = location['Pos']
            return (dimension(data, location['D']) == 'minecraft:overworld'
                    and h == y*2 and k - z*2 == (i - x*2)*slope + side*6)

        start = 2*(x - 2*side*slope + 1)
        finish = 2*(end_x - 2*side*slope)
        reach = start
        edges = []
        for index, node in enumerate(nodes):
            if not on_line(node):
                continue
            for link in node.get('Connections', []):
                target = link['To']
                if not 0 <= target < len(nodes):
                    raise ValueError(f'轨道节点编号无效：{target}')
                other = nodes[target]
                if not on_line(other) or not straight(link):
                    continue
                a, b = node['Location']['Pos'][0], other['Location']['Pos'][0]
                if a < b and any(back['To'] == index and straight(back) for back in other.get('Connections', [])):
                    edges.append((a, b, index, target))
        reached = set()
        for a, b, index, target in sorted(edges):
            if a <= start < b or index in reached:
                reached.add(target)
                reach = max(reach, b)
        if reach < finish:
            raise ValueError(f'主网斜桥断轨：偏移 {side*3}，X={reach/2:g} 后不连续')


def has_turnback(registered, via):
    positions = {pos for name, pos in registered.values() if name in (via, 'Track Station')}
    for name, (x, y, z) in registered.values():
        if name != via:
            continue
        for dx, dz in ((81, 6), (6, 81)):
            for i in (-dx, dx):
                for j in (-dz, dz):
                    if {(x+i, y, z), (x, y, z+j), (x+i, y, z+j)} <= positions:
                        return True
    return False


def parked_train(data):
    if len(data['Trains']) != 1:
        raise ValueError('仅支持一列车的存档')
    train = data['Trains'][0]
    if (train.get('Derailed', True) or train.get('Speed') != 0 or train.get('TargetSpeed') != 0
            or train.get('Navigation') != {}):
        raise ValueError('列车未停稳、仍在导航或已脱轨')
    graph, = (g for g in data['RailGraphs'] if tuple(g['Id']) == tuple(train['Graph']))
    if tuple(train.get('Station', ())) not in stations(data, graph):
        raise ValueError('列车未停靠主网已登记的站台')
    return train, graph


def verify(before, after, bridge=None, destination=None, via=None):
    train, original = parked_train(before)
    current, main = parked_train(after)
    if tuple(current['Id']) != tuple(train['Id']) or tuple(current['Station']) != tuple(train['Station']):
        raise ValueError('列车或停靠站台变化')
    registered = stations(after, main)
    expected = {k: v for graph in before['RailGraphs'] for k, v in stations(before, graph).items()}
    protected = [original]
    if destination is not None:
        branches = [g for g in before['RailGraphs'] if any(name == destination for name, _ in stations(before, g).values())]
        if not branches:
            raise ValueError(f'原轨网未登记：{destination}')
        protected.extend(g for g in branches if g is not original)
    if bridge is not None or destination is not None:
        all_stops = {k: v for graph in after['RailGraphs'] for k, v in stations(after, graph).items()}
        if not expected.items() <= all_stops.items():
            raise ValueError('原站台丢失或变化')
        expected = {k: v for graph in protected for k, v in stations(before, graph).items()}
    missing = [value[0] for key, value in expected.items() if registered.get(key) != value]
    if not expected or missing:
        raise ValueError(f'主网缺少原站台或站名、位置变化：{missing}')
    if via is not None and not has_turnback(registered, via):
        raise ValueError(f'主网未完整登记换向站四个站台：{via}')
    lost = signals(before) - signals(after)
    if lost:
        raise ValueError(f'缺少 {len(lost)} 个原有信号')
    mounts = main_signals(after, main)
    for graph in protected:
        for key, positions in main_signals(before, graph).items():
            if key not in mounts or not positions <= mounts[key]:
                raise ValueError('原信号已脱离主网、改变维度或缺少原安装位置')
    if bridge is not None:
        verify_diagonal(after, main, *bridge)
    return len(registered), len(signals(after))


def verify_track_ticks(chunk, cx, cz):
    if (chunk['xPos'], chunk['zPos']) != (cx, cz) or chunk['Status'] != 'minecraft:full':
        raise ValueError(f'未取得完整区块：{cx} {cz}')
    pending = [tuple(int(tick[k]) for k in 'xyz') for tick in chunk['block_ticks'] if tick['i'] == 'create:track']
    if pending:
        raise ValueError(f'区块 {cx} {cz} 仍有 {len(pending)} 处铁轨待更新：{pending[:5]}')


def read_chunk(after, cx, cz):
    import nbtlib
    region = Path(after).resolve().parents[1] / 'region' / f'r.{cx // 32}.{cz // 32}.mca'
    with region.open('rb') as source:
        source.seek(4 * (cx % 32 + 32 * (cz % 32)))
        offset = int.from_bytes(source.read(3), 'big')
        sectors = int.from_bytes(source.read(1), 'big')
        source.seek(4096 * offset)
        size = int.from_bytes(source.read(4), 'big')
        if offset < 2 or not 1 < size <= 4096 * sectors - 4 or source.read(1) != b'\x02':
            raise ValueError(f'找不到区块 {cx} {cz} 或压缩格式不是 zlib')
        return nbtlib.File.parse(io.BytesIO(zlib.decompress(source.read(size - 1))))


if __name__ == '__main__':
    import nbtlib
    parser = argparse.ArgumentParser()
    parser.add_argument('before')
    parser.add_argument('after')
    parser.add_argument('bridge', type=int, nargs='*')
    parser.add_argument('--destination', help='需要整站并入主网的原有车站名')
    parser.add_argument('--via', help='主网必须登记的换向站名')
    parser.add_argument('--track-chunk', type=int, nargs=2, action='append', default=[], metavar=('CX', 'CZ'),
                        help='复查主世界指定区块内的铁轨计划刻，可重复指定')
    args = parser.parse_args()
    if len(args.bridge) not in (0, 5):
        parser.error('直桥参数应为：起点X 高度 起点Z 终点X 终点Z')
    count, total = verify(nbtlib.load(args.before)['data'], nbtlib.load(args.after)['data'],
                          bridge=args.bridge or None, destination=args.destination, via=args.via)
    for cx, cz in args.track_chunk:
        verify_track_ticks(read_chunk(args.after, cx, cz), cx, cz)
    print(f'主网 {count} 个站台，全网 {total} 个信号，原车仍在原站台')
