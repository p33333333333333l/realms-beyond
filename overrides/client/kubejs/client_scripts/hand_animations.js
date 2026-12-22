const InteractionHand = Java.loadClass('net.minecraft.world.InteractionHand')
const HumanoidArm = Java.loadClass('net.minecraft.world.entity.HumanoidArm')
const PunchyApi = Java.loadClass('punchy.api.PunchyApi')
const Consume = Java.loadClass('punchy.client.state.ConsumeStateMachine')

// Eternal Nether draws the blocking cutlass itself, but not the other hand.
PunchyApi.leaveHandsToMinecraft('wanzi_compat:cutlass', (player, mainHand) =>
    player.isBlocking() &&
    player.getUsedItemHand() === (mainHand ? InteractionHand.MAIN_HAND : InteractionHand.OFF_HAND) &&
    player.getUseItem().id === 'eternalnether:cutlass')

// Fight Club still draws the main-hand recovery dip after its two-hand pose ends.
const CombatConfig = Java.loadClass('com.craisinlord.fightclub.CombatConfig')
const WeaponKind = Java.loadClass('com.craisinlord.fightclub.combat.WeaponKind')
PunchyApi.leaveHandsToMinecraft('wanzi_compat:fight_club_recovery', (player, mainHand) => {
    if (!mainHand) return false
    const stack = player.getMainHandItem()
    if (!player.getCooldowns().isOnCooldown(stack.getItem())) return false
    const kind = WeaponKind.of(stack)
    return (kind === WeaponKind.MACE || kind === WeaponKind.LONGSWORD || kind === WeaponKind.DAGGER) &&
        CombatConfig.enabled(CombatConfig.ANIMATIONS) && CombatConfig.enabled(CombatConfig.PUNCHY_SPECIAL_POSES)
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

// Punchy only translates titles without spaces. Fix the active entries after packs
// merge, then refresh the cached labels without changing any animation or key.
const ToolTuning = Java.loadClass('punchy.client.render.ToolTuning')
const TriggerableKeybinds = Java.loadClass('punchy.client.state.TriggerableKeybinds')
PunchyApi.onReload('wanzi_compat:map_title', () => {
    let changed = false
    for (const action of ToolTuning.getAllCustomAnimations()) {
        if (String(action.id) !== 'HyperPunchy:map_look' || String(action.title) !== 'Look at map') continue
        action.title = 'punchy.action.look_at_map'
        changed = true
    }
    if (changed) TriggerableKeybinds.reload()
})
