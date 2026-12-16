var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var stack = 'net/minecraft/world/item/ItemStack';
var finishDesc = '(Lnet/minecraft/world/level/Level;Lnet/minecraft/world/entity/LivingEntity;)L' + stack + ';';
var attemptDesc = '(Lnet/minecraft/world/level/Level;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/phys/BlockHitResult;' +
    'Lnet/v972/dinnerware/block/entity/PlateBlockBlockEntity;Lnet/minecraft/world/entity/player/Player;)Lnet/minecraft/world/InteractionResult;';
var create = 'com/simibubi/create/content/kinetics/deployer/';
var activateDesc = '(L' + create + 'DeployerFakePlayer;Lnet/minecraft/world/phys/Vec3;Lnet/minecraft/core/BlockPos;' +
    'Lnet/minecraft/world/phys/Vec3;L' + create + 'DeployerBlockEntity$Mode;)V';

function patchMeal(node, name, desc, plate) {
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== name || method.desc !== desc) continue;
        var anchor = null;
        var count = 0;
        for (var call = method.instructions.getFirst(); call !== null; call = call.getNext()) {
            if (!(call instanceof MethodInsnNode)) continue;
            if (call.owner === 'net/neoforged/neoforge/event/EventHooks' && call.name === 'onItemUseFinish')
                throw new Error(name + ' already posts the finish event');
            if (call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.owner !== stack ||
                call.name !== 'finishUsingItem' || call.desc !== finishDesc) continue;
            // Create's later calls serve drinks or use items as the fake player.
            if (++count !== 1) continue;
            var player = call.getPrevious();
            var level = player.getPrevious();
            var food = level.getPrevious();
            var next = call.getNext();
            if (food.getOpcode() !== Opcodes.ALOAD || food.var !== (plate ? 7 : 8) ||
                level.getOpcode() !== Opcodes.ALOAD || level.var !== (plate ? 1 : 10) ||
                player.getOpcode() !== Opcodes.ALOAD || player.var !== (plate ? 5 : 17) ||
                (plate ? next.getOpcode() !== Opcodes.POP : next.owner !== create + 'DeployerFakePlayer' || next.name !== 'setItemInHand'))
                throw new Error('Unexpected food call in ' + name);
            anchor = call;
        }
        if (count !== (plate ? 1 : 3)) throw new Error('Unexpected finishUsingItem count in ' + name);
        method.instructions.set(anchor, new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/MealFinish',
            plate ? 'fromPlate' : 'finish', '(L' + stack + ';' + finishDesc.substring(1), false));
        return node;
    }
    throw new Error('Missing meal method ' + name);
}

function initializeCoreMod() {
    return {plateFinish: {
        target: {type: 'CLASS', name: 'net.v972.dinnerware.block.custom.PlateBlock'},
        transformer: function(node) { return patchMeal(node, 'attemptEat', attemptDesc, true); }
    }, deployerFinish: {
        target: {type: 'CLASS', name: 'com.simibubi.create.content.kinetics.deployer.DeployerHandler'},
        transformer: function(node) { return patchMeal(node, 'activateInner', activateDesc, false); }
    }};
}
