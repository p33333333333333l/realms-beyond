package wanzi.rail;

import com.infiniterailways.network.*;
import com.infiniterailways.placement.ChunkTrackPlacer;
import com.infiniterailways.terrain.RoutePathfinder.*;
import java.util.*;
import net.minecraft.server.level.ServerLevel;
import wanzi.rail.mixin.*;

record Bend(int start, List<Waypoint> replacement) {
    private static final int[] X = {1,1,0,-1,-1,-1,0,1};
    private static final int[] Z = {0,1,1,1,0,-1,-1,-1};

    static List<List<Waypoint>> split(Waypoint a, Waypoint mid, Waypoint b) {
        for (var p : List.of(a,mid,b)) {
            if (p.kind()!=Kind.TRACK || p.tangentDir()<0 || p.tangentDir()>7 || p.wx()!=32*p.px() || p.wz()!=32*p.pz()) return List.of();
        }
        if (Math.abs(a.wy()-mid.wy())>1 || Math.abs(b.wy()-mid.wy())>1 || !joins(a,mid) || !joins(mid,b)) return List.of();
        var result = new ArrayList<List<Waypoint>>();
        int d = mid.tangentDir();
        for (int turn : new int[]{-1,1}) {
            int side = (d&1)==0 ? 2 : 1;
            int first = (d+turn*side+8)%8, last = (d-turn*side+8)%8;
            if (!fits(a.tangentDir(),first) || !fits(last,b.tangentDir())) continue;
            var p=next(a,first,mid.wy());
            var q=side==1 ? p : next(p,d,mid.wy());
            var r=next(q,last,mid.wy());
            if (joins(r,b)) result.add(side==1 ? List.of(a,p,r,b) : List.of(a,p,q,r,b));
        }
        if ((d&1)==0) for (int turn : new int[]{-1,1}) {
            var wide = new ArrayList<Waypoint>();
            wide.add(a);
            for (int delta : new int[]{2,1,0,-2,-3}) {
                int dir=(d+turn*delta+8)%8;
                if (!fits(wide.getLast().tangentDir(),dir)) break;
                wide.add(next(wide.getLast(),dir,mid.wy()));
            }
            if (wide.size()==6 && fits(wide.getLast().tangentDir(),b.tangentDir()) && joins(wide.getLast(),b)) {
                wide.add(b);
                result.add(List.copyOf(wide));
                if (b.tangentDir()==(d-turn+8)%8 && mid.wy()==b.wy()) {
                    int in=wide.get(5).tangentDir();
                    int x=b.px()-(X[in]+X[b.tangentDir()])/2;
                    int z=b.pz()-(Z[in]+Z[b.tangentDir()])/2;
                    wide.set(5,new Waypoint(32*x,32*z,b.wy(),Kind.TRACK,in,x,z));
                    result.add(List.copyOf(wide));
                }
            }
        }
        return result;
    }

    private static boolean fits(int a, int b) { return X[a]*X[b]+Z[a]*Z[b]>=0; }

    private static Waypoint next(Waypoint p, int direction, double y) {
        int x=p.px()+X[p.tangentDir()]+X[direction], z=p.pz()+Z[p.tangentDir()]+Z[direction];
        return new Waypoint(x*32,z*32,y,Kind.TRACK,direction,x,z);
    }

    private static boolean joins(Waypoint a, Waypoint b) {
        return a.px()+X[a.tangentDir()]==b.px()-X[b.tangentDir()] && a.pz()+Z[a.tangentDir()]==b.pz()-Z[b.tangentDir()];
    }

    private static List<Integer> missing(RouteSavedData data, Result route) {
        var path=route.path();
        var missing=new ArrayList<Integer>();
        for (int i=1;i<path.size();i++) {
            if (path.get(i).kind()!=null && !data.isSegmentDone(ChunkTrackPlacer.segKey(path.get(i-1),path.get(i)))) missing.add(i);
        }
        return missing;
    }

    static boolean interrupted(RouteSavedData data, Result route) {
        var gaps=missing(data,route);
        return gaps.size()==2 && gaps.getFirst()>1 && gaps.getLast()==gaps.getFirst()+1 && gaps.getLast()+1<route.path().size();
    }

    static List<Bend> options(RouteSavedData data, Result route) {
        if (!data.getForeignRoutes().isEmpty() || !interrupted(data,route)) return List.of();
        var path=route.path();
        var missing=missing(data,route);
        Link.log("unbuilt segments "+missing);
        int i=missing.getFirst();
        if (i<2 || i+2>=path.size()) return List.of();
        var a=path.get(i-1); var mid=path.get(i); var b=path.get(i+1);
        var points=split(a,mid,b);
        if (points.isEmpty()) Link.log("unsupported bend "+List.of(a,mid,b));
        var options=new ArrayList<Bend>();
        for (var option:points) {
            var bend=new Bend(i-1,option);
            if (bend.available(data,route)) options.add(bend);
        }
        return options;
    }

    private boolean reject(String reason) {
        Link.log("bend rejected: "+reason);
        return false;
    }

    boolean available(RouteSavedData data, Result original) {
        if (!data.getForeignRoutes().isEmpty()) return reject("foreign routes present");
        var path=original.path();
        var interior=new ArrayList<>(replacement.subList(1,replacement.size()-1));
        interior.add(path.get(start+1));
        for (var entry : data.getAllRoutes().values()) {
            var other=entry.result().path();
            for (int i=0;i<other.size();i++) {
                if (entry.result()==original && i==start+1) continue;
                var point=other.get(i);
                for (var p:interior) if (point.px()==p.px() && point.pz()==p.pz()) return reject("shared point "+point);
            }
        }
        var history=(SegmentHistory)(Object)data;
        for (var set : List.of(history.wanzi$built(),history.wanzi$repairs())) for (var key:set) {
            for (var p:interior) if (key.pxa()==p.px() && key.pza()==p.pz() || key.pxb()==p.px() && key.pzb()==p.pz()) return reject("construction history "+key);
        }
        for (var part:List.of(path.subList(start,start+3),replacement)) for (int i=1;i<part.size();i++) {
            var key=ChunkTrackPlacer.segKey(part.get(i-1),part.get(i));
            if (SegmentQueue.placed(key)) return reject("placed "+key);
            if (SegmentQueue.queued(key)) return reject("queued "+key);
            if (part==replacement && !data.getBridgeLayouts(key).isEmpty()) return reject("bridge layout "+key);
        }
        return true;
    }

    Result publish(ServerLevel world, RouteSavedData data, long key, RouteSavedData.Entry entry) {
        var old=entry.result();
        var path=new ArrayList<>(old.path());
        path.remove(start+1);
        path.addAll(start+1,replacement.subList(1,replacement.size()-1));
        var updated=new Result(List.copyOf(path),true,null);
        RouteIndex.routes().remove(old);
        BranchIndex.tracks().replaceAll((id,tracks) -> tracks.contains(old) ?
            tracks.stream().map(track -> track.equals(old) ? updated : track).toList() : tracks);
        for (int i=1;i<old.path().size();i++) {
            var a=old.path().get(i-1); var b=old.path().get(i);
            if (b.kind()==null) continue;
            for (int x=(int)Math.floor(Math.min(a.wx(),b.wx())/16);x<=Math.floor(Math.max(a.wx(),b.wx())/16);x++) {
                for (int z=(int)Math.floor(Math.min(a.wz(),b.wz())/16);z<=Math.floor(Math.max(a.wz(),b.wz())/16);z++) {
                    ChunkRouteIndex.getRoutes(x,z).remove(old);
                }
            }
        }
        data.addRoute(key,updated,entry.ax(),entry.az(),entry.bx(),entry.bz(),entry.tier(),null);
        ChunkRouteIndex.addRoute(updated,world,false,entry.tier());
        Link.log("replanned unbuilt bend "+replacement);
        return updated;
    }
}
