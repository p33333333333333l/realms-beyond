package wanzi.compat;

import java.util.ArrayDeque;
import java.util.HashSet;
import java.util.Set;
import java.util.function.Function;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;

final class IceSpike {
    enum Cell { EMPTY, ICE, SUPPORT }

    private static final int MAX_BLOCKS = 512;
    private static final Direction[] SIDES = Direction.values();

    private IceSpike() {}

    static Set<BlockPos> detached(Set<BlockPos> cuts, Function<BlockPos, Cell> read) {
        var seen = new HashSet<BlockPos>();
        var result = new HashSet<BlockPos>();
        for (var cut : cuts) {
            if (read.apply(cut) != Cell.EMPTY) continue;
            for (var side : SIDES) {
                var start = cut.relative(side);
                if (seen.contains(start) || read.apply(start) != Cell.ICE) continue;
                var group = new HashSet<BlockPos>();
                if (unsupported(start, group, seen, read)) result.addAll(group);
                seen.addAll(group);
            }
        }
        return result;
    }

    private static boolean unsupported(BlockPos start, Set<BlockPos> group, Set<BlockPos> seen,
                                       Function<BlockPos, Cell> read) {
        var pending = new ArrayDeque<BlockPos>();
        pending.add(start);
        group.add(start);
        while (!pending.isEmpty()) {
            var pos = pending.remove();
            for (var side : SIDES) {
                var next = pos.relative(side);
                if (group.contains(next)) continue;
                var cell = read.apply(next);
                if (cell == Cell.SUPPORT || seen.contains(next)) return false;
                if (cell == Cell.ICE) {
                    if (group.size() >= MAX_BLOCKS) return false;
                    group.add(next);
                    pending.add(next);
                }
            }
        }
        return true;
    }
}
