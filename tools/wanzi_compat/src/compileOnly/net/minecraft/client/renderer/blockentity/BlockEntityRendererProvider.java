package net.minecraft.client.renderer.blockentity;

import net.minecraft.world.level.block.entity.BlockEntity;

public interface BlockEntityRendererProvider<T extends BlockEntity> {
    class Context {}
    BlockEntityRenderer<T> create(Context context);
}
