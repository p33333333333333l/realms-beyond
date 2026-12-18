var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
var FieldInsnNode = Java.type('org.objectweb.asm.tree.FieldInsnNode');
var JumpInsnNode = Java.type('org.objectweb.asm.tree.JumpInsnNode');
var LabelNode = Java.type('org.objectweb.asm.tree.LabelNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');
var stack = 'net/minecraft/world/item/ItemStack';
var finishDesc = '(Lnet/minecraft/world/level/Level;Lnet/minecraft/world/entity/LivingEntity;)L' + stack + ';';
var mealDesc = '(L' + stack + ';' + finishDesc.substring(1);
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
            plate ? 'fromPlate' : 'finish', mealDesc, false));
        return node;
    }
    throw new Error('Missing meal method ' + name);
}

function patchMaid(node) {
    var priority = 'com/github/tartaricacid/touhoulittlemaid/api/task/IFeedTask$Priority';
    var args = '(L' + stack + ';Lnet/minecraft/world/entity/player/Player;)';
    var rank, feed, finish;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name === 'getPriority' && method.desc === args + 'L' + priority + ';') rank = method;
        if (method.name !== 'feed' || method.desc !== args + 'L' + stack + ';') continue;
        feed = method.instructions;
        for (var call = feed.getFirst(); call !== null; call = call.getNext()) {
            if (!(call instanceof MethodInsnNode)) continue;
            if (call.name === 'onItemUseFinish') throw new Error('Maid already posts the finish event');
            if (call.name !== 'finishUsingItem') continue;
            if (finish || call.getOpcode() !== Opcodes.INVOKEVIRTUAL || call.owner !== 'net/minecraft/world/item/Item' ||
                call.desc !== mealDesc || call.getNext().getOpcode() !== Opcodes.ARETURN)
                throw new Error('Unexpected maid finish call');
            finish = call;
        }
    }
    if (!rank || !finish) throw new Error('Missing maid feeding methods');

    // LOWEST is still eaten below half health. NONE lets the maid try another slot.
    var guard = new InsnList();
    var allowed = new LabelNode();
    guard.add(new VarInsnNode(Opcodes.ALOAD, 1));
    guard.add(new VarInsnNode(Opcodes.ALOAD, 2));
    guard.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/MaidFeeding', 'canOffer', args + 'Z', false));
    guard.add(new JumpInsnNode(Opcodes.IFNE, allowed));
    guard.add(new FieldInsnNode(Opcodes.GETSTATIC, priority, 'NONE', 'L' + priority + ';'));
    guard.add(new InsnNode(Opcodes.ARETURN));
    guard.add(allowed);
    rank.instructions.insert(guard);

    // Remove only the Item receiver, retaining the original stack, level and owner arguments.
    var food = finish.getPrevious().getPrevious().getPrevious().getPrevious();
    var item = food.getPrevious();
    var receiver = item.getPrevious();
    if (food.getOpcode() !== Opcodes.ALOAD || food.var !== 1 || item.getOpcode() !== Opcodes.INVOKEVIRTUAL ||
        item.owner !== stack || item.name !== 'getItem' || receiver.getOpcode() !== Opcodes.ALOAD || receiver.var !== 1)
        throw new Error('Unexpected maid food receiver');
    feed.remove(receiver);
    feed.remove(item);
    feed.set(finish, new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/MealFinish', 'finish', mealDesc, false));
    return node;
}

function initializeCoreMod() {
    return {plateFinish: {
        target: {type: 'CLASS', name: 'net.v972.dinnerware.block.custom.PlateBlock'},
        transformer: function(node) { return patchMeal(node, 'attemptEat', attemptDesc, true); }
    }, deployerFinish: {
        target: {type: 'CLASS', name: 'com.simibubi.create.content.kinetics.deployer.DeployerHandler'},
        transformer: function(node) { return patchMeal(node, 'activateInner', activateDesc, false); }
    }, maidFinish: {
        target: {type: 'CLASS', name: 'com.github.tartaricacid.touhoulittlemaid.entity.task.TaskFeedOwner'},
        transformer: patchMaid
    }};
}
