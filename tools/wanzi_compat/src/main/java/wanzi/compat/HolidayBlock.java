package wanzi.compat;

import com.mojang.serialization.MapCodec;
import java.util.List;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.TooltipFlag;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.EntityBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.levelgen.Heightmap;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;

final class HolidayBlock extends Block implements EntityBlock {
    private static final MapCodec<HolidayBlock> CODEC = simpleCodec(HolidayBlock::new);
    private static final VoxelShape TALL = box(1, 0, 1, 15, 16, 15);
    private static final VoxelShape BARREL = box(2, 0, 2, 14, 14, 14);

    HolidayBlock(Properties properties) {
        super(properties);
    }

    @Override
    protected MapCodec<HolidayBlock> codec() {
        return CODEC;
    }

    @Override
    public HolidayDisplay newBlockEntity(BlockPos pos, BlockState state) {
        return new HolidayDisplay(pos, state);
    }

    @Override
    protected VoxelShape getShape(BlockState state, BlockGetter world, BlockPos pos, CollisionContext context) {
        return this == WanziCompat.FOUNTAIN.get() ? BARREL : TALL;
    }

    @Override
    public void appendHoverText(ItemStack stack, Item.TooltipContext context, List<Component> lines, TooltipFlag flag) {
        lines.add(Component.translatable(getDescriptionId() + ".hint"));
    }

    @Override
    protected void onRemove(BlockState state, Level level, BlockPos pos, BlockState next, boolean moving) {
        if (level instanceof ServerLevel server && this == WanziCompat.GLOBE.get() && !next.is(this)) {
            CarolPlayers.conduct(server, pos, true);
        }
        super.onRemove(state, level, pos, next, moving);
    }

    private void playMusic(ServerLevel level, BlockPos pos) {
        if (!CarolPlayers.conduct(level, pos, false)
                && level.hasNearbyAlivePlayer(pos.getX() + .5, pos.getY(), pos.getZ() + .5, 24)) {
            level.blockEvent(pos, this, 2, 0);
        }
        level.scheduleTick(pos, this, 40);
    }

    @Override
    protected void tick(BlockState state, ServerLevel level, BlockPos pos, RandomSource random) {
        if (this == WanziCompat.GLOBE.get()) {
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
        if (event == 2 && this == WanziCompat.GLOBE.get()) {
            if (level.isClientSide) CarolSolo.listen(level, pos);
            return true;
        }
        if (event != 1 || this != WanziCompat.FOUNTAIN.get()) return false;
        if (level.isClientSide) StarShow.launch(level, pos, variant);
        return true;
    }
}
