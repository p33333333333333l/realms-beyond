// Unlike inventory changes, these events identify the wearer and the diner.
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.LivingEquipmentChangeEvent', event => {
    if (event.getSlot().name() !== 'CHEST' || event.getTo().id != 'quark:backpack') return
    const player = event.entity
    if (player.isServerPlayer()) player.unlockAdvancement('wanzi:discovery/backpack')
})

// Dinnerware emits EAT at the plate itself, after a successful bite. Opening
// the menu, putting down an apple and eating from your hand don't count.
const FieldGameEvent = Java.loadClass('net.minecraft.world.level.gameevent.GameEvent')
NativeEvents.onEvent('net.neoforged.neoforge.event.VanillaGameEvent', event => {
    if (event.getVanillaEvent() !== FieldGameEvent.EAT) return
    const player = event.getCause()
    if (!player || !player.isServerPlayer() || !player.getMainHandItem().isEmpty()) return
    const pos = BlockPos.containing(event.getEventPosition())
    if (player.level.getBlock(pos).id.startsWith('dinnerware:') && player.level.getBlock(pos).id.endsWith('_plate_block')) {
        player.unlockAdvancement('wanzi:discovery/dinner')
    }
})
