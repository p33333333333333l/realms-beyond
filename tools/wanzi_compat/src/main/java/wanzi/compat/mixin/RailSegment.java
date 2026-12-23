package wanzi.compat.mixin;

import com.infiniterailways.config.RailwayConfig;
import com.infiniterailways.placement.SegmentTrackPlacer;
import com.infiniterailways.placement.TrackWidth;
import com.infiniterailways.placement.WaypointDirectionResolver.SegmentDirection;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import java.util.UUID;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.RailStructures;

@Mixin(value = SegmentTrackPlacer.class, remap = false)
abstract class RailSegment {
    @Inject(method = "place", at = @At("HEAD"), cancellable = true)
    private static void protectCut(ServerLevel level, UUID id, Waypoint a, Waypoint b, SegmentDirection in,
                                   SegmentDirection out, CallbackInfoReturnable<SegmentTrackPlacer.Result> result) {
        var config = RailwayConfig.COMMON;
        int reach = TrackWidth.halfWidth(a, b) + Math.max(config.vegetationClearWidth.get(), config.cutMaxWidth.get() + 2) + 1;
        var tracks = SegmentTrackPlacer.predictTracks(level, a, b);
        if (tracks.isEmpty()) {
            result.setReturnValue(SegmentTrackPlacer.Result.FAILURE);
            return;
        }
        for (var track : tracks) {
            int minX = Integer.MAX_VALUE, minZ = Integer.MAX_VALUE, maxX = Integer.MIN_VALUE, maxZ = Integer.MIN_VALUE;
            for (var point : track) {
                int x = (int)Math.floor(point.x), z = (int)Math.floor(point.z);
                minX = Math.min(minX, x);
                maxX = Math.max(maxX, x);
                minZ = Math.min(minZ, z);
                maxZ = Math.max(maxZ, z);
            }
            if (RailStructures.intersects(level, minX - reach, minZ - reach, maxX + reach, maxZ + reach,
                    (box, column) -> track.stream().anyMatch(p -> (column || box.maxY() >= p.y - 12)
                            && box.intersects((int)Math.floor(p.x) - reach, (int)Math.floor(p.z) - reach,
                            (int)Math.floor(p.x) + reach, (int)Math.floor(p.z) + reach)))) {
                result.setReturnValue(SegmentTrackPlacer.Result.FAILURE);
                return;
            }
        }
    }
}
