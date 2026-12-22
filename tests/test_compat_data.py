"""Static contracts for data overrides (no game or JARs needed)."""

import json
from pathlib import Path
import unittest


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "overrides/server/kubejs/data"
CONDITIONS = "neoforge:conditions"


def item(item_id):
    return {"item": item_id}


def item_exists(item_id):
    return {"type": "neoforge:item_exists", "item": item_id}


def loot_item(item_id):
    return {"type": "minecraft:item", "name": item_id}


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"Duplicate JSON key: {key}")
        result[key] = value
    return result


class CompatDataTests(unittest.TestCase):
    def load(self, kind, resource_id):
        namespace, path = resource_id.split(":", 1)
        with (DATA / namespace / kind / f"{path}.json").open(encoding="utf-8") as stream:
            return json.load(stream, object_pairs_hook=unique_keys)

    def test_ooze_uses_tool_fortune_not_attacker(self):
        pool, = self.load("loot_table", "slimebiome:blocks/ooze")["pools"]
        self.assertEqual(pool["entries"], [loot_item("minecraft:slime_ball")])
        self.assertEqual(pool["conditions"], [{
            "condition": "minecraft:table_bonus", "enchantment": "minecraft:fortune", "chances": [0.3, 1.0],
        }])
        self.assertEqual(pool["functions"], [{
            "function": "minecraft:apply_bonus", "enchantment": "minecraft:fortune",
            "formula": "minecraft:uniform_bonus_count", "parameters": {"bonusMultiplier": 1},
        }])

    def test_legacy_materials_convert_only_to_the_canonical_items(self):
        flour, dough = "kaleidoscope_cookery:flour", "kaleidoscope_cookery:raw_dough"
        # Better Loot generates recipes and loot from this same pool on reload.
        pool = self.load("better_loot_zibura/item_unifications", "better_loot_zibura:convertible/flour")
        self.assertEqual(pool, {"replace": True, "values": [flour]})
        prefix = "better_loot_zibura:convertible/flour_from_"
        for name in ("kaleidoscope_cookery_flour_to_create_wheat_flour", "create_wheat_flour_to_kaleidoscope_cookery_flour"):
            self.assertEqual(self.load("recipe", prefix + name), {CONDITIONS: [{"type": "neoforge:false"}]})
        # Create excludes IDs ending in _manual_only from its automatic processing pages.
        for name, source, target, tags in (
            ("wanzi:unify/flour_manual_only", "create:wheat_flour", flour,
             ("flours", "flours/wheat")),
            ("wanzi:unify/dough_manual_only", "create:dough", dough, ("foods/dough", "foods/dough/wheat")),
            ("wanzi:unify/copper_nugget_manual_only", "turnkey_factory:copper_nugget", "create:copper_nugget",
             ("nuggets", "nuggets/copper")),
        ):
            recipe = self.load("recipe", name)
            self.assertEqual(recipe["type"], "minecraft:crafting_shapeless")
            self.assertEqual(recipe["ingredients"], [item(source)])
            self.assertEqual(recipe["result"], {"id": target})
            for tag in tags:
                self.assertEqual(self.load("tags/item", f"c:{tag}"), {"remove": [source], "values": [target]})

    def test_mechanical_processing_preserves_yield_and_cost(self):
        flour, dough = "kaleidoscope_cookery:flour", "kaleidoscope_cookery:raw_dough"
        milling = self.load("recipe", "create:milling/wheat")
        self.assertEqual(milling["ingredients"], [item("minecraft:wheat")])
        self.assertEqual(milling["processing_time"], 150)
        self.assertEqual(milling["results"], [
            {"id": flour}, {"id": flour, "chance": 0.25, "count": 2},
            {"id": "minecraft:wheat_seeds", "chance": 0.25},
        ])
        water = {"type": "neoforge:single", "amount": 1000, "fluid": "minecraft:water"}
        for path, fluids in (("splashing/wheat_flour", []), ("mixing/dough_by_mixing", [water])):
            recipe = self.load("recipe", f"create:{path}")
            self.assertEqual(recipe["ingredients"], [{"tag": "c:flours/wheat"}, *fluids])
            self.assertEqual(recipe["results"], [{"id": dough}])
        paste = self.load("recipe", "create_factory:cake_paste")
        self.assertEqual(paste["heat_requirement"], "heated")
        self.assertCountEqual(paste["ingredients"], [item("minecraft:sugar"), item(dough), item("minecraft:egg"),
                                                    {"type": "neoforge:tag", "tag": "c:milk", "amount": 250}])
        self.assertEqual(paste["results"], [{"id": "create_factory:cake_paste", "count": 2}])
        for path in ("smelting/bread", "smoking/bread", "campfire_cooking/bread", "crafting/appliances/slime_ball"):
            entry = self.load("advancement", f"create:recipes/misc/{path}")
            self.assertEqual(entry["criteria"]["has_item"]["conditions"]["items"], [{"items": dough}])
            self.assertEqual(entry["rewards"], {"recipes": [f"create:{path}"]})

    def test_disenchanting_table_recipe_unlock_is_silent(self):
        entry = self.load("advancement", "wanzi:recipes/disenchanting_table")
        self.assertNotIn("display", entry)
        self.assertEqual(entry["parent"], "minecraft:recipes/root")
        self.assertEqual(list(entry["criteria"].values()), [{
            "trigger": "minecraft:inventory_changed", "conditions": {"items": [{"items": "minecraft:obsidian"}]}
        }])
        self.assertEqual(entry["rewards"], {"recipes": ["disenchanting_table:disenchanting_table"]})

    def test_only_cookery_unlocks_bucket_kneading(self):
        # Create also derives an automatic mixing display from each bucket recipe.
        disabled = {CONDITIONS: [{"type": "neoforge:false"}]}
        self.assertEqual(self.load("recipe", "create:crafting/appliances/dough"), disabled)
        self.assertEqual(self.load("advancement", "create:recipes/misc/crafting/appliances/dough"), disabled)
        entry = self.load("advancement", "minecraft:recipes/food/flour_from_1_wheat")
        self.assertEqual(entry["criteria"]["has_wheat"]["conditions"]["items"], [
            {"items": ["minecraft:wheat", "kaleidoscope_cookery:flour"]}
        ])
        self.assertEqual(entry["requirements"], [["has_wheat", "has_the_recipe"]])
        self.assertEqual(entry["rewards"], {"recipes": ["minecraft:flour_from_1_wheat"]})

    def test_backrooms_random_loot_is_limited_to_supplies(self):
        # Extractrooms scans the full registry if both whitelists are empty.
        pool = self.load("tags/item", "extractrooms:chest_whitelist")
        self.assertTrue(pool["replace"])
        supplies = ("bread apple baked_potato dried_kelp cookie carrot torch candle charcoal stick "
                    "string paper ink_sac leather glass_bottle flint iron_nugget brick ladder "
                    "oak_planks cobblestone white_wool glass").split()
        tape = {"id": "extractrooms:blue_painters_tape_strip", "required": False}
        self.assertCountEqual(pool["values"], [f"minecraft:{name}" for name in supplies] + [tape])
        excluded = self.load("tags/item", "extractrooms:chest_no_random_enchantments")
        self.assertIn("#extractrooms:chest_whitelist", excluded["values"])
        rewards = self.load("tags/item", "wanzi:backrooms_rewards")
        self.assertTrue(rewards["replace"])
        self.assertCountEqual(rewards["values"], [
            "#extractrooms:chest_whitelist", "#extractrooms:chest_hazmat_rewards",
            "#wanzi:backrooms_drawer", "#wanzi:backrooms_pantry",
            "#wanzi:backrooms_keepsakes",
            "#wanzi:backrooms_garden", "#wanzi:backrooms_materials",
            "extractrooms:almond_water", "extractrooms:temporal_compass",
        ])

    def test_backrooms_specials_are_curated_per_container(self):
        for group, items in {
            "drawer": [
                "create:clipboard", "quark:abacus", "quark:paper_wall_sakura",
                "kaleidoscope_tavern:chalkboard", "kaleidoscope_tavern:base_sandwich_board",
                "chimes:bamboo_chimes", "chimes:glass_bells",
                "create:crafting_blueprint", "create:empty_schematic", "create:wooden_bracket",
                "create_things_and_misc:magnifying_glass", "quark:seed_pouch", "quark:trowel",
                "quark:rope", "quark:glass_item_frame", "quark:paper_lantern_sakura",
                "nomansland:bandage", "nomansland:sconce_torch", "livingwind:wind_vane",
                "livingwind:anemometer", "spawn:casting_net", "kaleidoscope_tavern:stepladder",
                "chimes:copper_chimes",
                "livingwind:wind_compass", "create:sand_paper",
                "nomansland:antidote_bandage", "nomansland:medicinal_bandage", "crittersandcompanions:silk_lead",
                "kaleidoscope_tavern:empty_bottle", "kaleidoscope_tavern:shaker", "spawn:clam_case_white",
                "quark:moss_paste", "chimes:iron_chimes", "create_things_and_misc:empty_card",
                "kaleidoscope_tavern:catnip_incense",
            ],
            "pantry": [
                "spawn:date_cookie", "spawn:tuna_sandwich", "nomansland:pancake",
                "create_factory:waffle", "quark:bamboo_mat",
                "create:yellow_seat", "create:red_table_cloth",
                "create:sweet_roll", "nomansland:sweet_tart", "spawn:roasted_sunflower_seeds",
                "spawn:clam_chowder", "kaleidoscope_tavern:blue_sofa", "kaleidoscope_tavern:white_bar_stool",
                "kaleidoscope_tavern:table", "kaleidoscope_tavern:empty_glassware",
                "kaleidoscope_tavern:glassware_holder", "kaleidoscope_tavern:string_lights_colorless",
                "kaleidoscope_tavern:tilted_rack", "nomansland:straw_bed", "quark:feeding_trough",
                "quark:oak_leaf_carpet", "quark:stone_lamp", "create:oak_window",
                "kaleidoscope_tavern:pressing_tub", "kaleidoscope_tavern:barrel", "kaleidoscope_tavern:bar_counter",
                "kaleidoscope_tavern:bar_cabinet", "kaleidoscope_tavern:cellar_cabinet", "kaleidoscope_tavern:holder",
                "kaleidoscope_tavern:trellis", "livingwind:windmill", "quark:white_stool",
                "quark:crate", "create:framed_glass_door",
                "quark:hollow_oak_log", "quark:grate", "spawn:octoduct",
                "nomansland:wooden_scaffolding",
            ],
            "keepsakes": [
                "livingwind:kite", "livingwind:balloon", "livingwind:pinwheel", "livingwind:flag",
                "immersive_melodies:flute", "immersive_melodies:triangle", "immersive_melodies:lute",
                "immersive_melodies:tiny_drum", "immersive_melodies:vielle", "immersive_melodies:trumpet",
                "nightlights:frog_green", "nightlights:mushroom_red", "nightlights:octopus_pink",
                "nightlights:fairy_lights_default", "nightlights:hanging_lights_default", "spawn:hamster_wheel",
                "immersive_melodies:piano", "immersive_melodies:bagpipe", "immersive_melodies:handpan",
                "immersive_melodies:didgeridoo", "winteroverhaul:top_hat", "winteroverhaul:red_scarf",
                "kaleidoscope_tavern:great_wave_painting", "kaleidoscope_tavern:rabbit_painting",
                "kaleidoscope_tavern:mondrian_painting", "kaleidoscope_tavern:sakura_incense",
                "kaleidoscope_tavern:snow_incense", "chimes:amethyst_chimes",
            ],
            "garden": [
                "nomansland:seashells", "nomansland:pebbles", "nomansland:clover_patch",
                "nomansland:reeds", "nomansland:cattail", "nomansland:rose_vines",
                "nomansland:ground_ivy", "nomansland:beard_moss", "nomansland:lavender_bush",
                "nomansland:blue_lupine", "nomansland:yellow_flowerbed", "nomansland:autumn_crocus",
                "nomansland:succulent", "nomansland:short_beachgrass", "nomansland:oat_grass",
                "quark:oak_hedge", "quark:flowering_azalea_leaf_carpet", "quark:glow_shroom",
                "creeperoverhaul:tiny_cactus",
                "spawn:tropical_wildflowers", "spawn:broad_grass", "nomansland:dried_grass",
            ],
            "materials": [
                "quark:paper_wall", "quark:mud_brick_lattice", "quark:carved_mud_bricks",
                "quark:bamboo_mat_carpet", "quark:oak_post", "quark:spruce_ladder",
                "quark:vertical_oak_planks", "quark:oak_vertical_slab", "quark:dirty_glass",
                "create:framed_glass", "create:spruce_window_pane", "create:small_andesite_bricks",
                "create:layered_granite", "create:cut_limestone", "create:cut_dripstone",
                "nomansland:earthen_tiles", "nomansland:coarse_bricks", "nomansland:wooden_platform",
                "nomansland:thatch", "quark:shingles", "stoneworks:granite_pavers",
                "stoneworks:andesite_plates", "stoneworks:stone_tiles", "stoneworks:mossy_cobbled_diorite",
                "stoneworks:sandstone_bricks", "stoneworks:cobbled_tuff", "quark:cobblestone_bricks",
                "nomansland:polished_stone",
            ],
        }.items():
            tag = self.load("tags/item", f"wanzi:backrooms_{group}")
            self.assertTrue(tag["replace"])
            self.assertCountEqual(tag["values"], items)

    def test_backrooms_specials_use_existing_rolls_after_survival_rewards(self):
        for container, limits, group, chances, bundle, counts in (
            ("filing_cabinet", (3, 6), "drawer", [1, 0.65, 0.65], "garden", (2, 4)),
            ("lobby_chest", (7, 15), "pantry", [1, 1, 1, 0.8, 0.75], "materials", (4, 8)),
        ):
            name = f"extractrooms:base_{container}"
            pool = self.load("extractrooms_loot_pool", name)
            self.assertEqual(pool["container_type"], name)
            self.assertEqual(pool["mode"], "replace")
            self.assertEqual((pool["min_rolls"], pool["max_rolls"]), limits)
            self.assertFalse(pool["allow_duplicates"])
            self.assertEqual(pool["entries"], [
                {"tag": "#extractrooms:chest_whitelist", "weight": 4, "max_count": 7},
                {"tag": f"#wanzi:backrooms_{group}", "weight": 3},
                {"tag": f"#wanzi:backrooms_{bundle}", "weight": 3,
                 "min_count": counts[0], "max_count": counts[1]},
            ])
            bonus = pool["bonus_entries"]
            self.assertTrue(all(entry["consumes_roll"] for entry in bonus))
            for entry, state in zip(bonus[:2], ["missing", "lost"]):
                self.assertEqual(entry["item"], "extractrooms:temporal_compass")
                self.assertEqual(entry["conditions"], [
                    "extractrooms:timed_mode", f"extractrooms:player_{state}_temporal_compass",
                ])
            self.assertEqual(bonus[2]["item"], "extractrooms:almond_water")
            self.assertEqual(bonus[3]["tag"], "#extractrooms:chest_hazmat_rewards")
            self.assertEqual([e.get("chance", 1) for e in bonus], [1, 0.6, 0.1, 0.05] + chances)
            tags = [f"#wanzi:backrooms_{group}"] * len(chances)
            tags[-2] = "#wanzi:backrooms_keepsakes"
            self.assertEqual([entry["tag"] for entry in bonus[4:]], tags)
            for entry in bonus[4:]:
                self.assertEqual(entry.get("min_count", 1), 1)
                self.assertEqual(entry.get("max_count", 1), 1)

    def test_hopo_mineshaft_loot_targets_are_unique_and_keep_original_limits(self):
        seen = set()
        double_rolls = {"minecart/connector", "base/armor", "base/tools", "base/weapons", "base/food"}
        prefix = "hopo:chests/mineshaft/"
        for group, limit, count in (("easy", 10, 17), ("medium", 6, 4), ("village", 8, 25)):
            rule = self.load("loot", f"lootintegrations:loot_hopo_{group}")
            self.assertEqual(rule["loot_table"], f"lootintegrations:chests/{group}")
            self.assertEqual(rule["max_result_itemcount"], limit)
            targets = rule["integrated_loot_tables"]
            self.assertEqual(len(targets), count)
            if group == "village":
                self.assertEqual(targets.pop("hopo:chests/food"), 2)
            for target, amount in targets.items():
                self.assertTrue(target.startswith(prefix), target)
                self.assertNotIn("/villager_", target)
                self.assertNotIn(target, seen)
                seen.add(target)
                self.assertEqual(amount, 2 if target.removeprefix(prefix) in double_rolls else 1, target)

    def test_nomansland_keeps_valid_fish_and_create_filling(self):
        fish = self.load("tags/entity_type", "c:fishes")
        self.assertTrue(fish["replace"])
        self.assertCountEqual(fish["values"], [
            "minecraft:cod", "minecraft:salmon", "minecraft:pufferfish", "minecraft:tropical_fish",
            "nomansland:billhook_bass", {"id": "nomansland:cave_carp", "required": False},
        ])
        self.assertEqual(self.load("recipe", "create:filling/honeyed_apple"), {
            "type": "create:filling",
            "ingredients": [item("minecraft:apple"), {"type": "neoforge:tag", "tag": "c:honey", "amount": 250}],
            "results": [{"id": "create:honeyed_apple"}],
        })
        self.assertEqual(self.load("recipe", "nomansland:filling/honeyed_apple"), {
            CONDITIONS: [{"type": "neoforge:false"}],
        })

    def test_distinct_book_pancake_and_dye_inputs(self):
        book = self.load("recipe", "solmaid:food_book")
        pancake = self.load("recipe", "nomansland:food/pancake")
        purple = self.load("recipe", "archeological:purple_aquatic_stone_petroglyph_recipe")
        for recipe, ingredients, output in (
            (book, [item("minecraft:book"), item("minecraft:carrot"), item("minecraft:sugar")], "solmaid:food_book"),
            (pancake, [item("minecraft:wheat"), item("minecraft:egg"), item("nomansland:maple_syrup_bottle"),
                       item("minecraft:milk_bucket")], "nomansland:pancake"),
            (purple, [{"tag": "archeological:aquatic_stone_petroglyph"}, item("minecraft:purple_dye")],
             "archeological:purple_aquatic_stone_petroglyph"),
        ):
            self.assertEqual(recipe["type"], "minecraft:crafting_shapeless")
            self.assertCountEqual(recipe["ingredients"], ingredients)
            self.assertEqual(recipe["result"], {"id": output, "count": 1})
        self.assertEqual(pancake[CONDITIONS], [
            {"type": "neoforge:not", "value": {"type": "neoforge:mod_loaded", "modid": "farmersdelight"}},
        ])

    def test_quark_furnaces_cannot_bypass_smoker_resin(self):
        for variant in ("blackstone", "deepslate"):
            recipe = f"quark:building/crafting/furnaces/{variant}_smoker"
            self.assertEqual(self.load("recipe", recipe), {CONDITIONS: [{"type": "neoforge:false"}]})

    def test_caramel_recipes_preserve_optional_filling(self):
        for product, base in (
            ("apple", "minecraft:apple"),
            ("roll", "minecraft:bread"),
            ("waffle", "create_factory:waffle"),
        ):
            resource_id = f"create_factory:caramel_{product}"
            with self.subTest(resource_id=resource_id):
                self.assertEqual(self.load("recipe", resource_id), {
                    CONDITIONS: [{"type": "neoforge:mod_loaded", "modid": "create_confectionery"}],
                    "type": "create:filling",
                    "ingredients": [item(base), {
                        "type": "neoforge:single", "amount": 250, "fluid": "create_confectionery:caramel",
                    }],
                    "results": [{"id": resource_id}],
                })

    def test_sails_keep_distinct_ingredients_and_original_outputs(self):
        for recipe, output, material in (
            ("chorus_sail_craft", "chorus_sail", "minecraft:purpur_block"),
            ("jaboticaba_sail_craft", "jaboticaba_sail", "nomansland:walnut_planks"),
            ("raboutan_sail_c_raft", "ramboutan_sail", "nomansland:maple_planks"),
            ("mangrove_sail_craft_backport", "mangrove_sail", "wildbackport:mangrove_planks"),
        ):
            with self.subTest(recipe=recipe):
                expected = {
                    "type": "minecraft:crafting_shaped",
                    "key": {"A": item("create:andesite_alloy"), "S": {"tag": "c:rods/wooden"}, "W": item(material)},
                    "pattern": ["WS", "SA"],
                    "result": {"count": 2, "id": f"create_things_and_misc:{output}"},
                }
                if recipe == "mangrove_sail_craft_backport":
                    expected[CONDITIONS] = [item_exists(material)]
                self.assertEqual(self.load("recipe", f"create_things_and_misc:{recipe}"), expected)

    def test_recipes_with_deleted_outputs_require_the_output(self):
        deleted = "create_things_and_misc:deleted_mod_element"
        for recipe, pattern, key, count in (
            ("copper_scaffolding_craft", ["aba", "a a", "a a"],
             {"a": item("minecraft:copper_ingot"), "b": item("minecraft:string")}, 6),
            ("schematic_chair", ["aaa", " b "],
             {"a": {"tag": "minecraft:wooden_slabs"}, "b": item("minecraft:smooth_stone")}, 1),
        ):
            with self.subTest(recipe=recipe):
                self.assertEqual(self.load("recipe", f"create_things_and_misc:{recipe}"), {
                    CONDITIONS: [item_exists(deleted)],
                    "type": "minecraft:crafting_shaped",
                    "category": "misc",
                    "pattern": pattern,
                    "key": key,
                    "result": {"id": deleted, "count": count},
                })

    def test_barrel_recipes_keep_their_distinct_grains_and_brewing_properties(self):
        for drink, ingredients in (
            ("maotai", ["minecraft:wheat", "kaleidoscope_cookery:raw_dough"]),
            ("dassai", ["kaleidoscope_cookery:flour"]),
        ):
            with self.subTest(drink=drink):
                self.assertEqual(self.load("recipe", f"kaleidoscope_world_liquor:barrel/{drink}"), {
                    "type": "kaleidoscope_tavern:barrel",
                    "carrier": item("kaleidoscope_tavern:empty_bottle"),
                    "fluid": "minecraft:water",
                    "ingredients": [item(ingredient) for ingredient in ingredients],
                    "result": {"id": f"kaleidoscope_world_liquor:{drink}"},
                    "unit_time": 2400,
                })

    def test_shaker_white_ingredients_reserve_naiwa_and_gin_tonic(self):
        yogurt = "kaleidoscope_prestige:oat_yogurt"
        colors = [{"tag": f"kaleidoscope_tavern:cocktail_ingredient_{color}"}
                  for color in ("green", "yellow")]
        for namespace, drink, excluded, others in (
            ("kaleidoscope_tavern", "white_lady", yogurt, colors),
            ("kaleidoscope_prestige", "yogurt_special", "kaleidoscope_world_liquor:tonic_water",
             [item(yogurt), item(yogurt)]),
        ):
            with self.subTest(drink=drink):
                recipe = self.load("recipe", f"{namespace}:shaker/{drink}")
                self.assertEqual(recipe["type"], "kaleidoscope_tavern:shaker")
                self.assertCountEqual(recipe["ingredients"], [{
                    "type": "neoforge:difference",
                    "base": {"tag": "kaleidoscope_tavern:cocktail_ingredient_white"},
                    "subtracted": item(excluded),
                }, *others])
                self.assertEqual(recipe["result"], {"id": f"{namespace}:{drink}", "count": 1})

    def test_block_loot_keeps_self_drops_when_the_items_exist(self):
        for namespace, block in (
            ("kaleidoscope_world_liquor", "bamboo_barrel"),
            *(("kaleidoscope_world_liquor", f"doll_{i}") for i in range(6)),
            ("create_sa", "propeller_render_prop"),
        ):
            resource_id = f"{namespace}:blocks/{block}"
            item_id = f"{namespace}:{block}"
            with self.subTest(resource_id=resource_id):
                pool = {
                    "rolls": 1.0,
                    "conditions": [{"condition": "minecraft:survives_explosion"}],
                    "entries": [loot_item(item_id)],
                }
                if namespace == "kaleidoscope_world_liquor":
                    pool["bonus_rolls"] = 0.0
                self.assertEqual(self.load("loot_table", resource_id), {
                    CONDITIONS: [item_exists(item_id)],
                    "type": "minecraft:block",
                    "random_sequence": resource_id,
                    "pools": [pool],
                })

    def test_bumblezone_branch_is_skipped_together_without_leaving_orphans(self):
        for name in ("enter", "sugar_water_bucket", "wine", "mead_essence"):
            with self.subTest(name=name):
                entry = self.load("advancement", f"kaleidoscope_dim_wine:the_bumblezone_{name}")
                self.assertEqual(entry[CONDITIONS], [{"type": "neoforge:mod_loaded", "modid": "the_bumblezone"}])

    def test_powder_does_not_require_entering_the_bumblezone(self):
        powder = self.load("advancement", "kaleidoscope_dim_wine:the_bumblezone_carbocretin_powder")
        self.assertNotIn(CONDITIONS, powder)
        self.assertEqual(powder["parent"], "kaleidoscope_dim_wine:root")
        # Keep the upstream criterion ID so existing progress still matches.
        self.assertEqual(powder["requirements"], [["has_rangers_satchel"]])
        self.assertEqual(powder["criteria"]["has_rangers_satchel"], {
            "trigger": "minecraft:inventory_changed",
            "conditions": {"items": [{"items": "kaleidoscope_dim_wine:carbocretin_powder"}]},
        })

    def test_backrooms_escape_challenge_keeps_hidden_event_and_reward(self):
        escape = self.load("advancement", "extractrooms:houdini")
        self.assertEqual(escape["display"]["icon"]["id"], "extractrooms:red_warning_sign")
        self.assertTrue(escape["display"]["hidden"])
        self.assertEqual(escape["criteria"]["houdini"], {
            "trigger": "extractrooms:event", "conditions": {"event": "houdini"},
        })
        self.assertEqual(escape["rewards"], {"experience": 50})

    def test_archaeology_finds_are_independent_and_share_one_tab(self):
        root = "archeological:the_archaeologist_dream"
        table = self.load("advancement", root)
        self.assertNotIn("parent", table)
        use = table["criteria"]["the_archaeologist_dream_0"]
        self.assertEqual(use["trigger"], "minecraft:default_block_use")
        location, = use["conditions"]["location"]
        self.assertEqual(location["predicate"]["block"]["blocks"], "archeological:archeology_table")
        for name, item in (
            ("artist_in_antiquity", "#archeological:petroglyph"),
            ("magician_from_a_different_era", "#archeological:rune"),
            ("profound_discoveries", "#archeological:dark_piece"),
            ("remains_of_the_past", "#archeological:remain"),
            ("the_key_to_the_past", "archeological:ancient_key"),
        ):
            with self.subTest(name=name):
                find = self.load("advancement", f"archeological:{name}")
                self.assertEqual(find["parent"], root)
                self.assertEqual(find["criteria"][name + "_0"], {
                    "trigger": "minecraft:inventory_changed", "conditions": {"items": [{"items": item}]},
                })
        vault = self.load("advancement", "archeological:ancient_relics")
        self.assertEqual(vault["parent"], "archeological:the_key_to_the_past")
        # AncientVaultKeyProcedure grants this itself; holding a key is insufficient.
        self.assertEqual(vault["criteria"], {"ancient_relics_0": {"trigger": "minecraft:impossible"}})

    def test_any_one_crafted_idol_completes_the_museum_advancement(self):
        museum = self.load("advancement", "archeological:perfect_for_a_museum")
        self.assertEqual(museum["parent"], "archeological:the_archaeologist_dream")
        alternatives, = museum["requirements"]
        self.assertCountEqual(alternatives, museum["criteria"].keys())
        for criterion in museum["criteria"].values():
            self.assertEqual(criterion["trigger"], "minecraft:recipe_crafted")
        # The locked JAR really spells the skeleton recipe "skeketon".
        self.assertCountEqual(
            [c["conditions"]["recipe_id"] for c in museum["criteria"].values()],
            [f"archeological:{name}_idol_recipe"
             for name in ("villager", "zombie", "creeper", "spider", "enderman", "skeketon")],
        )

    def test_luck_challenge_matches_bottled_mixing_output_not_any_luck_buff(self):
        challenge = self.load("advancement", "create_ltab:gladstone_gander")
        self.assertEqual(challenge["parent"], "create_ltab:lucky")
        criterion = challenge["criteria"]["gladstone_gander"]
        self.assertEqual(criterion["trigger"], "minecraft:consume_item")
        # Create: Let The Adventure Begin 4.1.1, create:potion_of_luck1.
        self.assertEqual(criterion["conditions"]["item"], {
            "items": "minecraft:potion",
            "components": {"minecraft:potion_contents": {
                "potion": "minecraft:water",
                "custom_effects": [{"id": "minecraft:luck", "amplifier": 3, "duration": 12000}],
            }},
        })

    def test_config_pages_use_runtime_keys_and_correct_wait_bounds(self):
        def lang(namespace):
            path = ROOT / "translations/zh_cn/assets" / namespace / "lang/zh_cn.json"
            return json.loads(path.read_bytes(), object_pairs_hook=unique_keys)

        # NeoForge drops the group prefix for implicit keys, and uses .tooltip, not .comment.
        armor = lang("chained_leather_armor")
        for key in ("durability_multiplier", "helmet_points", "chestplate_points"):
            leaf = "chained_leather_armor.configuration." + key
            self.assertEqual(armor[leaf], armor["chained_leather_armor.configuration.armor." + key])
            self.assertRegex(armor[leaf + ".tooltip"], r"[\u4e00-\u9fff]")
        trap = lang("fishermens_trap")
        for field, label, ticks in (("min_ticks", "最短", "4800"), ("max_ticks", "最长", "8000")):
            key = "fishermens_trap.configuration." + field
            self.assertIn(label, trap[key])
            self.assertIn(ticks, trap[key + ".tooltip"])
        siege = lang("takesapillage")
        self.assertIn("围城", siege["yacl3.config.takesapillage:takesapillage.enablePillageSieges"])
        self.assertEqual([siege["wanzi.menu." + value] for value in ("Yes", "No")], ["是", "否"])
        mouse = lang("mousetweaks")
        for text in ("RMB Tweak", "LMB Tweak With Item", "Wheel Tweak Search Order", "Last to First",
                     "Inventory Position Aware, Inverted", "Always Move One Item (macOS Compatibility)"):
            self.assertRegex(mouse["wanzi.menu." + text], r"[\u4e00-\u9fff]")

    def test_profet_menu_labels_and_timber_descriptions(self):
        root = ROOT / "translations/zh_cn/assets"
        profet = json.loads((root / "profet_settings/lang/zh_cn.json").read_bytes(), object_pairs_hook=unique_keys)
        timber = json.loads((root / "vanilla_timber/lang/zh_cn.json").read_bytes(), object_pairs_hook=unique_keys)
        for label in ("Having a Blast", "Profet's Timber", "Snappy Blocks", "Traveler's Lantern",
                      "Explosion style", "Smoke Halo", "Classic", "Vanilla", "Auto repair (singleplayer)",
                      "Repair animation is off", "Needs a blast repair switched on", "TNT repair is off: vanilla",
                      "Off", "to", "blocks", "heart", "hearts", "ms", "s"):
            self.assertRegex(profet["wanzi.profet." + label], r"[\u4e00-\u9fff]")
        for key in ("chops", "chop_curve", "sneak", "protect", "animation", "style", "land_blocks", "drops",
                    "knockback", "trunk_damage", "replant", "require_axe", "durability", "max_logs", "max_blocks",
                    "radius", "feedback", "display_cap", "slice_ms"):
            self.assertRegex(timber[f"vanilla_timber.config.{key}.desc"], r"[\u4e00-\u9fff]")

    def test_advancements_use_the_keys_in_their_display_components(self):
        # Some mods use English sentences as keys or omit them from en_us.json entirely.
        root = ROOT / "translations/zh_cn/assets"
        for namespace, key in (
            ("adorabuild_structures", "Find all new structures in Overworld"),
            ("hopo", "Discover all the types of mineshafts"),
            ("quark", "advancements.quark.mine_toretoise.title"),
            ("totw_modded", "Find a Ancient Tower"),
            ("create_ltab", "advancements.create_ltab.quarry.title"),
            ("create_ltab", "advancements.create_ltab.quarry.description"),
            ("kaleidoscope_nether", "advancements.kaleidoscope_nether.lava_roasted_chicken.title"),
            ("kaleidoscope_world_liquor", "advancements.kaleidoscope_world_liquor.rusty_lake.title"),
        ):
            with self.subTest(namespace=namespace, key=key):
                lang = json.loads((root / namespace / "lang/zh_cn.json").read_bytes(), object_pairs_hook=unique_keys)
                self.assertRegex(lang[key], r"[\u4e00-\u9fff]")

    def test_collection_challenges_have_readable_titles_and_goals(self):
        path = "assets/kaleidoscope_world_liquor/lang"
        for file in (ROOT / "translations/zh_cn" / path / "zh_cn.json",
                     ROOT / "overrides/client/kubejs" / path / "en_us.json"):
            lang = json.loads(file.read_text(encoding="utf-8"), object_pairs_hook=unique_keys)
            for name in ("kaleidoscope_twilight.collect_all_twilight_snack",
                         "kaleidoscope_world_liquor.collect_all_liquor"):
                for part in ("title", "description"):
                    key = f"advancements.{name}.{part}"
                    with self.subTest(file=file, key=key):
                        self.assertTrue(lang[key].strip())
                        self.assertNotEqual(lang[key], key)

    def test_advancement_loot_keeps_original_rewards_and_requires_optional_items(self):
        twilight_items = [f"twilightforest:{name}" for name in (
            "ore_meter", "pocket_watch", "moon_dial", "crumble_horn",
            "peacock_feather_fan", "moonworm_queen", "transformation_powder",
        )]
        stars = loot_item("minecraft:nether_star")
        stars["functions"] = [{"function": "minecraft:set_count", "add": False, "count": 3.0}]
        mead = "kaleidoscope_dim_wine:mead_essence"
        for reward, required, entries, rolls in (
            ("mead_essence", [mead], [loot_item(mead)], 1.0),
            ("twilightforest_wine", twilight_items, [stars, *map(loot_item, twilight_items)], 2.0),
        ):
            resource_id = f"kaleidoscope_dim_wine:advancements/{reward}"
            with self.subTest(resource_id=resource_id):
                self.assertEqual(self.load("loot_table", resource_id), {
                    CONDITIONS: [item_exists(item_id) for item_id in required],
                    "type": "minecraft:advancement_reward",
                    "random_sequence": resource_id,
                    "pools": [{"bonus_rolls": 0.0, "rolls": rolls, "entries": entries}],
                })
