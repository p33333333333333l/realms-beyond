package wanzi.compat;

import it.unimi.dsi.fastutil.longs.Long2ObjectOpenHashMap;
import java.util.ArrayList;
import java.util.List;

public final class RailBounds {
    private static final int MARGIN = 20;
    private final Long2ObjectOpenHashMap<List<int[]>> tiles = new Long2ObjectOpenHashMap<>();
    private final int cell;

    public RailBounds(List<int[]> boxes, int cell) {
        this.cell = cell;
        int reach = cell / 2 + MARGIN;
        for (int[] box : boxes) {
            for (int x = Math.floorDiv(box[0] - reach, cell); x <= Math.floorDiv(box[2] + reach, cell); x++) {
                for (int z = Math.floorDiv(box[1] - reach, cell); z <= Math.floorDiv(box[3] + reach, cell); z++) {
                    tiles.computeIfAbsent(key(x, z), k -> new ArrayList<>()).add(box);
                }
            }
        }
    }

    public static int[] villageCandidate(int chunkX, int chunkZ) {
        int x = chunkX * 16, z = chunkZ * 16;
        return new int[]{x - 80, z - 80, x + 95, z + 95};
    }

    private static long key(int x, int z) {
        return (long)x << 32 | (z & 0xffffffffL);
    }

    List<int[]> near(int x, int z) {
        return tiles.get(key(Math.floorDiv(x, cell), Math.floorDiv(z, cell)));
    }

    public int exits(int x, int z, boolean ns) {
        if (station(x, z, ns)) return -1;
        int score = 0;
        for (int sign : new int[]{-1, 1}) {
            int dx = ns ? 0 : cell * sign, dz = ns ? cell * sign : 0;
            for (int i = 1; i <= 2; i++) {
                int cx = x + dx * i, cz = z + dz * i;
                if (crosses(cx - dx / 2, cz - dz / 2, cx, cz, cx + dx / 2, cz + dz / 2)) break;
                score++;
            }
        }
        return score;
    }

    public boolean station(int x, int z, boolean ns) {
        var boxes = near(x, z);
        if (boxes == null) return false;
        int along = cell / 2 + MARGIN;
        int rx = ns ? 40 : along;
        int rz = ns ? along : 40;
        for (int[] b : boxes) {
            if (x + rx >= b[0] && x - rx <= b[2] && z + rz >= b[1] && z - rz <= b[3]) return true;
        }
        return false;
    }

    public boolean crosses(int ax, int az, int cx, int cz, int bx, int bz) {
        var boxes = near(cx, cz);
        if (boxes == null) return false;
        int dx = bx - ax, dz = bz - az;
        int bend = dx * (cz - az) - dz * (cx - ax);
        for (int i = 0; i < boxes.size(); i++) {
            int[] b = boxes.get(i);
            int left = b[0] - MARGIN, right = b[2] + MARGIN, top = b[1] - MARGIN, bottom = b[3] + MARGIN;
            if (Math.max(ax, bx) < left || Math.min(ax, bx) > right || Math.max(az, bz) < top || Math.min(az, bz) > bottom) continue;
            int low = dx * ((dx > 0 ? top : bottom) - az) - dz * ((dz > 0 ? right : left) - ax);
            int high = dx * ((dx > 0 ? bottom : top) - az) - dz * ((dz > 0 ? left : right) - ax);
            if (low <= Math.max(0, bend) && high >= Math.min(0, bend)) return true;
        }
        return false;
    }
}
