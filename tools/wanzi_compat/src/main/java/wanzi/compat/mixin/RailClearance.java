package wanzi.compat.mixin;

import com.infiniterailways.placement.TrackBed;
import com.infiniterailways.placement.TrackHeight;
import com.vodmordia.railwaysuntold.worldgen.integration.create.util.CreateTrackUtil;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BlockTags;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.entity.BeehiveBlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.compat.RoadCanopy;

@Mixin(value = TrackBed.class, remap = false)
abstract class RailClearance {
    @Inject(method = "clearColumn", at = @At("RETURN"))
    private static void clearPassage(ServerLevel level, BlockPos.MutableBlockPos cursor, int x, int z,
                                     int bed, int top, CallbackInfo ci) {
        var chunk = level.getChunkSource().getChunkNow(x >> 4, z >> 4);
        if (chunk == null) return;
        int ceiling = top - 1 + TrackHeight.bore();
        BlockState trunk = null;
        for (int y = bed; y <= ceiling || trunk != null; y++) {
            cursor.set(x, y, z);
            var state = chunk.getBlockState(cursor);
            if (y > ceiling && state != trunk) break;
            if (state.isAir() || state.liquid() || CreateTrackUtil.isTrackBlock(state)
                    || CreateTrackUtil.isGirderBlock(state) || state.getDestroySpeed(level, cursor) < 0) continue;
            if (y >= top + 4 && state.is(Blocks.LANTERN) && state.getValue(BlockStateProperties.HANGING)) break;
            if (y > ceiling - 2 && !state.is(BlockTags.LOGS) && !state.is(BlockTags.LEAVES)
                    && !state.is(Blocks.BEE_NEST) && !state.canBeReplaced()) continue;
            var pos = cursor.immutable();
            if (state.hasBlockEntity()) {
                if (!state.is(Blocks.BEE_NEST) || !(chunk.getBlockEntity(pos) instanceof BeehiveBlockEntity nest)) continue;
                nest.emptyAllLivingFromHive(null, state, BeehiveBlockEntity.BeeReleaseStatus.EMERGENCY);
                if (!nest.isEmpty()) continue;
            }
            if (!level.setBlock(pos, Blocks.AIR.defaultBlockState(), Block.UPDATE_CLIENTS | Block.UPDATE_KNOWN_SHAPE)) continue;
            if (state.is(Blocks.PACKED_ICE)) RoadCanopy.iceCut(level, pos);
            if (y == ceiling && state.is(BlockTags.LOGS)
                    && state.getOptionalValue(BlockStateProperties.AXIS).orElse(null) == Direction.Axis.Y) trunk = state;
        }
    }
}
