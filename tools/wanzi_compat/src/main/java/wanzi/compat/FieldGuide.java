package wanzi.compat;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ClickType;
import net.neoforged.neoforge.common.Tags;

public final class FieldGuide {
    private FieldGuide() {
    }

    private static void award(ServerPlayer player, String criterion) {
        var id = ResourceLocation.fromNamespaceAndPath("wanzi", "discovery/" + criterion);
        var advancement = player.server.getAdvancements().get(id);
        if (advancement != null) player.getAdvancements().award(advancement, criterion);
    }

    public static boolean searchStarted(boolean started, Player player) {
        if (started && player instanceof ServerPlayer server && !server.isSpectator()) award(server, "explore");
        return started;
    }

    // Only count the nine output slots, within one synchronous click by one player.
    public static int fish(AbstractContainerMenu menu, ClickType action, Player player) {
        if (!(player instanceof ServerPlayer) || player.isSpectator() || action == ClickType.THROW) return 0;
        int count = 0;
        for (int slot = 1; slot <= 9; slot++) {
            var stack = menu.getSlot(slot).getItem();
            if (stack.is(Tags.Items.FOODS_RAW_FISH)) count += stack.getCount();
        }
        return count;
    }

    public static void afterClick(int before, AbstractContainerMenu menu, ClickType action, Player player) {
        if (before > 0 && fish(menu, action, player) < before) award((ServerPlayer) player, "catch");
    }
}
