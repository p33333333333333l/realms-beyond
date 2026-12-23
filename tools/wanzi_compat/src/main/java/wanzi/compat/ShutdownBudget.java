package wanzi.compat;

import java.util.function.BooleanSupplier;
import net.minecraft.server.level.ServerChunkCache;

public final class ShutdownBudget implements BooleanSupplier {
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
        chunks.pollTask();
    }
}
