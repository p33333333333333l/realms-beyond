package wanzi.compat.mixin;

import com.github.tartaricacid.touhoulittlemaid.entity.passive.EntityMaid;
import io.github.profetgit.vanillatimber.server.Hooks;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.tags.BlockTags;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import studio.fantasyit.maid_useful_task.task.MaidTreeTask;
import studio.fantasyit.maid_useful_task.util.MaidUtils;
import studio.fantasyit.maid_useful_task.util.WrappedMaidFakePlayer;

@Mixin(value = MaidTreeTask.class, remap = false)
abstract class MaidTimber {
    // MaidUtils bypasses ServerPlayerGameMode. Keep its first drop and axe wear, then
    // notify Timber exactly as for a successful player break, using the maid's own tool.
    @Redirect(method = "tryDestroyBlock", at = @At(value = "INVOKE", target =
            "Lstudio/fantasyit/maid_useful_task/util/MaidUtils;destroyBlock(Lcom/github/tartaricacid/touhoulittlemaid/entity/passive/EntityMaid;Lnet/minecraft/core/BlockPos;)Z"))
    private boolean fellTree(EntityMaid maid, BlockPos pos) {
        ServerLevel level = (ServerLevel) maid.level();
        var state = level.getBlockState(pos);
        if (!MaidUtils.destroyBlock(maid, pos)) return false;
        if (state.is(BlockTags.LOGS) && level.getBlockState(pos) != state) {
            Hooks.blockBroken(level, WrappedMaidFakePlayer.get(maid), pos, state);
        }
        return true;
    }
}
