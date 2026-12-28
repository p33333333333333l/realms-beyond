package wanzi.rail.mixin;

import java.util.concurrent.CompletableFuture;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wanzi.rail.Flush;

@Mixin(value=net.neoforged.neoforge.common.IOUtilities.class, remap=false)
abstract class DataWait {
    @Redirect(method="waitUntilIOWorkerComplete",at=@At(value="INVOKE",target="Ljava/util/concurrent/CompletableFuture;join()Ljava/lang/Object;"))
    private static Object wanzi$wait(CompletableFuture<?> task) {
        return Flush.await(task);
    }
}
