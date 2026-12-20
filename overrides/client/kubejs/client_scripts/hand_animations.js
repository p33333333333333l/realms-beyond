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

// Player Animator can draw the local player's model instead of first-person hands.
// Leave other players, third person and the cooking scene's own arms alone.
const CookScene = Platform.isLoaded('cinematic_cookery') ? Java.loadClass('com.example.cinematiccookery.CookScene') : null
const FirstPersonMode = Java.loadClass('dev.kosmx.playerAnim.api.firstPerson.FirstPersonMode')
if (CookScene) {
    NativeEvents.onEvent('net.neoforged.neoforge.client.event.RenderPlayerEvent$Pre', event => {
        if (CookScene.active() && event.getEntity() === Client.player && FirstPersonMode.isFirstPersonPass()) {
            event.setCanceled(true)
        }
    })
}
