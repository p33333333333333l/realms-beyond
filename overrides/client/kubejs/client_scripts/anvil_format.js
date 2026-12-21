const RenameBox = Java.loadClass('fuzs.easyanvils.client.gui.components.FormattableEditBox')
const RenameGuide = Java.loadClass('fuzs.easyanvils.client.gui.components.FormattingGuideWidget')
const RenameText = Java.loadClass('net.minecraft.network.chat.Component')
const renameButton = Java.loadClass('net.minecraft.client.gui.components.Button')
    .builder(RenameText.empty(), () => Client.screen.getFocused().insertText('§'))
    .size(13, 13).build()
// Draw the glyph directly: normal text rendering interprets it as a formatting prefix.
const renameSymbol = Java.loadClass('net.minecraft.util.FormattedCharSequence')
    .codepoint(167, Java.loadClass('net.minecraft.network.chat.Style').EMPTY)

function renameControl(event) {
    const screen = event.getScreen()
    const box = screen.getFocused()
    if (!(box instanceof RenameBox) || !box.canConsumeInput()) return null
    const guide = screen.children().find(child => child instanceof RenameGuide)
    if (!guide) return null
    renameButton.setPosition(guide.getX() - 15, guide.getY() - 2)
    return renameButton
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    const button = renameControl(event)
    if (!button) return
    const g = event.getGuiGraphics(), x = event.getMouseX(), y = event.getMouseY()
    button.render(g, x, y, event.getPartialTick())
    g['drawCenteredString(net.minecraft.client.gui.Font,net.minecraft.util.FormattedCharSequence,int,int,int)'](
        Client.font, renameSymbol, button.getX() + 7, button.getY() + 2, 0xffffff)
    if (button.isHovered()) {
        g['renderTooltip(net.minecraft.client.gui.Font,net.minecraft.network.chat.Component,int,int)'](
            Client.font, RenameText.translatable('wanzi.rename.insert'), x, y)
    }
})

// Handle the button outside the screen's focus chain so typing stays in the edit box.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre', event => {
    if (event.getButton() !== 0) return
    const button = renameControl(event)
    if (button && button.mouseClicked(event.getMouseX(), event.getMouseY(), 0)) event.setCanceled(true)
})
