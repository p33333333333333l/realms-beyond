package wanzi.compat.mixin;

import com.github.tartaricacid.touhoulittlemaid.api.task.IMaidTask;
import net.minecraft.resources.ResourceLocation;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(targets = "com.github.tartaricacid.touhoulittlemaid.entity.task.TaskManager", remap = false)
abstract class MaidTasks {
    // MaidTask 1.2.0 ignores enableCabinTask. Skip both the menu index and server lookup.
    @Inject(method = "add", at = @At("HEAD"), cancellable = true)
    private void skipFreeCabin(IMaidTask task, CallbackInfo callback) {
        if (ResourceLocation.fromNamespaceAndPath("maidtask", "build_cabin").equals(task.getUid())) {
            callback.cancel();
        }
    }
}
