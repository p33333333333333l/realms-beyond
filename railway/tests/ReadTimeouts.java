package wanzi.rail;

import java.util.List;
import java.util.concurrent.CompletableFuture;

public final class ReadTimeouts {
    public static void main(String[] args) {
        var timeout = new ReadTimeout();
        var stalled = new CompletableFuture<>();
        var pending = List.of(stalled);
        for (int i=0; i<3; i++) {
            for (int tick=1; tick<2400; tick++) {
                if (timeout.expired(pending)) throw new AssertionError("early timeout");
            }
            if (i==0 && timeout.expired(List.of(stalled,CompletableFuture.completedFuture(1)))) {
                throw new AssertionError("read completed on deadline");
            }
            if (i==1 && timeout.expired(List.of())) throw new AssertionError("idle");
        }
        if (!timeout.expired(pending) || stalled.isDone()) throw new AssertionError("must defer, not cancel");
    }
}
