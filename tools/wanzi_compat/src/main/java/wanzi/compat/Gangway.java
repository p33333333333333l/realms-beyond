package wanzi.compat;

import com.simibubi.create.content.trains.entity.CarriageContraptionEntity;
import com.simibubi.create.content.trains.entity.Carriage;
import net.minecraft.core.BlockPos;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.phys.Vec3;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.bus.api.EventPriority;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.neoforged.neoforge.event.tick.PlayerTickEvent;

@EventBusSubscriber(modid = "wanzi_compat", value = Dist.CLIENT)
public final class Gangway {
    private static Player walker;
    private static CarriageContraptionEntity floor;
    private static Vec3 lastLocal;
    private static final BlockPos LEFT = new BlockPos(-1, 1, -1);
    private static final BlockPos RIGHT = new BlockPos(1, 1, 4);
    private static Vec3 target;
    private static Vec3 velocity;

    @SubscribeEvent
    public static void walking(PlayerTickEvent.Post event) {
        var player = event.getEntity();
        if (player.isLocalPlayer()) walker = player;
    }

    public static boolean matches(Carriage part) {
        return part != null && part.train != null && part.train.carriages.size() == 3
            && part.train.name.getString().equals("圣诞列车");
    }

    private static boolean follow(CarriageContraptionEntity car, Vec3 local) {
        if (car == null || car.isRemoved() || car.level() != walker.level()) return false;
        double z = Mth.clamp(local.z, car.carriageIndex == 0 ? -1.65 : -3, car.carriageIndex == 2 ? 5.65 : 8);
        double x = Mth.clamp(local.x, z > -.7 && z < -.3 ? -.48 : .31, z > 4.3 && z < 4.7 ? 1.48 : .69);
        lastLocal = new Vec3(x, 1.0001, z);
        target = car.toGlobalVector(lastLocal, 1);
        velocity = walker.getDeltaMovement();
        floor = car;
        return true;
    }

    public static boolean supports(Entity player, Entity car) {
        return target != null && player == walker && car instanceof CarriageContraptionEntity section
            && floor.trainId.equals(section.trainId);
    }

    private static boolean closed(CarriageContraptionEntity car) {
        var body = car.getContraption();
        if (body == null) return false;
        var left = body.getBlocks().get(LEFT);
        var right = body.getBlocks().get(RIGHT);
        return left != null && right != null
            && !left.state().getOptionalValue(BlockStateProperties.OPEN).orElse(true)
            && !right.state().getOptionalValue(BlockStateProperties.OPEN).orElse(true);
    }

    private static boolean moving(CarriageContraptionEntity car) {
        return car.position().distanceToSqr(car.getPrevPositionVec()) > 1e-8;
    }

    private static boolean onDeck(CarriageContraptionEntity car, Vec3 local) {
        if (moving(car) || closed(car)) return true;
        if (local.x < -.1 || local.x > 1.1) return false;
        if (local.x < .31 && Math.abs(local.z + .5) < .24) return false;
        if (local.x > .69 && Math.abs(local.z - 4.5) < .24) return false;
        return true;
    }

    private static boolean step() {
        if (walker == null || walker.isPassenger() || walker.isSpectator() || !walker.isAlive() || walker.getAbilities().flying) return false;
        if (floor != null && !floor.isRemoved() && walker.level() == floor.level() && walker.position().distanceToSqr(target) < 1) {
            var delta = floor.reverseRotation(walker.position().subtract(target), 0);
            var local = lastLocal.add(delta);
            var part = floor.getCarriage();
            if (matches(part) && onDeck(floor, local)) {
                int direction = local.z < -3 ? -1 : local.z >= 8 ? 1 : 0;
                int next = floor.carriageIndex + direction;
                if (direction != 0 && next >= 0 && next < 3) {
                    var other = part.train.carriages.get(next).anyAvailableEntity();
                    if (follow(other, local.add(0, 0, -11 * direction))) return true;
                }
                return follow(floor, local);
            }
        }
        for (var car : walker.level().getEntitiesOfClass(CarriageContraptionEntity.class, walker.getBoundingBox().inflate(9))) {
            if (!matches(car.getCarriage())) continue;
            var local = car.toLocalVector(walker.position(), 0, true);
            if (local.x < -.98 || local.x > 1.98 || local.y < .6 || local.y > 1.65 || local.z < -3 || local.z >= 8) continue;
            if (onDeck(car, local)) return follow(car, local);
        }
        return false;
    }

    @SubscribeEvent(priority = EventPriority.HIGHEST)
    public static void beforeCarriages(ClientTickEvent.Post event) {
        if (!step()) {
            target = null;
            floor = null;
        }
    }

    @SubscribeEvent(priority = EventPriority.LOW)
    public static void afterCarriages(ClientTickEvent.Post event) {
        if (target != null && !walker.isPassenger()) {
            walker.setPos(target);
            walker.setDeltaMovement(velocity.x, 0, velocity.z);
            walker.setOnGround(true);
            walker.resetFallDistance();
        }
        walker = null;
    }
}
