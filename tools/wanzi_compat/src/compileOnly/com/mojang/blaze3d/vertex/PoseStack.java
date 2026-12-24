package com.mojang.blaze3d.vertex;

import org.joml.Quaternionf;

public abstract class PoseStack {
    public static final class Pose {}
    public abstract Pose last();
    public abstract void scale(float x, float y, float z);
    public abstract void pushPose();
    public abstract void translate(double x, double y, double z);
    public abstract void translate(float x, float y, float z);
    public abstract void mulPose(Quaternionf rotation);
    public abstract void popPose();
}
