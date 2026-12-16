// Template pools replace whole files. Keep the 1.0.1 draw order and weights,
// including repeated entries, so only the seven broken draws change.
ServerEvents.generateData('after_mods', event => {
    const mod = 'mr_epic_structuresvillagesstandaloneedition'
    if (!Platform.isLoaded(mod) || String(Platform.getInfo(mod).getVersion()) !== '1.0.1') return

    function pool(biome, streets, populate) {
        const path = 'village/' + biome + (streets ? '/streets' : '/houses')
        const elements = []
        function add(name, weight, namespace) {
            let processors = { processors: [] }
            if (biome === 'taiga') processors = streets ? 'minecraft:mossify_20_percent' : 'minecraft:mossify_10_percent'
            else if (streets) processors = 'minecraft:street_snowy_or_taiga'
            else if (name.includes('farm')) processors = 'minecraft:farm_' + biome
            elements.push({
                weight: weight,
                element: {
                    element_type: 'minecraft:legacy_single_pool_element',
                    projection: streets ? 'terrain_matching' : 'rigid',
                    processors: processors,
                    location: (namespace || 'epic') + ':' + path + '/' + (streets ? '' : biome + '_') + name
                }
            })
        }
        populate(add)
        event.json('epic:worldgen/template_pool/' + path, { fallback: 'minecraft:empty', elements: elements })
    }

    pool('savanna', false, add => {
        [1, 2, 5, 6, 5, 6, 7, 8].forEach(i => add('small_house_' + i, 4))
        ;['medium_house_1', 'medium_house_2', 'butchers_shop_1', 'butchers_shop_2',
            'tool_smith_1', 'fletcher_house_1'].forEach(name => add(name, 4))
        add('shepherd_1', 7)
        add('armorer_1', 1)
        add('fisher_cottage_1', 5)
        ;['tannery_1', 'cartographer_1', 'library_1', 'mason_1', 'weaponsmith_1',
            'weaponsmith_2', 'temple_1'].forEach(name => add(name, 4))
        add('temple_2', 5)
        add('large_farm_1', 6)
        add('large_farm_2', 8)
        add('small_farm', 6)
        add('animal_pen_1', 4)
        add('animal_pen_2', 1)
        add('animal_pen_3', 1) // No pen 5.
    })
    pool('snowy', false, add => {
        for (let i = 1; i <= 8; i++) add('small_house_' + i, i === 4 ? 3 : 2)
        ;['medium_house_1', 'medium_house_2', 'medium_house_3', 'butchers_shop_1',
            'butchers_shop_2', 'tool_smith_1', 'fletcher_house_1'].forEach(name => add(name, 2))
        add('shepherds_house_1', 3)
        add('armorer_house_1', 1, 'minecraft')
        add('armorer_house_2', 1, 'minecraft')
        ;['fisher_cottage', 'tannery_1', 'cartographer_house_1', 'library_1'].forEach(name => add(name, 2))
        add('masons_house_1', 2, 'minecraft')
        ;['masons_house_2', 'weapon_smith_1', 'temple_1'].forEach(name => add(name, 2))
        for (let i = 1; i <= 2; i++) add('farm_' + i, 3)
        for (let i = 1; i <= 2; i++) add('animal_pen_' + i, 2)
    })
    pool('taiga', false, add => {
        for (let i = 1; i <= 5; i++) add('small_house_' + i, 2)
        add('animal_pen_1', 1)
        add('armorer_2', 2)
        add('armorer_house_1', 3)
        ;['armorer_house_2', 'butcher_shop_1', 'cartographer_house_1', 'fisher_cottage_1',
            'fletcher_house_1', 'large_farm_1', 'large_farm_2', 'library_1', 'masons_house_1',
            'medium_house_1', 'medium_house_2'].forEach(name => add(name, 2))
        add('medium_house_4', 1)
        add('shepherds_house_1', 5)
        add('small_farm_1', 1)
        ;['tannery_1', 'temple_1', 'tool_smith_1', 'weaponsmith_1', 'weaponsmith_2'].forEach(name => add(name, 2))
    })
    // Vanilla streets would redirect subsequent jigsaws into vanilla pools.
    pool('snowy', true, add => {
        for (let i = 1; i <= 3; i++) add('corner_0' + i, 2)
        add('crossroad_01', 2) // Missing square_01.
        ;[1, 2, 3, 4, 6, 8].forEach(i => add('straight_0' + i, i === 4 ? 7 : 4))
        for (let i = 2; i <= 6; i++) add('crossroad_0' + i, i === 2 ? 1 : 2)
        add('turn_01', 3)
    })
    pool('taiga', true, add => {
        for (let i = 1; i <= 3; i++) add('corner_0' + i, 1)
        for (let i = 1; i <= 6; i++) add('crossroad_0' + (i === 2 ? 1 : i), 1)
        for (let i = 1; i <= 6; i++) add('straight_0' + i, 1)
        add('turn_01', 1)
    })
})
