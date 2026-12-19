var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

function skipSatchelSlots(node) {
    var anchor = null, code;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'snapshot') continue;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.owner !== 'net/minecraft/core/NonNullList' ||
                call.name !== 'iterator' || call.desc !== '()Ljava/util/Iterator;') continue;
            var field = call.getPrevious();
            if (anchor || field.getOpcode() !== Opcodes.GETFIELD || field.name !== 'slots' ||
                field.owner !== 'net/minecraft/world/inventory/AbstractContainerMenu') {
                throw new Error('Unexpected Guardian menu iterator');
            }
            anchor = call;
            code = method.instructions;
        }
    }
    if (!anchor) throw new Error('Missing Guardian menu iterator');
    code.set(anchor, new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/GuardianSlots',
        'iterator', '(Ljava/util/List;)Ljava/util/Iterator;', false));
    return node;
}

function initializeCoreMod() {
    return {guardianSlots: {
        target: {type: 'CLASS', name: 'com.bareminimumstudios.guardian.platform.minecraft.PlayerContainerCapture'},
        transformer: skipSatchelSlots
    }};
}
