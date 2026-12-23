const AlternaReturnSlot = Java.loadClass('io.github.lycanlucy.alterna.registry.AlternaAttachments').RETURN_SLOT
const ReturningTrident = Java.loadClass('net.minecraft.world.entity.projectile.ThrownTrident')
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent', event => {
    if (event.entity instanceof ReturningTrident && !event.level.isClientSide()) {
        event.entity.removeData(AlternaReturnSlot)
    }
})
