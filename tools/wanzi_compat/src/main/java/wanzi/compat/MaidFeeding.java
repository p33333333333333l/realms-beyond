package wanzi.compat;

import com.than00ber.renourisheddelight.food.DietHolder;
import com.than00ber.renourisheddelight.food.DietRestrictions;
import com.than00ber.renourisheddelight.food.EatingOutcome;
import net.minecraft.core.component.DataComponents;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.neoforged.fml.ModList;

public final class MaidFeeding {
    private MaidFeeding() {}

    public static boolean canOffer(ItemStack stack, Player owner) {
        if (stack.is(Items.MILK_BUCKET) || stack.is(Items.HONEY_BOTTLE) && owner.hasEffect(MobEffects.POISON)) return true;
        if (!ModList.get().isLoaded("renourisheddelight")) return true;
        if (!stack.has(DataComponents.FOOD)) return false;

        var diet = ((DietHolder) owner).getDiet();
        var outcome = EatingOutcome.outcome(diet, stack.getItem(), DietRestrictions.server());
        return outcome == EatingOutcome.CONSUME || stack.is(Items.GOLDEN_APPLE) && outcome == EatingOutcome.REPLACE_LOW;
    }
}
