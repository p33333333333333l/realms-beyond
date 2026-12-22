package wanzi.compat.mixin;

import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.texture.AbstractTexture;
import net.minecraft.client.renderer.texture.TextureManager;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(targets = "com.hrznstudio.emojiful.api.Emoji", remap = false)
abstract class EmojiTextures {
    // Download workers share the texture map with font atlases. Register before publishing the frame.
    @Redirect(method = "loadImage()V", at = @At(value = "INVOKE", target =
            "Lnet/minecraft/client/renderer/texture/TextureManager;register(Lnet/minecraft/resources/ResourceLocation;Lnet/minecraft/client/renderer/texture/AbstractTexture;)V"))
    private void wanzi$register(TextureManager textures, ResourceLocation id, AbstractTexture image) {
        Minecraft.getInstance().executeBlocking(() -> textures.register(id, image));
    }
}
