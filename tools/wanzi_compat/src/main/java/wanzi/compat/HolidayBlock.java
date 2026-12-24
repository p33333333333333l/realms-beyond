package wanzi.compat;

import com.mojang.serialization.MapCodec;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.TooltipFlag;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.levelgen.Heightmap;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;
import static net.minecraft.world.level.block.state.properties.BlockStateProperties.LIT;

final class HolidayBlock extends Block {
    private static final MapCodec<HolidayBlock> CODEC = simpleCodec(HolidayBlock::new);
    private static final VoxelShape TALL = box(2, 0, 2, 14, 15, 14);
    private static final VoxelShape LOW = box(1, 0, 1, 15, 12, 15);

    HolidayBlock(Properties properties) {
        super(properties);
        registerDefaultState(defaultBlockState().setValue(LIT, true));
    }

    @Override
    protected MapCodec<HolidayBlock> codec() {
        return CODEC;
    }

    @Override
    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
        builder.add(LIT);
    }

    @Override
    protected VoxelShape getShape(BlockState state, BlockGetter world, BlockPos pos, CollisionContext context) {
        return this == WanziCompat.MUSIC_BOX.get() ? LOW : TALL;
    }

    @Override
    public void appendHoverText(ItemStack stack, Item.TooltipContext context, List<Component> lines, TooltipFlag flag) {
        lines.add(Component.translatable(getDescriptionId() + ".hint"));
        lines.add(Component.translatable("block.wanzi_compat.holiday.toggle"));
    }

    @Override
    protected InteractionResult useWithoutItem(BlockState state, Level level, BlockPos pos, Player player, BlockHitResult hit) {
        if (!player.getMainHandItem().isEmpty() || !player.mayBuild()) return InteractionResult.PASS;
        if (level instanceof ServerLevel server) {
            BlockState next = state.cycle(LIT);
            if (server.setBlockAndUpdate(pos, next) && next.getValue(LIT)) {
                if (this == WanziCompat.MUSIC_BOX.get()) playMusic(server, pos);
                else scheduleStart(server, pos);
            }
        }
        return InteractionResult.sidedSuccess(level.isClientSide);
    }

    @Override
    protected void onPlace(BlockState state, Level level, BlockPos pos, BlockState previous, boolean moving) {
        if (!previous.is(this) && !level.isClientSide && state.getValue(LIT)) scheduleStart(level, pos);
    }

    private void scheduleStart(Level level, BlockPos pos) {
        if (this == WanziCompat.GLOBE.get()) return;
        int delay = this == WanziCompat.FOUNTAIN.get()
                ? FountainTiming.delay(level.getGameTime() + 1, pos.getX() + pos.getZ()) : 0;
        level.scheduleTick(pos, this, delay + 1);
    }

    @Override
    protected void onRemove(BlockState state, Level level, BlockPos pos, BlockState next, boolean moving) {
        if (level instanceof ServerLevel server && this == WanziCompat.MUSIC_BOX.get() && state.getValue(LIT)) {
            CarolPlayers.conduct(server, pos, false);
        }
    }

    private void playMusic(ServerLevel level, BlockPos pos) {
        boolean nearby = level.hasNearbyAlivePlayer(pos.getX() + .5, pos.getY(), pos.getZ() + .5, 24);
        if (!CarolPlayers.conduct(level, pos, nearby) && nearby) level.blockEvent(pos, this, 2, 0);
        level.scheduleTick(pos, this, 40);
    }

    @Override
    protected void tick(BlockState state, ServerLevel level, BlockPos pos, RandomSource random) {
        if (!state.getValue(LIT)) return;
        if (this == WanziCompat.MUSIC_BOX.get()) {
            playMusic(level, pos);
        } else if (this == WanziCompat.FOUNTAIN.get()) {
            int lane = pos.getX() + pos.getZ();
            int delay = FountainTiming.delay(level.getGameTime(), lane);
            level.scheduleTick(pos, this, delay == 0 ? FountainTiming.PERIOD : delay);
            if (delay == 0 && pos.getY() + 26 < level.getMaxBuildHeight()
                    && level.getHeight(Heightmap.Types.WORLD_SURFACE, pos.getX(), pos.getZ()) == pos.getY() + 1
                    && level.players().stream().anyMatch(p -> p.distanceToSqr(pos.getCenter()) <= 48 * 48)) {
                int show = FountainTiming.pattern(level.getGameTime(), lane);
                level.blockEvent(pos, this, 1, show);
            }
        }
    }

    @Override
    protected boolean triggerEvent(BlockState state, Level level, BlockPos pos, int event, int variant) {
        if (!state.getValue(LIT)) return false;
        if (event == 2 && this == WanziCompat.MUSIC_BOX.get()) {
            if (level.isClientSide) CarolSolo.listen(level, pos);
            return true;
        }
        if (event != 1 || this != WanziCompat.FOUNTAIN.get()) return false;
        if (level.isClientSide) StarShow.launch(level, pos, variant);
        return true;
    }

    @Override
    public void animateTick(BlockState state, Level level, BlockPos pos, RandomSource random) {
        if (!state.getValue(LIT)) return;
        double x = pos.getX() + .5, y = pos.getY(), z = pos.getZ() + .5;
        if (this == WanziCompat.GLOBE.get()) {
            level.addParticle(ParticleTypes.SNOWFLAKE, x + random.nextDouble() * .5 - .25, y + .85,
                    z + random.nextDouble() * .5 - .25, 0, -.02, 0);
        } else if (this == WanziCompat.MUSIC_BOX.get()) {
            double angle = level.getGameTime() * .08;
            level.addParticle(ParticleTypes.NOTE, x + .25 * Math.cos(angle), y + .8, z + .25 * Math.sin(angle),
                    random.nextInt(24) / 24.0, 0, 0);
        } else {
            level.addParticle(ParticleTypes.WAX_ON, x, y + 1, z, 0, .12, 0);
        }
    }
}
