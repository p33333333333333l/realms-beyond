package net.minecraft.client.particle;

import com.mojang.blaze3d.vertex.VertexConsumer;
import net.minecraft.client.Camera;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.world.phys.AABB;

public abstract class Particle {
    protected final ClientLevel level;
    protected int age;
    protected Particle(ClientLevel level, double x, double y, double z) { this.level = level; }
    public abstract void tick();
    public abstract void render(VertexConsumer mesh, Camera camera, float partialTick);
    public abstract ParticleRenderType getRenderType();
    public abstract AABB getRenderBoundingBox(float partialTick);
    public native boolean isAlive();
    public native void remove();
}
