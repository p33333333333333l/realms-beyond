package wanzi.compat;

final class FountainTiming {
    static final int PERIOD = 120;

    static int delay(long tick, int lane) {
        int phase = 1 + Math.floorMod(lane, 2) * (PERIOD / 2);
        return Math.floorMod(phase - tick, PERIOD);
    }

    static int pattern(long tick, int lane) {
        return Math.floorMod(tick / PERIOD + 2 * (lane & 1), 4);
    }
}
