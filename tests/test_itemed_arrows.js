// Simulate renderer registration and verify the opt-out and fallback paths.
const assert = require('node:assert/strict')
const registry = {}
const world = {}
let shaders = true
let source = 'file/itemed arrows.zip'
let depth = 0
let broken = false
const drawn = []
const item = name => ({ getDefaultInstance: () => ({ name, set(key, contents) { this.color = contents.color } }) })
const pose = { pushPose() { depth++ }, popPose() { depth-- }, mulPose() {}, scale() {} }
class Renderer {
  getTextureLocation(entity) { return entity }
  render() { drawn.push('fallback') }
}
const axis = { rotationDegrees: degrees => degrees }
const api = {
  EntityType: { ARROW: 'normal', SPECTRAL_ARROW: 'gold' },
  TippableArrowRenderer: Renderer, SpectralArrowRenderer: Renderer,
  Items: { ARROW: item('normal'), SPECTRAL_ARROW: item('gold'), TIPPED_ARROW: item('tipped') },
  ItemDisplayContext: {}, OverlayTexture: {}, Axis: { YP: axis, ZP: axis },
  IrisApi: { getInstance: () => ({ isShaderPackInUse: () => shaders }) },
  PotionContents: class { constructor(potion, color) { this.color = color } }, DataComponents: {},
  Optional: { empty() {}, of: value => value }, Integer: { valueOf: Number }, List: { of: () => [] },
}
const ctx = {
  getResourceManager: () => ({ getResource: () => ({ isPresent: () => !!source, sourcePackId: () => source, get() { return this } }) }),
  getItemRenderer: () => ({ renderStatic(stack, context, light, overlay, transform, buffers, level) {
    assert.equal(level, world)
    if (broken) throw Error('test draw failure')
    drawn.push(stack.color !== undefined ? [stack.name, stack.color] : stack.name)
  } }),
}
global.Java = { loadClass: name => api[name.split('.').pop()] }
global.JavaAdapter = function(Base, methods) { return methods }
global.ClientEvents = { entityRendererRegistry: callback => callback({ register: (type, factory) => { registry[type] = factory(ctx) } }) }
require('../overrides/client/kubejs/startup_scripts/itemed_arrows.js')
function draw(type, color = -1) {
  const entity = { getColor: () => color, getViewYRot: () => 0, getViewXRot: () => 0, shakeTime: 0, level: world, getId: () => 1 }
  registry[type].render(entity, 0, 1, pose, {}, 0)
  assert.equal(depth, 0)
  assert.equal(drawn.length, 1)
  return drawn.pop()
}
assert.equal(draw('normal'), 'normal')
assert.equal(draw('gold'), 'gold')
assert.deepEqual(draw('normal', 42), ['tipped', 42])
assert.deepEqual(draw('normal', -13374465), ['tipped', -13374465])
assert.deepEqual(draw('normal', 5), ['tipped', 5])
assert.equal(draw('normal'), 'normal')
shaders = false
assert.equal(draw('gold'), 'fallback')
shaders = true
for (source of ['vanilla', 'file/custom.zip', null]) assert.equal(draw('normal'), 'fallback')
source = 'file/itemed arrows.zip'
assert.equal(draw('normal'), 'normal')
broken = true
const warnings = []
console.warn = message => warnings.push(message)
assert.equal(draw('gold'), 'fallback')
broken = false
assert.equal(draw('gold'), 'fallback')
assert.equal(warnings.length, 1)
assert.equal(draw('normal'), 'normal')
