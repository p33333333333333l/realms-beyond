// Create: Let The Adventure Begin 4.1.1 (NeoForge metadata says 4.1.0).
// Keep the castle encounter and assembly commands, without changing world rules.
ServerEvents.generateData('after_mods', event => {
    if (!Platform.isLoaded('create_ltab') || String(Platform.getInfo('create_ltab').getVersion()) !== '4.1.0') return

    function emit(name, commands) {
        event.text('create_ltab:function/' + name + '.mcfunction', commands.join('\n') + '\n')
    }
    function controller(index, condition, action) {
        return 'execute at @n[tag=evoker_command_block' + index + '] run setblock ~ ~ ~ minecraft:repeating_command_block'
            + '{auto:true,Command:"execute ' + condition + ' run function create_ltab:evoker/evoker_' + action + '"}'
    }
    emit('evoker/evoker_trigger', [
        controller(1, 'as @n[tag=evoker_evoker] at @n[tag=evoker_evoker]', 'tick'),
        controller(2, 'unless entity @n[tag=evoker_evoker] at @n[tag=evoker_point] as @n[tag=evoker_point]', 'kill'),
        'advancement revoke @s only create_ltab:evoker_trigger',
        'execute at @n[tag=evoker_point] run function create_ltab:evoker/evoker_spawn'
    ])

    const directions = ['north', 'east', 'south', 'west', 'up', 'down']
    function mill(name, replacement) {
        const commands = directions.map(facing => 'fill ^-10 ^-10 ^-10 ^10 ^10 ^10 create:' + replacement(facing)
            + ' replace create:clockwork_bearing[facing=' + facing + ']')
        for (const position of ['^ ^ ^-1', '^ ^-1 ^-2', '^ ^ ^-2', '~ ~ ~']) {
            commands.push('setblock ' + position + ' air')
        }
        emit(name, commands)
    }
    const axes = { north: 'z', east: 'x', south: 'z', west: 'x', up: 'y', down: 'y' }
    mill('waterwheel', facing => 'water_wheel[facing=' + facing + ']')
    mill('waterwheellarge', facing => 'large_water_wheel[axis=' + axes[facing] + ']')
    mill('wind_mill', facing => 'windmill_bearing[facing=' + facing + ']{QueueAssembly:true'
        + (facing === 'east' || facing === 'south' ? ',ScrollValue:1' : '') + '}')
})
