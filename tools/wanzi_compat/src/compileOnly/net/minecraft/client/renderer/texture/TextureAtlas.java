package net.minecraft.client.renderer.texture;

import net.minecraft.resources.ResourceLocation;

public abstract class TextureAtlas extends AbstractTexture {
    public static final ResourceLocation LOCATION_PARTICLES = null;
    public abstract TextureAtlasSprite getSprite(ResourceLocation id);
}
