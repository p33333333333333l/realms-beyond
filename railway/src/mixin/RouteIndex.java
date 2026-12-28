package wanzi.rail.mixin;

import com.infiniterailways.network.ChunkRouteIndex;
import com.infiniterailways.terrain.RoutePathfinder.Result;
import java.util.Set;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.gen.Accessor;

@Mixin(value = ChunkRouteIndex.class, remap = false)
public interface RouteIndex {
    @Accessor("ROUTES")
    static Set<Result> routes() { throw new AssertionError(); }
}
