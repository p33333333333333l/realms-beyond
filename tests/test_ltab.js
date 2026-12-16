// Run with node tests/test_ltab.js. Review the templates as well as the functions on update.
const assert = require('node:assert/strict')
const mod = require('../pack.lock.json').files.find(entry => entry.source?.project_id === 'fUa6OtBG')
assert.equal(mod.side, 'both')
assert.equal(mod.source.version_id, 'BQPhIZA4')

let generate, command
global.ServerEvents = { generateData(stage, callback) {
    assert.equal(stage, 'after_mods')
    generate = callback
} }
require('../overrides/server/kubejs/server_scripts/ltab_functions.js')
function functions(version) {
    global.Platform = {
        isLoaded: id => id === 'create_ltab' && !!version,
        getInfo: () => ({ getVersion: () => version })
    }
    const files = {}
    generate({ text(id, value) { files[id] = value } })
    return files
}
assert.deepEqual(functions(''), {})
assert.deepEqual(functions('4.2.0'), {})
const files = functions('4.1.0')
assert.equal(Object.keys(files).length, 4)
for (const text of Object.values(files)) assert.doesNotMatch(text, /gamerule/i)
const castle = files['create_ltab:function/evoker/evoker_trigger.mcfunction']
assert.match(castle, /evoker_tick/)
assert.match(castle, /evoker_kill/)
assert.match(castle, /advancement revoke @s only create_ltab:evoker_trigger/)
assert.match(castle, /evoker_spawn\n$/)

class CommandBlockEntity {}
const classes = { CommandBlockEntity, CommandBlock: { FACING: 'facing' }, BlockPos: { containing: p => p } }
global.Java = { loadClass: name => classes[name.split('.').pop()] }
global.NativeEvents = { onEvent(name, callback) {
    assert.equal(name, 'net.neoforged.neoforge.event.CommandEvent')
    command = callback
} }
require('../overrides/server/kubejs/startup_scripts/ltab_mills.js')

function intercepted(fn, { admin = false, automatic = true, conditional = false, mode = 'REDSTONE',
    text = 'gamerule sendCommandFeedback false' } = {}) {
    const source = {}
    const first = Object.assign(new CommandBlockEntity(), {
        getMode: () => mode, getCommandBlock: () => source,
        getBlockState: () => ({ getValue: key => key === 'facing' && 'east' })
    })
    const next = fn && Object.assign(new CommandBlockEntity(), {
        getMode: () => 'SEQUENCE', isAutomatic: () => automatic, isConditional: () => conditional,
        getCommandBlock: () => ({ getCommand: () => 'function create_ltab:' + fn })
    })
    const pos = { relative: facing => facing }
    const stack = {
        source: admin ? {} : source, getPosition: () => pos,
        getLevel: () => ({ getBlockEntity: p => p === pos ? first : p === 'east' && next })
    }
    let canceled = false
    command({
        getParseResults: () => ({ getReader: () => ({ getString: () => text }), getContext: () => ({ getSource: () => stack }) }),
        setCanceled: value => { canceled = value }
    })
    return canceled
}
for (const fn of ['waterwheel', 'waterwheellarge', 'wind_mill']) {
    assert.equal(intercepted(fn), true)
    const mill = files[`create_ltab:function/${fn}.mcfunction`]
    assert.equal(mill.match(/^fill /gm).length, 6)
    assert.equal(mill.match(/^setblock /gm).length, 4)
}
for (const options of [{ admin: true }, { mode: 'AUTO' }, { automatic: false }, { conditional: true },
    { text: 'gamerule sendCommandFeedback' }, { text: 'gamerule sendCommandFeedback true' }]) {
    assert.equal(intercepted('waterwheel', options), false)
}
assert.equal(intercepted(null), false)
assert.equal(intercepted('waterwheel_extra'), false)
