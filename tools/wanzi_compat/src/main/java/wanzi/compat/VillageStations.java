package wanzi.compat;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public final class VillageStations {
    private static final Set<Long> seenSpawnEdges = ConcurrentHashMap.newKeySet();

    private static volatile RailBounds buildings;

    private VillageStations() {}

    public static void protect(RailBounds bounds) {
        buildings = bounds;
    }

    public static boolean fineZone(boolean zoned, int scale, int x, int z, int step) {
        var bounds = buildings;
        return zoned || scale == 1 && bounds != null && bounds.near(x * (step / 2), z * (step / 2)) != null;
    }

    public static boolean blocked(int ax, int az, int cx, int cz, int bx, int bz, int step) {
        var bounds = buildings;
        int half = step / 2;
        return bounds != null && bounds.crosses(ax * half, az * half, cx * half, cz * half, bx * half, bz * half);
    }

    public static boolean alreadyPlanned(Set<Long> submitted, Long key, boolean spawn, Map<Long, Boolean> results) {
        boolean first = spawn && seenSpawnEdges.add(key);
        return submitted.contains(key) && !(first && Boolean.FALSE.equals(results.get(key)));
    }

    public static void clearNetwork() {
        buildings = null;
        seenSpawnEdges.clear();
    }

    public static boolean overlaps(int[] centre, List<int[]> boxes) {
        for (int[] box : boxes) {
            if (centre[0] > box[0] && centre[0] < box[2] && centre[1] > box[1] && centre[1] < box[3]) return true;
        }
        return false;
    }
}
