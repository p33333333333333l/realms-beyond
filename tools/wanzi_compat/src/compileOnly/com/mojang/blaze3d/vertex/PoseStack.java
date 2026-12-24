package com.mojang.blaze3d.vertex;

import org.joml.Quaternionf;

public abstract class PoseStack {
    public abstract void pushPose();
    public abstract void translate(double x, double y, double z);
    public abstract void mulPose(Quaternionf rotation);
    public abstract void popPose();
}
