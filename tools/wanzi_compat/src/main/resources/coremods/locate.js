var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var result = 'net/minecraft/commands/arguments/ResourceOrTagKeyArgument$Result';

function limitMonasterySearch(node) {
    var count = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'locateStructure' || !(method.access & Opcodes.ACC_STATIC) ||
            method.desc !== '(Lnet/minecraft/commands/CommandSourceStack;L' + result + ';)I') continue;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.name !== 'findNearestMapStructure' ||
                call.owner !== 'net/minecraft/world/level/chunk/ChunkGenerator') continue;
            var flag = call.getPrevious();
            var radius = flag.getPrevious();
            if (flag.getOpcode() !== Opcodes.ICONST_0 || radius.getOpcode() !== Opcodes.BIPUSH || radius.operand !== 100)
                throw new Error('Unexpected locate search arguments');
            var code = new InsnList();
            code.add(new VarInsnNode(Opcodes.ALOAD, 1));
            code.add(new MethodInsnNode(Opcodes.INVOKEINTERFACE, result, 'asPrintable', '()Ljava/lang/String;', true));
            code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/LocateRange', 'rings', '(ILjava/lang/String;)I', false));
            method.instructions.insertBefore(flag, code);
            count++;
        }
    }
    if (count !== 1) throw new Error('Expected one structure lookup in LocateCommand');
    return node;
}

function initializeCoreMod() {
    return {limitMonasterySearch: {
        target: {type: 'CLASS', name: 'net.minecraft.server.commands.LocateCommand'},
        transformer: limitMonasterySearch
    }};
}
