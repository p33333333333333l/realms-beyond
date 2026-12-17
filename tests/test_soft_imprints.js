// A reload listener lives across world changes. Only the current world's
// render data should be invalidated, including on repeated texture reloads.
const assert = require('node:assert/strict')
let current = null
let listener
global.Java = { loadClass: name => {
  if (name === 'com.nine.softimprints.core.cache.CacheAccess') return { current: () => current }
  assert.equal(name, 'net.minecraft.server.packs.resources.ResourceManagerReloadListener')
  return name
} }
global.JavaAdapter = function (type, methods) { return methods }
global.NativeEvents = { onEvent(name, register) {
  assert.equal(name, 'net.neoforged.neoforge.client.event.RegisterClientReloadListenersEvent')
  register({ registerReloadListener(value) { listener = value } })
} }
require('../overrides/client/kubejs/startup_scripts/soft_imprints.js')
listener.onResourceManagerReload() // title screen
function world() {
  const sprites = new Set([0, 7, -1])
  return { sprites, getBlockRenderCache: () => ({ clearIf(test) {
    for (const pos of sprites) if (test(pos)) sprites.delete(pos)
  } }) }
}
const first = current = world()
listener.onResourceManagerReload()
assert.equal(first.sprites.size, 0)
first.sprites.add(3)
listener.onResourceManagerReload()
assert.equal(first.sprites.size, 0)
first.sprites.add(4)
current = world()
listener.onResourceManagerReload()
assert.equal(current.sprites.size, 0)
assert.deepEqual([...first.sprites], [4])
