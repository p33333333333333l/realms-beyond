# 兼容模组与 REI 补丁测试

用 JDK 21 从仓库根目录运行。将 `SERVER_INSTANCE` 设为已安装 NeoForge 的隔离专服目录。先准备 `dist/` 中与锁定清单一致的兼容 JAR。

```bash
python3 -B tools/wanzi_compat/test.py --java-home "$JAVA_HOME" --libraries "$SERVER_INSTANCE/libraries"
```

测试复用 `.release-cache/` 中已校验的 Critters and Companions、Prestige、Country Roads、Promaid、Dinnerware、Create、Extractrooms、PlayerRevive、Infinite Railways、Slopstrocity、Villages & Pillages、Punchy、Guardian、Satchels、Fishermen’s Trap、Explorer’s Compass、Raise Sound Limit Simplified、Blur、森罗厨房和双端 REI JAR，缺失时从锁定来源下载。它会在临时目录用专服官方版 REI [重建标签补丁](../PatchReiTags.java)，解压后逐项对比锁定的客户端 JAR，不改动已装实例。

同时核对客户端时，在命令末尾加 `--client-libraries "$CLIENT_LIBRARIES"`，指向包含 `net/neoforged/neoforge/` 的客户端库目录。

[音乐启动测试](src/test/java/MusicStartTest.java)核对声音引擎较晚就绪、声道登记前查询、重复请求、切歌取消和停止全部声音，确认不拦截唱片。更新 Raise Sound Limit Simplified 时，先检查它是否仍在登记声道前移出待播项；如已修复，复测[主菜单音乐](../../README.md#主菜单音乐)，确认能否移除补丁。带客户端库运行时还会检查流式音频接入声道和开始播放的顺序。

[Blur 日志补丁](src/main/resources/coremods/blur_logging.js)只跳过客户端每帧都会写入的调试消息。测试用锁定的 Blur JAR 对比整个类，除 `onRender` 和 `onRenderEnd` 中的五处日志语句及其参数外，重复调用诊断、动画和渲染代码都要与上游一致。新版若已移除这些日志，先检查能否撤掉补丁。实际帧时间按[首测清单](../../README.md#首测清单)对照。

[探索进度补丁](src/main/resources/coremods/field_guide.js)在鱼栅菜单处理一次点击前后检查收获格，覆盖不调用 `Slot.onTake` 的快移。指南针按首次搜索和搜索下一处的启动结果判定。Java 测试核对这三处调用，另查打开指南针的 `use` 方法没有发进度。

只在无人使用、可丢弃的隔离专服上，把[交互测试](src/test/test_field_guide.js)临时复制到 `kubejs/server_scripts/`，执行 `reload`。脚本用模拟角色取鱼、搜索遗迹和乘船，成功时打印 `FieldGuide: PASS`。测完移出脚本并停服，不要把测试脚本放进随包目录。真人联测见[首测清单](../../README.md#首测清单)。

测试先读取兼容 JAR 中的 `SeaBunnyTravel`，核对海兔黏液块 ID 和脚下方块判定，再用 NeoForge CoreMods 检查 Critters 的第二处水中判定、Prestige 的两处重定向和 `LivingEntity.travel` 的调用顺序。16 种模拟输入覆盖水、岩浆和海兔黏液块的组合及短路顺序。实际移动效果需在游戏内验证。

测试还会执行转换后的道路参数读取逻辑，检查补登记位置和 Promaid 的扫描调用点。模拟服务器验证每刻只执行一批、提前读取、换世界清理和普通重扫。真实蓝图数量、启动响应和道路补绘按[首测清单](../../README.md#首测清单)核对。

升级 Slopstrocity 或 Villages & Pillages 时，测试分别对比两个模组的 `TreeFeatureMixin`，确认只在读取结构管理器后调用一次 [ArenaTrees](src/main/java/wanzi/compat/ArenaTrees.java)，保留竞技场边界、女巫村的结构范围和避树概率。哪个模组已改用生成区域的结构管理器，就移除对应的转换。退出时的实际保存和重进另测。

[停服补丁](src/main/resources/coremods/shutdown_budget.js)只替换 `MinecraftServer.stopServer` 里的区块更新调用。[每轮卸载](src/main/java/wanzi/compat/ShutdownBudget.java)从首次检查起算 1 毫秒。超过时间后，原版会跳过区块待办，所以每轮更新后再调用一次 `pollTask()`，让生成和光照任务继续。没有总超时，不主动清空队列。双端测试核对原条件、关闭模拟的参数和轮询调用，对比整个类，确认外层等待、最终保存和正常运行时的区块处理未改动。升级 NeoForge 后若上游已处理重排和轮询，检查能否撤掉这项补丁。

升级 Country Roads 时，测试核对 `TreeClear` 的三处写入和 `Canvas.live` 的两处写入都经过 [RoadCanopy](src/main/java/wanzi/compat/RoadCanopy.java)，还原这五处调用后，两个类应与上游一致。升级 No Man’s Land 时另查冰锥的 `vertical_direction` 和支撑条件，在隔离服复测[雪林小径](../../README.md#道路补绘)。

[冰刺测试](src/test/java/IceSpikeTest.java)核对跨区块断口、侧向支撑、冰根、回填和大冰体保护。升级 Railways Untold 时，确认两个清障入口仍通过同一处 `ServerLevel.setBlock` 写入。用施工前副本分别重放小径和[双轨弯道](../../README.md#infinite-railways)，清理残段须经过 `RoadColumns.own`。保存后核对悬空残段、附着物和两股轨道，逐区块比较 `countryroads:road_columns`，不能只检查路面方块。

[中文站名测试](src/test/java/StationTitleTest.java)在六类群系反复使用同一个随机输入，核对重名和词库耗尽后的编号。升级铁路模组后，另查新站的四个站台是否同名，保存重开后是否仍能从地图选站。

[圣诞列车过道](src/main/java/wanzi/compat/Gangway.java)按三节车厢、相邻锚点相距 11 格的布局处理。更新机械动力时，核对车厢同步计数、客户端碰撞时机和 `canCollideWith` 过滤。只在过道地板支撑本地玩家时跳过同车重复碰撞，车外仍按原规则处理。用独立客户端连专服副本，从起步走到下一站，核对客户端位置和服务端生命值。在两处接缝折返，经过弯道和坡道，逐刻检查脚下地板。停稳后从侧门上下车；坐下、飞行或旁观时不应受到过道限制。

[村庄选址测试](src/test/java/SeaBunnyCoremodTest.java)检查出生站的网格、车站和线路各自的避让距离，以及写回缓存的原始村界。升级 Infinite Railways 时，确认 `getStationsNear` 按站台对齐后的中心检查邻村，再核对 `registerVillageCells` 中四处登记的顺序。只有已推算出布局的村庄用禁止穿越的网格。双端还要确认门口检查在地形装饰后执行，保留原版边界更新。实际铺轨前后的房屋对照和行车检查见[铁路](../../README.md#infinite-railways)。

[森罗厨房补丁](src/main/resources/coremods/cookery.js)的摆盘测试检查 `FoodBiteBlock.eat` 仍只调用一次 `FoodData.eat`，随后用实际吃到的菜更新一次食物槽。更新 EternalAppetite 或 Renourished Delight 后，先确认前者是否还会在后者识别菜品前取消 `FoodData.add`。若上游已经能记录这口菜，撤掉对应补丁再按[首测清单](../../README.md#首测清单)复测，避免重复结算。

饮食测试核对 Dinnerware 的 `attemptEat` 和 Create 的 `DeployerHandler.activateInner` 各只替换一处 `finishUsingItem` 调用。餐盘自行扣餐和返还容器，机械手沿用手中的物品栈，饮品和自身使用物品的分支保持原样。[补丁](src/main/java/wanzi/compat/MealFinish.java)按单份食物向 NeoForge 发送一次进食完成事件。升级时先检查上游是否已发送事件，再按[首测清单](../../README.md#首测清单)核对容器和饮食进度。

[后室补丁](src/main/resources/coremods/backrooms_death.js)让 PlayerRevive 先处理倒地。测试检查两个模组的死亡事件订阅，确认只有 Extractrooms 的 `onPlayerDeath` 从 `HIGHEST` 改为 `HIGH`，且不接收已取消的事件。升级任一模组时，按[首测清单](../../README.md#首测清单)复测获救和真正死亡。

[菜单测试](src/test/java/SeaBunnyCoremodTest.java)读取锁定的 Having a Blast、Profet’s Timber、Snappy Blocks、Traveler’s Lantern、Mouse Tweaks 和灾厄围城原包，无需把仅客户端模组装到专服。测试核对六个 Profet 客户端类的翻译调用，以及鼠标调整和灾厄围城的 12 处和 2 处 `Component.literal` 调用。移除翻译调用后，字节码应与原包一致。更新模组时按[首测清单](../../README.md#首测清单)切换中英文，核对名称、说明、预览和选项值。

即使只提供专服库，测试也会读取客户端 Punchy 的字节码，确认只在 `buildMixCatalog` 入口包装资源管理器，保留两种配置路径和目录查找回退。无需向专服安装 Punchy。[离线资源顺序对照](../../README.md#卡顿)和游戏内重载另测。

[查熊测试](src/test/java/SeaBunnyCoremodTest.java)核对 Satchels 的容器类，确认 Guardian 容器快照只改了槽位遍历。权限测试对比整个 `NeoForgePermissionService` 类，只有 `inspect`、`lookup` 的默认等级改为 0，保留上游的权限检查和管理权限。更新任一模组后，按[首测清单](../../README.md#首测清单)验证原版箱子的存取和点查。若上游已支持挎包槽位，先在副本上复测，再移除[挎包适配](src/main/resources/coremods/guardian_slots.js)，保留同一脚本中的查询权限设置。
