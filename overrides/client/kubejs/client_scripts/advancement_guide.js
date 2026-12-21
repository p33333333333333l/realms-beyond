// [category, icon, [[optional tab, [[advancement ID or #reference, icon, stage], …]], …]]
// Stages describe equipment, not prerequisites. References never count as advancements.
const guideRoutes = [
    ['home', 'lantern', [
        ['', [
            ['wanzi:discovery/lantern', 'lantern', 1],
            ['wanzi:discovery/backpack', 'quark:backpack', 1],
            ['#satchel', 'satchels:satchel', 1],
            ['#spyglass', 'spyglass', 1]
        ]]
    ]],
    ['kitchen', 'bread', [
        ['meals', [
            ['wanzi:discovery/dough', 'kaleidoscope_cookery:flour', 1],
            ['wanzi:discovery/dinner', 'dinnerware:oak_plate', 1],
            ['wanzi:discovery/bread_bag', 'cratedelight:bread_bag', 1],
            ['kaleidoscope_cookery:stir_fry', 'kaleidoscope_cookery:kitchen_shovel', 2],
            ['wanzi:discovery/one_filling', 'kaleidoscope_cookery:dumpling', 2]
        ]],
        ['health', [
            ['#variety', 'solcarrot:food_book', 1],
            ['#slots', 'apple', 1],
            ['#heal', 'golden_carrot', 1]
        ]],
        ['bulk', [
            ['#wash_dough', 'kaleidoscope_cookery:raw_dough', 2],
            ['#smoke', 'campfire', 2],
            ['create:foods', 'create:chocolate_glazed_berries', 3]
        ]],
        ['grapes', [
            ['#vines', 'kaleidoscope_tavern:grapevine', 1],
            ['#fruit', 'kaleidoscope_tavern:trellis', 1],
            ['#harvest_grapes', 'shears', 2],
            ['#press_grapes', 'kaleidoscope_tavern:pressing_tub', 1],
            ['#press_juice', 'create:mechanical_press', 3],
            ['#first_wine', 'kaleidoscope_tavern:grape_bucket', 2]
        ]]
    ]],
    ['building', 'bricks', [
        ['', [
            ['wanzi:discovery/boardwalk', 'quark:trowel', 1],
            ['wanzi:discovery/bubble_lift', 'soul_sand', 1],
            ['create:super_glue', 'create:super_glue', 2],
            ['create:extendo_grip', 'create:extendo_grip', 2],
            ['maid_smart:mode_build', 'oak_planks', 3],
            ['maid_smart:chain_16', 'oak_stairs', 3]
        ]]
    ]],
    ['farming', 'wheat', [
        ['', [
            ['wanzi:discovery/melons', 'melon_slice', 1],
            ['kaleidoscope_cookery:scarecrow', 'kaleidoscope_cookery:scarecrow', 1],
            ['touhou_little_maid:maid_base/maid_farm', 'iron_hoe', 2],
            ['create:contraption_actors', 'create:mechanical_harvester', 2],
            ['create:portable_storage_interface', 'create:portable_storage_interface', 2]
        ]]
    ]],
    ['forestry', 'spruce_sapling', [
        ['resin', [
            ['wanzi:discovery/resin_camp', 'nomansland:tap', 1],
            ['nomansland:main/tree_juice', 'nomansland:tap', 1],
            ['wanzi:discovery/smoker', 'smoker', 1]
        ]],
        ['timber', [
            ['maid_smart:mode_wood', 'iron_axe', 1],
            ['#fell', 'create:mechanical_saw', 2],
            ['create:deployer', 'create:deployer', 2],
            ['create:saw_processing', 'create:mechanical_saw', 2]
        ]]
    ]],
    ['animals', 'lead', [
        ['husbandry', [
            ['wanzi:discovery/catch', 'fishermens_trap:fishtrap', 1],
            ['touhou_little_maid:maid_base/maid_feed_animal', 'wheat', 2],
            ['create:honey_drain', 'beehive', 2],
            ['minecraft:husbandry/bred_all_animals', 'golden_carrot', 3]
        ]],
        ['helpers', [
            ['#pet_ferret', 'rabbit', 1],
            ['#pet_roly_poly', 'chest', 1],
            ['#pet_ladybug', 'red_mushroom', 1],
            ['#pet_snail', 'crittersandcompanions:snail_slime_bottle', 1],
            ['#pet_leaf_insect', 'oak_leaves', 1],
            ['#pet_shima_enaga', 'wheat_seeds', 1]
        ]],
        ['guards', [
            ['#pet_red_panda', 'sweet_berries', 1],
            ['#pet_stick_bug', 'oak_leaves', 1],
            ['#pet_jumping_spider', 'crittersandcompanions:dragonfly_wing', 1],
            ['#pet_stag_beetle', 'sweet_berries', 1],
            ['#pet_weevil', 'crittersandcompanions:acorn', 1],
            ['#pet_dragonfly', 'crittersandcompanions:iron_dragonfly_armor', 2]
        ]],
        ['waters', [
            ['#pet_otter', 'crittersandcompanions:clam', 1],
            ['#pet_pearl', 'crittersandcompanions:pearl', 2],
            ['#pet_dumbo_octopus', 'crittersandcompanions:dumbo_octopus_bucket', 1],
            ['#pet_sea_bunny', 'crittersandcompanions:sea_bunny_slime_bottle', 1],
            ['#pet_koi_fish', 'crittersandcompanions:koi_fish_bucket', 1]
        ]]
    ]],
    ['mining', 'create:mechanical_drill', [
        ['stone', [
            ['#drill', 'create:mechanical_drill', 1],
            ['create:millstone', 'create:millstone', 1],
            ['#collect', 'create:chute', 1],
            ['create:fan_processing', 'create:encased_fan', 1],
            ['#extract', 'create:smart_chute', 2]
        ]],
        ['prospect', [
            ['#boundary', 'maid_smart:index_stone', 2],
            ['maid_smart:mode_mine', 'iron_pickaxe', 2],
            ['#depth', 'ladder', 2],
            ['#budget', 'stone', 2]
        ]],
        ['shaft', [
            ['#pulley', 'create:rope_pulley', 2],
            ['#glue', 'create:super_glue', 2],
            ['#lower', 'create:gearshift', 2],
            ['#raise', 'lever', 2]
        ]],
        ['bore', [
            ['#rail', 'create:gantry_shaft', 3],
            ['#head', 'create:gantry_carriage', 3],
            ['#reverse', 'create:gearshift', 3],
            ['#lock', 'redstone_torch', 3]
        ]],
        ['unload', [
            ['#dock', 'create:portable_storage_interface', 3],
            ['#gap', 'create:portable_storage_interface', 3],
            ['#empty', 'hopper', 3]
        ]]
    ]],
    ['power', 'create:water_wheel', [
        ['supply', [
            ['create:andesite_alloy', 'create:andesite_alloy', 1],
            ['create:water_wheel', 'create:water_wheel', 1],
            ['#big', 'create:large_water_wheel', 1],
            ['create:windmill', 'create:sail_frame', 2]
        ]],
        ['drive', [
            ['create:shifting_gears', 'create:cogwheel', 1],
            ['#shift', 'create:gearshift', 1],
            ['create:stressometer', 'create:stressometer', 2],
            ['create:speed_controller', 'create:rotation_speed_controller', 3]
        ]],
        ['steam', [
            ['create:steam_engine', 'create:steam_engine', 2],
            ['create:arm_blaze_burner', 'create:blaze_burner', 3],
            ['#boiler', 'create:fluid_tank', 3]
        ]]
    ]],
    ['processing', 'create:mechanical_press', [
        ['factory', [
            ['create:andesite_casing', 'create:andesite_casing', 1],
            ['create:mechanical_press', 'create:mechanical_press', 1],
            ['create:brass', 'create:brass_ingot', 2]
        ]],
        ['ore', [
            ['create:crushing_wheel', 'create:crushing_wheel', 2],
            ['#silk', 'iron_ore', 2],
            ['#redstone', 'create:crushed_raw_iron', 2]
        ]]
    ]],
    ['storage', 'chest', [
        ['sort', [
            ['wanzi:discovery/outbox', 'hopper', 1],
            ['create:funnel', 'create:andesite_funnel', 1],
            ['#filter', 'create:brass_funnel', 2]
        ]],
        ['requests', [
            ['create:packager', 'create:packager', 2],
            ['#network', 'create:stock_link', 2],
            ['create:stock_ticker', 'create:stock_ticker', 2],
            ['#shipping', 'create:package_frogport', 2]
        ]],
        ['refill', [
            ['create:factory_gauge', 'create:factory_gauge', 3],
            ['#order', 'create:stock_ticker', 3],
            ['#restock', 'create:packager', 3]
        ]]
    ]],
    ['logistics', 'create:belt_connector', [
        ['goods', [
            ['create:belt', 'create:belt_connector', 1],
            ['create:chute', 'create:chute', 1],
            ['create:frogport', 'create:package_frogport', 3]
        ]],
        ['fluid', [
            ['create:mechanical_pump_0', 'create:mechanical_pump', 1],
            ['create:water_supply', 'water_bucket', 1],
            ['#range', 'create:fluid_pipe', 2]
        ]],
        ['arm', [
            ['create:mechanical_arm', 'create:mechanical_arm', 2],
            ['#arm_filter', 'create:brass_funnel', 2],
            ['#arm_wait', 'create:mechanical_arm', 2]
        ]]
    ]],
    ['crafting', 'create:mechanical_crafter', [
        ['basin', [
            ['create:compacting', 'iron_block', 1],
            ['create:mechanical_mixer', 'create:mechanical_mixer', 1],
            ['create:spout', 'create:spout', 2]
        ]],
        ['assembly', [
            ['create:mechanical_crafter', 'create:mechanical_crafter', 2],
            ['#gaps', 'create:mechanical_crafter', 2],
            ['create:precision_mechanism', 'create:precision_mechanism', 3]
        ]]
    ]],
    ['explore', 'compass', [
        ['', [
            ['wanzi:discovery/tumbleweed', 'dead_bush', 1],
            ['wanzi:discovery/explore', 'explorerscompass:explorerscompass', 1],
            ['archeological:the_archaeologist_dream', 'archeological:archeology_table', 2],
            ['minecraft:adventure/salvage_sherd', 'brush', 2],
            ['minecraft:adventure/under_lock_and_key', 'trial_key', 2],
            ['create:diving_suit', 'create:copper_diving_helmet', 2],
            ['minecraft:adventure/adventuring_time', 'diamond_boots', 3]
        ]]
    ]],
    ['travel', 'vc_gliders:paraglider_wood', [
        ['', [
            ['wanzi:discovery/chest_boat', 'oak_chest_boat', 1],
            ['wanzi:discovery/glide', 'vc_gliders:paraglider_wood', 1],
            ['wanzi:discovery/dragonfly', 'clockwork:clockwork_gear', 2],
            ['wanzi:discovery/ticket', 'paper', 2],
            ['minecraft:nether/fast_travel', 'map', 3],
            ['wanzi:discovery/wings', 'clockwork:clockwork_wings', 3]
        ]]
    ]],
    ['trains', 'create:track', [
        ['', [
            ['wanzi:discovery/train', 'create:track', 1],
            ['create:track_0', 'create:track', 2],
            ['create:train', 'create:track_station', 2],
            ['create:track_signal', 'create:track_signal', 2],
            ['create:conductor', 'create:schedule', 2],
            ['create:display_board_0', 'create:display_board', 3]
        ]]
    ]],
    ['maids', 'cake', [
        ['contract', [
            ['touhou_little_maid:base/craft_gohei', 'touhou_little_maid:hakurei_gohei', 1],
            ['touhou_little_maid:base/build_altar', 'red_wool', 1],
            ['touhou_little_maid:base/spawn_maid', 'touhou_little_maid:servant_bell', 1],
            ['touhou_little_maid:base/tamed_maid', 'cake', 1]
        ]],
        ['rescue', [
            ['#rescue', 'touhou_little_maid:smart_slab_empty', 2],
            ['#cooldown', 'clock', 2],
            ['#respawn', 'red_bed', 2]
        ]],
        ['brewing', [
            ['#wine_stock', 'kaleidoscope_tavern:grape_bucket', 2],
            ['#wine_bottles', 'kaleidoscope_tavern:empty_bottle', 2],
            ['#wine_barrel', 'kaleidoscope_tavern:barrel', 2],
            ['#wine_tap', 'kaleidoscope_tavern:tap', 2],
            ['#wine_list', 'maidtavern:brewing_list', 2],
            ['#wine_task', 'kaleidoscope_tavern:wine', 2],
            ['#wine_read', 'book', 2],
            ['#wine_level', 'kaleidoscope_tavern:barrel', 2],
            ['#wine_extras', 'sweet_berries', 2]
        ]],
        ['bindings', [
            ['#wine_storage', 'maidtavern:storage_binding_tool', 2],
            ['#wine_bind', 'chest', 2],
            ['#wine_bins', 'bucket', 2],
            ['#wine_save', 'maidtavern:storage_binding_tool', 2],
            ['#wine_assign', 'maidtavern:barrel_selection_tool', 2],
            ['#wine_apply', 'maidtavern:brewing_list', 2]
        ]],
        ['restaurant', [
            ['#chef', 'maid_restaurant:chef_license', 2],
            ['#zones', 'chest', 2],
            ['#chef_job', 'maid_restaurant:restaurant_manual', 2],
            ['#recipe_book', 'maid_restaurant:cooking_guide', 2],
            ['#menu', 'maid_restaurant:portable_menu', 2],
            ['#order_meal', 'feather', 2],
            ['#serve', 'maid_restaurant:waiter_license', 2],
            ['#delivery', 'maid_restaurant:portable_menu', 2],
            ['#bell', 'maid_restaurant:order_bell', 2]
        ]]
    ]],
    ['magic', 'enchanted_book', [
        ['', [
            ['#transfer', 'disenchanting_table:disenchanting_table', 1],
            ['quark:content/apply_color_rune', 'quark:smithing_template_rune', 2],
            ['quark:content/overlevel_enchant', 'quark:ancient_tome', 2],
            ['minecraft:nether/all_potions', 'milk_bucket', 3]
        ]]
    ]],
    ['combat', 'shield', [
        ['', [
            ['maid_smart:shield_swap', 'shield', 1],
            ['#supply', 'turnkey_factory:turret_machinegun', 2],
            ['maid_smart:air_raid', 'mace', 3],
            ['wither:wither/untouchable', 'totem_of_undying', 3]
        ]]
    ]]
]

const GuideId = Java.loadClass('net.minecraft.resources.ResourceLocation')
const GuideScreen = Java.loadClass('de.dafuqs.paginatedadvancements.client.PaginatedAdvancementScreen')
const GuideTabs = Java.loadClass('de.dafuqs.paginatedadvancements.PaginatedAdvancementsClient')
const GuideAlert = Java.loadClass('net.minecraft.client.gui.screens.AlertScreen')
const GuideChat = Java.loadClass('net.minecraft.client.gui.screens.ChatScreen')
const GuideLinks = Java.loadClass('wanzi.compat.AdvancementLinks')
const guideDrawString = 'drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'
const GuideText = Java.loadClass('net.minecraft.network.chat.Component')
const guideDrawLine = 'drawString(net.minecraft.client.gui.Font,net.minecraft.util.FormattedCharSequence,int,int,int,boolean)'
const guideAtlas = GuideId.parse('wanzi:textures/gui/guide.png')
const guideBlit = 'blit(net.minecraft.resources.ResourceLocation,int,int,float,float,int,int,int,int)'
let guideOpen = true
let guideRoute = null
let guidePlan = 0
let guideFirst = 0
let guideFocus = null
let guidePages = null
let guideRefresh = 0
let guideList = null
let guideOffset = 0
const guidePageSize = 6
const guideKeys = {
    belt: 'key.travelers_lantern.toggle', jump: 'key.jump', slots: 'key.curios.open.desc',
    use: 'key.use', sneak: 'key.sneak', attack: 'key.attack', guide: 'key.advancements', inventory: 'key.inventory',
    map: 'key.diorama.open_map', satchel: 'key.satchels.toggle_satchel', zoom: 'key.spyglass-improvements.use'
}

function guideLabel(key) {
    // Rhino otherwise dispatches .replace() to java.lang.String.replace(char, char).
    return String(GuideText.translatable('guide.wanzi.' + key).getString())
}

function guideAction(key) {
    return guideLabel(key).replace(/\{(\w+)\}/g, (_, binding) => Text.keybind(guideKeys[binding]).getString())
}

// The server sends AND groups of OR alternatives, even before the first step.
// Name each group once. A flight by any of the three methods closes the same gap.
function guideMissing(id, groups, progress) {
    let missing = []
    let prefix = id === 'minecraft:adventure/adventuring_time' ? 'biome.' : 'entity.'
    for (let i = 0; i < groups.size(); ++i) {
        let group = groups.get(i), met = false
        for (let j = 0; progress && j < group.size(); ++j) {
            let step = progress.getCriterion(group.get(j))
            if (step && step.isDone()) { met = true; break }
        }
        if (met) continue
        let first = String(group.get(0))
        let key = first.includes(':') ? prefix + first.replace(':', '.') : 'guide.wanzi.need.' + first
        let label = String(GuideText.translatable(key).getString())
        if (label === key) return [] // A server pack changed the requirements. Keep the native count.
        missing.push(label)
    }
    return missing
}

// all_potions is one simultaneous check, not 17 individually tracked criteria.
const guideEffects = ['fire_resistance', 'infested', 'invisibility', 'jump_boost', 'night_vision',
    'oozing', 'poison', 'regeneration', 'resistance', 'slow_falling', 'slowness', 'speed',
    'strength', 'water_breathing', 'weakness', 'weaving', 'wind_charged']

function guideVisibleWidget(screen, node) {
    let widget = node && screen.getAdvancementWidget(node)
    if (!widget || !widget.getDisplay().isHidden()) return widget
    let progress = widget.getProgress()
    return progress && progress.isDone() ? widget : null
}

function guideProgress(screen, tree, entry) {
    if (entry[0].startsWith('#')) return {
        icon: Item.of(entry[1]), stage: entry[2], list: [], action: guideAction('tip.' + entry[0].slice(1))
    }
    let node = tree['get(net.minecraft.resources.ResourceLocation)'](GuideId.parse(entry[0]))
    let widget = guideVisibleWidget(screen, node)
    let progress = widget && widget.getProgress()
    let done = !!(progress && progress.isDone())
    let summary = !done && progress && progress.getProgressText()
    let count = summary ? summary.getString() : ''
    let effects = entry[0] === 'minecraft:nether/all_potions', list = []
    if (effects) list = guideEffects.map(name => GuideText.translatable('effect.minecraft.' + name).getString())
    else if (widget && !done) {
        let groups = node.advancement().requirements().requirements()
        if (groups.size() > 1) {
            list = guideMissing(entry[0], groups, progress)
            if (!count && list.length === groups.size()) count = '0/' + list.length
        }
    }
    return {
        node: widget ? node : null, icon: Item.of(entry[1]),
        title: widget ? widget.getDisplay().getTitle().getString() : '',
        action: guideAction(entry[0].replace(/[:/]/g, '.')),
        id: entry[0], stage: entry[2], list: list, effects: effects,
        done: done, count: count
    }
}

function guideRead(screen) {
    let tree = Client.getConnection().getAdvancements().getTree()
    return guideRoutes.map(route => {
        let tracked = []
        let plans = route[2].map(plan => {
            let goals = plan[1].map(entry => guideProgress(screen, tree, entry))
            let linked = goals.filter(goal => goal.id)
            for (let goal of linked) tracked.push(goal)
            return { title: plan[0] ? guideLabel('plan.' + plan[0]) : '', goals: goals,
                count: linked.length ? linked.filter(goal => goal.done).length + '/' + linked.length : '' }
        })
        let next = tracked.find(goal => !goal.done)
        let preview = plans.length > 1 ? { action: plans.map(p => p.title).join(' · ') } : next
        return { name: guideLabel(route[0]), icon: Item.of(route[1]), plans: plans,
            tracked: tracked, done: tracked.filter(goal => goal.done).length, preview: preview }
    })
}

function guideSelect(route, plan) {
    guideRoute = route
    guidePlan = plan
    guideFirst = 0
    guideList = null
}

const guideShelf = [
    ['tame', 'bone', [
        ['minecraft:wolf', 'bone'],
        ['minecraft:cat', 'cod'],
        ['quark:shiba', 'bone'],
        ['quark:foxhound', 'coal'],
        ['spawn:hamster', 'spawn:sunflower_seeds'],
        ['crittersandcompanions:ferret', 'rabbit'],
        ['crittersandcompanions:red_panda', 'sweet_berries'],
        ['crittersandcompanions:shima_enaga', 'wheat_seeds'],
        ['crittersandcompanions:dragonfly', 'spider_eye'],
        ['crittersandcompanions:jumping_spider', 'crittersandcompanions:dragonfly_wing'],
        ['minecraft:sniffer', 'torchflower'],
        ['crittersandcompanions:ladybug', 'red_mushroom'],
        ['crittersandcompanions:roly_poly', 'brown_mushroom'],
        ['crittersandcompanions:snail', 'oak_leaves'],
        ['crittersandcompanions:stick_bug', 'oak_leaves'],
        ['crittersandcompanions:stag_beetle', 'sweet_berries'],
        ['crittersandcompanions:weevil', 'crittersandcompanions:acorn'],
        ['spawn:ant', 'spawn:ant_pupa'],
        ['touhou_little_maid:maid', 'cake']
    ]],
    ['trust', 'lead', [
        ['minecraft:fox', 'sweet_berries'],
        ['minecraft:ocelot', 'cod'],
        ['minecraft:mule', 'chest'],
        ['minecraft:llama', 'hay_block'],
        ['minecraft:trader_llama', 'lead'],
        ['minecraft:camel', 'cactus'],
        ['minecraft:strider', 'warped_fungus_on_a_stick'],
        ['clockwork:broken_dragonfly', 'clockwork:clockwork_gear'],
        ['clockwork:dragonfly', 'clockwork:clockwork_gear'],
        ['spawn:iguana', 'brush'],
        ['spawn:marine_iguana', 'brush'],
        ['minecraft:allay', 'amethyst_shard'],
        ['spawn:dodo', 'melon_slice'],
        ['spawn:booby', 'cod']
    ]],
    ['breed', 'wheat', [
        ['minecraft:panda', 'bamboo'],
        ['minecraft:armadillo', 'spider_eye'],
        ['minecraft:hoglin', 'crimson_fungus'],
        ['promenade:capybara', 'carrot'],
        ['promenade:duck', 'wheat_seeds'],
        ['nomansland:deer', 'apple'],
        ['nomansland:goose', 'pumpkin_seeds'],
        ['nomansland:tortoise', 'beetroot'],
        ['ecologics:squirrel', 'ecologics:walnut'],
        ['winteroverhaul:robin', 'sweet_berries'],
        ['spawn:snail', 'carrot'],
        ['spawn:stickbug', 'bone_meal'],
        ['crittersandcompanions:leaf_insect', 'oak_leaves']
    ]],
    ['water', 'water_bucket', [
        ['minecraft:axolotl', 'tropical_fish_bucket'],
        ['minecraft:turtle', 'seagrass'],
        ['minecraft:frog', 'slime_ball'],
        ['minecraft:tadpole', 'water_bucket'],
        ['minecraft:dolphin', 'cod'],
        ['crittersandcompanions:otter', 'cod'],
        ['crittersandcompanions:sea_bunny', 'sponge'],
        ['crittersandcompanions:dumbo_octopus', 'crittersandcompanions:dumbo_octopus_bucket'],
        ['crittersandcompanions:koi_fish', 'crittersandcompanions:koi_fish_bucket'],
        ['ecologics:penguin', 'cod'],
        ['quark:crab', 'wheat'],
        ['spawn:sunfish', 'seagrass'],
        ['spawn:tuna', 'cod'],
        ['spawn:spider_crab', 'spawn:sea_star'],
        ['spawn:seal', 'cod'],
        ['spawn:coastal_crab', 'seagrass'],
        ['spawn:sea_cow', 'dried_kelp']
    ]],
    ['travel', 'compass', [
        ['#return', 'waystones:return_scroll'],
        ['quark:totem', 'chest'],
        ['#pet', 'lead']
    ]],
    ['work', 'create:wrench', [
        ['#fan', 'create:encased_fan'],
        ['#power', 'create:stressometer'],
        ['#interface', 'create:portable_storage_interface'],
        ['#fishtrap', 'fishermens_trap:fishtrap'],
        ['#tap', 'nomansland:tap']
    ]]
]

// The crosshair can identify a species, not a translated name (two dragonflies,
// snails and stick bugs). Entries starting with # are manual lookups only.
const GuideEntityType = Java.loadClass('net.minecraft.world.entity.EntityType')
const GuidePet = Java.loadClass('net.minecraft.world.entity.TamableAnimal')
const GuideHorse = Java.loadClass('net.minecraft.world.entity.animal.horse.AbstractHorse')
const guideCare = {
    'touhou_little_maid:maid': 'maid', 'spawn:hamster': 'hamster',
    'minecraft:wolf': 'armor', 'minecraft:cat': 'cat',
    'minecraft:llama': 'llama', 'minecraft:trader_llama': 'llama'
}
const guideSpecies = {}
const guideTabStart = 21 // Three columns, up to seven rows of cards.
guideShelf.forEach((section, group) => section[2].forEach((card, index) => {
    if (!card[0].startsWith('#')) guideSpecies[card[0]] = { group: group, index: index }
}))
let guideFind = null
let guideSubject = null

function guideTarget() {
    let mob = Client.crosshairPickEntity
    if (!mob) return null
    let point = guideSpecies[String(GuideEntityType.getKey(mob.getType()))]
    if (!point) return null
    let state = ''
    if (mob instanceof GuidePet && mob.isTame()) state = mob.isOwnedBy(Client.player) ? 'own' : 'other'
    else if (mob instanceof GuideHorse && mob.isTamed() && mob.getOwnerUUID()) state = 'tamed'
    if (!point.icon) point.icon = Item.of(guideShelf[point.group][2][point.index][1])
    return { group: point.group, index: point.index, state: state, icon: point.icon }
}

function guideFindSelect(group, index) {
    let section = guideShelf[group], card = section[2][index]
    let same = guideSubject && guideSubject.group === group && guideSubject.index === index
    let state = same && guideSubject.state
    let key = 'find.' + card[0].replace('#', '').replace(':', '.')
    let item = Item.of(card[1])
    let name = guideLabel(key + '.name')
    let action = guideAction(key)
    // Feeding or temporarily riding these animals does not give the player ownership.
    if (section[0] === 'breed' || section[0] === 'water') name += '  ·  ' + guideLabel('find.wild')
    if (state) {
        name += '  ·  ' + guideLabel('find.' + state)
        if (state === 'other') action = guideLabel(card[0] === 'touhou_little_maid:maid' ? 'find.owner_maid' : 'find.owner')
        else if (card[0].startsWith('crittersandcompanions:')) action = guideAction('tip.pet_' + card[0].split(':')[1])
        else if (guideCare[card[0]]) action = guideAction('find.care.' + guideCare[card[0]])
        else if (state === 'own') action = guideAction('find.care.pet')
        else action = guideAction('find.care.mount')
    }
    guideFind = { group: group, index: index, name: name, state: state, icon: item, action: action,
        tabs: guideShelf.map(s => ({ name: guideLabel('find.' + s[0]), icon: Item.of(s[1]) })),
        cards: section[2].map(row => ({ icon: Item.of(row[1]),
            name: guideLabel('find.' + row[0].replace('#', '').replace(':', '.') + '.name') })) }
}

// Show a small item/key pair only while a supported entity is actually targeted.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.RenderGuiEvent$Post', event => {
    if (Client.screen || !Client.player || Client.options.hideGui || !Client.crosshairPickEntity) return
    let point = guideTarget()
    if (!point) return
    let g = event.getGuiGraphics(), font = Client.font
    let key = Client.options.keyAdvancements.getTranslatedKeyMessage().getString()
    let x = Math.floor(g.guiWidth() / 2) + 12, y = Math.floor(g.guiHeight() / 2) + 5
    let width = Math.min(72, font.width(key))
    g.fill(x, y, x + width + 24, y + 18, 0xbd111a26 | 0)
    if (point.state) guideSymbol(g, 4, x + 1, y + 1)
    else g.renderFakeItem(point.icon, x + 1, y + 1)
    g[guideDrawString](font, font.plainSubstrByWidth(key, width), x + 19, y + 5, 0xfbd394, false)
})

// One screen per subject: the answer comes first. All names stay in reach
// without having to scroll past each animal's feeding instructions.
function guideFindLayout(box) {
    let top = box.row === 26 ? 37 : Math.floor(box.row * 1.45)
    let height = box.height - top
    let side = box.col >= 139 ? 105 : 26
    return { top: top, height: height, side: side, tab: height / guideShelf.length,
        col: (box.w - side) / 3, row: height / Math.max(4, Math.ceil(guideFind.cards.length / 3)) }
}

function guideFindHit(box, mx, my) {
    let size = guideFindLayout(box)
    let x = mx / box.scale - box.x, y = my / box.scale - box.y
    if (x < 0 || x >= box.w) return -1
    if (y >= -29 && y < -7 && x < 24) return -3
    y -= size.top
    if (y < 0 || y >= size.height) return -1
    if (x < size.side) return guideTabStart + Math.floor(y / size.tab)
    let index = 3 * Math.floor(y / size.row) + Math.floor((x - size.side) / size.col)
    return index < guideFind.cards.length ? index : -1
}

// Only the category index is a grid. Size a plan from its own entries; let long
// plans scroll without shrinking text or losing the position on a tree visit.
function guideLayout(screen) {
    let scale = Math.min(1, screen.width / 320, screen.height / 200)
    let col = Math.min(164, Math.floor((screen.width / scale - 16) / 3))
    let side = col >= 148 ? 26 : 0
    let rows = Math.ceil(guideRoutes.length / 3)
    let row = Math.min(38, Math.floor((screen.height / scale - 44) / rows))
    // Keep the header and category icons under the pointer when switching pages.
    const height = row * rows
    let tabs = 0, visible = 0, max = 0, stride = 0
    if (!guideFind && guideRoute !== null) {
        let plans = guideRoutes[guideRoute][2], count = plans[guidePlan][1].length
        tabs = plans.length > 1 ? 24 : 0
        visible = Math.min(count, Math.floor((height - tabs) / 25))
        max = count - visible
        guideFirst = Math.min(guideFirst, max)
        stride = (height - tabs) / visible
    }
    let x = Math.floor((screen.width / scale - 3 * col) / 2)
    let y = Math.floor((screen.height / scale - height + 34 - 6) / 2)
    return { x: x, y: y, w: 3 * col, row: row, col: col, scale: scale, side: side,
        height: height, tabs: tabs, visible: visible, max: max, stride: stride }
}

// -2 tree, -3 back, -4…-6 stages, -7 lookup, -8 and below plan tabs.
// The mini index follows the visible rows so it cannot collide with a long plan.
function guideHit(layout, mx, my) {
    if (guideFind) return guideFindHit(layout, mx, my)
    let x = mx / layout.scale - layout.x, y = my / layout.scale - layout.y
    if (x < 0 || x >= layout.w) return -1
    if (y >= -29 && y < -7) {
        if (x >= layout.w - 24) return -2
        if (x >= layout.w - 108 && x < layout.w - 27) return -7
        if (guideRoute !== null && x < 24) return -3
    }
    if (y < 0 || y >= layout.height) return -1
    let left = layout.side * 3
    if (guideRoute === null || x < left) {
        let col = guideRoute === null ? layout.col : layout.side
        let i = Math.floor(y / layout.row) * 3 + Math.floor(x / col)
        if (i >= guideRoutes.length || x % col >= col - 2 || y % layout.row >= layout.row - 2) return -1
        return guideRoute === null ? i : layout.visible + i
    }
    let plans = guideRoutes[guideRoute][2]
    if (y < layout.tabs) {
        let width = (layout.w - left) / plans.length
        if (y >= layout.tabs - 3 || (x - left) % width >= width - 2) return -1
        return -8 - Math.floor((x - left) / width)
    }
    y -= layout.tabs
    if (y % layout.stride >= layout.stride - 2) return -1
    let row = Math.floor(y / layout.stride)
    if (x < left + 23) return -3 - plans[guidePlan][1][guideFirst + row][2]
    return row
}

function guideSymbol(g, tile, x, y) {
    g[guideBlit](guideAtlas, x, y, tile * 16, 32, 16, 16, 224, 48)
}

function guideTooltip(event, value, top, bottom) {
    let width = Math.min(250, Math.floor(event.getScreen().width * 0.45))
    let lines = Client.font.split(Text.of(value), width)
    let y = event.getMouseY()
    // Vanilla positions the box 12 px above its anchor. Keep the source row visible.
    if (top !== undefined) {
        let height = lines.size() * 10 + 12
        y = top > height ? top - height + 12 : bottom + 19
    }
    event.getGuiGraphics()['renderTooltip(net.minecraft.client.gui.Font,java.util.List,int,int)'](
        Client.font, lines, event.getMouseX(), Math.floor(y))
}

function guideListTip(goal) {
    if (guideList !== goal.id) guideOffset = 0
    guideList = goal.id
    let pages = Math.ceil(goal.list.length / guidePageSize)
    guideOffset = Math.min(guideOffset, pages - 1)
    let start = guideOffset * guidePageSize
    let title = guideLabel(goal.effects ? 'effects' : 'need')
    if (pages > 1) title += ' ' + (guideOffset + 1) + '/' + pages + '  ' + guideLabel('scroll')
    return title + '\n' + goal.list.slice(start, start + guidePageSize).join('\n')
}

// Minecraft prefers spaces around keys and numbers, even in Chinese sentences.
// Prefer complete clauses when both fit. Keep vanilla wrapping for other text.
function guideWrap(font, action, width) {
    let best = 0, score = Infinity
    for (let i = 1; i < action.length; ++i) {
        let mark = action[i - 1]
        if (mark !== '。' && mark !== '：' && mark !== '，') continue
        let left = font.width(action.slice(0, i)), right = font.width(action.slice(i))
        if (left > width || right > width) continue
        let cost = Math.abs(left - right) + (mark === '，' ? width / 3 : 0)
        if (cost < score) { best = i; score = cost }
    }
    return best ? action.slice(0, best) + '\n' + action.slice(best) : action
}

function guideDraw(event) {
    let screen = event.getScreen(), g = event.getGuiGraphics(), font = Client.font
    let layout = guideLayout(screen), hit = guideHit(layout, event.getMouseX(), event.getMouseY())
    let x = layout.x, y = layout.y, w = layout.w, row = layout.row
    let page = guideFind || guideRoute === null ? null : guidePages[guideRoute]
    let plan = page && page.plans[guidePlan]
    let hovered = plan && hit >= 0 && hit < layout.visible && plan.goals[guideFirst + hit]
    if (!hovered || !hovered.list.length) guideList = null
    let white = 0xf4f1e9, amber = 0xfbd394, tip = ''
    function text(value, left, top, color, limit) {
        let line = String(value)
        if (limit && font.width(line) > limit) line = font.plainSubstrByWidth(line, limit - 8) + '…'
        g[guideDrawString](font, line, left, top, color, false)
    }
    function lines(goal, left, center, width, color) {
        if (font.width(goal.action) <= width) return text(goal.action, left, center - 4, color)
        if (goal.wrapWidth !== width) {
            let content = Text.of(guideWrap(font, goal.action, width))
            goal.wrapped = font.split(content, width)
            if (goal.wrapped.size() === 2 && font.width(goal.wrapped.get(1)) < width / 4) {
                let balanced = font.split(content, Math.floor(width * 0.72))
                if (balanced.size() === 2) goal.wrapped = balanced
            }
            goal.wrapWidth = width
        }
        let parts = goal.wrapped
        if (parts.size() === 2) {
            g[guideDrawLine](font, parts.get(0), left, center - 9, color, false)
            g[guideDrawLine](font, parts.get(1), left, center + 1, color, false)
        } else {
            text(goal.action, left, center - 4, color, width)
            if (guideFind || !page || goal === hovered) tip = goal.action
        }
    }
    function highlight(left, top, width, height) {
        g.fill(left, top, left + width, top + height, 0xff344a5b | 0)
        g.fill(left, top, left + 2, top + height, 0xfffbd394 | 0)
    }
    g.fill(0, 0, screen.width, screen.height, 0xb008101b | 0)
    g.pose().pushPose()
    g.pose().scale(layout.scale, layout.scale, 1)
    g.fill(x - 5, y - 34, x + w + 5, y + layout.height + 6, 0xff111a26 | 0)
    g[guideBlit](guideAtlas, x + w + 5 - 224, y - 34, 0, 0, 224, 32, 224, 48)
    if (guideFind) {
        let size = guideFindLayout(layout), answer = guideFind
        if (hit === -3) { highlight(x, y - 29, 24, 22); tip = guideLabel('find.guide') }
        guideSymbol(g, 1, x + 4, y - 26)
        text(answer.tabs[answer.group].name, x + 27, y - 22, white)
        g.fill(x, y, x + w, y + size.top - 3, 0xff283e50 | 0)
        let middle = y + Math.floor((size.top - 3) / 2)
        if (answer.state) guideSymbol(g, 4, x + 6, middle - 8)
        else g.renderFakeItem(answer.icon, x + 6, middle - 8)
        text(answer.name, x + 28, middle - 14, amber, w - 33)
        lines(answer, x + 28, middle + 5, w - 33, white)
        let tile = (entry, id, active, left, top, width, height) => {
            let selected = active || hit === id
            let center = top + Math.floor((height - 1) / 2)
            if (selected) highlight(left, top, width - 2, height - 1)
            else g.fill(left, top, left + width - 2, top + height - 1, id < guideTabStart ? 0xff1b2937 | 0 : 0xff202f40 | 0)
            g.renderFakeItem(entry.icon, left + 4, center - 8)
            if (width > 26) text(entry.name, left + 23, center - 4, active ? amber : white, width - 27)
            if (hit === id) {
                if (id < guideTabStart && !(active && answer.state)) tip = entry.icon.getHoverName().getString()
                if (width === 26 || font.width(entry.name) > width - 27) tip = entry.name + (tip ? '\n' + tip : '')
            }
        }
        answer.tabs.forEach((tab, i) => tile(tab, guideTabStart + i, answer.group === i, x,
            y + size.top + Math.floor(i * size.tab), size.side, Math.floor(size.tab)))
        answer.cards.forEach((card, i) => tile(card, i, answer.index === i,
            x + size.side + Math.floor((i % 3) * size.col), y + size.top + Math.floor(Math.floor(i / 3) * size.row),
            Math.floor(size.col), Math.floor(size.row)))
        g.pose().popPose()
        if (tip) guideTooltip(event, tip)
        return
    }
    g.fill(x + w - 108, y - 29, x + w - 27, y - 7, hit === -7 ? 0xff42596d | 0 : 0xff26384b | 0)
    g.renderFakeItem(Item.of('spyglass'), x + w - 105, y - 26)
    text(guideLabel('find.open'), x + w - 85, y - 22, amber, 56)
    if (hit === -3) highlight(x, y - 29, 24, 22)
    guideSymbol(g, page ? 1 : 0, x + 4, y - 26)
    let next = !page && hit >= 0 && guidePages[hit].preview
    if (next) lines(next, x + 27, y - 18, w - 143, amber)
    else text(page ? page.name : guideLabel('title'), x + 27, y - 22, white, w - 177)
    if (plan && plan.count) {
        let start = x + 35 + Math.min(font.width(page.name), w - 177)
        text(plan.count, start, y - 22, amber)
        let mx = event.getMouseX() / layout.scale, my = event.getMouseY() / layout.scale
        if (mx >= start && mx < start + 36 && my >= y - 26 && my < y - 10) tip = guideLabel('plan.count')
    }
    g.fill(x + w - 24, y - 29, x + w, y - 7, hit === -2 ? 0xff42596d | 0 : 0xff26384b | 0)
    guideSymbol(g, 2, x + w - 20, y - 26)
    if (hit === -2) tip = guideLabel('tree')
    if (hit === -3) tip = guideLabel('back')
    if (hit === -7) tip = guideAction('find.hint')
    else if (hit <= -4 && hit >= -6) tip = guideLabel('stage.' + (-4 - hit))
    let col = page ? layout.side : layout.col
    if (col) {
        for (let i = 0; i < guidePages.length; ++i) {
            let route = guidePages[i], left = x + (i % 3) * col, top = y + Math.floor(Math.floor(i / 3) * row)
            let center = top + Math.floor((row - 2) / 2)
            let hovered = hit === (page ? i + layout.visible : i)
            if (hovered || guideRoute === i) highlight(left, top, col - 2, row - 2)
            else if (!page) g.fill(left, top, left + col - 2, top + row - 2, 0xff1b2937 | 0)
            g.renderFakeItem(route.icon, left + (page ? 4 : 7), center - 8)
            if (page) {
                if (hovered) tip = route.name + (route.tracked.length ? '  ' + route.done + '/' + route.tracked.length : '')
                continue
            }
            text(route.name, left + 29, center - 8, white, col - 34)
            if (hovered && font.width(route.name) > col - 34) tip = route.name
            let step = Math.min(9, Math.floor((col - 49) / Math.max(1, route.tracked.length)))
            for (let j = 0; j < route.tracked.length; ++j) {
                let sx = left + 29 + j * step, lit = route.tracked[j].done
                g.fill(sx, center + (lit ? 3 : 6), sx + step - 1, center + 8, lit ? 0xffeeb779 | 0 : 0xff60748a | 0)
            }
            if (route.done && route.done === route.tracked.length) guideSymbol(g, 9, left + col - 19, center - 5)
        }
    }
    if (page) {
        let left = x + col * 3, right = x + w
        if (layout.tabs) {
            let width = (right - left) / page.plans.length
            for (let i = 0; i < page.plans.length; ++i) {
                let title = page.plans[i].title, start = left + Math.floor(i * width)
                let active = i === guidePlan, hover = hit === -8 - i
                let end = left + Math.floor((i + 1) * width) - 2
                g.fill(start, y, end, y + 21, active || hover ? 0xff344a5b | 0 : 0xff202f40 | 0)
                if (active) g.fill(start, y + 19, end, y + 21, 0xfffbd394 | 0)
                let limit = end - start - 6
                text(title, start + Math.floor((end - start - Math.min(font.width(title), limit)) / 2),
                    y + 6, active ? amber : white, limit)
                if (hover && font.width(title) > limit) tip = title
            }
        }
        let base = y + layout.tabs, stride = layout.stride
        if (layout.max) {
            let unit = (layout.height - layout.tabs) / plan.goals.length
            g.fill(right - 3, base + Math.floor(guideFirst * unit), right,
                base + Math.floor((guideFirst + layout.visible) * unit), 0xfffbd394 | 0)
            right -= 6
        }
        for (let i = 0; i < layout.visible; ++i) {
            let goal = plan.goals[guideFirst + i]
            let top = base + Math.floor(i * stride), bottom = base + Math.floor((i + 1) * stride) - 2
            let center = Math.floor((top + bottom) / 2)
            g.fill(left, top, right, bottom, 0xff1b2937 | 0)
            g.fill(left, top, left + 23, bottom, 0xff243042 | 0)
            guideSymbol(g, 5 + goal.stage, left + 4, center - 8)
            if (hovered === goal && goal.node) highlight(left + 23, top, right - left - 23, bottom - top)
            g.renderFakeItem(goal.icon, left + 29, center - 8)
            let countWidth = goal.count ? font.width(goal.count) : 0
            let margin = goal.id ? 41 + Math.max(0, countWidth - 16) : 6
            lines(goal, left + 51, center, right - left - 51 - margin, white)
            if (goal.count) text(goal.count, right - 23 - countWidth, center - 4, amber)
            else if (goal.id) guideSymbol(g, goal.done ? 4 : 5, right - 39, center - 8)
            if (goal.node) guideSymbol(g, 3, right - 20, center - 8)
            if (hovered === goal) {
                let mx = event.getMouseX() / layout.scale
                if (goal.node && mx >= right - 23) tip = goal.title + '\n' + guideLabel('locate')
                else if (goal.id && !goal.node && mx >= right - 41) tip = guideLabel('unavailable')
                else if (goal.list.length && (!tip || mx >= right - 44)) tip = guideListTip(goal)
                else if (mx < left + 49) tip = goal.icon.getHoverName().getString()
                else if (layout.max && !tip) tip = guideLabel('plan.more')
            }
        }
    }
    g.pose().popPose()
    if (tip && hovered) {
        let top = y + layout.tabs + hit * layout.stride
        guideTooltip(event, tip, top * layout.scale, (top + layout.stride) * layout.scale)
    } else if (tip) guideTooltip(event, tip)
}

function guideShow(screen, node) {
    let widget = guideVisibleWidget(screen, node)
    if (!widget) return false
    let tab = widget.getTab()
    Client.getConnection().getAdvancements().setSelectedTab(node.root().holder(), true)
    // Bounds inside Forged Paginated Advancements 0.0.2's frame, minus the pin column.
    let width = screen.width - 82 - (GuideTabs.hasPins() ? 32 : 0)
    tab.wanzi$focus(widget.getX(), widget.getY(), width, screen.height - 111)
    guideFind = null
    guideSubject = null
    guideFocus = widget
    guideOpen = false
    return true
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ClientChatReceivedEvent$System', event => {
    if (!event.isOverlay()) event.setMessage(GuideLinks.link(event.getMessage()))
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    if (!(event.getScreen() instanceof GuideScreen)) return
    guideOpen = true
    guideFind = null
    guideSubject = guideTarget()
    if (guideSubject) guideFindSelect(guideSubject.group, guideSubject.index)
    guideSelect(null, 0)
    guideFocus = null
    guidePages = null
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Closing', event => {
    if (event.getScreen() instanceof GuideScreen) {
        guidePages = null
        guideFind = null
        guideSubject = null
        guideFocus = null
    }
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Pre', event => {
    let screen = event.getScreen()
    if (!(screen instanceof GuideScreen) || !guideOpen) return
    if (!guideFind && (!guidePages || Date.now() >= guideRefresh)) {
        guidePages = guideRead(screen)
        guideRefresh = Date.now() + 1000
    }
    guideDraw(event)
    event.setCanceled(true)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    if (!(event.getScreen() instanceof GuideScreen) || guideOpen) return
    let g = event.getGuiGraphics()
    // The native title starts at (40, 58). Move it past the book, including in
    // languages where the original text would run underneath the button.
    let title = GuideText.translatable('gui.advancements').getString()
    let hover = guideInsideButton(event)
    g.fill(39, 55, 41 + Client.font.width(title), 68, 0xffc6c6c6 | 0)
    g[guideBlit](guideAtlas, 38, 53, hover ? 192 : 160, 32, 32, 16, 224, 48)
    let label = guideFocus ? guideFocus.getDisplay().getTitle().getString() : title
    let limit = Math.max(10, event.getScreen().width - 184)
    if (Client.font.width(label) > limit) label = Client.font.plainSubstrByWidth(label, limit - 8) + '…'
    g[guideDrawString](Client.font, label, 76, 57, guideFocus ? 0x105052 : 0x404040, false)
    if (hover) guideReturnTip(event)
    if (!guideFocus) return
    let tab = guideFocus.getTab()
    let x = 41 + tab.wanzi$left() + guideFocus.getX() + 3
    let y = 70 + tab.wanzi$top() + guideFocus.getY()
    let pose = g.pose()
    pose.pushPose()
    pose.translate(0, 0, 250)
    g.renderOutline(x - 2, y - 2, 30, 30, 0xFF183334 | 0)
    g.renderOutline(x - 1, y - 1, 28, 28, 0xFF42f2dd | 0)
    pose.popPose()
})

function guideReturnTip(event) {
    let destination = guideRoute === null ? guideLabel('title') : guideLabel(guideRoutes[guideRoute][0])
    guideTooltip(event, guideLabel('return').replace('{page}', destination) + '  [' +
        GuideText.translatable('key.keyboard.backspace').getString() + ']', 0, 69)
}

function guideInsideButton(event) {
    return event.getMouseX() >= 38 && event.getMouseX() < 70 && event.getMouseY() >= 53 && event.getMouseY() < 69
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre', event => {
    let screen = event.getScreen()
    if (event.getButton() !== 0) {
        if (screen instanceof GuideScreen && guideOpen) event.setCanceled(true)
        return
    }
    if (screen instanceof GuideChat) {
        let style = Client.gui.getChat().getClickedComponentStyleAt(event.getMouseX(), event.getMouseY())
        let details = GuideLinks.details(style)
        if (!details) return
        event.setCanceled(true)
        let handler = Client.getConnection().getAdvancements()
        let node = GuideLinks.find(style, handler.getTree())
        if (node) {
            Client.setScreen(new GuideScreen(handler))
            if (Client.screen instanceof GuideScreen && guideShow(Client.screen, node)) return
        }
        Client.setScreen(new GuideAlert(() => Client.setScreen(null), Text.of(guideLabel('info')), details))
        return
    }
    if (!(screen instanceof GuideScreen)) return
    guideFocus = null
    if (!guideOpen) {
        if (!guideInsideButton(event)) return
        guideOpen = true
        guidePages = null
    } else {
        let layout = guideLayout(screen)
        let hit = guideHit(layout, event.getMouseX(), event.getMouseY())
        if (guideFind) {
            if (hit === -3) guideFind = null
            else if (hit >= guideTabStart) guideFindSelect(hit - guideTabStart, 0)
            else if (hit >= 0) guideFindSelect(guideFind.group, hit)
        } else if (hit === -7) guideFindSelect(0, 0)
        else if (hit === -2) guideOpen = false
        else if (hit === -3) guideSelect(null, 0)
        else if (hit <= -8) guideSelect(guideRoute, -8 - hit)
        else if (hit >= 0 && guidePages) {
            if (guideRoute === null) guideSelect(hit, 0)
            else if (hit >= layout.visible) guideSelect(hit - layout.visible, 0)
            else guideShow(screen, guidePages[guideRoute].plans[guidePlan].goals[guideFirst + hit].node)
        }
    }
    event.setCanceled(true)
})

// Backspace retraces the view, while Escape and the advancement key keep their native behavior.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$KeyPressed$Pre', event => {
    if (!(event.getScreen() instanceof GuideScreen) || event.getKeyCode() !== 259) return
    if (!guideOpen) {
        guideOpen = true
        guideFocus = null
        guidePages = null
    } else if (guideFind) guideFind = null
    else if (guideRoute !== null) guideSelect(null, 0)
    else return
    event.setCanceled(true)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseScrolled$Pre', event => {
    if (!(event.getScreen() instanceof GuideScreen)) return
    if (!guideOpen) { guideFocus = null; return }
    event.setCanceled(true)
    if (guideFind) {
        let delta = event.getScrollDeltaY()
        let next = guideFind.group + (delta < 0 ? 1 : -1)
        if (delta && next >= 0 && next < guideShelf.length) guideFindSelect(next, 0)
        return
    }
    if (guideRoute === null || !guidePages) return
    let layout = guideLayout(event.getScreen()), delta = event.getScrollDeltaY()
    let hit = guideHit(layout, event.getMouseX(), event.getMouseY())
    if (!delta || hit === -1 || hit >= layout.visible || (hit < 0 && hit > -8)) return
    let plans = guidePages[guideRoute].plans
    let goal = hit >= 0 && plans[guidePlan].goals[guideFirst + hit]
    let direction = delta < 0 ? 1 : -1
    if (goal && goal.list.length > guidePageSize && goal.id === guideList) {
        let last = Math.ceil(goal.list.length / guidePageSize) - 1
        guideOffset = Math.max(0, Math.min(last, guideOffset + direction))
    } else if (layout.max && hit >= 0) {
        guideFirst = Math.max(0, Math.min(layout.max, guideFirst + direction))
    } else if (plans[guidePlan + direction]) guideSelect(guideRoute, guidePlan + direction)
})

// A drag can follow the press that opened the tree in the same mouse poll.
// The next press in the tree clears guideFocus before the user starts panning.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseDragged$Pre', event => {
    if (event.getScreen() instanceof GuideScreen && (guideOpen || guideFocus)) event.setCanceled(true)
})
