package wanzi.rail;
import java.util.List;
public class TripOrder {
    public static void main(String[] args) {
        for (int changes : List.of(0,1)) {
            var farther = new Journeys.Trip(null,161,changes);
            var closer = new Journeys.Trip(null,80,changes+1);
            var equal = new Journeys.Trip(null,80,changes);
            if (Journeys.ORDER.compare(farther,closer)>=0 || Journeys.ORDER.compare(equal,farther)>=0) throw new AssertionError();
        }
    }
}
