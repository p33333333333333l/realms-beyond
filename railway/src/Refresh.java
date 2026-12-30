package wanzi.rail;

import com.infiniterailways.placement.StationPlacer.StationExitInfo;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import com.simibubi.create.Create;
import com.simibubi.create.content.trains.graph.TrackGraph;
import net.minecraft.core.BlockPos;
import com.simibubi.create.content.trains.graph.EdgePointType;
import net.minecraft.world.level.Level;
import com.simibubi.create.content.trains.signal.SignalBlockEntity;
import com.simibubi.create.content.trains.station.StationBlockEntity;
import com.simibubi.create.content.trains.track.TrackBlock;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.TicketType;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.ticks.LevelChunkTicks;

final class Refresh {
    private static final TicketType<ChunkPos> TICKET = TicketType.create("wanzi_tracks", Comparator.comparingLong(ChunkPos::toLong), 2600);
    private final Set<ChunkPos> held = new LinkedHashSet<>();
    private final Set<ChunkPos> fixtures = new LinkedHashSet<>();
    private Iterator<ChunkPos> pending;
    private boolean checking, scanned;
    private final Platform platform;
    private final Queue<ChunkPos> inspect = new ArrayDeque<>();
    private final Set<ChunkPos> updates = new LinkedHashSet<>();
    private final Map<ChunkPos, CompletableFuture<Optional<CompoundTag>>> reads = new LinkedHashMap<>();
    private final ReadTimeout readTimeout = new ReadTimeout();
    private int elapsed, settled;
    private final Map<BlockPos,UUID> prior;

    static Map<BlockPos,UUID> signals() {
        var result = new HashMap<BlockPos,UUID>();
        for (var graph : Create.RAILWAYS.trackNetworks.values()) {
            for (var signal : graph.getPoints(EdgePointType.SIGNAL)) {
                signal.blockEntities.forEach(side -> side.keySet().forEach(p -> result.put(p,signal.id)));
            }
        }
        return result;
    }

    private void missingSignals() {
        var now=signals();
        prior.forEach((p,id) -> {
            if (!id.equals(now.get(p))) fixtures.add(new ChunkPos(p));
        });
    }

    Refresh(StationExitInfo info) {
        prior=signals();
        platform=null;
        var chunks=new LinkedHashSet<ChunkPos>();
        station(chunks,info);
        pending=chunks.iterator();
        scanned=true;
    }

    Refresh(TrackGraph graph) {
        prior=signals();
        platform = null;
        var track = new LinkedHashSet<ChunkPos>();
        for (var node : graph.getNodes()) {
            if (node.getDimension() != Level.OVERWORLD) continue;
            var p = node.getLocation();
            include(track,(int)Math.floor(p.x),(int)Math.floor(p.z),16);
        }
        inspect.addAll(track);
        pending = Collections.emptyIterator();
    }

    Refresh(ServerLevel world, List<Waypoint> path, Stations.Pair pair, Map<BlockPos,UUID> prior) throws Exception {
        this.prior=prior;
        platform = world.getServer().getPlayerCount()==0 ? new Platform(pair) : null;

        var chunks = new LinkedHashSet<ChunkPos>();
        station(chunks,pair.from().info());
        for (int i=1; i<path.size(); i++) {
            if (path.get(i).kind() == null) continue;
            for (var track : Survey.tracks(world,path.get(i-1),path.get(i))) {
                for (var p : track) include(chunks,(int)Math.floor(p.x),(int)Math.floor(p.z),6);
            }
        }
        station(chunks,pair.to().info());
        var nearby = new LinkedHashSet<ChunkPos>();
        for (var pos : chunks) include(nearby,pos.getMiddleBlockX(),pos.getMiddleBlockZ(),80);

        inspect.addAll(nearby);
        pending = chunks.iterator();
    }

    private static void station(Set<ChunkPos> chunks, StationExitInfo info) {
        for (int i=info.lowEnd(); i<=info.highEnd(); i+=4) {
            include(chunks,info.isNS()?info.cx():i,info.isNS()?i:info.cz(),12);
        }
    }

    private static void include(Set<ChunkPos> chunks, int x, int z, int radius) {
        for (int i=(x-radius)>>4; i<=(x+radius)>>4; i++) {
            for (int j=(z-radius)>>4; j<=(z+radius)>>4; j++) chunks.add(new ChunkPos(i,j));
        }
    }

    private boolean survey(ServerLevel world) {
        var source = world.getChunkSource();
        var iterator = reads.entrySet().iterator();
        while (iterator.hasNext()) {
            var item = iterator.next();
            if (!item.getValue().isDone()) continue;
            var nbt = item.getValue().join().orElse(null);
            if (nbt!=null && nbt.getString("Status").endsWith("full")) {
                for (var tag : nbt.getList("block_entities",10)) {
                    var entity=(CompoundTag)tag;
                    if (entity.contains("Migrate") && (entity.getString("id").equals("create:track_signal") || entity.getString("id").equals("create:track_station"))) fixtures.add(item.getKey());
                }
                for (var tick : nbt.getList("block_ticks",10)) {
                    if (((CompoundTag)tick).getString("i").equals("create:track")) updates.add(item.getKey());
                }
            }
            iterator.remove();
        }
        for (int i=0; i<12 && reads.size()<32 && !inspect.isEmpty(); i++) {
            var pos = inspect.remove();
            var chunk = source.getChunkNow(pos.x,pos.z);
            if (chunk!=null && chunk.getBlockTicks() instanceof LevelChunkTicks<Block> ticks && ticks.getAll().anyMatch(t -> t.type() instanceof TrackBlock)) updates.add(pos);
            else reads.put(pos,source.chunkMap.read(pos));
        }
        return inspect.isEmpty() && reads.isEmpty();
    }

    void release(ServerLevel world) {
        for (var pos : held) world.getChunkSource().removeRegionTicket(TICKET,pos,2,pos,true);
        held.clear();
        elapsed = settled = 0;
    }

    boolean timedOut() {
        if (readTimeout.expired(reads.values())) {
            Link.log("rail update deferred: reads " + reads.keySet());
            return true;
        }
        if (elapsed < 2400) return false;
        Link.log("rail update deferred: " + (checking ? "fixtures " : "tracks ") + held);
        return true;
    }

    boolean tick(ServerLevel world) {
        world.resetEmptyTime();
        if (!pending.hasNext() && held.isEmpty() && !scanned) {
            if (!survey(world)) return false;
            scanned = true;
            org.slf4j.LoggerFactory.getLogger("wanzi_rail").info("Rail service: nearby track updates in {} chunks",updates.size());
            missingSignals();
            if (updates.isEmpty() && fixtures.isEmpty()) return true;
            pending = updates.iterator();
        }
        if (held.isEmpty()) {
            for (int i=0; i<(checking ? 8 : 16) && pending.hasNext(); i++) {
                var pos = pending.next();
                held.add(pos);
                world.getChunkSource().addRegionTicket(TICKET,pos,2,pos,true);
            }
        }
        elapsed++;
        for (var pos : held) if (!world.isPositionEntityTicking(pos.getWorldPosition())) return false;
        if (++settled < (checking ? 24 : 12)) return false;
        for (var pos : held) {
            var chunk = world.getChunkSource().getChunkNow(pos.x,pos.z);
            if (chunk == null) return false;
            if (!checking && platform != null) platform.repair(world,pos);
            if (chunk.getBlockTicks() instanceof LevelChunkTicks<Block> ticks && ticks.getAll().anyMatch(t -> t.type() instanceof TrackBlock)) return false;
            if (updates.contains(pos)) chunk.setUnsaved(true);
            for (var entity : chunk.getBlockEntities().values()) {
                if (entity instanceof StationBlockEntity station) {
                    if (checking && station.getStation()==null) return false;
                    fixtures.add(pos);
                } else if (entity instanceof SignalBlockEntity signal) {
                    if (checking && signal.getSignal()==null) {
                        if (signal.edgePoint.getTrackBlockState().getBlock() instanceof com.simibubi.create.content.trains.track.ITrackBlock || prior.containsKey(signal.getBlockPos())) return false;
                        Link.log("signal without target track deferred at "+signal.getBlockPos());
                        continue;
                    }
                    fixtures.add(pos);
                }
            }
        }
        release(world);
        if (pending.hasNext() || !scanned) return false;
        if (checking) return true;
        missingSignals();
        checking = true;
        pending = fixtures.iterator();
        return false;
    }
}
