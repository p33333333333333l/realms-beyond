import json
import os
import re
from pathlib import Path
from uuid import uuid4


def tile_files(root):
    def on_error(error):
        if not isinstance(error, FileNotFoundError):
            raise error

    for directory, _, files in os.walk(root, onerror=on_error):
        for name in files:
            if name.endswith(('.prbm.gz', '.png')):
                yield Path(directory) / name


def snapshot(web):
    tiles = {}
    for name in json.loads((web / 'settings.json').read_text())['maps']:
        root = web / 'maps' / name / 'tiles'
        for path in tile_files(root):
            layer, _, coords = path.relative_to(root).as_posix().partition('/')
            match = re.fullmatch(r'(x-?\d+z-?\d+)\.(prbm\.gz|png)', coords.replace('/', ''))
            if not layer.isdecimal() or not match:
                continue
            try:
                stat = path.stat()
            except FileNotFoundError:
                continue
            tiles[f'{name}:{layer}:{match[1]}'] = [stat.st_mtime_ns, stat.st_size]
    return tiles


def read_record(path):
    try:
        data = json.loads(path.read_text())
    except (FileNotFoundError, ValueError):
        return {}
    return data if isinstance(data, dict) else {}


def write_json(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, separators=(',', ':')))
    temp.replace(path)


def publish(root):
    state = root / 'tile-state.json'
    public = root / 'web' / 'assets' / 'tile-updates.json'
    tiles = snapshot(root / 'web')
    prior = read_record(state)
    old = prior.pop('tiles', None)
    previous = prior.get('version')
    delta = None
    if isinstance(previous, str) and previous and isinstance(old, dict) and prior == read_record(public):
        if old == tiles:
            return
        changed = [k for k in old.keys() | tiles.keys() if old.get(k) != tiles.get(k)]
        if len(changed) <= 512:
            delta = sorted(changed)
    else:
        previous = None

    version = 'tiles-' + uuid4().hex
    update = {'version': version, 'previous': previous, 'changed': delta}
    write_json(public, update)
    write_json(state, {**update, 'tiles': tiles})


if __name__ == '__main__':
    publish(Path.cwd())
