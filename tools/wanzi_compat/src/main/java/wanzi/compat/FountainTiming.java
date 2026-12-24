package wanzi.compat;

final class FountainTiming {
    static final int PERIOD = 120;

    static final int RISE = 26;

    static double ascent(double tick) {
        double left = 1 - Math.clamp(tick / RISE, 0, 1);
        return 1 - left * left * (.88 + .12 * left);
    }

    static float charge(float remaining) {
        float t = Math.clamp(1 - remaining / 22, 0, 1);
        return t * t * (3 - 2 * t);
    }

    static float recoil(float age) {
        if (age < 0 || age >= 16) return 0;
        return (float) (Math.exp(-.27 * age) * Math.cos(age * .91) * (1 - age / 16));
    }

    static int delay(long tick, int lane) {
        int phase = 1 + Math.floorMod(lane, 2) * (PERIOD / 2);
        return Math.floorMod(phase - tick, PERIOD);
    }

    static int pattern(long tick, int lane) {
        return Math.floorMod(tick / PERIOD + 2 * (lane & 1), 4);
    }
}
