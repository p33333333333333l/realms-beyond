package wanzi.compat;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.DyeColor;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.level.material.PushReaction;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.event.BuildCreativeModeTabContentsEvent;
import net.neoforged.neoforge.registries.DeferredBlock;
import net.neoforged.neoforge.registries.DeferredRegister;

@Mod("wanzi_compat")
public final class WanziCompat {
    private static final DeferredRegister.Blocks BLOCKS = DeferredRegister.createBlocks("wanzi_compat");
    private static final DeferredRegister.Items ITEMS = DeferredRegister.createItems("wanzi_compat");
    static final DeferredBlock<HolidayBlock> FOUNTAIN = decoration("starlight_fountain", DyeColor.RED);
    static final DeferredBlock<HolidayBlock> GLOBE = decoration("winter_globe", DyeColor.LIGHT_BLUE);
    static final DeferredBlock<HolidayBlock> MUSIC_BOX = decoration("carol_box", DyeColor.GREEN);

    private static DeferredBlock<HolidayBlock> decoration(String name, DyeColor color) {
        var block = BLOCKS.register(name, () -> new HolidayBlock(Block.Properties.of()
                .mapColor(color).noOcclusion().strength(1.0F).sound(SoundType.LANTERN)
                .pushReaction(PushReaction.BLOCK).lightLevel(s -> s.getValue(BlockStateProperties.LIT) ? 10 : 0)));
        ITEMS.registerSimpleBlockItem(block);
        return block;
    }

    public WanziCompat(IEventBus bus) {
        BLOCKS.register(bus);
        ITEMS.register(bus);
        bus.addListener(WanziCompat::addDecorations);
    }

    private static void addDecorations(BuildCreativeModeTabContentsEvent event) {
        if (event.getTabKey().location().equals(ResourceLocation.withDefaultNamespace("functional_blocks"))) {
            for (var item : ITEMS.getEntries()) event.accept(item.get());
        }
    }
}
