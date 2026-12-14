package wanzi.compat;

public final class LocateRange {
    private LocateRange() {}

    public static int rings(int original, String requested) {
        // Each ring spans 50 chunks. Searching 100 rings of rare peaks can stall the server.
        return "illagerstructures:monastery".equals(requested) ? Math.min(original, 4) : original;
    }
}
