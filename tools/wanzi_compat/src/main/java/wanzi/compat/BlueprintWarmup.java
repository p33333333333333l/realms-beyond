package wanzi.compat;

import net.minecraft.server.MinecraftServer;

public final class BlueprintWarmup {
    private static final ThreadLocal<BlueprintWarmup> CURRENT = new ThreadLocal<>();
    private Runnable pending;

    private BlueprintWarmup(Runnable first) {
        pending = first;
    }

    public static void reset() {
        CURRENT.remove();
    }

    public static void start(MinecraftServer server, Runnable first) {
        var warmup = new BlueprintWarmup(first);
        CURRENT.set(warmup);
        server.addTickable(warmup::tick);
    }

    private void tick() {
        if (CURRENT.get() != this) return;
        Runnable batch = pending;
        pending = null;
        try {
            batch.run();
        } finally {
            if (pending == null && CURRENT.get() == this) reset();
        }
    }

    public static void next(MinecraftServer server, Runnable batch) {
        var current = CURRENT.get();
        if (current != null) current.pending = batch;
        else server.execute(batch);
    }

    public static boolean finishOnRead() {
        var current = CURRENT.get();
        if (current == null || current.pending == null) return false;
        reset();
        return true;
    }
}
