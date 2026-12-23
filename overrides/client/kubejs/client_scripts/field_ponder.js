Ponder.registry(event => {
  const tap = 'nomansland:tap'
  const resin = 'nomansland:resin'
  const trap = 'fishermens_trap:fishtrap'

  event.create([tap, resin, 'minecraft:smoker']).scene('wanzi_resin', '在树下接一锅树脂', (scene, util) => {
    const world = scene.world
    const select = util.select
    const spout = [2, 2, 1]
    const pot = [2, 1, 1]
    const bark = [2.5, 2.5, 2]
    const rim = [2.5, 1.8, 1.5]
    scene.configureBasePlate(0, 0, 5)
    scene.scaleSceneView(0.56)
    scene.setSceneOffsetY(-1.5)
    world.setBlocks(select.layer(0), 'minecraft:grass_block', false)
    world.setBlocks(select.fromTo(1, 0, 1, 3, 0, 2), 'minecraft:podzol', false)
    world.setBlock([3, 0, 3], 'minecraft:podzol', false)
    scene.showBasePlate()
    world.setBlock([0, 1, 2], 'minecraft:fern', false)
    world.setBlock([3, 1, 1], 'minecraft:red_mushroom', false)
    world.setBlocks(select.fromTo(2, 1, 2, 2, 5, 2), 'minecraft:spruce_log[axis=y]', false)
    world.showSection(select.layers(1, 3), 'down')
    scene.idle(8)

    const foliage = []
    for (let y = 4; y <= 7; y++) {
      var radius = y === 4 ? 2 : y === 7 ? 0 : 1
      for (let x = 2 - radius; x <= 2 + radius; x++) {
        for (let z = 2 - radius; z <= 2 + radius; z++) {
          var reach = Math.abs(x - 2) + Math.abs(z - 2)
          var distance = reach + Math.max(0, y - 5)
          if (!distance || reach > radius) continue
          foliage.push([x, y, z])
          world.setBlock([x, y, z], 'minecraft:spruce_leaves[persistent=false,distance=' + distance + ']', false)
        }
      }
    }
    world.showIndependentSectionImmediately(select.layers(4, 4))
    const Element = Java.loadClass('com.almostreliable.ponderjs.api.CustomPonderSceneElement')
    const RenderType = Java.loadClass('net.minecraft.client.renderer.RenderType')
    const Renderer = Java.loadClass('net.minecraft.client.renderer.LevelRenderer')
    scene.addInstruction(current => {
      const core = new Element()
      core.forceApplyFade(1)
      core.onRenderFirst(context => {
        const pose = context.getGraphics().pose()
        const buffer = context.getBuffer().getBuffer(RenderType.debugFilledBox())
        for (var pos of foliage) {
          var x = pos[0], y = pos[1], z = pos[2]
          Renderer.addChainedFilledBoxVertices(pose, buffer, x + 0.01, y + 0.01, z + 0.01,
            x + 0.99, y + 0.99, z + 0.99, 0.055, 0.15, 0.09, 1)
        }
      })
      current.addElement(core)
    })
    scene.idle(20)
    scene.text(85, '找一棵枝叶茂密的云杉或松树。光有原木柱可不行。', [2.5, 5.5, 1.5])
    scene.idle(92)

    scene.text(85, '在没去皮的树干侧面装一个铁龙头。每棵树只装一个。', bark).attachKeyFrame()
    scene.idle(20)
    scene.showControls(30, bark, PonderPointing.RIGHT).rightClick().withItem(tap)
    scene.idle(25)
    world.setBlock(spout, tap + '[facing=north,closed=false]', true)
    scene.idle(48)
    scene.text(80, '龙头装好就是开的。在它正下方放一口空炼药锅。', [2.5, 1.5, 1.5])
    scene.overlay.showOutline(PonderPalette.GREEN, 'pot', select.position(pot), 40)
    scene.idle(20)
    scene.showControls(28, [2.5, 1, 1.5], PonderPointing.RIGHT).rightClick().withItem('minecraft:cauldron')
    scene.idle(20)
    world.setBlock(pot, 'minecraft:cauldron', true)
    scene.idle(48)

    scene.text(85, '在附近活动约 15～30 分钟，锅里就会积一层树脂。', [2.5, 2.1, 1.5]).attachKeyFrame()
    scene.idle(50)
    world.setBlock(pot, 'nomansland:resin_cauldron[level=1]', false)
    scene.overlay.showOutline(PonderPalette.OUTPUT, 'resin', select.position(pot), 32)
    scene.idle(43)
    scene.text(80, '不用等锅装满。空手右键点锅，每层取出两份。', rim)
    scene.idle(15)
    scene.showControls(28, rim, PonderPointing.RIGHT).rightClick()
    scene.idle(26)
    world.setBlock(pot, 'minecraft:cauldron', false)
    world.createItemEntity([2.5, 2, 1.4], [-0.09, 0.16, -0.04], resin)
    world.createItemEntity([2.5, 2, 1.4], [0.09, 0.16, -0.04], resin)
    scene.idle(48)
    world.setBlock([0, 1, 4], 'minecraft:smoker[facing=north]', true)
    scene.text(110, '攒够四份就能做烟熏炉：熔炉放中心，原木放四角，树脂填满剩下四格。', [0.5, 1.7, 4.5]).attachKeyFrame()
    scene.idle(115)
  })

  event.create(trap).scene('wanzi_fishtrap', '用一块面包在河里捕鱼', (scene, util) => {
    const world = scene.world
    const select = util.select
    const basket = [2, 1, 0]
    const rim = [2.5, 1.95, 0.5]
    scene.configureBasePlate(0, 0, 5)
    world.setBlocks(select.layer(0), 'minecraft:gravel', false)
    world.setBlocks(select.fromTo(0, 0, 0, 0, 0, 4), 'minecraft:dirt', false)
    world.setBlocks(select.fromTo(4, 0, 0, 4, 0, 4), 'minecraft:sand', false)
    scene.showBasePlate()

    for (let z = 0; z < 5; z++) {
      world.setBlock([0, 1, z], 'minecraft:grass_block', false)
      world.setBlocks(select.fromTo(1, 1, z, 3, 1, z), 'minecraft:water', false)
      world.setBlock([4, 1, z], 'minecraft:sand', false)
      if (z === 2) world.setBlock([1, 1, z], 'minecraft:grass_block', false)
      if (z === 4) world.setBlock([3, 1, z], 'minecraft:sand', false)
      world.showSection(select.fromTo(0, 1, z, 4, 1, z), 'down')
      scene.idle(4)
    }
    world.setBlocks(select.fromTo(4, 2, 1, 4, 3, 1), 'minecraft:sugar_cane', false)
    world.setBlock([2, 2, 4], 'minecraft:lily_pad', false)
    world.showSection(select.layers(2, 2), 'down')
    scene.text(85, '先找条河。鱼栅会认群系，在平原挖个水池可不管用。', [2.5, 1.9, 1.5])
    scene.idle(92)

    scene.text(70, '对着河床放下鱼栅，让它浸在水里。', rim).attachKeyFrame()
    scene.overlay.showOutline(PonderPalette.GREEN, 'basket', select.position(basket), 150)
    scene.idle(15)
    scene.showControls(30, rim, PonderPointing.RIGHT).rightClick().withItem(trap)
    scene.idle(23)
    world.setBlock(basket, trap + '[facing=north,hanging=false,waterlogged=true]', true)
    scene.idle(40)
    scene.overlay.showOutline(PonderPalette.BLUE, 'water', select.position(1, 1, 0), 65)
    scene.text(65, '紧挨着鱼栅，至少留一格水。', [1.5, 1.9, 0.5])
    scene.idle(73)

    scene.text(85, '右键打开鱼栅，把一块面包放进上方的鱼饵格。', rim).attachKeyFrame()
    scene.overlay.showOutline(PonderPalette.GREEN, 'basket', select.position(basket), 85)
    scene.showControls(30, rim, PonderPointing.RIGHT).rightClick()
    scene.idle(37)
    scene.showControls(40, rim, PonderPointing.RIGHT).withItem('minecraft:bread')
    scene.idle(56)
    scene.text(70, '去附近忙一会儿，再回来右键打开看看。', rim)
    scene.idle(40)
    scene.showControls(28, rim, PonderPointing.RIGHT).rightClick()
    scene.idle(38)
    scene.text(80, '从下方的格子里取走渔获。这次是条鳕鱼！', rim)
    scene.showControls(65, rim, PonderPointing.RIGHT).withItem('minecraft:cod')
    scene.idle(85)
  })
})
