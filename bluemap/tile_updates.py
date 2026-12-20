"""Publish changes to BlueMap 5.7 file-storage tiles; run from its data folder."""

import json
import os
import re
from pathlib import Path
from uuid import uuid4


def tile_files(root):
    def on_error(error):
        # New dimensions can have no tiles yet. Other errors invalidate the scan.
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
            # BlueMap splits decimal digits into directories: 0/x-6/6/z3/2.prbm.gz.
            layer, _, coords = path.relative_to(root).as_posix().partition('/')
            match = re.fullmatch(r'(x-?\d+z-?\d+)\.(prbm\.gz|png)', coords.replace('/', ''))
            if not layer.isdecimal() or not match:
                continue
            try:
                stat = path.stat()
            except FileNotFoundError:  # A tile was removed during the scan.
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
    old = prior.get('tiles')
    previous = prior.get('version')
    delta = None
    # A crash between the two replacements can leave clients on a different revision.
    if previous and isinstance(old, dict) and previous == read_record(public).get('version'):
        if old == tiles:
            return
        changed = [k for k in old.keys() | tiles.keys() if old.get(k) != tiles.get(k)]
        if len(changed) <= 512:
            delta = sorted(changed)
    else:
        previous = None

    version = 'tiles-' + uuid4().hex
    write_json(public, {'version': version, 'previous': previous, 'changed': delta})
    write_json(state, {'version': version, 'tiles': tiles})


if __name__ == '__main__':
    publish(Path.cwd())
