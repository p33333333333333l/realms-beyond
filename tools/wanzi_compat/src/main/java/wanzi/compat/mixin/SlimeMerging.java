package wanzi.compat.mixin;

import com.blamejared.slimyboyos.api.IAbsorber;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.monster.Slime;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(targets = "dev.gigaherz.slimemerger.Merger", remap = false)
abstract class SlimeMerging {
    // Merging discards three slimes without running SlimyBoyos' death drops.
    @Inject(method = "isValidTarget", at = @At("RETURN"), cancellable = true)
    private static void keepAbsorbedItems(Slime slime, LivingEntity other, CallbackInfoReturnable<Boolean> result) {
        if (result.getReturnValueZ() && (carrying(slime) || carrying(other))) {
            result.setReturnValue(false);
        }
    }

    private static boolean carrying(LivingEntity entity) {
        return entity instanceof IAbsorber holder && !holder.slimyboyos$getAbsorbedItem().isEmpty();
    }
}
