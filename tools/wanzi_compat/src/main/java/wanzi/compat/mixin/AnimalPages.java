package wanzi.compat.mixin;

import com.google.gson.JsonParser;
import com.mojang.serialization.JsonOps;
import java.io.IOException;
import java.nio.file.Files;
import java.util.ArrayList;
import java.util.List;
import me.shedaniel.rei.api.common.display.basic.BasicDisplay;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.world.item.crafting.Recipe;
import net.minecraft.world.item.crafting.RecipeHolder;
import net.minecraft.world.item.crafting.RecipeInput;
import net.minecraft.world.item.crafting.RecipeManager;
import net.minecraft.world.item.crafting.RecipeType;
import net.neoforged.fml.ModList;
import net.neoforged.neoforge.common.conditions.ConditionalOps;
import net.neoforged.neoforge.common.conditions.ICondition;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Redirect;

// JEB is client-only. In multiplayer its REI plugin sees no animal data in the server recipe list.
@Mixin(targets = "com.christofmeg.justenoughbreeding.rei.REIUtils", remap = false)
class AnimalPages {
    @Redirect(method = "registerRecipes", require = 6, at = @At(value = "INVOKE",
            target = "Lnet/minecraft/world/item/crafting/RecipeManager;getAllRecipesFor(Lnet/minecraft/world/item/crafting/RecipeType;)Ljava/util/List;"))
    private static <I extends RecipeInput, T extends Recipe<I>> List<?> wanzi$animalPages(RecipeManager manager, RecipeType<T> type) {
        var synced = manager.getAllRecipesFor(type);
        String mod = "justenoughbreeding";
        var key = BuiltInRegistries.RECIPE_TYPE.getKey(type);
        if (!synced.isEmpty() || key == null || !mod.equals(key.getNamespace())
                || manager.getRecipeIds().anyMatch(id -> mod.equals(id.getNamespace()))) return synced;

        // Read only this category from the installed JAR. Never add recipes to the live manager.
        var mods = ModList.get();
        var root = mods.getModFileById(mod).getFile().findResource("data", mod, "recipe", key.getPath());
        var ops = new ConditionalOps<>(BasicDisplay.registryAccess().createSerializationContext(JsonOps.INSTANCE), ICondition.IContext.EMPTY);
        var pages = new ArrayList<RecipeHolder<?>>();
        try (var files = Files.walk(root, 2)) {
            for (var file : files.filter(p -> p.toString().endsWith(".json")).toList()) {
                String source = file.getParent().getFileName().toString();
                if (!mods.isLoaded(source)) continue;
                String name = file.getFileName().toString();
                var id = ResourceLocation.fromNamespaceAndPath(mod, key.getPath() + "/" + source + "/" + name.substring(0, name.length() - 5));
                try (var reader = Files.newBufferedReader(file)) {
                    Recipe.CONDITIONAL_CODEC.parse(ops, JsonParser.parseReader(reader)).getOrThrow()
                            .filter(data -> data.carrier().getType() == type)
                            .ifPresent(data -> pages.add(new RecipeHolder<>(id, data.carrier())));
                } catch (IOException | RuntimeException ex) {
                    System.getLogger("wanzi_compat").log(System.Logger.Level.WARNING, "Cannot read animal page " + id, ex);
                }
            }
        } catch (IOException ex) {
            System.getLogger("wanzi_compat").log(System.Logger.Level.WARNING, "Cannot read animal pages for " + key, ex);
        }
        return pages;
    }
}
