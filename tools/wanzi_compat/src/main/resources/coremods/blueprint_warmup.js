var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var JumpInsnNode = Java.type('org.objectweb.asm.tree.JumpInsnNode');
var LabelNode = Java.type('org.objectweb.asm.tree.LabelNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var server = 'net/minecraft/server/MinecraftServer';
var task = '(L' + server + ';Ljava/lang/Runnable;)V';

function hook(name, desc) {
    return new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/BlueprintWarmup', name, desc, false);
}

function splitWarmup(node) {
    var lifecycle, scan, warmup, first, execute;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (!(method.access & Opcodes.ACC_STATIC)) continue;
        if (method.name === 'setServer' && method.desc === '(L' + server + ';)V') lifecycle = method;
        if (method.name === 'warmupNeedsCache' && method.desc === '()V') warmup = method;
        if (method.name === 'scanExternalBlueprints' && method.desc === '(ZZ)V') scan = method;
        if (method !== warmup && method !== scan) continue;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (method === warmup && call.getOpcode() === Opcodes.INVOKESTATIC && call.owner === node.name &&
                call.name === 'scanExternalBlueprints' && call.desc === '()V') {
                if (first) throw new Error('Duplicate Promaid warmup');
                first = call;
            }
            if (method === scan && call.getOpcode() === Opcodes.INVOKEVIRTUAL && call.owner === server &&
                call.name === 'execute' && call.desc === '(Ljava/lang/Runnable;)V') {
                if (execute) throw new Error('Duplicate Promaid continuation');
                execute = call;
            }
        }
    }
    if (!lifecycle || !first || !execute) throw new Error('Missing Promaid scan anchors');
    var resume = execute.getPrevious();
    var owner = resume.getPrevious();
    if (resume.getOpcode() !== Opcodes.INVOKEDYNAMIC || resume.desc !== '()Ljava/lang/Runnable;' ||
        resume.bsmArgs[1].getOwner() !== node.name || resume.bsmArgs[1].getName() !== 'scanExternalBlueprintsContinue' ||
        owner.getOpcode() !== Opcodes.GETSTATIC || owner.owner !== node.name || owner.name !== 'SERVER' ||
        owner.desc !== 'L' + server + ';') throw new Error('Unexpected Promaid scan continuation');

    // Reuse the original continuation: force a fresh scan but keep Promaid's per-batch budget.
    lifecycle.instructions.insert(hook('reset', '()V'));
    warmup.instructions.insertBefore(first, owner.clone(null));
    warmup.instructions.insertBefore(first, resume.clone(null));
    warmup.instructions.set(first, hook('start', task));
    scan.instructions.set(execute, hook('next', task));

    var code = new InsnList();
    var normal = new LabelNode();
    code.add(hook('finishOnRead', '()Z'));
    code.add(new JumpInsnNode(Opcodes.IFEQ, normal));
    code.add(new InsnNode(Opcodes.ICONST_1));
    code.add(new VarInsnNode(Opcodes.ISTORE, 0)); // force
    code.add(new InsnNode(Opcodes.ICONST_0));
    code.add(new VarInsnNode(Opcodes.ISTORE, 1)); // unbudgeted
    code.add(normal);
    scan.instructions.insert(code);
    return node;
}

function initializeCoreMod() {
    return {splitWarmup: {
        target: {type: 'CLASS', name: 'com.maidsmart.build.BlueprintFileIo'},
        transformer: splitWarmup
    }};
}
