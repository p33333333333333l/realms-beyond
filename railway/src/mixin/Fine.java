package wanzi.rail.mixin;

import com.infiniterailways.terrain.RoutePathfinder;
import it.unimi.dsi.fastutil.longs.LongOpenHashSet;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.rail.Survey;

@Mixin(value = RoutePathfinder.class, remap = false)
abstract class Fine {
    @Inject(method = "fineZoneCells", at = @At("RETURN"))
    private static void fine(CallbackInfoReturnable<LongOpenHashSet[]> result) {
        Survey.refine(result.getReturnValue());
    }
}
