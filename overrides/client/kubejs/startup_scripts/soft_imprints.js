// Soft Imprints 2.8.0 caches atlas sprites by block position. Drop them after
// the renderer has retired the old meshes, keeping the imprint maps intact.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.RegisterClientReloadListenersEvent', event => {
  const Listener = Java.loadClass('net.minecraft.server.packs.resources.ResourceManagerReloadListener')
  const CacheAccess = Java.loadClass('com.nine.softimprints.core.cache.CacheAccess')
  event.registerReloadListener(new JavaAdapter(Listener, {
    onResourceManagerReload() {
      const data = CacheAccess.current()
      if (data) data.getBlockRenderCache().clearIf(() => true)
    }
  }))
})
