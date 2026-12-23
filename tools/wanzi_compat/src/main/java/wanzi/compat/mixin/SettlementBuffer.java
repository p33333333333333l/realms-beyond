package wanzi.compat.mixin;

import java.util.HashMap;
import net.minecraft.core.RegistryAccess;
import net.minecraft.core.registries.Registries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.TagKey;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.StructureManager;
import net.minecraft.world.level.chunk.ChunkAccess;
import net.minecraft.world.level.chunk.ChunkGenerator;
import net.minecraft.world.level.chunk.ChunkGeneratorStructureState;
import net.minecraft.world.level.chunk.status.ChunkStatus;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraft.world.level.levelgen.structure.StructureStart;
import net.minecraft.world.level.levelgen.structure.TemplateStructurePiece;
import net.minecraft.world.level.levelgen.structure.placement.RandomSpreadStructurePlacement;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplateManager;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(value = ChunkGenerator.class, remap = false)
abstract class SettlementBuffer {
    @Unique private static final ResourceLocation WANZI_BRIDGE = ResourceLocation.fromNamespaceAndPath("abridged", "bridge");
    @Unique private static final TagKey<Structure> WANZI_HOMES = TagKey.create(Registries.STRUCTURE,
            ResourceLocation.fromNamespaceAndPath("wanzi_compat", "settlements"));
    @Unique private static final TagKey<Structure> WANZI_RAIDERS = TagKey.create(Registries.STRUCTURE,
            ResourceLocation.fromNamespaceAndPath("wanzi_compat", "raider_sites"));

    // All rolls for this chunk are final, but no references, terrain or blocks have been written yet.
    @Inject(method = "createStructures", at = @At("TAIL"))
    private void wanzi$separateSites(RegistryAccess access, ChunkGeneratorStructureState state,
                                     StructureManager manager, ChunkAccess chunk, StructureTemplateManager templates,
                                     CallbackInfo ci) {
        var starts = chunk.getAllStarts();
        if (starts.isEmpty()) return;
        var registry = access.registryOrThrow(Registries.STRUCTURE);
        HashMap<Structure, StructureStart> kept = null;
        for (var start : starts.values()) {
            if (!start.isValid()) continue;
            var structure = registry.wrapAsHolder(start.getStructure());
            if (!structure.is(WANZI_RAIDERS)
                    && !(structure.is(WANZI_BRIDGE) && wanzi$raiderBridge(start, templates))) continue;
            if (wanzi$nearHome(access, state, chunk, templates, start.getBoundingBox().inflatedBy(32))) {
                if (kept == null) kept = new HashMap<>(starts);
                kept.remove(start.getStructure());
            }
        }
        if (kept != null) chunk.setAllStarts(kept);
    }

    // Abridged uses a single structure ID for both ordinary bridges and occupied ones.
    @Unique
    private static boolean wanzi$raiderBridge(StructureStart start, StructureTemplateManager templates) {
        for (var piece : start.getPieces()) {
            if (!(piece instanceof TemplateStructurePiece bridge)) continue;
            for (String part : new String[]{"base", "edge"}) {
                var id = ResourceLocation.fromNamespaceAndPath("abridged", "pillager_infested/" + part);
                if (templates.get(id).orElse(null) == bridge.template()) return true;
            }
        }
        return false;
    }

    @Unique
    private boolean wanzi$nearHome(RegistryAccess access, ChunkGeneratorStructureState state, ChunkAccess chunk,
                                   StructureTemplateManager templates, BoundingBox buffer) {
        var generator = (ChunkGenerator) (Object) this;
        // Vanilla references a start up to eight chunks away. Search placement cells, not loaded chunks.
        int reach = ChunkStatus.MAX_STRUCTURE_DISTANCE;
        int minX = (buffer.minX() >> 4) - reach, maxX = (buffer.maxX() >> 4) + reach;
        int minZ = (buffer.minZ() >> 4) - reach, maxZ = (buffer.maxZ() >> 4) + reach;
        long seed = state.getLevelSeed();
        for (var home : access.registryOrThrow(Registries.STRUCTURE).getTagOrEmpty(WANZI_HOMES)) {
            var structure = home.value();
            for (var placement : state.getPlacementsForStructure(home)) {
                if (!(placement instanceof RandomSpreadStructurePlacement spread)) continue;
                int step = spread.spacing();
                for (int x = Math.floorDiv(minX, step) * step; x <= maxX; x += step) {
                    for (int z = Math.floorDiv(minZ, step) * step; z <= maxZ; z += step) {
                        ChunkPos pos = spread.getPotentialStructureChunk(seed, x, z);
                        if (pos.x < minX || pos.x > maxX || pos.z < minZ || pos.z > maxZ) continue;
                        if (!spread.isStructureChunk(state, pos.x, pos.z)) continue;
                        // Use the actual winner in this chunk. Elsewhere reserve every viable residential
                        // variant of a mixed set. Assemble pieces only; never request a neighbouring chunk.
                        var candidate = pos.equals(chunk.getPos()) ? chunk.getStartForStructure(structure)
                                : structure.generate(access, generator, generator.getBiomeSource(), state.randomState(),
                                        templates, seed, pos, 0, chunk, structure.biomes()::contains);
                        if (candidate != null && candidate.isValid() && buffer.intersects(candidate.getBoundingBox()))
                            return true;
                    }
                }
            }
        }
        return false;
    }
}
