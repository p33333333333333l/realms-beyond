package wanzi.rail.mixin;

import com.infiniterailways.placement.TrackSignals;
import com.infiniterailways.placement.WaypointDirectionResolver.SegmentDirection;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import java.util.Set;
import java.util.UUID;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Invoker;

@Mixin(value = TrackSignals.class, remap = false)
public interface BridgeSignals {
    @Invoker("finishGeneration")
    static void finish(ServerLevel world, UUID id, Waypoint a, Waypoint b, Set<ChunkPos> chunks, Runnable signals) {
        throw new AssertionError();
    }

    @Invoker("queueLineSignals")
    static void queue(ServerLevel world, Waypoint a, Waypoint b, SegmentDirection in, SegmentDirection out) {
        throw new AssertionError();
    }
}
