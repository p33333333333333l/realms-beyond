package wanzi.compat;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderer;
import net.minecraft.resources.ResourceLocation;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.EntityRenderersEvent;
import org.joml.Quaternionf;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class HolidayRenderer implements BlockEntityRenderer<HolidayDisplay> {
    private static final ResourceLocation ATLAS = ResourceLocation.fromNamespaceAndPath("wanzi_compat", "textures/block/clockwork.png");
    private static final int FULL = 0xf000f0;

    @SubscribeEvent
    public static void register(EntityRenderersEvent.RegisterRenderers event) {
        event.registerBlockEntityRenderer(WanziCompat.DISPLAY.get(), context -> new HolidayRenderer());
    }

    @Override
    public void render(HolidayDisplay display, float partialTick, PoseStack pose, MultiBufferSource buffers, int light, int overlay) {
        var level = display.getLevel();
        if (level == null) return;
        var pos = display.getBlockPos();
        var eye = Minecraft.getInstance().gameRenderer.getMainCamera().getPosition().subtract(pos.getCenter());
        float angle = (float) Math.atan2(eye.x, eye.z);
        long tick = level.getGameTime();
        float time = (tick % 19200) + partialTick;
        pose.pushPose();
        pose.translate(.5, 0, .5);
        pose.scale(1 / 16f, 1 / 16f, 1 / 16f);
        var scene = new Scene(pose, buffers.getBuffer(RenderType.entityCutoutNoCull(ATLAS)), overlay,
                eye.lengthSqr() < 16 * 16, angle);
        if (display.getBlockState().is(WanziCompat.GLOBE.get())) {
            scene.village(time);
            scene.glass(buffers.getBuffer(RenderType.entityTranslucentCull(ATLAS)),
                    (float) eye.horizontalDistance() * 16, (float) eye.y * 16 - 1.45f);
        } else {
            int wait = FountainTiming.delay(tick, pos.getX() + pos.getZ());
            scene.fountain(time, FountainTiming.charge((wait == 0 ? FountainTiming.PERIOD : wait) - partialTick),
                    StarShow.age(pos, partialTick));
        }
        pose.popPose();
    }

    private record Scene(PoseStack pose, VertexConsumer mesh, int overlay, boolean close, float camera) {
        private static final float TURN = (float) (2 * Math.PI);
        private static final int GOLD = 0, RED = 1, PINE = 4, SNOW = 5, WINDOW = 6, STAR = 8, ICE = 9;

        private void village(float time) {
            float turn = time * TURN / 320;
            pose.pushPose();
            pose.mulPose(new Quaternionf().rotationY(turn));
            box(0, 4.44f, 0, 6.8f, .38f, 6.8f, SNOW);
            for (int i = 0; i < 4; i++) {
                box(0, 4.54f, 3.55f, 3.8f, .26f, .94f, SNOW);
                pose.mulPose(new Quaternionf().rotationY(TURN / 4));
            }
            box(-1.3f, 6, 0, 3.7f, 2.9f, 3.45f, WINDOW);
            for (int i = 0; i < 4; i++) {
                float width = 4.7f - i;
                box(-1.3f, 7.55f + i * .56f, 0, width, .6f, 4.25f, RED);
                box(-1.3f, 7.95f + i * .56f, 0, width + .14f, .35f, 4.36f, SNOW);
            }
            box(-2.65f, 9.18f, -.85f, .77f, 2.35f, .78f, 3);
            box(-2.65f, 10.42f, -.85f, 1, .28f, 1, SNOW);
            pine(2.32f, -.38f, 1);
            pine(-.4f, -3.15f, .48f);
            if (close) {
                box(1.42f, 5.12f, 2.43f, 1, 1, 1, RED);
                box(1.42f, 5.12f, 2.43f, .23f, 1.04f, 1.04f, GOLD);
                box(1.42f, 5.12f, 2.43f, 1.05f, 1.06f, .23f, GOLD);
                for (int i = 0; i < 3; i++) {
                    float t = (time / 80 + i / 3f) % 1;
                    float r = .48f * (1 - t);
                    box(-2.65f + .55f * sin(5 * t), 10.8f + 2.5f * t, -.85f, r, r, r, SNOW);
                }
            }
            pose.popPose();
            spark(2.32f * cos(turn) - .38f * sin(turn), 12.25f, -2.32f * sin(turn) - .38f * cos(turn),
                    1.8f + .35f * sin(time * TURN / 40), STAR);
            if (!close) return;
            windKey(turn);
            snowfall(time);
        }

        private void windKey(float turn) {
            pose.pushPose();
            pose.translate(5.75, 2.23, 0);
            pose.mulPose(new Quaternionf().rotationX(turn * 2));
            box(0, 0, 0, 1.65f, .44f, .44f, GOLD);
            for (int i = -1; i <= 1; i += 2) {
                box(1.05f, .6f * i, 0, 1.12f, .33f, .3f, GOLD);
                box(1.05f + .47f * i, 0, 0, .31f, 1.25f, .3f, GOLD);
            }
            pose.popPose();
        }

        private void snowfall(float time) {
            for (int i = 0; i < 46; i++) {
                float t = (time / (80 + 20 * (i % 3)) + .618034f * i) % 1;
                float a = 2.4f * i + time * TURN / 240;
                float y = 14.88f - t * 10.17f;
                float r = (float) Math.sqrt(32 - (y - 9.45f) * (y - 9.45f)) * (.72f + .2f * sin(3 * i + a));
                float size = (.32f + .17f * sin(a * 5)) * Math.min(1, 14 * Math.min(t, 1 - t));
                spark(r * sin(a), y, r * cos(a), i % 8 == 0 ? size * 2.4f : size, i % 8 == 0 ? STAR : ICE);
            }
        }

        private void pine(float x, float z, float scale) {
            pose.pushPose();
            pose.translate(x, 4.6, z);
            pose.scale(scale, scale, scale);
            box(0, .65f, 0, .8f, 1.35f, .8f, 3);
            for (int i = 0; i < 5; i++) {
                float w = 3.46f - i * .62f, y = 1.63f + 1.17f * i;
                box(0, y, 0, w, 1.26f, w, PINE);
                box(0, y + .58f, 0, w + .04f, .36f, w + .04f, SNOW);
                if (close) {
                    for (int k = 0; k < 4; k++) {
                        box(w * .29f, y - .1f, w / 2, .38f, .38f, .38f, (i + k) % 2 == 0 ? RED : GOLD);
                        pose.mulPose(new Quaternionf().rotationY(TURN / 4));
                    }
                }
            }
            box(0, 7.2f, 0, .25f, .85f, .25f, GOLD);
            pose.popPose();
        }

        private void fountain(float time, float charge, float age) {
            float lift = 1.72f * (charge + FountainTiming.recoil(age));
            float spin = age >= 0 && age < 15 ? 1 - (1 - age / 15) * (1 - age / 15) : charge * .5f;
            pose.pushPose();
            pose.mulPose(new Quaternionf().rotationY(time * TURN / 240 + spin * TURN / 4));
            for (int i = 0; i < 8; i++) {
                box(0, 10.08f, 4.28f, .72f, .72f, .5f, GOLD);
                box(0, 12.38f + lift, 3.78f, 3.16f, .75f, .7f, 14);
                box(0, 13.15f + lift, 3.78f, .74f, .84f, .64f, GOLD);
                pose.mulPose(new Quaternionf().rotationY(TURN / 8));
            }
            pose.popPose();
            box(0, 12.6f + lift * .5f, 0, 4.35f, 1.25f + lift, 4.35f, 10);
            box(0, 13.36f + lift, 0, 4.92f, .42f, 4.92f, GOLD);
            box(0, 13.6f + lift, 0, 3.92f, .09f, 3.92f, 3);
            float glow = age < 0 ? 1 : 1 - FountainTiming.charge(age - 6);
            spark(0, 14.7f + lift, 0, glow * (2.4f + charge * 2.8f + .38f * sin(time * TURN / 20)), STAR);
            if (!close) return;
            for (int i = 0; i < 8; i++) {
                float a = time * TURN / 80 + i * TURN / 8 + spin * TURN / 2;
                float t = (time / 40 + i * .375f) % 1;
                float orbit = (3.35f - t) * (1 - .89f * charge);
                spark(orbit * cos(a), 13.7f + lift + 3.4f * t, orbit * sin(a),
                        glow * sin(t * TURN / 2) * (1 + charge), i % 3 == 1 ? ICE : STAR);
            }
        }

        private void spark(float x, float y, float z, float size, int tile) {
            pose.pushPose();
            pose.translate(x, y, z);
            pose.mulPose(new Quaternionf().rotationY(camera));
            panel(tile, -size / 2, size / 2, 0, size, 0, size, 0, 0, 0, 1);
            pose.popPose();
        }

        private void glass(VertexConsumer glass, float distance, float elevation) {
            int slices = close ? 32 : 12, rows = close ? 16 : 6;
            float length = Math.max(1, (float) Math.hypot(distance, elevation));
            pose.pushPose();
            pose.translate(0, 9.45, 0);
            pose.mulPose(new Quaternionf().rotationY(camera));
            for (int i = 0; i < slices; i++) {
                float a = i * TURN / slices, b = (i + 1) * TURN / slices;
                for (int j = 0; j < rows; j++) {
                    globePoint(glass, a, j, rows, distance, elevation, length);
                    globePoint(glass, a, j + 1, rows, distance, elevation, length);
                    globePoint(glass, b, j + 1, rows, distance, elevation, length);
                    globePoint(glass, b, j, rows, distance, elevation, length);
                }
            }
            pose.popPose();
        }

        private void globePoint(VertexConsumer glass, float a, int j, int rows, float distance, float elevation, float length) {
            float v = (float) j / rows;
            float lat = TURN / 4 - 2.5f * v;
            float x = sin(a) * cos(lat), y = sin(lat), z = cos(a) * cos(lat);
            float facing = (z * distance + y * elevation - 6.32f) / length;
            float rim = Math.max(0, 1 - Math.abs(facing));
            float shine = rim * rim * rim;
            int alpha = 31 + (int) (184 * shine);
            int color = 0x54bafc;
            if (shine > .66f) color = 0xcaffff;
            if (facing > 0 && (x < -.25f && x > -.82f && y > .45f && y < .88f && x - y < -1.18f
                    || x > .78f && y > .11f && y < .37f && z > .18f)) {
                alpha = 212;
                color = 0xeaffff;
            }
            vertex(glass, 6.32f * x, 6.32f * y, 6.32f * z, .875f, .875f,
                    alpha << 24 | color, x, y, z);
        }

        private void box(float x, float y, float z, float w, float h, float d, int tile) {
            float l = x - w / 2, r = l + w, top = y + h / 2, back = z - d / 2, front = back + d;
            panel(tile, l, top, front, w, 0, h, 0, 0, 0, 1);
            panel(tile, r, top, back, -w, 0, h, 0, 0, 0, -1);
            panel(tile, r, top, front, 0, -d, h, 0, 1, 0, 0);
            panel(tile, l, top, back, 0, d, h, 0, -1, 0, 0);
            panel(tile, l, top, back, w, 0, 0, d, 0, 1, 0);
            panel(tile, l, top - h, front, w, 0, 0, -d, 0, -1, 0);
        }

        private void panel(int tile, float x, float y, float z, float dx, float dz,
                           float h, float depth, float nx, float ny, float nz) {
            float u = (tile % 4) * .25f + .002f, v = (tile / 4) * .25f + .002f;
            vertex(mesh, x, y, z, u, v, -1, nx, ny, nz);
            vertex(mesh, x, y - h, z + depth, u, v + .246f, -1, nx, ny, nz);
            vertex(mesh, x + dx, y - h, z + dz + depth, u + .246f, v + .246f, -1, nx, ny, nz);
            vertex(mesh, x + dx, y, z + dz, u + .246f, v, -1, nx, ny, nz);
        }

        private void vertex(VertexConsumer out, float x, float y, float z, float u, float v, int color,
                            float nx, float ny, float nz) {
            out.addVertex(pose.last(), x, y, z).setColor(color).setUv(u, v).setOverlay(overlay)
                    .setLight(FULL).setNormal(pose.last(), nx, ny, nz);
        }

        private static float sin(float a) { return (float) Math.sin(a); }
        private static float cos(float a) { return (float) Math.cos(a); }
    }
}
