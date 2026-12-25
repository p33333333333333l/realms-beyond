package wanzi.rail.mixin;

import java.util.function.Predicate;
import net.minecraft.core.BlockPos;
import net.minecraft.world.phys.Vec3;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.rail.Link;
import wanzi.rail.Post;

@Mixin(targets = "com.infiniterailways.placement.SignalPostLayout", remap = false)
abstract class SignalMount {
    @Inject(method = "choose", at = @At("RETURN"), cancellable = true)
    private static void wanzi$retry(Vec3 point, int y, Vec3 along, int sign, int distance, boolean semaphore, int top, int topOffset, int tunnelHeight, int wireHeight, Predicate<BlockPos> anchor, Predicate<Object> usable, CallbackInfoReturnable<Object> result) {
        if (result.getReturnValue() != null || semaphore || top != 1 || !Link.buildingNear(BlockPos.containing(point))) return;
        var layout = Post.nearby(point,y,along,sign,anchor,usable);
        if (layout != null) result.setReturnValue(layout);
    }
}
