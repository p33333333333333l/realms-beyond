const assert = require('node:assert/strict')

const main = 'MAIN_HAND'
const hidden = Symbol('NO_STACK')
const handlers = {}
const forced = {}
const settings = { firstPerson: true, fightClub: true, punchy: true, blacklisted: false }
const classes = {
    InteractionHand: { MAIN_HAND: main },
    HitResult$Type: { MISS: 'MISS' },
    HumanoidArm: { LEFT: 'left', RIGHT: 'right' },
    PunchyApi: { NO_STACK: hidden, heldItemLook: (id, callback) => { handlers.look = callback } },
    ConsumeStateMachine: { getForcedRenderStack: arm => forced[arm] },
    WeaponKind: { SPEAR: 'spear', of: stack => stack.kind },
    CombatConfig: { ANIMATIONS: 'animations', enabled: key => key === 'animations' && settings.fightClub },
    PunchyConfig: {
        isModEnabled: () => settings.punchy,
        isHandBlacklisted: () => settings.blacklisted,
    },
}
global.Java = { loadClass: name => classes[name.split('.').pop()] }
global.NativeEvents = { onEvent: (name, listener) => { handlers[name.split('.').pop()] = listener } }
global.Client = { options: { getCameraType: () => ({ isFirstPerson: () => settings.firstPerson }) } }
require('../overrides/client/kubejs/client_scripts/hand_animations.js')

function swing({ kind = 'spear', use = true, hand = main, hit = 'BLOCK' } = {}) {
    Client.player = { getMainHandItem: () => ({ kind }) }
    Client.hitResult = hit && { getType: () => hit }
    let enabled = true
    handlers['InputEvent$InteractionKeyMappingTriggered']({
        isUseItem: () => use, getHand: () => hand, setSwingHand: value => { enabled = value },
    })
    return enabled
}

assert.equal(swing(), false)
assert.equal(swing({ hit: 'ENTITY' }), false)
for (const other of [{ use: false }, { hand: 'OFF_HAND' }, { kind: 'trident' }, { kind: 'sword' }, { hit: 'MISS' }, { hit: null }]) {
    assert.equal(swing(other), true)
}
for (const option of Object.keys(settings)) {
    settings[option] = !settings[option]
    assert.equal(swing(), true, option)
    settings[option] = !settings[option]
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
