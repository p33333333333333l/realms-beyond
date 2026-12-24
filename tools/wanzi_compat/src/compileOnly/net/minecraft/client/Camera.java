package net.minecraft.client;

import net.minecraft.world.phys.Vec3;

public abstract class Camera {
    public abstract Vec3 getPosition();
    public abstract org.joml.Vector3f getLeftVector();
    public abstract org.joml.Vector3f getUpVector();
}
