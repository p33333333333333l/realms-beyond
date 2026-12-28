package wanzi.rail;

import com.infiniterailways.terrain.RoutePathfinder.Kind;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import java.util.List;

public final class Bends {
    private static Waypoint point(int x, int z, int y, int dir) {
        return new Waypoint(x*32,z*32,y,Kind.TRACK,dir,x,z);
    }

    private static Waypoint rotate(Waypoint p) {
        return point(11-p.pz(),p.px()-57,(int)p.wy(),(p.tangentDir()+2)%8);
    }

    private static void check(Waypoint a, Waypoint middle, Waypoint b, List<Waypoint> expected) {
        for (int i=0; i<4; i++) {
            var routes = Bend.split(a,middle,b);
            if (!routes.contains(expected)) throw new AssertionError(routes);
            for (var path : routes) {
                if (path.getFirst()!=a || path.getLast()!=b || path.contains(middle)) throw new AssertionError(path);
            }
            a=rotate(a);
            middle=rotate(middle);
            b=rotate(b);
            expected=expected.stream().map(Bends::rotate).toList();
        }
    }

    public static void main(String[] args) {
        var a=point(70,45,78,4);
        var b=point(66,48,77,3);
        check(a,point(68,46,78,3),b,List.of(a,point(69,46,78,2),point(68,47,78,4),b));
        for (var invalid : List.of(point(68,46,81,3),point(68,46,78,-1),point(68,45,78,3),
                new Waypoint(2176,1472,78,Kind.STRUCTURE,3,68,46))) {
            if (!Bend.split(a,invalid,b).isEmpty()) throw new AssertionError(invalid);
        }
        var c=point(62,-189,83,0);
        var d=point(66,-188,83,1);
        check(c,point(64,-189,83,0),d,List.of(c,point(63,-190,83,6),point(64,-191,83,0),point(65,-190,83,2),d));
        check(c,point(64,-189,83,0),d,List.of(c,point(63,-190,83,6),point(64,-192,83,7),
            point(66,-193,83,0),point(67,-192,83,2),point(66,-189,83,3),d));
    }
}
