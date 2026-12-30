package wanzi.compat;

import java.util.HashMap;
import java.util.Set;
import net.minecraft.core.BlockPos;
import static wanzi.compat.IceSpike.Cell.*;

public class IceSpikeTest {
    public static void main(String[] args) {
        var cut = new BlockPos(15, 90, -32);
        var cells = new HashMap<BlockPos, IceSpike.Cell>();
        var cap = Set.of(cut.above(), cut.above(2), cut.above(2).east(), cut.above(2).north());
        cap.forEach(p -> cells.put(p, ICE));
        cells.put(cut.below(), ICE);
        cells.put(cut.below(2), SUPPORT);
        cells.put(cut.east(4), ICE);
        var cuts = Set.of(cut, cut.east());
        check(cells, cuts, cap);
        var brace = cut.above(2).east(2);
        cells.put(brace, SUPPORT);
        check(cells, cuts, Set.of());
        cells.remove(brace);
        cells.put(cut, ICE);
        check(cells, cuts, Set.of());
        cells.remove(cut);
        cells.put(cut.west(), ICE);
        cells.put(cut.west(2), ICE);
        check(cells, Set.of(cut.west(3)), Set.of(cut.west(), cut.west(2)));
        for (int i = 2; i < 530; i++) cells.put(cut.west(i), ICE);
        check(cells, Set.of(cut), cap);
        System.out.println("Ice spikes: cross-chunk cut, separate root, lateral support, restored cut and size limit");
    }

    private static void check(HashMap<BlockPos, IceSpike.Cell> cells, Set<BlockPos> cuts, Set<BlockPos> expected) {
        var result = IceSpike.detached(cuts, p -> cells.getOrDefault(p, EMPTY));
        if (!result.equals(expected)) throw new AssertionError(result);
    }
}
