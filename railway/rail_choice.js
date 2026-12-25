NetworkEvents.dataReceived('wanzi_rail_select', event => global.frostSelect(event.player, event.data))

const DriverUUID = Java.loadClass('java.util.UUID')
const DriverCreate = Java.loadClass('com.simibubi.create.Create')
const driverId = '@DRIVER@'
const expressId = DriverUUID.fromString('@TRAIN@')
ServerEvents.tick(event => {
    if (event.server.getTickCount() % 20 !== 0) return
    const train = DriverCreate.RAILWAYS.trains.get(expressId)
    if (!train || train.carriages.size() !== 3) return
    for (let index = 0; index <= 2; index += 2) {
        let car = train.carriages.get(index).anyAvailableEntity()
        if (!car) continue
        let body = car.getContraption()
        if (!body || body.getSeats().size() !== 9) continue
        let seat = body.getSeats().get(8)
        let riders = car.getPassengers()
        for (let i = 0; i < riders.size(); i++) {
            if (seat.equals(body.getSeatOf(riders.get(i).uuid))) return
        }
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
