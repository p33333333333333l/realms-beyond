package wanzi.rail;

import java.util.concurrent.*;
import java.util.function.BooleanSupplier;

public final class Flush {
    private static final ThreadLocal<Long> deadline = new ThreadLocal<>();
    private static CompletableFuture<?> draining;
    private static long lastAttempt;

    private static final class SlowWrite extends RuntimeException {}

    public static boolean manual(BooleanSupplier save) {
        long now = System.nanoTime();
        if (deadline.get()!=null || draining!=null && !draining.isDone() || lastAttempt!=0 && now-lastAttempt<TimeUnit.SECONDS.toNanos(1)) {
            System.getLogger("wanzi_rail").log(System.Logger.Level.WARNING,"manual flush busy; retry later");
            return false;
        }
        draining = null;
        deadline.set(now+TimeUnit.SECONDS.toNanos(8));
        try {
            return save.getAsBoolean();
        } catch (SlowWrite e) {
            System.getLogger("wanzi_rail").log(System.Logger.Level.WARNING,"manual flush incomplete; write still queued, retry after I/O settles");
            return false;
        } finally {
            deadline.remove();
            lastAttempt=System.nanoTime();
        }
    }

    public static Object await(CompletableFuture<?> task) {
        var end=deadline.get();
        if (end==null || task.isDone()) return task.join();
        try {
            return task.get(end-System.nanoTime(),TimeUnit.NANOSECONDS);
        } catch (ExecutionException e) {
            throw new CompletionException(e.getCause());
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } catch (TimeoutException e) {
            if (task.isDone()) return task.join();
        }
        draining=task;
        throw new SlowWrite();
    }
}
