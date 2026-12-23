# client-lab 引擎实验室

只读协议考古产物,不连服务器、不含账号/token。结论见 `../docs/30b-引擎实验室-协议考古.md`。

- `tools/extract_protocol.py` — 可复跑提取:esbuild 格式化 → 按 `__reflect` 切分类 → 提取系统枚举/YrTisc 注册/MxGiq 发送点/处理器读写序列。
- `analysis/beautified/` — main/lib/socket 格式化版(esbuild 0.25.12;变量名可能被 esbuild 重命名,证据偏移以原文件为准)。
- `analysis/classes/` — 按类拆分 1284 段(`{main,lib}__app_<类名>.js`)。
- `analysis/protocol-registry.json` / `.md` — 注册表:290 对 S→C 注册、265 对 C→S 发送(唯一 sys/msg),含类名/方法/原文件偏移/读写字段序列。
- `src/codec.mjs` — 最小编解码原型(帧层 + 关键消息),无依赖。
- `test/codec.test.mjs` — 合成包往返测试:`node --test client-lab/test/codec.test.mjs`(14 个用例)。

- `src/assets.mjs` — 资源管线第一步(2026-12-23):Egret MovieClip JSON 转 PixiJS spritesheet
  (动作帧序 + anchor 还原注册点偏移 + frameRate 进 meta),地图瓦片 `{行}_{列}.jpg`
  网格解析与视口瓦片选取。真实文件本地验证:body000_0 65 动作/296 帧/越界 0,
  D001 50x75=3750 瓦片无缺块;资源本体不入仓。测试 `test/assets.test.mjs`(全套 23 项)。
  下一步:单图+单角色 PixiJS 渲染页(垂直切片),实体/属性解码。

- `src/scene.mjs` + `slice/` — 垂直切片第一步(2026-12-23):单图+单角色
  PixiJS 8 渲染页。场景纯逻辑(8 向/动作回退/动作时钟/相机钳制/瓦片
  流式窗口差分/深度排序)与渲染解耦,测试 `test/scene.test.mjs`(全套 29 项)。
  切片页:瓦片视口外扩一圈流式加载/卸载、anchor 注册点对位、WASD 移动
  (跑/Shift 走)、数字键播 a/c/h/d/s/s1、空格开关 300 分身压测,HUD 显示
  FPS/瓦片/实体/方向/动作/帧。资源不入仓,本地先生成清单再起静态服务:
  `node engine/tools/make_slice_manifest.mjs <web资源根> engine/slice/manifest.json D001 body000_0`
  然后在仓库父目录起 http 服务打开 `engine/slice/index.html?clones=300`。
  方向编号已用 8 方向站立帧看图校准(0=上起顺时针);动作码语义为命名
  惯例推断,协议 dir 编号待实体解码时核。
  本地实测(2026-12-23,headless Chromium 软件渲染 1280x720,D001+body000_0
  真实资源):瓦片 42-48 块流式加载无黑块错位,301 实体同屏多方向多动作
  播放、深度排序正常,移动/攻击键切换动作正确,控制台零报错;软件渲染
  FPS 9-21 不代表 GPU,逻辑层单帧成本(301 实体+瓦片窗口+排序)0.051ms。
  真机 GPU 帧率待楼主本地打开切片页确认。

- `src/entity.mjs` — 实体/属性解码层(2026-12-23):160 项属性表(nRDo)+
  i32/u32 类型区分+三组特殊属性展开(武器/时装/下个技能各带第二 u16),
  自己创建 0/3(全属性)、其他玩家 0/4、怪物 0/67、宠物 0/68、NPC 0/69、
  消失 0/5、实体/自己属性变化 0/6·0/7、走/跑/瞬移 0/9·0/15·0/14,
  buff(CharStatus+readNumeric 七种类型码),及 EntityStore 把下发折叠成
  场景实体表(未知消息计数忽略不崩)。零区抓包回放验证:0/3+0/67x5+0/7x5
  全部恰好读完,自己落点与 0/13 切图包一致,怪物配置 id 与石墓刷怪配置
  对得上(黑野猪 45/红野猪 44),全套测试当时 35 项。

- `src/combat.mjs` — 战斗消息解码层(2026-12-23):施法 0/18、命中特效/飘字
  0/19(113/121/125 暴击特判)、受击 0/20、待机 0/25、普攻 0/26(技能取
  NEXT_ACK 属性)、传送落点 0/27、位移 0/30、地面特效 0/32、死亡 0/35
  (标记 dead 不删实体,等 0/5)、特殊移动 0/54·0/55、出场特效 0/66;
  技能学会/升级 5/2、技能 CD 5/5、伤害结算 5/7(nowHp 回写 AP_HP)、
  5/6·5/18·5/19 原样透出;buff 增 4/1/全量 4/4(CharStatus.read2 比出生
  read 多 endTime2:i32,别混)、按 type/group 删 4/2·4/3(需 BuffConf 映射)、
  值更新 4/5、buff CD 4/6。`applyCombat` 把战斗消息折叠进 EntityStore
  并返回渲染事件。布局逐项核 main.min handler;零区进图抓包无战斗样本,
  本批为合成包验证(全套 41 项),真实战斗抓包须楼主当次批准连零区补回归。
  下一步:切片页接 EntityStore 按真实出生位置渲染。
