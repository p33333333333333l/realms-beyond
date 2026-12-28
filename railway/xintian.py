import argparse
import gzip
import sqlite3
from pathlib import Path


START = (70, 45, 78, 4)
END = (66, 48, 77, 3)
OLD = (START, (68, 46, 78, 3), END)
BYPASS = (START, (69, 46, 78, 2), (68, 47, 78, 4), END)


def packed(point):
    x, z, y, direction = point
    return x*64, z*64, y*2, (direction+1)*16+1, x, z


def rows(values):
    return list(zip(*[iter(map(int, values))]*6, strict=True))


def plan(data):
    if data['step'] != 64 or data['foreignRoutes']:
        raise ValueError('预设或外来路线不符')
    routes = [r for r in data['routes'] if r['edgeKey'] == 1872576469373289850]
    if len(routes) != 1 or not routes[0]['reached'] or routes[0]['tier'] != 0:
        raise ValueError('找不到原主线')
    route = routes[0]
    points = rows(route['wp'])
    if points[3:6] != list(map(packed, OLD)):
        raise ValueError('原断点不符或已绕行')
    interior = {p[:2] for p in OLD[1:-1] + BYPASS[1:-1]}
    occupied = set()
    for entry in data['routes']:
        path = rows(entry['wp'])
        if entry is route:
            del path[4]
        occupied.update(p[4:] for p in path)
    for key in ('doneSegments', 'stationExitRepairs'):
        for segment in rows(data[key]):
            occupied.update((segment[:2], segment[3:5]))
    if occupied & interior:
        raise ValueError('断点已有施工记录或与其他路线共用')
    return route, points[:3] + list(map(packed, BYPASS)) + points[6:]


def main():
    import nbtlib
    parser = argparse.ArgumentParser()
    parser.add_argument('routes')
    parser.add_argument('guardian', type=Path)
    parser.add_argument('output', type=Path)
    args = parser.parse_args()
    with sqlite3.connect(args.guardian.resolve().as_uri() + '?mode=ro', uri=True) as db:
        if db.execute("SELECT 1 FROM ex_block JOIN ex_world_map ON wid=id WHERE world='minecraft:overworld' "
                      'AND x BETWEEN 2060 AND 2300 AND z BETWEEN 1390 AND 1590 LIMIT 1').fetchone():
            raise ValueError('绕行区域有玩家操作记录')
    saved = nbtlib.load(args.routes)
    route, points = plan(saved['data'])
    route['wp'] = nbtlib.IntArray([v for point in points for v in point])
    for key in ('gf', 'gm', 'gw'):
        route.pop(key, None)
    with args.output.open('xb') as output:
        with gzip.GzipFile(filename='planned.dat', fileobj=output, mode='wb', mtime=0) as stream:
            saved.write(stream)


if __name__ == '__main__':
    main()
