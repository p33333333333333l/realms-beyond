const GliderClient = Java.loadClass('net.venturecraft.gliders.VCGlidersClient')
const GliderOption = Java.loadClass('net.minecraft.client.OptionInstance')
const ControlsScreen = Java.loadClass('net.minecraft.client.gui.screens.options.controls.ControlsScreen')
const ControlsList = Java.loadClass('net.minecraft.client.gui.components.OptionsList')
const ControlLabel = Java.loadClass('net.minecraft.network.chat.contents.TranslatableContents')
const ControlsCycle = Java.loadClass('net.minecraft.client.gui.components.CycleButton')
const gliderKey = 'options.glider_perspective'
const gliderConfig = 'config/wanzi-glider.json'

// Gliders 1.1.8 reads this option for every POV change but never saves it.
const gliderSettings = JsonIO.read(gliderConfig)
GliderClient.autoPerspective = GliderOption.createBoolean(gliderKey,
    !gliderSettings || gliderSettings.enabled !== false,
    enabled => JsonIO.write(gliderConfig, { enabled: enabled }))

function isControlOption(widget, key) {
    if (!(widget instanceof ControlsCycle)) return false
    const label = widget.getMessage().getContents()
    if (!(label instanceof ControlLabel) || label.getKey() !== 'options.generic_value') return false
    const name = label.getArgs()[0].getContents()
    return name instanceof ControlLabel && name.getKey() === key
}

// Move the floating button into the list so both controls scroll and resize together.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    const screen = event.getScreen()
    if (!(screen instanceof ControlsScreen)) return
    const listeners = event.getListenersList()
    const list = listeners.find(widget => widget instanceof ControlsList)
    const glider = listeners.find(widget => isControlOption(widget, gliderKey))
    if (!list || !glider) return
    const rows = list.children()
    for (let i = 0; i < rows.length; i++) {
        let buttons = rows[i].children()
        if (buttons.length !== 1 || !isControlOption(buttons[0], 'satchels.options.offset')) continue
        // addSmall appends a row. Put it back at the satchel's original index.
        list['addSmall(net.minecraft.client.gui.components.AbstractWidget,net.minecraft.client.gui.components.AbstractWidget)'](buttons[0], glider)
        rows[i] = rows.pop()
        event.removeListener(glider)
        return
    }
})
