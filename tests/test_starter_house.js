const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

let login
vm.runInNewContext(fs.readFileSync(`${__dirname}/../overrides/server/kubejs/server_scripts/starter_house.js`, 'utf8'), {
    Java: { loadClass: () => ({ CUSTOM: 'custom', PLAY_TIME: 'play_time' }) },
    PlayerEvents: { loggedIn: callback => { login = callback } }
})

function join(ticks, data = new Map()) {
    const items = []
    login({ player: {
        getStats: () => ({ getValue(type, stat) {
            assert.deepEqual([type, stat], ['custom', 'play_time'])
            return ticks
        } }),
        persistentData: {
            getBoolean: key => data.get(key) ?? false,
            putBoolean: (key, value) => data.set(key, value)
        },
        give: item => items.push(item)
    } })
    return items
}

const first = new Map()
assert.deepEqual(join(0, first), ['turnkey_factory:starter_house'])
assert.deepEqual(join(0, first), []) // immediate reconnect
assert.deepEqual(join(100, first), [])
assert.deepEqual(join(1), []) // existing player without a marker
assert.deepEqual(join(0), ['turnkey_factory:starter_house']) // another player or save
