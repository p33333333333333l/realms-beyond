package wanzi.compat;

import net.minecraft.server.level.WorldGenRegion;
import net.minecraft.world.level.StructureManager;
import net.minecraft.world.level.levelgen.feature.FeaturePlaceContext;

public final class ArenaTrees {
    private ArenaTrees() {
    }

    public static StructureManager forPlacement(StructureManager manager, FeaturePlaceContext<?> context) {
        // A generation worker must not wait for the server to load a chunk during shutdown.
        return context.level() instanceof WorldGenRegion region ? manager.forWorldGenRegion(region) : manager;
    }
}
