// For a disposable dedicated server only. Do not ship in overrides.
let tested = false
ServerEvents.tick(event => {
    if (tested) return
    tested = true
    const server = event.server
    const level = server.overworld()
    const pos = level.getSharedSpawnPos()
    const Profile = Java.loadClass('com.mojang.authlib.GameProfile')
    const ServerPlayer = Java.loadClass('net.minecraft.server.level.ServerPlayer')
    const Info = Java.loadClass('net.minecraft.server.level.ClientInformation')
    const Fake = Java.loadClass('net.neoforged.neoforge.common.util.FakePlayer')
    const Mth = Java.loadClass('net.minecraft.util.Mth')
    const profile = name => new Profile(Mth.createInsecureUUID(), name)
    function player(name) {
        // FakePlayer supplies a connection, but cannot ride or earn these advancements.
        const p = new ServerPlayer(server, level, profile(name), Info.createDefault())
        p.connection = new Fake(level, profile('Helper')).connection
        p.setPos(pos.getX(), pos.getY(), pos.getZ())
        return p
    }
    function check(condition, label) {
        if (!condition) throw new Error('FieldGuide: ' + label)
    }

    const Trap = Java.loadClass('dev.uraneptus.fishermens_trap.common.blocks.container.FishtrapMenu')
    const Access = Java.loadClass('net.minecraft.world.inventory.ContainerLevelAccess')
    const Click = Java.loadClass('net.minecraft.world.inventory.ClickType')
    const a = player('AnglerA'), b = player('AnglerB')
    const first = new Trap(1, a.getInventory(), null)
    const box = first.container
    const open = p => new Trap(2, p.getInventory(), Access.NULL, box)
    const second = open(b)
    const caught = p => p.isAdvancementDone('wanzi:discovery/catch')
    box.setItem(0, Item.of('minecraft:bread'))
    first.clicked(0, 0, Click.PICKUP, a)
    check(!caught(a), 'bait')
    first.clicked(0, 0, Click.PICKUP, a)
    box.setItem(9, Item.of('minecraft:cod'))
    first.clicked(9, 0, Click.PICKUP, a)
    b.getInventory().add(Item.of('minecraft:cod'))
    second.clicked(37, 0, Click.PICKUP, b)
    box.setItem(9, Item.of('minecraft:cod'))
    check(first.getCarried().id == 'minecraft:cod' && caught(a) && !caught(b), 'refill and observer')
    second.clicked(9, 0, Click.QUICK_MOVE, b)
    check(box.getItem(9).isEmpty() && caught(b), 'quick move')
    const c = player('AnglerC'), full = open(c)
    for (let i = 0; i < 36; i++) c.getInventory().setItem(i, Item.of('minecraft:stone', 64))
    box.setItem(1, Item.of('minecraft:salmon'))
    full.clicked(1, 0, Click.QUICK_MOVE, c)
    check(!box.getItem(1).isEmpty() && !caught(c), 'full inventory')
    full.clicked(1, 0, Click.THROW, c)
    check(!caught(c), 'throw')

    const Hand = Java.loadClass('net.minecraft.world.InteractionHand')
    const target = Java.loadClass('net.minecraft.resources.ResourceLocation').parse('minecraft:village_plains')
    const p = player('Explorer'), stack = Item.of('explorerscompass:explorerscompass')
    const explored = who => who.isAdvancementDone('wanzi:discovery/explore')
    p.setItemInHand(Hand.MAIN_HAND, stack)
    stack.getItem().use(level, p, Hand.MAIN_HAND)
    check(!explored(p), 'opening compass')
    const search = targets => stack.getItem().searchForStructure(level, p, target, targets, p.blockPosition(), stack, false)
    search([])
    check(!explored(p), 'empty search')
    search([target])
    check(explored(p) && !explored(a), 'search started')

    const Boat = Java.loadClass('net.minecraft.world.entity.vehicle.Boat')
    const ChestBoat = Java.loadClass('net.minecraft.world.entity.vehicle.ChestBoat')
    const rider = player('Rider')
    rider.tickCount = 101
    function ride(vehicle) {
        check(rider.startRiding(vehicle, true), 'mount')
        rider.stopRiding()
        return rider.isAdvancementDone('wanzi:discovery/chest_boat')
    }
    check(!ride(new Boat(level, rider.getX(), rider.getY(), rider.getZ())), 'ordinary boat')
    check(ride(new ChestBoat(level, rider.getX(), rider.getY(), rider.getZ())), 'same-tick ride')
    console.info('FieldGuide: PASS')
})
