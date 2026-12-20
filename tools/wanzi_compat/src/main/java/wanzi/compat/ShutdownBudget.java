package wanzi.compat;

import java.util.function.BooleanSupplier;
import net.minecraft.server.level.ServerChunkCache;

/** Let stopServer pump main-thread tasks between batches of requeued chunk unloads. */
public final class ShutdownBudget implements BooleanSupplier {
    // Match the one-millisecond shutdown tick. Start on first use, after ticket updates.
    private long start;
    private boolean started;

    @Override
    public boolean getAsBoolean() {
        long now = System.nanoTime();
        if (!started) {
            started = true;
            start = now;
        }
        return now - start < 1_000_000L;
    }

    public static void tick(ServerChunkCache chunks) {
        chunks.tick(new ShutdownBudget(), false);
        // After the deadline MinecraftServer.pollTaskInternal skips the chunk executor.
        // Allow generation and light work to finish before retrying deferred unloads.
        chunks.pollTask();
    }
}
