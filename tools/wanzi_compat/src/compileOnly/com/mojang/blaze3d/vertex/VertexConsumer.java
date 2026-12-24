package com.mojang.blaze3d.vertex;

public interface VertexConsumer {
    VertexConsumer addVertex(PoseStack.Pose pose, float x, float y, float z);
    VertexConsumer setColor(int color);
    VertexConsumer setUv(float u, float v);
    VertexConsumer setLight(int light);
    VertexConsumer setOverlay(int overlay);
    VertexConsumer setNormal(PoseStack.Pose pose, float x, float y, float z);
    VertexConsumer addVertex(float x, float y, float z);
}
