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
        double velocity = 1;
        for (int t = 0; t < FountainTiming.RISE; t++) {
            double next = FountainTiming.ascent(t + 1) - FountainTiming.ascent(t);
            if (next <= 0 || next >= velocity) throw new AssertionError("Expected a slowing climb at " + t);
            velocity = next;
        }
        if (FountainTiming.ascent(0) != 0 || FountainTiming.ascent(FountainTiming.RISE) != 1
                || FountainTiming.charge(0) != FountainTiming.recoil(0)
                || FountainTiming.recoil(3) >= 0 || FountainTiming.recoil(16) != 0) {
            throw new AssertionError("Discontinuous launch or missing recoil");
        }
        var frame = KeyBar.FRAME;
        for (var a : frame) {
            for (var b : frame) {
                if (a != b && 2 * Math.abs(a.x() - b.x()) < a.width() + b.width()
                        && 2 * Math.abs(a.y() - b.y()) < a.height() + b.height()) {
                    throw new AssertionError("Overlapping winding key faces: " + a + " / " + b);
                }
            }
        }
        for (int variant = 0; variant < 4; variant++) {
            boolean outer = false;
            int quads = 0;
            var rays = Bloom.pattern(variant);
            var body = rays.stream().filter(r -> r.delay() < 5).toList();
            for (int axis = 0; axis < 3; axis++) {
                int index = axis;
                var span = body.stream().mapToDouble(r -> index == 0 ? r.x() : index == 1 ? r.y() : r.z()).summaryStatistics();
                if (span.getMin() > -5 || span.getMax() < 5) throw new AssertionError("Flat firework " + variant + " axis " + axis);
            }
            for (var ray : rays) {
                double radius = Math.hypot(Math.hypot(ray.x(), ray.y()), ray.z());
                if (radius > 12 && ray.delay() >= 5) outer = true;
                if (radius > 15 || ray.delay() + ray.life() > 50) throw new AssertionError("Firework clipped");
                quads += 1 + ray.trail();
            }
            if (!outer || quads > 2400) throw new AssertionError("Wrong spread or draw budget: " + variant);
        }
        System.out.println("Checked winding key faces, fountain timing and all four spatial patterns");
    }
}
