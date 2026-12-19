const HumanoidArm = Java.loadClass('net.minecraft.world.entity.HumanoidArm')
const PunchyApi = Java.loadClass('punchy.api.PunchyApi')
const Consume = Java.loadClass('punchy.client.state.ConsumeStateMachine')

// Fight Club 1.1.2 handles special poses itself; leave ordinary swings to Punchy.
// Punchy keeps a copy to finish eating or drinking. Only hide that copy,
// not the item being lowered during an ordinary hand change.
PunchyApi.heldItemLook('wanzi_compat:food', (player, leftArm, stack) => {
    if (!stack || stack.isEmpty()) return null
    const arm = leftArm ? HumanoidArm.LEFT : HumanoidArm.RIGHT
    if (stack !== Consume.getForcedRenderStack(arm)) return null
    const held = player.getMainArm() === arm ? player.getMainHandItem() : player.getOffhandItem()
    return held.getItem() === stack.getItem() ? null : PunchyApi.NO_STACK
})
