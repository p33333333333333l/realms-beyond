package wanzi.compat;

import javax.sound.midi.MidiSystem;
import javax.sound.midi.ShortMessage;

public class CarolScoreTest {
    public static void main(String[] args) throws Exception {
        try (var stream = CarolScoreTest.class.getResourceAsStream("/data/wanzi_compat/melody/carol.mid")) {
            if (stream == null) throw new AssertionError("Missing bundled carol");
            var score = MidiSystem.getSequence(stream);
            var tracks = score.getTracks();
            if (tracks.length != 2 || score.getMicrosecondLength() != 32_000_000) {
                throw new AssertionError("Expected a 32-second duet");
            }
            var voice = new int[640];
            for (int part = 0; part < tracks.length; part++) {
                var track = tracks[part];
                int notes = 0;
                for (int i = 0; i < track.size(); i++) {
                    var event = track.get(i);
                    if (event.getMessage() instanceof ShortMessage m && m.getCommand() == ShortMessage.NOTE_ON && m.getData2() > 0) {
                        if (m.getChannel() != part || (notes == 0 && event.getTick() != 0)) {
                            throw new AssertionError("Unexpected channel or entrance in part " + part);
                        }
                        int tick = (int) Math.round(event.getTick() * 10.0 / score.getResolution());
                        if (part == 0) voice[tick] = m.getData1();
                        if (CarolScore.accent(part, tick * 50L, .5f) <= 0) {
                            throw new AssertionError("Missing motion for part " + part + " at " + tick);
                        }
                        notes++;
                    }
                }
                if (notes != (part == 0 ? 96 : 185)) throw new AssertionError("Unexpected note count: " + notes);
            }
            var solo = new CarolScore.Solo();
            for (int tick = 0; tick < 1280; tick++) {
                if (solo.next(true, false) != voice[tick % 640]) throw new AssertionError("Solo drifted at " + tick);
            }
            if (solo.next(true, true) != 0) throw new AssertionError("Solo overlapped the band");
            for (int tick = 0; tick < 9; tick++) {
                if (solo.next(true, false) != 0) throw new AssertionError("Solo started over the final band note");
            }
            if (solo.next(true, false) != voice[0] || solo.next(false, false) != 0 || solo.next(true, false) != voice[0]) {
                throw new AssertionError("Solo must restart after the band stops or the listener returns");
            }
            if (voice[635] != 0 || CarolScore.accent(0, 31750, .5f) != 0) throw new AssertionError("Missing rest");
        }
        System.out.println("Checked the duet, music box loop and both animation tracks");
    }
}
