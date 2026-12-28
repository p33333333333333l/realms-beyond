const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const code = fs.readFileSync(require.resolve('../railway/frostline.js'), 'utf8')
const sent = [], messages = [], timers = []
let interact, now = 0
class Car {
    trainId = '@TRAIN@'
    getCarriage() { return {train} }
    toLocalVector() { return {x: 0, y: 1, z: 0} }
    getControllingPlayer() { return {isPresent: () => false} }
}
const car = new Car()
const train = {speed: 0, targetSpeed: 0, navigation: {}, runtime: {paused: true, getSchedule: () => null},
    carriages: {size: () => 3, get: () => ({anyAvailableEntity: () => car})}, graph: {}}
const player = {
    uuid: 'rider', isServerPlayer: () => true, isAlive: () => true, isSpectator: () => false,
    getVehicle: () => car, distanceToSqr: () => 1, position() {},
    server: {scheduleInTicks: (delay, fn) => timers.push({time: now + delay, fn})},
    sendData: (channel, data) => sent.push([channel, data.token]), tell: text => messages.push(text)
}
const snow = {uuid: '@DRIVER@', getVehicle: () => car, isAlive: () => true}
const classes = {CarriageContraptionEntity: Car, InteractionResult: {}, Component: {translatableWithFallback: key => key}}
const context = vm.createContext({global: {}, Java: {loadClass: name => classes[name.split('.').pop()]},
    NativeEvents: {onEvent(name, fn) { if (name.endsWith('EntityInteract')) interact = fn }}})
vm.runInContext(code, context)
context.frostStations = () => [{id: 'stop'}]
const select = (token, station = '') => context.global.frostSelect(player, {getString: key => key === 'token' ? token : station})
function open() {
    player.tickCount = now
    interact({getEntity: () => player, getTarget: () => snow, getHand: () => ({name: () => 'MAIN_HAND'}),
        setCanceled() {}, setCancellationResult() {}})
    const [channel, token] = sent.at(-1)
    assert.equal(channel, 'wanzi_rail_map')
    select(token)
    return token
}
function advance(ticks) {
    const end = now + ticks
    while (now < end) {
        now++
        for (const timer of timers) if (timer.time === now) timer.fn()
    }
}
const old = open()
advance(1)
const active = open()
advance(2399)
assert.equal(sent.length, 2)
assert.deepEqual(messages, [])
advance(1)
assert.deepEqual(sent.at(-1), ['wanzi_rail_expired', active])
select(active, 'stop')
assert.deepEqual(messages, ['wanzi.frostline.expired'])
const next = open()
select(old, 'stop')
advance(2399)
train.speed = 1
select(next, 'stop')
assert.equal(messages.at(-1), 'wanzi.frostline.moving')
advance(1)
assert.equal(sent.length, 4)

train.speed = 0
const first = open(), second = open()
train.speed = 1
select(first, 'stop')
select(second, 'stop')
assert.deepEqual(messages.slice(-2), ['wanzi.frostline.expired', 'wanzi.frostline.moving'])
