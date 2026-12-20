// REI exposes ImageButton.sprites. Match the vanilla widget, not the first image button (e.g. Curios).
const RecipeUpdateListener = Java.loadClass('net.minecraft.client.gui.screens.recipebook.RecipeUpdateListener')
const RecipeBookComponent = Java.loadClass('net.minecraft.client.gui.screens.recipebook.RecipeBookComponent')
const ImageButton = Java.loadClass('net.minecraft.client.gui.components.ImageButton')

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Init$Post', event => {
    if (!(event.getScreen() instanceof RecipeUpdateListener)) return
    const button = event.getListenersList().find(widget =>
        widget instanceof ImageButton && RecipeBookComponent.RECIPE_BUTTON_SPRITES.equals(widget.sprites))
    if (button) event.removeListener(button)
})
