package wanzi.compat;

import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.neoforged.neoforge.event.EventHooks;

public final class MealFinish {
    private MealFinish() {
    }

    public static ItemStack fromPlate(ItemStack food, Level level, LivingEntity player) {
        // Dinnerware handles the container and removes one serving from the plate itself.
        return finish(food.copyWithCount(1), level, player);
    }

    public static ItemStack finish(ItemStack food, Level level, LivingEntity player) {
        // The deployer and maid keep the remaining stack, including any returned container.
        ItemStack before = food.copyWithCount(1);
        ItemStack result = food.finishUsingItem(level, player);
        return EventHooks.onItemUseFinish(player, before, 0, result);
    }
}
