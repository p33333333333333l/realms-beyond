package wanzi.rail.mixin;

import com.infiniterailways.network.RouteNetwork;
import com.infiniterailways.terrain.RoutePathfinder.Result;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

@Mixin(value = RouteNetwork.class, remap = false)
public interface BranchIndex {
    @Accessor("TRACK")
    static ConcurrentHashMap<Long,List<Result>> tracks() { throw new AssertionError(); }
}
