package net.minecraft.server;

/** Test double: on the server thread execute() runs inline, tick callbacks do not. */
public final class MinecraftServer {
    public Runnable tick;

    public void addTickable(Runnable task) { tick = task; }
    public void execute(Runnable task) { task.run(); }
}
