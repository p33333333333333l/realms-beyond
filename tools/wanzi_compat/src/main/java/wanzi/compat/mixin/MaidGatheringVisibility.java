package wanzi.compat.mixin;

import com.github.tartaricacid.touhoulittlemaid.api.task.IMaidTask;
import com.github.tartaricacid.touhoulittlemaid.entity.passive.EntityMaid;
import org.spongepowered.asm.mixin.Mixin;

@Mixin(targets = {"com.maidsmart.task.MaidMineTask", "com.maidsmart.task.MaidWoodTask"}, remap = false)
abstract class MaidGatheringVisibility implements IMaidTask {
    @Override
    public boolean isHidden(EntityMaid maid) {
        return true;
    }
}
