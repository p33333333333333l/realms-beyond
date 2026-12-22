var Op = Java.type('org.objectweb.asm.Opcodes');

// Slime Jump 1.0.0 prints once per collision, even when nothing bounces.
function removePushLog(node) {
    for (var i = 0; i < node.methods.size(); i++) {
        var m = node.methods.get(i);
        if (m.name !== 'push') continue;
        var code = m.instructions;
        for (var msg = code.getFirst(); msg; msg = msg.getNext()) {
            if (msg.getOpcode() !== Op.LDC || msg.cst !== 'Slime push detected') continue;
            var out = msg.getPrevious(), call = msg.getNext();
            if (out.getOpcode() !== Op.GETSTATIC || out.owner !== 'java/lang/System' || out.name !== 'out' ||
                call.getOpcode() !== Op.INVOKEVIRTUAL || call.owner !== 'java/io/PrintStream' ||
                call.name !== 'println' || call.desc !== '(Ljava/lang/String;)V') continue;
            code.remove(out);
            code.remove(msg);
            code.remove(call);
            return node;
        }
    }
    throw new Error('Recheck Slime Jump push logging');
}

function initializeCoreMod() {
    return {removePushLog: {
        target: {type: 'CLASS', name: 'fr.shoqapik.slimejump.mixin.EntityMixin'},
        transformer: removePushLog
    }};
}
