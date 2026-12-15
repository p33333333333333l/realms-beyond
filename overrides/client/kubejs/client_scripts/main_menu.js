const PackMenuScreen = Java.loadClass('dev.shadowsoffire.packmenu.ExtendedMenuScreen')
const MenuButton = Java.loadClass('dev.shadowsoffire.packmenu.buttons.JsonButton')
const OpenScreen = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$OpenScreen')
const ReloadMenu = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$Reload')
const MenuPage = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ScreenType')
const MenuOptionsScreen = Java.loadClass('net.minecraft.client.gui.screens.options.OptionsScreen')
const MenuSodium = Platform.isLoaded('sodium') ? Java.loadClass('net.caffeinemc.mods.sodium.client.SodiumClientMod') : null

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    const screen = event.getScreen()
    // Sodium resets these flags on first launch and checks them before video screen init.
    // Quick Play can skip the title screen, so also handle Options from the pause menu.
    if (MenuSodium && (screen instanceof PackMenuScreen || screen instanceof MenuOptionsScreen)) {
        const notices = MenuSodium.options().notifications
        notices.hasClearedDonationButton = true
        notices.hasSeenDonationPrompt = true
    }
    if (!(screen instanceof PackMenuScreen)) return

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
