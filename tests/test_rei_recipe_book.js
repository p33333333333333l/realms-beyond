const assert = require('node:assert/strict')
class RecipeUpdateListener {}
class ImageButton { constructor(sprites) { this.sprites = sprites } }
const RecipeBookComponent = { RECIPE_BUTTON_SPRITES: { equals: value => value === 'recipe_book/button' } }
let init
global.Java = { loadClass: name => ({ RecipeUpdateListener, RecipeBookComponent, ImageButton })[name.split('.').pop()] }
global.NativeEvents = { onEvent: (event, callback) => {
    assert.equal(event, 'net.neoforged.neoforge.client.event.ScreenEvent$Init$Post')
    init = callback
} }
require('../overrides/client/kubejs/client_scripts/rei_recipe_book.js')
const curios = new ImageButton('curios')
const book = new ImageButton('recipe_book/button')
const other = { sprites: book.sprites }
const buttons = [curios, book, other]
function open(screen) {
    init({ getScreen: () => screen, getListenersList: () => buttons,
        removeListener: button => buttons.splice(buttons.indexOf(button), 1) })
}
open({})
assert.deepEqual(buttons, [curios, book, other])
open(new RecipeUpdateListener())
open(new RecipeUpdateListener())
assert.deepEqual(buttons, [curios, other])
