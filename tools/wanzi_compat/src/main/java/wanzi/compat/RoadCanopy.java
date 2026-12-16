package wanzi.compat;

import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceKey;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BlockTags;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;

public final class RoadCanopy {
    private static final ResourceKey<Block> ICICLES = ResourceKey.create(
            Registries.BLOCK, ResourceLocation.fromNamespaceAndPath("nomansland", "icicles"));

    private RoadCanopy() {}

    // Country Roads suppresses shape updates during bulk clearing. Keep its flags and
    // RoadColumns.own scope, and only remove decorations attached to the lost canopy.
    public static boolean setBlock(ServerLevel level, BlockPos pos, BlockState state, int flags) {
        if (!state.isAir()) return level.setBlock(pos, state, flags);
        var old = level.getBlockState(pos);
        boolean changed = level.setBlock(pos, state, flags);
        if (changed && (old.is(BlockTags.LEAVES) || old.is(BlockTags.LOGS)) && level.getBlockState(pos).isAir()) {
            clearAttached(level, pos, Direction.UP);
            clearAttached(level, pos, Direction.DOWN);
        }
        return changed;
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
