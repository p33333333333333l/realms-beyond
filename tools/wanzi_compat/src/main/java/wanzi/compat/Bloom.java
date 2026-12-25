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
            case 0 -> 18;
            case 1 -> 20;
            case 2 -> 27;
            default -> 24;
        };
        for (int i = 0; i < count; i++) {
            double y = (2.0 * i + 1) / count - 1, width = Math.sqrt(1 - y * y);
            double radius = random.nextDouble(9.5, 10.9);
            for (int j = -1; j <= 1; j++) {
                double a = i * 2.399963 + j * .067;
                double r = j == 0 ? radius : radius * .89;
                int color = j == 0 ? WHITE : variant == 1 ? BLUE : GOLD;
                ray(r * width * Math.sin(a), r * y, r * width * Math.cos(a), color,
                        j == 0 ? .24 : .15, 5 + i % 4, j == 0 ? 8 : 3);
            }
        }
    }

    private void star() {
        for (int i = 0; i < 10; i++) {
            double a = i * TURN / 10, b = (i + 1) * TURN / 10;
            double r = i % 2 == 0 ? 7.6 : 3.42;
            double s = i % 2 == 0 ? 3.42 : 7.6;
            for (int j = 0; j < 11; j++) {
                double t = j / 11.0;
                double x = (1 - t) * r * Math.sin(a) + t * s * Math.sin(b);
                double y = (1 - t) * r * Math.cos(a) + t * s * Math.cos(b);
                double fold = (r - s) * (.5 - t);
                int trail = j == 0 ? 8 : 2;
                ray(x, .61 * y - .52 * fold, .79 * y + .41 * fold,
                        j == 0 ? WHITE : ROSE, j == 0 ? .33 : .21, 0, trail);
                ray(.38 * y - .29 * x, .74 * y + .15 * x, .82 * x,
                        j == 0 ? WHITE : GOLD, j == 0 ? .3 : .17, 3, trail);
            }
        }
    }

    private void frost() {
        for (int i = 0; i < 8; i++) {
            double a = i * TURN / 6;
            double x = i < 6 ? .95 * Math.sin(a) : 0;
            double y = i < 6 ? .95 * Math.cos(a) : 0;
            double z = (i % 2 == 0 ? 1 : -1) * (i < 6 ? .31 : 1);
            for (int j = 1; j <= 13; j++) {
                double r = .6 * j;
                ray(r * x, r * y, r * z, j == 13 ? WHITE : ICE, j == 13 ? .34 : .2, 0, 2);
            }
            for (int side = -1; side <= 1; side += 2) {
                for (int j = 1; j <= 4; j++) {
                    double d = .45 * side * j;
                    for (double node : new double[]{2.75, 4.9}) {
                        double r = node + .29 * j;
                        ray(r * x + d * Math.cos(a), r * y - d * Math.sin(a), r * z,
                                j == 4 ? WHITE : i < 6 ? ICE : BLUE, .19, 3, 2);
                    }
                }
            }
        }
    }

    private void peony() {
        shell(116, 6.6, 8.7, false);
        shell(34, 2.4, 4.4, true);
    }

    private void shell(int count, double min, double max, boolean core) {
        for (int i = 0; i < count; i++) {
            double y = (2.0 * i + 1) / count - 1, a = i * 2.399963;
            double radius = random.nextDouble(min, max), r = radius * Math.sqrt(1 - y * y);
            int color = core ? GOLD : i % 5 == 0 ? GOLD : (i % 2 == 0 ? MINT : ROSE);
            ray(r * Math.cos(a), radius * y, r * Math.sin(a), color, core ? .18 : .235,
                    core ? 6 : random.nextDouble(2), core ? 7 : 8);
        }
    }

    private void orbit() {
        for (int i = 0; i < 112; i++) {
            double a = TURN * i / 112, x = 8.6 * Math.cos(a), z = 8.6 * Math.sin(a);
            ray(.94 * x, .34 * x + .23 * z, .97 * z, i % 8 == 0 ? WHITE : GOLD, .21, 2, 1);
            ray(.76 * x, -.42 * x + .65 * z, .48 * z, i % 8 == 0 ? WHITE : ROSE, .17, 4, 1);
        }
        for (int i = 0; i < 54; i++) {
            double y = (i + .5) / 27 - 1, a = i * 2.399963;
            double r = 3.2 * Math.sqrt(1 - y * y);
            ray(r * Math.cos(a), 3.2 * y, r * Math.sin(a), i % 2 == 0 ? ICE : BLUE, .21, 0, 6);
        }
    }
}
