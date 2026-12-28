(() => {
    const app = window.bluemap
    const viewer = app.mapViewer
    let checking = false
    let refreshPending = false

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
            if (document.hidden || !map?.isLoaded || typeof version !== 'string' || !version) return
            if (version !== viewer.tileCacheHash) {
                const incremental = previous === viewer.tileCacheHash && Array.isArray(changed) && changed.length > 0
                    && changed.every(key => typeof key === 'string' && /^.+:\d+:x-?\d+z-?\d+$/.test(key))
                const delta = incremental ? new Set(changed) : null
                const layers = [map.hiresTileManager, ...map.lowresTileManager]
                for (const [level, manager] of layers.entries()) {
                    for (const [key, tile] of manager.tiles) {
                        if (delta && !delta.has(`${map.data.id}:${level}:${key}`)) continue
                        tile.unload()
                        manager.tiles.delete(key)
                        refreshPending = true
                    }
                }
                viewer.clearTileCache(version)
            } else if (!refreshPending) return

            if (refreshPending) {
                viewer.updateLoadedMapArea()
                refreshPending = false
            }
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
