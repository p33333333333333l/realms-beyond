import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.lang.invoke.MethodHandles;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.jar.JarFile;

import cpw.mods.modlauncher.api.ITransformer;
import net.minecraft.server.MinecraftServer;
import net.neoforged.coremod.CoreModScriptingEngine;
import net.neoforged.coremod.ICoreModScriptSource;
import org.objectweb.asm.ClassReader;
import org.objectweb.asm.ClassWriter;
import org.objectweb.asm.Opcodes;
import org.objectweb.asm.tree.AnnotationNode;
import org.objectweb.asm.tree.ClassNode;
import org.objectweb.asm.tree.FieldInsnNode;
import org.objectweb.asm.tree.InsnList;
import org.objectweb.asm.tree.InsnNode;
import org.objectweb.asm.tree.IntInsnNode;
import org.objectweb.asm.tree.JumpInsnNode;
import org.objectweb.asm.tree.LabelNode;
import org.objectweb.asm.tree.LdcInsnNode;
import org.objectweb.asm.tree.MethodInsnNode;
import org.objectweb.asm.tree.MethodNode;
import org.objectweb.asm.tree.VarInsnNode;
import wanzi.compat.BlueprintWarmup;
import wanzi.compat.StreetAccess;
import wanzi.compat.RailBounds;
import wanzi.compat.VillageStations;

public final class SeaBunnyCoremodTest {
    private static final String CRITTERS = "io/github/bonsaistudi0s/crittersandcompanions/common/mixin/LivingEntityMixin";
    private static final String PRESTIGE = "org/hanyu/kaleidoscope_prestige/mixin/LivingEntityTravelMixin";
    private static final String ENTITY = "net/minecraft/world/entity/LivingEntity";
    private static final String HELPER = "wanzi/compat/SeaBunnyTravel";
    private static final String SLIME_DESC = "(L" + ENTITY + ";)Z";
    private static final String REDIRECT = "Lorg/spongepowered/asm/mixin/injection/Redirect;";
    private static final String AT = "Lorg/spongepowered/asm/mixin/injection/At;";
    private static final String HANDLER = "prestige$lavaCountsAsWater";
    private static final String FLUID_HANDLER = "prestige$useWaterMovementInLava";
    private static final String TRAVEL_DESC = "(Lnet/minecraft/world/phys/Vec3;)V";
    private static final String WATER_CALL = "isInWater()Z";
    private static final String FLUID_DESC = "(Lnet/minecraft/world/level/material/FluidState;Lnet/minecraft/world/phys/Vec3;D)Z";
    private static final String FLUID_CALL = "moveInFluid" + FLUID_DESC;

    public static void main(String[] inputs) throws Exception {
        check(inputs.length == 48 || inputs.length == 50,
            "Expected wanzi_compat, Critters, Prestige, Country Roads, Promaid, Dinnerware, Create, Extractrooms, PlayerRevive, Infinite Railways, Slopstrocity, Touhou Little Maid, Punchy, four Profet menus, Guardian, Satchels, Fishermen’s Trap, Explorers Compass, Blur, Cookery, Villages & Pillages, Mouse Tweaks, It Takes a Pillage, Slime Jump, Slime Merger, server and optional client JARs and eighteen scripts");
        var args = Arrays.copyOf(inputs, inputs.length - 18);
        try (var mod = new JarFile(args[0]); var critters = new JarFile(args[1]); var prestige = new JarFile(args[2])) {
            checkSlimeHelper(mod);
            var engine = new CoreModScriptingEngine();
            for (String script : Arrays.copyOfRange(inputs, args.length, inputs.length)) {
                loadScript(engine, mod, script);
            }
            var transforms = engine.initializeCoreMods();
            check(transforms.size() == 37, "Expected 37 coremod targets");
            try (var roads = new JarFile(args[3])) {
                checkRoads(transforms, roads);
                checkApproaches(roads, mod);
                checkCanopy(transforms, roads, mod);
            }
            try (var promaid = new JarFile(args[4])) {
                checkBlueprints(transforms, promaid);
            }
            try (var dinnerware = new JarFile(args[5]); var create = new JarFile(args[6])) {
                checkMeals(transforms, dinnerware, create, mod);
            }
            try (var rooms = new JarFile(args[7]); var revive = new JarFile(args[8])) {
                checkBackroomsDeath(transforms, rooms, revive);
            }
            try (var rail = new JarFile(args[9])) {
                checkVillageStations(transforms, rail);
                checkRailBounds(transforms, rail);
                checkSpawnRoutes(transforms, rail);
                var bed = read(rail, "com/infiniterailways/placement/TrackBed");
                check(bed.methods.stream().filter(m -> m.name.equals("clearTrackVolume"))
                    .mapToLong(m -> calls(m, bed.name, "clearColumn", "(Lnet/minecraft/server/level/ServerLevel;" +
                        "Lnet/minecraft/core/BlockPos$MutableBlockPos;IIII)V")).sum() == 1,
                    "Recheck RailClearance: the tie sweep must visit each column with its bed and top");
            }
            try (var arena = new JarFile(args[10]); var villages = new JarFile(args[23])) {
                checkTreeQuery(transforms, arena, mod, "dev/ploats/slopstrocity/mixins/worldgen/TreeFeatureMixin",
                    "slopstrocity$fuhOffTrees", "hasAnyStructureAt", "(Lnet/minecraft/core/BlockPos;)Z");
                checkTreeQuery(transforms, villages, mod, "com/faboslav/villagesandpillages/common/mixin/TreeFeatureMixin",
                    "villagesandpillages$noTreeOrLessTreeInStructures", "getStructureWithPieceAt",
                    "(Lnet/minecraft/core/BlockPos;Lnet/minecraft/tags/TagKey;)Lnet/minecraft/world/level/levelgen/structure/StructureStart;");
            }
            try (var maid = new JarFile(args[11])) {
                checkMaidFeeding(transforms, maid, mod);
            }
            try (var punchy = new JarFile(args[12])) {
                checkPunchy(transforms, punchy);
            }
            try (var blast = new JarFile(args[13]); var timber = new JarFile(args[14]);
                 var snappy = new JarFile(args[15]); var lantern = new JarFile(args[16])) {
                checkMenu(transforms, blast, "io/github/profetgit/havingablast/client/config/BlastSettings", 37, 1, 1);
                checkMenu(transforms, blast, "io/github/profetgit/havingablast/client/PvScene", 6, 0, 0);
                checkMenu(transforms, timber, "io/github/profetgit/vanillatimber/client/ui/TimberSettings", 2, 0, 0);
                checkMenu(transforms, timber, "io/github/profetgit/vanillatimber/client/TimberScreen", 0, 1, 0);
                checkMenu(transforms, snappy, "io/github/profetgit/snappyblocks/ui/SnappySettings", 2, 0, 0);
                checkMenu(transforms, lantern, "io/github/profetgit/travelerslantern/client/BeltSettings", 2, 0, 0);
            }
            try (var guardian = new JarFile(args[17]); var satchels = new JarFile(args[18])) {
                checkGuardianSlots(transforms, guardian, satchels, mod);
                checkGuardianDefaults(transforms, guardian);
            }
            try (var trap = new JarFile(args[19]); var compass = new JarFile(args[20])) {
                checkFieldGuide(transforms, trap, compass);
            }
            try (var blur = new JarFile(args[21])) {
                checkBlur(transforms, blur);
            }
            try (var cookery = new JarFile(args[22])) {
                checkCookery(transforms, cookery, mod);
            }
            try (var mouse = new JarFile(args[24]); var siege = new JarFile(args[25])) {
                checkMenu(transforms, mouse, "yalter/mousetweaks/ConfigScreen", 12, 0, 0);
                checkMenu(transforms, siege, "com/izofar/takesapillage/common/config/client/gui/ItTakesPillageConfigScreen", 2, 0, 0);
            }
            try (var jump = new JarFile(args[26]); var merger = new JarFile(args[27])) {
                checkSlimes(transforms, jump, merger);
            }
            try (var server = new JarFile(args[28])) {
                checkShutdown(transforms, server, mod);
                checkLocate(transforms, server);
                checkEntrances(transforms, server);
            }
            if (args.length == 32) {
                try (var client = new JarFile(args[31])) {
                    checkShutdown(transforms, client, mod);
                    checkFonts(transforms, client);
                    checkEntrances(transforms, client);
                }
            }
            var c = read(critters, CRITTERS);
            var p = read(prestige, PRESTIGE);
            byte[] cExpected = cBytesWithOrdinal(critters);
            check(annotationValue(crittersAt(c), "ordinal") == null, "Critters already selects an ordinal");
            checkPrestigeRedirects(p, "original");
            byte[] pMetadata = withoutCode(p);
            apply(transforms, c);
            apply(transforms, p);
            check(Integer.valueOf(1).equals(annotationValue(crittersAt(c), "ordinal")) && Arrays.equals(cExpected, bytes(c)),
                "Critters redirect was not limited to ordinal 1 or other bytes changed");
            checkPrestigeRedirects(p, "transformed");
            check(Arrays.equals(pMetadata, withoutCode(p)), "Prestige annotations or other non-code metadata changed");
            for (int i = 29; i < Math.min(args.length, 31); i++) {
                try (var jar = new JarFile(args[i])) {
                    checkTravelAnchors(jar);
                    checkVillageSpawn(jar);
                }
            }
            runPredicate(p);
            System.out.println("PASS: real NeoForge coremods engine; Critters narrowed to ordinal 1; both Prestige redirects retained; "
                + (args.length == 32 ? 2 : 1) + " patched NeoForge travel anchor set(s); 16 predicate combinations and short-circuit order");
        }
    }

    private static void checkFieldGuide(List<ITransformer<?>> transforms, JarFile trap, JarFile compass) throws IOException {
        String helper = "wanzi/compat/FieldGuide";
        String menu = "net/minecraft/world/inventory/AbstractContainerMenu";
        String player = "Lnet/minecraft/world/entity/player/Player;";
        String click = "Lnet/minecraft/world/inventory/ClickType;" + player;
        var fish = read(trap, "dev/uraneptus/fishermens_trap/common/blocks/container/FishtrapMenu");
        apply(transforms, fish);
        var method = fish.methods.stream().filter(m -> m.name.equals("clicked") && m.desc.equals("(II" + click + ")V"))
            .findFirst().orElseThrow();
        var calls = Arrays.stream(method.instructions.toArray()).filter(i -> i instanceof MethodInsnNode)
            .map(i -> (MethodInsnNode) i).map(c -> c.owner + "." + c.name + c.desc).toList();
        check(calls.equals(List.of(helper + ".fish(L" + menu + ";" + click + ")I", menu + ".clicked" + method.desc,
            helper + ".afterClick(IL" + menu + ";" + click + ")V")), "Wrap one FishtrapMenu click, including quick moves");
        var item = read(compass, "com/chaosthedude/explorerscompass/items/ExplorersCompassItem");
        apply(transforms, item);
        for (String name : List.of("searchForStructure", "searchForNextStructure")) {
            var search = item.methods.stream().filter(m -> m.name.equals(name)).findFirst().orElseThrow();
            check(calls(search, helper, "searchStarted", "(Z" + player + ")Z") == 1, name);
            var hook = Arrays.stream(search.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
                && call.owner.equals(helper)).findFirst().orElseThrow();
            check(hook.getPrevious() instanceof VarInsnNode load && load.var == 2 && load.getOpcode() == Opcodes.ALOAD
                && load.getPrevious() instanceof MethodInsnNode start && start.name.equals("start") && start.desc.equals("()Z"),
                "Pass the worker result and the searching player to FieldGuide");
        }
        var use = item.methods.stream().filter(m -> m.name.equals("use")).findFirst().orElseThrow();
        check(calls(use, helper, "searchStarted", "(Z" + player + ")Z") == 0, "Opening the compass is not a search");
        System.out.println("Checked fish trap click boundaries and both compass search starts");
    }

    private static void checkGuardianDefaults(List<ITransformer<?>> transforms, JarFile guardian) throws IOException {
        String owner = "com/bareminimumstudios/guardian/permission/NeoForgePermissionService";
        var expected = read(guardian, owner);
        var constructor = expected.methods.stream().filter(m -> m.name.equals("<init>") && m.desc.equals("(Z)V"))
            .findFirst().orElseThrow().instructions;
        for (String query : List.of("inspect", "lookup")) {
            var key = Arrays.stream(constructor.toArray())
                .filter(i -> i instanceof LdcInsnNode ldc && query.equals(ldc.cst)).findFirst().orElseThrow();
            check(key.getNext().getOpcode() == Opcodes.ICONST_2, "Check upstream Guardian default for " + query);
            constructor.set(key.getNext(), new InsnNode(Opcodes.ICONST_0));
        }
        var actual = read(guardian, owner);
        apply(transforms, actual);
        check(Arrays.equals(bytes(actual), bytes(expected)), "Only inspect and lookup defaults should change");
        System.out.println("Checked Guardian player query defaults and unchanged administrative permissions");
    }

    private static void checkGuardianSlots(List<ITransformer<?>> transforms, JarFile guardian, JarFile satchels, JarFile mod) throws IOException {
        String helper = "wanzi/compat/GuardianSlots";
        String satchel = "net.vercte.satchels.content.satchel.SatchelInventory";
        read(satchels, satchel.replace('.', '/'));
        check(read(mod, helper).methods.stream().flatMap(m -> Arrays.stream(m.instructions.toArray()))
            .anyMatch(insn -> insn instanceof LdcInsnNode ldc && satchel.equals(ldc.cst)), "Check Satchels inventory class");
        String owner = "com/bareminimumstudios/guardian/platform/minecraft/PlayerContainerCapture";
        var actual = read(guardian, owner);
        apply(transforms, actual);
        var snapshot = actual.methods.stream().filter(m -> m.name.equals("snapshot")).findFirst().orElseThrow();
        var hook = Arrays.stream(snapshot.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.getOpcode() == Opcodes.INVOKESTATIC && call.owner.equals(helper) && call.name.equals("iterator")
            && call.desc.equals("(Ljava/util/List;)Ljava/util/Iterator;")).findFirst().orElseThrow();
        snapshot.instructions.set(hook, new MethodInsnNode(Opcodes.INVOKEVIRTUAL, "net/minecraft/core/NonNullList",
            "iterator", "()Ljava/util/Iterator;", false));
        check(Arrays.equals(bytes(actual), bytes(read(guardian, owner))), "Only Guardian's snapshot iterator should change");
        System.out.println("Checked Guardian container snapshot and Satchels inventory type");
    }

    private static void checkShutdown(List<ITransformer<?>> transforms, JarFile jar, JarFile mod) throws Exception {
        String owner = "net/minecraft/server/MinecraftServer";
        var expected = read(jar, owner);
        var stop = expected.methods.stream().filter(m -> m.name.equals("stopServer")).findFirst().orElseThrow();
        var tick = Arrays.stream(stop.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.owner.equals("net/minecraft/server/level/ServerChunkCache") && call.name.equals("tick")).findFirst().orElseThrow();
        var budget = (org.objectweb.asm.tree.InvokeDynamicInsnNode) tick.getPrevious().getPrevious();
        var lambda = (org.objectweb.asm.Handle) budget.bsmArgs[1];
        var method = expected.methods.stream().filter(m -> m.name.equals(lambda.getName())).findFirst().orElseThrow();
        check(Arrays.equals(Arrays.stream(method.instructions.toArray()).mapToInt(i -> i.getOpcode()).filter(i -> i >= 0).toArray(),
            new int[]{Opcodes.ICONST_1, Opcodes.IRETURN}), "Recheck upstream shutdown budget");
        String chunks = "net/minecraft/server/level/ServerChunkCache";
        String helper = "wanzi/compat/ShutdownBudget";
        String descriptor = "(L" + chunks + ";)V";
        String tickDescriptor = "(Ljava/util/function/BooleanSupplier;Z)V";
        check(calls(stop, chunks, "tick", tickDescriptor) == 1 && tick.getPrevious().getOpcode() == Opcodes.ICONST_0,
            "Recheck upstream shutdown tick");
        stop.instructions.remove(budget);
        stop.instructions.remove(tick.getPrevious());
        stop.instructions.set(tick, new MethodInsnNode(Opcodes.INVOKESTATIC, helper, "tick", descriptor, false));
        var step = read(mod, helper).methods.stream().filter(m -> m.name.equals("tick") && m.desc.equals(descriptor))
            .findFirst().orElseThrow();
        var update = Arrays.stream(step.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.owner.equals(chunks) && call.name.equals("tick")).findFirst().orElseThrow();
        check(calls(step, chunks, "tick", tickDescriptor) == 1 && update.getPrevious().getOpcode() == Opcodes.ICONST_0
            && calls(step, chunks, "pollTask", "()Z") == 1, "Tick without simulation and service the chunk executor");
        var actual = read(jar, owner);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Only the shutdown chunk tick should change");
        var batch = new wanzi.compat.ShutdownBudget();
        check(batch.getAsBoolean(), "A new batch must make progress");
        Thread.sleep(10);
        check(!batch.getAsBoolean() && new wanzi.compat.ShutdownBudget().getAsBoolean(), "Yield, then resume on next tick");
        System.out.println("Checked bounded shutdown ticks and unchanged chunk saving");
    }

    private static void checkTreeQuery(List<ITransformer<?>> transforms, JarFile jar, JarFile mod,
                                       String owner, String hook, String query, String descriptor) throws IOException {
        String manager = "net/minecraft/world/level/StructureManager";
        String helper = "wanzi/compat/ArenaTrees";
        String signature = "(L" + manager + ";Lnet/minecraft/world/level/levelgen/feature/FeaturePlaceContext;)L" + manager + ";";
        var placement = read(mod, helper).methods.stream().filter(m -> m.name.equals("forPlacement")
            && m.desc.equals(signature) && (m.access & Opcodes.ACC_STATIC) != 0).findFirst().orElseThrow();
        check(calls(placement, manager, "forWorldGenRegion", "(Lnet/minecraft/server/level/WorldGenRegion;)L" + manager + ";") == 1,
            "Expected a region-local structure manager");
        var expected = read(jar, owner);
        var trees = expected.methods.stream().filter(m -> m.name.equals(hook)).findFirst().orElseThrow();
        check(calls(trees, manager, query, descriptor) == 1, "Recheck query in " + hook);
        var anchor = Arrays.stream(trees.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.name.equals("structureManager")).findFirst().orElseThrow();
        var local = new InsnList();
        local.add(new VarInsnNode(Opcodes.ALOAD, 1));
        local.add(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, "forPlacement", signature, false));
        trees.instructions.insert(anchor, local);
        var actual = read(jar, owner);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Only the structure manager should change in " + hook);
        System.out.println("Checked region-local tree query and unchanged exclusion in " + hook);
    }

    private static void checkVillageStations(List<ITransformer<?>> transforms, JarFile rail) throws IOException {
        var node = read(rail, "com/infiniterailways/graph/VillageNodeSource");
        apply(transforms, node);
        var cells = new ArrayList<String>();
        int reads = 0, padded = 0;
        for (var method : node.methods) {
            boolean routing = method.name.equals("registerVillageCells");
            boolean choosing = method.name.equals("resolveEntry");
            for (var insn : method.instructions) {
                if (!(insn instanceof MethodInsnNode call)) continue;
                if (routing && call.owner.equals("com/infiniterailways/terrain/OccupancyIndex")) cells.add(call.name);
                if (call.name.equals("placementCell")) choosing = false;
                boolean cached = call.owner.equals("com/infiniterailways/graph/VillageNodeSavedData$Entry")
                    && call.name.matches("village(Min|Max)[XZ]");
                if (!cached && !(method.name.equals("resolveEntry") && call.name.matches("(min|max)[XZ]"))) continue;
                reads++;
                if (!cached && !choosing) {
                    check(!(call.getNext() instanceof IntInsnNode), "Do not write padded bounds to the village cache");
                    continue;
                }
                int distance = routing ? 16 : 96;
                int expected = call.name.matches(".*[mM]in[XZ]") ? -distance : distance;
                check(call.getNext() instanceof IntInsnNode delta && delta.operand == expected
                    && delta.getNext().getOpcode() == Opcodes.IADD, "Incorrect village margin in " + method.name);
                padded++;
            }
        }
        check(reads == 40 && padded == 32, "Recheck cached and predicted village bounds");
        var scan = node.methods.stream().filter(m -> m.name.equals("getStationsNear") &&
            calls(m, "wanzi/compat/VillageStations", "overlaps", "([ILjava/util/List;)Z") == 1).findFirst().orElseThrow();
        check(calls(scan, node.name, "confirmedBoxes", "(Lnet/minecraft/server/level/ServerLevel;)Ljava/util/List;") == 1 &&
            calls(scan, "com/infiniterailways/graph/StationFootprint", "coarsePlacement", "(IIIIII)[I") == 1,
            "Expected a check of snapped station centres against neighbouring villages");
        var boxes = List.of(new int[]{-120, -96, 120, 96}, new int[]{220, -300, 460, -60});
        check(VillageStations.overlaps(new int[]{320, -192}, boxes) &&
            !VillageStations.overlaps(new int[]{220, -192}, boxes) &&
            !VillageStations.overlaps(new int[]{320, 64}, boxes), "Station clearance at neighbouring villages");
        check(cells.equals(List.of("registerVillageCell", "registerStationCell", "registerVillageCell", "registerVillageCell")),
            "Only assembled village cells should block routes");
        check(node.methods.stream().filter(m -> m.name.equals("getStationsNear"))
            .mapToLong(m -> calls(m, "com/infiniterailways/graph/LineTier", "spawnOnBranch", "()Z")).sum() == 1,
            "Spawn station grid selection missing");
    }

    private static void checkRailBounds(List<ITransformer<?>> transforms, JarFile rail) throws IOException {
        var lattice = read(rail, "com/infiniterailways/terrain/LatticeExpansion");
        apply(transforms, lattice);
        var expand = lattice.methods.stream().filter(m -> m.name.equals("expandLattice")).findFirst().orElseThrow();
        check(calls(expand, "wanzi/compat/VillageStations", "blocked", "(IIIIIII)Z") == 1,
            "Reject crossings in both normal and fallback lattice searches");
        check(calls(expand, "wanzi/compat/VillageStations", "fineZone", "(ZIIII)Z") == 1,
            "Allow finer turns near protected sites");
        var missing = new RailBounds(List.of(RailBounds.villageCandidate(44, -14)), 128);
        check(missing.crosses(768, -256, 704, -320, 640, -320), "Protect a village while its layout is pending");
        check(!missing.crosses(768, -352, 704, -352, 640, -352), "Allow a bypass outside the village envelope");
        check(missing.station(704, -320, true) && !missing.station(576, -448, true),
            "Check station grading against pending village sites without losing the alternative");
        var well = new RailBounds(List.of(new int[]{574, -417, 576, -415}), 128);
        check(well.station(576, -448, true) && well.station(576, -448, false),
            "Reject the station over the saved well in either orientation");
        var ruins = new RailBounds(List.of(new int[]{265, -800, 288, -778}, new int[]{157, -691, 171, -671}), 128);
        check(ruins.crosses(256, -768, 288, -800, 320, -832) && ruins.crosses(128, -640, 160, -672, 192, -704),
            "Protect the hillside bunker and the ruined portal above sloping tracks");
        var road = new RailBounds(List.of(new int[]{732, -295, 734, -293}), 128);
        check(road.crosses(704, -276, 736, -276, 768, -276), "A hillside cut can remove the ground under a village road");
        var house = new RailBounds(List.of(new int[]{1904, -201, 1913, -192}), 128);
        check(house.crosses(1920, -192, 1856, -192, 1792, -256), "Protect the desert house above a bend");
        var fountain = new RailBounds(List.of(new int[]{50, -136, 78, -108}), 128);
        check(fountain.exits(64, -64, true) < 0 && fountain.exits(64, -64, false) >= 0,
            "The platform clears the fountain but its north crossover does not");
        check(fountain.exits(-64, -64, true) == 4, "Leave clear alternatives available");
        VillageStations.protect(fountain);
        check(VillageStations.fineZone(false, 1, 2, -4, 64) && !VillageStations.fineZone(false, 1, 30, 30, 64)
            && VillageStations.fineZone(true, 2, 30, 30, 64), "Only extend fine search locally");
        check(VillageStations.blocked(2, -2, 2, -2, 2, -4, 64) &&
            VillageStations.blocked(2, -4, 2, -2, 2, -2, 64), "Check both ends even in station exit cells");
        check(!VillageStations.blocked(-2, -2, -2, -4, -2, -6, 64), "Allow a parallel bypass");
        VillageStations.clearNetwork();
        check(!VillageStations.blocked(2, -2, 2, -2, 2, -4, 64), "Forget protected sites between worlds");
        var bend = new RailBounds(List.of(new int[]{-5, 0, 5, 5}), 128);
        check(bend.crosses(-64, 0, 0, 0, 64, 64) && bend.crosses(64, 64, 0, 0, -64, 0),
            "A turn can reach a building even when the straight chord misses it");
        check(bend.crosses(-64, -20, 0, -20, 64, -20) && !bend.crosses(-64, -21, 0, -21, 64, -21),
            "Keep the cutting clear at a negative tile boundary");
        check(!bend.crosses(-64, 0, 0, 64, 64, 128), "Do not block the empty corner of a diagonal");
    }

    private static void checkSpawnRoutes(List<ITransformer<?>> transforms, JarFile rail) throws IOException {
        var network = read(rail, "com/infiniterailways/network/RouteNetwork");
        var attempts = read(rail, "com/infiniterailways/network/RouteAttempts");
        apply(transforms, network);
        apply(transforms, attempts);
        var helper = "wanzi/compat/VillageStations";
        var scan = network.methods.stream().filter(m -> m.name.equals("collectProximityEdges")).findFirst().orElseThrow();
        var reset = network.methods.stream().filter(m -> m.name.equals("clearNetwork")).findFirst().orElseThrow();
        check(calls(scan, helper, "alreadyPlanned", "(Ljava/util/Set;Ljava/lang/Long;ZLjava/util/Map;)Z") == 1 &&
            calls(reset, helper, "clearNetwork", "()V") == 1, "Missing spawn failure recovery or session reset");
        var last = attempts.methods.stream().filter(m -> m.name.equals("lastResort")).findFirst().orElseThrow();
        check(calls(last, attempts.name, "whole", last.desc) == 1 &&
            calls(last, network.name, "stationExitOnSide", "(Lcom/infiniterailways/graph/NodeGraph$StationNode;Z)L" +
                network.name + "$ExitPoint;") == 2, "Retry either endpoint only after normal routing fails");

        var submitted = Set.of(1L, 2L, 3L, 4L, 5L);
        var results = Map.of(1L, false, 2L, true, 3L, false, 5L, false);
        check(VillageStations.alreadyPlanned(submitted, 3L, false, results) &&
            VillageStations.alreadyPlanned(submitted, 2L, true, results) &&
            VillageStations.alreadyPlanned(submitted, 4L, true, results), "Keep unrelated, reached and in-flight routes");
        check(!VillageStations.alreadyPlanned(submitted, 1L, true, results) &&
            VillageStations.alreadyPlanned(submitted, 1L, true, results), "Retry a persisted spawn failure once per session");
        check(!VillageStations.alreadyPlanned(Set.of(), 5L, true, Map.of()) &&
            VillageStations.alreadyPlanned(submitted, 5L, true, results), "Do not immediately retry a fresh failure");
        VillageStations.clearNetwork();
        check(!VillageStations.alreadyPlanned(submitted, 1L, true, results), "Do not carry failures across worlds");
        System.out.println("Checked spawn route recovery, fallback exits and session reset");
    }

    private static void checkEntrances(List<ITransformer<?>> transforms, JarFile game) throws IOException {
        var node = read(game, "net/minecraft/world/level/chunk/status/ChunkStatusTasks");
        apply(transforms, node);
        var method = node.methods.stream().filter(m -> m.name.equals("generateFeatures")).findFirst().orElseThrow();
        var desc = "(Lnet/minecraft/server/level/WorldGenRegion;Lnet/minecraft/world/level/chunk/ChunkAccess;)V";
        check(calls(method, "wanzi/compat/VillageEntrances", "clear", desc) == 1 &&
            calls(method, "net/minecraft/world/level/levelgen/blending/Blender", "generateBorderTicks", desc) == 1,
            "Expected village entrance check and original border ticks");
    }

    private static String[] deathPriority(ClassNode node, String name) {
        var handler = node.methods.stream().filter(m -> m.name.equals(name)
            && m.desc.equals("(Lnet/neoforged/neoforge/event/entity/living/LivingDeathEvent;)V")).findFirst().orElseThrow();
        var sub = handler.visibleAnnotations.stream().filter(a -> a.desc.equals("Lnet/neoforged/bus/api/SubscribeEvent;"))
            .findFirst().orElseThrow();
        check(!Boolean.TRUE.equals(annotationValue(sub, "receiveCanceled")), name + " receives canceled deaths");
        return (String[]) annotationValue(sub, "priority");
    }

    private static void checkBackroomsDeath(List<ITransformer<?>> transforms, JarFile rooms, JarFile revive) throws IOException {
        var rescue = read(revive, "team/creative/playerrevive/server/ReviveEventServer");
        check("HIGHEST".equals(deathPriority(rescue, "playerDied")[1]), "Recheck PlayerRevive death priority");
        var node = read(rooms, "net/galaxihd/extractrooms/EventHandlers");
        check("HIGHEST".equals(deathPriority(node, "onPlayerDeath")[1]), "Recheck Extractrooms death priority");
        var original = bytes(node);
        apply(transforms, node);
        var priority = deathPriority(node, "onPlayerDeath");
        check("HIGH".equals(priority[1]), "Extractrooms must run after PlayerRevive");
        priority[1] = "HIGHEST";
        check(Arrays.equals(original, bytes(node)), "Unexpected changes to Extractrooms death handling");
        System.out.println("Checked PlayerRevive before Extractrooms, only death priority changed");
    }

    private static void loadScript(CoreModScriptingEngine engine, JarFile mod, String script) throws IOException {
        engine.loadCoreMod(new ICoreModScriptSource() {
            public String getOwnerId() { return "wanzi_compat"; }
            public String getDebugSource() { return mod.getName() + ":" + script; }
            public Reader getAdditionalFile(String file) throws IOException {
                return new InputStreamReader(mod.getInputStream(mod.getJarEntry(file)), StandardCharsets.UTF_8);
            }
            public Reader readCoreMod() throws IOException { return getAdditionalFile(script); }
        });
    }

    private static void checkMeals(List<ITransformer<?>> transforms, JarFile jar, JarFile create, JarFile mod) throws IOException {
        String plate = "net/v972/dinnerware/block/custom/PlateBlock";
        String inventory = "net/v972/dinnerware/block/entity/PlateBlockBlockEntity";
        String stack = "net/minecraft/world/item/ItemStack";
        String item = "L" + stack + ";";
        String level = "Lnet/minecraft/world/level/Level;";
        String finish = level + "L" + ENTITY + ";)" + item;
        String helper = "wanzi/compat/MealFinish";
        String desc = "(" + item + finish;
        String hooks = "net/neoforged/neoforge/event/EventHooks";
        String event = "(L" + ENTITY + ";" + item + "I" + item + ")" + item;
        var expected = read(jar, plate);
        var eat = expected.methods.stream().filter(m -> m.name.equals("attemptEat") && m.desc.equals("(" + level
            + "Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/phys/BlockHitResult;L" + inventory
            + ";Lnet/minecraft/world/entity/player/Player;)Lnet/minecraft/world/InteractionResult;")).findFirst().orElseThrow();
        check(calls(eat, stack, "finishUsingItem", "(" + finish) == 1 && calls(eat, hooks, "onItemUseFinish", event) == 0
            && calls(eat, inventory, "eatFromSlot", "(I)V") == 1, "Dinnerware changed its consumption path");
        var anchor = Arrays.stream(eat.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.name.equals("finishUsingItem") && call.owner.equals(stack)).findFirst().orElseThrow();
        check(anchor.getOpcode() == Opcodes.INVOKEVIRTUAL && anchor.getNext().getOpcode() == Opcodes.POP,
            "Dinnerware now uses the return stack");
        var arg = anchor.getPrevious();
        for (int slot : new int[]{5, 1, 7}) {
            check(arg instanceof VarInsnNode load && load.getOpcode() == Opcodes.ALOAD && load.var == slot,
                "Unexpected Dinnerware player, level or food");
            arg = arg.getPrevious();
        }
        eat.instructions.set(anchor, new MethodInsnNode(Opcodes.INVOKESTATIC, helper, "fromPlate", desc, false));
        var actual = read(jar, plate);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Expected only a single redirected plate finish call");

        String deployer = "com/simibubi/create/content/kinetics/deployer/";
        String handler = deployer + "DeployerHandler";
        expected = read(create, handler);
        var activate = expected.methods.stream().filter(m -> m.name.equals("activateInner") && m.desc.equals("(L" + deployer
            + "DeployerFakePlayer;Lnet/minecraft/world/phys/Vec3;Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/phys/Vec3;L"
            + deployer + "DeployerBlockEntity$Mode;)V")).findFirst().orElseThrow();
        var uses = Arrays.stream(activate.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.owner.equals(stack) && call.name.equals("finishUsingItem") && call.desc.equals("(" + finish)).toList();
        check(uses.size() == 3, "Expected Create food, drink and self-use calls");
        for (int i = 0; i < uses.size(); i++) {
            var use = uses.get(i);
            check(use.getOpcode() == Opcodes.INVOKEVIRTUAL && use.getNext() instanceof MethodInsnNode set
                && set.owner.equals(deployer + "DeployerFakePlayer") && set.name.equals("setItemInHand"),
                "Create changed how it returns the used stack");
            arg = use.getPrevious();
            for (int slot : new int[]{i == 2 ? 0 : 17, 10, 8}) {
                check(arg instanceof VarInsnNode load && load.getOpcode() == Opcodes.ALOAD && load.var == slot,
                    "Unexpected Create consumer, level or held stack");
                arg = arg.getPrevious();
            }
        }
        var code = activate.instructions.toArray();
        int first = activate.instructions.indexOf(uses.getFirst());
        check(Arrays.stream(code, 0, first).anyMatch(i -> i instanceof FieldInsnNode field
            && field.owner.equals("net/minecraft/core/component/DataComponents") && field.name.equals("FOOD")),
            "Expected the food check before the first finish call");
        check(Arrays.stream(code, first, activate.instructions.indexOf(uses.get(1)))
            .anyMatch(i -> i instanceof FieldInsnNode field && field.getOpcode() == Opcodes.GETSTATIC
            && field.name.equals("DEPLOYABLE_DRINK")), "Expected the drink branch after food");
        activate.instructions.set(uses.getFirst(), new MethodInsnNode(Opcodes.INVOKESTATIC, helper, "finish", desc, false));
        actual = read(create, handler);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Expected only the Create food finish call to change");

        var meals = read(mod, helper);
        for (String name : List.of("fromPlate", "finish")) {
            var method = meals.methods.stream().filter(m -> m.name.equals(name) && m.desc.equals(desc)
                && (m.access & Opcodes.ACC_STATIC) != 0).findFirst().orElseThrow();
            boolean serving = name.equals("fromPlate");
            var steps = Arrays.stream(method.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
                && (call.name.equals("copyWithCount") || call.name.equals("finishUsingItem")
                    || call.name.equals("finish") || call.name.equals("onItemUseFinish")))
                .map(MethodInsnNode.class::cast).toList();
            check(calls(method, stack, "copyWithCount", "(I)" + item) == 1 && steps.getFirst().name.equals("copyWithCount")
                && steps.getFirst().getPrevious().getOpcode() == Opcodes.ICONST_1, "Expected one copyWithCount(1) in " + name);
            check(steps.size() == (serving ? 2 : 3) && steps.get(1).name.equals(serving ? "finish" : "finishUsingItem")
                && steps.get(1).getOpcode() == (serving ? Opcodes.INVOKESTATIC : Opcodes.INVOKEVIRTUAL)
                && calls(method, helper, "finish", desc) == (serving ? 1 : 0)
                && calls(method, stack, "finishUsingItem", "(" + finish) == (serving ? 0 : 1)
                && calls(method, hooks, "onItemUseFinish", event) == (serving ? 0 : 1), "Unexpected meal calls in " + name);
        }
        System.out.println("Checked Dinnerware and Create food redirects, single consumption and finish event");
    }

    private static void checkCookery(List<ITransformer<?>> transforms, JarFile cookery, JarFile mod) throws IOException {
        var quality = read(cookery, "com/github/ysbbbbbb/kaleidoscopecookery/item/quality/QualityUtils");
        int required = Opcodes.ACC_PUBLIC | Opcodes.ACC_STATIC;
        check(quality.methods.stream().anyMatch(m -> m.name.equals("hasQuality")
            && m.desc.equals("(Lnet/minecraft/world/item/ItemStack;)Z") && (m.access & required) == required),
            "Kaleidoscope Nether and Contraption require QualityUtils.hasQuality(ItemStack)");
        var dish = read(cookery, "com/github/ysbbbbbb/kaleidoscopecookery/block/food/FoodBiteBlock");
        apply(transforms, dish);
        var eat = dish.methods.stream().filter(m -> m.name.equals("eat")).findFirst().orElseThrow();
        String food = "net/minecraft/world/food/FoodData";
        String helper = "wanzi/compat/MealFinish";
        String desc = "(Lnet/minecraft/world/entity/player/Player;Lnet/minecraft/world/level/block/Block;)V";
        var bite = Arrays.stream(eat.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.owner.equals(food) && call.name.equals("eat")).findFirst().orElseThrow();
        check(calls(eat, food, "eat", "(IF)V") == 1 && calls(eat, helper, "dishBite", desc) == 1
            && bite.getNext() instanceof VarInsnNode player && player.var == 4 && player.getOpcode() == Opcodes.ALOAD
            && player.getNext() instanceof VarInsnNode block && block.var == 0 && block.getOpcode() == Opcodes.ALOAD
            && block.getNext() instanceof MethodInsnNode hook && hook.name.equals("dishBite"),
            "Register the actual player and dish once after nutrition");
        var finish = read(mod, helper).methods.stream().filter(m -> m.name.equals("dishBite") && m.desc.equals(desc))
            .findFirst().orElseThrow();
        String diet = "com/than00ber/renourisheddelight/food/Diet";
        check(calls(finish, diet, "consume", "(Lnet/minecraft/server/level/ServerPlayer;Lnet/minecraft/world/item/Item;)V") == 1
            && calls(finish, diet + "Holder", "updateDiet", "()V") == 1 && calls(finish, food, "eat", "(IF)V") == 0,
            "Sync the diet once without adding nutrition twice");
        System.out.println("Checked Kaleidoscope Cookery dish bites");
    }

    private static void checkMaidFeeding(List<ITransformer<?>> transforms, JarFile jar, JarFile mod) throws IOException {
        String maid = "com/github/tartaricacid/touhoulittlemaid/";
        String priority = maid + "api/task/IFeedTask$Priority";
        String stack = "net/minecraft/world/item/ItemStack";
        String player = "net/minecraft/world/entity/player/Player";
        String item = "L" + stack + ";";
        String args = "(" + item + "L" + player + ";)";
        String finish = "(" + item + "Lnet/minecraft/world/level/Level;L" + ENTITY + ";)" + item;
        String helper = "wanzi/compat/MaidFeeding";
        int required = Opcodes.ACC_PUBLIC | Opcodes.ACC_STATIC;
        check(read(mod, helper).methods.stream().anyMatch(m -> m.name.equals("canOffer") && m.desc.equals(args + "Z")
            && (m.access & required) == required), "Missing public static MaidFeeding.canOffer");

        var expected = read(jar, maid + "entity/task/TaskFeedOwner");
        var rank = expected.methods.stream().filter(m -> m.name.equals("getPriority")
            && m.desc.equals(args + "L" + priority + ";")).findFirst().orElseThrow();
        var guard = new InsnList();
        var allowed = new LabelNode();
        guard.add(new VarInsnNode(Opcodes.ALOAD, 1));
        guard.add(new VarInsnNode(Opcodes.ALOAD, 2));
        guard.add(new MethodInsnNode(Opcodes.INVOKESTATIC, helper, "canOffer", args + "Z", false));
        guard.add(new JumpInsnNode(Opcodes.IFNE, allowed));
        guard.add(new FieldInsnNode(Opcodes.GETSTATIC, priority, "NONE", "L" + priority + ";"));
        guard.add(new InsnNode(Opcodes.ARETURN));
        guard.add(allowed);
        rank.instructions.insert(guard);

        var feed = expected.methods.stream().filter(m -> m.name.equals("feed") && m.desc.equals(args + item))
            .findFirst().orElseThrow();
        var code = Arrays.stream(feed.instructions.toArray()).filter(i -> i.getOpcode() >= 0).toList();
        var tail = code.subList(code.size() - 8, code.size());
        check(calls(feed, stack, "getDrinkingSound", "()Lnet/minecraft/sounds/SoundEvent;") == 1
            && code.get(code.size() - 9) instanceof MethodInsnNode sound && sound.name.equals("playSound")
            && calls(feed, "net/minecraft/world/item/Item", "finishUsingItem", finish) == 1
            && calls(feed, "wanzi/compat/MealFinish", "finish", finish) == 0
            && tail.get(1) instanceof MethodInsnNode get && get.owner.equals(stack) && get.name.equals("getItem")
            && tail.get(4) instanceof FieldInsnNode level && level.getOpcode() == Opcodes.GETFIELD
            && level.owner.equals(player) && level.name.equals("level")
            && tail.get(6) instanceof MethodInsnNode use && use.name.equals("finishUsingItem")
            && tail.get(7).getOpcode() == Opcodes.ARETURN, "Unexpected maid drinking or consumption path");
        for (int i : new int[]{0, 2, 3, 5}) {
            check(tail.get(i) instanceof VarInsnNode load && load.getOpcode() == Opcodes.ALOAD && load.var == (i < 3 ? 1 : 2),
                "Unexpected maid food or player");
        }
        feed.instructions.remove(tail.get(0));
        feed.instructions.remove(tail.get(1));
        feed.instructions.set(tail.get(6), new MethodInsnNode(Opcodes.INVOKESTATIC, "wanzi/compat/MealFinish", "finish", finish, false));
        var actual = read(jar, expected.name);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Expected only the maid NONE guard and one finish redirect");
        System.out.println("Checked maid canOffer/NONE guard, original drink sound and returned MealFinish stack");
    }

    private static void checkLocate(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        var command = read(jar, "net/minecraft/server/commands/LocateCommand");
        apply(transforms, command);
        var locate = command.methods.stream().filter(m -> m.name.equals("locateStructure")).findFirst().orElseThrow();
        check(calls(locate, "wanzi/compat/LocateRange", "rings", "(ILjava/lang/String;)I") == 1, "Missing locate limit");
        String monastery = "illagerstructures:monastery";
        check(wanzi.compat.LocateRange.rings(100, monastery) == 4 && wanzi.compat.LocateRange.rings(2, monastery) == 2,
            "Monastery radius must be capped at four rings");
        for (String other : List.of("#" + monastery, "illagerstructures:iceberg_outpost", "minecraft:stronghold")) {
            check(wanzi.compat.LocateRange.rings(100, other) == 100, "Unexpected locate limit on " + other);
        }
        System.out.println("Checked monastery locate limit and unaffected lookups");
    }

    private static void checkRoads(List<ITransformer<?>> transforms, JarFile jar) throws Exception {
        String base = "io/github/profetgit/countryroads/";
        String gate = base + "plan/RoadGate";
        var context = read(jar, base + "gen/GenContext");
        apply(transforms, context);
        String params = "(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/level/ChunkPos;";
        var begin = context.methods.stream().filter(m -> m.name.equals("begin") && m.desc.equals(params + ")V"))
            .findFirst().orElseThrow();
        var roadGate = read(jar, gate);
        checkRoadDefault(transforms, roadGate);
        check(roadGate.fields.stream().anyMatch(f -> f.name.equals("DEFER_ALL") && f.desc.equals("Z")
            && (f.access & Opcodes.ACC_STATIC) != 0), "Missing static RoadGate.DEFER_ALL boolean");
        var calls = new ArrayList<String>();
        for (var insn : begin.instructions) {
            if (insn instanceof MethodInsnNode call && call.owner.equals(gate)) {
                calls.add(call.name);
                check(roadGate.methods.stream().anyMatch(m -> m.name.equals(call.name) && m.desc.equals(call.desc)),
                    "Unknown RoadGate method " + call.name);
                if (call.name.equals("masks")) {
                    var code = begin.instructions;
                    int i = code.indexOf(call);
                    check(i >= 6 && i + 3 < code.size()
                        && code.get(i - 6) instanceof FieldInsnNode flag && flag.getOpcode() == Opcodes.GETSTATIC
                        && flag.owner.equals(gate) && flag.name.equals("DEFER_ALL") && flag.desc.equals("Z")
                        && code.get(i - 5) instanceof JumpInsnNode skip && skip.getOpcode() == Opcodes.IFEQ
                        && skip.label == code.get(i + 2) && skip.label.getNext() instanceof MethodInsnNode next
                        && next.owner.equals(gate) && next.name.equals("deferred") && next.getOpcode() == Opcodes.INVOKESTATIC,
                        "DEFER_ALL=false must jump past masks and POP directly to RoadGate.deferred");
                    check(code.get(i - 4) instanceof VarInsnNode level && level.getOpcode() == Opcodes.ALOAD && level.var == 0
                        && code.get(i - 3) instanceof VarInsnNode pos && pos.getOpcode() == Opcodes.ALOAD && pos.var == 1
                        && code.get(i - 2).getOpcode() == Opcodes.ICONST_0 && code.get(i - 1).getOpcode() == Opcodes.LCONST_0
                        && call.getOpcode() == Opcodes.INVOKESTATIC && !call.itf
                        && call.desc.equals(params + "IJ)Ljava/util/concurrent/CompletableFuture;")
                        && code.get(i + 1).getOpcode() == Opcodes.POP,
                        "DEFER_ALL=true must call RoadGate.masks(level, pos, 0, 0L) and discard the result");
                }
            }
        }
        check(calls.equals(List.of("masks", "deferred", "defer", "undefer")), "Road gate order: " + calls);
        System.out.println("Checked Country Roads deferAll default, overrides, mismatch guard and deferred registration");
    }

    private static void checkApproaches(JarFile roads, JarFile mod) throws IOException {
        String base = "io/github/profetgit/countryroads/";
        String oracle = base + "world/VillageOracle";
        var village = read(roads, oracle);
        String work = "(Ljava/util/function/Supplier;)Ljava/lang/Object;";
        var layout = village.methods.stream().filter(m -> m.name.equals("lambda$footprint$14")).findFirst().orElseThrow();
        var jigsaw = village.methods.stream().filter(m -> m.name.equals("jigsaw")).findFirst().orElseThrow();
        check(calls(layout, oracle, "jigsaw", work) == 1 && calls(jigsaw, base + "world/FastHeights", "with", work) == 2,
            "Recheck village layout prediction and both palette guards");
        var planner = read(roads, base + "plan/Planner");
        var plan = planner.methods.stream().filter(m -> m.name.equals("plan") && m.desc.contains("Z[Z")).findFirst().orElseThrow();
        check(calls(plan, oracle, "footprint", "(L" + oracle + "$Village;)L" + oracle + "$Footprint;") == 2,
            "Recheck the two village approach hooks");
        var route = planner.methods.stream().filter(m -> m.name.equals("route")).findFirst().orElseThrow();
        check(calls(route, planner.name, plan.name, plan.desc) == 2, "Recheck dry and fallback routes");

        var approach = read(mod, "wanzi/compat/mixin/RoadApproach");
        var cache = approach.methods.stream().filter(m -> m.name.equals("wanzi$cache")).findFirst().orElseThrow();
        check((cache.access & Opcodes.ACC_SYNCHRONIZED) != 0 &&
            calls(cache, "java/util/concurrent/ConcurrentHashMap", "<init>", "()V") == 1,
            "Mixin must create the planner cache even in a -g:none release build");

        int[] slope = {99,99,101,103,105,107,108,110,111,112,114,115,117,118,119,121,122,124,125,132,133};
        var path = new ArrayList<int[]>();
        for (int z = -7; z <= 13; z++) path.add(new int[]{-1, z});
        var cliff = StreetAccess.reachable(path, -1, 133, 13, (x, z) -> slope[z + 7]);
        check(!cliff.contains(-7L), "A street outline is not a climbable road");
        path.removeIf(p -> p[1] > -7 && p[1] < 13);
        for (int x = 0; x <= 5; x++) {
            path.add(new int[]{x, -7});
            path.add(new int[]{x, 13});
        }
        for (int z = -7; z <= 13; z++) path.add(new int[]{6, z});
        var detour = StreetAccess.reachable(path, -1, 133, 13,
            (x, z) -> x < 0 ? slope[z + 7] : x == 6 ? 113 + z : z < 0 ? 100 + x : 132 - x);
        check(detour.contains(-7L), "Do not reject a connected uphill detour based on total elevation");
        var shelf = new ArrayList<int[]>();
        for (int z = 18; z <= 40; z++) shelf.add(new int[]{110, z});
        var graded = StreetAccess.reachable(shelf, 110, 134, 40, (x, z) -> z < 20 ? 142 : 135);
        check(!graded.contains(110L << 32 | 20L) && !graded.contains(110L << 32 | 24L)
            && graded.contains(110L << 32 | 25L), "Leave room for the shifted cliff, not the whole street");
        var isolated = StreetAccess.reachable(List.of(new int[]{0, 0}, new int[]{0, -2}, new int[]{1, 1},
            new int[]{32, 0}, new int[]{0, 2}), 0, 64, 0, (x, z) -> z == 0 ? 64 : 90);
        check(isolated.size() == 1 && isolated.contains(0L), "Do not seed a cliff directly below the plaza or wrap at Z=0");
        var row = new ArrayList<int[]>();
        for (int z = -20; z <= 2; z++) row.add(new int[]{-16, z});
        var flat = StreetAccess.reachable(row, -16, 64, 2, (x, z) -> 64);
        check(flat.size() == row.size(), "Keep flat and water-level streets across zero and chunk edges");
        var rise = StreetAccess.reachable(row, -16, 64, 2, (x, z) -> z < -16 ? 62 : 64);
        check(rise.size() == 19, "No jumping a two-block riser outside the centre");
        check(StreetAccess.reachable(row, -16, 94, 2, (x, z) -> 64).isEmpty(), "No fallback below a cliff");
        check(StreetAccess.reachable(List.of(), 0, 64, 0, (x, z) -> 64).isEmpty(), "No roads invented");
        System.out.println("Checked Country Roads layout, fallback and cliff access");
    }

    private static void checkCanopy(List<ITransformer<?>> transforms, JarFile roads, JarFile mod) throws IOException {
        String paint = "io/github/profetgit/countryroads/paint/";
        String level = "net/minecraft/server/level/ServerLevel";
        String desc = "(Lnet/minecraft/core/BlockPos;Lnet/minecraft/world/level/block/state/BlockState;I)Z";
        String wrapper = "(L" + level + ";" + desc.substring(1);
        var helper = read(mod, "wanzi/compat/RoadCanopy");
        var clearIce = helper.methods.stream().filter(m -> m.name.equals("clearIce")).findFirst().orElseThrow();
        check(Arrays.stream(clearIce.instructions.toArray()).anyMatch(i -> i instanceof MethodInsnNode call
            && call.owner.equals("io/github/profetgit/countryroads/world/RoadColumns") && call.name.equals("own")
            && call.desc.equals("(Ljava/lang/Runnable;)V")), "Ice removal must preserve Country Roads column flags");
        check(helper.methods.stream().anyMatch(m -> m.name.equals("setBlock") && m.desc.equals(wrapper)
            && (m.access & Opcodes.ACC_STATIC) != 0), "Missing canopy helper");
        var writes = new ArrayList<String>();
        for (String name : List.of("TreeClear", "Canvas$2")) {
            var node = read(roads, paint + name);
            apply(transforms, node);
            for (var method : node.methods) {
                for (var insn : method.instructions) {
                    if (!(insn instanceof MethodInsnNode call) || !call.owner.equals(helper.name)) continue;
                    check(call.getOpcode() == Opcodes.INVOKESTATIC && call.name.equals("setBlock")
                        && call.desc.equals(wrapper), "Invalid canopy helper call");
                    writes.add(name + "." + method.name);
                    call.setOpcode(Opcodes.INVOKEVIRTUAL);
                    call.owner = level;
                    call.desc = desc;
                }
            }
            check(Arrays.equals(bytes(node), bytes(read(roads, paint + name))), "Other road code changed in " + name);
        }
        writes.sort(null);
        check(writes.equals(List.of("Canvas$2.lambda$set$0", "Canvas$2.lambda$setExact$1", "TreeClear.lambda$orphanLeaves$1",
            "TreeClear.lambda$removeWithLeaves$0", "TreeClear.lambda$removeWithLeaves$0")), "Canopy writes: " + writes);
        System.out.println("Checked Country Roads canopy clearing in all five live tree and road writes");
    }

    private static void checkRoadDefault(List<ITransformer<?>> transforms, ClassNode gate) throws Exception {
        String property = "countryroads.deferAll";
        var init = gate.methods.stream().filter(m -> m.name.equals("<clinit>")).findFirst().orElseThrow();
        var key = Arrays.stream(init.instructions.toArray()).filter(i -> i instanceof LdcInsnNode ldc
            && property.equals(ldc.cst)).findFirst().orElseThrow();
        long reads = calls(init, "java/lang/Boolean", "getBoolean", "(Ljava/lang/String;)Z");
        apply(transforms, gate);
        check(calls(init, "java/lang/Boolean", "getBoolean", "(Ljava/lang/String;)Z") == reads - 1,
            "Only deferAll should change in RoadGate");

        var writer = new ClassWriter(ClassWriter.COMPUTE_FRAMES);
        writer.visit(Opcodes.V21, Opcodes.ACC_PUBLIC, "RoadDefaultFixture", null, "java/lang/Object", null);
        var method = writer.visitMethod(Opcodes.ACC_PUBLIC | Opcodes.ACC_STATIC, "value", "()Z", null, null);
        method.visitCode();
        var insn = key;
        while (insn != null && insn.getOpcode() != Opcodes.PUTSTATIC) {
            insn.accept(method);
            insn = insn.getNext();
        }
        check(insn instanceof FieldInsnNode field && field.owner.equals(gate.name) && field.name.equals("DEFER_ALL")
            && field.desc.equals("Z"), "Missing DEFER_ALL assignment");
        method.visitInsn(Opcodes.IRETURN);
        method.visitMaxs(0, 0);
        method.visitEnd();
        var value = MethodHandles.lookup().defineHiddenClass(writer.toByteArray(), false).lookupClass().getMethod("value");
        String previous = System.clearProperty(property);
        try {
            check(value.invoke(null).equals(true) && System.getProperty(property) == null, "Expected local deferAll default");
            for (String input : List.of("true", "false", "TrUe", "1", "")) {
                System.setProperty(property, input);
                check(value.invoke(null).equals(Boolean.parseBoolean(input)) && input.equals(System.getProperty(property)),
                    "Wrong deferAll override: " + input);
            }
        } finally {
            if (previous == null) System.clearProperty(property);
            else System.setProperty(property, previous);
        }

        var transformer = transformerFor(transforms, gate);
        var run = transformer.getClass().getDeclaredMethod("runCoremod", ClassNode.class);
        run.setAccessible(true);
        try {
            run.invoke(transformer, gate);
            throw new AssertionError("Unexpected RoadGate initializer accepted");
        } catch (java.lang.reflect.InvocationTargetException error) {
            check(error.getCause().toString().contains("Expected one countryroads.deferAll read"),
                "Unexpected failure: " + error.getCause());
        }
    }

    private static void checkBlueprints(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        var io = read(jar, "com/maidsmart/build/BlueprintFileIo");
        apply(transforms, io);
        String helper = "wanzi/compat/BlueprintWarmup";
        String task = "(Lnet/minecraft/server/MinecraftServer;Ljava/lang/Runnable;)V";
        var setServer = io.methods.stream().filter(m -> m.name.equals("setServer")).findFirst().orElseThrow();
        var warmup = io.methods.stream().filter(m -> m.name.equals("warmupNeedsCache")).findFirst().orElseThrow();
        var scan = io.methods.stream().filter(m -> m.name.equals("scanExternalBlueprints") && m.desc.equals("(ZZ)V"))
            .findFirst().orElseThrow();
        check(calls(setServer, helper, "reset", "()V") == 1 && calls(warmup, helper, "start", task) == 1 &&
            calls(warmup, io.name, "scanExternalBlueprints", "()V") == 0, "Promaid still scans inline on world load");
        check(calls(scan, helper, "next", task) == 1 && calls(scan, helper, "finishOnRead", "()Z") == 1 &&
            calls(scan, "net/minecraft/server/MinecraftServer", "execute", "(Ljava/lang/Runnable;)V") == 0,
            "Promaid continuation or early-read fallback missing");
        var server = new MinecraftServer();
        var batches = new ArrayList<Integer>();
        Runnable start = () -> {
            check(!BlueprintWarmup.finishOnRead(), "Scheduled batch mistaken for an early read");
            batches.add(1);
            BlueprintWarmup.next(server, () -> batches.add(2));
        };
        BlueprintWarmup.start(server, start);
        check(batches.isEmpty(), "Scanned at startup");
        server.tick.run();
        check(batches.equals(List.of(1)), "Continuation ran inline");
        check(!java.util.concurrent.CompletableFuture.supplyAsync(BlueprintWarmup::finishOnRead).join(),
            "Off-thread read consumed the server's startup queue");
        server.tick.run();
        server.tick.run();
        check(batches.equals(List.of(1, 2)) && !BlueprintWarmup.finishOnRead(), "Warmup did not finish cleanly");
        BlueprintWarmup.start(server, start);
        server.tick.run();
        check(BlueprintWarmup.finishOnRead() && !BlueprintWarmup.finishOnRead(), "Early read must force one full scan");
        server.tick.run();
        BlueprintWarmup.start(server, start);
        var oldTick = server.tick;
        BlueprintWarmup.reset();
        BlueprintWarmup.start(server, start);
        oldTick.run();
        check(BlueprintWarmup.finishOnRead(), "First read before tick must complete the scan");
        server.tick.run();
        BlueprintWarmup.next(server, () -> batches.add(3));
        check(batches.equals(List.of(1, 2, 1, 3)), "Stale batch or lost ordinary rescan: " + batches);
        System.out.println("Checked Promaid hooks, one batch per tick, early reads, server reset and ordinary rescans");
    }

    private static void checkMenu(List<ITransformer<?>> transforms, JarFile jar, String path,
                                  int labels, int values, int styles) throws IOException {
        var node = read(jar, path);
        var original = bytes(node);
        apply(transforms, node);
        for (var method : node.methods) {
            for (var insn : method.instructions.toArray()) {
                if (!(insn instanceof MethodInsnNode call) || !call.owner.equals("wanzi/compat/MenuText")) continue;
                switch (call.name) {
                    case "option" -> {
                        check(insn.getNext() instanceof MethodInsnNode next && next.name.equals("literal")
                                && next.owner.equals("net/minecraft/network/chat/Component"), "Not a display label: " + path);
                        labels--;
                    }
                    case "label" -> labels--;
                    case "value" -> values--;
                    case "styles" -> styles--;
                    default -> throw new AssertionError(call.name);
                }
                method.instructions.remove(call);
            }
        }
        check(labels == 0 && values == 0 && styles == 0 && Arrays.equals(original, bytes(node)),
            "Unexpected menu translation sites or unrelated edits in " + path + ": " + labels + "/" + values + "/" + styles);
        System.out.println("Checked menu display-only hooks in " + path);
    }

    private static void checkPunchy(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        String owner = "punchy/config/PunchyTuningConfig";
        String manager = "Lnet/minecraft/server/packs/resources/ResourceManager;";
        String catalog = "L" + owner + "$MixCatalog;";
        String profileDesc = "(" + manager + catalog + "Ljava/lang/String;".repeat(3) + ")V";
        var expected = read(jar, owner);
        var build = expected.methods.stream().filter(m -> m.name.equals("buildMixCatalog")
            && m.desc.equals("(" + manager + "Ljava/util/Set;)" + catalog)
            && m.access == (Opcodes.ACC_PRIVATE | Opcodes.ACC_STATIC)).findFirst().orElseThrow();
        var profile = expected.methods.stream().filter(m -> m.name.equals("collectMixCatalogProfile")
            && m.desc.equals(profileDesc)).findFirst().orElseThrow();
        check(calls(build, owner, "collectMixCatalogProfile", profileDesc) == 2
            && calls(profile, owner, "tryListResourceStacks", "(" + manager + "Ljava/lang/String;)Ljava/util/Map;") == 1,
            "Expected both Punchy profile calls and the resource stack fallback");

        var prefix = new InsnList();
        prefix.add(new VarInsnNode(Opcodes.ALOAD, 0));
        prefix.add(new MethodInsnNode(Opcodes.INVOKESTATIC, "wanzi/compat/CatalogResources", "wrap",
            "(" + manager + ")" + manager, false));
        prefix.add(new VarInsnNode(Opcodes.ASTORE, 0));
        build.instructions.insert(prefix);
        var actual = read(jar, owner);
        apply(transforms, actual);
        check(Arrays.equals(bytes(expected), bytes(actual)), "Expected only the Punchy buildMixCatalog entry wrapper");
        System.out.println("Checked Punchy catalog wrapper, both profile calls and resource stack fallback");
    }

    private static void checkSlimes(List<ITransformer<?>> transforms, JarFile jump, JarFile merger) throws IOException {
        String owner = "fr/shoqapik/slimejump/mixin/EntityMixin";
        var expected = read(jump, owner);
        var code = expected.methods.stream().filter(m -> m.name.equals("push")).findFirst().orElseThrow().instructions;
        var log = Arrays.stream(code.toArray()).filter(i -> i instanceof LdcInsnNode text
            && "Slime push detected".equals(text.cst)).findFirst().orElseThrow();
        code.remove(log.getPrevious());
        code.remove(log.getNext());
        code.remove(log);
        var actual = read(jump, owner);
        apply(transforms, actual);
        check(Arrays.equals(bytes(actual), bytes(expected)), "Only remove Slime Jump's collision log");

        var targets = read(merger, "dev/gigaherz/slimemerger/Merger");
        check(targets.methods.stream().anyMatch(m -> m.name.equals("isValidTarget") && (m.access & Opcodes.ACC_STATIC) != 0
            && m.desc.equals("(Lnet/minecraft/world/entity/monster/Slime;Lnet/minecraft/world/entity/LivingEntity;)Z")),
            "Recheck the targeting predicate used by SlimeMerging");
    }

    private static void checkBlur(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        String owner = "eu/midnightdust/blur/Blur";
        var expected = read(jar, owner);
        var actual = read(jar, owner);
        apply(transforms, actual);
        var messages = new ArrayList<>(List.of("onRender: {}", "onRender: null", "onRenderEnd: {}", "onRenderEnd: null",
            "processed render pass: {},blur radius animation target: {}, background alpha animation target: {}"));
        for (var m : expected.methods) {
            for (var insn : m.instructions.toArray()) {
                if (!(insn instanceof LdcInsnNode text) || !messages.remove(text.cst)) continue;
                var start = text.getPrevious();
                check(start instanceof FieldInsnNode field && field.owner.equals(owner) && field.name.equals("LOGGER"),
                    "Expected Blur logger before " + text.cst);
                for (var n = start; ; ) {
                    var next = n.getNext();
                    if (n.getOpcode() >= 0) m.instructions.remove(n);
                    if (n instanceof MethodInsnNode call && call.owner.equals("org/slf4j/Logger") && call.name.equals("debug")) break;
                    n = next;
                }
            }
        }
        check(messages.isEmpty() && Arrays.equals(bytes(expected), bytes(actual)),
            "Only the five routine Blur log statements may change, not repeated-call diagnostics or rendering");
        System.out.println("Checked Blur frame logs, repeated-call diagnostics and render logic");
    }

    private static void checkFonts(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        var fonts = read(jar, "net/minecraft/client/gui/font/FontManager");
        byte[] original = bytes(fonts);
        apply(transforms, fonts);
        for (var name : List.of("apply", "getFontSetCached")) {
            var method = fonts.methods.stream().filter(m -> m.name.equals(name) &&
                m.access == (Opcodes.ACC_PRIVATE | Opcodes.ACC_SYNCHRONIZED)).findFirst().orElseThrow();
            method.access = Opcodes.ACC_PRIVATE;
        }
        check(Arrays.equals(original, bytes(fonts)), "Unexpected changes outside the two font method flags");
        System.out.println("Checked FontManager reload and lookup synchronization");
    }

    private static AnnotationNode crittersAt(ClassNode critters) {
        var handler = critters.methods.stream().filter(m -> m.name.equals("redirectIsInWater")).findFirst().orElseThrow();
        var redirect = handler.visibleAnnotations.stream().filter(a -> a.desc.equals(REDIRECT)).findFirst().orElseThrow();
        return (AnnotationNode) annotationValue(redirect, "at");
    }

    private static byte[] cBytesWithOrdinal(JarFile critters) throws IOException {
        var node = read(critters, CRITTERS);
        crittersAt(node).visit("ordinal", 1);
        return bytes(node);
    }

    private static byte[] bytes(ClassNode node) {
        var writer = new ClassWriter(0);
        node.accept(writer);
        return writer.toByteArray();
    }

    private static byte[] withoutCode(ClassNode node) {
        var writer = new ClassWriter(0);
        new ClassReader(bytes(node)).accept(writer, ClassReader.SKIP_CODE);
        return writer.toByteArray();
    }

    private static Object annotationValue(AnnotationNode annotation, String key) {
        if (annotation.values != null) {
            for (int i = 0; i < annotation.values.size(); i += 2) {
                if (key.equals(annotation.values.get(i))) {
                    return annotation.values.get(i + 1);
                }
            }
        }
        return null;
    }

    private static void checkPrestigeRedirects(ClassNode prestige, String phase) {
        var handlers = prestige.methods.stream().filter(m -> m.visibleAnnotations != null
            && m.visibleAnnotations.stream().anyMatch(a -> a.desc.equals(REDIRECT))).toList();
        check(handlers.size() == 2, "Expected two " + phase + " Prestige @Redirect handlers");
        checkPrestigeRedirect(handlers, phase, HANDLER, WATER_CALL, 0);
        checkPrestigeRedirect(handlers, phase, FLUID_HANDLER, FLUID_CALL, null);
    }

    private static void checkPrestigeRedirect(List<MethodNode> handlers, String phase, String name, String call, Integer ordinal) {
        String label = phase + " Prestige " + name;
        String handlerDesc = "(L" + ENTITY + ";" + call.substring(call.indexOf('(') + 1);
        var handler = handlers.stream().filter(m -> m.name.equals(name) && m.desc.equals(handlerDesc)).findFirst()
            .orElseThrow(() -> new AssertionError("Missing " + label + handlerDesc));
        var redirects = handler.visibleAnnotations.stream().filter(a -> a.desc.equals(REDIRECT)).toList();
        check(redirects.size() == 1, "Expected one @Redirect on " + label);
        var redirect = redirects.getFirst();
        check(redirect.values != null && redirect.values.size() == 4 && List.of("travel").equals(annotationValue(redirect, "method")),
            "Unexpected @Redirect method selector on " + label);
        var atValue = annotationValue(redirect, "at");
        check(atValue instanceof AnnotationNode, "Missing @At on " + label);
        var at = (AnnotationNode) atValue;
        check(AT.equals(at.desc) && at.values != null && at.values.size() == (ordinal == null ? 4 : 6)
                && "INVOKE".equals(annotationValue(at, "value"))
                && ("L" + ENTITY + ";" + call).equals(annotationValue(at, "target"))
                && Objects.equals(ordinal, annotationValue(at, "ordinal")),
            "Unexpected @At on " + label + ": " + at.values);
    }

    private static void checkVillageSpawn(JarFile jar) throws IOException {
        var server = read(jar, "net/minecraft/server/MinecraftServer");
        String desc = "(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/level/storage/ServerLevelData;ZZ)V";
        var spawn = server.methods.stream().filter(m -> m.name.equals("setInitialSpawn") && m.desc.equals(desc))
            .findFirst().orElseThrow();
        long targets = Arrays.stream(spawn.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
            && call.owner.equals("net/minecraft/world/level/biome/Climate$Sampler")
            && call.name.equals("findSpawnPosition") && call.desc.equals("()Lnet/minecraft/core/BlockPos;")).count();
        check(targets == 1, "Recheck village spawn redirect in " + jar.getName());
    }

    private static void checkTravelAnchors(JarFile jar) throws IOException {
        var methods = read(jar, ENTITY).methods.stream().filter(m -> m.name.equals("travel")).toList();
        check(methods.size() == 1 && methods.getFirst().desc.equals(TRAVEL_DESC),
            "Expected one LivingEntity.travel" + TRAVEL_DESC + " in " + jar.getName());
        var anchors = new ArrayList<String>();
        for (var instruction : methods.getFirst().instructions) {
            if (instruction instanceof MethodInsnNode call && call.owner.equals(ENTITY)) {
                String signature = call.name + call.desc;
                if (signature.equals(WATER_CALL) || signature.equals(FLUID_CALL)) {
                    check(call.getOpcode() == Opcodes.INVOKEVIRTUAL, "Unexpected opcode for " + signature + " in " + jar.getName());
                    anchors.add(signature);
                }
            }
        }
        check(anchors.equals(List.of(WATER_CALL, WATER_CALL, FLUID_CALL)),
            "Unexpected LivingEntity.travel anchors in " + jar.getName() + ": " + anchors);
        System.out.println("Checked travel anchors in " + jar.getName());
    }

    @SuppressWarnings("unchecked")
    private static ITransformer<ClassNode> transformerFor(List<ITransformer<?>> transforms, ClassNode node) {
        return (ITransformer<ClassNode>) transforms.stream().filter(t -> t.targets().stream()
            .anyMatch(target -> target.className().replace('.', '/').equals(node.name))).findFirst().orElseThrow();
    }

    private static void apply(List<ITransformer<?>> transforms, ClassNode node) {
        check(transformerFor(transforms, node).transform(node, null) == node, "Unexpected transformed node");
    }

    private static ClassNode read(JarFile jar, String name) throws IOException {
        var node = new ClassNode();
        var entry = jar.getJarEntry(name + ".class");
        check(entry != null, "Missing class: " + name);
        try (var in = jar.getInputStream(entry)) {
            new ClassReader(in).accept(node, 0);
        }
        return node;
    }

    private static long calls(MethodNode method, String owner, String name, String desc) {
        return Arrays.stream(method.instructions.toArray()).filter(i -> i instanceof MethodInsnNode call
                && call.owner.equals(owner) && call.name.equals(name) && call.desc.equals(desc)).count();
    }

    private static void checkSlimeHelper(JarFile mod) throws IOException {
        var helper = read(mod, HELPER);
        var init = helper.methods.stream().filter(m -> m.name.equals("<clinit>")).findFirst().orElseThrow();
        var id = Arrays.stream(init.instructions.toArray()).filter(i -> i instanceof LdcInsnNode)
            .map(i -> ((LdcInsnNode) i).cst).toList();
        check(id.equals(List.of("crittersandcompanions", "sea_bunny_slime_block")), "Wrong slime block ID: " + id);

        var method = helper.methods.stream().filter(m -> m.name.equals("isOnSeaBunnySlime") && m.desc.equals(SLIME_DESC))
            .findFirst().orElseThrow();
        String state = "net/minecraft/world/level/block/state/BlockState";
        var code = Arrays.stream(method.instructions.toArray()).filter(i -> i.getOpcode() >= 0).toList();
        check(method.access == (Opcodes.ACC_PUBLIC | Opcodes.ACC_STATIC) && code.size() == 5
            && code.get(0).getOpcode() == Opcodes.ALOAD
            && calls(method, ENTITY, "getBlockStateOn", "()L" + state + ";") == 1
            && code.get(2) instanceof FieldInsnNode key && key.getOpcode() == Opcodes.GETSTATIC
            && key.owner.equals(HELPER) && key.name.equals("SEA_BUNNY_SLIME")
            && calls(method, state, "is", "(Lnet/minecraft/resources/ResourceKey;)Z") == 1
            && code.get(4).getOpcode() == Opcodes.IRETURN, "Unexpected SeaBunnyTravel block check");
    }

    public static final class Probe {
        final int bits;
        final StringBuilder trace = new StringBuilder();
        Probe(int bits) { this.bits = bits; }
        public boolean isInWater() { trace.append('W'); return (bits & 1) != 0; }
        public static boolean lava(Probe probe) { probe.trace.append('L'); return (probe.bits & 6) == 6; }
        public static boolean slime(Probe probe) { probe.trace.append('S'); return (probe.bits & 8) != 0; }
    }

    private static void runPredicate(ClassNode prestige) throws Exception {
        var method = prestige.methods.stream().filter(m -> m.name.equals(HANDLER)).findFirst().orElseThrow();
        check(calls(method, HELPER, "isOnSeaBunnySlime", SLIME_DESC) == 1,
            "Transformed handler must use exactly one slime fallback");

        String probe = Probe.class.getName().replace('.', '/');
        method.access = Opcodes.ACC_PUBLIC | Opcodes.ACC_STATIC;
        method.desc = "(Ljava/lang/Object;L" + probe + ";)Z";
        method.parameters = null;
        method.localVariables = null;
        method.visibleAnnotations = null;
        for (var instruction : method.instructions) {
            if (instruction instanceof MethodInsnNode call) {
                call.owner = probe;
                call.name = switch (call.name) {
                    case "prestige$lavaLoverInLava" -> "lava";
                    case "isOnSeaBunnySlime" -> "slime";
                    case "isInWater" -> "isInWater";
                    default -> throw new AssertionError("Unexpected call: " + call.name);
                };
                call.desc = call.desc.replace(ENTITY, probe);
            }
        }
        var writer = new ClassWriter(ClassWriter.COMPUTE_FRAMES);
        writer.visit(Opcodes.V21, Opcodes.ACC_PUBLIC, "SeaBunnyPredicateFixture", null, "java/lang/Object", null);
        method.accept(writer);
        var fixture = MethodHandles.lookup().defineHiddenClass(writer.toByteArray(), false).lookupClass();
        var predicate = fixture.getMethod(HANDLER, Object.class, Probe.class);
        for (int bits = 0; bits < 16; bits++) {
            var input = new Probe(bits);
            boolean water = (bits & 1) != 0;
            boolean lavaLoverInLava = (bits & 6) == 6;
            boolean expected = water || lavaLoverInLava || (bits & 8) != 0;
            check(predicate.invoke(null, null, input).equals(expected), "Wrong result: input " + bits);
            check(input.trace.toString().equals(water ? "W" : lavaLoverInLava ? "WL" : "WLS"), "Wrong call sequence: input " + bits);
        }
    }

    private static void check(boolean condition, String message) {
        if (!condition) throw new AssertionError(message);
    }
}
