package wanzi.compat.mixin;

import com.simibubi.create.content.trains.entity.Carriage;
import com.simibubi.create.content.trains.entity.CarriageContraptionEntity;
import com.simibubi.create.content.trains.entity.CarriageSyncData;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.compat.Gangway;

@Mixin(value = CarriageSyncData.class, remap = false)
abstract class CarriageSync {
    @Shadow private int ticksSince;

    @Inject(method = "approach", at = @At("HEAD"), cancellable = true)
    private void stopAtSnapshot(CarriageContraptionEntity car, Carriage part, float step, CallbackInfo callback) {
        if (ticksSince >= car.getType().updateInterval() && Gangway.matches(part)) callback.cancel();
    }
}
