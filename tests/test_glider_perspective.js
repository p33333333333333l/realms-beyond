const assert = require('node:assert/strict')
const script = require.resolve('../overrides/client/kubejs/client_scripts/glider_perspective.js')
let init, settings
const gliders = {}
class ControlsScreen {}
class TranslatableContents {
    constructor(key, ...args) { this.getKey = () => key; this.getArgs = () => args }
}
class CycleButton {
    constructor(key) { this.key = key }
    getMessage() {
        const name = { getContents: () => new TranslatableContents(this.key) }
        return { getContents: () => new TranslatableContents('options.generic_value', name) }
    }
}
const row = (...buttons) => ({ children: () => buttons })
class OptionsList {
    constructor(...rows) { this.rows = rows }
    children() { return this.rows }
    ['addSmall(net.minecraft.client.gui.components.AbstractWidget,net.minecraft.client.gui.components.AbstractWidget)'](left, right) {
        this.rows.push(row(left, right))
    }
}
const classes = {
    VCGlidersClient: gliders, ControlsScreen, OptionsList, CycleButton,
    OptionInstance: { createBoolean: (key, value, save) => ({ key, value, save }) },
    TranslatableContents,
}
global.Java = { loadClass: name => classes[name.split('.').pop()] }
global.JsonIO = { read: () => settings, write: (_, value) => { settings = value } }
global.NativeEvents = { onEvent: (_, fn) => { init = fn } }
for (const expected of [true, false, true]) {
    delete require.cache[script]
    require(script)
    assert.equal(gliders.autoPerspective.key, 'options.glider_perspective')
    assert.equal(gliders.autoPerspective.value, expected)
    gliders.autoPerspective.save(!expected)
}
const glider = new CycleButton('options.glider_perspective')
const satchel = new CycleButton('satchels.options.offset')
const occupied = row(satchel, new CycleButton('other'))
const controls = new OptionsList(row({}), occupied)
let floating = glider
const event = {
    getScreen: () => new ControlsScreen(),
    getListenersList: () => [controls, floating],
    removeListener: button => { assert.equal(button, glider); floating = null },
}
init(event)
assert.equal(floating, glider, 'Leave the original button in place if no slot is free')
controls.rows.splice(1, 0, row(satchel))
init(event)
init(event)
assert.equal(floating, null)
assert.equal(controls.rows.length, 3)
assert.equal(controls.rows[2], occupied)
const pair = controls.rows[1].children()
assert.equal(pair.length, 2)
assert.equal(pair[0], satchel)
assert.equal(pair[1], glider)
