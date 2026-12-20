package wanzi.compat;

import net.minecraft.locale.Language;

/** Translate literal client menu text before layout. Never change stored values. */
public final class MenuText {
    private MenuText() {}

    public static String option(String text) {
        return Language.getInstance().getOrDefault("wanzi.menu." + text, text);
    }

    public static String label(String text) {
        if (text == null || text.isEmpty()) return text;
        return Language.getInstance().getOrDefault("wanzi.profet." + text, text);
    }

    public static String[] styles(String[] names) {
        String[] translated = names.clone();
        for (int i = 0; i < translated.length; i++) translated[i] = label(names[i]);
        return translated;
    }

    public static String value(String text) {
        int range = text.indexOf(" to ");
        if (range >= 0) {
            String to = Language.getInstance().getOrDefault("wanzi.profet.to", " to ");
            return text.substring(0, range) + to + text.substring(range + 4);
        }
        int space = text.lastIndexOf(' ');
        if (space < 0) return label(text);
        String unit = Language.getInstance().getOrDefault("wanzi.profet." + text.substring(space + 1), text.substring(space));
        return text.substring(0, space) + unit;
    }
}
