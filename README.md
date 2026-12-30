# 未至之境 Realms Beyond

《未至之境》是[丸子星](https://mc.p3l.me/)使用的**水槽整合包（Kitchen Sink）**，支持单人和多人游玩。你可以在群岛安家种田，用机械动力建工厂、造船，也可以沿铁路探索遗迹，和朋友一起挑战首领。

Minecraft **1.21.1** · NeoForge **21.1.268** · Java **21**

## 当前状态

**《未至之境》尚未发布，丸子星尚未对玩家开放。** 官网[测试包](https://mc.p3l.me/downloads/latest.mrpack)为 [`20261230-9827e66`](#模组更新核查)。新客户端默认关闭 NeoForge 全局模组更新检查，启动时不再弹出[版本检查警告](#客户端显示和输入)。丸子星[内测服](#服务器维护)已同步。长泉站方向双轨旁的两座悬空冰刺已清理。[小径和铁路施工](#infinite-railways)切断冰刺时，会清掉失去支撑的残段。[星夜花筒](#圣诞摆件)用原版火星绘出四种立体烟花。换个角度，能看到双星和双环前后交错。星雪八音球的发条转动时，四角不再闪烁。八音球会独奏《铃儿响叮当》，在集市也能跟着雪人乐队一起演奏。两件摆件都在创造栏的「未至之境」分类里，放下就会运转，右键不会关闭。新版客户端已更新[方块材质、状态图标和指南针汉化](#资源包更新核查)，保留结构短名。[蓝图加农炮、高塔、地形和钠汉化已更新](#模组筛查)。机械动力附属汉化包保留 2.1.0，避免部分提示退回英文。走进针叶林里的[树脂采集点](#采集树脂)就能完成「树下那口锅」，不必取走树脂。按住 `W` 看[采树脂思索](#采集树脂)时，云杉树叶不再透出背景。新客户端的[视场角](#按键和画面)默认为 90°，已有设置保持不变。已修复冷启动和快速切歌时的[主菜单音乐叠播](#主菜单音乐)。新客户端的[进度提示](#按键和画面)从右侧滑入，木纹藤叶框内直接显示进度名和说明。点击聊天公告里的[进度名](#探索引导)会打开进度目录，即使暂时无法定位也不再弹出详情页。[铁路](#infinite-railways)选址会参考已生成的建筑，开工前再检查站场和每股轨道的开挖范围。遇到结构冲突就跳过该站或该段，已有线路不自动改道。丸子星出生站附近有 4 格村路悬空，待修复。[单人开图](#单人开图)启用随包的 3 个数据包后，新世界有更大的山岛和更宽的主河道，仍优先在村庄出生。[铁砧和命名牌改名](#客户端显示和输入)时，点问号左边的 `§` 按钮就能插入格式符。新客户端按 `左 Shift+K` [抚摸实体](#按键和画面)，潜行右键仍用于抱幼崽。新客户端的[真实黑暗](#按键和画面)默认设为「微光」，熊蜂和普通蜜蜂[外观相同](#按键和画面)，彩条蜜蜂彩蛋默认关闭，已修复[烈焰气球、玩偶缺图和部分音效](#客户端显示和输入)。

- **丸子星的[圣诞厨房](#圣诞厨房)**在出生村圣诞集市对面。找挂着金铃的红白门柱，进门左手拿食材，往里走就能炒菜、煲汤、蒸包子。
- **丸子星的[圣诞列车](#圣诞列车)**。在驾驶室旁空手右键雪人，直接在大地图点选车站。从雨径站去[新田站](railway/README.md#新田站绕行与验收)，直接点「▶ 新田站」，经过[七跨海桥](#infinite-railways)后在平野站自动换向。请保持就座。发车时「下一站」报平野站，换向后报新田站。从冻原中央站去长泉站，在寒木站自动换向。寒木站至长泉站的双轨已接通，北田站与清原站也能双向直达。原车停站、生成器空闲时，玩家靠近被建筑挡住的[未建弯道](railway/README.md#玩家靠近断轨时复验)，调度会尝试绕行。新站仍在空服时补登记。清川站与长颈原站可以双向直达。从清川站去白峡站，点「▶ 白峡站」，在长颈原站保持就座即可。冻原中央站、寒木站、霜林站和云川站也已通车。地图每站只标一次，自动驾驶直线最高约 22.4 格/秒。两处[车厢接缝](#圣诞列车接缝)都挂上了金铃，车顶的灯串也连起来了。同一站有多条路线时优先直达。需要换向时，选站者离座或有人接管驾驶台，列车就不会在换向站自动发车。[选站超时](#首测清单)后，重新右键雪人即可。
- **[居民点避让](#居民点避让)**。官网测试包和丸子星都已更新。在新区块生成掠夺者营寨等据点时，会避开村庄、独立农庄等居民点。已生成的建筑保持原样。
- **[女仆任务](#首测清单)**。官网测试包和丸子星都已移除「建造简易木屋」，隐藏缺少适用武器的「长矛战斗」。初始魂符照常发放，女仆拿铁矛时仍能选「攻击」。
- **官网测试包和丸子星**都隐藏了「PM伐木」「PM挖矿」，请选「伐木」「采矿」。女仆用斧头[伐木](#首测清单)时，符合 Timber 规则的树会整棵倒下。**「建造营地」仍无需材料，每名玩家在同一存档中每 24 小时只能开工一次。** 从清场开工起算现实时间，离线和停服也计时。你的所有女仆在不同维度共用冷却。中途取消不退次数，到期后请重新指派。
- **[部分文字变成紫黑块](#客户端显示和输入)**。在游戏里可按 `F3+T` 重载资源。测试包已修正静态表情并发写入纹理表的问题，仍待[联机复测](#首测清单)。
- **单人世界和丸子星内测服的[蓝图加农炮](#蓝图炮保护)都会跳过锅炉热源和指定的多方块部件。** 覆盖和清空时都不会拆除这些方块，也不扣对应的材料和燃料。要改建请先手动拆除。上传蓝图时会检查方块附加数据，打印前请核对材料表。
- **官网测试包和丸子星内测服已统一[面粉和生面团](#功能与资源重叠)。** 两种石磨磨出的面粉能直接堆叠。用工作台、鼓风机或搅拌机和面，得到的都是能拉面、包馅的生面团。连续供料和桶酿装瓶待[联测](#首测清单)。
- **[REI 右栏](#rei-配方覆盖)默认收起。** 在物品栏底部输入关键词查看结果，右键点击搜索框即可清空并收起列表。指向物品按 `R` 看做法、`U` 查用途，不用先搜索。冰柜、腌菜和批量引潮等 16 类工序可查，联机也能查动物的繁殖和驯服条件。[原版配方书](#原版配方书)不再显示，配方解锁记录仍保留。
- **[滑翔视角](#按键和画面)默认开启。** 「按键控制」里的开关与「挎包位置」对齐。手动关闭后，重启游戏仍保持关闭。
- **[测试包和内测服](#模组更新核查)已加入哥布林交易、猎人和下界遗迹。** [单人世界](#退出保存)在切换材质、关窗和重进测试中均正常保存。
- **森罗厨房保留[摆盘进食记录](#摆盘进食)，不再切换到第一人称烹饪镜头。** 空手右键吃摆盘菜会更新食物槽。双人同吃最后一口和断线重连待[联测](#首测清单)。
- **[测试包和内测服](#模组更新核查)已修复凋零奖励和三项[探索进度](#探索引导)。** 战场重新加载后会补发剩余经验。只有从鱼栅取鱼的人能完成进度。坐上运输船立即解锁，使用探险者指南针则要选定遗迹并开始搜索。
- **登录后人人都能[查熊](https://mc.p3l.me/#commands)**。输入 `/co i`，左键查方块，右键查箱子。再输一次退出点查。
- **官网测试包已修复[森罗酒馆龙头的液流偏移](#酒馆龙头)**。有风时酒液也能对准瓶口，普通滴水石的风效不变。
- **Linux 下进服闪退**。关闭光影和地图 GPU 预处理后仍出现过 [NVIDIA Xid 31](#客户端显示和输入)。重启系统后短时游玩未复现，长时间游玩和重连待[联测](#首测清单)。
- **新实例默认避开[覆雪草渲染](#客户端显示和输入)导致的进服崩溃。** 单人复测通过，原位置进服和重连仍待[联测](#首测清单)。
- **[回响作物](#模组更新核查)上下两段都成熟时才掉幽匿苞果。** 单人已核对六种生长状态的掉落判定，两人同时收割待[联测](#首测清单)。
- **按 `L` 打开[进度](#探索引导)**。点营火看「未至之境」的玩法说明。左上角的「随手查」可查生物、物品和机器。准星旁有提示时，按 `Z` 查目标；没提示时，按住 `Z` 用望远镜。
- **[探索提示](#探索引导)**。鼠标指向小麦种子、箭或纸，就能看到种子袋、火把箭或卷轴的做法。「乐队的下午茶」列出了四样点心，八项考古发现归到同一页。[进度树](#进度核对)不再要求进入未安装的蜜蜂领域。
- **[女仆对话](#女仆对话)**支持手动压缩聊天记录，默认开启用量统计，关闭自动聊天和限流重试。客户端已移除 Particular 的额外粒子。
- **丸子星内测服已加载[女仆喂食补丁](#女仆喂食)，可以重新开启「喂食」。** 隔离服测试中，女仆只用普通食物填空槽，三格满后就停。单人和联机仍待[实测](#首测清单)。
- **[模组设置已补充汉化](#汉化)**。鼠标调整的 8 个按钮和灾厄围城的开关都能显示中文。灵动之风、铁路、醉酒、皮甲等配置页可悬停查看说明。「爆炸特效与修复」和「一键砍树」可在[同一侧栏](#客户端显示和输入)切换，两页共 35 项设置，均有中文名称和说明。
- **测试包和丸子星内测服都已移除[剑鞘模组](#收藏候选)**。
- **[森罗厨房、女仆餐厅和遗迹战利品](#收藏候选)**已加入配装。制作森罗系列的 15 幅挂画时，用原版画配染料，展示框仍可单独染色。多人点餐、机械投料和断线重连还需[联测](#首测清单)。
- **高塔只保留 Modded 版。** 新世界启用 [3 个数据包](#单人开图)。
- **[配方和按键](#功能与资源重叠)**。女仆食物手册多用一份糖，枫糖煎饼多用一桶牛奶。`J` 是天使挑战投降键，检视武器改用 `G`，观察地图用 `U`。按 `Y` 切换背景音乐，`M` 打开地图。
- **[山村小径](#道路补绘)**。官网测试包和丸子星都已更新。新路选村口时，会避开与村内道路断开的陡坡。没有合适入口时，两个村庄之间可能不生成直达小径。已有道路不重铺。
- **[雪林小径](#道路补绘)旁的浮空冰锥和积雪**。隔离服按原路重新铺设后，清树处没有留下悬空物。
- **[村庄和铁路](#infinite-railways)**。车站和线路规划会避开村庄，生成村庄时会清除堵住门前台阶的天然岩石。铺轨前会复查实际建筑和村路。如果开挖会破坏地基，该段停工，不会自动改线。
- **[后室救援](#后室救援)**。丸子星已修复获救后倒计时消失的问题。倒地和施救时照常计时，获救后仍在原小队，返回点不变。
- **已修复[结构自动修改游戏规则](#结构命令反馈)的问题。** 国王城堡、大小水车和风车保留世界原有的命令反馈设置。
- **[风滚草](#探索引导)**。单人和丸子星内测服都可以左键打碎风滚草，捡到瓜种、金粒等物品。每株掉一件，自然消散不掉。
- **可以[抱幼崽和挑战凋零](#收藏候选)**，还能看见生物身上的箭。空手潜行右键抱起小牛，再潜行右键点地面放下。凋零仍可能破坏建筑，请远离聚落召唤。
- **[资源包预设和画面](#按键和画面)**。SPBR 包含发光矿石和森罗厨房材质。官网测试包已修复切换预设后[脚印周围出现缺口](#客户端显示和输入)的问题。
- **[偶尔掉到 0 帧](#卡顿)**。新客户端默认跳过 Blur 的逐帧调试日志，保留背景模糊效果，无需添加 Java 参数。丸子星上的停顿是否减少，待[联机复测](#首测清单)。
- **[积雪针叶林掉帧](#卡顿)**。新客户端默认让 Distant Horizons 用 2 个后台线程，光影和材质不变。两轮 4K 单人测试都更流畅，本机联机的长帧减少，但平均帧率一升一降。远景缓存补得较慢。
- **[摆餐、补吃和喂猫](#选装取舍)**。可以空手右键吃盘里的食物，饱了也能补吃。受伤后补吃普通食物，三格食物都够新鲜就能触发滋养。猫和豹猫也接受热带鱼。新版移除了苹果皮的饱和度预览。
- **[疾跑和拴绳](#选装取舍)**。持续疾跑约 5 秒后，速度比原版疾跑快 25%。牵动物时，拴绳会自然下垂。
- **后室开箱**。想种花就翻抽屉柜，想装修就开普通箱。两类箱柜共有 [151 种特色物品](#后室战利品)，已生成的战利品不变。计时模式下，错过或丢了指向出口的时序指南针，每开一个新箱柜有 **60%** 的机会再找到一枚。
- **划船回弹**。丸子星已加装 I'm Fast 1.0.3，放宽了玩家和载具的移动限制。仍有回弹时，请记下发生时间、所用线路和船的种类。实际效果待[两人联测](#首测清单)。
- **滚轮搬物品**。打开箱子，鼠标停在一组物品上，向下滚一格送出一个，向上滚一格取回一个同类物品。[右键分放和回弹处理](#升级旧客户端)。
- **菜单精简**。主菜单已隐藏「加入 Akliz 推广计划」「支持者名单」和重载按钮，「模组」独占一行。视频设置不再显示捐赠按钮或弹窗。
- **[第一人称手持动画](#客户端显示和输入)**。主手短弯刀、副手盾牌时，右键用短弯刀格挡，画面只显示一把刀。重锤、长剑和匕首的特殊攻击收招期间只显示一件主手武器。
- **水中掉落物**。丸子星已修复物品沉底、在静水里沿抛出方向持续滑行的问题。掉落物会上浮，在静水里逐渐停下，遇到水流仍会顺流移动。
- **物品回收**。已修复忠诚三叉戟返回时覆盖快捷栏物品的问题。背包满时先腾出一格。
- **联机内测**需要正版账号。两条线路和注册步骤见[内测指南](https://mc.p3l.me/#join)。
- **只在丸子星联机无需改模组配置**。丸子星、新单人实例和新服都用 Moog's 巨型要塞替换原版下界要塞。
- **[按键和画面](#按键和画面)**。新实例默认无边框全屏，不显示帧率。渲染距离和模拟距离均为 10 区块。按 `H` 打开时装物品栏，按 `C` 打开快捷栏交换，按住还会放大视野。
- **丸子星和新服允许长时间滑翔**。隔离服从 30 格高处开伞能滑翔至落地，丸子星待[实测](#首测清单)。
- **倒地和死亡**。靠近倒地的队友，按住右键救人。复活后按 `M` 找到死亡点，腾出背包空位，再左键敲自己的 [Quark 留存图腾](#功能与资源重叠)取回掉落物。图腾不保存经验。
- **女仆防误伤**。不同玩家的女仆无需组队，近战或射箭误中对方都不会扣血。与怪物的战斗不变。
- **内测服出生点**在积雪的针叶林，附近有雪原村庄。周围 49 × 49 个区块已预生成。公网进服、跑图和重连待[联测](#首测清单)。
- **[网页地图](#网页地图)** 已修复铁砧和飞行器轮架显示成紫黑方块的问题。地图自动汇总所有玩家探索的地形。新区域保存并绘制后，网页会自动刷新。补图中断时，网页会在下次检查时重试，保留当前视角。
- **[内测服连接](#服务器维护)**。国内仍填 `mc.p3l.me`，已切回原线路的新隧道。海外地址是 `mc-global.p3l.me`。国内和海外线路的服务器列表、图标和 Pong 各复测两轮，均通过。实际游玩和重连待[联测](#首测清单)。
- **[简中汉化](#汉化)**。「不知疲倦的双腿」现在提示「找到主世界的所有新结构」。废弃矿井、水下遗迹、高塔和采石场等进度也补了中文。启用和停用在线汉化缓存时都核对了 708 项进度。
- **[默认材质](#按键和画面)**。新实例默认开启 LabPBR 和近处视差。进世界后，斜看脚下的橡木板能看到板缝下凹，转动视角能看到金块和铜块反光。跳蛛外观、浅灰色蜡烛高光和默认光影下的箭模型已修正，联机显示待[实测](#首测清单)。
- **种植与造船**：官网客户端和内测服已移除「徒手搬运」，种植时无需再按 `X` 切换模式。保留 Sable 和船只，[旧栅栏是否仍会滑动](#联机和玩法)待复测。
- **Hopo 矿井的 45 张战利品表已恢复额外掉落**。
- **双端移除 ChunkyBorder 和独立版 Resourceful Config**。区块预生成仍用 Chunky。
- **双端已移除 Spider Overhaul**。Critters and Companions 的跳蛛和 Friendly Art 贴图保留。
- **REI 联机标签**：[客户端补丁](#客户端显示和输入)修复 `No tag data`。隔离专服首次进服和重连后均能看到不死图腾的标签树。图腾本身没有合成配方，右键点 REI 列表里的图腾可查用途。
- **新增玩法**包括丛林竞技场、雪屋、驿站、猫咪互动和风。客户端还加入鱼线、吊牌、血条和闪电效果。[本轮取舍与实测](#选装取舍)
- **[启动优化](#启动日志)**。女仆建筑蓝图改为分批加载，丸子星启动时未再触发首刻停顿 10 秒的告警。单人世界默认延后绘制道路，两轮对照中首次交互平均提前了 7.9 秒。客户端减少了 Punchy 重复扫描资源包的次数，进图后仍可能因[内存回收](#卡顿)停顿近一秒。
- **待联测**包括公网进服、重连、甲板上的动作同步、甘蔗种植、甲板栅栏、藏宝图和后室开箱。[首测清单](#首测清单)

## 安装

从[官网](https://mc.p3l.me/#join)下载整合包。用支持 NeoForge 和 `.mrpack` 的启动器，将整合包导入为新实例。模组下载完后，用 64 位 Java 21 启动游戏。

进入世界后，按 `L` 看[进度和随手查](#探索引导)，按 `M` 打开地图。把鼠标放到物品上，按 `R` 查配方、`U` 查用途。找不到 Java 或内测时提示版本不匹配，见[常见问题](https://mc.p3l.me/#faq)。

内测服的[地形与交通](https://mc.p3l.me/#world)可在[实时地图](https://map.p3l.me/)上查看。铁路随探索[分批规划](#infinite-railways)，新路和地图可能晚于地形出现。

[备用下载页](https://github.com/p33333333333333l/realms-beyond/releases/tag/latest)提供客户端 `.mrpack` 和服务端 ZIP。客户端内置 REI 补丁和模组「未至之境」（`wanzi-compat-*.jar`）。其余模组由启动器下载，若下载中断，先检查启动器是否限制 CurseForge 下载。

### 探索引导

**按 `L` 看进度**。新实例默认选中「未至之境」，右侧固定了营火图标。这页有[21 项进度](overrides/server/kubejs/data/wanzi/advancement/discovery/)，鼠标指向树上的图标就能看做法。连线不限制先后，没去过树脂采集点也能在家做烟熏炉。

**对准目标按 `Z` 查**。准星旁出现图标和按键时，按提示键打开[随手查](overrides/client/kubejs/client_scripts/advancement_guide.js)。例如，对准雪貂查驯服方法，对准自己的雪貂查怎么让它挖宝。对准鼓风机、应力表、移动式存储接口、鱼栅或铁龙头，也能查对应的用法。

**目标不在眼前？** 按 `L`，点左上角的「随手查」。用左栏或滚轮换分类，再点条目看说明。例如，回程卷轴没把你送回家，看「出门与回家」；机器不卸货，看「机器与农场」。点左上角的箭头或按退格键回到进度树。

**从聊天公告查看进度**。按 `T`，点带下划线的进度名，打开进度目录。能定位时会切到对应分页，框出目标。若你的进度树还没显示这项进度，或有多项进度的类型、标题和说明都相同，把鼠标移到「未能定位进度」上就能看公告原文。是否发公告取决于世界的 `announceAdvancements` 设置。进世界时自动解锁的「未至之境」不发公告，也不弹窗。

不打开进度页、不领奖也能正常玩。鼠标指向灯笼、望远镜、挎包或滑翔伞，就能看到[操作提示](overrides/client/kubejs/client_scripts/field_guide.js)，改键后提示也会跟着变。

铁龙头、烟熏炉和背包都能直接在 REI 查做法。按默认设置，进入单人世界时这三项配方就会[自动解锁](#原版配方书)，不用等拿到材料。附近有人倒地、自己死亡后复活时，各有一次[私人提示](overrides/server/kubejs/server_scripts/field_guide.js)。

- **风捎来的包裹**。在沙漠或恶地左键打碎风滚草，每株掉一件：木棍、线、羽毛、骨头、西瓜种子、南瓜种子、铁粒或金粒。右键、碰撞和自然消散都不掉。进度只记给击破的人，不用抢着捡。
- **风吹过瓜田**。在耕地上亲手种下一株西瓜和一株南瓜。不用等结果，种子也可以从别处找。
- <a id="采集树脂"></a>**采集树脂**。走进针叶林新区块里的[树脂采集点](overrides/server/kubejs/data/wanzi/worldgen/structure/resin_camp.json)，就能完成「树下那口锅」。树下的锅有两层树脂，空手右键每次取一层，两次共 4 份。树桩上还摆着一盘苹果。锅和餐盘是大家共用的，先到的人可能已经取走了。
- **在家做烟熏炉**。用 3 个铁锭和 1 个铁粒做铁龙头，装在枝叶茂密、没去皮的云杉或松树树干侧面，每棵一个，正下方摆空炼药锅。龙头默认开着，在附近活动约 15～30 分钟积一层。工作台中心放普通熔炉，四角放原木，剩下四格各放一份树脂。指向铁龙头、树脂或烟熏炉，按住 `W` 看[思索演示](overrides/client/kubejs/client_scripts/field_ponder.js)。
- **从麦田到案板**。用石磨把小麦磨成面粉。在工作台上放一桶水和 1～8 份面粉，能做出等量的生面团。也能用鼓风机水洗，或在工作盆里加水搅拌。拿到过面粉和生面团就算完成，先后不限。手持生面团，按住使用键可以拉面条。
- **出门带干粮**。用生面团在熔炉里烤面包。在工作台上摆满 9 个面包，亲手合成袋装面包就能完成。路上饿了，放进合成栏就能拆回 9 个面包。
- **一馅三吃**。试试用生面团、生猪排和胡萝卜做 3 份裹馅面食。用蒸笼蒸包子、汤锅煮饺子、炒锅煎馅饼。三样都要自己尝过才算。
- **河里捕鱼**。把鱼栅放在河流群系的水里，紧挨着它留一格水。上格放面包。下面的收获格里有鱼后，直接点击或按住 `Shift` 点击取鱼。只有取鱼的人能完成「愿者上钩」。指向鱼栅按住 `W` 看摆法。
- **多带些东西**。不打袭击也能做[背包](overrides/server/kubejs/data/wanzi/recipe/leather_backpack.json)：9 张皮革合成一块打包皮革，替代劫掠兽皮，另需 6 张皮革、一个木箱和一个铁锭。穿在胸甲栏，想换回胸甲先清空背包。
- **穿着胸甲也能用挎包**。用 3 张皮革、3 根线和 1 个金锭做挎包。按鼠标 4 键打开饰品栏，把挎包装进挎包槽。关掉界面，按鼠标 5 键切换快捷栏中的 6 格，再按一次换回。想换哪 6 格，在「按键控制」里调「挎包位置」。
- **找遗迹**。用剪刀剪下 4 个蜘蛛网，配上 4 块裂纹石砖和一个指南针做探险者指南针。打开后选一处遗迹，开始搜索就能完成「我想去看看」。想先找针叶林，用自然指南针找群系。
- **满载而归**。沿河运货时，给船或竹筏配个箱子，合成运输船或运输竹筏。坐上去就能完成，普通船不算。
- **蜻蜓点水**。想骑蜻蜓翻山，先备好发条齿轮。4 个金锭能做 3 枚。去丛林、原始松木针叶林或原始云杉针叶林找破损的蜻蜓。每次修理用一枚齿轮，成功率约三成，多带几枚再出发。修好后空手骑上，按住跳跃键起飞。骑别人修好的也算。
- **自带东风**。用鞘翅做出发条翼翅，穿在胸甲栏，滑翔半秒后再按一次跳跃键，就能振翅加速，省下烟花。
- **海陆空联票**。坐一次运输船或运输竹筏，坐上火车，再任选一种飞法：撑开滑翔伞、骑蜻蜓起飞或用发条翼翅振翅。三段不分先后，已经完成的出行进度也算。
- **乐队的下午茶**。用 8 粒金粒围住一块曲奇做妙脆角。另三样用冰柜做：牛奶加蓝色染料做凉山田筒，甜浆果汁加雪球做喜多夹心脆，葡萄汁加黏液球做波奇布丁。取布丁时记得拿碗。每样拿到一次就算，不用同时放在背包里。

#### 前中期实用技巧

- **铺一段栈道**。用 6 块木板、2 根木棍和 1 个铁锭做算盘，另用 1 根木棍和 2 个铁锭做抹泥铲。对一块木板用算盘定起点，瞄准另一端看距离，再用一次取消。把几种板材放在快捷栏里，用抹泥铲点木板铺下一格。同一种材料占的快捷栏格子越多，抽中的机会越大。两件工具都要对着木板用，顺序不限。
- **出炉就装箱**。先放箱子或木桶，潜行点它的顶面放漏斗，确认出口朝下，旁边没有红石信号锁住漏斗。最后潜行在漏斗上放熔炉、烟熏炉或高炉。想自动添料，顶上接漏斗送原料，侧面接漏斗送燃料。
- **搭个水电梯**。在水井里从底往上种满海带，再拆掉，流水就成了水源。在至少两格连着的水源正下方放灵魂沙，等气泡升起。灵魂土不行。海边也能用这招从水底回到码头。
- **种田和探洞**。用小麦种子、3 张皮革和 1 根线做种子袋。装入同种种子，潜行对着耕地中央播种，一次最多种 3×3 格。出门前把火把和箭合成火把箭，朝远处的洞壁射，能插火把的地方就会亮。
- **留条回家的路**。3 张纸排在下方，上面是金粒、羽毛、金粒，能做 3 张空白卷轴。出发前拿空白卷轴右键家附近的传送石碑，绑好目的地。把配方里的羽毛换成墨囊做的是回程卷轴，它通常会带你去本维度最近的已激活石碑，不一定是家。
- **开工坊**。鼓风机的风穿过水，能洗置物台上的粉碎粗铁。物品保险库没有手动存取界面，用漏斗送入和取出。湿海绵可以在晴天放到露天竹匾上晒干，也能放进工作盆用动力冲压机挤水。
- **备战**。在祛魔台用普通书和经验把装备上的附魔转到书上。远离聚落再召唤凋零，提前备好近战武器。想拿「一命制胜」，单人打时自己不死就行。多人一起打，参战的人都不能死。
- **下海前**。先给铜背罐接动力充气，再穿上背罐和铜潜水头盔。喝奶前先确保有地方换气，奶会把水下呼吸和挖掘疲劳一起清掉。

### 单人开图

**新世界默认优先在村庄出生。** 关闭「生成结构」或附近没有找到村庄时，按原版方式选择出生点。

在「创建世界 → 更多 → 数据包」启用实例 `datapacks/` 下的 3 个 ZIP，世界类型保持默认。[FTA 地形预设](#地形)只在首次建档前设置，**旧世界请保留原预设**。另外两个包生成改版废弃传送门和熊猫神殿，在旧世界只影响新区块。高塔由模组生成，无需另装数据包。

**单人开图前**，检查 `mods/` 里的 `wanzi-compat` 版本。1.1.0 及更早版本请在实例的 Java 参数中加 `-Dcountryroads.deferAll=true`。从 1.2.0 起默认开启，已有的 `true` 可保留，显式指定 `false` 仍会关闭。保留 `config/countryroads.json` 的 `roadsInOldChunks=true`，这样铁路加载区块时不用等道路规划，路面稍后补绘。见[断轨原因](#infinite-railways)。

如果快速启动一直停在加载画面，先从主菜单进入单人世界。测试副本用 5,200 MiB 的 Java 堆上限快速启动时曾耗尽内存。调到 8 GiB 后，内置服务端已在运行，快速启动仍停在加载画面。从主菜单打开相同存档的副本后能正常进入。

新实例首次启动时，Configured Defaults 会写入下表中缺少的文件。**升级旧实例**时，先退出游戏并备份，再按表只改对应选项。存档 `serverconfig/` 里若有同名配置，也要核对。要塞设置只影响重新加载世界后生成的新区块。

| 玩法 | 实例 `config/` 下的文件 | 新实例的设置 |
|---|---|---|
| [蓝图加农炮](#蓝图炮保护)跳过锅炉热源和多方块部件 | [createfastschematiccannon-common.toml](overrides/server/config/createfastschematiccannon-common.toml) | `blocks_unbreak` 按已有方块 ID 匹配。`EnableCannonSpeedUp = false`，不加速 |
| 检查上传到世界的 Create 蓝图 | [CSC/config.toml](overrides/server/config/CSC/config.toml) | 保留方块数据检查，`[online]` 下的 `report`、`enableAutoUpdate` 和 `UpdateInfo` 都关闭，不向上游发送异常蓝图样本 |
| 关闭 Fight Club 的单剑和双剑格挡 | [fight_club.toml](overrides/server/config/fight_club.toml) | 在 `[gameplay]` 下设 `sword_blocking = false`，保留其他设置。联机时由服务端决定 |
| 减少[女仆对话](#女仆对话)的重复请求 | [tlm_agent_tweaks-common.toml](overrides/server/config/tlm_agent_tweaks-common.toml) | `[retry]` 下设 `enabled = false`。联机由服务端决定。流式响应中断后仍可能改用普通模式重发 |
| 持续疾跑约 5 秒后比原版疾跑快 25%，能迈上 1 格台阶 | [sprintify-common.toml](overrides/server/config/sprintify-common.toml) | `[common]` 下设 `ticks_to_max_speed = 100`、`max_speed_multiplier = 0.25`、`max_step_height_addition = 0.6`。联机由服务端计算 |
| 缩小戍民哨所扫描范围，降低[卡顿风险](#卡顿) | `millager.json` | `patrol.command_post_scan_radius` 设为 `2` |
| 死亡保留饰品 | `curios-server.toml` | `keepCurios = "ON"` |
| [留存图腾](#功能与资源重叠)收纳死亡掉落物 | [quark-common.toml](overrides/server/config/quark-common.toml) | 在 `[oddities]` 下设 `"Totem Of Holding" = true`。在 `[oddities.totem_of_holding]` 下设 `"Allow Anyone To Collect" = false`、`"Dark Souls Mode" = false`、`"Spawn Totem on PVP Kill" = true` |
| 掉落物上浮，静水减速，流水运物 | [itemphysic.json](overrides/server/config/itemphysic.json) | 在 `general` 下把 `swimmingItems` 整项改为 `{"entries": [], "isWhitelist": false}`，把 `vanillaFlowBehavior` 设为 `false`。保留 `disableCactusDamage=false`，让仙人掌仍能销毁物品 |
| 启用踏云附魔效果 | `create-stuff-additions.toml` | `enableAboveCloudEnchant = true` |
| 用 Moog's 巨型要塞替换原版下界要塞 | `moogs_structures.json` | `presets.mns.replace_nether_fortress` 设为 `true` |

**有旧墓碑时，先用旧版取完物品，再备份并升级。** 留存图腾不会接收墓碑里的物品。旧单人世界和自建服请只用副本试迁移，保留原地形预设。只在丸子星联机的玩家不用改配置。

### 升级旧客户端

**手动替换三个资源包**。退出游戏，在副本中按[锁定清单](pack.lock.json)替换 Vanilla Ultra、Effect Icons Recrafted 和探险者指南针结构汉化，移走旧版 ZIP。同步新版 `overrides/` 中的 `configureddefaults/options.txt`、三套资源包预设、`kubejs/client_scripts/compat_assets.js` 和 `kubejs/assets/explorerscompass/lang/zh_cn.json`。旧包的 `kubejs/assets/illagerstructures/lang/zh_cn.json` 只含已迁移的短名，若无自定义内容，将它移到实例外。将三套随包预设从 `configureddefaults/config/packed_packs/profiles/resourcepacks/` 复制到 `config/packed_packs/profiles/resourcepacks/`，保留个人预设和根目录的 `options.txt`。进游戏后重新应用[所用预设](#按键和画面)。

旧测试实例请先退出游戏，备份存档和配置。含[星野牧歌](#选装取舍)的单人存档保留在原实例，只用副本试开。原地升级时按[锁定清单](pack.lock.json)替换模组，不要混用新旧 JAR。新建实例可跳过下面的清理步骤。

**从 `20261228-ab35249` 升级**：客户端和自建服一起更新蓝图炮、高塔、FTA 和内置补丁，客户端另换 `resourcepacks/SodiumTranslations.zip`。高塔 1.1.6 已自带修正。若 `kubejs/data/totw_modded/advancement/` 下的 `regular_tower.json`、`jungle_tower.json`、`ice_tower.json`、`derelict_tower.json` 和 `derelict_grass_tower.json` 与旧包一致，可备份后移出；有自定义内容的先比对，不要清空存档的 `advancements/`。

**装过 Promenade 的世界不要直接用新版打开。** 旧档副本重存的 49 个区块里，47,147 格石材、树干和树叶变成了空气。要保留地形和建筑，请保留原实例和原档，另建实例测试新包。自建服同样适用。

**手动合并[随手查](#探索引导)**。从同一份客户端测试包取出 `overrides/kubejs/startup_scripts/quick_help.js`、`overrides/kubejs/client_scripts/advancement_guide.js`、`overrides/kubejs/client_scripts/field_guide.js`、`overrides/kubejs/assets/wanzi/`（含图集和语言文件）和 `overrides/mods/wanzi-compat-*.jar`（需同版清单的车万女仆、Maid Useful Task、Profet’s Timber、Fast Schematic Cannon、Slime Merger、SlimyBoyos、Country Roads、Infinite Railways 和 Railways Untold），按对应路径放进实例，移出旧版 `wanzi-compat-*.jar`。保留自己的按键和固定分页。想用默认键位，在「按键控制」里把「使用望远镜」和「随手查」都设为 `Z`。

**进度提示**。`config/fancytoasts/` 下已有的文件不会被覆盖。想用随包样式，可在 `F6` 里选「自然」材质和「怀旧风格」动画。要同时套用位置和音量，退出游戏后备份 `general.json` 和 `toast.json`，再用[随包预设](overrides/client/configureddefaults/config/fancytoasts)中的同名文件替换。

**让 REI 在不搜索时收起右栏**。已有配置不会被覆盖。要使用[新预设](overrides/client/configureddefaults/config/roughlyenoughitems/config.json5)，在客户端 `config/roughlyenoughitems/config.json5` 的 `appearance` 下将 `hideEntryPanelIfIdle` 和 `scrollingEntryListWidget` 都设为 `true`，保留其他设置。

**让黑脸绿眼的熊蜂恢复普通蜜蜂外观**。从客户端包的 `overrides/` 复制 [kubejs/client_scripts/compat_assets.js](overrides/client/kubejs/client_scripts/compat_assets.js) 到实例的同名位置，再启动游戏。无需改动存档或服务器。

**关闭彩条蜜蜂**。已有客户端会保留原设置。要关闭这个彩蛋，在客户端 `config/quark-common.toml` 的 `[client.variant_animal_textures]` 下设 `"Enable L G B T Bees" = false`，再启动游戏。无需改服务器配置。

**进服时因覆雪草崩溃**。退出游戏，在客户端 `config/mc2_interactivefoliage.json` 的 `blacklist` 数组里加入 `{"block":"nomansland:frosted_grass[snowlogged=true]","mode":"disabled"}`，保留其他设置，重新启动游戏。文件不存在时，把[预设文件](overrides/client/configureddefaults/config/mc2_interactivefoliage.json)放进实例的 `config/`。预设不会覆盖已有文件。

**试用[新版测试包](#模组更新核查)**，建议另建实例。手动更新副本时，除模组外还要同步 `kubejs/data/`、`kubejs/client_scripts/hand_animations.js` 和离线汉化。把 `SPBR_Legacy-261207.zip` 换成 `SPBR_Legacy-261218.zip`，从包内 `overrides/configureddefaults/config/packed_packs/profiles/resourcepacks/` 复制 `realms-beyond-spbr.profile.json` 到实例的 `config/packed_packs/profiles/resourcepacks/`。保留个人预设和 `options.txt`。

**装过 Overweight Farming 的世界，先在旧版用锄头收获巨型作物。** 空手会收回整个模组方块，移除模组后无法保留。退出游戏或停服备份，只在副本里移出 `OverweightFarming-1.21.1-2.2.0-NeoForge.jar`。自建服也一样。

**装过 Nimbu’s Scabbards 的实例，先用旧版取出剑鞘、腰挂剑鞘和武器套里的武器。** 否则武器会随容器一起消失。退出游戏或停服备份后，在副本中移出剑鞘模组。

**单独修复脚印周围的缺口**。把 [soft_imprints.js](overrides/client/kubejs/startup_scripts/soft_imprints.js) 放入客户端的 `kubejs/startup_scripts/`，完整重启游戏一次。之后可以在世界里切换预设或按 `F3+T` 重载资源。无需改动资源包、光影或服务端。

**视频设置**。升级时保留个人画面和光影设置。要对照[新实例默认值](#按键和画面)调整画面，请在游戏内逐项修改，不要覆盖整个 `options.txt`。需要在左上角显示帧率时，在「视频设置 → 叠加层」里把「显示帧率」改为「简易」。

**从 `20261217-b80e8e4` 升级时，先放下背着的玩家，结束预制房屋施工。** 双端已移除 [6 个模组](#收藏候选)，相关物品、方块和生物会丢失。要保留它们，请保留旧版和原档。升级副本时移出对应 JAR，更新后室抽屉的物品标签。客户端另需清理对应的 `kubejs/assets/` 子目录和 `options.txt` 中 `key_key.rpgprefabhouses.` 开头的两行。

**试用森罗厨房和新版战利品**时，建议将新包导入独立实例，只复制存档副本。新作物、方块和物品写入存档后，回退请同时恢复旧版和原档。客户端和自建服要用同一构建，两端都只保留随包提供的一份 `wanzi-compat-*.jar`。

- 原地升级副本时，合并包内 `kubejs/data/` 和 `kubejs/server_scripts/`。保留个人设置和世界预设。将旧的 `kubejs/data/wanzi_sickle.zip` 移到实例外。只复制模组会漏掉配方和女仆战利品修复。
- 客户端还要更新 `kubejs/assets/`、离线汉化和资源包。将 `configureddefaults/config/packed_packs/profiles/resourcepacks/` 里的整合包预设复制到实例的 `config/packed_packs/profiles/resourcepacks/`，保留自建预设。在「按键绑定」里按[新默认值](#按键和画面)调整幽匿和移动厨房的三个键，不要覆盖整个 `options.txt`。

**从 `20261217-783fe20` 或更早的版本升级**，先在旧版结束凋零战斗，再退出游戏或停服备份。单人和自建服都只用副本试升。

1. 保留 Towers of the Wild Modded 和原地形预设。把实例及世界副本 `datapacks/` 中的 `Towers_Of_The_Wild_Reworked-v4.4.4+1.21-26.2-Regular.zip` 移到实例外。已生成的高塔不会消失，已获得的进度不会撤销。若存档报缺失数据包或无法加载，退出并恢复旧实例和原档。
2. 客户端从 `.mrpack` 的 `overrides/`、自建服从服务端 ZIP 的 `overrides/server/` 取文件。把 `kubejs/data/wither/` 和 `kubejs/startup_scripts/wither_drops.js` 一起更新，混用新旧版可能误删掉落物。合并 `kubejs/server_scripts/recipe_conflicts.js` 以及 `kubejs/data/` 下 `archeological`、`nomansland`、`solmaid` 的配方。完整重启游戏或服务器。
3. 在「选项 → 控制 → 按键绑定」解除 Punchy 旧版武器检视的 `J` 绑定，保留新版检视 `G`，把地图观察改为 `U`。其余个人键位保持原样。

**从 `20261217-1f9b704` 升级前请备份原实例。** Hexalia 的方块和物品会丢失，已有村庄也不会随模组更换。单人和自建服请用副本试升，移出 Hexalia、Epic Structures: Villages 独立版及 `kubejs/server_scripts/epic_villages.js`，按[当前配装](#收藏候选)换装模组，替换村庄标签和后室战利品标签。客户端移出 Sodium Extra 和 `kubejs/assets/hexalia/`，同步新版补译。保留个人设置、原地形预设和 Epic Structures: Igloo。回退时同时恢复旧实例和旧档。

**装过 Subterranean Wilderness Revival 的世界请保留原实例和存档。** 卸载后，该模组的矿石、地形方块和物品会消失。想继续玩原世界就留在旧版。单人和自建服试升时，只在副本中移出 `mods/subwild-1.0.5-1.21.1.jar`、`kubejs/data/subwild/` 和 `config/subwild-common.toml`，按新版清单替换 `wanzi-compat-*.jar`。需要回退时，旧配装和原存档一起恢复。

**移除 Relics 前，先用旧版取出 Astral Satchel 里的物品。** 升级后，Relics 饰品、研究进度和挎包都会消失。请保留原档，只在副本中检查背包、饰品栏和容器。回退时一并恢复旧版和原档。

1. 客户端和自建服都移出 `mods/relics-1.21.1-0.12.14.jar` 和 `config/relics.yaml`，保留 Curios。只有自建服需要移出 `mods/OctoLib-NEOFORGE-0.6.3.3+1.21.jar`，客户端的 ImmersiveUI 仍需要它。
2. 客户端移出 `kubejs/assets/relics/`，从新版更新 `configureddefaults/options.txt`。根目录的 `options.txt` 只需删掉 `key_key.relics.` 开头的两行，保留个人设置。

**从 `20261216-af2b1ab` 升级时，先用存档副本。** 在旧版结束凋零战斗、放下抱着的幼崽，再退出游戏。保留原世界的地形预设。旧区块不会补生成新村庄。回退请恢复备份。

1. 单人和自建服按同版清单加入 Punchy! x Tiny Takeover 和 Wither’s Wrath，一起更新 `kubejs/data/wither/` 和 `kubejs/startup_scripts/wither_drops.js`。自建服从服务端 ZIP 的 `overrides/server/` 取文件。首次启用时默认关闭凋零额外的地形破坏和天气干预。已启用过的世界保留原设置，管理员可用 `/function wither:config` 核对。战斗中不要重载数据包，上游重载逻辑可能清除凋零。
2. 客户端另加 Arrow In The Knee，合并新版补充译文和署名。
3. 从新版客户端 `overrides/configureddefaults/config/packed_packs/profiles/resourcepacks/` 复制 `realms-beyond-default.profile.json` 和 `realms-beyond-light.profile.json` 到实例 `config/packed_packs/profiles/resourcepacks/`。保留个人预设和 `options.txt`。先把自己的顺序另存为预设，再按需切换。
4. 单人实例和自建服都要复制 [ltab_functions.js](overrides/server/kubejs/server_scripts/ltab_functions.js) 到 `kubejs/server_scripts/`、[ltab_mills.js](overrides/server/kubejs/startup_scripts/ltab_mills.js) 到 `kubejs/startup_scripts/`，然后完整重启。只执行 `/reload` 不会加载启动脚本。无需改变命令方块开关或重开世界。

**[风滚草](#选装取舍)**。单人实例和自建服要一起更新 `kubejs/data/tumbleweed/` 和 `kubejs/data/wanzi/`，包括隐藏目录 `.tumbleweed/.tick/`。击破掉落由随包函数处理，不用打开上游定时掉落开关。

- 仅客户端移出 `visual_keybinder-1.21.1-0.1.13-neoforge.jar`，先另存按键预设。保留 Controlling 和进度分页。装好 Keybind Atlas 后解除键盘图的 `K`，把切歌改到 `Y`，其他个人按键不用改。
- 在资源包列表里启用 `Effect-Icons-Recrafted-1.3.zip`，优先级高于 Fresh Waystones、低于 I18n。不要用默认设置覆盖个人 `options.txt`。

**升级到含[餐盘和食物槽](#选装取舍)的版本时**，客户端和自建服按同版清单加入四个模组，替换旧版 `wanzi-compat-*.jar`。先用存档副本试开。回退时恢复备份，避免丢失餐具、盘内物品和饮食状态。

**移除苹果皮（AppleSkin）**。客户端和自建服都移出 `mods/appleskin-neoforge-mc1.21-3.0.9.jar`。客户端若有 `kubejs/client_scripts/food_preview.js`，务必一起移出，否则启动时脚本会找不到苹果皮的类。可以一并清理 `configureddefaults/config/appleskin-client.toml`、`config/appleskin-client.toml` 和 `kubejs/assets/appleskin/`。按住左 Shift 仍可查看食物加成和持续时间。

**从 `20261216-62f0a20` 升级**时，按上面的步骤直接换到本版，不需要安装中间版本。[后室救援修复](#后室救援)从新一轮探索生效，无法恢复已被清除的返回点。

**从 `20261216-8148b70` 或更早版本升级**。双端加入 Sprintify，客户端另加 LeadPhysics Reforged。疾跑预设在客户端的 `configureddefaults/config/` 和专服的 `config/`。已有 `config/sprintify-common.toml` 的单人实例和自建服请按[玩法表](#单人开图)合并设置。

**旧存档请留在原实例。** 新版移除了星野牧歌的 7 个维度，相关物品、方块和附魔也会丢失。要试迁移，先在旧版回到主世界，把要保留的物品移出该模组的容器，再备份。只用副本试开，保留旧世界的地形预设。

**单独更新后室战利品**。丸子星由服务端生成战利品。使用与服务器配装匹配的客户端进服，无需另装箱柜规则。单人和自建服请先退出游戏或停服，按原路径复制新版客户端 `overrides/` 或服务端 `overrides/server/` 下的文件，再启动。原世界可继续使用。

- `20261216-8148b70` 及以后已包含完整规则。从 `20261216-f49a273` 升级，只需复制[两份箱柜规则](overrides/server/kubejs/data/extractrooms/extractrooms_loot_pool/)。
- 从 `20261216-7c76813`、`20261216-bf81732` 或 `20261216-0040237` 升级，复制两份箱柜规则和[六份 `backrooms_` 标签](overrides/server/kubejs/data/wanzi/tags/item/)。
- 从 `20261216-2aa9af4` 或更早版本升级，还要复制[两份后室标签](overrides/server/kubejs/data/extractrooms/tags/item/)和[开箱脚本](overrides/server/kubejs/startup_scripts/backrooms_loot.js)。只重载数据包不会加载启动脚本。

**从 `20261216-cbacbf7` 原地升级**时，除上面的后室规则外，按[移除清单](https://github.com/p33333333333333l/realms-beyond/commit/2aa9af4d9a300f71744e94834b7b4f8e7f64ba35)更新副本。更早的版本还要核对下文对应的变更。

1. 双端移出 `mods/Starfield-Pastoral-verified.jar` 和 `config/stardewcraft-*.toml`。将新版包里 `kubejs/data/` 下的[两种帆](overrides/server/kubejs/data/create_things_and_misc/recipe/)和[两种桶酿](overrides/server/kubejs/data/kaleidoscope_world_liquor/recipe/barrel/)的四个同名配方替换到实例中。
2. 客户端移出 `kubejs/assets/stardewcraft/`，从新版 `.mrpack` 的 `overrides/` 更新 `kubejs/assets/explorerscompass/lang/zh_cn.json` 和 `configureddefaults/options.txt`。实例根目录的 `options.txt` 只需清理 `key_key.stardewcraft.` 开头的七行，保留个人设置。

**从 `20261215-325f7c4` 升级**。海灵物语的物品、生物和结构随模组移除，旧档可能损失内容。推荐保留旧实例和原档，用新版另开世界。需要原地升级时，先[清空旧墓碑](#单人开图)，再按以下步骤更新副本。

1. 双端从 `mods/` 移出 Aquamirae、BOSA、Fragmentum 和 YAGM。客户端另移出 Aquamirae Guidebook、MCG Core。双端保留 Architectury，只有客户端保留 OctoLib。[清单差异](https://github.com/p33333333333333l/realms-beyond/commit/98181087aa462a53d2bcd7d3a86674c78cc72b1c)
2. 双端移出旧的 `config/yagm.yaml`、`kubejs/data/bosa/worldgen/structure/hidey_hole.json` 和 `kubejs/data/wanzi/worldgen/template_pool/hidey_hole_entrance.json`。复制新版[女仆保护脚本](overrides/server/kubejs/startup_scripts/maid_friendly_fire.js)到 `kubejs/startup_scripts/`。单人和自建服按[玩法表](#单人开图)启用留存图腾后重启。
3. 客户端从 `kubejs/assets/` 移出旧版 `aquamirae`、`fragmentum`、`mcgcore`、`mcgguide_aquamirae` 和 `yagm` 的补译，合并新版补译，保留个人按键。

**单人世界更新烟熏炉配方**。把[两份烟熏炉规则](overrides/server/kubejs/data/quark/recipe/building/crafting/furnaces/)放入实例的 `kubejs/data/quark/recipe/building/crafting/furnaces/` 后重启。如果改过 `config/nomansland-common.toml`，请确认 `[recipe_tweaks]` 下的 `smoker = true`。联机配方由服务端同步。

**从 `20261215-bfa3ab6` 升级**。按[现行清单](pack.lock.json)更新模组和汉化包，把资源包列表中的 `探险者指南针结构汉化 v3.3.zip` 换成 `探险者指南针结构汉化 v3.5.zip`，保留原来的加载顺序。

**单人实例只想加滚轮搬运时**，把 [Mouse Tweaks 2.26.1 的 NeoForge 版](https://modrinth.com/mod/aC3cM3Vq/version/9I21YYxf)放入客户端 `mods/`，重启游戏。无需改服务端或存档。联机时若快速右键拖放后物品跳回原位，可退出游戏，把 `config/MouseTweaks.cfg` 中的 `RMBTweak` 改为 `0`，保留滚轮功能。

**只精简菜单和视频设置**：把新版 [main_menu.js](overrides/client/kubejs/client_scripts/main_menu.js) 放入客户端实例的 `kubejs/client_scripts/`，替换同名旧文件后重启游戏。无需删除 `packmenu/`、重置画面设置或更改服务端。

**手持动画**。Fight Club 1.1.2 已内置 Punchy 兼容。客户端的 [hand_animations.js](overrides/client/kubejs/client_scripts/hand_animations.js) 要和模组取自同一构建。仍用 1.1.1 时保留原脚本，否则蓄力时可能出现两把矛。

手动升级时，按[单人开图](#单人开图)核对水中掉落物、剑格挡和死亡设置。已有的 `config/itemphysic.json` 不会被新实例预设覆盖。从 `.mrpack` 的 `overrides/kubejs/` 合并 `data/spawn/`、`startup_scripts/satchel_return.js`、`startup_scripts/alterna_return.js` 和 No Man’s Land 的[鱼类标签](overrides/server/kubejs/data/c/tags/entity_type/fishes.json)、[Create 注液配方](overrides/server/kubejs/data/create/recipe/filling/honeyed_apple.json)及[重复配方禁用规则](overrides/server/kubejs/data/nomansland/recipe/filling/honeyed_apple.json)，重启游戏。按需对照[新实例默认值](#按键和画面)调整按键和画面，保留个人设置。

**原地升级保留已有按键、望远镜遮罩和资源包选择。** 如需改用[新实例键位](#按键和画面)，在「选项 → 控制 → 按键绑定」里按名称搜索：

- 先把「脱离扫帚」改为逗号 `,`、「触发区域思索」改为句点 `.`，再把 Quark 的「快捷栏交换」改为 `C`。「随手查」和「使用望远镜」共用 `Z`。如果不想同时放大视野，给 Chloride 的「缩放」另选一个键。
- 把「切换挎包」绑到鼠标 5 键。想用鼠标 4 键打开饰品栏，先取消 Quark 的「返回」绑定。没有鼠标侧键时可选其他空闲键。若把女仆语音改为 `X`，同时取消创造模式加载快捷栏的 `X` 键绑定。

**只改望远镜遮罩**：在「望远镜改进设置」里将「望远镜遮罩」设为「透明」。也可退出游戏，打开实例的 `config/spyglass-improvements/settings.json`，只把 `"overlay"` 的值改为 `1`，保留其他选项。

在「选项 → 资源包」里核对「Alterna 鲑鱼」「Alterna 三叉戟」「Respawned」和「Respawned Eggs」，启用缺少的项。四个包都随模组提供，无需另行下载。

**金属没有反光时**，先在「选项 → 资源包」启用 Vanilla Ultra 和 Create Ultra，把 Create Ultra 放在上方。再到「视频设置 → 光影包」启用 Complementary Unbound。在「光影包设置」里将「资源包支持」设为 `labPBR`，在「性能设置」里把「方块反射质量」设为「高」。

**金属有反光，木板看起来仍然很平时**，在「光影包设置 → 材质 → labPBR/seuspbr 材质」打开「视差遮蔽映射」，将「POM 距离」设为 16，「法线贴图强度」设为 140%。站在橡木木板旁，斜着看板缝。帧率下降时可只关「视差遮蔽映射」，保留贴图光照和金属反光。

原地升级会保留已有设置。要直接套用新预设，先退出游戏，备份实例 `shaderpacks/` 下的同名文件，再用[新版 ComplementaryUnbound_r5.10.1.zip.txt](overrides/client/configureddefaults/shaderpacks/ComplementaryUnbound_r5.10.1.zip.txt) 替换它。已导入 `20261215-30cf471` 或更新版本时，可直接从实例的 `configureddefaults/shaderpacks/` 复制。保留个人 `options.txt`。

从 `20261214-bcd5c5c` 或更早版本原地升级单人实例时，把新版 `.mrpack` 中 `overrides/kubejs/data/lootintegrations/loot/` 下的[三份规则](overrides/server/kubejs/data/lootintegrations/loot/)复制到实例的 `kubejs/data/lootintegrations/loot/`。重启后对尚未结算的容器生效。

从 `20261214-6f6ad33` 升级时，还需从 `mods/` 移出 `ChunkyBorder-1.2.18.jar` 和 `resourcefulconfig-neoforge-1.21-3.0.11.jar`。保留 Chunky、Kaleidoscope Lib 和 Resourceful Lib。游戏模组列表仍会显示内嵌的 Resourceful Config 3.0.11。

**旧单人世界请保留原实例和存档，只用副本试迁移。** 实测新版会跳过 Spider Overhaul 的洞窟蜘蛛，清除失效的配方和白桦林蜘蛛巢穴记录。该模组的物品、方块也可能丢失。更早的存档还可能有 Basic Weapons 附魔和荷兰小炸球的流体。

从 `20261214-0b42a50` 原地升级时，移出 `mods/SpiderOverhaul-0.1.0-NeoForge-v1.21.jar` 和 `kubejs/assets/spider_overhaul/`，用新版 `overrides/` 下的同路径文件替换 `kubejs/assets/explorerscompass/lang/zh_cn.json`。有自定义译文时只删除 `structure.spider_overhaul.birch_spidernest`。

想用新版群岛地形[新开单人世界](#单人开图)，从新版 `.mrpack` 取出 `overrides/datapacks/reterraforged-preset-1.21.1.zip`，替换实例根目录 `datapacks/` 下的同名文件。不要替换 `saves/` 里旧世界的地形包，以免新旧区块交界处出现断层。只在丸子星联机可跳过这一步。

原地升级时，从 `mods/` 移出下表中 Basic Weapons、荷兰小炸球和线性轴承对应的 5 个旧文件，并移出 `kubejs/server_scripts/fight_club.js`。在 `kubejs/assets/` 下移出 `basicweapons`、`create_bic_bit`、`linearbearing`、`linearbearingsfix` 的旧补译。

**从任务书切换到探索引导**。建议导入新实例，只用存档副本验证。手动合并时先备份，双端移出 `mods/heracles-neoforge-*.jar`、`kubejs/server_scripts/quest_hint.js` 和旧版 `kubejs/client_scripts/wanzi_guide.js`，保留自定义章节和世界数据。客户端从新包 `overrides/` 合并 `kubejs/`，包括数据、脚本、译文和署名。不要用默认设置覆盖自己的 `options.txt`。

旧实例想用 `L` 看进度，在「按键绑定」里先给 Liubai 设置换键或取消绑定，再把「进度」改为 `L`。新实例默认跳过原版操作教学和首次联机的社交提示，对应 `tutorialStep:none` 和 `joinedFirstServer:true`。

**更新材质预设**时，退出游戏，从新版 `overrides/` 复制 `configureddefaults/options.txt`、`kubejs/client_scripts/compat_assets.js` 和 `kubejs/startup_scripts/itemed_arrows.js` 到实例对应位置。保留实例根目录的 `options.txt`。重启游戏，在「选项 → 资源包」的已选列表中核对[资源包顺序](#按键和画面)。Critters and Companions 的 Friendly Art 应在模组资源（Mod Resources）上方、Vanilla Ultra 下方。仅按 `F3+T` 无法载入新增的启动脚本。

从 `20261214-20a4851` 升级还需把新版 `.mrpack` 中的 `overrides/kubejs/assets/` 合并到实例的 `kubejs/assets/`，保留个人设置和存档。更早的版本还需完成下方对应步骤。

从 `20261214-3f4ee8d` 升级时，替换[六个模组和两个汉化包](#模组更新核查)。从新包的 `overrides/` 复制 `datapacks/reterraforged-preset-1.21.1.zip` 到实例对应位置。旧单人存档内的地形包保持原样。

**从 `20261213-0832868` 升级**时，移出下表中的 Better Combat 和四个附属，补齐[这次新增的 10 项](#选装取舍)。从新版 `overrides/` 复制 `configureddefaults/options.txt` 到实例的对应路径，保留个人 `options.txt`。

**兼容补丁升级**时，先移出旧版 `mods/wanzi-compat-*.jar`，再从新版 `.mrpack` 合并 `overrides/`，其中 `mods/` 已含 REI 补丁和模组「未至之境」。每个模组只留一份。保留个人 `options.txt` 和存档。已有配置按下列步骤处理。

**从 `20261215-30cf471` 升级**时，退出游戏，先用存档副本测试。完成上述升级后，客户端还需替换 `kubejs/client_scripts/` 下的 [rei_recipe_book.js](overrides/client/kubejs/client_scripts/rei_recipe_book.js)。单人世界无需再手动添加[道路参数](#单人开图)。自建服请停服备份，按上文同步更新模组和脚本。

- 在资源包已选列表最底部启用 `Wanzi-I18n-Fallback-1.21.1.zip`，将 I18n 自动生成的包放在它上面。退出游戏，在 `config/i18nupdatemod.json` 的 `excludeMods` 数组中加上 `"spawn"`，保留其他排除项和检查间隔。下次成功生成在线包后，检查创造栏是否显示「生机遍布」。
- 已有实例会保留个人地图设置。要跟随新版小地图预设，在 `diorama/config.json` 中将 `minimapPixelsPerBlock` 改为 `0.75`，`minimapTextSize` 改为 `83`。
- 若 `configureddefaults/packmenu/resources/` 和 `packmenu/resources/` 只有旧版 `supporters.txt`，退出游戏后备份并移出这两个目录，再启动让 PackMenu 解包。自定义菜单先单独备份，保留自己的贴图和按钮。默认 `config/packmenu.cfg` 开启 `Draw Panorama`、关闭 `Enable Logo`。
- 单人和专服均按[远景说明](#启动日志)合并 `config/DistantHorizons.toml` 的两个生成选项。旧客户端不会自动改线程数。要试用[雪林实测](#卡顿)的设置，退出游戏并备份此文件，在 `[common.multiThreading]` 下把 `numberOfThreads` 改为 `2`，保留其他设置，再启动游戏。若更看重远景补齐速度，可改回原值。
- 从曾安装 Super Powers 的版本升级时，在实例的 `kubejs/data/` 中移出旧版 `wanzi/function/command_feedback.mcfunction`，并从 `minecraft/tags/function/load.json` 的 `values` 中移除 `wanzi:command_feedback`。如果它是唯一一项，可以移出整份标签。保留自己添加的其他加载项。

**REI 16.0.799 的版本号和安装文件名没有变化。** 如果已有机械动力加工页，只需用新版 `.mrpack` 中的 `overrides/mods/RoughlyEnoughItems-16.0.799-neoforge.jar` 替换客户端 `mods/` 下的同名文件。服务端继续用官方版。

<details>
<summary>检查旧文件、资源包和自定义设置</summary>

从 `mods/` 移出仍存在的旧文件，再[校验实例](#校验已有实例)：

| 变更 | 移出的文件 |
|---|---|
| 移除 Spider Overhaul | `SpiderOverhaul-0.1.0-NeoForge-v1.21.jar` |
| 移除 Basic Weapons | `basicweapons-neoforge-2.1.5+1.21.1.jar` |
| 移除荷兰小炸球和村民繁育兼容模组 | `create_bitterballen+1.21.1-1.0.4-terra7.jar`、`create-bitterballen-villager-breeding-compatibility-1.21.1-neoforge-1.0.0.jar` |
| 移除线性轴承和配套修复 | `linearbearing-1.3.5.jar`、`linearbearingsfix-1.0.3.jar` |
| 改用 Fight Club | `bettercombat-neoforge-2.4.0+1.21.1.jar`、`better_mob_combat_reimagined-1.1.22.jar`、`bettercombat-aeronautics-compat-1.0.0.jar`、`heavier_weapons-1.21.1-NeoForge-1.4.0.jar`、`bettercombat-punchy-fix-1.0.1.jar` |
| 移除徒手搬运 | `barehanded-neoforge-1.21.1-1.6.6.jar` |
| 修复藏宝图闪退 | `dummmmmmy-1.21-2.1.2-neoforge.jar`、`target_dummy_dependency_fix-1.21.1-neoforge-1.5.jar` |
| 移除女仆布娃娃效果 | `sablemaidragdoll-2.3.3-beta-hotfix.jar`、`sableragdolllib-1.6-beta.jar` |
| 收割和容器整理改用 Quark | `harvestsweep-1.0.3-1.21.1-neoforge.jar`、`tidypockets-1.3.0-1.21.1-neoforge.jar` |
| 避免女仆语音异常 | Sound Physics Perfected 和 Sound Physics Remastered 的 JAR |

- 停用手动添加的 `*-zh_cn-*.zip`，移除 Stay True。
- 按[物品提示说明](#功能与资源重叠)关闭重复的食物和燃料提示。若曾关闭 Quark 整理，在 `config/quark-common.toml` 的 `[management.inventory_sorting]` 下恢复 `"Enable Chests"=true`。
- Configured Defaults 只写入缺失文件或补齐 `options.txt` 缺项。要改用整套[默认键位](overrides/client/configureddefaults/options.txt)，备份实例的 `options.txt`，仅用新版 `configureddefaults/options.txt` 中的 `key_` 行替换原文件的同类行。

</details>

### 安装服务端

新服与[单人世界](#单人开图)使用相同的出生规则，已有世界保留原出生点。

请完整解压服务端 ZIP，保留 `bundled/mods/`。安装器从这里校验并安装内置模组「未至之境」，其余模组仍从上游下载。

在解压目录用 Python 3.8+ 运行 `python3 -B install_server.py /path/to/server`。接受 Minecraft EULA 后可加 `--accept-eula`。自定义世界目录须在安装前用 `server.properties` 的 `level-name` 指定。安装器把地形包放在该世界的 `datapacks/`，仅为新世界补齐缺少的 `difficulty=normal` 和 `allow-flight=true`。即使用 `--force`，也不会改写这两项的已有设置，或为已建档世界补上这两项。

若安装器提示 `invalid Unicode escape`，请检查 `server.properties` 的键和值。`\u` 后须写四位十六进制数，普通反斜杠写成 `\\`。安装器会在写入前停止，修正后再运行。

**新服首次启动前，确认 `world/datapacks/reterraforged-preset-1.21.1.zip` 已装好。** 自定义世界请把 `world` 换成 `level-name` 的值。安装器在写入前检查随包的 FTA 地形包，也检查目标目录中将保留的同名文件。它会校验 ZIP 内容能否完整读出，以及 `pack.mcmeta` 和 `preset.json` 中是否有 `pack` 和 `world` 对象。

若报错指向解压目录，请检查读取权限，重新下载并完整解压服务端 ZIP。若指向**尚未建档**的目标世界，请先把损坏的地形包移到实例外备份，再重跑安装器，无需 `--force`。建档后即使用 `--force` 也会保留原地形，不再补装。

**再手动放入两个结构包。** 从同版客户端实例的 `datapacks/` 复制下列 ZIP，或按链接下载，原样放入同一个 `datapacks/` 目录。

| 结构包 | 文件名（无需解压） |
|---|---|
| [废弃传送门 · Hopo Better Ruined Portals](https://modrinth.com/project/hIpLSyga/version/LPzbrvx2) | `hopobetterruinedportals-1-21-3-1-4-4b.zip` |
| [熊猫神殿 · Panda Temple](https://modrinth.com/project/z0qJSbtP/version/iH5FicSI) | `Panda Temple.zip` |

启动后用 `/datapack list enabled` 核对新世界的三个 ZIP。若结构包只出现在 `/datapack list available`，用 `/datapack enable "file/文件名.zip"` 启用，再重启核对。**旧世界保留原地形预设**，补装结构包前先停服备份，新增结构只在新区块生成。`verify_pack.py` 的服务端校验不检查世界数据包。

原地安装完成后若看到 `upgrade files need review before startup`，先按提示核对旧村庄脚本、村庄与后室标签、旧的进服提醒、交钥匙工厂的铜粒转换和标签、凋零函数和脚本、世界里的旧高塔包。按[升级步骤](#升级旧客户端)合并文件后再启动。JAR 校验通过也要处理这些提示。即使用 `--force`，安装器也不会删除自定义脚本。

**旧服如需避免[开伞后掉线](#联机和玩法)**，请先停服备份，在 `server.properties` 中将 `allow-flight` 设为 `true` 后再启动。这会放宽全服的悬空检查，影响所有玩家。

**装过 Promenade 的自建服请保留原服和原档。** [副本实测](#升级旧客户端)表明，直接替换模组会使已有区块出现空洞。

**旧服先清空 Relics 挎包、剑鞘、腰挂剑鞘和武器套，再停服冷备。** 升级副本时，按[双端清理步骤](#升级旧客户端)移出[毛绒玩具等 6 个模组](#收藏候选)、Nimbu’s Scabbards、Subterranean Wilderness Revival 及其数据修正、Relics、OctoLib 和苹果皮。仍装有星野牧歌的旧服还要移出该模组、替换四条配方并补齐后室规则。安装器会拒绝多余的 JAR，默认保留同名配置。旧世界沿用原有的 FTA 预设。安装后[校验服务端](#校验已有实例)，通知玩家同步更新客户端。

**移除星野牧歌时的旧世界副本实测**。首次加载时有七条已移除维度的解码错误，还发现失效的物品和附魔。保存再启动后五个维度都能正常保存，地形设置与当时的四个外置数据包保持不变。测试未带入玩家数据，无法保证旧背包完整。

新服已预设[单人和联机共用的玩法](#单人开图)和 [Vouch 的 Tab 列表](#联机和玩法)。升级前先[停服备份](#服务器维护)。即使用 `--force`，安装器也会保留 `config/` 中已有的 `CSC/config.toml`、`createfastschematiccannon-common.toml`、`fight_club.toml`、`vouch/vouch.toml`、`moogs_structures.json`、`quark-common.toml`、`sprintify-common.toml`、`tlm_agent_tweaks-common.toml` 和已建档世界的 FTA 地形包。从旧服升级时，先按[升级说明](#升级旧客户端)取回墓碑物品并清理旧文件，再核对 Vouch 设置，按[玩法表](#单人开图)合并蓝图检查、加农炮保护、剑格挡、巨型下界要塞、死亡收纳、疾跑和女仆对话设置后重启。巨型要塞只在下界新区块生成。`--force` 会覆盖 `config/itemphysic.json` 等其他同名预置文件。只修复水中掉落物时，按表修改这份文件后重启即可。

**旧服用 `--force` 前请备份 `config/curios-server.toml`。** 重装会覆盖整份文件，将 `keepCurios` 设为 `ON`。如有自定义设置，重启前请对照备份合并。

单人和专服升级副本时，将 `kubejs/data/wanzi_sickle.zip` 移到实例外。森罗联动已修复这两份标签。安装器会提示，不会删除。先备份 `config/CSC/config.toml`，以[随包配置](overrides/server/config/CSC/config.toml)为底合并自定义蓝图规则，启动后核对 `[online]` 下三项仍为 `false`。

若安装器提示残留 `turnkey_factory:copper_nugget`，检查 `kubejs/data/` 下的 `wanzi/recipe/unify/copper_nugget_manual_only.json`、`c/tags/item/nuggets.json` 和 `c/tags/item/nuggets/copper.json`。移出只含旧转换或旧标签的文件；自定义标签只删对应条目。

从带任务书的旧服迁移时，先停服备份，在副本里移出 `mods/heracles-neoforge-*.jar` 和 `kubejs/server_scripts/quest_hint.js`。安装器拒绝多余的 JAR，并会提示仍在发送旧提醒的脚本。保留旧任务数据备查，无需删除或重建世界。

安装器会补齐缺失的[探索引导](#探索引导)、Hopo 战利品规则和[两份烟熏炉规则](overrides/server/kubejs/data/quark/recipe/building/crafting/furnaces/)。手动升级时，将服务端 ZIP 里 `overrides/server/kubejs/` 下的 `server_scripts/`、`data/` 和 `startup_scripts/` 合并到服务端的 `kubejs/` 后重启，保留自定义文件。若改过 `config/nomansland-common.toml`，确认 `[recipe_tweaks]` 下的 `smoker = true`，否则会恢复原版无树脂配方。

旧服也要移出 [ChunkyBorder 和独立版 Resourceful Config](#升级旧客户端)。若曾用 ChunkyBorder 限制活动范围，升级前先备份并另行设置边界，Chunky 只负责预生成。

### 按键和画面

**[切换资源包预设](https://mc.p3l.me/#resource-packs)**。加过其他资源包时，请先另存个人预设。打开「选项 → 资源包」，在 Packed Packs 的「已保存的预设」里选一套，再点「应用包」。切换时保留汉化、手持动画和状态图标，不改光影、世界数据包或按键。

- 「未至之境 · 默认」恢复 Vanilla Ultra、Create Ultra 和整合包的加载顺序。
- 「未至之境 · 轻材质」停用这两个材质包。要关光影，请去视频设置。
- 「未至之境 · SPBR」用 SPBR Legacy 替换 Vanilla Ultra，叠加发光矿石和森罗厨房材质，保留 Create Ultra。看发光和凹凸效果时请开启默认光影。

三套预设都启用了「模组资源」（`mod_resources`）。「旧冰箱材质包」和「另一风格的餐厅」等可选包仍会出现在「可用」列表里。保留默认外观时，无需手动启用它们。

| 操作 | 新实例默认设置 |
|---|---|
| 移动与地图 | 左 Ctrl 疾跑，`B` 切换提灯，`M` 打开地图，`N` 查看路径点列表，小键盘 `+` 添加路径点。改键时搜「在此处添加路径点」 |
| 滑翔视角 | 默认开启。撑开 Gliders 滑翔伞时，镜头切到角色身后，收伞时恢复原视角。想保持当前视角，可在「按键控制」里关闭「滑翔视角」 |
| 检视和挑战 | `G` 检视武器，`U` 观察手持地图，`J` 在天使挑战中投降。旧版武器检视默认未绑定 |
| 幽匿和移动厨房 | 分号键 `;` 发动声波攻击，单引号键 `'` 使用魂幡夺魂，反斜杠键 `\` 从动态结构移除方块 |
| 显示优化 | Substrate 的剔除开关和 Gnetum 的设置入口默认不绑键，避免占用已有的 `R` 和 `End`。需要时在按键设置里搜索模组名 |
| 音乐和改键 | `Y` 切换背景音乐，`Alt+K` 切换按键绑定方案。从控制设置打开键盘图，默认不绑快捷键 |
| 抚摸实体 | 新实例用 `左 Shift+K`，与潜行右键分开。手动升级且已装过 PatPat 的实例请检查「抚摸实体」的组合键，保留自己的绑定 |
| 进度和思索 | `L` 打开进度，点左上角的[随手查](#探索引导)或对准目标按 `Z`。Liubai 设置默认不绑键。指向带有思索提示的物品，按住 `W` 看演示。主键盘 `0` 打开 Ponderer，句点 `.` 触发区域思索 |
| 女仆建造 | `]` 旋转女仆建造蓝图 |
| 望远镜 | 准星旁没有随手查提示时，按住 `Z` 使用望远镜，滚轮调倍率，[遮罩](overrides/client/configureddefaults/config/spyglass-improvements/settings.json)为「透明」 |
| 女仆和扫帚 | `X` 与女仆语音聊天，逗号 `,` 脱离扫帚 |
| 时装、饰品和挎包 | `H` 打开时装物品栏，鼠标 4 键打开饰品栏，鼠标 5 键切换挎包 |
| 快捷栏和缩放 | 按 `C` 打开 Quark「快捷栏交换」，再按 `1`、`2` 或 `3` 选一排交换。按住 `C` 还会触发 Chloride 缩放，松开后视野恢复，交换栏仍然打开 |
| 设置和工具 | `F6` 调整进度提示（Fancy Toasts），`F7` 打开 Kubedex（需权限） |
| 未绑定的按键 | 「打开动态视距设置」「跳过复活动画」默认未绑定。需要时在「按键绑定」中指定空闲键。自动调节视距、自动缩放界面和自动复活默认关闭 |
| 通知 | 跳过原版操作教学和首次联机的社交提示，保留进度和配方通知 |
| 箱子和背包 | 滚轮向下送出一个，向上取回一个。拿起一组物品后按住右键拖过空格，每经过一格放一个，拖回同一格可再放一个 |
| 鼠标中键 | 在世界中选取方块，在容器界面整理容器或物品栏。改键界面可能标红，实际场景不冲突 |
| 提示 | `F3+H` 切换物品 ID 和耐久等高级提示，新实例默认关闭 |
| 光影和远景 | 默认开启 Complementary Unbound，已配好 LabPBR，未绑定切换键。帧率低时可在「视频设置 → 光影包」关闭。远景默认关闭，在「Distant Horizons 设置 → 启用渲染」打开 |

<details>
<summary>画面、地图和资源包的默认值及版本</summary>

- 简体中文，使用 Unicode 字体。无边框全屏，开启自适应垂直同步，不限帧率。默认视场角 90°，界面尺寸 5。若物品栏显示不全，可先调低界面尺寸。[1280×800 实测](#模组更新核查)。
- [原版画面](overrides/client/configureddefaults/options.txt)：渲染距离和模拟距离均为 10 区块，亮度 50%，粒子「全部」，云「高品质」，生物群系过渡 1，关闭实体阴影。[远景模组](overrides/client/configureddefaults/config/DistantHorizons.toml)不自动改写原版画面设置。
- [Chloride](overrides/client/configureddefaults/config/chloride-client.toml)：关闭「显示帧率」，开启「清晰旁观」。「真实亮度」设为「更亮」，「真实黑暗」下的「黑暗等级」设为「微光」，「树叶剔除」设为「全部」。
- [进度提示](overrides/client/configureddefaults/config/fancytoasts/general.json)默认在右下方，采用[「自然」材质和「怀旧风格」动画](overrides/client/configureddefaults/config/fancytoasts/toast.json)。提示框滑入后不再晃动，不主动隐藏方块信息或首领血条。普通进度、目标和挑战的提示音量分别设为 40%、55%、70%。
- [Diorama 小地图](overrides/client/configureddefaults/diorama/config.json)默认在左上角，边长 96 像素，北向朝上。每格 0.75 像素，文字大小 83%。显示指南针、坐标、群系、玩家、生物、掉落物、死亡点、床和路点。
- [Iris](overrides/client/configureddefaults/config/iris.properties) 默认启用 [Complementary Unbound 预设](overrides/client/configureddefaults/shaderpacks/ComplementaryUnbound_r5.10.1.zip.txt)。LabPBR（`RP_MODE=3`）读取资源包的法线和高光贴图，法线贴图强度 140%，方块反射质量「高」，视差遮蔽映射（POM）距离 16 格。橡木木板、砖块和石砖有高度变化，金块和铜块主要看反光。阴影距离上限 32 区块。
- **蜜蜂外观**。No Man’s Land 的熊蜂（`bumblebee`）和普通蜜蜂共用贴图，已经生成的熊蜂也一样。木蜂仍保留自己的外观。Quark 的彩条蜜蜂彩蛋默认关闭，用命名牌取名 `beequeer` 也不会换上彩条。
- **太阳外观与光影**。默认日月风格 Reimagined（`SUN_MOON_STYLE_DEFINE=1`）沿用游戏的太阳贴图，当前 18 个锁定资源包都没有替换它。检查 `logs/latest.log` 中 Iris 最后一次加载的结果。`Using shaderpack: ComplementaryUnbound_r5.10.1.zip` 表示已加载，`Falling back to normal rendering without shaders` 表示加载失败。若 `shaderpacks/` 里只有 `.zip.txt` 预设，需补齐同名的 `.zip` 光影包。
- **[官网首屏](https://mc.p3l.me/)「穿山列车」**拍自丸子星当前世界副本。山谷、石拱桥和隧道就在出生站附近。红色蒸汽列车和烟柱是拍摄布景，未放入内测服。横屏、竖屏和超宽屏分别取景，分享图取自横图。点右下角的礼盒，可以听「可可绅士」和「薄荷小子」合奏或保存合影。明信片的像素雪花随音乐暂停和继续，关闭后再打开从头播放。本地核对了 24 种窗口尺寸，烟花均未遮挡合影和按钮。官网横屏和竖屏都已实测飘雪、暂停、继续和关闭，开启「减少动态效果」时画面保持静止。拍摄时原版视距 24 区块，关闭 Distant Horizons 远景渲染。日志确认默认预设的 26 项资源按顺序加载，主世界使用 Complementary Unbound r5.10.1 的最高预设 `COMPLEMENTARY` 和 LabPBR 材质。只在副本中调整雾量和日照角度，原片另做调色。本地 32 种屏幕尺寸和官网抽测的 6 种尺寸均只加载一张首图，下载和指南按钮没有遮住列车。
- **出生村圣诞集市**。沿糖果杖路灯走到北坡，找挂着红绿旗的条纹摊位。棚顶两座星夜花筒轮流放烟花，入口两侧各有一只星雪八音球。门口的「可可绅士」抱着鲁特琴，「薄荷小子」拿着长笛。两侧的发光铭牌上写着他们的名字。柜台的两块吊牌上写着：「星星在帽檐上打了个盹，雪花在围巾里做了个梦。」礼箱里的节日礼物送完不补。树下的礼盒只是装饰。
- <a id="圣诞列车"></a>**圣诞列车**。从丸子星出生村往东到雨径站。找两头红、中间绿的三节列车。车厢之间有红白条纹和绿底金铃。车不在雨径站时，先问同伴上次停在哪一站。每节有 8 个客座，沿过道能走通三节车厢。两端都有驾驶台，戴黑礼帽、系绿围巾的雪人在其中一端的驾驶室附近。
  - **选站**。等同伴坐好，在雪人身旁的过道空手右键他。大地图上，◆ 是本站，▶ 是可达站，× 是当前没有可行驶线路的站。鼠标移到站名上看坐标和预计里程。点 ▶ 或紧挨它的站名就会自动入座、发车。同站只显示一个站名。优先直达，不能直达时选换向次数最少的路线。换向次数相同才比较里程。按 Esc 取消。选站超时后，重新右键雪人。多人选站以先确认的为准。选站的人所在车厢要留一个空座，手动驾驶时先松开驾驶台。
  - **途中换向**。直接点终点，不必分段选站。「下一站」是列车下次停车的站，不包括沿途不停的车站。雨径站与新田站之间在平野站换向，从冻原中央站去长颈原站或长泉站都在寒木站换向。雪人换到另一端驾驶室后会继续开。选站的人请保持就座。选站者离座或有人接管驾驶台，列车到换向站后就不会自动续驶。坐回原位或松开驾驶台也不会恢复原行程。
  - **上下车和返程**。发车时六扇金边车门会自动合拢。到站后，按潜行键起身，看清哪边是站台，再从这一侧下车。站台比车厢低一格时，对准门洞跳上车。回出生村选「雨径站」。换向时雪人会换到另一端驾驶室。
  - **新站**。新车站按周围地形自动取中文名。地图上看得到站名，不代表铁路已经接通。丸子星会在无人在线、列车停站时检查新站，尝试接通铁路。下次上线，重新右键雪人，站名旁出现 ▶ 就能发车。不用更新客户端。
- <a id="圣诞厨房"></a>**圣诞厨房**。工作台旁的箱子里有甜点原料、肉菜和水桶，取完不会自动补充。箱子下面的木桶用来交接成品。菜刀和锅铲挂在菜板上方，汤锅盖、碗和空桶收在菜板下方，用完请放回原处。右手的果箱是陈列。
- <a id="圣诞摆件"></a>**圣诞摆件**。在配方查看器里搜物品名即可查看合成方法。两件摆件放下就会运转，右键不会关闭，拆下可回收。
  - **星夜花筒**放在露天，48 格内有人就每 6 秒放一发，红金双星、冰晶、红绿金彩球和丸子星双环轮换。筒口聚光后弹出一颗火星，火星拖着金色尾焰越升越慢。花心先亮，外圈随后展开，余烬往下飘。合成时用一支烟花火箭，之后不用装填。正上方不能有遮挡，玻璃也算。紧挨着并排放两筒，两筒会错开 3 秒。烟花只在客户端显示，不伤人、不点火。
  - **星雪八音球**。玻璃球里的小木屋和松树缓缓旋转，雪花落在屋顶上。走到 16 格内，能听到《铃儿响叮当》。附近有好几只时，只听最近的一只。雪人乐队演奏时，铃音会跟上乐队的节拍。听不到时，检查「音乐和声音」里的「唱片机/音符盒」音量。
  - **听雪人合奏**。走近集市，「薄荷小子」吹长笛，「可可绅士」弹鲁特琴。只要有人在任一乐手的 24 格内，两位就会循环合奏，每轮 32 秒。听不到长笛或鲁特琴时，检查「音乐和声音」里的「友好生物」音量。点两位乐手不会停奏，也不能取走乐器、帽子、胡萝卜或围巾。普通雪傀儡不受影响。
- [资源包顺序](overrides/client/configureddefaults/options.txt)从下到上为离线汉化、Extract Rooms 的 Lootr 模型、Punchy 底包、原版、模组资源、Friendly Art、Vanilla Ultra、Create Ultra、机械动力附属汉化、模组剑、Hyper Punchy、游泳修复、灯笼、药水、风弹、末影水晶、箭、Waystones、Effect Icons Recrafted、I18n、钠汉化、结构汉化、Alterna 鲑鱼、Alterna 三叉戟、Respawned、Respawned Eggs。游泳修复和结构汉化均预设为「不兼容仍启用」。游泳修复标注 1.21.9 以上格式，1.21.1 实测读到了其中的玩家动作文件。

| 包 | 版本 | 用途 |
|---|---|---|
| [Vanilla Ultra](https://modrinth.com/resourcepack/ZIrjFidN/version/J6XysUMt) | 1.0.1 | 原版方块的 LabPBR 材质 |
| [Itemed arrows](https://modrinth.com/resourcepack/7ZutAWfU/version/vz0L4dTc) | 2 | 射出的箭显示成物品图标的样子 |
| [Fresh Waystones](https://modrinth.com/resourcepack/BcyGAwlg/version/p9SyNNXU) | 3.4 | Waystones 外观 |
| [Effect Icons Recrafted](https://modrinth.com/resourcepack/HOL4k8xg/version/OHdsV0CL) | 1.3 | 37 个原版状态效果图标 |
| [Modded Swords x Punchy!](https://modrinth.com/resourcepack/dJ0eaUH6/version/uAIEPgpB) | 1.5.2 | 模组剑的 Punchy 握持动作 |
| [Hyper Punchy](https://modrinth.com/resourcepack/NVBMhec4/version/kZtBCHN5) | 2.8 | Punchy 的整套手部动作 |
| [Punchy Swimming Fix](https://modrinth.com/resourcepack/3gVQbJ6U/version/MPapteuB) | 0.1 | 修正 Punchy 的游泳动作 |
| [Drigo 3D Lanterns x Punchy](https://modrinth.com/resourcepack/X4S78Ho4/version/QOcINZ2E) | 1.1.0 | 手持灯笼显示为 3D |
| [Just 3D Potions 1.21 Backport](https://modrinth.com/resourcepack/HJHc17pH/version/GkDN5SwX) | 1.0.0 | 药水瓶 3D 模型 |
| [Animated 3D Wind Charge](https://modrinth.com/resourcepack/EHP4vB6U/version/1E4Djhpf) | v1.0 | 风弹 3D 动画 |
| [Fresh End Crystal x Punchy](https://modrinth.com/resourcepack/rDe65SM5/version/4UR0FQTn) | 1.0 | 手持末影水晶的 3D 模型和动作 |
| [Translations for Sodium](https://modrinth.com/resourcepack/yfDziwn1/version/Lb91v9dc) | v9.6.0 | Sodium 设置汉化 |
| [Explorer's Compass 结构汉化](https://modrinth.com/resourcepack/nphazg3u/version/IoU4ofTp) | v3.5 | 探险家指南针的结构名汉化 |
| [机械动力附属汉化包](https://modrinth.com/resourcepack/b1AN6IrD/version/ELKQ2bes) | 2.1.0 | 补充 Sable 等模组的缺失译名 |
| [Complementary Unbound](https://modrinth.com/shader/R6NEzAwj/version/6R8q1g3h)（光影） | r5.10.1 | 需要 Iris |
| [Create Ultra](https://modrinth.com/resourcepack/create-ultra-pbr/version/JYLtWbwN) | 2.8 | 机械动力及部分附属的 LabPBR 材质 |
| [Hopo Better Ruined Portals](https://modrinth.com/datapack/hIpLSyga/version/LPzbrvx2)（数据包） | 1.4.4b | 废弃传送门改版 |
| [Panda Temple](https://modrinth.com/datapack/z0qJSbtP/version/iH5FicSI)（数据包） | V1-1.21+ | 竹林熊猫神殿 |

</details>

### 汉化

[Acorn Weevil](translations/zh_cn/assets/crittersandcompanions/lang/zh_cn.json) 译作「橡实象鼻虫」。隔离客户端启用在线汉化缓存后，实体、刷怪蛋和「随手查」的名称一致。

选择简体中文即可在菜单、单人和联机中使用[补充汉化](translations/zh_cn/)。译文随客户端 `kubejs/assets/` 更新，内测服不再推送。I18n 在运行时生成并自动更新，不计入外置包。同名译文取决于资源包优先级。

补充汉化覆盖餐具、食物槽、按键和音乐、脚印、背部工具、资源包界面、幼狼提示和 42 条凋零文本。凋零的进度、战报和战斗提示随客户端语言显示，缺译时回退到英文。管理员配置菜单沿用英文。音乐曲名和内部标记保留原文。[女仆对话](#女仆对话)沿用模组自带的 93 条简中译文。

**模组设置**。在「模组」里选中模组，打开配置页。鼠标调整、灾厄围城、皮甲、灵动之风、铁路、醉酒和独立战利品等设置已有中文名称和说明。捕鱼笼的最短、最长等待时间分别对应 4,800 和 8,000 刻的默认值。航空学的回放模式仍显示 `PING_PONG`、`ONE_WAY`，悬停可查看「往返」「单程」的解释。

本次在 29 份简中语言表中新增 1,252 条、修订 29 条，其中 841 条是悬停说明。还补了食物和作物标签。隔离客户端分别启用和停用 I18n 缓存，首次加载和从英文切回简中后，1,281 条译文都与随包文件一致。专服不含补译文件。

**进度汉化**。补译了 15 项进度的英文标题或说明，以及离线时会显示英文的矿石陆龟进度。隔离单人世界启用和停用 I18n 缓存时，708 项进度均未发现整句英文。保留了 Minecraft 等专名和「996」等数字标题。「不知疲倦的双腿」在 3/74 时能完整显示中文目标。进度条件和奖励未改。

另补了 38 个实体名、玩偶名称、风铃字幕和按键。救援物品不足时，提示会同时显示数量和物品名。13 条 No Man’s Land 字幕和 6 个 AdoraBuild 结构的探险家指南针译名也随包提供。Alterna 1.3.1 的「魔女审判」判定条件是 `struck_creeper`，已按实际目标修正中文提示。「乐队的下午茶」和「杯中环游世界」的标题与说明已补齐[简中](translations/zh_cn/assets/kaleidoscope_world_liquor/lang/zh_cn.json)和[英文](overrides/client/kubejs/assets/kaleidoscope_world_liquor/lang/en_us.json)。

Spawn 自带的简中与在线汉化有 58 条译文不同。新实例[只排除 Spawn 的在线译文](overrides/client/config/i18nupdatemod.json)，其余模组继续自动更新。隔离客户端启用在线缓存后，在资源重载前后核对 438 个文本键，均符合预期。部分在线资源下载失败，核对范围限于本次成功加载的内容。

**自动汉化下载失败时**：I18n 3.8.0 曾握手失败、回退超时，隔离客户端重试已生成并加载 `Minecraft-Mod-Language-Modpack-Converted-1.21.1.zip`。若下载恢复后仍缺汉化，请确认它在资源包已选列表中。兼容版另带[离线回退包](translations/i18n_fallback/CREDITS.md)，覆盖 11 个命名空间的 805 条译文，优先级最低，不替代完整的在线更新。

<details>
<summary>翻译范围、许可和维护</summary>

- 补译目录含 189 个命名空间、10,017 个非下划线开头的键，包含自译和 CFPA 等公开汉化。许可和上游署名见[来源和署名](translations/zh_cn/CREDITS.md)。保留「群组：stone」等模组原译，不改内部 ID、条件名和命令参数。
- 哥布林商人、永恒下界、幼年骷髅、灾厄围城、Gnetum、Substrate 和声音设置共补译 103 条。已逐键核对客户端包。单人抽查哥布林商人、幼年沼骸、下界合金钟、镀金下界合金盾牌、两项进度和四个设置标题，重载前后均显示中文。
- 配置页要核对实际读取的键。NeoForge 没有显式指定翻译键时，按 `<模组 ID>.configuration.<末级字段>` 取名，说明用 `.tooltip`。例如[皮甲](translations/zh_cn/assets/chained_leather_armor/lang/zh_cn.json)的 `helmet_points` 不带 `armor.` 前缀。[灾厄围城](translations/zh_cn/assets/takesapillage/lang/zh_cn.json)使用 `yacl3.config.takesapillage:takesapillage`，旧的 `configGui` 键不生效。
- 更新模组后按进度 `display` 实际引用的键核对标题和说明。比如 [AdoraBuild](translations/zh_cn/assets/adorabuild_structures/lang/zh_cn.json) 的主世界目标用 `Find all new structures in Overworld`，只核对语言表里的 `Find all new structures` 会漏译。
- Punchy 按动作名读取两种武器检视的译文，带空格的标题则直接显示。[客户端脚本](overrides/client/kubejs/client_scripts/hand_animations.js)在动作载入后只替换 HyperPunchy 的默认标题 `Look at map`，保留动作、键位和自定义标题。实测「观察地图」「检视武器（新版）」和「检视武器（旧版）」重载前后都显示中文，键位不变。首次加载时 Punchy 报回调耗时约 14 毫秒，回调只在重载资源时运行。
- 已核对模组自带简中、I18n、CFPA、作者仓库和现有资源包。Diorama 和 Animated Hearts 沿用自带简中。
- Dis-Enchanting Table 5.0.2 的[创造栏标题](translations/zh_cn/assets/disenchanting_table/lang/zh_cn.json)沿用物品名「祛魔台」。模组读取 `itemGroup.disenchantingTable`，I18n 提供的是 `itemGroup.disenchanting_table`。更新时核对两个键，进游戏确认标题和物品提示一致。
- 未找到覆盖当前版本的维护译包，已补译[灵动之风](translations/zh_cn/assets/livingwind/lang/zh_cn.json)及其气球和仪表 431 条、[搏击俱乐部](translations/zh_cn/assets/fight_club/lang/zh_cn.json) 266 条、[驿车](translations/zh_cn/assets/stagecoach/lang/zh_cn.json) 200 条。另补 105 条，涵盖烂泥巨怪字幕、旅人灯笼快捷键、悬挂式告示牌、Punchy 姿势配置、下界遗构进度和 9 个指南针结构名等。
- 此前在隔离专服逐条核对过保留的 879 条新增译文和「打开地图」，均与预期一致。各界面的换行和截断仍需实测。
- 迁移时按模组核对 `assets/<命名空间>/lang/zh_cn.json`，上游已有合适译文时移除对应补译。构建会把这些文件放入客户端的 `kubejs/assets/`，无需改模组 JAR。
- 车万女仆手册的 139 个文字键均有模组自带简中译文，沿用原译。树脂采集点使用[指南针结构译名](translations/zh_cn/assets/explorerscompass/lang/zh_cn.json)。PackMenu 的[支持者页](overrides/client/kubejs/assets/packmenu/texts/supporters.txt)由 KubeJS 提供。
- Complementary Unbound 仅带英文，许可不允许修改光影包。Iris 优先读取游戏语言表，故自译放在 `kubejs/assets/minecraft/lang/zh_cn.json`。光影更新后用 `python3 tools/shader_lang.py <光影包 zip>` 检查增删键和格式码。检查只跳过同一文件里的「魔女审判」进度描述，r5.10.1 的 948 个光影键和格式码均已对齐。

</details>

### 校验已有实例

[锁定清单](pack.lock.json)共 327 项。231 个 JAR 装双端，71 个仅装客户端，4 个仅装专服（Vouch、I'm Fast、Guardian 和官方 REI）。客户端合计 302 个 JAR 和 21 个外置包，标准服务端 235 个 JAR。丸子星另装 BlueMap 和自制的[铁路调度](railway/)，后者没有对应收藏。离线译文包由构建生成，不计入下载项。校验官网版时请用同版服务端 ZIP 内的清单。

在仓库根目录运行，把参数换成实例目录。脚本只读核对 `mods/` 顶层 JAR 的文件名和 SHA-256，客户端也核对清单内的资源包、光影包和数据包。为兼容不区分大小写的文件系统，同一端的锁定路径不能仅大小写不同。随包复制的 FTA 预设是预置文件，独立于锁定清单。

```sh
python3 -B verify_pack.py pack.lock.json client "$CLIENT_INSTANCE"
python3 -B verify_pack.py pack.lock.json server "$SERVER_INSTANCE"
```

## 构建与发布

这里的「发布」指上传构建附件到 GitHub Releases。整合包是否已向玩家发布，见[当前状态](#当前状态)。

[未至之境仓库](https://github.com/p33333333333333l/realms-beyond)的客户端附件名为 `realms-beyond-<版本>-<构建号>.mrpack`，服务端附件名为 `realms-beyond-server-<版本>-<构建号>.zip`。已有克隆可运行 `git remote set-url origin https://github.com/p33333333333333l/realms-beyond.git` 更新远程地址。

向 `main` 推送构建相关改动会更新 `latest`。版本使用提交日期和提交哈希的前 7 位，不受 Git 缩写长度设置影响。每次只上传客户端 `.mrpack` 和服务端 ZIP。补丁和汉化随包安装。GitHub 自动列出的两份源码压缩包不计入上传附件。

发行页源码的 `wanzi-pack-archives` 注释记录双端文件名、SHA-256 和字节数。若 `latest` 附件缺失、版本或构建号不匹配、摘要或大小有变，从当前 `main` 手动运行[发布工作流](.github/workflows/release.yml)，用新构建号补发。同一提交重发时，即使链接和附件记录相互吻合，脚本仍会核对提交日期、哈希前缀和「任务编号.尝试次数」格式的构建号。仓库改名前的包也要通过这三项检查。若附件记录无误但公网下载失败，工作流会停止，等下载恢复后再重试。旧任务重跑会沿用原来的发布逻辑。

推送 `v*` 标签时，双端文件名中的版本必须与标签一致。若上次上传后草稿未能公开，重跑时工作流会列出同一版本、其他构建号的附件，在上传前停止。检查也包括仓库改名前的包名和没有构建号的旧包。维护者先核对标签、提交和文件名，确认仍是草稿后，只移出失败构建留下的附件，再重跑。

重试已发布的固定版本时，工作流只读核对原提交、标签、双端附件记录和下载状态。标签移动、原提交无法核实、附件缺失或校验失败都会报错，保留原发行页。仓库改名前没有摘要记录的旧包沿用原有配对和下载检查。要发布新内容，请使用新标签。

更新已有公开发行页时，先检查附件能否从公网下载，再切换双端链接。首次发布草稿时，先校验上传摘要，公开后立即检查下载。若此时检查失败，发行页已经公开，工作流会报错。请在下载恢复后重试，并按[模组更新核查](#模组更新核查)核对实际下载的两个文件。

`latest` 只保留最新一对构建包。切换后，工作流等官网两分钟的文件名缓存过期，再检查双端公网下载，复核发行页指向的提交、双端链接和附件摘要，最后按原附件 ID 清理旧构建。若复查失败，新链接已经生效，旧包仍保留。恢复后可重跑同一提交完成清理。清理时，仓库改名前的 `modpack-neoforge-1.21.1` 包名接受 7 至 40 位提交哈希，现用包名只认 7 位。固定版本和无关附件不参与清理。

构建时把[海岸铁路和随手查图标](tools/guide_atlas.txt)转成一张 224×48 的 PNG，只装客户端。

只改 `railway/`、`bluemap/` 或 `tests/` 时，[独立检查](.github/workflows/check-railway.yml)在推送和拉取请求中运行 Python 和 JavaScript 测试，不发布整合包。铁路扩展的 Java 编译和存档验收见[铁路复核](railway/README.md#复核)。

发布 CI 校验文件摘要，运行 Python 测试和所有匹配 `tests/test_*.js` 的脚本，包括[网页地图刷新](tests/test_bluemap.js)、[配方转换](tests/test_recipe_conflicts.js)、道路、[探索引导](tests/test_field_guide.js)、REI、[滑翔视角](tests/test_glider_perspective.js)、[手持动画](tests/test_hand_animations.js)、箭模型、[脚印贴图重载](tests/test_soft_imprints.js)、[酒馆龙头液流](tests/test_tavern_tap.js)、[物品回收](tests/test_item_returns.js)、[结构命令反馈](tests/test_ltab.js)等。构建后，[Java 21 兼容测试](tools/wanzi_compat/test.py)会[比对整个 Blur 类](tools/wanzi_compat/README.md)，确认只有五处逐帧日志及其参数计算被移除。另用专服的官方 REI 重建客户端标签补丁，逐项比对锁定 JAR 解压后的文件名和内容。临时安装专服时复用已校验的构建缓存，让 ZIP 中的安装器从包内安装内置模组「未至之境」、从上游下载一个最小的第三方 JAR，再核对全部服务端文件。[当前发行页](https://github.com/p33333333333333l/realms-beyond/releases/tag/latest)

离线测试缺少原包时，会跳过对应的上游比对。发布工作流在构建后核对[原版和 Moog’s Missing Villages 的村庄标签](tests/test_villages.py)及[凋零规则](tests/test_withers_wrath.py)。本地复测时，把 `MMV_JAR` 和 `WITHERS_WRATH_JAR` 分别指向 Moog’s Missing Villages 和 Wither’s Wrath 原包，把 `MINECRAFT_UNPACKED_JAR` 指向 NeoForge 安装目录下的 `libraries/net/minecraft/server/*/*-unpacked.jar`。导出这三个变量后运行 `python3 -B -m unittest discover -s tests -v`。

本地验证使用[树脂采集点测试](tests/test_resin_camp.py)、[配方转换测试](tests/test_recipe_conflicts.js)和上述三项上游比对。用 `python3 -B tools/resin_camp.py` 重建[采集点模板](overrides/server/kubejs/data/wanzi/structure/resin_camp.nbt)，再与双端包逐字节比对。

[安装器回归测试](tests/test_install_server.py)按 Java 21 的解析结果核对 `server.properties`：单独的反斜杠续行后，`#` 和 `!` 仍可开始注释。即使注释末尾有反斜杠，下一行的 `level-name` 也生效。用 `--force` 重装时，已有世界保留原设置，不会向已被覆盖的目录名写入地形包。

用 `20261217-1f9b704` 的村庄与后室规则、`20261217-783fe20` 的凋零函数和旧高塔包模拟升级。安装器列出残留引用、旧脚本、凋零函数差异和自定义世界目录里的高塔包，保留全部 53 份测试文件。按提示合并并移出旧包后重跑，告警消失，原地形预设不变。

[安装器测试](tests/test_install_server.py)覆盖旧后室抽屉标签、额外的 Heracles JAR、旧版进服提醒和重复发放开局物品的 `kubejs/server_scripts/starter_house.js`。`--force` 也不会替用户移除旧脚本。

新服地形包缺失、为空、被截断、被目录替代、文件或所在目录不可读时，安装器均在写入前停止。`overrides/server/` 中夹带 JAR 时，即使加了 `--force`，安装器也会停止。模拟磁盘写满时，安装器恢复了原 JAR 和配置。物品回收测试覆盖 8 种事件组合，游戏内表现仍按[首测清单](#首测清单)核对。

[模拟发行页测试](tests/test_publish_release.py)覆盖双端链接同时指向旧版、附件被替换、固定版本配错和首次公开后下载失败。上传前，脚本用目标提交的日期和哈希前 7 位核对 `latest` 双端文件名。即使两个包的版本彼此一致，只要与目标提交不符，脚本就会停止。构建号格式错误或任一端的本地产物为零字节时，也不会创建草稿或上传。固定版本草稿有同版旧包时，重试不会上传或删除文件。移出失败构建的附件后可重新发布，无关附件不变。

用本地构建的双端包模拟 `latest` 切换。缓存到期时，服务端下载中断，两个旧包都保留了。下载恢复后重试，工作流复核新包后清理了旧包，没有重复上传。

- 本地首次构建或更新补丁时，使用 JDK 21 和 NeoForge 21.1.268。将 `JAVA_HOME` 指向 JDK，把 `$JAVA_HOME/bin` 放在 `PATH` 最前面，`SERVER_INSTANCE` 指向专服实例。依次执行 `python3 -B tools/wanzi_compat/build.py --java-home "$JAVA_HOME" --libraries "$SERVER_INSTANCE/libraries" --side server` 和 `python3 -B tools/build_release.py --libraries "$SERVER_INSTANCE/libraries"`。前一条命令使用锁定的 Create、Fast Schematic Cannon、Renourished Delight、官方 REI 和各工序对应的模组 API，`.release-cache/` 缺少对应 JAR 时会联网下载并校验。专服库不含 REI 控件继承的两个界面接口，[编译时](tools/wanzi_compat/build.py)只补接口名，不打入补丁。用客户端库另编一次，JAR 应逐字节相同。后一条命令从锁定的专服原包重建 [REI](tools/PatchReiTags.java) 客户端补丁。补丁 JAR 内部不压缩，由 `.mrpack` 统一压缩，避免不同系统的压缩库改变锁定摘要。
- 已有匹配的补丁缓存和 `dist/` 下的 `wanzi-compat-*.jar` 时，可直接运行 `python3 -B tools/build_release.py`。产物在 `dist/`。预置文件按实例路径放入 `overrides/client/` 或 `overrides/server/`，使用普通文件。构建在下载前检查 FTA 地形包。预置或汉化目录不可读、包内目标路径重复（包括仅大小写不同）时，构建会报错，不会替换已有产物。双端共享文件只放在 `overrides/server/`，不要在客户端再放一份。
- 复核下载包时，如生成的三张 PNG 和汉化 ZIP 与本地重建结果不同，先核对 `python3 -c "import zlib; print(zlib.ZLIB_RUNTIME_VERSION)"`。实测 `1.3.1.zlib-ng` 和标准 zlib 的压缩结果不同，解码后的图像数据和 13 个汉化条目一致。核对公网附件仍以原文件的 SHA-256 和字节数为准。
- 构建按端核对安装路径和文件摘要。REI 客户端补丁与服务端官方包同名，分别校验各自的 SHA-256 和 SHA-512。内置模组「未至之境」双端使用同一份 JAR。摘要与锁定清单不符、同一端的安装路径重复或同一路径既用作文件又用作目录时，构建会停止。模拟写入发行说明失败时，构建脚本恢复了 `dist/` 中的旧客户端，并撤回了本次新增的服务端 ZIP。
- 补充汉化及署名只随客户端发布。两套汉化都按 `assets/<命名空间>/lang/zh_cn.json` 收集译文。命名空间只能用小写英文字母、数字、下划线、点和连字符，含大写字母或空格会导致构建失败。
- 含 CurseForge 下载链接的包无法上传到 Modrinth 网站。CurseForge 优先用 `edge.forgecdn.net`，Spice of Life: Carrot Edition 的路径用 `/files/7374/98/`。

## 服务器维护

国内入口 `mc.p3l.me` 已切回原线路的新隧道。12 月 24 日（北京时间）核对了两端的域名解析和服务端的隧道连接。此前测得的 119–126 毫秒是临时线路的 Pong。新隧道仍需[两人同线测试登录、开箱、移动和重连](#首测清单)。

丸子星在游戏列表中应显示「丸子星 · 未至之境 | 1.21.1」和[官网](https://mc.p3l.me/)的丸子行星图标。分别核对国内、海外线路的列表、Pong 和图标，再测试登录及重连。

1. **停服冷备**世界、Vouch 数据、[查熊数据库](#专服查熊)、配置和原配装。升级标准服时移出清单外的旧 JAR，包括 `bluemap-5.7-neoforge.jar`。丸子星保留 BlueMap、铁路调度和配套配置。需要网页地图时，先在副本里验证[重启和存档](#网页地图)。
2. 若旧服有本包的 `kubejs/server_scripts/fight_club.js`，先备份并移出。运行[服务端安装器](#安装服务端)。整批 JAR 校验通过后才替换。替换、最终校验或写配置失败时，安装器会尝试恢复本次替换的 JAR、预置文件、`user_jvm_args.txt`、`server.properties` 和 `eula.txt`，删除本次新写入的文件。若恢复失败，按报错中的路径找回备份。断电、进程被强制终止、NeoForge 安装和存档变更不在自动恢复范围内，完整回退仍需冷备。
   - 升级成功后，安装器只在两份 Super Powers 残留文件都和原版一致时删除它们。清理失败会提示 `warning: installation succeeded` 和文件路径，已装 JAR 保留。若收到警告、文件有修改或缺失，请按[清理步骤](#升级旧客户端)手动核对。
3. 核对 `server.properties` 和 `user_jvm_args.txt`。丸子星使用 `difficulty=normal` 和 `allow-flight=true`。安装器只补缺少的 Country Roads 参数，保留自定义值（含引号），旧脚本写入的重复默认值需手动删除。移除 Moonlight 后，睡眠比例、戍民巡逻队和殉道坛生成沿用各自默认值，已有世界保留存档值。
4. [校验文件](#校验已有实例)后启动。打印 `Done` 后进程应持续存活，游戏列表可查询。执行 `stop` 后各维度应保存，退出码为 `0`，`level.dat` 非空。对照[已知问题](#已知问题与补丁)检查新增 `ERROR`、`FATAL`。RCON 仅在需要时开启，用完关闭并重启。

<details>
<summary>从服务端推送汉化迁移到客户端内置汉化</summary>

核对官网包中的 `overrides/kubejs/assets/` 和 `overrides/kubejs/zh_cn-CREDITS.md`，通知玩家更新，再停服备份 `server.properties`。安装器会清除本项目旧汉化推送，保留其他资源包。手动迁移时，确认 `resource-pack` 指向本项目旧包后再删除它和 `resource-pack-sha1`、`require-resource-pack`、`resource-pack-prompt`，然后重启。临时实例用 `--skip-neoforge` 验证过这四项清理，其他行未变，未启动游戏服。

</details>

### 专服查熊

[Guardian 0.4.3](https://modrinth.com/mod/NUY1qSYj/version/Y6gnu7MV) 从安装后开始记录，查不到此前的操作。本包允许所有登录玩家查方块和箱子，无需 OP。`/co` 是 `/guardian` 的别名。

| 想查什么 | 游戏内命令 |
| --- | --- |
| 眼前的方块或箱子 | `/co i` 开启点查，左键查方块，右键查箱子存取。再输一次退出。 |
| 附近谁放过或拆过方块 | `/co lookup r:10 t:1h` 查周围 10 格内最近一小时的记录。 |
| 附近谁存取过物品 | `/co transactions r:10 t:1h`。两种查询都能加 `u:玩家名`。 |

**权限范围**。查熊补丁只把 `guardian.inspect` 和 `guardian.lookup` 的默认等级从 2 改为 0，保留权限服务的显式限制。其他玩家也能查到操作者、时间、坐标和物品数量。省略范围会扩大查询范围。上下线记录、回滚、导出和数据库管理仍需相应管理权限。

默认记录玩家放拆、容器操作和上下线，不记聊天、私信、命令及参数、漏斗转运、火和爆炸。挎包独有的槽位不在箱子记录里。查不到记录不能据此认定没人动过。回滚另需 3 级权限，尚未联测，不能代替备份。

**停服后把服务端根目录的 `guardian/` 和世界一起备份。** `guardian/guardian.sqlite` 不在世界目录里，默认不自动清理。配置在 `config/guardian/main.toml`。不要公开数据库或查询导出。详见[命令与权限](https://github.com/BareMinimumStudios/guardian/blob/v0.4.3/docs/COMMANDS.md)。

## 地形

主世界用 ReTerraForged: From the Ashes（FTA）0.0.46，双端安装。客户端装它是为了单人世界也用同一套地形，联机时不依赖客户端这一份。预设是 [fta-isles-v2](presets/reterraforged/fta-isles-v2.json)，世界高度 576（Y-64 到 Y511）。

随包预设仍用 `generationVersion=1`。[0.0.39](https://github.com/Vladeezyy/reterraforged/releases/tag/v0.0.39-1.21.1) 调整了森林和群系比例，[0.0.40](https://github.com/Vladeezyy/reterraforged/releases/tag/v0.0.40-1.21.1) 增加低地樱花林、纬度气候等选项。作者逐版对照过旧预设的地表、高度和群系，结果一致。本包没有换用上游新版默认预设，旧世界仍用原来的地形包。新区块接缝和[蘑菇岛生成反馈](https://github.com/Vladeezyy/reterraforged/issues/53)待实测。

- **预设只在世界第一次启动前生效**：专服把数据包 [reterraforged-preset-1.21.1.zip](overrides/server/world/datapacks/reterraforged-preset-1.21.1.zip) 放进世界的 `datapacks/`，`level-type` 保持 `minecraft:normal`。单人用实例 `datapacks/` 里的同一个文件（构建时从服务端这份复制进 `.mrpack`，仓库不另存），在创建世界时拖入。
- **山岛与河谷**。岛屿尺寸参数从 `330` 调到 `405`，横向缩放从 `1.3` 调到 `1.7`，垂直缩放从 `0.95` 调到 `1.5`，山岛概率参数从 `0.35` 调到 `0.50`。主河道的河床宽度参数从 `8` 调到 `12`，河岸从 `20` 调到 `25`。大陆山脉的高度缩放不变。积雪装饰器现在使用 Y240 雪线，变化幅度为 14 格，实测山顶仍有裸岩。
- **平地**。平原和草原、河谷、丘陵的垂直缩放分别保持 `0.25`、`0.55`、`0.8`。仍按 `3.5` 格半径平滑 3 轮。
- **同种子对照**。在同一个 12,288 × 12,288 格区域每隔 12 格取一点，1,048,576 个 FTA 高度样点中，标记为山岛的从 3,027 个增至 9,300 个。按相邻 4 × 4 个样点分组，全部不低于 Y64、组内高差不超过 4 格的有 8,716 组，原来有 8,839 组。这是粗略估计，不代表组内每格都平整。另选一处变化明显的海岸，新旧世界各生成 625 个区块。计入海底、排除树冠后，地表高度第 95 百分位从 Y67 升至 Y108。其他海岸的变化取决于种子和位置。
- **浅洞和峡谷**可以从邻近群系延伸到平地。除六类平地群系的 `neoforge:remove_carvers` 外，主世界还将普通洞穴和峡谷的雕刻概率都设为 `0`。其他群系的这两类洞口也会减少。保留深层洞穴（概率 `0.07`）和噪声洞穴，面条洞穴仍限于 `Y < 48`。
- **旧出生岛同种子对照**使用同一套模组，新旧预设各生成 45×45 个完整区块。避开地表结构，选取两图同位置的 132 块 32×32 地面，每块地面高度中位数至少 Y64，平原、草甸等平地群系占至少 75%。每块最高点与最低点之差的中位数从 4 格降到 3 格。
- **跑图时能踩空的位置减少约 81%**。逐格检查四邻，地面落差至少 4 格、两端是干地且下落路径无遮挡时，按高侧方块去重。样本内这样的方块从 139 个降到 27 个，最大落差从 23 格降到 8 格，落差至少 10 格的从 53 个降到 0 个。水、熔岩和建筑遮挡不计入，实际跑图受伤情况待[联测](#首测清单)。
- **旧出生村附近**距出生点 150 格内按同一方法统计，能踩空的位置从 86 个降到 12 个。村庄结构范围内低于 Y63 的地面从 385 列增至 438 列，仍需检查临水地基、农田及水流。此次只测了一座村庄。
- **Deeper Oceans 2.0.1** 在当前 FTA 预设下能加深海洋。用同一种子和预设，只把 `depth_multiplier` 从丸子星的 `2.0` 调到 `1.0` 生成对照世界。旧出生岛西北侧 49 个深海区块共 12,544 列，按水面与海床的高度差计算，水深中位数为丸子星 53 格、对照世界 48 格。倍率 `2.0` 不保证各处水深翻倍。

### 为什么换成 FTA

原版村庄建在坡上时，农田的水可能顺坡淹村。旧方案 UltraTerraForged（UTG）用 Improved Village Placement（IVP）把村庄限制在平地。FTA 维护者称其地形生成会避开山地来放村庄等地表结构。12-08 用同一种子和相同的其余模组对比，村庄统计范围为出生点周围 1,000 格。[MC-140619](https://mojira.dev/MC-140619)

| 指标 | UTG + IVP | FTA 默认预设，无 IVP |
|---|---|---|
| 新世界首次启动 | 57–60 s | 134 s，之后重启 3 s |
| `/locate` 针叶林村庄 | 7.3 s | 1.0 s |
| Infinite Railways 首次规划 | 超过 1 小时未完成 | 97 s，152 站 |
| 村庄、被淹的村庄 | 1、0 | 10、0 |

这组耗时反映两套方案的整体表现，FTA 默认预设也更平缓。

改世界高度要同步改生成好的文件：`dimension_type/overworld.json` 和 `noise_settings/overworld.json` 的高度，`density_function/overworld/depth.json` 的梯度终点，以及洞穴 `spaghetti_2d.json` 的上限（`noodle.json` 已封顶在 `Y < 48`）。专服不能导出预设，要用客户端预设界面的 Export As Datapack。

## Infinite Railways

Create: Infinite Railways 0.3.1 和前置 Railways Untold 1.2.2 装在两端，满足它对 Create `[6.0.10,7)` 和 Railways Untold `[1.2.2,1.3)` 的要求。项目只有 Discord，没有公开 issue 区。服务端配置在 [overrides](overrides/server/config/infiniterailways-common.toml)：

| 选项 | 值 | 原因 |
|---|---|---|
| `precomputeRadius` | 8000 | 默认 30000 时首次扫描要好几个小时。 |
| `useMainLines` | false | 主干线按半径 30000 设计，缩到 8000 后一条都规划不出来。关闭后相邻车站直连。 |
| `maxConnectDist` | 4000 | 相邻车站直连的最远距离。 |
| `avoidStructures` | true | 直连车站时，按地表建筑的预测边界选址和绕行。 |
| `tunnelPortalFacade` | false | 隧道口的装饰石墙会封住弯轨。关闭装饰后仍会开挖隧道。 |
| `backgroundThreads` | 单人 `0`，专服 `4` | 单人由模组自动分配，专服固定 4 个后台线程。 |

单人和专服随探索分批规划，停服保存。联机以专服为准。`/railway build` 会阻塞主线程，只在隔离副本里用它复测。

**丸子星村路悬空。** 出生站有 3 条线路接通。全网 92 条候选线路中接通 56 条。对照 6,353 处预测结构，77 处站位和 1,767 段已接通路径的节点连线均未侵入预测保护范围。出生站附近实铺 9 段后，1,360 格轨道和弯轨占位上方 5 格都是空气。

但在平原村庄 `732 127 -293` 附近，铁路开挖后有 4 格土径失去下方的泥土。对照铺轨前的区块，路面仍在，旁边的小屋和下方两层地基未变。只查预测边界和轨面净空不能排除这种冲突。副本已验证冲突路段会停工。内测服原有的 4 格悬空土径仍待修复，修后需复查房屋、路面支撑和列车双向通行。

**站场和线路选址。** 按本包预设，车站中心和站台都按 128 格网格选址，站点中心与预测村界至少相隔 96 格。[规划器](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RailSites.java)会比较村庄站的可用方向，出生站也可改选附近的空地。选站时还会读取已加载的地表建筑和扫描中心附近 640 格内存档中的结构起点，补上预测遗漏的建筑。线路与[预测建筑边界](tools/wanzi_compat/src/main/java/wanzi/compat/RailBounds.java)之间留 20 格，弯道连同转弯范围一起检查，靠近建筑时可以小步绕行。已确认但尚未展开布局的村庄候选区块四周先留 80 格，再检查线路和站场。这样也会避开一部分空地，部分车站可能无法接入路网。

**施工前复查。** 铺轨、清树和削坡前，按[每股轨道的曲线和开挖宽度](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RailSegment.java)或[站场及周围 20 格](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RailStation.java)检查区块引用的[实际结构部件](tools/wanzi_compat/src/main/java/wanzi/compat/RailStructures.java)。地表和早期生成的建筑按整列保护。其他部件即使属于地下或装饰阶段，只要顶部不低于轨面下 12 格或站场基准下 20 格，也纳入相应施工检查。发现冲突时跳过整段或整站，旧线路不会自动重排，遇到断点不能靠反复施工解决。此检查不识别玩家自建房屋，也不修复已经损坏的建筑。

**隔离服回放。** 用旧线重放穿过沙屋的两段弯轨，两段都在开挖前停工。沙屋及下方两层共 1,400 格方块种类与无轨对照一致，床、熔炉、营火和战利品箱都有支撑。另一处平原村庄有 154 个部件，铁路缓存却记为没有村庄。旧线会挖空 4 格土径下的泥土。重放站旁 9 段，冲突的 1 段停工，另 8 段铺出，村路和旁边小屋没有新增悬空，轨道及弯轨占位上方 5 格均为空气。

旧线还会穿过地堡和废弃传送门。回放冲突的 3 段，均在开挖前停工。地堡及地基 10,488 格、传送门各部件及地基 178,505 格，方块种类都和无轨对照一致。

**水井和车站。** 用一处实际生成但预测漏掉的水井做对照，站场曾反复排队。现在选址会读到这口井。单独回放冲突站场时，任务只入队一次，井身及地基 99 格不变。

**[铺轨时逐股清障](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RailClearance.java)**。通过施工检查后，枕木扫过的轨面和上方 5 格要留给列车。弯道按每股轨道的实际走向清理，坡道按每列最高轨面计算。第 6、7 格是隧道拱顶收窄处，只清树干、树叶、天然蜂巢和可替换方块。树干被截断时，沿同一列清完连续的同种竖直原木。先放蜂，确认巢空了再移除。不会因玩家经过或重进世界而清理旧路。

**[冰刺之地的悬空冰刺](tools/wanzi_compat/src/main/java/wanzi/compat/IceSpike.java)**。小径补绘和双轨开挖都可能只削去冰刺中段。内置补丁 1.7.7 在施工当刻从切断的浮冰向六面检查，只移除完全悬空的残段和失去支撑的雪层、冰锥。连着山体或其他支撑、碰到未加载区块或连片超过 512 格的浮冰都会保留。玩家挖冰和途经旧路不会触发清理。

**隔离服复测**。用相同地形分别重放[小径补绘](#道路补绘)和双轨弯道施工。原先悬空的 156 格和 85 格浮冰都与现场位置吻合。装补丁重放，两个残段均为 0 格，冰根、土径和双轨保留。小径按整列标记路面，直接清除高处的冰也会撤销该列标记。补丁通过小径模组的施工接口清理，补绘样本的 12 个区块、219 列道路标记均与对照一致。单人新世界自然施工待[实测](#首测清单)。

**丸子星复查**。长泉站方向的双轨弯道旁已清掉 241 格悬空浮冰和 6 个冰锥。保存后逐格对比 12 个区块的 175,104 个位置，只有这 247 格发生变化。226 列道路标记未变，44 列高度与地表相符。隔离副本中，模拟乘客用地图选站，原车从长泉站往返冻原中央站，两次在寒木站自动换向，四程都能关门发车、到站开门。

**[轨旁建筑保护](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RailClearing.java)**。大范围开挖和批量清树仍保护地表建筑，起始区块未加载时优先保留建筑材料。通行范围内的普通墙体和活板门可能被拆除。净空检查保留轨道、弯轨占位、支撑梁、高处吊灯、液体、不可破坏方块和箱子等方块实体。若箱子或机器挡路，需另行处理。

**隔离服复测**。猎人小屋的保护范围罩住了三棵桦树。按两股弯轨重放铺轨清障，972 列内的 97 格障碍一次清完，再次检查仍为 0。4 格轨道、222 格弯轨占位和轨旁木柱保留，保存后查到两只蜜蜂。跨区块坡道保留箱子、基岩、吊灯和支撑。另一段双线隧道重放后，拱顶附近抽查的 36,706 个非空气方块均未改变。

**云杉林瞭望塔下的双轨。** 村庄避让不覆盖 Create: Let The Adventure Begin 的 `create_ltab:spruce/fire_tower`。用相同版本和种子在同一位置生成无轨对照塔，朝向相同，1,150 个非空气方块的种类都与模板一致。修复前，丸子星对应位置有 316 格不同，其中 204 格是空气，4 格已被弯轨占用。差异涉及 154 格楼梯。塔顶两只箱子和下方的云杉木台阶仍在。直接回填模板会堵轨。

**丸子星已保留原线路，修复沿线建筑。** 扫描主世界 12,187 个完整区块，按 10,326 格轨道及弯轨占位筛出附近的结构部件，与同种子无轨对照区比较。瞭望塔在轨道上方补横梁、带护栏的平台和外梯；小屋连同原箱移到轨旁；猎人木屋原地补缺，哨塔移到路基外。水井原址已是车站，在站外重建井身，不补战利品。

在最新冷备的隔离副本上改动 697 格，核对后只合并修复区块及相邻光照。实服重启后，697 处方块种类与预案一致，6 个相关高清图块与公网地图逐一核对通过。切换前检查的 44 个区块内的 407 格轨道及弯轨占位、10 份轨道和信号方块实体数据、16,377 格轨道及净空的方块状态均未改变。9 个箱桶的原数据均保留。出生点、地形设置和 58 条游戏规则未变。实际通行待[试车](#首测清单)。

**铁路上方的悬空箱子和营火。** 双轨穿过一座大型冰屋（`epic:large_igloo`）。对照存档和 `large_igloo3` 模板，两只箱子下的雪块、橡木板都变成了空气，烟囱也只剩营火下的一块石砖。铁路清障会保留箱子，却不一定保留下方的支撑。村庄避让不覆盖冰屋。

整座放回模板会堵住线路。丸子星旧世界按副本验证过的方案，只在空位补了 3,248 个方块，修复上层建筑和两侧支撑，轨道上方留出 6 格净空。保存后复查，烟囱已接通，箱子数据不变，轨道、信号和净空范围内的 8,064 个方块状态与修补前一致。这次只修复了这一处，没有改动新线路的规划规则。

**门前的石头在铺轨前就已存在。** [入口检查](tools/wanzi_compat/src/main/java/wanzi/compat/VillageEntrances.java)只在村庄新区块生成时运行。门前或门后紧挨着楼梯时，清除楼梯上方两格内的石头、安山岩等天然岩石。已生成的区块保持原状。

**铺轨前后对照**。在隔离专服复查两座针叶林村的 192 个结构部件。除铺路和清除天然岩石外，未发现其他方块变化。检查了 27 扇门，台阶上没有岩石挡路。

**山坡可能穿进制图师小屋。** 在一座平原村中，原版 `plains_cartographer_1` 的屋内和屋顶被连续的山体覆盖，现场未发现第二座建筑。对照模板清理土石、补齐 11 格木板和 1 格圆石后，保存并核对 1,890 个位置，全部符合预期。修复只覆盖这座小屋。遇到类似情况，先核对村庄模板、地形和周边建筑，再在副本中试修。

在一份测试存档中，119 个已接入线路的站点位置离预测村界至少 97 格。对照 383 处村界，2,259 段线路的中心线均未穿过村界。丸子星的实际通车情况待[试车](#首测清单)。

**斜向石桥**。0.3.1 缺 `bridge/stone_deck_diag.nbt` 和 `stone_railing_diag.nbt`。缺少这两份[可选模板](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/BridgeVariants.java)时改用普通桥面和护栏，不再误报。抽查同一座桥，连续 8 排桥面完整，两侧石砖墙都在。桥面接缝和实际通车情况待[试车](#首测清单)。

要在旧实例采用新预设，退出游戏，备份单人存档和 `config/infiniterailways-common.toml`，再按表修改。它会影响所有单人世界后续规划；保留旧规则请另建实例。扫描面积降到原来的约 7%，不代表耗时同比下降。

**出生站只有站台，两端都没有引出线**。相邻车站直连时，模组可能为多条线路选中同一个出口。这个方向找不到路时，失败记录也会被当作已处理，走近车站仍无轨可铺。[Wanzi Compat 1.4.3](tools/wanzi_compat/src/main/resources/coremods/village_stations.js) 在原有寻路失败后，改从出生站另一端再试一次。每次加载路网后，首次扫描到出生站的旧失败记录时会重试。已成功的线路、其他车站之间的线路和村庄避让规则不变。

**沿线断轨**。在丸子星看到铁轨或桥面突然中断，记下维度、断口坐标、朝向和时间，最好附一张能看清两股轨道的截图。先别拆轨或填桥。[自动接线](railway/README.md#自动接线的范围)不会重铺已登记完工后被拆掉的铁轨。原本能走的线路突然断开时，先停用该段，核对[方块放拆记录](#专服查熊)、路基和轨网。

**施工避让**。`Failed to place pending segment` 只说明这一段没铺成。按两端坐标对照控制台的 `Skipped railway construction near structure piece` 和存档里的结构边界。原生成器会沿原路重试。丸子星的[局部绕行](railway/README.md#玩家靠近断轨时复验)只改两端已建、中间连续两段或三段未建的主线。列车停站、玩家在附近时也会尝试。看到 `replanned unbuilt bend` 后，还要核对铁轨更新、信号和往返路径。没有安全走向就保留建筑和未通状态，在[停服冷备](#服务器维护)的副本里另试。丸子星专服的[桥梁巡检](railway/README.md#自动接线的范围)仅处理主网断头处符合条件的在建双轨桥，不重排全网。

**区块等待超时**。日志出现 `Dropping segment after 600 retries … TRACK GAP HERE` 时，按[单人开图](#单人开图)核对 `deferAll` 和 `roadsInOldChunks`。专服安装器会补上缺少的 `-Dcountryroads.deferAll=true`，不会覆盖手动设置的 `false`。

内测服曾因后台区块等道路规划超过 600 次重试（约 10 分钟）而断轨，`/railway repair` 无效。`countryroads.waitCapMs` 的 2 秒放行不覆盖后台票据。启用 `deferAll` 后玩家靠近断口，轨道自行补齐。结论来自代码和线程转储，未找到对应公开 issue；路边营地另有等待，不受该参数控制。

## 卡顿

- **画面偶尔停住，随后恢复**：按 `F3+2` 看帧时间图，记下停顿时间和当时的操作。新客户端不再写 Blur 的逐帧日志，不能用这些日志计帧。对照测试时请移除临时参数 `-Dforge.logging.debugFile.level=info` 并重启游戏，否则其他模组的调试消息也会被过滤。
- **原地转视角也掉帧**：先在「视频设置 → 光影包」临时关闭[默认光影](#按键和画面)，保持分辨率、视距和材质不变。预热后按 `F3+2` 看帧时间图。仍卡时用 `/sparkc profiler` 采样。
- **画面每隔几秒停一下**。先退出其他游戏实例，再看 `F3` 右上角的内存占用。若每次卡住时内存都接近上限，随后突然回落，可临时加 Java 参数 `-Xlog:gc:file=gc-%t.log:time,uptime`，重启后记下卡顿时间，对照实例目录中日志的 `Pause Full`。测完移除参数。
- **只在跑图时卡**：单人先按补丁版本核对[道路参数](#单人开图)。丸子星已启用延后绘制，联机玩家无需为此改客户端。用 `/spark profiler` 看服务端主线程是否在等区块生成，再查同机 CPU 和内存。
- **画面流畅，但开箱慢或移动回弹**：用 `F3+3` 看网络图，按[首测清单](#首测清单)对照同一时段的服务器耗时。Diorama 改用处理器绘图只影响客户端。

**写日志也会卡住渲染线程。** 12 月 20 日在丸子星，容器界面打开时有两帧相隔 755 毫秒。期间 4 次 JFR 采样都显示渲染线程在写 Blur 6.3.1 的调试日志，系统连续 7 次采到该线程等待文件写入，没有垃圾回收暂停。同次联机未打开界面时，另有 5 次停顿超过半秒，最长 2.695 秒。这 5 次发生在采样前，原因未定。

[Wanzi Compat 1.4.9](tools/wanzi_compat/src/main/resources/coremods/blur_logging.js) 只跳过 Blur 每帧记录的界面和渲染状态。隔离单人测试用同一存档的两个副本，各开关两次箱子界面，均开启调试日志。从启动到退出，1.4.8 记录了 1,094 条逐帧消息，1.4.9 为 0 条。新版仍能记录重复渲染诊断，模糊半径和背景透明度随开关变化。该测试只核对日志和动画，未测联机帧率。

**积雪针叶林：即使关闭远景显示，Distant Horizons 仍会在后台处理区块。** 新客户端把[后台线程数](overrides/client/configureddefaults/config/DistantHorizons.toml)设为 2，保留原光影、材质和视距。[已有实例](#升级旧客户端)可以只改这一项。专服原本就是 2 个线程。

| 4K 实测，本机原值 12 线程 → 2 线程 | 平均帧率（FPS） | 帧时间 P95（毫秒，越低越好） | 超过 50 毫秒的帧数 |
|---|---:|---:|---:|
| 单人，已开树叶阴影优化 | 42.1 → 65.7 | 50.5 → 29.0 | 117 → 25 |
| 单人，整合包默认光影 | 53.9 → 61.4 | 41.8 → 33.5 | 84 → 33 |
| 本机联机，已开树叶阴影优化 | 72.5 → 75.2 | 27.4 → 24.1 | 12 → 2 |
| 本机联机，整合包默认光影 | 68.7 → 76.4 | 29.1 → 25.8 | 10 → 5 |

**单人两轮都更流畅，代价是远景缓存补得慢。** 两套光影合计每组约 104 秒，Java 垃圾回收暂停从 3.61 秒降到 1.40 秒，采样期间没有 Full GC。原先 Distant Horizons 的世界生成线程占 JFR 估算分配量的 55%–60%，调整后占 9%–14%。两轮单人存档中，远景缓存新增记录分别从 1,446、1,709 条降到 139、201 条。这是缓存记录数，不是新生成的游戏区块数。

**联机帧率提升不稳定。** 两套光影合计，第一轮从 61.1 升至 74.5 FPS，反向复测从 80.1 降至 77.1 FPS，帧时间 P95 也从 23.0 增至 25.0 毫秒。两轮超过 50 毫秒的帧数分别从 19 降到 5、从 3 降到 2。显卡负载有波动，采样期间全系统换出量也有增加（单人 2,002 → 2,405 MiB，联机 575 → 1,137 MiB）。不能据此推算丸子星上的帧率，原地持续低帧率仍待[实测](#首测清单)。

**测法**：在 `20261219-0a54fae` 的副本中，用 RTX 4070 在截图附近固定白天光照和机位，3840×2160、视距 10、远景关闭，保留旧区块道路补绘。单人客户端堆上限 9 GiB，连接同机独立专服时为 6.5 GiB。每次重载光影后预热 10 秒，静止 18 秒，再用 8 秒转过 90°。交换线程数和光影的测试顺序，表中每格合并两轮，每个设置约 52 秒。共记录 26,858 帧，Iris 未回退。对照截图中树梢、雪面投影和林间光束都保留了。

**未采用的光影调整**：另一次单人测试中，把阴影距离从 192 格缩到 128 格，光束质量从「中」调到「低」，关闭 FXAA。远处阴影更早淡出。开启树叶阴影优化时，调整前后各测 52 秒，都有 41 帧超过 50 毫秒。默认光影下转身更流畅，但静止时两轮帧时间 P95 都变长。

**联机时的掉帧。** 12 月 18 日在丸子星，RTX 4070 开启 Complementary Unbound r5.10.1，视距 10，远景关闭。3840×2028 下白天近看树冠，截图前 10 秒平均只有 17 FPS。随后按 Iris 的切换记录和当时客户端 `debug.log` 中 Blur 的 `onRenderEnd: null` 计帧，跳过菜单和重载，光影「高」为 35.1 FPS（9 秒），关光影为 63.4 FPS（10 秒），重新打开光影并启用「树叶阴影优化」为 33.5 FPS（10 秒）。各段机位不一定相同，不能据此判断单开树叶阴影优化能提高多少帧率。

**单人原地测试中，8 次超过半秒的卡顿都与 Java 全量垃圾回收（Full GC）重合**。这 8 帧各用时 910–1,028 毫秒，其中内存回收暂停了 852–949 毫秒。关闭光影后仍有 5 次。遇到类似停顿，先核对内存日志再调整画质。

<details>
<summary>单人帧时间对照（同一位置、同一视角，每段 30 秒）</summary>

用 `20261215-695f4a8` 加 Wanzi Compat 1.2.0 测试，当时尚未优化 Punchy。RTX 4070、1080p、默认材质、关闭垂直同步，视距 10、模拟距离 8、远景关闭。Java 21 使用 G1，堆上限 6,400 MiB。按渲染帧结束事件的间隔统计，计时精度为 1 毫秒。

| 采样顺序 | 平均帧率 | 帧时间中位数 | P95 | 最长一帧 | Full GC 次数 |
|---|---:|---:|---:|---:|---:|
| 默认光影 | 16.4 FPS | 50 毫秒 | 104 毫秒 | 1,028 毫秒 | 3 |
| 关闭光影 | 42.7 FPS | 17 毫秒 | 44 毫秒 | 987 毫秒 | 3 |
| 保持关闭 | 55.4 FPS | 14 毫秒 | 35 毫秒 | 1,008 毫秒 | 2 |

三段合计约 90 秒。8 次 Full GC 共暂停 7.26 秒，每次之前都有 `Evacuation Failure`。回收前堆已用 6,381–6,395 MiB，回收后仍占 5,076–5,454 MiB。重新开启光影时，系统可用内存不足，测试自动中止。两段关闭光影的结果也有差异，需[交换顺序复测](#首测清单)才能估计光影对帧率的影响。

**进图时的内存分配**另用 `20261215-bfa3ab6` 的本地试用包测了一次。默认光影下，从 Java 进程启动后第 95 秒到第 119 秒，JFR 记录了 6,646 个对象分配样本。按估算分配量，内置服务端主线程占 32%，渲染线程占 26%，道路扫描占 15%，铁路地形计算占 10%。这些比例反映新建对象的开销，无法据此判断哪些对象长期占用内存。

这次采样中，女仆蓝图解析和 Punchy 3.2c 扫描资源包有一段重叠。Punchy 的 `tryListResourceStacks` 分配样本集中在第 104–107 秒。采样期间没有 Full GC，随后内存保护中止了测试，尚不能用这段数据解释站定后的周期性停顿。

**Punchy 在一个位置找不到动作配置时，会反复列出整个目录**。Wanzi Compat 1.2.0 只在[同一次动作目录构建](tools/wanzi_compat/src/main/java/wanzi/compat/CatalogResources.java)中复用路径和筛选条件相同的结果。切换资源包或重载时重新读取。

用游戏的资源管理器离线回放这一步，按启动日志加载 15 个外部资源包和 Punchy 底包。201 个配置名触发的目录扫描从 201 次降至 3 次。各测三轮，耗时中位数从 1.63 秒降至 33 毫秒，测试线程累计分配量从 10,336 MiB 降至 161 MiB。203 份有效资源的来源、顺序和内容摘要一致。交换游泳修复与末影水晶包的顺序后，只有对应的两项顺序互换。以上只测了资源查找和读取，不能当作整包启动耗时、常驻内存或帧率的改善。

**开启默认光影和 LabPBR 复测**。以 `20261215-30cf471` 加完整补丁，在同一机位预热 38 秒后采样 30 秒。共 1,462 帧，平均 48.7 FPS，帧时间中位数 17 毫秒，P95 为 36 毫秒。最慢的两帧分别用时 823 和 892 毫秒，期间 Full GC 分别暂停 796 和 837 毫秒。此次配装和光影设置与上表不同，不能用两次帧率之差估算补丁收益。

站定期间，JFR 记录了 4,867 个对象分配样本。按调用栈中最靠近分配点的模组估算，铁路地形计算占分配量的 33%，Distant Horizons 占 21%。上面的雪林测试只调整了远景线程数，铁路仍由模组自动分配线程。

</details>

**游戏内 Ping 可能漏掉短时卡顿。** 12 月 21 日（北京时间），丸子星只有一人在线，走国内默认线路。15:11 至 15:17，同一连接的 Ping 从 810 降至 72 毫秒。游戏约每 15 秒更新一次，保留上次读数的四分之三。15:16:05 至 15:16:09，公网连接两端都出现重传。对比两端的累计收发量，部分游戏数据晚到约 2 秒，但前后两次抽查的 Ping 都是 74 毫秒。最初读到 810 毫秒时尚无两端同步采样，无法确认是否出于同一原因。

**未见服务器持续掉速。** 恢复游玩后，15:14:22 测得过去 5 秒平均 20 TPS。玩家多次暂停，线程告警时主线程在等下一刻，未见等待区块生成。暂停期间的低 TPS 和反复读到的同一组 100 刻耗时都不能代表正常游玩。

**12 月 21 日主备线路对照。** 15:11 至 15:16，两个测试端分别做了 50 轮和 24 轮对照，国内主备线路每轮都返回了列表和 Pong。默认线路的 Pong 中位数约 74 毫秒，备用约 108–109 毫秒。上述重传期间，同一测试端查默认线路的列表耗时 1.63 秒，备用只用 166 毫秒。当时的备用线路现在用于[国内临时入口](#服务器维护)。

**国内玩家共用一个入口**。Java 版 1.21.1 客户端只取一条 SRV 记录，不会逐条测速或在连接失败后自动换线。12 月 15 日 22:34–22:40，两个测试端各用两条并发连接对比了 5 条国内线路。选出表现较好的 3 条后，给其中一个连接增加传输量，观察另一个连接是否卡顿。当时选用的线路两轮共 24 条连接都传完了数据，384 次往返的中位数为 74 毫秒，最慢 181.5 毫秒。增加传输量后，另一条连接接收数据块的间隔最长为 160 毫秒。22:41 无人在线时，正式地址的 48 次列表查询和 Pong 全部通过。实际加载区块、开箱和重连仍需两人[同线游玩验证](#首测清单)。

**进服耗时**包括登录和加载。12 月 15 日 18:06:13 客户端开始连接国内地址，18:06:28 服务端记录玩家加入。这约 15 秒不能当作网络延迟或画面可操作的时间。客户端使用独立显卡和默认光影，进服时有 68 条[浅灰色蜡烛](#客户端显示和输入)路径报错和 2 条 Iris 渲染报错。没有同期帧时间数据，不能据此判定掉帧原因。

| 现象 | 怎么判断和处理 |
|---|---|
| 国内线路偶尔延迟高 | 对照卡顿时的 `F3+3` 网络图和服务端每刻耗时。`spark ping` 的当前值汇总所有在线玩家；历史统计会跳过无人在线的时段，可能包含上一次游玩的数据，不能把历史峰值直接归给当前玩家。 |
| 移动回弹 | 12-15 14:56 至 16:18（北京时间），丸子星有 3 次 `Can't keep up`，各落后约 2 秒。70 条移动告警中 69 条涉及橡木运输船，未与这 3 次掉速同时出现，也早于国内主备线路对照。仅凭告警无法确定回弹原因。 |
| 海外线路延迟高 | 12 月 21 日，同一测试端查海外线路 50 次，Pong 中位数 278 毫秒、最高 741 毫秒。国内玩家先用 `mc.p3l.me`。海外体验仍待当地玩家实测。 |
| 进服后超时 | 12 月 21 日有一次加入约 60 秒后提示 `Authentication timeout`，是登录验证超时，同线重连后验证通过。再次遇到请记下时间和完整提示，区分登录验证超时、`Timed out` 和连接重置。列表能刷新时也要分线路[实测游玩和重连](#首测清单)。 |
| 首次探索时 `Can't keep up` | 查 `NaturalSpawner` 或 `millager$findNearStructures` 是否同步调用 `Level.getChunk`。旧世界走出预生成区后最长落后 53.9 秒。Millager 曾触发 60 秒看门狗，`command_post_scan_radius` 已从 6 降到 2。对比同一路线首次和再次经过的日志。 |
| 隔离服进世界后停顿 | 12-13 用同一份测试存档在相同位置对照。装有猫、订单板、雪屋、鱼线、吊牌、血条、闪电和移除这七项的两组均停顿至少 70 秒。First Steps 2.10 检测结构时，主线程在 `getSurfaceBlockY` 等区块，生成线程在 Country Roads 的 `RoadNetwork.plansNear` 等道路规划。存档最初由候选组生成，已有区块可能影响结果。复测时两组各建新存档，分别对比首次进入和重连。 |
| 首次进服、强制加载或保存超时 | 原配装和新增模组的隔离服都曾在等待新区块时触发 60 秒看门狗。生成线程在 `RoadNetwork.plansNear` 等道路规划。新版[补登记延后绘制的区块](#道路补绘)。保留 `-Dcountryroads.deferAll=true` 和 `roadsInOldChunks=true`。修补后连续加载四组 7×7 区块，保存后正常退出。新世界预生成 2,025 个完整区块用时 56 秒。隔离服用 Chunky 在相隔 640 格的三处各生成 25 个区块，分别用时 6.24、5.88 和 4.46 秒。重启后 75 个区块均完整，同样操作只需 0.02–0.10 秒。公网跑图仍需分线路实测。 |
| `SERVER_STALL` | 若此前出现 `Saving and pausing game...`，主线程停在 `waitUntilNextTick`，先确认是否所有玩家都暂停了。`pauseWhenAllPlayersPaused = true` 时属预期行为。`tick=0` 且堆栈在扫描蓝图时见[启动日志](#启动日志)。 |
| Chunky 进度停住 | 查看生成线程是否在 `RoadNetwork.plansNear` 等规划。曾等待约 4 分 36 秒后自行恢复。看 Chunky 区块计数，不用远景超时提示判断。 |
| `CountryRoads-scan` 持续满载 | 扫描反复调用 FTA 计算结构位置，结果不跨会话保存。默认占一半核心，玩家退出后也可能继续。专服用 `-Dcountryroads.scanThreads=3` 给区块生成留余量，代价是铺路变慢。不要关闭旧区块补绘。 |
| 开远景后服务器负载升高 | 旧设置下 `DH-World Gen Thread` 曾生成新区块。当前单人和专服[只从已有区块制作远景](#启动日志)。专服 `config/DistantHorizons.toml` 把 `numberOfThreads` 从 6 降到 2，`maxGenerationRequestDistance` 从 4096 降到 512 区块（8192 格）。旧服需手改并重启。两人在线效果待测。 |

客户端远景默认用 2 个线程。单人铁路仍自动分配线程，铁路配置 `[Performance]` 下的 `backgroundThreads` 为 `0`。对照远景设置时不要同时改铁路线程数。

<details>
<summary>性能对照数据（旧世界，不代表当前服表现）</summary>

- FTA 首次启动曾用 494 秒，主要耗在道路扫描；另一新世界耗时 27.6 秒。重启分别约 6 秒和 9 秒。
- 内测服 6 个扫描线程在玩家下线后仍跑满约 20 分钟。限制为 3 个后，两人在线期间扫描约占 3 核，未见 `Can't keep up`。本机单人副本关闭 `roadsInOldChunks` 后扫描在第 4 分钟停止，开启时 5 分钟仍未停，但关闭可能留下断路。
- 开启远景后，22 秒内 DH 生成线程合计消耗约 66 CPU 秒，道路扫描约 19.5 秒。另一次无人在线 10 小时，整个进程约占 0.3 核，没有观察到 DH 空转。在线时的内存增长仍待测。

</details>

## 选型与排除

- **按水槽整合包选型。** 丸子星偏好原版风格和多人休闲生活，《未至之境》也欢迎机械自动化、探索、战斗和首领挑战。仅与服务器风格不同的模组可以加入。有其他顾虑时，先核实对联机、旧存档、性能和玩法平衡的具体影响，再决定是否加入。
- **功能重叠时也考虑替换。** 先查两者能否共存，再比较各自提供的玩法、依赖它们的附属和迁移成本。已有模组不自动优先。
- 沿用已定方案：地形 FTA，地图 Diorama 0.16.0，配方查看 REI 16.0.799，机械 Create 6.0.10，航空 Sable 2.0.6 及其附属。渲染用 Sodium 0.8.13、Iris 1.8.14-beta.1 和 Chloride 2.0.3。
- 选装以 Axolotl 已分组收藏为准。暂缓安装的项目保留收藏，移至「未分组」并写明[复测条件](#收藏候选)。原有未分组项目保持原状，不安装。只有明确放弃才取消收藏。端别、版本和前置以平台发行和 JAR 里的声明为准，问题查公开 issue 和发行说明。
- 单人玩家也要能玩到几乎全部内容。改地形、结构、战利品和玩法的模组装双端。Vouch、I'm Fast 和 [Guardian](#专服查熊) 只用于专服，REI 在专服用官方版、客户端用补丁版。平台标为「客户端不支持」的世界生成或数据类模组，联机时由专服运行，单人时由内置服务端运行。

### 选装取舍

**[专服查熊](#专服查熊)** 选 Guardian 0.4.3。它不要求客户端安装。搭配 Satchels 1.2.0 时，普通单箱菜单从 63 槽变成 69 槽，上游遇到无法识别的挎包槽位就放弃整次快照。隔离服复现了方块有记录、箱子取物无记录。[内置模组「未至之境」](tools/wanzi_compat/src/main/java/wanzi/compat/GuardianSlots.java) 只在快照中跳过挎包附加槽，不改真实菜单，也不跳过其他未知容器。

- Guardian 要求 NeoForge ≥ 21.1.256、Fzzy Config ≥ 0.7.6、Kotlin for Forge ≥ 5.12。合并切歌和配置库的要求后，两端复用 Fzzy Config 0.7.7+fix1、Kotlin for Forge 5.14.0。Guardian 自带 [SQLite JDBC 3.53.4.0](https://github.com/xerial/sqlite-jdbc/releases/tag/3.53.4.0)，无需新增外置库。上游的[外部数据库请求](https://github.com/BareMinimumStudios/guardian/issues/1)不影响本地 SQLite。
- NeoProtect 1.0.6 在无 Vouch 的副本能查到取物，但与 Vouch 0.4.1 同启时都导出 `org.h2`，实测专服启动失败。GriefLogger 9.1.0 配 Knot 9.2.0、YAML Config 9.1.0 能查箱子，但会记录聊天和完整命令，配置里没有关闭开关，不适合登录服。[SQLite 打包冲突](https://github.com/DAQEM/GriefLogger/issues/181)在这套组合中未复现。CervLogger 1.1.0 默认允许普通玩家点查，也不采用。

<a id="女仆对话"></a>**女仆对话：双端加入 [TLM Agent Tweaks 1.0.0-beta.1](https://github.com/ximeng-y/TLM-Agent-Tweaks/releases/tag/v1.0.0-beta.1)**（CurseForge 文件 `9147048`）。它能手动压缩聊天记录、统计用量和估算费用。[Maid Self-Talk 1.4.2](https://modrinth.com/mod/cyM2pDdE/version/XHwzejyX) 负责自言自语、欢迎语和互聊，保留两者。两者都不要求对方，Self-Talk 在请求超时时能[通知 Agent Tweaks 取消请求](https://github.com/ximeng-y/TouhouLittleMaid-Self-Talk/pull/134)。整合包不预置模型账号。

- NeoForge 1.21.1 版要求车万女仆 ≥ 1.5.3，合并 Sable 兼容附属的要求后需 ≥ 1.5.4，复用 [1.5.4](https://modrinth.com/mod/R0bDWFAW/version/OWz8ZVwo)。可选的 Cloth Config ≥ 15.0 已有 15.0.166，无需新增外置库。车万女仆 1.5.4 移除了可能导致崩溃的 Sodium 优化。另有[工作位置为空时女仆无法保存](https://github.com/TartaricAcid/TouhouLittleMaid/issues/1249)的报告，来自 1.5.4 开发环境，本包待测。
- 上次对话用量达到 8K token 后可手动压缩。默认记录用量，查看明细和设置价格需要 2 级管理员权限。为减少重复计费，[预设](overrides/server/config/tlm_agent_tweaks-common.toml)关闭了限流和部分服务器错误触发的自动重试。流式响应中断后仍可能重发。上游[代码复查](https://github.com/ximeng-y/TLM-Agent-Tweaks/issues/29)指出并发保存时可能漏记用量。当前测试版仍按用量归零判断压缩成功，[压缩时清空记忆可能误报成功](https://github.com/ximeng-y/TLM-Agent-Tweaks/pull/43)。这两项风险尚未实测。

**按键、风滚草和画面效果**。下列 20 项中保留 7 项。Tumbleweeds 在单人和专服生成风滚草。Keybind Atlas 替换 Raw's Visual Keybinder，保留 Controlling 和进度分页。其余新增内容只需装在客户端。

| 取舍 | 项目 | 替换代价和实测结果 |
| --- | --- | --- |
| 已替换 | [Keybind Atlas 3.0.0](https://modrinth.com/mod/fokFjwwh/version/r5GwaT7L) | 移除 Raw's 后，键盘图和 Controlling 的列表搜索都能打开。键盘图从控制设置进入，`Alt+K` 切换预设。小窗口下[连线和标注拥挤](https://github.com/joaovitorborges/UmbraLykos-mods/issues/18)，旧预设需另存，未验证能自动迁移。 |
| 保留分页 | [Advancements Reloaded 0.6.1](https://modrinth.com/mod/tLuRLqpa/version/bLJZSBmQ) | 能看完成条件，1.21.1 最新版仍是 2024 年的测试版。测试档显示 11 个标签。模拟解锁 40 个有显示信息的根进度，默认只显示 28 个，[其余会隐藏](https://github.com/42atomys/mc-advancements-reloaded/issues/69)。调到上下各 20 个时，小窗口右侧被截断。同装仍打开新界面。单用 [ForgedPaginatedAdvancements 0.0.2](https://modrinth.com/mod/CV3BPuYF/version/aAD33IiT) 能翻页看全 40 个。 |
| 已装 | [Packed Packs 2.5.0](https://modrinth.com/mod/8Pq6Exn2/version/UbebVnvw) | 为资源包和数据包提供分组、排序和预设，保留 PackMenu 的主菜单及 Configured Defaults 的首次配置。打开和关闭资源包界面后，启用顺序没变。已修复[空配置导致启动失败](https://github.com/fishstiz/packed_packs/issues/85)。旧档只在副本上试切换数据包。 |
| 已装 | [Simple Music Control 1.5.8](https://modrinth.com/mod/8AX2hHnX/version/zLwJLrif) | 控制背景音乐。用 Atlas 的改键功能把切歌从 `M` 改到 `Y`，重启后仍能切歌，地图保留 `M`。随机切歌有时会抽到同一首。[点唱机冲突报告](https://github.com/pajicadvance/simple-music-control/issues/23)涉及本包未装的唱片模组。 |
| 已装 | [Tools On My Back 1.1.6](https://modrinth.com/mod/rQou28Z1/version/y5YTmggL) | 从铁镐切到空手后，背部仍显示最近用过的铁镐。[旧版动画冲突](https://github.com/ZipeStudio/Tools-On-My-Back/issues/6)已修复，待两人互看工具、披风和鞘翅是否重叠。 |
| 不装 | [Smooth Third Person Camera 2.0.0](https://modrinth.com/mod/3iFwlaWN/version/cEYJ3Yym) | 只平滑第三人称镜头。与背部工具和开箱界面同装能切回第一人称。[远景延迟反馈](https://github.com/yoima-jp/SmoothThirdPersonCamera-issues/issues/3)涉及其他版本，需开启远景后检查乘船转向和快速飞行时是否露出地形空隙。 |
| 不装 | [InSight Chests 1.0.5](https://modrinth.com/mod/olojnJoD/version/vtm7iBZC) | 接管开箱视角和界面。开启默认光影时，普通箱里的 7 个苹果从第一格移到第二格，内置服务端和重开后的界面一致。未找到公开问题页。保留 Mouse Tweaks，待两人分别打开同一个 Lootr 箱，核对各自战利品、滚轮搬运和重连后的数量。 |
| 不装 | [Ji AFK Cinematic 2.4.0-beta.1.1](https://modrinth.com/mod/NYveE6yC/version/r16Oum5Z) | 挂机镜头不替代 FPS Reducer 的限帧。默认快捷键组合用到 KubeJS 占用的 `F7`。有[聊天或翻背包误触发](https://github.com/jioryII/Ji-AFK-Cinematic/issues/11)和[钓鱼收竿未退出镜头](https://github.com/jioryII/Ji-AFK-Cinematic/issues/12)的反馈，本包尚未复现。 |
| 不装 | [SuperFancyClouds: Refabricated 1.9.5.2](https://modrinth.com/mod/Hoop89kN/version/UKHJ5CNL) | 与默认光影同装可进世界。开启远景后可能[出现两层云](https://github.com/Rivmun/SuperFancyCloudsRefabricated/issues/130)。[Iris 修复说明](https://github.com/Rivmun/SuperFancyCloudsRefabricated/issues/109)指向另一版本。待分别开关光影和远景，对照云层、降雨和帧时间。 |

**环境效果和资源包**

| 取舍 | 项目 | 替换代价和实测结果 |
| --- | --- | --- |
| 已装 | [Soft Imprints 2.8.0](https://modrinth.com/mod/UhxJgB1o/version/cOfawGEr) | 在沙地、红沙和雪上留脚印，保留 Presence Footsteps 的脚步声。隔离联机时沙地生成了脚印记录。Sodium 提示模型接触采样没有走优化路径，待测多人跑动和 Sable 甲板附近的帧时间。 |
| 已装 | [Effect Icons Recrafted 1.3](https://modrinth.com/resourcepack/HOL4k8xg/version/OHdsV0CL) | 实测替换 39 个原版状态图标中的 37 个，瞬间治疗、瞬间伤害沿用原图。不覆盖 Just 3D Potions 的物品模型。 |
| 已移除 | [Particular Reforged 1.6.2](https://modrinth.com/mod/pYFUU6cq/version/cmqHOCrO) | 已取消收藏，其余模组和内嵌库均不依赖它。客户端移除了它的船体水花、萤火虫等粒子及对应预设和 218 条补译。Living Wind 自带的落叶仍开启，可碰撞的风滚草仍由 Tumbleweeds 生成。 |
| 不装 | [Wakes Reforged 1.4.1](https://modrinth.com/mod/E0SdeAoH/version/Z3Ic8n5N) | 增加水面涟漪和尾迹。平台标双端，1.21.1 的 JAR 只注册客户端入口。1.4.1 修复了[专服误装崩溃](https://github.com/Leclowndu93150/Wakes/issues/37)，支持默认光影的波高。上游有 [Sable 入水崩溃报告](https://github.com/Leclowndu93150/Wakes/issues/42)和[大船性能反馈](https://github.com/Leclowndu93150/Wakes/issues/43)。 |
| 已装 | [Tumbleweeds 1.1.0](https://modrinth.com/mod/XDyDSNLP/version/HRwr7zWu)（双端） | 上游按时掉落，原表含绿宝石和空项。随包[判定](overrides/server/kubejs/data/tumbleweed/function/.tumbleweed/.tick/_main_.mcfunction)改为左键击破，按[独立掉落表](overrides/server/kubejs/data/wanzi/loot_table/tumbleweed.json)抽一次。保留可调的[生成预设](overrides/server/kubejs/data/tumbleweed/function/_init_/config.mcfunction)：上限 20、玩家冷却 600 刻、寿命 2,400 刻。上游问题页未能读取。 |
| 不装 | [Sunbathing Godrays 1.11](https://modrinth.com/resourcepack/YSIJ1xkc/version/BCBPz0lY) | 资源包为日月加光束，适合关光影时单独试。开默认光影进服时确认 `sunbathing:godrays` 已启用，失败列表为空，复制着色器报过 `ColorModulate` 警告。与光影自带光束叠加的亮度待看。 |
| 不装 | [Benigamer's Enhanced Visuals 1.9.1](https://modrinth.com/resourcepack/6C4jPUyq/version/E2o84FoM) | 作者提示测试版缺粒子。单加这包后出现 7 条 Polytone 错误，包括 1.21.1 没有的苍白之园和落叶堆。还与 Alterna 的水花、Vanilla Ultra 的矮草贴图同名。该轮联机超时，隔离服看门狗退出，未证实由资源包引起。 |
| 不装 | [ATMOSPHERICS 2.6.9](https://modrinth.com/mod/ft2cYBpB/version/q3ieuyOZ) | 调整天空、云和群系雾色。与光影、云层模组及上面的环境资源包有重叠，不能接替 Tempestra 的闪电效果。`B` 与提灯冲突。未找到公开问题页或本版变更说明。 |
| 不装 | [Better Skies 1.2](https://modrinth.com/mod/K9Uiw3me/version/a1GXdEX2) | 替换主世界的天空、云和雨雪，覆盖日月和天气贴图。与默认光影、远景的渲染范围重叠。[天空效果互相遮盖的反馈](https://github.com/TathanDev/SkyAesthetics/issues/34)来自另一套组合，本包未复现。没有额外硬前置。 |
| 不装 | [Windy 1.1.1](https://modrinth.com/mod/EwYg6C78/version/xcBfBf8H) | 高处露天的风粒子和 Living Wind 重复。可复用 YACL 3.8.2。[方向建议](https://github.com/BonfireMC-Studios/Windy/issues/2)尚未采纳，保留现有风向表现。 |
| 不装 | [Create: Atmospherics 2.1.0](https://modrinth.com/mod/vh6aSn2S/version/Nj0cQOVx)（双端） | 增加波浪、船帆、季节和区域天气，会改变航行和作物生长。旧世界副本日志确认不开新河网。默认从 Living Wind 读取风向风速，保留后者的气球和仪表。[持续满风问题](https://github.com/MacatMovie/Living_Wind/issues/40)在 Living Wind 1.5.0 调低换算并修复反馈循环，待长航验证。另有[光影下极光、龙卷风等显示异常的报告](https://github.com/DilutedReality/Atmospherics-Shaders-Compat)。 |

**隔离测试和前置**

- 单人存档副本首次启用风滚草，开默认光影进图，生成开关为 1，定时掉落为 0，上限 20。实际读到 37 个新图标、地图 `M` 和切歌 `Y`，退出时全部维度保存正常。
- 隔离专服在沙漠测试区自然生成风滚草，玩家生成冷却开始倒数。把上限调至 17，重载并重连后仍为 17，测完恢复为 20。恶地生成和多人同屏待[联测](#首测清单)。
- 单人客户端用准星选中滚动的风滚草并发出攻击，掉落 1 根木棍，「风捎来的包裹」在聊天栏和弹窗各显示一次。
- 隔离专服的两株风滚草在同一点生成后各自滚动。右键没有掉落，模拟玩家连打其中一株只掉一件，另一株到期后消散。遇水也不掉落，模型、受击判定和计数都清零。两名模拟玩家同一刻击打同一株，只掉一份西瓜种子，进度记给最后命中的玩家。另用 12 株模拟上游掉落计时归零，未自动掉物；逐株打碎后共掉 12 件。
- 切歌要求 Fzzy Config ≥ 0.7.7，双端使用 [0.7.7+fix1](https://modrinth.com/mod/hYykXjDp/version/jRuOkBAG)。它要求 Kotlin for Forge ≥ 5.3.0，复用 5.14.0。现有 Sodium 0.8.13 满足可选要求。上游报告的[表达式提示错误](https://github.com/fzzyhmstrs/fconfig/issues/175)和[开发环境崩溃](https://github.com/thedarkcolour/KotlinForForge/issues/166)未阻断本次运行。
- 云层和进度界面可复用现有库。合并客户端要求后，Architectury 13.0.12 落在 `[13.0.11,14)` 内，Cloth Config 15.0.166 满足 ≥ 15.0.140。Packed Packs 已内嵌 Fidgetz 0.7.5 和配套 API。Ji 和 Tumbleweeds 的平台文件都列了 Fabric API，原生 NeoForge 包没有这项硬依赖，实测不装也能运行。
- 光束和 Benigamer's 都不装，移除候选前置 [Polytone 5.3.8](https://modrinth.com/mod/3qAYkBMB/version/Ty5Aowoi)。光束的版本页没列依赖，项目说明和包内配置均要求它。已内嵌 CodecUI 1.4.10，现有 Veil 4.3.2 满足可选要求 ≥ 4.0。上游 [5.0.2 加载崩溃](https://github.com/MehVahdJukaar/polytone/issues/402)已在 5.0.3 修复。
- Create: Atmospherics 在平台上要求 Create Aeronautics，JAR 列为可选。按两边都满足核对，现有 Create 6.0.10、Sable 2.0.6 和 Create Aeronautics 1.3.3 分别落在 `[6.0.10,6.1)`、`[2.0.6,2.1)` 和 `[1.3.3,1.4)` 内。两款 Atmospherics 和 Wakes 均无需再加外置库。

<a id="收藏候选"></a>**[蓝图加农炮保护](#蓝图炮保护)和蓝图上传检查均装双端**，让单人世界和专服执行相同的规则。

Axolotl 共 330 项收藏，326 项已分组：标准配装对应 325 项，BlueMap 只装在丸子星。跨平台同一项目只计一次。[锁定清单](pack.lock.json)按文件计 327 项：REI 的客户端补丁版和专服官方版分开计，自制模组「未至之境」没有对应收藏。

**本轮新增三项双端模组和一项客户端模组。** 六个候选项目都核对了 CurseForge 和 Modrinth 的同版文件，逐对一致。递归检查外置与内嵌 JAR，没有缺失的硬前置。

- [PatPat 1.3.1](https://modrinth.com/mod/dw7LChq9/version/VKC3j9lS) 双端安装，方便联机互相抚摸。沿用现有的可选库 Cloth Config 15.0.166 和 YACL 3.8.2。上游这版修复了 NeoForge 服务端抚摸后崩溃的问题，但有玩家反馈[在按键界面改绑后仍是潜行加右键](https://github.com/LopyMine/PatPat/issues/70)。新实例从[默认配置](overrides/client/configureddefaults/config/patpat/patpat/patpat-client.json5)读取左 Shift 和 K，避免和抱幼崽、开鼠妇背箱共用潜行右键。单人在默认、轻材质、SPBR 和恢复默认后都读到了该组合键。PatPat 自带测试代码中的游戏规则命令只供测试模式使用，本包未开启该模式。
- [Naturally Trimmed 3.6.1](https://modrinth.com/mod/hHVaPgFK/version/oAmnJqYm) 在生成生物装备、战利品和交易时随机添加纹饰，不替代锻造台或纹饰发光配方。联机由服务端处理，客户端也安装，供单人世界使用。沿用默认配置，YACL 只用于设置界面。3.6.1 修复了 [3.6.0 在 NeoForge 1.21.1 开图时崩溃](https://github.com/Imajo24I/Naturally-Trimmed/issues/55)的问题。隔离专服的末地城战利品中查到带纹饰的装备，单人抽取同一张表 64 次得到 8 件带纹饰的装备。
- [Small Horse Stable 1.2.0](https://modrinth.com/mod/gfyIZI0R/version/Z36CfAVU) 双端安装，在平原、向日葵平原、森林和桦木森林生成小马厩，不会补到已生成的区块。未找到公开问题页。隔离专服定位后加载目标区块，在存档里确认了一个自然生成的 12 × 11 × 12 格马厩。另在未核实群系的测试点直接放置失败。
- [Leave My Bars Alone 21.1.2](https://modrinth.com/mod/gK9mebQg/version/27kYf7JI) 只装客户端。单人骑马静止时，坐骑血量在饥饿条上方，经验条仍显示。需要 Puzzles Lib ≥ 21.1.14，合并已有模组的要求后至少要 21.1.27。沿用 21.1.66，已包含 21.1.65 对 [NeoForge 附魔掉落回调执行两次](https://github.com/Fuzss/puzzleslib/issues/210)的修复。上游的[骑乘时苹果皮显示异常](https://github.com/Fuzss/leave-my-bars-alone/issues/12)涉及同版，但本包已移除苹果皮。

4 项未分组收藏均未安装：Kaleidoscope Startale、WaterFrames、WATERMeDIA 和 WATERMeDIA: Binaries。Easel Does It! 和 L’s Spooky Music Trader 已取消收藏，双端均未安装。

交钥匙工厂（Turnkey Factory 1.0.5）已取消收藏，标准双端均已移除。没有其他模组硬依赖它。单人测试副本能读档并保存，配方书会忽略已移除的配方。原有的工厂方块和物品无法保留。

Promenade、The Splash Milk 和沸鼎烟火已取消收藏，标准客户端和服务端均不安装。递归核对两端的模组和内嵌 JAR，未发现缺失的硬前置。No Man’s Land 和 Quark 仍需 Biolith，内嵌的 3.0.14 满足 `[3.0.9,3.1.0)`。森罗厨房仍有附属要求 ≥ 1.7.0，保留 1.7.0。

**史莱姆相关的四项收藏都装双端。** 四个 JAR 的要求合并后为 Minecraft 1.21.1、NeoForge ≥ 21.1.233，现用 21.1.268，不新增外置前置。单人和隔离专服均已加载。两个 CurseForge 文件页返回 403，改用公开索引核对 [Slime Merger 的 5480752](https://api.cfwidget.com/821147) 和 [PBOSB 的 8197390](https://api.cfwidget.com/643099)，下载的 JAR 与[清单](pack.lock.json)摘要一致。

- [Slime Merger 1.0](https://github.com/gigaherz/SlimeMerger) 让存活至少 200 刻的同体型史莱姆靠拢。4 只合成 1 只，体型加一级，最多 8 级。和 SlimyBoyos 14.0.2 同装会[丢失吞下的物品，已修补](#史莱姆合并)。上游的[战斗中合并](https://github.com/gigaherz/SlimeMerger/issues/1)和[自定合并数量](https://github.com/gigaherz/SlimeMerger/issues/3)是建议，不是本包实测问题。
- [Slime Jump 1.0.0](https://modrinth.com/mod/m7rNOr2S/version/cu8WIJwD) 让下落的生物碰到史莱姆时弹起，不要求正好踩在头顶。未找到上游公开问题页。隔离服实测，猪碰到史莱姆后竖直速度从 −1.21 变成 +1.01，旁边的猪仍在下落。[补丁](tools/wanzi_compat/src/main/resources/coremods/slime_jump.js)只去掉每次碰撞打印的 `Slime push detected`，对照测试从 3,400 多行降至 0 行。
- [PBOSB 1.2 测试版](https://github.com/CAS-ual-TY/ProjectilesBounceOffSlimeBlocks) 让弹射物撞上黏液块时反弹。隔离服同速射出的箭，撞黏液块后反向，撞石头没有。作者说明同一刻内多次反弹不一定生效。[旧下载问题](https://github.com/CAS-ual-TY/ProjectilesBounceOffSlimeBlocks/issues/1)未阻碍本次取包。
- [Slime Minibiome 1.1.0](https://modrinth.com/mod/ttdzhXgG/version/pzIZEMvW) 在主世界新区块的 Y −20 至 40 尝试生成黏液洞穴。它不注册群系或结构，不能用 `/locate` 查找。隔离服用命令在地下空腔生成成功，自然生成和扩散仍待[联测](#首测清单)。

[村庄出生](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/VillageSpawn.java)由双端模组「未至之境」实现，不安装 Village Spawn Point 和 Collective。只在首次建档时，从原版候选位置向外搜索最多 6 圈结构分布区域，按[村庄标签](overrides/server/kubejs/data/minecraft/tags/worldgen/structure/village.json)查找原版和新增村庄。找到后从村庄所在区块开始，由原版寻找落脚点。玩家实际落点仍受出生半径影响。

- [Fast Schematic Cannon 2.6.5](https://modrinth.com/mod/DebMSCVn/version/ijjPHGdo) 检查世界里已有的方块，只影响 Create 蓝图加农炮，不影响女仆建造。上游的[扫描不结束](https://github.com/duckgun13476/Create-FastCannon/issues/2)报告涉及 Forge 1.20.1、2.6.1 和 Schematic Energistics，未复现即关闭。本包未装该附属。
- [SchematicChecker 3.34.78](https://modrinth.com/mod/ULzrAD1U/version/65U6agwm) 在上传时检查蓝图数据，不能保护目标位置已有的锅炉。保留默认模组白名单，部分方块的附加数据可能被清理。[配置反复归档](https://github.com/duckgun13476/Create-SchematicChecker/issues/10)在 1.21.24 修复；2.27.37 修正了[跨 Sable 子空间抽水](https://github.com/duckgun13476/Create-SchematicChecker/issues/12)，3.30.63 修正储罐和传送带处理。实际船上抽水和跨模组蓝图仍待[联测](#首测清单)。
- 两者均需 Create ≥ 6.0.1。全包要求的交集是 `[6.0.10,6.1.0)`，沿用 [6.0.10](https://modrinth.com/mod/LNytGWDc/version/UjX6dr61) 及内嵌的 Ponder 1.0.82、Flywheel 1.0.6 和 Registrate。SchematicChecker 还要求 TorqueAPI ≥ 1.3.3，随包内嵌 1.3.3，双端均加载成功。上游曾[漏装 TorqueAPI](https://github.com/duckgun13476/Create-SchematicChecker/issues/9)，已在 1.21.19 修复。无需另装库、JEI 或 Observable。

**[Golem Spawn Fix 1.0.2](https://modrinth.com/mod/dYvFPEKH/version/kBKmnGE2) 已取消收藏，未安装。** 隔离专服用模拟角色放置雕刻南瓜。装上后，草丛旁和空地都能召唤铁傀儡并触发进度，但两只都缺少玩家建造标记。仅移除这一项后，空地召唤恢复标记，草丛仍挡住召唤；两组都不会清除石头或箱子。Golem Overhaul 不能代替这项修复。旧问题页无法读取，结论来自本包对照。

**[Ghost 1.4.0](https://modrinth.com/mod/gJKLGvbS/version/klEeRQLv) 已取消收藏，双端移除。** 其余模组及内嵌库不依赖它。旧测试世界副本能打开，但加载时跳过了 `ghosts:kodama` 实体，也不再识别 `ghosts:haunted_*` 配方。含该模组生物或方块的存档只用副本试开。

<details>
<summary>生物、遗迹和客户端工具：选型与兼容性</summary>

| 双端模组 | 兼容性与实测 |
| --- | --- |
| Goblin Traders 1.11.2 | 增加地下交易。针对[多放的钻石没退回](https://github.com/MrCrayfish/GoblinTraders/issues/133)的反馈，隔离服给矿脉哥布林商人设一笔 3 颗钻石换 1 个下界合金升级模板的交易。模拟角色放入 64 颗，取出模板并关窗，背包有 61 颗钻石和 1 个模板。自然生成的交易和跨维度返回仍待联测。 |
| Hunter’s Return 21.0.0 | 新增猎人、回旋镖和迷你手弩。单人及专服合成均得到对应武器。上游曾报告 [1.21.1 回旋镖附魔标签不全](https://github.com/baguchi/HuntersReturn/issues/45)，实际附魔及返还待测。 |
| [Eternal Nether 21.1.3](https://modrinth.com/mod/s6R4jmL8/version/wfHip7bI) | 单人及专服模拟进入下界事件，根进度均解锁。获得凋零骨头后能解锁配方，1 根合成 3 份凋零骨粉。[城堡生成崩溃](https://github.com/Fuzss/eternal-nether/issues/17)涉及 C2ME 0.3.0+alpha.0.87，本包未装；[救出猪灵不触发进度](https://github.com/Fuzss/eternal-nether/issues/28)是 Fabric 反馈。 |
| [It Takes a Pillage Continuation 1.0.13](https://modrinth.com/mod/QOJOg1gE/version/Oha8grb6) | 新增营地、要塞和袭击成员。新服默认开启围攻，不把铁傀儡换成黏土傀儡。1.0.12 搭配 Tectonic 时有[查找结构超时](https://github.com/Faboslav/it-takes-a-pillage/issues/34)的报告。1.0.13 优化了地形检查，存在[同名文件](https://github.com/Faboslav/it-takes-a-pillage/issues/38)，锁定 `Oha8grb6`。本包 FTA 下的耗时待测。 |
| Tiny Skeletons 21.1.0、[Stormie’s Spiders 3.3.3](https://modrinth.com/mod/3dsI6Hle/version/IIHKr914) | 分别增加幼年骷髅和蜘蛛沿墙、天花板行走的能力。[幼年骷髅生成崩溃](https://github.com/Fuzss/tiny-skeletons/issues/12)涉及 Fabric 1.20.1 和 Patched 3.2.3。蜘蛛 3.3.3 修正击退过弱，[多蜘蛛掉帧](https://github.com/demistorm/Stormies-Spiders/issues/16)还需在本包实测。 |
| SlimyBoyos 14.0.2、Dolphin Fix 1.1.1 | 史莱姆能拾取一件物品，死亡时掉回。两端都装，避免[只装客户端连接不同配装的协议问题](https://github.com/jaredlll08/SlimyBoyos/issues/18)。海豚保护在服务端执行，客户端也安装，供单人内置服使用。根据同维度内玩家与海豚的距离阻止溺水伤害，不防离水干涸，不强制加载区块。[上游问题页](https://github.com/TazgirI/dolphin-fix/issues)未见该版阻断报告。 |
| [quick pack 1.5.2](https://modrinth.com/mod/pSISfJ4O/version/39DAGpRf) | 优化 ZIP 格式的数据包和资源包读取，不替代 Packed Packs 的预设切换。字形查找和本包的[字体缓存同步](tools/wanzi_compat/src/main/resources/coremods/font_reload.js)修改的是不同方法。[1.3.3 重进世界崩溃](https://github.com/DrexHD/quick-pack/issues/10)涉及 Separated Leaves 2.6.1；[字体冲突](https://github.com/DrexHD/quick-pack/issues/19)涉及 Fontrast，两者均未装。MixinExtras 要求 ≥ 0.5.0，复用内嵌的 0.5.5。 |

**仅客户端**：

- [Just Enough Breeding 3.3.1](https://modrinth.com/mod/9Pk89J3g/version/tnIqG3cu) 复用 REI，不另装 JEI。实测进世界正常，未复现 [3.0.0 的读档问题](https://github.com/Christofmeg/JustEnoughBreeding/issues/60)。三种预设及切回默认后均有 41 条繁殖、11 条驯服配方。上游标注不支持专服，2.0.0 曾有[专服加载客户端类崩溃](https://github.com/Christofmeg/JustEnoughBreeding/issues/34)的反馈。3.3.1 仍仅装客户端，联机时用[本地动物资料](#rei-配方覆盖)补回查询。
- [Fast IP Ping 1.0.13](https://modrinth.com/mod/9mtu0sUO/version/vf74cTxe) 只跳过服务器列表中数字 IP 的反向域名查询，不改善游玩延迟。按[端别反馈](https://github.com/Fallen-Breath/fast-ip-ping/issues/11)和 JAR 核对，专服不装。
- [CreateBetterFPS 1.1.5](https://modrinth.com/mod/lMYIHZNH/version/dxmPYimo) 优化光影下的机械动力渲染。要求 Sodium ≥ 0.6.9，可选 Iris ≥ 1.8.8。沿用 Create 6.0.10、Sodium 0.8.13 和 Iris 1.8.14-beta.1。开启 Complementary Unbound 后采脂和捕鱼两段思索均可播放，未测帧率增益。不要单独升到 [1.1.6](https://modrinth.com/mod/lMYIHZNH/version/Ky9tEdcm)，它要求 Sodium ≥ 0.8.14-beta.1；反过来，1.1.5 搭配 Sodium 0.8.14 有[播放思索崩溃](https://github.com/MoePus/CreateBetterFPS/issues/22)的报告。
- [Ixeris 4.7.1](https://modrinth.com/mod/p8RJPJIC/version/Nj3Fk2Ev) 把事件轮询与渲染分到不同线程。Windows 还支持批量读取鼠标输入，不替代 Mouse Tweaks 的物品搬运或 Controlling 的按键搜索。4.6.0 的 [LWJGL 3.3.3 启动错误](https://github.com/decce6/Ixeris/issues/132)在 4.6.1 修复。[缩放窗口崩溃](https://github.com/decce6/Ixeris/issues/161)的报告涉及 Veil 4.5.2，另有人反馈 4.5.3 也受影响。本包用 Sable 内嵌的 Veil 4.3.2。Linux 单人副本连续放大、缩小窗口，没有复现该崩溃。Windows 的原始输入路径未测。
- [Substrate 4.2](https://modrinth.com/mod/zNuzb72d/version/PkyirE1X) 只剔除世界底层和下界顶层不可见的方块面，与 Liubai 的实体剔除不同。项目页要求 Sodium；JAR 将依赖表拼成了 `dependancies`，不能只看加载器是否报错。用现有 0.8.13 读档成功。4.2 修复了 [NeoForge 文件损坏](https://github.com/vesmaybevesper/substrate/issues/14)和[重进世界崩溃](https://github.com/vesmaybevesper/substrate/issues/15)。[从下界顶层进门时基岩缺面](https://github.com/vesmaybevesper/substrate/issues/10)仍待验证。
- [Gnetum 3.3.7](https://modrinth.com/mod/7MoE34WK/version/3WifnKNy) 把 HUD 分成多帧绘制，不替代 FPS Reducer 的后台限帧，也不需要 ImmediatelyFast。3.3.7 修复了解析配置时可能崩溃的问题。有人报告 [No Man’s Land 的 Friend Moon 对话变慢](https://github.com/decce6/Gnetum/issues/124)，未注明版本，待实测。Substrate 和 Gnetum 的帧率收益均未测。
- [Raise Sound Limit Simplified 1.1.18](https://modrinth.com/mod/SKW62Pht/version/GuMYbmfF) 提高可同时播放的声源数量上限，不模拟声音传播，不替代音乐切换键。1.1.17 修过声音重载的线程问题，1.1.18 改用弱引用，处理[切换世界后旧世界未释放](https://github.com/RelativityMC/raise-sound-limit-simplified/issues/38)的问题。NeoForge 1.21.1 有[关窗崩溃](https://github.com/RelativityMC/raise-sound-limit-simplified/issues/29)和[主菜单没有背景音乐](https://github.com/RelativityMC/raise-sound-limit-simplified/issues/33)的报告。另有 [1.21.10 主菜单多曲叠播的报告](https://github.com/RelativityMC/raise-sound-limit-simplified/issues/20)。本包在 1.21.1 冷启动时也复现了[音乐叠播](#主菜单音乐)，保留声源上限和 `Y` 切歌，只修正音乐的启动和取消时机。

**外置前置**：按端别递归核对 JAR 声明和实际加载版本。客户端检查 174 个不同的内嵌 JAR、769 条必需关系，专服 155 个、584 条。按声明方、依赖和版本范围去重，未发现需要补装的库。

- 哥布林商人要求 Framework ≥ 0.9.4，新增 0.13.11；[旧服启动问题](https://github.com/MrCrayfish/Framework/issues/49)涉及 Forge 47.4。猎人要求 NeoForge ≥ 21.1.217、Bagus Lib ≥ 1.21.1-13.0.1，使用 21.1.268 和 [13.27.0](https://modrinth.com/mod/95nSN4Rd/version/VPif9tbA)。未复现 [13.7.1 读档崩溃](https://github.com/baguchi/BagusLib/issues/16)。Save My Shit Network 1.4.5 提示找不到 `TierHelper`，新版库已无此类，未阻止启动。两个新库都不依赖其他外置库。
- 永恒下界和幼年骷髅分别要求 Puzzles Lib ≥ 21.1.27 和 ≥ 21.1.8。合并现有要求后下限为 21.1.27，沿用 21.1.66，包含 21.1.65 的[抢夺加成重复触发修复](https://github.com/Fuzss/puzzles-lib/issues/210)。灾厄围城要求 Resourceful Lib ≥ 3.0.12，现有 3.0.12 满足全部要求，YACL 可选。[服务端崩溃反馈](https://github.com/Team-Resourceful/ResourcefulLib/issues/39)针对 2.1.29。

</details>

**厨房、农业和战利品等 18 项装双端。** 3 个资源包组成可选的 [SPBR 预设](#按键和画面)。

**双端已移除取消收藏的 [Overweight Farming 2.2.0](https://modrinth.com/mod/bCxmmxKN/version/9w8TG5JN) 和两条补译。** 其余模组和内嵌库都不依赖它。单人副本读档时，旧配方被忽略，巨型苹果方块和方块实体无法加载。请[先收获再试开](#升级旧客户端)。

**取消收藏后，双端已移除 [Nimbu’s Scabbards 1.6.1](https://modrinth.com/mod/Gk7CYFzA/version/ykxfWQuL)。** 其余模组和内嵌库均不依赖它，无需新增外置库。同步移除了「拔剑/收剑」按键和 7 条补译。1.6.1 把武器保存在 `scabbards:stored_item` 组件里。旧档里的剑鞘、腰挂剑鞘和武器套消失时，里面的武器也会丢失。

从 `20261217-b80e8e4` 升级时，另需移出 A Man With Plushies、Piggyback、RPG Prefab Houses、Untitled Duck Mod、Duck Armor 和 Kaleidoscope Colombia。其余模组均未将这 6 项列为必需前置。构建和安装都读取[锁定清单](pack.lock.json)，在启动器里取消收藏不会自动更新清单。

| 已加入双端 | 实测与取舍 |
| --- | --- |
| [Ecologics 2.3.12](https://modrinth.com/mod/NCKpPR0Z/version/2aCTaWD7) | 增加枫树和沙漠遗迹。会移除平原的原版树木生成项，以及繁茂洞穴的藤蔓和扎根杜鹃树生成项。上游已修正 [2.3.10 启动崩溃](https://github.com/samedifferent/Ecologics/issues/191)，本包与 No Man’s Land 1.6.5 同启成功。待查 FTA 和 Better Lush Caves 下的植被分布。 |
| [Universal Bone Meal 21.1.0](https://modrinth.com/mod/66VIiT1y/version/5g9aZDW0) | 模拟生存玩家给地狱疣施肥，能催熟。发射器朝矢车菊发射三次，花从 1 株增至 4 株。两种用法的骨粉分别从 16、2、1 减至 15、1、0，未复现 [Fabric 1.21.1 发射器扣两份](https://github.com/Fuzss/universal-bone-meal/issues/11)的报告。 |
| [森罗玩偶 1.4.2](https://modrinth.com/mod/vQLjjxNs/version/iRKxsLXR) 和 [玩偶工坊 1.0.5](https://modrinth.com/mod/a0N5leR0/version/t7QGFnLx) | 新增抽奖和玩家皮肤玩偶。针对 [1.3.1 占用头饰槽的报告](https://github.com/KaleidoscopeMods/KaleidoscopeDoll/issues/21)，实测 Curios 9.6.1 的头饰校验接受工程师护目镜和玩家玩偶，拒绝石头。工坊的两份皮肤模型有文件名警告，待查实际显示。 |
| [女仆餐厅 0.5.6](https://modrinth.com/mod/RTiyYo0U/version/y59EIwK8) | 不装森罗厨房也能加载。0.5.6 修复了委托中的菜品失效导致读档失败的问题。曾有 [1.21.1 女仆用汤锅煮粽子崩溃](https://github.com/MasterMarisa/MaidRestaurant/issues/19)的报告，需另测点餐、上菜和重连。 |

<details>
<summary>厨房、农业和战利品的修复范围与前置核对</summary>

制作[森罗系列的 15 幅挂画](overrides/server/kubejs/server_scripts/recipe_conflicts.js)时，用原版画搭配原来的染料，摆法不变。换成物品展示框则给展示框染色。隔离专服逐幅核对了两种产物。另按每种原料的首个可选物品测试，含这 15 幅画在内的 651 组材料都只匹配一个配方。其他原料组合、自动化产量和多人同步待[联测](#首测清单)。

| 已加入的模组 | 随包修复和待验证的内容 |
| --- | --- |
| [森罗厨房 1.7.0](https://modrinth.com/mod/v17FatAc/version/COtTVhOl) | `carryon:block_blacklist` 和 `kaleidoscope_cookery:cookery_mod_items` 都引用了 9 件未注册的 Quark 联动家具。只把缺失项改为可选后，厨房物品标签能加载 219 项。1.7.0 修复了自动石磨复制物品的问题，仍有[多人煎锅画面不同步的报告](https://github.com/KaleidoscopeMods/KaleidoscopeCookery/issues/244)。 |
| [森罗物语：末地 1.1.4](https://modrinth.com/mod/8GKUHBM6/version/AtG3nlLO) | `c:cooked_eggs` 中缺失的煎蛋和水煮蛋改为可选，实测保留 1 项。补齐末影龙茶原先缺失的 80 个方块状态。杯数、茶量和朝向的实际外观待查。 |
| [森罗物语：幽匿 1.5.1](https://modrinth.com/mod/ymmPNml2/version/Dnj9R7JA) 和 [Kaleidoscope Contraption 1.0.4](https://modrinth.com/mod/JCCAvv9N/version/6ugJY3s7) | 修复幽匿蛋糕吃到 `bites=4` 时缺失的模型。实测[新按键](#按键和画面)已生效，给女仆载具、检视和配方查询保留 `V`、`I`、`R`。移动厨房还需测试装配、拆卸和加热。 |
| [Fair Chopping Board 1.0.0](https://modrinth.com/mod/Evdx2Me1/version/hwCutpbN) | NeoForge 版覆盖厨房 16 个砧板配方。单人确认生、熟鳕鱼都用了附属配方，切一条熟鱼从只给 3 根骨头变成另给 5 片刺身。先核对产量和自动切菜收益。 |
| [花香四溢 1.0.0](https://www.curseforge.com/minecraft/mc-mods/kaleidoscope-flora/files/9946943) | 修正花茶手册的 4 个无效图标，改用小花和高花两条生鲜花饼配方。 |
| [Kaleidoscope: Drunk 3.2.0](https://www.curseforge.com/minecraft/mc-mods/kaleidoscope-drunk/files/10267363) | 醉酒只需酒馆。已补中文。醉倒与救援待[联测](#首测清单)。 |
| [Kaleidoscope Compat 2.10.0](https://modrinth.com/mod/Xm1eP54z/version/wZmJLRBT) | 按联动模组的安装情况[跳过缺少原料的 58 条配方](overrides/server/kubejs/server_scripts/kaleidoscope_compat.js)，并停用与机械动力重复的两条烤面包配方。另有 12 条配方使用未安装模组的配方类型。对照原包和隔离服日志，游戏已按 `unknown type` 跳过这 12 条，服务端正常启动。两份镰刀标签均为合法的空列表，构建时直接校验，不再生成过滤包。 |
| [森罗物语：下界 1.1.4 beta](https://modrinth.com/mod/O4YuhMsI/version/Xk6e2JID) | 修正肉类标签和镀金烤肉配方。给[空的面粉标签](overrides/server/kubejs/data/c/tags/item/flour.json)补上 `#c:flours/wheat`，麻婆豆腐、火腿优格和诡异蛋糕都能用森罗厨房的面粉。诡异果汁未注册，停用对应压榨配方。烈焰人和疣猪兽按攻击者主手的抢夺等级计算额外掉落，移除重复的下界疣奖励。待查下界植被和回到死亡点的食物。 |
| [森罗厨房：国味 1.2.2](https://modrinth.com/mod/cuIIkdlx/version/eqC0fLw1) | 实测 `doll_0` 至 `doll_5` 都没有注册物品或方块。给 6 张掉落表加上物品存在条件，保留其他掉落。 |
| [Nether Exotics 1.3.1](https://www.curseforge.com/minecraft/mc-mods/nethers-exoticism/files/9459003) | 修正 `kiwano_sapling` 命名空间，实测掉落原幼苗。1 块嘉宝果原木做 4 块木板，横排 2 块做 8 根树枝。两种新木板沿用通用木棍配方。 |
| [Better Loot Zibura 2.2.4](https://modrinth.com/mod/XdmLK51k/version/9tenXnid) | 修复女仆奖励冲突，恢复被空文件覆盖的资源，避免哨塔和林地府邸重复发奖。只对 58 种没有耐久的物品取消继承的耐久随机值。异常退出和真人联机仍有[开箱风险](#已装但有风险)。 |

**前置核对**覆盖平台文件、双端 JAR 和内嵌库。部分附属没有公开问题页或完整发行说明，结论限于上述版本和测试范围。

- 骨粉要求 Puzzles Lib ≥ 21.1.7，合并后需 ≥ 21.1.9，现有 [21.1.66](https://modrinth.com/mod/QAGBst4M/version/kmN5PWk9) 含 21.1.65 的附魔掉落回调修复。玩偶工坊要求 GeckoLib ≥ 4.7，合并后需 ≥ 4.9.1，现用 4.9.6。餐厅复用车万女仆 1.5.4，厨房为可选联动。
- 花香四溢把厨房下限提高到 1.7.0。幽匿简介写 ≥ 1.4.1，JAR 要求 ≥ 1.5.0。酒馆 1.2.0 满足 `[1.2.0,1.3)`，Kaleidoscope Lib 1.4.0 满足 ≥ 1.3.0。公平砧板选 NeoForge JAR，无需另装 Fabric 版厨房。移动厨房复用 Create 6.0.10，合并范围 `[6.0.10,6.1.0)`，实际加载 Flywheel 1.0.6 和 Ponder 1.0.82。
- Better Loot Zibura 2.2.4 的 JAR 将 Polymorph 标为可选。双端均未安装，单人和专服都能加载。配方查看沿用 REI。

</details>

**结构与群系**。双端移除 Epic Structures: Villages 独立版、它的模板修正脚本和 Hexalia，保留独立的 Epic Structures: Igloo。铁路沿用原版 5 种村庄和 Moog’s Missing Villages 的 3 种村庄[标签](overrides/server/kubejs/data/minecraft/tags/worldgen/structure/village.json)。新增四项在 1.21.1、NeoForge 21.1.268 的单人副本和专服中共同加载，未发现缺少的必需外置前置。

| 双端模组 | 验证结果与待测项 |
| --- | --- |
| [AdoraBuild 2.11.0](https://modrinth.com/mod/rYlnn25U/version/l7GS6bZj) | 文件名带 1.21.3，JAR 声明支持 1.21 至 1.21.3。含 107 种结构，出生区已生成小型橡木屋。待查临水地基和建筑相交。 |
| [Villages & Pillages 2.0.1](https://modrinth.com/mod/klXONLDA/version/GfHsyvpo) | 女巫村有独立的生成规则，未纳入铁路避让标签。[与 YUNG’s API 5.1.7 一起启动崩溃](https://github.com/Faboslav/villages-and-pillages/issues/7)的报告涉及 1.0.3，本版未复现。待查沼泽女巫村与铁路交叉。 |
| [Towers of the Wild Modded 1.1.6](https://modrinth.com/mod/54eqfZSC/version/ptcTaPb3) | 保留塔顶传送石（`waystones=true`）和额外维度的高塔。新增群系来自未安装的 Terralith 和 Biomes O’ Plenty。五项高塔进度均使用 `structures` 指定各自的塔型，[构建时核对](tools/build_release.py)实际触发条件。[Reworked](https://modrinth.com/project/iqOgCgNa/version/ZX6y4Poc) 的七类塔与之重复生成，不叠装。 |

**客户端画面**。[Chloride 2.0.3](https://modrinth.com/mod/yD9qW65f/version/eQJPqx5j) 要求 NeoForge ≥ 21.1.170、Sodium ≥ 0.8.12，并与 Sodium Extra 互斥。保留满足 Iris 要求的 Sodium 0.8.13，移除 Sodium Extra。[光影卡死报告](https://github.com/SrRapero720/chloride/issues/199)涉及 26.3 Fabric 和 Chloride 2.0.2，作者标记 2.0.3 已修复。当前客户端实测通过[光影与远景切换](#按键和画面)。

**幼崽、箭和凋零**。以下实测使用单人存档副本和隔离专服。[联测方法](#首测清单)

| 安装位置 | 模组 | 验证结果与取舍 |
| --- | --- | --- |
| 双端 | [Punchy! x Tiny Takeover 2.0.5](https://modrinth.com/mod/FDqBVN2B/version/moAJiiEi) | 保留 Punchy! 3.2c 的手部动画。单人和隔离服都能抱起、放下同一只幼牛，退出后没有残留携带标记。发行说明列出 `K` 和 `Y`，本次客户端未发现对应的新按键注册。 |
| 仅客户端 | [Arrow In The Knee 1.3.0](https://modrinth.com/mod/A0W9tMly/version/itkY0LgU) | 绘制扎在生物身上的箭。上游修正[大型生物上的箭大小](https://github.com/RazorPlay01/AITK/issues/8)，增加 [2D Projectiles 兼容](https://github.com/RazorPlay01/AITK/issues/9)。本包飞行中的箭仍用 Itemed arrows，光影下的外观和联机显示待测。 |
| 双端 | [Wither’s Wrath 1.17.1](https://modrinth.com/mod/qqIrLnDt/version/frzQvaZN) | 凋零的基础生命值为 600，保留多人缩放和阶段变化。上游已修复[凋零飞得过高](https://github.com/ImHer0/witherswrath/issues/33)和[战斗音乐范围](https://github.com/ImHer0/witherswrath/issues/14)问题。整合包另调整了地形、天气和战后清理。 |

**凋零的多人规则**。[构建脚本](tools/withers_wrath.py)让首次启用的世界默认关闭额外地形破坏和天气干预。部分额外爆炸和齐射也随之关闭，原版攻击仍可能损坏建筑。战斗不再临时改写全服游戏规则，收尾只清理带对应标记的召唤物和投射物。更换上游版本前需复核函数和[翻译映射](tools/wither_text.py)。

出场动画不再清扫地上物品。重复召唤会退还材料，[掉落脚本](overrides/server/kubejs/startup_scripts/wither_drops.js)只拦截多余凋零自身掉落的下界之星。击杀奖励跟随本次掉落的星，按实体编号关联动画。战场区块重新加载后，动画和没发完的经验从保存的进度继续。转阶段只解除本场标记的漂浮效果，清理小火球和停止唱片音效时分别按投射物标记和战斗曲目筛选。

**以下 6 项不在当前收藏中，暂不安装。**

- [Better Client 1.12.2](https://modrinth.com/mod/uWsLN21d/version/lod59XSS) 与 Scribble 都覆盖书本编辑页的 `onClose`。实机日志显示 Scribble 的关闭方法被跳过，移出 Better Client 后警告消失。关闭保存确认选项也不能解除方法覆盖。待能单独禁用该改动或上游修复，再检查未保存提示、滚轮翻页、重新打开草稿和个人按键。尚未证实会丢稿。
- [Trailier Tales 1.2](https://modrinth.com/mod/9xTQM0ci/version/N7r6mIBZ) 和 [ItemSwapper 0.10.1](https://modrinth.com/mod/RPOSBQgq/version/YjWfYbvE) 的 1.21.1 文件分别适用 Fabric／Quilt 和 Fabric，都要求 Fabric API。等待对应的原生 NeoForge 版，再核对 [FrozenLib 硬依赖](https://github.com/FrozenBlock/TrailierTales/issues/24)和 [ItemSwapper 移植进展](https://github.com/tr7zw/ItemSwapper/issues/25)。

**回放组件暂缓。** [ReForgedPlay 0.3](https://www.curseforge.com/minecraft/mc-mods/reforgedplay-mod/files/6942967) 的 SHA-256 与[社区扫描报告](https://github.com/Valeriy-Viht/sable-replay-compat/issues/2)一致。[另一条反馈](https://github.com/Milasand/Aeronautics-Replay/issues/4)引用同一份报告。两条均已关闭，告警未经独立证实。此次只核对文件和声明，未运行回放组件。

[Sable Replay Compat 1.0.0](https://modrinth.com/mod/n5DHyhc5/version/8BohHA51) 要求双端安装和 Sable ≥ 1.0，现有 2.0.6 满足要求。它在录制时改变载具快照的传输方式。[Aeronautics Replay 1.0.4](https://modrinth.com/mod/KD2QrWTM/version/tTmUhGBg) 只装客户端，还处理回放镜头和[拖动时间轴后绳索停住](https://github.com/Milasand/Aeronautics-Replay/issues/2)的问题。两者都处理快照，同时录制有重复写入的风险，尚未实测。待录制端可信性核实后，优先单独测试后者。

按平台和项目编号核对，Ponderer 和硬前置 Ponderer Lib 分开计数。两者在启动器里共用一个资源编号，可能合并显示，甚至[互相提示更新](#模组更新核查)。REI 的客户端补丁按原项目核对，自制的 `wanzi-compat` 无对应收藏。

按两端实际加载的版本递归核对 NeoForge 依赖声明，未发现缺失的硬前置。两款指南针、Sussy Sniffers 和客户端 Iris 都把 Minecraft 版本范围写为 `[1.21,1.21.1)`，未包含 1.21.1。当前 NeoForge 21.1.268 实际能加载这些模组，升级加载器时需复测。

**双端移除 [Relics 0.12.14](https://modrinth.com/mod/OCJRPujW/version/S9OA78Jl)。** 测试时反馈饰品上的光圈和放大镜动画持续显示，影响查看物品。没有其他模组硬依赖 Relics，已清理两项按键和 37 条补译。[旧档升级注意事项](#升级旧客户端)

**双端加入餐具、两项饮食模组和热带鱼喂猫。** 饱了也可以继续吃，受伤后能靠补餐加快恢复。要拿到 [Spice of Life 的加心奖励](#后室战利品)，需要找到食材、做出并尝过不同的食物。保留原有奖励门槛，不加冷却，也不限制换菜。

**移除苹果皮 3.0.9 和手持预览脚本。** 测试时收到反馈，拿起不同食物都像能补满饱和度。其余模组没有硬依赖苹果皮，已从双端和收藏中移除。三格食物槽仍由 Renourished Delight 显示。吃完后的一排食物图标表示加成剩余时间，即使饱和度低也可能显示满排。

| 模组 | 玩法与实测 |
| --- | --- |
| [Dinnerware 1.1.1](https://modrinth.com/mod/TcN3MJnS/version/1HRYDNfL) | 可以用餐盘和托盘摆桌，88 条合成配方未见与现有配方的用料和摆法完全相同。空手右键吃盘里的食物也计入饮食进度，见[餐盘补丁](#联机和玩法)。 |
| [Renourished Delight 3.5.0](https://modrinth.com/mod/YDWv8k6N/version/1AMOT1tb) | 原版饥饿条换成食物槽，最多同时保留三种食物的临时加成。再吃同一种会续时，第四种换掉剩余时间最短的那种。受伤时吃下无有害效果的食物，若三格的剩余时间都至少有 95%，就会触发滋养。 |
| [EternalAppetite 1.3.1](https://modrinth.com/mod/Rr1xVfYy/version/DrpbbPsH) | 吃饱后仍能进食，溢出的饥饿值按 50% 转为饱和度，上限为 20。作者称已修复[自动喂食后饱和度不同步](https://github.com/pumpkin1zz/EternalAppetite/issues/1)，本包[单人实测](#联机和玩法)能即时同步。 |
| [Cats Love Tropical Fish too 1.0-26.3](https://modrinth.com/mod/CCxEANnR/version/AQ8oTZWh) | 给猫和豹猫的食物标签追加热带鱼。隔离专服里，模拟玩家喂驯服的猫和豹猫时，热带鱼、鳕鱼、鲑鱼和锦鲤各扣 1 条，动物进入繁殖状态，河豚没有消耗。联机客户端可选，单人需要本地加载。 |

**森罗厨房的[摆盘菜](#摆盘进食)**可以空手右键吃。第一口会记入食物槽，继续吃同一道菜只会刷新这一格的时间。收空盘不会续时。

**普通难度下的回血对照。** 隔离专服的模拟玩家吃过苹果、面包和胡萝卜，满饥饿、三格都新鲜，生命值设为 10/24 并重置受伤计时。从进食完成起计 120 个游戏刻（正常速度 6 秒），不补吃恢复到 11 点，手持或从盘里补吃苹果都恢复到 13 点。单独移除 EternalAppetite 后，仍能在饱时补吃，回血结果相同。另用饱和度为 5 的玩家吃苹果，装它时升到 9.4，移除后升到 7.4。这个组合里，Renourished Delight 接管自然回血，加速来自滋养。

**临时加成和尝新奖励可以叠加。** 模拟玩家从盘中再吃烤土豆和牛排，累计吃过 5 种食物，生命上限达到 32 点。再吃牛排仍记 5 种，清空三格临时加成后上限为 24 点。具体临时加成随食物变化。

四项中仅 Renourished Delight 有外置硬前置。合并现有要求后，双端复用 Architectury 13.0.12（共同范围 `[13.0.11,14)`）和 Cloth Config 15.0.166（≥ 15.0.140），无需补库。[创造栏崩溃](https://github.com/architectury/architectury-api/issues/740)和 [NeoForge 端别问题](https://github.com/shedaniel/cloth-config/issues/338)均未指明本包所用的库版本。热带鱼喂猫未找到独立的公开问题页。

**[拴绳和疾跑](pack.lock.json)** 均使用 Minecraft 1.21.1 的 NeoForge 版，无额外硬前置。拴绳模组的平台许可与 JAR 内声明有差异，安装时从原站下载。

| 模组与端别 | 实测和取舍 |
| --- | --- |
| [LeadPhysics Reforged 1.0.0](https://modrinth.com/mod/NLHMBSBK/version/8IYU9JM7) 仅客户端 | 只改拴绳显示，不影响攀爬绳。关闭光影后，牛和栅栏之间的三维拴绳自然下垂。原版项目在其他游戏版本有过[绳段间出现缝隙](https://github.com/manukq/LeadPhysics/issues/1)的反馈，未找到移植版的独立问题页。 |
| [Sprintify 1.0.0](https://modrinth.com/mod/GcBI14mD/version/tdzblL48) 双端 | 默认会让疾跑速度翻倍，整合包将加速上限降至 25%。单人和隔离联机用脚本持续设置疾跑，100 刻后速度属性从原版疾跑的 0.13 增至 0.1625，迈步高度从 0.6 升至 1.2 格。停跑和满速断线重连后均恢复为 0.10 和 0.6 格。专服的 I'm Fast 只放宽移动限制。上游[提高跳跃高度](https://github.com/mrqx0195/Sprintify/issues/2)是功能建议。 |
| [Artisan Pottery 1.1.0](https://modrinth.com/mod/xG5cjXqe/version/tQAEnCYW) 不采用 | 已取消收藏。卷轴模型角度和父模型有误，一款陶罐缺贴图。副本验证了卷轴和该款陶罐的修正，其他款式未验证。正式包未加入模组或修正文件。 |

**已移除 [Subterranean Wilderness Revival 1.0.5](https://modrinth.com/mod/wNDKEeyO/version/eHW26PXn)**。取消收藏后，双端移除了该模组及 28 份配方和掉落修正。其余模组不依赖它，保留 FTA 和 Better Lush Caves。隔离服卸载后重存旧档副本，抽查的 49 个区块中，8,104 格该模组的方块变成空气，包括 79 格矿石。请按[旧实例升级说明](#升级旧客户端)保留原档。

**[I'm Fast 1.0.3](https://modrinth.com/mod/PaUMOeP0/version/FWI4gJ6y) 仅装专服。** 丸子星已启用。它会放宽所有玩家和载具的移动速度及位置偏差限制，无法解决网络拥堵。NeoForge 版要求 Minecraft `[1.21.1,1.22)` 和 NeoForge `[21,)`，无需额外前置。上游已修复[旧版与 Sable 同用时部分飞行载具引发的卡顿](https://github.com/Gabriel-Hiss/Im-Fast/issues/28)。本包与 Sable 2.0.6 同装时，隔离服提示缺少 `imfast.refmap.json`，仍能启动并保存全部维度。划船回弹是否改善待[对照测试](#首测清单)。

**移除星野牧歌（Starfield Pastoral 0.7.1）**。玩家反馈后室开箱时这套物品过于集中，种类繁杂，美术风格也不合偏好。该系列在配装和收藏中只有一个项目，已从两端和收藏移出。没有其他模组硬依赖它，也没有需要一并移除的专属前置。

隔离服读取了 Extractrooms 2.3.0 的随机池。移除前，星野牧歌占 9,514 种候选物品中的 2,896 种、1,585 种候选方块中的 252 种。单独移除模组后仍有 6,618 种物品和 1,333 种方块可抽。候选种类占比无法直接推算开箱概率。[四条联动配方](#启动日志)已改用现有材料。

<a id="后室战利品"></a>**后室战利品**。两类箱柜共有 151 种特色物品，来自 15 个已安装且已分组收藏的模组。抽屉柜有 57 种独有物品，普通箱有 66 种。两边都能找到的 [28 种收藏品](overrides/server/kubejs/data/wanzi/tags/item/backrooms_keepsakes.json)包括风筝、钢琴、红色围巾和青蛙夜灯，每个箱柜最多出 1 件收藏品。

| 箱柜 | 每次总组数 | 单件物品 | 成组物品 | 抽取收藏品的概率 |
| --- | --- | --- | --- | --- |
| 抽屉柜 | 3～6 | 35 种，包括[绷带、种子袋、风速计等](overrides/server/kubejs/data/wanzi/tags/item/backrooms_drawer.json) | [22 种园艺小物](overrides/server/kubejs/data/wanzi/tags/item/backrooms_garden.json)，如薰衣草、玫瑰藤蔓、贝壳，每组 2～4 个 | 65% |
| 普通箱 | 7～15 | 38 种，包括[蚌肉浓汤、蓝色沙发、吧台等](overrides/server/kubejs/data/wanzi/tags/item/backrooms_pantry.json) | [28 种建材](overrides/server/kubejs/data/wanzi/tags/item/backrooms_materials.json)，如纸墙、竹席、边框玻璃，每组 4～8 块 | 80% |

**找出口**。计时模式下，玩家本轮还没获发过时序指南针且身上没有时，第一个新箱柜必出一枚。生成后即算发过，即使没拿走。错过或丢失后，每个新箱柜的补发概率从 20% 提高到 60%。随身带着就不会重复发放。已经生成过战利品的箱柜不会刷新。

**抽取顺序**。[两份箱柜规则](overrides/server/kubejs/data/extractrooms/extractrooms_loot_pool/)先抽指南针、杏仁水（10%）和防化服（5%）。次数足够时，抽屉柜抽 1 件单件物品，普通箱抽 3 件。再按上表抽收藏品，随后各有 65% 和 75% 的机会多抽 1 件单件物品。剩余次数按 4∶3∶3 的权重从 [24 种基础补给](overrides/server/kubejs/data/extractrooms/tags/item/chest_whitelist.json)、单件物品和成组物品中抽取。同一箱柜内物品不重复。

**进度限制**。[开箱脚本](overrides/server/kubejs/startup_scripts/backrooms_loot.js)只在后室填充箱柜时过滤[清单](overrides/server/kubejs/data/wanzi/tags/item/backrooms_rewards.json)外的掉落和附魔物品。清单排除了需要女仆祭坛的棋盘和能还原成液态巧克力的巧克力棒。抹泥铲可熔成 1 粒铁粒，基础补给里已有铁粒。普通箱仍只有 8 种模组成品食物会计入饮食进度。Spice of Life 默认在吃过 5、10、15、20、25 种不同食物时增加生命上限。

**清单检查**。已核对五组特色物品，移出 Hexalia 的 8 项，抽屉柜和普通箱的独有物品没有交叉。两类箱柜的实际掉落分布待复测。

另用模拟玩家分别测试两类箱柜，首次均生成 1 枚指南针。合计漏拿后补发从 208/1,024 次增至 611/1,024 次，丢失后从 390/2,048 次增至 1,204/2,048 次。随身携带时测了 512 次，未参加本轮时测了 128 次，均未生成。真人联机开箱和出口指向待[联测](#首测清单)。

**海灵物语系列已移除。** 海灵物语的怪物不符合丸子星的休闲生活风格，同时移除配套结构 BOSA 和客户端指南。其余模组不需要 Fragmentum 和 MCG Core，两个前置一并移出。保留其他模组仍需的 GeckoLib、Kotlin for Forge 和独立版 YACL。六个已移除项目（含下述墓碑模组）均已从收藏和配装中移出。

**死亡掉落由 Quark 留存图腾收纳。** 玩家反馈 [YAGM 0.3.3](https://modrinth.com/mod/lkwjObIy/version/it0kRgpq) 保存物品不稳定，未确定触发条件。另有[消失诅咒物品被收纳](https://github.com/Octo-Studios/yagm/issues/27)的社区报告，未注明版本。已移除 YAGM，保留 PlayerRevive 和 Curios。[取物实测](#功能与资源重叠)

**客户端加装 Mouse Tweaks 2.26.1**，负责滚轮搬运和拖放，仍用 Quark 中键整理。Modrinth 和 CurseForge 的 NeoForge 文件内容一致，[此版修复了配置界面崩溃](https://modrinth.com/mod/aC3cM3Vq/version/9I21YYxf)，没有额外硬前置。[作者说明](https://github.com/YaLTeR/MouseTweaks/issues/199)高延迟下连续拖放可能回弹，遇到时可[只关闭右键增强](#升级旧客户端)。

**不装 Item Scroller。** Mouse Tweaks 和 Quark 已能满足滚轮搬运和背包整理需求。Modrinth 上标注 1.21.1 的 10 个版本都只支持 Fabric，CurseForge 的 0.24.50 也一样。不需要为它安装 MaLiLib。

<details>
<summary>Item Scroller 和 MaLiLib 的版本限制与社区反馈</summary>

[Item Scroller 0.24.60](https://modrinth.com/mod/JygyCSA4/version/BmE8Lr1a) 的客户端 JAR 要求 `malilib >=0.21.9-`。[MaLiLib 0.21.10](https://modrinth.com/mod/GcWjdA9I/version/C99LEy6r) 排除 Item Scroller ≤0.24.56，内嵌的网络模块 4.2.2 和资源加载模块 1.3.0 满足自身要求（分别为 ≥4.2.0 和任意版本）。两者的版本声明相容，但没有可直接用于 NeoForge 的组合。

社区报告过 [Item Scroller 0.24.50 排序时颠倒不祥之兆等级](https://github.com/maruohon/itemscroller/issues/112)和 [MaLiLib 在 1.21.1 上的叠加层被其他 HUD 遮挡](https://github.com/maruohon/malilib/issues/163)。Item Scroller 0.24.60 放宽了排序时的悬停要求，MaLiLib 0.21.10 更新了界面和工具。发行说明未明确这两项反馈是否已解决，本包未实测。

</details>

<details>
<summary>10 个双端模组、6 个客户端模组和 2 个前置。Copper Grates Bubble 不适用</summary>

**客户端用 Mouse Tweaks 搬运物品。** 动态视距、界面自动缩放和自动复活默认关闭。双端配装和启动结果见[模组更新核查](#模组更新核查)，待测组合见[首测清单](#首测清单)。

| 新增项目 | 端别 | 已核实的效果和风险 |
|---|---|---|
| [Create Aeronautics Discovery 2.4.0](https://modrinth.com/mod/MtpVp9HL/version/jhg0TABw) | 双端 | 增加飞越事件和航空结构。FTA 新世界能定位气球结构。作者已修复[螺旋桨残留](https://github.com/Corvinoo/CreateAeronauticsDiscovery/issues/14)和[飞越开关重启失效](https://github.com/Corvinoo/CreateAeronauticsDiscovery/issues/15)。同版本核心有[结构图右击物理结构时客户端冻结](https://github.com/Creators-of-Aeronautics/Simulated-Project/issues/1494)的报告，未指明需要此附属。 |
| [Recycle Leather 1.121.0](https://modrinth.com/mod/A7OneGH8/version/opPNevfi) | 双端，兼顾单人 | 1.21.1 的 6 条回收配方都已注册。四件皮甲、鞍和皮革马铠各可回收为一张皮革。[作者说明](https://modrinth.com/mod/recycle-leather)允许手动回收附魔、改名或带纹饰的装备，取出产物前请确认输入。 |
| [S&C Leather Armors 5.1.0](pack.lock.json)（CurseForge 文件 `9994895`） | 双端 | 22 条配方均已注册。用锻造模板、皮甲和锁链甲升级装备，与工作台回收用途不同。还会改变部分怪物的装备和闪避、防火效果。未查到独立的公开问题库，未核实完整更新说明。 |
| [Iris Search 1.9.0](https://modrinth.com/mod/bkAgg84v/version/uYPbTQFS) | 仅客户端 | 默认至少有 6 个包才显示列表搜索框。实测只放自带光影包时不显示，补到 6 个后输入 `comp` 只剩 Complementary，清空后恢复 6 个。[映射错误报告](https://github.com/SpacEagle17/IrisSearch/issues/20)涉及 26.3 Fabric。 |
| [Interactive Foliage 2.3.1](https://modrinth.com/mod/ba5MV2CF/version/GiF97NOl) | 仅客户端 | 植被会随实体经过而摆动。上游修复了 [Veil 动态缓冲下的编译问题](https://github.com/Kart0/mc2-interactivefoliage/issues/43)，新版恢复树叶的多级纹理，修正 Sodium 下的边缘裁切。远处闪烁和[树叶明暗不一致](https://github.com/Kart0/mc2-interactivefoliage/issues/27)待复测。按[授权](https://github.com/Kart0/mc2-interactivefoliage/blob/main/LICENSE)从官方渠道下载原件。 |

隔离客户端开启和关闭默认光影时均能显示草木，两种情况下 Veil 都报告 `foliage_legacy` 缺少 `CellBoundsMax`、`CellBoundsMin` 和 `CellCount`。早期同机测试在专服保存时超时，未确认与植被互动有关。修补[道路等待](#卡顿)后，隔离服和丸子星均成功保存全部维度。

**兼容性与取舍**。下表区分上游报告与本包实测。最后一项已不在收藏中。

| 项目 | 处理方式和剩余风险 |
|---|---|
| [Vercte's Satchels 1.2.0](https://modrinth.com/mod/k5D5FLQ4/version/NSJsKbgX)（双端） | 能切换快捷栏中的 6 格，不占胸甲栏。有人报告[留存图腾结算后挎包消失](https://github.com/vercte/satchels/issues/22)，未注明版本。另有 1.2.0 [首次从末地返回后丢物](https://github.com/vercte/satchels/issues/25)的报告。 |
| [Alterna 1.3.1](https://modrinth.com/mod/NcjLZpAb/version/C3U56dN9)（双端） | 滑翔功能与 Gliders 重叠。[副手三叉戟返回时覆盖主手物品](https://github.com/lycanlucy/alterna/issues/7)的报告未注明版本。在 1.3.1 复现。核对该版字节码，模组在调用 `addFreshEntity` 前记下快捷栏位置，[双端脚本](overrides/server/kubejs/startup_scripts/alterna_return.js)在实体加入世界时清除该位置，改为空位回收。满包时需腾出一格。 |
| [No Man’s Land 1.6.5](https://modrinth.com/mod/kjZCvAn6/version/qwkcwlmF)（双端） | 增加群系、树木、生物和食物。客户端导入 `.mrpack` 和服务端安装时都从 Modrinth 下载原版 JAR，发行包只带下载信息和数据修正。书架、果蔬箱和鱼类储存配方与 Quark、Crate Delight 部分重叠。 |
| [Illager Structures 0.1.3](https://www.curseforge.com/minecraft/mc-mods/illager-structures/files/9019750)（双端） | 新增 37 种结构，无额外硬前置。海盗船和Moog’s Ocean Structures 都会占用海域。有人报告[建筑与地形衔接不自然](https://github.com/DawnOfTimeMC/illagerstructures/issues/1)，未注明版本。隔离服实测缺少壁灯。新版限制修道院定位范围，保留自然生成。 |
| [Spawn 4.0.8](https://modrinth.com/mod/rex9wwpz/version/OgmUYgeL)（双端） | 新增 10 个群系。已修复蚁丘考古战利品表。该版修复了部分 Biolith 兼容问题，还允许海岸螃蟹的气泡携带小型 Create 机械和 Sable 子空间，待验证卸载区块、重连后物品和结构是否完整。 |
| [Dynamic Render Distance 1.4.0](https://modrinth.com/mod/iRY0NHSh/version/YYInEJZP)（仅客户端） | 沿用 Architectury 13.0.12，满足 `[13.0.11,14)`。启用后按帧率调节视距。新版重做设置界面，单人测试后配置仍为 `enabled=false`。新版许可证改为 All Rights Reserved，整合包只提供下载信息。新实例默认关闭，取消与 Punchy 冲突的 `F8` 绑定。远景和移动结构跨越视距时的显示待测。 |
| [Elytra Wind Brake 1.1.0](https://modrinth.com/mod/mdRxbZQw/version/U1ZyHda0)（双端） | 该版新增 NeoForge 1.21.1 支持，无额外硬前置。鞘翅飞行时按潜行键减速，创造模式还可按跳跃键爬升。未找到公开问题库，待与 Gliders 和现有飞行按键联测。 |
| [Auto GUI Scaler 1.1.3](https://modrinth.com/mod/fM4mOw7u/version/NJ4EPP5B)（仅客户端） | 1.21.1 NeoForge 有[加载期间最大化窗口崩溃](https://github.com/zendiik/gui-scaler/issues/10)的报告。新实例关闭自动缩放。隔离客户端多次重启后保留了原有的界面尺寸 2 和视距 4。 |
| [Scribble 1.5.1](https://modrinth.com/mod/yXAvIk0x/version/I0KbSlL9)（仅客户端） | 1.21.1 版最后更新于 2025 年 2 月。NeoForge 21.1.265 有[超过 25 页后丢失新写内容](https://github.com/chrrs/scribble/issues/139)的报告。本版通过编辑器逐页写入并重读 24、25、26 和 100 页中文书，重连后 100 页内容仍一致。 |
| [Cinematic Respawn 1.5.0](https://modrinth.com/mod/CFJWaa89/version/jrylbjTD)（仅客户端） | 替换死亡界面。新实例默认手动复活。未找到公开问题库。隔离服已验证重连后[从图腾取物](#功能与资源重叠)，手动救援和跨维度复活待测。 |
| [Copper Grates Bubble 2.1](https://modrinth.com/mod/NJiz0kE3/version/ikr1f0fE) | 1.21.1 只有 Fabric 发行文件，当前加载器不适用。 |

**数据修正与隔离服对照**

- No Man’s Land 的 `c:fishes` 保留四种原版鱼和 `billhook_bass`，缺失的 `cave_carp` 设为可选。当前只有该模组提供此标签，增加鱼类模组时要复查覆盖范围。苔藓块、藤蔓等三条制砖配方仍在。
- **蜂蜜苹果**。1.6.5 新增的选项 `honeyed_apple` 默认开启，和包内 [Create 注液配方](overrides/server/kubejs/data/create/recipe/filling/honeyed_apple.json)一起加载时，实测同一份原料对应两种产物。[双端规则](overrides/server/kubejs/data/nomansland/recipe/filling/honeyed_apple.json)只禁用 No Man’s Land 的注液配方，不改用户配置。单人和隔离专服都测得：苹果注入 250 mB 蜂蜜得到 Create 蜂蜜苹果，配蜂蜜瓶合成得到 No Man’s Land 蜂蜜苹果。后者的炼药锅配方也已注册。[上游问题](https://github.com/Monad-Modding/No-Mans-Land/issues/344)
- 隔离服读取实际堆肥映射，72 项中有 67 项的概率与原件一致。另 5 项引用未注册的蘑菇丛、梨馅饼和水果蛋糕等物品，加载时会报错。保留原表，避免清空其他来源的映射。`frienderman_gift` 的两项地图奖励提示缺少位置参数，实际赠礼待测。
- `/locate structure illagerstructures:monastery` 曾在计算 FTA 地形高度时触发 60 秒看门狗。从 [Wanzi Compat 1.1.0](tools/wanzi_compat/src/main/java/wanzi/compat/LocateRange.java) 起，只把直接定位修道院的搜索上限从 100 圈降到 4 圈。复测约 2 秒返回附近未找到，可换地点再查。帆船和冰山哨站分别用时 467 毫秒和 63 毫秒，气球定位也成功。四次查询后均能保存，退出码为 0。
- 另开新世界，直接加载帆船和冰山哨站所在的区块。两座建筑都已生成并保存，41 个箱子和木桶全部转为 Lootr 容器，模板中 16 处壁灯都变成了空气。37 个在用模板中有 18 个引用了 Amendments 的壁灯或吊旗。[Amendments 2.3.6](https://modrinth.com/mod/6iTJugQR/version/DrinyXMY) 要求双端安装 Moonlight ≥ 1.21.1-3.8.7，现行配装已移除 Moonlight，未为装饰方块重新引入。
- 浮动哨站的存档副本中，四周抽查的 110 列水面连续，8 处壁灯缺失。在木板和原木下试挂原版灯笼，保存后 8 处方块光照均为 15。其他模板有的灯上方是空气或上半砖，无法直接悬挂，未批量替换。海岸和山坡的地形衔接仍待[跑图](#首测清单)。
- Spawn 的[蚁丘考古表](overrides/server/kubejs/data/spawn/loot_table/archaeology/anthill.json)移除不存在的 `spawn:roly_poly`，保留其余 7 项及原权重。启动和重载不再报该表错误，重载后用 `/loot` 抽到黏土。Teal Lib 的通用 Mixin 在专服尝试加载客户端模型 `HierarchicalModel`，记录了错误，未阻止启动。

**递归核对前置**

- Discovery 的平台依赖表为空，JAR 要求 Create `[6.0.6,6.1.0)` 和 Aeronautics ≥ 1.2.1。合并现有约束后使用 Create 6.0.10（`[6.0.10,6.1.0)`）、Aeronautics 1.3.3、Sable 2.0.6（`[2.0.6,3.0)`）。实测加载内嵌 Simulated 1.3.3、Flywheel 1.0.6 和 Ponder 1.0.82，分别满足 `[1.3.3,1.4)`、`[1.0.6,2.0)` 和 ≥ 1.0.82。[同核心版本的物理运算耗时报告](https://github.com/ryanhcode/sable/issues/1716)和 [Ponder 贴图异常](https://github.com/Creators-of-Create/Ponder/issues/92)未归因于 Discovery。
- Iris Search 复用 Iris 1.8.14-beta.1，满足合并要求 ≥ 1.8.0。Iris 的平台依赖要求现有的 Sodium 0.8.13。Iris 的 JAR 将 Minecraft 范围写作 `[1.21,1.21.1)`，与平台标注有出入。[阴影缺失报告](https://github.com/IrisShaders/Iris/issues/3283)使用的是 Sodium 0.8.12。Satchels 和 Scribble 分别可选用已有的 Curios 和 Cloth Config。
- No Man’s Land 要求 Biolith ≥ 3.0.9，且内嵌 3.0.11。合并 Quark 和内嵌库的要求后为 `[3.0.14,3.1.0)`。隔离服加载 Quark 内嵌的 3.0.14、Mixed Litter 1.2.3（新版最低要求即 1.2.3，由 No Man’s Land 内嵌）和 Sable Companion 1.6.0。已有[反复切换世界后残留注册表引用](https://github.com/TerraformersMC/Biolith/issues/73)和[关闭牛外观改动后的哞菇异常](https://github.com/tazercopter/Mixed-Litter/issues/23)报告，前者还装有 C2ME。Mixed Litter 1.2.3 的发行说明列出哞菇修复，游戏内效果待复测。
- Spawn 要求双端 Teal Lib ≥ 1.3.teal，平台指定 [1.3.teal](https://modrinth.com/mod/rLJ1qF79/version/lZTBRemW)。两者均要求 Minecraft 1.21.1、NeoForge ≥ 21.1.234。现有 Sable 2.0.6 满足可选范围 `[2.0.3,3)`。Teal Lib 无其他硬前置，现行配装也未内嵌。1.3.teal 修复了[旧版并行生成时跨线程访问随机数](https://github.com/N1nn1/TealLib/issues/1)和等待区块造成的死锁。
- Dynamic Render Distance 可复用 [Architectury 13.0.12](https://modrinth.com/mod/lhGA9TYQ/version/xGfBrBzj)，合并范围为 `[13.0.11,14)`。[打开创造栏崩溃的报告](https://github.com/architectury/architectury-api/issues/740)涉及 NeoForge 1.21.1，未确认具体库版本。ImmersiveUI 0.3.3 要求 OctoLib ≥ 0.6.0.3，客户端保留 [OctoLib 0.6.3.3](https://modrinth.com/mod/RH2KUdKJ/version/aIleBDMN)，其要求的 Architectury ≥ 13.0.2 也已满足。专服已无模组需要 OctoLib。
- Interactive Foliage 要求 SWAY ≥ 1，采用仅客户端的 [SWAY API 2.5.0](https://modrinth.com/mod/Gj6Yce3v/version/aDDjgGP6)，无其他硬前置。2.4.3 与 Sodium 0.8.13-beta.2 有[甘蔗渲染崩溃报告](https://github.com/RazorPlay01/SWAY/issues/8)。[2.4.4 增加了空值检查](https://github.com/RazorPlay01/SWAY/commit/6a7bb678490f8005864c365c24e1dfa641710a8a)，2.5.0 随完整客户端进图成功，原场景仍待复测。
- 不死图腾饰品 9.1.0 和鞘翅槽 0.1.1 分别要求 Curios ≥ 8.0.0-beta 和 ≥ 9.5.1。双端保留 Curios 9.6.1，满足合并范围 `[9.5.1,)`。另有[第三方槽位定义影响内置槽位](https://github.com/TheIllusiveC4/Curios/issues/669)的报告。

</details>

**双端移除 ChunkyBorder 1.2.18 和独立版 Resourceful Config 3.0.11**。内测服的边界列表为空，没有其他模组要求安装 ChunkyBorder。保留 Chunky 1.4.23 和 Resourceful Lib 3.0.12。Resourceful Config 由 [Kaleidoscope Lib 提供](#功能与资源重叠)。

**按收藏变动移除 [Spider Overhaul 0.1.0](https://modrinth.com/mod/jEnrr5I7/version/EjlpAlgq)**。递归核对两端和内嵌 JAR，未发现保留项声明依赖它，也没有缺少的必需前置。Cloth Config 15.0.166 仍供 REI、Paginated Advancements 和 Vintage Animations 使用，满足客户端 ≥ 15.0.140 和专服 ≥ 10.0 的合并要求。

**双端移除** Basic Weapons 2.1.5、Create: Bitterballen 1.0.4-terra7 及村民繁育兼容模组 1.0.0、Create: Linear Bearing 1.3.5 和 Linear Bearings Fix 1.0.3。未发现保留的模组硬依赖这五项。RCIF 对荷兰小炸球的支持可选。停服扫描当前世界只找到配方书记录，旧单人存档另有[迁移风险](#升级旧客户端)。

<details>
<summary>战斗、结构、驿站和客户端效果的取舍</summary>

双端加入 Fight Club、THE SLOPSTROSITY、Epic Structures: Igloo、PlayfulCats、Feelix's Stagecoach 和 Living Wind。仅客户端加入 Enchanted Fishing Line、Swinging Hanging Signs、Animated Hearts 和 Tempestra REFORGED。核查依据为 1.21.1 发行文件、依赖声明、公开反馈和隔离测试。部分 CurseForge 项目未能核实完整更新说明或公开问题记录。

**[Fight Club 1.1.2](https://modrinth.com/mod/hfawgVIF/version/h1o8YIUv) 替换 Better Combat 2.4.0。** [作者说明](https://modrinth.com/mod/fight-club)支持共存，本包只保留一套战斗系统。同步移除依赖旧系统的 Better Mob Combat: Reimagined、Heavier Weapons、Better Combat Aeronautics Compatibility 和客户端的 Better Combat Punchy Fix。保留 Punchy、Vintage Animations 和后者所需的 Player Animator。

- **配方**保留 Fight Club，随 Basic Weapons 一并移除处理重复配方的脚本。
- **剑格挡**。有玩家反馈格挡动画冲突，尚未确认与[长矛重叠](#客户端显示和输入)同源。[双端预设](overrides/server/config/fight_club.toml)只关闭剑格挡。1.1.2 在单人和隔离服启动后都保留了该设置，盾击、动画和 `punchy_special_poses` 均开启。游戏内表现见[首测清单](#首测清单)。
- **移除前的隔离联机测试**用单人旧世界的副本开专服，关闭光影、移出 Vouch。一个客户端首次进入、退出、重连均成功。再用两个客户端同时在线约 42 秒，画面可见另一位玩家和四颗金心。两轮都保存了全部维度，服务端正常退出。另一份测试存档曾[等待区块至少 70 秒](#卡顿)，移出当时测试的七项也能复现。
- **动画仍需实测。** GeckoLib 4.9.6 加载 `fight_club:animations/poses.json` 和 `playfulcats:animations/transforms.json` 时提示缺少 `animations` 字段。两个模组也会自行读取这些文件。客户端能进世界，具体动作见[首测清单](#首测清单)。
- **世界生成。** 隔离服能定位丛林竞技场和大小两种雪屋。旧世界需要探索新区块，地基和地下室仍待检查。

| 建议 | 项目与端别 | 依据 |
|---|---|---|
| 已装 | [THE SLOPSTROSITY 1.0.0](https://modrinth.com/mod/2LzatVny/version/9SwCdIkS)（双端） | 在丛林和竹林加入竞技场，间距 24、分隔 12 区块，也会干预附近树木生成。需在 FTA 新区块检查地基和树冠。 |
| 暂缓 | [Wither: Reincarnated 1.0.5](https://modrinth.com/mod/YDc8cRWF/version/6d4I4VPO)（双端，JAR 内为 1.1.0） | 默认在凋零存活期间持续设为夜晚，攻击可引火。它与 Having a Blast 0.2.18 都修改 `WitherBoss.customServerAiStep`，前者取消原逻辑时可能跳过后者的方块处理。尚未实测。 |
| 已装 | [Enchanted Fishing Line 1.1.1](https://modrinth.com/mod/FtXZNeim/version/HNRIgUFH)（客户端） | 发行说明专门修复了 Punchy 第一人称鱼线起点偏离竿尖的问题。 |
| 已装 | PlayfulCats 1.1.1（双端） | 玩耍和梳毛与 Cat Jammies 的音乐互动互补。互动会暂时关闭猫的 AI，需确认结束后能正常跟随。 |
| 暂缓 | Merchant Orders 1.3.0（双端） | 默认加载 5 条自定义交易，包括 24 圆石换 1 绿宝石、16 绿宝石换 1 钻石，可能改变资源获取难度。限购和经验按玩家记录，酒商与 `millager:commander` 默认允许参与。`order_board.json` 因 5° 旋转报错，实测方块使用的 `order_terminal.json` 能显示。 |
| 暂缓 | Wildscapes 1.0.3（双端） | 改动沼泽橡树生成，新增村庄、女巫营地和战斗事件。[启动报告 #9](https://github.com/Icywhenhot/wildscapes/issues/9) 的日志显示同版在 NeoForge 21.1.265 上向 `LivingEntityRenderer` 注入失败。另有[重连时同步失败](https://github.com/Icywhenhot/wildscapes/issues/6)和[幻术师异常](https://github.com/Icywhenhot/wildscapes/issues/7)反馈，作者未注明修复版本。[AI 辅助标注争议](https://github.com/Icywhenhot/wildscapes/issues/4)尚无定论。 |
| 暂缓 | Hands-On Vanilla 1.4.0（客户端） | 与 Spatial GUI 都会移动视角。[Sable 镜头抖动报告](https://github.com/Pocky-l/handson-vanilla/issues/5)已关闭。需 Diegesis ≥ 1.0.0-beta.26，当前 beta.26 要求 NeoForge ≥ 21.1.253，无其他硬前置。平台标双端，JAR 允许单端，另有[移动实体交互兼容疑问](https://github.com/Pocky-l/diegesis/issues/17)。暂不补库，先隔离验证单端进服和船上合成时鼠标对位。 |
| 已装 | Swinging Hanging Signs 1.0.1、[Animated Hearts 2.4.0](https://modrinth.com/mod/r6I4V7U1/version/gJ87dcUQ)、[Tempestra REFORGED 2.0.0](https://modrinth.com/mod/ZnygqLuV/version/2TOXKxnB)（客户端） | 分别改吊牌、血条和闪电。血条修正吸收效果闪烁。闪电移植版已去掉 Butterfly API 和服务端功能，要求 NeoForge `[21.1.268,21.2)`，本包正好达标。 |
| 只装雪屋 | [Epic Structures: Igloo 1.0.5](https://modrinth.com/mod/r5cwIwhb/version/nXW1eymX)、Grim Kingdoms Vanilla 2.0.1、Ember's Castles And Keeps 1.0.9.1、Structures 4.7 | 四包分别包含 2、65、8、26 个结构定义。雪屋已加大间距，其余与现有塔楼、遗迹重叠。未发现结构文件同路径覆盖，密度和地形适配待测。联机由服务端生成，单人也需加载。Ember 标注不支持客户端，先验证单人建档。 |
| 只装 Living Wind | Create: Sky 0.1.2、[Living Wind 1.5.1](https://www.curseforge.com/minecraft/mc-mods/living-wind/files/10325261) | 前者可只装客户端看效果，共享天气需双端。Living Wind 用双端。风会影响[其他粒子](https://github.com/MacatMovie/Living_Wind/issues/41)。1.5.1 有[风向仪拿在手里时指向不准](https://github.com/MacatMovie/Living_Wind/issues/48)的反馈，待与放置后的读数对照。 |
| 暂缓 | [Offgrid 1.0.7](https://modrinth.com/mod/vvgTqF0n/version/LwHREOwC)（双端） | 1.0.4、1.0.5 修过 Sable 装拆与持久化问题。仍有 1.21.1 专服探索已生成区块时[轻微卡顿](https://github.com/Monad-Modding/Offgrid/issues/62)的反馈。 |
| 单独试 | Cinematic Belongings 1.8.3（客户端） | 与 InSight Chests 分开测试，检查容器开合时的视角和鼠标位置。 |
| 单独试 | SmoothPlayerAnimations 2.1.0（客户端） | [1.1.0 启动失败和按键重置报告](https://github.com/jayku5249-dot/SmoothPlayerAnimations/issues/45)未证实影响 2.1.0。需与现有动作对照。 |
| 已装 | Feelix's Stagecoach 1.5.0（双端） | 收费驿站和 Waystones 都提供跨地点旅行，比较两者的费用和可达地点。 |
| 待核对端别 | Scopelocked 1.0.2 | CurseForge 文件标注 Server，JAR 对 Minecraft 和 NeoForge 的依赖标注 BOTH。先验证专服和客户端的实际加载要求。 |

**前置核对**

- Fight Club 和两个首领模组均无外置硬前置，三者合用需 Minecraft 1.21.1 和 NeoForge ≥ 21.1.250。Fight Club 1.0.4 曾与 Anvil Never Too Expensive 1.2.1 同装时[启动崩溃](https://github.com/craisinlord/FightClub/issues/1)，1.0.5 已修复。另有[提示样式不一致](https://github.com/craisinlord/FightClub/issues/2)的反馈，未注明版本。
- Stagecoach 要求 GeckoLib ≥ 4.9，Wildscapes 要求 ≥ 4.7，合并已有要求后为 ≥ 4.9.1，复用双端 4.9.6。[Sodium 组合启动失败报告](https://github.com/bernie-g/geckolib/issues/919)缺少崩溃日志，未确认根因。
- Wildscapes 要求 NeoForge ≥ 21.1.235 和双端 Icy’s Lib ≥ 1.1.0。库的 1.1.0 无其他外置硬前置，未查到独立的公开问题记录。只加这两项时，专服启动成功，客户端能进主菜单，未复现 #9。重连同步未验证，暂不补库。
- Offgrid 内嵌 [Kaleido Config 0.3.3+1.3.2](https://github.com/sleepingdragoninn/kaleido-config/releases/tag/v0.3.3%2B1.3.2)，已修复 NightConfig 冲突。再分发前需核清[源码与 JAR 许可证差异](https://github.com/sleepingdragoninn/kaleido-config/issues/9)。
- SmoothPlayerAnimations 2.1.0 的 Cloth Config 可选。其余候选未发现缺失的外置硬前置。

</details>

<details>
<summary>界面、刷怪蛋和已移出收藏的候选</summary>

| 项目 | 建议 | 核查结果 |
|---|---|---|
| [Spatial GUI 1.13.2](https://modrinth.com/mod/zLBn2IE4/version/5SylsRsc) | 已移出收藏，仅客户端 | 把背包和容器界面放进 3D 场景。1.13.2 修复了线程安全和鼠标坐标问题。1.21.1 NeoForge 玩家反馈，1.13.1 在第三人称开界面时镜头会穿过 Sable 移动结构（[#223](https://github.com/tastytrash/Spatial-GUI/issues/223)）。本包尚未复现。 |
| [Craft Spawn Eggs 1.0.0](https://modrinth.com/mod/craft-spawn-eggs/version/gFSZZUvg) | 已移出收藏 | 新增 80 种刷怪蛋配方，村民和监守者默认可合成。村民蛋只需 4 颗绿宝石、书、木锄、鸡蛋、玻璃瓶和小麦，可跳过村民繁育。配置关闭时会撤回配方书条目，手摆和机械合成能否受限待测。 |
| [Icy's Better Horses 2.1.8](https://modrinth.com/mod/XlUm5I57/version/hIDmOrOO) | 已移出收藏 | 会自动转换旧马。2.1.8 已修正 Quark 排序和 Jade 遮挡，但仍有单人同步马匹数据时断线（[#83](https://github.com/Icywhenhot/Icy-s-Better-Horses/issues/83)）和主菜单按马匹背包切换键崩溃（[#87](https://github.com/Icywhenhot/Icy-s-Better-Horses/issues/87)）的报告。隔离专服启动成功，复现了手册 `stable_handbook/theme` 无法识别的警告，未测客户端。 |
| [Mineable Spawner 2.4.2](https://modrinth.com/mod/mineable-spawner/version/THxndNro) | 已移出收藏 | 1.21.1 的掉落表要求同一个计分项同时为 1 和 0。隔离服用 `/loot … mine` 分别按默认模式用钻石镐、精准采集模式用精准采集钻石镐，刷怪笼均掉落 0 件，对照石头均掉落 1 件。默认还会清除挖笼玩家 10 格内的经验球。未测玩家手挖和刷怪蛋掉落。 |

**前置和端别**

- Spatial GUI 要求 NeoForge ≥ 21.1.240 和 YACL ≥ 3.6.0。合并现有要求后 YACL ≥ 3.6.1+1.21，复用已装的 [3.8.2](https://modrinth.com/mod/1eAoo2KR/version/7TVdVtxF)。该版有配置界面绘制字符串时越界的[崩溃报告](https://github.com/isXander/YetAnotherConfigLib/issues/370)，本包未复现。
- Craft Spawn Eggs 要求服务端安装，客户端可选。若要兼顾单人玩法则装双端。5555ff-lib 为可选项，无需补库。
- 马匹模组移出收藏后，现有配装和保留的候选均未要求 Modonomicon，已从 `lib` 移除。GeckoLib 仍被 Critters and Companions 等模组依赖，保留双端 [4.9.6](https://modrinth.com/mod/8BmcQJ2H/version/k7D9pAsm)，满足 ≥ 4.9.1。

</details>

<details>
<summary>玩法、物品、女仆和依赖</summary>

| 项目 | 决定 | 依据 |
|---|---|---|
| Quark Oddities 1.21.1 | 双端保留，启用留存图腾 | 收藏中已有 Oddities、Quark 和 Zeta。Oddities 要求安装 Quark，不限具体版本。使用 [Quark 4.1-491](https://modrinth.com/mod/qnQsVE2z/version/ZVTWK6HS)、[Zeta 1.1-41](https://modrinth.com/mod/MVARlG2f/version/K1ud4eOu)（≥ 1 且 < 1.2）和 Quark 内嵌的 Biolith 3.0.14（≥ 3.0.0 且 < 3.1.0）。NeoForge 21.1.268 满足 Quark 和 Zeta 中较高的下限 21.1.252，无需另装库。 |
| Save My Shaky Network 2.1.0（双端） | 保留 | 拦截 Placebo、Quark 的赞助者名单和更新检查请求，不影响正版验证、皮肤和连服。模组沿用默认配置，客户端另行关闭 [NeoForge 全局模组更新检查](#客户端显示和输入)。 |
| Keep Some Inventory 2.0.1 | 不装 | 加载时强制 `keepInventory=true` 并改写死亡掉落，已移出收藏。Curios 保留饰品栏物品，本版用 Quark 留存图腾 收纳死亡掉落。 |
| ItemPhysic 1.8.17（双端） | 已装 | 保留平躺的 3D 模型和原版拾取。发行说明记录修复 Sable 性能和日志问题。与 PlayerRevive 共用 CreativeCore 2.13.59，分别要求 ≥2.13.48、≥2.13.25。单人和专服用[同一预设](#单人开图)让所有掉落物上浮，并启用水中阻力。 |
| Barehanded 1.6.6（徒手搬运） | 双端和收藏已移除 | 搬运操作繁琐，物理放置会让甘蔗和树苗掉落。未发现其他模组声明依赖它，保留 Sable 2.0.6 和其他附属。 |
| Sable: MaidRagdoll 2.3.3-beta-hotfix、RagdollLib 1.6-beta | 12-12 已移除 | 不再使用女仆布娃娃效果。其余模组未声明依赖这两个项目，保留 Sable、车万女仆和 `tlm_sablecompat`。 |
| Super Powers 1.72.1 | 12-11 移除 | 用户决定，已移出双端清单、内测服和收藏，并删除配套的 `kubejs/data` 命令回显规避脚本。 |
| Moonlight 3.9.3 | 移除 | 用户决定，接受游戏规则默认值失效。12-12 仅客户端试装时，联机因服务端缺少 Moonlight 网络通道被拒绝，已撤回试装。 |
| Create Compatible Storage 2.14.0 | 随 Moonlight 移除 | 声明里 Moonlight 是可选，但构造时直接调用 Moonlight 注册接口，缺少时服务端启动失败（`NoClassDefFoundError: net/mehvahdjukaar/moonlight/api/platform/RegHelper`）。 |
| MmmMmmMmmMmm（训练假人）和 Target Dummy Dependency Fix | 12-12 双端移除 | 训练假人的兼容桩令 Civillis 误启用地图联动，收到藏宝图数据时客户端闪退。用户决定移除这两项，继续排除 Moonlight。 |
| 暮色森林、领地类模组 | 不装 | 用户决定。 |
| Do a Barrel Roll 3.8.2 | 移除 | 实测鞘翅更难操作。 |
| Slots Machine 1.1.8 | 移除 | 试玩后认为用处不大。 |
| Touhou Little Maid：BetterGap 1.3.3 | 移除 | 实机复现联机按 `G` 打开女仆终端必定掉线。`OpenTerminalPacket` 的 `StreamCodec.unit` 无法编码未实现 `equals` 的新实例，报 `Failed to encode packet 'serverbound/minecraft:custom_payload'`。 |
| Ketket's FurniCraft 4.4 | 12-10 移除 | 用户决定。它的 `tick.mcfunction` 每 tick 执行 `execute as @e[nbt={SelectedItem:...}]`，把全服所有实体序列化一遍做比对。内测服日志里有 11 次 `SERVER_STALL` 和多次落后约 2 秒的 `Can't keep up`，看门狗线程转储停在 `EntitySelectorOptions` 的 nbt 判断和 `Entity.saveWithoutId`。 |
| Blueprint 8.2.1、Buzzier Bees 7.0.1、High Noon 1.1.2 | 12-10 移除 | 用户不想用 Blueprint 及依赖它的模组。包内只有 Buzzier Bees 硬依赖 Blueprint，High Noon 又硬依赖 Buzzier Bees（`[7.0.1,)`），三者一起移除。移除前冷备了世界和 Vouch 数据；已生成的 Buzzier Bees 方块和物品会消失。 |
| The Bumblezone 7.20.2 | 12-09 移除 | 用户决定。前置 Resourceful Lib 仍被 Enderman Overhaul、Golem Overhaul 依赖，保留。 |
| ProjectE / Botania / Storage Drawers 13.11.4 / Pixelmon 9.4.3 | 不装 | 依次因为：专服崩溃；没有 1.21.1 版；压实抽屉吞物品；NPC 战斗崩溃。 |
| Crop Critters 1.5.0 | 12-10 移除 | 用户决定。它让作物种子能种在泥土、草方块等非耕地方块上（`VegetationBlockMixin` 放宽 `mayPlaceOn`，`CropBlockMixin` 让作物在泥土上不掉落），但不在耕地上的作物不会生长，配置里没有开关。它的杂草、作物小生物、灵魂耕地和种子球一起移除，已生成的这些方块和物品会消失。 |
| Touhou Little Maid: Spell 1.9.2 | 技术阻断 | 它的 coremod 改 Create 的 `AbstractContraptionEntity`，让 Sable 的 Mixin 注入失败，已复现。 |
| Goety 3.2.3、Goety Owned Fix | 技术阻断 | Goety 的 TOML 含未展开的 `${neo_version_range}`，加载器无法解析。 |
| Better Combat Particle、Even Better Enchants | 技术阻断 | 只有 Fabric 版，或必需前置只有 Fabric 版。 |
| Analog Audio 0.1.6（内嵌 AnalogLib 0.1.1、LampLib 0.1.0） | 双端移除 | 用户决定，已移出收藏。无其他模组依赖这两个库。内测服重启仅记录缺失，旧世界中该模组的方块和物品会消失。 |
| Create: Advanced Frequency Network 2.0.2、Touhou Maid: Steward 2.1.0 | 双端移除 | 用户决定，已移出收藏。内测服重启仅记录缺失，旧世界中 AFN 的方块和物品会消失。 |
| Create: Treadmill 1.17 | 不装 | 专服加载客户端类崩溃，[#11](https://github.com/gly091020/CreateTreadmill/issues/11) 未关闭。 |
| Withering Heights | 不装 | 1.21.1 只有 2024-10 的 beta，Forge 专用，已移出收藏。 |

</details>

<details>
<summary>地形、道路和结构</summary>

| 项目 | 决定 | 依据 |
|---|---|---|
| 仅服务端改双端：FTA、Lithostitched、Abridged、Deeper Oceans、Formations 及 Formations Overworld、Moog's 结构库和 5 个结构包、More Fossils、Hopo Better Underwater Ruins、Better Chorus Trees、Loot Integrations 及其 Hopo 附属、Civillis 两个兼容包 | 12-10 改为双端 | 用户要求单人也能体验完整内容。都是世界生成、战利品或数据类模组，联机时以服务端为准。FTA 0.0.36 的 `neoforge.mods.toml` 两端都声明，带建世界界面的客户端 Mixin；公开 issue 里 NeoForge 1.21.1 创建世界崩溃（#19、#39）已修或查明是其他模组，没有客户端专属的未关闭问题。单人建世界和进服未实测。 |
| FTA 0.0.46（双端） | 采用 | 沿用群岛平地预设，不改旧世界的[地形](#地形)。 |
| Hopo Better Underwater Ruins 1.2.1b（双端） | 已装 | 新增 4 组水下遗迹，沉船间距从 24/4 改为 35/26，分布扩至海滩和河流。与现有文件无覆盖冲突。FTA 隔离服启停和重启无新增 `ERROR`，能定位水下城市、小遗迹和化石。对照中最近的沉船从 376 格变为 1,903 格。只影响新区块。 |
| Better Chorus Trees 1.1.0.0（双端） | 已装 | 替换 `minecraft:blocks/chorus_flower`，砍茎会掉紫颂花。无同表覆盖，与 Hopo 水下遗迹通过 FTA 隔离服启停测试。 |
| Create: Let The Adventure Begin 4.1.1（双端） | 12-09 加入 | 纯数据包，33 种 Create 风格结构和 1 个附魔。发行页标 GPL-3.0，JAR 声明 CDDL。沿用原包下载，双端另加[命令反馈修复](#结构命令反馈)。FTA 隔离服能定位 6 类结构，重启正常。上游只有英文和俄文，客户端补译了[两项幸运药水进度](translations/zh_cn/assets/create_ltab/lang/zh_cn.json)。 |
| UltraTerraForged 1.0.4、Improved Village Placement 1.2.0 | 12-09 移除 | 地形换成 FTA。Lithostitched 仍被 Abridged 和 More Fossils 依赖，保留。 |
| FreeTerraForged 1.0.0 | 不装 | 2026-09-18 后没有稳定版，有未关闭的海岸断层 [#383](https://github.com/ETcodehome/FreeTerraForged/issues/383)、海洋替换 [#388](https://github.com/ETcodehome/FreeTerraForged/issues/388)、卡死 [#374](https://github.com/ETcodehome/FreeTerraForged/issues/374)。 |
| Terralith、Tectonic、Aero Islands | 不装 | 与地形模组同改主世界，没有兼容声明。 |
| RoadWeaver 2.3.2 | 不装 | 有专服崩溃报告，功能与 Country Roads 重复。 |
| Moog's Paths 1.2.0 | 移除 | 与 Country Roads 重复，路面和路灯不合原版风格。 |
| Better Trees 1.9.3 | 不装 | 与地形数据包有 14 个同名 `configured_feature`。 |

</details>

<details>
<summary>远景、性能和客户端工具</summary>

| 项目 | 决定 | 依据 |
|---|---|---|
| Distant Horizons 3.5.0（双端） | 单人存档加载通过，远景待联测 | 远景地形。FTA 的地形客户端按种子算不出来，所以服务端也装，由服务端真实生成区块后出远景，结果准确但更吃 CPU。新实例客户端默认不渲染，需要时自己打开。未关闭的风险：Iris 1.8.14-beta.1 配 DH 报 `DhApi$Delayed.configs` NPE 后禁用光影（[Iris #3346](https://github.com/IrisShaders/Iris/issues/3346)）；专服玩家全退出后 DH-IO 线程占约 10 核（[#1362](https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/1362)，可用 `generation.plan DISABLED` 规避）；专服堆增长（[#1365](https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/1365)，26.3 Fabric 报告）；飞行器在远处被 LOD 遮挡（[Sable #376](https://github.com/ryanhcode/sable/issues/376)）。已不成立的旧备注：Chunky 专服崩溃（[#1329](https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/1329)）已关闭；深度排序问题（[#1304](https://gitlab.com/distant-horizons-team/distant-horizons/-/work_items/1304)）由 DH 要求 SSRD 高于 1.8.6 处理，包内为 2.1.1-beta；空转忙等（#1352）3.4.0 已修。DH 生成的区块不带光照数据，BlueMap 可能缺块。以上均为公开报告，尚未实机复现。 |
| Turbo for Distant Horizons 1.6.4 | 12-10 移除 | 内测服启动自检时，它算的主世界高度与 FTA 实际地形 32 个采样点全部不符（`heights agree on 0 of 32`），主世界自动退回 DH 自带生成，Turbo 只接管下界、末地等少数维度，对本包没有实际收益。已移出清单、内测服和收藏。社区另有指其抄袭 DH SeedGen 的留言（[#1](https://github.com/Pocky-l/dhturbo/issues/1)），未附证据。 |
| Distant Horizons SeedGen 0.9.1 | 不装 | 2026-10-12 后未更新，未声明支持 DH 3.4。自述对自定义区块生成器"按设计不兼容"，FTA 属此类；多人要求服务端所有改地形的模组和数据包也装在客户端；12-10 起 FTA 和 Lithostitched 已双端，但地形预设数据包仍只在服务器世界里。ARR 许可。 |
| Separate Sable Render Distance 1.8.8 | 技术阻断 | 与 Immersive Aeronautics 1.1.4 的 `@Overwrite` 冲突，首次追踪实体时崩溃。 |
| Create Deep Seas / `irisflw` | 不装 | 与包内的 Colorwheel 冲突。Colorwheel 1.3.3 和 Colorwheel Patcher 1.0.5 已锁定为仅客户端。 |
| Fancy Block Particles Renewed 21.1.6.0 | 12-09 暂缓 | NeoForge 上有方块变黑（[#54](https://github.com/Hantonik/FancyBlockParticles/issues/54)）和渲染不安全导致崩溃（[#74](https://github.com/Hantonik/FancyBlockParticles/issues/74)）的未关闭报告，Sable 本身也改粒子。 |
| Server Browser 1.4.2 | 不装 | 默认从第三方拉服务器列表，私服用不上。 |
| Configured Defaults 21.1.3 | 已列入客户端清单 | 预设包括 `options.txt`、`config/DistantHorizons.toml` 和 `diorama/config.json`。隔离验证中，新实例跳过原版教程和首次联机提示，旧实例保留自定义按键、帧率和引导设置。见[升级说明](#升级旧客户端)。 |
| spark 1.10.124（双端） | 12-09 加入 | 帧率和卡顿诊断：客户端 `/sparkc profiler`，服务端 `/spark profiler`。GPL-3.0，NeoForge 1.21.1 最新版。 |
| ImmediatelyFast、EntityCulling、More Culling 等帧率模组 | 暂不装 | Liubai 已做实体、方块实体和粒子剔除，先用 spark 定位瓶颈再决定。 |

</details>

<details>
<summary>材质、界面和动作</summary>

| 项目 | 决定 | 依据 |
|---|---|---|
| Create Ultra 2.8 | 客户端默认启用 | 发行支持 1.21.1，已有的 Create、Iris 与 Colorwheel 满足渲染要求。2.8 修正工业铁窗和飞行器贴图错位。采用 LabPBR，飞行器和机械材质待实测。[发行说明](https://modrinth.com/resourcepack/create-ultra-pbr/version/JYLtWbwN) |
| [Vanilla Ultra 1.0.1](https://modrinth.com/resourcepack/ZIrjFidN/version/J6XysUMt) | 客户端默认启用 | Vanilla Ultra 支持 1.21.1，主要沿用原版底图，针对 Complementary 的 LabPBR 制作，可关闭 POM。方块法线和高光贴图中 2,263 张为 32×32。与 Create Ultra 2.8 有 10 张同名但内容不同的铜块和红石火把贴图，由上方的 Create Ultra 覆盖。项目页未列公开问题追踪器。 |
| [SPBR Legacy 261218](https://modrinth.com/resourcepack/aNcOVoD7/version/GiSHxgyO)、[发光矿石](https://modrinth.com/resourcepack/7rohkYfM/version/xDXvA1Hv)、[森罗厨房材质](https://modrinth.com/resourcepack/aKe2KpIs/version/MF5vKRyL) | 可选 SPBR 预设 | 低分辨率 LabPBR 材质。实测橡木木板法线和海草高光来自 Legacy，钻石矿石和红烧鱼的高光分别来自另两个包。灯笼和药水模型有重叠。社区曾在 1.21.1、Iris 1.8.1 下报告[下界岩视差异常](https://github.com/ShulkerSakura/SPBR/issues/15)，该问题已关闭，仍需实地对照。 |
| UltimaCraft PBR 1.9 | 暂不装 | 贴图按 UltimaCraft 主包绘制。和 Vanilla Ultra 叠加时，多处法线或高光会套在不同的底图上。1.9 支持 1.21.1，附带的 OptiFine 专用材质不会由 Iris 加载。[项目说明](https://modrinth.com/resourcepack/ultimacraft-pbr) |
| Mandala's GUI - Dark mode 2.1 | 12-09 不装 | 用户决定，已移出收藏。格式号 64 没写兼容范围，游戏标为不兼容；只改原版界面，模组界面仍是浅色。 |
| Pixlli V58 2D Foliage 128x（仅客户端） | 移除 | 实测帧率过低，已移出收藏。附属 Pixlli Emiores V2 未装。 |
| Fresh Animations 1.11.2 + Extensions 1.10.2 | 12-09 不装 | 用户决定，已移出收藏。要加 EMF 3.3.16 和 ETF 7.2.9（仅客户端）。EMF 有两个和本包相关的未关闭问题：玩家站在 Sable 物理结构上进入视距时动作冻结（[#552](https://github.com/Traben-0/Entity_Model_Features/issues/552)，最新 Sable 仍复现，触发条件是 Player Extensions），Create 仓库管理员帽子错位（[#541](https://github.com/Traben-0/Entity_Model_Features/issues/541)）。 |
| 3D Skin Layers 1.12.0（仅客户端） | 12-09 装上 | 替代 Fresh Animations，让玩家皮肤外层立体化，不需要 EMF。3D Skin Layers 有一个和 Sable 相关的未关闭问题：Sable Ragdolls 布娃娃状态下外层显示异常（[#330](https://github.com/tr7zw/3d-Skin-Layers/issues/330)），本包未安装该玩家布娃娃模组。Sable 的多个崩溃报告里出现 3D Skin Layers，但都不是它引起的。 |
| Wavey Capes 1.11.3 | 12-09 移除 | 用户决定，已移出收藏。 |
| Default Options 21.1.8（仅客户端） | 移除 | 用户反馈主菜单崩溃，日志有 NVIDIA Xid 31，时间与首次启用光影和 128x 材质重合，模组是否为主因未单独验证。已移除预置和收藏，Balm 留给 Waystones。 |
| Punchy! Compat Collection 资源包（[合集](https://modrinth.com/collection/GypBAs4y)） | 启用 6 个 | 只选不需额外模组的 Hyper Punchy、游泳修复、灯笼、药水、风弹、末影水晶，SHA-512 与 Modrinth 一致。动作底包只选一个，游泳修复与末影水晶的配置合并见[功能与资源重叠](#功能与资源重叠)。 |
| Punchy 备选包 | 不装 | zMezo's Punchy Tweaks 重复修改游泳动作，Charmsy 是饰品挂件。排除需 Modefite、EMF、CIT Resewn、Sinytra Connector 或 Puzzle 的包、缺少对应模组的联动、改变原版风格的材质和已弃用的修复。Whimscape 还会覆盖 Fresh Waystones，p1kl's 3D Items 与现有包大面积重叠。 |
| Modefite 1.0.1+1.21.1（仅客户端） | 待定 | 将 1.21.4 物品模型定义移植到 1.21.1，部分 3D 包依赖它。NeoForge 1.21.1 仅 2026-05-12 一版，无前置。手持物品渲染与 Punchy 修改同一处，未见该版本公开崩溃报告。作者提示部分包自带的核心着色器可能导致资源重载失败。 |
| Don't Punch My TACZ 0.5.3-beta.1 | 不装 | 自动把 Create 土豆加农炮、伸缩手、建造之杖等加进 Punchy 黑名单，beta 版。土豆加农炮和伸缩机械手单人实测未见重复绘制，暂不拉黑。 |
| Immersive Interfaces 0.8（[Modrinth](https://modrinth.com/resourcepack/3sV1gvyJ)，仅客户端） | 12-10 不装 | 用户决定，已移出收藏。0.8 是最后一个标 1.21.1 的版本，格式 15–97。重绘原版界面，模组界面不变，和 Mandala's GUI 不装的理由相同。它改写 `rendertype_text` 等核心着色器，并用 `zh_cn.json` 把箱子等容器标题换成私用区字形来画插图。GitHub 有 50 多个未关闭问题，其中 1.21.1 NeoForge 上容器里堆叠数字被物品图标挡住（[#95](https://github.com/Shrimpsnail/Immersive-Interfaces/issues/95)），箱子界面和其他模组冲突时错乱（[#96](https://github.com/Shrimpsnail/Immersive-Interfaces/issues/96)），开光影时文字出现条纹（[#85](https://github.com/Shrimpsnail/Immersive-Interfaces/issues/85)）。与现有包只有 Hyper Punchy 的外语文件和图集文件重叠，图集会合并。都是社区反馈，未实机复现。 |
| Slightly Improved Font 1.1.6（[CurseForge](https://www.curseforge.com/minecraft/texture-packs/slightly-improved-font)，仅客户端） | 12-10 不装 | 用户决定，已移出收藏。latvian.dev 制作。只替换 5 张字体贴图（英文、带重音字母、非拉丁欧洲文字、灾厄村民字母、附魔文字），格式 15–9999。中文字形不变，中英混排时英文会换成新字形。与现有资源包和模组无文件重叠。 |
| Better Lanterns、Ray's 3D Rails / Ladders 等 3D 资源包 | 未装 | Pixlli 已移除，可重新评估这些包。3D Crops 仍使用 1.21.4 格式，Better 3D Beds 仍需要 EMF。 |
| 3D Armor 0.9.4.2 | 不装 | beta 版，要 EMF。 |

</details>

<details>
<summary>汉化、视频和声音</summary>

| 项目 | 决定 | 依据 |
|---|---|---|
| Explorer's Compass 结构汉化 v3.5（仅客户端） | 启用 | 开启 `translateStructureNames`。新增 76 个简中键，其中 45 个对应已装结构。将 37 个灾厄结构短名放在[指南针语言文件](translations/zh_cn/assets/explorerscompass/lang/zh_cn.json)中，优先于上游长名显示，例如「修道院」。另 8 个沿用生机遍布的补译。 |
| Translations for Sodium v9.6.0（仅客户端） | 已启用 | 提供 Sodium 设置汉化，保留 Sodium 0.8.13。 |
| 机械动力附属汉化包 2.1.0（仅客户端） | 低优先级启用 | 统一机械手、齿轮箱等术语，和模组自带译名重叠的部分已精简。 |
| YuelingsPack 1.1（汉化资源包） | 不装 | 59 MB 中大部分是所属整合包的菜单背景图，对本包有用的只有 Create: Things and Misc 的译文。这部分改为合并 Miracles-Journey-I18N 的译文并自行补译，放进补充汉化包。 |
| WebDisplaysTogether 1.08 + MCEF 2.1.6-1.21.1 | 12-11 暂不装 | 用户决定，改查替代方案。NeoForge 1.21.1 1.08 存在客户端启动崩溃（`OverlayMixin` 找不到 `Gui.screenWidth`）和放置键盘崩溃，公开问题 [#3](https://github.com/He-Horatio/WebDisplaysTogether/issues/3) 未修；专服需手动部署 `mods/mcef-libraries`、Xvfb 及系统库，并由服务端运行无头 Chromium 与 FFmpeg 软编码推流，负载高且无 macOS 编解码构建；另有无头服务端渲染进程崩溃白屏报告（[#1](https://github.com/He-Horatio/WebDisplaysTogether/issues/1)）。均未在收藏中。 |
| WaterFrames 3.0.0-alpha.2 + WATERMeDIA 3.0.4 + WATERMeDIA: Binaries 3.0.4 | 保留收藏，三项均未分组，暂不安装 | 若以后决定试用，双端需 WaterFrames 与 WATERMeDIA（专服仅跑轻量同步时钟，默认关闭文件服务器），仅客户端装 Binaries（约 152.5 MB，内置 FFmpeg 9.0.3，不再需要 VLC 或 CreativeCore，支持 Win/Linux x64 & ARM64/macOS）。原生支持 B 站（无 Cookie 480p，填 Cookie 最高 1080p/8K）、YouTube（按需下载校验 `yt-dlp`）、Twitch/Kick/直链与直播流；3.0.0-alpha.1 已修 Create 动态结构崩溃（[#294](https://github.com/SrRapero720/waterframes/issues/294)），3.0.0-alpha.2 补了 Sable 立体声兼容。风险：WaterFrames 3.0 仍为 alpha，NeoForge 1.21.1 有 3.x 无声（[#315](https://github.com/SrRapero720/waterframes/issues/315)）和空播放列表加链接崩溃（[#307](https://github.com/SrRapero720/waterframes/issues/307)）未关闭；与默认光影 Complementary Unbound r5.10.1 的显色/过曝及 Create/Sable 联动待实测。2.1.23 正式版依赖旧版 WATERMeDIA 2.1.x 与系统 VLC（Linux 沙盒不兼容、Windows D3D11VA 硬解易静默闪退、Create 列车装电视崩存档），不建议选。 |
| Block Cinema 0.3.0 / WebDisplays 1.21.1 社区移植 | 12-11 不推荐 | 多人看视频备选调研，未在收藏中。Block Cinema 0.3.0（仅 CurseForge、ARR 闭源，发布约 1 个月）支持 YouTube/Twitch/自建 Jellyfin/直链实时同步且专服免装 MCEF，但不支持 B 站且客户端仍依赖 MCEF 2.1.6。WebDisplays Fork 2.6.0（要求非官方 MCEF 2.2.0）与 WebDisplays REMASTER 2.1.0 无真正的多人进度同步；WebDisplay Improved 4.0.0 网页播放仅支持 Windows 64 位。 |
| Dynamic Surroundings 0.4.9（OreCruncher，客户端） | 可选氛围模组 | 有 NeoForge 1.21.1 构建，无外置硬前置。环境音与 Ambient Environment 有重叠，脚步与 Presence Footsteps 有重叠。社区曾报告与本包同版本 Sable 2.0.6 的机械结构碰撞时卡顿（[#185](https://github.com/OreCruncher/DynamicSurroundingsFabric/issues/185)），作者称修复已随 0.4.7 发布，0.4.9 又限制了密集声源的空间计算。若试装，先用 Low 预设，关闭重复的环境音和脚步模块，并关闭 Enhanced Sound Processing 来隔离女仆语音测试，再以 Sable 碰撞场景比较帧时间。尚未在本包实测。 |

</details>

### 功能与资源重叠

静态核对确认锁定清单内各文件的 SHA-256 均不同。[Ponderer 1.12.3](https://modrinth.com/mod/voXQB5Hr/version/7ruBoDjP) 要求 [Ponderer Lib ≥ 0.1.4](https://modrinth.com/mod/ponderer-lib/version/Jo5plsee)，已切换到独立项目的 0.1.4。复用 Create 内嵌的 Ponder 和 Flywheel。[Satisfying Buttons 2.0.0](https://modrinth.com/mod/Zf8HMFM5/version/O49ffNlV) 仅装客户端，新增前置 [TxniLib 2.0.0](https://modrinth.com/mod/vBbPDuOs/version/tbo2cy4H) 按双端安装，满足 ≥ 2.0.0。REI 官方版与补丁版分端使用。

Quark 能覆盖实际需求且体验更好时，优先移除独立模组。只重叠部分功能时，先核对移除后会失去什么。

- **遗迹与袭击**。灾厄围城和 Illager Structures、Villages & Pillages 会在主世界生成同类据点；永恒下界与 Moog’s Nether Structures、NetherExotics 共享下界空间。灾厄围城还会改变袭击，永恒下界另有独立进度，因此保留两组结构。已有区块不会自动补齐新遗迹，需在新区块检查结构密度、战利品和生成耗时。
- **收割**：使用 Quark 的 `Simple Harvest` 和 `Hoe Harvesting`，普通锄和高级锄半径分别为 2 和 3。不再提供 Harvest Sweep 的条带收割、背包补种和甘蔗收割功能。单人和联机分别用空手和锄头右键成熟小麦，检查收割范围、掉落、补种和耐久是否正常，另测模组作物。
- **物品提示**由 Quark 显示食物和燃料信息。已有实例退出游戏，在 `config/better-advanced-tooltips-client.toml` 中把 `fuel_tooltip` 改为 `false`。悬停食物和煤炭，开关 F3+H 检查食物、燃料提示各显示一次，高级提示仍能显示标签和组件。
- **Loot Integrations 4.9 和 Hopo 附属 1.7**。[双端规则](overrides/server/kubejs/data/lootintegrations/loot/)修正 45 个矿井战利品表路径中重复的 `chests/`，保留原有的 12 个有效目标、各组追加数量和上限。此前启用含 Reworked 的四个外置数据包时，共匹配 57 张表。
  - 当前矿井版本没有 `villager_weaponsmith` 和 `villager_toolsmith` 两张表。走廊装饰罐只有一格，隔离服试加掉落时，12 次填充中有 10 次提示容器已满。三项均排除，保留装饰罐原掉落。
  - 隔离专服启动时每张表只注册一次。重载前后用 `/loot` 对每张表各抽 4 次，456 次追加数量均符合规则。装饰罐和未纳入规则的药水箱均无额外掉落。
  - 在隔离服手动放置 5 个 Lootr 箱，分别使用矿井紫水晶箱、盔甲箱、食物箱、水下遗迹铜箱和滴水石废弃传送门箱的战利品表。两个带本地测试连接的模拟玩家都能各领一次，取空后重开均未补货。自然生成的箱子待[真人联测](#首测清单)。
- **移除 Heracles，保留 PonderJS**。Axolotl 收藏中已没有 Heracles。双端 JAR 和内嵌库未声明对它的依赖，Resourceful Lib 仍供 Enderman Overhaul、Golem Overhaul 使用。把采脂和捕鱼做成[思索演示](overrides/client/kubejs/client_scripts/field_ponder.js)，操作时可随时查看，不用先做任务。
- **内嵌前置**。两端均从 Kaleidoscope Lib 1.4.0 加载 Resourceful Config 3.0.11。它与原独立 JAR 的 SHA-256 相同，满足 Creeper、Enderman 和 Golem Overhaul 合并要求的 ≥ 3.0.7。以后升级或移除 Kaleidoscope Lib 时需复查这个前置。Gliders、KubeJS 内嵌的 Player Animator、Better Advanced Tooltips 与独立文件有差异，继续保留各自的独立版。
- **不装 [Cinematic Cookery](https://modrinth.com/mod/FmIy1OeK/version/aWkn0JfX)**。它只提供额外的第一人称烹饪镜头，没有其他模组依赖它。客户端保留森罗厨房、[普通手持动画](overrides/client/kubejs/client_scripts/hand_animations.js)和[摆盘进食](#摆盘进食)。
- **双端不再需要 [Faewulf’s Lib](https://modrinth.com/mod/q4N9H96q/version/GMRYipxG)**。递归核对外置和内嵌 JAR，未找到其他项目声明依赖它或直接引用它的类。Placebo 虽也没列在 PackMenu 的依赖表里，后者的代码却直接调用它。保留 Placebo，以及 Rolling Tones 和 Satisfying Buttons 分别使用的 SnAssets 和 TxniLib。
- **汉化**：排除以 `_` 开头的键后，补充汉化与本次隔离客户端的 I18n 缓存有 135 个同名键，71 个译文不同。缓存未覆盖女仆对话增强的译文。在线包内容随下载结果变化。此前对照时，Waystones 材质包的 144 个中文键在 I18n 中都有，136 个译文不同，按预设 I18n 优先；移除材质包也会失去其模型和贴图。机械动力附属汉化与钠汉化共用 88 个键，预设优先用钠汉化。
- **外置资源包**共锁定 18 个，默认预设启用其中 15 个。加上随包生成的离线汉化、下载成功的 I18n 和 9 个内置项，默认预设共 26 项，轻材质 24 项，SPBR 28 项。Tiny Skeletons 动态复制的骷髅贴图和 PackMenu 另行加载，不计入预设。实测默认 → 轻材质 → SPBR → 默认依次加载 28、26、30、28 项，切回后顺序与初始一致。Punchy Swimming Fix 提供玩家动作，Fresh End Crystal 提供末影水晶模型。两者的 `assets/minecraft/punchy/compat/tuning_template.json` 都出现在资源栈里，Punchy 3.2c 会合并配置。空手游泳和手持末影水晶的动作还需进游戏对照。
- **四个内置外观包**。三次启动都核对了游戏实际读取的 42 个文件。Alterna 提供 3 张鲑鱼物品贴图和 5 个三叉戟模型或贴图，Respawned 提供 5 张北极熊和鱿鱼贴图，Respawned Eggs 提供 29 个刷怪蛋模型。
- **跳蛛和方块贴图**。Friendly Art 放在模组资源下方时，跳蛛模型和贴图会被主包覆盖。调整后，游戏读取的跳蛛模型和 8 张编号贴图都来自 Friendly Art。Vanilla Ultra 与 Create Ultra 重叠的 10 张贴图优先用 Create Ultra，已抽查铜块法线贴图。
- **数据包**。单人和标准服务端的 FTA 预设哈希相同。熊猫神殿和废弃传送门需要手动启用。三包之间的 `data/` 文件没有同路径项。与客户端 JAR 根目录数据相比，仅 Hopo Better Ruined Portals 和 Lootr、Quark 共用 `minecraft:guarded_by_piglins` 方块标签，三方均追加条目，不替换整表。
- **Quark 留存图腾**在最终死亡且有掉落物时生成，PvP 也适用。生存玩家只能领取自己的物品，创造模式可代领。再次死亡保留旧图腾。左键敲击图腾，直到取完，装不下的物品会掉在地上。Curios 保留饰品，图腾不保存经验。
  - 精简隔离服用游戏客户端测试，未启用 Vouch。角色主背包有 17 颗绿宝石，挎包里有 3 颗。死亡后退出再重连，只有一个图腾。测试代码触发复活和领取，另一名模拟玩家取不到物品。物主取回全部 20 颗，后续敲击没有重复领取。图腾消失，挎包仍在饰品栏，包内已空。停服后核对存档，主背包仍有 20 颗。
  - 另用两名模拟生存玩家触发普通和 PvP 死亡掉落事件，两座图腾同时存在。另一人取不到物品，物主取回 3 个苹果和 5 根胡萝卜。实际救援、连续死亡和区块卸载待[联测](#首测清单)。
  - Satchels 1.2.0 在 `keepInventory=false` 时会跳过非死亡的玩家数据复制。[启动脚本](overrides/server/kubejs/startup_scripts/satchel_return.js)只在这种情况下复制挎包内容。隔离客户端首次穿过末地返回传送门并触发终末之诗，返回主世界后背包里仍有 17 颗绿宝石，挎包里有 3 颗。
- **不同玩家的女仆互不扣血**。[双端脚本](overrides/server/kubejs/startup_scripts/maid_friendly_fire.js)沿用 Promaid 的伤害来源判定。只有攻击和受击的女仆都有关联主人且主人不同，才取消这次伤害。
  - 在启用 PvP 的隔离服，分别模拟主人离线和两名主人在线但分属不同队伍。无脚本时双向近战让对方从 20 降至 18，箭命中后从 20 降至 16。启用后均保持 20。女仆打僵尸仍造成 1.92 点伤害，僵尸打女仆仍造成 3 点伤害。
- **Alterna 回收**。隔离专服用模拟玩家对照主手和副手、背包有空位和满包四种情况。换槽后，原快捷栏里的 13 个苹果在四组中都被覆盖。加上[回收脚本](overrides/server/kubejs/startup_scripts/alterna_return.js)后，四组都保留了 13 个苹果并收回一把三叉戟，满包的两组要先腾出空格。
- **附魔**：普通附魔台用 Easy Magic，矩阵附魔台用 Quark。Jade Enchantment Table Info 看附魔台信息，Enchantment Descriptions 解释附魔效果，提示对象不同。
- **远景**：Distant Horizons 3.5.0 处理远景地形，Separate Sable Render Distance 2.1.2 延长 Sable 物理结构的显示距离。两者都带 `assets/distanthorizons/shaders/apply/blaze/frag.fsh`，内容不同。客户端日志确认后者已加载，未确认实际使用哪一份着色器。开启远景后，待检查飞行器跨越原版视距时是否消失或闪烁。
- **结构**。Towers of the Wild、Formations 和 Explorify 都有塔。Hopo 和 Moog’s Ocean Structures 都增加海上探索内容。主题相似不表示建筑相同。
- **冰区结构**。Epic Igloo 1.0.5 有接头引用缺失的 `epic:additions`，已有的 `epic:addon` 接头不匹配，未替换。雪屋附属房间可能缺失。
- **[面粉和生面团](#探索引导)**。两种石磨都磨出森罗厨房的面粉。水洗、搅拌和工作台和面做出的生面团可以堆叠，也能拉面和包馅。机械动力[磨粉](overrides/server/kubejs/data/create/recipe/milling/wheat.json)的时间、额外面粉和种子概率不变。
  - **铜粒**。拆铜锭和水洗粉碎粗铜的配方各产出 9 个 `create:copper_nugget`。粉碎凝灰岩也能洗出铜粒。单人实测，铜粒只显示名称和来源 `Create`，小麦面粉和面团仍有单独放入合成栏的转换提示。
  - **统一范围**。按专服 JAR、运行时原料标签和配方产物核对，未发现还需合并的同材质锭、粉或板。机械动力的小麦面粉和面团都能单独放进合成栏，[一换一转成统一的材料](overrides/server/kubejs/data/wanzi/recipe/unify/)，不能反向转换。[REI](overrides/client/kubejs/client_scripts/unified_materials.js) 不显示这两种物品和两条转换配方。普通生面团和幽匿面团仍可共用 `c:dough`。
  - **保留不同用途和外观**。机械动力和 No Man’s Land 的蜂蜜苹果分别恢复 8 和 7 点饥饿值、12.8 和 7 点饱和度，分别保留注液和手工做法。红绿辣椒、不同岩层的矿石，以及下列建材和容器也不合并。
- **配方**。本版客户端锁定的模组和外置数据包根目录下有 9,313 个配方 ID，17 个重名。蜂蜜苹果注液保留 Create 版，森罗厨房 16 条菜板配方采用 Fair Chopping Board 版。单人副本另查到了 6 条皮革回收和 22 条皮甲升级配方。两个酒馆系列模组都能合成蓝色吊灯，所需材料不同。
  - **食物和手册**。书加胡萝卜做玩家手册，多加一份糖做女仆手册。小麦、鸡蛋和枫糖浆瓶做两个枫糖馅饼，多加一桶牛奶做一个煎饼，返还玻璃瓶和空桶。
  - **装饰**。紫色水生石岩画用紫色染料。
  - **仓储**。14 种原料按九宫格合成 Crate Delight 的箱或袋。按[转换配方](overrides/server/kubejs/server_scripts/recipe_conflicts.js)，有 Quark 外观的加一根线，苹果箱和四种鱼箱也能加一根木棍换成 No Man’s Land 的苹果箱和鱼桶。保留原有拆解配方。
  - **建材**。十种木材书架、圆石砖和苔石砖先做 No Man’s Land 版，单独放进合成栏就能换成 Quark 版。四份小麦做四块 Quark 茅草，两块可换一块 No Man’s Land 茅草。移除重复的橡木书架和讲台配方，已有方块不变。
- **手臂动画**：12-12 客户端日志中，抽查的 204 条 `Duplicate client extensions registration` 新旧对象标识相同，都是 `cocktail_decor` 自身的 `DecorArmAnimation`，没有证据表明是两个模组争用。待重连后检查手持蜂蜜瓶等物品的动作。
- **改键界面**。Controlling 扩展原版列表，用 [Keybind Atlas](#选装取舍) 显示键盘图和切换预设。
- **望远镜与快捷栏**。`Z` 同时绑定望远镜和随手查。`C` 同时绑定快捷栏交换和缩放，想分开使用可[单独改键](#升级旧客户端)。旧实例还要检查「脱离扫帚」是否占用 `C`，否则骑扫帚时松开 `C` 会脱离。
  - [新实例](overrides/client/configureddefaults/options.txt)按 `X` 与女仆语音聊天。

### 已装但有风险

| 项目 | 待排除的风险 |
|---|---|
| Slime Minibiome 1.1.0 | 作者说明项目已归档，仍接受严重错误和崩溃报告。黏液泥可替换 `#minecraft:sculk_replaceable` 和 `#c:ores` 中的方块。扩散是否会破坏矿场附近的矿石待实测。上游曾收到[方块缺名](https://codeberg.org/snowdropp/slime_biome/issues/2)和 [Fabric 1.21.1 缺模型](https://codeberg.org/snowdropp/slime_biome/issues/6)反馈。当前 NeoForge 版在三种资源预设和切回默认后，黏液泥、黏液层均有中文名和物品模型，合并字幕译为「史莱姆合并」。 |
| [Better Loot Zibura 2.2.4](https://modrinth.com/mod/XdmLK51k) | 作者提示部分专服可能出现空箱，异常退出可能多刷。2.2.3 隔离服对 48 张战利品表各抽取 256 次，未见空结果。9 张表在不同游戏时刻的结果有差异。从同一存档快照用相同随机种子对照，无耐久物品修正前后，12,288 次抽取的物品种类、数量和损耗均一致。两个模拟玩家各自开同一个 Lootr 箱，一人取空。正常重启后，空箱未补货，另一人的物品未变。真人重连、异常断线和后室奖励还需[联测](#首测清单)。 |
| Create: Let The Adventure Begin 4.1.1 | 上游的国王城堡开箱事件会关闭 `commandBlockOutput`，大小水车和风车的命令链会先关闭再开启 `sendCommandFeedback`。本包已[阻止这 7 处写入](#结构命令反馈)，保留世界当前设置。 |
| 客户端字体重载 | 聊天文字绘制曾在 `BitmapProvider` 上传字形时报 `Image is not allocated.`。新版[同步字体缓存查询与重载](tools/wanzi_compat/src/main/resources/coremods/font_reload.js)，防止重载时回填旧缓存。默认光影下重连并连续两次按 `F3+T`，两次都收到中文聊天消息，未复现崩溃。仍需在长时间游玩中观察。 |
| Quark Oddities 1.21.1 | 其他整合包在 NeoForge 21.1.230 上报告过[关闭背包界面后丢物品](https://github.com/VazkiiMods/Quark/issues/5658)。另有[留存图腾离开区块后消失](https://github.com/VazkiiMods/Quark/issues/5372)的报告，原作者后来未再复现。本版已启用留存图腾，首次离开区块和重连测试先用普通物品。 |
| Quark 4.1-491 及前置 | 沿用 Zeta 1.1-41。社区报告过 [1.21.1 客户端注册按键时崩溃](https://github.com/VazkiiMods/Zeta/issues/83)，触发组合未定；内嵌的 [Biolith 3.0.14](https://github.com/TerraformersMC/Biolith/issues/73) 可能沿用上个单人世界的群系数据。需测试客户端启动和连续换图。 |
| Satisfying Buttons 2.0.0 | 旧版有第二次进世界时崩溃的报告，已关闭但未注明修复版本。[#7](https://github.com/txnitxnichopper/SatisfyingButtons/issues/7) |
| More Fossils 3.0.1（双端） | 注入世界生成，与 FTA 的兼容待确认。 |
| Bigger Better Statue 1.0.0 | 引用客户端渲染类的 Mixin 放在通用段，专服放雕像时可能报 invalid dist。 |
| Liubai 1.0.3（仅客户端） | 剔除实体、方块实体和粒子渲染，要和 Create、Sodium、Iris 一起看画面。 |
| Punchy! 3.2c（仅客户端） | 闭源，只在 Discord 收问题，3.2c 的发行说明只写了“常规修复”。铁矛蓄力和特殊攻击收招的第一人称重叠已由客户端脚本修复。待复测联机旁观、切换惯用手和资源重载后与 Vintage Animations、Spyglass Improvements 的配合。不要装 Hold My Items，Punchy 会报冲突。 |

## 已知问题与补丁

<a id="史莱姆合并"></a>**吞了物品的史莱姆不参与合并。** 隔离服让 4 只小史莱姆各带 1 颗钻石。合并会直接移除其中 3 只，不触发死亡掉落，击杀合并后的史莱姆只能取回 1 颗。Wanzi Compat 1.4.20 [检查发起者和目标是否带有物品](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/SlimeMerging.java)。复测时 4 只仍各带 1 颗，击杀后掉齐 4 颗。另 4 只空腹史莱姆仍能合成 1 只。混合组观察期间绿宝石未丢，4 只空腹个体也尚未合并。

**黏液泥按工具的时运等级掉落黏液球。** 原掉落表读取了挖方块时不存在的攻击者参数。[修正后](overrides/server/kubejs/data/slimebiome/loot_table/blocks/ooze.json)普通工具有 30% 概率掉 1 个，时运 I 起必掉，数量上限为时运等级加 1。隔离服用普通钻石锄抽取 30 次共 9 个，用时运 III 钻石锄抽取 12 次共 31 个。

<a id="蓝图炮保护"></a>**蓝图加农炮不能替换或清空[黑名单](overrides/server/config/createfastschematiccannon-common.toml)里的方块。** 要改建，请先手动拆除。名单覆盖当前注册的 11 种锅炉热源，以及流体储罐、物品保险库、蒸汽引擎、汽笛、大型水车和粉碎轮等 10 种方块或部件。按方块 ID 判断，独立放置的营火、炉灶等也受保护，不会自动识别其他多方块结构。

Fast Schematic Cannon 2.6.5 在扣料前检查目标方块。[内置补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/CannonTargets.java)还检查门、床等跨格放置的另一格。两者读取同一份名单，不影响手动放拆和其他建造工具。构建补丁时会用上游 JAR 声明的版本核对精确依赖，防止两端在启动时才发现版本不符。

这项保护阻止了加农炮替换锅炉下方的热源。Create 的[大型蓝图内存增长报告](https://github.com/Creators-of-Create/Create/issues/10838)未指明与锅炉有关；本包未复现内存泄漏，也未验证所有大型蓝图的内存占用。

<a id="退出保存"></a>**单人世界退出时卡在保存界面。** 两次线程采样都看到 Villages & Pillages 2.0.0 的避树查询在等主线程读区块，主线程却在等卸载。Slopstrocity 1.0.0 也有同类问题。Villages & Pillages [旧版修复](https://github.com/Faboslav/villages-and-pillages/pull/3)没有覆盖当前调用，[2.0.1](https://modrinth.com/mod/klXONLDA/version/GfHsyvpo) 仍从世界读取结构。Wanzi Compat 1.4.11 让两处避树逻辑都在[当前生成区域](tools/wanzi_compat/src/main/java/wanzi/compat/ArenaTrees.java)查结构，不改女巫村和竞技场的避树范围、概率或普通树苗生长。

退出时还有一处等待：未就绪的卸载任务会反复排回队列，耗尽主线程这一轮的时间，导致区块任务一直得不到执行。两次采样都看到 2,556 条待办，生成任务仍占用 552 个区块。现在[停服](tools/wanzi_compat/src/main/resources/coremods/shutdown_budget.js)时每轮按 [1 毫秒](tools/wanzi_compat/src/main/java/wanzi/compat/ShutdownBudget.java)检查是否继续卸载，随后主动轮询区块任务。没有总超时，不丢弃任务。双端整类比对确认正常游玩和最终保存逻辑未变。退出和重进见[构建核查](#模组更新核查)，建筑周围的树木分布待[联测](#首测清单)。

### 主菜单音乐

冷启动时，第一首曲子还没拿到声道就被判定为已结束，主菜单又安排了一首。实测两段 `Featherfall` 相隔约 3 秒开始，随后同时播放。快速切歌时，已取消的曲子也可能在解码完成后响起。

[客户端补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MusicStart.java)让首曲等到声音引擎就绪，拿到声道前一直保留待播状态。曲目开始播放前再检查是否已取消。唱片和普通音效仍走原来的播放流程。

隔离客户端冷启动 3 次，主菜单最多只有一条音乐声道。首曲等了 39 刻才拿到声道时没有重复请求，连续自动播放超过 600 刻的录音也有声。在主菜单按 `Y` 可以切歌。人为延迟 185 毫秒、间隔两刻连按 `Y` 时，只有最后一首响起。重载声音后可再次切歌，停止后活动音乐声道归零，录音末尾静音。实体设备听感和多人场景见[首测清单](#首测清单)。

### 客户端显示和输入

- **启动时出现「版本检查警告」**。点「禁用版本检查」即可关闭 NeoForge 全局模组更新检查。「继续」只跳过这一次。新客户端已在 [config/fml.toml](overrides/client/config/fml.toml) 中设置 `versionCheck = false`，保留 SMSN 的提醒开关。用同一套模组复测，开启时弹窗，日志有 35 条 `Starting version check`；关闭后，新装和已有实例副本都进入主菜单，没有这类日志。
- **进服几秒后闪退，原因待查**。丸子星内测中，一名玩家四次在同一位置进服，约 5～11 秒后断开，另一名玩家一直在线。服务端只记录了 `Disconnected`，未见超时或踢出原因。需对照闪退客户端的 `logs/latest.log` 和崩溃报告，排查后在原位置进服、走动 5 分钟并重连，确认游戏不再退出。
- **Linux 进服时出现 NVIDIA Xid 31**。使用 SPBR 预设时，只关光影或同时关闭地图 GPU 预处理都出现过闪退，尚未确定原因。
  - RTX 4070、NVIDIA 620.85.02 下，前三次进服均出现 `Xid 31`（GPU 读地址出错），渲染线程随后在 NVIDIA OpenGL 驱动中调用 `abort`，调用栈一致。两次开启光影时都有 Iris 的 `Invalid texture size: 0x0` 报错，关闭光影后没有这条报错，但仍复现了闪退。
  - Diorama 0.15.1 两次记录 GPU 自检结果不匹配（`NO_MATCH`）。保持光影关闭，将 `diorama/config.json` 中的 `gpuBaking` 设为 `false`，登录约 76 秒后仍出现 `Xid 31`，随后游戏收到 `SIGABRT`。重启系统后，同样设置下登录成功，地图绘出 100 个完整图块，短时游玩未再出现 `Xid 31`。
- **部分文字变成紫黑块**。在世界里按 `F3+T` 重载资源；如果已回到服务器列表，可直接重启客户端。出错时日志显示 `Failed to load texture: minecraft:default/1`。这是游戏运行时生成的一页字形，不是缺少汉化文件。隔离客户端人为移除这页的注册记录后出现同一报错和紫黑块。调用与 `F3+T` 相同的资源重载后，792 个汉字和测试文字的画面与丢页前逐像素一致。
  - 报错当时没有重载资源，同一秒有 31 个表情文件写入缓存。Emojiful 5.2.5 的下载线程会直接写入与字体共用的纹理表。[补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/EmojiTextures.java)让静态表情在客户端主线程注册纹理，下载和解码仍在后台。用 32 个线程加载 1,200 张本地图片，旧版能查到 1,199 张，新版能查到全部。两次测试都没丢字形页，尚不能确定这次丢页就是表情加载引起的。
- **彩色改名**。在铁砧或命名牌的改名框里，把光标放到要变色的文字前。点问号左边的 [`§`](overrides/client/kubejs/client_scripts/anvil_format.js)，再按 `c`，后面的字就变红。想恢复默认样式，再点一次 `§`，按 `r`。把鼠标移到问号上可以查其他颜色和样式。选中文字时，插入符号会替换选区。
- **「滑翔视角」和「挎包位置」错行**。Gliders 1.1.8 按屏幕高度单独定位按钮，退出游戏也不会保存开关。[客户端脚本](overrides/client/kubejs/client_scripts/glider_perspective.js)把按钮放进「挎包位置」右侧的空位，跟随原版列表排版。没有个人设置时默认开启，改动后保存在客户端 `config/wanzi-glider.json`。
- **加载积雪中的覆雪草时崩溃**。[Interactive Foliage 2.3.1](https://github.com/Kart0/mc2-interactivefoliage/issues/47) 在计算环境光遮蔽时传入了空的 `renderType`，[No Man’s Land 1.6.5](https://github.com/Monad-Modding/No-Mans-Land/issues/355) 的 `FrostedGrassModel.useAmbientOcclusion` 因此抛出空指针异常。客户端只把 `snowlogged=true` 的覆雪草交回普通区块渲染，保留其他植被的摆动和交互。
  - 隔离单人世界开启默认光影和环境光遮蔽，放置 9 株带积雪和 6 株不带积雪的覆雪草。原配置复现了进服时的同一异常。新预设下，两种状态在重载区块前后都能显示，客户端正常退出。无积雪的覆雪草和原版矮草仍由 Interactive Foliage 渲染。
- **鼠标调整和灾厄围城**。Mouse Tweaks 2.26.1 的设置和选项、灾厄围城 1.0.13 的「是／否」直接写在代码里。内置模组「未至之境」只在客户端[创建显示文本](tools/wanzi_compat/src/main/resources/coremods/menu_text.js)时按当前语言查译文，缺译就显示原文，不改按键逻辑、布尔值或配置文件。
- **Profet Mods 设置页**。Profet Settings 1.0.38 的四个侧栏名称、Having a Blast 的设置和预览提示，以及伐木次数和单位写在模组代码里。只补语言文件不会生效。[兼容组件](tools/wanzi_compat/src/main/resources/coremods/menu_text.js)在客户端排版前按当前语言查找译文，找不到就用原文。爆炸样式只翻译显示用的副本，不改选项值。伐木说明另按模组读取的 `vanilla_timber.config.<选项>.desc` 补入[语言表](translations/zh_cn/assets/vanilla_timber/lang/zh_cn.json)。
- **设置页字体**。标题和按钮的内置字体缺少汉字。[三套字体配置](overrides/client/kubejs/assets/profet_settings/font/)保留原有字形，缺字时使用原版 Unifont，覆盖[简中译文](translations/zh_cn/assets/profet_settings/lang/zh_cn.json)中的汉字。侧栏字号小，直接缩放会丢笔画，构建客户端时为「已安装」[单独生成点阵字形](tools/build_release.py)。
- <a id="酒馆龙头"></a>**森罗酒馆的液流被风吹偏，瓶子却照常装满**。森罗酒馆 1.2.0 在龙头口生成液滴，再用原版滴水石粒子表现下落的水和熔岩。Living Wind 1.5.1 会吹动这两段液流。[客户端脚本](overrides/client/kubejs/startup_scripts/tavern_tap.js)只让龙头口的液滴和在龙头方块内生成的下落粒子免受风力影响，不改装瓶判定。
  - 精简客户端用水炼药锅和熔岩炼药锅对照。修复前，液滴最多偏离瓶口中心约 0.45 格；修复后，两种液流各 95 个下落粒子的水平偏移均为 0，旁边的原版对照粒子仍随风偏移。重载资源后再用酒桶接蜂蜜葡萄酒和莫洛托夫鸡尾酒，液流仍对准瓶口，两种酒各装一瓶，桶内余量均从 2 份减至 1 份。
- **切换预设后脚印周围出现缺口或杂色**。Soft Imprints 2.8.0 会记住方块贴图在图集里的位置。重载资源后，原位置可能换成其他物品的透明区域。[客户端启动脚本](overrides/client/kubejs/startup_scripts/soft_imprints.js)在每次重载时清除方块贴图缓存，保留已踩出的脚印。旧实例请按[升级说明](#升级旧客户端)安装，测试结果见[首测清单](#首测清单)。
- <a id="烹饪手持"></a>**翻炒时的手持物**。客户端不再使用[额外的烹饪镜头](#功能与资源重叠)，也不再拦截 Iris 和 Player Animator 绘制双手。[森罗厨房补丁](tools/wanzi_compat/src/main/resources/coremods/cookery.js)只处理摆盘进食。
- **短弯刀格挡时出现两把刀**。短弯刀本身能格挡。主手拿短弯刀、副手拿盾牌时，对空按住右键用的是短弯刀。Eternal Nether 和 Punchy 原本会在同一帧各画一次刀。[客户端脚本](overrides/client/kubejs/client_scripts/hand_animations.js)只在格挡生效期间把持刀的手交给 Eternal Nether，另一只手仍由 Punchy 绘制。格挡判定不变。
  - 单人开启默认光影，分别测试主手短弯刀配盾、主手短弯刀不带盾和副手短弯刀。修复前后各抽查 10 帧格挡画面，第一人称重复绘制从 10 帧降到 0 帧。松手后恢复普通持握，中途换成木棍没有残影。主手改拿铁剑时，副手盾牌正常格挡。
- **特殊攻击结束后主手武器重叠（已修复）**。Fight Club 1.1.2 的重锤下砸、长剑旋转和匕首突袭结束后，Punchy 3.2c 会先恢复普通持握，Fight Club 仍绘制收招下沉动作，原先在同一帧各画一次主手物品。客户端脚本现在只在主手武器处于 Fight Club 收招冷却、且启用两项相关动画设置时让出主手，副手仍由 Punchy 绘制；冷却结束立即恢复普通动画。关闭光影的隔离客户端复测了重锤、铁/钻石长剑和铁/钻石匕首，共检查 63 个收招帧，均只绘制一份主手武器。对空匕首扑击和右键投掷未复现原问题，其他材质未逐一验证。
  - **未见同类重叠**。铁剑分别配普通盾牌、镀金下界合金盾牌、腐化盾牌和红毛丹盾牌格挡，先祖誓约之剑单持或配盾格挡，铁矛蓄力和投掷、三叉戟蓄力和举起待投，回旋镖、迷你手弩、自动弩、配镜弩、弓和弩对空使用。铁长剑、铁匕首和铁矛配盾时对空右键，实际用的是副手盾牌。
  - **机械动力工具**。主副手分别使用土豆加农炮，伸缩机械手夹铁剑或圆石，均只画一份对应物品。皮搋子发射器、抓钩发射器和绳索连接器发射器只测了主副手持握，发射、收绳和建造之杖的手持位置待测。
- **长矛蓄力时出现两把矛**。Fight Club 1.1.1 和 Punchy 3.2c 会在同一帧各画一次主手物品。1.1.2 已自行接管特殊姿势，普通持握和挥动交给 Punchy。[客户端脚本](overrides/client/kubejs/client_scripts/hand_animations.js)不再干预长矛蓄力，仍会隐藏吃喝后的残影。
  - 单人副本中主手持铁矛、副手持盾，先蓄满松手，再次蓄力时换成木棍。抽查 18 个绘制帧，9 帧蓄力由 Fight Club 绘制，普通持握和切换后由 Punchy 绘制，每只手每帧只画一次。完整客户端中，对准高草丛按下左键不会蓄力，移开准星后重新长按才进入蓄力姿势。左右手互换、右键交互和联机旁观待[复测](#首测清单)。
- **吃喝结束后手中仍有食物或饮品**。Punchy 在收手时仍会画出已消耗的物品。脚本只在对应手中的物品已变时隐藏这份缓存模型，不改背包。完整客户端开启默认光影后，8 组单人测试均未再绘制已消耗的物品：主手面包、金苹果和副手苹果吃完后空手，蘑菇煲、蜂蜜瓶、牛奶桶和水瓶用完后显示空容器，两份面包吃掉一份后仍能看到另一份。进食中途换成木棍也能正常停下并显示木棍。
- **PackMenu 7.0.4**：由模组自行解包菜单资源，避免预建目录导致缺图。沿用原版全景，关闭示例徽标。[客户端脚本](overrides/client/kubejs/client_scripts/main_menu.js)在主菜单隐藏推广、支持者名单和重载入口，不改磁盘上的菜单文件。隔离客户端分别用简中新实例和英文旧菜单副本测试，首次打开、从选项返回和重载资源后，10 个默认按钮均只显示 7 个：「单人游戏」「多人游戏」「模组」同宽，语言、选项、退出游戏和辅助功能保留。
- **Sodium 0.8.13**：首次启动会重置捐赠提示，脚本在主菜单和「选项」打开时关闭这两项通知，不替换玩家的配置文件。此前用 Iris 和 Sodium Extra 测试，新装和模拟使用超过三天的旧实例各打开两次视频设置，均无捐赠按钮或弹窗，搜索、光影和画面选项保留。旧实例测试前后的 `sodium-options.json` 内容相同。换用 Chloride 后仍需复查视频设置。
- **烈焰气球、流体粒子和陶器碎片**。[资源脚本](overrides/client/kubejs/client_scripts/compat_assets.js)把气球的两处 135° 旋转拆成模型转向和合法角度，方块和物品都能画出 66 个面。甜浆果酱、发光浆果酱、糖露和核桃巧克力酱的粒子改用各自的静止流体贴图。下界陶器碎片缺少原图，由[构建脚本](tools/build_release.py)生成原创的 16×16 图标。
- **森罗玩偶**。9 个模型的部分面指向 `#missing`，其中 280 号头顶能看到紫黑色块。现在这些面读取玩偶自己的贴图，保留原有坐标和透明区域。从五个角度检查，9 个玩偶均未见紫黑色块。高优先级资源包提供的模型不改写。
- **幼年蜗牛**。Critters and Companions 2.7.1 把坐姿的 6 组向量写成了缓动函数名。客户端沿用缩壳动作最后一帧的姿势，重载后动画缓存里仍有 `sit` 和其余 5 个动作。
- **音效和音乐**。Clockwork 的 4 段弩装填音效写反了文件名中的两个词，Spawn 的海岛音乐还在用 3 个旧曲名。客户端只为缺失路径补上同一份原声。另将[鮟鱇鱼撕咬](overrides/client/kubejs/assets/spawn/sounds.json)和[烂泥巨怪旋转命中](overrides/client/kubejs/assets/slopstrocity/sounds.json)接回模组已有的声音事件。9 份音频都能解码，两个战斗事件均能读到对应文件和中文字幕。
  - **仍缺原声**。Dinnerware 1.1.1 的金属托盘存取和 Slopstrocity 1.0.0 的 10 条待机音效共缺 12 个音频文件。没有用静音或无关声音代替，待上游补齐后复测。
- **药水和风弹**：[客户端脚本](overrides/client/kubejs/client_scripts/compat_assets.js)只在启用对应资源包时修正 50 个饮用模型和 `wind_charge.json` 的非法角度，保留风弹纹理动画和更高优先级的用户覆盖。隔离启动不再出现这些模型的 `Invalid rotation`，手持和使用动作待实测。
- **浅灰色蜡烛**。Vanilla Ultra 1.0.1 把未点燃时的高光贴图命名为 `Light_gray_candle_s.png`，游戏跳过了大写路径。客户端脚本仅在该包启用且缺少小写路径时，复用同包中内容相同的 `candle_s.png`。实测游戏读取的文件与原图逐字节一致。上游的路径警告仍会出现。

- **客户端早期窗口卡住**：把 `earlyWindowControl` 设为 `false`，`.mrpack` 已预置。
- **IMBlocker 5.6.3**：5.6.2 在 NeoForge 1.21.1 上启动崩溃，5.6.3 已修（[#164](https://github.com/reserveword/IMBlocker/issues/164)）。Linux 下切换输入法的效果待确认。
- **Linux 客户端输入法**：启动脚本设置 `GTK_IM_MODULE=xim` 和 `XMODIFIERS=@im=ibus` 才能用 IBus 拼音。启动器升级后要复测。
- **REI「初始化输入法」停在 0%**。只想直接搜汉字时，点「取消」回到「预设」即可。要用 `tieding` 搜「铁锭」，可退出游戏，下载 [Unicode 15.0 的 Unihan 字典](https://www.unicode.org/Public/zipped/15.0.0/Unihan.zip)，不解压，放到实例的 `config/roughlyenoughitems/unihan.zip`。重新进游戏，在 REI 的「输入法」里选「拼音（中文）」。
  - REI 16.0.799 首次启用拼音会联网下载字典，未设置连接和读取超时。用客户端 JAR 单独测试，两次空缓存初始化分别等了 28 秒和 23 秒仍未完成，第二次采样时正在等 HTTPS 握手。下载源不返回文件大小时，下载过程中进度也会显示 0%。本机游戏日志只记录了取消，无法确定当时等在哪一步。
  - 上述字典与 REI 首选下载源的文件逐字节一致。用本地缓存离线测试，拼音模块约 0.4 秒完成初始化，`tieding`、`yuanmu` 和 `xiangzi` 分别匹配铁锭、原木和箱子。游戏内切换和重连待[实测](#首测清单)。
- **Spyglass Improvements 1.5.7**：替换了 Just Zoom。只能用手持望远镜或按住 `Z` 调用背包、腰带栏里的望远镜，支持滚轮调倍率。1.21.1 版停在 2024-08-16。有用户报告打开设置界面崩溃（[#57](https://github.com/juancarloscp52/spyglass-improvements/issues/57)、[#74](https://github.com/juancarloscp52/spyglass-improvements/issues/74)），崩了就直接改 `config/` 里的文件；连续观察一分钟后望远镜可能卡到副手（[#87](https://github.com/juancarloscp52/spyglass-improvements/issues/87)）。
- **资源路径警告**。Create Ultra 2.8 的安山机壳活塞和灰色油桶有 4 张路径无效的贴图。包中已有合法路径，实测能读取活塞法线贴图。Modded Swords x Punchy! 1.5.2 的 `vtaw_Greatswords.json` 和 `vtaw_Longswords.json` 因大写字母被跳过。当前没有安装对应的 `createdieselgenerators` 和 `vtaw_mw`。
- **Itemed arrows 2** 在未加兼容脚本的完整客户端中能加载贴图，但开启 Complementary Unbound 后仍显示原版模型。Veil 解析 `rendertype_entity_cutout` 时有报错，资源重载能完成。[客户端启动脚本](overrides/client/kubejs/startup_scripts/itemed_arrows.js)只在光影开启且实际生效的实体贴图来自 Itemed arrows 时改用对应物品模型。精简隔离实例中，默认光影下的普通箭、光灵箭和迅捷药水箭分别显示对应图标，药水颜色可见。关闭光影后由资源包自行绘制，停用资源包后恢复原版。更高优先级的贴图和绘制异常回退已用脚本测试。完整客户端联机显示待[复测](#首测清单)。
- **[配方查询](#rei-配方覆盖)**。背包、工作台和三种炉子只保留 REI，原版配方书不再遮住物品提示。
- **REI「标签」页显示 `Failed to resolve tags! No tag data`**：隔离专服复现了 [1.21.1 NeoForge 的联机问题](https://github.com/shedaniel/RoughlyEnoughItems/issues/1811)。REI 16.0.799 专服发送标签时加了分帧头，客户端漏了解帧，读取 `request_tags_s2c` 请求编号时只有 3 字节可读。首次查询失败后，铁板、原木和图腾都读不到共用的物品标签。单人直接读本地标签。
    - [本地补丁](tools/PatchReiTags.java)只给 `TagNodes$Client` 的接收器补上 `SplitPacketTransformer`，专服保留官方版。隔离联机首次进服和重连后，连续查询 `curios:charm`、`c:plates/iron`、`minecraft:logs` 均成功，图腾显示标签树。两次都能查到铁板冲压、黄铜混合搅拌、铁矿粉碎和箱子合成。内测服实际加工和配方填入待验证。[上游修复](https://github.com/shedaniel/RoughlyEnoughItems/pull/1979)针对 1.21.9，未包含在 16.0.799 中。
    - 复现构建：用 JDK 21 执行 `java -cp asm-9.10.1.jar tools/PatchReiTags.java RoughlyEnoughItems-16.0.799-neoforge.jar rei-tagfix1.jar`。输入必须是锁定的官方原包，输出路径必须不存在。测试时仅在客户端副本替换原包，不要同时加载两个 REI。
- **机械动力加工页**。双端已装 [REI Create Integration Fix 1.2.1（RCIF）](https://modrinth.com/mod/7wEDGkiK/version/MiD2p4FP)，复用 Create 6.0.10（要求 ≥ 6.0.0）和 REI 16.0.799（要求 ≥ 15.0.0）。重连日志确认 REI 加载了 Create 插件。1.2.0 单人复测能查到铁板冲压、黄铜锭混合搅拌和粗铁粉碎。联机仍需核对输入、输出和实际加工结果。丸子星在铁路调度更新前后都记录到 REI 经 Architectury 回包时 `CustomPacketPayload.Type` 为空的异常。两者版本未变，隔离服重连未复现，仍需核对触发操作。RCIF 不修复[加载失败的配方](#启动日志)。
- **替换查看器的对照测试**：隔离客户端移除 REI 和专用提示脚本，改用 [JEI 19.76.1.484](https://modrinth.com/mod/jei/version/Eynzc0hl) 和 [MezzConfig 0.7.3](https://modrinth.com/mod/mezzconfig/version/20M07wi0) 后能进入单人世界。Create 主插件完成配方注册，但中央厨房 2.6.2b 的 `CCKJeiPlugin` 提交了空分类列表，触发 `recipeCategories must not be empty`。未验证 JEI 铁板页，不据此认定所有机械动力配方都受影响。暂不切换。

### REI 配方覆盖

打开物品栏，指向物品按 `R` 查做法、`U` 查用途，不用先搜索。要找其他物品，在底部搜索框输入关键词，右侧就会显示结果。用滚轮浏览结果，右键点击搜索框即可清空并收起列表。如果连搜索框也看不到，按 `Ctrl+O` 恢复。

看不到合成格时先看上方的工序标签。例如波奇布丁要用冰柜，放葡萄汁和黏液球，冷冻 60 秒后用碗取出。三样冰柜点心的做法见[探索引导](#探索引导)。

[「未至之境」的 REI 插件](tools/wanzi_compat/src/main/java/wanzi/compat/RecipePages.java)按同步到客户端的配方生成 16 类、208 条展示记录。只补查询页面，不增加合成途径，也不替专用机器自动投料。

| 工序 | 能查到什么 |
| --- | --- |
| 世界名酒冰柜 5 条 | 波奇布丁、喜多夹心脆、凉山田筒、冰和黑曜石。显示液体、配料、时间和取餐容器。 |
| 中餐腌菜罐 7 条、冰箱冷冻 2 条、冷藏 3 条 | 皮蛋、酸菜、咸鸭蛋、发酵蛛眼、冰冻馒头和劲凉冰红茶等。冰箱用时按单件显示。 |
| 鸡尾酒桶 1 条、鸡尾酒装饰 43 条 | 对猪灵桶或装饰后的酒按 `R` 查原料。 |
| 批量引潮 47 条、终结 7 条、冷冻 4 条 | 例如末影之眼变海洋之心、皮革变幻翼膜。概率产物单列几率。 |
| 星之嬗变 4 条、炼药锅加工 3 条 | 星之尘的用途，以及蜂蜜、枫糖浆和牛奶炼药锅的加工与消耗。 |
| 工作台混搭合成 3 条、复制鞘翅 1 条 | 混搭木板、原木或石材要留空中间一格。用龙鳞复制鞘翅会保留原件。 |
| 符文锻造 18 条、纹饰发光 2 条 | 对模板按 `U` 查看。展示用铁胸甲举例，实际需用已附魔的物品或已有纹饰的盔甲。 |
| 考古台 58 条 | 上游的操作示例，不能当作 58 条新增合成。 |

单人副本进入世界后有 9,197 条运行时配方。25 条摇酒仍用雪克杯页。此前对照两端配方编号，单人多出 152 条动物资料和箭效模组附带的 `modtemplate:lava_chicken_recipe`。专服不能用熔岩桶和生鸡肉合成烤鸡，联机不显示这条做法。核对时按配方 ID、工序和产物区分，标签和同产物的其他做法不算。查到页面不等于已逐项[实测制作](#首测清单)。

**联机动物页**。Just Enough Breeding 3.3.1 从配方管理器读取资料，专服不发这些记录时，原插件的 6 类展示均为空。[客户端补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/AnimalPages.java)仅在配方管理器里完全没有该插件的配方时，按已装模组和加载条件读取插件自带的定义，交给原插件展示，不写入配方管理器。单人和隔离联机均有繁殖 41 条、驯服 11 条、性情 5 条、信任 2 条、悦灵复制 1 条、转化 92 条。逐格核对可选材料和产物，只有标签内的排序不同。实际喂食和繁殖仍需[联测](#首测清单)。

**查询与填入实测**。单人复核了上表的 16 类、208 条展示和 6 类动物资料。此前单人、隔离联机和重连各跑 462 项查询，均命中动物页的 6 类展示。本版联机重连后的双向查询和实际制作待[联测](#首测清单)。

单人、隔离联机和重连后都能用 REI 填入橡木箱并取出普通箱子。单人测试中有一次填入后第 7 刻合成格仍为空。复测时等到产物出现再取出，用了约 1.76 秒。测试使用软件渲染，不能据此推算正常填入耗时。另在单人副本中从中文切到英文，重载资源后再跑同样的查询，新增工序和动物展示都能查到，填入和取出正常。

### 原版配方书

客户端[按原版按钮贴图移除入口](overrides/client/kubejs/client_scripts/rei_recipe_book.js)，[保持面板关闭并跳过分组和搜索索引](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RecipeBook.java)。不改服务端配方管理器、个人解锁记录和游戏规则。REI 16.0.799 自带开关匹配的是旧贴图，夸克只隐藏按钮时又可能留下展开的面板，两者都不会跳过索引。

- **性能**。用同一单人存档副本对照，Java 21、4 个逻辑处理器、软件渲染。原版默认分组耗时 46 毫秒，后台索引耗时 1.64 秒；只开 REI 的禁用选项分别为 72 毫秒和 1.39 秒。各测一次，都建了 6,027 组，搜「铁」返回 153 组。补丁启用后原版分组和搜索结果均为 0。后台任务与进世界并行，不能把耗时等同于节省的等待时间，也未证实帧率提升。
- **解锁**。夸克默认启用 `Automatic Recipe Unlock`。在单人副本清空角色的已知配方，空背包登录后又有 7,062 条，包含[七项引导配方](overrides/server/kubejs/data/wanzi/advancement/recipes/)。获取材料触发进度不一定是首次解锁。停用界面后，存档中的 7,062 个配方编号逐项一致。

### 联机和玩法

<a id="居民点避让"></a>**掠夺者营寨与村民住宅重叠**。独立农庄会生成村民，却不属于原版村庄结构集。原先农庄和营寨都避开原版村庄，彼此不避让。现在只在新区块选址时处理，不拆已有建筑，也不改变村庄出生和袭击规则。

[双端补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/SettlementBuffer.java)保留[居民点](tools/wanzi_compat/src/main/resources/data/wanzi_compat/tags/worldgen/structure/settlements.json)，包括 8 种村庄在内共 29 种。[敌对据点](tools/wanzi_compat/src/main/resources/data/wanzi_compat/tags/worldgen/structure/raider_sites.json)共 55 种，另查有掠夺者驻守的桥。把据点的三维边界向各面扩出 32 格，若与居民点相交，就跳过这座据点。普通桥和据点自带的囚笼不单独拦截。两类建筑共用一组候选位置时，本区块按实际抽中的建筑判断；相邻区块按种子、群系和模板预留可能生成住宅的范围，不强制加载邻区块。

- **同种子对照**。杂石平原的 `takesapillage:pillager_camp` 与 `explorify:farmstead` 起点只差一个区块，寨墙、马厩与主屋的范围相交，寨墙还压到了小路和村民出生点。单人先请求农庄区块，隔离专服先请求营寨区块。两边新生成的主屋、道路、两块南瓜田和两个村民出生点位置不变，现场都有两名村民。周围区块的营寨引用从 36 条降到 0，营寨的 20 个敌对实体不再生成。附近的猎人屋、地牢和地下矿井仍在。旧世界副本原地安装后，两座原有建筑都保留。
- **边界测试**。在隔离专服里用真实桥梁部件定点测试，距离按游戏计算的结构边界算，包含地形适配范围。普通石桥在 0、32、33 格都保留；有掠夺者的桥身和桥头在 0、32 格被拦下，33 格保留。另在农庄区块模拟 55 种敌对结构起点与住宅相交，均只保留农庄。
- **扩大抽样**。同一种子下，新旧版按相反顺序计算 6,085 个候选区块的结构起点，不含按模板区分的桥。旧版有 22 对据点和居民点的边界相距不超过 32 格，其中 10 对直接相交；新版两项均为 0。两版位置和边界一致的有 122 处居民点、170 座据点，包括 8 座掠夺者营寨。另有一座城堡和一处马厩只在其中一组生成，按相同顺序复测时两版结果一致。
- **混合结构组可能多避让**。抽样中有一艘小潜艇距竹筏 36 格，仍被跳过。该处也可能生成更大的商船，按商船边界计算只隔 29 格。45 个相关区块同序复测时，居民点全部一致，20 对过近的建筑降至 0，此外只多拦下了这艘潜艇。

**进丸子星时提示「服务器发送含有未知键的注册表」**。如果出现 `slimebiome:ooze`、`slimebiome:ooze_coating` 或 `slimemerger:shlop`，先核对启动的实例和版本。将[官网标准包](https://mc.p3l.me/downloads/latest.mrpack)导入为新实例再连接，不要只补报错的模组。

<a id="后室救援"></a>**后室倒地后获救，倒计时消失**。Extractrooms 2.3.0 和 PlayerRevive 2.1.3 原先都以最高优先级处理死亡。后室先把倒地玩家移出小队，清掉计时和返回点。附近有空位时玩家可能重新入队，但原来的返回点已经丢失。

[Wanzi Compat 1.3.1](tools/wanzi_compat/src/main/resources/coremods/backrooms_death.js) 让 PlayerRevive 先判断能否救援。隔离服用模拟玩家分两次测试，分别由同队玩家和另一支满队的玩家施救。倒地 118 刻后检查，获救者都保留了原队伍和返回点，倒计时恰好减少 118 刻，服务器仍在同步剩余时间。再次倒地并放弃后只结算一次。主世界的救援和放弃也通过了测试。

模拟玩家无法登录，所以救援测试在未装 Vouch 的隔离服上完成。丸子星保留 Vouch，登录后的倒计时显示和实际撤离待[两人联测](#首测清单)。

<a id="结构命令反馈"></a>**国王城堡、水车和风车的命令反馈**。Create: Let The Adventure Begin 发行版 4.1.1 在 NeoForge 中显示为 4.1.0。[函数脚本](overrides/server/kubejs/server_scripts/ltab_functions.js)去掉 4 条游戏规则命令，保留其余 34 条命令。[启动脚本](overrides/server/kubejs/startup_scripts/ltab_mills.js)只拦截三种机械模板中紧挨自动装配命令的那条关闭反馈命令，旧区块里尚未启动的同款命令链也适用。管理员指令和其他命令方块照常工作。

升级时按[旧实例说明](#升级旧客户端)复制两份脚本。补丁保留现值，无法推断旧版曾改过哪些世界。只想核对时，在有权限的游戏内输入 `/gamerule commandBlockOutput` 和 `/gamerule sendCommandFeedback`，不用在末尾加值。更新模组时，重新对照四个函数和三个结构模板，运行 `node tests/test_ltab.js`。

- <a id="摆盘进食"></a>**右键吃森罗厨房的摆盘菜，食物槽不变**。森罗厨房 1.7.0 原本就按每口结算饥饿值和饱和度，但 EternalAppetite 1.3.1 在 Renourished Delight 3.5.0 识别菜品前就结束了处理。[Wanzi Compat 1.4.10](tools/wanzi_compat/src/main/java/wanzi/compat/MealFinish.java) 只在吃到一口后让服务端按实际菜品更新食物槽，不重复加营养或扣份数。
  - 隔离专服用模拟玩家逐一吃了 64 种摆盘菜（本体 38 种、附属 26 种），另测副手拿苹果、准星移开和满饥饿值。修复前 67 组都没记入食物槽，修复后全部记入正确的菜品，饥饿值、饱和度和剩余份数与原包一致。
  - 单人空手右键吃四口辣子鸡，客户端和内置服务端的饥饿值均为 1 → 6 → 11 → 16 → 20。原有苹果加成保留，辣子鸡只占一格，收空盘不续时。

- <a id="女仆喂食"></a>**女仆反复喂食，食物槽不更新**。Renourished Delight 3.5.0 用三格食物槽替代原版饥饿条，`needsFood()` 始终返回真。车万女仆 1.5.4 据此判断主人还饿，又直接调用 `Item.finishUsingItem`，跳过了食物槽和尝新记录。饱和度仍会增加，达到 20 后再喂也不会更高。
  - [Wanzi Compat 1.4.8](tools/wanzi_compat/src/main/java/wanzi/compat/MaidFeeding.java) 只让女仆用普通食物填空槽，同种食物的加成到期后才会再喂。玩家仍可自己续时或换菜。女仆[通过物品栈完成进食](tools/wanzi_compat/src/main/resources/coremods/meal_finish.js)，每份只触发一次进食完成事件。
  - 隔离专服用模拟玩家连续触发 8 次喂食。修复前扣了 8 个苹果，食物槽和尝新记录都是空的。修复后只扣 1 个，两处都记下苹果，饱和度从 5 升到 9.4。加成到期后又喂了 1 个，尝新仍只算 1 种。给女仆 4 种普通食物时，前三种各扣 1 份，第四种没动。
  - 主人生命不足一半时，即使三格已满，女仆仍能喂一个金苹果救急，不会接连消耗。蜂蜜解毒、牛奶解除虚弱都有效，空瓶、空桶和蘑菇煲的碗正常返还。
- **餐盘和机械手喂食的尝新进度**。Dinnerware 1.1.1 和机械动力 6.0.10 在这两种情况下会消耗食物，漏发 NeoForge 进食完成事件。[Wanzi Compat 1.3.1](tools/wanzi_compat/src/main/java/wanzi/compat/MealFinish.java) 每份补发一次事件。餐盘自行扣餐和返还容器，机械手沿用手里的物品栈。升级任一模组时须复核[调用点](tools/wanzi_compat/src/main/resources/coremods/meal_finish.js)，避免重复结算。
  - 隔离专服分别试吃苹果、发光浆果、蘑菇煲、蜂蜜瓶和金苹果。每次从盘里扣一份、触发一次完成事件，饮食记录和手持一致。蘑菇煲和蜂蜜瓶分别在盘旁生成一个碗和一个玻璃瓶，金苹果正常给予生命恢复和伤害吸收。
  - 两个模拟玩家在同一游戏刻点击盘里的最后一份蘑菇煲，再交换顺序尝试蜂蜜瓶。两次都只有先点的人获得进度，盘中余量归零。吃到蘑菇煲的玩家又连吃了 12 份，仍只记 1 种食物。
  - 隔离单人世界满饥饿时先手持吃苹果，再从盘里吃面包，最后手持吃烤土豆。重进世界后，盘里还剩 5 份面包，客户端与内置服务端都保留了三种食物的记录和 25 点生命上限。再瞄准餐盘吃蘑菇煲，手持吃牛排，双方均记录 5 种食物，生命上限为 32 点。
  - 在同一单人世界调用机械手的使用逻辑给玩家喂食。补丁前，喂胡萝卜会更新食物槽和饱和度，尝新记录仍为 5 种。补丁后，2 根胡萝卜剩 1 根，饱和度从 5 升至 10.1，下一客户端刻就显示 6 种食物。再喂一碗甜菜汤，机械手里剩 1 个空碗，客户端和内置服务端均记录 7 种食物。两次各触发一次进食完成事件。

- **开伞后掉线**。隔离专服测试 Gliders 1.1.8 时，木制滑翔伞放在 Curios 背部槽，胸甲栏留空。`allow-flight=false` 时从 30 格高处开伞，约 4 秒后收到 `Flying is not enabled on this server`。只将该项改为 `true` 后，同样高度能滑翔至落地。丸子星已重启并核对新值，国内和海外各通过两次列表查询和 Pong，实际开伞待联测。[上游同类报告 #102](https://github.com/Jeryn99/Gliders/issues/102)
- **甘蔗种下就掉**：隔离服在同一块临水沙地测试，Barehanded 物理放置后第 1 个游戏刻就出现掉落物，常规站立或蹲下种植到第 60 个游戏刻仍在。玩家反馈切回常规后恢复正常。
- **船上栅栏被推动**：从岸边左键敲击可能推动整船，这是 Sable 的行为。旧版物理放置在普通木板上的栅栏可成为独立结构，但直接点已组装的 Sable 甲板会跳过物理放置。原船是否只有栅栏滑动未确认，更新后需对照甲板复测新放和已有的栅栏。
- **藏宝图闪退**：两份崩溃报告显示，Target Dummy Dependency Fix 1.5 注册的 `moonlight` 让 Civillis 2.0.1 误启用地图联动。处理 `ClientboundMapItemDataPacket` 时找不到 `CustomMapData$Type`。双端已移除训练假人和补丁，[旧实例需清理](#升级旧客户端)，待两人重连验证。
- **容器整理按钮重叠**：Tidy Pockets 1.3.0 已移除，改用 Quark。若仍有两个按钮，检查[旧文件和设置](#升级旧客户端)。
- **Quark 背包**。只开 `oddities` 和 `Backpack` 不够，双端还要安装 [Quark Oddities 1.21.1](https://modrinth.com/mod/qeEEslrN/version/GKlsdzEg)。隔离服加装并重启后，配方管理器中有 `backpack`、无 `backpack_no_hide`。工作台左右两列各放 3 张皮革，中列从上到下放劫掠兽皮、木箱、铁锭。背包占胸甲栏，增加 27 格，清空后才能卸下。
- **矩阵附魔台**。隔离服实测 Easy Magic 21.1.4 会接管普通附魔台，也会替换直接放置的矩阵台。现用[无序配方](overrides/server/kubejs/data/wanzi/recipe/matrix_enchanter.json)将普通附魔台加 1 颗青金石做成矩阵台，并用[排除标签](overrides/server/kubejs/data/easymagic/tags/block/unaltered_enchanting_tables.json)保留矩阵台。复测配方产出 1 个 `quark:matrix_enchanter`，放置目标仍是 Quark 方块；普通台仍由 Easy Magic 接管。
- **原版金合欢树苗手种后掉落**：隔离服在草方块上模拟 Barehanded 物理放置可复现，常规放置的金合欢、橡树和白桦树苗均能留在原地。未确认旧世界当时的放置模式，待在当前世界用主手右键复测。
- **女仆语音被覆盖**：Promaid 1.4.0 内置日语语音会盖过自选语音。双端预置 `config/promaid-common.toml` 的 `jarPackEnabled=false`。联机由专服决定，修改后重启；单人仅在缺少配置时写入。没装语音包时使用车万女仆默认语音。
- **声音物理**：暂不装 Sound Physics Remastered 1.5.5，用户反馈仍有问题，具体触发条件待确认。Sound Physics Perfected 1.17.5 已移除，反编译确认它会包装位置音效，导致车万女仆在 `PlaySoundSourceEvent` 中无法通过原声音对象的 `ICustomSoundBuffer` 播放自定义语音。旧实例更新后可在 `mods/` 检查两款模组的 JAR 是否已移除。
- **Vouch 0.4.1** 的登录命令可能在客户端聊天历史中留下明文密码。
- **Vouch 0.4.1 的 Tab 列表**中，首次登录的测试角色仍不可见，已实机复现。`PreAuthManager.showInTabList` 只发 `ADD_PLAYER`，缺少 `UPDATE_LISTED`。丸子星和[新服预设](overrides/server/config/vouch/vouch.toml)在 `[ui.effects]` 下设 `hide_from_tab_list=false`，保留 `hide_from_others=true`。用 0.4.1 连续读取两次，除 Tab 选项外均与新建配置一致。旧服改 `config/vouch/vouch.toml` 后重启，用两名玩家核对登录前隐身、登录后列表可见。
- **女仆自动聊天**在单人和内测服均关闭。要使用自言自语和登录欢迎语，先确认车万女仆能手动聊天，再在 `config/maid_self_talk-common.toml` 的 `[general]` 下开启 `enabled`。女仆互聊另有 `[inter_maid_chat]` 开关。`[general]` 下的 `toolCallEnabled` 控制自动聊天时执行动作，可能改变游戏状态并增加模型用量，可保持关闭。
- **Create Stuff 'N Additions 2.1.5a** 默认禁用踏云附魔效果。双端预置 `config/create-stuff-additions.toml` 已设 `enableAboveCloudEnchant=true`，修改后要重启，服务器会同步配置。

### 启动日志

- **村庄的气球脚手架**。Create Aeronautics Discovery 2.4.0 的沙漠、平原、热带草原、雪原和针叶林村庄各有一份气球模板，把拼图方块的替换值写成了 `minecraft:void`。丸子星开图和预生成时的 5 条 `Unknown block type` 指向沙漠村庄里的 3 处脚手架。保存后这 3 处都是安山合金脚手架，没有残留拼图方块，与此前检查的平原村和雪村一致。气球外观和填充情况待进服查看。
- **悬挂实体位置异常**。出生区预生成时出现 1 条 `Block-attached entity at invalid position`。日志坐标在预生成范围外，主世界未保存对应区块，尚未确定受影响的实体。
- **油门杆方块实体**。丸子星升级前后均出现过 `Failed to create block entity simulated:throttle_lever`。此前加载区块时，油门杆记录对应的位置是空气方块。本次出生区预生成未复现，油门杆操作仍待实测。
- **客户端在加载模组时卡住**。一次带帧时间采样脚本的隔离测试中，间隔 11 秒的两份线程转储显示同一处互相等待。KubeJS `2101.7.2-build.381` 持有 `RegistryType$Scanner` 的锁，等待 Sable `2.0.6` 初始化 `PhysicsBlockPropertyTypes`。初始化该类的线程又在等这把锁。此时还没启动单人世界。
  - 另一次隔离客户端冷启动时，间隔 16 秒的两份线程转储显示，同一把锁与 Mixed Litter `1.2.3` 的 `MLActionTypes` 初始化互相等待。本次隔离客户端三次启动中两次在此处互等，一次进入单人世界并正常保存退出。尚未确认触发条件。
  - 现用的[配方书脚本](overrides/client/kubejs/client_scripts/rei_recipe_book.js)仅在界面初始化后移除按钮，不再注册提示绘制事件或转换优先级字符串。
  - 不带采样脚本时，装有 Sable 和 REI 的精简客户端进入了资源重载阶段。完整试用包的 4 个客户端脚本均已加载，零报错、零警告。加上采样脚本后，另一次完整客户端测试通过了脚本加载并进入单人世界。仍需多次冷启动到主菜单，再进入世界检查背包和工作台的提示。尚不能确认互相等待已完全消除。
- **本轮新增模组**均出现在隔离客户端的加载日志中。Stagecoach 的 Diorama 适配已加载。Fight Club 和 PlayfulCats 的动画文件报错见[选装取舍](#选装取舍)。
- **方块状态和模型警告**。每次重载仍有 100 条方块状态警告，涉及过山车轨道材料、血液、未完成的鸡尾酒和示例方块。另有 39 条模型引用警告，其中 34 条来自 Nightlights 的灯串。物品栏抽查黑色彩灯能正常显示，不能据此确认每种颜色和放置状态。实测时还要检查轨道转弯、液面和灯串连接处。
- **`Unknown recipe category`**。停用[原版配方书](#原版配方书)分组后不再出现。警告数不能用于判断 [REI 配方覆盖](#rei-配方覆盖)。
- **海兔黏液块**：Critters and Companions 2.7.1 与森罗酒馆：至臻 1.0 同时修改移动时的第一处水中判定。从 [Wanzi Compat 1.1.0](tools/wanzi_compat/) 起，在第一处依次判定水、岩浆爱好者和海兔黏液块，第二处保留 Critters 原逻辑。隔离双端不再报 `@Redirect conflict`。升级两模组或 NeoForge 前须重新核对调用点。实际速度和跳跃待测。
- **家具座椅**：Create/Sable Compat 5.0 跳过未安装的家具模组，但已登记 16 个 Quark 座椅方块。另有 `Contraption.moveBlock` 局部变量不匹配警告，不能据此断言座椅全部失效。
- **远景**：Chunky 1.4.23 预生成快于 Distant Horizons 3.4.1 处理时，远景可能出现空洞，当前未复现。单人和专服都在 `[common.worldGenerator]` 设置 `generatorPlan = "CHUNKS_ONLY"`、`chunkGeneratorMode = "PRE_EXISTING_ONLY"`，只从已有区块制作远景，未探索区可能暂时不可见。批量预生成前把 `generatorPlan` 设为 `DISABLED` 并重启，等 Chunky 完成、保存后再恢复上述设置并重启。客户端渲染[默认关闭](#按键和画面)。
- **Nether Exotics 1.3.1 和 Create Stuff 'N Additions 2.1.5a** 在专服上尝试加载客户端类 `AbstractClientPlayer`，报 `invalid dist DEDICATED_SERVER`。与升级前相比，丸子星新增的一条报错来自 Nether Exotics 的披风代码 `CapePlayerMixin`。专服跳过这两处注入后正常启动。
- **配方**：[双端数据覆盖](overrides/server/kubejs/data/)处理原先报错的 11 条配方。三种帆分别用紫珀块、核桃木板和枫木板。[飞天茅台](overrides/server/kubejs/data/kaleidoscope_world_liquor/recipe/barrel/maotai.json)用小麦和生面团，[獺祭](overrides/server/kubejs/data/kaleidoscope_world_liquor/recipe/barrel/dassai.json)用面粉，水和空瓶照旧。隔离服已确认改过材料的两种帆和两种桶酿全部注册。原版红树木板配方仍在。旧版红树联动、引用已删除产物的铜脚手架和座椅、缺少 Create Confectionery 的 3 条焦糖配方共 6 条按条件跳过。
- **和面**。`c:flour` 和 `c:flours/wheat` 只含森罗厨房的面粉。用水桶和面只保留森罗厨房的 8 种用量。停用[机械动力的水桶配方](overrides/server/kubejs/data/create/recipe/crafting/appliances/dough.json)和对应解锁，两条转换配方的编号以 `_manual_only` 结尾，避免机械动力再生成需要重复材料的搅拌和冲压配方。拿到生面团就能解锁熔炉、烟熏炉、营火烤面包和黏液球的配方。[蛋糕糊](overrides/server/kubejs/data/create_factory/recipe/cake_paste.json)改用生面团，仍需加热和 250 mB 奶，每次出两份。
- <a id="进度核对"></a>**进度核对**。整合包未安装蜜蜂领域，双端都跳过[「嗡嗡嗡~~」及其三项专属进度](overrides/server/kubejs/data/kaleidoscope_dim_wine/advancement/)。[凝碳之谜](overrides/server/kubejs/data/kaleidoscope_dim_wine/advancement/the_bumblezone_carbocretin_powder.json)改接在原分支的根节点下，用动力冲压机压凝灰岩就能获得凝碳粉。后室的隐藏挑战[胡迪尼](overrides/server/kubejs/data/extractrooms/advancement/houdini.json)原本用没有物品形式的传送门作图标，现改用红色警示牌，保留超时逃离条件和 50 点经验奖励。
  - **[进度与公告](#探索引导)**。隔离专服加载了 5,807 项进度。单人加载 5,808 项，其中 709 项带显示信息。单人世界已核实「未至之境」的 21 项自制目标均已加载，双端判定和奖励不变。凋零的「一命制胜」只检查参战者的总死亡次数是否为零，不要求组队。[公告链接](tools/wanzi_compat/src/main/java/wanzi/compat/AdvancementLinks.java)只处理标准进度系统消息，点击时用进度类型、标题和说明匹配本人的进度树，不发命令。分页[定位补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/GuideTab.java)仅在客户端加载。
  - **[探索引导](#探索引导)**。单人和隔离专服都试过连种两株南瓜，只记一次，补种西瓜才完成。在测试区登记树脂采集点的结构范围，进入后即完成，不必取树脂。联票读取个人进度：用运输船、模拟车厢和滑翔记录集齐三段；另用已有出行记录验证蜻蜓和发条翼翅都能算飞行。两种飞法不能抵一次乘车，两人也不能合凑一张票。自然生成的采集点进度和实车换乘待[联测](#首测清单)。
  - **实用技巧**。新增进度前，先对照原版和已装模组的触发条件与玩法目的。原版的播种、机械动力的水洗和潜水、海洋模组的沉船和神殿探索、凋零的「速战速决」和「一命制胜」，都不另设同类目标。[三项新目标](#前中期实用技巧)只认使用工具或搭好指定结构，不认捡起材料。两项[配方解锁](overrides/server/kubejs/data/wanzi/advancement/recipes/)只记录已知配方，不进探索页，不发物品和经验。
  - **实测**。单人和隔离专服都测了搭建。专服副本不装 Vouch，两名模拟玩家分用算盘和抹泥铲各记一步，只有自己用过两件工具才完成。无容器、漏斗侧向或被锁都不算，接对后烟熏炉里的熟鲑鱼进了木桶。一格水源或混入流水不算，两格水源都变成了上升气泡柱。每项首次达成时，两人各收到一条公告。专服副本另测种子袋，普通播种 1 格、潜行播种 9 格，火把箭命中石墙后留下壁挂火把。标准专服的未登录模拟角色不能操作方块，真人登录和重连待[联测](#首测清单)。
  - **面食进度**。单人和隔离专服用探针模拟拿取、合成和进食，先做干粮、尝完三样再和面也能完成。捡起或拆开袋装面包不算合成，拿到三样面食不算吃过。专服两人分吃、重复吃饺子都没凑齐三样。本人吃完最后一样才完成，两人各收到一次公告。从同一个橡木餐盘轮流取食，进度也只记给吃到的人。三项都不发奖励。真人分工和重连待[联测](#首测清单)。
  - **幸运药水**。在大风车或城堡宝箱里找两瓶幸运药水。直接喝一瓶完成「交个好运」。另一瓶用动力搅拌器加兔子脚，装瓶喝下完成[鸿运当头](overrides/server/kubejs/data/create_ltab/advancement/gladstone_gander.json)。原判定要求幸运 II，实际配方给的是幸运 IV。现在检查喝下的药水，不会把其他来源的幸运效果算进去。
  - **[考古](overrides/server/kubejs/data/archeological/advancement/)**。Archeological 1.2.2 有六项进度的判定代码没有接到游戏事件上。现在打开考古台、取得符文、岩刻、暗色石片或古代遗物、亲手合成任一种塑像，都由原版进度系统记录。八项进度共用一页，先找到遗物再开考古台也算。拿到钥匙和用钥匙开启远古宝库仍分开记录。
- **战利品**：酒馆竹桶、6 个玩偶、两项进度奖励和 `create_sa:blocks/propeller_render_prop` 共 10 张表只在所需物品存在时加载，保留原奖池。隔离服启动和重载均未再报这 10 张表的解析错误。可选联动装齐后的实际掉落未测。
- **Curios 饰品槽位**。车万女仆和 Promaid 为女仆和枪弹天使各声明了 `scroll`、`spellbook` 和 `feet`。脚部槽由 Relics 提供，移除后多了两条 `feet is not a registered slot type!`。剩余模组没有向该槽添加物品。加上 Gliders 为玩家声明的 [`cape`](https://github.com/Jeryn99/Gliders/issues/140)，共 7 条未注册报错。5 种滑翔伞仍可使用背部槽。`keepCurios` 只管死亡结算。
  - 隔离服通过 Curios 接口给玩家、女仆和枪弹天使各装备一把木制滑翔伞。保存实体数据再读入，三者的伞都留在背部槽且被 Gliders 识别。玩家断线重连后仍能开伞。女仆和枪弹天使的界面穿戴与重连后效果待[联测](#首测清单)。
- **女仆动作**：仅修正 Promaid 1.4.0 自带 `bullet_angel` 动画的 4 处多余括号和 193 处车万女仆 1.5.4 不支持的 `ctrl.elytra_fly`，保留优先级更高的自定义动画。原版资源和嵌套括号样例通过离线测试。脚本以离地、不在水中且未乘骑近似飞行，自定义包重载、跳跃、飞行与落地姿势待实测。
- **世界启动时的首刻停顿**：使用旧补丁时，12 月 15 日抽查的 5 次隔离单人启动和丸子星 5 次开服都停顿了至少 10 秒。主线程在 Promaid 1.4.0 的 `BlueprintFileIo.scanExternalBlueprints` 读取或整理建筑蓝图。未装 BlueMap 也会出现。重连到已启动的服务器时无需重复预加载。
  - **[Wanzi Compat 1.2.0](tools/wanzi_compat/src/main/resources/coremods/blueprint_warmup.js)** 在服务端主线程每刻扫描一批蓝图。大文件仍可能拖慢单刻。若主线程提前查蓝图，会一次补齐余下内容，避免手册或在建任务找不到建筑。
  - **丸子星原档**。升级前后各看一次开服日志，两次均注册了 80 张蓝图，蓝图目录下的文件和内容未变。旧版第 0 刻连续 10 秒没有进展，新版未再触发该告警，启动期间仍有一次落后 2.4 秒的提示。从 `Done` 到注册完全部蓝图，耗时从 19.0 秒增至 23.4 秒。这次没有测玩家首次交互时间。
  - **隔离专服的首次响应平均从 15.9 秒缩短到 3.0 秒**。同一存档各用两个副本，Java 21、4 GiB 堆上限、6 个逻辑核，205 个模组文件，4 个外置世界数据包均启用。从 `Done` 后第 1 秒开始每两秒发一次 `time query gametime`，下表均从 `Done` 计时。

    | 兼容补丁 | 首次指令响应 | 79 张蓝图全部注册 | 启动时的主线程停顿 |
    |---|---|---|---|
    | 1.1.0 | 17.3、14.6 秒 | 16.9、14.4 秒 | 两次均在第 0 刻停顿超过 10 秒 |
    | 1.2.0 | 2.8、3.1 秒 | 14.8、15.2 秒 | 未触发 10 秒告警，仍有 2.6 秒左右的 `Can't keep up!` 提示 |

  - **开服后立即查蓝图仍可能卡住**。另一次测试在第 5 刻读取大型建筑和目录，等了 8.6 秒。两版均核对了 79 个蓝图 ID、共 5,432,157 步的建造列表和材料清单，逐图步数和两份列表的哈希一致。5 次测试均保存了 12 个维度并正常退出。
  - **单人首次交互平均提前了 7.9 秒**。基于 `20261215-695f4a8`，当时尚未优化 Punchy 或改动配方书脚本。每次从同一存档的副本启动。先测新版再测旧版，第二轮交换顺序。客户端有 260 个模组文件，用 RTX 4070、1080p、默认光影和材质，视距 10、模拟距离 8、远景关闭，Java 堆上限 6,400 MiB。两版均未手动加道路参数。下表从内置服务端开始启动计时，不含启动游戏或选择存档之前的等待。

    | 兼容补丁 | 第 1 刻 | 加载画面消失 | 服务端收到首次交互 | 返回全部 79 张蓝图的目录 |
    |---|---|---|---|---|
    | 1.1.0 | 18.8、20.1 秒 | 29.8、38.1 秒 | 29.8、38.1 秒 | 29.8、38.1 秒 |
    | 1.2.0 | 7.6、7.5 秒 | 23.9、25.7 秒 | 23.9、28.2 秒 | 26.7、28.5 秒 |

    玩家和世界就绪、加载界面消失后，客户端立即发消息，服务端收到后随即查询蓝图目录。旧版两次都在第 0 刻扫描蓝图时停顿至少 10 秒，新版未触发这条告警。四次均保存了 12 个维度并正常退出。

    **刚进世界就查手册仍要等**。新版两次收到消息时分别已载入 70 和 75 张蓝图，补齐目录各用 2.76 和 0.29 秒。第二轮接收消息本身就等了 2.50 秒。两次从画面就绪到目录返回都用了约 2.8 秒。

    从内置服务端启动到查完目录，旧版两次都没有 Full GC。新版两轮分别发生 2 次和 1 次，最长分别暂停 0.83 和 1.04 秒。三次回收前堆已用到 6,387–6,400 MiB，日志均为 `G1 Compaction Pause`。另用 8 GiB 堆上限测试时，系统可用内存不足，测试自动中止，无法判断加大堆能否减少停顿。

    一次旧版测试在首次交互后又停顿了超过 31 秒。当时是世界的第 204 刻，First Steps 检查结构时主线程在等区块，生成线程在等 `RoadNetwork.plansNear`。另一次旧版也未复现，尚不能确认[道路补绘](#道路补绘)消除了这种停顿。
  - **完整配装复测**。在 `20261215-30cf471` 上更新补丁和配方书脚本，客户端 261 个 JAR 和 18 个外置包、专服 205 个 JAR 均通过[实例校验](#校验已有实例)。单人副本加载了全部 79 张蓝图，完成[帧时间测试](#卡顿)后保存了 12 个维度并正常退出。

### 道路补绘

- **山村断头路**。实测一条小径停在 Y=99 的岩壁下，正南 20 格外的村道在 Y=133。两侧区块已有道路记录，等补绘不会接通。内置模组「未至之境」从 1.4.29 起在单人和专服规划新路时优先改接能进村的街道，找不到合适入口就放弃这条路线。不清空旧路标记，不改动村庄选址和建筑保护范围。
  - **村道位置**。Country Roads 1.0.0-beta.22 用近似高度预测村庄拼装。同种子隔离服中，预测和实际都是 174 个部件，北侧却预测出 19 段街道，包围盒与存档的 12 段都对不上。改用[结构生成时的高度](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/VillageLayout.java)重算村庄布局后，12 段全部吻合。大范围选址仍用快速取样。原截图世界的村庄布局不同，这项对照验证的是同类问题。
  - **村口高差**。[选路](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/RoadApproach.java)时从村中心附近沿街道向外找[连通路面](tools/wanzi_compat/src/main/java/wanzi/compat/StreetAccess.java)，相邻高差不超过一格。村庄整地会移动陡坎，所以接头还要避开落差超过 4 格的断层及其前后 4 格。改道后再核对两端，不把无街道的建筑当成村道处理。这里只检查规划高度，不保证村内每一级台阶都能免跳通行。
  - **隔离服对照**。补丁启用前，小径接到山脚，沿相邻高差至多一格的预测村道只能到达 7 格。修正后改接西侧，接头与实存村道相差 1 格。抽查 29 条规划路线，52 个普通接头都能沿预测村道连到村中心附近，另有 6 个共享或无街道接头未计入。
  - **实际铺装**。在同一隔离服用原铺路器重放西侧接头的两个区块。保存重启前后，测试实体都能沿 34 格路面双向通过，每趟跳了 6 次。周边支路仍在规划，未等到这两个区块自然补绘。单人开图、完整补绘耗时和玩家免跳通行待[实测](#首测清单)。
- **雪林小径旁的浮空冰锥和积雪**。Country Roads 1.0.0-beta.19 补绘道路时批量清树，移除了覆霜树叶，却没有通知叶下的冰锥和叶上的雪层检查支撑。单人世界和自建服升级到 [Wanzi Compat 1.4.1](tools/wanzi_compat/src/main/java/wanzi/compat/RoadCanopy.java) 后，补绘道路清除树叶或原木时，会一并移除因此失去支撑的 No Man’s Land 冰锥和原版雪层。普通砍树不受影响，补丁不会扫描旧路。
  - **按原路重新铺设**。在精简隔离服还原铺路前的树林，按存档中的路面位置和高度让 Country Roads 铺路。旧版留下 233 处悬空物，其中 228 处与原存档位置相同。新版没有留下悬空物。保存后逐格对比，两版只有这 233 格不同，15 个区块的道路标记一致。单人和完整专服的自然铺路待[实测](#首测清单)。
  - **按原坐标清树**。清掉存档中同样的 215 格覆霜树叶，旧版留下 59 个浮空冰锥和 177 格悬空积雪，新版两项均为 0。有支撑的 377 个冰锥和 2,353 格积雪全部保留。
  - **已有路段**。丸子星单独清理了截图路段。对照铺路前后的存档，只移除方块状态没变、仍然缺少支撑的 59 个冰锥和 177 格积雪。复查 138,240 格方块和 15 个区块的道路标记，其余方块和道路标记均与清理前一致。
- **道路延后绘制**。已保存到洞穴雕刻阶段的区块可能绕过[延后登记](https://github.com/ProfetGit/country-roads/blob/b90b3c767315b1109c6ba9803825902991b9a9a2/src/main/java/io/github/profetgit/countryroads/mixin/ChunkGateMixin.java#L38-L44)，`ChunkMap.saveAllChunks` 又绕过 `ServerChunkCache` 的[两秒等待保护](https://github.com/ProfetGit/country-roads/blob/b90b3c767315b1109c6ba9803825902991b9a9a2/src/main/java/io/github/profetgit/countryroads/mixin/ChunkWaitMixin.java#L31-L65)。[兼容补丁](tools/wanzi_compat/src/main/resources/coremods/road_gate.js)在启用 `deferAll` 时于 `GenContext.begin` 补登记区块，避免同步等待规划。道路由模组后台补绘，远处新区块和桥头仍待实测。
  - **默认值**。从 1.2.0 起，内置模组「未至之境」仅在 `RoadGate` 读取 `countryroads.deferAll` 时将缺省值改为 `true`，不写入系统属性。Java 21 双端检查覆盖脚本注册、道路补登记和实际转换后的参数读取，确认省略参数时开启，显式值仍按 Java 布尔规则解析。单人新图的轨道和桥头待[实测](#首测清单)。
- **Country Roads 断路风险**：专服开启 `deferAll` 后，地形可能先于道路生成。模组只会[定期重查仍在延后列表里的区块](https://github.com/ProfetGit/country-roads/blob/b90b3c767315b1109c6ba9803825902991b9a9a2/src/main/java/io/github/profetgit/countryroads/retro/Retrofit.java#L110-L124)。如果区块已经加载，既没有处理记录也不在列表里，路面就可能一直缺一整段。
  - **整合包**：专服和单人世界共用[自动补绘脚本](overrides/server/kubejs/server_scripts/country_roads.js)。每 5 刻检查一行，轮流检查主世界出生点和玩家周围各 9×9 个区块，只把已加载且漏掉的区块交回模组。玩家无需执行命令或重进。保留 `roadsInOldChunks` 开关和模组对建筑、居住时间的检查，不强制加载区块。已有处理记录（含空记录）的地方不重画，也不延长原版村道。地形规划尚未完成时仍需等待。
  - **隔离服**：模拟丢失待办记录后，脚本自动补齐 16 行路面，两处高差 1 格，仍需跳跃。旧图副本两次补桥均有错位，北端约差 5 格、南端至少差 1.5 格，另一路段偏西 14 格。原因未确认，升级前请备份并在副本实看接头，不要只查标记。
  - **玩家离开主世界**。轮到扫描的玩家已离开、列表里也没有下一人时，脚本从出生点继续检查下一行。双人模拟已验证不会重复检查上一行，实际跑图仍待联测。
  - **地形预设对照**中，新预设抽样的 2,090 对相邻道路标记下方，土石地面高差至少 3 格的有 0 对。旧预设为 1,464 对中 18 对。两图已绘制的路段不同，路面和桥头仍需[双向步行](#首测清单)。
- **Country Roads 1.0.0-beta.22**。上游修复了 [ReTerraForged 开图冻结](https://github.com/ProfetGit/country-roads/issues/2)。中心区块的规划还没准备好时，模组会登记补绘；保留整合包在 `deferAll` 下的提前登记。Java 21 测试通过，覆盖调用顺序、默认值、显式参数和五处清树逻辑。
  - 隔离服用安装器默认参数读取旧档副本。出生点附近持续加载的 49 个区块到第 4,600 刻仍在等规划，第 4,800 刻全部处理完毕，未重登或执行补路命令。处理记录可能为空，不能据此判断桥头是否接通。
  - 提前停服时，尚未完成的规划会报 `CancellationException: world closed`。测试中五个维度均保存成功。上游收到过[断桥和道路通往空地的反馈](https://github.com/ProfetGit/country-roads/issues/3)，反馈早于 beta.22，新世界与旧图仍需分别[步行复查](#首测清单)。

### 网页地图

[丸子星网页地图](https://map.p3l.me/)展示主世界、下界和末地。所有玩家共用一张地图，探索过的区域在玩家离线后仍会保留。地图来自服务器已保存的区块，也包含预生成区域，不读取玩家客户端的小地图。BlueMap 只在内测服另装，不随标准服安装。

- **多久能看到新地形？** 服务器先保存区块，BlueMap 再分层绘制。近景和远景可能先后出现。每层画好后，通常约 90 秒内能在前台页面看到变化。[服务器脚本](bluemap/tile_updates.py)每分钟检查一次图块，[网页脚本](bluemap/web/assets/auto-update.js)每 30 秒检查一次变化，切回页面或切换维度时也会检查。错过多轮更新时，网页会重新加载当前视野。
- **自动刷新核对**。出生区预生成期间，三个已打开的公网地图页面分别自动显示了 24、16 和 63 个新高清图块，镜头和标记未重置。模拟首次刷新失败后，下一轮只重取了目标图块。两人分别跑图、下界和末地首次探索待[联测](#首测清单)。
- **扫描中断后如何恢复？** 目录权限不足时保留上次结果，不把图块误报为删除。[扫描测试](tests/test_bluemap.py)已覆盖这种情况。两份记录版本不一致或无法解析时，下次成功扫描会通知网页重载当前视野。
- **更新清单损坏**。即使版本号相同，公开清单和扫描记录里的图块列表不一致时，下次扫描也会发布新版本。网页收到格式错误的图块列表时会直接重载当前视野。在副本里改错一项坐标、保留原版本号，下一次扫描就纠正了清单。两个已打开的页面分别收到纠正后的清单和格式错误的列表，都补齐了当前视野，镜头和标记未重置。
- **[补图重试](tests/test_bluemap.js)已在公网地图验证**。两个浏览器同时打开地图，在浏览器内模拟同一块高清图更新。一个页面首次补图时模拟报错，下一轮检查时自动补齐；另一个页面首次就成功。两页各只重取了这一块，镜头和标记都没变。
- **地图核对**。公网地图的初始中心和出生标记与存档 `level.dat` 一致。按页面实际请求的版本核对，贴图表、出生点附近两块高清图和一块远景图都与服务器一致。不带版本参数的贴图表可能命中旧缓存。想回出生点可点「重置镜头」。地图菜单没有客户端资源包预设入口，预设说明见[官网](https://mc.p3l.me/#resource-packs)。
- **紫黑方块**。网页地图已能显示[书架上的铁砧](https://map.p3l.me/#neoforge_overworld:392:90:-534:8:-1.39:0.87:0:0:perspective)和飞行器轮架。只需刷新网页，不用更改游戏资源包。
  - **铁砧**。将 [wanzi-map-fixes](bluemap/wanzi-map-fixes) 整个目录放进 BlueMap 的 `config/bluemap/packs/`。三种损耗状态各用对应的原版模型，[测试](tests/test_bluemap.py)覆盖每种状态的四个朝向。补丁也保留了车站伪装半阶、悬挂式告示牌和附魔台的映射。
  - **航空结构**。BlueMap 单独加载航空学、Simulated 和 Offroad 的内嵌资源。轮架使用 Offroad 的 `wheel_mount` 方块状态、模型和配套贴图。重载地图资源后重绘受影响的区域。
  - **实测**。主世界 7 块高清图涉及 7 个铁砧和 2 个轮架。重绘后复查全部 3,882 块高清图，使用缺失贴图的三角面从 74 个降到 0。公网的 7 块新图和贴图表均与源站一致。已打开的公网地图自动显示铁砧，镜头和标记未重置。
- **铁路跨图块显示**。丸子星使用 BlueMap 5.7 和[官方 CreateEntityAddon 1.4.0 的 5.7 构建](https://github.com/BeneHenke/BluemapCreateEntityAddon/releases/tag/v1.4.0)。主世界、下界和末地均启用轨道分块绘制。拉近地图查看长弯轨和坡轨时，[轨道起点移出画面](https://github.com/BeneHenke/BluemapCreateEntityAddon/issues/15)不应导致整段轨道消失。上游已合并[分块和坐标修复](https://github.com/BeneHenke/BluemapCreateEntityAddon/pull/16)，不要同时加载旧版 `tileclip2`。客户端无需安装。
  - **副本对照**。同一存档用旧补丁和官方新版分别重绘主世界。将标准轨道三角面的顶点换算到世界坐标，超出图块边界 2 格以上的三角面从 18,720 个降至 0。两版均识别到 11 个子世界。官方版带三份外置数据包启动后，隔离专服正常保存五个维度并退出。
  - **实服重绘**。核对全部 2,000 块高清瓦片，13 块的标准轨道几何有变化，新版轨道分布在 345 块瓦片上，逐块与新版副本一致。实服 80 条铁路记录与冷备一致，游戏内轨道未改动。
  - **公网核验**。重绘时，已打开的网页自动请求新版轨道瓦片，近景抽查可见完整双线和枕木，镜头与标记未重置。抽查 3 块轨道变化处、出生区瓦片和贴图表，公网内容与源站一致。地图菜单不含客户端资源包预设，切换方法见[官网](https://mc.p3l.me/#resource-packs)。

### 模组更新核查

**[官网测试构建 `20261230-9827e66`](https://github.com/p33333333333333l/realms-beyond/actions/runs/52705024895)** 内置双端模组「未至之境」1.7.7。已按[锁定清单](pack.lock.json)核验客户端 302 个 JAR 和 21 个外置包、标准专服 235 个 JAR。

- **[官网下载](https://mc.p3l.me/downloads/latest.mrpack)**。双端构建号 `52705024895.1`。客户端 2,314,451 字节，SHA-256 为 `b7b42ba750870b670b300a2c69b427633571ea5de87498004ad5ac9f95ba58b8`；服务端 ZIP 414,535 字节，SHA-256 为 `12cc7786523296eaea7d6d5f0f643ace3efcb4f5e993e6b45422eb2d8a256dfb`。两者均与[发行页](https://github.com/p33333333333333l/realms-beyond/releases/tag/latest)一致。官网客户端与发行附件逐字节一致。客户端 563 个条目和服务端 277 个条目解压后均与本地用 Python 3.12 和标准 zlib 重建的文件一致。双端内置 JAR 摘要与锁定清单一致，均含[冰刺清理和道路标记保护](tools/wanzi_compat/src/main/java/wanzi/compat/RoadCanopy.java)。单人世界和专服都用[中文站名](tools/wanzi_compat/src/main/java/wanzi/compat/StationTitle.java)，[圣诞列车过道](tools/wanzi_compat/src/main/java/wanzi/compat/Gangway.java)和[地图选站](overrides/client/kubejs/client_scripts/rail_map.js)只在客户端加载。[山村选路](#道路补绘)和[居民点避让](#居民点避让)在两端生效，[表情纹理修复](#客户端显示和输入)和[音乐补丁](#主菜单音乐)只在客户端加载。
- **[创造分类](tools/wanzi_compat/src/main/java/wanzi/compat/WanziCompat.java)**。第 6 页下排第 3 个分类为「未至之境」，图标是星雪八音球。星夜花筒、星雪八音球在分类及全局搜索中各出现一次。中文界面缩放 2、3 和英文缩放 2 均已核对。
- **[常开摆件](tools/wanzi_compat/src/main/java/wanzi/compat/HolidayBlock.java)**。两张配方各只匹配一个产物，取得烟花火箭和雪块分别解锁。单人和隔离专服空手右键均不改变方块，亮度为 10。开启和关闭光影时都能看到[球内飘雪、旋转雪景和花筒动作](tools/wanzi_compat/src/main/java/wanzi/compat/HolidayRenderer.java)。
  - **[烟花](tools/wanzi_compat/src/main/java/wanzi/compat/StarShow.java)**。单人副本按预设加载 26 项资源，分别关闭光影和开启 Complementary Unbound r5.10.1 实拍。开启光影时，从正面、侧面、斜下方和正下方拍摄同一座花筒。对齐绽放时刻后，能看出双星和双环的前后层次。整朵烟花不随视角转动，只有单颗火星的贴图朝向镜头。相邻两筒错开 3 秒，[四种花型](tools/wanzi_compat/src/main/java/wanzi/compat/Bloom.java)的外圈设计直径为 28.5 至 28.8 格。
  - **[八音球发条](tools/wanzi_compat/src/main/java/wanzi/compat/KeyBar.java)**。横杆和竖杆在四角齐边相接。开启和关闭光影各拍了一整圈，对照九个转角，接缝处都没看到原先的闪斑。
- **[存档验证](tools/wanzi_compat/src/main/java/wanzi/compat/HolidayDisplay.java)**。1.7.2 隔离专服加载并保存集市副本后，四件摆件各有一项计划刻，乐手的装饰和乐器、四块牌的文字、四个礼箱的内容和世界规则均未变。用 1.6.2 专服副本保存三种摆件各一开一关，1.7.0 读档后六处均在运行，掉落表实测各返回一件。箱中原有的三件水晶球和三件八音盒均读为星雪八音球，数量不变。远景缓存遇到旧开关属性时提示使用默认状态，不影响实际存档。
  - **[雪人合奏](tools/wanzi_compat/src/main/java/wanzi/compat/CarolPlayers.java)**。[双轨曲谱](tools/wanzi_compat/src/main/resources/data/wanzi_compat/melody/carol.mid)转录自 J. Pierpont 的公版[《The One Horse Open Sleigh》初版](https://levysheetmusic.mse.jhu.edu/sites/default/files/collection-pdfs/levy-062-044.pdf)（波士顿，Oliver Ditson，1857，版号 18200，第 3–5 页）。选一段主歌和完整副歌，长笛演奏主唱及合唱最高声部，鲁特琴演奏钢琴左手声部。
  - **[八音球](tools/wanzi_compat/src/main/java/wanzi/compat/CarolSolo.java)**。单人副本只打开「唱片机/音符盒」音量。进场加载时曾出现多音挤在同一刻的情况。稳定后从集市一侧走到另一侧，最近的球依次发出 117、21 个音，另一只没有叠播。单放一只连续核对了 106 个音，离开再靠近从首拍开始，首轮 96 个音用时 31.999 秒。两层铃音逐音配对，音高顺序与原谱一致。真人联机听感待[联测](#首测清单)。
  - **[乐手保护](tools/wanzi_compat/src/main/java/wanzi/compat/CarolPlayers.java)**。在集市边缘停留、走近并点选两位乐手，273 组双轨采样的起奏刻和播放进度一致，未出现每 2 秒从头播放的情况。隔离专服拆下一只球后另一只仍维持合奏。主副手点选、剪刀和攻击未取走乐器或装饰，普通雪傀儡对照通过。
- **[树脂采集点](#采集树脂)**。双端模板和「树下那口锅」进度一致，指南针译名和烟熏炉提示只装客户端。隔离专服实放四个朝向，苹果盘前都留出两格高度，铁龙头正对锅口。积雪针叶林自然生成的一处采集点没有楼梯，树桩前只有一层薄雪，锅里有两层树脂，盘里有三个苹果。指南针搜索和真人联机触发待[实测](#首测清单)。
- **[采树脂思索](overrides/client/kubejs/client_scripts/field_ponder.js)**。树冠分四层，叶片的深绿底色只在演示中绘制。单人副本关闭光影，1920×1080 下播放和回放都看不到叶片后面的建筑，铁龙头、锅口和烟熏炉清晰可见。1280×800 下，界面缩放为 3 时倍速按钮会挡住锅底，调至 2 后无遮挡，转动视角时底色与树叶贴合。首次小窗口测试退出时出现一次 `SIGSEGV`，原因未明。同一副本随后两次测试都保存了所有维度并正常退出。
- **[视场角](#按键和画面)**。用随包的 Configured Defaults 21.1.3 在隔离目录实测：新实例和缺少 `fov` 的实例都写入 `fov:0.5`（90°），已设为 80° 或 100° 的实例保留原值。专服包不含 `options.txt`。
- **[蜜蜂外观](#按键和画面)**。隔离客户端首次加载后，依次切换到轻材质、SPBR 和默认预设。四次核对中，熊蜂的普通、采蜜后、生气、采蜜后生气和蜂刺贴图都与当前普通蜜蜂逐字节一致，木蜂的五张贴图均与模组原件一致。服务端包不含这段客户端脚本。
- **构建验证**。本地 236 项 Python 测试通过，其中 3 项在构建后使用上游 JAR 单独运行。18 个脚本测试文件及 Java 测试均通过，含花筒错峰、重载对时、音乐延迟启动、切歌取消、站口道岔、弯道、负坐标、双向寻路和切换世界。客户端和专服分别编译的补丁逐字节相同。核对双端外置与内嵌 JAR，没有缺失的必需模组。
- **[隔离专服](#安装服务端)**。同种子副本中 83 条候选线路接通 34 条，出生站接通 2 条。实铺 1 站和 6 段后，1,586 格轨道和弯轨占位上方 5 格都为空气。对照 889 个区块内的结构部件和下方两层地基，方块种类未变。[冲突旧线回放](#infinite-railways)另测沙屋、村路、水井、地堡和传送门。
- **[专服安装器](#安装服务端)**。在临时目录实测：空续行和注释后的 `level-name` 生效，`--force` 保留已有世界的设置，未向先前指定的目录写入地形包。`motd` 含无效 Unicode 转义时，安装器在写入前停止。
- **[村庄出生](#收藏候选)**。单人新档的玩家满血落在雪原村庄的草地上，启用的奖励箱也已生成。两个新服的出生点分别在雪原村庄和平原村庄的结构范围内。关闭「生成结构」仍能正常开图。开启结构但搜索范围内没有村庄的情况尚未实测，预期回到原版选址。

#### 资源包更新核查

18 个资源包均对应已分组收藏。默认启用其中 15 个，另 3 个供 SPBR 预设使用。客户端使用 [Vanilla Ultra 1.0.1](https://modrinth.com/resourcepack/ZIrjFidN/version/J6XysUMt)、[Effect Icons Recrafted 1.3](https://modrinth.com/resourcepack/HOL4k8xg/version/OHdsV0CL) 和[探险者指南针结构汉化 3.5](https://modrinth.com/resourcepack/nphazg3u/version/IoU4ofTp)。两项汉化候选的复测见[模组筛查](#模组筛查)。

- **预设切换**。在单人副本按默认、轻材质、SPBR、默认的顺序重载，四次都保留 45 个简中短名，力量图标来自 1.3。默认预设下浅灰色蜡烛、竹栅栏门、灰色羊毛和紫珀柱的抽查贴图与 Vanilla Ultra 原图一致，铜块法线仍来自 Create Ultra。轻材质不加载两套 Ultra，SPBR 的蜡烛贴图来自 SPBR Legacy。另开默认光影进入单人世界，抽查贴图来源与默认预设一致。仍待在独立显卡上检查高光和视差效果。
- **游戏内检查**。探险者指南针提示、饮品进度和兔子画配方解锁通过。每轮 59 个酒馆物品均有模型。蒸汽引擎的思索演示能打开。测试工具直接请求蓝图炮场景时，旧版和新版都返回 `NoSuchElementException`，不能据此判断游戏内操作会崩溃。

#### 模组筛查

**12 月 29 日更新 3 个双端模组和 1 个客户端资源包。** 复核了启动器提示的 14 项，10 个模组和 2 个汉化包有新版，另 2 项是合并显示的 Ponderer 和 Ponderer Lib。两者均已是对应项目的适用最新版，不要互换。此前[暂缓的模组](#暂缓更新)不变。这次没有全量重查。

- **双端**。[更快的蓝图加农炮 2.6.5](https://modrinth.com/mod/DebMSCVn/version/ijjPHGdo) 与内置补丁 1.7.5 一起验证，见[蓝图炮保护](#蓝图炮保护)。[高塔 1.1.6](https://modrinth.com/mod/54eqfZSC/version/ptcTaPb3) 已修复[进档误解锁](https://github.com/zachsai/TowersOfTheWildModded/issues/146)，不再额外覆盖五份进度。FTA 0.0.46 沿用原群岛预设，区块对照见下。
- **仅客户端**。[Translations for Sodium 9.6.0](https://modrinth.com/resourcepack/yfDziwn1/version/Lb91v9dc) 的 125 条简中译文与 9.5.0 相同，设置页的「性能」仍显示中文。Sodium 保留 0.8.13。
- **机械动力附属汉化包保留 2.1.0**。[2.2.0](https://modrinth.com/resourcepack/b1AN6IrD/version/IGHoA21d) 移出了 85 个非机械动力模组的译文。两份客户端使用相同资源包顺序，游戏内读取 `curios.tooltip.inactive`，2.1.0 显示「未启用栏位」，2.2.0 显示 `Inactive Slot`。捡起物品提示也退回英文。待补齐本包缺失译文、核对来源和署名后再测。

**12 月 28 日全量核对**：23 项有新版，更新 13 项，暂缓 10 项。304 个第三方模组均对应已分组收藏，客户端 REI 补丁按原项目计，另装的 BlueMap 不计入。按 Minecraft 1.21.1 和 NeoForge 核对 Modrinth 244 项、CurseForge 59 项（CFWidget 文件索引），其中 280 项未见更新。Tempestra REFORGED 的项目和版本接口均返回 404，锁定的 2.0.0 可下载且 SHA-256 一致，新版未知。

| 端别 | 已更新 | 验证结果和待测项 |
| --- | --- | --- |
| 仅客户端 | [Diorama 0.16.0](https://modrinth.com/mod/kwpTgbCk/version/L56dlAam)、[Chat Heads 0.15.9](https://modrinth.com/mod/Wb5oqrBJ/version/xfM5BDSy)、[Snappy Blocks 1.1.1 Beta](https://github.com/ProfetGit/snappy-blocks/blob/main/CHANGELOG.md) | 地图改为后台保存。单人副本往返下界，主世界和下界都写入地图缓存，退出后读档位置在主世界。聊天别名自动识别关闭后重启仍关闭。方块动画设置页补丁通过。待查多人头像、地图标记和光影下的动画。 |
| 双端 | [Better Loot Zibura 2.2.4](https://modrinth.com/mod/XdmLK51k/version/9tenXnid)、[国味 1.2.2](https://modrinth.com/mod/cuIIkdlx/version/eqC0fLw1)、[世界名酒 1.2.2](https://modrinth.com/mod/ePVLCraM/version/9qfV27OV) | 14 份女仆奖励覆盖和 14 份耐久修正与原包一致。隔离服抽取前哨站和林地府邸战利品均非空。国味移除中秋登录和熔岩游泳两项进度，内测服未查到对应记录。待测两人分别开箱、附魔和酒桶配方。 |
| 双端 | [Create: Dragons Plus 1.11.10](https://modrinth.com/mod/dzb1a5WV/version/U3tvQkHl)、[Quark 4.1-491](https://modrinth.com/mod/qnQsVE2z/version/ZVTWK6HS)、[RCIF 1.2.1](https://modrinth.com/mod/7wEDGkiK/version/MiD2p4FP) | REI 重连后加载机械动力插件。RCIF 的类文件未变，上游「油炸」与随包译文一致。待核对搅拌染色的用量、机械手打蜡产物和配方页。 |
| 双端 | [SSRD 2.1.2](https://modrinth.com/mod/fJ183v3D/version/4xMI2jhY)、[FTA 0.0.45](https://github.com/Vladeezyy/reterraforged/releases/tag/v0.0.45-1.21.1) | 保留 Sable 2.0.6，隔离服收到远景范围请求。地形对照见下。待开关光影检查远处载具、箱子和螺旋桨。 |
| 双端 | [Kotlin for Forge 5.14.0](https://modrinth.com/mod/ordsPcFz/version/v0NdfFtE)、[SMSN 2.1.0](https://github.com/gizmo-ds/smsn-mod/blob/HEAD/CHANGELOG.md) | 单人进档、隔离服连接和重连通过，未测真人登录。旧配置的 `disabledMixins` 为空，SMSN 自动备份后生成空的 `disabledPatches`。未测试自定义禁用项。 |

12 月 28 日另查 170 个备用来源编号，额外发现的 Lift ’n’ Load 1.1.prev.b 为 Alpha，不计入上表。它和现版 1.0c 都有[长时间游玩掉帧反馈](https://github.com/LopyLuna/Lift-n-Load/issues/15)，未在本包复现，保留 1.0c。

**现版核验**

- **其他组件（2026-12-24）**。18 个资源包、光影和两个独立数据包均未查到适用新版。[NeoForge 21.1.268](https://maven.neoforged.net/releases/net/neoforged/neoforge/maven-metadata.xml)、Java 21.0.13.1+2 和 [BlueMap 5.7](https://modrinth.com/mod/swbUV1cr/version/8iJcPOHJ) 继续使用。丸子星的[网页地图铁路附属](#网页地图)已换用官方 1.4.0。
- **实服日志中的 8 条 `OUTDATED` 提示**。逐一核对实服 JAR、锁定清单和适用发行文件，摘要均一致。6 项的目标版本多了 `+mod`，Create 多了 `+mc1.21.1`；[Create: Let The Adventure Begin 4.1.1](https://modrinth.com/mod/fUa6OtBG/version/BQPhIZA4) 内部仍声明 4.1.0。不用重复安装。

- **地形和远景**。[FTA 0.0.46](https://github.com/Vladeezyy/reterraforged/releases/tag/v0.0.46-1.21.1) 沿用群岛预设。在同一存档的两个副本上分别运行 0.0.45 和 0.0.46，25 个旧区块的高度图一致。相邻的 25 个新区块群系相同，按 `MOTION_BLOCKING_NO_LEAVES` 比较，6,400 列中有 72 列高度不同，不能据此认定两版生成完全相同。新版样区沿 80 格交界检查，相邻两列最大高差为 1 格。上游有 [0.0.46 退出时偶发卡住的反馈](https://github.com/Vladeezyy/reterraforged/issues/77)，本包单人副本连续两次进档并正常关闭，未复现。[Distant Horizons 3.5.0](https://modrinth.com/mod/uCdwusMi/version/tEprc6zx) 修复高速飞行时任务积压。双端实测保留两个后台线程，只处理已有区块。上游说明，搭配 Iris 时显存降幅可能不及单独使用。
- **机械和光照**。SchematicChecker 3.34.78 沿用 Create 6.0.10 和内嵌 TorqueAPI 1.3.3。两端启动后白名单均有 14 项，样本上报、自动更新和更新提示均关闭。家具座椅 6.0 增加家具支持。Traveler’s Lantern 0.4.34、Having a Blast 1.0.0 和 Snappy Blocks 1.1.1 Beta 内嵌的 Profet Settings 1.0.38 一致，满足 Timber 2.4.40 的 ≥ 1.0.37。Java 测试通过四个设置页的补丁检查。
- **配方和结构**。森罗联动 2.10.0 复用 Lib 1.4.0、厨房 1.7.0 和酒馆 1.2.0。微醺 1.1.1 的 JAR 内仍声明 1.1.0，两端按文件摘要核验。隔离专服载入 8,925 条配方，KubeJS 修改配方无失败项。Villages & Pillages 2.0.1 修复 Settlement Roads 联动，本包使用的是 Country Roads。Cats Love Tropical Fish too 1.0+26.4 和 Moog’s Nether Structures 3.2.2 的 `data/` 与旧版逐字节一致。
- **存档副本**。单人和隔离专服均保存五个维度后退出。58 条游戏规则和世界生成设置未变。

- **双端[森罗物语：幽匿 1.5.1](https://modrinth.com/mod/ymmPNml2/version/Dnj9R7JA)** 修正了回响作物的掉落。单人副本直接调用上半段的掉落判定：下半段分别为空、5 级、7 级，上半段分别为 6 级、7 级。1.5.0 只要上半段为 7 级就掉 1 个幽匿苞果，1.5.1 只有上下均为 7 级才掉 1 个。新版要求 NeoForge ≥ 21.1.265、厨房 ≥ 1.5.0、酒馆 ≥ 1.2.0。合并其他附属的约束后沿用厨房 1.7.0 和酒馆 1.2.0，不用加库。
- **[精简测试](#功能与资源重叠)**。成品客户端去掉烹饪镜头，双端移除 Faewulf’s Lib。单人新档和标准专服均保存了五个维度并正常退出。单人和专服关闭世界时均有道路规划任务被取消（`CancellationException: world closed`），旧版也有同类记录。查熊测试服重启后能查到原来的放拆和存取记录。开关光影翻炒和多人收割待[联测](#首测清单)。

**[进度和随手查](#探索引导)**。单人副本对准猫按 `L`，打开的是「未至之境」进度树。点左上角的「随手查」打开猫的条目，可以切到「机器与农场」。左箭头和退格键均能返回进度。物品栏里有望远镜时，对准猫和鼓风机按 `Z`，分别打开「猫」和「水洗太慢」，视野不放大。移开准星后按住 `Z` 能放大，松开恢复。按钮悬停提示为「对准目标按Z查」，改绑后显示「对准目标按F8查」，能用 `F8` 查猫，`Z` 仍能使用望远镜。

- **随手查**。共 69 条，62 种实体和 5 种方块可对准查询。在「出门与回家」里手动查「回错石碑」和「带走幼崽」。[脚本测试](tests/test_field_guide.js)覆盖目标识别、改键、七种界面尺寸的点击区域和公告定位条件。按键注册、界面脚本、图集和中英文资源只装客户端。
- **同名和改键**。简中和英文各查了蜻蜓、蜗牛和竹节虫这三组同名生物，分组、图标和操作提示均与目标相符。改绑使用键和潜行键后，自己的鼠妇提示显示 `F8` 和 `左 Ctrl`。
- **动物用途**。雪貂在泥土上吃生兔肉，挖出甜浆果和经验。给驯服的成年鼠妇装箱后，潜行空手使用能打开 10 格背箱。受伤的橡实象鼻虫在驯服的瓢虫旁从 1 点生命恢复到 8 点。叶虫捡起橡树树叶后掉了树苗，水獭开蚌掉了珍珠。珍珠加爆裂紫颂果能做末影珍珠。蜗牛和成年海兔的黏液瓶各能做一个黏液球。水桶能带走锦鲤和小飞象章鱼。
- **女仆酿酒**。女仆在平地上取了原料却没投进桶，桶边搭两级台阶后能投料封盖。龙头装在背面时只摆空瓶，改装到正面中央，再跟着女仆走到桶前，就能接到酒。默认清单等「典藏」，把目标改成与桶内相同的 1 级再写入，女仆才装瓶。复测用 4 个葡萄桶、16 个空瓶子，桶内显示 16 份酒，箱里收到 15 瓶葡萄酒和 4 个空桶，女仆还拿着 1 个空瓶子。差额原因待[复测](#首测清单)。

以下沿用其他专项测试结果，本次未逐项重测。

- **公告与照料**。聊天里的「一馅三吃」能定位到对应进度。对准自己的狼能查狼铠修理方法，对准牛不弹提示。

- **刷石洗铁**。刷石机产出的圆石经漏斗进入石磨，磨出的沙砾经溜槽落在置物台上，鼓风机隔着含水的树叶水洗。普通漏斗抽走了两份未洗的沙砾。改用智能溜槽，列表过滤器只放行铁粒和燧石。单独投一组 64 份沙砾，桶里收到 9 个铁粒、19 个燧石，没有沙砾。产量随机。
- **竖井和横掘**。用测试动力源以 16 RPM 驱动绳索滑轮或起重机杆。竖井钻机升回时，桶里有粗铁、圆石和煤炭。横掘钻机返程时，两台移动式存储接口相对，中间空一格。固定端漏斗下的桶收到粗铁、煤炭和钻石，钻机上的桶已空。女仆的「采矿」任务另做[联测](#首测清单)。

- **[彩色改名](#客户端显示和输入)**。隔离单人世界里，选中旧名字，点 `§`，输入 `c` 和中文，再点 `§`，输入 `r&A`。铁砷取出的物品和点「完成」后的手持命名牌都显示红色中文和白色 `&A`。手持命名牌在客户端与内置服务端的名称和样式一致。简中（界面缩放 2）和英文（界面缩放 4）下，铁砧和命名牌的 `§` 按钮都用原版样式，悬停时高亮，提示只有一行（简中为「插入格式符」）。点击后可直接继续输入，选中的文字会被替换。按钮和提示只装客户端。专服交换物品和重连待[联测](#首测清单)。
- **[蓝图加农炮](#蓝图炮保护)**。新旧版隔离专服均启用替换方块实体，用 6 格石头蓝图覆盖燃烧室、储罐、岩浆块、森罗厨房炉灶、营火和泥土。两版均只替换泥土，消耗 1 块石头和 1 发燃料。直接检查 21 个 ID 在本格和跨格另一端的覆盖、清空判定，84 项均拦截。新版另用铁轨替换流体阀，旧方块实体已清除，只消耗 1 条铁轨和 1 发燃料。带负载锅炉仍待[联测](#首测清单)。
- **锅炉连续运行**。隔离专服给四层锅炉每刻注入 50 mB 水，保持燃烧室点燃，重复覆盖 12 轮。传动轴连续 721 次逐刻采样均为 64 RPM，共扣 12 块石头和 12 发燃料。未接生产负载，未测大型蓝图的长期内存占用。
- **蓝图检查**。本地调用 SchematicChecker 扫描 48 格混合蓝图，方块 ID 和位置全部保留。6 个储罐的附加数据有变化，液体内容、锅炉状态和连接信息等字段被清理。两端均关闭样本上报和自动更新。单人和隔离专服正常保存 5 个维度，59 条游戏规则与地形设置未变。
- **单人显示**。幽匿苞果的名称和食用效果显示中文，幽匿的两个按键仍是分号和单引号。离线复测未加载在线汉化包。默认、轻材质、SPBR 分别加载 27、25、29 项资源，恢复默认后顺序与初始一致，四次检查的 59 件酒品均未缺失模型。SPBR 的红烧鱼贴图来自厨房专用包。背包和世界名酒的进度、画作配方均已解锁。蒸汽引擎的「安装蒸汽引擎」思索可播放。蓝图加农炮只有中文概要，没有思索入口；探针直接调用其场景编译时，新旧版均返回 `NoSuchElementException`。
- **查熊实测**。用 Wanzi Compat 1.4.23 复测，两名非 OP 模拟角色在不带 Vouch 的隔离副本上放拆木板、在单箱中存取 4 颗绿宝石。恢复 Vouch 后重启，普通角色仍能查到 4 条放拆和 2 条存取，按名字筛选只返回该角色的记录。右键点查不打开箱子，箱内仍有 4 颗。`/co` 和 `/guardian` 都只开放点查、方块查询和物品查询，回滚、数据库和上下线查询均被拒绝。模拟角色不能完成 Vouch 登录，真人登录和其他容器待[联测](#首测清单)。

- **进度跳转**。隔离单人客户端中，点击模拟的「解放末地」公告时，本人的进度树还没有该节点，目录打开并提示「未能定位进度」，没有框选其他图标。拿到嗨棒后点击「干杯~」公告，目录切到「农牧业」并框出目标。隔离专服两名模拟角色分别记为 `3/3` 和 `1/3`。三种公告都测过同名不同说明、完全重名和保留玩家名私聊入口。官网[入服指南](https://mc.p3l.me/#join)已在电脑和手机宽度核对。
- **进度与提示**。单人确认奶桶不再提示分装，瓶装奶的配方解锁已移除，祛魔台仍只有一份配方解锁进度。物品保险库、动力冲压机、鼓风机、采脂和捕鱼的思索演示都能加载。种子袋和铜背罐没有对应的思索入口。
- **[关窗和重进](#退出保存)**。不装测试探针，调整窗口大小后关窗。复制刚保存的世界重进，打开物品栏，回到游戏后再次关窗。两次从开始停服到保存完毕分别用时 12 秒和 5 秒。连同材质切换测试，三次都保存了 5 个维度并正常退出，59 条游戏规则和地形设置不变。
- **[进度提示](#按键和画面)**。在测试构建 `20261223-15364b9` 的 1280×800 单人世界副本中，用游戏内的进度数据触发弹窗。界面实际放大 4 倍时，「铺一段栈道」的说明分两行显示，「资深怪物猎人」显示挑战配色。右下方的提示没有挡住准星、快捷栏、左上角小地图、方块信息或模拟的首领血条。切换到英语并把界面调到 2 倍后，`Suit Up` 的说明显示完整。实测只补缺失的预设，已有配置逐字节不变。
- **小屏显示**。在 1280×800 虚拟屏幕上，默认界面尺寸（5）会裁切物品栏上下边缘，REI 搜索区很窄。调到 2 后物品栏和底部搜索框都能完整显示。
- **[材料统一](#功能与资源重叠)**。Better Loot Zibura 2.2.4 的[面粉池](overrides/server/kubejs/data/better_loot_zibura/better_loot_zibura/item_unifications/convertible/flour.json)只有森罗厨房的面粉。单人副本首次读取配方书时移除了两种已失效的面粉互转记录，重进不再提示。此前用 2.2.3 检查全部配方的声明产物和材料标签，未见三种重复物品。单人抽查 603 条村民交易，专服抽查 601 条，也未发现这三种物品。生成藏宝图交易会等待区块，专服抽样跳过了这类交易。未穷举随机战利品与交易。
  - 单人扫描 REI 的 82 个类别时，面粉和面团的手工转换配方均不可见，搅拌和冲压页不再列出重复原料。两种石磨、鼓风机水洗、搅拌和桶酿的做法仍可查。
  - 面粉和生面团分别能跨来源堆叠。工作台每次用 1～8 份面粉和一桶水，都只匹配一条配方、返还一个空桶。生面团能拉面条、包馅和做黏液球，三种烤面包方式各匹配一条配方。四项解锁和「从麦田到案板」触发正常。
  - 直接调用机器加工逻辑，石磨磨出的面粉能水洗，也能在工作盆里消耗 1,000 mB 水做成一份生面团。再加糖、鸡蛋和 250 mB 奶，冷盆不匹配，加热后原料耗尽，得到两份蛋糕糊。用酒桶装料，獺祭和飞天茅台各只匹配一条配方，均接受空酒瓶。连续供料和成品装瓶待[联测](#首测清单)。

**丸子星内测服 `20261229-1670488`。** 235 个标准服务端 JAR 和 257 个随包 KubeJS 文件与新包一致。保留铁路调度、选站和网页地图刷新脚本。重启后，3 个外置数据包均已启用，五个维度保存成功。山岛和主河道沿用原预设。[铁路](#infinite-railways)是否通车以原车实际寻路为准，生成器记录的完工数不能证明站台相通。道岔、林地弯道和隧道仍待[联机试车](#首测清单)。

- <a id="圣诞列车接缝"></a>**圣诞列车接缝**。丸子星原车两处过道都铺了红羊毛，外侧有红白边框、绿底金铃和黄铜包边。雪顶和灯串跨过接缝。[装饰脚本](railway/README.md#圣诞列车接缝)只改接缝。重启保存后回读，原车停在雨径站，六扇门都开着。雪人仍在尾厢，瓢虫仍在中间车厢。
  - 隔离专服用原车载客往返冻原中央站和雨径站，每程约 2,212 格。两次发车六扇门都关好，到站后全部打开。原车返回原站台，副本原有的 20 个站台、150 个信号均保留。
  - 独立客户端在另一份专服副本上随车从云川站南口到长颈原站。模拟按键来回走过两处接缝各 26 次，3,110 次连续采样都在车内，生命值保持 20。进站时没有位置跳变，三节车厢均未中途卸载。途中测试服有一次落后约 3.3 秒。长颈原站轨道和站台上的土柱已在实服清理。
- **过道联测**。另一次独立客户端连接专服副本，列车从云川站南口开到长颈原站，模拟按键沿过道折返。两处接缝各通过 30 次，3,633 个采样都在车内，生命值保持 20，三节车厢均未中途卸载。到站后能从中间车厢走到站台。长颈原站轨道和站台上的土柱已在实服清理。
- **[圣诞列车](#圣诞列车)**。客户端副本从雨径站开到冻原中央站，模拟按键沿过道折返，两处接缝分别通过 21 次和 20 次，2,460 个步行采样都在车内。到站后能走下站台、跳回车厢。隔离专服通过地图选站载客往返，每程约 2,212 格。车头区块重新加载后，原雪人仍坐在驾驶座上。
- **车门**。从车厢里斜看，驾驶室旁的车门合拢后紧贴车壁。客户端副本逐扇实走，关门时不能穿过，开门后能走出车厢。隔离专服往返实测，六扇门均在发车后合拢，到站后自动打开。
- **寒木站**。在实服存档的客户端副本中点选寒木站，玩家能自动入座并发车。隔离专服从冻原中央站载客到寒木站约 2,382 格，返程约 2,469 格，两次均停靠原站台并开门。寒木站到雨径站能找到直达路线，尚未实跑。
- **霜林站和长颈原站**。在隔离专服用原车载客，从冻原中央站往返霜林站，去程约 1,148 格，返程约 1,196 格。往返长颈原站，去程约 7,944 格，返程约 8,031 格。每个方向只点一次终点，雪人在寒木站停稳后换端续驶。六程均按站停靠，发车时六扇门关严，到站后开门。乘客没有掉座，雪人没有因区块卸载离开驾驶座。模拟乘客试车不装登录验证，完整配装另测接线、保存与重启。
- **自动接线**。副本延后登记第 5 座站，调度识别了新站，重新选线避开建筑。两条线共 70 段，含复用段；站内另补齐 3 格缺轨。铺完轨后还要等沿线铁轨更新，再复查信号。空服勘察长线时，内测服曾落后约 32 秒，首次手动保存约 29 秒。清原站接线期间，两处信号换位并重新编号，原编号未保留。更新轨道时主线程等待区块加载，曾落后约 12 秒。新站覆盖旧线可能留下横移断头，路基缺口也可能断开长弯轨，仍需逐段查验。
  - **[巡检与勘察超时](railway/README.md#自动接线的范围)**。模拟区块读取一直不返回，主网巡检和铺轨前勘察都在等待 2,400 刻后延期。勘察未完成的线路不施工。隔离专服正常巡检后保存重读，主网 44 个站台、全网 362 个信号都保留，北段地下建筑和桥区与对照一致。另用未接通新田站的副本复测，清川站从两个站台、平野站从零个站台分别补齐到四个。两处绕行完成后，主网站台从 32 个增至 44 个，全网原有 271 个信号及安装位置均保留，共 290 个信号。地下城方块未变，马厩范围内的 35 处变化都在地表小路和植被。其他待铺轨道放置失败的警告仍需逐段核对。
  - **雨径站西南的双轨桥**。丸子星已从主世界 `-128 94 512` 经 `0 94 640` 接到 `128 94 768`。搁浅沉船顶部在 Y=72，原生施工按整列保护，跳过了上方 Y=94 的两段铁路。专服巡检在空中续桥，每股补齐 256 格铁轨，不打桥墩。从这里往东南，原生成器和专服巡检接力铺到 `384 94 1024`。
  - **实服保存复查**。逐格核对双轨和下方支撑，并复查桥面、边梁、沉船、海底废墟和气球。废墟里的 8 个可疑沙砾和 1 个箱子换成了独立战利品容器，与不铺轨、只加载区块的对照一致。主网原有 28 个站台和全网原有 212 个信号均保留，桥上 4 个新信号已接入主网。主网复查后另有 2 个信号登记，当时全网共 218 个。原车仍停雨径站。另一处有弯轨、桥面被占用的断口已跳过，树冠仍在。
  - **副本载客试车**。原址续桥和设置障碍两种情况都通过了原车载客往返。障碍样本中，两股轨道都从侧面绕行再接回，保留了障碍，4 条弯轨均有双向连接。部署前用最新冷备复验：保存重进后，非管理员模拟乘客找雪人选站，从雨径站经过两段新桥，在桥外临时站换向，沿另一股轨道返回雨径站。临时站和渡线只在试车副本中使用，实服未新增客运站。
  - **东南方向的七跨海桥已接通**。主世界 `384 94 1024` 到 `1280 94 1920`，双股各补入 895 格铁轨，接上远端两个独立轨网。原先巡检在邻段尚未生成时等待信号，超时后停止。现在每轮最多分三批续建九跨，等待超时只推迟信号复核。用旧版在第三跨停下的副本重试，巡检只续建剩余四跨。
  - **实服合龙验收**。五个维度保存后回读，双股都在原车主网上，轨下支撑、桥面接缝和边梁连续。七跨和三段已铺邻线都由原生成器完成登记。合龙时全网原有 35 个站台和 244 个信号全部保留，新增的 14 个信号都已接入主网。沿线废墟有 5 个可疑沙子和 4 个箱子转为独立战利品容器，另有一格悬沙下落。不补桥、只加载区块的对照也出现了这两类变化。
  - **新田站**。原线两段弯坡进入地下城保护范围，四个站台都不在原车主网。向南绕行后，最近一股轨道距地下城从 7 格增至 28 格。实服已登记平野站的换向站台，并在合龙后复查沿线铁轨更新。只接上轨网时，地图仍无可选线路；只补登记时，列车会在平野站前约 319 格处中断导航。原因是列车经过时铁轨更新重建了它所在的节点。
  - **[自动接线复验](railway/README.md#新田站绕行与验收)**。在故障发生时的冷备副本上，不预改路线、不手动加载。平野站从零登记、清川站从两个站台补齐为各四个站台。调度在南段绕开地下城补齐三段，北段另补齐六段。地下城方块未变，马厩范围内 37 处变化限于地表小路和植被。主网 2,043 个节点、44 个站台，全网原有 271 个信号全部保留，原主网信号的安装位置未变。在另一副本给候选走向加一条查熊操作记录，两轮加速巡检都拒绝改线，并继续检查其他站。
  - **载客往返**。分别重启自动接通的副本和新田站通车时的实服副本。非管理员模拟乘客找雪人选新田站，返程选雨径站。两组都在平野站自动换向两次，四程均关门发车、开门停靠，乘客未掉座，原车回到雨径站。试车前分别有 40 和 44 个主网站台、282 和 328 个全网信号，均未丢失。仅载客试车副本停用登录验证，铺轨、站台登记和保存另在保留登录验证的副本核对。
  - **[停站验收与雪人回座](railway/README.md#复核)**。用真实轨网副本分别模拟列车仍在移动、目标速度非零、导航未结束、停靠编号失效和多出一列车，验收和装饰脚本都拒绝继续。隔离专服中，非管理员模拟乘客坐在车头驾驶座，雪人在尾厢脱座。相同存档下，旧脚本等了 25 刻仍未让雪人回座；现用脚本在 25 刻内让雪人坐回尾厢驾驶座，车头乘客仍在原位。随后原车往返新田站，两次在平野站自动换向，四程均关门发车、开门停靠。返程停在雨径站另一座站台。保存回读，44 个主网站台和全网原有 362 个信号均保留，平野站附近另登记 4 个信号。
  - **[玩家靠近断轨](railway/README.md#玩家靠近断轨时复验)**。寒木站到长泉站的隧道上方有地下城。玩家站在 `580 77 -2464` 时，原生成器反复沿原路补建，两段都被保护检查拦下。调度原先只在空服试绕行，每段高差上限一格，这里两段都差两格。清原站到北田站另有三段受矿井和地下城阻挡。隔离服用同样的到场顺序复测，两处均自动绕开，各铺四段双轨。勘察时原段重新排队的那次，出队后调度自行重试。两座地下城与旧调度下玩家到场的对照一致，矿井内多了一株棕色蘑菇。
  - **长泉站试车**。只补轨就发车，列车驶近长泉站时会触发沿线积压的铁轨更新，试车曾在距站约 320 格处失去导航。改为先完成沿线和主网复查后，长泉站方向待更新铁轨从 50 处降到零。重启隔离服，非管理员模拟乘客找雪人选长泉站，从冻原中央站出发，返程只选冻原中央站。两程都在寒木站自动换向，经过新弯道，关门发车、到站开门，乘客始终在座。返站保存后 56 个主网站台和全网 428 个信号仍在。
  - **视距边缘**。区块加载后、铁轨计划刻激活前，只查内存活动队列会漏掉更新。实服在区块 `48 -160` 留下两格，副本把玩家向东移 16 格，在相邻的 `49 -161` 留下四格。调度现在会补查存档。相同位置复测，需处理的区块从七个增至九个，保存后两处都没有待更新的铁轨。
  - **丸子星两处断轨已接通**。寒木站至长泉站由玩家靠近触发改道，北田站至清原站由空服巡检改道。五个维度保存后回读，两处双轨各有 28 个节点双向连通，16 个接缝都有实轨。两座地下城和矿井共 12,888 个位置的方块状态未变。主网有 2,761 个节点、56 个站台，全网 428 个信号，原有 424 个全部保留。长泉站方向的铁轨更新已清零。接线验收时原车仍停在冻原中央站原站台，58 条游戏规则未变，没有遗留强制加载区块。清原站至云川站另有两段仍受建筑保护限制，未强铺。
  - **[清川站与长颈原站](railway/README.md#北段复验)**。两站已有其他通路，过去巡检会跳过中间断点。现在调度仍会检查这类主线，短弯不通就试大弯。原生成器在建筑保护范围外铺好六段，旁边地下建筑的 22 个部分共 14,477 个位置未变。副本中非管理员模拟乘客找雪人选站，原车从雨径站直达清川站，往返长颈原站，两次都通过新弯道。再选白峡站，在长颈原站自动换向，最后从白峡站直达雨径站。六程均关门发车、开门停靠。
  - **北段已建桥缺轨**。道路延迟补绘时把桥面当作地面削坡。用完好存档重放原任务，旧版在相同的十列清掉 2 格轨道、10 块桥面和 4 格梁，并在下方填入泥土和草方块。新版跳过铁路所在列的削坡，写方块时再检查一次；同一任务出队后桥区无变化。实服按完好存档补回缺口，另恢复三处连接属性，逐格复核桥区 2,210 个位置全部一致。其他已建桥被拆后不会自动回填。
  - **[手动强制保存](railway/README.md#手动强制保存)**。主线程曾在等待异步写入时触发看门狗。现在手动强制保存对区块、实体和世界数据的异步等待共用 8 秒预算，超时返回失败，不取消后台写入。副本模拟 66 秒慢写，命令在约 8 秒时报失败，队列恢复后重试成功。长途试车后立即强制保存也曾超时，随后正常停服写完五个维度。这个限制不加快磁盘同步，也不缩短停服等待。
  - **北段补桥核验**。空服巡检恢复一盏待迁移信号的原编号和位置。补桥后手动强制保存用时 1.157 秒，五维保存和重启均通过。当时主网有 2,444 个节点、44 个站台，全网 362 个信号，补桥前的 360 个信号及安装位置均保留。原车停在雨径站，游戏规则未改，没有遗留强制加载区块。旧调度在北段施工后有四个原信号编号不再登记，附近有新信号，不能据此判定原信号已恢复。另有一盏未登记的信号指向空气，待目标轨道恢复后再查。
- **车站**。清原站的四个停靠点已登记。隔离服的非管理员模拟乘客找雪人选站，原车从冻原中央站直达北田站，再往返清原站。去程约 2,386 格，返程约 2,393 格，经过矿井旁新弯道的两股轨道。三程都关门发车、到站开门，乘客未掉座。保存后 56 个主网站台和全网 428 个信号均保留。云川站南北两端都用「云川站」，地图只显示一次。自动取名测试覆盖六类群系，反复使用同一随机输入，得到 1,800 个不重复的中文名。
- **开图核验**。测试世界出生点在平原村庄。脚下是草方块，脚边有草芽，头顶通畅。以出生点为中心预生成 49 × 49 个区块，全部保存为 `full`。待真人登录、重连，核对女仆任务菜单、营地冷却提示和倒树动画。

- **蓝图上传与打印**。内测服已加载 SchematicChecker 3.34.78，白名单开启，沿用上游默认的 14 个模组 ID，不含整包所有模组。上传时会检查实体、传送带和储罐，并在服上备份蓝图。[样本上报、自动更新和更新提示](overrides/server/config/CSC/config.toml)均已关闭。Fast Schematic Cannon 2.6.5 的 [21 项黑名单](#蓝图炮保护)与官网包一致，未开启加速。多人上传和带负载锅炉实射待[联测](#首测清单)。
- **启动与保存**。内置模组「未至之境」1.7.7、8,925 条配方和 5,804 项进度加载成功，17 份 KubeJS 脚本无报错或警告，配方修改无失败项。启动至地图就绪的 22 条报错与升级前一致。五个维度保存成功，58 条游戏规则、56 个主网站台和 428 个信号未变。国内、海外线路各两次列表和 Pong 通过，真人登录、开箱和重连待[联测](#首测清单)。
- **[查熊](#专服查熊)**。隔离服重启后，非 OP 测试角色可用点查、方块查询和容器查询，不能用回滚和管理命令。点查开关正常，两类查询均返回空记录。
- **存档核验**。重启并保存后，玩家数据、进度、统计、世界生成设置和 58 条游戏规则均与冷备一致，3 个外置数据包均已启用。圣诞厨房的容器与厨具、列车的 24 个客座和两端驾驶室、原有铁路线路及中文站名均已核对。本次重启保存后，冷备中的 28 个站台和 200 个信号编号全部保留。局域网、国内和海外线路的列表查询与 Pong 各通过两次。多人跨厢步行仍待实服联测。
- **配方待查**。同一份隔离服存档连续启动三次，分别加载 8,924、8,922 和 8,924 条配方，KubeJS 三次修改配方都没有失败。实服已注册星夜花筒和星雪八音球两张配方。待逐项对照实服和隔离服的配方 ID。
- **[圣诞集市](#圣诞摆件)**。重启后从存档核对，两座星夜花筒和两只星雪八音球各有一个方块实体和一项计划刻。两位雪人的乐器和装饰、四块牌的文字及四个箱子的内容都与冷备一致。
- **连接核验**。登录服务就绪，查熊写入线程正常，失败数为 0。局域网、国内和海外入口的列表、图标与 Pong 均已核对。公网[网页地图](#网页地图)的出生标记和初始中心与存档一致，刷新脚本和图块清单与服上文件一致。真人登录、重连和试车待联测。

**旧世界保档测试记录**（不适用于当前世界）

- **存档与连接**。出生点、地形预设和 59 条游戏规则不变，`announceAdvancements` 仍为 `true`，3 个外置数据包均已启用。登录服务就绪，查熊数据库写入正常。[网页地图](#网页地图)的初始中心和出生标记与存档一致。局域网、国内和海外线路各两轮列表查询与 Pong 均通过。真人登录、查熊和分线路重连待[联测](#首测清单)。

**[构建 `20261219-d1986bd`](https://github.com/p33333333333333l/realms-beyond/actions/runs/50452911417) 更新了 3 个双端模组和 1 个客户端资源包。** 没有增删项目、变更端别或新增外置前置。

**不要互换 Ponderer 和 Ponderer Lib。** 启动器曾给 Ponderer 1.12.3 和 Ponderer Lib 0.1.4 各自推荐对方的 JAR，下载文件与已装的另一份逐字节一致。

| 更新项目 | 核查结果 |
| --- | --- |
| [森罗酒馆：世界名酒 1.2.2](https://modrinth.com/mod/ePVLCraM/version/9qfV27OV) | 沿用酒馆 1.2.0。支持女仆餐厅的冰柜联动，移除 `pine_colada` 物品、方块和配方，酒桶的 `pina_colada` 仍在。另删的 11 条摇酒配方都有替代做法。 |
| [SnAssets 1.0.3](https://www.curseforge.com/minecraft/mc-mods/snassets-library/files/9094847) | Modrinth 仍为 1.0.2，改用同项目的 CurseForge 文件。满足 Rolling Tones 0.2.2 要求的 ≥ 1.0.0，音频资源未变，所需 32 组地面音效齐全。 |
| [Translations for Sodium 9.6.0](https://modrinth.com/resourcepack/yfDziwn1/version/Lb91v9dc) | 仅客户端。简中 125 条未变，不需要升级 Sodium。 |
| [Country Roads 1.0.0-beta.22](https://www.curseforge.com/minecraft/mc-mods/country-roads/files/10417573) | 启动器未提示，核对 CurseForge 时发现。新世界调整道路走向和桥面高度，保留[延后补绘](#道路补绘)和原有地形预设。补齐 30 条设置译文。 |

- **本地成品核验**。按客户端清单重新下载这 4 个文件，SHA-256 全部匹配。客户端 284 个 JAR 和 21 个外置包、标准服 222 个 JAR 均通过校验。单人和隔离服读取副本后，59 条游戏规则和地形设置不变。新服启用 3 个外置数据包，重载后成功保存 5 个维度。
- **摇酒配方**。原来有 17 组原料能匹配两种饮品，隔离服分别选中了白色佳人（16 组）和「白粥」（1 组）。调整后单人和隔离服逐一匹配了 25 条配方的 10,675 种原料组合，每组只有一个产物，双端结果一致。
  - 绿色、黄色原料各一份，配燕麦酸奶做奶蛙，配其他白色原料做[白色佳人](overrides/server/kubejs/data/kaleidoscope_tavern/recipe/shaker/white_lady.json)。
  - 两份燕麦酸奶配汤力水做金汤力，配其他白色原料做[「白粥」](overrides/server/kubejs/data/kaleidoscope_prestige/recipe/shaker/yogurt_special.json)。
- **丸子星内测服**已加载新版的 3 个双端模组和两份摇酒配方。222 个标准 JAR 和 222 份随包 KubeJS 文件均通过 SHA-256 校验。15 份脚本加载时无报错或警告。内测服共加载 9,158 条配方和 5,913 项进度，KubeJS 修改配方时无失败项。
  - 登录库和 BlueMap 正常加载，5 个维度均保存成功。出生点、世界生成设置和 59 条游戏规则未变，3 个外置数据包仍启用。旧任务数据保留，未转为新进度。女仆对话用量统计已开启，自动聊天和限流重试均已关闭。
  - 重启前在线的玩家已重新进服。启动后主线程一度落后约 2 秒和 12 秒，随后抽查 100 个游戏刻，平均每刻 15.6 毫秒，P95 为 25.2 毫秒。局域网、国内和海外线路的列表查询和 Pong 各通过两次。分线路重连、双人探索进度与救援提示、女仆对话和喂食仍待[联测](#首测清单)。
- **日志辨认**。内测服启动至地图就绪期间，除上版已有的 22 条错误外，配方书另报了 24 条错误。涉及的 12 个摇酒配方 ID 均已被上游移除，与单人副本一致。KubeJS 仍提示 5 条冰柜配方回退到原加载方式，双端配方管理器均已加载，[REI 可查对应工序](#rei-配方覆盖)。女仆操作冰柜待[联测](#首测清单)。

**[同日更新的 13 个模组和 SPBR 材质](https://github.com/p33333333333333l/realms-beyond/actions/runs/50444433273)**。其中 8 个双端模组和[蜂蜜苹果配方修正](overrides/server/kubejs/data/nomansland/recipe/filling/honeyed_apple.json)也已在内测服核验。

| 范围 | 更新内容 |
| --- | --- |
| 双端玩法和环境 | [FTA 0.0.46](#地形)、Towers of the Wild Modded 1.1.6、No Man’s Land 1.6.5、[Fight Club 1.1.2](#客户端显示和输入)、Living Wind 1.5.1。保留原地形预设、塔顶传送石和 Create 蜂蜜苹果注液配方。 |
| 双端前置 | [CreativeCore 2.13.59](https://modrinth.com/mod/OsZiaDHq/version/Z1K0Wxbf) 满足 ItemPhysic 和 PlayerRevive 合用的 ≥ 2.13.48。[Cupboard 4.4](https://www.curseforge.com/minecraft/mc-mods/cupboard/files/10414983) 满足 Loot Integrations 4.9 要求的 `[1.21-1.4,)`。 |
| 仅客户端 | [Diorama 0.16.0](https://modrinth.com/mod/kwpTgbCk/version/L56dlAam)、[Fancy Toasts 1.6.1](https://modrinth.com/mod/eUziWqPC/version/pcB0lYUK)、Arrow In The Knee 1.3.0、Interactive Foliage 2.3.1 和 Snappy Blocks 1.1.1 Beta。可选的 SPBR Legacy 261218 新增海草、海带和海泡菜材质。 |

- **安装和存档**。从两个成品包还原实例，客户端 284 个 JAR 和 21 个包、标准服 222 个 JAR 均通过摘要校验。单人和隔离专服分别读取旧档副本，保存后 59 条游戏规则和世界生成设置均与原档一致。另用不带测试工具的标准服创建新世界，三个外置数据包均已启用。三次测试都保存了五个维度并正常退出。
- **进度和显示**。单人和隔离专服均解锁龙头、烟熏炉和皮革背包配方。专服一名模拟玩家完成八项目标，另一名没有跟着解锁。单人核对了进度页、中文思索、铁矛和彩纸屑提示。地图 `M`、进度 `L`、饰品和挎包的鼠标侧键未变。按默认、轻材质、SPBR、默认切换，实际顺序与预设逐项一致（26、24、28、26 项，另有动态骷髅贴图和 PackMenu）。
- **仍需复测**。Cupboard 4.2 有 [Linux 文件监听资源耗尽导致启动失败](https://github.com/someaddons/cupboard/issues/40)的报告。4.4 正常启动，未模拟资源耗尽。Cupboard 和 Living Wind 未核实到完整的本版发行说明。No Man’s Land 与 Sable 2.0.6 有[陶罐碰撞计算耗时](https://github.com/Monad-Modding/No-Mans-Land/issues/353)的反馈，未注明前者版本。启动时仍有部分联动物品不存在的日志，不影响这次开服，未验证对应物品的堆肥效果。

- **移除苹果皮和 Relics 后的单人测试**。完整客户端进入单人副本后，确认两个模组均未加载。鼠标侧键仍绑定 Curios，背包里的不死图腾没有光圈或放大镜。
- **[食物槽](#选装取舍)**。用保留 Animated Hearts 的精简客户端实测，主手拿苹果、副手拿面包或主手换金胡萝卜都没有黄色预览。饥饿值满时吃苹果，饱和度从 5 升到 9.4。把饱和度调到 2，刚吃过的苹果图标仍显示满排。水下气泡正常。
- **移除 Relics 后读档**。隔离专服用模拟玩家读取角色副本，打开 Curios 库存后保存。背包少了 1 件 Relics 物品，其余 39 格逐格一致。饰品栏原有的 4 件遗物全部移除，9 个槽位可读取。首次加载会报告失效的遗物数据、物品和配方。副本没有 Astral Satchel，未验证挎包内容的恢复。两次启动都正常保存了 5 个维度，65 条游戏规则与原档一致。
- **[女仆对话](#女仆对话)**。单人副本和隔离专服都能同时加载 TLM Agent Tweaks 和 Maid Self-Talk。用量统计已开启，限流重试和自动聊天已关闭。两端均未接入模型，[对话效果待联测](#首测清单)。两个副本各自的 59 条游戏规则均未改变，3 个外置数据包保持启用。
- **资源包和汉化**。四轮[客户端实测](#首测清单)各核对 9,914 个简中键，9,895 个值逐字一致。差异为 17 条数字占位符被游戏转成 `%s`、一条说明文字使用「增加」而非「提高」，以及一条不显示的 `_comment`。除后室的占位物品 `extractrooms:slot_noise` 名称为空外，默认物品名称未见原始翻译键。SPBR 的森罗厨房贴图随预设切换，饥饿值能显示实际数字，力量图标仍来自 Effect Icons Recrafted。离线缺少自动生成的 I18n 包时，其他包相对顺序不变。
- **凋零规则**。隔离服首次启用时，模组的额外地形破坏和天气干预均关闭。手动启用后重载，两项仍开启。恢复默认后，用命令召唤凋零、调低生命触发半血阶段并结束战斗。起始生命 600，战后找到了下界之星，阶段计数归零，旁边的对照僵尸仍在。完整生存战斗和多人缩放待测。
- **[结构命令反馈](#结构命令反馈)**。单人和隔离专服各触发三种原版模组模板，三次关闭反馈的命令都在执行前被拦截，小水车、大水车和风车轴承均已生成。单人另放置完整的国王城堡，等箱子转为 Lootr 容器后开箱，生成 1 个唤魔者首领和 2 个控制方块。两个副本运行时和保存后的 65 项游戏规则均与各自备份一致。隔离专服仅为测试临时启用命令方块，已还原 `server.properties`。
- **凋零的游戏规则**。双端已覆盖 Wither’s Wrath 上游的 9 处 `gamerule` 写入。为观察战斗是否干预世界，测试脚本在隔离服临时关闭了 `doDaylightCycle`、`doWeatherCycle` 和 `doFireTick`，另执行过 `gamerule mobGriefing true`。战斗期间固定的时间和雨天未变，`sendCommandFeedback` 保持开启。测试后已恢复前三项，隔离服存档中这五项均为 `true`。
- **此前查新**。按 Minecraft 1.21.1、NeoForge 和文件类型核对原清单的 225 项 Modrinth 下载和 53 项 CurseForge 下载。另核对 3 个自维护文件和新增的 Mouse Tweaks。Hopo 废弃传送门和熊猫神殿的另一种发行文件是模组 JAR，继续用原数据包，避免重复生成。内测服的 BlueMap 保持 5.7。
- **出生区域预生成测试**。完整标准服预生成出生点周围 45×45 个区块，2,025 个区块均为 `full`。附近有两座针叶林村、小型橡木屋、雪屋和女巫塔。
- **Mouse Tweaks 与 Quark**。完整客户端的单人存档副本中，16 个苹果用滚轮移出、取回各一个，再右键拖放成 12、1、2、1 个。关箱重开后数量不变，中键整理合回 16 个。再移出一个并正常退出，读档核对箱内 15 个、背包 1 个。[联机和模组容器待测](#首测清单)。
- **掉落物上浮和减速**。旧预设只让白名单里的物品上浮。隔离专服中，苹果和橡木原木会浮，圆石、铁锭、黄铜锭、钻石和生鳕鱼会沉。只放开白名单，掉落物仍会沿抛出方向滑行。启用水中阻力后，单人副本中这 7 种物品都能浮到水面。隔离服里，静放的铁锭不横移，初速为 ±0.3 格/刻的圆石各移动约 1.8 格，第 100 至 600 刻位置保持稳定。短水道和两级落差的长水道都能把物品送进漏斗，仙人掌仍会销毁掉落物。
- **[探索引导](#探索引导)实测**。[双端构建](#模组更新核查)都不含任务书和进服提醒。
  - **单人副本**。首次打开进度时已选中「未至之境」。核对了自然指南针、发条齿轮、鞘翅和发条翼翅的提示，以及采脂和捕鱼两段思索。跳跃键从空格改为 `F12` 后，起飞和振翅提示跟着变。进世界就能看到「满载而归」和「蜻蜓点水」。没用过滑翔伞也能直接完成「自带东风」。模拟角色完成挂灯、穿背包、盘中用餐和做烟熏炉。资源包从默认依次切到轻材质、SPBR，再切回默认，加载顺序正确。
  - **隔离专服**。一个模拟角色完成了从挂灯到乘火车的 8 项进度并解锁 3 份配方，另一个角色没有跟着完成。附近有人倒地和自己复活的提示各收到一次。打包皮革和劫掠兽皮两种配方各做出一个背包。
  - **[取鱼、找遗迹和乘船](tools/wanzi_compat/src/test/test_field_guide.js)**。隔离专服上，两名模拟角色同时打开空鱼栅。鱼进栅后，一人点击取鱼，另一人捡到外面的鱼，鱼栅随即补货。只有第一人完成进度，第二人用 `Shift` 取鱼后才完成。取饵、丢弃、满背包快移都不算。指南针只打开界面或搜索列表为空时不触发，选定遗迹并启动搜索才完成。运输船同一刻上下船也能完成，普通船不算。
  - **出行进度**。单人副本中，三项进度的图标和聊天公告都正常显示，退出后存档保留三项进度和两项配方解锁记录。隔离专服的两名模拟玩家中，只有操作者解锁了发条齿轮、发条翼翅配方和三项进度。实测合成产物分别为 3 枚齿轮和 1 副翼翅。坐橡木运输船或运输竹筏、修好蜻蜓后骑着起飞、滑翔时振翅各发一次公告，重复振翅不再发。普通船、只骑不飞和只滑翔都没触发。起飞与振翅调用了 Clockwork 的服务端按键处理逻辑，[真人操作待测](#首测清单)。
  - **聊天公告**。隔离服保留 `announceAdvancements=true`，一名模拟玩家穿上背包，再由测试程序授予其余七项进度。两人各收到原有八项进度的公告。自动解锁根节点和重复授予进度时都未发公告。双人客户端的聊天栏显示待[实测](#首测清单)。
  - **[进度核对](#进度核对)**。拿到嗨棒和鲜虾鸡尾酒后分别完成「干杯~」和「锈湖」，拿到展示框后解锁兔子挂画配方。专服另一名模拟角色没有跟着解锁。此前核对的 1,504 个条件中，末地有 3 种船不会生成，但涉及它们的 4 组条件都有其他可选结构。
  - **收集**。单人副本和隔离服中，模拟角色用工作台和冰柜做出四样点心，计数从 0/4 逐项升到 4/4。用酒桶配方逐一匹配原料、取出对应产物，收集达到 14/14，未实测等待全部酿造时间。冲压一块凝灰岩得到 6 份凝碳粉，拿到后完成「凝碳之谜」。单人界面已核对三项进度完成前后的显示。
  - **幸运药水与后室**。隔离服用战利品表抽出的药水验证了兔子脚混合配方和注液器装瓶。直接获得幸运 IV 或喝未强化的药水都没有触发「鸿运当头」，喝强化药水才触发。模拟后室撤离时，剩 10 秒两项均未完成，超时 2,399 刻完成「胡迪尼」，满 2,400 刻再完成「你怎么做到的……」。
  - **考古**。单人副本中，模拟角色先取得四类发现物和钥匙，打开考古台，用钥匙激活并再次点击远古宝库，最后亲手合成村民塑像，八项进度全部完成。只拿模板或收到成品都不算制作。隔离专服确认了五项物品判定和制作判定，模拟角色与考古台、宝库的交互被拦截，仍需[真人联测](#首测清单)。
  - **树脂采集点**。在针叶林找到一处自然生成的采集点，龙头下有两层树脂，盘里有三个苹果。正对龙头看时，树叶挡住了部分餐盘。从坡上看，树干会挡住龙头和锅，苹果盘反而更显眼。另放同一模板做交互测试：吃一个苹果后饥饿值从 9 升到 13，锅里分两次取出 4 份树脂。加快测试用龙头的计时后又积了一层。正常等待时间和真人联机仍待[实测](#首测清单)。
- **配方和高塔**。隔离服启用了 FTA、废弃传送门和熊猫神殿，89 项检查通过。实际合成覆盖 28 条转换、两种手册和甜点、容器返还、岩画及落叶。五项进度与此前随包修正的 JSON 解析后完全一致。隔离专服注册五项，未进塔的测试角色重连后没有获得高塔进度。清除五项进度的单人副本重进后也未自动解锁。此前用相同条件测试：在塔外，五项位置条件均不满足。临时加入普通塔的结构引用后只有普通塔满足，恢复引用后再次全部不满足。未验证真人进度授予。
- **凋零掉落**。隔离服的额外召唤退回 3 个头颅和 4 块灵魂沙，没有产生星、奖杯或奖励动画。模拟玩家击杀带强化标记的凋零后，动画绑定本次掉落的唯一一颗星，生成一个「凋零之玫瑰」奖杯和 10 个各 145 点的额外经验球。附近另一颗星仍正常下落，经验标记按时消失。
- **凋零奖励续发**。隔离专服用一颗测试星调用奖励函数。确认战场卸载后再加载，展示计时从 517 走到 577。移除这颗星后展示消失，另一颗星和圆石仍在。另一次在第 12 刻发出 3 颗经验球后正常停服，重启并加载战场后自动发完。合并记录为 4 份 145 点，另有 6 颗各 145 点，共 1,450 点，经验标记已清除。
- 已核对机械动力 6.0.10 的物品保险库和流体储罐配方。两者都接受 `c:barrels/wooden`，NeoForge 21.1.268 将原版木桶列在这个标签里。完整配装下的生存合成仍待[联测](#首测清单)。
- **隔离联机**。精简配装中仅专服安装 I'm Fast，客户端能进服，断开后再次进服成功，专服正常保存并退出。已验证[重连后领取物品和女仆防误伤](#功能与资源重叠)。完整客户端和专服同机启动时内存不足，图腾测试改用精简配装。完整配装下的公网游玩仍待[联测](#首测清单)。
- **[村庄和铁路](#infinite-railways)**。丸子星旧世界原有 104 条线路中，规划成功的从 90 条增至 92 条。只有出生站的两条失败记录改变。专服副本再次扫描和重启后均未重复规划。单人副本靠近东口后自动铺轨。丸子星东口铺好后，随前方区块加载又自动铺了 10 段。此前在另一份存档中检查了 1,701 处轨道，未发现实心方块阻挡。
  - 专服副本加载沿线弯道和邻站后，机械动力路网自动更新。出生站双轨都接到了较近的车站，另一条线路也接到了远处的岔口。两条线路各有一处信号机找不到安装位置，尝试 20 次后报 `Initial signal placement`。这两处的双轨都已接通，铁路模组仍将相关的 3 段标为未完成。信号放行和全程往返待[试车](#首测清单)。
- **丸子星出生点**。难度为普通。沙漠出生点脚下是平滑砂岩台阶，脚部和头部都是空气。周围 2,025 个区块均为 `full`。
- **配方对照**。本地单人和隔离专服启动日志分别显示 9,160 和 9,159 条配方，KubeJS 均新增 28 条、移除 29 条、修改 15 条，失败数为零。进世界后逐项比对配方管理器中的 9,267 和 9,266 个 ID，只有单人多出 `modtemplate:lava_chicken_recipe`（熔岩桶和生鸡肉做熟鸡肉）。它来自仅客户端安装的 Arrow In The Knee，专服不提供这条配方。
- **合成页**。精简单人实例中，在背包里指向烟熏炉按 `R`，REI 合成页只显示一条树脂配方。完整配装的单人查询结果相同，联机显示待[复测](#首测清单)。磁石需要指南针，蘑菇煲改用田野蘑菇。
- **烟熏炉**。No Man’s Land 默认用 `nomansland:smoker` 替换原版配方。[双端规则](overrides/server/kubejs/data/quark/recipe/building/crafting/furnaces/)只禁用 Quark 的两条简易配方。精简隔离服用合成器实测，修改前黑石熔炉和深板岩熔炉各配 4 块原木都能做烟熏炉，修改后两者和普通熔炉都不能只配原木合成。普通熔炉加 4 块原木和 4 份树脂能做 1 台。两种特殊熔炉仍能合成高炉。
- **树脂**。精简隔离服缩短铁龙头倒计时后，云杉和松树下的炼药锅都接到了树脂，橡树和无叶的云杉原木柱没有。No Man’s Land 1.6.5 的 `tapping/resin.json` 仍设为每层 18,000～36,000 刻，隔离服空手取一层得到 2 份 `nomansland:resin`。实际等待和多人取用待[联测](#首测清单)。
- **移除 Spider Overhaul 后**，隔离专服启动、重载、列表查询和保存全部维度均通过。内测服冷备中有 3 个区块含蜘蛛巢结构记录，玩家数据只查到配方书引用。用区块副本验证，首次加载会报 `Unknown structure start` 并丢弃失效引用，三个区块均可加载，保存后不再含这些记录。
- **此前的隔离测试**中，完整专服预生成后正常保存全部维度，退出码为 0。另用关闭登录验证、移出 Vouch 的副本测试首次进服、手动放置大型结构和重连，两次均进入游戏画面。在未预生成的试验档中，放置曾等区块约 5 分钟。预生成后的副本同秒完成，位置和高度不同，远处新区块仍可能卡顿。

Country Roads 仍用 beta.22。下载来源及摘要见[锁定清单](pack.lock.json)。

- **双端玩法**。No Man’s Land 1.6.5 修正梦境结束后 Iris 下调试文字变暗的问题。S&C Leather Armors 5.1.0 的 22 条配方均已注册，旧装备属性待测。
- **双端环境**。Having a Blast 1.0.0 扩展爆炸效果修复，[Profet’s Timber 2.4.40](https://github.com/ProfetGit/timber/blob/main/CHANGELOG.md) 修复重生后砍伐计数失效的问题。1.21.1 的玩家曾报告[砍伐时树干外观不变](https://github.com/ProfetGit/timber/issues/45)，未注明模组版本，本包待复测。TxniLib 2.1.0 有网络通信改动，已同步两端。
- **仅客户端**。[Snappy Blocks 1.1.1 Beta](https://github.com/ProfetGit/snappy-blocks/blob/main/CHANGELOG.md) 修正光影下透明方块的白边，补上机械方块破坏动画，内嵌 Profet Settings 1.0.38。SWAY 2.5.0 和 Dynamic Render Distance 1.4.0 随完整客户端启动、进入旧存档副本并正常退出。

其余需要留意的组合：

- **其他双端模组**沿用 Cloth Config 15.0.166、RCIF 1.2.1 和 Traveler's Lantern 0.4.34。Living Wind 1.5.1 要求 NeoForge ≥ 21.1.230，现有版本满足。待联机检查手持灯笼照明、光影下的风和粒子，重连后应无闪烁和重复效果。
- **地图和汉化**。Diorama 从 0.15.1 起修复了联机时南侧高楼或山坡导致[脚下地图一直被云遮住](https://github.com/SunkenInTime/diorama/issues/509)的问题。长时间跑图后需复查显存和地图标记。沿用机械动力附属汉化 2.1.0。
- **客户端**。[Iceberg 1.3.3](https://modrinth.com/mod/5faXoLqX/version/fp4uVyPx) 修复部分堆叠数量超过 99 时的崩溃。Fancy Toasts 1.6.1 修复了[提示弹出时未按设置隐藏 Jade、加载期空指针和事件监听泄漏](https://github.com/Bivrik/FancyToasts/pull/76)。
- **物品与交互**：[Quark 4.1-491](https://modrinth.com/mod/qnQsVE2z/version/ZVTWK6HS) 修复[多附魔书丢出再捡起时提示失效](https://github.com/VazkiiMods/Quark/issues/5716)，沿用 Zeta、Quark Ponders 和 Lootr。内嵌 Biolith 3.0.14 仍有[连续换图后保留旧群系数据的报告](https://github.com/TerraformersMC/Biolith/issues/73)。[Critters and Companions 2.7.1](https://modrinth.com/mod/Yd4wb5wZ/version/zEJAY7PW) 允许未命名的水獭自然消失。同步更新 Glowing Torchflower、[Traveler's Lantern](https://github.com/ProfetGit/travelers-lantern/blob/main/CHANGELOG.md)、Jade 和 Waystones Sable。
- **下界要塞**。[Moog's Nether Structures 3.2.2](https://modrinth.com/mod/nGUXvjTa/version/5J0Tdae7) 要求结构库至少为 4.1.0，已装 [4.1.1](https://modrinth.com/mod/1oUDhxuy/version/lS90J0dm)。[双端预设](overrides/server/config/moogs_structures.json)开启 `replace_nether_fortress`。隔离专服在下界用 `/locate structure minecraft:fortress` 和 `/locate structure mns:mega_fortress` 定位到同一处，保存的区块中有一座含 494 个部件的 `mns:mega_fortress`。上游[下界生成崩溃报告](https://github.com/Moog-s-Mods/MoogsNetherStructures2/issues/15)涉及 Minecraft 26.2，作者已在 3.0.6 修复。
- **酒馆**。Kaleidoscope Adventure、Lib 和 Mellow 的完整发行说明未能核实。JAR 显示 Mellow 原名 Tavern Decor，保留 `cocktail_decor` 标识，但移除了旧网络通道，客户端和服务端要一起升级。现有 Tavern 1.2.0 满足 `[1.2.0,1.3)`，Lib 1.4.0 满足两项附属共同要求的 ≥ 1.3.0。

**测试版风险**。Waystones Sable 2.0.0-SNAPSHOT 更换了船上传送点的存档格式，未找到直接读取旧快照的代码。内测世界未发现旧快照文件，有船上传送点的其他存档可能需要重新绑定。Rhino 2101.2.8 改动了脚本引擎，启动和服务端脚本加载通过，仍要实测道路补绘。Jade 15.11.0 修复了 Create 蓝图提示报错。Mellow 和 Traveler's Lantern 仍用测试版。

#### 暂缓更新

- **森罗厨房保留 1.7.0，Kaleidoscope Lib 保留 1.4.0**。[厨房 1.8.0](https://modrinth.com/mod/v17FatAc/version/pTm5tO2z) 删除了 `QualityUtils.hasQuality(ItemStack)`。进单人世界时，下界附属 1.1.4 的 `EverlastingFoodItem` 调用它，报 `NoSuchMethodError`，食物列表同步失败。机械附属 1.0.4 也调用这个接口。Lib 1.4.1、1.4.2 均要求已安装的厨房至少为 1.8.0，单退厨房实测无法启动。两项都保留现版后同步正常。[构建测试](tools/wanzi_compat/src/test/java/SeaBunnyCoremodTest.java)已检查方法签名。等附属适配或接口恢复，再测进档、摆盘进食和移动方块交互。
- **[女仆对话](#女仆对话)保留 beta.1**。[beta.2](https://github.com/ximeng-y/TLM-Agent-Tweaks/releases/tag/v1.0.0-beta.2) 服务端不兼容旧客户端。上游[静态分析](https://github.com/ximeng-y/TLM-Agent-Tweaks/issues/81)指出请求报错可能影响 Self-Talk 收尾，未在本包复现。需同版双端接入测试模型，核对默认不广播对话、模型拒绝思考参数后仍能继续聊天。
- **专服 Guardian 保留 0.4.3**。[补丁测试](tools/wanzi_compat/src/test/java/SeaBunnyCoremodTest.java)用现版通过，单换 [0.5.0](https://modrinth.com/mod/NUY1qSYj/version/fXPTaOEf) 后报 `Missing Guardian menu iterator`。新版把容器槽位遍历从 `snapshot` 移到 `menuStacks`，[挎包过滤补丁](tools/wanzi_compat/src/main/resources/coremods/guardian_slots.js)找不到原方法。适配后先查佩戴挎包时箱子存取有记录、挎包槽位不计入箱子，再用非 OP 角色复查点查、放拆和存取查询可用，回滚与管理命令不可用。
- **Sable 2.0.6、Sodium 0.8.13 和 CreateBetterFPS 1.1.5 一起保留**。[Sable 2.0.7](https://modrinth.com/mod/T9PomCSv/version/vmXpTRHT) 修复子空间区块附加数据未保存的问题，但它和内嵌的 Veil 4.6.0 均不接受低于 0.8.14-beta.3 的 Sodium。[CreateBetterFPS 1.1.6](https://modrinth.com/mod/lMYIHZNH/version/Ky9tEdcm) 要求 Sodium ≥ 0.8.14-beta.1。反过来，[Sodium 0.8.15](https://modrinth.com/mod/AANobbMI/version/npJ9iftz) 接受现有 Iceberg 1.3.3，但不接受 [Sable 2.0.6 内嵌的 Veil 4.3.2](https://github.com/ryanhcode/sable/issues/1709)，最低要 4.5.3。[Iris 1.8.14-beta.1 的发行页](https://modrinth.com/mod/YL57xq9U/version/KduFYu4t)仍指定 Sodium 0.8.13。等声明兼容再一起测光影、思索、船上方块提示和保存重进。
- **Railways Untold 保留 1.2.2**。[1.2.4.2](https://modrinth.com/mod/R7r9n6Wu/version/h5GMTaNh) 修正了[手动连接弹性节点时崩溃](https://github.com/Creators-of-Create/Create/issues/10947)的问题。虽在 Infinite Railways 0.3.1 声明的 `[1.2.2,1.3)` 内，JAR 仍缺附属调用的 `VillageTargetingSavedData` 和必需注入点 `SchematicPlacer.clearAreaAboveStation`。[1.2.3](https://modrinth.com/mod/R7r9n6Wu/version/cCzZuB4t) 起新世界默认改用 PLAN 路网并禁用原版村庄。等附属适配后再测[村庄和铁路](#infinite-railways)。
- **Lootr 保留 1.21.1-1.11.38.127**。[Jade Lootr 1.0.0](https://www.curseforge.com/minecraft/mc-mods/jade-lootr/files/9936125) 只接受这个版本。隔离专服单换 [Lootr .128](https://modrinth.com/mod/lootr/version/ptToQiRD) 后，NeoForge 在加载前就拒绝启动。等附属放宽版本限制，再测两人开同一箱子、Jade 提示和重连后的各自库存。
- **Country Roads 保留 beta.22**。隔离专服试用 [beta.26](https://github.com/ProfetGit/country-roads/blob/main/CHANGELOG.md) 时，强制加载 5×5 个新区块后，主线程在 `Retrofit.sweep` 补绘道路时等候 `CountryRoads-gate-2` 持有的锁，触发 60 秒看门狗。仅退回 beta.22 和配套补丁后，同一副本同一区域仍有 10 秒慢刻告警，但 25 个区块全部生成、保存成功。beta.27 通过道路补丁测试，但 `RoadGate` 和 `Retrofit` 两个类与 beta.26 逐字节相同，发行说明未提及锁问题。仍需在同一副本按上述条件复测，检查补绘和铁路交叉口。

## 首测清单

**[圣诞列车](#圣诞列车)选站验证**。[选站测试](tests/test_rail_request.js)模拟换向站和终点站台都叫 `Track Station`，且换向站台并非地图首选站台。发车和续驶分别报「平野站」「白峡站」，导航仍使用原站台。脚本测试还覆盖同站直达优先、途中离座后坐回、短暂接管和超时边界。第 2,399 刻仍可选站，第 2,400 刻请求过期，旧通知不会关闭新地图。隔离服提前发送过期通知，独立客户端在中文和英文界面都关闭了对应地图，聊天栏提示重新右键雪人。

**原车载客复测**。在隔离专服用非管理员模拟乘客找雪人选站。雨径站到新田站收到的「下一站」依次为平野站、新田站，返程为平野站、雨径站。两次换向停靠的是不同的默认名站台。旧脚本直接报站台原名 `Track Station`，修复后按地图的规则查本站中文名。四段都关门发车、开门停靠，乘客未掉座。原车回到雨径站，副本的 44 个站台、366 个信号和 58 条游戏规则未变。

**丸子星报站复查**。更新报站脚本时，逐一核对了重启前后的 52 个站台，12 个默认名都能查到同站中文名。最近一次[保存复查](#服务器维护)保留了原车停靠站台、主网 56 个站台、全网 428 个信号和 58 条游戏规则。

**选站与换向（内测服已部署）**。[选站测试](tests/test_rail_request.js)在同一刻连续开图两次，旧选择已失效，新选择仍能处理。[换向测试](tests/test_rail_transfer.js)中，终点站台改名后列车不再自动续驶。用[直桥验收](railway/README.md#复核)复查存档副本，主世界编号从 0 改成 1 后仍查到 44 个站台、362 个信号。分别把两股轨道的返程连接改成弯轨，检查都能报出断点。部署后复查实服，七跨海桥和北段双轨的往返连接均通过。

**选站待联测**。在丸子星用官网测试包，从游戏聊天栏核对雨径站与新田站往返的四次报站，确认与地图和实际停靠站一致。用官网测试包找雪人打开地图，正常速度下等满 2,400 刻，确认地图关闭并提示重新右键雪人。再测关图后立即重开，旧选择和过期通知都不能影响新地图。在存档副本中，发车后给选中的终点站台改名，确认列车停在换向站并提示重新选站。换向行程中分别让选站者离座后坐回、另一人接管后松手，确认列车到换向站后不再自动发车。

**[圣诞列车](#圣诞列车)待联测**。两人用官网测试包在雨径站和寒木站之间直达往返，一人坐着，另一人在发车后穿过两处接缝，过弯、上下坡时折返。两人同时离座走动，确认过弯、等区块和进站时不受伤、不掉到轨道、不被推上车顶；停稳后能从站台侧上下车。重连后再找雪人选站。两人从冻原中央站前往长颈原站，在寒木站保持就座，确认雪人换端续驶。返程另测选站者在中途站下车，确认列车不自行发车。新站自然生成后，核对各站台、地图和发车提示中的中文名一致，重启后不变。把车停在站内，所有人退出。等调度完成后再登录，重新找雪人选站，往返实测停车、开门和换端。若找不到安全路线，核对地图仍标 ×，沿线建筑没有被拆。

**[圣诞厨房](#圣诞厨房)待联测**。丸子星两次保存后都核对了三座点燃的炉灶、12 格地毯、厨具和食材箱的 23 格物品。保留出生保护的专服副本中，两名非 OP 模拟玩家能同时开箱、交替取料。已试过取还刀铲、切鳕鱼、炒锅下油、汤锅加水和蒸包子。待用两个普通账号登录丸子星，一人备菜、一人掌勺，用出餐桶交接成品，重连后核对剩余食材和归还的厨具。

**[圣诞集市](#圣诞摆件)待联测**。两人从村口走到集市，检查棚顶两座花筒是否交替发射、两只球里是否都能看见飘雪和旋转的雪景。一人站在花筒正面，另一人站在侧面。对照同一发烟花，确认花心位置一致，双星或双环的轮廓随观看角度变化。仰头让花筒移出画面，确认烟花仍能完整展开。近看八音球的发条转一圈，检查四角是否闪烁。分别靠近两只球听两轮，再走到集市边缘。检查进场时铃音有没有挤在一起，切换声源时是否保持节拍，长笛、鲁特琴和铃音能否听清。分别空手和拿剪刀点选雪人，确认合奏不中断、不反复从头播放，帽子、围巾、胡萝卜和乐器都在。重连核对两端画面与声音，另在集市外走近一只八音球听独奏。

先用副本检查新旧地形交界和[雪林长帧](#卡顿)，再按 **2、9** 检查铁路和村庄。开关光影走近再离开齿轮和传动杆，检查提灯亮度恢复、玻璃无白边和储罐破坏动画。待联测蓝图台上传中断时物品退回、微醺装饰配方、酒桶装瓶和女仆伐木。用可丢弃的物品测试。以下除注明已验证的部分外，均待实机确认。专服启停另按[服务器维护](#服务器维护)验收。

**[女仆任务](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MaidTasks.java)**。隔离专服实测，MaidTask 1.2.0 即使设为 `enableCabinTask=false` 仍会注册「建造简易木屋」。双端补丁跳过 `maidtask:build_cabin` 后，服务端按编号查不到该任务，客户端脚本已移除初始魂符的建屋提示。三个模拟角色各领一张初始魂符，重复触发登录不多发。

Promaid 1.4.0 的「长矛战斗」只认长矛核心，持铁矛也无法启用。[双端补丁](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MaidSpearVisibility.java)保留 `maid_smart:spear_attack` 注册，只在没有适用武器时隐藏。空手、持铁剑和持铁矛时「攻击」均可选。

[采集任务](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MaidGatheringVisibility.java)只隐藏「PM伐木」「PM挖矿」，保留注册。隔离专服对照：注册数仍为 50，可见任务从 48 减至 46，空手、持铁斧和持铁镐时，其余任务顺序不变。待在单人新档和联机中确认魂符没有建屋提示，菜单没有简易木屋、长矛战斗和这两个 PM 任务，仍能选「伐木」「采矿」「建造营地」。另测排班与「第一镐」等进度的实际触发条件。

[女仆伐木](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MaidTimber.java)。隔离专服用 5 段原木的橡树做对照。修复前，调用一次「伐木」只收走底部 1 块，树上还剩 4 块。修复后触发 Timber，女仆收走首块，地上掉落 4 块，铁斧消耗 5 点耐久。另让女仆自主找树，最终背包里有 5 块橡木原木，地上没有剩余。待在单人和联机中核对倒树动画，以及多人同时伐木的掉落和耐久。

[营地冷却](tools/wanzi_compat/src/main/java/wanzi/compat/mixin/MaidCamp.java)按主人 UUID 记在[主世界存档](tools/wanzi_compat/src/main/java/wanzi/compat/CampCooldowns.java)。隔离服移出 Vouch 后，初始魂符放出的女仆未领建材就搭好营地。保留 Vouch 的专服模拟换女仆和重启后再次开工，均收到剩余时间提示，施工区标记方块完好，另一名玩家可独立开工。主世界和下界共用记录。模拟时间戳距到期 1 毫秒仍拒绝，满 24 小时放行。待单人和联机核对任务说明、剩余时间显示及实际跨日重建。

**[抚摸、骑乘和自然纹饰](#收藏候选)待联测**。两人分别用左 Shift 加 K 抚摸对方和动物，确认双方动作一致。潜行右键仍能抱幼崽、打开驯服鼠妇的背箱，`Alt+K` 仍能切换按键方案。骑马蓄力、起跳和下马时检查饥饿条、经验条、坐骑血量和跳跃条不重叠。到新区块检查马厩地基与道路衔接，核对生物装备和盔甲匠交易的纹饰在重连后不变。

**[史莱姆与黏液洞穴](#史莱姆合并)待联测**。单人和联机分别在主世界新区块找黏液泥，击杀在泥上生成的史莱姆，记录扩散范围和附近矿石、建筑的变化。让 1 只带命名物品的史莱姆与 4 只空腹同体型个体靠拢，重连后核对体型和掉落，命名物品应只取回 1 份。对照脚下是石头和史莱姆时的落地伤害，检查黏液块反弹箭的方向与两端显示是否一致。

**[表情和中文显示](#客户端显示和输入)待联测**。用新客户端进服，连续收发没缓存过的表情和中文消息，再退回多人游戏列表并重连。核对聊天、服务器名称和按钮文字，应无紫黑块，日志不再出现 `Failed to load texture: minecraft:default/1`。

**[沿线建筑](#infinite-railways)待联测**。从外梯登上瞭望塔，检查塔门、平台、哨塔梯子和小屋入口。确认箱子能正常打开、重连不重复发放战利品，再让列车分别走两股道，检查弯道、车厢净空及信号。

**[冰屋下的双轨](#infinite-railways)待联测**。在旧世界的测试副本中让列车分别通过冰屋下的两条轨道，检查信号、站台和上下车通道；两只箱子都应能打开，取物后重连不重复生成战利品。

**[回响作物](#模组更新核查)待联测**。两人进服后轮流收割同一株成熟的回响作物，只应掉 1 个幽匿苞果。核对两人的物品栏和重连后的植株状态。

**[NVIDIA Xid 31](#客户端显示和输入) 待复测**。保留 SPBR，保持光影和地图 GPU 预处理关闭。在同一服务器持续游玩，再断开重连。两次都应能正常游玩，地图持续更新，客户端日志无 `GPU baking on`，内核日志没有该游戏进程的新 `Xid 31`。

**[彩色改名](#客户端显示和输入)待联测**。在专服用铁砧和命名牌分别改名，先设红色，中途重置。交给另一人查看，重连后核对两段文字的颜色和内容，确认没有多余的符号。

**[蓝图加农炮](#蓝图炮保护)待联测**。两名玩家通过蓝图桌上传含储罐、传送带和炉灶的蓝图，先核对材料表和方向。用持续供水、带负载的锅炉测试覆盖和清空，确认热源、蒸汽输出不变，只扣实际施工的材料和燃料。重复打印大型蓝图，观察每轮结束并回收后堆占用是否持续上升。另在两艘船之间放置开口流体管，确认只能抽取本船的液体。

**[生物与遗迹](#收藏候选)待联测**。使用同版客户端和专服，检查以下组合。

- 两人分别与自然生成的矿脉哥布林交易，多放钻石，关窗后跨维度再重连。按实际价格核对余款和产物。试用附魔回旋镖，命中、落地和重连后不丢不重。
- 进入新村庄和下界新区块，核对据点间距和宝箱。搜索要塞不应触发看门狗，围攻后袭击能结束，救出猪灵后应解锁对应进度。另测幼年骷髅贴图、成群蜘蛛爬墙时的帧时间，以及无人靠近但仍加载的水族箱内海豚是否会溺水。
- 对小麦和骨头按 `U`，确认进服和重连后仍能查到牛的繁殖和狼的驯服。对照 REI 的提示实际喂食、繁殖。用数字地址和域名分别刷新服务器列表。在 Windows 上用高回报率鼠标切换全屏、调整窗口大小，再试滚轮搬物品和挎包侧键，确认不开错界面，光标不跳、物品不回弹。打开光影，在齿轮组和运行中的列车旁播放思索，切换材质后退出重进，核对模型、阴影和存档。检查所有维度保存完成且退出后游戏进程结束。
- 从下界顶层进出传送门，检查附近基岩是否缺面。与 Friend Moon 交谈，对比开关 Gnetum 时字幕的速度和完整性，检查小地图、快捷栏和血量能否随操作刷新。
- 用耳机或音箱冷启动，在[主菜单](#主菜单音乐)等首曲响起后再听 30 秒，连按两次 `Y`，确认只听到一首。另听车万女仆的自定义语音。多人同时运行机械和战斗时切换曲目和输出设备，检查是否掉音、叠播或卡住。连续重载资源并重进世界，检查中文聊天字形，正常退出不应崩溃。

**[新版测试包](#模组更新核查)待联测**。用同版客户端和专服，从旧区块走进新生成的群岛，检查海岸和河道有无突变。五项高塔进度已在单人和专服注册，实地到达对应塔时才应解锁，塔顶传送石应能使用。再到南侧有高楼或山坡的地方看地图，脚下区块应能正常显现。重连后复查地图标记、[手持动画](#客户端显示和输入)和蜂蜜苹果配方。

- 在新世界和旧图副本各走一遍村口、桥头和隧道，等道路补绘后往返，检查断路、悬空和高差。分别在石头、沙地和木板上行驶，确认 Rolling Tones 随地面切换音效。
- 按 REI 做出奶蛙、白色佳人、金汤力和「白粥」，核对摇酒器的产物与配方页一致。让女仆用冰柜做波奇布丁，重连后核对原料、碗和成品数量。

**[女仆对话](#女仆对话)待联测。** 用测试站点和存档副本分别试单人、双人手动聊天，检查普通玩家看不到管理员明细。达到压缩门槛后对照摘要、用量和重连后的聊天记录。分别模拟限流和断流，确认限流不重发，断流回退不重复上屏。让有工作地点的女仆卸载区块后再回来，核对女仆和工作地点都还在。

**[专服查熊](#专服查熊)待两人联测。** 保留 Vouch，普通玩家登录后放拆木板、从普通箱子取物再放回。另一名非 OP 玩家按名字查范围记录和点查，核对玩家、时间、位置、数量、方向；点查不能开箱或改物品，关闭点查后能正常开箱。普通玩家不能回滚、导出或查看上下线记录。重启后应仍能查到。另测双箱、Lootr 个人箱和机械搬运，核对是否漏记或误归给旁人。回滚只在另备份的可丢弃副本上测，确认箱内和背包合计不丢不重。

**[新增的 19 项模组](#收藏候选)请用存档副本联测。**

- 两人去新生成的平原、繁茂洞穴和沙漠，检查树木、藤蔓和道路，记录连续生成区块时的主线程耗时。靠近 Slopstrocity 竞技场和 Villages & Pillages 女巫村，检查树木是否避开建筑。生成新区块时退出再进，确认保存完成、区块可以重读。
- 轮流佩戴玩家玩偶和工程师护目镜，让女仆接单、上菜，重连后核对皮肤、装备、原料和订单。一人用煎锅，另一人确认成品同步。用机械臂和溜槽投料，装拆移动厨房，确认不吞料、不复制、容器如数退回。
- 两人依次开同一个新生成的 Lootr 箱。一人取空，另一人留物，重连后核对各自的库存。检查哨塔、林地府邸的女仆奖励不重复，后室两类箱柜仍按各自的物品池出货。在可丢弃的副本上另测开箱时异常断线。

**[风滚草、脚印和背部工具](#选装取舍)待两人联测。** 在沙漠和恶地等风滚草自然出现，两人应看到同一株，碰撞后不重复显示。右键、碰撞和到期都不掉落。两人同时左键打碎一株，应只掉一件、只有一人完成进度。击破时应有碎屑和草木折断声，消散后不能再打中。确认数量不超过 20。沙地和雪地并排跑动，互看披风、鞘翅和工具是否重叠。开关光影和远景，让大型 Sable 船入水、转向和靠岸，检查水花是否重复，并记录帧时间和服务端耗时。

**[村庄、抱幼崽和凋零](#收藏候选)待两人联测。** 请在副本中测试。

- 两人轮流抱起、放下同一只幼崽，中途断线再进服。双方应始终看到同一只，位置一致，放下后能正常互动。有幼狼在场时，确认 `M` 和 `Y` 仍能打开地图和切歌，且不触发其他动作。开关光影，检查普通生物和大型生物身上的箭是否错位、放大或重复显示。
- 在 FTA 新区块找女巫村、小屋和高塔，检查建筑、铁路和道路是否相交。用没有高塔进度的角色依次进入普通塔、丛林塔、冰塔和两种废塔，塔外不解锁，进塔只解锁对应一项。两人分别打开自然生成的 Lootr 箱，确认各领一次，重连不补货。切换世界后复查群系分布和下界植被。
- 在自然生成的国王城堡，两人先后打开同一只触发战斗的箱子，核对首领数量和战斗结束后的清理。遇到水车和风车时检查装配结果。开箱、装配和重连前后只查询[两项反馈规则](#结构命令反馈)，值应保持不变。
- Wither’s Wrath 与 Having a Blast 同装，用 `/function wither:config` 核对额外地形破坏和天气干预都已关闭，远离建筑完整打一场。核对多人生命缩放、双方阶段和战报、下界之星掉落。让一人走到 100 格外，检查音乐范围、战后清理和世界规则。
- 在战场外放一颗下界之星，出场位置附近另放普通掉落物。额外召唤只退材料，击杀后只有战场上的新星带动画，奖杯和经验也应留在战场。另在奖励未发完时离开，等区块卸载再返回，核对经验只补余量，拾取原星后展示消失。另一人远离战场播放唱片、用发射器发射火球并测试漂浮效果，确认三者不受阶段切换和战后清理影响。
- 单人和联机各跑一轮[材料统一](#功能与资源重叠)测试。拆 1 个铜锭、水洗 1 份粉碎粗铜，两批铜粒各有 9 个，应能叠成一组再合回 2 个铜锭。两种石磨的面粉混装后，自动供给鼓风机和搅拌机，生面团应能合并且不会卡料。按 REI 做蛋糕糊、用面粉酿獺祭、用小麦和生面团酿飞天茅台，核对原料消耗和成品。
- 在 REI 查两本手册、枫糖甜点、岩画、落叶、仓储和建材，逐项对照[配方](#功能与资源重叠)手摆合成，检查每组材料只有预期产物，箱桶拆解不增产。天使挑战中主手持剑、副手持地图，分别按 `G` 和 `U`，确认两种动作都不会投降，再单独按 `J` 核对投降。

**[女仆喂食](#女仆喂食)待单人和联机实测。** 用含 Wanzi Compat 1.4.8 或更高版本的测试包，清空食物槽后给女仆一组苹果和另外三种普通食物。开启「喂食」，确认三格填满后停止扣餐，重连后仍只给主人保留对应加成和尝新记录。等一格到期，确认只补一份。

**森罗厨房待两人联测。** 一人主手持锅铲、副手持盾，开、关光影各翻炒一次。本人和旁观者看到的[手持物](#烹饪手持)都不应重复或消失，重连后能正常交互。再同时右键吃[摆盘菜](#摆盘进食)的最后一口，只应扣一份、更新吃到的那个人的食物槽，重连后核对剩余时间。

**[饮食、摆餐和喂猫](#选装取舍)待两人联测。** 两人轮流从同一盘吃不同食物，再同时取最后一份。只有吃到的人应增加尝新记录，每次只扣一份、返回一个对应容器。受伤后吃饱了再补吃，核对三格新鲜时的滋养和回血。主副手换不同的食物，确认食物槽上方不再出现黄色预览。搭建机械手喂食装置，检查喂食后和重连后的饱和度、食物槽、尝新记录、生命上限和盘内余量是否同步。用热带鱼喂猫和豹猫，每次应只扣一条鱼，PlayfulCats 互动结束后驯服的猫仍能跟随。

**[疾跑和拴绳](#选装取舍)待两人联测。** 疾跑约 5 秒后跨一格台阶，断线重连时应恢复普通速度和迈步高度，不回弹。开关光影，在栅栏和 Sable 甲板旁同时牵多只动物，检查绳段是否连续。

1. **卡顿**：沿曾卡顿的路线探索，比较首次生成和再次经过时的 `Can't keep up` 与看门狗报告。
    - **[偶发 0 帧](#卡顿)**：在丸子星用两个客户端副本，只切换 Wanzi Compat 1.4.8 和 1.4.9。保持画质、内存和日志设置相同，预热后沿同一路线走动、开箱，各测 10 分钟，交换顺序再测一轮。用独立工具记录帧时间，排除暂停和切到后台的时段。两轮超过半秒的停顿都减少，且 JFR 不再采到渲染线程卡在 Blur 写日志，才算确认改善。
    - **客户端帧时间**：单人和丸子星分别在已生成的同一路段，保持渲染距离 10、远景关闭。固定分辨率和材质，预热后开、关光影各走 60 秒，交换顺序复测。记录显卡、帧率和帧时间图。只有两轮都减少尖峰才认为有改善。若仍有尖峰，再单独对比 Diorama 的 GPU 和处理器绘图，材质另按第 18 项测。
    - **[积雪针叶林](#卡顿)**：在丸子星原掉帧处，保持 4K、视距 10、远景关闭和同一套光影材质。固定白天机位，只对比客户端远景线程原值和 2，交换顺序复测。每次静止 18 秒、转身 8 秒，记录帧时间、显卡负载、换页和 GC 日志。两轮帧时间 P95 和超过 50 毫秒的帧数都下降，才算确认原场景改善。再打开远景沿同一路线移动，检查地形能否补齐、有无持续空洞。
    - **内存停顿**。单独启动一个实例，先固定光影和 6,400 MiB 堆上限，同一存档用独立副本复测，逐帧对照[回收日志](#卡顿)。分开采集进图期间和站定后的 JFR 数据，确认长帧发生时哪些线程仍在频繁分配对象。每次只改一个条件，记录每分钟超过半秒的帧数、Full GC 次数、最长停顿和系统可用内存。两轮都减少长帧且不增加系统换页，才考虑调整默认值。
    - **手持动作重载**：用新实例进世界，检查游泳和手持末影水晶的动作。按 `F3+T` 重载，再逐一停用、恢复对应资源包。每次都应使用当前选择的动作，恢复原顺序后与首次进入一致。对照重载前后的 JFR，单独核对 Punchy 的目录扫描开销。
    - **进入世界**：用同一存档的副本交替测试 1.1.0 和 1.2.0。单人从选择存档计到能操作，专服从 `Done` 计到首条查询返回。分别测空闲启动、立即打开手册和恢复在建任务。空闲启动应更早响应且不再因扫描蓝图停顿 10 秒。提前读取时单独记录最长停顿，核对手册不缺图、能预览和下单、重启后能续建，切换世界后不会串用蓝图。
    - **国内线路延迟**。先用 `mc.p3l.me` 测试[当前线路](#服务器维护)，在已探索的区域走动、开箱至少 5 分钟，退出后重连一次。请同一位测试者保持网络不变，用服主提供的备用线路地址在同一区域重复测试。按 `F3+3` 打开网络图，卡顿时截图并记下时间（含时区）、线路和操作。服主核对同期每刻耗时和移动告警。再让两人都连 `mc.p3l.me`，一人留在河岸，另一人退出再加入，观察双方是否同时卡顿。确认开箱及时、移动不回弹、重连不超时。若只在划船时回弹，再分别用普通船和橡木运输船往返。
    - **划船回弹**。在隔离服用同一存档的副本，分别在未装和装有 I'm Fast 1.0.3 时沿同一路线驾驶普通船和橡木运输船。让另一名玩家观察船的位置，再试乘 Sable 飞艇和机械动力列车。两人看到的位置应一致，回弹应减少，日志中不应新增 Sable 碰撞箱异常。仅凭移动告警消失无法判断是否改善。
    - **海外线路**：请当地玩家连接 `mc-global.p3l.me`，游玩至少 5 分钟，确认交互正常、没有掉线，退出后能重新进入。
2. **铁路**。单人和专服分别沿林地双轨弯道、跨区块坡道、隧道往返试车。检查两股轨道均无树干、树叶或建筑挡路，拱顶、灯具和轨旁箱子完好。重进后复查。再在丸子星确认出生站出线方向后出发，沿双轨通过道岔和连续弯道。靠近新路段时应继续铺轨。分别往返两座相邻站，检查岔口能否切换、信号能否放行，重进后再跑一次。另在同一台机器上核对[铁路配置](#infinite-railways)，用相同种子分别按新旧单人 FTA 预设开图。首次规划应更快、卡顿不增加。检查车站、轨道、斜向石桥完整，初始列车能到相邻站。
    - **[冰刺之地](#infinite-railways)**。在单人新世界找穿过高冰刺的小径或双轨。等施工结束，确认路面上方没有悬空的整段浮冰、冰锥或雪层，旁边没被切断的冰刺仍在。保存重进后复查。
    - **[村路及沙屋](#infinite-railways)**。用未铺轨副本作对照，检查村道末端、屋内床和箱子下方的支撑。旧线碰到建筑应在施工前跳过，不能挖掉地基。新路线绕开后，检查双轨、桥面和护栏，双向试车，保存重进再测。
    - **[道岔与喷泉](#infinite-railways)**。对照同种子的无轨和新铺轨站口，检查喷泉是否有地面支撑、道岔上方是否有悬空的地基或水。两股轨道都要能直行和换线，重进后复查。即使能通车，建筑悬空也不通过。
3. **两人联测**：已有玩家重连，打开普通地图和藏宝图，两人均不掉线。在 Sable 移动结构上按权限使用 Waystones，重连后目标正确。在旧存档副本核对酒馆家具，无丢失或重复。
    - **[后室救援](#后室救援)**。在计时模式下记好入口和剩余时间，分别让同队和另一支满队的玩家救人。获救后倒计时应扣除倒地和救援所用的时间，队伍不变，撤离时回到原入口。再测放弃和流血超时，只有真正死亡的玩家退出，队友照常计时。
    - **后室开箱**。单人和联机分别打开未搜过的箱柜，按[箱柜清单](#后室战利品)核对总组数、种类和数量。园艺小物每组 2～4 个，建材每组 4～8 块，每箱柜至多 1 件共用收藏品。试种花、铺竹席、弹钢琴，吃一种没吃过的点心，核对互动和饮食记录。两人先后打开同一 Lootr 箱并取空，重开不应补货。检查无附魔、女仆 P 点或可取走的占位物。
    - **时序指南针**。计时模式下两人空手入场，逐人核对首个新箱柜必出一枚。一人漏拿，另一人带走后丢弃，分别连续搜查新箱柜，记录补发次数。拿到后确认随身携带不再补发，跟随指针能走到出口。
4. **地图和配方**：Diorama 能新建并显示路点；REI 能查找并填入箱子配方。背包、工作台、熔炉、高炉和烟熏炉都不应显示绿书按钮或面板，饰品入口应保留。悬停右侧「压缩盒」，提示完整且只出现一次，移开鼠标即消失。
    - **[REI 右栏](#rei-配方覆盖)**。单人、隔离服首次进服和重连后，搜索框为空时右侧均无物品、页码或翻页按钮。搜索 `chest` 能看到箱子，右键清空后列表收起。指向背包里的箱子按 `R`、`U` 能分别查做法和用途。单人和重连后另测了滚轮浏览和 `Ctrl+O` 隐藏、恢复搜索框，均正常。已有配置在预设写入时保持原样。隔离服未装 Vouch。
    - 保留本地字典，切换 REI 到「拼音（中文）」，确认初始化窗口自行关闭，输入 `tieding` 能找到铁锭。重连后再查一次，切回「预设」后用汉字查同一物品。
    - 对照[已恢复的配方](#启动日志)，用 REI 核对三种帆和两种桶酿的材料。三种帆每次各产出两张，飞天茅台和獺祭用各自原料酿成，不产出占位物。
    - 加工页：用官网新版客户端进服、重连，对铁板按 `R` 应显示「冲压」和铁锭输入，再实际用动力冲压机压出铁板。抽查粉碎、混合搅拌和箱子配方填入。
    - [REI 新工序](#rei-配方覆盖)：单人和联机重连后分别对波奇布丁、皮蛋、海洋之心和幻翼膜按 `R`，对相应原料按 `U`，再实际制作。两向都能看到对应工序，原料、容器和产物数量与实作相符才算通过。用金汤力的雪克杯页作对照，考古台另核对展示内容。
    - [原版配方书](#原版配方书)：用单人副本与隔离专服对照。原先展开和收起两种状态都要测。进服、重连、重载和切换语言后，确认能查找、填入、合成和烧炼，解锁记录与探索进度不变。重复测量首次可操作时间和帧时间，不用后台索引耗时推算收益。
    - 联机标签：进服和重连后各查一次不死图腾的 `curios:charm` 和铁板的两项标签，均应能展开。右键查图腾用途，应能看到图腾灌注台。若仍报错，按查询时间对照两端日志中的 `request_tags_c2s` 和 `request_tags_s2c`。
5. **客户端外观**：逐个启用资源包和光影，核对光影设置及提示中文、望远镜缩放和遮罩、`Z` 键、设置界面及 SelectiveBounds 边界。Punchy 搭配 Fight Club、Vintage Animations 和望远镜时动作不重叠、不错位。3D Skin Layers 不闪烁、不穿模。在丸子星向静水两侧分别丢出圆石和黄铜锭，确认两名玩家都看到物品上浮后停止横移，能正常拾取。再核对甲板、传送带和流水收集口，物品应随水流进入漏斗。
   - **[配置汉化](#汉化)**。隔离客户端有 122 个配置入口，其中 31 个用 NeoForge 标准界面。按注册信息去重后，1,691 个选项和分组键中，缺译从 249 个降至 0。保留了 33 个模组专名，有说明的项均能读到中文。另实测鼠标调整的 8 个按钮，轮换选项后能回到原值。灾厄围城的「通用」「生物」标签和围城开关显示中文。自定义界面未逐页验收，待在不同界面尺寸下检查长提示是否截断，切换语言后选项值应保持不变。
   - [手持动画](#客户端显示和输入)已抽测铁矛配盾。两人分别开关光影，交替用左、右手为惯用手，副手带盾和不带盾各试一次。长矛长按左键至蓄满、松开或中途换物品，再右键开箱、拨拉杆、转展示框。第一人称和旁观者都应只看到一把矛，动作与交互生效。重载资源后再试三叉戟蓄力、匕首投掷、长剑旋转和盾击。主副手分别吃掉最后一份食物、喝完饮品，双方都应看到空手或返回的容器。
   - 特殊攻击收招：重锤蓄满下砸、空副手长剑旋转、匕首蓄力突袭命中后，保持原物品直到冷却结束。分别开关光影，复查第一人称和联机旁观，整段动作同一只手都应只显示一件武器。
   - 联机时主手短弯刀配盾，再换成副手短弯刀、主手空手。按住右键格挡，松手或中途换物。第一人称和旁观者都应只看到一把刀，动作结束后没有残影。再换成主手铁剑、副手盾牌，确认举起的是盾牌。
   - 单人和联机重连后分别用单把铁剑（副手空）和两把铁剑对空右键。第一、第三人称都不应出现剑格挡动作。双持交替攻击和副手盾牌格挡应正常。
6. **改键**。从 Controlling 列表和 Keybind Atlas 键盘图改键，重启后检查设置仍生效。`M` 打开地图，`Y` 切歌。
   - **[滑翔视角](#按键和画面)**。隔离客户端在 1920×1080 和 1280×800 下切换界面尺寸、重开按键控制，两侧按钮始终对齐。「滑翔视角」初始为开，手动关闭后重启仍为关。单人副本把木制滑翔伞装在背部槽，胸甲栏留空。下落时用跳跃键开伞、收伞：开启时镜头切到角色身后，收伞后回到第一人称；关闭时全程保持第一人称。退出后复核，59 条游戏规则和地形设置不变。
   - **隔离单人实测**：从客户端包导入预设，使用望远镜时，镜内透明、保留边框，松开后视野恢复。按 `C` 显示三排物品，再按 `1`，手里的望远镜换成了背包里的火把。重启后复测通过。旧实例保留了自定义按键、圆形遮罩、准星和缩放步长。
   - **本地构建实测**：`H` 打开时装物品栏，游戏识别出切换按键方案的组合键 `Alt+K`。按住 `C` 时快捷栏交换打开，视野放大 3 倍；松开后倍率恢复到 1，交换栏仍然打开。
   - **联机待测**：带望远镜骑上扫帚，按 `C` 交换快捷栏时应保持骑乘，松开后视野恢复，按 `,` 才脱离。在思索区域按 `.` 触发思索，按 `C` 不触发。重连后对准可查目标按 `Z` 打开随手查，移开准星后按住 `Z` 复测望远镜的透明遮罩和滚轮缩放。
7. **结构包**。单人 FTA 世界重开后，Hopo Better Ruined Portals 和 Panda Temple 仍启用，未加载 Reworked。用 `/locate` 分别查找 Modded 高塔、废弃传送门和熊猫神殿，再到新区块核对建筑和战利品。
   - **Hopo 战利品**。在单人世界副本和隔离服开启 Loot Integrations 的 `debugOutput`，首次打开自然生成的矿井箱、水下遗迹箱和废弃传送门箱。核对目标表和额外物品。联机时两人分别取空同一 Lootr 箱，重开后应各自保持空箱。
8. **死亡结算**。两人用普通物品联测 PlayerRevive、Curios 和[留存图腾](#功能与资源重叠)。倒地获救不生成图腾。先普通死亡，再带上另一批物品被玩家击杀。每次只生成一个图腾，另一名生存玩家无法代领。离开区块再重连，物主能分别取回两批物品，核对背包、挎包和饰品不丢不重。另测满包、消失诅咒和 `keepInventory=true`，经验不计入图腾。
    - **饰品和滑翔**。从界面给女仆、枪弹天使穿戴已有槽位的饰品，重连后核对物品数量和效果。在丸子星将木制滑翔伞放入背部槽，留空胸甲栏，从水面上方 30 格处开伞，确认滑翔全程不断线，重连后背部槽仍只有原来的一把伞。分别开启和关闭「滑翔视角」试飞，核对开伞和收伞时的镜头。
9. **村庄选址和道路**。从村庄中心沿村道走到海岸和农田，检查地基悬空、积水、路面断层和水流冲毁作物。关闭自动跳跃，双向走过路口、石桥及铁路交会处，接头应无需跳跃或垫方块。重进后核对护栏、照明和轨道。
   - **[陡坡村口](#道路补绘)**。单人和专服各查一座山村和一座平地村庄。等补绘结束，从路牌沿路进村再原路返回，检查接头、地基边缘和区块交界处。重进后不应出现断头路、悬空路面或堵路的岩壁，沿途房屋和玩家改建应保持原样。记录首次规划和补绘耗时。
   - 在单人和专服各找一段穿过覆霜树林的新路。等道路补绘完成，沿路查看树冠和区块交界。清树处应无悬空的冰锥和雪层，保留的树冠仍有冰锥和积雪。保存重进后复查。
   - 在单人和专服各找一座原版村庄和一座 Moog’s 村庄。等车站和铁路生成后，检查屋顶、墙面和畜栏是否完整，门前台阶能否双向通行。乘车通过弯道、隧道口和斜桥，确认进出站不断轨，重进后复查。
   - 在新单人世界和专服分别到出生点以外的村庄附近探索。遇到按区块边界截断的路，在附近等规划结束，不重登、不运行命令。核对缺口是否接通、存档重进是否保留、已改建的路段是否原样保留。若仍断路，记录坐标和 `countryroads:road_columns` 是缺失、为空还是已有道路记录。
10. **兼容性**：连续进出两个单人世界再重连专服。检查群系和区块交界、提灯、按钮音效、超大堆叠和多附魔书丢出捡起后的提示、Jade 和 Ponderer 界面。逐项复核[功能重叠](#功能与资源重叠)和[已装风险](#已装但有风险)。
    - 在存档副本里检查旧皮甲属性，记录已移除的延长版停滞药水如何处理，确认存档能正常加载。两人分别装备鞘翅和不死图腾饰品，检查物品栏里没有遗物的光圈和放大镜动画。重连后核对物品数量和饰品槽位，不能闪退、断连或重复物品。
    - 开关动态视距后重启，确认设置和自定义按键保留。在甘蔗旁放置、破坏方块，检查 SWAY、Sodium 和 Snappy Blocks 的动画与帧率。两人按同一个按钮，检查音效和画面同步。在副本中用砍伐模式砍树，检查树干外观、掉落数量和工具耐久。
    - 在隔离新世界验证普通水中、干燥海兔黏液块上和「岩浆爱好者」生效时的移动与跳跃。对照组移除至臻时也要移除依赖它的内置模组「未至之境」。用机械动力装配带 Quark 座椅的结构，移动时乘客不脱座，拆卸后座椅仍能坐。
11. **女仆与交互**测试中，女仆应能跟随玩家登离 Sable 飞行器，无闪退。凿子制作放大雕像不报 `invalid dist`。Liubai 在 Create 机器和烟花附近不缺块，Stronger Farmland 耕地踩踏不退化。验证 MoreMaidTask。测试 Maid Function Extension 时，选用支持工具调用的模型，在手动聊天中让女仆交出一件普通物品，核对 `give_owner_item` 调用、双方物品数量和重连后的结果。
    - 两人不组队，各带一名女仆打怪。让一方经过另一方的近战和射箭路线，交换方向、离队重连后再试。双方女仆应不受彼此伤害，都能对怪物造成伤害，也会被怪物打伤。
    - **移除徒手搬运后**：在与水同层、侧面紧挨水的沙子上种甘蔗，在原版草方块上种金合欢树苗，等 3 秒都应仍在原地。再对准甲板放栅栏，分别站在船上和岸边空手轻点左键，新栅栏应与甲板保持相对位置，另查旧栅栏是否独立滑动。
12. **单人世界**：按[单人开图](#单人开图)创建世界，检查岛屿、576 格高度、Moog's 结构和水下遗迹定位。退出重进无报错，再进内测服无注册表冲突。
    - 用 Configured Defaults 21.1.3 在隔离目录验证，首次写入的六份配置和专服包逐字节一致，升级时六份旧配置均原样保留。待进游戏复测村庄附近首次探索是否卡顿、铁路是否连通、掉落物能否随水流进入仙人掌并被销毁、死亡后饰品是否保留、踏云附魔是否生效。
    - 在单人和联机的下界新区块进入 Moog's 巨型要塞，检查能否触发原版「可怕的要塞」进度，并在远离刷怪笼的下界砖上确认烈焰人和凋灵骷髅能自然生成。
    - **平地跑图**已完成[出生岛抽样](#地形)。在单人新档和丸子星分别从出生点跑到海岸，再穿过平原和草甸。普通生存模式下不带缓降或摔落保护，沿平缓地面往返应无突然踩空扣血。若有，记录群系、坐标和落差。大陆山脚、河岸各抽 20 块同坐标地面，复查深沟、洞口、断层和结构入口是否可达。
13. **首次启动与升级**：新导入实例按[默认值](#按键和画面)核对语言、帧率、视场角、界面尺寸、两条线路、资源包顺序和两个不兼容包的启用状态。检查游泳、末影水晶、灯笼、药水、风弹动作。隔离客户端沿用已有的 `options.txt` 启动后，原有的 23 项资源包选择、167 项按键和自定义渲染距离均保留。Alterna 按默认配置额外加载了两个外观包，Spawn 的两个包仍需手动启用。
    - **按键和视频预设**。用随包的 Configured Defaults 实测，新实例写入 158 项按键，29 项画面和界面设置与本机实例一致。Chloride 只预设 7 项。隔离测试确认新实例的黑暗等级为「微光」（`DIM`），已有配置设为 `BLACK` 时文件保持原样。旧实例副本保留了 9 项自定义画面设置、已有按键和 Chloride、Iris、光影包配置，缺失的按键自动补齐。
    - **单人画面复测**。新实例启动后，Iris 按「高」档加载 Complementary Unbound，自定义的 4 项光影参数与本机一致，内置服务端将模拟距离设为 10。软件渲染测试在世界载入阶段未能完成。待进世界并退出后复核亮度 50%、粒子「全部」、云「高品质」和关闭帧率显示，确认光影未回退。
    - **首次进世界**。不弹任务提示，不发开局物资。分别在拿到铁锭、熔炉、皮革前后检查铁龙头、烟熏炉和背包。区分登录时已解锁的配方与获取材料触发的进度，不要求重复解锁。改挂灯、跳跃和饰品键，确认悬浮说明随之变化。
    - **瓜田、树脂采集点与联票**。先用别处的种子种瓜，重复种同一种应停在 1/2，补齐另一种才完成。走进已被取空的树脂采集点也应完成「树下那口锅」。先飞后乘车，重连后再上运输船，联票应从 2/3 变为完成。分别试滑翔伞、蜻蜓和发条翼翅，普通船和只骑不起飞不算。
    - **自动采矿**。在远离建筑的两处矿脉做对照。单人先试，再让两名玩家各带一名女仆，选择「采矿」，检查两人的选矿和收矿是否互相影响。让钻机跨区块往返，重登后核对车载木桶和固定端的物品总数。
    - **随手查**。两人分别对准野生狼、自己的狼和对方的狼，核对驯服、照料和已有主人的提示，重连再试。用两种蜻蜓、蜗牛和竹节虫核对同名生物。改绑随手查，核对准星和按钮提示。对准鱼栅、铁龙头和移动式存储接口按查询键，应打开对应条目。对准石头按键不应弹窗。
    - **动物用途**。用橡实驯服橡实象鼻虫，分别对准自己和对方的宠物，确认只有主人看到护卫做法。让主人攻击普通敌怪，核对投掷目标。潜水时让两人一近一远，核对小飞象章鱼给谁补气。单人另测各类护卫的驱敌范围和受伤后的表现。
    - **女仆酿酒与餐厅**。单人和专服分别用同样的原料手动接酒、让女仆装瓶，逐瓶核对品质、桶内余量、背包和箱内数量。指定酒桶并分箱后，确认按清单投料，酒和空桶各回指定箱。主厨和侍者绑定同一餐厅，分别用便携菜单和点餐铃菜单下单，核对有送餐位置时端上桌、没指定时留在备餐区。
    - **进度与公告**。两人对准不同目标按 `L`，都应先打开进度。切换简体中文和英语、界面缩放和固定分页，确认「随手查」不遮挡按钮，点箭头和按退格键都能返回进度。用自制、原版和模组进度各试一次：按 `T` 点带下划线的进度名，已显示的应切到对应分页并框出目标，再点另一人已获得、自己树上尚未显示的进度，应打开目录但不框选，悬停「未能定位进度」能看到公告原文。点玩家名仍可私聊。交换达成顺序，重连后复测个人记录。
    - **探索进度**。单人和联机分别以不同顺序完成[21 项进度](#探索引导)，核对图标、提示、重连和跨维度保存。在已开启进度公告的世界里，首次达成时本人和其他在线玩家应各看到一条公告，重复操作和重连不再提示。两人同时打开鱼栅，分别试普通点击和 `Shift` 快移。即使界面没关就补了鱼，也只给取鱼的人发进度。捡到其他鱼、整理背包、取回鱼饵不算。打开探险者指南针再取消不算，选择遗迹并开始搜索才算。倒地时只有附近能施救的人收到一次提示，重生提示不应在末地返回时出现。
    - **[前中期实用技巧](#前中期实用技巧)**。两人各带一种工具，先分工量距和铺板，重连后交换工具补做，确认进度各自保存。分别把熔炉、烟熏炉和高炉放到朝下的漏斗上，检查箱子或木桶里有成品。锁住漏斗再放炉子不应达成。用海带把流水变成水源，换上灵魂沙后应能乘气泡上升。另查两种卷轴的目的地、祛魔消耗、湿海绵压水和铜背罐供气。
    - **磨面和包馅**。两人分工磨面、和面、做饭。核对工作台和鼓风机做出的[生面团](#探索引导)能否堆叠，再交换袋装面包，只有合成者应完成「出门带干粮」。一人吃包子和饺子，另一人吃馅饼，都不应完成「一馅三吃」。重连后补吃缺的那样才算。试试从手中和餐盘进食，核对每个人的记录。
    - **水运和飞行**。两人各试运输船和运输竹筏，上船后立即下船也应完成。在丛林找到并修好蜻蜓，轮流骑它起飞，再穿发条翼翅振翅。改绑跳跃键后，提示和实际按键应一致。普通船、只骑不飞和只滑翔都不应触发，旁人不应获得进度或配方。
    - **[收集与挑战](#进度核对)**。两人分别做点心、酿酒，交换成品，确认每人只计自己拿过的种类，重连后保留计数。检查不显示蜜蜂领域入口，拿到凝碳粉可独立完成「凝碳之谜」。用遗迹宝箱里的幸运药水搭建搅拌和装瓶装置，喝下成品应完成「鸿运当头」。在后室计时结束前、超时不足两分钟和满两分钟时分别撤离，核对「胡迪尼」和「你怎么做到的……」的判定与图标。
    - **考古**。联机时先找符文、岩刻、暗色石片和古代遗物，再开考古台。确认都记在同一页，重连后仍保留。两人共用工作台，一人做塑像送给另一人，只有制作者应完成「镇馆之宝！」。在自然生成的远古宝库前由一人用钥匙开锁，只有开锁者应完成「古代的宝物……」。
    - **树脂采集点**。在四种针叶林的新区块找采集点，检查坡地、积雪、旋转朝向与树冠。确认能站在苹果盘前，树桩旁没有楼梯。用探险者指南针搜「树脂」，核对结果、进度说明和烟熏炉提示里的名称。吃盘里的苹果，取完两层树脂后在附近等下一层。指向铁龙头、树脂、烟熏炉和鱼栅分别按住 `W` 进入思索，检查文字、分步和重播。开光影后转动采树脂演示，检查叶片是否透出背景，回放时深绿色底层应始终贴合树冠。
    - **扩容**。用打包皮革和劫掠兽皮分别做背包，均应出 1 个。用木桶和两张铁板或铜板分做物品保险库和流体储罐。
    - 分别开关药水包和风弹包，喝药水、蜂蜜瓶和不祥之瓶，手持并使用风弹。启用后模型应完整、动作连续，重载日志不再报对应的 `Invalid rotation`。
14. **Distant Horizons**：
    - 用含 Colorwheel 的客户端开关 Complementary Unbound 三次并切换维度，无 `DhApi$Delayed.configs` 报错，远景无大洞。FTA 实地对照 20 个点，至少 18 个高度误差不超过 4 格。
    - 两人游玩 2 小时，内存不持续上涨。全员退出后观察 30 分钟，DH 线程应在 5 分钟后低于 1 核，否则改 `generation.plan DISABLED`。
    - 飞行器在 256 格外仍可见。Chunky 和 DH 先后生成均不崩溃，BlueMap 不缺块，记录公开线路首次进服的远景加载耗时。
    - **[网页地图](#网页地图)**。两人分别探索不同方向的新区域，用两个浏览器各看一处，不手动刷新。核对高清和远景图块写出后网页都能自动补图，镜头不回到出生点。互换查看区域，再让一人下线，两处地形都应保留。下界和末地首次探索时再测一次。
15. **女仆语音**：选择 `felyne_cat`，互动时应播放猫叫。`034a0f3` 版玩家已确认，当前版待复测。
16. **汉化与菜单**：完整客户端切换语言、调整界面缩放后返回主菜单，确认[七个入口](#客户端显示和输入)没有重叠，推广、支持者名单和重载按钮不再出现。快速进服后从暂停菜单进入视频设置，确认没有捐赠提示，搜索和光影设置可用。联机前检查Punchy「第三人称」、「树脂采集点」、Quark「饲料槽」。单人检查指南针的「红树木船」「国王城堡」，无英文回退、裸键或格式错误。服务器资源包设为「询问」，进服和重连均不提示旧汉化。复查上述文字及 `block.create_things_and_misc.card_reader_on` 在单人和联机中是否一致。
    - 完整客户端在 1920×1080 下打开「爆炸特效与修复」「一键砍树」「方块动效」「旅人灯笼」。按设置 ID 核对前两页的 16 项和 19 项名称、说明与选项。切到英文后恢复原文，再切回简中仍显示「烟环」「4 至 25」「30 秒」「2 颗心」等。1152×750 下两页都只显示侧栏图标和选项名称，隐藏说明和预览，放大窗口即可查看。联机时还需用普通玩家和管理员分别确认伐木限制提示。
    - 用指南针搜索炼金遗迹和蚁丘，重启后译名应保持一致。检查挎包按键、雕刻操作和 Spawn 创造栏，确认提示完整且无缺字。
    - 一次隔离联测中，沿用的 `options.txt` 里 `incompatibleResourcePacks` 为空，日志显示结构汉化和游泳修复均被跳过。发行包的[新装预设](overrides/client/configureddefaults/options.txt)已列明这两包。新装和升级后分别检查 `latest.log` 的最后一次 `Reloading ResourceManager`，确认两包都已加载。
17. **键位和整理**。客户端[预设](overrides/client/configureddefaults/options.txt)共 158 项按键，`L` 只打开进度，鼠标 4 键只打开饰品栏，鼠标 5 键只切换挎包。此前已验证原地升级保留旧键位，单人存档副本中鼠标 4 键能打开饰品栏。
    - **滚轮搬运**：联机时用普通箱子和模组背包各做一次滚轮往返、右键分放和中键整理，重连后核对两边数量，不能丢失或重复。高延迟时再试快速拖放，留意回弹。鼠标停在 REI 列表上滚动时，不应移动背包物品。
    - 单人世界已核对挎包配方。模拟按两次鼠标 5 键，手持物从面包切到挎包里的苹果，再切回面包。两边的物品都留在原位。启用时的截图中，手里已是苹果，快捷栏仍显示面包。单人和联机都要等动画结束后再逐格核对：指定的 6 格应切到挎包物品，另 3 格不变，再按一次切回。重启后键位应保持不变。
    - 联机时复测饰品栏，再检查 `X` 能否触发女仆语音，`L` 能否打开进度。单人、联机分别开单箱和双箱，整理按钮仅显示 Quark「整理容器」，点击和中键排序正常，中键在世界里仍能选取方块。
    - 在女仆建造预览中按 `]` 应只旋转蓝图。有权限时核对 Kubedex。分别在 Quark 变体选择和 REI 查配方时按 `R`，确认只触发当前场景的动作。旧实例升级后自定义键位应保留。
18. **材质**。用新实例直接进世界，确认 Create Ultra 在 Vanilla Ultra 上方，LabPBR 和 POM 均开启。近处斜看橡木板缝应有深度，转动视角时金块和铜块应有反光。完整客户端联机时，固定时段和路线，预热后单独开关 POM，再分别开关两个材质包，对比帧时间、显存和反光。检查铜外壳、工业铁窗、传动轴、运行中的飞行器、木板、石材、铜块和红石火把，纹理对齐，无缺图、闪烁或明显卡顿增加。
    - **隔离单人实测**。精简客户端用 RTX 4070 在相同机位和光照下对照新旧预设。两版都自动加载了金块、铜块、橡木木板、黄铜块、黄铜机壳和安山机壳的法线与高光贴图。旧预设关闭视差，金属有反光，木板缝较平；新预设下板缝明显下凹。保持光影开启、停用两个 Ultra 包时，金块和铜块的反光明显减弱。模拟原地升级时，光影开关、资源包选择、反射质量和视野均保留了原值。
    - **完整客户端**。单人副本使用简中缓存，关闭光影，依次加载默认、轻材质、SPBR、默认。四轮顺序均符合预设（26、24、28、26 项，另有动态骷髅贴图和 PackMenu）。6,229 种方块的 339,778 个状态中，327,720 个走常规模型渲染，均取得模型。7,692 种非空气物品的默认模型和普通提示都能读取。过山车和定向接收器仍有面积为零的面引用缺图，月光盆地的内侧接缝也有同类引用。三者的物品栏截图均未见紫黑色块。这项检查不覆盖所有实体、动态模型和光影效果。
    - **[模型、动作和声音](#客户端显示和输入)联测**。双人分别开关光影，切换预设后放置烈焰气球和玩偶，检查四种流体的粒子。观察幼年蜗牛缩壳、停留和醒来，动作应连贯。开启声音字幕，实听弩装填、海岛音乐、鮟鱇鱼撕咬和烂泥巨怪旋转命中，核对声源、时机和音量。再检查发光矿石、下界岩和森罗厨房餐具的光照及联机性能。
    - **[脚印贴图](#客户端显示和输入)**。修复前，开着默认光影从默认预设切到 SPBR，踩过的 7 块沙子都沿用了旧贴图。修复后，单人关闭光影、连接本地专服开启默认光影各测一轮。走过沙子、红沙、雪块和积雪，依次切到 SPBR、轻材质、默认，再重载一次资源。每次都保留了 22 处脚印，贴图全部来自当前图集。重连后沿原路再走，22 处贴图也都正常。
    - Create Ultra 的 `assets/` 内有 9,231 张 PNG，其中 7,264 张位于当前模组 JAR 未提供的 8 个资源命名空间。它们占压缩包约 17.8 MiB，不代表游戏会解码或上传全部贴图。先比较开关该包后的资源重载时间和显存占用，不按图片数估算帧率收益。
    - 新实例和重启后均核对 18 个锁定资源包。对照四个内置包开关前后的鲑鱼物品、三叉戟、北极熊、鱿鱼和 Spawn 刷怪蛋，模型和贴图应随选择切换，重载后无缺图。在线汉化下载成功时，默认预设连同离线汉化共启用 17 个外置资源包。按 `F3+T` 重载后，Friendly Art 的跳蛛外观应保持不变，未点燃的浅灰色蜡烛应与其他颜色的蜡烛有相同的高光。
    - 完整客户端联机时，检查默认光影下普通箭、光灵箭和药水箭的物品外观与颜色。停用 Itemed arrows 后应恢复原版，重新启用并按 `F3+T` 后应恢复物品外观。检查传送石界面按钮、手持灯笼、空手游泳和手持末影水晶，贴图完整、动作不重叠，重载后效果保持。
19. **Quark Oddities**。本版启用留存图腾，保留其余六项。[背包和附魔台配方](#联机和玩法)已核对。单人和联机分别测试以下玩法。
    - REI 查背包并合成，穿戴后多 27 格。放入普通物品，反复开关背包和饰品界面，重连后物品仍在，清空后能卸下。
    - 普通台和矩阵台分别完成附魔，材料只扣一次，矩阵台内的物品[读档后仍在](https://github.com/VazkiiMods/Quark/issues/5520)。
    - 用板条箱、铜管道和磁铁存取、输送和移动物品，数量不变。放置并交互小土豆，重连后仍在。按第 8 项核对图腾生成和取物。
20. **新增项目与其他待测组合**。未安装的模组只在隔离实例测试。
    - [覆雪草](#客户端显示和输入)：开启默认光影和环境光遮蔽，在原崩溃位置进服，按 `F3+A` 重载区块，再断开重连。两次都应能进入世界，草和雪层正常显示，日志无 `FrostedGrassModel` 异常。
    - [森罗酒馆龙头](#酒馆龙头)：两人用完整客户端联机，选有风的露天场地，在酒桶的龙头下摆好空瓶，分别接蜂蜜葡萄酒和莫洛托夫鸡尾酒。开关默认光影并重连，两人看到的液流都应对准瓶口，每次只装满一瓶，桶里只少一份。
    - Interactive Foliage 和 SWAY 配合 Living Wind，分别开关 Complementary，走过甘蔗地和船上植被，检查叶片亮度、晃动和远近切换。对照手持和放置的风向仪，方向应一致。重载区块后植被应正常显示，退出时专服应保存全部维度并正常停机。
    - 用 Elytra Wind Brake 在生存和创造模式下分别对照鞘翅和滑翔伞，两人观察起降、减速和高度变化，确认动作同步、按键无误触。
    - 在单人和专服分别进入未预生成区域，记录首次进服、步行到新区块和重连的耗时。出现停顿时保存主线程栈。检查道路补绘，确认两端都能交互、重连和保存各维度。
    - 在 Sable 移动结构上测试死亡和取物，核对图腾位置、权限和物品数量。
    - Dynamic Render Distance 单独测试。改开菜单的按键后，对比开关远景和光影时的帧时间，驾船反复跨过视距边界，检查物理结构有无闪烁。退出重开后核对原来的个人视距。
    - **烟熏炉**。单人和联机分别在 REI 指向烟熏炉按 `R`，应只见树脂配方。用普通、黑石和深板岩熔炉各配 4 块原木，工作台均应无产物。先用采集点的树脂做第一台，再自己架锅[采树脂](#采集树脂)，空手从锅中取两层共 4 份，再做一台。重进世界后复查配方。
    - 在单人和专服分别查 REI、实际制作两种蜂蜜苹果，确认产物、原料消耗与配方一致。对比 Quark 和 Crate Delight 的储存配方，装箱再拆箱不应增减物品。测试 No Man’s Land 的赠礼地图和新群系，重进后地图能打开，地形和生物正常加载。
    - Spawn 的蚁丘考古表已通过重载和命令抽取。实地刷扫可疑方块确认掉落。在 FTA 新世界跑图，检查渡渡鸟岛落位、地下群系及实体变种。让海岸螃蟹的气泡带走小型机械，卸载区块、重连并释放后核对方块和物品数量，光影下气泡应正常显示。
    - **[居民点避让](#居民点避让)**。两名玩家从相反方向进入新区块，分别检查海上商船与敌船、村庄与掠夺者桥、山坡住宅与营寨。核对结构边界和出入口，重启后复查。距居民点结构边界 32 格内不应有新据点或残留守军，远处同类据点、普通桥和据点自带的囚笼仍可生成。
    - Illager Structures 在 FTA 新世界跑图。检查海岸、冰山和山坡上的建筑有无悬空、埋入和断层，两名玩家能否各自领取 Lootr 战利品。将自然跑图与单次定位分开计时，记录主线程停顿，确认重启后区块完整。
    - 皮革回收和皮甲升级分别用工作台和锻造台测试。核对 REI 填入、消耗和产物，每件只回收一张皮革，升级后的附魔、染色和属性符合预期，重连后无重复或丢失。穿戴外观装备时检查两人看到的护甲和实际生效的效果。
    - Iris Search 分别搜光影包和选项，检查中英文输入、退格清空、切换光影和重启后设置。缩放界面后确认鼠标仍对准控件。Scribble 另测手动翻页、编辑、撤销和签名，重开后逐页对照中文原稿。
    - Satchels 和 Alterna 分开测。带普通物品完成第 8 项，再从末地首次返回并重连，挎包和内容应完整。再用普通物品做满包回收测试，换槽后腾出一格，检查原槽物品与收回物品均未丢失或重复。Cinematic Respawn 另测倒地救援和跨维度复活，获救时不能自动复活，最终死亡只结算一次。
    - 迁移旧档只用副本。对照原实例检查背包、容器、附魔、流体和机械结构，若有内容缺失，保留原档并继续用旧实例。检查铁砧界面、REI 填入和工作台手摆的产物。两人分别在岸上和移动的 Sable 甲板上测试，确认双方看到的动作和判定一致，Punchy 与 Vintage Animations 不重叠，重连后物品不丢失、不重复。
    - 两名玩家在驿站和传送石之间往返，确认费用各扣一次、落点安全，重登后地点仍在。风向变化时检查风铃、粒子和光影，两端天气一致，粒子不持续堆积。
    - 在 FTA 丛林和竹林检查竞技场，地基不悬空、入口不被掩埋，附近树木正常。另开隔离世界测试凋零，比较启用和关闭时间、引火选项的结果，核对其他玩家睡眠和 Having a Blast 方块处理。战斗结束或重启后昼夜要能正常推进。
    - Spatial GUI 配合 REI、Punchy、Fight Club，开关光影，在岸上和 Sable 船上分别用第一、第三人称查配方、拖动物品和切换界面。镜头不穿船，光标对准槽位，提示完整，重开配置不崩溃。
    - Craft Spawn Eggs 禁用村民蛋和监守者蛋后，重连查看 REI，确认手摆及 Create 均无法合成。
    - 用 Punchy 切换第一、第三人称抛竿和收线，线头始终贴合竿尖。两人观察猫玩耍、梳毛和随音乐摆头。坐下或拴住的猫不被拉走，互动结束能恢复跟随，重连后归属和数量不变。
    - 订单板先在 `merchant_orders-custom-trades.toml` 设 `custom_trades_enabled = false` 并重启，确认额外交易关闭。两人用同一块板下单，核对各自限购、扣款和经验。默认交付需 5–15 秒，期间拆板或重连，不能串单、吞货或重复领取。再核对 3 个游戏日补货、6 个游戏日换单及 Jade Trades、Trade Cycling 的村民交易显示。
    - Wildscapes 单独配 Icy’s Lib，在新旧沼泽交界检查树木、岸边植被与溺尸。遭遇幻术师后退出再重连，确认无 `wildscapes:empowered` 同步错误，玩家数据和物品完整。
    - 在 FTA 新区块检查雪屋的地基、地下室和战利品。航空飞越结束再重启，确认部件清理、设置保留，查看结构图不冻结。Offgrid 建筑装拆、重载后核对方块和碰撞，比较相同路线的区块加载耗时。
    - 分别试吊牌、血条和闪电，开关光影后检查船上文字、吸收生命和雷雨显示。天气模组逐个加入，要求两人天气同步、粒子不持续堆积。
