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
            for (int part = 0; part < tracks.length; part++) {
                var track = tracks[part];
                int notes = 0;
                for (int i = 0; i < track.size(); i++) {
                    var event = track.get(i);
                    if (event.getMessage() instanceof ShortMessage m && m.getCommand() == ShortMessage.NOTE_ON && m.getData2() > 0) {
                        if (m.getChannel() != part || (notes == 0 && event.getTick() != 0)) {
                            throw new AssertionError("Unexpected channel or entrance in part " + part);
                        }
                        notes++;
                    }
                }
                if (notes != (part == 0 ? 96 : 185)) throw new AssertionError("Unexpected note count: " + notes);
            }
        }
        System.out.println("Checked the two parts of the 1857 carol");
    }
}
