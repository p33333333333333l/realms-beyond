const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

function layer() {
    const tiles = new Map()
    for (const key of ['x-66z-32', 'x0z10']) {
        tiles.set(key, { unload() { this.unloaded = true } })
    }
    return { tiles }
}

async function test() {
    const events = new EventTarget()
    const document = new EventTarget()
    const high = layer(), low = layer()
    const viewer = {
        events, tileCacheHash: 'a',
        map: { isLoaded: true, data: { id: 'world' }, hiresTileManager: high, lowresTileManager: [low] },
        clearTileCache(id) { this.tileCacheHash = id },
        updates: 0, updateLoadedMapArea() { this.updates++ }
    }
    const bluemap = { mapViewer: viewer, settings: { useCookies: false } }
    const warnings = []
    let check, data = { version: 'a' }
    vm.runInNewContext(fs.readFileSync(`${__dirname}/../bluemap/web/assets/auto-update.js`, 'utf8'), {
        window: { bluemap }, document, AbortSignal, console: { warn: (_, error) => warnings.push(error.message) },
        setInterval(fn) { check = fn }, fetch: async () => ({ ok: true, json: () => data })
    })
    await new Promise(setImmediate)
    assert.equal(viewer.updates, 0)
    const tile = high.tiles.get('x-66z-32')
    data = { previous: 'a', version: 'b', changed: ['world:0:x-66z-32', 'end:1:x0z10'] }
    document.hidden = true
    await check()
    assert.equal(viewer.tileCacheHash, 'a')
    document.hidden = false
    document.dispatchEvent(new Event('visibilitychange'))
    await new Promise(setImmediate)
    assert.ok(tile.unloaded)
    assert.equal(high.tiles.size, 1)
    assert.equal(low.tiles.size, 2)
    assert.equal(viewer.tileCacheHash, 'b')
    await check()
    assert.equal(viewer.updates, 1)
    data = { previous: 'c', version: 'd', changed: [] }
    events.dispatchEvent(new Event('bluemapMapChanged'))
    await new Promise(setImmediate)
    assert.equal(high.tiles.size + low.tiles.size, 0)
    assert.equal(viewer.updates, 2)
    assert.deepEqual(warnings, [])

    const key = 'x0z10'
    high.tiles.set(key, { unload() { throw new Error('unload') } })
    low.tiles.set(key, { unload() { throw new Error('unrelated tile') } })
    data = { previous: 'd', version: 'e', changed: [`world:0:${key}`] }
    await check()
    assert.deepEqual(warnings, ['unload'])
    high.tiles.set(key, tile)
    const update = viewer.updateLoadedMapArea
    viewer.updateLoadedMapArea = () => { throw new Error('refresh') }
    await check()
    assert.deepEqual(warnings, ['unload', 'refresh'])
    assert.equal(high.tiles.size, 0)
    viewer.updateLoadedMapArea = update
    await check()
    await check()
    assert.equal(viewer.updates, 3)
    assert.equal(viewer.tileCacheHash, 'e')
    assert.equal(low.tiles.size, 1)
    data = { previous: 'e', version: 3, changed: null }
    await check()
    assert.equal(viewer.tileCacheHash, 'e')
    low.tiles.clear()
    for (const changed of ['world:0:x0z10', {tile: key}, [123], ['bad'], []]) {
        high.tiles.set(key, { unload() {} })
        data = { previous: viewer.tileCacheHash, version: `v${viewer.updates}`, changed }
        await check()
        assert.equal(high.tiles.size, 0)
        assert.equal(viewer.tileCacheHash, data.version)
    }
    assert.deepEqual(warnings, ['unload', 'refresh'])
}

test().catch(error => { console.error(error); process.exitCode = 1 })
