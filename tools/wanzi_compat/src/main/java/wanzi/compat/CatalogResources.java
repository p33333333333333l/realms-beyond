package wanzi.compat;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.function.Predicate;
import java.util.stream.Stream;

import net.minecraft.resources.ResourceLocation;
import net.minecraft.server.packs.PackResources;
import net.minecraft.server.packs.resources.Resource;
import net.minecraft.server.packs.resources.ResourceManager;

/** Punchy retries the same directory listing for every missing alternate profile. */
public final class CatalogResources implements ResourceManager {
    private record Query(String path, Predicate<ResourceLocation> filter) {}

    private final ResourceManager source;
    private final Map<Query, Map<ResourceLocation, List<Resource>>> listings = new HashMap<>();

    private CatalogResources(ResourceManager source) {
        this.source = source;
    }

    // A new wrapper is local to one buildMixCatalog call, including on reload or failure.
    public static ResourceManager wrap(ResourceManager source) {
        return source == null ? null : new CatalogResources(source);
    }

    @Override
    public Map<ResourceLocation, List<Resource>> listResourceStacks(String path, Predicate<ResourceLocation> filter) {
        return listings.computeIfAbsent(new Query(path, filter), key -> source.listResourceStacks(path, filter));
    }

    @Override
    public Optional<Resource> getResource(ResourceLocation id) {
        return source.getResource(id);
    }

    @Override
    public List<Resource> getResourceStack(ResourceLocation id) {
        return source.getResourceStack(id);
    }

    @Override
    public Map<ResourceLocation, Resource> listResources(String path, Predicate<ResourceLocation> filter) {
        return source.listResources(path, filter);
    }

    @Override
    public Set<String> getNamespaces() {
        return source.getNamespaces();
    }

    @Override
    public Stream<PackResources> listPacks() {
        return source.listPacks();
    }
}
