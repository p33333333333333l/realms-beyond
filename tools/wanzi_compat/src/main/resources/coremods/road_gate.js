var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var FieldInsnNode = Java.type('org.objectweb.asm.tree.FieldInsnNode');
var JumpInsnNode = Java.type('org.objectweb.asm.tree.JumpInsnNode');
var LabelNode = Java.type('org.objectweb.asm.tree.LabelNode');
var LdcInsnNode = Java.type('org.objectweb.asm.tree.LdcInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

var gate = 'io/github/profetgit/countryroads/plan/RoadGate';
var pos = 'Lnet/minecraft/world/level/ChunkPos;';
var args = '(Lnet/minecraft/server/level/ServerLevel;' + pos;

function defaultDeferred(node) {
    var match = null;
    var code = null;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== '<clinit>' || method.desc !== '()V' || !(method.access & Opcodes.ACC_STATIC)) continue;
        var insns = method.instructions;
        for (var call = insns.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKESTATIC || call.owner !== 'java/lang/Boolean' ||
                call.name !== 'getBoolean' || call.desc !== '(Ljava/lang/String;)Z' || call.itf) continue;
            var key = call.getPrevious();
            var field = call.getNext();
            if (!key || key.getOpcode() !== Opcodes.LDC || key.cst !== 'countryroads.deferAll' ||
                !field || field.getOpcode() !== Opcodes.PUTSTATIC || field.owner !== gate ||
                field.name !== 'DEFER_ALL' || field.desc !== 'Z') continue;
            if (match) throw new Error('Duplicate countryroads.deferAll read in RoadGate.<clinit>');
            match = call;
            code = insns;
        }
    }
    if (!match) throw new Error('Expected one countryroads.deferAll read in RoadGate.<clinit>');
    // Default only this read; explicit values still use Java's boolean parsing.
    code.insertBefore(match, new LdcInsnNode('true'));
    code.insertBefore(match, new MethodInsnNode(Opcodes.INVOKESTATIC, 'java/lang/System', 'getProperty',
        '(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;', false));
    match.name = 'parseBoolean';
    return node;
}

function registerDeferred(node) {
    var count = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'begin' || method.desc !== args + ')V' || !(method.access & Opcodes.ACC_STATIC)) continue;
        var insns = method.instructions;
        for (var call = insns.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKESTATIC || call.owner !== gate ||
                call.name !== 'deferred' || call.desc !== '(' + pos + ')Z') continue;
            // beta.10 can reach feature generation without passing the chunk gate. With
            // deferAll, masks only registers the chunk for Retrofit (an idempotent set add).
            var code = new InsnList();
            var skip = new LabelNode();
            code.add(new FieldInsnNode(Opcodes.GETSTATIC, gate, 'DEFER_ALL', 'Z'));
            code.add(new JumpInsnNode(Opcodes.IFEQ, skip));
            code.add(new VarInsnNode(Opcodes.ALOAD, 0));
            code.add(new VarInsnNode(Opcodes.ALOAD, 1));
            code.add(new InsnNode(Opcodes.ICONST_0));
            code.add(new InsnNode(Opcodes.LCONST_0));
            code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, gate, 'masks',
                args + 'IJ)Ljava/util/concurrent/CompletableFuture;', false));
            code.add(new InsnNode(Opcodes.POP));
            code.add(skip);
            insns.insertBefore(call, code);
            count++;
        }
    }
    if (count !== 1) throw new Error('Expected one RoadGate.deferred call in GenContext.begin');
    return node;
}

function patchCanopy(node, writes) {
    var level = 'net/minecraft/server/level/ServerLevel';
    var desc = '(Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/state/BlockState;I)Z';
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (!Object.prototype.hasOwnProperty.call(writes, method.name)) continue;
        var code = method.instructions;
        for (var call = code.getFirst(); call !== null; call = call.getNext()) {
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.owner !== level ||
                call.name !== 'setBlock' || call.desc !== desc) continue;
            call.setOpcode(Opcodes.INVOKESTATIC);
            call.owner = 'wanzi/compat/RoadCanopy';
            call.desc = '(L' + level + ';' + desc.substring(1);
            writes[method.name]--;
        }
    }
    for (var name in writes) {
        if (writes[name] !== 0) throw new Error('Recheck Country Roads canopy writes in ' + name);
    }
    return node;
}

function initializeCoreMod() {
    return {defaultDeferred: {
        target: {type: 'CLASS', name: 'io.github.profetgit.countryroads.plan.RoadGate'},
        transformer: defaultDeferred
    }, registerDeferred: {
        target: {type: 'CLASS', name: 'io.github.profetgit.countryroads.gen.GenContext'},
        transformer: registerDeferred
    }, clearTreeCanopy: {
        target: {type: 'CLASS', name: 'io.github.profetgit.countryroads.paint.TreeClear'},
        transformer: function(node) {
            return patchCanopy(node, {'lambda$removeWithLeaves$0': 2, 'lambda$orphanLeaves$1': 1});
        }
    }, clearLiveCanopy: {
        target: {type: 'CLASS', name: 'io.github.profetgit.countryroads.paint.Canvas$2'},
        transformer: function(node) {
            return patchCanopy(node, {'lambda$set$0': 1, 'lambda$setExact$1': 1});
        }
    }};
}
