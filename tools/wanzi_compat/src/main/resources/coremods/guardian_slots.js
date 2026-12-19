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

// Change only Guardian's default node levels. Permission providers still decide
// each request; the command handlers and administrative grants stay untouched.
function publicHistory(node) {
    var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
    var levels = {}, wanted = ['inspect', 'lookup'];
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== '<init>' || method.desc !== '(Z)V') continue;
        for (var key = method.instructions.getFirst(); key !== null; key = key.getNext()) {
            if (key.getOpcode() !== Opcodes.LDC) continue;
            var name = String(key.cst);
            if (wanted.indexOf(name) < 0) continue;
            var level = key.getNext(), box = level.getNext();
            if (levels[name] || level.getOpcode() !== Opcodes.ICONST_2 ||
                box.getOpcode() !== Opcodes.INVOKESTATIC || box.owner !== 'java/lang/Integer' || box.name !== 'valueOf') {
                throw new Error('Unexpected Guardian permission default: ' + name);
            }
            levels[name] = level;
            method.instructions.set(level, new InsnNode(Opcodes.ICONST_0));
        }
    }
    if (!levels.inspect || !levels.lookup) throw new Error('Missing Guardian query permissions');
    return node;
}

function initializeCoreMod() {
    return {
        guardianSlots: {
            target: {type: 'CLASS', name: 'com.bareminimumstudios.guardian.platform.minecraft.PlayerContainerCapture'},
            transformer: skipSatchelSlots
        },
        guardianQueries: {
            target: {type: 'CLASS', name: 'com.bareminimumstudios.guardian.permission.NeoForgePermissionService'},
            transformer: publicHistory
        }
    };
}
