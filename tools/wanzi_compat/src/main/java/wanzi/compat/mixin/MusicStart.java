package wanzi.compat.mixin;

import com.mojang.blaze3d.audio.Channel;
import java.util.Collections;
import java.util.Set;
import java.util.WeakHashMap;
import java.util.concurrent.ConcurrentHashMap;
import net.minecraft.client.resources.sounds.SoundInstance;
import net.minecraft.client.sounds.AudioStream;
import net.minecraft.client.sounds.SoundEngineExecutor;
import net.minecraft.sounds.SoundSource;
import org.spongepowered.asm.mixin.Final;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.Shadow;
import org.spongepowered.asm.mixin.Unique;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfoReturnable;

@Mixin(targets = "net.minecraft.client.sounds.SoundEngine", priority = 1100, remap = false)
abstract class MusicStart {
    @Shadow @Final SoundEngineExecutor executor;
    @Shadow boolean loaded;
    @Shadow public abstract void play(SoundInstance sound);
    @Unique private Set<SoundInstance> wanzi$startingMusic;
    @Unique private Set<SoundInstance> wanzi$cancelledMusic;

    @Inject(method = "<init>", at = @At("RETURN"))
    void wanzi$initMusic(CallbackInfo callback) {
        wanzi$startingMusic = ConcurrentHashMap.newKeySet();
        wanzi$cancelledMusic = Collections.synchronizedSet(Collections.newSetFromMap(new WeakHashMap<>()));
    }

    @Inject(method = "rsls$schedulePlay", at = @At("HEAD"), cancellable = true)
    void wanzi$scheduleMusic(SoundInstance sound, CallbackInfo callback) {
        if (sound.getSource() != SoundSource.MUSIC) return;
        callback.cancel();
        if (!wanzi$startingMusic.add(sound)) return;
        wanzi$cancelledMusic.remove(sound);
        executor.execute(() -> {
            if (loaded) wanzi$startMusic(sound);
        });
    }

    @Inject(method = "loadLibrary", at = @At("RETURN"))
    void wanzi$startWaitingMusic(CallbackInfo callback) {
        if (loaded) wanzi$startingMusic.forEach(this::wanzi$startMusic);
    }

    @Unique
    private void wanzi$startMusic(SoundInstance sound) {
        if (!wanzi$startingMusic.contains(sound)) return;
        try {
            play(sound);
        } finally {
            wanzi$startingMusic.remove(sound);
        }
    }

    @Inject(method = "isActive", at = @At("HEAD"), cancellable = true)
    void wanzi$includeStartingMusic(SoundInstance sound, CallbackInfoReturnable<Boolean> callback) {
        if (sound != null && wanzi$startingMusic.contains(sound)) callback.setReturnValue(true);
    }

    @Inject(method = "stop(Lnet/minecraft/client/resources/sounds/SoundInstance;)V", at = @At("HEAD"))
    void wanzi$cancelMusic(SoundInstance sound, CallbackInfo callback) {
        if (sound == null || sound.getSource() != SoundSource.MUSIC) return;
        wanzi$cancelledMusic.add(sound);
        wanzi$startingMusic.remove(sound);
    }

    @Inject(method = "lambda$play$8", at = @At(value = "INVOKE", target = "Lcom/mojang/blaze3d/audio/Channel;play()V"), cancellable = true)
    void wanzi$skipCancelledStream(AudioStream stream, SoundInstance sound, Channel channel, CallbackInfo callback) {
        if (sound.getSource() == SoundSource.MUSIC && wanzi$cancelledMusic.remove(sound)) {
            channel.destroy();
            callback.cancel();
        }
    }

    @Inject(method = "stopAll", at = @At("HEAD"))
    void wanzi$clearMusic(CallbackInfo callback) {
        wanzi$startingMusic.clear();
        wanzi$cancelledMusic.clear();
    }
}
