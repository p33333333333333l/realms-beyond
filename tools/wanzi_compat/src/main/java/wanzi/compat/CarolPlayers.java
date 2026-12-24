package wanzi.compat;

import immersive_melodies.item.InstrumentItem;
import immersive_melodies.resources.ServerMelodyManager;
import java.util.stream.IntStream;
import net.minecraft.core.BlockPos;
import net.minecraft.core.SectionPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.animal.SnowGolem;
import net.minecraft.world.phys.AABB;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.entity.player.AttackEntityEvent;
import net.neoforged.neoforge.event.entity.player.PlayerInteractEvent;

@EventBusSubscriber(modid = "wanzi_compat")
public final class CarolPlayers {
    public static final ResourceLocation CAROL = ResourceLocation.fromNamespaceAndPath("wanzi_compat", "melody/carol.mid");

    private static boolean musician(Entity entity) {
        if (!(entity instanceof SnowGolem golem)) return false;
        if (golem.getTags().contains("wanzi_noel_cocoa") || golem.getTags().contains("wanzi_noel_mint")) return true;
        if (!golem.level().isClientSide || !golem.isNoAi() || !golem.hasCustomName()) return false;
        String name = golem.getName().getString();
        return name.equals("可可绅士") || name.equals("薄荷小子");
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void guardInstruments(PlayerInteractEvent.EntityInteract event) {
        if (!musician(event.getTarget())) return;
        event.setCancellationResult(InteractionResult.CONSUME);
        event.setCanceled(true);
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void guardCostumes(PlayerInteractEvent.EntityInteractSpecific event) {
        if (!musician(event.getTarget())) return;
        event.setCancellationResult(InteractionResult.CONSUME);
        event.setCanceled(true);
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void guardPerformers(AttackEntityEvent event) {
        if (musician(event.getTarget())) event.setCanceled(true);
    }

    private static boolean anotherGlobe(ServerLevel level, SnowGolem golem, BlockPos removed) {
        AABB area = golem.getBoundingBox().inflate(8);
        for (int x = SectionPos.blockToSectionCoord(area.minX); x <= SectionPos.blockToSectionCoord(area.maxX); x++) {
            for (int z = SectionPos.blockToSectionCoord(area.minZ); z <= SectionPos.blockToSectionCoord(area.maxZ); z++) {
                var chunk = level.getChunkSource().getChunkNow(x, z);
                if (chunk == null) continue;
                for (var entity : chunk.getBlockEntities().values()) {
                    if (entity instanceof HolidayDisplay && !entity.isRemoved() && !entity.getBlockPos().equals(removed)
                            && entity.getBlockState().is(WanziCompat.GLOBE.get()) && area.intersects(new AABB(entity.getBlockPos()))) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    static boolean conduct(ServerLevel level, BlockPos pos, boolean removing) {
        var score = ServerMelodyManager.getDatapackMelodies().get(CAROL);
        var band = level.getEntitiesOfClass(SnowGolem.class, new AABB(pos).inflate(8), CarolPlayers::musician);
        if (band.isEmpty()) return false;
        boolean active = !removing && band.stream().anyMatch(g -> level.hasNearbyAlivePlayer(g.getX(), g.getY(), g.getZ(), 24));
        for (var golem : band) {
            if (removing && anotherGlobe(level, golem, pos)) continue;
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
