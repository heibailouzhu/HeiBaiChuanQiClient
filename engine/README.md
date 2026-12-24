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
  本批为合成包验证(全套 41 项)。
- 零区战斗抓包验证(2026-12-23 晚,楼主批准,只连 9001,
  `tools/capture_combat.mjs`):无头登录进石墓一层,走位到野猪旁,
  普攻锁定 5/6 + 战士技能施法 5/2(7/89/3/4/6/2)两轮共 18 杀。
  抓到并逐包验证恰好读完:0/19 命中 x2、0/20 受击、0/24 动作确认
  (本轮新增 `decodeActionAck`:flag/unk/code/hasExtra/[extra],走位确认
  flag+unk1、锁定确认 flag+unk0、施法确认 code0、拒绝 code1+0/8 纠正)、
  0/26 普攻(怪打自己)、0/35 死亡(flag 0/1 两种)、0/5 消失、0/6 属性、
  4/1·4/4 buff、5/2 技能更新(半月/攻杀触发时下发)、5/7 伤害结算
  (hp=伤害量,nowHp 回写)。脱敏 fixture
  `fixtures/capture-combat-zero-20261223.json`(371 帧,不含账号/token/角色名),
  回归 `test/combat-fixture.test.mjs`,全套 46 项。
  关键契约(实测):①普攻不发 5/2,发 5/6 锁定(recog:u64+dir:u8,17B),
  服务端自动攻击;5/2 skillId=0 被拒。②走位 1/2 坐标是当前格+方向,
  非目的地,坐标不符 0/24 拒绝+0/8 纠正;服务端不广播自己走位,客户端
  乐观更新。③自己施法不回播 0/18(战士技能多为开关/被动,伤害靠普攻
  触发),5/5 CD 与 4/2·4/3·4/5·4/6 本轮未出现,仍为合成验证。
- `src/entity_view.mjs` + 切片回放(2026-12-23 晚):实体视图层
  (格64px/grip2Point中心对位、协议dir与精灵同号、怪物5-7方向借3-1镜像、
  人类body{时装或bodyId}_{sex}/怪物monster{bodyId}_{resDir}{code}/NPC单文件
  资源定位、视图差分 create/update/remove、事件动作码),`combat.mjs` 新增
  `applyServerMessage` 统一派发。切片页回放模式
  `?replay=zero|combat&speed=帧/秒`(须 D711 清单):fixture 经 EntityStore
  折叠按真实出生格渲染自己+野猪(名牌/血条/死亡动作/消失移除)。
  本地 headless 实测:zero 254/254 自己(108,132)+5野猪位置正确;
  combat 336/336 完成无异常(修复瓦片 Assets.unload 与在途加载竞态崩渲染)。
  全套测试 52 项。下一步:UI 系统与协议接入无头状态机合并
  (登录->进图->移动/攻击真实连接渲染,零区实测须楼主当次批准)。

- `src/session.mjs` — 无头会话状态机(2026-12-23 晚):传输无关
  GameSession,调用方建连后把每帧喂 `handleFrame()`,出站字节经
  send 回调原样送出(一帧一包)。状态 idle->await-salt->
  await-roles->roles->entering->in-game(+error/closed);
  登录/建角/随机名、心跳 tick(255/88 登录阶段每 2s,游戏中
  0/10 自动回 0/2)、重连(pid 不清、新 salt 重发 255/1、
  255/2 后自动重进已选角色)、移动(当前坐标+方向、乐观更新、
  0/8 纠正)、普攻 `lockTarget` 5/6、技能 `useSkill` 5/2
  (skillId=0 抛错防误发)、聊天 9/1;入站统一派发
  EntityStore/战斗/切图/技能表/聊天,未知与坏包计数不崩。
  codec 新增 `encodeLockTarget`/`encodeCreateRoleAck`。
  验证:合成登录流+零区 fixture 全程经会话回放至 in-game
  (自己 108,132、自己+5 野猪、保活回 10/10、pid 严格递增),
  全套测试 59 项。下一步:切片页接 GameSession 真实连接
  (浏览器 WS;零区实测须楼主当次批准)+ UI 系统。

- `src/browser_transport.mjs` + 切片 live 模式(2026-12-24 凌晨):
  浏览器 WS 传输层把 GameSession 接到真实 WebSocket(一帧一包、
  binaryType=arraybuffer、Blob 帧保序链、心跳 500ms tick、断线退避
  1/2/5/10s 重连走 session.reconnect()、手动 close 不重连、URL 只收
  ws/wss 且带 token/password 查询或 userinfo 直接拒绝、未 open 的
  send 计数丢弃不崩)。切片页 `?live=1`:登录面板(网关 URL/账号/
  token 密码框/serverId/选角/进图,token 提交后即清、只留内存),
  实体渲染与回放模式共用 entityScene 视图层,WASD/方向键格子移动
  (Shift 走,步频节流)、F 或点击锁最近怪、1-6 放已学技能,0/13
  mapFile 与清单地图不一致时 HUD 警告。验证:假 WebSocket 喂零区
  fixture 全程(建连->FIRST_KEY->salt->登录->选角->进图洪峰->
  in-game->保活 0/2x10->移动/锁定出站)+Blob 保序+重连 pid 延续
  自动重进+手动关闭不重连,新增 5 项,全套 64 项;CI 改为
  `node --test engine/test/*.test.mjs`(此前漏 session 测试)。
  本轮未连任何服务器;真实连接渲染(零区)须楼主当次批准。
  下一步:按 0/13 mapFile 自动加载资源清单 + UI 系统(HUD/背包/技能栏)。

- `src/map_manifest.mjs` 按图自动切清单(2026-12-24 凌晨):0/13 下发
  mapFile 后自动加载同目录 `manifest-<图小写>.json`(?manifestDir= 可改
  目录),免手工 ?manifest=。mapFile 只收单段名防目录穿越,清单须自证
  图名一致/瓦片非空/字段齐全才切换;404/坏清单保留当前图继续渲染并
  HUD 警告生成命令;快速切图只认最后一次(迟到丢弃),同图并发合并
  fetch,成功入缓存切回不重拉,失败不缓存可重试。切片 live 与回放
  共用:切换时清瓦片层/实体精灵缓存并按新图网格重排。生成清单:
  `node engine/tools/make_slice_manifest.mjs <web资源根> engine/slice/manifest-<图小写>.json <图>`
  (含本地路径不入仓)。验证:新增 5 项全套 69 项;headless 回放零区
  fixture 从默认 D001 清单自动切 D711(74x50),254/254 完成、6 实体
  纹理齐全。本轮未连服务器;下一步 UI 系统(HUD/背包/技能栏),
  真实连接渲染仍待楼主批准零区实测。

- UI 第一块 HUD + 背包解码(2026-12-24 凌晨,详见根 README):
  `src/hud.mjs`(血蓝经验/技能栏/目标名牌,全套 74 项)、
  `src/bag.mjs`(userItem+sys8 全消息+BagStore,全套 79 项,
  合成包验证,真实字节待零区实测核对)。
- `src/config_tables.mjs` 配置表消费层(2026-12-24):前端
  config.json 的 StdItems/SkillConf/SkillsLevelConf 三表 ->
  物品名/图标资源名/quality_<showQuality> 格子底(核旧客户端
  ItemBase)、技能名/图标(skillName)/等级 CD(等级行缺失回退
  不高于该级最高级)、`bagCellsFor` 背包页签格子视图(数量>1
  才显示、+星数、未知物品占位不崩);HUD 技能格可选接 tables
  补名/图标。配置本体不入仓,调用方传解析后对象。验证:新增
  5 项全套 84 项;本地真实 config.json 核对 1379 物品/99 技能/
  99 技能等级表,物品名与图标无缺失(木剑/1元代金券/狮子吼
  样本正确)。下一步:背包面板渲染 + 配置包加载(浏览器解
  config.xml zip);真实连接渲染待楼主批准零区实测。
- `src/config_package.mjs` 配置包加载(2026-12-24):config.xml
  实为 zip(单条目 config.json,deflate,532KB->5.9MB,242 表),
  本层浏览器/Node 共用解包(central directory、store/deflate、
  CRC32/大小校验、64MiB 上限、加密/zip64 报错)-> ConfigTables;
  切片页默认 assetBase 下 resource_Publish/cfg/config.xml 异步
  加载(?config= 覆盖/off 关闭),失败降级占位名不崩页。验证:
  新增 6 项全套 90 项;真实包本地核对 242 表/1379 物品/99 技能;
  headless 回放 254/254 配置包已加载无报错。下一步:背包面板
  渲染;真实连接渲染待楼主批准零区实测。
- `src/bag_panel.mjs` + 切片背包面板(2026-12-24):纯逻辑三页签/
  格子/选中详情/渲染签名,切片 B 开关、?bag=1 直达、live 进图
  自动请求背包、双击使用;物品名文本占位,图标文件解析待资源
  分发层。验证新增 5 项全套 95 项,headless 回放 254/254 面板
  未加载态正确、零报错。下一步图标资源解析/角色面板;真实
  背包字节待批准零区实测。
- `src/icon_atlas.mjs` 图标资源解析(2026-12-24):Egret sheet
  图集解析({file,frames}、坏帧跳过)+IconAtlas CSS 背景层
  (sourceW/H 分轴缩放、offX/offY 裁剪偏移折算、整图自然尺寸
  由调用方提供)+IconResolver(物品/品质底走 itemIcon 图集
  resource_Publish/assets/image/public/itemIcon.json、技能走
  main 图集 resource_Publish/assets/main/main.json,缺失返回
  null 不冒充)+loadIconAtlases(单张失败不拖垮另一张)。
  切片页异步加载(?icons=off 关闭),背包格双层背景(图标上/
  品质底下)+名称底栏,HUD 技能格图标背景;图集到达靠就绪
  标记重绘面板。本地真实核对:1379 物品图标 0 缺失、quality
  0-5 齐全、技能图标 51/57(6 个资源本身缺失)。验证新增
  7 项全套 102 项;headless 回放 254/254 图集 1090/388 帧
  已加载、样本背景位置与手算一致、零报错(fixture 无 sys8/
  已学技能,真实格子图标像素待零区实测)。下一步角色/装备
  面板;真实连接渲染待批准零区实测。
- `src/equip.mjs` + `src/role_panel.mjs` 角色/装备面板
  (2026-12-24):sys7 自己装备解码(7/3 全量/7/1 穿/7/2 脱/
  7/4 更新,nPos=type-1,suit 分桶怪癖保留,查看他人与 Boss
  归属未做)+角色面板纯逻辑(身份/属性行/16 固定槽+扩展槽)
  +切片 C 开关、live 自动请求 7/3、双击脱下、背包装备页
  双击穿戴。验证新增 10 项全套 112 项;headless 回放
  254/254 面板显示真实属性行、装备未加载态、零报错
  (fixture 无 sys7,真实装备字节待批准零区实测)。

- 查看他人装备 + Boss 归属(2026-12-24):`src/equip.mjs`
  `decodeOtherPlayerInfos`(7/5/7/7/7/8 共用 OtherPlayerInfos:
  头部 id/名/职业/转/级/性、装备 {nPos:i8 在 userItem 之前,
  与 7/3 相反} suit 分桶同旧怪癖、技能 {id:u16,lv:i8,
  isOpen:i8==1}、propCountRaw:u16 丢弃后 160 全属性
  (OtherPlayerPropertySet 与 PropertySet 同规则)、行会名、
  强化组 {type/count/{pos,lv}} Equip(1) 不足 8 补 pos lv0、
  称号/自定义称号 {id:u32,timer:u32} 全量保留(旧客户端按
  配置存在/displayType 过滤展示,本层不丢)、时装/鬼/武器魂/
  佩 {id:u16,type:u16,timeMini:i32})+`decodeBossBelong`
  (7/15,与 49/3 同结构,isBelong!=1 短包)。EquipStore:
  other(7/5)/otherPreview(7/7/7/8 不覆盖)/bossBelong;
  codec 发包 7/5 playerId+serverType、7/7 playerId、
  7/8 playerId+serverType、7/15 ascriptionId+bossId;
  会话 requestOtherPlayer/previewOtherPlayer/
  requestBossBelong;`role_panel.mjs`
  otherRolePanelStateFor 复用角色面板,切片 7/5 自动打开
  他人面板(C/返回自己按钮切回,双击不脱他人装备)。
  sys7 注册消息全覆盖。验证新增 4 项全套 127 项,headless
  回放零区 fixture 254/254 零控制台日志(fixture 无 sys7,
  他人/Boss 真实字节待批准零区实测)。下一步任务系统 sys6。

- 任务系统(2026-12-24):`src/task.mjs` sys6 全消息
  (6/1 全量整表替换、6/2 交任务结果 code0 带新状态/1-6
  失败码、6/3 移除+discarded 透出、6/4 推送、6/5 传送
  结果 flag/showInfo/startAi/taskID/taskState/npcId、6/6
  只透出不入表同旧客户端)+TaskStore(主线在前排序同
  sortFun、mainTask)+codec 发包 6/1 拉全量、6/2 交任务
  (taskID/taskState/npcRecog u64)、6/5 传送(任务名/链接/
  飞鞋);会话 requestTasks/submitTask/conveyTask(同任务+
  同状态+同地图 3s 去重)。配置表消费层扩第四表
  TaskDisplayConfig(`config_tables.taskView`),`src/
  task_panel.mjs` 面板纯逻辑(剥富文本标记/进度/主线),
  切片 T 开关/?task=1、live 进图自动请求 6/1、点击任务
  行发 6/5 传送。验证:新增 7 项全套 134 项;真实
  config.xml 核对 TaskDisplayConfig 69 任务 id/137 行
  taskView 无缺失,样本主线「[主线]初来乍到 去找NPC老兵」
  剥标记正确;headless 回放零区 fixture 254/254 任务
  面板未加载态(fixture 无 sys6)、配置包 242 表、零
  控制台报错。真实任务字节待楼主批准零区实测;下一步
  行会/队伍等其余系统或活动 sys25。
