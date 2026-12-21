const RenameBox = Java.loadClass('fuzs.easyanvils.client.gui.components.FormattableEditBox')
const RenameGuide = Java.loadClass('fuzs.easyanvils.client.gui.components.FormattingGuideWidget')
const RenameText = Java.loadClass('net.minecraft.network.chat.Component')
// Draw the glyph directly: normal text rendering interprets it as a formatting prefix.
const renameSymbol = Java.loadClass('net.minecraft.util.FormattedCharSequence')
    .codepoint(167, Java.loadClass('net.minecraft.network.chat.Style').EMPTY)

function renameControl(event) {
    const screen = event.getScreen()
    const box = screen.getFocused()
    if (!(box instanceof RenameBox) || !box.canConsumeInput()) return null
    const guide = screen.children().find(child => child instanceof RenameGuide)
    if (!guide) return null
    const x = guide.getX() - 15, y = guide.getY() - 2
    const dx = event.getMouseX() - x, dy = event.getMouseY() - y
    return { box, x, y, hovered: dx >= 0 && dx < 13 && dy >= 0 && dy < 13 }
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    const button = renameControl(event)
    if (!button) return
    const g = event.getGuiGraphics(), x = button.x, y = button.y
    g.fill(x, y, x + 13, y + 13, button.hovered ? 0xff505a82 | 0 : 0xff555555 | 0)
    g['drawString(net.minecraft.client.gui.Font,net.minecraft.util.FormattedCharSequence,int,int,int,boolean)'](
        Client.font, renameSymbol, x + 4, y + 2, 0xffffff, false)
    if (button.hovered) {
        const tip = RenameText.translatable('wanzi.rename.insert')
        g['renderTooltip(net.minecraft.client.gui.Font,java.util.List,int,int)'](
            Client.font, Client.font.split(tip, 140), event.getMouseX(), event.getMouseY())
    }
})

// Consume the click before the screen can move focus away from the edit box.
NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre', event => {
    if (event.getButton() !== 0) return
    const button = renameControl(event)
    if (!button || !button.hovered) return
    event.setCanceled(true)
    button.box.insertText('§')
})
