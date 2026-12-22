package wanzi.compat.mixin;

import com.github.tartaricacid.touhoulittlemaid.api.task.IAttackTask;
import com.github.tartaricacid.touhoulittlemaid.entity.passive.EntityMaid;
import org.spongepowered.asm.mixin.Mixin;

@Mixin(targets = "com.maidsmart.combat.MaidSpearTask", remap = false)
abstract class MaidSpearVisibility implements IAttackTask {
    // Promaid caches the best registered item passing its own spear predicate.
    // Preserve the task ID, index and ordinary attack regardless of equipment.
    @Override
    public boolean isHidden(EntityMaid maid) {
        return !isEnable(maid);
    }
}
