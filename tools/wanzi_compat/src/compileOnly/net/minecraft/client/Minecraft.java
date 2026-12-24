package net.minecraft.client;

public abstract class Minecraft {
    public net.minecraft.client.renderer.GameRenderer gameRenderer;
    public static native Minecraft getInstance();
    public abstract net.minecraft.client.sounds.SoundManager getSoundManager();
    public abstract void executeBlocking(Runnable task);
    public net.minecraft.client.particle.ParticleEngine particleEngine;
    public abstract net.minecraft.client.renderer.texture.TextureManager getTextureManager();
}
