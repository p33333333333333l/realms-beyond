PlayerEvents.loggedIn(event => {
    const player = event.player
    if (player.getStats().getPlayTime() !== 0) return
    // A disconnect before the first tick can leave play time at zero.
    if (player.persistentData.getBoolean('wanziStarterHouse')) return
    player.give('turnkey_factory:starter_house')
    player.persistentData.putBoolean('wanziStarterHouse', true)
})
