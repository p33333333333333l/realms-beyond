const FrostPoint = Java.loadClass('com.simibubi.create.content.trains.graph.EdgePointType')
const FrostCar = Java.loadClass('com.simibubi.create.content.trains.entity.CarriageContraptionEntity')
const FrostResult = Java.loadClass('net.minecraft.world.InteractionResult')
const FrostText = Java.loadClass('net.minecraft.network.chat.Component')
const FrostCreate = Java.loadClass('com.simibubi.create.Create')
const frostRequests = {}
let frostRequestId = 0
const FrostJourneys = Java.loadClass('wanzi.rail.Journeys')
let frostTransfer = null
function frostDepart(train, snow, path) {
    let car = snow.getVehicle()
    let cab = train.carriages.get(path.distance < 0 ? 2 : 0).anyAvailableEntity()
    if (!car || !cab) return false
    if (cab !== car) {
        snow.stopRiding()
        snow.setPos(cab.getX(), cab.getY()+1, cab.getZ())
        cab.addSittingPassenger(snow, 8)
        if (snow.getVehicle() !== cab) {
            car.addSittingPassenger(snow, 8)
            return false
        }
    }
    train.navigation.startNavigation(path)
    return !!train.navigation.destination
}
function frostContinue(server) {
    let job = frostTransfer
    if (!job) return
    let train = FrostCreate.RAILWAYS.trains.get(job.train)
    if (!train || train.derailed || train.invalid || !train.graph || train.runtime.getSchedule() || !train.runtime.paused) {
        frostTransfer = null
        return
    }
    let passenger = server.getPlayerList()["getPlayer(java.util.UUID)"](job.passenger)
    let vehicle = passenger && passenger.getVehicle()
    if (!(vehicle instanceof FrostCar) || String(vehicle.trainId) !== String(job.train)) {
        frostTransfer = null
        return
    }
    let missingCar = false
    for (let i = 0; i < 3; i++) {
        let car = train.carriages.get(i).anyAvailableEntity()
        if (!car) missingCar = true
        else if (car.getControllingPlayer().isPresent()) {
            frostTransfer = null
            return
        }
    }
    if (train.navigation.destination) {
        if (String(train.navigation.destination.id) !== job.via) frostTransfer = null
        return
    }
    if (train.speed !== 0 || train.targetSpeed !== 0 || String(train.currentStation) !== job.via) {
        frostTransfer = null
        return
    }
    if (server.getTickCount() % 10 !== 0 || ++job.wait < 5) return
    if (missingCar) {
        if (job.wait >= 20) frostTransfer = null
        return
    }
    let snow = null
    for (let i = 0; i < 3; i++) {
        let car = train.carriages.get(i).anyAvailableEntity()
        let riders = car.getPassengers()
        for (let j = 0; j < riders.size(); j++) {
            if (String(riders.get(j).uuid) === job.driver) snow = riders.get(j)
        }
    }
    if (!snow && job.wait < 15) return
    frostTransfer = null
    let points = train.graph.getPoints(FrostPoint.STATION).iterator()
    while (snow && points.hasNext()) {
        let stop = points.next()
        if (String(stop.id) !== job.id || String(stop.name) !== job.platformName) continue
        let trip = new FrostJourneys(train).route(stop)
        if (!trip || trip.changes() >= job.changes || !frostDepart(train, snow, trip.first())) break
        if (trip.changes()) {
            job.changes = trip.changes()
            job.via = String(trip.first().destination.id)
            job.wait = 0
            frostTransfer = job
        }
        passenger.tell(frostText('bound', '下一站：').append(frostStationName(trip.first().destination)))
        return
    }
    passenger.tell(frostText('lost', '线路有变，请重新选站。'))
}
NativeEvents.onEvent('net.neoforged.neoforge.event.tick.ServerTickEvent$Post', event => {
    if (frostTransfer) frostContinue(event.getServer())
})
function frostPlatforms() {
    let platforms = []
    let networks = FrostCreate.RAILWAYS.trackNetworks.values().iterator()
    while (networks.hasNext()) {
        let graph = networks.next()
        let points = graph.getPoints(FrostPoint.STATION).iterator()
        while (points.hasNext()) {
            let point = points.next()
            if (String(point.getBlockEntityDimension().location()) !== 'minecraft:overworld') continue
            let pos = point.getBlockEntityPos()
            let x = pos.getX(), y = pos.getY(), z = pos.getZ(), name = String(point.name)
            platforms.push({graph:graph, point:point, x:x, y:y, z:z, name:name})
        }
    }
    return platforms
}
function frostStationName(point, platforms) {
    let name = String(point.name)
    if (name !== 'Track Station') return name
    let pos = point.getBlockEntityPos()
    let x = pos.getX(), y = pos.getY(), z = pos.getZ()
    let named = (platforms || frostPlatforms()).find(other => {
        if (other.y !== y || other.name === 'Track Station') return false
        let dx = Math.abs(other.x-x), dz = Math.abs(other.z-z)
        return (dx === 81 && (dz === 0 || dz === 6)) || (dz === 81 && (dx === 0 || dx === 6))
            || (dx === 6 && dz === 0) || (dz === 6 && dx === 0)
    })
    return named ? named.name : '未命名站'
}
function frostStations(train) {
    let groups = [], platforms = frostPlatforms()
    let journeys = new FrostJourneys(train)
    for (let stop of platforms) {
        let x = stop.x, y = stop.y, z = stop.z, point = stop.point
        let name = frostStationName(point, platforms)
        let hub = groups.find(h => h.name === name && Math.abs(y - h.y) < 6 && (x-h.x)*(x-h.x)+(z-h.z)*(z-h.z) <= 96*96)
        if (!hub) {
            hub = { x:x, y:y, z:z, name:name, count:0, id:'', distance:0, here:false }
            groups.push(hub)
        }
        hub.count++
        hub.x += (x-hub.x)/hub.count
        hub.z += (z-hub.z)/hub.count
        if (String(point.getId()) === String(train.currentStation)) hub.here = true
        if (String(stop.graph.id) !== String(train.graph.id)) continue
        let trip = journeys.route(point)
        if (!trip) continue
        let changes = trip.changes()
        if (!hub.id || changes < hub.changes || (changes === hub.changes && trip.length() < hub.distance)) {
            hub.changes = changes
            hub.id = String(point.getId())
            hub.platformName = stop.name
            hub.distance = trip.length()
        }
    }
    return groups
}
global.frostSelect = (player, data) => {
    let key = String(player.uuid)
    let request = frostRequests[key]
    let id = data.getString('station')
    if (!request || request.player !== player || request.token !== data.getString('token')) {
        if (id) player.tell(frostText('expired', '选站已超时，请重新右键雪人。'))
        return
    }
    if (!id) {
        request.open = true
        return
    }
    delete frostRequests[key]
    request.choose(id)
}
function frostText(key, text) {
    return FrostText.translatableWithFallback('wanzi.frostline.' + key, text)
}
function frostSeat(player, car) {
    if (player.getVehicle() === car) return true
    if (player.isPassenger()) return false
    let body = car.getContraption()
    let riders = car.getPassengers()
    for (let i of [3, 0, 1, 2, 4, 5, 6, 7]) {
        let pos = body.getSeats().get(i)
        let free = true
        for (let j = 0; j < riders.size(); j++) {
            if (pos.equals(body.getSeatOf(riders.get(j).uuid))) free = false
        }
        if (!free) continue
        car.addSittingPassenger(player, i)
        return player.getVehicle() === car
    }
    return false
}
NativeEvents.onEvent('net.neoforged.neoforge.event.entity.player.PlayerInteractEvent$EntityInteract', event => {
    if (!event.getEntity().isServerPlayer()) return
    let snow = event.getTarget()
    if (String(snow.uuid) !== '@DRIVER@') return
    event.setCanceled(true)
    event.setCancellationResult(FrostResult.SUCCESS)
    let player = event.getEntity()
    if (player.isSpectator() || event.getHand().name() !== 'MAIN_HAND') return
    let car = snow.getVehicle()
    if (!(car instanceof FrostCar) || String(car.trainId) !== '@TRAIN@') return
    let train = car.getCarriage().train
    let origin = String(train.currentStation)
    let ready = () => {
        if (!snow.isAlive() || !player.isAlive() || player.isSpectator() || snow.getVehicle() !== car || player.level !== snow.level || player.distanceToSqr(snow) > 16) return false
        let local = car.toLocalVector(player.position(), 1)
        if (player.getVehicle() !== car && (local.x < -1 || local.x > 2 || local.y < 0.5 || local.y > 2.5 || local.z < -2 || local.z > 6)) {
            player.tell(frostText('board', '请进入驾驶室旁的过道，再右键列车长。'))
            return false
        }
        if (frostTransfer || train.navigation.destination || train.speed !== 0 || train.targetSpeed !== 0 || String(train.currentStation) !== origin) {
            player.tell(frostText('moving', '列车已经出发，停稳后再选站。'))
            return false
        }
        if (train.derailed || train.invalid || !train.graph || train.runtime.getSchedule() || !train.runtime.paused || train.carriages.size() !== 3) return false
        for (let i = 0; i < 3; i++) {
            let part = train.carriages.get(i).anyAvailableEntity()
            if (!part || part.getControllingPlayer().isPresent()) {
                player.tell(frostText('busy', '请先松开驾驶台，等整列车停稳。'))
                return false
            }
        }
        return true
    }
    if (!ready()) return
    let groups = frostStations(train)
    let key = String(player.uuid)
    let token = key + '/' + (++frostRequestId)
    let choose = id => {
        if (!ready()) return
        let target = groups.find(h => h.id === id && !h.here)
        if (!target) return
        let points = train.graph.getPoints(FrostPoint.STATION).iterator()
        while (points.hasNext()) {
            let point = points.next()
            if (String(point.getId()) !== id || String(point.name) !== target.platformName) continue
            let trip = new FrostJourneys(train).route(point)
            if (!trip) break
            if (!frostSeat(player, car)) return player.tell(frostText('full', '这节车厢没有空座，请稍等。'))
            if (!frostDepart(train, snow, trip.first())) break
            if (trip.changes()) {
                frostTransfer = {train:car.trainId, passenger:player.uuid, driver:String(snow.uuid),
                    id:id, platformName:target.platformName, via:String(trip.first().destination.id), changes:trip.changes(), wait:0}
                player.tell(frostText('via', '途中自动换向，请保持就座。下一站：').append(frostStationName(trip.first().destination)))
            } else player.tell(frostText('bound', '下一站：').append(target.name))
            return
        }
        player.tell(frostText('lost', '线路有变，请重新选站。'))
    }
    let request = { token:token, player:player, open:false, choose:choose }
    frostRequests[key] = request
    player.sendData('wanzi_rail_map', {token:token, stops:JSON.stringify(groups)})
    player.server.scheduleInTicks(60, () => {
        if (frostRequests[key] === request && !request.open) player.tell(frostText('update', '请更新测试包后再右键雪人，在大地图点选车站。'))
    })
    player.server.scheduleInTicks(2400, () => {
        if (frostRequests[key] !== request) return
        delete frostRequests[key]
        if (request.open) player.sendData('wanzi_rail_expired', {token:token})
    })
})
