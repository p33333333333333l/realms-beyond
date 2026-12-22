// Leave the advancement screen in control until the player opens Quick help.
const GuideId = Java.loadClass('net.minecraft.resources.ResourceLocation')
const GuideScreen = Java.loadClass('de.dafuqs.paginatedadvancements.client.PaginatedAdvancementScreen')
const GuideTabs = Java.loadClass('de.dafuqs.paginatedadvancements.PaginatedAdvancementsClient')
const GuideChat = Java.loadClass('net.minecraft.client.gui.screens.ChatScreen')
const GuideLinks = Java.loadClass('wanzi.compat.AdvancementLinks')
const guideDrawString = 'drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'
const GuideText = Java.loadClass('net.minecraft.network.chat.Component')
const guideDrawLine = 'drawString(net.minecraft.client.gui.Font,net.minecraft.util.FormattedCharSequence,int,int,int,boolean)'
const guideAtlas = GuideId.parse('wanzi:textures/gui/guide.png')
const guideBlit = 'blit(net.minecraft.resources.ResourceLocation,int,int,float,float,int,int,int,int)'
let guideFocus = null
let guideMissing = null
const guideKeys = {
    lookup: 'key.kubejs.wanzi.quick_help', jump: 'key.jump', use: 'key.use', sneak: 'key.sneak', attack: 'key.attack',
    inventory: 'key.inventory', map: 'key.diorama.open_map'
}

function guideLabel(key) {
    // Rhino otherwise dispatches .replace() to java.lang.String.replace(char, char).
    return String(GuideText.translatable('guide.wanzi.' + key).getString())
}

function guideAction(key) {
    return guideLabel(key).replace(/\{(\w+)\}/g, (_, binding) => Text.keybind(guideKeys[binding]).getString())
}

function guideVisibleWidget(screen, node) {
    let widget = node && screen.getAdvancementWidget(node)
    if (!widget || !widget.getDisplay().isHidden()) return widget
    let progress = widget.getProgress()
    return progress && progress.isDone() ? widget : null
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
// snails and stick bugs). Work cards use block IDs; other # entries are manual.
const GuideEntityType = Java.loadClass('net.minecraft.world.entity.EntityType')
const GuidePet = Java.loadClass('net.minecraft.world.entity.TamableAnimal')
const GuideHorse = Java.loadClass('net.minecraft.world.entity.animal.horse.AbstractHorse')
const guideCare = {
    'touhou_little_maid:maid': 'maid', 'spawn:hamster': 'hamster',
    'minecraft:wolf': 'armor', 'minecraft:cat': 'cat',
    'minecraft:llama': 'llama', 'minecraft:trader_llama': 'llama'
}
const guideSpecies = {}
const guideBlocks = {}
const guideTabStart = 21 // Three columns, up to seven rows of cards.
guideShelf.forEach((section, group) => section[2].forEach((card, index) => {
    let point = { group: group, index: index }
    if (section[0] === 'work') guideBlocks[card[1]] = point
    else if (!card[0].startsWith('#')) guideSpecies[card[0]] = point
}))
let guideFind = null
let guideSubject = null

function guideTarget() {
    let mob = Client.crosshairPickEntity
    let point
    if (mob) point = guideSpecies[String(GuideEntityType.getKey(mob.getType()))]
    else if (Client.hitResult && Client.hitResult.getType().name() === 'BLOCK') {
        point = guideBlocks[Client.level.getBlock(Client.hitResult.getBlockPos()).id]
    }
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
        else if (card[0].startsWith('crittersandcompanions:')) action = guideAction('find.care.' + card[0].split(':')[1])
        else if (guideCare[card[0]]) action = guideAction('find.care.' + guideCare[card[0]])
        else if (state === 'own') action = guideAction('find.care.pet')
        else action = guideAction('find.care.mount')
    }
    guideFind = { group: group, index: index, name: name, state: state, icon: item, action: action,
        tabs: guideShelf.map(s => ({ name: guideLabel('find.' + s[0]), icon: Item.of(s[1]) })),
        cards: section[2].map(row => ({ icon: Item.of(row[1]),
            name: guideLabel('find.' + row[0].replace('#', '').replace(':', '.') + '.name') })) }
}

// Only the dedicated lookup key bypasses the advancement tree.
KeyBindEvents.pressed('wanzi.quick_help', event => {
    if (Client.screen || !Client.player) return
    let target = guideTarget()
    if (!target) return
    Client.setScreen(new GuideScreen(Client.getConnection().getAdvancements()))
    if (Client.screen instanceof GuideScreen) {
        guideSubject = target
        guideFindSelect(target.group, target.index)
    }
})

// Show a small item/key pair only while a supported target is actually targeted.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.RenderGuiEvent$Post', event => {
    if (Client.screen || !Client.player || Client.options.hideGui) return
    let point = guideTarget()
    if (!point) return
    let g = event.getGuiGraphics(), font = Client.font
    let key = Text.keybind(guideKeys.lookup).getString()
    let x = Math.floor(g.guiWidth() / 2) + 12, y = Math.floor(g.guiHeight() / 2) + 5
    let width = Math.min(72, font.width(key))
    g.fill(x, y, x + width + 24, y + 18, 0xbd111a26 | 0)
    if (point.state) guideSymbol(g, 4, x + 1, y + 1)
    else g.renderFakeItem(point.icon, x + 1, y + 1)
    g[guideDrawString](font, font.plainSubstrByWidth(key, width), x + 19, y + 5, 0xfbd394, false)
})

function guideGrid(box) {
    // Leave room for seven rows of icons even at the smallest GUI scale.
    let top = Math.min(box.height - 112, Math.max(50, Math.floor(box.row * 1.6)))
    let side = box.col < 139 ? 26 : 105
    let height = box.height - top
    let rows = Math.max(4, Math.ceil(guideFind.cards.length / 3))
    return { top: top, side: side, tab: height / guideShelf.length, col: (box.w - side) / 3, row: height / rows }
}

function guideLayout(screen) {
    let scale = Math.min(1, screen.width / 320, screen.height / 200)
    let col = Math.min(164, Math.floor((screen.width / scale - 16) / 3))
    let rows = guideShelf.length
    let row = Math.min(38, Math.floor((screen.height / scale - 44) / rows))
    let height = row * rows
    let x = Math.floor((screen.width / scale - 3 * col) / 2)
    let y = Math.floor((screen.height / scale - height + 34 - 6) / 2)
    return { x: x, y: y, w: 3 * col, row: row, col: col, scale: scale, height: height }
}

// -1 outside a control, -2 back to advancements, then cards and tabs.
function guideHit(layout, mx, my) {
    let x = mx / layout.scale - layout.x, y = my / layout.scale - layout.y
    if (x < 0 || x >= layout.w) return -1
    if (y >= -29 && y < -7 && x < 24) return -2
    if (y < 0 || y >= layout.height) return -1
    let size = guideGrid(layout)
    y -= size.top
    if (y < 0) return -1
    if (x < size.side) return guideTabStart + Math.floor(y / size.tab)
    let i = 3 * Math.floor(y / size.row) + Math.floor((x - size.side) / size.col)
    return i < guideFind.cards.length ? i : -1
}

function guideSymbol(g, tile, x, y) {
    g[guideBlit](guideAtlas, x, y, tile * 16, 32, 16, 16, 224, 48)
}

function guideTooltip(event, value) {
    let width = Math.min(250, Math.floor(event.getScreen().width * 0.45))
    let lines = Client.font.split(Text.of(value), width)
    let y = event.getMouseY()
    event.getGuiGraphics()['renderTooltip(net.minecraft.client.gui.Font,java.util.List,int,int)'](
        Client.font, lines, event.getMouseX(), Math.floor(y))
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
    let x = layout.x, y = layout.y, w = layout.w
    let answer = guideFind
    let white = 0xf4f1e9, amber = 0xfbd394, tip = ''
    function text(value, left, top, color, limit) {
        let line = String(value)
        if (limit && font.width(line) > limit) line = font.plainSubstrByWidth(line, limit - 8) + '…'
        g[guideDrawString](font, line, left, top, color, false)
    }
    function lines(goal, left, center, width, color, maxLines) {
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
        if (parts.size() <= maxLines) {
            for (let i = 0; i < parts.size(); ++i) {
                g[guideDrawLine](font, parts.get(i), left, center - 4 + (2 * i + 1 - parts.size()) * 5, color, false)
            }
        } else {
            text(goal.action, left, center - 4, color, width)
            tip = goal.action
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
    if (hit === -2) { highlight(x, y - 29, 24, 22); tip = guideLabel('find.back') }
    guideSymbol(g, 1, x + 4, y - 26)
    text(answer.tabs[answer.group].name, x + 27, y - 22, white)
    let size = guideGrid(layout)
    let middle = y + Math.floor((size.top - 3) / 2), right = x + w
    g.fill(x, y, right, y + size.top - 3, 0xff283e50 | 0)
    if (answer.state) guideSymbol(g, 4, x + 6, middle - 8)
    else g.renderFakeItem(answer.icon, x + 6, middle - 8)
    let limit = w - 33
    text(answer.name, x + 28, middle - (size.top < 50 ? 15 : 19), amber, limit)
    lines(answer, x + 28, middle + 5, limit, white, size.top < 50 ? 2 : 3)
    let tile = (entry, id, active, left, top, width, height) => {
        let center = top + Math.floor((height - 1) / 2)
        if (active || hit === id) highlight(left, top, width - 2, height - 1)
        else g.fill(left, top, left + width - 2, top + height - 1, id < guideTabStart ? 0xff1b2937 | 0 : 0xff202f40 | 0)
        g.renderFakeItem(entry.icon, left + 4, center - 8)
        if (width > 26) text(entry.name, left + 23, center - 4, active ? amber : white, width - 27)
        if (hit === id) {
            if (id < guideTabStart && !(active && answer.state)) tip = entry.icon.getHoverName().getString()
            if (width === 26 || font.width(entry.name) > width - 27) tip = entry.name + (tip ? '\n' + tip : '')
        }
    }
    answer.tabs.forEach((tab, i) => tile(tab, guideTabStart + i, answer.group === i,
        x, y + size.top + Math.floor(i * size.tab), size.side, Math.floor(size.tab)))
    answer.cards.forEach((card, i) => tile(card, i, answer.index === i,
        x + size.side + Math.floor((i % 3) * size.col), y + size.top + Math.floor(Math.floor(i / 3) * size.row),
        Math.floor(size.col), Math.floor(size.row)))
    g.pose().popPose()
    if (tip) guideTooltip(event, tip)
}

function guideShow(screen, node) {
    let widget = guideVisibleWidget(screen, node)
    if (!widget) return false
    let tab = widget.getTab()
    Client.getConnection().getAdvancements().setSelectedTab(node.root().holder(), true)
    // Bounds inside Forged Paginated Advancements 0.0.2's frame, minus the pin column.
    let width = screen.width - 82 - (GuideTabs.hasPins() ? 32 : 0)
    tab.wanzi$focus(widget.getX(), widget.getY(), width, screen.height - 111)
    guideFocus = widget
    return true
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ClientChatReceivedEvent$System', event => {
    if (!event.isOverlay()) event.setMessage(GuideLinks.link(event.getMessage()))
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    if (!(event.getScreen() instanceof GuideScreen)) return
    guideFind = null
    guideSubject = guideTarget()
    guideFocus = null
    guideMissing = null
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Closing', event => {
    if (event.getScreen() instanceof GuideScreen) {
        guideFind = null
        guideSubject = null
        guideFocus = null
        guideMissing = null
    }
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Pre', event => {
    let screen = event.getScreen()
    if (!(screen instanceof GuideScreen) || !guideFind) return
    guideDraw(event)
    event.setCanceled(true)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    if (!(event.getScreen() instanceof GuideScreen) || guideFind) return
    let g = event.getGuiGraphics()
    // Keep the button in the native title strip, clear of the tabs and pin.
    let title = GuideText.translatable('gui.advancements').getString()
    let hover = guideInsideButton(event)
    g.fill(39, 55, 41 + Client.font.width(title), 68, 0xffc6c6c6 | 0)
    g.fill(38, 53, 112, 69, hover ? 0xff42596d | 0 : 0xff26384b | 0)
    g.renderFakeItem(Item.of('spyglass'), 39, 53)
    g[guideDrawString](Client.font, guideLabel('find.open'), 57, 57, 0xfbd394, false)
    let label = guideMissing ? guideLabel('unlocated') : guideFocus ? guideFocus.getDisplay().getTitle().getString() : title
    let limit = Math.max(10, event.getScreen().width - 225)
    if (Client.font.width(label) > limit) label = Client.font.plainSubstrByWidth(label, limit - 8) + '…'
    g[guideDrawString](Client.font, label, 117, 57, guideFocus ? 0x105052 : 0x404040, false)
    if (hover) guideTooltip(event, guideAction('find.hint'))
    if (guideMissing && event.getMouseX() >= 117 && event.getMouseX() < 117 + Client.font.width(label)
            && event.getMouseY() >= 53 && event.getMouseY() < 69) guideTooltip(event, guideMissing)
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

function guideInsideButton(event) {
    return event.getMouseX() >= 38 && event.getMouseX() < 112 && event.getMouseY() >= 53 && event.getMouseY() < 69
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre', event => {
    let screen = event.getScreen()
    if (event.getButton() !== 0) {
        if (screen instanceof GuideScreen && guideFind) event.setCanceled(true)
        return
    }
    if (screen instanceof GuideChat) {
        let style = Client.gui.getChat().getClickedComponentStyleAt(event.getMouseX(), event.getMouseY())
        let details = GuideLinks.details(style)
        if (!details) return
        event.setCanceled(true)
        let handler = Client.getConnection().getAdvancements()
        let node = GuideLinks.find(style, handler.getTree())
        Client.setScreen(new GuideScreen(handler))
        // Other players can announce nodes the server hasn't sent to this client.
        if (Client.screen instanceof GuideScreen && !guideShow(Client.screen, node)) guideMissing = details
        return
    }
    if (!(screen instanceof GuideScreen)) return
    if (!guideFind) {
        guideMissing = null
        if (!guideInsideButton(event)) { guideFocus = null; return }
        if (guideSubject) guideFindSelect(guideSubject.group, guideSubject.index)
        else guideFindSelect(0, 0)
    } else {
        let hit = guideHit(guideLayout(screen), event.getMouseX(), event.getMouseY())
        if (hit === -2) guideFind = null
        else if (hit >= guideTabStart) guideFindSelect(hit - guideTabStart, 0)
        else if (hit >= 0) guideFindSelect(guideFind.group, hit)
    }
    event.setCanceled(true)
})

// Backspace retraces the view, while Escape and the advancement key keep their native behavior.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$KeyPressed$Pre', event => {
    if (!(event.getScreen() instanceof GuideScreen) || !guideFind || event.getKeyCode() !== 259) return
    guideFind = null
    event.setCanceled(true)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseScrolled$Pre', event => {
    if (!(event.getScreen() instanceof GuideScreen)) return
    if (!guideFind) { guideFocus = null; guideMissing = null; return }
    event.setCanceled(true)
    let delta = event.getScrollDeltaY()
    let next = guideFind.group + (delta < 0 ? 1 : -1)
    if (delta && next >= 0 && next < guideShelf.length) guideFindSelect(next, 0)
})

// A drag can follow the press that opened the tree in the same mouse poll.
// The next press in the tree clears guideFocus before the user starts panning.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseDragged$Pre', event => {
    if (event.getScreen() instanceof GuideScreen && (guideFind || guideFocus)) event.setCanceled(true)
})
