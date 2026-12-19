// Run with node tests/test_field_guide.js.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

const overrides = path.join(__dirname, '../overrides')
const advances = new Map()
for (const group of ['discovery', 'hints']) {
    const dir = path.join(overrides, 'server/kubejs/data/wanzi/advancement', group)
    for (const file of fs.readdirSync(dir).filter(name => name.endsWith('.json'))) {
        const id = `wanzi:${group}/${file.slice(0, -5)}`
        const entry = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))
        assert.equal(entry.rewards, undefined, id)
        if (group === 'discovery') assert.equal(entry.display.announce_to_chat, file !== 'root.json', id)
        else assert.equal(entry.display, undefined, id)
        advances.set(id, entry)
    }
}
assert.equal(advances.get('wanzi:discovery/root').display.show_toast, false)

// Keep key components intact until rendering, rather than substituting default keys.
const Text = { keybind: key => ({ key }), join: (...parts) => parts, yellow: x => x, gray: x => x }
function load(file, globals) {
    const filename = path.join(overrides, file)
    vm.runInNewContext(fs.readFileSync(filename, 'utf8'), { Text, ...globals }, { filename })
}
const tips = new Map()
load('client/kubejs/client_scripts/field_guide.js', {
    ItemEvents: { modifyTooltips: fn => fn({ add: (id, lines) => tips.set(id, lines) }) }
})
for (const [item, key] of [
    ['minecraft:lantern', 'key.travelers_lantern.toggle'], ['minecraft:map', 'key.diorama.open_map'],
    ['satchels:satchel', 'key.satchels.toggle_satchel'], ['dinnerware:oak_plate', 'key.use'],
    ['clockwork:clockwork_gear', 'key.use'], ['clockwork:clockwork_gear', 'key.jump'],
    ['clockwork:clockwork_wings', 'key.jump']
]) {
    const render = binding => tips.get(item).flat(Infinity).map(x => x.key === key ? binding : x).join('')
    assert.ok(render('Mouse 7').includes('Mouse 7'), item)
    assert.ok(render('F12').includes('F12'), item)
}

const stack = (count = 0, fish = true) => ({
    getCount: () => count, isEmpty: () => !count, is: tag => fish && count > 0 && tag === '#c:foods/raw_fish'
})
class FishtrapMenu {
    constructor() { this.slots = Array.from({ length: 10 }, () => stack()) }
    getSlot(i) { return { getItem: () => this.slots[i] } }
}
class ChestBoat {}
class DragonflyEntity {
    getState() { return this.state }
    onGround() { return this.grounded }
}
const classes = {
    ChestBoat, DragonflyEntity,
    FishtrapMenu, GameRules: { RULE_KEEPINVENTORY: 'keepInventory' }, GameEvent: { EAT: 'eat' },
    PlayerReviveServer: { isBleeding: p => p.down }, PlayerRevive: { CONFIG: { revive: { teammatesOnly: false } } },
    Belt: { get: p => stack(p.lantern ? 1 : 0) }, GliderData: { getIsGliding: p => p.gliding }
}
const Java = { loadClass: name => classes[name.split('.').pop()] }
const events = {}, native = {}
const PlayerEvents = {}
for (const name of ['tick', 'respawned', 'inventoryOpened', 'inventoryClosed', 'loggedOut']) {
    PlayerEvents[name] = fn => { events[name] = fn }
}
load('server/kubejs/server_scripts/field_guide.js', {
    EntityEvents: { spawned: (id, fn) => { events[id] = fn } },
    Java, PlayerEvents, ItemEvents: { rightClicked() {} }, Ingredient: { of: tag => ({ test: s => s.is(tag) }) }
})
load('server/kubejs/startup_scripts/field_events.js', {
    Java, BlockPos: { containing: pos => pos },
    NativeEvents: { onEvent: (name, fn) => { native[name.split('.').pop()] = fn } }
})

function player(name, props = {}) {
    const bag = [stack(), stack()]
    const done = new Set(), messages = []
    return {
        bag, done, messages, tickCount: 100, getName: () => name, getStringUuid: () => name,
        level: { getGameRules: () => ({ getBoolean: rule => rule === 'keepInventory' && !!props.keep }) },
        inventory: { getContainerSize: () => bag.length, getItem: i => bag[i] },
        getVehicle: () => props.ride, isFallFlying: () => !!props.flying,
        isServerPlayer: () => true, isSpectator: () => !!props.spectator, isAlive: () => !props.dead,
        distanceToSqr: () => (props.distance || 1) ** 2, tell: msg => messages.push(msg),
        isAdvancementDone: id => done.has(id), unlockAdvancement(id) {
            assert.ok(advances.has(id), id)
            done.add(id)
        }, ...props
    }
}
const down = player('down', { down: true }), helper = player('helper')
const silent = [down, player('far', { distance: 30 }), player('spectator', { spectator: true }),
    player('dead', { dead: true }), player('also down', { down: true })]
down.level.players = [...silent, helper]
events.tick({ player: down })
const newcomer = player('new')
down.level.players.push(newcomer)
events.tick({ player: down })
for (const p of silent) assert.equal(p.messages.length, 0, p.getName())
for (const p of [helper, newcomer]) assert.equal(p.messages.length, 1, p.getName())

const respawn = (p, end = false) => events.respawned({ player: p, isEndConquered: () => end })
const kept = player('kept', { keep: true })
respawn(kept)
respawn(helper, true)
assert.equal(kept.messages.length, 0)
assert.equal(helper.messages.length, 1)
respawn(helper)
respawn(helper)
assert.equal(helper.messages.length, 2)

const menu = new FishtrapMenu()
const open = player => events.inventoryOpened({ player, inventoryContainer: menu })
const close = player => events.inventoryClosed({ player, inventoryContainer: menu })
const fisher = player('fisher'), watcher = player('watcher')
const caught = p => p.done.has('wanzi:discovery/catch')
menu.slots[0] = stack(1) // Bait is not output.
menu.slots[9] = stack(3)
open(fisher)
menu.slots[0] = stack()
fisher.bag[0] = stack(1)
close(fisher)
assert.ok(!caught(fisher))
open(fisher)
fisher.bag.reverse()
menu.slots[9] = stack(2) // Someone else took one while we rearranged the bag.
close(fisher)
assert.ok(!caught(fisher))
open(fisher)
open(watcher)
menu.slots[9] = stack(1)
fisher.bag[1] = stack(2)
watcher.bag[0] = stack(1, false)
close(watcher)
close(fisher)
assert.ok(!caught(watcher))
assert.ok(caught(fisher))

const diner = player('diner')
events.tick({ player: diner })
assert.equal(diner.done.size, 0)
diner.lantern = diner.gliding = true
events.tick({ player: diner })
assert.ok(diner.done.has('wanzi:discovery/lantern'))
assert.ok(diner.done.has('wanzi:discovery/glide'))
const equip = slot => native.LivingEquipmentChangeEvent({ entity: diner, getSlot: () => ({ name: () => slot }),
    getTo: () => ({ id: 'quark:backpack' }) })
equip('MAINHAND')
assert.ok(!diner.done.has('wanzi:discovery/backpack'))
equip('CHEST')
assert.ok(diner.done.has('wanzi:discovery/backpack'))
function eat(block, held) {
    diner.level.getBlock = () => ({ id: block })
    diner.getMainHandItem = () => stack(held)
    native.VanillaGameEvent({ getVanillaEvent: () => classes.GameEvent.EAT, getCause: () => diner,
        getEventPosition: () => ({}) })
}
eat('minecraft:air', 0)
eat('dinnerware:oak_plate_block', 1)
assert.ok(!diner.done.has('wanzi:discovery/dinner'))
eat('dinnerware:oak_plate_block', 0)
assert.ok(diner.done.has('wanzi:discovery/dinner'))

// Riding a plain boat, falling off a ledge and trying to take off under cover don't count.
const rider = player('rider', { ride: {} })
events.tick({ player: rider })
assert.equal(rider.done.size, 0)
const sailor = player('sailor', { ride: new ChestBoat() })
events.tick({ player: sailor })
assert.ok(sailor.done.has('wanzi:discovery/chest_boat'))
const ride = new DragonflyEntity(), pilot = player('pilot', { ride })
for (const [state, grounded] of [[0, false], [1, true], [1, false]]) {
    Object.assign(ride, { state, grounded })
    events.tick({ player: pilot })
    assert.equal(pilot.done.has('wanzi:discovery/dragonfly'), state === 1 && !grounded)
}

const flier = player('flier', { flying: true }), observer = player('observer', { flying: true, spectator: true })
const level = { getPlayerByUUID: id => [flier, observer, pilot].find(p => p.getStringUuid() === id) }
function boost(id) {
    const entity = { getAttachedEntityUUID: () => ({ isEmpty: () => !id, get: () => id }) }
    events['clockwork:clockwork_wings_boost_projectile']({ level, entity })
}
for (const id of [null, 'offline', 'pilot', 'observer']) boost(id)
for (const p of [flier, observer, pilot]) assert.ok(!p.done.has('wanzi:discovery/wings'))
boost('flier')
assert.ok(flier.done.has('wanzi:discovery/wings'))
