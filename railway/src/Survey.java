package wanzi.rail;

import com.infiniterailways.config.RailwayConfig;
import com.infiniterailways.network.RouteSavedData;
import com.infiniterailways.placement.ChunkTrackPlacer;
import com.infiniterailways.placement.SegmentTrackPlacer;
import com.infiniterailways.placement.TrackWidth;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import it.unimi.dsi.fastutil.longs.LongOpenHashSet;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ChunkResult;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.chunk.ChunkAccess;
import net.minecraft.world.level.chunk.status.ChunkStatus;
import net.minecraft.world.level.levelgen.GenerationStep;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.phys.Vec3;

public final class Survey {
    static final ThreadLocal<Survey> planning = new ThreadLocal<>();
    private static final ThreadLocal<Boolean> prediction = new ThreadLocal<>();
    private final LongOpenHashSet closedPortals = new LongOpenHashSet();
    private final LongOpenHashSet excluded = new LongOpenHashSet();
    private final LongOpenHashSet checked = new LongOpenHashSet();
    private final LongOpenHashSet fine = new LongOpenHashSet();
    private final Set<ChunkPos> inspected = new HashSet<>();
    private final Set<ChunkPos> starts = new HashSet<>();
    private final Map<ChunkPos, List<Site>> sites = new HashMap<>();
    private final Map<ChunkPos, List<Sample>> areas = new LinkedHashMap<>();
    private final Map<Request, CompletableFuture<ChunkResult<ChunkAccess>>> reading = new HashMap<>();
    private final Queue<Request> pending = new ArrayDeque<>();
    private final Map<ChunkPos,List<BlockPos>> clearance = new HashMap<>();
    private final ReadTimeout readTimeout = new ReadTimeout();
    private boolean occupied;
    private final int width;
    private record Request(ChunkPos pos, ChunkStatus status) {}
    private record Site(BoundingBox box, boolean column) {}
    private record Sample(Vec3 pos, long edge, long portal) {}

    Survey() {
        var config = RailwayConfig.COMMON;
        width = TrackWidth.halfWidth(true) + Math.max(config.vegetationClearWidth.get(), config.cutMaxWidth.get() + 2) + 1;
    }

    private static long key(int x, int z, int u, int v) {
        if (x > u || (x == u && z > v)) return key(u, v, x, z);
        return ((long)x << 36) | ((long)(z & 0xfffffff) << 8) | ((u-x) << 4) | ((v-z)&15);
    }

    public static boolean blocked(int x, int z, int u, int v) {
        var survey = planning.get();
        if (survey == null || (x==u && z==v)) return false;
        long edge = key(x,z,u,v);
        if (survey.excluded.contains(edge)) return true;
        if (!survey.checked.add(edge)) return false;
        int steps = 4 * Math.max(Math.abs(x-u),Math.abs(z-v));
        for (int i=0; i<=steps; i++) {
            int bx = x*32 + (u-x)*32*i/steps, bz = z*32 + (v-z)*32*i/steps;
            var sites = survey.sites.get(new ChunkPos(bx>>4,bz>>4));
            if (sites == null) continue;
            for (var site : sites) {
                if (!site.column && site.box.maxY()<60) continue;
                if (site.box.intersects(bx-16,bz-16,bx+16,bz+16)) {
                    survey.excluded.add(edge);
                    return true;
                }
            }
        }
        return false;
    }

    public static boolean closed(int x, int z) {
        var survey = planning.get();
        return survey != null && survey.closedPortals.contains((long)x<<32 | z&0xffffffffL);
    }

    public static boolean predicting() {
        return prediction.get() != null;
    }

    public static void refine(LongOpenHashSet[] zones) {
        var survey = planning.get();
        if (survey != null && zones != null && !survey.fine.isEmpty()) zones[1] = survey.fine;
    }

    static List<List<Vec3>> tracks(ServerLevel world, Waypoint a, Waypoint b) {
        prediction.set(true);
        try {
            var tracks = SegmentTrackPlacer.predictTracks(world, a, b);
            if (tracks.size() < 2 || tracks.stream().anyMatch(List::isEmpty)) throw new IllegalStateException("Missing dual track geometry");
            return tracks;
        } finally {
            prediction.remove();
        }
    }

    void begin(ServerLevel world, List<Waypoint> path) {
        occupied=false;
        clearance.clear();
        areas.clear();
        var saved = RouteSavedData.get(world);
        for (int i=1; i<path.size(); i++) {
            var a = path.get(i-1);
            var b = path.get(i);
            if (b.kind() == null || saved.isSegmentDone(ChunkTrackPlacer.segKey(a,b))) continue;
            long edge = key(a.px(), a.pz(), b.px(), b.pz());
            for (var track : tracks(world,a,b)) {
                for (var p : track) {
                    var sample = new Sample(p,edge,(long)a.px()<<32 | a.pz()&0xffffffffL);
                    int x = (int)Math.floor(p.x), z = (int)Math.floor(p.z);
                    for (int cx=(x-width)>>4; cx<=(x+width)>>4; cx++) {
                        for (int cz=(z-width)>>4; cz<=(z+width)>>4; cz++) {
                            var pos = new ChunkPos(cx,cz);
                            if (inspected.add(pos)) pending.add(new Request(pos,ChunkStatus.STRUCTURE_REFERENCES));
                            areas.computeIfAbsent(pos,k -> new ArrayList<>()).add(sample);
                        }
                    }
                }
            }
        }
    }

    void checkInterior(List<Waypoint> path, boolean complete) {
        for (var point:path.subList(1,path.size()-1)) {
            var centre=BlockPos.containing(point.wx(),point.wy(),point.wz());
            for (var p:BlockPos.betweenClosed(centre.offset(-10,-2,-10),centre.offset(10,2,10))) {
                var pos=new ChunkPos(p);
                if (!clearance.containsKey(pos)) pending.add(new Request(pos,complete ? ChunkStatus.FEATURES : ChunkStatus.EMPTY));
                clearance.computeIfAbsent(pos,k -> new ArrayList<>()).add(p.immutable());
            }
        }
    }

    public static boolean railway(net.minecraft.world.level.block.state.BlockState state) {
        var id=net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(state.getBlock());
        return state.getBlock() instanceof com.simibubi.create.content.trains.track.TrackBlock ||
            id.getNamespace().equals("create") && (id.getPath().equals("metal_girder") || id.getPath().equals("industrial_iron_block") || id.getPath().equals("track_signal") || id.getPath().equals("track_station"));
    }

    boolean timedOut() {
        return readTimeout.expired(reading.values());
    }

    boolean ready(ServerLevel world) {
        var iterator = reading.entrySet().iterator();
        while (iterator.hasNext()) {
            var entry = iterator.next();
            if (!entry.getValue().isDone()) continue;
            var chunk = entry.getValue().join().orElse(null);
            if (chunk == null) throw new IllegalStateException("Missing survey chunk " + entry.getKey());
            if (entry.getKey().status == ChunkStatus.FEATURES || entry.getKey().status == ChunkStatus.EMPTY) {
                if (!chunk.getPersistedStatus().isOrAfter(entry.getKey().status == ChunkStatus.EMPTY ? ChunkStatus.FULL : ChunkStatus.FEATURES) || clearance.remove(entry.getKey().pos).stream().anyMatch(p -> railway(chunk.getBlockState(p)))) occupied=true;
            } else if (entry.getKey().status == ChunkStatus.STRUCTURE_REFERENCES) {
                for (var refs : chunk.getAllReferences().values()) {
                    for (long ref : refs) {
                        var pos = new ChunkPos(ref);
                        if (starts.add(pos)) pending.add(new Request(pos,ChunkStatus.STRUCTURE_STARTS));
                    }
                }
            } else {
                for (var start : chunk.getAllStarts().values()) {
                    if (!start.isValid()) continue;
                    var step = start.getStructure().step();
                    boolean column = step == GenerationStep.Decoration.SURFACE_STRUCTURES || step == GenerationStep.Decoration.RAW_GENERATION;
                    for (var piece : start.getPieces()) add(new Site(piece.getBoundingBox(),column));
                }
            }
            iterator.remove();
        }
        for (int i=0; i<8 && reading.size()<32 && !pending.isEmpty(); i++) {
            var request = pending.remove();
            var p = request.pos;
            reading.put(request,world.getChunkSource().getChunkFuture(p.x,p.z,request.status,true));
        }
        return reading.isEmpty() && pending.isEmpty();
    }

    private void add(Site site) {
        var box = site.box;
        for (int x=(box.minX()-width)>>4; x<=(box.maxX()+width)>>4; x++) {
            for (int z=(box.minZ()-width)>>4; z<=(box.maxZ()+width)>>4; z++) {
                sites.computeIfAbsent(new ChunkPos(x,z),k -> new ArrayList<>()).add(site);
            }
        }
    }

    boolean protectedAt(int x,int z) {
        var local = sites.get(new ChunkPos(x>>4,z>>4));
        return local != null && local.stream().anyMatch(site -> site.box.intersects(x,z,x,z));
    }

    void protectBuilds() throws SQLException, ClassNotFoundException {
        Class.forName("org.sqlite.JDBC");
        try (var db = DriverManager.getConnection("jdbc:sqlite:file:guardian/guardian.sqlite?mode=ro");
             var query = db.prepareStatement("SELECT DISTINCT x,z FROM ex_block JOIN ex_world_map ON wid=id WHERE world='minecraft:overworld'");
             var rows = query.executeQuery()) {
            while (rows.next()) {
                int x = rows.getInt(1), z = rows.getInt(2);
                add(new Site(new BoundingBox(x-4,0,z-4,x+4,0,z+4),true));
            }
        }
    }

    void protectSignals() {
        for (var p:Refresh.signals().keySet()) add(new Site(new BoundingBox(p),true));
    }

    boolean intersects(BlockPos p, int below, int above) {
        var local = sites.get(new ChunkPos(p));
        if (local == null) return false;
        for (var site : local) {
            var box = site.box;
            if (box.intersects(p.getX(),p.getZ(),p.getX(),p.getZ()) &&
                    box.minY()<=p.getY()+above && box.maxY()>=p.getY()-below) return true;
        }
        return false;
    }

    int conflicts() {
        if (occupied) { Link.log("incomplete or occupied bend"); return -1; }
        checked.clear();
        var hits = new LongOpenHashSet();
        boolean changed = false;
        for (var entry : areas.entrySet()) {
            var nearby = sites.get(entry.getKey());
            if (nearby == null) continue;
            for (var sample : entry.getValue()) {
                if (hits.contains(sample.edge)) continue;
                var p = sample.pos;
                int x = (int)Math.floor(p.x), z = (int)Math.floor(p.z);
                for (var site : nearby) {
                    var box = site.box;
                    if ((!site.column && box.maxY() < p.y-12) || !box.intersects(x-width,z-width,x+width,z+width)) continue;
                    if (excluded.contains(sample.edge)) changed |= closedPortals.add(sample.portal);
                    if (!clearance.isEmpty() || areas.size()<200) Link.log("clearance conflict at "+x+","+z+" with "+box);
                    hits.add(sample.edge);
                    for (int i=(x>>6)-5; i<=(x>>6)+5; i++) {
                        for (int j=(z>>6)-5; j<=(z>>6)+5; j++) fine.add((long)i<<32 | j&0xffffffffL);
                    }
                    break;
                }
            }
        }
        if (!hits.isEmpty() && !excluded.addAll(hits) && !changed) return -1;
        return hits.size();
    }
}
