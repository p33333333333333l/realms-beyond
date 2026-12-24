package wanzi.compat;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.chunk.LevelChunk;
import net.neoforged.bus.api.SubscribeEvent;
import net.neoforged.fml.common.EventBusSubscriber;
import net.neoforged.neoforge.event.level.ChunkEvent;

@EventBusSubscriber(modid = "wanzi_compat")
public final class HolidayDisplay extends BlockEntity {
    public HolidayDisplay(BlockPos pos, BlockState state) {
        super(WanziCompat.DISPLAY.get(), pos, state);
    }

    @SubscribeEvent
    public static void restoreDisplays(ChunkEvent.Load event) {
        if (!event.isNewChunk() && event.getChunk() instanceof LevelChunk chunk) {
            chunk.findBlocks(state -> state.getBlock() instanceof HolidayBlock,
                    (pos, state) -> chunk.getBlockEntity(pos.immutable(), LevelChunk.EntityCreationType.IMMEDIATE));
        }
    }

    @Override
    public void onLoad() {
        if (level instanceof ServerLevel server) {
            server.scheduleTick(worldPosition, getBlockState().getBlock(), 1);
        } else if (level != null && level.isClientSide && getBlockState().is(WanziCompat.GLOBE.get())) {
            CarolSolo.listen(worldPosition);
        }
    }
}
