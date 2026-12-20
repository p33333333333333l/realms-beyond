package wanzi.compat.mixin;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

// Keep the player's book settings, learned recipes and recipe manager intact. Only skip the UI work.
@Mixin(targets = "net.minecraft.client.gui.screens.recipebook.RecipeBookComponent")
class BookPanel {
    @Inject(method = "isVisibleAccordingToBookData", at = @At("HEAD"), cancellable = true)
    private void wanzi$keepClosed(CallbackInfoReturnable<Boolean> callback) {
        callback.setReturnValue(false);
    }
}

@Mixin(targets = "net.minecraft.client.ClientRecipeBook")
class BookCollections {
    @Inject(method = "setupCollections", at = @At("HEAD"), cancellable = true)
    private void wanzi$skipCollections(CallbackInfo callback) {
        callback.cancel();
    }
}

@Mixin(targets = "net.minecraft.client.multiplayer.SessionSearchTrees")
class BookSearch {
    @Inject(method = "updateRecipes", at = @At("HEAD"), cancellable = true)
    private void wanzi$skipBookIndex(CallbackInfo callback) {
        callback.cancel();
    }
}
