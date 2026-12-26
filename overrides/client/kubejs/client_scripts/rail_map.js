const RailMapScreen = Java.loadClass('dev.diorama.MapScreen')
const RailProjection = Java.loadClass('dev.diorama.Projection')
const RailLabel = Java.loadClass('net.minecraft.network.chat.Component')
let railJourney = null

function railText(key) {
    return String(RailLabel.translatable('wanzi.rail.' + key).getString())
}

function railFit(screen, stops) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity
    stops.forEach(stop => {
        let u = RailProjection.u(stop.x, stop.z)
        let v = RailProjection.v(stop.x, stop.y, stop.z)
        left = Math.min(left, u)
        right = Math.max(right, u)
        top = Math.min(top, v)
        bottom = Math.max(bottom, v)
    })
    const zoom = Math.min(1, (screen.width - 108) / Math.max(1, right - left), (screen.height - 96) / Math.max(1, bottom - top))
    screen.lookAt((left + right) / 2, (top + bottom) / 2, zoom, -2147483648)
}

NetworkEvents.dataReceived('wanzi_rail_map', event => {
    const stops = JSON.parse(event.data.getString('stops'))
    if (!stops.length || !Client.player) return
    const token = event.data.getString('token')
    const screen = new RailMapScreen()
    Client.setScreen(screen)
    railJourney = {screen: screen, token: token, stops: stops, pins: []}
    railFit(screen, stops)
    Client.player.sendData('wanzi_rail_select', {token: token})
})

NetworkEvents.dataReceived('wanzi_rail_expired', event => {
    if (!railJourney || railJourney.token !== event.data.getString('token')) return
    const active = Client.screen === railJourney.screen
    railJourney = null
    if (!active) return
    Client.setScreen(null)
    Client.gui.getChat().addMessage(RailLabel.translatable('wanzi.frostline.expired'))
})

function railHit(x, y) {
    let nearest = null, distance = Infinity
    railJourney.pins.forEach(pin => {
        if (x < pin.left || x >= pin.right || Math.abs(y - pin.y) > 8) return
        let d = (pin.x - x) * (pin.x - x) + (pin.y - y) * (pin.y - y)
        if (d < distance) {
            nearest = pin
            distance = d
        }
    })
    return nearest
}

function railCard(g, x, y, label, ink) {
    g.fill(x - 3, y - 7, x + Client.font.width(label) + 3, y + 7, 0xf0132029 | 0)
    g['drawString(net.minecraft.client.gui.Font,java.lang.String,float,float,int,boolean)'](Client.font, label, x, y - 4, ink, false)
}

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Render$Post', event => {
    const screen = event.getScreen()
    if (!railJourney || screen !== railJourney.screen) return
    const pins = []
    railJourney.pins = pins
    const view = screen.view()
    if (!view || String(screen.dimension()) !== 'minecraft:overworld') return
    const g = event.getGuiGraphics()
    const width = screen.width, height = screen.height
    railJourney.stops.forEach(stop => {
        let x = Math.round(view.screenX(RailProjection.u(stop.x, stop.z)))
        let y = Math.round(view.screenY(RailProjection.v(stop.x, stop.y, stop.z)))
        if (x < 12 || x > width - 12 || y < 20 || y > height - 20) return
        let label = String(Client.font.plainSubstrByWidth(stop.name, Math.floor(width / 3)))
        pins.push({stop: stop, x: x, y: y, label: label, left: x - 7, right: x + 7})
    })
    pins.forEach(pin => {
        let size = Client.font.width(pin.label)
        for (let tx of [pin.x + 10, pin.x - size - 10]) {
            let left = tx - 3, right = tx + size + 3
            if (left < 2 || right > width - 2) continue
            if (pins.some(other => other !== pin && Math.abs(pin.y - other.y) < 16 && left < other.right + 2 && right > other.left - 2)) continue
            pin.tx = tx
            pin.left = Math.min(pin.left, left)
            pin.right = Math.max(pin.right, right)
            break
        }
    })
    const hover = railHit(event.getMouseX(), event.getMouseY())
    g.pose().pushPose()
    g.pose().translate(0, 0, 350)
    pins.forEach(pin => {
        let stop = pin.stop, x = pin.x, y = pin.y
        let ink = stop.here ? 0xffd679 : stop.id ? 0x76f5cc : 0xb9c3cd
        let mark = stop.here ? '◆' : stop.id ? '▶' : '×'
        g.fill(x - 7, y - 7, x + 7, y + 7, 0xff132029 | 0)
        g.fill(x - 6, y - 6, x + 6, y + 6, (pin === hover ? 0xffffffff : 0xff000000 | ink) | 0)
        g['drawCenteredString(net.minecraft.client.gui.Font,java.lang.String,int,int,int)'](Client.font, mark, x, y - 4, 0x142630)
        if (pin.tx !== undefined) railCard(g, pin.tx, y, pin.label, ink)
    })
    const title = hover && hover.tx === undefined ? hover.label : railText('title')
    railCard(g, Math.floor((width - Client.font.width(title)) / 2), 26, title, 0xffe5b2)
    if (hover) {
        let target = hover.stop
        let tip = target.here ? railText('here') : target.id ? railText('ride') + ' · ' + Math.round(target.distance) + ' m' : railText('offline')
        let info = tip + '   X ' + Math.round(target.x) + '   Z ' + Math.round(target.z)
        railCard(g, Math.floor((width - Client.font.width(info)) / 2), height - 29, info, 0xffffff)
    }
    g.pose().popPose()
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$MouseButtonPressed$Pre', event => {
    if (!railJourney || event.getScreen() !== railJourney.screen || event.getButton() !== 0) return
    if (String(railJourney.screen.dimension()) !== 'minecraft:overworld') return
    const pin = railHit(event.getMouseX(), event.getMouseY())
    if (!pin) return
    event.setCanceled(true)
    if (pin.stop.here || !pin.stop.id) return
    Client.player.sendData('wanzi_rail_select', {token: railJourney.token, station: pin.stop.id})
    Client.setScreen(null)
})

NativeEvents.onEvent('net.neoforged.neoforge.client.event.ScreenEvent$Closing', event => {
    if (railJourney && event.getScreen() === railJourney.screen) railJourney = null
})
