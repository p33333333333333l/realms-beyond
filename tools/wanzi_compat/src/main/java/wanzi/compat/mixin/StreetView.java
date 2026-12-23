package wanzi.compat.mixin;

import io.github.profetgit.countryroads.world.StreetBands;
import it.unimi.dsi.fastutil.longs.LongOpenHashSet;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Invoker;

@Mixin(value = StreetBands.class, remap = false)
public interface StreetView {
    @Invoker("<init>")
    static StreetBands create(LongOpenHashSet columns, LongOpenHashSet paint) {
        throw new AssertionError();
    }
}
