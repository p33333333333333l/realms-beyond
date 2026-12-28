package wanzi.rail.mixin;

import net.minecraft.server.MinecraftServer;
import net.minecraft.server.commands.SaveAllCommand;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;
import wanzi.rail.Flush;

@Mixin(SaveAllCommand.class)
abstract class ManualSave {
    @Redirect(method="saveAll",at=@At(value="INVOKE",target="Lnet/minecraft/server/MinecraftServer;saveEverything(ZZZ)Z"))
    private static boolean wanzi$manual(MinecraftServer server, boolean quiet, boolean flush, boolean force) {
        return flush ? Flush.manual(() -> server.saveEverything(quiet,true,force)) : server.saveEverything(quiet,false,force);
    }
}
