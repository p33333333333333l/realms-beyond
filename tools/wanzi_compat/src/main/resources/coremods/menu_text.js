var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');

function translate(name) {
    var type = name === 'styles' ? '[Ljava/lang/String;' : 'Ljava/lang/String;';
    return new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/MenuText', name, '(' + type + ')' + type, false);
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

// Only localize the display argument, including values selected by a switch.
// Leave the CycleButton callbacks and YACL boolean bindings untouched.
function optionLabels(node) {
    for (var i = 0; i < node.methods.size(); i++) {
        var code = node.methods.get(i).instructions;
        for (var insn = code.getFirst(); insn; insn = insn.getNext()) {
            if (insn.getOpcode() === Opcodes.INVOKESTATIC && insn.name === 'literal'
                    && insn.owner === 'net/minecraft/network/chat/Component'
                    && insn.desc === '(Ljava/lang/String;)Lnet/minecraft/network/chat/MutableComponent;') {
                code.insertBefore(insn, translate('option'));
            }
        }
    }
    return node;
}

function initializeCoreMod() {
    function target(name, transform) {
        return {target: {type: 'CLASS', name: name}, transformer: transform};
    }
    function profet(path, transform) {
        return target('io.github.profetgit.' + path, transform);
    }
    var blast = 'havingablast.client.';
    var timber = 'vanillatimber.client.';
    var blastMenu = menu([], true);
    var delay = result('lambda$create$35', 'value');
    return {
        mouseSettings: target('yalter.mousetweaks.ConfigScreen', optionLabels),
        siegeSettings: target('com.izofar.takesapillage.common.config.client.gui.ItTakesPillageConfigScreen', optionLabels),
        blastSettings: profet(blast + 'config.BlastSettings', function (node) { return delay(blastMenu(node)); }),
        blastPreview: profet(blast + 'PvScene', result('note', 'label')),
        timberSettings: profet(timber + 'ui.TimberSettings', menu(["Profet's Timber", 'Timber'])),
        timberValue: profet(timber + 'TimberScreen', result('shown', 'value')),
        snappySettings: profet('snappyblocks.ui.SnappySettings', menu(['Snappy Blocks', 'Snappy'])),
        lanternSettings: profet('travelerslantern.client.BeltSettings', menu(["Traveler's Lantern", 'Lantern']))
    };
}
