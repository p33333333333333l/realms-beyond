import java.io.IOException;
import java.io.InputStreamReader;
import java.io.Reader;
import java.lang.invoke.MethodHandles;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.jar.JarFile;

import cpw.mods.modlauncher.api.ITransformer;
import net.neoforged.coremod.CoreModScriptingEngine;
import net.neoforged.coremod.ICoreModScriptSource;
import org.objectweb.asm.ClassReader;
import org.objectweb.asm.ClassWriter;
import org.objectweb.asm.Opcodes;
import org.objectweb.asm.tree.AnnotationNode;
import org.objectweb.asm.tree.ClassNode;
import org.objectweb.asm.tree.FieldInsnNode;
import org.objectweb.asm.tree.JumpInsnNode;
import org.objectweb.asm.tree.LdcInsnNode;
import org.objectweb.asm.tree.MethodInsnNode;
import org.objectweb.asm.tree.MethodNode;
import org.objectweb.asm.tree.VarInsnNode;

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
        check(inputs.length == 10 || inputs.length == 12,
            "Expected Wanzi Compat, Critters, Prestige, Country Roads, server and optional client JARs and four registered scripts");
        var args = Arrays.copyOf(inputs, inputs.length - 4);
        try (var mod = new JarFile(args[0]); var critters = new JarFile(args[1]); var prestige = new JarFile(args[2])) {
            checkSlimeHelper(mod);
            var engine = new CoreModScriptingEngine();
            for (String script : Arrays.copyOfRange(inputs, args.length, inputs.length)) {
                loadScript(engine, mod, script);
            }
            var transforms = engine.initializeCoreMods();
            check(transforms.size() == 5, "Expected five coremod targets");
            try (var roads = new JarFile(args[3])) {
                checkRoads(transforms, roads);
            }
            try (var server = new JarFile(args[4])) {
                checkLocate(transforms, server);
            }
            if (args.length == 8) {
                try (var client = new JarFile(args[7])) {
                    checkFonts(transforms, client);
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
            for (int i = 5; i < Math.min(args.length, 7); i++) {
                try (var jar = new JarFile(args[i])) {
                    checkTravelAnchors(jar);
                }
            }
            runPredicate(p);
            System.out.println("PASS: real NeoForge coremods engine; Critters narrowed to ordinal 1; both Prestige redirects retained; "
                + (args.length == 8 ? 2 : 1) + " patched NeoForge travel anchor set(s); 16 predicate combinations and short-circuit order");
        }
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

    private static void checkRoads(List<ITransformer<?>> transforms, JarFile jar) throws IOException {
        String base = "io/github/profetgit/countryroads/";
        String gate = base + "plan/RoadGate";
        var context = read(jar, base + "gen/GenContext");
        apply(transforms, context);
        String params = "(Lnet/minecraft/server/level/ServerLevel;Lnet/minecraft/world/level/ChunkPos;";
        var begin = context.methods.stream().filter(m -> m.name.equals("begin") && m.desc.equals(params + ")V"))
            .findFirst().orElseThrow();
        var roadGate = read(jar, gate);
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
        check(calls.equals(List.of("masks", "deferred", "undefer")), "Road gate order: " + calls);
        System.out.println("Checked Country Roads deferred registration");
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
        // Prestige uses the first water call and the sole moveInFluid call. Critters keeps the second water call.
        check(anchors.equals(List.of(WATER_CALL, WATER_CALL, FLUID_CALL)),
            "Unexpected LivingEntity.travel anchors in " + jar.getName() + ": " + anchors);
        System.out.println("Checked travel anchors in " + jar.getName());
    }

    @SuppressWarnings("unchecked")
    private static void apply(List<ITransformer<?>> transforms, ClassNode node) {
        var transformer = (ITransformer<ClassNode>) transforms.stream().filter(t -> t.targets().stream()
            .anyMatch(target -> target.className().replace('.', '/').equals(node.name))).findFirst().orElseThrow();
        check(transformer.transform(node, null) == node, "Unexpected transformed node");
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

        // Run the real rewritten control flow with probe calls instead of game objects.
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
