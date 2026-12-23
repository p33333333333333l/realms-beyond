package wanzi.compat.mixin;

import com.infiniterailways.config.RailwayConfig;
import com.infiniterailways.graph.LineTier;
import com.infiniterailways.graph.NodeGraph;
import com.infiniterailways.graph.NodeGraph.StationNode;
import com.infiniterailways.graph.StationFootprint;
import com.infiniterailways.graph.StructureSites;
import com.infiniterailways.graph.VillageNodeSavedData;
import com.infiniterailways.graph.VillageNodeSource;
import com.infiniterailways.network.RailwaySession;
import com.infiniterailways.network.RouteNetwork;
import com.infiniterailways.network.RouteSavedData;
import com.infiniterailways.terrain.TerrainSampler;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.RailBounds;
import wanzi.compat.RailStructures;
import wanzi.compat.VillageStations;

@Mixin(value = VillageNodeSource.class, remap = false)
abstract class RailSites {
    @Shadow private static volatile VillageNodeSavedData persisted;
    private static volatile RouteSavedData savedStations;

    @Inject(method = "preload", at = @At("RETURN"))
    private static void loadStations(ServerLevel level, CallbackInfo ci) {
        savedStations = RouteNetwork.savedRoutes(level);
    }

    @Inject(method = "clearCache", at = @At("HEAD"))
    private static void forgetStations(CallbackInfo ci) {
        savedStations = null;
    }

    @Inject(method = "getStationsNear(DDILnet/minecraft/server/level/ServerLevel;Lcom/infiniterailways/terrain/TerrainSampler;Z)Ljava/util/List;", at = @At("RETURN"), cancellable = true)
    private static void protectSites(double x, double z, int radius, ServerLevel level, TerrainSampler sampler,
            boolean report, CallbackInfoReturnable<List<StationNode>> result) {
        var data = persisted;
        var saved = savedStations;
        if (!report || data == null || saved == null || !StructureSites.enabled() || RailwayConfig.COMMON.useMainLines.get()
                || !level.structureManager().shouldGenerateStructures()) return;
        int generation = RailwaySession.generation();
        int cell = RailwayConfig.COMMON.step.get() * LineTier.MAIN.config().gridScale.get();
        StructureSites.confirmNear(level, sampler, x, z, radius + 4 * cell, report);
        if (RailwaySession.ended(generation)) return;
        var villages = VillageNodeSource.confirmedBoxes(level);
        var entries = data.dimensionMap(level.dimension().location().toString());
        var sites = new ArrayList<>(StructureSites.boxes(level));
        entries.forEach((key, entry) -> {
            if (!entry.confirmed()) return;
            if (!entry.assembled()) {
                sites.add(RailBounds.villageCandidate(ChunkPos.getX(key), ChunkPos.getZ(key)));
            } else {
                sites.add(new int[]{entry.villageMinX(), entry.villageMinZ(), entry.villageMaxX(), entry.villageMaxZ()});
            }
        });
        RailStructures.includeNearby(level, (int)Math.floor(x), (int)Math.floor(z), 5 * cell, sites);
        if (RailwaySession.ended(generation)) return;
        var bounds = new RailBounds(sites, cell);
        VillageStations.protect(bounds);
        var safe = new ArrayList<StationNode>();
        var nodes = result.getReturnValue();
        for (var node : nodes) {
            long id = NodeGraph.identity(node);
            if (NodeGraph.isSpawnNode(node)) {
                var spawn = spawnStation(level, sampler, bounds, villages, node, nodes, saved, cell);
                if (spawn != null) safe.add(spawn);
                continue;
            }
            if (saved.hasStationChoice(id) || VillageNodeSource.plannedSide(id) != null) {
                safe.add(node);
                continue;
            }
            var box = VillageNodeSource.villageBox(level, node);
            var entry = entries.get(ChunkPos.asLong(node.cellX(), node.cellZ()));
            if (box == null || entry == null) continue;
            int best = -1, score = -1;
            for (int dir : entry.viableDirs()) {
                var centre = StationFootprint.coarsePlacement(box[0], box[1], box[2], box[3], dir, cell);
                if (VillageStations.overlaps(centre, villages)) continue;
                int exits = bounds.exits(centre[0], centre[1], dir % 2 == 0);
                if (exits > score) {
                    best = dir;
                    score = exits;
                }
            }
            if (best < 0) continue;
            if (VillageNodeSource.planSide(id, best)) {
                int side = best;
                level.getServer().execute(() -> saved.putStationSide(id, side));
            }
            safe.add(node);
        }
        result.setReturnValue(safe);
    }

    private static StationNode spawnStation(ServerLevel level, TerrainSampler sampler, RailBounds bounds,
            List<int[]> villages, StationNode node, List<StationNode> nodes, RouteSavedData saved, int cell) {
        int half = cell / 2;
        var routes = saved.getAllRoutes();
        for (var other : nodes) {
            if (other == node) continue;
            var route = routes.get(NodeGraph.hopKey(other, node));
            if (route == null) continue;
            int x = Math.floorDiv((int)Math.floor(route.bx()), cell) * cell + half;
            int z = Math.floorDiv((int)Math.floor(route.bz()), cell) * cell + half;
            return new StationNode(x + 0.5, z + 0.5, node.cellX(), node.cellZ());
        }
        int cx = Math.floorDiv((int)Math.floor(node.wx()), cell) * cell + half;
        int cz = Math.floorDiv((int)Math.floor(node.wz()), cell) * cell + half;
        var spawn = level.getSharedSpawnPos();
        StationNode best = null;
        double score = Double.POSITIVE_INFINITY;
        for (int x = cx - 3 * cell; x <= cx + 3 * cell; x += cell) {
            for (int z = cz - 3 * cell; z <= cz + 3 * cell; z += cell) {
                if (VillageStations.overlaps(new int[]{x, z}, villages)) continue;
                if (sampler.getOceanFloorHeight(x, z) < level.getSeaLevel() - 2 || sampler.getSurfaceHeight(x, z) > LineTier.maxStationHeight()) continue;
                int ew = Math.abs(sampler.getSurfaceHeight(x + half, z) - sampler.getSurfaceHeight(x - half, z));
                int ns = Math.abs(sampler.getSurfaceHeight(x, z + half) - sampler.getSurfaceHeight(x, z - half));
                int exits = bounds.exits(x, z, ew > ns);
                if (exits < 0) continue;
                double d = Math.hypot(x - spawn.getX(), z - spawn.getZ()) - cell * 0.5 * exits;
                if (d >= score) continue;
                best = new StationNode(x + 0.5, z + 0.5, node.cellX(), node.cellZ());
                score = d;
            }
        }
        return best;
    }
}
