// The same impulse/chain pair can still be waiting for power in old chunks.
// Cancel only the first command. The unconditional chain still assembles the mill.
const MillCommandBlock = Java.loadClass('net.minecraft.world.level.block.CommandBlock')
const MillCommandEntity = Java.loadClass('net.minecraft.world.level.block.entity.CommandBlockEntity')
const MillPos = Java.loadClass('net.minecraft.core.BlockPos')

NativeEvents.onEvent('net.neoforged.neoforge.event.CommandEvent', event => {
    const parsed = event.getParseResults()
    if (String(parsed.getReader().getString()) !== 'gamerule sendCommandFeedback false') return

    const stack = parsed.getContext().getSource()
    const level = stack.getLevel()
    const pos = MillPos.containing(stack.getPosition())
    const first = level.getBlockEntity(pos)
    if (!(first instanceof MillCommandEntity) || first.getCommandBlock() !== stack.source
        || String(first.getMode()) !== 'REDSTONE') return

    const facing = first.getBlockState().getValue(MillCommandBlock.FACING)
    const next = level.getBlockEntity(pos.relative(facing))
    if (!(next instanceof MillCommandEntity) || String(next.getMode()) !== 'SEQUENCE'
        || !next.isAutomatic() || next.isConditional()) return
    if (/^function create_ltab:(waterwheel|waterwheellarge|wind_mill)$/.test(String(next.getCommandBlock().getCommand()))) {
        event.setCanceled(true)
    }
})
