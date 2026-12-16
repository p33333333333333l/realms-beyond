package wanzi.compat;

import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.Registries;
import net.minecraft.server.level.WorldGenRegion;
import net.minecraft.tags.BlockTags;
import net.minecraft.tags.StructureTags;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.DoorBlock;
import net.minecraft.world.level.block.state.properties.DoubleBlockHalf;
import net.minecraft.world.level.chunk.ChunkAccess;
import net.minecraft.world.level.chunk.status.ChunkStatus;

public final class VillageEntrances {
    private VillageEntrances() {}

    // Run after decoration, before lighting. Only inspect new village sections with doors.
    public static void clear(WorldGenRegion region, ChunkAccess chunk) {
        if (!chunk.hasAnyStructureReferences()) return;
        var structures = region.registryAccess().registryOrThrow(Registries.STRUCTURE);
        if (chunk.getAllReferences().keySet().stream().noneMatch(s -> structures.wrapAsHolder(s).is(StructureTags.VILLAGE))) return;

        var origin = chunk.getPos();
        for (int i = 0; i < chunk.getSections().length; i++) {
            var section = chunk.getSection(i);
            if (!section.maybeHas(s -> s.getBlock() instanceof DoorBlock)) continue;
            int bottom = chunk.getSectionYFromSectionIndex(i) << 4;
            for (int y = 0; y < 16; y++) {
                for (int z = 0; z < 16; z++) {
                    for (int x = 0; x < 16; x++) {
                        var door = section.getBlockState(x, y, z);
                        if (door.getBlock() instanceof DoorBlock && door.getValue(DoorBlock.HALF) == DoubleBlockHalf.LOWER) {
                            var pos = origin.getBlockAt(x, bottom + y, z);
                            var facing = door.getValue(DoorBlock.FACING);
                            clearStep(region, pos, facing);
                            clearStep(region, pos, facing.getOpposite());
                        }
                    }
                }
            }
        }
    }

    private static void clearStep(WorldGenRegion region, BlockPos door, Direction side) {
        var pos = door.relative(side);
        // A neighbouring chunk may already contain player builds.
        if (region.getChunk(pos).getPersistedStatus().isOrAfter(ChunkStatus.FEATURES)) return;
        if (!region.getBlockState(pos.below()).is(BlockTags.STAIRS)) return;
        for (int y = 0; y < 2; y++) {
            var target = pos.above(y);
            if (region.getBlockState(target).is(BlockTags.BASE_STONE_OVERWORLD)) {
                region.setBlock(target, Blocks.AIR.defaultBlockState(), 2);
            }
        }
    }
}
