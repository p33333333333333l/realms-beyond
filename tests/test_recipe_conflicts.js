// Run with node tests/test_recipe_conflicts.js.
const assert = require('node:assert/strict')
let recipes
global.ServerEvents = { recipes: callback => { recipes = callback } }
require('../overrides/server/kubejs/server_scripts/recipe_conflicts.js')

function apply(active = () => true) {
    const removed = new Set()
    const conversions = new Map()
    const paintings = new Set()
    const signatures = new Set()
    recipes({
        containsRecipe: ({ id }) => active(id) && !removed.has(id),
        replaceInput: ({ id }, original, replacement) => {
            assert(active(id) && !paintings.has(id))
            assert.match(id, /^kaleidoscope_(tavern:|adventurer:|world_liquor:painting\/)[a-z0-9_]+_painting$/)
            assert.equal(original, 'minecraft:item_frame')
            assert.equal(replacement, 'minecraft:painting')
            paintings.add(id)
        },
        remove: ({ id }) => { if (active(id)) removed.add(id) },
        shapeless: (output, inputs) => ({ id(id) {
            assert(removed.has(id), id)
            assert(!conversions.has(output), output)
            const signature = inputs.slice().sort().join('+')
            assert(!signatures.has(signature), signature)
            signatures.add(signature)
            conversions.set(output, inputs)
        } })
    })
    return { removed, conversions, paintings }
}

const { removed, conversions, paintings } = apply()
assert.equal(paintings.size, 15)
assert(paintings.has('kaleidoscope_tavern:mondrian_painting'))
assert.equal(apply(id => !id.startsWith('kaleidoscope_')).paintings.size, 0)
// Node permits block-scoped redeclarations that the pack's Rhino rejects on iteration two.
assert.doesNotMatch(recipes.toString(), /\bfor\s*\([^)]*\)\s*\{[^{}]*\b(?:const|let)\b/)
const quarkLectern = 'quark:building/crafting/bookshelves/lectern_with_variant_bookshelves'
for (const alternative of ['nomansland:lectern', 'minecraft:lectern']) {
    const trial = apply(id => id === alternative || id === quarkLectern)
    assert.deepEqual([...trial.removed], [quarkLectern])
}
assert.equal(apply(id => id === quarkLectern).removed.size, 0)
for (const fish of ['cod', 'salmon', 'pufferfish', 'tropical_fish']) {
    assert.deepEqual(conversions.get(`nomansland:${fish}_barrel`), [`cratedelight:${fish}_crate`, 'minecraft:stick'])
}
assert.deepEqual(conversions.get('quark:warped_bookshelf'), ['nomansland:warped_bookshelf'])
assert.equal(removed.size, 30)
assert.equal(conversions.size, 28)
assert(removed.has('quark:building/crafting/bookshelves/oak_bookshelf'))
assert(removed.has(quarkLectern))
for (const id of removed) assert(!/uncompress|_from_|revert|^cratedelight:/.test(id), id)
for (const [output, inputs] of conversions) {
    if (output.endsWith('_bookshelf') || output.endsWith('_bricks')) {
        assert.deepEqual(inputs, [output.replace('quark:', 'nomansland:')])
    } else if (output !== 'nomansland:thatch') {
        assert.equal(inputs.length, 2, output) // Never shadow single-item unpacking.
        assert(inputs[0].startsWith('cratedelight:'))
        assert.equal(inputs[1], output.startsWith('quark:') ? 'minecraft:string' : 'minecraft:stick')
    }
}
assert.deepEqual(conversions.get('quark:cocoa_beans_sack'), ['cratedelight:cocoabeans_bag', 'minecraft:string'])
assert.deepEqual(conversions.get('nomansland:thatch'), ['quark:thatch', 'quark:thatch'])
assert(!conversions.has('quark:thatch'))
assert.equal(apply(id => !id.startsWith('quark:')).removed.size, 5)
assert.equal(apply(id => !id.startsWith('cratedelight:')).conversions.size, 13)
assert.equal(apply(id => !id.startsWith('nomansland:') && !id.startsWith('minecraft:')).removed.size, 10)
