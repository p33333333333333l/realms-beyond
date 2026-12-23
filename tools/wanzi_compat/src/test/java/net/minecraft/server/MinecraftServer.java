package net.minecraft.server;

public final class MinecraftServer {
    public Runnable tick;

    public void addTickable(Runnable task) { tick = task; }
    public void execute(Runnable task) { task.run(); }
}
