package wanzi.compat.mixin;

import com.vodmordia.railwaysuntold.worldgen.namegen.StationNameGenerator;
import java.util.Set;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.StationTitle;

@Mixin(value = StationNameGenerator.class, remap = false)
abstract class StationNames {
    @Shadow @Final private Set<String> usedNames;

    @Inject(method = "generateName", at = @At("HEAD"), cancellable = true)
    private void nameStation(ServerLevel level, BlockPos pos, RandomSource random, CallbackInfoReturnable<String> result) {
        String biome = level.getBiome(pos).unwrapKey().map(key -> key.location().getPath()).orElse("");
        String title = StationTitle.pick(biome, random.nextInt(), usedNames);
        usedNames.add(title);
        ((StationNameGenerator)(Object)this).setDirty();
        result.setReturnValue(title);
    }
}
