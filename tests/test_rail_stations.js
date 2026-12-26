const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const code = fs.readFileSync(require.resolve('../railway/frostline.js'), 'utf8')
const iterable = items => ({iterator() {
    let i = 0
    return {hasNext: () => i < items.length, next: () => items[i++]}
}})
function platform(x, z, name, distance, changes = 0) {
    return {name, distance, changes, getId: () => `${x}/${z}`,
        getBlockEntityPos: () => ({getX: () => x, getY: () => 72, getZ: () => z}),
        getBlockEntityDimension: () => ({location: () => 'minecraft:overworld'})}
}
function stops(points, currentStation) {
    const graph = {id: 'main', getPoints: () => iterable(points)}
    const classes = {
        Create: {RAILWAYS: {trackNetworks: {values: () => iterable([graph])}}},
        Journeys: class { route(p) { return p.distance ? {length: () => p.distance, changes: () => p.changes} : null } },
        EdgePointType: {}
    }
    const context = vm.createContext({global: {}, NativeEvents: {onEvent() {}}, Java: {loadClass: name => classes[name.split('.').pop()]}})
    vm.runInContext(code, context)
    return context.frostStations({graph, currentStation})
}
const points = [platform(832,-4504,'Track Station',80), platform(838,-4504,'Track Station'),
    platform(832,-4585,'云川站',161), platform(838,-4585,'云川站')]
for (const order of [points, points.slice().reverse()]) {
    const markers = stops(order, '838/-4585')
    assert.equal(markers.length, 1)
    assert.equal(markers[0].name, '云川站')
    assert.equal(markers[0].count, 4)
    assert.equal(markers[0].here, true)
    assert.equal(markers[0].id, '832/-4504')
    assert.equal(markers[0].distance, 80)
}
assert.equal(stops([...points, platform(850,-4500,'山口站')]).length, 2)
assert.equal(stops(points.slice(0,2))[0].name, '未命名站')
for (const [near, far, expected] of [[1, 0, 161], [2, 1, 161], [1, 1, 80]]) {
    const choices = [platform(20, 0, 'Track Station', 80, near), platform(26, 0, '东站', 161, far)]
    for (const order of [choices, choices.slice().reverse()]) {
        const [hub] = stops(order)
        assert.equal(hub.distance, expected)
        assert.equal(hub.platformName, expected === 80 ? 'Track Station' : '东站')
    }
}
