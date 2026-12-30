package wanzi.compat.mixin;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BlockTags;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.chunk.LevelChunk;
import net.minecraft.world.level.levelgen.GenerationStep;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.RoadCanopy;

@Mixin(targets = "com.vodmordia.railwaysuntold.util.block.ChunkSafeBlockAccess", remap = false)
abstract class RailClearing {
    @Inject(method = "setBlockWithBoundaryChecks", at = @At("HEAD"), cancellable = true)
    private static void keepBuilding(ServerLevel level, LevelChunk chunk, int x, int z, BlockPos pos,
                                     BlockState replacement, boolean dirty, CallbackInfoReturnable<Boolean> result) {
        if (chunk.hasAnyStructureReferences() && !chunk.getBlockState(pos).isAir() && insideBuilding(level, chunk, pos)) {
            result.setReturnValue(false);
        }
    }

    @Redirect(method = "setBlockWithBoundaryChecks", at = @At(value = "INVOKE", target =
            "Lnet/minecraft/server/level/ServerLevel;setBlock(Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/state/BlockState;I)Z"))
    private static boolean clearIce(ServerLevel level, BlockPos pos, BlockState replacement, int flags) {
        boolean ice = replacement.isAir() && level.getBlockState(pos).is(Blocks.PACKED_ICE);
        boolean changed = level.setBlock(pos, replacement, flags);
        if (changed && ice) RoadCanopy.iceCut(level, pos);
        return changed;
    }

    @Inject(method = "clearContainerContents", at = @At("HEAD"), cancellable = true)
    private static void keepContents(ServerLevel level, BlockPos pos, CallbackInfo ci) {
        var chunk = level.getChunkSource().getChunkNow(pos.getX() >> 4, pos.getZ() >> 4);
        if (chunk != null && chunk.getBlockState(pos).hasBlockEntity() && insideBuilding(level, chunk, pos)) ci.cancel();
    }

    private static boolean insideBuilding(ServerLevel level, LevelChunk chunk, BlockPos pos) {
        for (var ref : chunk.getAllReferences().entrySet()) {
            if (ref.getKey().step() != GenerationStep.Decoration.SURFACE_STRUCTURES) continue;
            for (long key : ref.getValue()) {
                var origin = level.getChunkSource().getChunkNow(ChunkPos.getX(key), ChunkPos.getZ(key));
                if (origin == null) {
                    var state = chunk.getBlockState(pos);
                    if (state.hasBlockEntity() || !(state.is(BlockTags.DIRT) || state.is(BlockTags.LEAVES)
                            || state.is(BlockTags.BASE_STONE_OVERWORLD) || state.canBeReplaced())) return true;
                    continue;
                }
                var start = origin.getStartForStructure(ref.getKey());
                if (start != null && start.isValid() && start.getBoundingBox().isInside(pos)) {
                    for (var piece : start.getPieces()) {
                        if (piece.getBoundingBox().isInside(pos)) return true;
                    }
                }
            }
        }
        return false;
    }
}
