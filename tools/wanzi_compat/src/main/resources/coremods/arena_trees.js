var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var manager = 'Lnet/minecraft/world/level/StructureManager;';
var context = 'Lnet/minecraft/world/level/levelgen/feature/FeaturePlaceContext;';

function useRegion(node) {
    var anchor = null;
    var method = null;
    for (var i = 0; i < node.methods.size(); i++) {
        var candidate = node.methods.get(i);
        if (candidate.name !== 'slopstrocity$fuhOffTrees' || (candidate.access & Opcodes.ACC_STATIC) !== 0 ||
            candidate.desc !== '(' + context + 'Lorg/spongepowered/asm/mixin/injection/callback/CallbackInfoReturnable;)V') continue;
        method = candidate;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (!(call instanceof MethodInsnNode) || call.getOpcode() !== Opcodes.INVOKEVIRTUAL ||
                call.owner !== 'net/minecraft/server/level/ServerLevel' || call.name !== 'structureManager' ||
                call.desc !== '()' + manager) continue;
            if (anchor !== null) throw new Error('Multiple Slopstrocity structure managers');
            anchor = call;
        }
    }
    if (anchor === null) throw new Error('Missing Slopstrocity tree structure manager');
    var code = new InsnList();
    code.add(new VarInsnNode(Opcodes.ALOAD, 1));
    code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/ArenaTrees', 'forPlacement',
        '(' + manager + context + ')' + manager, false));
    method.instructions.insert(anchor, code);
    return node;
}

function initializeCoreMod() {
    return {arenaTrees: {
        target: {type: 'CLASS', name: 'dev.ploats.slopstrocity.mixins.worldgen.TreeFeatureMixin'},
        transformer: useRegion
    }};
}
