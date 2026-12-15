// Run with node tests/test_quest_hint.js.
const assert = require('node:assert/strict')
let login
const leaveGame = Symbol('minecraft:leave_game')
global.Java = { loadClass(name) {
    assert.equal(name, 'net.minecraft.stats.Stats')
    return { LEAVE_GAME: leaveGame }
} }
global.PlayerEvents = { loggedIn: callback => { login = callback } }
global.Text = { gold: text => text }
require('../overrides/server/kubejs/server_scripts/quest_hint.js')

function join(playTime, left) {
    const messages = []
    login({ player: {
        stats: { playTime, get(key) {
            assert.equal(key, leaveGame)
            return left
        } },
        tell: text => messages.push(text)
    } })
    return messages
}

const first = join(0, 0)
assert.deepEqual(join(0, 0), ['默认按 H 查看任务。']) // Another player or a fresh world.
assert.deepEqual(join(0, 1), []) // Left before the first tick.
assert.deepEqual(join(123, 0), []) // Played without a recorded logout.
assert.deepEqual(join(123, 1), [])
assert.deepEqual(first, ['默认按 H 查看任务。'])
