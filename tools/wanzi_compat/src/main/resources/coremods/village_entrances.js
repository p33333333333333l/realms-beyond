var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var args = '(Lnet/minecraft/server/level/WorldGenRegion;Lnet/minecraft/world/level/chunk/ChunkAccess;)V';

function initializeCoreMod() {
    return {villageEntrances: {
        target: {type: 'CLASS', name: 'net.minecraft.world.level.chunk.status.ChunkStatusTasks'},
        transformer: function(node) {
            var count = 0;
            for (var i = 0; i < node.methods.size(); i++) {
                var method = node.methods.get(i);
                if (method.name !== 'generateFeatures') continue;
                for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
                    if (call.getOpcode() !== Opcodes.INVOKESTATIC || call.name !== 'generateBorderTicks' ||
                        call.owner !== 'net/minecraft/world/level/levelgen/blending/Blender' || call.desc !== args) continue;
                    var code = new InsnList();
                    code.add(new InsnNode(Opcodes.DUP2));
                    code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/VillageEntrances', 'clear', args, false));
                    method.instructions.insertBefore(call, code);
                    count++;
                }
            }
            if (count !== 1) throw new Error('Recheck village entrance check after biome decoration');
            return node;
        }
    }};
}
