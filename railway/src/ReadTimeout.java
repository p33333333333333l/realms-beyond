package wanzi.rail;

import java.util.Collection;
import java.util.concurrent.CompletableFuture;

final class ReadTimeout {
    private int idle;

    boolean expired(Collection<? extends CompletableFuture<?>> reads) {
        if (reads.isEmpty() || reads.stream().anyMatch(CompletableFuture::isDone)) {
            idle = 0;
            return false;
        }
        return ++idle >= 2400;
    }
}
