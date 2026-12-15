const WeaponKind = Java.loadClass('com.craisinlord.fightclub.combat.WeaponKind')
const CombatConfig = Java.loadClass('com.craisinlord.fightclub.CombatConfig')
const CombatPoses = Java.loadClass('com.craisinlord.fightclub.client.CombatClientPoses')
const HumanoidArm = Java.loadClass('net.minecraft.world.entity.HumanoidArm')
const PunchyApi = Java.loadClass('punchy.api.PunchyApi')
const Consume = Java.loadClass('punchy.client.state.ConsumeStateMachine')

function hasCombatItem(player) {
    return WeaponKind.of(player.getMainHandItem()) !== WeaponKind.NONE ||
        WeaponKind.of(player.getOffhandItem()) !== WeaponKind.NONE
}

// Minecraft still draws the previous stack while lowering it (1.0 to <0.1,
// 0.4 per tick). Keep both hands on that renderer until the swap finishes.
let lowerTicks = 0
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ClientTickEvent$Post', () => {
    const player = Client.player
    if (!player) lowerTicks = 0
    else if (hasCombatItem(player)) lowerTicks = 3
    else if (lowerTicks > 0) lowerTicks--
})

// Inventory changes can arrive between ticks, and a pose can outlast the item.
PunchyApi.leaveHandsToMinecraft('wanzi_compat:fight_club', player =>
    CombatConfig.enabled(CombatConfig.ANIMATIONS) &&
    (lowerTicks > 0 || hasCombatItem(player) || CombatPoses.view(player, 0) != null))

// Punchy keeps a copy to finish eating or drinking. Only hide that copy,
// not the item being lowered during an ordinary hand change.
PunchyApi.heldItemLook('wanzi_compat:food', (player, leftArm, stack) => {
    if (!stack || stack.isEmpty()) return null
    const arm = leftArm ? HumanoidArm.LEFT : HumanoidArm.RIGHT
    if (stack !== Consume.getForcedRenderStack(arm)) return null
    const held = player.getMainArm() === arm ? player.getMainHandItem() : player.getOffhandItem()
    return held.getItem() === stack.getItem() ? null : PunchyApi.NO_STACK
})
