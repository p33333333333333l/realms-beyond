var Op = Java.type('org.objectweb.asm.Opcodes');

// Blur 6.3.1: match the argument setup too, so no screen name or Object[] is
// built for these messages. Never scan across unrelated code to find debug().
function skipFrameLogs(node) {
    var screen = [Op.INVOKESTATIC, Op.INVOKEVIRTUAL, Op.INVOKEVIRTUAL];
    var targets = [Op.ICONST_3, Op.ANEWARRAY,
        Op.DUP, Op.ICONST_0, Op.INVOKESTATIC, Op.AASTORE,
        Op.DUP, Op.ICONST_1, Op.GETSTATIC, Op.INVOKEVIRTUAL, Op.AASTORE,
        Op.DUP, Op.ICONST_2, Op.GETSTATIC, Op.INVOKEVIRTUAL, Op.AASTORE];
    var pass = 'processed render pass: {},blur radius animation target: {}, background alpha animation target: {}';
    for (var i = 0; i < node.methods.size(); i++) {
        var m = node.methods.get(i);
        if ((m.name !== 'onRender' && m.name !== 'onRenderEnd') || m.desc !== '()V') continue;
        var code = m.instructions;
        var ops = Java.from(code.toArray()).filter(function (n) { return n.getOpcode() >= 0; });
        for (var j = 0; j < ops.length; j++) {
            var logger = ops[j];
            if (logger.getOpcode() !== Op.GETSTATIC || logger.owner !== node.name || logger.name !== 'LOGGER') continue;
            var format = ops[j + 1];
            if (!format || format.getOpcode() !== Op.LDC) continue;
            var args;
            if (format.cst === m.name + ': {}') args = screen;
            else if (format.cst === m.name + ': null') args = [];
            else if (m.name === 'onRenderEnd' && format.cst === pass) args = targets;
            else continue; // Keep diagnostics about repeated render calls.

            var end = j + 2 + args.length;
            var call = ops[end];
            if (!call || call.getOpcode() !== Op.INVOKEINTERFACE || call.owner !== 'org/slf4j/Logger' || call.name !== 'debug') continue;
            if (!args.every(function (op, k) { return ops[j + 2 + k].getOpcode() === op; })) continue;
            for (var k = j; k <= end; k++) code.remove(ops[k]);
            j = end;
        }
    }
    return node;
}

function initializeCoreMod() {
    return {skipFrameLogs: {
        target: {type: 'CLASS', name: 'eu.midnightdust.blur.Blur'},
        transformer: skipFrameLogs
    }};
}
