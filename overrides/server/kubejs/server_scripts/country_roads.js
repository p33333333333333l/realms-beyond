const RoadColumns = Java.loadClass('io.github.profetgit.countryroads.world.RoadColumns')
const RoadGate = Java.loadClass('io.github.profetgit.countryroads.plan.RoadGate')
const RoadRetrofit = Java.loadClass('io.github.profetgit.countryroads.retro.Retrofit')
const RoadConfig = Java.loadClass('io.github.profetgit.countryroads.Config')

let roadCenter = 0
let roadRow = -4
function advanceRoadRow() {
    roadCenter = 0
    if (++roadRow > 4) roadRow = -4
}
ServerEvents.tick(event => {
    const server = event.server
    if (server.getTickCount() % 5 || RoadGate.stopping || RoadRetrofit.paused || !RoadConfig.get().roadsInOldChunks) return
    const level = server.overworld()
    const players = level.players
    if (roadCenter > players.size()) advanceRoadRow()
    const pos = roadCenter === 0 ? level.getSharedSpawnPos() : players.get(roadCenter - 1)
    const cx = Math.floor(pos.getX() / 16)
    const cz = Math.floor(pos.getZ() / 16) + roadRow
    if (++roadCenter > players.size()) advanceRoadRow()

    const source = level.getChunkSource()
    for (let x = cx - 4; x <= cx + 4; x++) {
        let chunk = source.getChunkNow(x, cz)
        if (!chunk || RoadColumns.handled(chunk) || RoadGate.deferred(chunk.getPos())) continue
        RoadRetrofit.onLoad(level, chunk, false)
    }
})
