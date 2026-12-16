package wanzi.compat;

import java.util.List;

public final class VillageStations {
    private VillageStations() {}

    // confirmedBoxes includes the platform clearance. Touching its edge is safe.
    public static boolean overlaps(int[] centre, List<int[]> boxes) {
        for (int[] box : boxes) {
            if (centre[0] > box[0] && centre[0] < box[2] && centre[1] > box[1] && centre[1] < box[3]) return true;
        }
        return false;
    }
}
