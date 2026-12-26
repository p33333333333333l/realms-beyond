const assert = require('node:assert/strict')
const path = require('node:path')
const root = path.resolve(__dirname, '../overrides/client/kubejs')
const sent = [], labels = [], listeners = {}
let receive, expire, screen, offset = 0, dimension = 'minecraft:overworld'
class MapScreen {
    constructor() { this.width = 480; this.height = 320 }
    lookAt(u, v, zoom, layer) {
        assert.equal(layer, -2147483648)
        this.view = () => ({
            screenX: x => 240 + offset + (x - u) * zoom,
            screenY: y => 160 + (y - v) * zoom
        })
    }
    dimension() { return dimension }
}
const classes = {
    MapScreen,
    Projection: {u: (x, z) => x, v: (x, y, z) => z - y},
    Component: {translatable: key => ({getString: () => key})}
}
global.Java = {loadClass: name => classes[name.split('.').pop()]}
global.Client = {
    font: {width: s => s.length * 5, plainSubstrByWidth: (s, w) => s.slice(0, w / 5)},
    get screen() { return screen },
    setScreen: value => { screen = value },
    player: {sendData: (channel, data) => sent.push([channel, data])}
}
global.NetworkEvents = {dataReceived: (channel, fn) => {
    if (channel === 'wanzi_rail_expired') { expire = fn; return }
    assert.equal(channel, 'wanzi_rail_map')
    receive = fn
}}
global.NativeEvents = {onEvent: (key, fn) => { listeners[key.split('ScreenEvent$')[1]] = fn }}
require(path.join(root, 'client_scripts/rail_map.js'))
const graphics = {
    fill() {}, pose: () => ({ pushPose() {}, popPose() {}, translate() {} }),
    ['drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'](font, label) { labels.push(label) },
    ['drawCenteredString(net.minecraft.client.gui.Font,java.lang.String,int,int,int)']() {}
}
const event = (x, y, button = 0) => ({
    getScreen: () => screen, getMouseX: () => x, getMouseY: () => y,
    getGuiGraphics: () => graphics, getButton: () => button, setCanceled() {}
})
const click = (...args) => listeners['MouseButtonPressed$Pre'](event(...args))
const render = (...args) => listeners['Render$Post'](event(...args))
const open = (token, stops) => receive({data: {getString: key => key === 'token' ? token : JSON.stringify(stops)}})
const stops = [
    {name: 'Spring', x: 0, y: 70, z: 100, id: 'one', here: true},
    {name: 'Next', x: 0, y: 70, z: 200, id: ''},
    {name: 'Spring', x: 0, y: 70, z: 300, id: 'two', distance: 3500}
]
open('trip', stops)
assert.deepEqual(sent, [['wanzi_rail_select', {token: 'trip'}]])
for (const y of [60, 160, 260, 160]) render(240, y)
for (const key of ['title', 'here', 'offline', 'ride']) {
    assert.ok(labels.some(label => label.startsWith('wanzi.rail.' + key)))
    for (const language of ['en_us', 'zh_cn']) {
        assert.ok(require(path.join(root, 'assets/wanzi/lang', language + '.json'))['wanzi.rail.' + key])
    }
}
click(240, 60)
click(240, 160)
click(240, 260, 1)
dimension = 'minecraft:the_nether'
click(240, 260)
dimension = 'minecraft:overworld'
offset = 60
render(300, 260)
click(240, 260)
assert.equal(sent.length, 1)
click(300, 260)
assert.equal(screen, null)
assert.deepEqual(sent.pop(), ['wanzi_rail_select', {token: 'trip', station: 'two'}])
offset = 0
stops[1].id = 'just-built'
open('next', stops)
render(240, 160)
click(240, 160)
assert.deepEqual(sent.pop(), ['wanzi_rail_select', {token: 'next', station: 'just-built'}])
open('cancel', stops)
render(240, 160)
listeners.Closing(event())
const count = sent.length
click(240, 160)
assert.equal(sent.length, count)
const boxes = []
graphics.fill = (left, top, right, bottom) => {
    if (bottom - top === 14) boxes.push({left, top, right, bottom})
}
open('crowded', [
    {name: 'Tundra', x: 22, y: 90, z: 0, id: 'north', distance: 2158},
    {name: 'Track Station', x: 0, y: 90, z: 4, id: ''}
])
render(229, 162)
assert.equal(boxes.length, 6)
for (let i = 0; i < boxes.length; i++) {
    const a = boxes[i]
    for (const b of boxes.slice(i + 1)) {
        assert.ok(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, 'station cards overlap')
    }
}
click(200, 162)
assert.ok(screen)
click(251, 158)
assert.deepEqual(sent.pop(), ['wanzi_rail_select', {token: 'crowded', station: 'north'}])
const messages = []
Client.gui = {getChat: () => ({addMessage: message => messages.push(message.getString())})}
open('old', stops)
open('fresh', stops)
const timeout = token => expire({data: {getString: () => token}})
timeout('old')
assert.ok(screen)
timeout('fresh')
assert.equal(screen, null)
assert.deepEqual(messages, ['wanzi.frostline.expired'])
open('closed', stops)
listeners.Closing(event())
const menu = screen = {}
timeout('closed')
assert.equal(screen, menu)
assert.equal(messages.length, 1)
