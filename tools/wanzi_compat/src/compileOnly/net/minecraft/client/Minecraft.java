package net.minecraft.client;

public abstract class Minecraft {
    public static native Minecraft getInstance();
    public abstract void executeBlocking(Runnable task);
}
