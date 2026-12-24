package net.minecraft.client.renderer.texture;

import net.minecraft.resources.ResourceLocation;

public abstract class TextureManager {
    public abstract void register(ResourceLocation id, AbstractTexture image);
    public abstract AbstractTexture getTexture(ResourceLocation id);
}
