const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const script = fs.readFileSync(require.resolve('../railway/frostline.js'), 'utf8')

function transfer({aboard = true, controlled = false, via = 'middle', changes = 0, missing = false, interrupt, at = 1} = {}) {
    const stop = {id: 'end', name: '终点'}
    let seat, driverCar, starts = 0
    const driver = {
        uuid: 'driver', getVehicle: () => driverCar,
        stopRiding() { driverCar = null }, setPos() {}
    }
    class Car {
        trainId = 'express'
        getX() { return 0 }
        getY() { return 0 }
        getZ() { return 0 }
        getControllingPlayer() { return {isPresent: () => controlled} }
        getPassengers() { return {size: () => driverCar === this ? 1 : 0, get: () => driver} }
        addSittingPassenger(entity, index) {
            assert.equal(entity, driver)
            seat = index
            driverCar = this
        }
    }
    const cars = [new Car(), new Car(), new Car()]
    driverCar = cars[0]
    const train = {
        speed: 0, targetSpeed: 0, currentStation: via,
        runtime: {getSchedule: () => null, paused: true},
        graph: {getPoints: () => ({iterator() {
            let available = true
            return {hasNext: () => available, next() { available = false; return stop }}
        }})},
        carriages: {get: i => ({anyAvailableEntity: () => cars[i]})},
        navigation: {startNavigation(path) { starts++; this.destination = path.destination }}
    }
    const passenger = {getVehicle: () => aboard ? cars[0] : null, tell() {}}
    const server = {getPlayerList: () => ({'getPlayer(java.util.UUID)': () => passenger})}
    const classes = {
        CarriageContraptionEntity: Car,
        Create: {RAILWAYS: {trains: {get: () => train}}},
        Component: {translatableWithFallback: () => ({append() {}})},
        EdgePointType: {},
        Journeys: class {
            route(point) {
                assert.equal(point, stop)
                return missing ? null : {changes: () => changes, first: () => ({distance: -100, destination: stop})}
            }
        }
    }
    let tick, time = 0
    server.getTickCount = () => time
    const context = vm.createContext({server, global: {}, NativeEvents: {onEvent(name, fn) {
        if (name.endsWith('ServerTickEvent$Post')) tick = fn
    }},
        Java: {loadClass: name => classes[name.split('.').pop()]}})
    vm.runInContext(script, context)
    vm.runInContext(`frostTransfer = {train:'express', via:'middle', id:'end', platformName:'终点', driver:'driver', changes:1, wait:0}`, context)
    train.navigation.destination = {id: 'middle'}
    for (time = 1; time <= 240; time++) {
        if (time === at && interrupt === 'rename') stop.name = '新站名'
        if (time === 11) train.navigation.destination = null
        if (time === at && interrupt === 'leave') aboard = false
        if (time === at && interrupt === 'drive') controlled = true
        tick({getServer: () => server})
        if (time === at && interrupt === 'leave') aboard = true
        if (time === at && interrupt === 'drive') controlled = false
        if (time < 60) assert.equal(starts, 0)
    }
    assert.equal(vm.runInContext('frostTransfer', context), null)
    if (starts) {
        assert.equal(driverCar, cars[2])
        assert.equal(seat, 8)
        assert.equal(train.navigation.destination, stop)
    }
    return starts
}

assert.equal(transfer(), 1)
for (const reason of [{aboard:false}, {controlled:true}, {via:'wrong'}, {changes:1}, {missing:true}]) {
    assert.equal(transfer(reason), 0)
}
for (const interrupt of ['leave', 'drive', 'rename']) {
    for (const at of [3, 23]) assert.equal(transfer({interrupt, at}), 0, `${interrupt} at tick ${at}`)
}
