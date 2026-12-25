package wanzi.compat.mixin;

import com.simibubi.create.content.contraptions.AbstractContraptionEntity;
import net.minecraft.world.entity.Entity;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.Gangway;

@Mixin(value = AbstractContraptionEntity.class, remap = false)
abstract class CarriageFloor {
    @Inject(method = "canCollideWith", at = @At("HEAD"), cancellable = true)
    private void skipSupportedWalker(Entity entity, CallbackInfoReturnable<Boolean> result) {
        if (Gangway.supports(entity, (Entity) (Object) this)) result.setReturnValue(false);
    }
}
