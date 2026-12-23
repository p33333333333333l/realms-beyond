package wanzi.compat;

public final class LocateRange {
    private LocateRange() {}

    public static int rings(int original, String requested) {
        return "illagerstructures:monastery".equals(requested) ? Math.min(original, 4) : original;
    }
}
