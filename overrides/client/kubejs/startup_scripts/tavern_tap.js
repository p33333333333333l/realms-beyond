// Tavern 1.2.0 emits vanilla falling drops from a short-lived tap particle.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.RegisterParticleProvidersEvent', event => {
  const Wind = Java.loadClass('com.macatmovie.livingwind.api.ParticleWindApi')
  Wind.registerImmune('kaleidoscope_tavern:water_tap_drip')
  Wind.registerImmune('kaleidoscope_tavern:lava_tap_drip')

  const Types = Java.loadClass('net.minecraft.core.particles.ParticleTypes')
  const Drip = Java.loadClass('net.minecraft.client.particle.DripParticle')
  const Pos = Java.loadClass('net.minecraft.core.BlockPos')

  // Check only at creation: the drop leaves the tap block on its way down.
  const fromTap = create => (type, level, x, y, z, vx, vy, vz) => {
    const drop = create(type, level, x, y, z, vx, vy, vz)
    if (level.getBlock(Pos.containing(x, y, z)).id === 'kaleidoscope_tavern:tap') {
      drop.livingwind$setSourceAnchored(true)
    }
    return drop
  }
  event.registerSprite(Types.FALLING_DRIPSTONE_WATER, fromTap(Drip.createDripstoneWaterFallParticle))
  event.registerSprite(Types.FALLING_DRIPSTONE_LAVA, fromTap(Drip.createDripstoneLavaFallParticle))
})
