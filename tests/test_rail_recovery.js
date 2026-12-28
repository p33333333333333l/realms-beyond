const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const code = fs.readFileSync(require.resolve('../railway/rail_choice.js'), 'utf8')
function simulate({speed=0, controlled=false, targetSpeed=-1.4, destination=null, derailed=false}={}) {
    const car = {getControllingPlayer: () => ({isPresent: () => controlled}), getContraption: () => null}
    const train = {speed, targetSpeed, derailed, graph:{}, navigation:{destination}, throttle:1,
        runtime:{paused:true, getSchedule:()=>null}, carriages:{size:()=>3,get:()=>({anyAvailableEntity:()=>car})}}
    let tick
    vm.runInNewContext(code, {Java:{loadClass:()=>({fromString:s=>s, RAILWAYS:{trains:{get:()=>train}}})},
        ServerEvents:{tick:fn=>tick=fn}, NetworkEvents:{dataReceived(){}},console:{info(){}}})
    for (let i=0;i<80;i++) tick({server:{getTickCount:()=>i}})
    return train
}
assert.equal(simulate().targetSpeed,0)
for(const option of [{speed:.1},{controlled:true},{destination:{}},{derailed:true}]) assert.equal(simulate(option).targetSpeed,-1.4)
assert.equal(simulate({destination:{}}).throttle,.8)

function doors({atStation = false, open = true, accepted = true} = {}) {
    let count = 0, receive
    const car = {
        getContraption: () => ({getBlocks: () => ({get: () => ({state: () => ({hasProperty: () => true, getValue: () => open})})})}),
        handlePlayerInteraction() { count++ }
    }
    const train = {currentStation: atStation, navigation: {}, carriages: {get: () => ({anyAvailableEntity: () => car})}}
    class API {
        static fromString(s) { return s }
        static RAILWAYS = {trains: {get: () => train}}
    }
    vm.runInNewContext(code, {Java: {loadClass: () => API}, ServerEvents: {tick() {}},
        NetworkEvents: {dataReceived: (event, fn) => receive = fn},
        global: {frostSelect() { if (accepted) train.navigation.destination = {} }}})
    receive({})
    receive({})
    return count
}
assert.equal(doors(), 6)
assert.equal(doors({atStation: true}), 0)
assert.equal(doors({open: false}), 0)
assert.equal(doors({accepted: false}), 0)

function recover(driverEnd, occupied, seated = false) {
    let tick
    const restored = []
    const driver = {uuid: '@DRIVER@', isPassenger: () => seated, isAlive: () => true, distanceToSqr: () => 1}
    const list = items => ({size: () => items.length, get: i => items[i]})
    const cars = [0, 1, 2].map(index => ({
        getPassengers: () => list(occupied.includes(index) ? [{uuid: 'rider'}] : []),
        getContraption: () => ({getSeats: () => ({size: () => 9, get: i => ({equals: pos => pos === i})}),
            getSeatOf: () => 8}),
        getBoundingBox: () => ({inflate() {}}),
        addSittingPassenger(person, seat) { restored.push([index, person.uuid, seat]) }
    }))
    const train = {carriages: {size: () => 3, get: i => ({anyAvailableEntity: () => cars[i]})}}
    vm.runInNewContext(code, {Java: {loadClass: () => ({fromString: s => s, RAILWAYS: {trains: {get: () => train}}})},
        ServerEvents: {tick: fn => tick = fn}, NetworkEvents: {dataReceived() {}}})
    tick({server: {getTickCount: () => 20,
        overworld: () => ({getEntities: car => list(car === cars[driverEnd] ? [driver] : [])})}})
    return restored
}
for (const end of [0, 2]) {
    assert.deepEqual(recover(end, [2-end]), [[end, '@DRIVER@', 8]])
    assert.deepEqual(recover(end, [end]), [])
    assert.deepEqual(recover(end, [], true), [])
}
