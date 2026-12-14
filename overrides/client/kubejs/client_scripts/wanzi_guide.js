// Reopen the pack guide without enabling the first-login tutorial toast.
const WanziGuide = Java.loadClass('earth.terrarium.heracles.client.screens.QuestTutorialScreen')
const WanziCommands = Java.loadClass('net.minecraft.commands.Commands')
let openWanziGuide = false

NativeEvents.onEvent('net.neoforged.neoforge.client.event.RegisterClientCommandsEvent', event => {
    event.dispatcher.register(WanziCommands.literal('wanzi').executes(() => {
        openWanziGuide = true
        return 1
    }))
})

// Chat closes after dispatching a command, so open the guide on the next tick.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ClientTickEvent$Post', () => {
    if (!openWanziGuide) return
    openWanziGuide = false
    Client.setScreen(new WanziGuide())
})
