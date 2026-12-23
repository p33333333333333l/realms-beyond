NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.LivingEquipmentChangeEvent', event => {
    if (event.getSlot().name() !== 'CHEST' || event.getTo().id != 'quark:backpack') return
    const player = event.entity
    if (player.isServerPlayer()) player.unlockAdvancement('wanzi:discovery/backpack')
})

const ChestBoat = Java.loadClass('net.minecraft.world.entity.vehicle.ChestBoat')
const FieldGameEvent = Java.loadClass('net.minecraft.world.level.gameevent.GameEvent')
NativeEvents.onEvent('net.neoforged.neoforge.event.VanillaGameEvent', event => {
    const action = event.getVanillaEvent()
    if (action !== FieldGameEvent.EAT && action !== FieldGameEvent.ENTITY_MOUNT) return
    const player = event.getCause()
    if (!player || !player.isServerPlayer()) return
    if (action === FieldGameEvent.ENTITY_MOUNT) {
        if (!player.isSpectator() && player.getVehicle() instanceof ChestBoat) {
            player.unlockAdvancement('wanzi:discovery/chest_boat')
        }
        return
    }
    if (!player.getMainHandItem().isEmpty()) return
    const pos = BlockPos.containing(event.getEventPosition())
    if (player.level.getBlock(pos).id.startsWith('dinnerware:') && player.level.getBlock(pos).id.endsWith('_plate_block')) {
        player.unlockAdvancement('wanzi:discovery/dinner')
    }
})
