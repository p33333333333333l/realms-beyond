var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

function translate(name) {
    var type = name === 'styles' ? '[Ljava/lang/String;' : 'Ljava/lang/String;';
    return new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/ProfetText', name, '(' + type + ')' + type, false);
}

// Menu factories push fixed English display strings. Do not translate IDs, paths,
// option keys or fallback strings used by the other mods' own language lookups.
function menu(names, blast) {
    return function (node) {
        for (var i = 0; i < node.methods.size(); i++) {
            var m = node.methods.get(i);
            if (m.name !== 'create' || m.desc !== '()Lio/github/profetgit/profetsettings/ModDef;') continue;
            for (var insn = m.instructions.getFirst(); insn; insn = insn.getNext()) {
                if (insn.getOpcode() === Opcodes.LDC) {
                    var text = String(insn.cst);
                    if (names.indexOf(text) >= 0 || (blast && /^[A-Z][^/]*$/.test(text))) {
                        m.instructions.insert(insn, translate('label'));
                    }
                } else if (blast && insn.getOpcode() === Opcodes.GETSTATIC && insn.name === 'NAMES'
                        && insn.owner === 'io/github/profetgit/havingablast/client/Styles') {
                    m.instructions.insert(insn, translate('styles'));
                }
            }
        }
        return node;
    };
}

function result(method, helper) {
    return function (node) {
        for (var i = 0; i < node.methods.size(); i++) {
            var m = node.methods.get(i);
            if (m.name !== method || !m.desc.endsWith(')Ljava/lang/String;')) continue;
            for (var insn = m.instructions.getFirst(); insn; insn = insn.getNext()) {
                if (insn.getOpcode() === Opcodes.ARETURN) m.instructions.insertBefore(insn, translate(helper));
            }
        }
        return node;
    };
}

function initializeCoreMod() {
    function target(path, transform) {
        return {target: {type: 'CLASS', name: 'io.github.profetgit.' + path}, transformer: transform};
    }
    var blast = 'havingablast.client.';
    var timber = 'vanillatimber.client.';
    var blastMenu = menu([], true);
    var delay = result('lambda$create$35', 'value');
    return {
        blastSettings: target(blast + 'config.BlastSettings', function (node) { return delay(blastMenu(node)); }),
        blastPreview: target(blast + 'PvScene', result('note', 'label')),
        timberSettings: target(timber + 'ui.TimberSettings', menu(["Profet's Timber", 'Timber'])),
        timberValue: target(timber + 'TimberScreen', result('shown', 'value')),
        snappySettings: target('snappyblocks.ui.SnappySettings', menu(['Snappy Blocks', 'Snappy'])),
        lanternSettings: target('travelerslantern.client.BeltSettings', menu(["Traveler's Lantern", 'Lantern']))
    };
}
