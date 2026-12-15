const assert = require('node:assert/strict')

const hidden = Symbol('NO_STACK')
const handlers = {}
const forced = {}
let animations = true
const classes = {
    HumanoidArm: { LEFT: 'left', RIGHT: 'right' },
    PunchyApi: {
        NO_STACK: hidden,
        leaveHandsToMinecraft: (id, predicate) => { handlers.leave = predicate },
        heldItemLook: (id, callback) => { handlers.look = callback },
    },
    ConsumeStateMachine: { getForcedRenderStack: arm => forced[arm] },
    WeaponKind: { NONE: 'none', of: stack => stack.kind },
    CombatConfig: { ANIMATIONS: 'animations', enabled: key => key === 'animations' && animations },
    CombatClientPoses: { view: player => player.pose },
}
global.Java = { loadClass: name => classes[name.split('.').pop()] }
global.NativeEvents = { onEvent: (name, listener) => { handlers[name] = listener } }
global.Client = {}
require('../overrides/client/kubejs/client_scripts/hand_animations.js')

const tick = handlers['net.neoforged.neoforge.client.event.ClientTickEvent$Post']
const main = { kind: 'none' }
const off = { kind: 'none' }
const player = { getMainHandItem: () => main, getOffhandItem: () => off, pose: null }
Client.player = player
function checkHands(expected, message) {
    for (const mainHand of [true, false]) {
        assert.equal(handlers.leave(player, mainHand), expected, message)
    }
}

// No input event or target: both arms must stay on one renderer throughout a hold.
for (const hand of [main, off]) {
    for (const kind of ['spear', 'trident', 'dagger', 'mace', 'longsword', 'sword', 'shield']) {
        hand.kind = kind
        checkHands(true, `equipped ${kind} between ticks`)
        for (let i = 0; i < 80; i++) tick()
        checkHands(true, `holding ${kind}`)
        hand.kind = 'none'
        for (let i = 0; i < 3; i++) {
            checkHands(true, `lowering ${kind}, tick ${i}`)
            tick()
        }
        checkHands(false, 'ordinary item after swap')
    }
}
main.kind = 'spear'
tick()
animations = false
checkHands(false, 'Fight Club animations disabled')
animations = true
main.kind = 'none'
player.pose = {}
for (let i = 0; i < 5; i++) tick()
checkHands(true, 'pose outlasts the old item')
player.pose = null
checkHands(false, 'pose ended')
off.kind = 'shield'
tick()
Client.player = null
tick()
off.kind = 'none'
Client.player = player
checkHands(false, 'no stale delay after leaving the world')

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
