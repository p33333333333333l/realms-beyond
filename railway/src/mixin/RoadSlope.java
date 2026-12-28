package wanzi.rail.mixin;

import io.github.profetgit.countryroads.paint.Canvas;
import io.github.profetgit.countryroads.paint.RoadPainter;
import net.minecraft.core.BlockPos;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.rail.Survey;

@Mixin(value=RoadPainter.class, remap=false)
abstract class RoadSlope {
    @Shadow @Final private Canvas chunk;

    @Inject(method="cutSlope",at=@At("HEAD"),cancellable=true)
    private void wanzi$avoidBridge(int x, int z, int top, float distance, int ground, float roadY, CallbackInfo ci) {
        var pos=new BlockPos.MutableBlockPos();
        for (int y=ground+2;y>=top;y--) {
            if (Survey.railway(chunk.get(pos.set(x,y,z)))) {
                ci.cancel();
                return;
            }
        }
    }
}
