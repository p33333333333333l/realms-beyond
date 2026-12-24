package net.minecraft.client.renderer;

import net.minecraft.resources.ResourceLocation;

public abstract class RenderType {
    public static native RenderType entityCutoutNoCull(ResourceLocation texture);
    public static native RenderType entityTranslucentCull(ResourceLocation texture);
}
