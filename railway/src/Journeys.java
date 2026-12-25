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
    private final PriorityQueue<Step> queue = new PriorityQueue<>(Comparator.comparing(Step::trip,
        Comparator.comparingInt(Trip::changes).thenComparingDouble(Trip::length)));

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
                    if (point instanceof GlobalStation station && eligible(station) && !station.id.equals(train.currentStation) && station.canApproachFrom(next.node2)) {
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
        if (old!=null && (old.changes<trip.changes || old.changes==trip.changes && old.length<=trip.length)) return;
        trips.put(stop.id,trip);
        var a=graph.locateNode(stop.edgeLocation.getFirst());
        var b=graph.locateNode(stop.edgeLocation.getSecond());
        for (var edge : List.of(graph.getConnectionsFrom(a).get(b),graph.getConnectionsFrom(b).get(a))) {
            queue.add(new Step(edge,new Trip(trip.first,trip.length+edge.getLength()-stop.getLocationOn(edge),trip.changes)));
        }
    }
}
