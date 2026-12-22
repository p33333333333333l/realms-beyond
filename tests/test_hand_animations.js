const assert = require('node:assert/strict')

const hidden = Symbol('NO_STACK')
const handlers = {}
const forced = {}
const classes = {
    InteractionHand: { MAIN_HAND: 'main', OFF_HAND: 'off' },
    HumanoidArm: { LEFT: 'left', RIGHT: 'right' },
    PunchyApi: {
        NO_STACK: hidden,
        onReload: (id, callback) => { handlers.reload = callback },
        leaveHandsToMinecraft: (id, callback) => {
            assert.equal(id, 'wanzi_compat:cutlass')
            handlers.leave = callback
        },
        heldItemLook: (id, callback) => { handlers.look = callback },
    },
    ConsumeStateMachine: { getForcedRenderStack: arm => forced[arm] },
    ToolTuning: { getAllCustomAnimations: () => actions },
    TriggerableKeybinds: { reload: () => refreshes++ },
}
global.Java = { loadClass: name => classes[name.split('.').pop()] }
require('../overrides/client/kubejs/client_scripts/hand_animations.js')

for (const mainHand of [true, false]) {
    let blocking = false
    let id = 'eternalnether:cutlass'
    const player = {
        isBlocking: () => blocking,
        getUsedItemHand: () => mainHand ? 'main' : 'off',
        getUseItem: () => ({ id }),
    }
    assert.equal(handlers.leave(player, mainHand), false, 'before the block starts')
    blocking = true
    assert.equal(handlers.leave(player, mainHand), true, 'cutlass renders its own block')
    assert.equal(handlers.leave(player, !mainHand), false, 'keep the other hand animated')
    id = 'minecraft:shield'
    assert.equal(handlers.leave(player, mainHand), false, 'ordinary shield block')
}

function stack(item) {
    return { getItem: () => item, isEmpty: () => !item }
}
for (const arm of ['left', 'right']) {
    const food = stack('stew')
    const drink = stack('honey_bottle')
    const empty = stack(null)
    let held = empty
    const player = { getMainArm: () => arm, getMainHandItem: () => held, getOffhandItem: () => empty }
    const look = item => handlers.look(player, arm === 'left', item)
    forced[arm] = food
    assert.equal(look(food), hidden)
    held = stack('bowl')
    assert.equal(look(food), hidden)
    assert.equal(look(held), null)
    assert.equal(look(stack('stew')), null, 'ordinary equip change')
    held = stack('stew')
    assert.equal(look(food), null, 'another serving remains')
    assert.equal(handlers.look(player, arm !== 'left', food), null, 'wrong arm')
    player.getMainArm = () => arm === 'left' ? 'right' : 'left'
    assert.equal(look(food), hidden, 'offhand finished, main hand still has the same food')
    player.getMainArm = () => arm
    forced[arm] = drink
    held = stack('honey_bottle')
    assert.equal(look(drink), null, 'drink still in hand')
    held = stack('glass_bottle')
    assert.equal(look(drink), hidden, 'drink finished')
    assert.equal(look(held), null, 'returned bottle')
    assert.equal(look(empty), null)
    delete forced[arm]
}

const map = { id: 'HyperPunchy:map_look', title: 'Look at map', key: 'G' }
const custom = { ...map, title: 'Custom' }
const other = { ...map, id: 'other' }
const actions = [{ ...map }, custom, other]
let refreshes = 0
handlers.reload('settled')
assert.deepEqual(actions, [{ ...map, title: 'punchy.action.look_at_map' }, { ...map, title: 'Custom' }, { ...map, id: 'other' }])
handlers.reload('settled')
assert.equal(refreshes, 1)
