package wanzi.rail.mixin;

import java.util.concurrent.CompletableFuture;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wanzi.rail.Flush;

@Mixin(value=net.minecraft.world.level.chunk.storage.ChunkStorage.class, remap=false)
abstract class ChunkWait {
    @Redirect(method="flushWorker",at=@At(value="INVOKE",target="Ljava/util/concurrent/CompletableFuture;join()Ljava/lang/Object;"))
    private Object wanzi$wait(CompletableFuture<?> task) {
        return Flush.await(task);
    }
}
