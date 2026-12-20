// Two independent ideas per stage. IDs point to the real advancement, never a
// second checklist. Keep the instructions readable before the server sends a node.
const guideRoutes = [
    ['生存安家', 'red_bed', [
        ['minecraft:adventure/sleep_in_bed', '天黑后在主世界睡一觉'],
        ['wanzi:discovery/lantern', '按物品提示的键把灯笼挂在腰间'],
        ['wanzi:discovery/outbox', '从下往上放箱子、朝下的漏斗和熔炉'],
        ['wanzi:discovery/backpack', '用打包皮革做大背包，装到胸甲栏'],
        ['minecraft:adventure/trade', '和有职业的村民交易一次'],
        ['minecraft:adventure/summon_iron_golem', '铁块摆成丁字，最后放雕刻南瓜']
    ]],
    ['厨房与餐桌', 'bread', [
        ['wanzi:discovery/dough', '用石磨磨小麦，拿起面粉，加一桶水和面'],
        ['wanzi:discovery/dinner', '把菜放进餐盘，空手吃一口'],
        ['wanzi:discovery/bread_bag', '用 9 个面包合成袋装面包'],
        ['kaleidoscope_cookery:stir_fry', '热锅下菜，用锅铲炒熟，用碗盛出'],
        ['wanzi:discovery/one_filling', '蒸包子、煮饺子、煎馅饼，各吃一个'],
        ['create:foods', '用同一台注液器做巧克力包层浆果、蜂蜜苹果和甜甜卷']
    ]],
    ['建筑辅助', 'bricks', [
        ['wanzi:discovery/boardwalk', '用算盘量距离，用抹泥铲铺路，都要点木板'],
        ['wanzi:discovery/bubble_lift', '在水柱底部放灵魂沙，上方至少两格要是水源'],
        ['create:super_glue', '用强力胶粘住几个方块'],
        ['create:extendo_grip', '做个伸缩机械手'],
        ['maid_smart:mode_build', '让女仆照着蓝图把房子盖完'],
        ['maid_smart:chain_16', '潜行右键，一次拆下女仆搭的至少 16 个方块']
    ]],
    ['农田自动化', 'wheat', [
        ['minecraft:husbandry/plant_seed', '用锄头翻地，再播种'],
        ['wanzi:discovery/melons', '亲手种下南瓜和西瓜，种子从哪来都行'],
        ['kaleidoscope_cookery:scarecrow', '在田边放个稻草人保护耕地'],
        ['touhou_little_maid:maid_base/maid_farm', '给女仆农具和种子，让她种田'],
        ['create:contraption_actors', '装上动力收割机，启动移动结构'],
        ['create:portable_storage_interface', '用移动式存储接口卸下收割机里的庄稼']
    ]],
    ['林业与采脂', 'spruce_sapling', [
        ['wanzi:discovery/resin_camp', '走进针叶林里的采脂营地'],
        ['nomansland:main/tree_juice', '给云杉装上铁龙头，用炼药锅接满树脂'],
        ['wanzi:discovery/smoker', '做烟熏炉：中间放熔炉，四角放原木，其余填树脂'],
        ['create:saw_processing', '让动力锯朝上，把木料放上去加工'],
        ['maid_smart:mode_wood', '让女仆砍下一块原木'],
        ['create:deployer', '启动机械手，让它往泥土上种树苗']
    ]],
    ['养殖与渔业', 'cod', [
        ['minecraft:husbandry/breed_an_animal', '用小麦喂两头成年牛，让它们生小牛'],
        ['wanzi:discovery/catch', '把鱼栅放在河里，上格放面包，下格取鱼'],
        ['minecraft:husbandry/safely_harvest_honey', '在蜂巢下点营火，用玻璃瓶取蜜'],
        ['touhou_little_maid:maid_base/maid_feed_animal', '备好饲料，让女仆繁殖动物'],
        ['create:honey_drain', '用流体管道从蜂巢或蜂箱抽蜜'],
        ['minecraft:husbandry/bred_all_animals', '让每种动物都繁殖一次，别漏了熊猫和青蛙']
    ]],
    ['矿物采集', 'iron_pickaxe', [
        ['minecraft:story/mine_stone', '用木镐挖石头，捡起圆石'],
        ['minecraft:story/smelt_iron', '用石镐挖粗铁，烧成铁锭取出'],
        ['minecraft:story/iron_tools', '用 3 个铁锭和 2 根木棍做铁镐'],
        ['minecraft:story/mine_diamond', '带铁镐到地下深处挖钻石'],
        ['maid_smart:mode_mine', '让女仆挖到一块矿石'],
        ['minecraft:nether/obtain_ancient_debris', '带钻石镐去下界挖远古残骸']
    ]],
    ['动力生产', 'create:water_wheel', [
        ['create:andesite_alloy', '安山岩和铁粒交错摆成方形，合成安山合金'],
        ['create:water_wheel', '把水引到水车一侧，带动轮轴'],
        ['create:shifting_gears', '用大齿轮带动小齿轮，给机器提速'],
        ['create:stressometer', '戴上工程师护目镜看应力表'],
        ['create:windmill', '把帆装在风车轴承上，启动风车'],
        ['create:steam_engine', '给储罐供水、加热，用蒸汽引擎带动传动杆']
    ]],
    ['材料加工', 'create:mechanical_press', [
        ['create:andesite_casing', '拿安山合金右键点击去皮原木，做出机壳'],
        ['create:millstone', '启动石磨，从上方放入小麦磨粉'],
        ['create:mechanical_press', '在冲压机下放置物台，把铁锭压成板'],
        ['create:fan_processing', '让鼓风机的风穿过水，吹向粉碎粗铁'],
        ['create:brass', '用烈焰人加热工作盆，搅拌铜锭和锌锭做黄铜'],
        ['create:crushing_wheel', '装一对粉碎轮，让它们相向转动']
    ]],
    ['仓储管理', 'chest', [
        ['wanzi:discovery/chest_boat', '坐上带箱子的船或竹筏'],
        ['create:funnel', '用机械动力的漏斗给箱子装货或卸货'],
        ['create:chute', '叠放溜槽，把货送到下一层'],
        ['create:packager', '把打包机贴着箱子放，取货打包'],
        ['create:stock_ticker', '给仓储发报机雇个店员，再下单'],
        ['create:factory_gauge', '用工厂仪表按库存自动打包补货']
    ]],
    ['物流运输', 'create:belt_connector', [
        ['create:belt', '用传送带连接两根平行的传动杆'],
        ['create:mechanical_pump_0', '接好管道，启动动力泵'],
        ['create:water_supply', '把管口伸进水源，用泵抽水'],
        ['create:mechanical_arm', '选好进出货点，放下动力臂并接上动力'],
        ['create:frogport', '用货物蛙港从锁链物流线上取包裹'],
        ['create:arm_many_targets', '给一只动力臂设置至少 10 个出货点']
    ]],
    ['自动合成', 'crafter', [
        ['create:compacting', '在冲压机下放工作盆，把多份原料压成一件'],
        ['create:mechanical_mixer', '在工作盆上方装动力搅拌器，混合原料'],
        ['create:spout', '用注液器灌满下方的物品'],
        ['create:mechanical_crafter', '排好动力合成器，用扳手调好方向再接动力'],
        ['create:precision_mechanism', '让金板反复经过机械手，装成精密构件'],
        ['minecraft:adventure/crafters_crafting_crafters', '用合成器做另一台合成器']
    ]],
    ['世界探索', 'compass', [
        ['wanzi:discovery/tumbleweed', '在沙漠或恶地左键打碎风滚草'],
        ['wanzi:discovery/explore', '用探险者指南针选中遗迹，开始搜索'],
        ['archeological:the_archaeologist_dream', '打开考古台'],
        ['minecraft:adventure/salvage_sherd', '从可疑的沙子或沙砾里刷出陶片'],
        ['create:diving_suit', '戴潜水头盔，背上充好气的铜背罐下水'],
        ['minecraft:adventure/adventuring_time', '走遍进度要求的主世界群系']
    ]],
    ['飞行与远行', 'elytra', [
        ['wanzi:discovery/glide', '滑翔伞放进背饰槽，下落时按跳跃键开伞'],
        ['wanzi:discovery/dragonfly', '在丛林用发条齿轮修好蜻蜓，骑上后按住跳跃键'],
        ['wanzi:discovery/ticket', '坐运输船、搭火车，再飞一次：开伞、骑蜻蜓或振翅'],
        ['minecraft:nether/fast_travel', '借道下界，在主世界跨越至少 7000 格'],
        ['minecraft:end/elytra', '去末地城附近的末地船取鞘翅'],
        ['wanzi:discovery/wings', '穿上发条翼翅，滑翔半秒后再按跳跃键振翅']
    ]],
    ['铁路通勤', 'minecart', [
        ['wanzi:discovery/train', '搭一趟机械动力的火车'],
        ['create:track_0', '拿到列车轨道'],
        ['create:train', '在车站装配一列火车'],
        ['create:track_signal', '用列车信号机把线路分段'],
        ['create:conductor', '把时刻表交给司机，让火车自动跑'],
        ['create:display_board_0', '用显示链接器把到站时间送到翻牌显示器']
    ]],
    ['女仆伙伴', 'cake', [
        ['touhou_little_maid:base/craft_gohei', '合成御币'],
        ['touhou_little_maid:base/build_altar', '按图搭好女仆祭坛，用御币激活'],
        ['touhou_little_maid:base/spawn_maid', '在祭坛召唤女仆'],
        ['touhou_little_maid:base/tamed_maid', '用蛋糕驯服女仆'],
        ['touhou_little_maid:maid_base/switch_task', '打开女仆界面，切换工作模式'],
        ['touhou_little_maid:maid_base/switch_schedule', '切换女仆的日程表']
    ]],
    ['附魔与酿造', 'enchanted_book', [
        ['minecraft:story/enchant_item', '在附魔台用青金石和经验给装备附魔'],
        ['minecraft:nether/obtain_blaze_rod', '去下界要塞打烈焰人，拿到烈焰棒'],
        ['minecraft:nether/brew_potion', '给酿造台加烈焰粉，酿一瓶药水'],
        ['quark:content/apply_color_rune', '用锻造台把符文刻在物品上'],
        ['quark:content/overlevel_enchant', '用古卷让附魔突破最高等级'],
        ['minecraft:nether/all_potions', '让所有指定的药水效果同时生效']
    ]],
    ['战斗与防御', 'shield', [
        ['minecraft:story/deflect_arrow', '面对骷髅举盾，挡下一箭'],
        ['minecraft:adventure/shoot_arrow', '用弓箭射中生物'],
        ['minecraft:adventure/minecraft_trials_edition', '带上食物和盾牌，进入试炼密室'],
        ['minecraft:adventure/under_lock_and_key', '用试炼钥匙打开宝库'],
        ['minecraft:end/kill_dragon', '破坏末地水晶，击败末影龙'],
        ['wither:wither/untouchable', '远离聚落击败强化凋灵，队伍里不能有人阵亡']
    ]]
]

const GuideId = Java.loadClass('net.minecraft.resources.ResourceLocation')
const GuideScreen = Java.loadClass('de.dafuqs.paginatedadvancements.client.PaginatedAdvancementScreen')
const GuideTabs = Java.loadClass('de.dafuqs.paginatedadvancements.PaginatedAdvancementsClient')
const GuideAlert = Java.loadClass('net.minecraft.client.gui.screens.AlertScreen')
const GuideChat = Java.loadClass('net.minecraft.client.gui.screens.ChatScreen')
const GuideLinks = Java.loadClass('wanzi.compat.AdvancementLinks')
const guideDrawString = 'drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'
const guideSources = {
    wanzi: '未至之境', minecraft: '原版', create: '机械动力', kaleidoscope_cookery: '森罗厨房',
    maid_smart: '女仆任务', touhou_little_maid: '车万女仆', nomansland: '无人之地',
    archeological: '考古', quark: '夸克', wither: '强化凋灵'
}
const guideStages = ['入门', '进阶', '挑战']
let guideOpen = true
let guideRoute = null
let guideFocus = null
let guidePages = null
let guideRefresh = 0

function guideProgress(screen, tree, entry) {
    let node = tree['get(net.minecraft.resources.ResourceLocation)'](GuideId.parse(entry[0]))
    let widget = node && screen.getAdvancementWidget(node)
    let progress = widget && widget.getProgress()
    let count = progress && progress.getProgressText()
    let done = progress && progress.isDone()
    return {
        node: widget ? node : null,
        title: widget ? widget.getDisplay().getTitle().getString() : guideSources[entry[0].split(':')[0]],
        action: entry[1], done: done,
        status: done ? '已完成' : count ? count.getString() : ''
    }
}

function guideRead(screen) {
    let tree = Client.getConnection().getAdvancements().getTree()
    return guideRoutes.map(route => {
        let goals = route[2].map(entry => guideProgress(screen, tree, entry))
        return { name: route[0], icon: Item.of(route[1]), goals: goals,
            done: goals.filter(goal => goal.done).length, next: goals.find(goal => !goal.done) }
    })
}

// Use the same logical pixels for drawing and hit testing, even at high GUI scales.
function guideLayout(screen) {
    let scale = Math.min(1, screen.width / 320, screen.height / 200)
    let width = Math.min(492, Math.floor(screen.width / scale) - 16)
    let row = Math.min(40, Math.floor((screen.height / scale - 36) / 6))
    let x = Math.floor((screen.width / scale - width) / 2)
    // Center the grid and its 29px header and 4px bottom inset as one panel.
    let y = Math.floor((screen.height / scale - row * 6 + 29 - 4) / 2)
    return { x: x, y: y, w: width, row: row, col: Math.floor(width / 3), scale: scale }
}

function guideHit(layout, mx, my) {
    let x = mx / layout.scale - layout.x, y = my / layout.scale - layout.y
    if (x < 0 || x >= layout.w) return -1
    if (y >= -24 && y < -6) {
        if (x >= layout.w - 62) return -2
        if (guideRoute !== null && x < 54) return -3
    }
    if (y < 0 || y >= 6 * layout.row || y % layout.row >= layout.row - 2) return -1
    let row = Math.floor(y / layout.row)
    if (guideRoute !== null) return row
    if (x >= layout.col * 3 || x % layout.col >= layout.col - 2) return -1
    return row * 3 + Math.floor(x / layout.col)
}

function guideButton(g, x, y, width, height, hovered) {
    g.fill(x, y, x + width, y + height, hovered ? 0xFF364845 | 0 : 0xFF273336 | 0)
    g.renderOutline(x, y, width, height, hovered ? 0xFFffdc87 | 0 : 0xFF51605d | 0)
}

function guideDraw(event) {
    let screen = event.getScreen(), g = event.getGuiGraphics(), font = Client.font
    let layout = guideLayout(screen), hit = guideHit(layout, event.getMouseX(), event.getMouseY())
    let x = layout.x, y = layout.y, w = layout.w, row = layout.row, col = layout.col
    let page = guideRoute === null ? null : guidePages[guideRoute]
    function text(value, left, top, color, limit) {
        let line = String(value)
        if (limit && font.width(line) > limit) line = font.plainSubstrByWidth(line, limit - 8) + '…'
        g[guideDrawString](font, line, left, top, color, false)
    }
    let gold = 0xffdc87, white = 0xfff4dc, green = 0x8aebae, grey = 0xbbcdca
    g.fill(0, 0, screen.width, screen.height, 0xA010171c | 0)
    g.pose().pushPose()
    g.pose().scale(layout.scale, layout.scale, 1)
    g.fill(x - 6, y - 29, x + w + 6, y + row * 6 + 4, 0xFA162123 | 0)
    g.renderOutline(x - 6, y - 29, w + 12, row * 6 + 33, 0xFF9e8c66 | 0)
    guideButton(g, x + w - 62, y - 24, 62, 18, hit === -2)
    text('进度树 >', x + w - 51, y - 19, white)
    if (page) {
        guideButton(g, x, y - 24, 54, 18, hit === -3)
        text('< 分类', x + 11, y - 19, white)
        text(page.name + '   ' + page.done + '/6', x + 65, y - 19, gold)
    } else {
        text('玩法指南', x + 5, y - 19, gold)
        let next = hit >= 0 && guidePages[hit].next
        if (next) text(next.action, x + 56, y - 19, grey, w - 124)
    }
    for (let i = 0; i < (page ? 6 : guidePages.length); i++) {
        let left = page ? x : x + i % 3 * col
        let top = y + (page ? i : Math.floor(i / 3)) * row
        let center = top + Math.floor((row - 2) / 2)
        guideButton(g, left, top, page ? w : col - 2, row - 2, hit === i && (!page || page.goals[i].node !== null))
        if (!page) {
            let route = guidePages[i]
            g.renderFakeItem(route.icon, left + 5, center - 8)
            text(route.name, left + 25, center - 4, white)
            text(route.done + '/6', left + col - 24, center - 4, route.next ? grey : green)
        } else {
            let goal = page.goals[i]
            text(guideStages[Math.floor(i / 2)], x + 8, center - 4, gold)
            text(goal.action, x + 36, center - 9, white, w - 54)
            text(goal.title, x + 36, center + 1, grey, w - (goal.status ? 86 : 54))
            if (goal.status) text(goal.status, x + w - 45, center + 1, goal.done ? green : gold)
            if (goal.node) text('>', x + w - 12, center - 4, gold)
        }
    }
    g.pose().popPose()
}

function guideShow(screen, node) {
    let widget = node && screen.getAdvancementWidget(node)
    if (!widget || (widget.getDisplay().isHidden() && !(widget.getProgress() && widget.getProgress().isDone()))) return false
    let tab = widget.getTab()
    Client.getConnection().getAdvancements().setSelectedTab(node.root().holder(), true)
    // Bounds inside Forged Paginated Advancements 0.0.2's frame, minus the pin column.
    let width = screen.width - 82 - (GuideTabs.hasPins() ? 32 : 0)
    tab.wanzi$focus(widget.getX(), widget.getY(), width, screen.height - 111)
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
    guideRoute = null
    guideFocus = null
    guidePages = null
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Closing', event => {
    if (event.getScreen() instanceof GuideScreen) {
        guidePages = null
        guideFocus = null
    }
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Pre', event => {
    let screen = event.getScreen()
    if (!(screen instanceof GuideScreen) || !guideOpen) return
    if (!guidePages || Date.now() >= guideRefresh) {
        guidePages = guideRead(screen)
        guideRefresh = Date.now() + 1000
    }
    guideDraw(event)
    event.setCanceled(true)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    if (!(event.getScreen() instanceof GuideScreen) || guideOpen) return
    let g = event.getGuiGraphics()
    guideButton(g, 68, 54, 55, 14, guideInsideButton(event))
    g[guideDrawString](Client.font, '玩法指南', 77, 57, 0xffdc87, false)
    if (!guideFocus) return
    let tab = guideFocus.getTab()
    let x = 41 + tab.wanzi$left() + guideFocus.getX() + 3
    let y = 70 + tab.wanzi$top() + guideFocus.getY()
    let label = guideFocus.getDisplay().getTitle().getString()
    let limit = Math.max(10, event.getScreen().width - 238)
    if (Client.font.width(label) > limit) label = Client.font.plainSubstrByWidth(label, limit - 8) + '…'
    g[guideDrawString](Client.font, label, 129, 57, 0x105052, false)
    let pose = g.pose()
    pose.pushPose()
    pose.translate(0, 0, 250)
    g.renderOutline(x - 2, y - 2, 30, 30, 0xFF183334 | 0)
    g.renderOutline(x - 1, y - 1, 28, 28, 0xFF42f2dd | 0)
    pose.popPose()
})

function guideInsideButton(event) {
    return event.getMouseX() >= 68 && event.getMouseX() < 123 && event.getMouseY() >= 54 && event.getMouseY() < 68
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
        Client.setScreen(new GuideAlert(() => Client.setScreen(null), Text.of('进度详情'), details))
        return
    }
    if (!(screen instanceof GuideScreen)) return
    guideFocus = null
    if (!guideOpen) {
        if (!guideInsideButton(event)) return
        guideOpen = true
        guidePages = null
    } else {
        let hit = guideHit(guideLayout(screen), event.getMouseX(), event.getMouseY())
        if (hit === -2) guideOpen = false
        else if (hit === -3) guideRoute = null
        else if (hit >= 0 && guidePages) {
            if (guideRoute === null) guideRoute = hit
            else guideShow(screen, guidePages[guideRoute].goals[hit].node)
        }
    }
    event.setCanceled(true)
})

for (let action of ['MouseScrolled', 'MouseDragged']) {
    NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$' + action + '$Pre', event => {
        if (!(event.getScreen() instanceof GuideScreen)) return
        if (guideOpen) event.setCanceled(true)
        else guideFocus = null
    })
}
