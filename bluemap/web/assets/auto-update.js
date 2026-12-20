// BlueMap 5.7 caches both terrain and empty tiles, even while markers update.
(() => {
    const app = window.bluemap
    const viewer = app.mapViewer
    let checking = false

    async function check() {
        if (checking || document.hidden) return
        checking = true
        try {
            const response = await fetch(`assets/tile-updates.json?${Date.now()}`, {
                cache: 'no-store', signal: AbortSignal.timeout(15000)
            })
            if (!response.ok) throw new Error(`HTTP ${response.status}`)
            const { version, previous, changed } = await response.json()
            const map = viewer.map
            if (document.hidden || !map?.isLoaded || !version || version === viewer.tileCacheHash) return

            // After a missed revision we cannot rely on the last delta alone.
            const delta = previous === viewer.tileCacheHash && changed ? new Set(changed) : null
            viewer.clearTileCache(version)
            const layers = [map.hiresTileManager, ...map.lowresTileManager]
            let refresh = false
            for (const [level, manager] of layers.entries()) {
                for (const [key, tile] of manager.tiles) {
                    if (delta && !delta.has(`${map.data.id}:${level}:${key}`)) continue
                    tile.unload()
                    manager.tiles.delete(key)
                    refresh = true
                }
            }
            if (refresh) viewer.updateLoadedMapArea()
            if (app.settings.useCookies) app.saveUserSetting('tileCacheHash', version)
        } catch (error) {
            console.warn('BlueMap tile update failed; will retry', error)
        } finally {
            checking = false
        }
    }

    document.addEventListener('visibilitychange', check)
    viewer.events.addEventListener('bluemapMapChanged', check)
    setInterval(check, 30000)
    check()
})()
