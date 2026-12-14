// Run with node tests/test_country_roads.js.
const assert = require('node:assert/strict')
const config = { roadsInOldChunks: true }
const queued = []
const classes = {
    Config: { get: () => config },
    RoadColumns: { handled: chunk => chunk.handled },
    RoadGate: { deferred: pos => pos.deferred },
    Retrofit: { onLoad(world, chunk, generated) {
        assert.equal(world, level)
        assert.equal(generated, false)
        queued.push(chunk)
        chunk.handled = true
    } }
}
let tick
global.Java = { loadClass: name => classes[name.split('.').pop()] }
global.ServerEvents = { tick: callback => { tick = callback } }
require('../overrides/server/kubejs/server_scripts/country_roads.js')

const pos = (x, z) => ({ getX: () => x, getZ: () => z })
const missing = { getPos: () => ({}) }
const spawn = { getPos: () => ({}) }
const loaded = new Map([
    ['0,0', spawn], ['-17,9', missing], ['-16,9', { handled: true }],
    ['-15,9', { getPos: () => ({ deferred: true }) }]
])
const reads = []
const players = [pos(-256.1, 145)]
const level = {
    getSharedSpawnPos: () => pos(0, 0),
    players: { size: () => players.length, get: index => players[index] },
    getChunkSource: () => ({ getChunkNow: (x, z) => {
        reads.push(`${x},${z}`)
        return loaded.get(`${x},${z}`)
    } })
}
function scan(enabled = false, start = 1, end = 90) {
    for (let t = start; t <= end; t++) {
        const before = reads.length
        tick({ server: { getTickCount: () => t, overworld: () => level } })
        assert.equal(reads.length - before, enabled && t % 5 === 0 ? 9 : 0)
    }
}
function neighborhood(cx, cz) {
    const chunks = []
    for (let z = cz - 4; z <= cz + 4; z++) {
        for (let x = cx - 4; x <= cx + 4; x++) chunks.push(`${x},${z}`)
    }
    return chunks
}
config.roadsInOldChunks = false
scan()
config.roadsInOldChunks = true
classes.Retrofit.paused = true
scan()
classes.Retrofit.paused = false
classes.RoadGate.stopping = true
scan()
classes.RoadGate.stopping = false
assert.equal(reads.length, 0)
scan(true)
assert.deepEqual(reads.slice().sort(), [...neighborhood(0, 0), ...neighborhood(-17, 9)].sort())
assert.deepEqual(queued, [spawn, missing])
scan(true)
assert.equal(queued.length, 2)

// The second player leaves the overworld just before their first turn.
reads.length = 0
players.push(pos(512, 512))
scan(true, 1, 14)
players.pop()
scan(true, 15, 95)
const centers = [neighborhood(0, 0), neighborhood(-17, 9)]
for (let pass = 0; pass < 19; pass++) {
    const offset = (Math.floor(pass / 2) % 9) * 9
    assert.deepEqual(reads.slice(pass * 9, pass * 9 + 9), centers[pass % 2].slice(offset, offset + 9))
}
