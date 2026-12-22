package wanzi.compat.mixin;

import com.infiniterailways.config.RailwayConfig;
import com.infiniterailways.graph.StructureSites;
import com.infiniterailways.terrain.OccupancyIndex;
import com.infiniterailways.terrain.TerrainSampler;
import java.util.List;
import net.minecraft.core.Holder;
import net.minecraft.core.QuartPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.levelgen.structure.StructureSet;
import net.minecraft.world.level.levelgen.structure.placement.RandomSpreadStructurePlacement;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = StructureSites.class, remap = false)
abstract class RailSites {
    @Shadow private static List<Holder<StructureSet>> surfaceSets(ServerLevel level) { throw new AssertionError(); }
    @Shadow private static List<ChunkPos> candidates(ServerLevel level, RandomSpreadStructurePlacement placement,
                                                    double x, double z, int radius) { throw new AssertionError(); }

    // Direct links have no main-line corridor. Upstream would assemble every candidate
    // in the entire search disk. Charge for plausible sites without generating chunks
    // or writing guesses to the persisted cache of confirmed structures.
    @Inject(method = "confirmNear(Lnet/minecraft/server/level/ServerLevel;Lcom/infiniterailways/terrain/TerrainSampler;Lcom/infiniterailways/graph/StructureSites$Maps;DDIZ)V",
            at = @At("HEAD"), cancellable = true)
    private static void predictSites(ServerLevel level, TerrainSampler sampler, StructureSites.Maps maps,
                                     double x, double z, int radius, boolean report, CallbackInfo ci) {
        if (!StructureSites.enabled() || RailwayConfig.COMMON.useMainLines.get() || !StructureSites.nearLinesOnly()) return;
        ci.cancel();
        if (!level.structureManager().shouldGenerateStructures()) return;
        int step = RailwayConfig.COMMON.step.get();
        var source = level.getChunkSource().getGenerator().getBiomeSource();
        var climate = level.getChunkSource().randomState().sampler();
        int y = QuartPos.fromBlock(level.getSeaLevel() + 24);
        for (var holder : surfaceSets(level)) {
            var set = holder.value();
            var placement = (RandomSpreadStructurePlacement) set.placement();
            for (var pos : candidates(level, placement, x, z, radius)) {
                int cx = pos.getMiddleBlockX(), cz = pos.getMiddleBlockZ();
                var biome = source.getNoiseBiome(QuartPos.fromBlock(cx), y, QuartPos.fromBlock(cz), climate);
                if (set.structures().stream().noneMatch(e -> e.structure().value().biomes().contains(biome))) continue;
                // Include adjacent cells when a house can project across a boundary.
                for (int i = Math.floorDiv(cx - 16, step); i <= Math.floorDiv(cx + 16, step); i++) {
                    for (int j = Math.floorDiv(cz - 16, step); j <= Math.floorDiv(cz + 16, step); j++) {
                        OccupancyIndex.registerStructureCell(i, j);
                    }
                }
            }
        }
    }
}
