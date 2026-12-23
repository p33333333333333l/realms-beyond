package wanzi.compat;

import it.unimi.dsi.fastutil.longs.Long2IntOpenHashMap;
import it.unimi.dsi.fastutil.longs.LongArrayFIFOQueue;
import it.unimi.dsi.fastutil.longs.LongOpenHashSet;
import java.util.List;
import java.util.function.IntBinaryOperator;

public final class StreetAccess {
    private StreetAccess() {}

    // Same encoding as StreetBands.pack, including negative Z at a region boundary.
    private static long column(int x, int z) {
        return (long) x << 32 | (z & 0xffffffffL);
    }

    private static long neighbor(long key, int direction) {
        int x = (int) (key >> 32), z = (int) key;
        return switch (direction) {
            case 0 -> column(x - 1, z);
            case 1 -> column(x + 1, z);
            case 2 -> column(x, z - 1);
            default -> column(x, z + 1);
        };
    }

    // Village grading can move a sharp ledge several blocks relative to terrain sampling.
    // Keep four street steps clear of abrupt drops larger than the docking tolerance.
    private static void avoidLedges(Long2IntOpenHashMap heights) {
        var buffer = new LongOpenHashSet();
        for (long key : heights.keySet()) {
            int y = heights.get(key);
            for (int i = 0; i < 4; i++) {
                if (Math.abs(y - heights.getOrDefault(neighbor(key, i), y)) > 4) {
                    buffer.add(key);
                    break;
                }
            }
        }
        for (int step = 0; step < 4 && !buffer.isEmpty(); step++) {
            var next = new LongOpenHashSet();
            for (long key : buffer) {
                heights.remove(key);
                for (int i = 0; i < 4; i++) {
                    long n = neighbor(key, i);
                    if (heights.containsKey(n) && !buffer.contains(n)) next.add(n);
                }
            }
            buffer = next;
        }
        for (long key : buffer) heights.remove(key);
    }

    public static LongOpenHashSet reachable(List<int[]> streets, int cx, int cy, int cz, IntBinaryOperator surface) {
        var heights = new Long2IntOpenHashMap(streets.size());
        for (int[] p : streets) heights.put(column(p[0], p[1]), surface.applyAsInt(p[0], p[1]));
        avoidLedges(heights);
        var reached = new LongOpenHashSet();
        var queue = new LongArrayFIFOQueue();
        for (long key : heights.keySet()) {
            // A village centre is often a well or plaza, not itself a street block.
            // Allow one chunk around it, but not an unrelated tier of the hillside.
            int dx = (int) (key >> 32) - cx, dz = (int) key - cz;
            if (dx * dx + dz * dz <= 16 * 16 && Math.abs(heights.get(key) - cy) <= 6) {
                reached.add(key);
                queue.enqueue(key);
            }
        }
        while (!queue.isEmpty()) {
            long key = queue.dequeueLong();
            int y = heights.get(key);
            for (int i = 0; i < 4; i++) {
                long next = neighbor(key, i);
                if (heights.containsKey(next) && Math.abs(heights.get(next) - y) <= 1 && reached.add(next)) {
                    queue.enqueue(next);
                }
            }
        }
        return reached;
    }
}
