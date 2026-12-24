package wanzi.compat;

import java.io.IOException;
import javax.sound.midi.InvalidMidiDataException;
import javax.sound.midi.MidiSystem;
import javax.sound.midi.ShortMessage;

public final class CarolScore {
    static final int LOOP = 640;
    private static final int[] SOLO = new int[LOOP];
    private static final boolean[][] ATTACK = new boolean[2][LOOP];

    static {
        try (var stream = CarolScore.class.getResourceAsStream("/data/wanzi_compat/melody/carol.mid")) {
            var score = MidiSystem.getSequence(stream);
            for (int part = 0; part < ATTACK.length; part++) {
                var track = score.getTracks()[part];
                for (int i = 0; i < track.size(); i++) {
                    var event = track.get(i);
                    if (event.getMessage() instanceof ShortMessage m && m.getCommand() == ShortMessage.NOTE_ON && m.getData2() > 0) {
                        int tick = Math.round(event.getTick() * LOOP / (float) score.getTickLength());
                        ATTACK[part][tick] = true;
                        if (part == 0) SOLO[tick] = m.getData1();
                    }
                }
            }
        } catch (IOException | InvalidMidiDataException e) {
            throw new ExceptionInInitializerError(e);
        }
    }

    static final class Solo {
        private int last = -1;

        int next(boolean nearby, int bandTick) {
            if (!nearby) {
                last = -1;
                return 0;
            }
            int tick = bandTick < 0 ? (last + 1) % LOOP : bandTick;
            int gap = last < 0 ? 1 : Math.floorMod(tick - last, LOOP);
            if (gap == 0 || gap >= LOOP - 3) return 0;
            last = tick;
            for (int i = 0; i < Math.min(gap, 4); i++) {
                int note = SOLO[Math.floorMod(tick - i, LOOP)];
                if (note != 0) return note;
            }
            return 0;
        }
    }

    public static float accent(int part, long time, float partialTick) {
        int tick = (int) (time / 50 % LOOP);
        int length = part == 0 ? 8 : 5;
        for (int age = 0; age < length; age++) {
            if (ATTACK[part][Math.floorMod(tick - age, LOOP)]) {
                return (float) Math.sin(Math.PI * (age + partialTick) / length);
            }
        }
        return 0;
    }
}
