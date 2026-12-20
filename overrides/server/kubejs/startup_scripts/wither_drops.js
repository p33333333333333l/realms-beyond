// The advancement runs as the killer, before the item enters the world.
// Only LivingDropsEvent identifies which star actually belongs to this Wither.
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.LivingDropsEvent', event => {
    const boss = event.entity
    if (boss.type != 'minecraft:wither') return
    const drops = event.getDrops()
    const isStar = drop => drop.getItem().id == 'minecraft:nether_star'
    if (boss.getTags().contains('wanzi_wrath_extra')) {
        drops.removeIf(isStar)
        return
    }
    if (!boss.getTags().contains('Bedrock') || !event.isRecentlyHit()) return

    let star = null
    const iterator = drops.iterator()
    // Rhino reuses the loop scope and rejects a second lexical declaration.
    let candidate = null
    while (iterator.hasNext()) {
        candidate = iterator.next()
        if (!isStar(candidate)) continue
        if (star || candidate.getItem().getCount() != 1) return
        star = candidate
    }
    if (!star) return
    const server = boss.server
    // KubeJS EntityMixin remaps getStringUUID to getStringUuid for Rhino.
    const uuid = star.getStringUuid()
    server.scheduleInTicks(1, () => {
        if (!star.isAlive() || !isStar(star) || star.getItem().getCount() != 1) return
        server.runCommandSilent(`execute as ${uuid} at @s run function wither:nether_star/main {star:"${uuid}"}`)
    })
})

// The loop stops when no reward entities are loaded. Resume their saved scores,
// never replay main (which would create a second reward).
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent', event => {
    if (!event.loadedFromDisk() || event.level.isClientSide()) return
    const entity = event.entity
    if ((entity.type == 'minecraft:marker' && entity.getTags().contains('wanzi_wrath_xp')) ||
            (entity.type == 'minecraft:item_display' && entity.getTags().contains('wanzi_wrath_display'))) {
        entity.server.runCommandSilent('schedule function wither:nether_star/tick 1t replace')
    }
})
