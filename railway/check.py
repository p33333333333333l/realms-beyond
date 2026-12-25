import sys


def stations(graph):
    return {
        tuple(point['Id']): (str(point['Name']), tuple(point['BlockEntityPos']))
        for point in graph['Points'].get('create:station', [])
        if point['BlockEntityDimension'] == 0
    }


def signals(data):
    return {
        tuple(point['Id'])
        for graph in data['RailGraphs']
        for point in graph['Points'].get('create:signal', [])
    }


def verify(before, after):
    train, = before['Trains']
    current, = (t for t in after['Trains'] if tuple(t['Id']) == tuple(train['Id']))
    main, = (g for g in after['RailGraphs'] if tuple(g['Id']) == tuple(current['Graph']))
    expected = {key: value for g in before['RailGraphs'] for key, value in stations(g).items()}
    registered = stations(main)
    missing = [value[0] for key, value in expected.items() if registered.get(key) != value]
    if not expected or missing:
        raise ValueError(f'主网缺少原站台或站名、位置变化：{missing}')
    lost = signals(before) - signals(after)
    if lost:
        raise ValueError(f'缺少 {len(lost)} 个原有信号')
    if current['Derailed'] or tuple(current['Station']) != tuple(train['Station']):
        raise ValueError('原车脱轨或停靠站台变化')
    return len(registered), len(signals(after))


if __name__ == '__main__':
    import nbtlib
    count, total = verify(*(nbtlib.load(path)['data'] for path in sys.argv[1:]))
    print(f'主网 {count} 个站台，全网 {total} 个信号，原车仍在原站台')
