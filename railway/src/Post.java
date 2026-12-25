package wanzi.rail;

import java.lang.reflect.Constructor;
import java.util.function.Predicate;
import net.minecraft.core.BlockPos;
import net.minecraft.world.phys.Vec3;

public final class Post {
    private static final Constructor<?> LAYOUT;
    private static final Object GROUND, WALL;

    static {
        try {
            String name = "com.infiniterailways.placement.SignalPostLayout$";
            var mount = Class.forName(name+"Mount");
            GROUND = java.util.Arrays.stream(mount.getEnumConstants()).filter(e -> e.toString().equals("GROUND")).findFirst().orElseThrow();
            WALL = java.util.Arrays.stream(mount.getEnumConstants()).filter(e -> e.toString().equals("WALL_TOP")).findFirst().orElseThrow();
            LAYOUT = Class.forName(name+"Layout").getDeclaredConstructor(BlockPos.class,mount);
            LAYOUT.setAccessible(true);
        } catch (ReflectiveOperationException e) {
            throw new IllegalStateException(e);
        }
    }

    public static Object nearby(Vec3 point, int y, Vec3 along, int sign, Predicate<BlockPos> anchor, Predicate<Object> usable) {
        var outward = new Vec3(-along.z,0,along.x).normalize().scale(sign);
        for (int shift : new int[]{1,-1,2,-2,3,-3,0,4,-4,5,-5,6,-6}) {
            for (int offset : new int[]{3,4,-3,-4,5,-5,6,-6,7,-7,8,-8}) {
                var at = BlockPos.containing(point.add(along.normalize().scale(shift)).add(outward.scale(offset))).atY(y);
                try {
                    var layout = LAYOUT.newInstance(at,GROUND);
                    if (!usable.test(layout)) continue;
                    org.slf4j.LoggerFactory.getLogger("wanzi_rail").info("Rail service: signal {} beside {}",at,point);
                    return layout;
                } catch (ReflectiveOperationException e) {
                    throw new IllegalStateException(e);
                }
            }
        }
        for (int up : new int[]{1,2,3,4,5}) {
            for (int shift : new int[]{0,1,-1,2,-2,3,-3}) {
                for (int offset : new int[]{3,4,-3,-4,5,-5,6,-6,7,-7,8,-8}) {
                    var at = BlockPos.containing(point.add(along.normalize().scale(shift)).add(outward.scale(offset))).atY(y+up);
                    if (!anchor.test(at.north()) && !anchor.test(at.south()) && !anchor.test(at.east()) && !anchor.test(at.west())) continue;
                    try {
                        var layout = LAYOUT.newInstance(at,WALL);
                        if (!usable.test(layout)) continue;
                        org.slf4j.LoggerFactory.getLogger("wanzi_rail").info("Rail service: wall {} beside {}",at,point);
                        return layout;
                    } catch (ReflectiveOperationException e) {
                        throw new IllegalStateException(e);
                    }
                }
            }
        }
        return null;
    }
}
