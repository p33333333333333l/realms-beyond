package wanzi.compat.mixin;

import io.github.profetgit.countryroads.plan.EdgePlan;
import io.github.profetgit.countryroads.plan.Planner;
import io.github.profetgit.countryroads.world.StreetBands;
import io.github.profetgit.countryroads.world.TerrainSampler;
import io.github.profetgit.countryroads.world.VillageOracle;
import io.github.profetgit.countryroads.world.VillageOracle.Footprint;
import io.github.profetgit.countryroads.world.VillageOracle.Village;
import java.util.concurrent.ConcurrentHashMap;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.Redirect;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;
import wanzi.compat.StreetAccess;

@Mixin(value = Planner.class, remap = false)
abstract class RoadApproach {
    @Shadow @Final private TerrainSampler terrain;
    @Unique private ConcurrentHashMap<Long, Footprint> wanzi$approaches;

    // The -g:none compatibility build loses the line numbers Mixin needs for field initializers.
    // Acquire the per-planner cache here, never hold the monitor while sampling terrain.
    @Unique
    private synchronized ConcurrentHashMap<Long, Footprint> wanzi$cache() {
        if (wanzi$approaches == null) wanzi$approaches = new ConcurrentHashMap<>();
        return wanzi$approaches;
    }

    // Filter before Docking's 24 attempts, including wet retries and lastStreet shortcuts.
    // Never change the oracle's own bands: painting and building protection need all of them.
    @Redirect(method = "plan(Lio/github/profetgit/countryroads/plan/Edge;Ljava/util/List;Z[ZLit/unimi/dsi/fastutil/longs/LongOpenHashSet;II)Lio/github/profetgit/countryroads/plan/EdgePlan;",
        at = @At(value = "INVOKE", target = "Lio/github/profetgit/countryroads/world/VillageOracle;footprint(Lio/github/profetgit/countryroads/world/VillageOracle$Village;)Lio/github/profetgit/countryroads/world/VillageOracle$Footprint;"), require = 2)
    private Footprint wanzi$approach(VillageOracle source, Village village) {
        Footprint f = source.footprint(village);
        if (village.destination() || f.bands().isEmpty()) return f;
        return wanzi$cache().computeIfAbsent(village.key(), key -> {
            var c = village.pos();
            var connected = StreetAccess.reachable(f.bands().columns(), c.getX(), c.getY(), c.getZ(),
                (x, z) -> terrain.sample(x, z).water());
            if (connected.size() == f.bands().size()) return f;
            StreetBands streets = StreetView.create(connected, connected);
            return new Footprint(f.pieces(), f.streets(), streets, f.others(), f.doorWalks(), f.doorCols());
        });
    }

    // Docking can miss and fall back to a bounding box. Check the actual endpoints
    // before this candidate can become a trunk, even if it is the least bad retry.
    @Inject(method = "route", at = @At("RETURN"), cancellable = true)
    private void wanzi$validate(CallbackInfoReturnable<EdgePlan> result) {
        EdgePlan plan = result.getReturnValue();
        if (plan != null && (!wanzi$joins(plan, plan.edge.a(), 0)
                || !wanzi$joins(plan, plan.edge.b(), plan.length() - 1))) {
            result.setReturnValue(null);
        }
    }

    @Unique
    private boolean wanzi$joins(EdgePlan plan, Village village, int i) {
        // Destinations and door-only villages never use street docking. A shared
        // prefix joins an already accepted trunk, not necessarily a street block.
        Footprint f = wanzi$cache().get(village.key());
        if (f == null || plan.shared[i]) return true;
        int x = (int) Math.floor(plan.x[i]), z = (int) Math.floor(plan.z[i]);
        return f.bands().contains(x, z)
            && Math.abs(Math.round(plan.y[i]) - terrain.sample(x, z).water()) <= 1;
    }
}
