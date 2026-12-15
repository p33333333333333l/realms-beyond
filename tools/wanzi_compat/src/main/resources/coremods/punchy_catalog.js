var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

function cacheListings(node) {
    var manager = 'Lnet/minecraft/server/packs/resources/ResourceManager;';
    var desc = '(' + manager + 'Ljava/util/Set;)L' + node.name + '$MixCatalog;';
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'buildMixCatalog' || method.desc !== desc || !(method.access & Opcodes.ACC_STATIC)) continue;
        var code = new InsnList();
        code.add(new VarInsnNode(Opcodes.ALOAD, 0));
        code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/CatalogResources', 'wrap',
            '(' + manager + ')' + manager, false));
        code.add(new VarInsnNode(Opcodes.ASTORE, 0));
        method.instructions.insert(code);
        return node;
    }
    throw new Error('Missing Punchy catalog builder');
}

function initializeCoreMod() {
    return {cacheListings: {
        target: {type: 'CLASS', name: 'punchy.config.PunchyTuningConfig'},
        transformer: cacheListings
    }};
}
