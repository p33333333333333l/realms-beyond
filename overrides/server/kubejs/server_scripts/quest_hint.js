const QuestStats = Java.loadClass('net.minecraft.stats.Stats')

PlayerEvents.loggedIn(event => {
    const player = event.player
    const stats = player.stats
    // A player can disconnect before the first play-time tick.
    if (stats.playTime || stats.get(QuestStats.LEAVE_GAME)) return

    player.tell(Text.gold('默认按 H 查看任务。'))
})
