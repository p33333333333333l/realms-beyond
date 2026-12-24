package wanzi.compat;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;

final class Bloom {
    static final int GOLD = 0xffb43a, WHITE = 0xfff7cf, ICE = 0x64eaff;
    private static final int ROSE = 0xff2755, MINT = 0x29ffab, BLUE = 0x6485ff;
    private static final double TURN = 2 * Math.PI;
    record Ray(double x, double y, double z, int color, double size, double delay, double life, int trail) {}

    private final Random random = new Random(1857);
    private final List<Ray> rays = new ArrayList<>();

    static List<Ray> pattern(int variant) {
        Bloom bloom = new Bloom();
        switch (variant) {
            case 0 -> bloom.star();
            case 1 -> bloom.frost();
            case 2 -> bloom.peony();
            case 3 -> bloom.orbit();
            default -> throw new IllegalArgumentException("Unknown firework " + variant);
        }
        bloom.corona(variant);
        return List.copyOf(bloom.rays);
    }

    private void ray(double x, double y, double z, int color, double size, double delay, int trail) {
        rays.add(new Ray(1.32 * x, 1.32 * y, 1.32 * z, color, size * random.nextDouble(1.05, 1.45), delay,
                28 + random.nextDouble(14), trail));
    }

    private void corona(int variant) {
        int count = switch (variant) {
            case 0 -> 15;
            case 1 -> 18;
            case 2 -> 27;
            default -> 24;
        };
        for (int i = 0; i < count; i++) {
            double angle = (i + .5) * TURN / count;
            double radius = random.nextDouble(8.7, 10.9);
            for (int j = -1; j <= 1; j++) {
                double a = angle + j * .038;
                double r = j == 0 ? radius : radius * .89;
                int color = j == 0 ? WHITE : variant == 1 ? BLUE : GOLD;
                ray(r * Math.sin(a), r * Math.cos(a), random.nextDouble(-3, 3), color,
                        j == 0 ? .24 : .15, 5 + i % 4, j == 0 ? 8 : 3);
            }
        }
    }

    private void star() {
        for (int i = 0; i < 10; i++) {
            double a = i * TURN / 10, b = (i + 1) * TURN / 10;
            double r = i % 2 == 0 ? 7 : 3.15, s = 10.15 - r;
            for (int j = 0; j < 12; j++) {
                double t = j / 12.0;
                double x = (1 - t) * r * Math.sin(a) + t * s * Math.sin(b);
                double y = (1 - t) * r * Math.cos(a) + t * s * Math.cos(b);
                ray(x, y, 0, j == 0 ? WHITE : ROSE, j == 0 ? .34 : .22, 0, j % 3 == 0 ? 6 : 1);
                if (j % 2 == 0) ray(x * .63, y * .63, .18, GOLD, .17, 4, 2);
            }
            for (int k = -1; k <= 1; k++) {
                double angle = a + k * .062;
                double length = r + (k == 0 ? 2.5 : 1.4);
                ray(length * Math.sin(angle), length * Math.cos(angle), -.5, GOLD, .17, 2, 10);
            }
        }
    }

    private void frost() {
        for (int i = 0; i < 6; i++) {
            double a = i * TURN / 6, x = Math.sin(a), y = Math.cos(a);
            for (int j = 1; j <= 16; j++) {
                ray(.46 * j * x, .46 * j * y, 0, j % 4 == 0 ? WHITE : ICE, j == 16 ? .38 : .2, 0, 2);
            }
            for (int side : new int[]{-1, 1}) {
                for (int j = 1; j <= 5; j++) {
                    double d = .34 * side * j;
                    for (double node : new double[]{2.75, 4.9}) {
                        double r = node + .21 * j;
                        ray(r * x + d * y, r * y - d * x, 0, j == 5 ? WHITE : ICE, .18, 3, 2);
                    }
                }
            }
            a += TURN / 12;
            ray(4 * Math.sin(a), 4 * Math.cos(a), .3, BLUE, .28, 2, 8);
            ray(8 * Math.sin(a), 8 * Math.cos(a), .3, WHITE, .22, 5, 5);
        }
    }

    private void peony() {
        for (int i = 0; i < 116; i++) {
            double y = (i + .5) / 58 - 1, a = i * 2.399963;
            double radius = random.nextDouble(6.6, 8.7), r = radius * Math.sqrt(1 - y * y);
            int color = i % 5 == 0 ? GOLD : (i % 2 == 0 ? MINT : ROSE);
            ray(r * Math.cos(a), radius * y, r * Math.sin(a), color, .235, random.nextDouble(2), 8);
        }
        for (int i = 0; i < 34; i++) {
            double a = i * TURN / 34;
            double r = random.nextDouble(2.4, 4.4);
            ray(r * Math.cos(a), r * Math.sin(a), 0, GOLD, .18, 6, 7);
        }
    }

    private void orbit() {
        for (int i = 0; i < 138; i++) {
            double a = TURN * i / 138, x = 8.7 * Math.cos(a), y = 2.32 * Math.sin(a);
            ray(x, y + x * .33, y * 3, i % 6 == 0 ? WHITE : GOLD, .21, 3, 1);
            if (i % 3 == 0) ray(x * .84, y * .84 + x * .28, y * 2.5, ROSE, .14, 5, 1);
        }
        for (int i = 0; i < 60; i++) {
            double a = TURN * i / 60, r = random.nextDouble(2.1, 3.6);
            ray(r * Math.cos(a), r * Math.sin(a), random.nextDouble(-1, 1), i % 2 == 0 ? ICE : BLUE, .21, 0, 7);
        }
    }
}
