const AppleSkinHud = Java.loadClass('squeek.appleskin.client.HUDOverlayHandler')
const AppleSkinFlash = Java.loadClass('com.animatedhearts.compat.AppleSkinCompat')
const Appetite = Java.loadClass('com.pz.eternalappetite.Config')

// Let AppleSkin select the edible hand, but keep its icons off the Renourished Delight slots.
NativeEvents.onEvent('squeek.appleskin.api.event.HUDOverlayEvent$HungerRestored', event => {
    event.setCanceled(true)
    const player = Client.player
    const current = player.getFoodData().getSaturationLevel()
    const food = event.foodProperties
    const overflow = Math.max(0, event.currentFoodLevel + food.nutrition() - 20)
    const gain = Math.min(Appetite.MAX.get() - current, food.saturation() + overflow * Appetite.K.get())
    const icons = Math.ceil(Math.min(20, current + Math.max(0, gain)) / 2)
    if (!icons) return

    // Reserve the next row before NeoForge lays out air bubbles and the selected item name.
    const gui = Client.gui
    const graphics = event.guiGraphics
    const y = graphics.guiHeight() - gui.rightHeight
    gui.rightHeight += 10
    const tick = gui.getGuiTicks()
    // AppleSkin's 9 px outlines overlap by one pixel and normally have a dark hunger bar beneath them.
    graphics.fill(event.x - 8 * icons - 1, y, event.x, y + 9, 0x70000000)
    AppleSkinHud.drawSaturationOverlay(0, current, player, graphics, event.x, y, 1, tick)
    if (gain > 0) {
        const alpha = AppleSkinFlash.getPreviewFlashAlpha(tick, true)
        AppleSkinHud.drawSaturationOverlay(gain, current, player, graphics, event.x, y, alpha, tick)
    }
})
