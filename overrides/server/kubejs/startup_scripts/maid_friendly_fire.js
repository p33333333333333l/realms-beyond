// Promaid normally permits combat across teams when PvP is enabled.
// EntityMaid registers an entity type during class initialization. Load it only after startup.
let OwnedMaid, MaidDamage

NativeEvents.onEvent('net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent', event => {
    const target = event.entity
    if (!OwnedMaid) OwnedMaid = Java.loadClass('com.github.tartaricacid.touhoulittlemaid.entity.passive.EntityMaid')
    if (!(target instanceof OwnedMaid) || !target.getOwnerUUID()) return

    // Reuse Promaid's attribution for indirect hits. UUIDs work even with both players offline.
    if (!MaidDamage) MaidDamage = Java.loadClass('com.maidsmart.combat.FriendlyFireGuard')
    const attacker = MaidDamage.maidOfDamage(event.source)
    const owner = attacker && attacker.getOwnerUUID()
    if (owner && !owner.equals(target.getOwnerUUID())) {
        event.setCanceled(true)
    }
})
