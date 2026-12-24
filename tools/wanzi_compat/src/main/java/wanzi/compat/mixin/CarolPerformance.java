package wanzi.compat.mixin;

import com.mojang.blaze3d.vertex.PoseStack;
import immersive_melodies.client.MelodyProgressManager;
import immersive_melodies.item.InstrumentItem;
import net.minecraft.world.entity.Display.ItemDisplay;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.animal.SnowGolem;
import org.joml.Quaternionf;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Coerce;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import wanzi.compat.CarolPlayers;
import wanzi.compat.CarolScore;

@Mixin(targets = "net.minecraft.client.renderer.entity.EntityRenderDispatcher", remap = false)
abstract class CarolPerformance {
    private static final String RENDER = "Lnet/minecraft/client/renderer/entity/EntityRenderer;render(Lnet/minecraft/world/entity/Entity;FFLcom/mojang/blaze3d/vertex/PoseStack;Lnet/minecraft/client/renderer/MultiBufferSource;I)V";

    @Inject(method = "render", at = @At(value = "INVOKE", target = RENDER))
    private void wanzi$perform(Entity entity, double x, double y, double z, float yaw, float partialTick,
                               PoseStack pose, @Coerce Object buffer, int light, CallbackInfo callback) {
        if (!(entity instanceof SnowGolem || entity instanceof ItemDisplay)) return;
        pose.pushPose();
        SnowGolem player;
        if (entity instanceof SnowGolem golem) {
            player = golem;
        } else {
            var item = entity.getSlot(0).get().getItem();
            if (!(item instanceof InstrumentItem)) return;
            var nearby = entity.level().getEntitiesOfClass(SnowGolem.class, entity.getBoundingBox().inflate(1.6),
                    golem -> golem.getMainHandItem().is(item));
            if (nearby.size() != 1) return;
            player = nearby.getFirst();
        }
        var stack = player.getMainHandItem();
        if (!(stack.getItem() instanceof InstrumentItem instrument) || !instrument.isPlaying(stack)
                || !CarolPlayers.CAROL.equals(InstrumentItem.getMelody(stack))) return;
        var tracks = instrument.getEnabledTracks(stack);
        if (tracks.size() != 1) return;
        int part = tracks.getFirst();
        if (part < 0 || part > 1) return;
        var progress = MelodyProgressManager.INSTANCE.getProgress(player);
        if (!CarolPlayers.CAROL.equals(progress.getCurrentlyPlaying()) || progress.getMelody().getLength() == 0) return;
        long time = progress.getTime();
        float accent = CarolScore.accent(part, time, partialTick);
        float sway = (float) Math.sin((time + partialTick * 50) * Math.PI / 1000 + part * Math.PI);
        double dx = entity.getX() - player.getX(), dy = entity.getY() - player.getY();
        pose.translate(-dx, -dy + .04 * accent, 0);
        pose.mulPose(new Quaternionf().rotationZ(.05f * sway));
        pose.translate(dx, dy, 0);
        if (entity instanceof ItemDisplay) {
            pose.mulPose(new Quaternionf().rotationZ((part == 0 ? .07f : -.14f) * accent));
            pose.translate(0, (part == 0 ? .04 : -.055) * accent, 0);
        }
    }

    @Inject(method = "render", at = @At(value = "INVOKE", target = RENDER, shift = At.Shift.AFTER))
    private void wanzi$finishPerformance(Entity entity, double x, double y, double z, float yaw, float partialTick,
                                         PoseStack pose, @Coerce Object buffer, int light, CallbackInfo callback) {
        if (entity instanceof SnowGolem || entity instanceof ItemDisplay) pose.popPose();
    }
}
