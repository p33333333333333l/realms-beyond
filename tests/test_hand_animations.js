const assert = require('node:assert/strict')

const hidden = Symbol('NO_STACK')
const handlers = { leave: {} }
const forced = {}
const settings = { animations: true, special: true }
const classes = {
    CombatConfig: { ANIMATIONS: 'animations', PUNCHY_SPECIAL_POSES: 'special', enabled: key => settings[key] },
    WeaponKind: { MACE: 'mace', LONGSWORD: 'longsword', DAGGER: 'dagger', of: stack => stack.kind },
    InteractionHand: { MAIN_HAND: 'main', OFF_HAND: 'off' },
    HumanoidArm: { LEFT: 'left', RIGHT: 'right' },
    PunchyApi: {
        NO_STACK: hidden,
        onReload: (id, callback) => { handlers.reload = callback },
        leaveHandsToMinecraft: (id, callback) => {
            handlers.leave[id] = callback
        },
        heldItemLook: (id, callback) => { handlers.look = callback },
    },
    ConsumeStateMachine: { getForcedRenderStack: arm => forced[arm] },
    ToolTuning: { getAllCustomAnimations: () => actions },
    TriggerableKeybinds: { reload: () => refreshes++ },
}
global.Java = { loadClass: name => classes[name.split('.').pop()] }
require('../overrides/client/kubejs/client_scripts/hand_animations.js')

const cutlassLeave = handlers.leave['wanzi_compat:cutlass']
for (const mainHand of [true, false]) {
    let blocking = false
    let id = 'eternalnether:cutlass'
    const player = {
        isBlocking: () => blocking,
        getUsedItemHand: () => mainHand ? 'main' : 'off',
        getUseItem: () => ({ id }),
    }
    assert.equal(cutlassLeave(player, mainHand), false, 'before the block starts')
    blocking = true
    assert.equal(cutlassLeave(player, mainHand), true, 'cutlass renders its own block')
    assert.equal(cutlassLeave(player, !mainHand), false, 'keep the other hand animated')
    id = 'minecraft:shield'
    assert.equal(cutlassLeave(player, mainHand), false, 'ordinary shield block')
}

const recoveryLeave = handlers.leave['wanzi_compat:fight_club_recovery']
const weapon = { kind: 'mace', getItem: () => 'weapon' }
let cooling = false
const fighter = {
    getMainHandItem: () => weapon,
    getCooldowns: () => ({ isOnCooldown: item => item === 'weapon' && cooling }),
}
for (const kind of ['mace', 'longsword', 'dagger']) {
    weapon.kind = kind
    cooling = true
    assert.equal(recoveryLeave(fighter, true), true, kind)
    assert.equal(recoveryLeave(fighter, false), false, 'keep offhand animation')
    for (const key of Object.keys(settings)) {
        settings[key] = false
        assert.equal(recoveryLeave(fighter, true), false, `disabled: ${key}`)
        settings[key] = true
    }
    cooling = false
    assert.equal(recoveryLeave(fighter, true), false, 'return to Punchy after recovery')
}
cooling = true
for (const kind of ['sword', 'shield', 'spear', 'trident', 'none']) {
    weapon.kind = kind
    assert.equal(recoveryLeave(fighter, true), false, `unrelated cooldown: ${kind}`)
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
