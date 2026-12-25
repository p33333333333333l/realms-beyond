package wanzi.compat;

import java.util.Set;

public final class StationTitle {
    private static final String[] PREFIX = {"朝", "暮", "晴", "晓", "春", "秋", "清", "明", "青", "听", "远", "云", "白", "碧", "南", "北", "东", "西", "望", "落", "长", "新", "平", "静"};

    private static String places(String biome) {
        if (biome.contains("snow") || biome.contains("frozen") || biome.contains("ice_")) return "雪霜松峰岭原";
        if (biome.contains("river") || biome.contains("ocean") || biome.contains("beach")) return "江海潮湾洲浦";
        if (biome.contains("forest") || biome.contains("taiga") || biome.contains("wood")) return "松竹林溪泉枫";
        if (biome.contains("peak") || biome.contains("mountain") || biome.contains("hill")) return "峰岭山崖谷岩";
        if (biome.contains("desert") || biome.contains("badlands")) return "沙丘岩泉台峡";
        return "原野川溪桥田";
    }

    public static String pick(String biome, int seed, Set<String> taken) {
        String places = places(biome);
        int count = PREFIX.length * places.length();
        int start = Math.floorMod(seed, count);
        for (int i = 0; ; i++) {
            int index = (start + i) % count;
            String name = PREFIX[index % PREFIX.length] + places.charAt(index / PREFIX.length);
            String title = name + (i < count ? "" : "第" + (i / count + 1)) + "站";
            if (!taken.contains(title)) return title;
        }
    }
}
