package wanzi.compat;

import net.minecraft.server.MinecraftServer;

/** Keep Promaid's own scan batches on the server thread, one per tick. */
public final class BlueprintWarmup {
    // Only the server thread may consume the startup queue, not an AI callback.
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
        else server.execute(batch); // Preserve ordinary rescans after startup.
    }

    public static boolean finishOnRead() {
        // Reads between batches must bypass both the 3 s throttle and the scan budget.
        var current = CURRENT.get();
        if (current == null || current.pending == null) return false;
        reset();
        return true;
    }
}
