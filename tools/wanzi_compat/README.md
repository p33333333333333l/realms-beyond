# 海兔移动兼容测试

在仓库根目录执行。使用 JDK 21 和隔离安装的 NeoForge 服务端库。发布流程在 `build.py` 构建兼容 JAR、`tools/build_release.py` 填充发布缓存后执行以下命令。

```bash
python3 -B tools/wanzi_compat/test.py --java-home "$JAVA_HOME" --libraries "$work/server/libraries"
```

测试读取 `dist/` 中与 `pack.lock.json` 一致的 Wanzi Compat JAR。Critters and Companions 和 Prestige 共用 `.release-cache/` 下经过校验的锁定文件。缓存缺少其中一项时，运行器从锁定来源下载该项。

本地已有安装器生成的 NeoForge 客户端库时，可用同一个入口核对双端调用点。`CLIENT_LIBRARIES` 指向包含 `net/neoforged/neoforge/` 的客户端库目录。

```bash
python3 -B tools/wanzi_compat/test.py --java-home "$JAVA_HOME" --libraries "$work/server/libraries" --client-libraries "$CLIENT_LIBRARIES"
```

测试使用真实的 NeoForge CoreMods 引擎检查 Critters 是否只保留第二处水中判定、Prestige 两处 Redirect 是否保持原样，以及底层 `LivingEntity.travel` 中的调用顺序。另以 16 种输入检查变换后的水、岩浆和海兔黏液块判定及短路顺序。实际移动效果仍需在游戏内验证。
