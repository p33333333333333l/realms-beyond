package wanzi.compat;

import com.than00ber.renourisheddelight.food.DietHolder;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.neoforged.fml.ModList;
import net.neoforged.neoforge.event.EventHooks;

public final class MealFinish {
    private MealFinish() {
    }

    public static void dishBite(Player player, Block dish) {
        // EternalAppetite cancels FoodData.add before Renourished can identify the block.
        if (!(player instanceof ServerPlayer server) || !ModList.get().isLoaded("eternalappetite")
                || !ModList.get().isLoaded("renourisheddelight") || !(server instanceof DietHolder holder)) return;
        holder.getDiet().consume(server, dish.asItem());
        holder.updateDiet();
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
