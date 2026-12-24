package wanzi.compat;

import immersive_melodies.item.InstrumentItem;
import immersive_melodies.resources.ServerMelodyManager;
import java.util.stream.IntStream;
import net.minecraft.core.BlockPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.animal.SnowGolem;
import net.minecraft.world.phys.AABB;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.player.PlayerInteractEvent;

@EventBusSubscriber(modid = "wanzi_compat")
public final class CarolPlayers {
    public static final ResourceLocation CAROL = ResourceLocation.fromNamespaceAndPath("wanzi_compat", "melody/carol.mid");

    private static boolean musician(SnowGolem golem) {
        return golem.getTags().contains("wanzi_noel_cocoa") || golem.getTags().contains("wanzi_noel_mint");
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void guardInstruments(PlayerInteractEvent.EntityInteract event) {
        if (event.getTarget() instanceof SnowGolem golem && musician(golem)
                && golem.getMainHandItem().getItem() instanceof InstrumentItem) {
            event.setCancellationResult(InteractionResult.CONSUME);
            event.setCanceled(true);
        }
    }

    static boolean conduct(ServerLevel level, BlockPos pos, boolean active) {
        var score = ServerMelodyManager.getDatapackMelodies().get(CAROL);
        var band = level.getEntitiesOfClass(SnowGolem.class, new AABB(pos).inflate(8), CarolPlayers::musician);
        if (band.isEmpty()) return false;
        for (var golem : band) {
            var stack = golem.getMainHandItem();
            if (!(stack.getItem() instanceof InstrumentItem instrument)) continue;
            if (!active || score == null || score.get().getLength() <= 0) {
                if (!instrument.isPaused(stack)) instrument.pause(stack, level);
                continue;
            }
            if (CAROL.equals(InstrumentItem.getMelody(stack)) && instrument.isPlaying(stack)) continue;
            instrument.play(stack, CAROL, level, golem);
            int count = score.get().getTracks().size();
            int part = golem.getTags().contains("wanzi_noel_cocoa") ? 1 : 0;
            if (count > 1) stack.set(InstrumentItem.TRACKS,
                    IntStream.range(0, count).filter(i -> i % 2 == part).boxed().toList());
        }
        return true;
    }
}
