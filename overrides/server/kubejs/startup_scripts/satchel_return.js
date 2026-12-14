// Satchels 1.2.0 skips the End return when keepInventory is off. Curios owns the bag itself.
const SatchelData = Java.loadClass('net.vercte.satchels.content.satchel.SatchelData')
const InventoryRules = Java.loadClass('net.minecraft.world.level.GameRules')
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerEvent$Clone', event => {
    if (event.isWasDeath() || event.original.level.getGameRules().getBoolean(InventoryRules.RULE_KEEPINVENTORY)) return
    SatchelData.get(event.entity).copyFrom(SatchelData.get(event.original))
})
