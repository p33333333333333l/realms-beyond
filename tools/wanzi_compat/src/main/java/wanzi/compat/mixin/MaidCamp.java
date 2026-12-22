package wanzi.compat.mixin;

import com.github.tartaricacid.touhoulittlemaid.entity.passive.EntityMaid;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.compat.CampCooldowns;

@Mixin(targets = "com.example.maidtask.behavior.BuildHouseBehavior", remap = false)
abstract class MaidCamp {
    @Shadow @Final private ResourceLocation structureId;
    @Shadow private boolean built;

    @Inject(method = "start", at = @At(value = "INVOKE", target =
            "Lcom/example/maidtask/behavior/BuildHouseBehavior;clearVolume(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/core/BlockPos;IIIII)V"), cancellable = true)
    private void limitCamp(ServerLevel level, EntityMaid maid, long tick, CallbackInfo callback) {
        if (!structureId.equals(ResourceLocation.fromNamespaceAndPath("maidtask", "camp_site"))) return;
        var owner = maid.getOwnerUUID();
        if (owner != null) {
            var camps = CampCooldowns.get(level);
            long remaining = camps.tryStart(owner, System.currentTimeMillis());
            if (remaining == 0) return;
            var player = level.getServer().getPlayerList().getPlayer(owner);
            if (player != null) {
                long minutes = (remaining + 59999) / 60000;
                player.displayClientMessage(Component.translatable("wanzi.camp.wait", minutes / 60, minutes % 60), true);
            }
        }
        // End this assignment rather than retrying every tick or clearing land unattended later.
        built = true;
        callback.cancel();
    }
}
