package wanzi.rail;

import com.infiniterailways.graph.LineTier;
import com.infiniterailways.integration.CreateTrackApi;
import com.infiniterailways.network.RouteSavedData;
import com.infiniterailways.placement.*;
import com.infiniterailways.terrain.RoutePathfinder.*;
import com.simibubi.create.Create;
import com.simibubi.create.content.trains.graph.TrackGraph;
import com.simibubi.create.content.trains.graph.TrackNodeLocation;
import com.simibubi.create.content.trains.signal.SignalBlockEntity;
import com.simibubi.create.content.trains.track.TrackBlock;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.TicketType;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.Vec3;
import wanzi.rail.mixin.BridgeSignals;

final class Bridge {
    private static final TicketType<ChunkPos> TICKET = TicketType.create("wanzi_bridge", Comparator.comparingLong(ChunkPos::toLong), 1400);
    private final Set<ChunkPos> chunks = new LinkedHashSet<>();
    private final Set<ChunkPos> fixtures = new LinkedHashSet<>();
    private final List<CompletableFuture<Optional<CompoundTag>>> reads = new ArrayList<>();
    private final Queue<Span> pending = new ArrayDeque<>();
    private final Set<ChunkTrackPlacer.SegmentKey> awaiting = new LinkedHashSet<>();
    private Span span;
    private Survey survey;
    private boolean held, changed, placed;
    private int elapsed, settled, pause, built;
    private static final int BATCH_SIZE = 3;
    private static final int MAX_BATCHES = 3;
    private final Map<BlockPos,BlockState> seams = new LinkedHashMap<>();
    private final Set<TrackNodeLocation> farSide = new HashSet<>();

    private record Span(Waypoint a, Waypoint b, int dx, int dz, int length, boolean existing) {
        BlockPos at(int step, int side) {
            int x = (int)a.wx()+dx*step, z = (int)a.wz()+dz*step;
            int offset = dx*dz==0 ? 2 : 1;
            return new BlockPos(x-dz*2*side,(int)a.wy(),z+dx*offset*side);
        }

        int cross(BlockPos p) {
            return dx==0 ? p.getX()-(int)a.wx() : p.getZ()-(int)a.wz()-dz*step(p);
        }

        int step(BlockPos p) {
            return dx==0 ? (p.getZ()-(int)a.wz())*dz : (p.getX()-(int)a.wx())*dx;
        }

        Vec3 boundary(int step,int side) {
            return Vec3.atBottomCenterOf(at(step,side)).add(dx*.5,0,dz*.5);
        }

        boolean matches(Set<Vec3> ends, int step) {
            return ends.contains(boundary(step,-1)) && ends.contains(boundary(step,1));
        }

        boolean onMain(Set<Vec3> nodes) {
            for (int side : new int[]{-1,1}) {
                var p = boundary(length/2,side);
                boolean found = false;
                for (int i=-8;i<=8;i++) {
                    if (nodes.contains(p.add(dx*i,0,dz*i))) {
                        found = true;
                        break;
                    }
                }
                if (!found) return false;
            }
            return true;
        }

        Set<TrackNodeLocation> opposite(ServerLevel world) {
            var anchors = new HashSet<TrackNodeLocation>();
            for (int side : new int[]{-1,1}) {
                var at = boundary(length-1,side);
                for (var graph : Create.RAILWAYS.trackNetworks.values()) {
                    var node = graph.locateNode(world,at);
                    if (node==null) continue;
                    var edges = graph.getConnectionsFrom(node);
                    if (edges.size()!=1) return Set.of();
                    var next = edges.keySet().iterator().next().getLocation();
                    var vector = next.getLocation().subtract(at);
                    if (vector.y!=0 || vector.x*dz!=vector.z*dx || vector.x*dx+vector.z*dz<=0) return Set.of();
                    anchors.add(next);
                    break;
                }
            }
            return anchors.size()==2 ? anchors : Set.of();
        }

        BlockState track() {
            var dir = WaypointDirectionResolver.fromDir(a.tangentDir());
            return dir.isDiagonal() ? CreateTrackApi.getDiagonalTrack(dx==dz,TrackKind.material())
                : CreateTrackApi.getStraightTrack(dir.cardinalDir(),TrackKind.material());
        }

        int width() { return dx*dz==0 ? 5 : 8; }

        BlockPos deck(int step,int cross) {
            return at(step,0).offset(dx==0 ? cross : 0,0,dx==0 ? 0 : cross);
        }
    }

    private static Set<Vec3> ends(TrackGraph graph) {
        var ends = new HashSet<Vec3>();
        for (var n : graph.getNodes()) {
            if (n.getDimension()==Level.OVERWORLD && graph.getConnectionsFrom(graph.locateNode(n)).size()==1) ends.add(n.getLocation());
        }
        return ends;
    }

    Bridge(TrackGraph graph, RouteSavedData saved) {
        scan(graph,saved);
    }

    private void scan(TrackGraph graph, RouteSavedData saved) {
        var ends = ends(graph);
        var nodes = new HashSet<Vec3>();
        for (var n : graph.getNodes()) if (n.getDimension()==Level.OVERWORLD) nodes.add(n.getLocation());
        var seen = new HashSet<ChunkTrackPlacer.SegmentKey>();
        for (var entry : saved.getAllRoutes().values()) {
            if (entry.tier()!=LineTier.MAIN || !entry.result().reached() || DualTrack.offset()!=2) continue;
            var path = entry.result().path();
            for (int i=1;i<path.size();i++) {
                var a = path.get(i-1);
                var b = path.get(i);
                var key = ChunkTrackPlacer.segKey(a,b);
                if (b.kind()!=Kind.TRACK || a.kind()!=Kind.TRACK || a.tangentDir()!=b.tangentDir() || a.wy()!=b.wy()
                        || !DualTrack.isDual(a) || !DualTrack.isDual(b) || saved.isSegmentDone(key) || !seen.add(key)) continue;
                var dir = WaypointDirectionResolver.fromDir(b.tangentDir());
                int n = (int)Math.max(Math.abs(a.wx()-b.wx()),Math.abs(a.wz()-b.wz()));
                if (dir==null || n<32 || n>128 || a.wx()+dir.dx()*n!=b.wx() || a.wz()+dir.dz()*n!=b.wz()) continue;
                if (awaiting.contains(key)) continue;
                var prior = new Span(a,b,dir.dx(),dir.dz(),n,true);
                if (prior.onMain(nodes)) pending.add(prior);
                for (int sign : new int[]{1,-1}) {
                    var candidate = new Span(sign==1?a:b,sign==1?b:a,dir.dx()*sign,dir.dz()*sign,n,false);
                    if (!candidate.matches(ends,0)) continue;
                    int beyond = sign==1 ? i+1 : i-2;
                    if (beyond>=0 && beyond<path.size()) {
                        var next=path.get(beyond);
                        if (next.tangentDir()!=b.tangentDir() && !saved.isSegmentDone(ChunkTrackPlacer.segKey(candidate.b,next))) {
                            Link.log("bridge deferred before unbuilt bend "+key);
                            continue;
                        }
                    }
                    pending.add(candidate);
                }
            }
        }
        Link.log("bridge candidates="+pending.size());
    }

    boolean changed() { return changed; }

    void release(ServerLevel world) {
        clearSpan(world);
        for (var pos : fixtures) world.getChunkSource().removeRegionTicket(TICKET,pos,2,pos,true);
        fixtures.clear();
    }

    private void clearSpan(ServerLevel world) {
        if (held) for (var pos : chunks) if (!fixtures.contains(pos)) world.getChunkSource().removeRegionTicket(TICKET,pos,2,pos,true);
        chunks.clear();
        reads.clear();
        held = placed = false;
        elapsed = 0;
        farSide.clear();
        span = null;
    }

    private boolean skip(ServerLevel world,String why) {
        Link.log("bridge skipped "+span.at(0,0)+" -> "+span.at(span.length,0)+": "+why);
        clearSpan(world);
        return false;
    }

    boolean tick(ServerLevel world, RouteSavedData saved, TrackGraph graph) throws Exception {
        if (pause>0) {
            pause--;
            world.resetEmptyTime();
            return false;
        }
        if (span==null) {
            span = pending.poll();
            if (span==null) {
                awaiting.removeIf(saved::isSegmentDone);
                if (changed) {
                    if (++elapsed>=1200) {
                        Link.log("bridge signals deferred: "+awaiting);
                        release(world);
                        return true;
                    }
                    if (!awaiting.isEmpty() || ++settled<40) return false;
                    for (var pos : fixtures) {
                        var chunk = world.getChunkSource().getChunkNow(pos.x,pos.z);
                        if (chunk==null) return false;
                        for (var be : chunk.getBlockEntities().values()) {
                            if (be instanceof SignalBlockEntity signal && signal.getSignal()==null) return false;
                        }
                    }
                }
                for (var entry : seams.entrySet()) {
                    var pos = entry.getKey();
                    if (world.isEmptyBlock(pos)) {
                        Link.log("bridge restoring seam at "+pos);
                        if (!world.setBlock(pos,entry.getValue(),18)) return false;
                    }
                }
                release(world);
                Link.log("bridge scan complete changed="+changed);
                return true;
            }
            for (int i=-5;i<=span.length+5;i++) {
                int limit = span.width() + (span.length==128 && i>=8 && i<=120 ? 13 : 2);
                for (int j=-limit;j<=limit;j++) chunks.add(new ChunkPos(span.deck(i,j)));
            }
            var source = world.getChunkSource();
            for (var p : chunks) if (source.getChunkNow(p.x,p.z)==null) reads.add(source.chunkMap.read(p));
            return false;
        }
        world.resetEmptyTime();
        if (++elapsed>1200) return skip(world,"timed out");
        if (!held) {
            for (var read : reads) {
                if (!read.isDone()) return false;
                var tag = read.join().orElse(null);
                if (tag==null || !tag.getString("Status").equals("minecraft:full")) return skip(world,"unexplored");
            }
            survey = new Survey();
            survey.begin(world,List.of(span.a,span.b));
            held = true;
            for (var p : chunks) world.getChunkSource().addRegionTicket(TICKET,p,2,p,true);
        }
        if (!survey.ready(world)) return false;
        for (var p : chunks) if (!world.isPositionEntityTicking(p.getWorldPosition())) return false;
        var key = ChunkTrackPlacer.segKey(span.a,span.b);
        if (placed) {
            if (farSide.isEmpty()) {
                if (!span.matches(ends(graph),span.length)) return false;
            } else {
                var remaining = ends(graph);
                if (!graph.getNodes().containsAll(farSide)) return false;
                for (int side : new int[]{-1,1}) {
                    if (remaining.contains(span.boundary(0,side)) || remaining.contains(span.boundary(span.length-1,side))) return false;
                }
            }
            Link.log((farSide.isEmpty()?"bridge extended ":"bridge joined ")+span.at(0,0)+" -> "+span.at(span.length,0));
            clearSpan(world);
            pending.clear();
            if (built<BATCH_SIZE*MAX_BATCHES) {
                if (built%BATCH_SIZE==0) pause = 100;
                scan(graph,saved);
            }
            return false;
        }
        if (span.existing) {
            if (!saved.isSegmentDone(key) && intact(world)) {
                Link.log("bridge checking existing signals "+key);
                changed = true;
                finish(world,key,List.of());
            }
            clearSpan(world);
            return false;
        }
        if (!span.matches(ends(graph),0) || saved.isSegmentDone(key)) return skip(world,"route changed");
        if (survey.conflicts()<=0) return skip(world,"no structure conflict");
        farSide.addAll(span.opposite(world));
        var builds = new Survey();
        builds.protectBuilds();
        var plan = new LinkedHashMap<BlockPos,BlockState>();
        var curves = new ArrayList<CurveHookups.Curve>();
        String reason = prepare(world,builds,plan,curves,0);
        if (reason!=null && span.length==128) {
            for (int side : new int[]{1,-1}) {
                plan.clear();
                curves.clear();
                var obstacle = prepare(world,builds,plan,curves,side);
                if (obstacle==null) {
                    Link.log("bridge bypass "+span.at(0,0)+" side="+side+" avoiding "+reason);
                    reason = null;
                    break;
                }
                reason += "; side "+side+": "+obstacle;
            }
        }
        if (reason!=null) return skip(world,reason);
        if (world.getServer().getPlayerCount()!=0) return skip(world,"occupied");
        for (var entry : plan.entrySet()) {
            var p = entry.getKey();
            if (!world.isEmptyBlock(p) || !world.setBlock(p,entry.getValue(),18)) throw new IllegalStateException("Bridge changed at "+p);
        }
        if (!farSide.isEmpty()) {
            var end = span.at(span.length,0);
            for (var entry : plan.entrySet()) {
                var p = entry.getKey();
                if (p.getY()==end.getY()-1 && p.distManhattan(end)<=span.width()+1) seams.put(p,entry.getValue());
            }
        }
        changed = placed = true;
        built++;
        finish(world,key,curves);
        Link.log("bridge placed "+span.at(0,0)+" -> "+span.at(span.length,0)+" blocks="+plan.size());
        return false;
    }

    private boolean intact(ServerLevel world) throws Exception {
        var track = span.track().setValue(TrackBlock.HAS_BE,false);
        var iron = BuiltInRegistries.BLOCK.get(ResourceLocation.parse("create:industrial_iron_block"));
        var builds = new Survey();
        builds.protectBuilds();
        for (int side : new int[]{-1,1}) for (int i=0;i<=span.length;i++) {
            var p = span.at(i,side);
            var state = world.getBlockState(p);
            if ((state!=track && state!=span.track()) || !world.getBlockState(p.below()).is(iron)) return false;
            if (!CreateTrackApi.connectionsAt(world,p).isEmpty() || builds.protectedAt(p.getX(),p.getZ()) || survey.intersects(p,8,10)) return false;
        }
        return true;
    }

    private void finish(ServerLevel world,ChunkTrackPlacer.SegmentKey key,List<CurveHookups.Curve> curves) {
        awaiting.add(key);
        var a = span.a;
        var b = span.b;
        var dir = WaypointDirectionResolver.fromDir(a.tangentDir());
        var id = UUID.randomUUID();
        for (var pos : chunks) {
            for (var w : List.of(a,b)) {
                if (Math.abs(pos.getMiddleBlockX()-w.wx())<=20 && Math.abs(pos.getMiddleBlockZ()-w.wz())<=20) fixtures.add(pos);
            }
        }
        var sites = Set.copyOf(fixtures);
        for (var pos : sites) InfiniteRailwaysChunkLoader.holdChunk(world,id,pos);
        CurveHookups.hookUp(world,curves,() -> {
            for (var curve : curves) {
                if (CreateTrackApi.connectedCurve(world,curve.from(),curve.to())==null || CreateTrackApi.connectedCurve(world,curve.to(),curve.from())==null)
                    throw new IllegalStateException("Disconnected bridge at "+curve.from());
            }
            BridgeSignals.finish(world,id,a,b,sites,() -> BridgeSignals.queue(world,a,b,dir,dir));
        },() -> InfiniteRailwaysChunkLoader.releaseAllChunksForHead(world,id));
    }

    private String prepare(ServerLevel world, Survey builds, Map<BlockPos,BlockState> plan, List<CurveHookups.Curve> curves, int shift) {
        var track = span.track().setValue(TrackBlock.HAS_BE,false);
        var iron = BuiltInRegistries.BLOCK.get(ResourceLocation.parse("create:industrial_iron_block")).defaultBlockState();
        for (int side : new int[]{-1,1}) for (int i=-4;i<=0;i++) {
            for (int step : farSide.isEmpty() ? new int[]{i} : new int[]{i,span.length-i}) {
                var p = span.at(step,side);
                var state = world.getBlockState(p);
                boolean endpoint = i==0 && state==span.track() && CreateTrackApi.connectionsAt(world,p).isEmpty();
                boolean support = world.getBlockState(p.below())==iron || step==span.length && world.isEmptyBlock(p.below());
                if ((!endpoint && state!=track) || !support) return "not a straight iron bridge at "+p;
            }
        }
        int width = span.width();
        var beam = world.getBlockState(span.deck(-5,width).below(2));
        var girder = BuiltInRegistries.BLOCK.get(ResourceLocation.parse("create:metal_girder"));
        if (iron.isAir() || beam.isAir() || !beam.is(girder)) return "missing edge beam";
        var rails = new LinkedHashMap<BlockPos,BlockState>();
        int[] centers = new int[span.length+1];
        if (shift!=0 && !bypass(world,shift,centers,curves)) return "invalid curve";
        int last = farSide.isEmpty() ? span.length : span.length-1;
        for (int side : new int[]{-1,1}) for (int i=1;i<=last;i++) {
            if (shift!=0 && ((i>12 && i<54) || (i>74 && i<116))) continue;
            var p = span.at(i,side);
            if (shift!=0 && i>=54 && i<=74) p = move(p,shift);
            boolean joint = shift!=0 && (i==12 || i==54 || i==74 || i==116);
            rails.put(p,joint ? span.track() : track);
        }
        for (int i=-4;i<=span.length+4;i++) {
            int center = i<0 || i>span.length ? 0 : centers[i];
            for (int j=-width;j<=width;j++) {
                var p = span.deck(i,j+center);
                int offset = i*(1+Math.abs(span.dx*span.dz)) + (span.dx==0?0:j*span.dz);
                int end = span.length*(1+Math.abs(span.dx*span.dz));
                if (offset < 0 || offset > end+1) continue;
                if (!chunks.contains(new ChunkPos(p))) return "outside surveyed chunks";
                if (builds.protectedAt(p.getX(),p.getZ())) return "player build near "+p;
                if (survey.intersects(p,8,10)) return "structure at "+p;
                for (int h=0;h<=7;h++) {
                    if (h==0 && (p.equals(span.at(0,-1)) || p.equals(span.at(0,1)))) continue;
                    if (h==0 && !farSide.isEmpty() && (p.equals(span.at(span.length,-1)) || p.equals(span.at(span.length,1))
                            || p.equals(span.at(span.length+1,-1)) || p.equals(span.at(span.length+1,1)))) continue;
                    if (!world.isEmptyBlock(p.above(h))) return "obstruction at "+p.above(h);
                }
                if (world.isEmptyBlock(p.below())) plan.put(p.below(),iron);
                else if (world.getBlockState(p.below())!=iron) return "occupied deck at "+p;
                if (Math.abs(j)>width-(span.dx*span.dz==0?1:2)) {
                    if (world.isEmptyBlock(p.below(2))) plan.put(p.below(2),beam);
                    else if (!world.getBlockState(p.below(2)).is(girder)) return "occupied beam at "+p;
                }
            }
        }
        for (var p : rails.keySet()) {
            if (!world.isEmptyBlock(p) || !plan.containsKey(p.below()) && world.getBlockState(p.below())!=iron) return "missing support at "+p;
        }
        if (!farSide.isEmpty()) for (int side : new int[]{-1,1}) {
            var p = span.at(span.length,side).below();
            if (!plan.containsKey(p) && world.getBlockState(p)!=iron) return "missing end support at "+p;
        }
        plan.putAll(rails);
        return null;
    }

    private BlockPos move(BlockPos p,int shift) {
        int distance = shift*(span.dx*span.dz==0 ? 8 : 6);
        return p.offset(-span.dz*distance,0,span.dx*distance);
    }

    private boolean bypass(ServerLevel world, int shift, int[] centers, List<CurveHookups.Curve> curves) {
        int offset = span.cross(move(span.at(0,0),shift));
        int middle = span.step(move(span.at(54,0),shift));
        Arrays.fill(centers,middle,middle+21,offset);
        var state = span.track();
        for (int side : new int[]{0,-1,1}) for (boolean outbound : new boolean[]{true,false}) {
            var from = outbound ? span.at(12,side) : move(span.at(74,side),shift);
            var to = outbound ? move(span.at(54,side),shift) : span.at(116,side);
            var curve = CreateTrackApi.connectWithStates(world,from,state,to,state,0,TrackKind.material());
            if (curve==null) return false;
            int samples = curve.getSegmentCount()*4;
            for (int i=0;i<=samples;i++) {
                var p = BlockPos.containing(curve.getPosition((double)i/samples));
                int step = span.step(p);
                if (step<8 || step>120) return false;
                if (side==0) centers[step] = span.cross(p);
                else if (Math.abs(span.cross(p)-centers[step]) > span.width()-2) {
                    Link.log("bridge curve outside deck at "+p+" center="+centers[step]);
                    return false;
                }
            }
            if (side!=0) curves.add(new CurveHookups.Curve(from,to,curve));
        }
        return true;
    }
}
