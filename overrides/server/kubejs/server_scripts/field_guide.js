const Belt = Java.loadClass('io.github.profetgit.travelerslantern.server.Belt')
const GliderData = Java.loadClass('net.venturecraft.gliders.data.GliderData')
const ChestBoat = Java.loadClass('net.minecraft.world.entity.vehicle.ChestBoat')
const Dragonfly = Java.loadClass('dev.xylonity.bonsai.clockwork.common.entity.passive.DragonflyEntity')
const Revive = Java.loadClass('team.creative.playerrevive.server.PlayerReviveServer')
const ReviveMod = Java.loadClass('team.creative.playerrevive.PlayerRevive')
const FieldRules = Java.loadClass('net.minecraft.world.level.GameRules')

// Hidden criteria keep one-time hints per player and world, even across death.
function rescueHint(helper, down) {
    if (helper === down || helper.isSpectator() || !helper.isAlive() || helper.distanceToSqr(down) > 144) return
    if (helper.isAdvancementDone('wanzi:hints/rescue') || Revive.isBleeding(helper)) return
    if (ReviveMod.CONFIG.revive.teammatesOnly && !helper.isAlliedTo(down)) return
    helper.tell(Text.join(down.getName(), ' 倒地了。靠近对方，按住 ', Text.yellow(Text.keybind('key.use')), ' 施救。'))
    helper.unlockAdvancement('wanzi:hints/rescue')
}

PlayerEvents.respawned(event => {
    const player = event.player
    if (event.isEndConquered() || player.isSpectator() || player.isAdvancementDone('wanzi:hints/return')) return
    if (player.level.getGameRules().getBoolean(FieldRules.RULE_KEEPINVENTORY)) return
    player.tell(Text.join('按 ', Text.yellow(Text.keybind('key.diorama.open_map')), ' 找死亡点。留出空位，按 ',
        Text.yellow(Text.keybind('key.attack')), ' 敲自己的留存图腾取回物品。'))
    player.unlockAdvancement('wanzi:hints/return')
})

// These mods expose state rather than an equip/glide/down event. Only look
// for other players while someone is actually down, in that dimension.
PlayerEvents.tick(event => {
    const player = event.player
    if (player.tickCount % 10 || player.isSpectator()) return
    if (Revive.isBleeding(player)) {
        player.level.players.forEach(helper => rescueHint(helper, player))
        return
    }
    if (!player.isAdvancementDone('wanzi:discovery/lantern') && !Belt.get(player).isEmpty()) {
        player.unlockAdvancement('wanzi:discovery/lantern')
    }
    if (!player.isAdvancementDone('wanzi:discovery/glide') && GliderData.getIsGliding(player)) {
        player.unlockAdvancement('wanzi:discovery/glide')
    }
    const ride = player.getVehicle()
    // Includes modded chest boats and the bamboo chest raft.
    if (ride instanceof ChestBoat && !player.isAdvancementDone('wanzi:discovery/chest_boat')) {
        player.unlockAdvancement('wanzi:discovery/chest_boat')
    }
    // State 1 is flight mode. Walking off a ledge or pressing jump under a ceiling isn't a flight.
    if (ride instanceof Dragonfly && ride.getState() === 1 && !ride.onGround() &&
            !player.isAdvancementDone('wanzi:discovery/dragonfly')) {
        player.unlockAdvancement('wanzi:discovery/dragonfly')
    }
})

// Clockwork attaches the boost to the flier before spawning it, even in a crowd.
EntityEvents.spawned('clockwork:clockwork_wings_boost_projectile', event => {
    const target = event.entity.getAttachedEntityUUID()
    if (target.isEmpty()) return
    const player = event.level.getPlayerByUUID(target.get())
    if (player && player.isFallFlying() && !player.isSpectator()) {
        player.unlockAdvancement('wanzi:discovery/wings')
    }
})

ItemEvents.rightClicked('explorerscompass:explorerscompass', event => {
    if (!event.player.isCrouching() && !event.item.getItem().isBroken(event.item)) {
        event.player.unlockAdvancement('wanzi:discovery/explore')
    }
})

// Compare both ends of the transfer. Moving an existing fish between slots,
// taking back bait (slot 0) or watching another player empty the trap isn't a catch.
const FishtrapMenu = Java.loadClass('dev.uraneptus.fishermens_trap.common.blocks.container.FishtrapMenu')
const catches = new Map()
function fishCount(menu, player) {
    const fish = Ingredient.of('#c:foods/raw_fish')
    let trap = 0, bag = 0
    for (let slot = 1; slot <= 9; slot++) {
        let stack = menu.getSlot(slot).getItem()
        if (fish.test(stack)) trap += stack.getCount()
    }
    for (let i = 0; i < player.inventory.getContainerSize(); i++) {
        let item = player.inventory.getItem(i)
        if (fish.test(item)) bag += item.getCount()
    }
    return { trap: trap, bag: bag }
}
PlayerEvents.inventoryOpened(event => {
    const menu = event.inventoryContainer
    const player = event.player
    if (!(menu instanceof FishtrapMenu) || player.isAdvancementDone('wanzi:discovery/catch')) return
    catches.set(player.getStringUuid(), fishCount(menu, player))
})
PlayerEvents.inventoryClosed(event => {
    const menu = event.inventoryContainer
    if (!(menu instanceof FishtrapMenu)) return
    const player = event.player
    const before = catches.get(player.getStringUuid())
    if (!before) return
    catches.delete(player.getStringUuid())
    const after = fishCount(menu, player)
    if (after.trap < before.trap && after.bag > before.bag) player.unlockAdvancement('wanzi:discovery/catch')
})
PlayerEvents.loggedOut(event => { catches.delete(event.player.getStringUuid()) })
