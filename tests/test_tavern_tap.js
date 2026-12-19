const assert = require('node:assert/strict')
const immune = []
const providers = new Map()
const tap = 'kaleidoscope_tavern:tap'
const classes = {
  'com.macatmovie.livingwind.api.ParticleWindApi': { registerImmune: id => immune.push(id) },
  'net.minecraft.core.BlockPos': { containing: (...xyz) => xyz.map(Math.floor) },
  'net.minecraft.core.particles.ParticleTypes': { FALLING_DRIPSTONE_WATER: 'water', FALLING_DRIPSTONE_LAVA: 'lava' },
  'net.minecraft.client.particle.DripParticle': {
    createDripstoneWaterFallParticle: factory('water'),
    createDripstoneLavaFallParticle: factory('lava')
  }
}
function factory(liquid) {
  return (...args) => ({ liquid, args, anchored: false, livingwind$setSourceAnchored(value) { this.anchored = value } })
}
global.Java = { loadClass: name => classes[name] }
global.NativeEvents = { onEvent(name, register) {
  assert.equal(name, 'net.neoforged.neoforge.client.event.RegisterParticleProvidersEvent')
  register({ registerSprite: (type, provider) => providers.set(type, provider) })
} }
require('../overrides/client/kubejs/startup_scripts/tavern_tap.js')
assert.deepEqual(immune.sort(), ['kaleidoscope_tavern:lava_tap_drip', 'kaleidoscope_tavern:water_tap_drip'])
assert.deepEqual([...providers.keys()].sort(), ['lava', 'water'])
const level = { getBlock: pos => ({ id: pos.join() === '-2,64,3' ? tap : 'minecraft:air' }) }
for (const [type, create] of providers) {
  // A neighbouring dripstone and the same column below the tap stay windblown.
  for (const [x, y, anchored] of [[-1.5, 64.25, true], [-1.5, 64.02, true], [-0.5, 64.25, false], [-1.5, 63.9, false]]) {
    const args = [type, level, x, y, 3.5, 0, -0.02, 0]
    const drop = create(...args)
    assert.equal(drop.liquid, type)
    assert.deepEqual(drop.args, args)
    assert.equal(drop.anchored, anchored)
  }
}
