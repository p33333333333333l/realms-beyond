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
    record Stop(StationNode node, StationExitInfo info, String name, boolean connected) {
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
            if (NodeGraph.isSpawnNode(node)) node = savedSpawn(node,save);
            else node = VillageNodeSource.resolveStation(w,x,z,64);
            if (node == null || NodeGraph.identity(node) != k) continue;
            StationPlacer.precomputeExitOrientation(node,w,sampler,64);
            NodeChunkIndex.addNode(node);
        }
    }

    private static StationNode savedSpawn(StationNode spawn, RouteSavedData saved) {
        var ends=new HashSet<RoutePathfinder.Waypoint>();
        for (long id:saved.getDoneStations()) {
            var other=new StationNode(0,0,(int)(id>>32),(int)id);
            var entry=saved.getAllRoutes().get(NodeGraph.hopKey(spawn,other));
            if (entry==null || !entry.result().reached() || entry.result().path().size()<2) continue;
            var path=entry.result().path();
            ends.add(path.getFirst());
            ends.add(path.getLast());
        }
        StationNode found=null;
        for (var a:ends) for (var b:ends) {
            if (a==b || a.wy()!=b.wy() || (a.wx()==b.wx())==(a.wz()==b.wz())) continue;
            double length=Math.hypot(a.wx()-b.wx(),a.wz()-b.wz());
            if (length<32 || length>192) continue;
            var platforms=Create.RAILWAYS.trackNetworks.values().stream().flatMap(g->g.getPoints(EdgePointType.STATION).stream())
                .filter(st->st.getBlockEntityDimension()==Level.OVERWORLD).toList();
            if (List.of(a,b).stream().allMatch(pt->platforms.stream().anyMatch(st->st.getBlockEntityPos().distSqr(
                    net.minecraft.core.BlockPos.containing(pt.wx(),pt.wy(),pt.wz()))<=144))) {
                var centre=new StationNode((a.wx()+b.wx())/2,(a.wz()+b.wz())/2,spawn.cellX(),spawn.cellZ());
                if (found!=null && !found.equals(centre)) return null;
                found=centre;
            }
        }
        return found!=null ? found : spawn;
    }

    static boolean matches(StationExitInfo info, GlobalStation station) {
        if (station.getBlockEntityDimension() != Level.OVERWORLD || station.assembling) return false;
        var p = station.getBlockEntityPos();
        int across = info.isNS() ? p.getX()-info.cx() : p.getZ()-info.cz();
        int along = info.isNS() ? p.getZ() : p.getX();
        return Math.abs(across)<=12 && along>=info.lowEnd() && along<=info.highEnd() && Math.abs(p.getY()-info.meanY()-1)<=3;
    }

    static boolean roundTrip(Train train, Journeys journeys, StationExitInfo destination, StationExitInfo home) {
        var platforms = train.graph.getPoints(EdgePointType.STATION).stream().filter(s -> matches(destination,s)).toList();
        if (platforms.size()<2*destination.layout().tracks().size()) return false;
        if (platforms.stream().anyMatch(s -> s.id.equals(train.currentStation))) return true;
        var target = platforms.stream().filter(s -> journeys.route(s)!=null)
            .min(Comparator.comparing(journeys::route, Journeys.ORDER)).orElse(null);
        return target!=null && Journeys.returnsTo(train.graph,target,s -> home==null ? s.id.equals(train.currentStation) : matches(home,s));
    }

    static StationExitInfo home(Train train) {
        var here = train.getCurrentStation();
        if (here==null) return null;
        for (var node:NodeChunkIndex.allNodes()) {
            var info=StationPlacer.getExitInfo(node);
            if (info!=null && info.layout()!=null && matches(info,here)) return info;
        }
        return null;
    }

    static List<Stop> stops(RouteSavedData saved, Train train) {
        var ids = saved.getDoneStations();
        var journeys = new Journeys(train);
        var stops = new ArrayList<Stop>();
        var home=home(train);
        for (var node : NodeChunkIndex.allNodes()) {
            if (!ids.contains(NodeGraph.identity(node))) continue;
            var info = StationPlacer.getExitInfo(node);
            if (info == null || info.portal() || info.layout() == null) continue;
            var platforms = Create.RAILWAYS.trackNetworks.values().stream().flatMap(g -> g.getPoints(EdgePointType.STATION).stream())
                .filter(s -> matches(info,s)).toList();
            var name=platforms.stream().map(p -> p.name).filter(n -> !n.equals("Track Station")).findFirst()
                .orElse(info.cx()+","+info.cz());
            stops.add(new Stop(node,info,name,roundTrip(train,journeys,info,home)));
        }
        return stops;
    }

    static int registered(StationExitInfo info) {
        return (int)Create.RAILWAYS.trackNetworks.values().stream().flatMap(g -> g.getPoints(EdgePointType.STATION).stream())
            .filter(s -> matches(info,s)).count();
    }

    static List<Pair> candidates(RouteSavedData saved, List<Stop> stops) {
        var options = new ArrayList<Pair>();
        for (var a : stops) for (var b : stops) {
            if (a==b || !b.connected) continue;
            var prior = saved.getAllRoutes().get(NodeGraph.hopKey(a.node,b.node));
            boolean existing = prior != null && prior.result().reached();
            if (a.connected && (!existing || !Bend.interrupted(saved,prior.result()))) continue;
            if (!existing && registered(a.info)==0) continue;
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
