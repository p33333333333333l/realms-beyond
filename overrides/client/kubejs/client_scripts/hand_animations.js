const InteractionHand = Java.loadClass('net.minecraft.world.InteractionHand')
const HitType = Java.loadClass('net.minecraft.world.phys.HitResult$Type')
const HumanoidArm = Java.loadClass('net.minecraft.world.entity.HumanoidArm')
const WeaponKind = Java.loadClass('com.craisinlord.fightclub.combat.WeaponKind')
const CombatConfig = Java.loadClass('com.craisinlord.fightclub.CombatConfig')
const PunchyConfig = Java.loadClass('punchy.config.PunchyConfig')
const PunchyApi = Java.loadClass('punchy.api.PunchyApi')
const Consume = Java.loadClass('punchy.client.state.ConsumeStateMachine')

// Punchy animates the interaction itself. Fight Club also draws a jab for the
// vanilla swing that follows a successful block or entity interaction.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.InputEvent$InteractionKeyMappingTriggered', event => {
    if (!event.isUseItem() || event.getHand() !== InteractionHand.MAIN_HAND) return
    const player = Client.player
    const hit = Client.hitResult
    if (!player || !hit || hit.getType() === HitType.MISS || !Client.options.getCameraType().isFirstPerson()) return
    if (WeaponKind.of(player.getMainHandItem()) !== WeaponKind.SPEAR || !CombatConfig.enabled(CombatConfig.ANIMATIONS)) return
    if (!PunchyConfig.isModEnabled() || PunchyConfig.isHandBlacklisted(player, event.getHand())) return
    event.setSwingHand(false)
})

// Punchy keeps a copy to finish eating or drinking. Only hide that copy,
// not the item being lowered during an ordinary hand change.
PunchyApi.heldItemLook('wanzi_compat:food', (player, leftArm, stack) => {
    if (!stack || stack.isEmpty()) return null
    const arm = leftArm ? HumanoidArm.LEFT : HumanoidArm.RIGHT
    if (stack !== Consume.getForcedRenderStack(arm)) return null
    const held = player.getMainArm() === arm ? player.getMainHandItem() : player.getOffhandItem()
    return held.getItem() === stack.getItem() ? null : PunchyApi.NO_STACK
})
