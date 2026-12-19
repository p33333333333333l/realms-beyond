package wanzi.compat;

import java.util.Iterator;
import java.util.List;
import net.minecraft.world.inventory.Slot;

public final class GuardianSlots {
    private GuardianSlots() {}

    // Satchels appends player-owned slots even to vanilla chests. Guardian rejects
    // the whole snapshot on an unknown owner. Keep that check for all other slots.
    public static Iterator<Slot> iterator(List<Slot> slots) {
        return slots.stream().filter(slot -> !slot.container.getClass().getName().equals(
                "net.vercte.satchels.content.satchel.SatchelInventory")).iterator();
    }
}
