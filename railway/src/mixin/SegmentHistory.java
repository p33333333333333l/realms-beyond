package wanzi.rail.mixin;

import com.infiniterailways.network.RouteSavedData;
import com.infiniterailways.placement.ChunkTrackPlacer.SegmentKey;
import java.util.Set;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

@Mixin(value = RouteSavedData.class, remap = false)
public interface SegmentHistory {
    @Accessor("doneSegments") Set<SegmentKey> wanzi$built();
    @Accessor("stationExitRepairs") Set<SegmentKey> wanzi$repairs();
}
