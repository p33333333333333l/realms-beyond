const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')

let login
vm.runInNewContext(fs.readFileSync(`${__dirname}/../overrides/server/kubejs/server_scripts/starter_house.js`, 'utf8'), {
    PlayerEvents: { loggedIn: callback => { login = callback } }
})

function join(ticks, data = new Map()) {
    const items = []
    login({ player: {
        getStats: () => ({ getPlayTime: () => ticks }),
        persistentData: {
            getBoolean: key => data.get(key) ?? false,
            putBoolean: (key, value) => data.set(key, value)
        },
        give: item => items.push(item)
    } })
    return items
}

const first = new Map()
assert.deepEqual(join(0, first), ['touhou_little_maid:maid_spawn_egg', 'minecraft:cake'])
assert.deepEqual(join(0, first), []) // immediate reconnect
assert.deepEqual(join(100, first), [])
assert.deepEqual(join(1), []) // existing player without a marker
assert.deepEqual(join(0), ['touhou_little_maid:maid_spawn_egg', 'minecraft:cake']) // another player or save
