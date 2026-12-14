var Opcodes = Java.type('org.objectweb.asm.Opcodes');

function synchronizeFontReload(node) {
    // A tooltip worker must not repopulate the cache while apply closes the old fonts.
    var targets = {
        apply: '(Lnet/minecraft/client/gui/font/FontManager$Preparation;Lnet/minecraft/util/profiling/ProfilerFiller;)V',
        getFontSetCached: '(Lnet/minecraft/resources/ResourceLocation;)Lnet/minecraft/client/gui/font/FontSet;'
    };
    var found = [];
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (targets[method.name] === method.desc && method.access === Opcodes.ACC_PRIVATE) {
            found.push(method);
            delete targets[method.name];
        }
    }
    if (found.length !== 2) throw new Error('Unexpected FontManager cache or reload method');
    found.forEach(function (method) { method.access |= Opcodes.ACC_SYNCHRONIZED; });
    return node;
}

function initializeCoreMod() {
    return {synchronizeFontReload: {
        target: {type: 'CLASS', name: 'net.minecraft.client.gui.font.FontManager'},
        transformer: synchronizeFontReload
    }};
}
