package wanzi.compat.mixin;

import com.Pink_Cats.createfastschematiccannon.Config;
import com.simibubi.create.content.schematics.cannon.SchematicannonBlockEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(value = SchematicannonBlockEntity.class, remap = false)
abstract class CannonTargets {
    // CFC's final placement check runs after Create has taken the materials and fuel.
    @Inject(method = "shouldPlace", at = @At("HEAD"), cancellable = true)
    private void skipProtected(BlockPos pos, BlockState planned, BlockEntity entity, BlockState existing,
                               BlockState otherHalf, boolean solid, CallbackInfoReturnable<Boolean> result) {
        if (protectedBlock(existing) || (otherHalf != null && protectedBlock(otherHalf))) {
            result.setReturnValue(false);
        }
    }

    private static boolean protectedBlock(BlockState state) {
        return Config.blocks_unbreak.contains(BuiltInRegistries.BLOCK.getKey(state.getBlock()).toString());
    }
}
