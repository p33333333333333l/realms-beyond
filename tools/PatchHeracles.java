import java.nio.file.*;
import java.security.MessageDigest;
import java.util.HexFormat;
import java.util.zip.*;
import org.objectweb.asm.*;
import static org.objectweb.asm.Opcodes.*;

// Apply Heracles 0f71ee80 to the NeoForge 2.0.3 client only.
class PatchHeracles extends ClassVisitor {
    static final String ORIGINAL = "2b720c56b0628caf9de4a094a9b930124700fa9174c3b441c06df9f1eee08c6b";
    static final String TARGET = "earth/terrarium/heracles/forge/HeraclesNeoForgeClient.class";
    int matches;

    PatchHeracles(ClassWriter writer) { super(ASM9, writer); }

    @Override public MethodVisitor visitMethod(int access, String name, String desc, String sig, String[] errors) {
        var method = super.visitMethod(access, name, desc, sig, errors);
        if (!name.equals("onClientSetup")) return method;
        return new MethodVisitor(ASM9, method) {
            @Override public void visitFieldInsn(int op, String owner, String name, String desc) {
                if (op == GETSTATIC && owner.equals("net/neoforged/neoforge/common/NeoForge") && name.equals("EVENT_BUS")) {
                    super.visitMethodInsn(INVOKESTATIC, "earth/terrarium/heracles/client/HeraclesClient", "init", "()V", false);
                    matches++;
                }
                super.visitFieldInsn(op, owner, name, desc);
            }
        };
    }

    public static void main(String[] args) throws Exception {
        var path = Path.of(args[0]);
        if (!HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(Files.readAllBytes(path))).equals(ORIGINAL))
            throw new IllegalArgumentException("Expected official Heracles 2.0.3 NeoForge");
        try (var in = new ZipInputStream(Files.newInputStream(path));
             var out = new ZipOutputStream(Files.newOutputStream(Path.of(args[1]), StandardOpenOption.CREATE_NEW))) {
            int patched = 0;
            for (ZipEntry entry; (entry = in.getNextEntry()) != null;) {
                out.putNextEntry(new ZipEntry(entry.getName()));
                if (entry.getName().equals(TARGET)) {
                    var reader = new ClassReader(in.readAllBytes());
                    var writer = new ClassWriter(reader, 0);
                    var patch = new PatchHeracles(writer);
                    reader.accept(patch, 0);
                    patched += patch.matches;
                    out.write(writer.toByteArray());
                } else in.transferTo(out);
                out.closeEntry();
            }
            if (patched != 1) throw new IllegalStateException("Expected exactly one Heracles client event hook");
        }
    }
}
