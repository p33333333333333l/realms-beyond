package wanzi.rail;

import com.simibubi.create.content.trains.entity.Train;
import com.simibubi.create.content.trains.graph.*;
import com.simibubi.create.content.trains.station.GlobalStation;
import java.util.*;
import net.minecraft.world.level.Level;

public final class Journeys {
    public record Trip(DiscoveredPath first, double length, int changes) {}
    private record Step(TrackEdge edge, Trip trip) {}
    private final Map<UUID,Trip> trips = new HashMap<>();
    static final Comparator<Trip> ORDER = Comparator.comparingInt(Trip::changes).thenComparingDouble(Trip::length);
    private final PriorityQueue<Step> queue = new PriorityQueue<>(Comparator.comparing(Step::trip, ORDER));

    public Trip route(GlobalStation stop) {
        return trips.get(stop.id);
    }

    public Journeys(Train train) {
        var graph = train.graph;
        for (var stop : graph.getPoints(EdgePointType.STATION)) {
            if (!eligible(stop) || stop.id.equals(train.currentStation)) continue;
            var path = train.navigation.findPathTo(stop,1000000);
            if (path != null && path.distance != 0) add(graph,stop,new Trip(path,Math.abs(path.distance),0));
        }
        search(graph,train.currentStation);
    }

    private Journeys(TrackGraph graph, GlobalStation start) {
        add(graph,start,new Trip(null,0,0));
        search(graph,start.id);
    }

    static boolean returnsTo(TrackGraph graph, GlobalStation start, java.util.function.Predicate<GlobalStation> home) {
        var reverse = new Journeys(graph,start);
        return graph.getPoints(EdgePointType.STATION).stream().anyMatch(s -> home.test(s) && reverse.route(s)!=null);
    }

    private void search(TrackGraph graph, UUID origin) {
        var seen = new HashSet<TrackEdge>();
        while (!queue.isEmpty()) {
            var step = queue.remove();
            var edge = step.edge;
            if (!seen.add(edge)) continue;
            var trip = step.trip;
            next: for (var next : graph.getConnectionsFrom(edge.node2).values()) {
                if (next.node2==edge.node1 || !edge.canTravelTo(next) || seen.contains(next)) continue;
                for (var point : next.getEdgeData().getPoints()) {
                    if (!point.canNavigateVia(next.node2)) continue next;
                    if (point instanceof GlobalStation station && eligible(station) && !station.id.equals(origin) && station.canApproachFrom(next.node2)) {
                        add(graph,station,new Trip(trip.first,trip.length+station.getLocationOn(next),trip.changes+1));
                    }
                }
                queue.add(new Step(next,new Trip(trip.first,trip.length+next.getLength(),trip.changes)));
            }
        }
    }

    private boolean eligible(GlobalStation stop) {
        return !stop.assembling && stop.getBlockEntityDimension()==Level.OVERWORLD;
    }

    private void add(TrackGraph graph, GlobalStation stop, Trip trip) {
        var old = trips.get(stop.id);
        if (old!=null && ORDER.compare(old,trip)<=0) return;
        trips.put(stop.id,trip);
        var a=graph.locateNode(stop.edgeLocation.getFirst());
        var b=graph.locateNode(stop.edgeLocation.getSecond());
        for (var edge : List.of(graph.getConnectionsFrom(a).get(b),graph.getConnectionsFrom(b).get(a))) {
            double at = stop.getLocationOn(edge);
            if (edge.getEdgeData().getPoints().stream().anyMatch(p -> p.getLocationOn(edge)>at && !p.canNavigateVia(edge.node2))) continue;
            queue.add(new Step(edge,new Trip(trip.first,trip.length+edge.getLength()-at,trip.changes)));
        }
    }
}
