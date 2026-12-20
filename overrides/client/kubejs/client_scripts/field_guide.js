// Keybind components resolve on the player's client, including after a rebind.
ItemEvents.modifyTooltips(event => {
    const key = id => Text.yellow(Text.keybind(id))
    const use = key('key.use')
    const jump = key('key.jump')
    const slots = key('key.curios.open.desc')
    function hint(item, line) {
        event.add(item, [Text.gray(line)])
    }

    hint('minecraft:lantern', Text.join('关掉背包，按 ', key('key.travelers_lantern.toggle'), ' 把灯挂在腰间'))
    hint('minecraft:spyglass', Text.join('放在背包里也能用。按住 ', key('key.spyglass-improvements.use'), '，滚轮调远近'))
    hint('satchels:satchel', Text.join('按 ', slots, ' 装到挎包槽，按 ', key('key.satchels.toggle_satchel'), ' 换一排快捷栏'))
    hint('vc_gliders:paraglider_wood', Text.join('按 ', slots, ' 装到背饰槽，下落时按 ', jump, ' 开伞'))
    hint('naturescompass:naturescompass', '想骑蜻蜓翻山？带几个发条齿轮去丛林找找')
    event.add('clockwork:clockwork_gear', [
        Text.gray(Text.join('对着破损的蜻蜓按 ', use, ' 修理，每次用一个齿轮')),
        Text.gray(Text.join('修好后空手骑上，按住 ', jump, ' 起飞'))
    ])
    hint('minecraft:elytra', '想省点烟花？用发条齿轮把鞘翅改成发条翼翅')
    hint('clockwork:clockwork_wings', Text.join('穿在胸甲栏，滑翔半秒后再按 ', jump, ' 振翅加速'))
    hint('quark:backpack', '穿在胸甲栏，清空后才能卸下')
    hint('quark:bonded_leather', '做背包时，可以代替劫掠兽皮')
    hint('minecraft:compass', '配树苗找群系，配蜘蛛网找遗迹')
    hint('minecraft:map', Text.join('想记住这里？按 ', key('key.diorama.new_waypoint'), ' 标记，按 ', key('key.diorama.open_map'), ' 看地图'))
    hint('create:wheat_flour', '加一桶水做面团，也能用鼓风机水洗')
    hint('kaleidoscope_cookery:flour', '加一桶水做生面团，用鼓风机水洗做面团')
    for (const dough of ['create:dough', 'kaleidoscope_cookery:raw_dough']) {
        hint(dough, '放进熔炉烤面包，或配上生肉和蔬菜做裹馅面食')
    }
    hint('kaleidoscope_cookery:stuffed_dough_food', '蒸笼蒸包子，汤锅煮饺子，炒锅煎馅饼')
    hint('cratedelight:bread_bag', '放进合成栏，拆回九个面包')
    hint('fishermens_trap:fishtrap', '放进河里，旁边留一格水。试试用面包作饵')
    hint('dinnerware:oak_plate', Text.join('先摆盘，再放上食物。空手按 ', use, ' 尝一口'))
    hint('minecraft:smoker', '缺树脂？针叶林里偶尔能找到采脂人的营地')
    hint('nomansland:tap', '装在云杉或松树的树干上，正下方放空炼药锅')
    hint('nomansland:resin', Text.join('空手对着树下的锅按 ', use, '，每层能取两份'))
})
