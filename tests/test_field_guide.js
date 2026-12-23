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

const data = path.join(overrides, 'server/kubejs/data/wanzi')
const { pools } = JSON.parse(fs.readFileSync(path.join(data, 'loot_table/tumbleweed.json'), 'utf8'))
assert.equal(pools.length, 1)
assert.equal(pools[0].rolls, 1)
assert.ok(pools[0].entries.every(entry => entry.type === 'minecraft:item'))
const melons = advances.get('wanzi:discovery/melons')
assert.equal(melons.display.title, '风吹过瓜田')
assert.equal(melons.requirements, undefined)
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
assert.equal(tasting.requirements, undefined)
for (const food of ['baozi', 'dumpling', 'meat_pie']) {
    assert.deepEqual(tasting.criteria[food], {
        trigger: 'minecraft:consume_item', conditions: { item: { items: `kaleidoscope_cookery:${food}` } }
    })
}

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

const compass = require('../translations/zh_cn/assets/explorerscompass/lang/zh_cn.json')
const resinSite = compass['structure.wanzi.resin_camp']
assert.match(resinSite, /树脂/)
assert.ok(advances.get('wanzi:discovery/resin_camp').display.description.includes(resinSite))
assert.ok(tips.get('minecraft:smoker')[0].includes(resinSite))

assert.equal(tips.has('create:copper_nugget'), false, 'Copper nuggets no longer supply machine gun turrets')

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
assert.deepEqual(hiddenItems.sort(), ['create:dough', 'create:wheat_flour'])
for (const id of hiddenItems) assert.ok(tips.has(id), id)
assert.deepEqual(hiddenRecipes.sort(), [
    'wanzi:unify/dough_manual_only', 'wanzi:unify/flour_manual_only'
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

const discovery = [...advances].filter(([id]) => id.startsWith('wanzi:discovery/'))
assert.equal(discovery.length, 22)
for (const [id, goal] of discovery) {
    assert.ok(goal.display.title && goal.display.description, id)
    const seen = new Set()
    let current = id
    while (current !== 'wanzi:discovery/root') {
        assert.ok(!seen.has(current), current)
        seen.add(current)
        current = advances.get(current).parent
        assert.ok(advances.has(current), id)
    }
}
const defaults = fs.readFileSync(path.join(overrides, 'client/configureddefaults/options.txt'), 'utf8')
assert.deepEqual(defaults.match(/^key_.*:key\.keyboard\.l$/gm), ['key_key.advancements:key.keyboard.l'])

const languages = ['zh_cn', 'en_us'].map(code => JSON.parse(fs.readFileSync(
    path.join(overrides, `client/kubejs/assets/wanzi/lang/${code}.json`), 'utf8')))
assert.deepEqual(Object.keys(languages[0]).sort(), Object.keys(languages[1]).sort())
const guideEvents = new Map()
let jumpKey = 'F12'
let quickKey = 'Z'
let quickPress
load('client/kubejs/startup_scripts/quick_help.js', {
    KeyBindEvents: { registry(fn) {
        fn({ register(name, key) {
            assert.equal(name, 'wanzi.quick_help')
            assert.equal(key, 'KEY_Z')
            return { category: () => ({ inGame() {} }) }
        } })
    } }
})
const guide = vm.createContext({
    KeyBindEvents: { pressed(name, handler) {
        assert.equal(name, 'wanzi.quick_help')
        quickPress = handler
    } },
    Text: { keybind(key) {
        assert.ok(key)
        if (key === 'key.kubejs.wanzi.quick_help') return { getString: () => quickKey }
        return { getString: () => key === 'key.jump' ? jumpKey : key }
    } },
    Java: { loadClass: () => class {
        static parse(id) { return id }
        static translatable(key) {
            if (!key.startsWith('guide.wanzi.')) return { getString: () => 'localized:' + key }
            for (const lang of languages) assert.ok(lang[key], key)
            return { getString: () => ({ toString: () => languages[0][key] }) }
        }
    } },
    Item: { of: id => id }, NativeEvents: { onEvent(type, fn) { guideEvents.set(type, fn) } }
})
vm.runInContext(fs.readFileSync(path.join(overrides, 'client/kubejs/client_scripts/advancement_guide.js'), 'utf8'), guide)
for (const key of ['unlocated', 'find.open', 'find.hint', 'find.back']) guide.guideLabel(key)
for (const lang of languages) {
    assert.equal(lang['guide.wanzi.title'], undefined)
    assert.ok(lang['key.kubejs.wanzi.quick_help'])
    assert.match(lang['guide.wanzi.find.hint'], /\{lookup\}/)
}
assert.equal(guide.guideAction('find.hint'), '对准目标按Z查')
quickKey = 'F8'
assert.equal(guide.guideAction('find.hint'), '对准目标按F8查')

const hidden = done => ({ getDisplay: () => ({ isHidden: () => true }), getProgress: () => ({ isDone: () => done }) })
for (const widget of [null, hidden(false)]) {
    assert.equal(guide.guideShow({ getAdvancementWidget: () => widget }, {}), false)
}
const revealed = hidden(true)
assert.equal(guide.guideVisibleWidget({ getAdvancementWidget: () => revealed }, {}), revealed)

const guideScreen = vm.runInContext('new GuideScreen()', guide)
function guideEvent(name, x = 160, y = 120, delta = -1) {
    let cancelled = false
    guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$' + name + '$Pre')({
        getScreen: () => guideScreen, getButton: () => 0, getKeyCode: () => 259,
        getMouseX: () => x, getMouseY: () => y, getScrollDeltaY: () => delta, setCanceled(value) { cancelled = value }
    })
    return cancelled
}
Object.assign(guideScreen, { width: 320, height: 200 })
vm.runInContext('guideFocus = {}', guide)
assert.ok(guideEvent('MouseDragged'))
assert.ok(!guideEvent('MouseButtonPressed'))
assert.ok(!guideEvent('MouseDragged'))
assert.ok(!guideEvent('MouseScrolled'))
assert.ok(!guideEvent('KeyPressed'))
assert.ok(!guideEvent('MouseButtonPressed', 112, 60))
assert.ok(!guideEvent('MouseButtonPressed', 70, 69))
assert.ok(guideEvent('MouseButtonPressed', 38, 53))
assert.ok(guideEvent('MouseDragged'))
assert.ok(guideEvent('KeyPressed'))
assert.ok(!guideEvent('KeyPressed'))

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
const GuidePet = vm.runInContext('GuidePet', guide)
const GuideHorse = vm.runInContext('GuideHorse', guide)
vm.runInContext('GuideEntityType', guide).getKey = id => id
guide.Client = { player: {}, crosshairPickEntity: null,
    getConnection: () => ({ getAdvancements: () => ({}) }),
    setScreen(screen) {
        this.screen = screen
        guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post')({ getScreen: () => screen })
    }
}
function quickLookup() {
    clearLookup()
    guide.Client.screen = null
    quickPress()
    return lookup()
}
assert.equal(quickLookup(), null)
guide.Client.crosshairPickEntity = { getType: () => 'minecraft:cow' }
assert.equal(quickLookup(), null)
guide.Client.crosshairPickEntity = null
guide.Client.hitResult = { getType: () => ({ name: () => 'BLOCK' }), getBlockPos: () => 'target' }
for (const [, id] of shelf.find(section => section[0] === 'work')[2]) {
    guide.Client.level = { getBlock: pos => ({ id: pos === 'target' ? id : null }) }
    assert.equal(quickLookup().icon, id)
}
guide.Client.level = { getBlock: () => ({ id: 'minecraft:stone' }) }
assert.equal(quickLookup(), null)
guide.Client.hitResult = null
function aim(id, pet) {
    guide.Client.crosshairPickEntity = id ? Object.assign(pet || {}, { getType: () => id }) : null
    guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post')({ getScreen: () => guideScreen })
    assert.equal(lookup(), null, 'Even a known target must open the native tree first')
    assert.ok(!guideEvent('Render'))
    assert.ok(guideEvent('MouseButtonPressed', 80, 60))
    return lookup()
}
assert.equal(aim(null).index, 0)
assert.equal(aim('minecraft:creeper').group, 0)
assert.equal(aim('clockwork:dragonfly').action.includes(jumpKey), true)
for (const [id, icon] of cards) {
    if (id.startsWith('#')) continue
    const answer = aim(id)
    assert.equal(answer.icon, icon)
    assert.equal(quickLookup().name, answer.name)
    quickPress()
    assert.equal(lookup().name, answer.name)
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
assert.match(aim('touhou_little_maid:maid', wolf).action, /面板.*播种/)
for (const [id] of cards.filter(([id]) => id.startsWith('crittersandcompanions:'))) {
    if (shelf[species[id].group][0] === 'tame') {
        assert.equal(aim(id, wolf).action, guide.guideAction('find.care.' + id.split(':')[1]))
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
guide.Client.crosshairPickEntity = null
guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post')({ getScreen: () => guideScreen })
assert.ok(guideEvent('MouseButtonPressed', 111, 68))
assert.equal(lookup().group, 0)
assert.ok(guideEvent('MouseScrolled'))
assert.equal(lookup().group, 1)
assert.ok(guideEvent('MouseButtonPressed', 21, 160))
assert.equal(lookup().group, 4)
assert.ok(guideEvent('MouseButtonPressed', 150, 85))
assert.equal(lookup().index, 1)
assert.ok(guideEvent('MouseScrolled'))
assert.match(lookup().action, /风道/)
assert.ok(guideEvent('MouseButtonPressed', 20, 18))
assert.equal(lookup(), null)
const guideSizes = [[256, 160], [320, 200], [320, 240], [427, 267], [496, 259], [640, 400], [1920, 1080]]
for (const [width, height] of guideSizes) {
    const box = guide.guideLayout({ width, height })
    const hit = (x, y) => guide.guideHit(box, (box.x + x) * box.scale, (box.y + y) * box.scale)
    clearLookup()
    for (const [group, [, , entries]] of shelf.entries()) {
        guide.guideFindSelect(group, 0)
        const size = guide.guideGrid(box)
        assert.ok(entries.length <= 21 && size.row >= 16 && size.tab >= 16)
        assert.equal(hit(10, -15), -2)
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

const chat = vm.runInContext('new GuideChat()', guide)
const links = vm.runInContext('GuideLinks', guide)
const screenType = vm.runInContext('GuideScreen', guide)
const details = '干杯~\n获得一杯嗨棒'
const root = 'minecraft:husbandry/root'
const node = { root: () => ({ holder: () => root }) }
let selected, focused
const handler = { getTree: () => ({}), setSelectedTab: id => { selected = id } }
guide.Client.getConnection = () => ({ getAdvancements: () => handler })
guide.Client.gui = { getChat: () => ({ getClickedComponentStyleAt: () => details }) }
links.details = style => style
vm.runInContext('GuideTabs', guide).hasPins = () => true
const visible = { getDisplay: () => ({ isHidden: () => false }), getX: () => 7, getY: () => 11,
    getTab: () => ({ wanzi$focus: (x, y) => { focused = [x, y] } }) }
for (const [match, widget] of [[null, null], [node, null], [node, hidden(false)], [node, visible]]) {
    links.find = () => match
    screenType.prototype.getAdvancementWidget = () => widget
    guide.Client.screen = chat
    let cancelled = false
    guideEvents.get('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre')({
        getScreen: () => chat, getButton: () => 0, getMouseX: () => 1, getMouseY: () => 1,
        setCanceled(value) { cancelled = value }
    })
    assert.ok(cancelled && guide.Client.screen instanceof screenType)
    assert.equal(vm.runInContext('guideMissing', guide), widget === visible ? null : details)
    assert.equal(selected, widget === visible ? root : undefined)
    assert.deepEqual(focused, widget === visible ? [7, 11] : undefined)
}

const leaves = new Set()
const backing = new Set()
const resinSteps = []
const renderer = {
    debugFilledBox() {},
    addChainedFilledBoxVertices(pose, buffer, x, y, z, x1, y1, z1, r, g, b, alpha) {
        assert.equal(alpha, 1)
        for (const span of [x1 - x, y1 - y, z1 - z]) assert.ok(span > 0.95 && span < 1)
        backing.add([x, y, z].map(Math.floor).join())
    }
}
class Canopy {
    forceApplyFade() {}
    onRenderFirst(draw) { this.draw = draw }
}
const noop = () => {}
const scene = {
    world: {
        setBlocks: noop, showSection: noop, showIndependentSectionImmediately: noop, createItemEntity: noop,
        setBlock(pos, block) {
            if (block.startsWith('minecraft:spruce_leaves')) leaves.add(pos.join())
            if (pos.join() === '2,1,1') resinSteps.push(block)
        }
    },
    configureBasePlate: noop, scaleSceneView: noop, setSceneOffsetY: noop, showBasePlate: noop, idle: noop,
    addInstruction(run) {
        run({ addElement: el => el.draw({ getGraphics: () => ({ pose: noop }), getBuffer: () => ({ getBuffer: noop }) }) })
    },
    text: () => ({ attachKeyFrame: noop }), overlay: { showOutline: noop },
    showControls: () => ({ rightClick: () => ({ withItem: noop }) })
}
let playResin
load('client/kubejs/client_scripts/field_ponder.js', {
    Java: { loadClass: name => name.endsWith('CustomPonderSceneElement') ? Canopy : renderer },
    PonderPointing: {}, PonderPalette: {},
    Ponder: { registry: init => init({ create: () => ({ scene(id, title, play) {
        if (id === 'wanzi_resin') playResin = play
    } }) }) }
})
playResin(scene, { select: { layer: noop, fromTo: noop, layers: noop, position: noop } })
assert.ok(leaves.size > 0)
assert.deepEqual(backing, leaves)
assert.deepEqual(resinSteps, ['minecraft:cauldron', 'nomansland:resin_cauldron[level=1]', 'minecraft:cauldron'])
