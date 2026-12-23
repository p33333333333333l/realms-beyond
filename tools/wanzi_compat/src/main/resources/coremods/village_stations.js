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
                boxes = method.maxLocals++;
                var snapshot = new InsnList();
                snapshot.add(new InsnNode(Opcodes.DUP));
                snapshot.add(new MethodInsnNode(Opcodes.INVOKESTATIC, node.name, 'confirmedBoxes', '(L' + call.owner + ';)Ljava/util/List;', false));
                snapshot.add(new VarInsnNode(Opcodes.ASTORE, boxes));
                insns.insertBefore(call, snapshot);
            }
            if (call.getOpcode() === Opcodes.INVOKEVIRTUAL && call.desc === '()I') {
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

var network = 'com/infiniterailways/network/RouteNetwork';
var station = 'L' + graph + 'NodeGraph$StationNode;';
var helper = 'wanzi/compat/VillageStations';
var edge = network + '$EdgeToCompute';
var exit = network + '$ExitPoint';
var attempts = 'com/infiniterailways/network/RouteAttempts';
var attempt = attempts + '$Attempt';

function isSpawn() {
    return new MethodInsnNode(Opcodes.INVOKESTATIC, graph + 'NodeGraph', 'isSpawnNode', '(' + station + ')Z', false);
}

function reopenSpawnRoutes(node) {
    var checks = 0, clears = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        var code = method.instructions;
        if (method.name === 'clearNetwork' && method.desc === '()V') {
            code.insert(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, 'clearNetwork', '()V', false));
            clears++;
        }
        if (method.name !== 'collectProximityEdges') continue;
        for (var key = code.getFirst(); key !== null; key = key.getNext()) {
            if (key.getOpcode() !== Opcodes.INVOKESTATIC || key.owner !== network ||
                key.name !== 'edgeKey' || key.desc !== '(' + station + station + ')J') continue;
            var b = key.getPrevious(), a = b.getPrevious();
            var store = key.getNext();
            var submitted = store.getNext();
            while (submitted.getOpcode() < 0) submitted = submitted.getNext();
            var contains = submitted.getNext().getNext().getNext();
            if (a.getOpcode() !== Opcodes.ALOAD || b.getOpcode() !== Opcodes.ALOAD ||
                store.getOpcode() !== Opcodes.LSTORE || submitted.getNext().getOpcode() !== Opcodes.LLOAD ||
                submitted.getNext().var !== store.var ||
                submitted.owner !== network || submitted.name !== 'SUBMITTED' ||
                contains.owner !== 'java/util/Set' || contains.name !== 'contains') {
                throw new Error('Recheck proximity route cache');
            }
            var extra = new InsnList();
            extra.add(new VarInsnNode(Opcodes.ALOAD, a.var));
            extra.add(isSpawn());
            extra.add(new VarInsnNode(Opcodes.ALOAD, b.var));
            extra.add(isSpawn());
            extra.add(new InsnNode(Opcodes.IOR));
            extra.add(new FieldInsnNode(Opcodes.GETSTATIC, network, 'RESULTS', 'Ljava/util/concurrent/ConcurrentHashMap;'));
            code.insertBefore(contains, extra);
            code.set(contains, new MethodInsnNode(Opcodes.INVOKESTATIC, helper, 'alreadyPlanned',
                '(Ljava/util/Set;Ljava/lang/Long;ZLjava/util/Map;)Z', false));
            checks++;
        }
    }
    if (checks !== 1 || clears !== 1) throw new Error('Recheck proximity scan and network reset');
    return node;
}

function retrySpawnExit(node) {
    var patched = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'lastResort' || method.desc !== '(L' + attempt +
            ';Lcom/infiniterailways/network/RouteLadder$Rung;Lcom/infiniterailways/terrain/TerrainSampler;L' + network + '$Ctx;)I') continue;
        var end = method.instructions.getLast();
        while (end.getOpcode() < 0) end = end.getPrevious();
        var zero = end.getPrevious();
        var reason = zero.getPrevious();
        while (reason.getOpcode() < 0) reason = reason.getPrevious();
        if (end.getOpcode() !== Opcodes.IRETURN || zero.getOpcode() !== Opcodes.ICONST_0 ||
            reason.getOpcode() !== Opcodes.PUTFIELD || reason.owner !== attempt ||
            reason.name !== 'reason') throw new Error('Recheck last resort failure');
        var code = new InsnList(), fail = new LabelNode(), retry = new LabelNode();
        function loadEdge() {
            code.add(new VarInsnNode(Opcodes.ALOAD, 0));
            code.add(new FieldInsnNode(Opcodes.GETFIELD, attempt, 'edge', 'L' + edge + ';'));
        }
        loadEdge();
        code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, edge, 'aSide', '()I', false));
        code.add(new JumpInsnNode(Opcodes.IFGE, fail));
        ['a', 'b'].forEach(function(side) {
            var next = new LabelNode();
            loadEdge();
            code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, edge, side, '()' + station, false));
            code.add(isSpawn());
            code.add(new JumpInsnNode(Opcodes.IFEQ, next));
            var dir = method.maxLocals++;
            code.add(new VarInsnNode(Opcodes.ALOAD, 0));
            code.add(new FieldInsnNode(Opcodes.GETFIELD, attempt, side, 'L' + exit + ';'));
            code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, exit, 'forcedDir', '()I', false));
            code.add(new VarInsnNode(Opcodes.ISTORE, dir));
            code.add(new VarInsnNode(Opcodes.ILOAD, dir));
            code.add(new JumpInsnNode(Opcodes.IFLT, fail));
            code.add(new VarInsnNode(Opcodes.ALOAD, 0));
            loadEdge();
            code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, edge, side, '()' + station, false));
            code.add(new VarInsnNode(Opcodes.ILOAD, dir));
            code.add(new InsnNode(Opcodes.ICONST_2));
            code.add(new InsnNode(Opcodes.IUSHR));
            code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, network, 'stationExitOnSide', '(' + station + 'Z)L' + exit + ';', false));
            code.add(new FieldInsnNode(Opcodes.PUTFIELD, attempt, side, 'L' + exit + ';'));
            code.add(new VarInsnNode(Opcodes.ALOAD, 0));
            code.add(new FieldInsnNode(Opcodes.GETFIELD, attempt, side, 'L' + exit + ';'));
            code.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, exit, 'forcedDir', '()I', false));
            code.add(new VarInsnNode(Opcodes.ILOAD, dir));
            code.add(new JumpInsnNode(Opcodes.IF_ICMPEQ, fail));
            code.add(new JumpInsnNode(Opcodes.GOTO, retry));
            code.add(next);
        });
        code.add(new JumpInsnNode(Opcodes.GOTO, fail));
        code.add(retry);
        code.add(new VarInsnNode(Opcodes.ALOAD, 0));
        code.add(new FieldInsnNode(Opcodes.GETSTATIC, 'com/infiniterailways/network/RouteLadder', 'MAIN_ONLY',
            'Lcom/infiniterailways/network/RouteLadder$Rung;'));
        code.add(new VarInsnNode(Opcodes.ALOAD, 2));
        code.add(new VarInsnNode(Opcodes.ALOAD, 3));
        code.add(new MethodInsnNode(Opcodes.INVOKESTATIC, attempts, 'whole', method.desc, false));
        code.add(new InsnNode(Opcodes.IRETURN));
        code.add(fail);
        method.instructions.insertBefore(zero, code);
        patched++;
    }
    if (patched !== 1) throw new Error('Recheck Infinite Railways exit fallback');
    return node;
}

function avoidBuildings(node) {
    var patched = 0;
    for (var i = 0; i < node.methods.size(); i++) {
        var method = node.methods.get(i);
        if (method.name !== 'expandLattice') continue;
        var locals = {};
        for (var j = 0; j < method.localVariables.size(); j++) {
            var local = method.localVariables.get(j);
            locals[local.name] = local.index;
        }
        var insns = method.instructions;
        for (var field = insns.getFirst(); field !== null; field = field.getNext()) {
            if (field.getOpcode() === Opcodes.ISTORE && field.var === locals.zoned) {
                var zone = new InsnList();
                ['s', 'ecPx', 'ecPz', 'step'].forEach(function(name) {
                    zone.add(new VarInsnNode(Opcodes.ILOAD, locals[name]));
                });
                zone.add(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, 'fineZone', '(ZIIII)Z', false));
                insns.insertBefore(field, zone);
                patched++;
            }
            if (field.getOpcode() !== Opcodes.GETSTATIC || field.name !== 'BOUNDS') continue;
            var branch = field.getPrevious().getPrevious();
            while (branch.getOpcode() < 0) branch = branch.getPrevious();
            if (branch.getOpcode() !== Opcodes.IF_ICMPLE) throw new Error('Recheck lattice bounds');
            var check = new InsnList();
            var reject = new LabelNode();
            ['px', 'pz'].forEach(function(name) {
                check.add(new VarInsnNode(Opcodes.ALOAD, locals.cur));
                check.add(new MethodInsnNode(Opcodes.INVOKEVIRTUAL, 'com/infiniterailways/terrain/RoutePathfinder$Node', name, '()I', false));
            });
            ['ecPx', 'ecPz', 'qPx', 'qPz', 'step'].forEach(function(name) {
                if (locals[name] === undefined) throw new Error('Missing lattice coordinate ' + name);
                check.add(new VarInsnNode(Opcodes.ILOAD, locals[name]));
            });
            check.add(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, 'blocked', '(IIIIIII)Z', false));
            check.add(new JumpInsnNode(Opcodes.IFEQ, branch.label));
            check.add(reject);
            branch.setOpcode(Opcodes.IF_ICMPGT);
            branch.label = reject;
            insns.insert(branch, check);
            patched++;
        }
    }
    if (patched !== 2) throw new Error('Recheck Infinite Railways lattice expansion');
    return node;
}

function initializeCoreMod() {
    return {railBuildings: {
        target: {type: 'CLASS', name: 'com.infiniterailways.terrain.LatticeExpansion'},
        transformer: avoidBuildings
    }, villageStations: {
        target: {type: 'CLASS', name: 'com.infiniterailways.graph.VillageNodeSource'},
        transformer: protectVillages
    }, spawnRoutes: {
        target: {type: 'CLASS', name: 'com.infiniterailways.network.RouteNetwork'},
        transformer: reopenSpawnRoutes
    }, spawnExit: {
        target: {type: 'CLASS', name: 'com.infiniterailways.network.RouteAttempts'},
        transformer: retrySpawnExit
    }};
}
