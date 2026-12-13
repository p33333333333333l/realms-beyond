// Iris replaces Itemed arrows' core shader in the world. Use the matching item
// model only while both the shader pack and the original entity texture are active.
ClientEvents.entityRendererRegistry(event => {
  var Type = Java.loadClass('net.minecraft.world.entity.EntityType')
  var Normal = Java.loadClass('net.minecraft.client.renderer.entity.TippableArrowRenderer')
  var Spectral = Java.loadClass('net.minecraft.client.renderer.entity.SpectralArrowRenderer')
  var Axis = Java.loadClass('com.mojang.math.Axis')
  var Context = Java.loadClass('net.minecraft.world.item.ItemDisplayContext')
  var Overlay = Java.loadClass('net.minecraft.client.renderer.texture.OverlayTexture')
  var Iris = Java.loadClass('net.irisshaders.iris.api.v0.IrisApi')
  var IconItems = Java.loadClass('net.minecraft.world.item.Items')
  var Components = Java.loadClass('net.minecraft.core.component.DataComponents')
  var Contents = Java.loadClass('net.minecraft.world.item.alchemy.PotionContents')
  var Optional = Java.loadClass('java.util.Optional')
  var Integer = Java.loadClass('java.lang.Integer')
  var List = Java.loadClass('java.util.List')

  function register(type, Renderer, item) {
    event.register(type, ctx => {
      var vanilla = new Renderer(ctx)
      var base = item.getDefaultInstance()
      var tinted = IconItems.TIPPED_ARROW.getDefaultInstance()
      let lastColor = -1
      let failed = false
      function render(entity, yaw, t, pose, buffers, light) {
        if (!failed && Iris.getInstance().isShaderPackInUse()) {
          try {
            var texture = vanilla.getTextureLocation(entity)
            var source = ctx.getResourceManager().getResource(texture)
            if (source.isPresent() && String(source.get().sourcePackId()) === 'file/itemed arrows.zip') {
              var color = type === Type.ARROW ? entity.getColor() : -1
              if (color !== -1 && lastColor !== color) {
                tinted.set(Components.POTION_CONTENTS, new Contents(Optional.empty(), Optional.of(Integer.valueOf(color)), List.of()))
                lastColor = color
              }
              pose.pushPose()
              try {
                var shake = Math.max(0, entity.shakeTime - t)
                pose.mulPose(Axis.YP.rotationDegrees(entity.getViewYRot(t) - 90))
                pose.mulPose(Axis.ZP.rotationDegrees(entity.getViewXRot(t) - Math.sin(shake * 3) * shake - 45))
                pose.scale(0.75, 0.75, 0.75)
                ctx.getItemRenderer().renderStatic(color !== -1 ? tinted : base, Context.NONE, light, Overlay.NO_OVERLAY, pose, buffers, entity.level, entity.getId())
                return
              } finally {
                pose.popPose()
              }
            }
          } catch (error) {
            failed = true
            console.warn('Itemed arrows: restoring vanilla renderer: ' + error)
          }
        }
        vanilla.render(entity, yaw, t, pose, buffers, light)
      }
      return new JavaAdapter(Renderer, { render: render }, ctx)
    })
  }
  register(Type.ARROW, Normal, IconItems.ARROW)
  register(Type.SPECTRAL_ARROW, Spectral, IconItems.SPECTRAL_ARROW)
})
