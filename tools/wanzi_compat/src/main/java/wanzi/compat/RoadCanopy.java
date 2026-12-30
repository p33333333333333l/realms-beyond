package wanzi.compat;

import io.github.profetgit.countryroads.world.RoadColumns;
import java.util.HashSet;
import java.util.Set;
import java.util.WeakHashMap;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BlockTags;
import net.minecraft.world.level.biome.Biomes;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.tick.ServerTickEvent;

@EventBusSubscriber(modid = "wanzi_compat")
public final class RoadCanopy {
    private static final WeakHashMap<ServerLevel, Set<BlockPos>> ICE_CUTS = new WeakHashMap<>();
    private static final ResourceKey<Block> ICICLES = ResourceKey.create(
            Registries.BLOCK, ResourceLocation.fromNamespaceAndPath("nomansland", "icicles"));

    private RoadCanopy() {}

    public static boolean setBlock(ServerLevel level, BlockPos pos, BlockState state, int flags) {
        if (!state.isAir()) return level.setBlock(pos, state, flags);
        var old = level.getBlockState(pos);
        boolean changed = level.setBlock(pos, state, flags);
        if (changed && old.is(Blocks.PACKED_ICE)) iceCut(level, pos);
        if (changed && (old.is(BlockTags.LEAVES) || old.is(BlockTags.LOGS)) && level.getBlockState(pos).isAir()) {
            clearAttached(level, pos, Direction.UP);
            clearAttached(level, pos, Direction.DOWN);
        }
        return changed;
    }

    public static void iceCut(ServerLevel level, BlockPos pos) {
        var chunk = level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4);
        if (chunk == null || !chunk.getBlockState(pos).isAir()
                || !chunk.getNoiseBiome(pos.getX() >> 2, pos.getY() >> 2, pos.getZ() >> 2).is(Biomes.ICE_SPIKES)) return;
        ICE_CUTS.computeIfAbsent(level, key -> new HashSet<>()).add(pos.immutable());
        clearAttached(level, pos, Direction.UP);
        clearAttached(level, pos, Direction.DOWN);
    }

    private static IceSpike.Cell cell(ServerLevel level, BlockPos pos) {
        var chunk = level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4);
        if (chunk == null) return IceSpike.Cell.SUPPORT;
        var state = chunk.getBlockState(pos);
        if (state.is(Blocks.PACKED_ICE)) return IceSpike.Cell.ICE;
        if (state.isAir() || state.is(Blocks.SNOW) || state.is(ICICLES)) return IceSpike.Cell.EMPTY;
        return IceSpike.Cell.SUPPORT;
    }

    @SubscribeEvent
    public static void clearIce(ServerTickEvent.Post event) {
        if (ICE_CUTS.isEmpty()) return;
        for (var level : event.getServer().getAllLevels()) {
            var cuts = ICE_CUTS.remove(level);
            if (cuts == null) continue;
            var detached = IceSpike.detached(cuts, p -> cell(level, p));
            RoadColumns.own(() -> {
                for (var pos : detached) {
                    if (level.setBlock(pos, Blocks.AIR.defaultBlockState(), Block.UPDATE_CLIENTS | Block.UPDATE_KNOWN_SHAPE)) {
                        clearAttached(level, pos, Direction.UP);
                        clearAttached(level, pos, Direction.DOWN);
                    }
                }
            });
        }
    }

    private static void clearAttached(ServerLevel level, BlockPos support, Direction side) {
        var pos = support.relative(side);
        var state = level.getBlockState(pos);
        if ((side == Direction.UP && state.is(Blocks.SNOW)) ||
                (state.is(ICICLES) && state.getValue(BlockStateProperties.VERTICAL_DIRECTION) == side)) {
            level.setBlock(pos, Blocks.AIR.defaultBlockState(), Block.UPDATE_CLIENTS | Block.UPDATE_KNOWN_SHAPE);
        }
    }
}
