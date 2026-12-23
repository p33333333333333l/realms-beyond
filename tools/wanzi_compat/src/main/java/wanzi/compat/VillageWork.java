package wanzi.compat;

import io.github.profetgit.countryroads.compat.ReTerraForged;
import java.util.function.Supplier;

public record VillageWork(Supplier<?> delegate) implements Supplier<Object> {
    @Override
    public Object get() {
        return ReTerraForged.asStructureGeneration(delegate);
    }
}
