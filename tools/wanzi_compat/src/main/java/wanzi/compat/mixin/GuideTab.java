package wanzi.compat.mixin;

import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;

// PaginatedAdvancements.move only accepts relative drags after the first render.
// Position once, keeping small trees centered and large ones within their pan limits.
@Mixin(targets = "de.dafuqs.paginatedadvancements.client.PaginatedAdvancementTab", remap = false)
abstract class GuideTab {
    @Shadow private double originX, originY;
    @Shadow private int minPanX, minPanY, maxPanX, maxPanY;
    @Shadow private boolean initialized;

    @Unique
    private static int wanzi$origin(int point, int min, int max, int size) {
        if (max - min <= size) return (size - min - max) / 2;
        return Math.clamp(size / 2 - point, size - max, -min);
    }

    @Unique
    public void wanzi$focus(int x, int y, int width, int height) {
        originX = wanzi$origin(x + 16, minPanX, maxPanX, width);
        originY = wanzi$origin(y + 13, minPanY, maxPanY, height);
        initialized = true;
    }

    @Unique public int wanzi$left() { return (int) Math.floor(originX); }
    @Unique public int wanzi$top() { return (int) Math.floor(originY); }
}
