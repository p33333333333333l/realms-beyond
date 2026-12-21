package wanzi.compat.mixin;

import net.minecraft.core.BlockPos;
import net.minecraft.server.MinecraftServer;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.StructureTags;
import net.minecraft.world.level.biome.Climate;
import net.minecraft.world.level.storage.ServerLevelData;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

@Mixin(value = MinecraftServer.class, remap = false)
abstract class VillageSpawn {
    // Change only the starting chunk. Vanilla still checks the surface and places the bonus chest.
    @Redirect(method = "setInitialSpawn", at = @At(value = "INVOKE",
            target = "Lnet/minecraft/world/level/biome/Climate$Sampler;findSpawnPosition()Lnet/minecraft/core/BlockPos;"))
    private static BlockPos wanzi$villageSpawn(Climate.Sampler sampler, ServerLevel level,
                                              ServerLevelData data, boolean bonusChest, boolean debug) {
        BlockPos origin = sampler.findSpawnPosition();
        if (!level.structureManager().shouldGenerateStructures()) return origin;

        // Bound the search in placement rings, even for worlds with no village biomes.
        BlockPos village = level.findNearestMapStructure(StructureTags.VILLAGE, origin, 6, false);
        return village != null ? village : origin;
    }
}
