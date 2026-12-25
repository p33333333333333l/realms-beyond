package wanzi.compat;

import com.mojang.blaze3d.vertex.VertexConsumer;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.client.Camera;
import net.minecraft.client.Minecraft;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.client.particle.Particle;
import net.minecraft.client.particle.ParticleRenderType;
import net.minecraft.client.renderer.texture.TextureAtlas;
import net.minecraft.client.renderer.texture.TextureAtlasSprite;
import net.minecraft.core.BlockPos;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.LevelEvent;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class StarShow {
    private static final ResourceLocation FLASH = ResourceLocation.withDefaultNamespace("flash");
    private static final ResourceLocation[] SPARKS = new ResourceLocation[8];
    private static final List<List<Bloom.Ray>> SHELLS = List.of(
            Bloom.pattern(0), Bloom.pattern(1), Bloom.pattern(2), Bloom.pattern(3));
    private static final List<Flight> flights = new ArrayList<>();

    static {
        for (int i = 0; i < SPARKS.length; i++) SPARKS[i] = ResourceLocation.withDefaultNamespace("spark_" + (7 - i));
    }

    static void launch(Level level, BlockPos pos, int variant) {
        if (!(level instanceof ClientLevel client) || variant < 0 || variant >= SHELLS.size()) return;
        flights.removeIf(f -> !f.isAlive() || level.getGameTime() - f.start > 100);
        if (flights.size() >= 3) return;
        Flight flight = new Flight(client, pos.immutable(), variant);
        flights.add(flight);
        Minecraft.getInstance().particleEngine.add(flight);
        level.playLocalSound(pos, SoundEvents.FIREWORK_ROCKET_LAUNCH, SoundSource.AMBIENT, .46f, .86f + variant * .07f, false);
    }

    static float age(BlockPos pos, float partialTick) {
        for (Flight f : flights) if (pos.equals(f.pos) && f.isAlive()) return f.elapsed(partialTick);
        return -1;
    }

    @SubscribeEvent
    public static void clear(LevelEvent.Unload event) {
        if (event.getLevel().isClientSide()) flights.clear();
    }

    private static final class Flight extends Particle {
        private final BlockPos pos;
        private final int variant;
        private final long start;
        private final Vec3 origin, apex;
        private final double drift, phase;
        private final AABB bounds;

        Flight(ClientLevel level, BlockPos pos, int variant) {
            super(level, pos.getX() + .5, pos.getY() + 1, pos.getZ() + .5);
            this.pos = pos;
            this.variant = variant;
            start = level.getGameTime();
            origin = pos.getCenter().add(0, .52, 0);
            bounds = new AABB(pos).expandTowards(0, 42, 0).inflate(19, 1, 19);
            phase = Math.floorMod(pos.asLong() + variant * 23L, 97) * .17;
            drift = ((pos.getX() + pos.getZ()) & 1) == 0 ? 1.55 : -1.55;
            apex = path(FountainTiming.RISE);
        }

        private float elapsed(float partialTick) {
            return age + partialTick;
        }

        private Vec3 path(double t) {
            double u = t / FountainTiming.RISE;
            double wobble = .16 * Math.sin(Math.PI * u);
            return origin.add(drift * u * u + wobble * Math.sin(t * .68 + phase),
                    (20 + variant * 1.15) * FountainTiming.ascent(t),
                    u * Math.cos(phase) + wobble * Math.cos(t * .68 + phase));
        }

        @Override
        public void tick() {
            if (++age > FountainTiming.RISE + 49 || !level.hasChunkAt(pos)
                    || !level.getBlockState(pos).is(WanziCompat.FOUNTAIN.get())) {
                remove();
            } else if (age == FountainTiming.RISE) {
                level.playLocalSound(apex.x, apex.y, apex.z, variant == 2 ? SoundEvents.FIREWORK_ROCKET_LARGE_BLAST
                        : SoundEvents.FIREWORK_ROCKET_BLAST, SoundSource.AMBIENT, 2.8f, .92f + variant * .04f, true);
            } else if (age == FountainTiming.RISE + 13 && variant != 2) {
                level.playLocalSound(apex.x, apex.y, apex.z, SoundEvents.FIREWORK_ROCKET_TWINKLE,
                        SoundSource.AMBIENT, 2, 1.06f, true);
            }
        }

        @Override
        public AABB getRenderBoundingBox(float partialTick) {
            return bounds;
        }

        @Override
        public ParticleRenderType getRenderType() {
            return ParticleRenderType.PARTICLE_SHEET_TRANSLUCENT;
        }

        @Override
        public void render(VertexConsumer mesh, Camera camera, float partialTick) {
            var atlas = (TextureAtlas) Minecraft.getInstance().getTextureManager().getTexture(TextureAtlas.LOCATION_PARTICLES);
            var sky = new Sky(mesh, camera, atlas);
            double t = elapsed(partialTick);
            if (t < 16) {
                for (int j = 0; j < 24; j++) {
                    double a = phase + 2.4 * j, r = t * (.024 + .013 * (j % 5));
                    double h = t * (.08 + .038 * (j % 6)) - .009 * t * t;
                    if (h > 0) sky.dot(origin.add(r * Math.cos(a), h, r * Math.sin(a)),
                            .064, j % 3 == 0 ? Bloom.WHITE : Bloom.GOLD, 1 - t / 16);
                }
                sky.flash(origin, .8, Bloom.GOLD, 1 - t / 4);
            }
            if (t < FountainTiming.RISE + 13) comet(sky, t);
            if (t >= FountainTiming.RISE) bloom(sky, t - FountainTiming.RISE);
        }

        private void comet(Sky sky, double t) {
            for (int j = 120; j >= 0; j--) {
                double lag = j * .105, u = t - lag;
                if (u < 0 || u > FountainTiming.RISE) continue;
                double life = 1 - lag / 13, a = j * 2.4 + phase;
                double spread = lag * (.008 + .007 * (j % 7));
                Vec3 point = path(u).add(spread * Math.cos(a), -.004 * lag * lag, spread * Math.sin(a));
                sky.dot(point, .08 + .25 * life * life, lag < 1.6 ? Bloom.WHITE : Bloom.GOLD, life);
                if (j % 3 == 0) sky.dot(point, .48 * life, 0xff6a18, life * .45);
            }
            if (t <= FountainTiming.RISE) {
                Vec3 head = path(t);
                sky.flash(head, .77, Bloom.GOLD, .67);
                sky.dot(head, .3, Bloom.WHITE, 1);
            }
        }

        private void bloom(Sky sky, double time) {
            if (time < 6) {
                sky.flash(apex, 1.6 + .52 * time, variant == 1 ? Bloom.ICE : Bloom.GOLD, .78 - time * .13);
                sky.flash(apex, 1.12, Bloom.WHITE, 1 - time / 5);
            }
            for (Bloom.Ray ray : SHELLS.get(variant)) {
                double t = time - ray.delay();
                if (t < 0 || t >= ray.life()) continue;
                double fade = Math.min(1, (ray.life() - t) / 15);
                double flicker = .8 + .2 * Math.cos(phase + t * .87 + ray.life() * 3);
                double age = t / ray.life();
                double spacing = .52 + Math.min(t, 24) * .025;
                double gravity = .0023 * (1 + .42 * Math.sin(ray.life()));
                for (int j = ray.trail(); j >= 0; j--) {
                    double u = t - j * spacing;
                    if (u < 0) continue;
                    double scale = 1 - Math.pow(.91, u);
                    double drop = gravity * u * u;
                    Vec3 point = apex.add(ray.x() * scale, ray.y() * scale - drop, ray.z() * scale);
                    if (j == 0) {
                        sky.spark(point, ray.size() * 1.18, ray.color(), fade * flicker, age);
                    } else {
                        double tail = 1 - j / (ray.trail() + 1.0);
                        sky.spark(point, ray.size() * (.45 + .44 * tail), ray.color(), tail * fade, .45 + .55 * age);
                    }
                }
            }
        }
    }

    private record Sky(VertexConsumer mesh, Camera camera, TextureAtlas atlas) {
        private void dot(Vec3 point, double radius, int rgb, double alpha) {
            spark(point, radius, rgb, alpha, 1 - alpha);
        }

        private void spark(Vec3 point, double radius, int rgb, double alpha, double age) {
            int frame = Math.clamp((int) (age * SPARKS.length), 0, SPARKS.length - 1);
            draw(point, radius, rgb, alpha, atlas.getSprite(SPARKS[frame]));
        }

        private void flash(Vec3 point, double radius, int rgb, double alpha) {
            draw(point, radius, rgb, alpha, atlas.getSprite(FLASH));
        }

        private void draw(Vec3 point, double radius, int rgb, double alpha, TextureAtlasSprite sprite) {
            if (alpha < .06) return;
            Vec3 p = point.subtract(camera.getPosition());
            float x = (float) p.x, y = (float) p.y, z = (float) p.z, r = (float) radius;
            int color = ((int) (255 * alpha) << 24) | rgb;
            vertex(x, y, z, r, -r, sprite.getU1(), sprite.getV1(), color);
            vertex(x, y, z, r, r, sprite.getU1(), sprite.getV0(), color);
            vertex(x, y, z, -r, r, sprite.getU0(), sprite.getV0(), color);
            vertex(x, y, z, -r, -r, sprite.getU0(), sprite.getV1(), color);
        }

        private void vertex(float x, float y, float z, float dx, float dy, float u, float v, int color) {
            var left = camera.getLeftVector();
            var up = camera.getUpVector();
            mesh.addVertex(x - dx * left.x + dy * up.x, y - dx * left.y + dy * up.y, z - dx * left.z + dy * up.z)
                    .setUv(u, v).setColor(color).setLight(0xf000f0);
        }
    }
}
