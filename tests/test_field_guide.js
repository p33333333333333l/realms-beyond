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

// Each stamp must come from the same player's travel record. Any one flight suffices.
const ticket = advances.get('wanzi:discovery/ticket')
assert.deepEqual(ticket.requirements, [['chest_boat'], ['train'], ['glide', 'dragonfly', 'wings']])
for (const stamp of ticket.requirements.flat()) {
    const criterion = ticket.criteria[stamp]
    const source = `wanzi:discovery/${stamp}`
    assert.ok(advances.has(source), source)
    assert.equal(criterion.trigger, 'minecraft:location')
    const [check] = criterion.conditions.player
    assert.equal(check.entity, 'this')
    assert.deepEqual(check.predicate.type_specific, { type: 'minecraft:player', advancements: { [source]: true } })
}

// One guaranteed item per break; both crops are possible but neither must come from the drop.
const data = path.join(overrides, 'server/kubejs/data/wanzi')
const { pools } = JSON.parse(fs.readFileSync(path.join(data, 'loot_table/tumbleweed.json'), 'utf8'))
assert.equal(pools.length, 1)
assert.equal(pools[0].rolls, 1)
assert.ok(pools[0].entries.every(entry => entry.type === 'minecraft:item'))
const melons = advances.get('wanzi:discovery/melons')
assert.equal(melons.display.title, '风吹过瓜田')
assert.equal(melons.requirements, undefined) // Default AND, not either seed.
for (const crop of ['melon', 'pumpkin']) {
    assert.ok(pools[0].entries.some(entry => entry.name === `minecraft:${crop}_seeds`))
    const criterion = melons.criteria[crop]
    assert.equal(criterion.trigger, 'minecraft:placed_block')
    assert.deepEqual(criterion.conditions.location, [
        { condition: 'minecraft:block_state_property', block: `minecraft:${crop}_stem` }
    ])
}
const camp = advances.get('wanzi:discovery/resin_camp').criteria.camp
assert.equal(camp.trigger, 'minecraft:location')
assert.equal(camp.conditions.player[0].predicate.location.structures, 'wanzi:resin_camp')

// Picking up either tool or using it on another surface isn't building a boardwalk.
const boardwalk = advances.get('wanzi:discovery/boardwalk')
assert.equal(boardwalk.requirements, undefined)
for (const [step, tool] of [['measure', 'quark:abacus'], ['pave', 'quark:trowel']]) {
    const criterion = boardwalk.criteria[step]
    assert.equal(criterion.trigger, 'minecraft:item_used_on_block')
    assert.deepEqual(criterion.conditions.location, [
        { condition: 'minecraft:match_tool', predicate: { items: tool } },
        { condition: 'minecraft:location_check', predicate: { block: { blocks: '#minecraft:planks' } } }
    ])
}

// Offsets are relative to the block placed last, not the player or the clicked face.
const oven = advances.get('wanzi:discovery/outbox').criteria.oven
assert.equal(oven.trigger, 'minecraft:placed_block')
const [top, middle, bottom] = oven.conditions.location
assert.deepEqual(top.predicate.block.blocks, ['minecraft:furnace', 'minecraft:smoker', 'minecraft:blast_furnace'])
assert.equal(middle.offsetY, -1)
assert.deepEqual(middle.predicate.block, { blocks: 'minecraft:hopper', state: { facing: 'down', enabled: 'true' } })
assert.equal(bottom.offsetY, -2)
assert.deepEqual(bottom.predicate.block.blocks, ['minecraft:chest', 'minecraft:barrel'])
const lift = advances.get('wanzi:discovery/bubble_lift').criteria.base
assert.equal(lift.trigger, 'minecraft:placed_block')
assert.deepEqual(lift.conditions.location, [
    { condition: 'minecraft:block_state_property', block: 'minecraft:soul_sand' },
    ...[1, 2].map(offsetY => ({
        condition: 'minecraft:location_check', offsetY,
        predicate: { block: { blocks: 'minecraft:water', state: { level: '0' } } }
    }))
])

// Flour and dough count across separate pickups, not just in the same inventory.
const dough = advances.get('wanzi:discovery/dough')
assert.equal(dough.display.icon.id, 'kaleidoscope_cookery:flour')
assert.equal(dough.requirements, undefined)
for (const [step, items] of Object.entries({
    flour: ['create:wheat_flour', 'kaleidoscope_cookery:flour'],
    dough: ['create:dough', 'kaleidoscope_cookery:raw_dough']
})) {
    assert.deepEqual(dough.criteria[step], { trigger: 'minecraft:inventory_changed', conditions: { items: [{ items }] } })
}
assert.deepEqual(advances.get('wanzi:discovery/bread_bag').criteria.bread_bag, {
    trigger: 'minecraft:recipe_crafted', conditions: { recipe_id: 'cratedelight:bread_bag' }
})
const tasting = advances.get('wanzi:discovery/one_filling')
assert.equal(tasting.requirements, undefined) // All three meals, not three bites of the same food.
for (const food of ['baozi', 'dumpling', 'meat_pie']) {
    assert.deepEqual(tasting.criteria[food], {
        trigger: 'minecraft:consume_item', conditions: { item: { items: `kaleidoscope_cookery:${food}` } }
    })
}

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
    ['satchels:satchel', 'key.curios.open.desc'], ['minecraft:spyglass', 'key.spyglass-improvements.use'],
    ['satchels:satchel', 'key.satchels.toggle_satchel'], ['dinnerware:oak_plate', 'key.use'],
    ['clockwork:clockwork_gear', 'key.use'], ['clockwork:clockwork_gear', 'key.jump'],
    ['clockwork:clockwork_wings', 'key.jump'], ['quark:abacus', 'key.use'],
    ['quark:seed_pouch', 'key.sneak'], ['quark:seed_pouch', 'key.use'],
    ['minecraft:hopper', 'key.sneak']
]) {
    const render = binding => tips.get(item).flat(Infinity).map(x => x.key === key ? binding : x).join('')
    assert.ok(render('Mouse 7').includes('Mouse 7'), item)
    assert.ok(render('F12').includes('F12'), item)
}

// REI keeps production recipes visible and hides only the compatibility inputs and conversions.
const hiddenItems = [], hiddenRecipes = []
load('client/kubejs/client_scripts/unified_materials.js', {
    RecipeViewerEvents: {
        removeEntries(type, fn) {
            assert.equal(type, 'item')
            fn({ remove: id => hiddenItems.push(id) })
        },
        removeRecipes: fn => fn({ remove: ids => hiddenRecipes.push(...ids) })
    }
})
assert.deepEqual(hiddenItems.sort(), ['create:dough', 'create:wheat_flour', 'turnkey_factory:copper_nugget'])
for (const id of hiddenItems) assert.ok(tips.has(id), id)
assert.deepEqual(hiddenRecipes.sort(), [
    'wanzi:unify/copper_nugget_manual_only', 'wanzi:unify/dough_manual_only', 'wanzi:unify/flour_manual_only'
])

for (const name of ['catch', 'explore', 'tumbleweed']) {
    assert.equal(advances.get(`wanzi:discovery/${name}`).criteria[name].trigger, 'minecraft:impossible')
}
const stack = count => ({ isEmpty: () => !count })
class ChestBoat {}
class DragonflyEntity {
    getState() { return this.state }
    onGround() { return this.grounded }
}
const classes = {
    ChestBoat, DragonflyEntity,
    GameRules: { RULE_KEEPINVENTORY: 'keepInventory' }, GameEvent: { EAT: 'eat', ENTITY_MOUNT: 'mount' },
    PlayerReviveServer: { isBleeding: p => p.down }, PlayerRevive: { CONFIG: { revive: { teammatesOnly: false } } },
    Belt: { get: p => stack(p.lantern ? 1 : 0) }, GliderData: { getIsGliding: p => p.gliding }
}
const Java = { loadClass: name => classes[name.split('.').pop()] }
const events = {}, native = {}
const PlayerEvents = {}
for (const name of ['tick', 'respawned']) {
    PlayerEvents[name] = fn => { events[name] = fn }
}
load('server/kubejs/server_scripts/field_guide.js', {
    EntityEvents: { spawned: (id, fn) => { events[id] = fn } },
    Java, PlayerEvents
})
load('server/kubejs/startup_scripts/field_events.js', {
    Java, BlockPos: { containing: pos => pos },
    NativeEvents: { onEvent: (name, fn) => { native[name.split('.').pop()] = fn } }
})

function player(name, props = {}) {
    const done = new Set(), messages = []
    return {
        done, messages, tickCount: 100, getName: () => name, getStringUuid: () => name,
        level: { getGameRules: () => ({ getBoolean: rule => rule === 'keepInventory' && !!props.keep }) },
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
const mount = p => native.VanillaGameEvent({ getVanillaEvent: () => classes.GameEvent.ENTITY_MOUNT, getCause: () => p })
for (const props of [{ ride: {} }, { ride: new ChestBoat(), spectator: true }, { ride: null }]) {
    const rider = player('rider', props)
    mount(rider)
    assert.equal(rider.done.size, 0)
}
class ChestRaft extends ChestBoat {}
for (const ride of [new ChestBoat(), new ChestRaft()]) {
    const sailor = player('sailor', { ride, tickCount: 101 })
    mount(sailor)
    assert.ok(sailor.done.has('wanzi:discovery/chest_boat'))
}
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

// The guide links real progress, including all of our optional goals exactly once.
const languages = ['zh_cn', 'en_us'].map(code => JSON.parse(fs.readFileSync(
    path.join(overrides, `client/kubejs/assets/wanzi/lang/${code}.json`), 'utf8')))
assert.deepEqual(Object.keys(languages[0]).sort(), Object.keys(languages[1]).sort())
const guideEvents = new Map()
let jumpKey = 'F12'
const guide = vm.createContext({
    Text: { keybind(key) {
        assert.ok(key)
        return { getString: () => key === 'key.jump' ? jumpKey : key }
    } },
    Java: { loadClass: () => class {
        static parse(id) { return id }
        static translatable(key) {
            if (!key.startsWith('guide.wanzi.')) return { getString: () => 'localized:' + key }
            for (const lang of languages) assert.ok(lang[key], key)
            // Simulate Rhino exposing Java String methods on a translated value.
            return { getString: () => ({ toString: () => languages[0][key] }) }
        }
    } },
    Item: { of: id => id }, NativeEvents: { onEvent(type, fn) { guideEvents.set(type, fn) } }
})
vm.runInContext(fs.readFileSync(path.join(overrides, 'client/kubejs/client_scripts/advancement_guide.js'), 'utf8'), guide)
const routes = vm.runInContext('guideRoutes', guide)
const linked = new Set()
const emptyTree = { 'get(net.minecraft.resources.ResourceLocation)': () => null }
for (const key of ['title', 'tree', 'info', 'locate', 'unavailable', 'back', 'return', 'scroll', 'effects', 'need', 'stage.0', 'stage.1', 'stage.2']) guide.guideLabel(key)
const references = new Set()
const allSteps = plans => plans.flatMap(([, steps]) => steps)
const entries = name => allSteps(routes.find(r => r[0] === name)[2])
const entryFor = id => routes.flatMap(r => allSteps(r[2])).find(g => g[0] === id)
for (const [name, icon, plans] of routes) {
    assert.ok(guide.guideLabel(name) && icon && plans.length)
    for (const [title, steps] of plans) {
        if (plans.length > 1) assert.ok(title && guide.guideLabel('plan.' + title))
        assert.ok(steps.length)
        for (const entry of steps) {
            const [id, item, stage] = entry
            assert.ok(item && [1, 2, 3].includes(stage), id)
            // References have no server-side node or completion state, even with a synced tree.
            const reference = id.startsWith('#')
            const unseen = guide.guideProgress({}, reference ? null : emptyTree, entry)
            assert.ok(unseen.action && unseen.icon && !unseen.node && !unseen.done && !unseen.count)
            if (reference) {
                assert.equal(unseen.id, undefined)
                assert.equal(unseen.done, undefined)
                assert.ok(!references.has(id), id)
                references.add(id)
            } else {
                assert.match(id, /^[a-z_]+:[a-z0-9_/]+$/)
                assert.ok(!linked.has(id), id)
                linked.add(id)
            }
        }
    }
}
for (const [id, entry] of advances) assert.equal(linked.has(id), !!entry.parent, id)
for (const [category, id] of [
    ['storage', 'wanzi:discovery/outbox'],
    ['travel', 'wanzi:discovery/chest_boat'],
    ['travel', 'wanzi:discovery/ticket'],
    ['explore', 'minecraft:adventure/under_lock_and_key'],
    ['maids', '#rescue']
]) assert.ok(entries(category).some(([key]) => key === id), id)
assert.deepEqual(Array.from(entries('home'), ([, icon]) => icon),
    ['lantern', 'quark:backpack', 'satchels:satchel', 'spyglass'])
assert.match(guide.guideAction('tip.satchel'), /key\.curios\.open\.desc.*key\.satchels\.toggle_satchel.*6 格/)
assert.match(guide.guideAction('tip.spyglass'), /key\.spyglass-improvements\.use.*滚轮/)
assert.ok(!linked.has('minecraft:story/iron_tools'))
for (const item of ['mechanical_drill', 'millstone', 'encased_fan', 'smart_chute', 'rope_pulley', 'gantry_carriage', 'portable_storage_interface']) {
    assert.ok(entries('mining').some(([, icon]) => icon === 'create:' + item), item)
}
assert.match(guide.guideLabel('create.fan_processing'), /沙砾.*12\.5%.*铁粒/)
assert.match(guide.guideLabel('tip.extract'), /白名单.*铁粒.*燧石/)
assert.match(guide.guideLabel('tip.depth'), /12.*24.*24/)
assert.match(guide.guideLabel('tip.lock'), /红石/)
assert.match(guide.guideLabel('tip.variety'), /5.*两颗心.*25/)
assert.match(guide.guideLabel('tip.wine_barrel'), /两级台阶.*桶顶/)
assert.match(guide.guideLabel('tip.wine_tap'), /朝向你.*正中央.*留空/)
// The list writes to the maid by default. Sneaking reads it back instead.
assert.match(guide.guideAction('tip.wine_task'), /key\.use.*写入/)
assert.match(guide.guideAction('tip.wine_read'), /key\.sneak.*覆盖/)
assert.match(guide.guideLabel('tip.wine_level'), /一致.*典藏/)
for (const [category, plan] of [
    ['kitchen', 'grapes'], ['maids', 'brewing'], ['maids', 'bindings'], ['maids', 'restaurant'],
    ['animals', 'helpers'], ['animals', 'guards'], ['animals', 'waters']
]) {
    const steps = routes.find(r => r[0] === category)[2].find(p => p[0] === plan)[1]
    assert.ok(steps.every(([id]) => id.startsWith('#')), plan)
}
const testConnection = { getAdvancements: () => ({ getTree: () => emptyTree }) }
guide.Client = { getConnection: () => testConnection }
const pages = guide.guideRead({})
assert.equal(pages.find(page => page.name === guide.guideLabel('home')).plans[0].count, '0/2')
assert.equal(pages.reduce((count, page) => count + page.tracked.length, 0), linked.size)
assert.ok(pages.every(p => p.tracked.every(g => g.id) && p.done === 0))
const guideSizes = [[256, 160], [320, 200], [320, 240], [427, 267], [496, 259], [640, 400], [1920, 1080]]
for (const [width, height] of guideSizes) {
    guide.guideSelect(null, 0)
    let box = guide.guideLayout({ width, height })
    const frame = ({ x, y, w, height, row, side, scale }) => [x, y, w, height, row, side, scale]
    const indexFrame = frame(box)
    const hit = (x, y) => guide.guideHit(box, (box.x + x) * box.scale, (box.y + y) * box.scale)
    routes.forEach((_, i) => assert.equal(hit(box.col * (i % 3 + 0.5), (Math.floor(i / 3) + 0.5) * box.row), i))
    assert.equal(hit(0, box.row - 1), -1)
    assert.equal(hit(box.col - 1, 0), -1)
    for (const [r, [, , plans]] of routes.entries()) {
        for (const [p, [, steps]] of plans.entries()) {
            guide.guideSelect(r, p)
            box = guide.guideLayout({ width, height })
            const left = box.side * 3
            assert.ok(box.x >= 6 && box.y >= 34 && (box.y + box.height + 6) * box.scale <= height)
            assert.ok(box.stride >= 25 && box.visible + box.max === steps.length)
            assert.deepEqual(frame(box), indexFrame, `category ${r}, tab ${p} at ${width}x${height}`)
            if (box.side) routes.forEach((_, i) => {
                assert.equal(hit(box.side * (i % 3 + 0.5), (Math.floor(i / 3) + 0.5) * box.row), box.visible + i)
            })
            if (plans.length > 1) plans.forEach((_, i) => {
                assert.equal(hit(left + (box.w - left) * (i + 0.5) / plans.length, 10), -8 - i)
            })
            steps.slice(0, box.visible).forEach(([, , stage], i) => {
                const y = box.tabs + (i + 0.5) * box.stride
                assert.equal(hit(left + 11, y), -3 - stage)
                assert.equal(hit(left + 88, y), i)
            })
            assert.equal(hit(left + 40, box.height + 1), -1)
            assert.equal(hit(10, -10), -3)
            assert.equal(hit(box.w - 10, -10), -2)
        }
    }
}
const fixedFont = { width: text => text.length }
const soloTip = guide.guideLabel('wither.wither.untouchable')
assert.equal(guide.guideWrap(fixedFont, soloTip, 17), soloTip.replace('。', '。\n'))
assert.equal(guide.guideWrap(fixedFont, '一二，三四五', 3), '一二，\n三四五')
assert.equal(guide.guideWrap(fixedFont, '一二，三四五', 2), '一二，三四五')
assert.equal(guide.guideWrap(fixedFont, 'Press Space to jump', 12), 'Press Space to jump')
const glide = entryFor('wanzi:discovery/glide')
assert.match(guide.guideProgress({}, emptyTree, glide).action, /F12/)
jumpKey = 'Mouse 7'
assert.match(guide.guideProgress({}, emptyTree, glide).action, /Mouse 7/)
assert.match(guide.guideLabel('wither.wither.untouchable'), /凋零/)
assert.doesNotMatch(Object.values(languages[0]).join(' '), /强化凋|队友|队伍|机械动力/)
for (const key of Object.keys(languages[0])) {
    const placeholders = lang => (lang[key].match(/\{\w+\}/g) || []).sort()
    assert.deepEqual(placeholders(languages[0]), placeholders(languages[1]), key)
}

const javaList = items => ({ size: () => items.length, get: i => items[i] })
const requirements = groups => javaList(groups.map(javaList))
const recorded = (...steps) => ({ getCriterion: key => ({ isDone: () => steps.includes(key) }) })
const trip = requirements(ticket.requirements)
assert.equal(guide.guideMissing('wanzi:discovery/ticket', trip, null).length, 3)
for (const flight of ['glide', 'dragonfly', 'wings']) {
    const missing = guide.guideMissing('wanzi:discovery/ticket', trip, recorded(flight, 'train'))
    assert.deepEqual([...missing], [guide.guideLabel('need.chest_boat')])
}
const foods = requirements(Object.keys(tasting.criteria).map(key => [key]))
assert.deepEqual([...guide.guideMissing('wanzi:discovery/one_filling', foods, recorded('dumpling'))], ['包子', '馅饼'])
for (const [id, prefix] of [['adventure/adventuring_time', 'biome'], ['husbandry/bred_all_animals', 'entity']]) {
    const missing = guide.guideMissing('minecraft:' + id, requirements([['minecraft:first'], ['minecraft:last']]), recorded('minecraft:first'))
    assert.deepEqual([...missing], ['localized:' + prefix + '.minecraft.last'])
}
const step = entryFor('wanzi:discovery/one_filling')
const stepNode = { advancement: () => ({ requirements: () => ({ requirements: () => foods }) }) }
const kitchenTree = { 'get(net.minecraft.resources.ResourceLocation)': () => stepNode }
const unstarted = guide.guideProgress({ getAdvancementWidget: () => ({
    getDisplay: () => ({ isHidden: () => false, getTitle: () => ({ getString: () => '一馅三吃' }) }),
    getProgress: () => null
}) }, kitchenTree, step)
assert.equal(unstarted.count, '0/3')
assert.deepEqual([...unstarted.list].sort(), ['包子', '饺子', '馅饼'].sort())
for (const done of [false, true]) {
    const widget = {
        getDisplay: () => ({ isHidden: () => false, getTitle: () => ({ getString: () => '目标' }) }),
        getProgress: () => ({ ...recorded('dumpling'), isDone: () => done, getProgressText: () => ({ getString: () => '1/3' }) })
    }
    const goal = guide.guideProgress({ getAdvancementWidget: () => widget }, kitchenTree, step)
    assert.equal(goal.node, stepNode)
    assert.equal(goal.list.length, done ? 0 : 2)
    assert.equal(goal.done, done)
    assert.equal(goal.count, done ? '' : '1/3')
}

// A tracked goal can precede its tree widget. Hidden titles stay private until completion.
for (const widget of [null, {
    getDisplay: () => ({ isHidden: () => true }),
    getProgress: () => ({ isDone: () => false })
}]) {
    const screen = { getAdvancementWidget: () => widget }
    const goal = guide.guideProgress(screen, kitchenTree, step)
    assert.equal(goal.id, step[0])
    assert.equal(goal.node, null)
    assert.equal(goal.title, '')
    assert.equal(guide.guideShow(screen, stepNode), false)
}
const revealed = {
    getDisplay: () => ({ isHidden: () => true, getTitle: () => ({ getString: () => '目标' }) }),
    getProgress: () => ({ isDone: () => true })
}
assert.equal(guide.guideProgress({ getAdvancementWidget: () => revealed }, kitchenTree, step).node, stepNode)

// The click opening the tree can still dispatch a drag. A fresh press should pan normally.
const guideScreen = vm.runInContext('new GuideScreen()', guide)
function guideEvent(name, x = 160, y = 120, delta = -1) {
    let cancelled = false
    guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$' + name + '$Pre')({
        getScreen: () => guideScreen, getButton: () => 0, getKeyCode: () => 259,
        getMouseX: () => x, getMouseY: () => y, getScrollDeltaY: () => delta, setCanceled(value) { cancelled = value }
    })
    return cancelled
}
vm.runInContext('guideOpen = false; guideFocus = {}; guideRoute = 1', guide)
assert.ok(guideEvent('MouseDragged'))
assert.ok(vm.runInContext('guideFocus', guide))
assert.ok(!guideEvent('MouseButtonPressed'))
assert.ok(!guideEvent('MouseDragged'))
assert.ok(guideEvent('KeyPressed'))
assert.ok(vm.runInContext('guideOpen && guideRoute === 1', guide))
assert.ok(guideEvent('KeyPressed'))
assert.ok(vm.runInContext('guideRoute === null', guide))
assert.ok(!guideEvent('KeyPressed'))

// The book and arrow form one button. The title beside it must not intercept clicks.
vm.runInContext('guideOpen = false; guideRoute = 3', guide)
assert.ok(!guideEvent('MouseButtonPressed', 70, 60))
assert.ok(guideEvent('MouseButtonPressed', 39, 60))
assert.ok(vm.runInContext('guideOpen && guideRoute === 3', guide))
vm.runInContext('guideOpen = false; guideRoute = null', guide)
assert.ok(guideEvent('MouseButtonPressed', 66, 60))
assert.ok(vm.runInContext('guideOpen && guideRoute === null', guide))

// A single simultaneous requirement is a reference list, never a partial completion counter.
const potions = guide.guideProgress({}, emptyTree, entryFor('minecraft:nether/all_potions'))
assert.equal(new Set(potions.list).size, 17)
assert.equal(potions.count, '')
assert.ok(guide.guideListTip(potions).startsWith(guide.guideLabel('effects') + ' 1/3'))
Object.assign(guideScreen, { width: 320, height: 200 })
guide.testPages = pages
vm.runInContext('guidePages = testPages', guide)
const mineIndex = routes.findIndex(r => r[0] === 'mining')
guide.guideSelect(mineIndex, 0)
const selected = () => vm.runInContext('[guideRoute, guidePlan, guideFirst].join(":")', guide)
assert.equal(pages[mineIndex].plans[0].count, '0/2')
assert.equal(pages[mineIndex].plans[2].count, '')
assert.ok(guideEvent('MouseButtonPressed', 161, 51))
assert.equal(selected(), `${mineIndex}:2:0`)
assert.ok(guideEvent('MouseScrolled', 160, 90))
assert.equal(selected(), `${mineIndex}:3:0`)
assert.ok(guideEvent('MouseButtonPressed', 160, 90)) // a reference must not open a tree
assert.ok(vm.runInContext('guideOpen', guide))
assert.ok(guideEvent('MouseButtonPressed', 245, 19))
assert.ok(guideEvent('KeyPressed'))
assert.equal(selected(), `${mineIndex}:3:0`)
// Extra rows can be reached even at maximum GUI scale; changing plans resets the offset.
const boring = routes[mineIndex][2][3][1]
const extra = entries('home')
boring.push(...extra)
vm.runInContext('guidePages = guideRead({})', guide)
for (let i = 0; i < 5; ++i) guideEvent('MouseScrolled', 160, 104)
assert.equal(selected(), `${mineIndex}:3:${boring.length - 5}`)
assert.ok(guideEvent('MouseScrolled', 150, 53, 1))
assert.equal(selected(), `${mineIndex}:2:0`)
boring.splice(-extra.length)
vm.runInContext('guidePages = testPages', guide)
guide.guideSelect(routes.findIndex(r => r[0] === 'magic'), 0)
const magic = guide.guideLayout(guideScreen)
const listY = magic.y + 3.5 * magic.stride
guide.guideListTip(potions)
for (let i = 0; i < 3; i++) assert.ok(guideEvent('MouseScrolled', 155, listY))
assert.match(guide.guideListTip(potions), /3\/3[\s\S]*wind_charged/)
guideEvent('MouseScrolled', 155, listY, 1)
assert.match(guide.guideListTip(potions), /2\/3/)
assert.match(guide.guideListTip({ id: 'other', list: potions.list }), /1\/3/)

// Looking up a mob must not require a known item, a synced advancement or a unique display name.
const shelf = vm.runInContext('guideShelf', guide)
const species = vm.runInContext('guideSpecies', guide)
const lookup = () => vm.runInContext('guideFind', guide)
const clearLookup = () => vm.runInContext('guideSubject = null; guideFind = null', guide)
const cards = shelf.flatMap(section => section[2])
assert.equal(new Set(cards.map(card => card[0])).size, cards.length)
for (const key of ['#bag', '#lamp', '#hopper', '#furnace', 'minecraft:cow', 'minecraft:cod', 'minecraft:chicken']) {
    assert.ok(!cards.some(([id]) => id === key))
    assert.equal(species[key], undefined)
    assert.ok(!languages[0]['guide.wanzi.find.' + key.replace('#', '').replace(':', '.')])
}
for (const key of ['open', 'hint', 'guide']) guide.guideAction('find.' + key)
const GuidePet = vm.runInContext('GuidePet', guide)
const GuideHorse = vm.runInContext('GuideHorse', guide)
vm.runInContext('GuideEntityType', guide).getKey = id => id
guide.Client = { player: {}, crosshairPickEntity: null }
function aim(id, pet) {
    guide.Client.crosshairPickEntity = id ? Object.assign(pet || {}, { getType: () => id }) : null
    guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post')({ getScreen: () => guideScreen })
    return lookup()
}
assert.equal(aim(null), null)
assert.equal(aim('minecraft:creeper'), null)
for (const [id, icon] of cards) {
    if (id.startsWith('#')) continue
    const answer = aim(id)
    assert.equal(answer.icon, icon)
    assert.ok(answer.name && answer.action && !answer.action.includes('{'))
}
for (const [insect, other] of [['dragonfly', 'clockwork:dragonfly'], ['snail', 'spawn:snail'], ['stick_bug', 'spawn:stickbug']]) {
    const first = 'crittersandcompanions:' + insect
    const wild = aim(first), second = aim(other)
    assert.notEqual(wild.group, second.group)
    for (const id of [first, other]) {
        const key = 'guide.wanzi.find.' + id.replace(':', '.') + '.name'
        for (const lang of languages) assert.doesNotMatch(lang[key], /[（(·]/, key)
    }
    assert.notEqual(wild.icon, second.icon)
    assert.notEqual(wild.action, second.action)
}
assert.match(aim('minecraft:axolotl').name, /不能驯服/)
assert.match(aim('ecologics:squirrel').action, /核桃.*蜜脾/)
assert.match(aim('quark:foxhound').action, /抗火.*煤炭/)
assert.match(aim('crittersandcompanions:ferret').action, /生兔肉.*生鸡肉/)
const wolf = Object.assign(new GuidePet(), { isTame: () => false, isOwnedBy: who => who === guide.Client.player })
assert.match(aim('minecraft:wolf', wolf).action, /骨头/)
wolf.isTame = () => true
assert.match(aim('minecraft:wolf', wolf).action, /坐下.*犰狳鳞甲.*剪刀/)
assert.equal(lookup().state, 'own')
assert.equal(aim('minecraft:cat', wolf).action, guide.guideAction('find.care.cat'))
assert.match(aim('spawn:hamster', wolf).action, /key.sneak.*key.use/)
assert.match(aim('touhou_little_maid:maid', wolf).action, /面板.*酿酒.*餐厅.*女仆伙伴/)
// Tamed critters should show their actual uses, not the generic sit/follow hint.
for (const [id] of cards.filter(([id]) => id.startsWith('crittersandcompanions:'))) {
    const ref = '#pet_' + id.split(':')[1]
    assert.ok(entries('animals').some(([key]) => key === ref), id)
    if (shelf[species[id].group][0] === 'tame') {
        assert.equal(aim(id, wolf).action, guide.guideProgress({}, null, entryFor(ref)).action)
    }
}
assert.match(aim('crittersandcompanions:roly_poly', wolf).action, /key\.sneak.*key\.use.*10/)
assert.match(aim('crittersandcompanions:ferret', wolf).action, /生兔肉.*挖/)
assert.match(aim('crittersandcompanions:dumbo_octopus').action, /氧气/)
assert.match(aim('crittersandcompanions:koi_fish').action, /水桶/)
const critterLang = JSON.parse(fs.readFileSync(path.join(__dirname,
    '../translations/zh_cn/assets/crittersandcompanions/lang/zh_cn.json'), 'utf8'))
const weevil = aim('crittersandcompanions:weevil')
assert.equal(weevil.name, '橡实象鼻虫')
assert.equal(critterLang['entity.crittersandcompanions.weevil'], weevil.name)
assert.equal(critterLang['item.crittersandcompanions.weevil_spawn_egg'], weevil.name + '刷怪蛋')
assert.match(weevil.action, /泥球/)
wolf.isOwnedBy = () => false
assert.equal(aim('crittersandcompanions:roly_poly', wolf).action, guide.guideLabel('find.owner'))
assert.match(aim('touhou_little_maid:maid', wolf).action, /契约/)
assert.equal(aim('minecraft:wolf', wolf).action, guide.guideLabel('find.owner'))
assert.equal(lookup().state, 'other')
const tameMount = Object.assign(new GuideHorse(), { isTamed: () => true, getOwnerUUID: () => 'owner' })
assert.match(aim('minecraft:llama', tameMount).action, /拴绳/)
assert.match(aim('minecraft:mule', tameMount).action, /key.inventory/)
assert.equal(aim('minecraft:llama', tameMount).state, 'tamed')
assert.ok(guideEvent('KeyPressed'))
assert.equal(lookup(), null)
assert.ok(guideEvent('MouseButtonPressed', 244, 18))
assert.equal(lookup().group, 0)
assert.ok(guideEvent('MouseScrolled'))
assert.equal(lookup().group, 1)
assert.ok(guideEvent('MouseButtonPressed', 21, 160))
assert.equal(lookup().group, 4)
assert.ok(guideEvent('MouseButtonPressed', 150, 85))
assert.equal(lookup().index, 1)
assert.ok(guideEvent('MouseButtonPressed', 20, 18))
assert.equal(lookup(), null)
for (const [width, height] of guideSizes) {
    guide.guideSelect(null, 0)
    const box = guide.guideLayout({ width, height })
    const hit = (x, y) => guide.guideHit(box, (box.x + x) * box.scale, (box.y + y) * box.scale)
    clearLookup()
    assert.equal(hit(box.w - 60, -16), -7)
    for (const [group, [, , entries]] of shelf.entries()) {
        guide.guideFindSelect(group, 0)
        const size = guide.guideFindLayout(box)
        assert.ok(entries.length <= 21 && size.row >= 16 && size.tab >= 16)
        assert.equal(hit(10, -15), -3)
        assert.equal(hit(10, size.top + (group + 0.5) * size.tab), 21 + group)
        for (const [i, [, item]] of entries.entries()) {
            const x = size.side + (i % 3 + 0.5) * size.col
            const y = size.top + (Math.floor(i / 3) + 0.5) * size.row
            assert.equal(hit(x, y), i)
            guide.guideFindSelect(group, i)
            assert.equal(lookup().icon, item)
            assert.ok(lookup().action && lookup().name)
        }
    }
}
