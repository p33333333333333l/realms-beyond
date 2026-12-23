package wanzi.compat.mixin;

import io.github.profetgit.countryroads.compat.ReTerraForged;
import io.github.profetgit.countryroads.world.FastHeights;
import io.github.profetgit.countryroads.world.VillageOracle;
import java.util.function.Supplier;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.ModifyArg;
import org.spongepowered.asm.mixin.injection.Redirect;
import wanzi.compat.VillageWork;

@Mixin(value = VillageOracle.class, remap = false)
abstract class VillageLayout {
    // Mark only the layout pass. Keep the upstream palette lock and retry loop,
    // and leave broad structure scans on the cheap height approximation.
    @ModifyArg(method = "lambda$footprint$14", at = @At(value = "INVOKE",
        target = "Lio/github/profetgit/countryroads/world/VillageOracle;jigsaw(Ljava/util/function/Supplier;)Ljava/lang/Object;"))
    private static Supplier<?> wanzi$layout(Supplier<?> work) {
        return ReTerraForged.ruled() ? new VillageWork(work) : work;
    }

    @Redirect(method = "jigsaw", at = @At(value = "INVOKE",
        target = "Lio/github/profetgit/countryroads/world/FastHeights;with(Ljava/util/function/Supplier;)Ljava/lang/Object;"), require = 2)
    private static Object wanzi$heights(Supplier<?> work) {
        return work instanceof VillageWork ? work.get() : FastHeights.with(work);
    }
}
