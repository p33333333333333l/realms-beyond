// Compat 2.9.7 Patch.2 ships optional recipes even when their items are absent.
// Skip only the affected IDs before RecipeManager tries to decode the ingredients.
// Compat's built-in world packs override the after_mods stage.
ServerEvents.generateData('last', event => {
    if (!Platform.isLoaded('kaleidoscope_compat') ||
        String(Platform.getInfo('kaleidoscope_compat').getVersion()) !== '2.9.7-neoforge+mc1.21.1') return

    function skip(namespace, folder, names) {
        for (const name of names.split(' ')) {
            event.text(namespace + ':recipe/' + folder + name + '.json',
                '{"neoforge:conditions":[{"type":"neoforge:false"}]}')
        }
    }

    if (!Platform.isLoaded('farmersdelight')) {
        // The always-on pack also duplicates Create's bread recipes for the same dough tag.
        skip('farmersdelight', '', 'bread_from_smelting bread_from_smoking cod_roll honey_glazed_ham_block kelp_roll roasted_mutton_chops salmon_roll steak_and_potatoes tomato_seeds')
        skip('farmersdelight', 'chopping_board/add/', 'apple_pie_slice cabbage_leaf cake_slice chocolate_pie_slice kelp_roll_slice pumpkin_slice sweet_berry_cheesecake_slice')
        skip('farmersdelight', 'pot/add/', 'bacon_and_eggs beef_patty cooked_bacon cooked_chicken_cuts cooked_cod_slice cooked_mutton_chops cooked_salmon_slice')
        skip('farmersdelight', 'pot/modify/', 'fried_rice')
        skip('farmersdelight', 'stockpot/modify/', 'pumpkin_soup')
        skip('kaleidoscope_cookery', 'millstone/add/', 'rice_from_rice_panicle')
    }
    if (!Platform.isLoaded('corn_delight')) {
        skip('corn_delight', 'pot/add/', 'popcorn tortilla')
        skip('corn_delight', 'pot/modify/', 'caramel_popcorn classic_corn_dog corn_dog cornbread_stuffing nachos_block')
        skip('corn_delight', 'stockpot/modify/', 'corn_soup creamed_corn creamy_corn_drink')
    }
    if (!Platform.isLoaded('trailandtales_delight')) {
        skip('trailandtales_delight', 'chopping_board/add/', 'cheese_slice cherry_cake_slice cherry_cheese_pie_slice cherry_petal_from_leaves cherry_petal_from_petals')
        skip('trailandtales_delight', 'steamer/add/', 'cooked_pitcher_taro')
        skip('trailandtales_delight', 'stockpot/modify/', 'ancient_coffee cherry_petal_tea pitcher_plant_tea torchflower_tea')
    }
    if (!Platform.isLoaded('pineapple_delight')) {
        skip('pineapple_delight', 'chopping_board/add/', 'cheese_slice pineapple_cake_slice')
        skip('pineapple_delight', 'pot/modify/', 'pineapple_fried_rice')
        skip('pineapple_delight', 'stockpot/modify/', 'pineapple_ice_cream pineapple_milk_shake')
    }
    if (!Platform.isLoaded('bakeries')) {
        skip('bakeries', 'compat/create/', 'cocoa_dough salted_dough sweet_dough')
        skip('bakeries', 'integration/create/mixing/', 'salted_dough sweet_dough')
    }
    if (!Platform.isLoaded('spectrum')) {
        skip('spectrum', '', 'citrine_powder_from_citrine_block moonstone_powder_from_moonstone_block onyx_powder_from_onyx_block topaz_powder_from_topaz_block')
    }
})
