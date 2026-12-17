package wanzi.compat;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

public final class VillageStations {
    private static final Set<Long> seenSpawnEdges = ConcurrentHashMap.newKeySet();

    private VillageStations() {}

    // Proximity scans restore failed routes as submitted, without a retry ledger.
    // Only the first scan of an edge may reopen a failure from an earlier session.
    public static boolean alreadyPlanned(Set<Long> submitted, Long key, boolean spawn, Map<Long, Boolean> results) {
        boolean first = spawn && seenSpawnEdges.add(key);
        return submitted.contains(key) && !(first && Boolean.FALSE.equals(results.get(key)));
    }

    public static void clearNetwork() {
        seenSpawnEdges.clear();
    }

    // confirmedBoxes includes the platform clearance. Touching its edge is safe.
    public static boolean overlaps(int[] centre, List<int[]> boxes) {
        for (int[] box : boxes) {
            if (centre[0] > box[0] && centre[0] < box[2] && centre[1] > box[1] && centre[1] < box[3]) return true;
        }
        return false;
    }
}
