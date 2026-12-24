package wanzi.compat;

import immersive_melodies.client.MelodyProgressManager;
import immersive_melodies.item.InstrumentItem;
import java.util.Comparator;
import java.util.ArrayDeque;
import java.util.HashSet;
import java.util.Set;
import net.minecraft.client.Minecraft;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.BlockPos;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.entity.animal.SnowGolem;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.LevelEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class CarolSolo {
    private static final Set<BlockPos> boxes = new HashSet<>();
    private static final CarolScore.Solo solo = new CarolScore.Solo();
    private static final ArrayDeque<SimpleSoundInstance> ringing = new ArrayDeque<>();

    static void listen(BlockPos pos) {
        boxes.add(pos.immutable());
    }

    @SubscribeEvent
    public static void clear(LevelEvent.Unload event) {
        if (!event.getLevel().isClientSide()) return;
        boxes.clear();
        solo.next(false, -1);
        stopChime();
    }

    private static void stopChime() {
        while (!ringing.isEmpty()) Minecraft.getInstance().getSoundManager().stop(ringing.removeFirst());
    }

    private static boolean performing(SnowGolem golem) {
        var stack = golem.getMainHandItem();
        return stack.getItem() instanceof InstrumentItem instrument && instrument.isPlaying(stack)
                && CarolPlayers.CAROL.equals(InstrumentItem.getMelody(stack));
    }

    private static int bandTick(Player player) {
        for (var golem : player.level().getEntitiesOfClass(SnowGolem.class,
                player.getBoundingBox().inflate(48), CarolSolo::performing)) {
            var progress = MelodyProgressManager.INSTANCE.getProgress(golem);
            if (CarolPlayers.CAROL.equals(progress.getCurrentlyPlaying()) && progress.getMelody().getLength() > 0) {
                return (int) (progress.getTime() / 50 % CarolScore.LOOP);
            }
        }
        return -1;
    }

    private static void ring(Level level, BlockPos pos, SoundEvent sound, float volume, float pitch) {
        var manager = Minecraft.getInstance().getSoundManager();
        if (ringing.size() == 6) manager.stop(ringing.removeFirst());
        var voice = new SimpleSoundInstance(sound, SoundSource.RECORDS, volume, pitch, level.getRandom(), pos);
        ringing.addLast(voice);
        manager.play(voice);
    }

    @SubscribeEvent
    public static void play(PlayerTickEvent.Post event) {
        Player player = event.getEntity();
        if (!player.isLocalPlayer() || boxes.isEmpty()) return;
        Level level = player.level();
        boxes.removeIf(pos -> !level.hasChunkAt(pos) || !level.getBlockState(pos).is(WanziCompat.GLOBE.get()));
        var nearest = boxes.stream().filter(pos -> player.distanceToSqr(pos.getCenter()) <= 16 * 16)
                .min(Comparator.comparingDouble((BlockPos pos) -> player.distanceToSqr(pos.getCenter())).thenComparing(BlockPos::compareTo))
                .orElse(null);
        boolean nearby = nearest != null && player.isAlive() && !player.isSpectator();
        int note = solo.next(nearby, nearby ? bandTick(player) : -1);
        if (!nearby) stopChime();
        if (note != 0) {
            float pitch = (float) Math.pow(2, (note - 66) / 12.0);
            ring(level, nearest, SoundEvents.NOTE_BLOCK_PLING.value(), .56f, pitch);
            ring(level, nearest, SoundEvents.NOTE_BLOCK_CHIME.value(), .92f, pitch);
        }
    }
}
