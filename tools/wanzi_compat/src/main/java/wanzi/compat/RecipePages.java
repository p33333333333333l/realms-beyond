package wanzi.compat;

import com.adeahejshshsh.boilingcauldron.recipe.BoboSoakRecipe;
import com.bmt.kaleidoscope_chinesefood.crafting.BaseProcessingRecipe;
import com.bmt.kaleidoscope_chinesefood.crafting.PickleJarRecipe;
import com.bmt.kaleidoscope_world_liquor.crafting.FreezerRecipe;
import com.farcr.nomansland.common.recipe.CauldronInteractionRecipe;
import com.simibubi.create.content.processing.recipe.ProcessingRecipe;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import me.shedaniel.math.Point;
import me.shedaniel.math.Rectangle;
import me.shedaniel.rei.api.client.gui.Renderer;
import me.shedaniel.rei.api.client.gui.widgets.Widget;
import me.shedaniel.rei.api.client.gui.widgets.Widgets;
import me.shedaniel.rei.api.client.plugins.REIClientPlugin;
import me.shedaniel.rei.api.client.registry.category.CategoryRegistry;
import me.shedaniel.rei.api.client.registry.display.DisplayCategory;
import me.shedaniel.rei.api.client.registry.display.DisplayRegistry;
import me.shedaniel.rei.api.common.category.CategoryIdentifier;
import me.shedaniel.rei.api.common.display.basic.BasicDisplay;
import me.shedaniel.rei.api.common.entry.EntryIngredient;
import me.shedaniel.rei.api.common.util.EntryIngredients;
import me.shedaniel.rei.api.common.util.EntryStacks;
import me.shedaniel.rei.forge.REIPluginClient;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.tags.ItemTags;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.armortrim.ArmorTrim;
import net.minecraft.world.item.armortrim.TrimMaterials;
import net.minecraft.world.item.armortrim.TrimPatterns;
import net.minecraft.world.item.crafting.RecipeHolder;
import net.minecraft.world.item.crafting.SmithingRecipe;
import net.minecraft.world.item.crafting.SmithingRecipeInput;
import org.violetmoon.quark.content.tools.recipe.SmithingRuneRecipe;

// REI invokes this plugin on the client only. Never add or replace recipes in the recipe manager.
@REIPluginClient
public final class RecipePages implements REIClientPlugin {
    private static Item item(String id) {
        return BuiltInRegistries.ITEM.get(ResourceLocation.parse(id));
    }

    private static Component text(String key, Object... args) {
        return Component.translatable("wanzi.rei." + key, args);
    }

    private enum Process implements DisplayCategory<Page> {
        FREEZER("kaleidoscope_world_liquor:freezer", "kaleidoscope_world_liquor:freezer"),
        FREEZING("kaleidoscope_chinesefood:freezer", "kaleidoscope_chinesefood:freezing"),
        CHILLING("kaleidoscope_chinesefood:freezer", "kaleidoscope_chinesefood:refrigerating",
                "kaleidoscope_chinesefood:refrigerating_brew_level"),
        PICKLE("kaleidoscope_chinesefood:pickle_jar", "kaleidoscope_chinesefood:pickle_jar"),
        SOAK("boiling-cauldron:bobo_chicken_pot", "boiling-cauldron:bobo_soak"),
        BARREL("kaleidoscope_adventurer:cocktail_barrel", "kaleidoscope_adventurer:cocktail_barrel"),
        GARNISH("kaleidoscope_tavern:signature_cocktail", "kaleidoscope_lib:cocktail_garnishing"),
        STAR("kaleidoscope_nether:star_dust", "kaleidoscope_nether:star_dust"),
        CAULDRON("minecraft:cauldron", "nomansland:cauldron_interaction"),
        CHANNELING("create:encased_fan", "create_aquatic_ambitions:channeling"),
        ENDING("create:encased_fan", "create_dragons_plus:ending"),
        FAN_FREEZING("create:encased_fan", "create_dragons_plus:freezing"),
        ARCHEOLOGY("archeological:archeology_table", "archeological:archeology_table_jei"),
        MIXED("minecraft:crafting_table", "quark:mixed_exclusion"),
        ELYTRA("minecraft:crafting_table", "quark:elytra_duplication"),
        RUNE("minecraft:smithing_table", "quark:smithing_rune"),
        TRIM("minecraft:smithing_table", "glow_up:glow_trim_smithing", "glow_up:echo_trim_smithing");

        final String key = name().toLowerCase(java.util.Locale.ROOT);
        final CategoryIdentifier<Page> id = CategoryIdentifier.of("wanzi_compat", key);
        final Item station;
        final List<ResourceLocation> serializers;

        Process(String station, String... serializers) {
            this.station = item(station);
            this.serializers = java.util.Arrays.stream(serializers).map(ResourceLocation::parse).toList();
        }

        @Override public CategoryIdentifier<Page> getCategoryIdentifier() { return id; }
        @Override public Component getTitle() { return text(key); }
        @Override public Renderer getIcon() { return EntryStacks.of(station); }
        @Override public int getDisplayHeight() { return this == MIXED ? 84 : 68; }
        @Override public int getDisplayWidth(Page page) { return 158; }

        @Override
        public List<Widget> setupDisplay(Page page, Rectangle bounds) {
            List<Widget> widgets = new ArrayList<>();
            widgets.add(Widgets.createRecipeBase(bounds));
            int x = bounds.getCenterX(), y = bounds.getCenterY() - 15;
            int cols = Math.clamp(page.getInputEntries().size(), 1, 3);
            int rows = (page.getInputEntries().size() + cols - 1) / cols;
            for (int i = 0; i < page.getInputEntries().size(); i++) {
                var slot = new Point(x - 40 - 9 * cols + 18 * (i % cols), y - 9 * (rows - 1) + 18 * (i / cols));
                widgets.add(Widgets.createSlot(slot).entries(page.getInputEntries().get(i)).markInput());
            }
            widgets.add(Widgets.createArrow(new Point(x - 8, y)));
            for (int i = 0; i < page.getOutputEntries().size(); i++) {
                int left = x + 38 + 25 * i - 12 * (page.getOutputEntries().size() - 1);
                widgets.add(Widgets.createSlot(new Point(left, y)).entries(page.getOutputEntries().get(i)).markOutput());
                if (page.chances.size() > i && page.chances.get(i) < 100) {
                    widgets.add(label(left + 8, y + 19, Component.literal(page.chances.get(i) + "%")));
                }
            }
            widgets.add(label(x, bounds.getMaxY() - 13, page.note));
            return widgets;
        }

        private Widget label(int x, int y, Component text) {
            return Widgets.createLabel(new Point(x, y), text).centered().shadow(false).color(0x404040, 0xeeeeee);
        }
    }

    @Override
    public void registerCategories(CategoryRegistry registry) {
        for (Process process : Process.values()) {
            registry.add(process);
            if (process != Process.GARNISH && process != Process.STAR) {
                registry.addWorkstations(process.id, EntryStacks.of(process.station));
            }
        }
    }

    @Override
    public void registerDisplays(DisplayRegistry registry) {
        // Several mods don't register a RecipeType. Match by serializer, not by type or output item.
        var processes = new java.util.HashMap<Object, Process>();
        for (Process process : Process.values()) {
            for (var id : process.serializers) {
                BuiltInRegistries.RECIPE_SERIALIZER.getOptional(id).ifPresent(s -> processes.put(s, process));
            }
        }
        registry.registerFiller(RecipeHolder.class, h -> processes.containsKey(h.value().getSerializer()),
                h -> new Page(h, processes.get(h.value().getSerializer())));
    }

    private static final class Page extends BasicDisplay {
        final Process process;
        final List<Integer> chances = new ArrayList<>();
        Component note;

        @Override public CategoryIdentifier<Page> getCategoryIdentifier() { return process.id; }

        Page(RecipeHolder<?> holder, Process process) {
            super(new ArrayList<>(), new ArrayList<>(), Optional.of(holder.id()));
            this.process = process;
            var recipe = holder.value();
            note = text(process.key + ".hint");
            for (var ingredient : recipe.getIngredients()) {
                if (!ingredient.isEmpty()) inputs.add(EntryIngredients.ofIngredient(ingredient));
            }
            switch (process) {
                case CHANNELING, ENDING, FAN_FREEZING -> {
                    for (var roll : ((ProcessingRecipe<?, ?>) recipe).getRollableResults()) {
                        outputs.add(EntryIngredients.of(roll.getStack()));
                        chances.add(Math.round(roll.getChance() * 100));
                    }
                }
                case FREEZER -> {
                    var freezer = (FreezerRecipe) recipe;
                    var fluid = freezer.getInputFluid();
                    inputs.addFirst(EntryIngredients.of(fluid.getFluid(), fluid.getAmount()));
                    boolean carrier = !freezer.getCarrier().isEmpty();
                    if (carrier) inputs.add(EntryIngredients.ofIngredient(freezer.getCarrier()));
                    note = text(carrier ? "freezer.serve" : "freezer.hint", freezer.getCraftTime() / 20);
                }
                case FREEZING, CHILLING -> note = text("fridge.hint", ((BaseProcessingRecipe) recipe).calculateProcessingTime(1) / 20);
                case PICKLE -> note = text("pickle.hint", ((PickleJarRecipe) recipe).getFermentTime() / 20);
                case SOAK -> {
                    var soak = (BoboSoakRecipe) recipe;
                    inputs.add(EntryIngredients.ofItemStacks(BuiltInRegistries.ITEM.stream()
                            .filter(i -> i.components().has(DataComponents.FOOD)).map(ItemStack::new).toList()));
                    note = text("soak.hint", soak.getSoakTime() / 20, soak.getUses());
                }
                case STAR -> inputs.add(EntryIngredients.of(process.station));
                case CAULDRON -> {
                    var cauldron = (CauldronInteractionRecipe) recipe;
                    inputs.add(EntryIngredients.ofIngredient(cauldron.inputItem()));
                    String block = BuiltInRegistries.BLOCK.getKey(cauldron.inputCauldron()).getPath();
                    note = text(block, cauldron.levelCost());
                }
                case MIXED -> {
                    // Quark exposes placeholders instead of the material tag; the centre must stay empty.
                    var tag = switch (holder.id().getPath()) {
                        case "building/crafting/chests/mixed_chest" -> ItemTags.PLANKS;
                        case "building/crafting/chests/mixed_chest_wood" -> ItemTags.LOGS;
                        case "building/crafting/furnaces/mixed_furnace" -> ItemTags.STONE_CRAFTING_MATERIALS;
                        default -> null;
                    };
                    if (tag == null) break;
                    inputs.clear();
                    var choices = EntryIngredients.ofItemTag(tag);
                    // All slots cycle together. Offset alternate slots to show a valid mix.
                    var alternate = new ArrayList<>(choices);
                    java.util.Collections.rotate(alternate, 1);
                    var offset = alternate.stream().collect(EntryIngredient.collector());
                    for (int i = 0; i < 9; i++) {
                        inputs.add(i == 4 ? EntryIngredient.empty() : i % 2 == 0 ? choices : offset);
                    }
                }
                case RUNE -> {
                    var rune = (SmithingRuneRecipe) recipe;
                    inputs.add(EntryIngredients.of(item("quark:smithing_template_rune")));
                    // Quark's example result is an iron chestplate. Keep both sides of the preview consistent.
                    var base = SmithingRuneRecipe.makeEnchantedDisplayItem(new ItemStack(Items.IRON_CHESTPLATE));
                    inputs.add(EntryIngredients.of(base));
                    if (!rune.addition.isEmpty()) inputs.add(EntryIngredients.ofIngredient(rune.addition));
                    else note = text("rune.blank");
                }
                case TRIM -> {
                    var recipeTrim = (SmithingRecipe) recipe;
                    var template = new ItemStack(item("glow_up:glow_trim_template"));
                    var base = new ItemStack(Items.IRON_CHESTPLATE);
                    var access = registryAccess();
                    base.set(DataComponents.TRIM, new ArmorTrim(access.holderOrThrow(TrimMaterials.GOLD),
                            access.holderOrThrow(TrimPatterns.SENTRY)));
                    var addition = new ItemStack(recipeTrim.isAdditionIngredient(new ItemStack(Items.ECHO_SHARD))
                            ? Items.ECHO_SHARD : Items.GLOW_INK_SAC);
                    inputs.add(EntryIngredients.of(template));
                    inputs.add(EntryIngredients.of(base));
                    inputs.add(EntryIngredients.of(addition));
                    outputs.add(EntryIngredients.of(recipeTrim.assemble(new SmithingRecipeInput(template, base, addition), access)));
                }
                default -> { /* Standard inputs and result, with a process-specific instruction. */ }
            }
            if (outputs.isEmpty()) outputs.add(EntryIngredients.of(recipe.getResultItem(registryAccess())));
        }
    }
}
