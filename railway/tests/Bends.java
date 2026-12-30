package wanzi.rail;

import com.infiniterailways.terrain.RoutePathfinder.Kind;
import com.infiniterailways.terrain.RoutePathfinder.Waypoint;
import java.util.List;

public final class Bends {
    private static Waypoint point(int x, int z, int y, int dir) {
        return new Waypoint(x*32,z*32,y,Kind.TRACK,dir,x,z);
    }

    private static Waypoint rotate(Waypoint p) {
        return new Waypoint(352-p.wz(),p.wx()-1824,p.wy(),p.kind(),(p.tangentDir()+2)%8,11-p.pz(),p.px()-57);
    }

    private static void check(Waypoint a, Waypoint middle, Waypoint b, List<Waypoint> expected) {
        check(List.of(a,middle,b),expected);
    }

    private static void check(List<Waypoint> original, List<Waypoint> expected) {
        for (int i=0; i<4; i++) {
            var routes = Bend.split(original.toArray(Waypoint[]::new));
            if (!routes.contains(expected)) throw new AssertionError(routes);
            for (var path : routes) {
                if (path.getFirst()!=original.getFirst() || path.getLast()!=original.getLast()) throw new AssertionError(path);
                for (var p:original.subList(1,original.size()-1)) if (path.contains(p)) throw new AssertionError(path);
                for (int k=1;k<path.size();k++) if (Math.abs(path.get(k).wy()-path.get(k-1).wy())>2) throw new AssertionError(path);
            }
            original=original.stream().map(Bends::rotate).toList();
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
        var slope=point(14,-78,82,1);
        var exit=point(18,-77,78,0);
        check(slope,point(16,-77,80,0),exit,List.of(slope,point(15,-76,80,2),point(16,-75,80,0),point(17,-76,80,6),exit));
        check(slope,point(16,-77,80,0),exit,List.of(slope,point(15,-76,80,2),point(16,-75,80,0),
            new Waypoint(564,-2432,78,Kind.TRACK,6,18,-76),exit));
        var west=point(-26,-127,108,4);
        var south=point(-31,-124,102,2);
        check(List.of(west,point(-28,-127,106,4),point(-30,-126,104,3),south),List.of(west,
            new Waypoint(-864,-4048,107,Kind.TRACK,3,-27,-126),point(-28,-126,106,4),
            new Waypoint(-976,-4032,104,Kind.TRACK,4,-30,-126),south));
        if (!Bend.split(west,point(-28,-127,106,4),point(-30,-126,104,3),point(-31,-124,101,2)).isEmpty()) throw new AssertionError();
        var c=point(62,-189,83,0);
        var d=point(66,-188,83,1);
        check(c,point(64,-189,83,0),d,List.of(c,point(63,-190,83,6),point(64,-191,83,0),point(65,-190,83,2),d));
        check(c,point(64,-189,83,0),d,List.of(c,point(63,-190,83,6),point(64,-192,83,7),
            point(66,-193,83,0),point(67,-192,83,2),point(66,-189,83,3),d));
    }
}
