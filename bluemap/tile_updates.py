"""Publish changes to BlueMap 5.7 file-storage tiles; run from its data folder."""

import json
import re
from pathlib import Path
from uuid import uuid4


def snapshot(web):
    tiles = {}
    for name in json.loads((web / 'settings.json').read_text())['maps']:
        root = web / 'maps' / name / 'tiles'
        for path in root.rglob('*'):
            if not path.name.endswith(('.prbm.gz', '.png')):
                continue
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


def write_json(path, data):
    temp = path.with_suffix('.tmp')
    temp.write_text(json.dumps(data, separators=(',', ':')))
    temp.replace(path)


def publish(root):
    state = root / 'tile-state.json'
    public = root / 'web' / 'assets' / 'tile-updates.json'
    prior = json.loads(state.read_text()) if state.exists() else {}
    old = prior.get('tiles', {})
    tiles = snapshot(root / 'web')
    if old == tiles and prior and public.exists():
        return

    changed = [k for k in old.keys() | tiles.keys() if old.get(k) != tiles.get(k)]
    version = 'tiles-' + uuid4().hex
    # A rebuild only needs a new cache key, not a list of every rendered tile.
    delta = sorted(changed) if prior and len(changed) <= 512 else None
    write_json(public, {'version': version, 'previous': prior.get('version'), 'changed': delta})
    write_json(state, {'version': version, 'tiles': tiles})


if __name__ == '__main__':
    publish(Path.cwd())
