package wanzi.compat;

import java.util.HashSet;

public class StationTitleTest {
    public static void main(String[] args) {
        var used = new HashSet<String>();
        for (String biome : new String[]{"snowy_taiga", "ocean", "forest", "mountains", "desert", "prairie"}) {
            for (int i = 0; i < 300; i++) {
                String name = StationTitle.pick(biome, Integer.MIN_VALUE, used);
                if (!name.matches("[一-龥]+(?:第[0-9]+)?站") || !used.add(name)) throw new AssertionError(name);
            }
        }
        System.out.println("Station names: 1800 distinct Chinese titles including exhausted word pools");
    }
}
