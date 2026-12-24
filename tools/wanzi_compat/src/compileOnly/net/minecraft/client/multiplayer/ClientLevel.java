package net.minecraft.client.multiplayer;

public abstract class ClientLevel extends net.minecraft.world.level.Level {
    protected ClientLevel() {
        super(null, null, null, null, null, true, false, 0, 0);
    }
}
