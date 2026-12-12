# 海兔移动兼容测试

用 JDK 21 从仓库根目录运行。将 `SERVER_INSTANCE` 设为已安装 NeoForge 的隔离专服目录。先准备 `dist/` 中与锁定清单一致的兼容 JAR。

```bash
python3 -B tools/wanzi_compat/test.py --java-home "$JAVA_HOME" --libraries "$SERVER_INSTANCE/libraries"
```

测试复用 `.release-cache/` 中已校验的 Critters and Companions 和 Prestige JAR，缺失时从锁定来源下载。

同时核对客户端时，在命令末尾加 `--client-libraries "$CLIENT_LIBRARIES"`，指向包含 `net/neoforged/neoforge/` 的客户端库目录。

测试用 NeoForge CoreMods 检查 Critters 的第二处水中判定、Prestige 的两处重定向和 `LivingEntity.travel` 的调用顺序。用 16 种输入核对水、岩浆和海兔黏液块的判定及短路顺序。实际移动效果需在游戏内验证。
