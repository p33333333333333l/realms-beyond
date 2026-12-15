const PackMenuScreen = Java.loadClass('dev.shadowsoffire.packmenu.ExtendedMenuScreen')
const MenuButton = Java.loadClass('dev.shadowsoffire.packmenu.buttons.JsonButton')
const OpenScreen = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$OpenScreen')
const ReloadMenu = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$Reload')
const MenuPage = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ScreenType')

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    if (!(event.getScreen() instanceof PackMenuScreen)) return

    // PackMenu reuses its widgets. Remove from the live list in reverse on each init.
    const buttons = event.getListenersList()
    let mods, supporters
    for (let i = buttons.size() - 1; i >= 0; --i) {
        // Rhino keeps the first value of a loop-local const across iterations.
        let button = buttons.get(i)
        if (!(button instanceof MenuButton)) continue
        let action = button.getAction()
        if (button.getText().key() === 'packmenu.akliz' || action instanceof ReloadMenu) {
            event.removeListener(button)
        } else if (action instanceof OpenScreen) {
            if (action.type() === MenuPage.MODS) mods = button
            if (action.type() === MenuPage.SUPPORTERS) {
                supporters = button
                event.removeListener(button)
            }
        }
    }

    // Fill the default split row without resizing custom layouts or growing on every visit.
    if (mods && supporters && mods.getY() === supporters.getY() &&
        mods.getX() + mods.getWidth() + 4 === supporters.getX()) {
        mods.setWidth(supporters.getX() + supporters.getWidth() - mods.getX())
    }
})
