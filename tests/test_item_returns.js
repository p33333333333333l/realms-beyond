// Run with node tests/test_item_returns.js.
const assert = require('node:assert/strict')
const keepRule = Symbol('RULE_KEEPINVENTORY')
const returnSlot = Symbol('RETURN_SLOT')
class ThrownTrident {}
const classes = {
    'net.vercte.satchels.content.satchel.SatchelData': { get: player => player.satchel },
    'net.minecraft.world.level.GameRules': { RULE_KEEPINVENTORY: keepRule },
    'io.github.lycanlucy.alterna.registry.AlternaAttachments': { RETURN_SLOT: returnSlot },
    'net.minecraft.world.entity.projectile.ThrownTrident': ThrownTrident
}
global.Java = { loadClass: name => classes[name] }

function loadHandler(script, eventName) {
    let handler
    global.NativeEvents = { onEvent(name, callback) {
        assert.equal(name, eventName)
        assert.equal(handler, undefined)
        handler = callback
    } }
    require(`../overrides/server/kubejs/startup_scripts/${script}.js`)
    assert.equal(typeof handler, 'function', eventName)
    return handler
}

const clone = loadHandler('satchel_return', 'net.neoforged.neoforge.event.entity.player.PlayerEvent$Clone')
function checkClone(death, keepInventory, expectedCopies) {
    const rules = { getBoolean(key) {
        assert.equal(key, keepRule)
        return keepInventory
    } }
    const original = { level: { getGameRules: () => rules }, satchel: {} }
    let copies = 0
    const entity = { satchel: { copyFrom(source) {
        assert.equal(this, entity.satchel)
        assert.equal(source, original.satchel)
        copies++
    } } }
    clone({ original, entity, isWasDeath: () => death })
    assert.equal(copies, expectedCopies, `death=${death}, keepInventory=${keepInventory}`)
}
checkClone(false, false, 1)
checkClone(false, true, 0)
checkClone(true, false, 0)
checkClone(true, true, 0)

const join = loadHandler('alterna_return', 'net.neoforged.neoforge.event.entity.EntityJoinLevelEvent')
function checkJoin(entity, clientSide, expectedRemovals) {
    const removed = []
    entity.removeData = function (key) {
        assert.equal(this, entity)
        removed.push(key)
    }
    join({ entity, level: { isClientSide: () => clientSide } })
    assert.deepEqual(removed, expectedRemovals, `${entity.constructor.name}, clientSide=${clientSide}`)
}
checkJoin(new ThrownTrident(), false, [returnSlot])
checkJoin(new ThrownTrident(), true, [])
checkJoin({}, false, [])
checkJoin({}, true, [])
