var Opcodes = Java.type('org.objectweb.asm.Opcodes');
var InsnList = Java.type('org.objectweb.asm.tree.InsnList');
var InsnNode = Java.type('org.objectweb.asm.tree.InsnNode');
var IntInsnNode = Java.type('org.objectweb.asm.tree.IntInsnNode');
var FieldInsnNode = Java.type('org.objectweb.asm.tree.FieldInsnNode');
var JumpInsnNode = Java.type('org.objectweb.asm.tree.JumpInsnNode');
var LabelNode = Java.type('org.objectweb.asm.tree.LabelNode');
var TypeInsnNode = Java.type('org.objectweb.asm.tree.TypeInsnNode');
var MethodInsnNode = Java.type('org.objectweb.asm.tree.MethodInsnNode');
var VarInsnNode = Java.type('org.objectweb.asm.tree.VarInsnNode');

var graph = 'com/infiniterailways/graph/';
var tier = graph + 'LineTier';
var config = 'com/infiniterailways/config/RailwayConfig$LineConfig';
var scale = 'net/neoforged/neoforge/common/ModConfigSpec$IntValue';
var box = 'net/minecraft/world/level/levelgen/structure/BoundingBox';
var occupancy = 'com/infiniterailways/terrain/OccupancyIndex';
var entry = graph + 'VillageNodeSavedData$Entry';

// Match the grid used to snap the platform. With main lines disabled the
// station still uses MAIN, even when the spawnLine preference is BRANCH.
function stationGrid(spawn) {
    var code = new InsnList();
    var main = new LabelNode();
    var selected = new LabelNode();
    if (spawn) {
        code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, tier, 'spawnOnBranch', '()Z', false));
        code.add(new JumpInsnNode(Opcodes.IFEQ, main));
        code.add(new FieldInsnNode(Opcodes.GETSTATIC, tier, 'BRANCH', 'L' + tier + ';'));
        code.add(new JumpInsnNode(Opcodes.GOTO, selected));
        code.add(main);
    }
    code.add(new FieldInsnNode(Opcodes.GETSTATIC, tier, 'MAIN', 'L' + tier + ';'));
    code.add(selected);
    code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, tier, 'config', '()L' + config + ';', false));
    code.add(new FieldInsnNode(Opcodes.GETFIELD, config, 'gridScale', 'L' + scale + ';'));
    code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, scale, 'get', '()Ljava/lang/Object;', false));
    code.add(new TypeInsnNode(Opcodes.CHECKCAST, 'java/lang/Integer'));
    code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, 'java/lang/Integer', 'intValue', '()I', false));
    code.add(new InsnNode(Opcodes.IMUL));
    return code;
}

// Proximity planning uses the chosen side of the home village, even if the
// platform lands in a second village. Check its actual snapped centre before
// spacing and edge selection, including stations that never get a route.
function checkNeighbours(method, placement, boxes) {
    var step = placement.getPrevious();
    var direction = step.getPrevious();
    var load = direction.getPrevious();
    var first = load.getPrevious();
    var skip = first.getPrevious();
    while (skip.getOpcode() < 0) skip = skip.getPrevious();
    if (boxes < 0 || step.getOpcode() !== Opcodes.ILOAD || direction.name !== 'chosenDir' ||
        load.getOpcode() !== Opcodes.ALOAD || first.getOpcode() !== Opcodes.ALOAD ||
        first.var !== load.var || skip.getOpcode() !== Opcodes.GOTO) {
        throw new Error('Recheck proximity station selection');
    }
    var code = new InsnList();
    ['villageMinX', 'villageMinZ', 'villageMaxX', 'villageMaxZ'].forEach(function(name) {
        code.add(new VarInsnNode(Opcodes.ALOAD, load.var));
        var read = new MethodInsnNode(Opcodes.INVOKEVIRTUAL, entry, name, '()I', false);
        code.add(read);
        offset(code, read, 96);
    });
    code.add(new VarInsnNode(Opcodes.ALOAD, load.var));
    code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, entry, 'chosenDir', '()I', false));
    code.add(new VarInsnNode(Opcodes.ILOAD, step.var));
    code.add(stationGrid(false));
    code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, graph + 'StationFootprint', 'coarsePlacement', '(IIIIII)[I', false));
    code.add(new VarInsnNode(Opcodes.ALOAD, boxes));
    code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, 'wanzi/compat/VillageStations', 'overlaps', '([ILjava/util/List;)Z', false));
    code.add(new JumpInsnNode(Opcodes.IFNE, skip.label));
    method.instructions.insertBefore(first, code);
}

// Keep the saved bounds in upstream coordinates. This also works with the
// unpadded entries already stored by 0.3.1 and cannot accumulate on reload.
function offset(insns, call, padding) {
    var delta = new InsnList();
    var min = call.name.toLowerCase().indexOf('min') >= 0;
    delta.add(new IntInsnNode(Opcodes.BIPUSH, min ? -padding : padding));
    delta.add(new InsnNode(Opcodes.IADD));
    insns.insert(call, delta);
}

function protectVillages(node) {
    var cached = 0, site = 0, cells = 0;
    var spawn = 0, neighbours = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        var insns = method.instructions;
        var choosingSite = method.name === 'resolveEntry';
        var routing = method.name === 'registerVillageCells';
        var boxes = -1;
        for (var call = insns.getFirst(); call !== null; call = call.getNext()) {
            if (method.name === 'getStationsNear' && call.getOpcode() === Opcodes.INVOKEVIRTUAL &&
                call.owner === 'net/minecraft/server/level/ServerLevel' && call.name === 'getSeed') {
                // Snapshot all confirmed boxes once, after the parallel predictions finish.
                boxes = method.maxLocals++;
                var snapshot = new InsnList();
                snapshot.add(new InsnNode(Opcodes.DUP));
                snapshot.add(new MethodInsnNode(Opcodes.INVOKESTATIC, node.name, 'confirmedBoxes', '(L' + call.owner + ';)Ljava/util/List;', false));
                snapshot.add(new VarInsnNode(Opcodes.ASTORE, boxes));
                insns.insertBefore(call, snapshot);
            }
            if (call.getOpcode() === Opcodes.INVOKEVIRTUAL && call.desc === '()I') {
                // Half a 128-block station cell plus 32 blocks for layout drift.
                // Tracks only need a chunk of clearance around actual buildings.
                if (call.owner === entry && /^village(Min|Max)[XZ]$/.test(call.name)) {
                    offset(insns, call, routing ? 16 : 96);
                    cached++;
                } else if (choosingSite && call.owner === box && /^(min|max)[XZ]$/.test(call.name)) {
                    offset(insns, call, 96);
                    site++;
                }
            }
            if (call.getOpcode() !== Opcodes.INVOKESTATIC) continue;
            if (choosingSite && call.owner === node.name && call.name === 'placementCell') choosingSite = false;
            if (method.name === 'getStationsNear' && call.owner === node.name && call.name === 'placementCell') {
                checkNeighbours(method, call, boxes);
                neighbours++;
            }
            if (routing && call.owner === occupancy && call.name === 'registerVillageCell' && call.desc === '(II)V') {
                // Only the assembled village (second loop) needs an impassable
                // cell. Predictions and possible station exits stay traversable.
                if (++cells === 2) call.name = 'registerStationCell';
            }
            if (method.name === 'getStationsNear' &&
                call.owner === node.name && call.name === 'spawnNode' &&
                call.desc === '(Ljava/util/Map;Lnet/minecraft/core/BlockPos;I)L' + graph + 'NodeGraph$StationNode;') {
                insns.insertBefore(call, stationGrid(true));
                spawn++;
            }
        }
    }
    if (spawn !== 1 || neighbours !== 1 || cached !== 24 || site !== 4 || cells !== 4) {
        throw new Error('Recheck Infinite Railways village bounds and spawn placement');
    }
    return node;
}

function initializeCoreMod() {
    return {villageStations: {
        target: {type: 'CLASS', name: 'com.infiniterailways.graph.VillageNodeSource'},
        transformer: protectVillages
    }};
}
