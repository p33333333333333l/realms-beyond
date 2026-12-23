package wanzi.compat;

import java.util.Iterator;
import java.util.List;
import net.minecraft.world.inventory.Slot;

public final class GuardianSlots {
    private GuardianSlots() {}

    public static Iterator<Slot> iterator(List<Slot> slots) {
        return slots.stream().filter(slot -> !slot.container.getClass().getName().equals(
                "net.vercte.satchels.content.satchel.SatchelInventory")).iterator();
    }
}
