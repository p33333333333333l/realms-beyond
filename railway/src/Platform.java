package wanzi.rail;

import com.infiniterailways.placement.StationPlacer.StationExitInfo;
import com.simibubi.create.content.trains.track.TrackBlock;
import com.simibubi.create.content.trains.track.TrackShape;
import java.util.*;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Blocks;

final class Platform {
    private final Map<ChunkPos,Map<BlockPos,Direction>> tracks = new HashMap<>();
    private final Survey survey = new Survey();

    Platform(Stations.Pair pair) throws Exception {
        survey.protectBuilds();
        add(pair.from().info());
        add(pair.to().info());
    }

    private void add(StationExitInfo info) {
        var layout = info.layout();
        var dir = info.isNS() ? Direction.SOUTH : Direction.EAST;
        for (var lateral : layout.tracks()) {
            var start = layout.trackBlock(lateral,layout.trackLow());
            for (int i=0; i<=info.highEnd()-info.lowEnd(); i++) {
                var p = start.relative(dir,i);
                tracks.computeIfAbsent(new ChunkPos(p),k -> new HashMap<>()).put(p,dir);
            }
        }
    }

    void repair(ServerLevel world, ChunkPos chunk) {
        var positions = tracks.remove(chunk);
        if (positions==null) return;
        for (var entry : positions.entrySet()) {
            var p = entry.getKey();
            var dir = entry.getValue();
            var state = world.getBlockState(p);
            if (!(state.getBlock() instanceof TrackBlock) || state.getValue(TrackBlock.HAS_BE)
                    || state.getValue(TrackBlock.SHAPE)!=(dir==Direction.EAST ? TrackShape.XO : TrackShape.ZO)) continue;
            for (int n=1; n<=3; n++) {
                var gap = p.relative(dir,n);
                if (!world.isEmptyBlock(gap) || survey.protectedAt(gap.getX(),gap.getZ())) break;
                var end = gap.relative(dir);
                if (world.getBlockState(end)!=state) continue;
                if (survey.protectedAt(end.getX(),end.getZ())) break;
                for (int i=1; i<=n; i++) {
                    var at = p.relative(dir,i);
                    if (world.isEmptyBlock(at.below()) && world.getBlockState(p.below()).is(Blocks.TUFF) && world.getBlockState(end.below()).is(Blocks.TUFF)) {
                        world.setBlock(at.below(),Blocks.TUFF.defaultBlockState(),3);
                    }
                    world.setBlock(at,state,3);
                }
                org.slf4j.LoggerFactory.getLogger("wanzi_rail").info("Rail service: restored {} platform tracks at {}",n,gap);
                break;
            }
        }
    }
}
