package wanzi.rail.mixin;

import io.github.profetgit.countryroads.paint.Canvas;
import io.github.profetgit.countryroads.paint.PaintRules;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.rail.Survey;

@Mixin(value=PaintRules.class, remap=false)
abstract class RoadPaint {
    @Inject(method="keepsRail",at=@At("HEAD"),cancellable=true)
    private static void wanzi$keep(Canvas canvas, BlockPos pos, BlockState state, CallbackInfoReturnable<Boolean> result) {
        var original=canvas.get(pos);
        if (original!=state && (Survey.railway(original) || canvas.get(pos.above()).getBlock() instanceof com.simibubi.create.content.trains.track.TrackBlock)) result.setReturnValue(true);
    }
}
