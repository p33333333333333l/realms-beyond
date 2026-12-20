// Unlike inventory changes, these events identify the wearer and the diner.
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
    // ENTITY_MOUNT fires after the rider has actually been added, even on a short ride.
    if (action === FieldGameEvent.ENTITY_MOUNT) {
        if (!player.isSpectator() && player.getVehicle() instanceof ChestBoat) {
            player.unlockAdvancement('wanzi:discovery/chest_boat')
        }
        return
    }
    // Dinnerware emits EAT at the plate itself, after a successful bite. Opening
    // the menu, putting down an apple and eating from your hand don't count.
    if (!player.getMainHandItem().isEmpty()) return
    const pos = BlockPos.containing(event.getEventPosition())
    if (player.level.getBlock(pos).id.startsWith('dinnerware:') && player.level.getBlock(pos).id.endsWith('_plate_block')) {
        player.unlockAdvancement('wanzi:discovery/dinner')
    }
})
