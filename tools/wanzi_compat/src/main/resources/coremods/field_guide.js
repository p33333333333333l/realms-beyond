var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var helper = 'wanzi/compat/FieldGuide';
var player = 'Lnet/minecraft/world/entity/player/Player;';
var menu = 'net/minecraft/world/inventory/AbstractContainerMenu';
var click = 'Lnet/minecraft/world/inventory/ClickType;' + player;

// FishtrapMenu inherits clicked. Its quickMoveStack bypasses Slot.onTake.
function trapClicks(node) {
    if (node.superName !== menu) throw new Error('Unexpected FishtrapMenu parent');
    for (var i = 0; i < node.methods.size(); i++) {
        if (node.methods.get(i).name === 'clicked') throw new Error('Recheck FishtrapMenu.clicked');
    }
    var desc = '(II' + click + ')V';
    var args = 'L' + menu + ';' + click;
    var method = node.visitMethod(Opcodes.ACC_PUBLIC, 'clicked', desc, null, null);
    function context() {
        method.visitVarInsn(Opcodes.ALOAD, 0);
        method.visitVarInsn(Opcodes.ALOAD, 3);
        method.visitVarInsn(Opcodes.ALOAD, 4);
    }
    method.visitCode();
    context();
    method.visitMethodInsn(Opcodes.INVOKESTATIC, helper, 'fish', '(' + args + ')I', false);
    method.visitVarInsn(Opcodes.ALOAD, 0);
    method.visitVarInsn(Opcodes.ILOAD, 1);
    method.visitVarInsn(Opcodes.ILOAD, 2);
    method.visitVarInsn(Opcodes.ALOAD, 3);
    method.visitVarInsn(Opcodes.ALOAD, 4);
    method.visitMethodInsn(Opcodes.INVOKESPECIAL, menu, 'clicked', desc, false);
    context();
    method.visitMethodInsn(Opcodes.INVOKESTATIC, helper, 'afterClick', '(I' + args + ')V', false);
    method.visitInsn(Opcodes.RETURN);
    method.visitMaxs(6, 5);
    method.visitEnd();
    return node;
}

function compassSearch(node) {
    var count = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'searchForStructure' && method.name !== 'searchForNextStructure') continue;
        if (method.desc.split(';')[1] + ';' !== player) throw new Error('Unexpected compass player parameter');
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.name !== 'start' || call.desc !== '()Z' ||
                call.owner !== 'com/chaosthedude/explorerscompass/worker/SearchWorkerManager') continue;
            var code = new InsnList();
            code.add(new VarInsnNode(Opcodes.ALOAD, 2));
            code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, 'searchStarted', '(Z' + player + ')Z', false));
            method.instructions.insert(call, code);
            count++;
        }
    }
    if (count !== 2) throw new Error('Expected two compass search starts');
    return node;
}

function initializeCoreMod() {
    return {
        trapClicks: {
            target: {type: 'CLASS', name: 'dev.uraneptus.fishermens_trap.common.blocks.container.FishtrapMenu'},
            transformer: trapClicks
        },
        compassSearch: {
            target: {type: 'CLASS', name: 'com.chaosthedude.explorerscompass.items.ExplorersCompassItem'},
            transformer: compassSearch
        }
    };
}
