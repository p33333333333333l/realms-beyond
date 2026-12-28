package wanzi.rail.mixin;

import com.infiniterailways.placement.ChunkTrackPlacer;
import com.infiniterailways.placement.ChunkTrackPlacer.SegmentKey;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Invoker;

@Mixin(value = ChunkTrackPlacer.class, remap = false)
public interface SegmentQueue {
    @Invoker("isQueued") static boolean queued(SegmentKey key) { throw new AssertionError(); }
    @Invoker("isPlaced") static boolean placed(SegmentKey key) { throw new AssertionError(); }
}
