var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var supplier = '()Ljava/util/function/BooleanSupplier;';

function boundShutdownTick(node) {
    var count = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'stopServer' || method.desc !== '()V') continue;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.owner !== 'net/minecraft/server/level/ServerChunkCache' ||
                call.name !== 'tick' || call.desc !== '(Ljava/util/function/BooleanSupplier;Z)V') continue;
            var flag = call.getPrevious();
            var budget = flag.getPrevious();
            if (flag.getOpcode() !== Opcodes.ICONST_0 || budget.getOpcode() !== Opcodes.INVOKEDYNAMIC ||
                budget.name !== 'getAsBoolean' || budget.desc !== supplier)
                throw new Error('Unexpected shutdown tick arguments');
            method.instructions.remove(budget);
            method.instructions.remove(flag);
            method.instructions.set(call, new MethodInsnNode(Opcodes.INVOKESTATIC,
                'wanzi/compat/ShutdownBudget', 'tick', '(Lnet/minecraft/server/level/ServerChunkCache;)V', false));
            count++;
            break;
        }
    }
    if (count !== 1) throw new Error('Expected one shutdown chunk tick');
    return node;
}

function initializeCoreMod() {
    return {shutdownBudget: {
        target: {type: 'CLASS', name: 'net.minecraft.server.MinecraftServer'},
        transformer: boundShutdownTick
    }};
}
