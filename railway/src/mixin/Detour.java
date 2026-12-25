package wanzi.rail.mixin;

import com.infiniterailways.terrain.OccupancyIndex;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.rail.Survey;

@Mixin(value = OccupancyIndex.class, remap = false)
abstract class Detour {
    @Inject(method = "inForeignThroat", at = @At("HEAD"), cancellable = true)
    private static void avoid(long cell, int x, int z, int u, int v, CallbackInfoReturnable<Boolean> result) {
        if (Survey.blocked(x, z, u, v)) result.setReturnValue(true);
    }

    @Inject(method = "dualCompatible", at = @At("HEAD"), cancellable = true)
    private static void avoidUnbuilt(int x, int z, int y, CallbackInfoReturnable<Boolean> result) {
        if (Survey.closed(x,z)) result.setReturnValue(false);
    }

    @Inject(method = "isDualPoint", at = @At("HEAD"), cancellable = true)
    private static void predict(int x, int z, int y, CallbackInfoReturnable<Boolean> result) {
        if (Survey.predicting()) result.setReturnValue(true);
    }
}
