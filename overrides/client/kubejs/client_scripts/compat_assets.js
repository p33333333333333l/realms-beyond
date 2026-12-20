// Minecraft 1.21.1 reads the generated pack last, including on the initial reload.
(() => {
  const Minecraft = Java.loadClass('net.minecraft.client.Minecraft')
  const PackType = Java.loadClass('net.minecraft.server.packs.PackType')
  const Resource = Java.loadClass('net.minecraft.server.packs.resources.Resource')
  const ResourceLocation = Java.loadClass('net.minecraft.resources.ResourceLocation')
  const JavaString = Java.loadClass('java.lang.String')
  const potionPack = 'file/Just 3D Potions 1.21 Backport.zip'
  const windPack = 'file/Animated 3D Wind Charge.zip'
  const drinkPrefix = 'models/item/drink'
  const windPath = 'models/item/wind_charge.json'

  function legalAngle(angle) {
    return Math.max(-45, Math.min(45, Math.sign(angle) * Math.round(Math.abs(angle) / 22.5) * 22.5))
  }

  // Bake whole turns of 90 degrees into cuboids and their UV directions.
  // This keeps the wind charge animation and the blaze balloon's 135-degree fins when we quantize the remainder.
  function rotateQuarter(element, origin) {
    const from = element.from
    const to = element.to
    element.from = [origin[0] + from[2] - origin[2], from[1], origin[2] - to[0] + origin[0]]
    element.to = [origin[0] + to[2] - origin[2], to[1], origin[2] - from[0] + origin[0]]

    const directions = { north: 'west', west: 'south', south: 'east', east: 'north', up: 'up', down: 'down' }
    const rotated = {}
    Object.keys(element.faces).forEach(direction => {
      var face = element.faces[direction]
      if (face.cullface) face.cullface = directions[face.cullface]
      if (direction === 'up' || direction === 'down') {
        face.rotation = ((face.rotation || 0) + (direction === 'up' ? 270 : 90)) % 360
      }
      rotated[directions[direction]] = face
    })
    element.faces = rotated
  }

  function patchModel(text, rotateY) {
    const model = JSON.parse(text)
    let changed = false
    for (var element of model.elements || []) {
      var rotation = element.rotation
      if (!rotation) continue

      var modernY = rotateY && rotation.angle === undefined && rotation.x === 0 && rotation.z === 0
      var angle = modernY ? rotation.y : rotation.angle
      if (typeof angle !== 'number' || (!modernY && angle === legalAngle(angle))) continue

      let remainder = angle
      if (rotateY && (modernY || rotation.axis === 'y') && Math.abs(angle) > 45) {
        var quarterTurns = Math.round(angle / 90)
        var positiveTurns = (quarterTurns % 4 + 4) % 4
        for (let turn = 0; turn < positiveTurns; turn++) rotateQuarter(element, rotation.origin)
        remainder -= quarterTurns * 90
      }
      if (modernY) {
        element.rotation = { origin: rotation.origin, axis: 'y', angle: legalAngle(remainder) }
      } else {
        rotation.angle = legalAngle(remainder)
      }
      changed = true
    }
    return changed ? JSON.stringify(model) : null
  }

  function patchAngel(text) {
    // Promaid uses custom flight rather than vanilla elytra. Use TLM's supported entity queries
    // to select its existing airborne pose, excluding swimming and riding.
    const flying = '(!query.is_on_ground && !query.is_in_water && !query.is_riding)'
    const patched = text.split('"(-7.5+(1-0.7)*ysm.head_pitch))+(ctrl.elytra_fly==true?-30:0)"')
      .join('"(-7.5+(1-0.7)*ysm.head_pitch)+(ctrl.elytra_fly==true?-30:0)"')
      .replace(/\bctrl\.elytra_fly\s*==\s*true\b/g, flying)
    return patched === text ? null : patched
  }

  // Baby snail sit vectors contain the easing name instead of coordinates. Hold the
  // existing end pose of hide, the transition into sit, without changing other clips.
  function patchSnail(text) {
    const file = JSON.parse(text)
    const clips = file.animations
    if (!clips || !clips.sit || !clips.hide) return null
    const end = String(clips.hide.animation_length)
    let changed = false
    for (var bone of Object.keys(clips.sit.bones)) {
      var pose = clips.sit.bones[bone]
      var hide = clips.hide.bones[bone]
      for (var key of Object.keys(pose)) {
        var vector = pose[key].vector
        var frame = hide && hide[key] && hide[key][end]
        if (Array.isArray(vector) && vector.length === 3 && vector.every(v => v === 'easeInOutSine') && frame) {
          pose[key].vector = frame.vector
          changed = true
        }
      }
    }
    return changed ? JSON.stringify(file) : null
  }

  function readBytes(pack, supplier) {
    const stream = new Resource(pack, supplier).open()
    try {
      return stream.readAllBytes()
    } finally {
      stream.close()
    }
  }

  ClientEvents.generateAssets('last', event => {
    // KubeJS injects this callback before the new ResourceManager exists. Open the current
    // repository selection instead of reading the previous reload's ResourceManager.
    const selected = Minecraft.getInstance().getResourcePackRepository().getSelectedPacks()
    const packs = []

    function emit(pack, location, supplier, patch) {
      if (supplier == null || event.getGenerated(location) != null) return
      const updated = patch(String(new JavaString(readBytes(pack, supplier), 'UTF-8')))
      if (updated !== null) event.text(location, updated)
    }

    function aliasMissing(resources, namespace, from, to) {
      const target = ResourceLocation.fromNamespaceAndPath(namespace, to)
      if (event.getGenerated(target) != null || packs.some(p => p.resources.getResource(PackType.CLIENT_RESOURCES, target) != null)) return
      const source = ResourceLocation.fromNamespaceAndPath(namespace, from)
      const supplier = resources.getResource(PackType.CLIENT_RESOURCES, source)
      if (supplier == null) return
      const bytes = readBytes(resources, supplier)
      event.add({ id: target, data: () => bytes })
    }

    function patchMod(namespace, path, patch, modId) {
      const location = ResourceLocation.fromNamespaceAndPath(namespace, path)
      for (let index = packs.length - 1; index >= 0; index--) {
        var pack = packs[index]
        var supplier = pack.resources.getResource(PackType.CLIENT_RESOURCES, location)
        if (supplier == null) continue
        if (pack.id === 'mod_resources' || pack.id === 'mod/' + (modId || namespace)) {
          emit(pack.resources, location, supplier, patch)
        }
        break
      }
    }

    function patchedModel(index, location, supplier, rotateY) {
      // Respect any pack selected above the original, including manual model overrides.
      for (let higher = index + 1; higher < packs.length; higher++) {
        if (packs[higher].resources.getResource(PackType.CLIENT_RESOURCES, location) != null) return
      }
      emit(packs[index].resources, location, supplier, text => patchModel(text, rotateY))
    }

    try {
      // Rhino's interpreted mode does not reliably support block-scoped const in try/loops.
      var iterator = selected.iterator()
      while (iterator.hasNext()) {
        var pack = iterator.next()
        packs.push({ id: String(pack.getId()), resources: pack.open() })
      }

      for (let index = 0; index < packs.length; index++) {
        var source = packs[index]
        if (source.id === 'file/Vanilla_Ultra_0.9.zip') {
          // Vanilla Ultra 0.9's uppercase Light_gray_candle_s.png is identical to candle_s.png.
          aliasMissing(source.resources, 'minecraft', 'textures/block/candle_s.png', 'textures/block/light_gray_candle_s.png')
        } else if (source.id === 'mod_resources' || source.id === 'mod/clockwork') {
          for (let i = 1; i <= 4; i++) {
            aliasMissing(source.resources, 'clockwork', 'sounds/clockwork_crossbow_barrel_loading_' + i + '.ogg',
              'sounds/clockwork_barrel_crossbow_loading_' + i + '.ogg')
          }
        } else if (source.id === 'vanilla') {
          // Spawn 4.0.8 uses the pre-1.21 asset names. The audio hashes are unchanged.
          var music = { hal2: 'living_mice', hal3: 'haggstrom', piano3: 'mice_on_venus' }
          for (var old of Object.keys(music)) {
            aliasMissing(source.resources, 'minecraft', 'sounds/music/game/' + music[old] + '.ogg', 'sounds/music/game/' + old + '.ogg')
          }
        } else if (source.id === potionPack) {
          source.resources.listResources(PackType.CLIENT_RESOURCES, 'minecraft', drinkPrefix, (location, supplier) => {
            if (String(location.getPath()).endsWith('.json')) patchedModel(index, location, supplier, false)
          })
        } else if (source.id === windPack) {
          var location = ResourceLocation.fromNamespaceAndPath('minecraft', windPath)
          patchedModel(index, location, source.resources.getResource(PackType.CLIENT_RESOURCES, location), true)
        }
      }

      patchMod('maid_smart', 'animation/bullet_angel.animation.json', patchAngel, 'promaid')
      patchMod('crittersandcompanions', 'animations/entity/baby_snail.animation.json', patchSnail)
      patchMod('create_things_and_misc', 'models/custom/blazeblock.json', text => patchModel(text, true))
      // These models export unassigned faces as #missing. Keep the existing UVs,
      // including transparent areas, and bind only to the doll's own atlas.
      for (var id of [155, 271, 280, 350, 368, 500, 505, 587, 596]) {
        var doll = 'block/doll/doll_' + id
        patchMod('kaleidoscope_doll', 'models/' + doll + '.json', text => {
          if (text.indexOf('"#missing"') < 0) return null
          var model = JSON.parse(text)
          var texture = 'kaleidoscope_doll:' + doll
          if (!model.textures || model.textures.missing) return null
          if (!Object.keys(model.textures).some(k => model.textures[k] === texture)) return null
          model.textures.missing = texture
          return JSON.stringify(model)
        })
      }
      for (var fluid of ['sweet_berries_jam', 'glow_berries_jam', 'nectar', 'spread']) {
        patchMod('create_factory', 'models/block/' + fluid + '.json', text => {
          var model = JSON.parse(text)
          if (!model.textures || model.textures.particle !== 'create_factory:blocks/' + fluid + '_still') return null
          model.textures.particle = 'create_factory:fluid/' + fluid + '_still'
          return JSON.stringify(model)
        })
      }
    } finally {
      for (var entry of packs) entry.resources.close()
    }
  })
})()
