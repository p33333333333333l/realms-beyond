package wanzi.compat.mixin;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(targets = "com.vodmordia.railwaysuntold.worldgen.placement.support.BridgeSchematicPlacer", remap = false)
abstract class BridgeVariants {
    @Inject(method = "loadSchematicQuiet", at = @At("HEAD"), cancellable = true)
    private static void optionalVariant(ServerLevel level, ResourceLocation id, CallbackInfoReturnable<?> result) {
        if (id.getNamespace().equals("infiniterailways") && id.getPath().endsWith("_diag.nbt")
                && level.getServer().getResourceManager().getResource(id).isEmpty()) result.setReturnValue(null);
    }
}
