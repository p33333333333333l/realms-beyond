package wanzi.compat;

import java.time.Duration;
import java.util.UUID;
import net.minecraft.core.HolderLookup;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.saveddata.SavedData;

public final class CampCooldowns extends SavedData {
    private static final long DAY = Duration.ofDays(1).toMillis();
    private static final Factory<CampCooldowns> FACTORY = new Factory<>(
            () -> new CampCooldowns(new CompoundTag()),
            (tag, registries) -> new CampCooldowns(tag.getCompound("owners")));
    private final CompoundTag owners;

    private CampCooldowns(CompoundTag owners) {
        this.owners = owners;
    }

    public static CampCooldowns get(ServerLevel level) {
        return level.getServer().overworld().getDataStorage().computeIfAbsent(FACTORY, "wanzi_camps");
    }

    // Server thread only. Reserve before clearing, even if the build is interrupted later.
    public long tryStart(UUID owner, long now) {
        String key = owner.toString();
        long remaining = owners.getLong(key) - now;
        if (remaining > 0) return remaining;
        owners.putLong(key, now + DAY);
        setDirty();
        return 0;
    }

    @Override
    public CompoundTag save(CompoundTag tag, HolderLookup.Provider registries) {
        tag.put("owners", owners.copy());
        return tag;
    }
}
