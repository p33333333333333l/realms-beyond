ServerEvents.recipes(event => {
    const active = id => event.containsRecipe({ id: id })
    function convert(id, base, output, inputs) {
        if (!active(id) || !active(base)) return
        event.remove({ id: id })
        event.shapeless(output, inputs).id(id)
    }

    const crafting = 'quark:building/crafting/'
    function quarkStorage(name, crate) {
        convert(crafting + 'compressed/' + name, 'cratedelight:' + crate,
            'quark:' + name, ['cratedelight:' + crate, 'minecraft:string'])
    }
    const crops = ['apple', 'beetroot', 'carrot', 'potato', 'golden_apple', 'golden_carrot']
    crops.forEach(crop => quarkStorage(crop + '_crate', crop + '_crate'))
    quarkStorage('berry_sack', 'berry_crate')
    quarkStorage('glowberry_sack', 'glowberry_crate')
    quarkStorage('cocoa_beans_sack', 'cocoabeans_bag')
    quarkStorage('gunpowder_sack', 'gunpowder_bag')

    const foods = ['apple', 'cod', 'salmon', 'pufferfish', 'tropical_fish']
    foods.forEach(food => {
        const crate = 'cratedelight:' + food + '_crate'
        const storage = food === 'apple' ? 'apple_crate' : food + '_barrel'
        convert('nomansland:storage/' + storage, crate, 'nomansland:' + storage, [crate, 'minecraft:stick'])
    })

    const shelves = crafting + 'bookshelves/'
    const woods = ['acacia', 'bamboo', 'birch', 'cherry', 'crimson', 'dark_oak', 'jungle', 'mangrove', 'spruce', 'warped']
    woods.forEach(wood => {
        const shelf = wood + '_bookshelf'
        convert(shelves + shelf, 'nomansland:wood/vanilla_woods/' + shelf, 'quark:' + shelf, ['nomansland:' + shelf])
    })
    if (active('minecraft:bookshelf')) event.remove({ id: shelves + 'oak_bookshelf' })
    if (active('nomansland:lectern') || active('minecraft:lectern')) {
        event.remove({ id: shelves + 'lectern_with_variant_bookshelves' })
    }
    const bricks = ['cobblestone_bricks', 'mossy_cobblestone_bricks']
    bricks.forEach(brick => {
        convert(crafting + brick, 'nomansland:building/' + brick, 'quark:' + brick, ['nomansland:' + brick])
    })

    convert('nomansland:building/thatch', crafting + 'thatch', 'nomansland:thatch', ['quark:thatch', 'quark:thatch'])

    function paintings(prefix, names) {
        names.forEach(name => {
            const id = prefix + name + '_painting'
            if (active(id)) event.replaceInput({ id: id }, 'minecraft:item_frame', 'minecraft:painting')
        })
    }
    paintings('kaleidoscope_tavern:', ['cr019', 'david', 'master_marisa', 'mondrian', 'tartaric_acid', 'unknown', 'ysbb'])
    paintings('kaleidoscope_adventurer:', ['bmt', 'dark_side_of_the_moon', 'yuemeng'])
    paintings('kaleidoscope_world_liquor:painting/', ['bfxm', 'cha', 'chen', 'dream', 'qxxy'])
})
