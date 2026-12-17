"""Static contracts for data overrides (no game or JARs needed)."""

import json
from pathlib import Path
import unittest


DATA = Path(__file__).resolve().parents[1] / "overrides/server/kubejs/data"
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
                "livingwind:wind_compass", "create:sand_paper", "untitledduckmod:empty_duck_sack",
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

    def test_distinct_book_pancake_dye_and_leaf_inputs(self):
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
        leaves = self.load("recipe", "promenade:fallen_vermilion_maple_leaves")
        self.assertEqual(leaves["type"], "minecraft:crafting_shaped")
        self.assertEqual(leaves["pattern"], ["##"])
        self.assertEqual(leaves["key"], {"#": item("promenade:vermilion_maple_leaves")})
        self.assertEqual(leaves["result"], {"id": "promenade:fallen_vermilion_maple_leaves", "count": 2})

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
            ("maotai", ["minecraft:wheat", "create:dough"]),
            ("dassai", ["create:wheat_flour"]),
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
