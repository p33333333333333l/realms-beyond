// Alterna 1.3.1 stores the selected hotbar index even for offhand throws.
// Its default (-1) lets Inventory.add find a free slot and retry when full.
const AlternaReturnSlot = Java.loadClass('io.github.lycanlucy.alterna.registry.AlternaAttachments').RETURN_SLOT
const ReturningTrident = Java.loadClass('net.minecraft.world.entity.projectile.ThrownTrident')
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.EntityJoinLevelEvent', event => {
    if (event.entity instanceof ReturningTrident && !event.level.isClientSide()) {
        event.entity.removeData(AlternaReturnSlot)
    }
})
