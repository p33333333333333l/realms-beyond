package wanzi.rail;

import com.infiniterailways.config.RailwayConfig;
import com.infiniterailways.graph.LineTier;
import com.infiniterailways.network.*;
import com.infiniterailways.placement.*;
import com.infiniterailways.terrain.*;
import com.simibubi.create.Create;
import com.simibubi.create.content.trains.entity.Train;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.TicketType;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.entity.player.Player;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.common.NeoForge;
import net.neoforged.neoforge.event.tick.ServerTickEvent;

@Mod("wanzi_rail")
public final class Link {
    private static final org.slf4j.Logger LOG = org.slf4j.LoggerFactory.getLogger("wanzi_rail");
    private static List<RoutePathfinder.Waypoint> active = List.of();
    public static boolean buildingNear(net.minecraft.core.BlockPos rail) {
        for (var point : active) {
            if (Math.abs(point.wx()-rail.getX())<=68 && Math.abs(point.wz()-rail.getZ())<=68 && Math.abs(point.wy()-rail.getY())<7) return true;
        }
        return false;
    }
    private final UUID id;
    private final Set<Stations.Pair> attempted = new HashSet<>();
    private Set<Long> stations = Set.of();
    private Stations.Pair pair;
    private Survey survey;
    private CompletableFuture<RoutePathfinder.Result> work;
    private RoutePathfinder.Result route;
    private Refresh refresh;
    private Set<net.minecraft.world.level.ChunkPos> fixtures;

    private int idle, tries, waiting, remaining;
    private boolean ready, restored, building, stopped, interrupted;
    private long revision;
    private int nextCheck, rechecks;
    private boolean revisit = true;

    public Link() throws java.io.IOException {
        var file = Path.of("config/wanzi-rail.txt");
        id = Files.isRegularFile(file) ? UUID.fromString(Files.readString(file).trim()) : null;
        if (id != null) NeoForge.EVENT_BUS.addListener(this::tick);
    }

    private static void log(String message) {
        LOG.info("Rail service: {}", message);
    }

    private static final TicketType<ChunkPos> CAB = TicketType.create("wanzi_cab", Comparator.comparingLong(ChunkPos::toLong), 20);

    private static final int WAIT_FOR_CABS = -2;

    private void keepCabsLoaded(ServerLevel world, Train train) {
        if (train == null) return;
        if (train.carriageWaitingForChunks == WAIT_FOR_CABS) train.carriageWaitingForChunks = -1;
        if (train.derailed || train.invalid || train.carriages.size()!=3 || train.navigation.destination==null) return;
        boolean occupied = train.carriages.stream().map(c -> c.anyAvailableEntity()).filter(Objects::nonNull)
            .anyMatch(car -> car.getPassengers().stream().anyMatch(Player.class::isInstance));
        if (!occupied) return;
        for (var cab : List.of(train.carriages.getFirst(),train.carriages.getLast())) {
            var p = cab.getPositionInDimension(world.dimension()).orElse(null);
            if (p == null) continue;
            var pos = new ChunkPos(p);
            world.getChunkSource().addRegionTicket(CAB,pos,4,pos,true);
            for (int x=-1; x<=1; x++) for (int z=-1; z<=1; z++) {
                if (train.carriageWaitingForChunks == -1 && !world.isPositionEntityTicking(p.offset(x*16,0,z*16))) {
                    train.carriageWaitingForChunks = WAIT_FOR_CABS;
                }
            }
        }
    }

    private void tick(ServerTickEvent.Post event) {
        var server = event.getServer();
        var w = server.overworld();
        var train = Create.RAILWAYS.trains.get(id);
        if (server.getTickCount()%5==0) keepCabsLoaded(w,train);
        if (stopped) return;
        try {
            if (server.getPlayerCount()!=0 || train==null || train.graph==null || train.currentStation==null || train.invalid || train.derailed
                    || train.speed!=0 || train.navigation.destination!=null || RouteNetwork.planning()) {
                if (idle != 0 && (pair != null || refresh != null)) {
                    interrupted = true;
                    if (refresh != null) refresh.release(w);
                    log("pausing until empty and parked");
                }
                idle = nextCheck = 0;
                return;
            }
            if (++idle < 100) return;
            var saved = RouteSavedData.get(w);
            if (!restored) {
                if (RailwayConfig.COMMON.step.get()!=64 || !LineTier.MAIN.dualTrack()) throw new IllegalStateException("Unexpected rail preset");
                restored = true;
                Stations.restore(w,saved);
                RouteNetwork.restoreAllAreas(w,() -> ready=true);
                return;
            }
            if (!ready) return;
            if (interrupted) {
                if (work != null && !work.isDone()) return;
                work = null;
                attempted.remove(pair);
                clear();
                interrupted = false;
            }
            if (pair==null && refresh!=null) {
                if (refresh.tick(w)) {
                    log("main line checked");
                    revisit = false;
                    clear();
                }
            } else if (pair==null) {
                if (idle%200==0 && (idle>=nextCheck || !stations.equals(saved.getDoneStations()))) {
                    select(w,train,saved);
                    nextCheck = idle + 1200;
                }
            } else if (refresh!=null) {
                if (refresh.tick(w)) {
                    boolean connected = Stations.reachable(train,new Journeys(train),pair.from().info());
                    log(pair.from().name()+" reachable="+connected);
                    if (!connected && ++rechecks<=2) {
                        refresh = new Refresh(train.graph);
                        return;
                    }
                    if (!connected) log("no path after updates; trying other connections");
                    revisit = true;
                    log("platforms="+train.graph.getPoints(com.simibubi.create.content.trains.graph.EdgePointType.STATION).size());
                    clear();
                }
            } else if (building) {
                if (idle%20==0) build(w,saved);
            } else {
                plan(w,saved);
            }
        } catch (Exception e) {
            if (refresh!=null) refresh.release(w);
            active = List.of();
            stopped = true;
            LOG.error("Rail service stopped",e);
        }
    }

    private void clear() {
        nextCheck = 0;
        active = List.of();
        pair = null;
        route = null;
        survey = null;
        refresh = null;
        building = false;
        rechecks = tries = waiting = remaining = 0;
    }

    private void select(ServerLevel w, Train train, RouteSavedData saved) throws Exception {
        if (!stations.equals(saved.getDoneStations())) {
            Stations.restore(w,saved);
            stations = saved.getDoneStations();
            attempted.clear();
        }
        revision = ChunkRouteIndex.revision();
        var candidates = Stations.candidates(saved,train);
        if (candidates.isEmpty()) {
            if (revisit) refresh = new Refresh(train.graph);
            return;
        }
        for (var candidate : candidates) {
            if (!attempted.add(candidate)) continue;
            pair = candidate;
            log("checking " + pair.from().name() + " -> " + pair.to().name()+" "+pair.a()+" "+pair.b());
            survey = new Survey();
            survey.protectBuilds();
            var prior = saved.getAllRoutes().get(pair.key());
            if (prior != null && prior.result().reached()) {
                route = prior.result();
            } else {
                var plans = Path.of("config/wanzi-survey.dat");
                if (Files.isRegularFile(plans)) {
                    var tag = net.minecraft.nbt.NbtIo.readCompressed(plans,net.minecraft.nbt.NbtAccounter.create(1048576));
                    var proposal = RouteSavedData.load(tag,w.registryAccess()).getAllRoutes().get(pair.key());
                    if (proposal!=null && proposal.result().reached() && proposal.tier()==LineTier.MAIN) {
                        var points = proposal.result().path();
                        if (points.size()>=2 && points.size()<=100 && pair.a().matches(points.getFirst()) && pair.b().matches(points.getLast())) {
                            route = new RoutePathfinder.Result(points,true,proposal.profile());
                            log("rechecking proposed path");
                        }
                    }
                }
            }
            if (route!=null) survey.begin(w,route.path());
            return;
        }
        if (revisit) refresh = new Refresh(train.graph);
    }

    private void plan(ServerLevel w, RouteSavedData saved) {
        if (revision != ChunkRouteIndex.revision() || !stations.equals(saved.getDoneStations())) {
            if (work!=null && !work.isDone()) return;
            work = null;
            attempted.remove(pair);
            clear();
            return;
        }
        if (route==null) {
            if (work==null) {
                var currentPair = pair;
                var currentSurvey = survey;
                var sampler = new TerrainSampler(w,RouteNetwork.HEIGHT_CACHE);
                work = CompletableFuture.supplyAsync(() -> {
                    Survey.planning.set(currentSurvey);
                    try {
                        return currentPair.plan(sampler);
                    } finally {
                        Survey.planning.remove();
                    }
                });
                return;
            }
            if (!work.isDone()) return;
            route = work.join();
            work = null;
            if (!route.reached() || route.path().size()<2 || route.path().size()>100) {
                log("no route");
                clear();
                return;
            }
            survey.begin(w,route.path());
        }
        if (!survey.ready(w)) return;
        var prior = saved.getAllRoutes().get(pair.key());
        boolean existing = prior!=null && prior.result().reached();
        int hits = survey.conflicts();
        log("survey " + (++tries) + " points="+route.path().size()+" conflicts="+hits);
        if (hits!=0) {
            route = null;
            if (existing || hits<0 || tries>=48) clear();
            return;
        }
        if (existing && prior.result()!=route) throw new IllegalStateException("Route changed during survey");
        fixtures = new LinkedHashSet<>();
        for (var graph : Create.RAILWAYS.trackNetworks.values()) {
            for (var signal : graph.getPoints(com.simibubi.create.content.trains.graph.EdgePointType.SIGNAL)) {
                signal.blockEntities.forEach(side -> side.keySet().forEach(p -> fixtures.add(new net.minecraft.world.level.ChunkPos(p))));
            }
        }
        active = route.path();
        if (!existing) {
            var a = pair.a();
            var b = pair.b();
            saved.addRoute(pair.key(),route,a.x(),a.z(),b.x(),b.z(),LineTier.MAIN,route.profile());
            ChunkRouteIndex.addRoute(route,w,false,LineTier.MAIN);
        }
        survey = null;
        building = true;
    }

    private void build(ServerLevel w, RouteSavedData saved) throws Exception {
        int missing = 0;
        var path = route.path();
        for (int i=1; i<path.size(); i++) {
            var a = path.get(i-1);
            var b = path.get(i);
            if (b.kind()==null || saved.isSegmentDone(ChunkTrackPlacer.segKey(a,b))) continue;
            if (++missing<=3) ChunkTrackPlacer.queueSegment(w,a,b);
        }
        if (remaining!=missing) {
            log("segments left="+missing);
            remaining = missing;
            waiting = 0;
        }
        if (missing==0) refresh = new Refresh(w,path,pair,fixtures);
        else if (++waiting>180) throw new IllegalStateException("Construction stalled");
    }
}
