package wanzi.compat;

import it.unimi.dsi.fastutil.ints.IntList;
import java.util.ArrayList;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.component.FireworkExplosion;
import net.minecraft.world.item.component.FireworkExplosion.Shape;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.phys.Vec3;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.LevelEvent;
import net.neoforged.neoforge.event.tick.LevelTickEvent;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class StarShow {
    private static final int GOLD = 0xffbf35, ICE = 0x89eaff, RED = 0xff2643, PINE = 0x12df92, WHITE = 0xfff9df;
    private static final List<FireworkExplosion> SHELLS = List.of(
            new FireworkExplosion(Shape.STAR, IntList.of(RED, GOLD), IntList.of(WHITE), true, true),
            new FireworkExplosion(Shape.SMALL_BALL, IntList.of(ICE, WHITE), IntList.of(0x99aaff), false, true),
            new FireworkExplosion(Shape.LARGE_BALL, IntList.of(RED, PINE, GOLD), IntList.of(PINE, WHITE), true, false),
            new FireworkExplosion(Shape.SMALL_BALL, IntList.of(GOLD, WHITE), IntList.of(0xff8355), true, true));
    private record Flight(BlockPos pos, int variant, long start) {}
    private static final List<Flight> flights = new ArrayList<>();

    static void launch(Level level, BlockPos pos, int variant) {
        if (flights.size() < 3 && variant >= 0 && variant < SHELLS.size()) {
            flights.add(new Flight(pos.immutable(), variant, level.getGameTime()));
        }
    }

    @SubscribeEvent
    public static void clear(LevelEvent.Unload event) {
        if (event.getLevel().isClientSide()) flights.clear();
    }

    @SubscribeEvent
    public static void advance(LevelTickEvent.Post event) {
        Level level = event.getLevel();
        if (level.isClientSide && !flights.isEmpty()) flights.removeIf(f -> step(level, f));
    }

    private static boolean step(Level level, Flight flight) {
        BlockPos pos = flight.pos();
        if (!level.hasChunkAt(pos)) return true;
        var state = level.getBlockState(pos);
        if (!state.is(WanziCompat.FOUNTAIN.get()) || !state.getValue(BlockStateProperties.LIT)) return true;
        int age = (int) (level.getGameTime() - flight.start());
        int pattern = flight.variant();
        Vec3 origin = pos.getCenter();
        double height = 17 + pattern * 1.5;
        if (age < 20) {
            double t = age / 20.0;
            double y = origin.y + .5 + height * t * (1.4 - .4 * t);
            for (int i = 0; i < 3; i++) {
                double angle = t * 13 + i * Math.PI * 2 / 3;
                level.addParticle(ParticleTypes.END_ROD, true, origin.x + .16 * Math.sin(angle), y,
                        origin.z + .16 * Math.cos(angle), 0, .06, 0);
            }
            return false;
        }
        Vec3 center = origin.add(0, height + .5, 0);
        if (age == 20) {
            level.createFireworks(center.x, center.y, center.z, 0, 0, 0, List.of(SHELLS.get(pattern)));
        }
        if (pattern == 0 || pattern == 2 || age > 32) return true;
        for (Player player : level.players()) {
            if (!player.isLocalPlayer()) continue;
            Vec3 normal = player.getEyePosition().subtract(center).normalize();
            Vec3 right = new Vec3(normal.z, 0, -normal.x).normalize();
            if (right.lengthSqr() < .5) right = new Vec3(1, 0, 0);
            Vec3 up = normal.cross(right);
            if (pattern == 1) {
                for (int branch = 0; branch < 6; branch++) {
                    double a = branch * Math.PI / 3;
                    Vec3 axis = right.scale(Math.sin(a)).add(up.scale(Math.cos(a)));
                    double radius = .5 * (age - 19);
                    spark(level, center.add(axis.scale(radius)));
                    if (radius > 4) {
                        Vec3 tip = center.add(axis.scale(4 + (radius - 4) * .45));
                        Vec3 offset = normal.cross(axis).scale((radius - 4) * .62);
                        spark(level, tip.add(offset));
                        spark(level, tip.subtract(offset));
                    }
                }
            } else {
                for (int j = 0; j < 8; j++) {
                    double a = (age - 20 + j * 13) * Math.PI / 52;
                    double x = Math.cos(a) * 7, y = Math.sin(a) * 1.8;
                    spark(level, center.add(right.scale(x)).add(up.scale(y + x * .32)));
                }
            }
        }
        return false;
    }

    private static void spark(Level level, Vec3 point) {
        level.addParticle(ParticleTypes.END_ROD, true, point.x, point.y, point.z, 0, 0, 0);
    }
}
