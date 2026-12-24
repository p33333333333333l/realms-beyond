package net.minecraft.client;

public abstract class Minecraft {
    public net.minecraft.client.renderer.GameRenderer gameRenderer;
    public static native Minecraft getInstance();
    public abstract net.minecraft.client.sounds.SoundManager getSoundManager();
    public abstract void executeBlocking(Runnable task);
}
