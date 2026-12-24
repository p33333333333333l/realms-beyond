package net.minecraft.client.sounds;

import net.minecraft.client.resources.sounds.SoundInstance;

public abstract class SoundManager {
    public abstract void play(SoundInstance sound);
    public abstract void stop(SoundInstance sound);
}
