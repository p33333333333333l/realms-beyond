package wanzi.compat;

import immersive_melodies.item.InstrumentItem;
import java.util.Comparator;
import java.util.HashMap;
import java.util.Map;
import net.minecraft.client.Minecraft;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.BlockPos;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.entity.animal.SnowGolem;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.LevelEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class CarolSolo {
    private static final Map<BlockPos, Long> boxes = new HashMap<>();
    private static final CarolScore.Solo solo = new CarolScore.Solo();
    private static SimpleSoundInstance chime;

    static void listen(Level level, BlockPos pos) {
        boxes.put(pos.immutable(), level.getGameTime() + 60);
    }

    @SubscribeEvent
    public static void clear(LevelEvent.Unload event) {
        if (!event.getLevel().isClientSide()) return;
        boxes.clear();
        solo.next(false, false);
        stopChime();
    }

    private static void stopChime() {
        if (chime == null) return;
        Minecraft.getInstance().getSoundManager().stop(chime);
        chime = null;
    }

    private static boolean performing(SnowGolem golem) {
        var stack = golem.getMainHandItem();
        return stack.getItem() instanceof InstrumentItem instrument && instrument.isPlaying(stack)
                && CarolPlayers.CAROL.equals(InstrumentItem.getMelody(stack));
    }

    @SubscribeEvent
    public static void play(PlayerTickEvent.Post event) {
        Player player = event.getEntity();
        if (!player.isLocalPlayer() || boxes.isEmpty()) return;
        Level level = player.level();
        boxes.entrySet().removeIf(entry -> {
            BlockPos pos = entry.getKey();
            if (level.getGameTime() > entry.getValue() || !level.hasChunkAt(pos)) return true;
            var state = level.getBlockState(pos);
            return !state.is(WanziCompat.MUSIC_BOX.get()) || !state.getValue(BlockStateProperties.LIT);
        });
        var nearest = boxes.keySet().stream().filter(pos -> player.distanceToSqr(pos.getCenter()) <= 16 * 16)
                .min(Comparator.comparingDouble((BlockPos pos) -> player.distanceToSqr(pos.getCenter())).thenComparing(BlockPos::compareTo))
                .orElse(null);
        boolean nearby = nearest != null && player.isAlive() && !player.isSpectator();
        boolean band = nearby && !level.getEntitiesOfClass(SnowGolem.class,
                player.getBoundingBox().inflate(48), CarolSolo::performing).isEmpty();
        int note = solo.next(nearby, band);
        if (!nearby || band || note != 0) stopChime();
        if (note != 0) {
            float pitch = (float) Math.pow(2, (note - 66) / 12.0);
            chime = new SimpleSoundInstance(SoundEvents.NOTE_BLOCK_CHIME.value(), SoundSource.RECORDS,
                    .7f, pitch, level.getRandom(), nearest);
            Minecraft.getInstance().getSoundManager().play(chime);
        }
    }
}
