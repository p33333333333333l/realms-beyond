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
                if (solo.next(true, -1) != voice[tick % 640]) throw new AssertionError("Solo drifted at " + tick);
            }
            for (int i = 0; i < 1280; i++) {
                int tick = (i + 135) % 640;
                if (solo.next(true, tick) != voice[tick]) throw new AssertionError("Music box muted or off beat at " + tick);
                if (solo.next(true, tick) != 0) throw new AssertionError("Duplicate bell on the same beat");
            }
            if (solo.next(true, -1) != voice[135]) throw new AssertionError("Solo restarted after leaving band");
            if (solo.next(false, -1) != 0 || solo.next(true, -1) != voice[0]) {
                throw new AssertionError("Solo must restart when the listener returns");
            }
            solo.next(true, 498);
            if (solo.next(true, 502) != voice[500] || solo.next(true, 500) != 0 || solo.next(true, 502) != 0) {
                throw new AssertionError("Lost or repeated bell after a short clock correction");
            }
            solo.next(true, 638);
            if (solo.next(true, 1) != voice[0]) throw new AssertionError("Lost downbeat at loop boundary");
            if (voice[635] != 0 || CarolScore.accent(0, 31750, .5f) != 0) throw new AssertionError("Missing rest");
        }
        System.out.println("Checked the duet, music box loop and both animation tracks");
    }
}
