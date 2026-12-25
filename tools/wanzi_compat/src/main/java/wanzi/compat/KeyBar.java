package wanzi.compat;

import java.util.List;

record KeyBar(float x, float y, float width, float height) {
    static final List<KeyBar> FRAME = List.of(
            new KeyBar(1, .59375f, 1.25f, .3125f), new KeyBar(1, -.59375f, 1.25f, .3125f),
            new KeyBar(.53125f, 0, .3125f, .875f), new KeyBar(1.46875f, 0, .3125f, .875f));
}
