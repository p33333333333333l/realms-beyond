package wanzi.compat.mixin;

import com.infiniterailways.graph.NodeGraph;
import com.infiniterailways.placement.StationPlacer;
import com.infiniterailways.terrain.TerrainSampler;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.compat.RailStructures;

@Mixin(value = StationPlacer.class, remap = false)
abstract class RailStation {
    @Unique private static final Set<Long> wanzi$blocked = ConcurrentHashMap.newKeySet();

    @Inject(method = "clearPlaced", at = @At("HEAD"))
    private static void resetBlocked(CallbackInfo ci) {
        wanzi$blocked.clear();
    }

    @Inject(method = "queueStationPlacement", at = @At("HEAD"), cancellable = true)
    private static void skipBlocked(ServerLevel level, NodeGraph.StationNode node, TerrainSampler sampler, CallbackInfo ci) {
        if (wanzi$blocked.contains(NodeGraph.identity(node))) ci.cancel();
    }

    @Inject(method = "placeStationInternal", at = @At("HEAD"), cancellable = true)
    private static void protectStation(StationPlacer.StationPlacementTask task, CallbackInfo ci) {
        int[] f = task.layout().footprint();
        if (RailStructures.intersects(task.level(), f[0] - 20, f[2] - 20, f[1] + 20, f[3] + 20,
                (box, column) -> column || box.maxY() >= task.layout().origin().getY() - 20)) {
            wanzi$blocked.add(NodeGraph.identity(task.node()));
            ci.cancel();
        }
    }
}
