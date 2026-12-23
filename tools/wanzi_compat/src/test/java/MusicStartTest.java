package wanzi.compat.mixin;

import com.mojang.blaze3d.audio.Channel;
import java.util.ArrayDeque;
import net.minecraft.client.resources.sounds.SoundInstance;
import net.minecraft.client.sounds.SoundEngineExecutor;
import net.minecraft.sounds.SoundSource;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

public class MusicStartTest extends MusicStart {
    private final ArrayDeque<Runnable> tasks = new ArrayDeque<>();
    private int starts;

    private MusicStartTest() {
        executor = new SoundEngineExecutor() {
            public void execute(Runnable task) { tasks.add(task); }
        };
        wanzi$initMusic(null);
    }

    private boolean schedule(SoundInstance sound) {
        var call = new CallbackInfo("rsls$schedulePlay", true);
        wanzi$scheduleMusic(sound, call);
        return call.isCancelled();
    }

    private boolean pending(SoundInstance sound) {
        var call = new CallbackInfoReturnable<Boolean>("isActive", true, false);
        wanzi$includeStartingMusic(sound, call);
        return call.getReturnValue();
    }

    @Override public void play(SoundInstance sound) {
        if (!loaded || !pending(sound)) throw new AssertionError("Music lost before channel registration");
        starts++;
    }

    private void decode(SoundInstance sound, boolean cancelled) {
        var channel = new Channel() {
            boolean destroyed;
            public void destroy() { destroyed = true; }
        };
        var call = new CallbackInfo("lambda$play$8", true);
        wanzi$skipCancelledStream(null, sound, channel, call);
        if (cancelled != call.isCancelled() || cancelled != channel.destroyed) throw new AssertionError("Wrong stream played");
    }

    public static void main(String[] args) {
        var engine = new MusicStartTest();
        SoundInstance music = () -> SoundSource.MUSIC;
        if (engine.schedule(() -> SoundSource.RECORDS)) throw new AssertionError("Intercepted a record");
        if (!engine.schedule(music)) throw new AssertionError("Missed music request");
        engine.tasks.remove().run();
        if (!engine.pending(music)) throw new AssertionError("Music lost before audio initialization");
        engine.loaded = true;
        engine.wanzi$startWaitingMusic(null);
        if (engine.starts != 1 || engine.pending(music)) throw new AssertionError("Failed to hand off at startup");
        engine.decode(music, false);
        engine.schedule(music);
        engine.schedule(music);
        if (!engine.pending(music) || engine.tasks.size() != 1) throw new AssertionError("Duplicate task");
        engine.tasks.remove().run();
        if (engine.starts != 2 || engine.pending(music)) throw new AssertionError("Failed to hand off on track change");
        engine.wanzi$cancelMusic(music, null);
        engine.decode(music, true);
        engine.schedule(music);
        engine.wanzi$cancelMusic(music, null);
        while (!engine.tasks.isEmpty()) engine.tasks.remove().run();
        engine.schedule(music);
        engine.wanzi$clearMusic(null);
        engine.tasks.remove().run();
        if (engine.starts != 2 || engine.pending(music)) throw new AssertionError("Cancelled track played");
        System.out.println("Checked music startup, delayed registration, cancellation and record playback passthrough");
    }
}
