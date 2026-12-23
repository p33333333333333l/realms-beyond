const PackMenuScreen = Java.loadClass('dev.shadowsoffire.packmenu.ExtendedMenuScreen')
const MenuButton = Java.loadClass('dev.shadowsoffire.packmenu.buttons.JsonButton')
const OpenScreen = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$OpenScreen')
const ReloadMenu = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ButtonAction$Reload')
const MenuPage = Java.loadClass('dev.shadowsoffire.packmenu.buttons.ScreenType')
const MenuOptionsScreen = Java.loadClass('net.minecraft.client.gui.screens.options.OptionsScreen')
const MenuSodium = Platform.isLoaded('sodium') ? Java.loadClass('net.caffeinemc.mods.sodium.client.SodiumClientMod') : null

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    const screen = event.getScreen()
    if (MenuSodium && (screen instanceof PackMenuScreen || screen instanceof MenuOptionsScreen)) {
        const notices = MenuSodium.options().notifications
        notices.hasClearedDonationButton = true
        notices.hasSeenDonationPrompt = true
    }
    if (!(screen instanceof PackMenuScreen)) return

    const buttons = event.getListenersList()
    let mods, supporters
    for (let i = buttons.size() - 1; i >= 0; --i) {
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

    if (mods && supporters && mods.getY() === supporters.getY() &&
        mods.getX() + mods.getWidth() + 4 === supporters.getX()) {
        mods.setWidth(supporters.getX() + supporters.getWidth() - mods.getX())
    }
})
