var Op = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var JumpInsnNode = Java.type('org.objectweb.asm.tree.JumpInsnNode');
var LabelNode = Java.type('org.objectweb.asm.tree.LabelNode');
var LdcInsnNode = Java.type('org.objectweb.asm.tree.LdcInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');

function singleCall(node, name, desc, owner, target, signature) {
    for (var i = 0; i < node.methods.size(); i++) {
        var m = node.methods.get(i);
        if (m.name !== name || m.desc !== desc || (m.access & Op.ACC_STATIC)) continue;
        var calls = Java.from(m.instructions.toArray()).filter(function (n) {
            return n instanceof MethodInsnNode && n.owner === owner && n.name === target && n.desc === signature;
        });
        if (calls.length === 1) return {code: m.instructions, call: calls[0]};
    }
    throw new Error('Expected one ' + target + ' in ' + node.name + '.' + name);
}

// Iris bypasses GameRenderer.renderItemInHand. Mirror Cinematic Cookery's gate
// in the shared solid/translucent path, including both camera transitions.
function cookingHands(node) {
    var anchor = singleCall(node, 'canRender', '(Lnet/minecraft/client/Camera;Lnet/minecraft/client/renderer/GameRenderer;)Z',
        'net/irisshaders/iris/mixin/GameRendererAccessor', 'getRenderHand', '()Z');
    var skip = anchor.call.getNext();
    if (skip.getOpcode() !== Op.IFEQ) throw new Error('Unexpected Iris hand visibility test');
    var code = new InsnList();
    var resume = new LabelNode();
    var mods = 'net/neoforged/fml/ModList';
    code.add(new MethodInsnNode(Op.INVOKESTATIC, mods, 'get', '()L' + mods + ';', false));
    code.add(new LdcInsnNode('cinematic_cookery'));
    code.add(new MethodInsnNode(Op.INVOKEVIRTUAL, mods, 'isLoaded', '(Ljava/lang/String;)Z', false));
    code.add(new JumpInsnNode(Op.IFEQ, resume));
    code.add(new MethodInsnNode(Op.INVOKESTATIC, 'com/example/cinematiccookery/CookScene', 'active', '()Z', false));
    code.add(new JumpInsnNode(Op.IFNE, skip.label));
    code.add(resume);
    anchor.code.insert(skip, code);
    return node;
}

// Only successful bites reach FoodData.eat. Keep Cookery's quality and serving logic.
function dishBite(node) {
    var player = 'Lnet/minecraft/world/entity/player/Player;';
    var desc = '(Lnet/minecraft/world/level/Level;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/state/BlockState;'
        + player + ')Lnet/minecraft/world/InteractionResult;';
    var anchor = singleCall(node, 'eat', desc, 'net/minecraft/world/food/FoodData', 'eat', '(IF)V');
    var code = new InsnList();
    code.add(new VarInsnNode(Op.ALOAD, 4));
    code.add(new VarInsnNode(Op.ALOAD, 0));
    code.add(new MethodInsnNode(Op.INVOKESTATIC, 'wanzi/compat/MealFinish', 'dishBite',
        '(' + player + 'Lnet/minecraft/world/level/block/Block;)V', false));
    anchor.code.insert(anchor.call, code);
    return node;
}

function initializeCoreMod() {
    return {
        cookingHands: {target: {type: 'CLASS', name: 'net.irisshaders.iris.pathways.HandRenderer'}, transformer: cookingHands},
        dishBite: {target: {type: 'CLASS', name: 'com.github.ysbbbbbb.kaleidoscopecookery.block.food.FoodBiteBlock'}, transformer: dishBite}
    };
}
