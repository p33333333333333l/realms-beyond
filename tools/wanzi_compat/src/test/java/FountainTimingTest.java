package wanzi.compat;

import java.util.HashSet;

public class FountainTimingTest {
    public static void main(String[] args) {
        for (int lane : new int[]{-2, -1, 0, 1}) {
            var patterns = new HashSet<Integer>();
            int delay = FountainTiming.delay(0, lane);
            for (long tick = 0; tick < 480; tick++) {
                int remaining = FountainTiming.delay(tick, lane);
                if (remaining == 0) {
                    patterns.add(FountainTiming.pattern(tick, lane));
                    delay = 120;
                } else if (remaining != delay) {
                    throw new AssertionError("Off-beat after reload at tick " + tick);
                }
                if (Math.abs(remaining - FountainTiming.delay(tick, lane + 1)) != 60) {
                    throw new AssertionError("Adjacent fountains must alternate");
                }
                delay--;
            }
            if (patterns.size() != 4) throw new AssertionError(patterns);
        }
        System.out.println("Checked fountain stagger, reload alignment and all four patterns");
    }
}
