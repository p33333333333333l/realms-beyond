package wanzi.rail;

import java.util.concurrent.*;

public final class Flushes {
    public static void main(String[] args) {
        var writer=new CompletableFuture<String>() {
            public String get(long timeout,TimeUnit unit) throws TimeoutException {
                if (unit.toSeconds(timeout)>8 || timeout<=0) throw new AssertionError(timeout);
                throw new TimeoutException();
            }
            public String join() {
                if (!isDone()) throw new AssertionError("unbounded wait");
                return super.join();
            }
        };
        if (Flush.manual(() -> {
            if (!Flush.await(CompletableFuture.completedFuture(42)).equals(42)) throw new AssertionError();
            Flush.await(writer);
            return true;
        })) throw new AssertionError("reported success");
        if (writer.isDone() || Flush.manual(() -> { throw new AssertionError("overlap"); })) throw new AssertionError();
        writer.complete("written");
        if (!Flush.await(writer).equals("written")) throw new AssertionError();
        var failure=new IllegalStateException();
        try {
            Flush.await(CompletableFuture.failedFuture(failure));
            throw new AssertionError();
        } catch (CompletionException e) {
            if (e.getCause()!=failure) throw e;
        }
    }
}
