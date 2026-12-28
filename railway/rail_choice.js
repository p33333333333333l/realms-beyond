const DoorPos = Java.loadClass('net.minecraft.core.BlockPos')
const DoorDirection = Java.loadClass('net.minecraft.core.Direction')
const DoorHand = Java.loadClass('net.minecraft.world.InteractionHand')
const DoorStates = Java.loadClass('net.minecraft.world.level.block.state.properties.BlockStateProperties')
function closeDepartingDoors(player, train) {
    for (let i = 0; i < 3; i++) {
        let car = train.carriages.get(i).anyAvailableEntity()
        if (!car) continue
        for (let pos of [new DoorPos(-1,1,-1), new DoorPos(1,1,4)]) {
            let block = car.getContraption().getBlocks().get(pos)
            if (block && block.state().hasProperty(DoorStates.OPEN) && block.state().getValue(DoorStates.OPEN)) {
                car.handlePlayerInteraction(player, pos, DoorDirection.UP, DoorHand.MAIN_HAND)
            }
        }
    }
}
NetworkEvents.dataReceived('wanzi_rail_select', event => {
    let train = DriverCreate.RAILWAYS.trains.get(expressId)
    let before = train && train.navigation.destination
    global.frostSelect(event.player, event.data)
    if (train && !before && train.navigation.destination && !train.currentStation) closeDepartingDoors(event.player, train)
})

const DriverUUID = Java.loadClass('java.util.UUID')
const DriverCreate = Java.loadClass('com.simibubi.create.Create')
const driverId = '@DRIVER@'
const expressId = DriverUUID.fromString('@TRAIN@')
ServerEvents.tick(event => {
    if (event.server.getTickCount() % 20 !== 0) return
    const train = DriverCreate.RAILWAYS.trains.get(expressId)
    if (!train || train.carriages.size() !== 3) return
    if (!train.invalid && !train.derailed && train.graph && train.runtime.paused && !train.runtime.getSchedule()) {
        if (train.navigation.destination) {
            train.throttle = Math.min(train.throttle, 0.8)
        } else if (!train.currentStation && train.speed === 0 && train.targetSpeed !== 0) {
            let manual = false
            for (let i = 0; i < 3; i++) {
                let part = train.carriages.get(i).anyAvailableEntity()
                if (part && part.getControllingPlayer().isPresent()) manual = true
            }
            if (!manual) {
                train.targetSpeed = 0
                console.info('Frostline: cleared stale throttle after interrupted navigation')
            }
        }
    }
    for (let index = 0; index <= 2; index += 2) {
        let car = train.carriages.get(index).anyAvailableEntity()
        if (!car) continue
        let body = car.getContraption()
        if (!body || body.getSeats().size() !== 9) continue
        let seat = body.getSeats().get(8)
        let riders = car.getPassengers()
        let occupied = false
        for (let i = 0; i < riders.size(); i++) {
            if (seat.equals(body.getSeatOf(riders.get(i).uuid))) {
                occupied = true
                break
            }
        }
        if (occupied) continue
        let nearby = event.server.overworld().getEntities(car, car.getBoundingBox().inflate(1))
        let driver = null
        for (let j = 0; j < nearby.size(); j++) {
            if (String(nearby.get(j).uuid) === driverId) driver = nearby.get(j)
        }
        if (!driver || driver.isPassenger() || !driver.isAlive() || driver.distanceToSqr(car) > 49) continue
        car.addSittingPassenger(driver, 8)
        return
    }
})
