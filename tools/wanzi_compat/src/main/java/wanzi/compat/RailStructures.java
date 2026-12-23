package wanzi.compat;

import java.util.HashSet;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import java.util.function.BiPredicate;
import net.minecraft.core.registries.Registries;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.Tag;
import net.minecraft.nbt.visitors.CollectFields;
import net.minecraft.nbt.visitors.FieldSelector;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.levelgen.GenerationStep;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.level.levelgen.structure.Structure;
import net.minecraft.world.level.levelgen.structure.StructureStart;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.ChunkEvent;
import net.neoforged.neoforge.event.level.LevelEvent;

@EventBusSubscriber(modid = "wanzi_compat")
public final class RailStructures {
    private static final ConcurrentHashMap<Long, List<int[]>> loaded = new ConcurrentHashMap<>();

    private RailStructures() {}

    private static boolean protectColumn(Structure structure) {
        return structure.step() == GenerationStep.Decoration.SURFACE_STRUCTURES
                || structure.step() == GenerationStep.Decoration.RAW_GENERATION;
    }

    @SubscribeEvent
    public static void load(ChunkEvent.Load event) {
        if (!(event.getLevel() instanceof ServerLevel level) || level != level.getServer().overworld()) return;
        var chunk = event.getChunk();
        var sites = chunk.getAllStarts().values().stream().filter(StructureStart::isValid)
                .filter(start -> protectColumn(start.getStructure()))
                .map(StructureStart::getBoundingBox)
                .map(b -> new int[]{b.minX(), b.minZ(), b.maxX(), b.maxZ()}).toList();
        if (!sites.isEmpty()) loaded.put(chunk.getPos().toLong(), sites);
    }

    @SubscribeEvent
    public static void unload(ChunkEvent.Unload event) {
        if (event.getLevel() instanceof ServerLevel level && level == level.getServer().overworld()) {
            loaded.remove(event.getChunk().getPos().toLong());
        }
    }

    @SubscribeEvent
    public static void close(LevelEvent.Unload event) {
        if (event.getLevel() instanceof ServerLevel level && level == level.getServer().overworld()) loaded.clear();
    }

    public static void includeNearby(ServerLevel level, int cx, int cz, int radius, List<int[]> sites) {
        var scanner = level.getChunkSource().chunkMap.chunkScanner();
        var registry = level.registryAccess().registryOrThrow(Registries.STRUCTURE);
        var selector = new FieldSelector("structures", CompoundTag.TYPE, "starts");
        for (int x = (cx - radius) >> 4; x <= (cx + radius) >> 4; x++) {
            for (int z = (cz - radius) >> 4; z <= (cz + radius) >> 4; z++) {
                var fields = new CollectFields(selector);
                scanner.scanChunk(new ChunkPos(x, z), fields).join();
                if (!(fields.getResult() instanceof CompoundTag data)) continue;
                var starts = data.getCompound("structures").getCompound("starts");
                for (var key : starts.getAllKeys()) {
                    var structure = registry.get(ResourceLocation.tryParse(key));
                    if (structure == null) continue;
                    var children = starts.getCompound(key).getList("Children", Tag.TAG_COMPOUND);
                    for (int i = 0; i < children.size(); i++) {
                        var b = children.getCompound(i).getIntArray("BB");
                        if (b.length == 6 && (protectColumn(structure) || b[4] >= level.getSeaLevel())) {
                            sites.add(new int[]{b[0], b[2], b[3], b[5]});
                        }
                    }
                }
            }
        }
        loaded.values().forEach(sites::addAll);
    }

    public static boolean intersects(ServerLevel level, int minX, int minZ, int maxX, int maxZ, BiPredicate<BoundingBox, Boolean> hit) {
        var seen = new HashSet<StructureStart>();
        for (int x = minX >> 4; x <= maxX >> 4; x++) {
            for (int z = minZ >> 4; z <= maxZ >> 4; z++) {
                for (var start : level.structureManager().startsForStructure(new ChunkPos(x, z), s -> true)) {
                    if (!seen.add(start)) continue;
                    for (var piece : start.getPieces()) {
                        var box = piece.getBoundingBox();
                        if (box.intersects(minX, minZ, maxX, maxZ) && hit.test(box, protectColumn(start.getStructure()))) {
                            System.getLogger("wanzi_compat").log(System.Logger.Level.WARNING,
                                    "Skipped railway construction near structure piece {0}", box);
                            return true;
                        }
                    }
                }
            }
        }
        return false;
    }
}
