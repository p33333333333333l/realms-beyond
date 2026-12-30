const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const code = fs.readFileSync(require.resolve('../railway/frostline.js'), 'utf8')
const sent = [], messages = [], timers = []
let interact, now = 0
class Car {
    trainId = '@TRAIN@'
    getPassengers() { return {size: () => 1, get: () => snow} }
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
const classes = {CarriageContraptionEntity: Car, InteractionResult: {}, EdgePointType: {}, Component: {translatableWithFallback: key => key}}
const iterable = items => ({iterator() {
    let i = 0
    return {hasNext: () => i < items.length, next: () => items[i++]}
}})
function platform(x, y, z, name, distance, transfer) {
    const id = `${x}/${z}`
    return {id, getId: () => id, name, distance, transfer,
        getBlockEntityPos: () => ({getX: () => x, getY: () => y, getZ: () => z}),
        getBlockEntityDimension: () => ({location: () => 'minecraft:overworld'})}
}
const via = platform(2536, 74, 1344, 'Track Station', 100)
const end = platform(1175, 79, -5824, 'Track Station', 200, via)
const points = [via, platform(2455, 74, 1344, '平野站', 90), end, platform(1256, 79, -5830, '白峡站', 250, via)]
train.graph.getPoints = () => iterable(points)
classes.Create = {RAILWAYS: {trains: {get: () => train}, trackNetworks: {values: () => iterable([train.graph])}}}
classes.Journeys = class {
    route(point) {
        const change = !train.currentStation && point.transfer
        return {changes: () => change ? 1 : 0, length: () => point.distance,
            first: () => ({distance: point.distance, destination: change || point})}
    }
}
const context = vm.createContext({global: {}, Java: {loadClass: name => classes[name.split('.').pop()]},
    NativeEvents: {onEvent(name, fn) { if (name.endsWith('EntityInteract')) interact = fn }}})
vm.runInContext(code, context)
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

train.speed = 0
train.navigation.startNavigation = path => { train.navigation.destination = path.destination }
classes.Component.translatableWithFallback = (key, text) => ({append: name => text + name})
const hubs = context.frostStations(train)
assert.equal(hubs.find(h => h.name === '平野站').id, points[1].id)
const destination = hubs.find(h => h.name === '白峡站')
assert.equal(destination.id, end.id)
select(open(), destination.id)
assert.equal(train.navigation.destination, via)
train.currentStation = via.id
train.navigation.destination = null
for (let t = 10; t <= 50; t += 10) {
    context.frostContinue({getTickCount: () => t, getPlayerList: () => ({'getPlayer(java.util.UUID)': () => player})})
}
assert.equal(train.navigation.destination, end)
assert.deepEqual(messages.slice(-2), ['途中自动换向，请保持就座。下一站：平野站', '下一站：白峡站'])
