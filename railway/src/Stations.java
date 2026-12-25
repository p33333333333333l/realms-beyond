package wanzi.rail;

import com.infiniterailways.graph.*;
import com.infiniterailways.graph.NodeGraph.StationNode;
import com.infiniterailways.network.*;
import com.infiniterailways.placement.*;
import com.infiniterailways.placement.StationPlacer.StationExitInfo;
import com.infiniterailways.terrain.*;
import com.simibubi.create.Create;
import com.simibubi.create.content.trains.entity.Train;

import com.simibubi.create.content.trains.graph.EdgePointType;
import com.simibubi.create.content.trains.station.GlobalStation;
import java.util.*;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.Level;

final class Stations {
    record End(int x, int y, int z, int dir, int scale) {
        boolean matches(RoutePathfinder.Waypoint pt) {
            return x==pt.wx() && z==pt.wz() && y==pt.wy();
        }
    }
    record Stop(StationNode node, StationExitInfo info, String name, boolean connected, boolean complete) {
        End end(boolean high) {
            int at = high ? info.highEnd() : info.lowEnd();
            int dir = (high ? 0 : 4) + (info.isNS() ? 2 : 0);
            return new End(info.isNS() ? info.cx() : at,info.meanY()+1,info.isNS() ? at : info.cz(),dir,info.scale());
        }
    }
    record Pair(Stop from, Stop to, End a, End b) {
        long key() { return NodeGraph.hopKey(from.node,to.node); }
        double distance() { return Math.hypot(a.x-b.x,a.z-b.z); }
        RoutePathfinder.Result plan(TerrainSampler sampler) {
            return RoutePathfinder.route(a.x,a.z,b.x,b.z,a.y,b.y,Math.floorDiv(a.x,64*a.scale),Math.floorDiv(a.z,64*a.scale),a.scale,
                Math.floorDiv(b.x,64*b.scale),Math.floorDiv(b.z,64*b.scale),b.scale,a.dir,(b.dir+4)%8,LineTier.MAIN,sampler,
                (a.x+b.x)/2,(a.z+b.z)/2,6000,null,null,.7);
        }
    }

    static void restore(ServerLevel w, RouteSavedData save) {
        VillageNodeSource.preload(w);
        VillageNodeSource.preloadSides(save.getStationSides());
        StationCatalog.preload(save);
        StationPlacer.preloadScales(save);
        StationPlacer.preloadAxes(save);
        var sampler = new TerrainSampler(w,RouteNetwork.HEIGHT_CACHE);
        var spawn = w.getSharedSpawnPos();
        for (long k : save.getDoneStations()) {
            int x = (int)(k>>32), z = (int)k;
            var node = new StationNode(spawn.getX()+.5,spawn.getZ()+.5,x,z);
            if (!NodeGraph.isSpawnNode(node)) node = VillageNodeSource.resolveStation(w,x,z,64);
            if (node == null || NodeGraph.identity(node) != k) continue;
            StationPlacer.precomputeExitOrientation(node,w,sampler,64);
            NodeChunkIndex.addNode(node);
        }
    }

    static boolean matches(StationExitInfo info, GlobalStation station) {
        if (station.getBlockEntityDimension() != Level.OVERWORLD || station.assembling) return false;
        var p = station.getBlockEntityPos();
        int across = info.isNS() ? p.getX()-info.cx() : p.getZ()-info.cz();
        int along = info.isNS() ? p.getZ() : p.getX();
        return Math.abs(across)<=12 && along>=info.lowEnd() && along<=info.highEnd() && Math.abs(p.getY()-info.meanY()-1)<=3;
    }

    static boolean reachable(Train train, Journeys journeys, StationExitInfo info) {
        for (var station : train.graph.getPoints(EdgePointType.STATION)) {
            if (matches(info,station) && (station.id.equals(train.currentStation) || journeys.route(station) != null)) return true;
        }
        return false;
    }

    static List<Pair> candidates(RouteSavedData saved, Train train) {
        var ids = saved.getDoneStations();
        var journeys = new Journeys(train);
        var stops = new ArrayList<Stop>();
        for (var node : NodeChunkIndex.allNodes()) {
            if (!ids.contains(NodeGraph.identity(node))) continue;
            var info = StationPlacer.getExitInfo(node);
            if (info == null || info.portal() || info.layout() == null) continue;
            var platforms = Create.RAILWAYS.trackNetworks.values().stream().flatMap(g -> g.getPoints(EdgePointType.STATION).stream())
                .filter(s -> matches(info,s)).toList();
            if (platforms.isEmpty()) continue;
            stops.add(new Stop(node,info,platforms.getFirst().name,reachable(train,journeys,info),train.graph.getPoints(EdgePointType.STATION).stream().filter(s -> matches(info,s)).count()>=2*info.layout().tracks().size()));
        }
        var options = new ArrayList<Pair>();
        for (var a : stops) for (var b : stops) {
            if (a==b || (a.connected && a.complete) || !b.connected) continue;
            var prior = saved.getAllRoutes().get(NodeGraph.hopKey(a.node,b.node));
            boolean existing = prior != null && prior.result().reached();
            if (a.connected && !existing) continue;
            if (existing && prior.tier()!=LineTier.MAIN) continue;
            for (int i=0; i<2; i++) for (int j=0; j<2; j++) {
                if (a.info.openSide()==1-i || b.info.openSide()==1-j) continue;
                var pair = new Pair(a,b,a.end(i==1),b.end(j==1));
                if (existing) {
                    if (options.stream().noneMatch(o -> o.key()==pair.key())) options.add(pair);
                } else if (pair.distance() <= 6000) options.add(pair);
            }
        }
        options.sort(Comparator.comparing((Pair p) -> {
            var entry = saved.getAllRoutes().get(p.key());
            return entry==null || !entry.result().reached();
        }).thenComparingDouble(Pair::distance));
        return options;
    }
}
