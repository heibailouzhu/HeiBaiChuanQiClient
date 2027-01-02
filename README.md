# HeiBaiChuanQiClient 黑白传奇客户端

两条腿并行、分支隔离：本分支 `engine` 只含自有引擎实验室；微端壳在 `shell` 分支；总览与文档在 `main`。

## 1. shell/ 微端壳（三端先行）
- 桌面 Electron（Mac / Windows）、安卓 Capacitor，内嵌现有 Egret H5 客户端，默认指向官网 `http://chuanqi.heibailou.com`（`shell/config/default.json`，切 HTTPS 前须先完成 WSS）。
- GitHub Actions 三端打包：`.github/workflows/build.yml`（push main 或手动触发），产物在 Actions Artifacts 下载。
  - Mac：dmg + zip（**未签名/未公证先行**，首次打开需右键打开或在系统设置放行；公证后补）
  - Windows：NSIS 安装包 + portable 免安装版（未签名，SmartScreen 会提示）
  - Android：debug APK（可直接安装测试；正式签名后补）
- 本地：`cd shell && npm install && npm start`；自检 `npm run check`。

## 2. engine/ 自有引擎实验室
- 旧网关协议考古与实证：小端二进制双字节命令、无压缩无加密、一帧一包、salt 错即断、网关大小写敏感解析 `Sec-WebSocket-Key`（见 `docs/30b`、`docs/30c`）。
- `engine/src/codec.mjs` 编解码原型 + `ws_raw.mjs` 裸帧 WS 客户端；`engine/test/` 合成包 + 真实脱敏字节回归 + 资源转换测试（23 项）。
- 下一步：实体/属性解码、资源管线（地图瓦片/精灵图转 PixiJS）、垂直切片。

## 当前状态（2026-12-23）
- 微端 0.1.2 三端包已由 Actions 打出并同步官网下载区（Mac arm64/Windows/安卓），
  壳启动直达 `/client` 专用登录页；图标为定版黑白水墨「传奇」。
- 协议层可行性已实证（零区抓包，无头登录→进图→保活跑通）。
- 引擎资源管线第一步完成：Egret MovieClip→PixiJS spritesheet 转换、地图瓦片
  网格/视口选取，真实文件验证通过（engine 分支 `src/assets.mjs`）。
- 垂直切片第一步完成（2026-12-23）：单图 D001+单角色 body000_0 的 PixiJS 8
  渲染页（engine 分支 `slice/`+`src/scene.mjs`，全套测试 29 项），瓦片流式
  加载、anchor 对位、8 向动作播放、300 分身压测本地实测通过（headless
  软件渲染，GPU 帧率待真机确认）。实体/属性解码已完成(见下)。
- 实体/属性解码完成(2026-12-23):160 项属性表、自己/玩家/怪物/宠物/NPC
  出生、属性变化、移动/消失、buff 与 EntityStore 实体表(engine 分支
  `src/entity.mjs`,全套测试 35 项),零区抓包回放全部恰好读完。
  下一步切片页接实体表。
- 战斗消息解码完成(2026-12-23):施法/命中/受击/普攻/死亡/位移/特效
  (sys0)、技能与伤害结算(sys5)、buff 增删改(sys4,read2 多 endTime2),
  `applyCombat` 折叠进 EntityStore(engine 分支 `src/combat.mjs`,
  全套测试 41 项)。布局核 main.min handler。
- 零区战斗抓包验证完成(2026-12-23 晚,楼主批准,只连 9001):无头走位+
  普攻锁定 5/6+技能施法 5/2 打石墓一层野猪两轮 18 杀,抓到 0/19 命中、
  0/20 受击、0/24 动作确认(新增解码)、0/26 普攻、0/35 死亡、0/5 消失、
  0/6 属性、4/1·4/4 buff、5/2 技能更新、5/7 伤害结算,全部解码恰好读完;
  脱敏 fixture 入仓回归,全套测试 46 项。关键契约:普攻不发 5/2 而发 5/6
  锁定目标;走位包坐标是当前格+方向(非目的地)。未抓到:0/18 施法广播
  (自己施法不回播)、5/5 技能 CD、4/2·4/3·4/5·4/6 buff 变化。
- 切片接实体表完成(2026-12-23 晚):实体视图层 `src/entity_view.mjs`
  (格64px、怪物方向镜像、body/monster/npc 资源定位、视图差分)+
  `applyServerMessage` 统一派发;切片页 `?replay=zero|combat` 回放
  fixture 按真实出生格渲染(D711,名牌/血条/死亡/消失),headless
  实测 zero 254/254、combat 336/336 无异常,全套测试 52 项。
  下一步 UI 系统与协议接入无头状态机合并。
- 无头会话状态机完成(2026-12-23 晚):`src/session.mjs` 传输无关
  GameSession 合并帧层/登录/选角/建角/心跳(255/88 登录阶段 2s、
  游戏中 0/10 自动回 0/2)/重连(pid 不清、自动重进已选角色)/
  移动(当前坐标+方向、乐观更新、0/8 纠正)/普攻 5/6 锁定
  (`encodeLockTarget` 入 codec)/技能 5/2(skillId=0 拒绝)与
  EntityStore+战斗派发;坏包/salt 不符计数不崩。零区 fixture
  全程经会话回放(salt->255/2->0/1->254 条洪峰->in-game,
  自己 108,132、保活回 10/10),全套测试 59 项。
  下一步见下条 live 模式。
- 切片接 GameSession live 模式完成(2026-12-24 凌晨,本地实现未连服务器):
  `src/browser_transport.mjs` 浏览器 WS 传输层(一帧一包、Blob/ArrayBuffer
  保序、心跳 tick、断线退避重连 pid 不清自动重进、手动断开不重连、
  凭证只在内存且 URL 带 token 直接拒绝)+切片页 `?live=1` 登录面板
  (网关/账号/token/选角进图,token 输入后即清)、实体视图与回放共用
  渲染、WASD 移动/F 或点击锁怪/1-6 技能、地图与清单不一致 HUD 警告。
  假 WS 喂零区 fixture 全程回放到 in-game 验证 live 路径,全套测试 64 项;
  CI 改跑全部测试(此前漏 session)。真实连接渲染待楼主批准零区实测;
  下一步 UI 系统。
- 按图自动切清单完成(2026-12-24 凌晨):`src/map_manifest.mjs`,
  0/13 mapFile 自动加载 `manifest-<图小写>.json`,图名自证/失败保留
  当前图/快速切图防竞态/缓存;切片 live 与回放共用,headless 回放
  从 D001 自动切 D711 验证 254/254,全套测试 69 项。下一步 UI 系统;
  真实连接渲染待楼主批准零区实测。
- UI 系统第一块 HUD 完成(2026-12-24 凌晨):`src/hud.mjs` 纯逻辑
  (自己名/等级/转生、HP/MP 条、经验 L/H 64 位 BigInt 合并、货币与
  背包格数透出、技能栏 1-6 格合并技能列表+5/2 更新、5/5 CD 快照
  判 ready、目标名牌血条),切片页底部 HUD 回放/live 共用渲染;
  headless 回放零区 fixture 254/254 HUD 显示 Lv.84 5转与血蓝经验条,
  全套测试 74 项。下一步背包/技能配置表(技能名图标)与 UI 其余部分;
  真实连接渲染待楼主批准零区实测。
- 背包解码完成(2026-12-24 凌晨):`src/bag.mjs` userItem 全字段
  (series f64/品质/强化/数量/smith 打包属性含浮点表/期限/来源/
  三页签 bagType)+ sys8 全消息(8/2 全量、8/1 新增、8/3 删除、
  8/4 改数、8/6 更新、8/7 使用结果、8/10 整理、8/11、8/12·8/13
  使用次数剩余)与 BagStore 折叠,会话接入(requestBag 发 8/2+8/12、
  useItem 8/8),全套测试 79 项。零区抓包无 sys8,本层为合成包验证,
  真实字节待批准零区实测核对;下一步物品/技能名图标配置表与
  背包面板渲染。
- 配置表消费层完成(2026-12-24):`src/config_tables.mjs` 消费
  前端 config.json 三表(StdItems/SkillConf/SkillsLevelConf),
  物品名/图标资源名/quality 底、技能名/图标/等级 CD、
  `bagCellsFor` 背包格子视图,HUD 技能格可选补名/图标;
  配置本体不入仓。本地真实表核对 1379 物品/99 技能名与图标
  无缺失,全套测试 84 项。下一步背包面板渲染+配置包加载;
  真实连接渲染待楼主批准零区实测。
- 配置包加载完成(2026-12-24):`src/config_package.mjs` 浏览器/Node
  共用解 config.xml zip(central directory 解析、store/deflate、
  CRC32+解压大小校验、64MiB 上限防 zip bomb、加密/zip64 明确报错)
  -> config.json -> ConfigTables,裸 JSON 字节亦可;切片页默认
  assetBase 下 resource_Publish/cfg/config.xml 异步加载
  (?config=<url> 覆盖、?config=off 关闭),失败不崩页、HUD 占位名。
  验证:新增 6 项全套 90 项;本地真实 config.xml 核对 242 表/
  1379 物品/99 技能,532KB->5.9MB 约 292ms;headless 回放零区
  fixture 254/254 配置包已加载、HUD 状态栏显示表数、无报错
  (CDN PixiJS 在 headless 代理不通,本地文件拦截应答验证)。
  下一步背包面板渲染;真实连接渲染待楼主批准零区实测。
- 背包面板渲染完成(2026-12-24):`src/bag_panel.mjs` 纯逻辑
  (三页签道具/装备/材料、格子视图、选中详情、异常页签计数、
  渲染签名防 DOM 无谓重绘)+切片页 B 开关/Esc 关闭/?bag=1 直达、
  单击看详情、live 进图自动 requestBag、双击 useItem、刷新按钮;
  回放 sys8 同步折叠进面板。物品先以名称文本占位,图标资源文件
  解析待资源分发层,不冒充已显示真实图标。验证:新增 5 项全套
  95 项;headless 回放零区 fixture 254/254 面板打开显示未加载态
  (fixture 无 sys8)、配置包 242 表、零控制台报错。下一步图标
  资源解析/角色面板;真实背包字节与真实连接渲染待楼主批准零区实测。
- 图标资源解析完成(2026-12-24):`src/icon_atlas.mjs` Egret 图集
  解析+CSS 背景层(裁剪偏移折算)+IconResolver;物品图标/品质底走
  itemIcon 图集(1090 帧)、技能图标走 main 图集(388 帧),切片页
  异步加载(?icons=off 关闭),背包格子图标+品质底双层背景、HUD
  技能格图标背景,帧缺失回退文本占位。本地真实核对:1379 物品
  图标 0 缺失、quality 0-5 齐全;技能图标 51/57,6 个
  (skillicon_ds6/ds11、fs1/fs7/fs8/fs12)资源本身缺失、旧客户端
  同样无图。验证:新增 7 项全套 102 项;headless 回放零区
  fixture 254/254 图集已加载、样本背景位置与手算一致、零报错
  (fixture 无 sys8/已学技能,真实格子图标像素待零区实测)。
  下一步角色/装备面板;真实连接渲染待楼主批准零区实测。
- 角色/装备面板完成(2026-12-24):`src/equip.mjs` sys7 自己装备
  解码(7/3 全量 count:i8+{userItem,nPos:i8}、7/1 穿、7/2 脱、
  7/4 只更新 topLine/wStar;槽位 nPos=StdItems.type-1,旧客户端
  suit 分桶怪癖原样保留:nPos10-13 斗笠/面甲/披风/盾牌进
  suitEquips,魂玉/宝玉/佩饰留主列表;7/5/7/7/7/8 查看他人与
  7/15 Boss 归属未做、计数不冒充)+`src/role_panel.mjs` 纯逻辑
  (身份/职业1战2法3道/HP/MP/经验/货币、物攻魔法道术物防魔御
  等属性行、16 固定槽+16 扩展槽有件追加、选中详情、渲染签名)
  +切片页 C 开关/Esc 关闭/?role=1 直达、live 进图自动请求 7/3、
  双击槽位脱下 7/2、背包装备页签双击改穿戴 7/1(其余页签仍
  使用 8/8);会话接入 requestEquip/wearEquip/takeOffEquip。
  验证:新增 10 项全套 112 项;headless 回放零区 fixture
  254/254 角色面板打开显示 Lv.84 5转战士与真实属性行
  (物攻 836-1328 等)、装备未加载态(fixture 无 sys7)、
  配置包 242 表/图集 1090+388 帧、零控制台报错。下一步
  聊天/任务等 UI 或查看他人装备;真实装备字节与真实连接
  渲染待楼主批准零区实测。
- 聊天系统完成(2026-12-24):`src/chat.mjs` sys9 全消息
  (9/1 广播/9/2 系统提示分类/9/3 空实现透出/9/4 发送状态/
  9/6 查看展示物品/9/11 跨服公告/9/12 清空/9/15 按角色清理)
  +ChatStore 分频道上限 200(频道枚举 0私聊1附近2行会3队伍
  4世界5系统)+`src/chat_panel.mjs` 面板纯逻辑(富文本标记
  剥纯文本保留首色、发送校验空内容/私聊目标/2s 冷却)+
  切片左下聊天窗(页签/消息行,H 开关,Enter 聚焦,live 发送
  9/1);会话 sendChat/lookChatItem/requestKfNotices。
  重要:旧客户端 s_9_1 发包前把聊天内容经 HTTP 上报第三方
  reportURL(含账号/token),自有引擎只发游戏包、不复刻上报。
  验证:新增 11 项全套 123 项;零区 fixture 真实 9/1x8
  (定长 1026 字节零填充,解码容忍尾随填充)与 9/2x7
  (恰好读完)回归;headless 回放 254/254 聊天窗综合 8 条
  系统页签 15 条、标记已剥、零控制台报错。下一步任务系统;
  真实发送/其余 sys9 字节待楼主批准零区实测。
- 查看他人装备+Boss归属完成(2026-12-24):`src/equip.mjs` 新增
  OtherPlayerInfos 全结构解码(7/5 打开他人面板、7/7/7/8 排行榜
  预览不覆盖;装备条目 nPos 在 userItem 之前与 7/3 相反、技能、
  160 全属性、强化组 Equip 补齐 8、称号/自定义称号全量保留、
  时装/鬼/武器魂/佩)+7/15 BossBelongVo 归属,sys7 注册消息
  全覆盖;会话 requestOtherPlayer/previewOtherPlayer/
  requestBossBelong,切片 7/5 自动打开他人角色面板(复用角色
  面板,C/按钮返回自己,双击不脱他人装备)。验证:新增 4 项
  全套 127 项;headless 回放零区 fixture 254/254 零控制台日志
  (fixture 无 sys7,他人真实字节待楼主批准零区实测)。
  下一步任务系统(sys6);真实连接渲染待楼主批准零区实测。
- 任务系统完成(2026-12-24):`src/task.mjs` sys6 全消息
  (6/1 全量/6/2 交任务结果/6/3 移除/6/4 推送/6/5 传送
  结果/6/6 只透出)+TaskStore 主线在前排序,配置表扩
  TaskDisplayConfig(真实表 69 任务/137 行核对无缺失),
  `task_panel` 面板纯逻辑+切片 T 开关/live 进图自动
  请求 6/1/点击行发 6/5 传送(3s 去重),全套测试 134 项;
  headless 回放 254/254 任务面板未加载态(fixture 无
  sys6)、零控制台报错。真实任务字节待楼主批准零区实测;
  下一步行会/队伍/活动等其余系统。
- 队伍系统完成(2026-12-24):`src/team.mjs` sys16 全注册
  消息(16/1 全量+队长尾随/16/2 新增/16/3·16/6 移除/
  16/4 入队申请/16/5 转让队长/16/7 解散/16/9 自动组队
  开关状态/16/11 附近队伍/16/12 在线状态更新/16/14
  组队邀请)+TeamStore(队长在前排序同旧 sort、申请与
  邀请分开存去重),codec 12 个发送 msg 全编码(16/2 按
  id/按名字、16/8 回复、16/10/16/14 开关),会话
  requestTeam 等 API 带成员关系校验,`team_panel` 面板
  纯逻辑+切片 G 开关/?team=1/live 进图自动请求 16/1
  (旧客户端进图初始化发)/行按钮踢人转让申请回复接受
  邀请,全套测试 141 项;headless 回放 254/254 队伍面板
  未加载态(fixture 无 sys16)、零控制台报错。怪癖:
  16/9 名为 IsTeam 实为自动组队开关状态、组队确认
  16/14 无回读(旧状态变量从未赋值)、接受邀请发 16/4
  申请。真实队伍字节待楼主批准零区实测;下一步行会/
  活动等其余系统。
- 行会系统完成(2026-12-24):`src/guild.mjs` sys10 全注册
  消息 1-26(10/1 我的行会 state 三态/10/2 成员在线>职位>
  贡献排序/10/3 行会列表等级人数排序/10/4 创建/10/5 解散/
  10/6 入会申请/10/7 建筑/10/10 申请结果/10/14 退会/
  10/15 入会设置/10/19 宣战/10/20 批准/10/21 捐献次数/
  10/22 宣战列表/10/23 日志时间降序/10/24 红点/10/25
  提示码/10/26 两字符串;8/9/11/12/13/16/17/18 旧空
  handler 透出 ack)+GuildStore,codec 25 个发送 msg 全编码
  (10/17 先 agree 后 roleId),会话 requestGuild* 与
  create/apply/kick/transfer/reply 等 API 带校验,
  `guild_panel` 面板纯逻辑+切片 Y 开关/?guild=1/live 打开
  拉 10/1/刷新拉全套/行按钮发包,全套测试 151 项;
  headless 回放 254/254 行会面板未加载态(fixture 无
  sys10)、零控制台报错。安全:旧创建/改公告的渠道第三方
  文本过滤与 37 上报、改公告时间门均不复刻,只发游戏包。
  真实行会字节待楼主批准零区实测;下一步活动(sys25)/
  好友等其余系统。
- 活动系统完成(2026-12-24):`src/activity.mjs` sys25 全注册
  消息 1-12,15(13/14 无注册;25/1 p 全量/25/2 act 全量带
  openTime,条目长度前缀读偏 seek+计 errors;25/3,4 单条
  更新;25/5 删除;25/6 操作子结果排行/鼓舞/竞技阵营世界
  Boss 时间/战令货币/跨服;25/7 副本结算按类型分支;25/8
  提示;25/9,10 YY 礼包数据;25/11 超玩;25/12 逃杀名单
  只增去重;25/15 秘境三分数),readData 正文按配置
  ActivityType 全分支(ISYR 枚举+id10274 硬编码特例+
  mini 时间基准 2010)+ActivityStore 红点排除规则
  (p 排除 13/36,act 排除 13/28-32),config_tables 扩
  活动三表+Activity<type>Config 详情(name/buttoncolor),
  codec 发送 25/1 参数分支(旧恒真条件致兜底 byte 永不
  达、实际恒 i32,复刻)/25/2/25/3/25/4-11/25/15,会话
  requestActivity/operateActivity(无配置带参数拒绝)/
  礼包/秘境分数 API,25/8 自动回 25/2(旧行为),
  `activity_panel`+切片 V 开关/?activity=1/行按钮拉
  25/2,全套测试 159 项;node 回放零区 fixture 254/254:
  fixture 含 sys25 真实帧 5 条(25/1,2,3),注入真实配置
  表 act 18/p 12 条恰好读完对齐错误 0、红点 3(本机无
  headless 浏览器,未做浏览器验证)。安全:YY 礼包跳
  第三方 openYYVip、sKuaFu 自动跨服申请 33/1 均不
  复刻,只透出事件。其余消息真实字节待楼主批准零区
  实测;下一步好友等其余系统。
- 好友系统完成(2026-12-24):`src/friend.mjs` sys41 全注册
  消息 3/7/8/9(41/3 列表 count:i32+type:i8 三列表整表替换
  在线在前、未知 type 读完丢弃透出;41/7 删除回包只有
  delId 无 type,旧面板按当前页签删、本层三列表都删透出
  removedFrom;41/8 申请推送同 id 丢弃;41/9 仇人 count:i8
  time 降序)+FriendStore,codec 9 个发送 msg 全编码
  (41/2 先 isAgree 后 id、按名字添加 id=0),会话
  requestFriendList/Report、addFriend/Concern/BlackList、
  reply/acceptAll(本地移除申请同旧)、deleteFriend、
  setConcernColor API 带校验,`friend_panel`+切片 O 开关/
  ?friend=1/live 打开拉三列表+仇人/行按钮删除同意拒绝
  全部接受/按名字添加,全套测试 165 项;node 回放零区
  fixture 254/254:fixture 含 sys41 真实帧 2 条(进图洪峰
  服务端主动下发 41/3 好友 type1 与关注 type3 空列表),
  恰好读完对齐错误 0(本机无 headless 浏览器,未做浏览器
  验证)。附近玩家走 sys26/44 未接入;其余消息真实字节
  待楼主批准零区实测;下一步邮件(sys50)/称号等其余系统。
- 邮件系统完成(2026-12-24):`src/mail.mjs` sys50 全注册
  消息 1/2/3/4/6(50/1 列表 flag:i8 仅 0 清表+count:i8 条目
  id:f64/resource/title/content/time/status 0未读1已读2已领
  +附件{type,userItem};50/2 新邮件推送;50/3 删除回包
  count:u16 与 50/6 批量删除回包 count:i8 宽度不同;50/4
  领取回包 count:u16 置 status=2、未读透出 markReadIds
  会话自动补发 50/1 标已读;50/5 一键领取无回包 handler)
  +MailStore(旧计数器 noRead/canGet 清表不重置与现算
  get*Num 双轨、>120 从最旧挑已读无附件清理、filterMail
  7 天过滤无调用方透出),codec 6 个发送 msg 全编码
  (50/1 先 state 后 id、50/6 count:u8),会话 readMail
  (已读不发包)/deleteMail/claimMailAttach/
  deleteCompletedMails/claimAllMailAttach(旧面板门槛
  返回 false)/deleteMails/cleanupOverflowMails API 带校验,
  `mail_panel`+切片 M 开关/?mail=1/live 打开自动选中
  最新标已读+>120 清理/行按钮领取删除/一键领取删除已
  完成,全套测试 173 项;node 回放零区 fixture 254/254:
  fixture 含 sys50 真实帧 1 条(进图洪峰服务端主动下发
  50/1 flag=0 一封已领 GM 邮件带 1 附件物品301x999),
  恰好读完对齐错误 0(本机无 headless 浏览器,未做浏览器
  验证)。安全:旧邮件代码无第三方上报/跳转。怪癖:
  attachIds setter 顺手清 deleteIds、删除回包旧面板未开
  不删表本层直接折叠、邮件 id 为 f64(真实帧呈 denormal
  位形,回发 f64 原样保字节)。其余消息真实字节待楼主
  批准零区实测;下一步称号(sys54)等其余系统。
- 称号系统完成(2026-12-24):`src/title.mjs` sys54 全注册
  消息 1-8 双轨同构(普通 TitleConfig 54/1列表/2新增/3删除/
  4期限更新,自定义 CustomisedTitleConfig 54/5-8;条目
  titleId:i16+timer:u32 剩余秒,titleTime=0 永久)+TitleStore
  (列表整表替换升序、配置注入后复刻无配置丢弃/displayType
  隐藏并透出 dropped、未注入全保留标 unfiltered;新增不查
  配置不去重;删除正向 splice 相邻重复隔删怪癖复刻;期限
  更新所有同 id),config_tables 扩称号两表 titleView,codec
  4 个发送 msg(54/1,54/3 拉列表/54/2,54/4 佩戴 i16,0 卸下),
  会话 requestTitles/requestCustomTitles/wearTitle/
  wearCustomTitle/setTitleTables+佩戴回读自己属性
  AP_ACTOR_HEAD_TITLE/PROP_ACTOR_CURCUSTOMTITLE,
  `title_panel` 双轨行+佩戴标记+选中详情+切片 N 开关/
  ?title=1/live 打开拉双列表/行按钮佩戴卸下,全套测试
  182 项;node 回放零区 fixture 254/254:fixture 含 sys54
  真实帧 2 条(进图洪峰 54/2 新增 titleId14 第一战神/
  23 物攻三甲,timer=0),恰好读完对齐错误 0,本地真实
  config 核称号表 72/自定义 322 行(本机无 headless
  浏览器,未做浏览器验证)。怪癖:displayType 隐藏条件
  ubnV.ihUJ 语义未定性(疑跨服标记)默认不隐藏、两真实
  称号均为 displayType=1;属性文案规则未核只透出
  {type,value}。其余消息真实字节待楼主批准零区实测;
  下一步时装(sys51)/兵魂(sys58)等其余系统。
- 时装系统完成(2026-12-24):`src/fashion.mjs` sys51 全注册
  消息 1-4(51/1 列表 count:i8 条目 id:i32+state:i8+lv:i32
  整表替换;51/2 佩戴回包 id+state+coverIdx,state=1 按
  FashionsetConfig.cover[coverIdx-1] 清覆盖类佩戴;51/3
  激活 result:i8,成功读 id+state+coverIdx 且 lv 硬编码 1,
  失败 1/2 透出 Tips99/89;51/4 升级 result,成功读 id+lv,
  失败 1/2/3 透出 Tips99/97/98)+FashionStore(cover 清除
  需配置注入 typeFor+cover,未注入透出 coverApplied:false;
  激活已拥有覆盖 undefined、count 负数清表怪癖复刻;佩戴
  未知 id/coverIdx 越界旧代码抛错,本层透出不崩并标注
  偏离),config_tables 扩时装三表 fashionView
  (FashionattributeConfig[type][id]/FashionupgradeConfig
  [id][lv]/FashionsetConfig,本地真实 config 核 3 类 17 行
  type1:7/type2:2/type3:8、upgrade 17 id lv0-10/20、
  cover=[[1,3],[2,3],[1,2,3]] openlv25),codec 4 个发送
  msg(51/1 拉列表/51/2 佩戴切换 id+state/51/3 激活/51/4
  升级),会话 requestFashions/setFashionWear/
  toggleFashionWear/activateFashion/upgradeFashion/
  setFashionTables API 带校验,`fashion_panel` 按 type 分节
  全量配置行+已拥有 Lv/佩戴中+选中详情+切片 P 开关/
  ?fashion=1/live 打开拉 51/1/行按钮激活佩戴卸下升级,
  全套测试 193 项;零区两份 fixture 均无 sys51 真实帧,
  本门为合成包验证,真实字节待楼主批准零区实测(本机无
  headless 浏览器,未做浏览器验证)。安全:旧时装 Mgr/两
  视图无第三方上报/跳转。怪癖:type 无文字文案只有
  tabImg,面板标「类型<type>」不编造;属性文案规则未核
  只透出 {type,value}。下一步兵魂(sys58)等其余系统。
- 兵魂系统完成(2026-12-25):`src/soldier_soul.mjs` sys58
  全注册消息 1-4(58/1 列表先清表 discarded:i8+count:i8
  条目 soulID:i8+阶/星/级 i32+topLine/refine 字符串整表
  替换;58/2 升阶/星/级回包 err+discarded+weaponID+
  kind+value 全 i8,err 0/11 按 kind 写回,err1 透出
  language_Common_229,err7/8 查级/星表 [value+1]
  limitMsg;58/3 洗炼 err+weaponID+replace+curr/new
  属性串,err9 查洗炼表 limitMsg;58/4 确认替换同折叠)+
  SoldierSoulStore(limitMsg 需配置注入 limitMsgFor,未
  注入透出 null;count 负数清表、err11 也更新怪癖复刻;
  未知 weaponID/kind 透出不建条目,58/3/4 未知 id 旧
  视图抛错本层不崩并标注偏离;洗炼属性串
  parseSoulAttrString 空串/坏段容忍透出),
  config_tables 扩兵魂七表 soulView(soulWptableConfig/
  soulWeaponLorderConfig/soulWeaponLvConfig/
  soulWeaponstarConfig/soulWpRefiningConfig/
  soulWpReplaceConfig/soulWpViewConfig,本地真实 config
  核 4 把 pos1-4、阶 lv0-20/级 lv0-50/星 level0-12 每
  pos 21/51/13 行连续均不超 i8、级表无 limitMsg 行、
  星表 limitMsg 48 行),codec 4 个发送 msg(58/1 拉列表/
  58/2 升阶星级 kind+cur+selectMask/58/3 洗炼/58/4
  替换,首字节恒 1 语义未定性标注),会话
  requestSoldierSouls/upgradeSoldierSoulOrder/Star/
  Level(cur 默认取 Store 当前值,升星带 selectMask)/
  refineSoldierSoul/replaceSoldierSoulRefine/
  setSoldierSoulTables API 带校验,`soldier_soul_panel`
  全量 pos 行+阶/星/级+待替换洗炼派生+选中详情+切片
  U 开关/?soul=1/live 打开拉 58/1/行按钮升阶升星升级
  洗炼替换,全套测试 205 项;零区两份 fixture 均无 sys58
  真实帧,本门为合成包验证,真实字节待楼主批准零区
  实测(本机无 headless 浏览器,未做浏览器验证)。安全:
  旧 SoldierSoul* 全部类无第三方上报/跳转。怪癖:配置
  无文字名(wpname 是图片名,名字只在 limitMsg 里),
  面板标「兵魂<id>」不解析编造;属性文案规则未核只
  透出 {type,value}。
- 成就/勋章系统完成(2026-12-25):`src/achievement.mjs`
  sys28 全注册消息 1/2/3/11/12(28/1 当前页列表
  pageIndex+count:i32+条目 condition/complete 双组+
  nSate 整表替换,排序可领取>未达成>已领取同组 id
  升序;28/2 领奖回包 errorCode,成功透出自动拉红点、
  码1 透出失败提示且不刷新、本地 nSate 不折叠靠重拉;
  28/3 页红点整表替换 findPageIndex 语义;28/11 勋章
  数据 curMedalLevel+条件条目 type 硬编码 3、成就名
  配置注入跨页查;28/12 升级回包 result 旧只存不用
  透出 achievesStateStale)+AchievementStore+进度文案
  派生同旧 ItemView(双条件 1/1、单条件钳制、双零
  0/0),config_tables 扩成就/勋章三表(本地真实
  config 核 5 页 提升等级/收藏装备/活跃玛法/久经战阵/
  国王的认可共 268 成就、勋章 level0-7 满级
  nextmedal=0),codec 5 个发送 msg,会话
  requestAchievementList/claimAchievementGift(28/2
  成功自动补发 28/3)/requestAchievementRedDots/
  requestMedalData/upgradeMedal/setAchievementTables
  API 带校验,`achievement_panel` 页签红点+成就行+
  选中奖励+勋章节+切片 K 开关/?achieve=1/live 打开
  拉当前页 28/1/页签切页重拉/行按钮领取/勋章数据与
  升级,全套测试 215 项;node 回放零区 fixture
  254/254:fixture 含 sys28 真实帧 181 条(进图洪峰
  服务端主动下发 28/3 页红点,payload 只有 [1]/
  [1,2]/[1,2,3]/[1,2,3,4] 四种),全部恰好读完
  对齐错误 0、末帧红点页 [1,2,3,4](本机无 headless
  浏览器,未做浏览器验证)。安全:旧 Achievement*/
  Achieve*/Medal* 类无第三方上报/跳转。怪癖:28/1
  只含当前页切页覆盖、勋章条件等级/开服/转生行需
  玩家属性只透出配置不判达成。其余消息(28/1,2,11,
  12)真实字节待楼主批准零区实测;下一步其余未接入
  系统从 protocol-registry 挑下一个(如 sys12 商店
  等)。
- 商店系统完成(2026-12-25):`src/shop.mjs` sys12
  全注册消息 1-3(12/1 列表 type/small/count 均 i8
  条目 shopId:i32+buyCountNum:i8+buyLimitNum:i32+
  buySell/isLimit:i8 整表替换,显示列表 guildLevel
  过滤+shopId 升序同旧 getShopList;12/2 购买回包
  shopId/flag:i8+buyLimitNum/buyCountNum:i32,旧 Mgr
  只 return 四元组、视图 flag 真且 limit>0 更新首个
  同 id 条目本层折叠,shopId>0 透出 closeBatchBuy,
  flag 语义无命名不冒充错误码;12/3 开店
  type/small:i8+npcCog:u64 存 Store 透出 openShop)
  +ShopStore+热卖/限购剩余/可购派生同旧 ItemView
  (buySell max(10,x) 单双数、limit 0 隐藏/-1 空/
  其余剩余、打宝页签套装名),config_tables 扩商店
  四表+SuitConfig shopView(本地真实 config 核
  ShopConfig 5 类 199 行 shopid1-105、商城 7 页签
  168 行/行会 4/杂货 7/药品 7/战令 13、Shopname
  6 类含 5 活跃商城死配置、199 行商品名/货币名
  全解析),codec 2 个发送(12/1 两 byte、12/2 三
  byte+npcCog u64+count i32),会话 requestShopList/
  buyShop(npcCog 默认取 12/3 下发值、行会/战令传
  0)/setShopTables API 带校验(shopId 发送 writeByte
  截断故校验 1-127,12/3 自动补发 12/1 同旧
  ShopView 打开拉列表,small=-1 不补发标注),
  `shop_panel` 类型/页签+商品行+选中详情+切片
  I 开关/?shop=1/live 打开拉 12/1/切类型页签重拉/
  行按钮购买/12/3 自动开面板,全套测试 225 项;
  零区两份 fixture 均无 sys12 真实帧,本门为合成包
  验证,真实字节待楼主批准零区实测(本机无 headless
  浏览器,未做浏览器验证)。安全:旧 Shop* 类仅
  ShopView.openBlueFun 调 window.openBlueFunction
  (QQGame 蓝钻平台跳转)不复刻,其余无第三方上报。
  怪癖:count/buyCountNum i8 上限、价格余额客户端
  校验无货币接线不拦只透出 price、页签渠道服/
  openlimit 过滤全显标注;下一步其余未接入系统从
  protocol-registry 挑下一个。
- 转生/经脉系统完成(2026-12-25):`src/circle.mjs`
  sys11 全注册消息 1-4(CircleMgr 1/2/3+MeridiansMgr
  4;11/1 兑换次数 count:i8+{type/used:i8},
  useTimes=useLimit-used 名为已用实为剩余、初始
  =useLimit,兑换表 RoleData 从 ExchangCircleConfig
  构建只构建一次、type1 id 硬编码 259;11/2 转生
  result:i8,=1 旧自动 send_26_45 拉各转人数,
  sys26 未接入只透出 autoRequestGlobal45 不假发;
  11/3 兑换回包码只读丢弃无命名透出原值,但
  RoleExchangView 无条件扣最近点击行剩余 1 钳制
  >=0 不看码,本层 pending 折叠复刻;11/4 经脉
  result+meridiansLevel:i8 旧存死字段,权威等级
  是属性 PROP_MERIDIANS_LEVEL 105)+CircleStore+
  红点派生同旧 getDot/getRedById/getZSRed
  (SystemOpen[8]/limit/转生门槛/cost 余额,未注入
  透出 null),config_tables 扩转生/经脉四表
  (ExchangCircleConfig/MeridiansConfig/
  MeridiansSetConfig 扁平对象/CircleLevel 转生
  条件必需一并消费;本地真实 config 核兑换 3 行
  type1/2/3 value100/30/10 useLimit50/5/1
  cost1/200000/30、经脉 101 行 level0-100
  circle 门槛 5-7 cost 恒单条内功丹 1015
  count2-300、limit=100、CircleLevel 19 行
  0-18 转,四表视图+消耗名全解析),codec 4 个
  发送(11/1/11/2/11/4 空载荷、11/3 type:i8),
  会话 requestExchangeList/requestCircleUp/
  exchangeCircle(记 pending,type 校验 0-127)/
  requestMeridiansUp/setCircleTables API 带校验,
  `circle_panel` 转生节+兑换行+经脉节+切片
  R 开关/?circle=1/live 打开拉 11/1/行按钮兑换/
  转生/经脉升级,全套测试 236 项;零区两份
  fixture 均无 sys11 真实帧,本门为合成包验证,
  node 回放零区 fixture 254/254 无回归(本机无
  headless 浏览器,未做浏览器验证)。安全:旧
  Circle*/Meridians*/RoleCircle*/RoleExchang*
  类 grep http/report/navigate/window.open 仅
  MeridiansView.httpTxtParser(Egret 富文本解析器
  非网络),无第三方上报/跳转。怪癖:11/1 未知
  type 旧抛 TypeError 本层容忍暂存透出、used>
  useLimit 时 useTimes 负照公式、兑换/经脉升级
  按钮旧无客户端拦截、type2 按钮文案死赋值、
  开服天数/系统开放走 sys26 未接入红点透出
  null;下一步其余未接入系统从 protocol-registry
  挑下一个,sys11 真实字节待楼主批准零区实测。
- 祝福系统完成(2026-12-25):`src/bless.mjs`
  sys18 全注册消息 18/1(回包 result:i32 旧
  post_18_1 只 readInt 丢弃无命名,本层透出原值
  计数;祝福值权威是自己属性 AP_ZJ_VALUE=84,
  改值走实体属性更新 post_playerBlessChange,
  18/1 是否携带新值未定性)+BlessStore+星级/
  进度/红点派生同旧 getStarLev/refreshData/
  isCanBless/isCanBless2/getRedById/isCanAuto
  (星级区间 blessCur<=值<blessNext,满星与负值
  都落最大 level 怪癖;进度 floor 百分比满星
  100;红点需油等级>5 时 5 否则 1 硬编码、油
  id269 硬编码;自动资格 VIP>3 或转生>5,未注入
  透出 null),config_tables 扩祝福两表
  (BlessConfig/BlesseConstConfig 扁平对象;
  BlessLuck/BlessLucklevel 是 VO 类非配置表;
  本地真实 config 核 BlessConfig 21 行
  level0-20 needBlessValue0-8888 单调递增
  blessdown0-1088 attrs 恒单条 type45
  value=level、常量 blessone1/blessten10/
  itemid269 祝福油/openlv0,星级上限 20 不超
  i8,blessView 视图+消耗名解析),codec 发送
  encodeBless(18/1 value:i8,旧恒发 1 语义未
  定性,blessten10 旧从不发送不冒充十连),会话
  requestBless(value 校验 1-127)/setBlessTables
  API 带校验,`bless_panel` 星级/进度/消耗/红点
  +星级行选中详情+他人祝福只读透出+切片
  L 开关(L 空闲)/?bless=1/旧打开不拉包/live
  单次按钮无油数拦截恒发/自动 150ms 定时油尽
  停关面板停,全套测试 245 项(新增 9);零区
  两份 fixture 均无 sys18 真实帧,本门为合成包
  验证,node 回放零区 fixture 254/254 无回归
  (本机无 headless 浏览器,未做浏览器验证)。
  安全:旧 Bless*/OtherPlayerBlessView 类 grep
  http/report/navigate/window.open 仅
  BlessAttrItemView.httpTxtParser(Egret 富文本
  解析器非网络),无第三方上报/跳转,onGetProps
  内部获取途径窗不复刻。怪癖:单次按钮油<1 先
  开获取窗仍无条件发包、负祝福值显示满星、
  blessDatas 空旧抛错本层 null、attrs type45
  文案未核只透出、VIP 等级切片未接线自动资格
  只判转生;下一步其余未接入系统从
  protocol-registry 挑下一个,sys18 真实字节
  (发送 byte/回包 i32 语义)待楼主批准零区实测。
- 强化系统完成(2026-12-25):`src/strengthen.mjs`
  sys29 全注册消息 29/1(type:i8,count:i8,
  count x{pos:i8,lv:i32},strengthenArr 原始
  条目整表覆盖,Equip 条目<8 按 pos=条目数
  +1..8 补 lv0 不看已有 pos 可补重复 pos,
  按 pos 排序存 strengthenDic[type] 整表
  替换)+29/2(result/type/pos:i8,lv:i32;
  result0 成功折叠同 pos 全改 lv/无匹配追加
  +空钩子 postResult/postFourResult/
  postWordFormuResult,dic 不存在旧抛错本层
  建表;result1-5 失败提示 language_Tips83-89
  文案未核只透出 tip 键与参数,result5 重复
  case Tips89 不可达,result6 按 type 透出
  GET_PROPS_STRENGTHEN_* 获取途径事件名
  不复刻获取窗)+StrengthenStore 五类
  (StrengthenType 1=Equip/2=Four/3=Special/
  4=RingJob/5=WordFormu)+派生同旧
  getCurStrengthenData 下一目标[lv,pos]
  (125 封顶)/isMaxLevel(1=未满反直觉,Equip
  125 硬编码)/isSatisLv(limit 门槛条件重复
  两遍)/findItemFromBag 红点材料判定
  (isRedDot 全 cost 余额够,空 cost 恒 1)/
  fourImageRed/getRedById/isSatisStrengthened/
  isEnoughStrengthened 与 isTreasure 同码/
  isCanJobRing 只查 cost[0]/isCanStrengthenRing
  余额查 cost 尾条却与 cost[1] 比较怪癖,
  余额/职业/系统开放未注入透出 null,
  config_tables 扩强化六表
  (EquipStrengthenConfig/FourStarsConfig/
  SpecialRingConfig/RingBuyJobConfig/
  RingTabConfig/WordFormulaConfig;本地真实
  config 核 Equip 8 部位 x lv1-125 limit
  仅 8 行、Four 4x lv0-40 无 limit、Special
  pos1 lv0-380/4 0-55/5 0-70/6 0-50 且
  pos6 无 cost、RingBuyJob pos2/3 x lv1 x
  job1-3、RingTab 6 行、WordFormula 4x
  lv0-50,strengthenView 视图+消耗名解析),
  codec 发送 encodeStrengthenInit(29/1
  type:i8,登录旧自动发 1/3/4/2 不含 5)/
  encodeStrengthenInfo(29/2 type+pos:i8),
  会话 requestStrengthenInit(type 校验
  1-5)/requestStrengthen(pos 校验 1-127)/
  setStrengthenTables API 带校验,
  `strengthen_panel` 五类分节部位 lv/下一级
  消耗/选中详情+切片 J 开关(J 空闲)/
  ?strengthen=1/live 打开拉全部五类(旧各
  视图打开拉本类)行按钮发 29/2,全套测试
  256 项(新增 11);零区两份 fixture 均无
  sys29 真实帧,本门为合成包验证,node 回放
  零区 fixture 254/254 无回归(本机无
  headless 浏览器,未做浏览器验证)。安全:
  旧 Strengthen*/Ring*/FourImages*/
  WordFormula* 类 grep http/window.open/
  navigate/report 无命中落在强化类内,无
  第三方上报/跳转,result6 获取途径窗为
  内部事件不复刻。怪癖:Equip 补位可补
  重复 pos、mysort 永不返回 0、result5
  Tips89 不可达、isMaxLevel 反直觉、
  RingView 按 pos==1 与 NewRingView 按
  type==1 判 Special 口径不同、attrs 文案
  未核只透出;下一步其余未接入系统从
  protocol-registry 挑下一个,sys29 真实
  字节待楼主批准零区实测。
- Boss 系统完成(2026-12-25):`src/boss.mjs`
  sys49 全注册消息 49/1(count:i32,count x
  {serial/refreshRaw/deliveryTime/
  hpMaxCount/hpCurrent:i32},refreshTime 经
  formatMiniDateTime 高位掩掉转毫秒,无
  BossConfig 行整条丢弃计数,bossList 不
  整表清空旧条目残留)+49/2(isSuccess:i8
  0=成功反直觉,actTimeRaw:u32,actTime=
  raw-serverTime/1000 仅 mold5/6 视图
  消费)+49/3(unknown:i8 读弃,nBossid:i32,
  isBelong:i8,仅==1 继续 playerId:u32/
  job/sex:i8/playerName/guildName:string/
  isSbk:i8/maxHp/currentHp:i32/recog:
  number,整体替换不残留)+49/4(type:i8,
  bossTimes:i32,type0->dic[7] levelLimt=
  ShenZhuang.level,type1->dic[16] levelLimt=
  pidlevel,其他 type 写 dic[0] 怪癖)+49/6
  (name:string,count:i8,count x{type/id/
  count:u32},旧开 FightResultWin2 本层存
  lastFightResult);post_49_5 存在但未
  注册照实返回 null 不解码。BossStore
  页签/红点派生同旧 getRankTab(tabBarArr
  存首条目反查 mold,boss_tab_* 资源键
  文案未核只透出键,mold6 需等级>=
  pidlevel)/getListByTab/getMagicBossCfgList/
  getDimensionBossInfo/isShowRed(mold6
  deliveryTime>0 且达级返回 2 不是 1)/
  getRedDimensionBoss(mold7 timeslot
  秒-of-day 含端点)/addBoss 刷新提示队列
  (showwindow2 已有跳过,showlimit 校验
  未核只透出),列表去重 getNoRepeat
  同 entityid 保留 refreshTime 较大者
  (相等删前者,mold1 无 entityid 经此
  全删旧走 MagicBossView 不经此函数),
  config_tables 扩 Boss 五表(BossConfig/
  ShenZhuangBossConfig/Monster/Scenes/
  Props;本地真实 config 核 BossConfig
  51 行 Serial1-51 mold1:6/2:11/3:6/4:19/
  5:4/6:4/7:1,entityid/endmap/propid
  全有子表行,delivery 恒 1,ShenZhuang
  {number:10000,level:1,pidlevel:999} 使
  mold6 页签/红点实际恒隐藏照实复刻,
  bossView 视图+掉落/消耗名解析),codec
  发送 encodeBossListRequest(49/1 空载荷,
  进图旧自动发一次/BossView 打开再发)/
  encodeBossGoto(49/2 bossId+entityid:i32,
  先写 bossModel.bossId),会话
  requestBossList/requestBossGoto(校验
  i32 正域)/setBossTables API 带校验,
  `boss_panel` 页签行/选中详情/归属/次数/
  战斗结果+切片 X 开关(X 空闲)/?boss=1/
  live 打开拉 49/1 行按钮发 49/2,全套
  测试 271 项(新增 15);零区 fixture 有
  真实 49/4 一帧(type0 bossTimes4638
  恰好读完)为真实帧验证,其余消息合成
  包验证,node 回放零区 fixture 无回归
  (全套含会话回放,本机无 headless
  浏览器,未做浏览器验证)。安全:旧
  UyfaJ/Boss*/MagicBoss*/PersonalBossView/
  DimensionBoss*/FightResultWin2 类 grep
  http/window.open/navigate/report/
  ExternalInterface/location 无命中,无
  第三方上报/跳转,获取途径/飞鞋窗为
  内部事件不复刻。怪癖:isSuccess 0 成功、
  bossTimes4638 量级与次数命名不符语义
  待实测、49/3 首字节无命名 isBelong
  非 0/1 字段未读、bossList 残留、
  PersonalBossView sortByOpenDay 永不
  返回 0;下一步其余未接入系统从
  protocol-registry 挑下一个,sys49 其余
  真实字节待楼主批准零区实测。
- 神魔系统完成(2026-12-25):`src/ghost.mjs`
  sys31 全注册消息 31/1(count:i8,count x
  {id:i8,nLv/nBless:i32},先整表清空再写
  同 id 后写覆盖,count 负数清表不读)+
  31/2(result:i8,0 成功/4 失败均继续读
  id/nLv/nBless 折叠,1 最大等级/2 时间
  未到/3 等级转生未到只提示后续字段不
  读,越界 result tip 透出 null)+
  GhostStore 成功率公式(40+0.1*floor
  (nBless/100),满 10000 为 100)/总等级
  只加总 pos1-5/共鸣 min-max 加成
  (任一未激活 min=0)/红点 getRed(转生
  >=4 且结晶 970>0 且有未激活)/
  getRedById 只查 lv1 行 cost 怪癖,
  config_tables 扩神魔四表
  (demonsbodyConfig/demonslevelConfig/
  demonsconstConfig/DemonsReplaceConfig,
  本地真实 config 核 5 pos 嗜血/穿杨/
  怒斩/激斗/强身 x lv0-10,cost 恒
  神魔结晶x1+绑定金币x100,probability
  lv1=10000 其余 4000,共鸣两 kind
  lv1-10,maxlevel10,元宝代替 50/个),
  codec 发送 encodeGhostListRequest
  (31/1 空载荷,进图旧自动发/GhostView
  打开再发)/encodeGhostUp(31/2 id+
  useYuanbao:i8),会话 requestGhostList/
  requestGhostUp(id 校验 1-127,
  useYuanbao 布尔/0/1)/setGhostTables
  API 带校验,`ghost_panel` 五 pos 行+
  选中详情/共鸣/代替价/称号属性+切片
  Z 开关(Z 空闲)/?ghost=1/live 打开拉
  31/1 行按钮修炼(满级/结晶不足拦截
  同旧,绑定金币/元宝余额未接线不拦)/
  自动目标默认下一级 150ms 定时达级
  材料不足停关面板停,全套测试 281 项
  (新增 10);零区两份 fixture 均无
  sys31 真实帧,本门为合成包验证,node
  回放零区 fixture 254/254 无回归
  (本机无 headless 浏览器,未做浏览器
  验证)。安全:旧 GhostMgr/GhostView/
  GhostAutoView/RoleGhostView/
  ResonateItemRender 类 grep http/
  report/navigate/window.open/
  ExternalInterface/location 无命中,
  无第三方上报/跳转,获取途径/VipView
  内部窗不复刻。怪癖:cfgCur 末行泄漏
  决定消耗校验行、自动元宝不足停仍
  发当次、attr 文案未核只透出;下一
  步其余未接入系统从 protocol-
  registry 挑下一个,sys31 真实字节
  待楼主批准零区实测。
- 仓库系统完成(2026-12-25):`src/warehouse.mjs`
  sys23 全注册消息 23/1(count:i32,count x
  userItem,先整表清空按 42 件分桶 7 页
  逐页排序+createGezi 格子 geziIdx
  1-294,count<=0 清表不读,count>294
  超出只入存储不可见 overflow 透出)+
  23/2 存入回包(userItem 追加首个未满
  页不排序不设 geziIdx 恒显锁,7 页全满
  静默丢弃计数,23/1 前到旧抛错本层标
  geziStale 不抛)+23/3 取出回包
  (series:f64 首个字符串相等匹配删除
  重建格子,未找到静默)+23/4 数量变化
  (series:f64+count:u16 新总数,首个
  匹配改 btCount)+23/6 整理回包(无载荷
  逐页排序重建)+WarehouseStore
  sortFunction(装备 bagType1 在前/其余
  bagType 降序/品质/强化/wItemId 降序)/
  getBagTwoArr 7行x6/getLineXY/
  getHaveGezi(VIP 格数首个匹配行,
  VIP0 无匹配默认 6>VIP1 的 4 怪癖)/
  isCheckOpen 特权子集,config_tables
  扩 WarehouseConfig 扁平对象(本地真实
  config 核 initial4,warehouses vip1-7
  格数 4/8/84/126/168/210/210,
  openprivilege vip1+level1 NPC 仓库,
  openprivilegewith vip4+level1 随身
  仓库,viptips 仅 1-4),codec 发送
  encodeWarehouseListRequest(23/1 空
  载荷,打开窗发进图不自动)/
  encodeWarehouseSave(23/2 series:f64)/
  encodeWarehouseTake(23/3 series:f64)/
  encodeWarehouseTidy(23/6 空载荷),
  会话 requestWarehouseList/Save/Take/
  Tidy(series 有限数校验)/
  setWarehouseTables API 带校验,
  `warehouse_panel` 五页签(页签图
  cangku_tabt1_-5_ 文字未核只透出
  资源名)42 格+锁格/选中详情/特权
  判定+切片 Q 开关(Q 空闲)/
  ?warehouse=1/live 打开拉 23/1+同开
  背包+勾选页签复位(同旧)/格子取出/
  整理/存取勾选开背包单击存入/仓库
  开着背包双击改存入/关窗勾选复位,
  全套测试 293 项(新增 12);零区两份
  fixture 均无 sys23 真实帧,本门为
  合成包验证,node 回放零区 fixture
  254/254 无回归(本机无 headless
  浏览器,未做浏览器验证)。安全:旧
  WarehouseMgr/WarehouseWin/
  WarehouseItemGrid/BagWareHouse
  TipsView 类及背包存入侧代码段 grep
  http/report/navigate/window.open/
  ExternalInterface/location/
  XMLHttpRequest 无命中,无第三方
  上报/跳转,tips 提示窗只透出文案
  不复刻。怪癖:7 页存储 vs 5 页签
  视图 6/7 页不可见、锁格不拦存取、
  格子 itemRed 恒 0 无红点、
  AP_STORAGE_GRID_COUNT 只触发刷新
  不决定格数、VIP 等级未接线可用格
  透出未知;下一步其余未接入系统从
  protocol-registry 挑下一个,sys23
  真实字节待楼主批准零区实测。
- 全局系统完成(2026-12-25):`src/global.mjs`
  sys26 全注册消息 21 对 (26/7 QQ礼包空
  handler 不读+26/8 服务器时间 mini:u32
  formatMiniDateTime 高位掩掉+26/28
  serverID:i32/sectionOpenDay:u16 开服天数+
  26/40 改名空 handler+26/44 附近玩家
  count:u32 剔除队友+26/45 各转人数不清
  旧表残留+26/46 膜拜 result:u32+26/65/87
  排行榜共用 handler type:i16/count:i8
  条目含丢弃 u32/superPL 写死 0/
  OtherPlayerInfos+26/66 沙城+26/78 洗红名
  次数+26/79 改名结果 6 特殊字符+26/80
  激活码结果文案表空串走未知错误/
  codeState 死字段+26/81 大地图开关+26/82
  QQ蓝钻礼包位图+26/83 摇钱树次数+26/85
  累计在线位图+26/86 行会榜 type 丢弃+
  26/93/94/95 假人增删/属性 hp/mp 覆写
  满值随机落点同 id 丢弃)+GlobalStore
  SystemOpen 派生 (dicMenu hierarchy 分桶/
  getSysOpenCfgById 找不到返回末行/
  getSubIdsByMainId +1/getSysOpenById 子序
  不重置/isOpenSytemById openLevel/
  openCircle/openDay/isCheckOpen 全字段)/
  升级经验/官职红点/摇钱树红点/累计在线
  红点/QQ蓝钻红点/弹窗分桶/获取途径/
  消耗缺口 (type2 硬编码 932),config_tables
  扩全局十表 (本地真实 config 核
  SystemOpen 22 行 hierarchy1 六行,
  SystemOpenMain 6 行,LevelUpExp 1000 行,
  OfficeConfig 28 行,PopupConfig 4 行,
  GetItemRouteConfig 62 行无 openParam,
  Moneytree limit zsLevel2,
  OnlineTimeReward type1 七行+type2 一行,
  蓝钻两表真实为空),codec 发送 22 对
  全覆盖 (含 26/4 死发送/26/6 蓝钻上报/
  26/40 改名 series+name/26/61/62 福利卡/
  26/63 激活码/26/64 狂暴/26/67 官职/
  26/72 行会榜 10021/26/73 跨服榜/26/94
  假人查询),会话 API 带 in-game/参数校验
  +11/2 转生成功自动补发 26/45 接线+
  转生面板开服天数/经脉 SystemOpen[8]
  开放判定接线,`global_panel` 分区行
  (汇总/各转/附近/排行/沙城行会假人/
  系统开放/福利红点)+切片 E 开关
  (E 空闲)/?global=1/live 打开拉
  26/45+26/44+26/68 按钮拉膜拜榜/沙城/
  行会榜/累计在线/摇钱树,全套测试 304 项
  (新增 11);零区 fixture 有真实 sys26 帧
  26/8/28 (尾随字节旧不读透出)+26/78
  恰好读完+26/31 未注册计数忽略,node
  回放零区 fixture 254/254 无回归 (本机无
  headless 浏览器,未做浏览器验证)。安全:
  旧 edHC 三处第三方 HTTP 不复刻——
  qqHallTextFiltering 带 openID/openkey/
  聊天原文,yyHallTextFiltering 带 msg 原文,
  guildReport37 拼串后逗号运算符丢弃只
  GET 裸址 (旧 bug);改名成功 roleInfoUrl/
  ReportingFunction 上报与 QQ 蓝钻
  window.openBlueFunction 平台跳转亦不
  复刻,改名/聊天只发游戏包。怪癖:87 与
  65 共用 handler、26/45 残留、26/94 随机
  落点、SystemOpen 三处查找怪癖 (见
  global.mjs 头注);下一步其余未接入系统
  13/15/17/19/20/24/27/32/33/34/35 从
  protocol-registry 挑下一个,sys26 其余
  消息真实字节待楼主批准零区实测。
- 副本系统完成(2026-12-25):`src/fuben.mjs`
  sys20 全注册消息 2 对 (20/4 剩余时间
  seconds:i32 转 timeRemaining 截止时刻
  1000*seconds+now,负数照设不钳制+
  20/5 波次 curWave/allWave/
  surplusMonNum:i8 有符号溢出照实)+
  FubenStore (fubenID 初值 null 同旧
  未初始化/setFubenID 变化清
  timeRemaining 不清波次残留/倒计时
  可见条件 fubenID>0&&e>0 同
  updateFbTime/getAACamp warType/
  onHook+delayOnHook),0/13 切图
  fubenID 接线 (变化清 activity
  currentActId 同旧 setter,回放/live
  共用),config_tables 扩副本四表
  (StaticFubens/FubenType1/2/3Conf,
  本地真实 config 核 26 行 fbid0-25,
  fbConfType1/2 与类型表键全等,
  type4 十行无类型表,Type3 fbId22
  孤行,warType 仅 6/21,onHook16 行),
  codec 发送 20/1 (仅旧 DebugView
  语义未定性)/20/2 退出副本/20/3
  胜利结算退出前发 (语义未命名),
  会话 requestFuben1/exitFuben/
  requestFubenWin 带 i32 校验缺省
  当前 fubenID/setFubenTables,
  `fuben_panel` 当前副本倒计时/波次/
  全副本配置行+选中详情+切片 7 开关
  (字母键全占用,7 空闲)/?fuben=1/
  live 打开不拉包同旧 FuBenView/
  按钮退出确认/胜利结算+退出/选中
  发 20/1,全套测试 315 项(新增 11);
  零区两份 fixture 均无 sys20 真实帧,
  本门为合成包验证,node 回放零区
  fixture 254/254 无回归 (fubenID
  由真实 0/13 帧置 0,本机无 headless
  浏览器,未做浏览器验证)。安全:旧
  FuBenMgr/FuBenView/FuBenRankView/
  Fuben*View/StaticFubens/
  FubenType*Conf/FightResultWin/
  DebugView/GameMapInfo 类 grep
  http/report/navigate/window.open/
  ExternalInterface/location/
  XMLHttpRequest 无命中,无第三方
  上报/跳转。怪癖:离开副本波次
  残留、20/1 未定性、20/3 未命名、
  FubenType*Conf 与 fbname 等旧
  客户端无消费点只透出;下一步其余
  未接入系统 13/15/17/19/24/27/32/
  33/34/35 从 protocol-registry 挑
  下一个,sys20 真实字节待楼主批准
  零区实测。
- 地面掉落系统完成(2026-12-25):`src/drop.mjs`
  sys15 全注册消息 (15/10 出生 packId:u32+
  packetId:u16(65534金币/65535元宝哨兵)+
  nX/nY:u16+pickDelaySec:u32 保护期转
  timeRemaining 截止时刻+isBest:i8[极]+
  amount:u16 货币图标档 getCoinIcon/
  getYBIcon,物品分支旧不用未定性+
  15/11 消失 packId:u32+15/12 本人拾取
  名单 count:i8+packId:u32[] push _pickUp
  不删掉落+15/13 宠物拾取名单同构读包前
  payPickUpMc 动画标记)+DropStore
  (packId 表/格索引/名单飞入消费顺序:
  名单先到 15/11 destroy 才飞入背包,
  先到名单残留/同 packId 重复出生覆盖
  格重复 push/切图 dCGQ destroy 全部
  消费名单名单不清/手动拾取首个保护期
  Tips44 拦截不看其余+背包满继续全满
  Tips72+getBagTypeItemNum 非0页签预留
  10格+StdItems 无行 free 跨轮残留/
  自动全捡与选中过滤 isSelected1+
  65533 bestSelected/宠物方格范围
  petChickDrop 升序黑名单),掉落物独立
  packId 非 sys0 实体,config_tables
  itemView 扩 packageType/dropEffect
  (本地真实 config 核 StdItems 1379 行
  packageType0:15/1:745/2:619,
  showQuality 缺省663,dropEffect 非零
  631,哨兵不在表内),codec 发送 15/9
  本人拾取/15/10 宠物拾取同构 count:i8+
  packIds (同号下行 15/10 出生布局
  不同),会话 pickupDrops/petPickupDrops
  (空不发同旧,>255 拒绝不截断)/
  manualPickup 脚下判定发单件/
  setDropTables,0/13 切图清掉落接线,
  `drop_panel` 掉落行/保护期/待飞入
  名单+切片 8 开关(7 已给副本)/
  ?drop=1/live 打开不拉包同旧无面板
  推送/按钮拾取选中/脚下拾取,全套
  测试 326 项(新增 11);零区两份
  fixture 均无 sys15 真实帧,本门为
  合成包验证,node 回放零区 fixture
  254/254 无回归(本机无 headless
  浏览器,未做浏览器验证)。安全:旧
  hADk/DropEntity/NWRFmB/qTVCL/
  PlayerRole/ZAJw 类 grep http/report/
  navigate/window.open/ExternalInterface/
  location/XMLHttpRequest 无命中,无
  第三方上报/跳转。怪癖:amount 物品
  语义未定性、名单残留误飞、自动
  选中分支已删实体旧抛错本层跳过
  计数、设置过滤 sys17 未接入由
  调用方注入;下一步其余未接入系统
  13/17/19/24/27/32/33/34/35 从
  protocol-registry 挑下一个,sys15
  真实字节待楼主批准零区实测。
- 私人交易系统完成(2026-12-25):
  `src/private_deals.mjs` sys13
  全注册消息 1-10 (13/1 邀请
  id:u32+name 上限3条满表丢弃
  含同id重邀/30秒过期只查首条
  怪癖+13/2 结果串只读丢弃关
  同意窗+13/3 开窗对方id/名/
  等级/转生重置双方5格货币
  跨服 Tips163 拦截透出+13/4
  自己格 bool头 type1放
  pos+userItem/type2清+13/5
  对方格无bool头+13/6/7 自己/
  对方货币 bool+type:i8
  (1金币/4元宝)+num:i32+
  13/8 isLock/isOtherLock+
  13/9/10 空handler关窗语义
  区别未定性只透出msg)
  +PrivateDealsStore 邀请表/
  双方格货币锁定/close清
  isLock/isDeals不清
  isOtherLock怪癖/canPutItem
  拖入判定同BagView (未交易
  Tips31/已锁定Tips42/topLine
  分支 Jiaodemand转生或VIP/
  空topLine denyDeal Tips43,
  与rule2文案口径差异标注),
  config_tables 扩 taxconfig
  扁平视图+itemView denyDeal
  (本地真实 config 核 242表
  Jiaodemand=[3,3]/tax=3/
  StdItems1379 denyDeal558),
  codec 发送 13/1发起/13/2回复/
  13/3放取/13/4货币/13/5锁定/
  13/6取消/13/7确认全覆盖,
  会话 inviteTrade/replyTrade/
  replyFirstTradeInvite/
  putTradeItem/takeTradeItem/
  setTradeMoney/lockTrade/
  confirmTrade/cancelTrade
  前置同旧视图返回false不发+
  参数域校验/13/9/10关窗
  自动回发13/6同旧close(),
  `private_deals_panel` 邀请行/
  双方格货币锁定+切片 9 开关
  (8已给掉落)/?deals=1/live
  打开不拉包同旧推送开窗/
  按钮发起同意拒绝锁定确认
  取消货币输入,全套测试 337
  项(新增 11);零区两份
  fixture 均无 sys13 真实帧,
  本门为合成包验证,node 回放
  零区 fixture 254/254 无回归
  (本机无 headless 浏览器,未做
  浏览器验证)。安全:旧
  XZAqnu/PrivateDealsWin/
  IsAgreeTransView/
  PrivateDealsRuleIcon 类 grep
  http/report/navigate/
  window.open/ExternalInterface/
  location/XMLHttpRequest 无
  命中,无第三方上报/跳转。
  怪癖:13/2串语义/13/9 vs 10
  区别未定性、邀请过期只查
  首条、关窗回发13/6、货币
  负数旧不拦本层拒绝;下一步
  其余未接入系统
  17/19/24/27/32/33/34/35 从
  protocol-registry 挑下一个,
  sys13 真实字节待楼主批准
  零区实测。
- 设置系统完成(2026-12-25):
  `src/setting.mjs` sys17
  全注册消息 1,2,3,4,5,7,11,12
  (17/1|11 快捷键全量先清
  count:i32+KeyUiData
  type:i8/pos:i32/id:i32+
  17/2 桌面合并新技能落空位
  推送候选透出/手机整包不读,
  17/12 反之仅手机合并空位
  条件丢弃无推送,17/5 下行
  合并无平台门+17/3 全量
  七组顺序 Basic i32位图13key/
  System i16位图11key 派生
  帧率60/30/10/缩放1/1.25/1.5/
  摇杆/音效只透出不改渲染,
  低转生自动改scale透出
  autoScaleFix 会话补发3×17/4
  缺转生上下文不发/Drugs
  位图bit1-7映射key100-106
  Per/Blood皆0置Per+5×i8+
  10×i32 TIME钳300/Protection
  4×i32+i16状态/AI位图14+
  4×i8/Recycle 4×i32位数组
  optionid-1取位/Items
  count:i8+位数组 All_Pick/
  All_Mark+每行双位sel1/sel2
  双键同对象 Pick/Mark汇总
  回调怪癖复刻 哨兵65533/
  65534/65535货币名语言键
  只透出 配置缺失整组不写
  +initSeting派生透出+17/4
  单组重读 Recycle=7无分支
  不读余下怪癖+17/7空handler)
  +SettingStore keyInfo/
  setUpInfo/itemList/乐观
  开关映射(药品位号/物品位/
  回收optionid),config_tables
  扩 ItemSettingConfig/
  RecyclingSettingConfig 两表
  视图缺表null与空表区分
  (本地真实config核242表
  物品724行idx1-724哨兵
  idx1=65534/idx2=65533,
  回收4组60行optionid1-61
  缺21),codec发送17/1|11拉
  快捷键/17/2|12设/17/3|13清/
  17/4开关/17/5数值group旧
  丢弃不发字节同旧/17/6恢复
  本页默认页签号与分组号不
  一致/17/7全选, 会话
  requestShortcutKeys/
  setShortcutKey/
  clearShortcutKey按isMobile
  分包/setSettingSwitch/
  setSettingValue/
  resetSettingPage/
  setItemSelectAll乐观先写
  再发+参数域校验,
  `setting_panel`七组开关/
  数值行+快捷键位+物品拾取
  标记汇总+切片0开关(7/8/9
  已给副本/掉落/交易)/?setting=1/
  live打开不拉包进图自动拉
  快捷键同旧初始化/开关行
  点击发17/4/恢复默认17/6/
  全选17/7,全套测试351项
  (新增14);零区fixture有
  真实17/3全量一帧恰好读完
  (基础0x1fd7/系统0x224/
  药品Per强制1时间钳300/
  物品63个i32,真实配置下
  724行拾取724标记213),
  combat fixture无sys17,
  其余消息合成包验证,node
  回放零区fixture254/254
  无回归(本机无headless
  浏览器,未做浏览器验证)。
  安全:旧XwoNAr/SetUp*类
  grep http/report/navigate/
  window.open/External
  Interface/XMLHttpRequest
  无命中,无第三方上报/跳转。
  怪癖:17/7语义未定性、
  17/4 Recycle无分支、
  send_17_5丢group、重置
  页签号不一致、System
  bit10无key;下一步其余未
  接入系统19/24/27/32/33/
  34/35从protocol-registry
  挑下一个,sys17其余真实
  字节待楼主批准零区实测。
- 锻造系统完成(2026-12-25):
  `src/forge.mjs` sys19 全注册
  消息1-8(19/1合成空通知不读
  字节/19/2奖励count+RewardData
  历史只记已知物品上限200/
  19/3概率档i8<=0旧返回
  undefined/19/4洗炼errcode+
  goodId:u64+replace在两属性
  串前/19/5替换errcode>0不读
  余下/19/6回收结果errcode7
  静默/19/7回收全量cd秒num
  -1隐藏/19/8升星0成功4失败
  1/2/3弹文案键)+ForgeStore
  折叠与派生(合成菜单sort/
  子菜单gameMode1+id4只留
  index1/3/合成Eid分mode排除
  801-807等怪癖/材料红点
  ownedCount+checkOpen注入
  未知null/回收列表cd=0行
  隐藏怪癖/sortEquip洗炼升星
  排序),`config_tables`扩锻造
  十一表+BagRemainConfig
  (本地真实config核242表:
  MergeTotal8/MergeConfig33/
  ItemMerge279行Eid1-807/
  ForgeConfig3档/YBrecover9/
  Refiningmaterials223/
  RefiningReplace6/Refining
  Base15/Upstar391件x13星/
  UpstarPrice2,ForgeBase
  锻造等级999材料263单次10
  十次100),codec发送19/1
  Eid:u16+times/19/2 times/
  19/3空/19/4 tab+series:f64
  (ItemSeries只写createTime,
  非registry摘要writeByte)+
  seletePos锁定位图/19/5
  tab+series/19/6 id:i32/
  19/7空/19/8 series+selete
  Pos,会话requestForgeMerge/
  Forge/Probability/Refining/
  RefiningReplace/Recycle/
  RecycleList/UpStar+参数域
  校验(ownedCount只算背包
  type0,货币余额未接null),
  `forge_panel`合成菜单/合成
  行/奖励历史/回收/洗炼升星
  装备行+切片-开关(字母与
  0/7/8/9全占用)/?forge=1/
  live打开拉19/3+19/7同旧
  ForgeView/ForgeRecycleView/
  行按钮发19/1/2/4/5/6/8,
  全套测试365项(新增14);
  零区两份fixture均无sys19
  帧,合成包验证,node回放
  零区fixture254/254无回归
  (本机无headless浏览器,未做
  浏览器验证)。安全:旧
  ForgeMgr/Forge*/Synthesis*/
  RefiningData/UpstarData类
  grep http/report/navigate/
  window.open/External
  Interface/location/
  XMLHttpRequest无命中,无
  第三方上报/跳转。怪癖:
  19/1不分成功失败、19/3
  <=0档、19/6 err7静默、
  19/8文案键未核、gameMode
  来源未知;下一步其余未接入
  24/27/32/33/34/35从
  protocol-registry挑下一个,
  sys19真实字节待楼主批准
  零区实测。
- 交易行系统完成(2026-12-25):
  `src/trade_line.mjs` sys27
  全注册消息1/2/3/4/6/7/8/9
  (27/1购买列表首u32旧读后
  丢弃+count+TradeLineData
  =userItem全字段+index:u64+
  itemTime剩余秒+itemPrice+
  itemState,按StdItems.trade
  分桶入桶0与桶[trade]共享
  对象价降序,无行/trade假值
  丢弃,idx到达序过滤留空洞/
  27/2在售与27/8领取列表
  idx旧不赋值恒0怪癖,27/8
  getMoney累加itemState==3
  价格/27/3/4/6/7结果i8
  0成功弹Tips34/36/38/40
  非0弹35/37/39/41文案键
  透出/27/9领取红点byte),
  TradeLineStore折叠与派生
  (getBuyTabList整数键升序/
  setInfoIndex浅拷贝重编idx/
  价格时间排序/名称排序旧读
  itemID无此字段恒undefined
  怪癖照实/canBuy额度判定/
  canSell前置顺序/价格失焦
  钳制<=min取min),`config_
  tables`扩TradeLineConfig+
  editionConf+taxconfig补
  sellTitleDesc+itemView扩
  trade/suggVocation(本地
  真实config核242表:
  TradeLineConfig7行id0-6
  全部/装备/装备凭证/特殊
  道具/成长材料/消耗品/
  神装,taxconfig cost1000
  tax3价格10-999999上架
  24小时,editionConf
  Button0,StdItems1379行
  trade分布1:638/6:108/
  4:54/3:47/2:22/5:6共875
  件可交易),codec发送27/1
  空/27/2空/27/3 index:u64+
  btCount:i32+price:u32/
  27/4 series:f64(ItemSeries
  只写createTime)+price:u32/
  27/6与27/7 type:i8(1单件
  2全部)+index:u64/27/8空,
  会话requestTradeBuyList/
  SellingList/Buy/Sell/Unsell/
  Receive/ReceiveList+参数域
  校验(index u64域),
  `trade_line_panel`分类页签/
  购买/在售/领取/上架候选行
  +切片=开关(-已给锻造)/
  ?trade=1/live打开拉27/1同
  旧TradeLineWin默认购买页签/
  行按钮发27/3/4/6/7,全套
  测试376项(新增11);零区
  fixture有真实27/9一帧
  (payload0无红点)恰好读完,
  战斗fixture无sys27,其余
  消息合成包验证,node回放
  零区fixture254/254无回归
  (本机无headless浏览器,未做
  浏览器验证)。安全:旧
  TradeLineMgr/Data/Config/
  Win/TabView/Buy*/SellView/
  IsSelling*/Receive*/RuleIcon
  类grep http/report/navigate/
  window.open/External
  Interface/location/
  XMLHttpRequest无命中,无
  第三方上报/跳转。怪癖/
  未定性:27/1首u32语义、
  itemState1/2语义、result
  非0区别与Tips文案、
  equipScore未接入itemScore
  null、交易额度来源、跨服
  specialId判定上下文;下一步
  其余未接入24/32/33/34/35
  从protocol-registry挑下一
  个,sys27其余真实字节待
  楼主批准零区实测。
- 宠物设置系统完成(2026-12-25):
  `src/pet_setting.mjs`
  sys34+35 全注册消息
  (34/1 宠物数量 petNum:i8/
  35/1 圣宠全量 wipe+
  count:i32+count×{id:u16,
  type:u16,timeRaw:i32}
  以 type 为键 time 经
  DateUtils.formatMini
  DateTime 转毫秒高位掩
  0x7fffffff/35/2 与 35/4
  单条 upsert 布局逐字相同
  语义区别未命名/35/3 首
  u16 id 读后丢弃按第二
  字段 type 删除),
  PetSettingStore 折叠与
  派生 (攻休切换 1==state?
  2:1 文案休息中/攻击中/
  updatePet petNum>0 显示
  PETSTATE 属性126 取值
  本地<=0 自动发 34/1(2)
  怪癖+手机版道士变体/
  召唤守卫 petNum>0 弹
  只能召唤一只宠物/圣宠
  激活 time>serverTime
  剩余秒/展示按钮 id==
  AP_PICKUPPET 属性75 判
  定展 示/不展示/拾取展示
  查 lootPetConfig icon+
  距离/PetSettingTwoMgr
  .petNum 死字段恒0/
  OtherRolePetView 拉自己
  35/1 却查他人 peiInfo
  [代表行 id] 怪癖),
  `config_tables` 扩
  lootPetConfig (本地真实
  config 核 242 表: 4 类
  type1-4 多角虫/雪狼/
  大眼鹰/小火灵每类 5 行
  id 步长4 同类仅 id 与
  PetTime 不同, 代表行取
  最小 id 同旧 objectTo
  Array[0]), codec 发送
  34/1 state:i8/34/2 空
  召回跟随/34/3 空死发送
  无调用点/35/1 空拉列表/
  35/2 id:u32 展示切换
  (不展示发 0), 会话
  requestPetState/
  togglePetState/
  requestPetFollow/
  requestPet34_3/
  requestPetList/
  requestPetGoOut+参数域
  校验, `pet_setting_panel`
  宠物组/圣宠行+切片 [
  开关 (= 已给交易行,
  字母数字全占用)/?pet=1/
  live 打开拉 35/1 同旧
  RolePetView/行按钮发
  34/1/34/2/35/2, 全套
  测试388项(新增12);零区
  fixture 有真实 34/1 一帧
  (payload 0 无宠物)恰好
  读完, 战斗 fixture 无
  sys34/35, sys35 消息
  合成包验证, node 回放
  零区 fixture254/254无
  回归 (本机无 headless
  浏览器, 未做浏览器
  验证)。安全:旧
  PetSettingMgr/PetSetting
  TwoMgr/RolePetView/
  OtherRolePetView/
  RolePetItem 与宠物按钮
  调用点 grep http/report/
  navigate/window.open/
  ExternalInterface/
  location/XMLHttpRequest
  无命中, 无第三方上报/
  跳转。怪癖/未定性:
  34/3 语义、35/2 与 35/4
  区别、petNum 负值/大于1
  含义、PETSTATE 1/2 外
  取值、圣宠 attr 属性名
  未接入;下一步其余未接入
  24/32/33 从 protocol-
  registry 挑下一个,
  sys35 真实字节待楼主
  批准零区实测。
- PK/跨服系统完成(2026-12-25):
  `src/pk.mjs` sys24 (PkMgr
  无字段无下行注册, 只有
  发送 24/3 mode:i8; 模式
  1和平/2组队/3行会/4敌对/
  5全体可选, 6阵营仅图标
  展示不可选; 当前模式回读
  属性 AP_PK_MODE=45,
  Alt+H 循环 1-5 且 5->1、
  6/0/未知->1 永不循环到6,
  模式1点人/自动PK弹
  当前为和平攻击模式拦截)
  + `src/kuafu.mjs` sys33
  (KFManager 注册 33/1
  post_g_33_1: result:i8
  非0关 KFView 弹跨服服务
  器连接失败！不读后续,
  0 读 host:string/
  serverId:u32/kfRoleId:u32/
  port:u32; 发送 33/1 空
  载荷, 旧开 KFView 前往
  跨服... 延迟2-4s 写
  originalRoleId 再发,
  调用点活动 sKuaFu 成功
  自动发/聊天 @#@kf 隐藏
  指令; KFLogin 连接计划
  派生 host 带端口覆盖
  port、originalSrvid=
  serverId 同值怪癖、wss
  拼 host:port 双端口怪癖,
  本层只透出 needsCross
  Connect 不自动连跨服;
  回本服旧 reLogin 不发
  sys33), codec 发送
  24/3 mode:i8/33/1 空
  (encodeCrossApply 既有),
  会话 requestPkMode/
  cyclePkMode/request
  KuafuApply+参数域校验,
  `pk_kuafu_panel` 合并
  面板+切片 ] 开关
  ([ 已给宠物, 字母数字
  全占用)/?pk=1/live 打开
  不拉包同旧/行按钮发
  24/3/33/1, 全套测试
  398项(新增10);零区
  fixture 有真实未注册
  下行 24/3 两帧(payload
  0 后 1, 旧 PkMgr 未注册
  丢弃, 本层原样折叠透出
  不猜语义)恰好读完,
  战斗 fixture 无 sys24/33,
  sys33 合成包验证, node
  回放零区 fixture254/254
  无回归 (本机无 headless
  浏览器, 未做浏览器
  验证)。安全:旧 PkMgr/
  KFManager/KFView/Phone
  AtkModelView/KuaFuQuit
  RuleIcon/MainButton3/
  MainBottomView grep
  http/report/navigate/
  window.open/External
  Interface/location/XML
  HttpRequest 无命中;
  ubnV 通用层 reporting
  上报与 ChatMgr/BagGold
  把 originalRoleId 拼进
  HTTP 上报不复刻, host
  服务端下发只透出不连接。
  怪癖/未定性:下行 24/3
  语义、模式6如何进入、
  33/1 result 非0 各值
  区别、host 实际格式;
  下一步只剩 sys32
  platform4366, sys33
  真实字节待楼主批准
  跨服实测。
- 平台福利系统完成(2026-12-25):
  `src/platform4366.mjs` sys32
  (FuLi4366Mgr 注册27下行/
  46发送, 最后一门): 32/1
  4366礼包(三i8+loginDay
  Num:i16+isLoginGift:u32
  位图+isMicro)/32/2 QQ
  (两i8+isLevelGift:u32)/
  32/3 360三i8/32/4 7game
  isWxGift/32/5鲁大师16
  字段(9i8+4u32位图+2i8+
  u32)/32/15 37(micro+
  丢弃字节+indulge+level/
  day i32位图)+16-20结果
  更新(flag==1才置位)/
  32/24搜狗+25-29更新/
  32/35酷25(u32+3i8+u32+
  i8); 共用38/40/42/44/
  46/48/51/56/61 按pfId
  选10渠道Info布局读
  (起点/爱奇艺/妖豆/贪玩/
  Game2/2144/快玩/顺网
  f64登录天数/迅玩3u32,
  飞火空read不读, 未知pf
  整包不读同旧, msg与pf
  不一致标mismatch); 红点
  派生4366/QQ/360。codec
  46发送布局表+通用编码
  (32/15三参写四i32中间
  恒0, 36/56/61第二参默认
  0, 42/45死发送透出),
  会话requestPlatform4366
  参数域校验/setPlatform
  4366/requestPlatform4366
  Query按pf查, `platform
  4366_panel`合并面板+切片
  反斜杠开关(字母数字符号
  全占用)/?platform=1/live
  打开按pf查(未知查32/1同
  4366窗口), 回放sys32
  同步折叠。全套测试410项
  (新增12); 两份fixture均
  无sys32真实帧, 合成包
  验证, node回放零区
  fixture254/254无回归
  (本机无headless浏览器,
  未做浏览器验证)。安全:
  渠道福利重灾区只透出不
  复刻--getActorInfo HTTP
  GET getActorInfoUrl+uid
  (死代码含uid外发), 微端
  下载MicroDownFunction等
  +FzTZ.reporting下载上报,
  BindPhone/ActorInfo/
  IdCard/queryBindPhone
  (起点把post_update
  PlatformFuli交渠道JS回调)
  /open37Vip/openLDSVip/
  openSuperVip等window.*
  渠道函数, window.open
  外链(37 select.php带
  user_name/客服webUrl/
  QQ群kfQQGroupUrl/酷25
  下载), window.userInfo/
  loginWay渠道注入字段
  本层显式传参。怪癖/未
  定性:32/5与32/12两查询
  对应、42/45/51无调用点
  语义、共用回包真实字节、
  各渠道loginWay取值。
  至此protocol-registry
  全部系统接入完毕, 下一
  步楼主批准后零区真实
  连接渲染实测。
- 零区 live 连接实测完成（2026-12-25 晚，楼主批准，只连零区 9001、未连正式区/cross、未改配置未重启、只读查询+石墓一层打怪）：两路验证。①服务器内 node 无头会话（`engine/tools/live_verify.mjs`，token 只在服务器内导出使用、用完已删）：登录→选角→进图（石墓一层 D711）成功，逐系统只读查询全部发出无失败，共 526 帧/89 种 sys/msg、解码错误 0；移动小圈乐观更新无纠正（另一轮 2 步被拒 0/8 纠正正常）、普攻 5/6 锁定自动攻击 2 杀、技能 5/2 施法成功（技能表靠新增 `requestSkills` 5/1 拉取——进图不下发技能，此前 live 缺口已补，切片 live 进图自动拉）。关键真实帧恰好读完：8/2 背包、7/3 装备、7/5 查看自己、25/1 活动、25/2 详情、26/65 排行、49/1 Boss、50/1 邮件、6/1 任务、10/1–10/24 行会、41/3、41/9、54/1、51/1、58/1、31/1、35/1、17/1、17/3 设置、19/7、27/1/27/2/27/8、28/1、28/3、29/1、11/1、12/1、15/10 掉落、0/26 普攻、0/24 ack、0/35 死亡、5/1 技能、5/2、5/7、4/1、4/4。未注册下发 10 帧容忍忽略（0/37、0/40、0/41、0/52、0/75、26/31、52/1）；9/1 定长零填充、16/9、26/8、26/28、26/45、26/83、28/11 服务端附加尾字段（旧客户端同样只读部分）非错位；255/2 尾部可变（偶发附加段，解码容忍、登录不受影响，原因未定性）。无回包：仓库 23/1 两次无 sys23 帧（疑需 NPC 上下文/VIP 条件，服务端静默）、平台福利四渠道（pf4366/hu37/qq/pf360）查询无 sys32 帧（本部署非渠道服，预期）；祝福/副本/私人交易/PK 为推送或动作型本轮未触发，跨服 sys33 未连 cross（须单独批准）；5/5 CD、0/18 施法广播未出现（与此前结论一致）。②本机 headless Chrome 真渲染（SSH 隧道转零区网关、token 经页面密码框注入不进 URL/日志）：地图瓦片、自己与野猪实体、名牌血条、HUD 血蓝经验条、技能栏、聊天系统消息、背包与角色面板均真实渲染，F 锁怪打死红野猪（目标血 0/400、经验上涨）。实测抓到并修复两个真 bug：浏览器传输层默认定时器未绑定致 Illegal invocation（Node 不报错，新增模拟浏览器严格性回归测试）；图标图集 `url("...")` 双引号截断 `style="..."` 属性致背包/装备/技能图标全空白（改单引号，修复后药水与王者套装图标像素确认显示）。全套测试 411/411。截图留 goal hidden_files（不入公开仓）；测后零区/正式区/cross 连接数均为 0，服务器临时文件与 token 已删。
- 未注册下行定性接入（2026-12-25 23:19 轮）：零区 live 实测 10 帧未注册下发逐个核旧客户端——0/40、0/41、0/75 旧 Nzfh 有 handler 但引擎此前未接，已按旧读法接入 EntityStore：0/40 g_0_40 改名（recog:u64+name:string，实体不存在旧不读 name、本层读完 applied=false，落 ACTOR_NAME）；0/41 post_g_0_41 区域状态（name:string+count:u8+values:i32[count]，怪癖旧 GameMap.setAreaState 只存 areaName、values 读完丢弃，本层 values 透出不参与判定，安全区位走 PROP_AREASTATE1/2 属性）；0/75 post_0_75 微端领取状态（value:i8→microReceive，默认 -1、==1 已领取，只存状态不复刻微端下载/上报）。0/37、0/52（Nzfh 注册表无此二 msg）、26/31（edHC 注册表 sys26 无 31）、52/1（jDIWJt 无 sys52、无 sysId=52 类、无注册无发送点）旧客户端确无 handler，照 pk 24/3 口径原样透出计数+末帧字节不猜语义（0/37·0/52 折叠 EntityStore.unknownDownlinks、26/31 折叠 GlobalStore.unknown31、52/1 新建 `src/unknown_downlink.mjs` UnknownDownlinkStore 并接会话派发）。安全：三 handler 无第三方上报/外链，0/75 关联的微端下载流程不复刻。验证：新增 6 项全套测试 417/417；零区 fixture 含 7 条真实帧（0/37×3、0/40×2、0/41、0/52、0/75、26/31、52/1）回放全部恰好读完、unknownCount 归零、decodeErrors 0（0/41 实测 areaName 空串 values=[0,0]、0/75 实测 0），合成包补布局边界（count=0/>4、实体不存在、空 payload）。本轮未再 live 复连（fixture 真实字节已覆盖 7 条）。未定性：0/37（12 字节）、0/52（1 字节）、26/31（4 零字节）、52/1（4 字节）语义；仓库 23/1 与平台福利无回包、255/2 尾部可变仍待后续。下一步：真实游玩打磨（移动/战斗手感、面板像素）与资源分发等待楼主拍板项。
- 255/2 尾随字节透出（2026-12-26 00:19 轮）：对照旧 main.min.js g_255_2 复核——读完 SimplePlayerInfo 即止、尾部确实未读，与引擎读法一致；零区 fixture 尾随 6B 为 [00 02 01 00 01 00]。decodeRoleList 新增 tail 原样透出（任意长度不影响角色解码、count=0 同样透出），会话存 roleListTail 并随 role-list 事件发出，frameStats 255/2 maxRemaining 由 6 归 0（尾随不再冒充未读剩余），live_verify 脱敏转储新增 tail 字段供下次零区复连比对长度/内容是否恒定；语义仍未定性、不猜。验证：新增 1 项全套测试 418/418，fixture 真实帧 tail 精确断言。本轮未 live 复连（无新真实字节需求，待下轮复连时顺带核 tail 与仓库 23/1 无回包）。下一步：零区复连核 tail 恒定性+仓库上下文，或真实游玩打磨（移动/战斗手感、面板像素）；资源分发/1:1 复刻还是砍系统/UI 双套等楼主拍板项不擅自决定。
- 零区复连探针（2026-12-26 01:19 轮，只连零区 9001、连前连接表为空防顶号、token 服务器内导出用完删临时目录、只读无移动无战斗）：新增 `engine/tools/live_probe.mjs`（ROUNDS/ENTER 可调、长 tail 只报长度与前 64B 防带出名字段）。五轮登录 255/2 tail 两形态间歇出现——6B `[00 02 01 00 01 00]`（同 fixture）与 293B（同 6B 前缀 + 287B 重复记录段，含两处字符串字段、两次出现头部字节一致）；旧客户端读完角色即止、引擎 tail 原样透出，两种形态角色解码均正常（roles=1），语义仍未定性不猜。进图一轮（D711、579 帧、decodeErrors 0、unknownCount 0）仓库 23/1 长等 6 秒仍无 sys23 回包（累计三次静默）；自身 level 109、AP_STORAGE_GRID_COUNT=84（恰为 WarehouseConfig vip3 格数）、AP_ACTOR_VIP_GRADE=0——随身仓库特权（openprivilegewith vip4）不满足、疑须 NPC 上下文或随身特权才回包，非解码问题（推断，未证）。全套测试 418/418。下一步：真实游玩打磨（移动/战斗手感、面板像素）；资源分发/1:1 复刻还是砍系统/UI 双套等楼主拍板项不擅自决定。
- 移动插值+步频对齐旧客户端（2026-12-26 02:19 轮，真实游玩打磨第一步）：核旧 main.min.js StandardActionsTime 与 CharRole.moveTo/advanceTime——SAM_WALK_TIME=SAM_RUN_TIME=750ms（走1格/跑2格同750ms），vec=(目标像素-当前渲染像素)/750 逐帧线性推进、到时吸附终点，中途新 moveTo 从当前渲染位置重算，传送/纠正 setXY 吸附；自己移动经动作队列、下一动作须等 m_dwNextActionTime。引擎此前实体逐格瞬移、自己步频节流 240/320ms（无旧证据），本轮改：`entity_view.mjs` 新增 STANDARD_ACTION_TIME_MS/MOVE_TIME_MS 与 createMoveMotion/motionMoveTo/motionAdvance/motionSetXY 纯逻辑，切片渲染位置/zIndex/相机改跟插值位置，格差>2（传送/纠正/切图）吸附不滑，自己发步节流与走/跑动作时长改 750ms。偏离标注：旧非自己实体消息排队超750ms correct() 吸附因事件无入队时间戳未复刻。新增 `tools/live_move_probe.mjs`（零区750ms步频移动探针）本轮未运行，750ms 步频 live 无纠正包待下轮零区实测。验证：新增2项全套测试 420/420。下一步：零区实测移动手感，或战斗动作时长（普攻900/施法1000/受击750）对齐与面板像素；资源分发/1:1复刻还是砍系统/UI双套等楼主拍板项不擅自决定。
- 移动步频零区实测+占用预检（2026-12-26 05:19 轮，只连零区 9001、连前连接表为空、token 服务器内导出用完删、只移动）：`live_move_probe` 首跑 750ms 步频向东跑 3 步+向西走 2 步全部 ack 成功无纠正，750ms 步频成立；随后向西跑 2 步被拒（0/24 flag=false + 0/8 纠正）。探针加路径周边实体记录复跑定性：角色被两只野猪夹在中间（东西相邻格均被占），走/跑入怪所在格含跑的中间格服务器一律拒绝，非步频问题。引擎此前无占用预检、会发包后橡皮筋，本轮 `session.move` 加预检：路径格有活实体不发包只转方向返回 null，死实体不挡；地图墙体碰撞会话层无地图数据仍靠服务器纠正（待地图碰撞数据接入）。零区复跑验证：7 步全部本地拦截、零 ack 零纠正、decodeErrors 0。测试 420/420（占用断言并入既有会话测试）。服务器旧探针包已清理。下一步：战斗动作时长（普攻900/施法1000/受击750）对齐或面板像素；资源分发/1:1复刻还是砍系统/UI双套等楼主拍板项不擅自决定。
- 战斗动作时长+动作队列对齐旧客户端（2026-12-26 06:19 轮，真实游玩打磨）：核旧 eGgn.setHumanAction/updateTime、CharEffect.getNormhitTime、PropertySet.getAckRate——引擎此前临时动作非移动统一 700ms 且立即覆盖，本轮改旧语义：`entity_view.mjs` 新增 ackRateFor（ACK_RATE raw/10000+1）、actionDurationMs（普攻 900/攻速、施法 1000、skillId==5 怪癖 m_dwNextActionTime=100 绝对值记时长 0、受击人类 750/怪物 1、走跑 750）、castActionCode（SkillConf.action 1=a/2=c/行缺失=a/其余不播）、动作队列 createActionQueue/enqueueAction/advanceActionQueue（FIFO 排队、受击被队首非受击截断、排队超时长丢弃同旧 correct 吸附）；切片 noteEventAction 改入队（怪物/宠物/NPC 受击不播 h，施法按 SkillConf.action 选 a/c），stepEntityViews 按队列取码，自己移动亦入队。偏离标注：移动插值不受队列门控（旧 moveTo 出队才启动）、站立/死亡不入队。验证：新增 2 项全套测试 422/422；本轮未 live 复连（纯渲染时序，待下轮零区浏览器实测看战斗动作）。下一步：零区浏览器战斗手感实测或面板像素；资源分发/1:1 复刻还是砍系统/UI 双套等楼主拍板项不擅自决定。
- 人物多层渲染+套装层（2026-12-26 07:19 轮，真实游玩打磨）：核旧 CharMcOrder（BODY=1/WEAPON=2/HAIR=9/BODYEFF=10/WEAPONEFF=11/SPECIAL=12）与 PropertySet 命名——引擎此前只渲染 body 一层，且 fixture 自己 BODY_SUIT=812 仍错渲染 body009。本轮 `entity_view.mjs` 新增 `layersFor`：套装非 0 改走 `res/bodysuit/body{suit}_{sex}_{dir}{code}` 每动作一文件且武器/头发/特效全不叠（旧 setWeaponFileName/initHair/setBodyEff/setWeaponEff 均以 suit 移除）；无套装叠 weapon{AP_WEAPON:3}/hair{AP_FACE_ID:3}/bodyeff_{ACTOR_FASHION_DISPLAY}（=20 恒移除）/weaponeff{ACTOR_WEAPON_DISPLAY:3}（BlendMode.ADD），body020 叠 special `bodyeff_20_3` 单动作层；切片每层一精灵按 order 叠放、各自 frameRate 推进。WING/SOUL/ZHANLING 来源属性未核未接。验证：新增 1 项全套测试 423/423，合成层文件本地真实资源逐个存在；headless 回放零区 fixture 254/254 播完零报错，自己套装金甲大剑真实渲染（此前为素身）、5 野猪单层纹理齐全，截图留 goal hidden_files 不入仓。本轮未 live 复连（回放真实字节已覆盖 suit=812）。下一步：零区浏览器战斗手感实测（动作队列+多层）或面板像素；资源分发/1:1 复刻还是砍系统/UI 双套等楼主拍板项不擅自决定。
- 图层方向序 FRAME_ODER（2026-12-26 09:19 轮，真实游玩打磨）：上轮多层按 CharMcOrder 数值固定叠放，复核旧 CharEffect.sortEffect 发现实际按 FRAME_ODER[dir] 逐方向重排——dir0/5/6/7 武器+武器特效在身后，dir1/2 身体最下，dir3 身体特效最下（旧表含一空洞元素），dir4 身体特效/武器/武器特效在身体之下、头发最上。本轮 `entity_view.mjs` 新增 FRAME_ORDER 八方向表，`layersFor` 返回自下而上显示序并带 z 下标（order 仍为层 id），切片每帧按 z 重排精灵（转向即换序）。顺带定性 WING/FOUR/MEDAL/HEIR/SOUL/ZHANLING：旧客户端只有枚举（WING/SOUL/ZHANLING 另在 hasDir 名单），全文无添加点，属死层不接，上轮「来源属性未核」就此关闭。验证：多层测试扩 dir0/1/3/4 四方向序断言，全套 423/423，slice/entity_view 语法检查过；本轮未 live 复连（纯叠放序，待零区浏览器战斗实测一并看）。下一步：零区浏览器战斗手感实测（动作队列+多层+方向序）或面板像素；资源分发/1:1 复刻还是砍系统/UI 双套等楼主拍板项不擅自决定。
- EXML 皮肤引擎地基（2026-12-26 10:19 轮，楼主定版方向后 1:1 界面重写第一步：不用自己设计页面、按旧客户端重写）：旧界面布局事实源是 EUI 皮肤文件 `resource/eui_skins/**/*.exml` 共 615 个（此前自写简化面板只验证数据通路，后续逐个换 1:1）。主界面构成核清：MainBottomSkin 设计尺寸 1920x1076（MainBottomView 四边全 0 全屏锚定，Group 95/Image 85/Label 34/Button 18/List 6/ProgressBar 3，66 个 source 名全命中图集）、MainTopLeftSkin 321x152（摇杆/宠物状态，m_yaogan_* 6 图两份 res.json 均无、资源缺失）、MainRightSkin 300x500 占位。本轮新增 `engine/src/exml.mjs`：EXML 解析（状态后缀属性 visible.nStand/source.down、内联 skinName、app: 组件、layout 子元素、实体/注释，坏输入抛错带偏移）、attrFor 状态取值、layoutNode 按 EUI 语义求矩形（left/right/top/bottom/horizontalCenter/verticalCenter/百分比/anchorOffset/left+right 拉伸，未知尺寸标 sizeKnown=false 不冒充）、parseResIndex/resolveSource 把 source 名解析到 default.res.json 图集 subkey（裸名与 `boss_json.boss_hp_1` 图集限定名两种写法）。新增 `engine/tools/check_exml.mjs` 本地全量核对：615/615 皮肤解析成功、9584 节点 78 种标签、res 索引 4398 key 无重名、1094 个 source 名缺失 63（集中 phone 皮肤 m_* 图与零散旧图，桌面主界面 MainBottom 干净）、226 个 skinName 引用全部有对应皮肤文件。验证：新增 9 项全套测试 432/432。本轮未 live 复连（纯本地解析层）。下一步：皮肤渲染层（Image/Label/Button/Group 按矩形+图集帧渲染进切片，MainBottom 先行）与旧界面截图对照核像素；分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定。
- 皮肤渲染层第一步 MainBottom 先行（2026-12-26 11:19 轮，1:1 界面重写）：新增 `engine/src/skin_view.mjs` 纯逻辑——皮肤树按设计尺寸递归展开为绘制清单（节点路径/id/标签、父偏移累加的绝对矩形、visible 状态后缀按当前状态取值、Image source 解析到图集+subkey/缺失标 missing/空串标占位、Label 文本字号颜色原样透出、Button skinName 引用与内联皮肤 up/down/disabled 状态 source、Group/List/ProgressBar 容器透出不猜数据绑定、绑定表达式原样标记不求值、未知尺寸标 sizeKnown=false），含 fitScale/scaleRect 等比缩放与 summarizeDrawList 统计。关键语义：EUI 容器自动测量——Group 无显式尺寸按子内容范围测宽高（MainBottom 底部栏 Group 只有 height+horizontalCenter，靠测量居中；Label 文本尺寸与 skinName 引用皮肤尺寸不估仍标未知），真实皮肤矩形越界由 63 降到 10。`icon_atlas.mjs` 新增 cssLayerRect 矩形分轴折算（cssLayer 改为其方格特例）。切片加 `?skin=mainbottom` 开关（默认关、不动现有 HUD/面板）：加载本地 assetBase 下 MainBottomSkin.exml+default.res.json+5 张图集，把 Image（图集帧背景定位）/Label/Button 内联底图渲染到设计尺寸等比缩放覆盖层，skinName 引用矩形已知时虚线框标注，加载失败状态栏提示不崩页；scale9Grid 九宫格暂整图拉伸近似。新增 `engine/tools/check_skin_view.mjs` 本地真实核对 MainBottomSkin：334 节点、Image 85（source 命中 80/缺失 0/空串占位 5）、sizeKnown=false 158（多为 Label/MainButton3/List 等靠引用皮肤或文本测量定尺寸）、容器自动测量 46、不可见 132、越界 10、Button 18（内联 9）、skinName 引用 41 本步不展开。验证：新增 11 项全套测试 443/443，slice/tools 语法检查过；未做浏览器像素对照（本机 loopback/Chrome 策略挡住 headless 实测，覆盖层渲染代码未经真实浏览器验证），未 live 复连。下一步：浏览器截图与旧界面对照核像素、skinName 引用皮肤递归展开（MainButton3/技能格/血条）、Label 文本测量；分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定。
- skinName 引用皮肤递归展开完成 (2026-12-26 12:19, 1:1 界面重写第三步):
  `buildDrawList` 新增 `skinFor(className)` 选项 (615 皮肤类名全唯一,
  233 个 skinName/itemRendererSkinName 引用仅 MainSkillItemSkin×10、
  ChatPhoneSkin×1 无对应文件, 疑编译进 main.min.js 或资源缺失, 不猜)。
  展开规则同内联皮肤: 宿主矩形为父尺寸、状态切引用皮肤
  currentState ?? 首状态 (up)、路径加 @类名 段; 宿主无显式尺寸取
  引用皮肤设计尺寸作 intrinsic (MainButton3/技能格/血条靠此定尺寸),
  容器自动测量同样吃引用尺寸。无 skinFor 标 unresolved、查不到标
  missing、成环标 cycle、超深 (8) 标 depth, 均不展开不冒充;
  itemRendererSkinName 是 List 项模板不展开。`check_skin_view` 扫
  eui_skins 建类名索引 (615 个) 传入 skinFor, 真实 MainBottomSkin
  核对: 节点 334->573、skinName 引用 46 全部展开 0 缺失 0 成环
  (含 ChatSkin 等嵌套引用)、Image 247 (命中 170/空串占位 65/
  缺失 12 全为引用皮肤 iconDisplay 默认图 icon_haoyou、m_btn_map,
  应为运行时按 configid 换图, 待旧 view 代码核对)、
  sizeKnown=false 225 (多为 Label/List/运行时定尺寸节点)、
  容器自动测量 53、越界 13。新增 2 项测试, 全套 445/445。
  切片覆盖层尚未接 skinFor (浏览器侧需类名->路径索引, 索引文件
  放 assetBase 侧本地生成不入仓, 下一步); 未做浏览器像素对照,
  未 live 复连。下一步: 切片接引用展开+浏览器截图核像素、
  Label 文本测量、iconDisplay 运行时换图规则核 main.min.js。
- 游戏资源约 3GB 不入仓、不塞安装包，微端边玩边下载+本地缓存。

## 文档
- `docs/30-客户端引擎与多端规划.md` 总规划与决策记录
- `docs/30b-引擎实验室-协议考古.md` 协议静态分析
- `docs/30c-引擎实验室-零区抓包验证.md` 零区实测结论

## 安全约定
- 仓库内禁止任何 token/密码/账号凭证；抓包脚本账号走环境变量 `ACCOUNT`，token 只在服务器内使用。
- fixture 已脱敏（token/账号/角色名等长替换）。
- 切片覆盖层接 skinName 引用展开 (2026-12-26 13:19, 1:1 界面重写第四步):
  新增 `src/skin_loader.mjs` (skin-index 解析校验/skinRefsOf 只收
  skinName 含状态变体不收 itemRenderer/loadSkinClosure 传递闭包
  并行拉取, 缺失记 missing、fetch/解析/class 不符记 failed、
  成环 visited 去重, skinFor 直喂 buildDrawList) +
  `tools/make_skin_index.mjs` (扫 eui_skins 生成类名->相对路径
  skin-index.json, 类名重复失败、输出落在仓库内拒绝; 索引与皮肤
  本体只放 assetBase 侧不入公开仓)。切片 `?skin=mainbottom`
  改经索引拉闭包展开, 索引缺失退回未展开并状态栏显形, 已展开
  引用不再画虚线框。真实核对: 索引 615 类名无重复, MainBottom
  闭包 16 皮肤 (MainBtn3/4/5/6/7、bloodBar、skillItem、Chat 等)
  missing/failed 均 0, 节点 573、引用展开 46/46 与 check 工具一致。
  headless Chrome 真渲染截图 (Pixi CDN 本地拦截): 状态栏
  「节点 573 已渲染 104 source缺失 12 sizeKnown=false 225
  引用展开 46/46 (闭包 16 皮肤)」, 底部栏/聊天框/技能钮/血条
  均出图; 右侧按钮 icon 仍空 (iconDisplay 默认图缺失, 运行时按
  configid 换图待核)、标签多为皮肤默认文案 (运行时赋值未接)。
  新增 4 项测试, 全套 449/449; 未 live 复连。下一步:
  iconDisplay 运行时换图核 main.min.js、Label 文本测量、
  scale9Grid 九宫格。
- 主按钮 iconDisplay 运行时换图 (2026-12-26 15:19, 1:1 界面重写
  第五步): 核旧 main.min.js 定性 12 个缺失 source (MainBtn5/6
  默认 m_btn_map x8、MainBtn7 默认 icon_haoyou x4) 非
  PlayFunConfig 换图 -- app.MainBottomView.initUI 硬编码 btns
  数组 16 项 + 条件 4 项 (specialId!=srvid 才 push
  CrossServer/returnServer/privateDeals/tradeLine), open 时逐项
  MainButton3.setButtonInfo(icon, lab, ...) 设
  iconDisplay.source 与 imageLabel.source/visible, 之后才查
  PlayFunConfig[configid] 挂点击/红点 (其 icon 字段属
  RuleIconBase, 如 flyButton 此处 btn_feixiei 而配置 icon 是
  icon_feixie)。新增 `src/main_button_icons.mjs`:
  MAIN_BOTTOM_BUTTON_ICONS 表 (20 项/lab 6 项/条件 4 项) +
  applyMainBottomButtonIcons 给绘制清单换图并按帧尺寸居中重算
  矩形, 宿主/iconDisplay 缺失、条件跳过、图集未命中、
  PlayFunConfig 行缺失均计数显形。切片 `?skin=mainbottom` 接入
  (状态栏主按钮 icon 20/20), check_skin_view 同步核对 (含
  config.xml PlayFunConfig 行核对)。真实核对: 20/20 应用、
  lab 6、全部命中 main_json、PlayFunConfig 行缺失 0;
  MainBottom source 缺失 12->0、命中 170->183 (含 CrossServer
  空串占位补齐)、sizeKnown=false 225->212。headless Chrome
  真渲染截图 (Pixi CDN 本地拦截, 截图留 goal hidden_files):
  已渲染 116、左侧成长之路/我要变强/回到原服与右下角色/背包/
  技能/回收/合成/行会 icon 均出图; 底部好友/邮件/组队/排行/
  飞鞋/交易/寄售/设置 8 个 MainBtn5/6 按钮在 HorizontalLayout
  组内坐标未排布仍叠在一处 (layout 容器排布未接, 下一步)。
  新增 3 项测试, 全套 452/452; 未 live 复连。下一步:
  HorizontalLayout/VerticalLayout 容器排布、Label 文本测量、
  scale9Grid 九宫格。
- 容器排布 (2026-12-26 16:19, 1:1 界面重写第六步):
  `src/skin_view.mjs` 接 `<e:layout>` 排布, 语义核旧
  eui.min.js (LinearLayoutBase/Horizontal/Vertical/Tile 的
  measureReal/updateDisplayListReal): gap 默认 6、padding、
  主轴 left/center/right(bottom/middle) 与 justify 按比例
  拉伸压缩、交叉轴 top/middle/bottom 与 justify/
  contentJustify 拉满、百分比尺寸 flex 分剩余、Tile 按
  requestedColumn/RowCount/columnWidth/rowHeight/orientation
  分格 (默认 align=justify 填格, center/right/middle/bottom
  格内对齐, columnAlign/rowAlign justifyUsingGap/Width/Height);
  被排子节点 x/y/锚定被布局覆盖并标 layoutPlaced,
  includeInLayout=false 不占位、visible=false 仍占位;
  容器自动测量改走布局测量 (主轴求和+gap、交叉轴取最大)。
  List 运行时项不在 EXML, 无子节点排布为空不猜。真实核对
  MainBottom: 布局容器 17、排布子节点 92, 底部好友/邮件/
  组队/飞鞋/交易/寄售/排行 7 按钮由叠在一处改为按
  MainBtn5Skin 49x22+gap6 横排 (x 644 起步距 55, 设置按钮
  独立定位 1194), sizeKnown=false 212->204, 节点 573/
  source 命中 183/缺失 0 不变。新增 6 项测试, 全套
  458/458; 未 live 复连。下一步: Label 文本测量、
  scale9Grid 九宫格、List/Scroller 运行时项排布。
- scale9Grid 九宫格 (2026-12-26 17:19, 1:1 界面重写第七步):
  `src/skin_view.mjs` 新增 parseScale9Grid (状态后缀取值、
  格式坏标 valid=false) 与 scale9Slices, 公式核旧
  egret.min.js BitmapNode.$updateTextureDataWithScale9Grid
  (四角不缩放/边单轴拉伸/中心双轴、裁剪帧 offX/offY 折算、
  grid 宽高 0 补 1px、目标小于边距和整图拉伸回退);
  `src/icon_atlas.mjs` cssScale9Layers 出九片 CSS 背景,
  切片 `?skin=mainbottom` 逐片子元素渲染 (非图集单图/无效
  grid 整图拉伸并状态栏计数), check_skin_view 同步核对。
  真实核对 MainBottom: scale9Grid 29 (无效 0), 可见可切
  15 处共 135 片, 回退 0、整图拉伸 0 (其余不可见/空 source
  占位/零矩形); 全皮肤 238 个 exml 带 scale9Grid, 后续
  面板直接受益。新增 4 项测试, 全套 462/462; 未 live 复连,
  浏览器真渲染截图待下轮 (上轮本地服务浏览器打不开)。
  下一步: Label 文本测量、List/Scroller 运行时项排布。
- Label 文本测量 (2026-12-26 18:19, 1:1 界面重写第八步):
  `src/skin_view.mjs` 新增 measureLabelText/estimateTextWidth/
  labelMeasureOf, 语义核旧 eui.min.js Label.measure (宽度约束=
  显式 width, 无则 maxWidth<100000) 与 egret.min.js
  TextField.$getLinesArr2/$getTextHeight (分段/逐字或 wordWrap
  逐词贪心断行/余段去前导空格/首字超宽占行; 高=行数*size+
  (行数-1)*lineSpacing; 默认 size=30/lineSpacing=0/wordWrap=
  false, 字体默认 main.min.js 启动改微软雅黑)。字宽可注入
  measureText 真测 (切片传 canvas, font 串同 egret.web 拼法),
  未注入用确定性估算 (全角=size/半角按类折算) 并标
  measured.estimated; 空文本只知高、绑定文本宽高未知不冒充。
  Label/EditableText 进 preferredSize 与容器/布局测量, 切片
  渲染补 fontFamily/lineHeight=size+lineSpacing/wordWrap/
  verticalAlign。真实核对 MainBottom: Label 52 (含
  EditableText 1), 测宽 32/宽未知 20 (空文本/绑定),
  sizeKnown=false 204->167, 越界 17->15; 全 615 皮肤展开
  无崩 (节点 12927, Label 2447 测宽 1161)。新增 3 项测试,
  全套 465/465; 未 live 复连, 浏览器真渲染截图待下轮。
  下一步: List/Scroller 运行时项排布。
- List/Scroller 运行时项排布 (2026-12-26 19:19, 1:1 界面重写
  第九步): `src/skin_view.mjs` 新增 listItemsFor/scrollFor
  回调 -- List/TabBar/DataGroup 运行时项经 itemRendererSkinName
  项皮肤展开 (路径 item[i]@类名, 项可覆盖 skinName/width/
  height 并透出 data), 按 <e:layout> 排布; 无 layout 时旧
  默认 List=VerticalLayout gap0+contentJustify、TabBar=
  HorizontalLayout gap0+justify/contentJustify 且非虚拟
  (List useVirtualLayout 默认 true 只标 virtual, 展开调用方
  给的全部项); 无数据 itemCount=null 不展开不冒充, 无皮肤/
  缺失/成环标 no-renderer/missing/cycle。List 无显式尺寸按
  项内容测量定尺寸 (父容器测量同样吃内容尺寸)。Scroller:
  scrollPolicyH/V 默认 auto, viewport 矩形强制=Scroller
  矩形 (旧 updateDisplayList 覆盖作者 x/y/宽高, 如成就页
  gUpList 作者 x=542 实际贴 Scroller 左上), viewport 后代
  带 clip (与祖先取交集), scrollFor 给滚动偏移整体反向平移。
  check_skin_view 加 items=N 喂空项核对。真实核对:
  MainBottom items=5 节点 573->858、List 10 展开 50 项
  (buffList 5 项内容 204x40、attackList 247x227、聊天
  Scroller clip 99 节点); AchievementViewSkin items=5
  List/TabBar 7 展开 35 项、Scroller 3、矩形越界 28->2
  (viewport 强制矩形修正); 全 615 皮肤 items=3 展开无崩
  (节点 23433、List/TabBar 444 处展开 1332 项、Scroller
  201 处)。新增 3 项测试, 全套 468/468; 未 live 复连,
  浏览器真渲染截图仍待下轮 (切片尚未接真实数据喂 List)。
  下一步: 切片覆盖层接 clip 渲染+真实数据喂 buffList/
  attackList, 或逐个系统面板 1:1 (成就面板先行)。
- 切片覆盖层 clip 渲染 (2026-12-26 20:19, 1:1 界面重写第十步):
  `src/skin_view.mjs` 新增 clipCssFor -- item.clip (Scroller
  viewport 设计坐标) 换元素自身 CSS clip-path inset (同旧
  Egret viewport scrollRect 裁剪后代); 无 clip/完整覆盖返回
  null 不裁剪, 交集为空 fullyClipped, 尺寸未知不裁剪。
  summarize 新增 clippedPartial/clippedFully。切片
  ?skin=mainbottom 的 Image/Label/按钮字/未展开引用框统一
  applyClip: 部分裁剪加 clip-path, 完全在 viewport 外跳过
  渲染, 状态栏与 skinInfo.clip 计数显形 (clip裁剪 N 跳过 M)。
  check_skin_view 同步出部分/完全数。真实核对: MainBottom
  items=5 带 clip 99 节点 (部分裁剪 6/完全裁掉 0, 聊天
  Scroller 内容溢出边), AchievementViewSkin items=5 带 clip
  104 (部分 0/完全 0)。新增 2 项测试, 全套 470/470;
  未 live 复连, 浏览器真渲染截图仍待下轮 (本地服务浏览器
  打不开问题未解)。下一步: 真实数据喂 buffList/attackList
  (buff 图标/技能格), 或成就面板 1:1 先行。
- MainBottom 列表真实数据 (2026-12-26 21:19, 1:1 界面重写
  第十一步): `src/main_bottom_data.mjs` 核旧 main.min.js --
  buff 按 BuffConf.iconshow 分流 (244 savior/1,2,3,5 进
  buffList 排序/4 进 buffList1/无 iconshow 不显示, 真实表
  355 行 209 行无 iconshow), 网页版只喂 buffList/buffList1
  (buffList2/3/4 从不喂), savior 非空 buffList 平移 41;
  ImageBase 项赋值 image=buff_<icon>/typeImg zz1/zz2/CD
  rect+cdLab+灰滤镜; AttackCharItem 名字/等级/行会/
  m_task_zy<job>/bg=isSelect, AckList 维护 ackArr
  (counterAtk 关清空/去重刷新/20s 过期)。ConfigTables 加
  BuffConf; 切片 ?skinbuff=<id,...>&skinattack=1 喂数据+
  Rect 渲染, check_skin_view buffs=sample 真实核对:
  buffList 6/buffList1 5/savior 244/赋值 source 命中 26
  未命中 0。新增 5 项, 全套 475/475; 未 live 复连。
  下一步: 覆盖层随实体状态重建喂 live 数据, 或成就面板 1:1。
- MainBottom 覆盖层 live 重建 (2026-12-26 22:19, 1:1 界面
  重写第十二步): 核旧 main.min.js -- CharStatus.read2
  endTime2 经 formatMiniDateTime 转毫秒, 大于 serverTime
  才写 buffCDInfo[id]=end-serverTime+getTimer; 4/6 写
  buffCDInfo[id]=1000*cdSec+getTimer; attackList 由
  post_g_5_6 (5/6 recog=攻击者) 进 ackArr (转生"X转Y"/
  否则"LvY"), 0/5 消失/0/35 死亡走 updateAllAckList
  移除, 10s 定时清 20s 过期, counterAtk 设置关清空。
  引擎新增 MainBottomLiveState/buffCDInfoFromBuffs/
  attackerFromEntity (src/main_bottom_data.mjs); 切片
  覆盖层抽 renderOverlay 可重建 (图集按需补拉、重建
  并发合并), replay/live 事件折叠进状态, 主循环
  500ms 比签名 (buff id/CD 整秒/ack/配置就绪/自己
  recog) 变了才重建; ?skinbuff/?skinattack 样本模式
  不接 live。验证: 新增 3 项全套 478/478; 真实资源
  check_skin_view buffs=sample 节点 644、列表赋值
  source 命中 26/26 不变; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium)。下一步: 零区 live 打开
  ?skin=mainbottom 截图核 buff/ack 重建, 或成就面板
  1:1 先行。
- 成就面板 1:1 数据赋值层 (2026-12-26 23:19, 1:1 界面重写
  第十三步, 系统面板第一个): 核旧 main.min.js
  AchievementView/AchieveOptTarBtnItemView/
  AchievementItemView/initMadel 赋值规则 -- tabBar 两页签
  (成就/勋章) 只设 barText、optTab=AchievePageConfig 全行
  +findPageIndex 红点 (返回1才亮 common_hongdian)、
  listAchieve 排序列表项 lbTitle/lbTarget 查当前页
  AchieveConfig、进度色达成 0x28ee01/未达成 0xcbad7b、
  nSate 0/1/其余 btnGet 与 reachedIcon 显隐、state_0/1
  奇偶底图; 勋章区声望/当前下一勋章 StdItems 名/ItemBase
  quality+icon/gUpNeedList 消耗名*数量/gUpList 等级开服
  转生条件+完成成就行色/gCur gNext 属性行 (项皮肤名在旧
  类构造, 经 skinName 覆盖补), Button label 同步
  labelDisplay (eui setter 语义)。新增
  src/achievement_skin_data.mjs (未加载/stale 页空列表显形
  不冒充、缺配置计数、勋章属性串经 medalAttribFor 注入
  未注入标 attribUnfed 不喂), check_skin_view 加
  achieve=sample。真实核对 (真实 config 三表+皮肤, 条目
  合成标注): 节点 241、List/TabBar 7 处展开 24 项、
  Image 84 source 命中 82/缺失 0/空串占位 2、赋值
  source 命中 4/4、红点亮 2。新增 6 项全套 484/484;
  未 live 复连。切片 ?skin=achievement 未接 (覆盖层
  MainBottom 专属结构, 成就接线+赋值后 Label 重测待
  下轮); AchievementDetailedView 奖励弹窗规则已摸清
  未做。下一步: 切片接成就覆盖层截图核像素, 或奖励
  弹窗赋值层。
- 切片接成就覆盖层+赋值后 Label 重测 (2026-12-27 00:19,
  1:1 界面重写第十四步): 切片 ?skin=achievement
  (?skintab=0|1 页签、?skinpage=<optTab 下标> 选页)
  与 MainBottom 共用覆盖层渲染器, 数据走真实
  AchievementStore (回放/live) + 配置表, 等级/转生取
  自己实体属性; 声望/开服天数/勋章属性串来源未核不喂
  (赋值层显形); 主循环 500ms 比 achievementSkinSignature
  变了才重建 (配置包到达/28/1·28/3·28/11 到达自动补),
  覆盖层异步回调抢在 replay/live 初始化前时按未加载态
  处理不崩。skin_view 新增 remeasureAssignedLabels:
  apply* 赋值改文本后按新文本重测, 自动宽高改矩形并按
  right/horizontalCenter 等锚定反向平移 (同 layoutNode
  公式), 显式尺寸不动, 布局排布项只更新 measured 计数
  显形; MainBottom 覆盖层同样受益。真实核对:
  achieve=sample 已赋值 64/重测 64/改尺寸 59/显式保留
  4 (节点 241、source 命中 82/缺失 0 不变),
  buffs=sample 已赋值 18/改尺寸 17 (节点 644、命中
  209/缺失 0)。新增 3 项全套 487/487; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium)。下一步:
  AchievementDetailedView 奖励弹窗赋值层, 或零区 live
  打开 ?skin=achievement 截图核像素。
- 成就奖励弹窗赋值层+切片接线 (2026-12-27 01:19,
  1:1 界面重写第十五步): 核旧 main.min.js
  AchievementDetailedView (btnShow 点击开、已开先关
  再开) -- initUI txtGift「可获得奖励：」+
  dragDropUI.setTitle「成就奖励」(UIViewFrame
  .setTitle 核为 txt_name 存在才赋值, 标题字段
  就此核清, 成就主面板标题同理待接); open(id) 只查
  AchieveConfig[pageIndex][id] 当前页不跨页 (查不到
  旧代码会崩, 本层 missingConf 显形、listGift 不喂),
  lbDetail=achievement, listGift=s.award 项
  AchieveDetailItemView lbGift=findItemIcon 名+"*"+
  count (type0 查 StdItems/否则 NumericalIcon, 缺名
  记 null 不赋值); btnConfim 内联皮肤 labelDisplay
  经 Button label 传播 (子节点查找兼容 @展开与内联
  子路径两形)。achievement_skin_data 新增
  achievementDetailSkinData/ListItemsFor/apply/
  Signature; 切片 ?skin=achievedetail
  (?skinachieve=<id>、页默认 Store 当前页、
  ?skinachievepage 覆盖供样本) 共用覆盖层渲染器+
  500ms 签名重建; check_skin_view 加 detail=sample。
  真实核对: AchieveConfig 全表 268 行 award 共 268 项
  (每行恰 1 项) 拼名缺失 0; 喂页1 id1 节点 23、
  Image 命中 3/缺失 0、txt_name「成就奖励」rect
  165,17 96x24、lbDetail「角色等级达到10级」、
  lbGift「绑定金币*1000」、Label 重测 5/改尺寸 4。
  新增 2 项全套 489/489; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium)。下一步: 成就主面板
  标题 txt_name 接入, 或下一个系统面板 1:1, 或零区
  live 打开 ?skin=achievedetail 截图核像素。
- 成就主面板标题接入+宿主 currentState 展开状态
  (2026-12-27 02:19, 1:1 界面重写第十六步): 核旧
  AchievementView.initUI dragDropUI.setTitle
  (language_System50「成就」), achievementSkinData
  出 title、apply 经 dragDropUI 展开子树 txt_name
  赋值 (旧守卫: 缺宿主/缺 txt_name 显形 hostMissing,
  stats.titleAssigned), 签名含 title; 切片
  ?skin=achievement 共用同一 apply 自动受益。
  核对中发现展开层忽略宿主 currentState: 主面板
  dragDropUI currentState="default5" 此前按
  UIViewFrameSkin 首状态 default 展开, txt_name
  矩形 404,22 176x24/size24 为错状态值。skin_view
  新增 refSkinStateFor/refSkinDesignFor: 宿主
  currentState 在引用皮肤 states 内才切该状态
  (否则回退引用皮肤 currentState ?? 首状态, 不冒充),
  设计尺寸取根 width.<state>/height.<state>,
  intrinsic/preferredSize/skinRef.state+design 同口径。
  真实核对 achieve=sample: 节点 241、Image 命中
  82/缺失 0 不变, txt_name「成就」size22 rect
  415,11 156x22 (44+(898-156)/2, top.default5=11),
  Label 已赋值 64->65、宽未知 3->2、不可见
  120->114 (default5 includeIn/visible 生效);
  detail=sample (23 节点/txt_name 165,17) 与
  buffs=sample (644 节点/命中 209) 数字不变;
  全部 32 份带 currentState 的真实皮肤逐份展开
  无失败。新增 2 项全套 491/491; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium)。
  下一步: 下一个系统面板 1:1, 或零区 live 打开
  ?skin=achievement 截图核像素。
- 邮件面板 1:1 数据赋值层+切片接线 (2026-12-27 03:19,
  1:1 界面重写第十七步, 系统面板第二个): 核旧
  main.min.js MailView/MailListView/MailItemView/
  MailContent/ItemSlot.setItem -- 标题 setTitle
  (language_System37「邮件」经 dragDropUI 子树
  txt_name), 列表 time 降序默认选中最新封, 项
  bg mail_tab_2/1 选中态、img_icon 有附件显、
  redImage 未读显、mailState 未/已+读/领与色
  0xe0ae75/0xe5ddcf、txt_name「系统邮件」+Y-M-D
  (无分隔符)、txt_desc=title, img_com 旧从不碰;
  详情主题：/时间：Y年M月D日HH:MM:SS/正文/
  txt_sendName 只切 visible 不赋值, 空列表四字段
  隐 item_group 仍显; 附件 6 格 ItemSlot.setItem
  两分支 (type0 查 StdItems 定 quality/icon, 数值
  查 NumericalIcon[wItemId] 且 userItem 再查
  StdItems 定 bg、type11-14 不覆盖, topLine/
  wStar 极品星级, count overLength 折万亿), 缺行
  格全清、超 6 格溢出计数显形 (旧配置命中会崩);
  底部 txt_count 封数/150、未读/未领/无附件计数
  (txt_no_com 赋值但皮肤不可见旧从不打开),
  btn_get_attach 选中可领才显、btn_delete 皮肤隐
  旧从不打开、四钮 label 传播 labelDisplay。新增
  src/mail_skin_data.mjs (mailSkinData/
  mailListItemsFor/applyMailSkinData/
  mailSkinSignature), check_skin_view 加
  mail=sample, 切片 ?skin=mail (?skinmail=<id>
  指定选中封) 共用覆盖层渲染器+500ms 签名重建,
  数据走真实 MailStore+配置表。旧 open/选中标已读
  发包、>120 清理、四钮点击属交互层不复刻, 覆盖
  层只读赋值; txt_time/txt_desc 富文本 textFlow
  本层纯文本赋值未解析标记。真实核对 (真实
  StdItems/NumericalIcon+皮肤, 邮件条目合成状态
  轮换): mail=sample 节点 161、Image 命中 63/
  缺失 0/空串占位 4、列表项 6、红点 2、附件格 2、
  赋值 source 命中 14/未命中 0、Label 重测 36/
  改尺寸 13; achieve=sample (241 节点命中 82)、
  detail=sample (23 节点)、buffs=sample (644
  节点命中 209) 数字不变。已知矩形缺口 (赋值层外):
  标题 txt_name rect -24,17 (ViewBgWin7Skin 根
  Group 无尺寸, horizontalCenter 按父宽 0 算)、
  附件 icon rect 0x0 (ItemSlotSkin icon 无尺寸,
  运行时赋值后 intrinsic 未重测), 截图核像素前
  需处理。新增 8 项全套 499/499; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium)。
  下一步: 下一个系统面板 1:1, 或零区 live 打开
  ?skin=mail 截图核像素 (先修标题/icon 矩形)。
- 独立图片 intrinsic + 赋值换图重测 (2026-12-27 04:19,
  1:1 界面重写第十八步, 修邮件面板两矩形缺口): 根因 --
  intrinsic 此前只认图集帧, ViewBgWin7Skin 背景
  com_bg_kuang_5_png 是独立图片 (kind=image) 矩形 0x0,
  根 Group 测量归零致标题 txt_name rect -24,17; 附件
  ItemSlot icon 皮肤 source="" 赋值换图后不重测矩形 0x0。
  skin_view 新增 imageSizeFromHeader (PNG/JPEG/GIF 文件头
  解析自然尺寸, 坏头/零尺寸 null 不冒充) 与
  remeasureAssignedImages (同 Label 重测口径: 自动宽高按
  新图 intrinsic 改矩形+right/horizontalCenter 锚定平移,
  赋值空串归 0, intrinsic 未知计数不改, 显式尺寸不动,
  布局排布只计数)。check_skin_view 读独立图文件头、
  切片覆盖层预载独立图 natural 尺寸, 两处 intrinsicOf
  统一图集帧+独立图, 赋值后接 Image 重测, 状态栏/统计
  显形。真实核对: mail=sample 标题 rect 432,17 48x24
  (912 居中), 附件 icon 60x60 与 bg 同矩形居中,
  Image 重测赋值 18/改尺寸 2/未知 0, 独立图 2/2,
  sizeKnown=false 24->20; achieve=sample 赋值 6/改 2/
  显式保留 2, detail/buffs 数字不变 (buffs 赋值 26
  改 0)。新增 2 项全套 501/501; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无 chromium)。下一步: 下一个
  系统面板 1:1, 或零区 live 打开 ?skin=mail 截图核像素
  (矩形缺口已修)。
- 好友面板 1:1 数据赋值层+切片接线 (2026-12-27 05:19,
  1:1 界面重写第十九步, 系统面板第三个): 核旧
  main.min.js 原文件 FriendView/FriendViewPage/
  FriendHeaderView/FriendCommonItemView/
  CommonTabBarWin -- 标题 setTitle(language_System13
  「关系」经 dragDropUI 子树 txt_name), 六页签
  好友/附近/关注/黑名单/申请/仇人图标 t_gxyq_*
  +1/2 赋值 (选中 down 态 draw list 未切换,
  runtimeData.selected 显形), setFunBtns 按钮组
  (tab0 操作钮/ tab2 设色取消关注按条数显隐;
  黑名单分支旧误写重复 2==e 永不执行, 走 else
  组按条数显隐, 原文件核实复刻), 表头 setHead
  只显当前组+setHeadTxt 全六组文案, 数量组仅
  好友/关注页显 (关注页亦「好友数量:n/99」+
  「在线好友」数关注在线), 空列表六页签各自
  提示文案; 列表项 setShowGp(type) 只显对应
  gp_1..5 (申请 type6 映射 gp_1 且 playerGuild
  填性别), 等级 turn 转/level 级、职业/性别
  文案、关注 szys_<color> (0 空串; 颜色菜单
  szys_4 资源缺失)、斑马底奇偶、在线色
  0xe5ddcf/离线 0x807b73/选中 0xeee104+选中底,
  仇人文案两 killType (场景名 Scenes.scencename,
  缺行空串计数, 富文本纯文本剥标记)、
  report_timer format_2 忽略入参取当前时间
  (旧怪癖, 签名不含 timer)。新增
  src/friend_skin_data.mjs (friendSkinData/
  friendListItemsFor/applyFriendSkinData/
  friendSkinSignature), check_skin_view 加
  friend=sample[0-5|-empty], 切片 ?skin=friend
  (?skinfriendtab=0..5) 共用覆盖层+500ms 签名
  重建, 数据走真实 FriendStore+GlobalStore 附近
  列表+配置表, 无数据空列表如实呈现。旧 open/
  切页签拉列表、添加/删除/同意/拒绝/设色/操作
  菜单属交互层不复刻, 覆盖层只读赋值; QQ
  FriendQQItemSkin 分支不复刻。真实核对 (合成
  六列表 4/2/3/2/2/3 + 真实 Scenes/皮肤):
  friend=sample 节点 308、Image 命中 124/缺失 0、
  页签项 6/列表项 4、赋值 source 命中 12/未命中
  0、Label 重测 52/改尺寸 49、Image 重测 12/改 0;
  sample1..5 节点 232/270/232/232/270、Image
  命中 92/107(+空串 1)/92/92/108 缺失均 0,
  sample-empty 节点 156、空提示显、命中 60/60;
  mail=sample (161 节点命中 63)、achieve=sample
  (241 节点命中 82) 数字不变。新增 7 项全套
  508/508; 未 live 复连, 浏览器真渲染截图仍待
  (本机无 chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区 live 打开
  ?skin=friend 截图核像素。
- 组队面板 1:1 数据赋值层+切片接线 (2026-12-27 06:19,
  1:1 界面重写第二十步, 系统面板第四个): 核旧
  main.min.js 原文件 TeamView/TeamViewPage/
  TeamHeaderView/TeamCommonItemView/Qskf -- 标题
  setTitle(language_System18「组队」经 dragDropUI
  子树 txt_name), 四页签 我的队伍/附近玩家/
  附近队伍/在线好友 图标 t_zd_wddw/fjwj/fjdw/
  zxhy +1/2 赋值 (选中 down 态 draw list 未切换,
  runtimeData.selected 显形), setOptShowHide
  按钮组 (tab0 组常显 addBtn 常显、kick/exit 按
  队伍条数显隐, exitBtn 皮肤 label「退出退伍」
  错别字照旧; 其余页签组按条数显隐), 表头
  Language_Team_Text<tab==3?1:tab> (在线好友页
  表头同附近玩家, 旧怪癖), 空列表四页签各自
  提示文案; 列表项 type 成员0/在线好友1/附近
  队伍2/附近玩家4, 成员排序队长/在线/等级,
  首项队长 captainImg+全字段红 0xe50000 (只认
  下标不认 leaderId), 在线色 0xe5ddcf/离线
  0x807b73 仅成员页、选中 0xeee104+选中底,
  所在地图 Scenes.scencename (缺行空串计数),
  附近队伍成员人数/队长行会, 附近/在线好友读
  guildName 但条目只有 guild 致行会列恒空
  (旧怪癖, 空串+计数不冒充), 斑马底奇偶;
  允许组队 txt0 (与表头 txt0 同 id 按子树区分)
  + autoTeamCB 按 16/9 勾选 com_gou_2/1,
  confirmTeamCB 旧代码有引用但皮肤无节点只
  显形不造节点, RuleTipsButton 无 id 默认可见
  ruleId=18。新增 src/team_skin_data.mjs
  (teamSkinData/teamListItemsFor/applyTeamSkinData/
  teamSkinSignature), check_skin_view 加
  team=sample[0-3|-empty], 切片 ?skin=team
  (?skinteamtab=0..3) 共用覆盖层+500ms 签名
  重建, 数据走真实 TeamStore+附近玩家+在线好友
  派生+配置表, 无数据空列表如实呈现。旧 open/
  切页签拉列表、添加/踢人/退队/申请/邀请/操作
  菜单/开关点击属交互层不复刻, 覆盖层只读赋值;
  QQ TeamQQItemSkin 与主界面 TeamMainView 小队
  条不复刻。真实核对 (合成四列表 4/2/2/2 + 真实
  Scenes/皮肤): team=sample 节点 119、Image
  命中 46/缺失 0、页签项 4/列表项 4、赋值
  source 命中 9/未命中 0、Label 重测 28/改尺寸
  27、Image 重测 9/改 1; sample1..3 节点均 99、
  Image 命中 38/38 缺失 0, sample-empty 节点
  79、空提示显、命中 30/30; mail=sample (161
  节点命中 63)、friend=sample (308 节点命中
  124)、achieve=sample (241 节点命中 82) 数字
  不变。新增 6 项全套 514/514; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium), 未
  声称像素对照完成。下一步: 下一个系统面板
  1:1, 或零区 live 打开 ?skin=team 截图核像素。
- 行会面板 1:1 数据赋值层+切片接线 (2026-12-27 07:19,
  1:1 界面重写第二十一步, 系统面板第五个): 核旧
  main.min.js 原文件 GuildInfoView/
  GuildMemberItemView/GuildApplyItemView/
  GuildItemView/GuildLogItemView/
  GuildOptTarBtnItemView/bfhrJ.getConverContent --
  标题「行会」, tabBar (皮肤隐)「行会」+optTab
  六页签 行会信息/行会管理/成员列表/入会审批/
  行会列表/行会商店 (选中 down 态未切换显形,
  红点 findPageIndex 值 runtimeData 显形渲染未核),
  setCrrentGp 只显当前 gp (皮肤默认 gp_0/gp_5
  同显被纠), setBuildTxt txtBuild0..12/
  txtInfo0..2 与八按钮 label; 信息页
  showGuildInfo 字段 (guildMermerNumLb/noiceLb
  旧拼写照旧, 职位富文本剥标记取纯文本+首色),
  按钮门槛 edit/建筑升级显=职位>=3、审批三钮
  显=职位>=2 (info 空旧不跑不赋值占位保留);
  建筑按 builds 下标位置取 (不按 type), 下一级
  cost 查 GuildBuildConfig (满级取本级),
  ProgressBar value/maximum 只 runtimeData 显形
  (thumb/label 渲染未核); 成员/申请性别+职业、
  等级恒带级、职位色、在线绿/离线 format_4
  公式, 成员选中 setSelected 反转 (bg 隐露
  selectedBg); 行会列表 "<名>"/排名<4 图标
  guild_pm_N (旧赋值不带图集前缀)/宣战中与宣战
  钮互斥、自己行会与职位成员全隐; 日志模板
  GuildLogConfig {{key}} 替换 (offcial/offical
  双拼写照旧) + 时间前缀, 斑马按读包原始 index
  不按显示序; 三处贡献走 propSet.getGuildDevote
  来源未核不喂不拿 memberDevote 冒充; gp_5
  行会商店商品项 (ShopMgr type=2 +
  GuildShopItemView) 未核清明确不赋值只透出
  ShopStore type/条数。新增 src/guild_skin_data.mjs
  (guildSkinData/guildListItemsFor/
  applyGuildSkinData/guildSkinSignature) +
  ConfigTables 行会三表接入, check_skin_view 加
  guild=sample[0-5|-empty], 切片 ?skin=guild
  (?skinguildtab=0..5) 共用覆盖层+500ms 签名
  重建, 数据走真实 GuildStore+配置表。旧 open/
  切页签拉数据、审批/捐献/升级/宣战/购买点击
  属交互层不复刻; QQ GuildQQ*ItemSkin 不复刻。
  真实核对 (合成成员4/申请2/行会5/日志4 + 真实
  GuildBuild/GuildLog/GuildConfig/皮肤):
  guild=sample 节点 400、Image 命中 81/缺失 0、
  页签项 6/成员 4/申请 2/行会 5/日志 4、赋值
  source 命中 7/未命中 0、Label 重测 153/改
  108、Image 重测 7/改 2, 缺日志配置 1 (合成
  未知类型); sample1/2/5 节点均 400 命中 81,
  sample-empty 节点 194 命中 48/48、信息未赋值
  占位保留; team=sample (119 节点命中 46)、
  friend=sample (308 节点命中 124)、mail=sample
  (161 节点命中 63)、achieve=sample (241 节点
  命中 82) 数字不变。新增 7 项全套 521/521; 未
  live 复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。下一步: 下一个
  系统面板 1:1 (或补 gp_5 商店商品项), 或零区
  live 打开 ?skin=guild 截图核像素。
- 背包面板 1:1 数据赋值层+切片接线 (2026-12-27 09:19,
  1:1 界面重写第二十二步, 系统面板第六个): 核旧
  main.min.js 原文件 BagView/BbgItemGrid/ThgMu
  getBagTwoArr/getLineXY/createBagData/
  getBagTypeItemNum/RedDotControl.setRedImg/
  CommonUtils.zhuanhuan/ClwSVR.getMoneyColor/
  UIViewFrame.setTitle -- 标题 setTitle「背包」
  只赋值 txt_name 不切 visible (ViewBgWin2Skin
  皮肤隐, 背景图自带题字照旧), 三页签 药品/
  装备/材料 Btn3Skin {data} 绑定 (缺省页签 1
  装备, 选中 down 态未切换显形; skin_view 项
  皮肤无设计尺寸改按子内容 intrinsic 测量,
  Btn3 项 85x36), 容量 curCapacity=used/
  (药品 gridNum、装备材料 gridNum-10), sildGrp
  显=页签!=0、滑杆 maximum/value 恒 1188 只
  显形; 格子旧为代码创建 BbgItemGrid (皮肤只有
  四个空 Group), apply 按旧子节点序合成绘制项
  插入 equipList 子树: 8 列步距 62.5、只建可视
  前 7 行 56 格 (scrollV=0), 超 gridNum 物品不
  进格, 空格 quality_0+select/ascension 显但
  空 source (setVis 怪癖), 有行 quality_<品质>/
  icon/数量 btCount>1 不折万/星 +N/topLine 极品/
  yan_<iseffect>/openDaylimit 锁/itemEff 特效
  只显形, 缺配置行保持 cleanImg 态计数; 格红点
  forcetips (limit 有则 isRedDot 定、无则显,
  1 redPoint/2 orangePoint) 与页签红点
  updateBagRed 规则不同 (forcetips 无 limit 不
  点页签, UseLimit 剩余>0 点红, 红优先 break,
  setRedImg common_hongdian/chengdian 显形),
  isRedDot 条件求值未核 redDotFor 回调不喂计数;
  升箭头 packageType=1 且职业合、无已穿戴才
  quality_sheng, itemScore 比较/回收勾选未核
  不赋值计数; 货币四处千分位 zhuanhuan, 金币/
  绑金色 0xe5ddcf、元宝/银两 getMoneyColor
  六档, 无 propSet 四处 "0", moneyGrp/function
  皮肤隐旧从不打开, 装备剩余<=0 eff_xsyd1
  特效只显形。新增 src/bag_skin_data.mjs
  (bagSkinData/bagListItemsFor/applyBagSkinData/
  bagSkinSignature) + ConfigTables itemView 补
  forcetips/Redpointlimit/UseLimit/openDaylimit,
  check_skin_view 加 bag=sample[0-2|-empty],
  切片 ?skin=bag (?skinbagtab=0..2) 共用覆盖层
  +500ms 签名重建, 数据走真实 BagStore+配置表
  +自己货币/职业/已穿戴。旧 open/切页签/整理/
  双击使用/拖拽/仓库回收转换提现/滑杆滚动属
  交互层不复刻, 覆盖层只读赋值。真实核对
  (合成三页签条目+货币 + 真实 StdItems/皮肤,
  样本行 299/1263/214/1051/271): bag=sample
  节点 686、Image 命中 201/缺失 0/空串 275、
  页签项 3/格子 56/格图 448、赋值 source 命中
  174/未命中 0、Label 重测 126/改 7、Image
  重测 448/改 330, 容量 3/70、页签红点
  [1/0/0]、缺配置行 1、特效格 2; sample0 节点
  285 命中 77 滑杆隐, sample2 节点 364 命中
  101, sample-empty 节点 124 命中 27 无格货币
  0; mail=sample (161 节点命中 63)、friend=
  sample (308 节点命中 124)、team=sample (119
  节点命中 46)、guild=sample (400 节点命中
  81)、achieve=sample (241 节点命中 82) 数字
  不变。新增 8 项全套 529/529; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium), 未
  声称像素对照完成。下一步: 下一个系统面板
  1:1, 或零区 live 打开 ?skin=bag 截图核像素。
- 仓库面板 1:1 数据赋值层+切片接线 (2026-12-27 10:19,
  1:1 界面重写第二十三步, 系统面板第七个): 核旧
  main.min.js 原文件 WarehouseWin/
  WarehouseItemGrid/CommonTabBarWin/
  WarehouseMgr.getBagTwoArr/getLineXY/
  createGezi -- 无标题赋值 (dragDropUI 为皮肤
  Image cangku_bg_png 背景图自带题字, 无
  txt_name), 五页签 cangku_tabt1_-5_ 字符串
  dataProvider, CommonTabBarWin.dataChanged
  txtIcon1=data+"1"/txtIcon2=data+"2"
  (CommonTarBtnWinSkin3 36x81, 选中 down 态
  未切换显形), open 复位 saveCheck 未选+
  页签 0 (CheckBox2 com_gou_1/2 换图,
  一键存取/整 理皮肤文案); 格子旧为代码创建
  WarehouseItemGrid (皮肤只有四个空 Group),
  apply 按旧子节点序合成插入四宿主子树:
  6 列步距 64.5、行步距 65.8、7 行 42 格
  全建 (无可视裁剪), itemInfo 未建无格
  loaded 显形, 空格 quality_0+升箭头显但
  空 source (setVis 怪癖), 有行 quality_
  <品质>/icon/数量 btCount>1 不折万/星 +N
  恒赋 (含 +0 隐)/topLine 极品/yan_<iseffect>/
  itemEff 特效只显形, 缺配置行保持
  cleanImg 态计数; 锁格 isLockVis=
  geziIdx>可用格 (getHaveGezi 默认 6、
  warehouses 首个 vip 匹配 count, VIP0 得 6
  >vip1 的 4 怪癖), 但 dataChange 有配置行
  恒 isLock.visible=false -- 锁只显在超
  可用格的空格/缺配置格, geziIdx 未设
  (23/2 追加) 判锁, vipLv/配置未喂锁未知
  计数不冒充, viptips 只透出显形; 格红点
  itemRed>0 显、source 恒赋值 (仓库物品
  itemRed 恒 0 旧怪癖); 升箭头另有
  getItemUseState==1 门+itemScore 比较
  均未核, 条件可能成立不赋值计数 (与背包
  层不同); 无容量/货币节点。新增
  src/warehouse_skin_data.mjs
  (warehouseSkinData/warehouseListItemsFor/
  applyWarehouseSkinData/
  warehouseSkinSignature), check_skin_view
  加 warehouse=sample[0-4|-empty], 切片
  ?skin=warehouse (?skinwarehousetab=0..4)
  共用覆盖层+500ms 签名重建, 数据走真实
  WarehouseStore+配置表+职业, VIP 未接线
  不喂。旧 open 拉 23/1+同开背包/切页签/
  整理/存取勾选/单击双击拖拽取出/点锁
  viptips 属交互层不复刻, 覆盖层只读赋值。
  真实核对 (合成五页签条目 vipLv=1 + 真实
  StdItems/WarehouseConfig/皮肤, 样本行
  214/236): warehouse=sample 节点 429、
  Image 命中 156/缺失 0/空串 162、页签项
  5/格子 42/格图 294、赋值 source 命中
  143/未命中 0、Label 重测 86/改 1、Image
  重测 305/改 204, 可用格 4、锁格 37、
  缺配置行 1、特效格 1、升箭头未知 1;
  sample2 节点 428 命中 151 锁格 41,
  sample-empty 节点 428 命中 150 锁格 38;
  bag=sample (686 节点命中 201)、mail=
  sample (161 节点命中 63)、friend=sample
  (308 节点命中 124)、team=sample (119
  节点命中 46)、guild=sample (400 节点
  命中 81)、achieve=sample (241 节点命中
  82) 数字不变。新增 7 项全套 536/536; 未
  live 复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。下一步:
  下一个系统面板 1:1, 或零区 live 打开
  ?skin=warehouse 截图核像素。
- 商店面板 1:1 数据赋值层+切片接线 (2026-12-27 11:19,
  1:1 界面重写第二十四步, 系统面板第八个): 核旧
  main.min.js 原文件 ShopView/ShopItemView/
  ShopHotView/ShopBuyBtnView/TradeLineTabView/
  moneyPanel/ShopMgr.getShopList/getShopTabList/
  ShopConfData -- open 标题 setTitle(shopname)
  (txt_name 默认可见), 切页签 setTitle(行 title,
  type2/6 无 title 空串计数), 页签 label=data.name
  (非 tabname, TradeLineTabSkin 选中 down 态未
  切换显形, key=6 渠道服/openlimit 过滤未接线
  全显显形), btnExchangeMoney visible=Boolean
  (sctype)/label=dealtype, txt0「当前拥有：」/
  noListTipsLb「当前没有任何商品」赋值但皮肤隐
  旧从不打开, banner 仅 type1+Tabshop66666 显
  (真实表无, 恒隐, 倒计时不赋值); 商品列表
  type2/6 旧不 replaceAll 守卫空显形, 其余
  guildLevel 过滤+shopId 升序, stale 不冒充;
  商品项 numTxt/numLb 限购三态 (打宝页签套装名
  「套装」换「套」+ORANGE 0x6e8246, limit0 双隐,
  -1 空串, 其余「剩余次数：」+剩余), 名称/icon
  convertItemIcon (type0 StdItems/其余
  NumericalIcon 忽略 id, 缺行「配置错误」+
  保持皮肤图计数), countLb/buyBtn 价格
  overLength 折万亿, 配置行缺失旧抛错前状态
  (num 照赋/buyBtn 与 count 不赋/hot 默认显
  odd) 计数显形; hot/buyBtn 代码创建合成
  (buySell max(10) 怪癖, odd zhekou/101 热销
  102 限时图标/dual 双数字), 货币栏 moneyPanel
  代码创建合成 (x=189i+200, iconArr 按行 id,
  type3/4 getMoneyColor 六档、2/10/12 白色
  千分位, 其余 type 不赋保持「0」计数, 无
  propSet 全「0」)。新增 src/shop_skin_data.mjs
  (shopSkinData/shopListItemsFor/
  applyShopSkinData/shopSkinSignature, 复用
  ConfigTables 商店四表无需补字段),
  check_skin_view 加 shop=sample[0-6|-empty],
  切片 ?skin=shop (?skinshoptype=/
  ?skinshoptab=0..6) 共用覆盖层+500ms 签名
  重建, 数据走真实 ShopStore+配置表+自己货币/
  行会等级。旧 open 拉 12/1/切页签/购买/批量窗/
  兑换/蓝钻跳转属交互层不复刻, 覆盖层只读赋值。
  真实核对 (合成热卖/限购/货币+缺行 + 真实
  Shop 四表/皮肤, 样本行 1-6): shop=sample
  节点 210、Image 命中 98/缺失 0/空串 0、
  页签项 7/商品项 7/hot 7/buyBtn 7/货币栏 3、
  合成图 49、赋值 source 命中 55/未命中 0、
  Label 重测 45/改 30、Image 重测 55/改 33,
  缺配置行 1; sample5 (打宝) 节点 210 命中 98
  套装名「王者套」, sample6 节点 210 命中 98,
  sample-empty 节点 70 命中 27 商品 0 货币 0;
  warehouse=sample (429 节点命中 156)、bag=
  sample (686 节点命中 201)、mail=sample
  (161 节点命中 63)、friend=sample (308 节点
  命中 124)、team=sample (119 节点命中 46)、
  guild=sample (400 节点命中 81)、achieve=
  sample (241 节点命中 82) 数字不变。新增 8 项
  全套 544/544; 未 live 复连, 浏览器真渲染截图
  仍待 (本机无 chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区 live 打开
  ?skin=shop 截图核像素。
- 角色面板 1:1 数据赋值层+切片接线 (2026-12-27 12:19,
  1:1 界面重写第二十五步, 系统面板第九个): 核旧
  main.min.js 原文件 RoleView/Tab_Bar/
  RolePriBtnView/ButtonStateElement/RoleSubBtn/
  EquipView/AttrView/RoleAttrItemView/
  RoleStateItemView/ItemSlot/RoleInnerModel/
  RoleData/edHC -- RoleViewSkin 只有 dragDropUI/
  空 Group/helpBtn/lineImg, 页签/子按钮/子面板/
  属性面板全代码创建合成; 本轮范围默认打开视图
  (容器+EquipView 装备子面板+AttrView 属性
  面板), 其余子面板 (神装/时装/技能/经脉/转生/
  祝福/四象/戒指/称号/神魔/兵魂/宠物/字诀)
  未做 panelSupported=false 显形不冒充。标题
  =玩家名, helpBtn ruleId4 x23/y96 (皮肤 x24
  旧覆盖); 主页签 tabName 六图+SystemOpen
  hierarchy1 过滤 (level/circle/day 显示、
  open* 定 isOpen), 选中 goto2/其余 goto1,
  _nameTf2 两态不碰恒显; 子按钮 SystemOpenMain
  sub+subImages 图, 当前 up/其余 down (bg0
  叠显), main3/4 旧不过滤全显; EquipView
  txt_job「职业  [转]等级级」/txt_guild/
  gz_zw_<官阶>/gzRed 门槛可判 consume 未核隐
  计数/内功钮 isCheckOpen(openDay) 未喂隐计数/
  ng 页签两项+内容未核只合成组; 装备格 12
  setEquipBg equipd_i, nPos 10-13 与 >15 跳过、
  14/15 落格 10/11, setItem quality/icon/星/
  极品, count 文本赋但恒隐, 缺行计数, 特效
  MovieClip 计数; 模型 cloth/helmet 缺省+
  type1/2/3 首件 weapon/body/helmet 图与
  imgeff 底; AttrView 属性行 HumanAttrConfig
  31 行 getPropValueByIndex 格式 (cur/range/
  GetPercent/单值, 生命回复读 AP_CURSE 错位
  照录, lv 超级/未知 attrID 整行跳过), 状态行
  stateName 18 项 (13/15 跳过、转生<50 跳过、
  18 永不达, 复活加速 -1 永久/0 0时/>0 未核
  不赋值, serverAlias/sectionOpenDay 未喂
  不赋值计数)。新增 src/role_skin_data.mjs
  (roleSkinData/roleListItemsFor/
  applyRoleSkinData/roleSkinSignature,
  ConfigTables 补 HumanAttrConfig 行表+
  itemView imgeff), check_skin_view 加
  role=sample[-empty], 切片 ?skin=role
  (?skinrolemain=0..5/?skinrolesub=) 共用
  覆盖层+500ms 签名重建, 数据走真实自己实体+
  EquipStore+配置表。旧 open 发 51/1/切页签/
  双击脱下/hover tips/官职内功点击属交互层
  不复刻, 覆盖层只读赋值。真实核对 (合成
  80 级 2 转属性+已穿装备含缺行/跳过位 +
  真实 SystemOpen/HumanAttr/StdItems/皮肤):
  role=sample 节点 411、Image 命中 142/缺失
  0/空串 8、页签项 4/子按钮 6/装备格 12/
  属性项 31/状态项 16、合成图 147/标签 144/
  组 97、赋值 source 命中 139/未命中 0、
  Label 重测 145/改 145、Image 重测 147/改
  53; sample-empty 节点 413 命中 133 页签 6
  (过滤未知全显); shop=sample (210 节点命中
  98)、warehouse=sample (429 命中 156)、bag=
  sample (686 命中 201)、mail=sample (161
  命中 63)、friend=sample (308 命中 124)、
  team=sample (119 命中 46)、guild=sample
  (400 命中 81)、achieve=sample (241 命中
  82) 数字不变。新增 5 项全套 549/549; 未
  live 复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。下一步:
  角色其余子面板 1:1, 或下一个系统面板, 或
  零区 live 打开 ?skin=role 截图核像素。
- 称号面板 1:1 数据赋值层+切片接线 (2026-12-27 13:19,
  1:1 界面重写第二十六步, 角色子面板第一个): 核旧
  main.min.js 原文件 TitleView/TitleView2/
  TitleItemView/TitleItemView2/TitleAttribItemView/
  TitleMgr/TitleData(2)/AttributeData.
  getItemAttStrByType/DateUtils.getFormatBySecond
  -- 双轨同构 (普通 TitleViewSkin ruleId63/
  个性 TitleViewSkin2 helpBtn ruleId109), init
  currShorten=currReveal=佩戴 id (属性88/68),
  lbNoTitle 先隐、列表只在 post 回包后建 (未加载
  空列表不冒充暂无); updateData 全量重建逐条
  setData->onShowSelect(true)->setShorten->
  setReveal, setShorten 名字反语义 (true=展开
  300/bg+groupDetailed 显, false=收起 80),
  setReveal 同步 cbSeletTitle.selected+iconShow,
  selectImg 恒 ch_bg 永不赋值; setData lbDesc=
  titleDesc (titleName 旧不显示), effect 真
  iconTitle 隐/group_mc 显/titleMc 播
  RES_DIR_TITLE+icon (前缀未核合成组显形),
  effect 假 iconTitle.source=icon; 有效期
  titleTime==0「有效期：永久」米色, 否则
  format_5(timer) 前两非零单位蓝字, timer<=0
  只剩「有效期：」无倒计时; 属性行 titleAttrib
  现算 (双属性 9-28/76-77 只上限型出 min-max、
  倍率下限被吞, 百分比型 round/100+%, 67/85
  未激活/毫秒/秒, value2 整行绿, 未知 type
  字面 null, language_ATTROBJ 161 名全表抽入);
  缺 config/attr 旧抛错中断 updateData (本条与
  后续不建、lbNoTitle 不更新) 照录截断计数。
  新增 src/title_skin_data.mjs (titleSkinData/
  titleListItemsFor/applyTitleSkinData/
  titleSkinSignature/titleFormatSecond/
  titleAttrLine), check_skin_view 加
  title=sample[-empty|2], 切片 ?skin=title
  (?skintitletrack=custom 选个性轨) 共用覆盖层
  +500ms 签名重建, 数据走真实 TitleStore+
  配置表+佩戴 id。旧 init 发 54/1·3/点展开/
  点勾选佩戴 54/2·4 属交互层不复刻, 覆盖层
  只读赋值。真实核对 (合成条目佩戴展开+缺行
  999999 + 真实 TitleConfig 72 行/皮肤, 样本行
  4/12/13): title=sample 节点 55、Image 命中
  16/缺失 0、称号项 3/属性项 10/特效项 2、
  合成图 12/标签 16/组 14、赋值 source 命中
  12/未命中 0、Label 重测 16/改 16、Image
  重测 12/改 10, 缺行截断 1; sample2 (个性
  真实行 1-3) 节点 54 命中 17 称号项 3 属性
  6 特效 3; sample-empty 节点 13 暂无称号显;
  role=sample (411 节点命中 142)、shop=sample
  (210 命中 98)、warehouse/bag/mail/friend/
  team/guild/achieve 数字不变。新增 5 项全套
  554/554; 未 live 复连, 浏览器真渲染截图仍待
  (本机无 chromium), 未声称像素对照完成。
  下一步: 角色其余子面板 1:1 (时装/技能/经脉/
  转生/祝福等), 或下一个系统面板, 或零区 live
  打开 ?skin=title 截图核像素。
- 强化面板 1:1 数据赋值层+切片接线 (2026-12-27 14:19,
  1:1 界面重写第二十七步, 角色子面板第二个): 核旧
  main.min.js 原文件 StrengthenView (活路径 open/
  updateData/updateConsume/onClick)/
  StrengthenItemSlot/StrengthenAttrItemView/
  FourImagesCostItem/FourImagesData.
  convertItemIcon/CommonUtils.overLengthChange/
  ZAJw.MPDpiB/BagMgr.getItemCountById/CrmPU
  语言串 -- 八部位槽逐个 setData (txt43 icon/名
  +「+lv」), 选中=最低 lv 部位 (严格<首个最低
  胜, 全等选 pos1), 八槽轮转定位选中恒到顶部
  qh_icon_xz 框下; 当前属性行取最低部位前一槽
  (全等取尾槽 pos8) 的 EquipStrengthenConfig
  行、下一级行取选中部位 lv+1, 两者不同部位
  怪癖照录 (真实样本下一级全职业攻击 8-7
  min>max 系真实配置); lv0 无行当前 desc1
  「des:0」、满级 desc2 null+arrow 隐+
  txt_max 显/group2 隐且 ListCost 不清空
  (consumeStale 显形); txt_consume「消耗」/
  txt_consume2 (只看 cost[0] 背包数)/img_money
  皮肤隐且活路径从不打开照录, txt_get
  「获取道具」链接显; 消耗项余额按 MPDpiB
  分发 (0 背包/1 非绑金/2 绑金/3 绑元宝/
  4 非绑元宝) + overLengthChange 万/亿分档
  (恰 1e8 走万支), icon type0 走 StdItems
  其余 NumericalIcon[type] 忽略 id; 选中变化
  playMC 瞬态 (只赋槽其余保持旧值) 以
  updatePos 参数模拟、eff_qh 帧未核显形;
  条目<8/空数组旧抛错截断计数; 红点控件
  isSatisStrengthened 机制未核不赋值计数。
  旧死代码 setStrengthenData/showConsume/
  setAttr 一代 (引用皮肤不存在节点) 不复刻。
  新增 src/strengthen_skin_data.mjs
  (strengthenSkinData/strengthenListItemsFor/
  applyStrengthenSkinData/
  strengthenSkinSignature/
  strengthenOverLength), config_tables 补
  AttrLookupConfig 解析+attrLookup(), check
  加 strengthen=sample[-empty], 切片
  ?skin=strengthen 共用覆盖层+500ms 签名
  重建, 数据走真实 StrengthenStore+配置表+
  背包/货币余额。旧点击强化发 29/2/获取途径/
  hover tips 属交互层不复刻, 覆盖层只读赋值。
  真实核对 (合成八部位 lv
  [12,15,9,20,11,13,14,10] 最低 pos3 +
  合成余额 + 真实 EquipStrengthen/
  AttrLookup/StdItems/NumericalIcon/皮肤):
  strengthen=sample 节点 93、Image 命中
  30/缺失 0、槽 8 移槽 8/属性项 4/消耗项 2、
  赋值 source 命中 12/未命中 0、Label 重测
  31/改 13、Image 重测 12/改 9, 描述
  「腰带部位:9级->10级」消耗 3/10 与
  2.5万/2250; sample-empty 节点 69 皮肤
  默认态 (txt_max 显); role=sample (411 节点
  命中 142)、title=sample (55 命中 16)、
  shop=sample (210 命中 98)、warehouse/bag/
  mail/friend/team/guild/achieve 数字不变。
  新增 5 项全套 559/559; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium),
  未声称像素对照完成。下一步: 角色其余子
  面板 1:1 (时装/转生/经脉/祝福/技能等),
  或下一个系统面板, 或零区 live 打开
  ?skin=strengthen 截图核像素。
- 时装面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第二十八步, 角色子面板第三个): 核旧
  main.min.js 原文件 FashionNewView (活路径
  initView/setTabArray/setOpenIndex/
  setCurFashionCost, 角色页签 FASHION 挂此
  view)/FashionNewItemRender/FashionAtrrView.
  setAttr/FashionAttrItemRender/
  NewTabBarItemRenderer2/rTRv.
  getFashionRedPoint/ZAJw.isRedDot/
  FourImagesCostItem/AttributeData.
  getItemAttStrByType/CrmPU 语言串 -- 三页签
  tabImg 取该 type 首个真值行 (真实表 type1=
  sz_tab_t2/type2=sz_tab_t1 互换照录), 页签
  红点按 tabType 逐行 isRedDot (已拥有满级
  不重置沿用上一行怪癖照录); 选中 openId
  定页签+下标, 无 openId 随佩戴行 (多行取
  最后一行), effect 选中框/sign 佩戴角标/
  Lv「N级」/icon=con; 已拥有 lvGrp+展示钮
  (state==0「展 示」否则「不展示」, 非 0/1
  亦然) +下一级消耗/满级 list_cost 隐,
  未拥有激活钮+激活消耗; 属性子视图
  FashionAtrrView 代码创建进 fashionAtrrGroup
  合成 FashionAttrSkin 子树: lv>0 当前/下一级
  属性加成双列表 (值色 0xcbc2b2, value2 被
  旧拷贝丢弃), 满级「当前时装已达满级！」,
  lv0「激活后属性加成」橙+说明文案 (套装
  type3 另一版), 当前行空吞标题与说明、
  下一级 attribute 空隐标题而文案全过滤
  标题保持显等怪癖照录; txt_max/txt_get
  活路径从不赋值、人物模型/动作按钮未赋值
  计数显形。旧死代码 OtherPlayerNewFashionView
  (他人时装) 与 FashionListItemSkin 一代皮肤
  不复刻。新增 src/fashion_skin_data.mjs
  (fashionSkinData/fashionListItemsFor/
  applyFashionSkinData/fashionSkinSignature,
  属性文案复用 title 层 titleAttrLine 换值色,
  红点复用 strengthen 层 costAffordable),
  时装三表 config_tables 已解析无需补, check
  加 fashion=sample[0-2|-empty], 切片
  ?skin=fashion 共用覆盖层+500ms 签名重建
  (?skintab=0|1|2 选页签), 数据走真实
  FashionStore+配置表+背包/货币余额。旧
  激活/佩戴/升级发 51/3·2·4、页签/列表点击、
  动作预览/转向属交互层不复刻, 覆盖层只读
  赋值。真实核对 (合成已拥有 type1 首行 lv1
  未佩戴/次行 lv2 佩戴选中 + 合成余额 + 真实
  Fashionattribute/Fashionupgrade/StdItems/
  皮肤): fashion=sample 节点 149、Image 命中
  58/缺失 0、页签项 3/时装项 7/消耗项 1/
  属性项 6、赋值 source 命中 12/未命中 0、
  Label 重测 25/改 11、Image 重测 12/改 8,
  选中 id2 消耗 0/2 属性当前/下一级各 3 行;
  sample1 节点 100 (衣服页签激活态, 说明显)、
  sample2 节点 148 (套装页签 8 项)、
  sample-empty 节点 142 (空 Store 激活态
  消耗 1/1); role=sample (411 节点命中 142)、
  title=sample (55 命中 16)、strengthen=sample
  (93 命中 30)、shop=sample (210 命中 98)
  数字不变。新增 5 项全套 564/564; 未 live
  复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。下一步:
  角色其余子面板 1:1 (转生/经脉/祝福/技能
  等), 或下一个系统面板, 或零区 live 打开
  ?skin=fashion 截图核像素。
- 祝福面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第二十九步, 角色子面板第四个): 核旧
  main.min.js 原文件 BlessView (init/refreshData/
  updateCost/setRedDot/refreshAuto)/
  BlessAttrItemView.dataChanged/
  BlessProgressBar.setProgress/RoleData.
  setBless·getStarLev/BlessMgr.isCanBless·
  isCanBless2·isCanAuto/AttributeData.
  getItemAttStrByType/CrmPU 语言串 -- 星级
  txt_star「祝福星级:N」、txt_blessing
  「祝福值:值/下一级need」(满星只值)、
  txt_desc 回收说明 (blessdown>0 才显, 文案
  「每天0点自动回收N祝福值」无「点」字);
  星图 group_star 十槽 l>20 太阳/l>10 月亮/
  l>0 星星点亮 l-阈值, l==0 十槽 source 全刷
  空串怪癖照录 (真实表满星 20, 太阳档不可达);
  属性行 attrsCur/attrsNext 标题「当前」/
  「下一级」+幸运文案逐下标配对, txt_next
  按「：」拆名幸运才带值段、否则只剩名段
  (标题行只显「下一级」), arrow 恒隐; 消耗
  富文本「消耗:     油数/blessone」够绿不够
  红尾金, icon_1 从不赋值 (皮肤 13003 照旧);
  按钮 label「祝 福」/「自动祝福」(自动中
  「取 消」), isCanAuto 假 btn_bless0 灰滤镜
  runtimeData 透出; 红点 redDot1=isCanBless/
  redDot0=isCanBless2, 未知隐计数; 进度环
  BlessProgressBar 代码创建 (146,123 98x98)
  合成底图/进度图 (scaleX=-1 锚点 49,49),
  扇形遮罩角度按旧公式透出 (0% 终角 270°、
  100% 终角 -90°) 未模拟裁剪显形, starPro/
  arrowImg/txt_get 文案/mcGrp 特效未赋值计数。
  旧死代码 OtherPlayerBlessView (他人祝福)
  不复刻。新增 src/bless_skin_data.mjs
  (blessSkinData/blessListItemsFor/
  applyBlessSkinData/blessSkinSignature, 属性
  文案复用 title 层 titleAttrLine, 消耗数字
  复用 strengthenOverLength), BlessConfig/
  BlesseConstConfig config_tables 已解析无需
  补, check 加 bless=sample[0-2|-empty], 切片
  ?skin=bless 共用覆盖层+500ms 签名重建,
  数据走真实祝福值属性 84+配置表+背包油数+
  转生 (VIP 未接线透出 null)。旧单次/自动
  发 18/1、150ms 定时、获取途径窗、tips、
  eff_zfu 特效属交互层不复刻, 覆盖层只读
  赋值。真实核对 (合成祝福值/油数/转生 +
  真实 BlessConfig/BlesseConstConfig/皮肤):
  bless=sample 节点 61、Image 命中 25/缺失 0、
  属性项 2/星图 10/合成图 2、赋值 source
  命中 12/未命中 0、Label 重测 10/改 4、
  Image 重测 12/改 0, 2 星进度 33%;
  sample1 节点 61 (11 星月亮档进度 62%)、
  sample2 节点 61 (满星 20 进度 100 自动中)、
  sample-empty 节点 50 (值未喂皮肤默认);
  fashion=sample 节点 149 命中 58 数字不变。
  新增 5 项全套 569/569; 未 live 复连,
  浏览器真渲染截图仍待 (本机无 chromium),
  未声称像素对照完成。下一步: 角色其余子
  面板 1:1 (转生/经脉/技能等), 或下一个
  系统面板, 或零区 live 打开 ?skin=bless
  截图核像素。
- 转生面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十步, 角色子面板第五个): 核旧
  main.min.js 原文件 RoleCircleView (init/
  updateView/attrSort/showGetPropsView)/
  RoleCircleAttrItemView.dataChanged/
  AttributeData.getAttrValue/ZAJw.sztgR·MPDpiB/
  MathUtils.GetPercent/CrmPU 语言串 -- txt_circle
  「当前转生等级：N转」; 属性行当前/下一行
  type->value 表逐下一行 type 配对 desc1 带名/
  desc2 不带名, 上限型 (11/15/19/27/23/77)
  getAttrValue 返 null 整行不入列, 下限型
  min-max (attrMinMax 标签)、百分比型
  70/75/6/80/81 GetPercent、其余 +v, 名查不到
  字面 undefined, type75 死变量 m 不显形,
  attrSort 不一致比较器原样调用; 条件组
  txt_level「需要等级：」+levellimit 够金不够
  红, mater1 消耗名+overLength(count) (不含
  持有数, 够 0xd1a977/不够 0xe50000),
  mater2/3 图标+「消耗   ：持有/count」;
  item1/2 为 [] 亦显但不赋文案、item3 须
  item.id 真才显 ([] 隐) 不对称照录, sztgR
  缺行不赋文案且不查余额不灭红点;
  txt_reduceLv 降级文案红字 costlevel, 开服
  天数<openday 红点灭无文案, red=全部条件
  已知且满足 (等级/开服/余额未喂未知计数);
  满转 conditionGroup 隐+txt_max_lev
  「转生已达最大等级」; txt_get_repair
  「获得修为」赋文案但恒隐怪癖照录, txt_get
  文案/mc·upMc 特效未赋值计数。旧死代码
  OtherPlayerCircleView (他人转生) 不复刻。
  新增 src/circle_skin_data.mjs
  (circleSkinData/circleListItemsFor/
  applyCircleSkinData/circleSkinSignature/
  circleAttrValue, 属性名复用 title 层
  TITLE_ATTR_NAMES, 消耗数字复用
  strengthenOverLength, 名/图标复用
  costNameIcon), CircleLevel config_tables
  已解析无需补, check 加
  circle=sample[0-2|-empty], 切片
  ?skin=circle 共用覆盖层+500ms 签名重建,
  数据走真实转生/等级属性+配置表+背包/货币
  余额+开服天数。旧转生发 11/2、打开拉
  26/45、获取途径/兑换窗、tips、eff_zsyw1/
  eff_zs2 特效属交互层不复刻, 覆盖层只读
  赋值。真实核对 (合成转生/等级/开服/余额 +
  真实 CircleLevel/StdItems/NumericalIcon/
  皮肤): circle=sample 节点 37、Image 命中
  8/缺失 0 (空串占位 1=materImg2 的 [] 项)、
  属性项 3/消耗项 3、赋值 source 命中 1/
  未命中 0、Label 重测 12/改 2、Image 重测
  1/改 0, 0 转条件全满足红点显;
  sample1 节点 37 命中 9 (5 转等级/绑金/
  曜石不足红点灭)、sample2 节点 37 命中 7
  (18 转满转条件组隐)、sample-empty 节点
  25 (转生未喂皮肤默认); bless=sample 节点
  61 命中 25 数字不变。新增 5 项全套
  574/574; 未 live 复连, 浏览器真渲染截图
  仍待 (本机无 chromium), 未声称像素对照
  完成。下一步: 角色其余子面板 1:1
  (经脉/技能等), 或下一个系统面板, 或零区
  live 打开 ?skin=circle 截图核像素。
- 经脉面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十一步, 角色子面板第六个):
  核旧 main.min.js 原文件 MeridiansView
  (initUI/updateData/initData/updateButton/
  setAttribData/onTabTouch)/MeridiansData.
  getMeridiansAttrib/MeridiansAttrItemCur·
  NextView.dataChanged/MeridiansItemView/
  MeridiansLevelView.setLevelValue 拆字/
  MeridiansLevelItem.dataChanged/
  NGEquipTab.dataChanged/AttributeData.
  getItemAttStrByType·formatDoubleAttr/
  isCheckOpen/CrmPU 语言串 -- r=等级%10,
  btnUp「突破」(r=9)/「冲穴」, 连线九条
  Meridians_xian_1/2 裸名 (r>o+1 点亮),
  穴位十点 item 显=(满级且 r=0)||r>=o、
  bg 反之, 火球特效只透出 eff 标记;
  等级数字拆字 (10 不推十位 1、100 推
  1+11、101 补 0) +尾「ji」逐字
  Meridians_jie_*; 属性双列当前带名/
  下一无名无 +, 双值型只有上限型出行
  (76 下限过滤, 当前带 attrMinMax 标签、
  下一只 min - max), 百分比两表差
  64/86/88/140, 名查不到字面 null,
  value2 富文本标记平文赋值怪癖照录,
  arrow 从不赋值; 条件 txt_level
  「需要转生：」+下一行 circle 够绿
  0x28ee01 不够红, materImg 消耗图标+
  costLabel 持有/count 不够持有段红+
  txt_get_repair「获取道具」显, 红点=
  转生够且消耗够, 消耗只取 cost[0];
  满级 txt_level 空、消耗/按钮/下一列/
  红点隐、maxTipsLabel「内功已达最大
  等级」显 (覆盖皮肤「消耗：」)、
  gCurList.x=110 当前列右移; 内功页签
  equipOpenBS 存在才建, 开服>=openDay
  推装备/宝石页签并显 neiGongBtn 选中
  末项, grp 恒隐, NGEquipView 内容/
  effGp·effGp0/tipsGP·roleGP 特效未
  赋值计数 6。旧死语言串 NeedLevel/
  OpenDay/CostExp 等不复刻。新增
  src/meridian_skin_data.mjs
  (meridianSkinData/meridianListItemsFor/
  applyMeridianSkinData/
  meridianSkinSignature/meridianAttrLine/
  meridianLevelDigits, 属性名复用 title
  层 TITLE_ATTR_NAMES, 名/图标复用
  costNameIcon), MeridiansConfig/
  MeridiansSetConfig config_tables 已
  解析无需补, check 加
  meridian=sample[0-2|-empty], 切片
  ?skin=meridian 共用覆盖层+500ms 签名
  重建, 数据走真实经脉属性 105+转生+
  配置表+背包/货币余额+开服天数。旧
  升级发 11/4、获取途径窗、tips、内功
  组开关、突破动画 eff_jm_tpcg/renwu
  属交互层不复刻, 覆盖层只读赋值。
  真实核对 (合成经脉等级/转生/开服/
  余额 + 真实 MeridiansConfig/
  MeridiansSetConfig/StdItems/皮肤):
  meridian=sample 节点 234、Image 命中
  89/缺失 0 (空串占位 9), 当前/下一
  属性项 4/4、数字 2/穴位 10/连线 9/
  页签 2、赋值 source 命中 16/未命中 0、
  Label 重测 13/改 5、Image 重测 16/
  改 3, 9 级突破条件全满足红点显;
  sample1 节点 224 命中 81 (0 级转生/
  内功丹不足红点灭、开服 3 内功未开
  无页签)、sample2 节点 224 命中 85
  (100 级满级下一列隐当前列右移)、
  sample-empty 节点 200 命中 74 (经脉
  未喂皮肤默认); circle=sample 节点
  37 命中 8 数字不变。新增 5 项全套
  579/579; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium), 未声称
  像素对照完成。下一步: 角色其余子
  面板 1:1 (技能等), 或下一个系统
  面板, 或零区 live 打开
  ?skin=meridian 截图核像素。
- 技能面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十二步, 角色子面板第七个):
  核旧 main.min.js 原文件 RoleBasicSkillView
  (open/init/updateSkillList/updateSkill/
  onGetProps/callFunc)/RoleSkillItemView
  (childrenCreated/dataChanged/
  showGetPropsView/onClickHandler)/
  RoleSkillDescView.setData (tips 不复刻)/
  SettingStore.getSkillKey/GlobalStore.
  checkOpen (isCheckOpen)/CrmPU 语言串
  System5「技能」/System6「通用」/
  Omission_txt6「未学习」-- 遍历 SkillConf
  全表: isCheckOpen(isShowNeed, 真实表只有
  zsLevel/ngLevel) 且 !isDelete 且职业匹配
  或 vocation=0, type0 职业页 skillClass=1/
  type1 通用页 skillClass=3 (class2 怪技能
  两页不出); level=已学或 0, icon=当前级
  skillName、未学取下一级, isMax=无下一级,
  dragName=skillIcon_+skillType+行序,
  state=快捷键位无键 -1; 升级判定逐条
  upgradeConds 首个不满足 break 记
  errorType: cond1 等级/4 转生/6 经脉不足
  isUpgrade 与红点同灭, cond2 绑金/3 物品
  不足只灭红点 isUpgrade 保持真 (点升级走
  获取途径窗), 无下一级/无条件恒假,
  !isRedDot 只灭红点; 行赋值 icon/名/红点/
  txt_desc=!skillType「被动技能」不改字/
  btn_key=skillType 且非手机「快捷设置」/
  txt_max=isMax/升级钮=!isMax/keyLab 键位
  1-6,Q,W,E,R,T,Y, 已学 txt_level=Lv N
  (满级隐), 未学「未学习」+灰滤镜透出+
  icon_group/btn_key 隐+keyLab 不赋值,
  bg/rect/txt_get 从不赋值皮肤默认照旧,
  未赋值计数 4 (txt_get/tips 窗/拖拽第二
  图标/升级特效)。旧死代码 maxHight/
  titleStr/ruleId/lhLevel/csLevel/SKILL_BG/
  callFunc 不复刻。新增
  src/skill_skin_data.mjs (skillSkinData/
  skillListItemsFor/applySkillSkinData/
  skillSkinSignature/skillItemView),
  SkillConf/SkillsLevelConf config_tables
  已解析无需补, check 加
  skill=sample[0-2|-empty], 切片
  ?skin=skill (?skintype=1 通用页) 共用
  覆盖层+500ms 签名重建, 数据走真实已学
  技能 5/1+5/2 合并+职业/等级/转生/经脉/
  绑金属性+配置表+背包物品数+快捷键位+
  sys26 开放判定。旧升级发 5/3、获取途径
  窗、快捷键设置、拖拽技能栏、hover/手机
  tips、eff_jnsj 特效属交互层不复刻,
  覆盖层只读赋值。真实核对 (合成职业/已学/
  属性/余额 + 真实 SkillConf/
  SkillsLevelConf/StdItems/皮肤):
  skill=sample 节点 169、Image 命中
  43/缺失 0 (空串占位 10),
  技能项 10 (战士 2,3,4,5,6,8,81,82,83,89)
  红点 6、赋值 source 命中 10/未命中 0、
  Label 重测 33/改 1、Image 重测 10/改 0;
  sample1 节点 217 命中 55 技能项 13
  (通用页) 红点 10、sample2 节点 105
  命中 27 技能项 6 (低等级经脉未开行不出)
  红点 1、sample-empty 节点 9 命中 3
  (职业未喂皮肤默认); meridian=sample
  节点 234 命中 89 数字不变。新增 5 项
  全套 584/584; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium), 未声称像素
  对照完成。下一步: 角色其余子面板 1:1,
  或下一个系统面板, 或零区 live 打开
  ?skin=skill 截图核像素。
- 神魔面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十三步): 核旧 main.min.js
  原文件 GhostView (initUI/open/updateView/
  updatelistCost/onBarItemTap/onGetProps/
  getCostObj/clickFunction/upPost/upPost2/
  autoUpPost/post_31_2)/ResonateItemRender.
  dataChanged·isAuto/ResonateItem2Render.
  dataChanged/TradeLineTabView.dataChanged/
  FourImagesCostItem.dataChanged/ItemBase.
  dataChanged/GetPropsView.getPropsTxt/
  GhostMgr.getRed/AttributeData.
  getItemAttStrByType/CrmPU 语言串
  Ghost_TITLE「神魔」/TABl「神魔之体」
  (拼写怪癖)/TAB2「神魔共鸣」/TAB3
  「神魔说明」/TAB4「神魔保险」/DESC/
  DESC2/DESC3「Lv.%s」/DESC4-11/DESC13/
  Btn「修 炼」/Btn2「前往领取」/Btn4
  「自动修炼」/Btn5「取消自动」--
  主入口 GhostSkin 四页签 (RoleGhostView
  是角色页神魔节非本面板): open
  selectIdx=0、checkYes 复位假、
  DemonsReplaceConfig 取末行拼 lbMoney
  「使用元宝代替神魔结晶，50元宝/个」、
  静态文案与 info2 共鸣行 (kind0 逐级拼
  kind1)/info3 titleattr 行; updateView
  四组显隐=页签, 逐 pos 已激活取当前行/
  未激活取 lv0 行+getRed 红点 (dotImage
  随之), attr 单条文案 type79「吸血」
  替换「吸血效果」, 共鸣 l=min (任一未
  激活 0, 初值 999 残留怪癖)/p=max 双项
  加成三处 desc2 同赋; 行 nameImage=
  sm_t+id/totallyImage=nBless>=10000/
  lvLabel/修炼·自动修炼钮/红点; 保险页
  img=t_shenmo_+pos/bar=nBless/10000
  thumb 比例宽/lab 成功率公式; 消耗区
  cfgCur 为末 pos 当前行泄漏怪癖、
  info1_Item 组永隐照录 (槽赋值仍做)、
  cfgCur 只在 type 真值 cost 时赋值、
  txt_get 走 getPropsTxt 路由表、
  listCost FourImagesCostItem 余额/需求
  够绿不够红; 未赋值计数 5 (GhostAuto
  窗/获取途径·VipView 窗/payResultMC
  特效/ItemBase itemEff/ProgressBar
  labelDisplay)。新增
  src/ghost_skin_data.mjs (ghostSkinData/
  ghostListItemsFor/applyGhostSkinData/
  ghostSkinSignature), config_tables 补
  ghostLevelRows 访问器 (四表原解析够用),
  check 加 ghost=sample[0-3|-empty], 切片
  ?skin=ghost (?skintab=0-3 选页签) 共用
  覆盖层+500ms 签名重建, 数据走真实
  GhostStore 31/1+demons 四表+转生/背包
  结晶数/余额+开服天数+元宝代替勾选/
  自动中 pos。旧修炼/自动发 31/2 与
  150ms 定时、GhostAutoView、获取途径
  窗、VipView、hover tips、payResultMC
  属交互层不复刻, 覆盖层只读赋值。真实
  核对 (合成等级/祝福/余额 + 真实 demons
  四表/StdItems/皮肤): ghost=sample
  节点 250、Image 命中 87/缺失 0 (空串
  占位 2), 页签 4/神魔项 5/消耗项 2/
  共鸣项 10/称号属性项 6/红点 2/保险条
  5、赋值 source 命中 17/未命中 0、
  Label 重测 66/改 42、Image 重测 19/改
  3; sample1/2/3 节点同 250 (不可见
  179/189/171 四组显隐), sample-empty
  节点 134 命中 46 (配置未喂皮肤默认);
  skill=sample 节点 169 命中 43 数字
  不变。新增 5 项全套 589/589; 未 live
  复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=ghost 截图核像素。
- 兵魂面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十四步): 核旧 main.min.js
  原文件 SoldierSoulWin (initUI/
  setViewTabInfo/open/updateView/
  updateWeaponTabRed/updateViewTabRed)/
  SoldierSoulTabWin.dataChanged·refreshRed/
  SoldierSoulTabBarWin.dataChanged/
  SoldierSoulOrderView·LevelView (open/
  updateView/updateCostList)/
  SoldierSoulUpStarView (updateViewInfo/
  replaceItem/updateCost/upStarAttrBind)/
  SoldierSoulUpRefineView (updateInfo/
  updateViewInfo/refiningBind/
  refiningNewAttrBind/replaceItem/
  updateCost)/SoldierSoulMoneyItem.
  dataChanged/SoldierSoulMgr.
  getWeaponTypeRed·getIsUpLv/
  FourImagesAttrItemCur·NextView/
  FourImagesCostItem/ForgeRefiningCurr·
  NewAttrItem·CostGoodsItem/
  ForgeUpStarNextAttrItem/ItemBase/
  GetPropsView.getPropsTxt/AttributeData.
  getItemAttStrByType·formatDoubleAttr·
  getRiningItemAttStrByType/ZAJw.isRedDot/
  mAYZL.isCheckOpen/MathUtils.GetPercent/
  hETx.getCStr·qYVI/CrmPU 语言串
  System99「兵魂」/SoldierSoul_Text1-4/
  MaxText「已达满级」/FourImages_MaxText
  「已达满阶」/Common_155/161/230/
  Omission_txt59/60/142/143/144/
  Refining_Text2/3/Chine_Number_0-99--
  主入口 SoldierSoulWinSkin 左 weaponTab
  四武器 (tabImg/wpname 图片名) + 右
  tabBar 四视图页签 (soulWpViewConfig
  经 isCheckOpen(showLimit) 过滤, 真实表
  升星/洗炼 zsLevel4, txtIcon=icon+1/2),
  子视图旧代码按 view 类动态创建塞
  infoGrp 不在 Win EXML 引用闭包: 调用方
  按 viewSkinClass 另建子清单 apply 合并
  (偏移+curPanel 路径, 序在 tabBar 前);
  红点 getWeaponTypeRed kind1 升阶/kind2
  升级 (limit 阶门槛) isRedDot 余额判定,
  weaponTab refreshRed(lastIndex+1) 下标
  非 view type 照录, redPoint1/2 任一红;
  升阶 curOrder 中文数字+「阶」/buffattr
  双色富文本特殊列 (真实表仅 pos4 血饮,
  pos1 只有 buffid 不出列)/
  verticalCenter 65.5 覆盖皮肤 17、buff
  时 18; 升级 weaponTips 仅 id4
  sw_bh_Lv_4 其余空串, 满级 lbMax 武器名
  +「已达满级」; 升星星图 <7 forge_xx1
  否则 xx2/双值属性行无色平文/rateLabel
  成功率+「失败会降星哟」/itemIcon 硬
  编码数组; 洗炼 attrColor 十进制色/
  未映射平文多空格/待替换 sort 无同
  type 残留升箭头/top==refine 视空/
  auto·fail 回包态注入; listGoods type>0
  只显 count 不显持有、十进制够/不够色,
  listMoney「80元宝/个替换救主灵刃」
  十进制色+勾选掩码 seletePos; 富文本
  十进制/十六进制色+段间单竖线+末段无
  闭合本层 soulRichSegments 解析;
  未赋值计数 9 (weaponMc 特效/
  payResultMC/获取途径窗/洗炼详情窗/
  替换确认窗/规则 tips 窗/ItemBase
  itemEff/lbIsMoney/arrow)。新增
  src/soldier_soul_skin_data.mjs
  (soldierSoulSkinData/
  soldierSoulListItemsFor/
  applySoldierSoulSkinData/
  soldierSoulSkinSignature), config_tables
  soul* 访问器已齐无需补, check 加
  soldiersoul=sample[0-3|-empty], 切片
  ?skin=soldiersoul (?skintab=0-3 选视图/
  ?skinweapon=1-4 选武器/?skinreplace=
  替代勾选) 共用覆盖层+500ms 签名重建,
  四子视图皮肤+闭包一并拉齐, 数据走真实
  SoldierSoulStore 58/1+soul 七表+背包/
  余额+转生/等级/开服开放条件。旧升阶/
  升星/升级发 58/2、洗炼 58/3、替换确认
  +58/4、获取途径/详情/规则窗、hover
  tips、payResultMC/weaponMc 特效属交互
  层不复刻, 覆盖层只读赋值。真实核对
  (合成阶/星/级/洗炼串/余额/转生 + 真实
  soul 七表/StdItems/皮肤): sample 节点
  128、Image 命中 47/缺失 0, 武器/视图
  页签各 4/属性项 2/buff 项 6/消耗项 1/
  红点 2/子节点 58、赋值 source 命中
  18/未命中 0、Label 重测 13/改 11、
  Image 重测 18/改 2; sample1 节点 124
  命中 49 属性项 6 红点 1、sample2 节点
  158 命中 69 (空串占位 2) 属性项 7/
  物品项 2/替代项 2/星图 12、sample3
  节点 152 命中 67 (空串占位 2) 属性项
  6/物品项 2/替代项 2、sample-empty 节点
  26 命中 4 (配置未喂皮肤默认+标题);
  ghost=sample 节点 250 命中 87 数字
  不变。新增 5 项全套 594/594; 未 live
  复连, 浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=soldiersoul 截图核像素。
- 任务面板 1:1 数据赋值层+切片接线 (2026-12-27,
  1:1 界面重写第三十五步): 核旧 main.min.js
  原文件 VrAZQ (getTaskArr/
  getActTaskDataArr/sortFun) / MainTaskWin
  (initUI/open/updateTask/
  updateNearTeamList/updateTeamState/
  onClick/changeTaskPanel) /
  MainTaskItemView.dataChanged·
  setConveyInfo / TeamMainItemView.
  dataChanged / TaskInfoWin.open /
  hETx.qYVI·generateTextFlow1。主入口是
  主界面右侧任务栏 MainTaskWinSkin
  (PC 版; PhoneTaskSkin 手机版非本层),
  btnSelect 1=任务页/2=队伍页+isUnfold
  收起态, 接任务窗 TaskInfoWin 皮肤
  TaskInfoWinSkin2 (旧构造写死,
  TaskInfoWinSkin 无引用旧版不赋值)。
  赋值规则: getTaskArr 主线在前支线
  completeSign 优先 (支线同标记旧
  sortFun 返回 undefined 本层按 taskID
  稳定化) 后 concat 活动提示行
  (type1 活动次数/2 Boss 次数/3 直推/
  4 开放条件, 注入未喂计数不推, 真实
  表 9 行全 type4); 任务行 completeImg
  =completeSign、taskName 富文本、
  flyshoes 看配置不看下发字段显飞鞋
  「免费传送」、task 进度后缀 schedule
  拼 (value/limit) 或 levelTaskschedule
  拼「还需N经验」(LevelUpExp 累加),
  needitems 运行时新建 Label 持有色
  十进制够白不够红 (本体不在清单,
  数据透出计数), teleport 按 id-1
  点亮 taskSend0-5 (id 超界旧抛错本层
  计数), tips/accept·complete 按钮
  「接受/完成任务」下划线, 缺行整行
  不赋计数; 活动行后缀非 type4 拼
  「(times次)」缺首竖线怪癖照录
  (type3 无 times 拼 undefined、名字
  无尾竖线只剩后缀); 队伍页空/1-3/
  满员 btnGrp/btnGrp1/slidingImg 三态,
  isTeam「允许组队」selected=16/9,
  队伍行队长图/转级文案/职业图在线
  m_task_zy{n} 离线加 h 后缀+灰名/
  hpBar 百分比; 接任务窗 title=NpcName、
  desc 富文本、taskbutton 定 sureBtn
  「完成/接受任务」与 taskAims 显隐、
  rewardList=awarddisplay ItemBase
  赋值、rewardImg 非空显、autoTask
  先隐。富文本 taskRichSegments 照
  hETx 段规则 (C 色/U 下划线/E 事件/
  S 字号, &T: 二次出现截断)。未赋值
  计数 5 (effGrp 特效/autoTask 倒计时/
  ItemBase itemEff/needitems Label
  本体/isSelectImg hover 选中框)。
  新增 src/task_skin_data.mjs
  (taskSkinData/taskListItemsFor/
  applyTaskSkinData/taskSkinSignature/
  taskRichSegments), config_tables
  taskView 扩 schedule/needitems/
  teleport/按钮/tasktarget/
  awarddisplay 等字段+activityPromptList,
  check 加 task=sample[0-2|-empty], 切片
  ?skin=task (?skintab=0 任务页/1 队伍
  页/2 接任务窗, ?skininfo=id:state
  选窗目标, ?skinfold=1 收起) 共用
  覆盖层+500ms 签名重建, 数据走真实
  TaskStore 6/1+三表+等级/经验+持有+
  TeamStore+开放条件。旧点任务传送
  6/5、交任务 6/2、邀请开 TeamView、
  自动任务特效属交互层不复刻, 覆盖层
  只读赋值。真实核对 (合成任务条目+
  队伍 2 人 + 真实 TaskDisplay/
  ActivityPrompt/LevelUpExp/皮肤):
  sample 节点 655、Image 命中 77/缺失
  0 (空串占位 3), 任务项 6/活动项 9/
  队伍项 2/needitems 标签 2/传送标签
  6/完成图 1, 赋值 source 命中 2/未
  命中 0、Label 重测 44/改 20、Image
  重测 2/改 0; sample1 同数字队伍页;
  sample2 接任务窗节点 66 命中 24
  奖励项 5 赋值命中 10/0; sample-empty
  节点 52 命中 9 (配置未喂皮肤默认+
  队伍空态); ghost=sample 节点 250
  命中 87 数字不变。新增 5 项全套
  599/599; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium), 未声称
  像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=task 截图核像素。
- 设置面板 1:1 数据赋值层+切片接线
  (2026-12-27, 1:1 界面重写第三十六步,
  系统面板): 核旧 main.min.js 原文件
  SetUpView (tabAry 基础/系统/物品/药品/
  保护/挂机/回收七页签, 与 BRMgl 分组号
  不一致照录; reset 回收页隐, helpBtn
  回收 ruleId71/物品药品保护页签+25/
  其余隐, bg2 系统页高 500 其余 568 且
  恒隐只赋高) / SetUpBaseView
  (basicsLab/labAry 运行时 QuickLabel
  合成 Label 节点) / SetUpCheckBoxEui
  (label 富文本, CheckBox2 无
  upAndSelected 选中回退 down 换
  com_gou_2) / SetUpBasics (八勾选
  key1/2/3/4/5/7/12/13, counterAtk
  dataObj=[8] 与 key12 错位, 职业
  skills1/2/3 已学才建 skillGroup
  运行时勾选本体计数) / SetUpSystem
  (十勾选+摇杆仅手机 rocker1=!Rocker,
  dataObj[10]/[11] 错位, closeMap 写死
  「屏蔽地图」) / SetUpItem+SetUpData+
  SetUpItemView (openDay/type 过滤,
  setData 覆写 idx=列表序定 bg 奇偶,
  65533 紫名其余黄, pickUp/tabRed
  本体隐但快速标签显, 下拉构造器死
  列表被 ItemTypeConfig 覆盖) /
  SetUpDrugs+ComHSlider (Per/Blood
  单选组显隐两假默认两真后胜, 五滑杆
  key1/2/3/4/21 floor%, 十输入合成
  标签, labGroup 死组不赋) /
  SetUpProtect+SetDropDownView (下拉恒
  显技能 55 回城/58 随机与存值无关,
  存值异常 autoFix 透出不发包) /
  SetUpAI (三职业 jobGrp, 道士
  taoistArr 重排 x30/y18+60i 噬血术
  学了才插入, cureGrp/isAutoRelease
  Arr2 死组恒隐赋值仍做, 捡取皆假
  autoFix 布尔 true 照录) /
  SetUpRecycleView+Item+ItemCheckBox
  (组首行 title, ShowLimit 过滤,
  VipLV 遮罩, smartRecycle 特权态
  才赋 selected)。未赋值计数 5
  (skillGroup 勾选本体/effGrp 特效/
  labGroup 死组/cureGrp 显形/
  isAutoReleaseArr2 死下拉); 全部
  勾选/滑杆/输入/下拉/恢复默认发
  17/4·17/5·17/7·17/6 与画质缩放
  音效副作用 (含 closeEff 穿透怪癖)
  属交互层不复刻, 覆盖层只读。
  新增 src/setting_skin_data.mjs
  (settingSkinData/settingListItemsFor/
  applySettingSkinData/
  settingSkinSignature), config_tables
  扩 basicsSettingView/systemSettingRow/
  itemTypeRows/recyclingSettingGroups,
  skin_view 嵌套 List 缓存按 path 区分
  +同节点测量重入防递归, check 加
  setting=sample[0-6|-empty], 切片
  ?skin=setting (?skintab=0-6/
  ?skinitemtype=id) 共用覆盖层+500ms
  签名重建, 子页七皮肤+闭包拉齐合并
  pageGrp, 数据走真实 SettingStore
  17/3+五表+职业/已学/开服/特权态
  (vipLv 未接线计数)。真实核对
  (合成 17/3 帧+真实五表, 道士开服
  10 天): sample 基础节点 96、Image
  命中 28/缺失 0、页签 7/勾选 8/快速
  标签 2/技能勾选 1、赋值 source 命中
  8/0、Label 重测 19/改 19; sample1
  系统节点 113 命中 35 勾选 12;
  sample2 物品节点 3779 命中 1261
  物品项 409/下拉项 7/勾选 822、赋值
  命中 1231/0; sample3 药品节点 167
  命中 50 滑杆 5/输入 10; sample4
  保护节点 91 命中 31 autoFix 2;
  sample5 挂机节点 168 命中 44 勾选
  9; sample6 回收节点 484 命中 79
  组 4/勾选 57、赋值命中 58/0;
  sample-empty 节点 95 命中 28;
  task=sample 节点 655 命中 77 数字
  不变。新增 5 项全套 604/604; 未
  live 复连, 浏览器真渲染截图仍待
  (本机无 chromium), 未声称像素对照
  完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=setting 截图核像素。
- 聊天面板 1:1 数据赋值层+切片接线
  (2026-12-28, 1:1 界面重写第三十七步,
  系统面板): 核旧 main.min.js 原文件
  ChatWinView (ChatWinSkin 七页签全部/
  世界/行会/组队/私聊/个人/系统无附近
  页签, 切页 getChatMenuId 同步发送频道
  0/5/6 页不动, 系统页 currentState 与
  个人同 personal, open 复位发送世界与
  皮肤默认「附 近」不一致, 三勾选
  selected=!isClose 频道) / ChatView
  (ChatSkin 主界面综合流, channelID 初值
  附近, chanArr 五图下拉与菜单图两套,
  输入宽 480/507 两处不一致) /
  chatListItem.dataChanged (系统提示
  systemGrp 显+txtGrp 右移+白字红底,
  私聊 isMe 双空格/来信 [Lv]=>, 世界黄
  bg197/队伍 bg15035136/私聊 bg6357187,
  蓝黑棕三色实为白照录, 个人绿无发送
  者, 系统6/活动7 无分支空白行, 表情
  E:}{; 任意位置触发 ico=substr(5),
  chaoWan logo/QQ 蓝钻位段) / ChatModel
  各频道 200 系统无上限 / ChatMgr 关闭
  态入流过滤 (ChatStore 未记只赋勾选
  计数显形) / 表情 face_0..42 赋图
  43..48 恒隐、phoneFaceGrpup 从不赋值。
  未赋值计数 5 (手机表情组/菜单动画/
  滚动条 thumb/nearBy 默认图/输入右移
  矩形); 发送 9/1/双击私聊/物品链接
  9/6/勾选开关/菜单表情开合属交互层
  不复刻, 第三方上报永不复刻, 覆盖层
  只读。新增 src/chat_skin_data.mjs
  (chatSkinData/chatRowFor/
  chatListItemsFor/applyChatSkinData/
  chatSkinSignature), check 加
  chat=sample[0-7|-empty], 切片
  ?skin=chat (?skintab=0-6 页签/7 主
  界面, ?skinchannel=0-4) 共用覆盖层
  +500ms 签名重建, 数据走真实
  ChatStore。真实核对 (合成十条消息):
  sample 全部节点 452、Image 命中
  152/缺失 0 (空串占位 65), 消息项
  10/页签 7/菜单 5/表情图 43/系统行
  1/表情行 1, 赋值 source 命中 44/0、
  Label 重测 25/改 14、Image 重测
  44/改 0; sample1 世界节点 300 命中
  120 行 2; sample4 私聊节点 300 命中
  119; sample6 系统节点 281 命中 115
  行 1; sample7 主界面节点 351 命中
  135/缺失 0, 消息 10/菜单 5/下拉 5,
  赋值命中 55/0; sample-empty 节点
  262 命中 111; setting=sample 节点
  96 命中 28 数字不变。新增 5 项全套
  609/609; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium), 未声称
  像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=chat 截图核像素。
- Boss 面板 1:1 数据赋值层+切片接线
  (2026-12-28, 1:1 界面重写第三十八步,
  系统面板): 核旧 main.min.js 原文件
  BossView (BossSkin 标题「首领」, 页签
  tabBarDic 键序神装/boss_tab_classic/
  reinstall/Lord/禁地/个人, bossList
  有该 mold 才出页签、mold6 等级门槛
  pidlevel999 恒不出; 页签数据为字符串
  本身, CommonTabBarWin 赋 txtIcon=
  data+"1"/"2", 神装/禁地中文拼图资源
  缺失照录; mold1 切 magicBossGp、6 切
  personalGp、其余 commonGp, setId 设
  txt_get 仅 mold5 显与 helpBtn ruleId
  58/44/45/46/47/79 及位置) /
  BossListView (creatItem mold1 名取
  Scenes/其余 Monster、hp 取 Props、
  isSelected 去重前按 bossId 下标定
  找不到首行、getNoRepeat 同 entityid
  保留晚刷且 mold1 无 entityid 单行也
  被删) / BossItemView (bg 选中 bg1/
  未选 bg2、icon=monhead+modelid、vip
  图 bs_tq_N, mold2/3 刷新倒计时
  format_17/format_5 拼「刷新时间/
  N天后刷新+剩余」openday 门只管追加
  段、已刷新绿字, mold4/5/6 怪物血量,
  mold1 monsterName 无字段拼 undefined,
  其他 mold 无分支保持皮肤默认) /
  refreshContent (btn_go delivery>0、
  btn_go2 delivery0+flytab 真实配置恒
  隐、txt_infos=describe、txt_trans2
  flydesc 假时文案不动、txt_trans vip
  专属传送/今日快捷挑战次数+delivery
  Time、空列表 bossId NaN 空态) /
  BossDropItemView (type0 StdItems
  quality/icon、type 非 0 NumericalIcon
  且 bg 恒 quality_0、count overLength)。
  本轮只做主面板+common 组赋值, magic
  (MagicBossView/MagicBossSkin) 与
  personal (PersonalBossView/
  PersonalBossSkin) 两子窗只切组显隐、
  赋值留待后续; 未赋值计数 4 (两子窗/
  txt_get 文案/滚动条 thumb, vipName
  未接线另计)。点页签/点行/btn_go 发
  49/2/飞鞋窗/获取途径窗属交互层不
  复刻, 覆盖层只读不发 49/1。新增
  src/boss_skin_data.mjs (bossSkinData/
  bossRefreshText/bossFormat5/17/
  bossListItemsFor/applyBossSkinData/
  bossSkinSignature), check 加
  boss=sample[0-4|-empty], 切片
  ?skin=boss (?skintab=0-5 页签、
  ?skinserial= 选中) 共用覆盖层
  +500ms 签名重建, 数据走真实
  BossStore+配置。真实核对 (真实
  BossConfig 全 51 行合成条目, 等级80
  开服10天): sample 神装组节点 157、
  Image 命中 50/缺失 4 (神装1/2、禁地
  1/2 页签中文拼图), 页签 5/行 0
  (mold1 去重全删)/掉落 0, 赋值命中
  6/4; sample1 经典节点 454 命中
  195/4, 行 11/掉落 18, 赋值命中
  69/4、Label 重测 42/改 12、Image
  重测 73/改 29; sample2 重装节点 409
  命中 170/4 行 6; sample3 领主节点
  592 命中 265/4 行 19 掉落 24 赋值
  命中 92/4; sample4 禁地节点 369
  命中 150/4 行 4; sample-empty 节点
  132 命中 34/0; chat=sample 节点 452
  命中 152 数字不变。新增 5 项全套
  614/614; 未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium), 未声称
  像素对照完成。
  下一步: Boss magic/personal 子窗
  1:1, 或下一个系统面板, 或零区 live
  打开 ?skin=boss 截图核像素。
- Boss magic/personal 子窗 1:1 赋值层+
  切片接线完成(2026-12-28, 1:1 界面重写
  第三十九步): 核旧 MagicBossView
  (initData/creatItem/sort2/bindGoodsList/
  onItemTap) / MagicBossItemView
  (dataChanged/transShow) / BossData.
  getMagicBossCfgList / PersonalBossView
  (initUI/setData/sortByOpenDay/callfunc/
  refreshContent, 复用 BossListView/
  BossDropView)。magic 行名取 Monster.
  name (与 common mold1 场景名不同)、
  sort2 死赋值后实际按 ready
  (refreshTime==0 且转生/等级达标)
  符号乘门槛降序、txt_trans 只赋首行
  「神装BOSS次数」点行不更新、刷新文案
  非天无色码前缀、已刷新两标隐、
  txtNeeds 双 0 拼「0转」、hpBar
  maximum/value、txt_taget 超门槛显
  「N级/转开放」; list0/1/2 =
  showascription/showbrave/showpartake,
  真实 mold1 六行三字段全缺旧返回
  undefined, 空列表+show缺 3 计数显形。
  personal 行 openday 降序 (比较器永不
  返 0)、drop_list=dropId/award_list=
  firstprize、red=deliveryTime>0、
  txt_trans.visible=delivery>0、空态
  txt_trans2 也清; txt_skill_desc=
  「击杀10000只开启下一档BOSS」富文本,
  slider 按选中 serial+1 配置行公式
  (真实首行 39+1=40 为 mold4 openday0,
  开服 10 天算得 88 照录), txt_slider
  赋值但 visible 旧从不置真。同名节点
  (txt_trans/btn_go 等) 按祖先组作用域
  赋值, 子窗 List 按 path 区分
  (personal 与 common 同名 item_list/
  drop_list)。未赋值计数 4->2
  (txt_get 文案/滚动条 thumb, vipName
  未接线另计); 自己等级/转生未知、
  开服天数未知、缺行/show 缺字段另计数。
  切片 ?skin=boss 传自己转生
  AP_ACTOR_CIRCLE, ?skintab/?skinserial
  自动受益 (personal 页签真实
  pidlevel999 恒不出); check
  boss=sample[0-5|-empty], case5 合成
  等级 999 过门槛覆盖 personal 路径。
  真实核对 (真实 BossConfig 全 51 行
  合成条目, 等级 80/转生 3/开服 10 天,
  case5 等级 999): sample 神装节点 247、
  Image 命中 86/缺失 4, 页签 5/magic 行
  6 (选中 serial29)/magic 格 0
  (show 缺 3), 赋值命中 18/4、Label
  重测 19/改 7、Image 重测 22/改 0;
  sample1-4 common 数字不变 (节点
  454/409/592/369, 行 11/6/19/4);
  sample5 个人节点 396 命中 162/缺失 6
  (多个人 1/2 中文拼图), 页签 6/
  personal 行 4/掉落 16/首奖 2,
  slider 88, 赋值命中 50/6、Label 重测
  30/改 6、Image 重测 56/改 22;
  sample-empty 节点 132 命中 34/0;
  chat=sample 节点 452 命中 152 不变。
  新增 5 项全套 619/619; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1, 或零区
  live 打开 ?skin=boss 截图核像素。
- 私人交易面板 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十步): 剩余面板中选最小的
  private_deals (drop 旧无面板皮肤、
  pk_kuafu 只有 KuanFuView 加载屏、
  activity 多系统多皮肤), 核旧
  PrivateDealsWin (open/agreeTrade/
  updateMy/OtherData/changeMoney/
  changeOtherMoney/changeLock/
  getPlayerRoleInfo/setMy/OtherMoney
  Count) / IsAgreeTransView.open /
  ItemBase.dataChanged / moneyPanel
  .setData/setCount / RuleTipsButton
  .ruleDesc / CommonUtils.zhuanhuan /
  ClwSVR.getMoneyColor。主窗
  PrivateDealsWinSkin: playerName
  三态 (交易中「名 N转M级」/发起
  Common_44 等待/无参数 Common_215
  选择), myName「名  N转M级」两
  空格, 双方 5 格 ItemBase (空格
  quality_0/空 icon/空 count, 极品
  topLine 松比较、星 wStar>0 显且
  隐藏也赋 +N, 缺 StdItems 行
  bg/icon/count 保持皮肤默认
  quality_1/11000/"30" 不赋值,
  wItemId=0 旧守卫不赋值, itemEff
  特效计数), 货币 moneyPanel
  (wing=元宝4/gold=金币1, icon 按
  NumericalIcon 行 id-1 取 iconArr,
  缺行保持 icon_jinbi, count 富文本
  色分档含负数落红、zhuanhuan
  千分位), 输入框 open 清空覆盖
  皮肤 "0", ruleTips.ruleDesc=
  taxconfig.rule2; 锁定 myLock/
  trading 按 isLock 派生 (旧点击
  本地切换不等 13/8), changeLock
  只置真不复位、otherLockBtn label
  重开不复位残留怪癖标注; 未交易
  按 open 重置态呈现, Store 残留
  格/货币计数。同意窗
  IsAgreeTransPanel: 标题 System44
  「邀请交易」, tradingLab=首条
  邀请名+Common_46, 无邀请不赋值。
  未赋值计数 sample 3 (缺行格/
  wItemId0/itemEff)。切片
  ?skin=privatedeals (?skintab=1
  同意窗, ?skinsendname= 发起等待
  态) 共用覆盖层+500ms 签名重建,
  数据走真实 PrivateDealsStore,
  check privatedeals=sample[0-2|
  -empty]。真实核对 (真实 StdItems
  行 214/1+合成条目): sample 交易中
  节点 141、Image 命中 62/缺失 0
  (空串占位 8), 我格 2/对方格 1/
  货币面板 4, 赋值命中 16/0;
  sample1 同意窗节点 20 命中 4/0;
  sample2 等待态节点 141 命中 60/0
  残留格 4; sample-empty 节点 141
  命中 60/0; chat=sample 节点 452
  命中 152 赋值 44 不变。新增 6 项
  全套 625/625; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。
  下一步: 下一个系统面板 1:1
  (activity/drop/pk_kuafu 优先项
  已核无合适皮肤, 次选 fuben/
  private 已完, 再选 forge/global/
  pet_setting/platform4366/
  trade_line 中小者), 或零区 live
  打开 ?skin=privatedeals 截图核
  像素。
- 圣宠面板 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十一步): 剩余面板中选
  RolePetSkin (379x443, 四宠
  TabBar), 核旧 RolePetView/
  OtherRolePetView/RolePetItem.
  dataChanged/DateUtils
  TIME_FORMAT_18/语言串
  (System101 圣宠/System72
  激活后属性加成/Common_65
  剩余时间：/Omission txt36
  展 示、txt37 不展示)。
  列表=lootPetConfig 每 type
  首行按 type 升序 (config_tables
  lootPetRows 同口径, 真实代表行
  type/id 1/1、2/2、3/3、4/4),
  项 icon=data.icon、选中框
  chongwu_icon 按 selected 翻
  visible; imgName=nameIcon,
  labTips=PetStr, iconState
  激活 chongwu_btn2/未激活
  chongwu_btn1 恒显, labTips 色
  激活 0xff7700/未激活
  0xe5ddcf; labAttribute 富文本
  激活首行绿「剩余时间：X天
  Y时Z分」(天>0 才带天, 不补零
  无秒)+属性行带色, 未激活首行
  「激活后属性加成」+属性行无色
  (复用 soulAttrLine 同参核对);
  btn_goOut 激活才显, label 按
  n.id==AP_PICKUPPET 定
  不展示/展 示 (onTouch 内 label
  与 updateGoOut 相反怪癖标注),
  未激活隐且 label 不动。
  他人版 view=other 纳入:
  激活判定 otherPeiInfo 按代表行
  id 查 (自己版 peiTypeList 按
  type, 照录差异), 按钮恒隐;
  切片未接他人数据源只接自己版。
  petMc MovieClip (pet/+icon)
  不在皮肤树计数未赋值 1,
  空配置/越界计数显形不冒充。
  切片 ?skin=rolepet (?skintab=
  选宠, 真实 PetSettingStore,
  serverTime/pickUpPet 取不到
  透 null) 共用覆盖层+500ms
  签名重建, check rolepet=
  sample[0-3|-empty]。真实核对:
  sample 激活展示中节点 35、
  Image 命中 14/缺失 0、展开项
  4、赋值命中 6/0、未赋值 1,
  label 不展示、剩余 2天3时4分;
  sample1 未激活/sample2 过期/
  sample3 他人版同数字按钮隐;
  sample-empty 节点 23 命中
  5/空占位 1 缺行 1; chat=sample
  节点 452 命中 152 赋值 44
  不变。新增 8 项全套 633/633;
  未 live 复连, 浏览器真渲染
  截图仍待 (本机无 chromium),
  未声称像素对照完成。
  下一步: 下一个系统面板 1:1
  (forge/global/platform4366/
  trade_line/fuben 中小者), 或
  零区 live 打开 ?skin=rolepet
  截图核像素。
- 规则面板 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十二步): 选 RuleViewSkin
  (660x677, 只有 title +
  contentLabel 两赋值点), 核旧
  RuleView.initUI/open/close、
  RuleTipsButton.onClick、
  hETx.qYVI/getSingleTextFlow1、
  语言串 language_Rule_Title
  「规则说明」与调用方 (ruleId/
  CrossServerGroupConf.ruleid/
  背包 ruleArr/主界面 id=9)。
  title initUI 恒赋值; open 只看
  args[0]: id 真值查 RuleConf[id]
  .ruleContent (真实表 112 行
  id 1-112, 27 行带富文本段),
  id 假值才走 desc 直给, 同给 id
  独占; 无参/缺行/空文案 n=""
  不赋 contentLabel (重开残留
  上一内容+滚动不复位怪癖标注),
  ruleContent 缺失拼字面
  "undefined" 照录计数。
  qYVI 富文本本层解析: 按 | 切段、
  &T: split 限 2 丢弃其后、
  C/S/U 样式 (色/字号
  Math.floor(+值), 十六进制与
  十进制都认), 无 <u> 时 < >
  转义字面, 含 <u> 其余标签
  计数不冒充; htmlParser 建而
  不用怪癖标注。config_tables
  补 RuleConf (ruleRow/
  ruleConfMissing/ruleIds)。
  切片 ?skin=rule (?skinrule=
  <id> 缺省 1 / ?skindesc=
  直给) 共用覆盖层+500ms
  签名重建, check rule=
  sample[0-2|-empty]。真实核对:
  sample id1 节点 20、Image
  命中 8/缺失 0、段 7、文长
  428、赋值命中 0/0 (无 Image
  赋值点)、未赋值 0, 内容高
  644 超 Scroller 部分裁剪
  (滚动内容照旧); sample1 desc
  段 3; sample2 缺行/sample-empty
  无参同节点 20 未赋值 1;
  chat=sample 节点 452 命中
  152 赋值 44、rolepet=sample
  节点 35 命中 14 不变。新增
  6 项全套 639/639; 未 live
  复连, 浏览器真渲染截图仍待
  (本机无 chromium), 未声称
  像素对照完成。
  下一步: 下一个系统面板 1:1
  (forge/global/platform4366/
  trade_line/fuben 中小者), 或
  零区 live 打开 ?skin=rule
  截图核像素。
- 4366 福利窗 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十三步): 候选五面板选
  FuLi4366WinSkin (1027x690,
  皮肤 4262B 最小完整窗; forge
  多子视图/global 无单一皮肤/
  trade_line 四子视图/fuben 主
  皮肤 6994B), 核旧 FuLi4366Win
  initUI/open/updateActorInfo/
  setTabInfo/updateView/
  setOpenIndex、FuLi4366Mgr.
  getRedPoint、三渲染器
  dataChanged、ItemBase
  {type,id,count} 分支、sztgR。
  页签按 gift 条件拼 0-4 (微信/
  手机/认证/登录/加群, 已领或
  登录位满 127 页签消失),
  selectedIndex 公式与无选中项
  组显隐不动照录; 页签红点
  1/2 须 userInfo 渠道注入
  (切片无数据源传 null 恒 0
  计数)、3 须手机认证已领;
  updateView reward1[0]/2/3
  缺字段不动、loginArr 恒
  replaceAll 不对称照录;
  redPoint2 从不复位怪癖
  (原文 redPoint1 双写) 计数
  red2Stale。真实 config
  Platform4366Config/
  Login4366Config 两表均为空
  对象 (渠道配置已清), 奖励/
  登录列表真实恒空, config_
  tables 补两表视图
  (platform4366Rewards/
  login4366Rows/fuli4366Conf-
  Missing)。切片 ?skin=fuli4366
  (?skintab= 页签位置) 共用
  覆盖层+500ms 签名重建,
  check fuli4366=sample[0-2|
  -empty]。真实核对: sample
  全未领节点 76、Image 命中
  26/缺失 0、页签 5、赋值命中
  1 (选中 down 图)、未赋值 4
  (三奖励+red2Stale); sample1
  合成配置行 (真实表空标注)
  节点 166、Image 命中 57/
  缺失 0、手机 2/认证 1/登录
  3/奖励 2 项、赋值命中 16、
  未赋值 1; sample2 已领满
  页签 0/4 节点 64 未赋值 4;
  sample-empty 无 gift 节点 56
  未赋值 4; chat=sample 节点
  452 命中 152 赋值 44 不变。
  新增 5 项全套 644/644; 未
  live 复连, 浏览器真渲染截图
  仍待 (本机无 chromium), 未
  声称像素对照完成。
  下一步: 下一个系统面板 1:1
  (forge/global/trade_line/
  fuben 中小者), 或零区 live
  打开 ?skin=fuli4366 截图核
  像素。
- 交易行 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十四步): 候选四系统选
  TradeLineWinSkin (909x645,
  主窗 764B + 四子视图 1845/
  1777/1529/1783B + 三项皮肤
  约 958-979B, 最小完整窗;
  forge 23 皮肤多子视图/global
  无单一皮肤/fuben 主皮肤
  6994B), 核旧 TradeLineWin
  initUI/open/setOpenIndex、
  Buy/Sell/IsSelling/Receive
  四子视图与三项 dataChanged、
  TradeLineMgr post_27_1/2/8/9
  与 setInfoIndex/getBuyTabList/
  getReceiveRed、CommonTabBarWin、
  ItemBase、moneyPanel、
  format_1。子视图按
  viewSkinClass 另建清单合并
  pageGroup (仿 setting)。
  页签 jishou_tab_*1/2 图+
  选中 down 态, 标题随页签
  购买/出售/正在出售/领取物品,
  ruleTips.ruleDesc=taxconfig.
  rule1, 红点=isRed; 购买分类
  7 页签/行斑马 idx 重编/名色
  GOODS_COLOR 缺档回退/剩余
  时间 format_1/moneyPanel
  元宝+千分位/额度 edition
  Button0 恒无限制; 出售
  handlingMoney/dealSuccessful/
  titleDesc 缺字段不动默认;
  在售 curSell/allShelf 皮肤
  隐藏旧不置显、领取
  allReceive 同怪癖照录, 在售/
  领取 idx 恒 0 底纹恒
  bg_quyu_1, 领取状态图
  trade_zt3/1/2 与 shouxufei
  缺表回退 5%; 对比箭头
  useState/itemScore 未接入
  计数不冒充。真实 config
  TradeLineConfig 7 行/
  taxconfig tax3 cost1000/
  editionConf Button0,
  config_tables 已有三表视图
  无需扩。切片 ?skin=tradeline
  (?skintab=0..3 页签/
  ?skinbuytab= 购买分类) 共用
  覆盖层+500ms 签名重建,
  check tradeline=sample
  [0-3|-empty]。真实核对:
  sample 购买节点 128、Image
  命中 54/缺失 0、分类 7/
  购买 2 项、赋值命中 15、
  未赋值 7 (对比未知); sample1
  出售节点 62、命中 28/0、
  赋值 10、未赋值 7; sample2
  在售节点 95、命中 38/0、
  在售 2 项、赋值 14、未赋值
  7; sample3 领取节点 118、
  命中 48/0、领取 3 项、赋值
  20、未赋值 7; sample-empty
  无 store 节点 86、命中 40/0、
  未赋值 4; chat=sample 节点
  452 命中 152 赋值 44 不变。
  新增 6 项全套 650/650; 未
  live 复连, 浏览器真渲染截图
  仍待 (本机无 chromium), 未
  声称像素对照完成。
  下一步: 下一个系统面板 1:1
  (forge/global/fuben 中小者),
  或零区 live 打开
  ?skin=tradeline 截图核像素。
- 副本 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十五步): FubenSkin
  (288x444, 6994B 单窗无子
  视图; 同目录 FubenRank*/
  FubenScore* 为排行弹窗皮肤
  不在本窗), 核旧 FuBenView
  initUI/open/updateActId
  六分支 (排行型/Boss 型/塔/
  逃脱/PActivity·Material
  副本/其余不动) + 无当前活动
  跨服沙巴克分支、五路倒计时
  (竞技/阵营/世界Boss/副本/
  塔)、updateRank/Rank2 四行、
  updateMyRank/refreshMyRank/
  refreshMyRank2、updateBox-
  Sorce、updateEscape/State、
  TQkyOx getActivitConf/
  getActivityConfig 整表回退/
  getActivityInfo、DateUtils
  format_10 (分秒不补零)。
  标签积分排行/查看排名/我的
  积分 (沙巴克第三硬编码我的
  行会积分), 波次当前波数/
  当前剩余怪物, 宝箱 phase-
  Award[nextAward] 达标绿+
  红点 (跨服无红点), 逃脱
  Standardscore 达标去灰+
  eff_djtt 计数。怪癖照录
  计数: open 不复位 box/
  escape 组与标签 (残留),
  crossSeverBossLab 永不显示,
  currentActId 配置缺行旧抛错
  confMissing, 沙巴克 rank-
  Group 只在排行非空/我的分
  >0 后显, Boss 型世界Boss
  倒计时覆盖竞技, 波次在
  timeGrp 内倒计时未启动看不
  见, 逃脱 myRank/myRankParam
  不更新, Activity21 扁平表
  phaseAward 靠整表回退
  (config_tables 补 activity-
  ConfigById), 跨服标记切片
  未接线传 null 计数。Activity-
  Store 补存 rankRows/myRank-
  Param/shabakBoxScore/
  towerLoaded 供快照。真实
  config: id4/type3 phase
  [2]=100、id26/type21 整表
  phase[2]=150、id38/type26
  Standardscore300、id1/type1、
  id24/type19。切片 ?skin=fuben
  共用覆盖层+500ms 签名重建,
  check fuben=sample[0-4|
  -empty]。真实核对: 五样本
  节点均 66、Image 命中 21/
  缺失 0; sample 排行赋值命中
  37、排行 4 项、未赋值 0;
  sample1 副本赋值 23、波次
  2/5; sample2 逃脱赋值 35、
  可逃脱; sample3 Boss 赋值
  34; sample4 沙巴克赋值 35、
  宝箱/150; sample-empty 赋值
  20、未赋值 1 (跨服未知);
  chat=sample 节点 452 命中
  152 赋值 44 不变。新增 7 项
  全套 657/657; 未 live 复连,
  浏览器真渲染截图仍待 (本机
  无 chromium), 未声称像素
  对照完成。交互层 (查看排名
  开窗/领奖发包/排行锁定PK/
  悬停 selectImg) 未复刻。
  下一步: 下一个系统面板 1:1
  (forge 23 皮肤/global 无单一
  皮肤/activityCopies 中小者),
  或零区 live 打开 ?skin=fuben
  截图核像素。
- 活动入口 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十六步): ActivityCopies-
  WinSkin (908x646 单窗,
  tabList 项 ActivityTabSkin/
  rewardsList 项 ItemBaseSkin;
  同目录 Item1/Item2 为别处
  活动卡片、Material/Defend-
  Task 子窗、Tips 弹窗不在
  本窗), 核旧 ActivityCopies-
  Win initUI/open/setTabArr/
  tabSort/updateCurInfo/
  setOpenIndex + ActivityTab-
  View dataChanged/getState-
  TxtByType 四型 + Activity-
  CopiesMgr.getFbTab closelimit
  剔除 + isCheckOpen/Close +
  红点 0/19/3 特殊分支 +
  ItemBase 奖励格。页签真实
  10 行 (activityid 5/7/8/11/
  9/4/12/14/35/70, 35 带
  closelimit openDay1 达标
  剔除), 排序有 info 在前
  且 sortact 降序、其余升序,
  状态 ongoing/open/locked
  双图双色, type3 通知
  ActivityNoticeConfig[1]
  今日/明日时刻, 详情
  Ntips1-3 qYVI/路径
  generateTextFlow1/按钮
  rewardBtn/规则 ruleID,
  config_tables 补 activity-
  CopiesTabs/activityNotice-
  Row/activityDetailTable。
  怪癖照录计数: 皮肤 tab
  TabBar 永不赋值恒隐,
  openActID 无参重开残留、
  updateCurInfo 重排下标
  不变, 无 info 无 openParam
  状态不赋值 (皮肤默认双图
  皆显), openParam 小写
  openday 不认 (id11/35),
  activityids 笔误无影响,
  详情缺行整段不动, 奖励
  缺行皮肤默认残留, 红点
  0/19/3 现行页签不触发
  (3 水晶鉴定 appraisal
  未接线注入计数), setRed-
  Img 非 1/2 不换图。切片
  ?skin=activitycopies 共用
  覆盖层+500ms 签名重建
  (?skinact= 定选中/
  ?skintab= 下标, vip/官阶/
  神魔/经脉输入未接线传
  null), check activity-
  copies=sample[0-2|-empty]。
  真实核对: sample 节点
  374、Image 命中 170/缺失
  0、页签 9 奖励 28 红点
  2、赋值 source 命中 68、
  未赋值 6 (奖励 itemEff
  特效); sample1 节点 176
  命中 82、选中 act11 锁定、
  奖励 6、未赋值 1;
  sample2 节点 185 命中 87、
  开服 0 天页签 10 选中
  act35、未赋值 1;
  sample-empty 节点 41 命中
  10、未赋值 2; fuben/
  chat=sample 回归不变。
  新增 7 项全套 664/664;
  未 live 复连, 浏览器真
  渲染截图仍待 (本机无
  chromium), 未声称像素
  对照完成。交互层 (页签
  点选/enterBtn enter-
  Activity/路径寻路/规则
  开窗/奖励悬停) 未复刻。
  下一步: 下一个系统面板
  1:1 (forge 23 皮肤/global
  无单一皮肤中小者), 或零区
  live 打开 ?skin=activity-
  copies 截图核像素。
- 膜拜 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十七步): WorshipWinSkin
  (912x646, item0-5 六个
  WorshipItemSkin 282x270; forge
  23 皮肤多子窗本轮选 global 中
  较小完整窗膜拜先行), 核旧
  WorshipWin initUI/open/
  setPlayTitle/setRankListData +
  WorshipItem initData/dataChanged/
  updateTimes。六项 sexjob
  1/2/3/1001/1002/1003、标题图
  kf_mb_dynz..dyvd、配置真实
  6 行玛法战神/魔君/天尊/战姬/
  魔灵/仙姬 (background
  Worship_1_0..3_1), config_
  tables 补 worshipMainRow。榜
  26/65 type4 按 sexjob 公式
  定下标赋「配置名:榜名」,
  times>=0 逐项「次数:N」。
  怪癖照录计数: 单职业
  gameMode=1 仅战士两项移位
  (135/445,150), 其余隐藏且
  跳过 initData 保持皮肤默认
  「我的的 」; sexjob "1000"
  下标 999 旧抛错中断, 本层
  计数跳过不中断; type 不符
  整包忽略; info 缺失/times<0
  次数不赋值; actID 默认 5
  重开残留; playEff 特效与
  otherInfo 模型未接线计数。
  切片 ?skin=worship 共用覆盖
  层+500ms 签名重建 (?skinact=
  定 actID/?gamemode=1 单职业
  样本, gameMode 无数据源未给
  传 null 计数), check worship=
  sample[0-2|-empty]。真实核对:
  sample 节点 126、Image 命中
  33/缺失 0 (空串占位 30)、榜
  赋值 3 次数赋值 6、赋值
  source 命中 6、未赋值 6
  (特效 5/模型 1); sample1 单
  职业可见 2、榜赋值 1、未赋
  值 2; sample2 无榜无次数未
  赋值 12; sample-empty 未赋
  值 18; activitycopies=sample
  回归不变。新增 9 项全套
  673/673; 未 live 复连, 浏览
  器真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (check 查装备/
  膜拜发 25/1/结果特效) 未复
  刻。下一步: 下一个系统面板
  1:1 (forge 23 皮肤/global
  其余中小者), 或零区 live
  打开 ?skin=worship 截图核
  像素。
- 排行榜 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十八步): RankViewSkin
  (1189x693, btn_list
  RankBtnItemSkin + rank_list
  RankListItemSkin 524x45), 核旧
  RankView/RankData/RankBtnList-
  View/RankListView/RankListItem-
  View/RankTipsView + FlipPage。
  数据走 sys0/71 (非膜拜榜
  26/65): 新增 src/rank.mjs
  RankStore 解码 dicRank/myData
  + send_0_23 600s 缓存节流判定
  + codec encodeRankRequest +
  会话 requestRank/派发。按钮
  普通玛法英雄/战神/法神/道尊
  四榜 type0-3, 单职业物攻榜
  type5 (攻击榜 6/7 不可达);
  行赋值名次色/rank_pm/转级/
  称号图 rank_ch1/2/VIP 位图
  (MonthCard superRightLV 折表
  真实 7 档)/logo; 分页每页
  10 pageLab「cur / total」;
  自己名次 RankConfig 真实
  openlv25/loadlv30 三分支;
  ranktitleconfig 真实 type
  1/2/3/5/6/7 各 10 行 Tips
  数据逐行解析, config_tables
  补 rankConf/rankTitleRow/
  rankVipMaxLv。怪癖照录计数:
  tabBar 隐藏仅「等级榜」一项、
  RankType 其余四类未注册死
  代码、表头组隐藏 valueStr
  赋值不可见、btn_home 隐藏、
  按钮 label 误用 iconRes 字段、
  superPL 非 QQ/YY 解码清零、
  btn_list 皮肤 x=-109 偏出
  画布; modelGroup 模型/
  menu_group 右键菜单/Tips
  视图未接线计数。切片
  ?skin=rank (?skintab= 按钮/
  ?skinpage= 页码/?gamemode=1
  单职业, gameMode/pfID 无数据
  源未给传 null 计数) 共用覆盖
  层+500ms 签名重建, check
  rank=sample[0-2|-empty]。
  真实核对: sample 节点 188、
  Image 命中 79/缺失 0 (空串
  4)、行 10/12 页 1/2、赋值
  source 命中 23、未赋值 3
  (模型/菜单/Tips 视图);
  sample1 单职业物攻节点 184
  命中 77/0 未赋值 3; sample2
  type0 VIP 节点 188 命中
  79/0 source 命中 25 未赋值
  2; sample-empty 节点 78 未赋
  值 6; worship=sample 回归
  不变 (节点 126/未赋值 6)。
  新增 8 项全套 681/681; 未
  live 复连, 浏览器真渲染截图
  仍待 (本机无 chromium), 未
  声称像素对照完成。交互层
  (开窗/点按钮发 0/23、点行
  7/7 查模型、双击右键菜单、
  查看查装备、称号悬停 Tips、
  翻页) 未复刻; 第三方外报
  审计无上报/外链。下一步:
  下一个系统面板 1:1 (forge
  23 皮肤/global 其余中小者),
  或零区 live 打开 ?skin=rank
  截图核像素。
- 飞鞋 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第四十九步): FlyShoesSkin
  (419x469, btn_list
  TradeLineTabSkin + list
  FlyShoesListItemSkin/BtnItem
  Btn15Skin), 核旧 FlyShoesView/
  FlyShoesBtnListView/
  FlyShoesListView/
  FlyShoesListItemView/BtnItem/
  FlyShoesData/TradeLineTabView。
  数据纯配置 FlyTable (真实 7 行
  页签, 5 通用/7 夺宝 hidden 不显,
  可见 5 页签)/FlyLevel (真实
  82 行, 页签引用 37), config_
  tables 补 flyTableRows/Row/
  flyLevelRow。页签 for..in 跳
  hidden, 目的地按 map 顺序查行,
  显示门槛 level/circle/day 未达
  不入列表, 解锁门槛 openlevel/
  opencircle/openday 定锁图与字色
  (15779990/8420211), 预选
  select 框; 底部当前飞鞋
  (PROP_ACTOR_FLYSHOES)/传送
  一次消耗 (FlyTable[id].cost)。
  怪癖照录计数: FlyShoesBtnItem-
  View/Skin 从未实例化死代码
  (实际 TradeLineTabView)、open
  页签下标=tabid-1 被 hidden 行
  错位 (沙城 id6 可见下标 4/旧
  5 越界)、消耗文案读页签 cost
  与目的地行 cost (真实 1/2 两档)
  可不一致、皮肤两张边框图
  visible=false 从不显示; ruleBtn
  (ruleId73) 规则 Tips 未接线
  计数。切片 ?skin=flyshoes
  (?skintab= 页签 id/?skinpage=
  目的地预选, 等级/转生/开服
  天数/飞鞋数走真实实体与
  GlobalStore) 共用覆盖层+500ms
  签名重建, check
  flyshoes=sample[0-2|-empty]。
  真实核对: sample 节点 58、
  Image 命中 21/缺失 0、页签 5
  目的地 2 (盟重锁定)/未赋值 1
  (规则); sample1 沙城下标
  4/旧 5 节点 58 命中 21/0
  未赋值 1; sample2 天空之城
  节点 106 命中 45/0 目的地 10
  过滤 6 未赋值 1; sample-empty
  节点 26 未赋值 6; rank=sample
  回归不变 (节点 188/source
  命中 23/未赋值 3)。新增 7 项
  全套 688/688; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (点目的地 1 秒
  CD 校验死亡/门槛/飞鞋/充值
  后发 1/6 关窗、点页签、规则
  Tips) 未复刻; 第三方外报
  审计无上报/外链。下一步:
  下一个系统面板 1:1 (forge 23
  皮肤/vip/recharge/npc/map 等
  中小者), 或零区 live 打开
  ?skin=flyshoes 截图核像素。
- VIP 会员 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十步): VipViewSkin
  (1027x690, itemList ItemBaseSkin
  + gList VipItemSkin) 与获取道具
  子窗 VipGaimItemWinSKin
  (347x406), 核旧 VipView/
  VipItemView/VipData/
  VipGaimItemWin/isCheckOpen/
  sztgR/MPDpiB。档位折
  MonthCardConfig (真实 13 行折
  superRightLV 1-7 七档白/绿/蓝/
  紫/橙/橙星/橙月, 皆 ViewType2
  consume 特权令1242 count=
  2/10/20/70/220/250/350),
  privilegeLevelConfig 真实 23 行,
  config_tables 补 vipConfigRows/
  vipRowByLv/privilegeLevelRows。
  自己等级 AP_VIP_TYPE 位图
  s+4 位最高置位, VipView max
  另按 displaylimit (真实仅 6/7
  档 openDay1) isCheckOpen 计数;
  标题档恒下一档 (lbNeedMoney
  txt147/bar 已有/需/moneyLab
  已拥有/moneyLab3 红绿/
  moneyLab4 赞助会员, ViewType1
  双价 txt53/48 合成覆盖),
  浏览档 buyAward 奖励格/
  pictures 三图 _png/iconTitle
  tq_jlt<档>/已拥有 imgGet;
  特权详情五卡严格 ===1/2 显
  flag tq_sf_s/f 其余显字
  (字符串 "1" 显字照录); 广告页
  heraldid/页签隐藏; 子窗已有/
  还差/补齐文案 txt258/单价
  (真实 route 1242 shop 1/1/93
  价 88 元宝)。怪癖照录计数:
  open 第一参被 showCurViplevel
  覆写无效、档名色表只到 6 档
  7 档色缺失、ViewType1 bar
  maximum/value 余额错配、
  VipItemBigIconSkin 死皮肤从未
  引用、gList 皮肤内联 11 空行、
  6/7 档 icon/title MovieClip
  特效与奖励 itemEff/Tips/
  VipPrivilegeView 未接线计数。
  切片 ?skin=vip (?skintab=0
  福利/1 特权详情/2 获取道具
  子窗/3 广告页, ?skinpage=
  浏览档, 位图/等级/转生/元宝/
  背包特权令数/开服天数走真实
  实体与 GlobalStore/BagStore)
  共用覆盖层+500ms 签名重建,
  check vip=sample[0-2|-empty]。
  真实核对: sample 节点 178、
  Image 命中 66/缺失 0、奖励 6
  bar1/2/未赋值 4 (奖励特效2/
  Tips/特权窗); sample1 特权
  详情节点 730 命中 319/0 行
  23 source 命中 75 未赋值 4;
  sample2 子窗节点 20 命中 8/0
  还差 1 未赋值 0; sample-empty
  节点 124 未赋值 9; rank=sample
  回归不变 (节点 188/source
  命中 23/未赋值 3)。新增 10 项
  全套 698/698; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (购买 26/61、
  btncharge 开充值窗、获取道具
  窗/子窗商店购买、prev/next、
  页签/广告页、btnViptq 特权窗、
  悬停 Tips) 未复刻; 第三方
  外报审计: 本窗无上报/外链,
  onPay 内 window.recharge/官网
  充值分支在 return 后为死代码
  只透出计数不打开不连接。
  下一步: 下一个系统面板 1:1
  (forge 23 皮肤/recharge/npc/
  map 等中小者), 或零区 live
  打开 ?skin=vip 截图核像素。
- 累计在线 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十一步): CumulativeOnline-
  ViewSkin (1027x690, list
  CumulativeOnlineItemSkin
  140x300 + list2 Cumulative-
  OnlineItemSkin2), 核旧
  CumulativeOnlineView/Item/
  Item2/edHC getRedCumulative-
  Online(ById)/RuleIcon。配置
  OnlineTimeRewardConfig 真实
  type1 七档 id1-7 在线600-
  10800秒 + type2 一档 id10
  次日登录, config_tables 补
  cumulativeOnlineRows (键/id
  分开透出)/cumulativeOnline-
  ConfMissing。状态 26/85
  {time,day,received 位图}
  GlobalStore 已解码真实接线,
  累计秒按 time+流逝推算;
  Item 三态 (已领隐按钮/灰
  descGrp/已领取图, 可领绿字
  lj_jdt3+红点+eff_ljjl, 未达
  「未达成」灰+lj_jdt4+剩余
  HH:MM:SS 倒计时), Item2
  次日档, 主窗 timeLab
  H小时M分钟S秒/进度段
  (首段半宽70/其余140)/
  barMask 插值/箭头 x/滚到首个
  未领 clamp。怪癖照录计数:
  type2 红点 day>=2 硬编码不读
  onlineTimes、Item 已领按钮
  label 不重置残留且倒计时文本
  隐藏仍更新、Item2 已领按钮
  仍显「已领取」与 Item 不一
  致、恰达末档 mask910 非满格
  超过才980、段/箭头按配置键
  非行 id、getCurrTimeId 死
  代码、close 不摘左右钮监听、
  状态未到旧 updateInfo 抛错
  本层未加载态计数、eff_ljjl
  特效未接线计数。切片
  ?skin=cumulativeonline
  (真实状态优先, 无状态时
  ?skintab=0/1/2 合成样本/
  ?skinpage= 覆盖累计秒)
  共用覆盖层+500ms 签名重建,
  check cumulativeonline=
  sample[0-2|-empty]。真实核对:
  sample 节点 209、Image 命中
  79/缺失 0、赋值 source 命中
  23、档7+1 状态已领/可领/
  未达x6、curr3 mask217.8
  scroll140、未赋值 1 (特效);
  sample1 次日可领未赋值 5
  (特效5); sample2 全领
  mask980 未赋值 0;
  sample-empty 节点 45 未赋值
  5; rank=sample 回归不变
  (节点 188/source 命中 23/
  未赋值 3)。新增 10 项全套
  708/708; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (领取 26/71、
  left/right 滚动 Tween、
  closeBtn) 未复刻; 第三方
  外报审计: 本窗无上报/外链。
  下一步: 下一个系统面板 1:1
  (forge 23 皮肤/recharge/npc/
  map 等中小者), 或零区 live
  打开 ?skin=cumulativeonline
  截图核像素。
- 捐献榜 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十二步): DonationRank-
  WinSkin (912x646, tabList
  TradeLineTabSkin + itemList
  DonationRankItemSkin 701x59),
  核旧 DonationRankWin/ItemRender/
  TradeLineTabView。配置
  ActivitiesConf[20] type16 +
  Activity16Config 扁平表整表
  回退 (minValue10/ruleID43/
  rewards 六行 reward 跳过 6),
  config_tables 补 donation-
  RankConf/donationConfMissing。
  状态 sys25 活动20 info
  {myDonaTion,myRanking,item}
  ActivityStore 已解码真实接线;
  getActInfo 才拼说明/排行
  (post 未到列表/my/desc 未
  赋值计数), 空榜六占位
  「暂无」actorid123 走排行
  分支显「捐献元宝:0」, 说明行
  隐 moneyLab 且第六行
  jxpm_7, myRank 上榜纯数字
  无色段/未上榜红段, 捐献窗
  inputNum 为 Label 步进
  minNum/100 下钳 0 无上钳不
  强制倍数, sureBtn 无禁用
  守卫 canDonate 透出。怪癖
  照录计数: _actID 硬编码 20、
  页签/输入数 open 不复位、
  closeBtn 只隐捐献窗不关主
  窗、异常页签列表残留、残留
  行皮肤默认、缺字段拼
  undefined/jxpm_undefined。
  切片 ?skin=donationrank
  (真实状态优先, ?skintab=0/1
  页签, 无真实 info 时
  ?skinpage=0/1/2 合成样本)
  共用覆盖层+500ms 签名重建,
  check donationrank=
  sample[0-2|-empty]。真实核对:
  sample 节点 95、Image 命中
  29/缺失 0、赋值 source 命中
  6、说明六行 desc 未赋值 0;
  sample1 节点 80 排行三行
  未赋值 0; sample2 节点 95
  六占位+捐献窗开未赋值 0;
  sample-empty 节点 65 未赋值
  4; cumulativeonline=sample
  回归不变 (节点 209/source
  命中 23/未赋值 1)。新增 11
  项全套 719/719; 未 live 复连,
  浏览器真渲染截图仍待 (本机
  无 chromium), 未声称像素
  对照完成。交互层 (open 发
  25_2、页签点击、捐献步进/
  sureBtn 发 25_1(20,24)、
  入口 RuleIcon) 未复刻;
  第三方外报审计: 本窗无
  上报/外链。下一步: 下一个
  系统面板 1:1 (forge 23 皮肤/
  recharge/npc/map 等中小者),
  或零区 live 打开
  ?skin=donationrank 截图核像素。
- 首充 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十三步): ActivityFirstCharge-
  ViewSkin (846x439, itemList
  ItemBaseSkin), 核旧 ActvityFirst-
  ChargeView (类名拼写照录)。
  配置 Activity10003Config
  [10003][职业1-3][天1-3]
  Count 恒1/每档礼包4项,
  config_tables 补 firstCharge-
  Conf/ConfMissing; imgDesc 恒取
  [1][1].Description=fc_t4 不随
  职业/天变。状态 sys25 活动
  10003 info {sum,state}+redDot
  位图 ActivityStore 已解码真实
  接线; open 红点首置位选天,
  0==o 死分支 (state 回退永不
  执行, sum 真值无红点恒第一天),
  btnDay 选中不复位残留透出,
  sum>=Count label 显+已领
  receiveGroup 显两钮皆隐/未领
  btnGetGfit 显, 未达 btnCharge
  显, 无 info 红点/两钮未赋值
  皮肤默认残留, chargeCount 只
  存不显, effGrp/itemEffGrp
  动态特效子件不在皮肤树计数
  透出 (bottomBG close 只置
  null 不 removeChild)。切片
  ?skin=firstcharge (真实状态
  优先, ?skintab=1-3 点选天,
  无真实 info 时 ?skinpage=0/1/2
  合成样本) 共用覆盖层+500ms
  签名重建, check firstcharge=
  sample[0-2|-empty]。真实核对:
  sample 节点 91、Image 命中
  26/缺失 0、赋值 source 命中
  9、第二天可领未赋值 0;
  sample1 三天已领第一天未赋值
  0; sample2 sum0 充值钮未赋值
  0; sample-empty 节点 91 未赋值
  5; donationrank=sample 回归
  不变 (节点 95/source 命中
  6/未赋值 0)。新增 8 项全套
  727/727; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (btnCharge 调
  RechargeMgr.onPay、btnGetGfit
  发 25_1(10003,12,[day])、天
  钮切换、入口 RuleIcon) 未
  复刻; 第三方外报审计: 本窗无
  上报/外链 (onPay 渠道支付属
  交互层未复刻只透出)。下一步:
  下一个系统面板 1:1 (forge 23
  皮肤/recharge/npc/map 等中小
  者), 或零区 live 打开
  ?skin=firstcharge 截图核像素。
- 再充 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十四步): ActivitySecondCharge-
  ViewSkin (846x439, itemList
  ItemBaseSkin, 无天钮/红点), 核旧
  ActvitySecondChargeView (类名拼写
  照录)。配置 Activity10021Config
  [10274][职业1-3][1] 仅第1天/
  每档礼包4项/name 仍「首充」,
  config_tables 补 secondCharge-
  Conf/ConfMissing; imgDesc 恒取
  [1][1].Description=fc_t6 (皮肤
  默认 fc_t5), label 文案 open 恒
  改「您已完成再次充值」(皮肤默认
  首充文案)。状态 sys25 活动
  10274 (类型10021) info
  {sum,state} ActivityStore 已
  解码真实接线; curDay 恒1, 门槛
  写死 sum>=2 不读 Count=1
  (sum=1 仍未达), 达门槛 label
  显+已领 receiveGroup 显两钮皆
  隐/未领 btnGetGfit 显, 未达
  btnCharge 显, 无 info 两钮未
  赋值皮肤默认残留, 真实配置无
  weaponeff 故 effGrp 隐,
  itemEffGrp 动态特效子件不在
  皮肤树计数透出, 入口 RuleIcon
  红点/显隐透出。切片
  ?skin=secondcharge (真实状态
  优先, 无真实 info 时
  ?skinpage=0/1/2 合成样本) 共用
  覆盖层+500ms 签名重建, check
  secondcharge=sample[0-2|-empty]。
  真实核对: sample 节点 70、Image
  命中 26/缺失 0、赋值 source
  命中 12、sum2 可领未赋值 0;
  sample1 已领未赋值 0; sample2
  sum1 未达充值钮未赋值 0;
  sample-empty 节点 70 未赋值 2;
  firstcharge=sample 回归不变
  (节点 91/source 命中 9/未赋值
  0)。新增 8 项全套 735/735; 未
  live 复连, 浏览器真渲染截图仍
  待 (本机无 chromium), 未声称
  像素对照完成。交互层
  (btnCharge 调 RechargeMgr.
  onPay、btnGetGfit 发
  25_1(10274,12,[1])、入口
  RuleIcon/Tips) 未复刻; 第三方
  外报审计: 本窗无上报/外链
  (onPay 渠道支付属交互层未复刻
  只透出)。下一步: 下一个系统
  面板 1:1 (forge 23 皮肤/
  recharge/npc/map 等中小者),
  或零区 live 打开
  ?skin=secondcharge 截图核像素。
- 在线奖励 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十五步): OnlineRewards-
  ViewSkin (707x538, itemData
  ItemBaseSkin/redPoint
  RedDotSkin), 核旧
  OnlineRewardsView+Manager+
  TipsView。actId 动态
  (readData 类型10038 解码时
  Manager.init(n.id)), 真实
  活动10408 (福利表「在线豪礼」
  view=OnlineRewardsView),
  配置 Activity10038Config
  [10408] name「神秘福袋」/
  reward[1-6] time1800..3600/
  awards 福袋1361-1366,
  config_tables 补
  onlineRewardsConf/ConfMissing
  + activityWelfareRow (福利表
  入库); info {time,index}
  sys25 已解码真实接线, 在线秒
  =info.time+nowSec (旧 egret
  计时器口径等价换算)。三态:
  未达 actTime2「HH:MM:SS后
  领取」/达标「可领取」+红点
  显/index>rewardNumMax 已领完
  receiveImg 显+getBtn 隐+
  itemData 取末档+「%s后奖励
  刷新」到午夜; actTime cd
  TIME_FORMAT_18 (cd 恰0 不
  赋值/负数清空怪癖), 无 info
  actTime 橙字「已结束」其余
  皮肤默认残留, reward 行缺失
  getTime 保初值0 透出,
  Manager canGet/checkCanShow/
  Tips 文案透出。切片
  ?skin=onlinerewards (真实状态
  优先, 无真实 info 时
  ?skinpage=0/1/2 合成样本) 共用
  覆盖层+500ms 签名重建, check
  onlinerewards=sample[0-2|-empty]。
  真实核对: sample 节点 18、Image
  命中 7/缺失 0、赋值 source
  命中 2、未达未赋值 0;
  sample1 可领未赋值 0; sample2
  已领完未赋值 0; sample-empty
  节点 18 未赋值 1;
  secondcharge=sample 回归不变
  (节点 70/source 命中
  12/未赋值 0)。新增 8 项全套
  743/743; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (getBtn 发
  25_1(10408,2)、open 发
  25_2、Tips 前往福利窗/
  Manager 定时弹窗) 未复刻;
  第三方外报审计: 本窗无上报/
  外链。下一步: 下一个系统
  面板 1:1 (forge 23 皮肤/
  recharge/npc/map 等中小者),
  或零区 live 打开
  ?skin=onlinerewards 截图核像素。
- 秘境打宝 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十六步): SecretLand-
  TreasureViewSkin (300x350,
  itemData1-3 ItemBaseSkin),
  核旧 SecretLandTreasureView+
  RuleIcon。actid 写死 43
  (类型28), 配置 Activity28-
  Config[43] name「秘境打宝」
  fbId25/Duration1800/
  AwardA-C 宝箱1346-1348,
  config_tables 补 secretLand-
  Conf/ConfMissing; 分数走
  Manager 字段 (25/15 三 u32,
  初值0 无下发标记仍按0赋),
  竞技倒计时 25/6 子码10
  deadline 换算, ActivityStore
  已解码真实接线。怪癖照录:
  itemData 只带 {type,id}
  count 不带恒空、配置缺失
  皮肤默认「秘境宝箱：10」x3
  残留、倒计时门槛 fubenID>0
  且剩余>0 不过则 timeGrp/
  actTime 不赋值 (皮肤默认
  显+空串)、TIME_FORMAT_10
  总分钟不进位 (90分0秒)、
  到期先赋后清字隐组、定位
  手机 left0/top60 否则
  right0/verticalCenter-60、
  touchEnabled=false、RuleIcon
  无 info 顺手关窗透出。切片
  ?skin=secretland (真实状态
  优先, 无真实分数/deadline
  时 ?skinpage=0/1/2 合成
  样本) 共用覆盖层+500ms
  签名重建, check secretland=
  sample[0-2|-empty]。真实
  核对: sample 节点 37、Image
  命中 15/缺失 0、赋值 source
  命中 6、倒计时中未赋值 3
  (三宝箱 itemEff 特效子件);
  sample1 门槛不过未赋值 4;
  sample2 到期未赋值 3;
  sample-empty 节点 37 未赋值
  4; onlinerewards=sample 回归
  不变 (节点 18/source 命中
  2/未赋值 0)。新增 8 项全套
  751/751; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (入口 RuleIcon/
  地图346 自动开闭、1秒定时器)
  未复刻; 第三方外报审计:
  本窗无上报/外链。下一步:
  下一个系统面板 1:1 (forge 23
  皮肤/recharge/npc/map 等中小
  者), 或零区 live 打开
  ?skin=secretland 截图核像素。
- 自动复活 1:1 赋值层+切片接线
  完成(2026-12-28, 1:1 界面重写
  第五十七步): AutoReviveWin-
  Skin (全屏四边0无设计尺寸,
  btnGrp 动态按钮), 核旧
  AutoReviveWin+post_0_72/
  send_0_22+getMoneyIcon。
  下发 0/72 id/fubenRevive-
  Count/reviveArr/name, 配置
  ReliveConfig 真实 19 行
  idx1-19, config_tables 补
  autoReviveConf/ConfMissing/
  ConfIds; 引擎 session 尚未
  解码 0/72, 无真实状态优先
  可接, 切片 ?skin=autorevive
  ?skinpage=0/1/2 合成样本
  (id4 消耗原地/id1 回城+回城
  变强/id2 特权加速) 倒计时
  走秒+500ms 签名重建, 无
  参数首次无 info 开窗态,
  check autorevive=
  sample[0-2|-empty]。怪癖
  照录: reviveArr 视图从不
  读按钮只按 selectInfo 建、
  消耗图标 getMoneyIcon 返
  字符串却取 [1] 单字符
  (元宝 icon_yuanbao->"c"
  必缺失)、未知按钮 type
  标签残留上一项、description
  非 1-3 残留旧串且特权后缀
  累加、VipRevive==expire
  不加速、open 立即 -1 首显
  恰 expire 秒、close 置
  _cdTime=null 关后无配置
  重开立即关窗、无参重开
  复用旧 info、btnGrp0-2/
  reviveCountLab/powerFul
  死节点从不赋值、backCity
  onClick 与 reviveBtnClick
  空死方法、selectInfo 空项
  抛错截断倒计时不启动。
  真实核对: sample 节点 35、
  Image 命中 9/缺失 1 (即
  source="c")、赋值 source
  命中 1/未命中 1/未赋值 0;
  sample1 节点 37、Image
  命中 11/缺失 0、赋值命中
  2/未赋值 0; sample2 与
  sample-empty 节点 33、
  Image 命中 9/缺失 0、
  未赋值 0 (empty cd 显 9);
  secretland=sample 回归不变
  (节点 37/赋值命中 6/
  未赋值 3)。新增 9 项全套
  760/760; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (0/72 解码与
  自动开窗、btnClick 发 0/22
  +禁点2秒+type6 开变强窗、
  血量>0 关窗、bgImg 红闪
  Tween、地图灰化) 未复刻;
  第三方外报审计: 本窗无
  上报/外链。下一步: 下一个
  系统面板 1:1 (forge 23
  皮肤/recharge/npc/map 等
  中小者), 或补 0/72 解码后
  零区 live 死亡开窗核像素。
- 大地图面板 1:1 赋值层+切片接线
  (2026-12-28, 1:1 界面重写第五十
  八步): MapMaxSkin 912x646 (map
  目录仅 3 皮肤, 本步主窗 MapMax,
  MapMini/Call 后续), 状态走
  GameMap (mapName/areaName/
  MAX_WIDTH/scenes.teleport) +
  实体表 + SkillsLevelConf[55/58]
  [1] (真实回城 skillicon_ty2
  CD40000/随机传送 skillicon_ty5
  CD1000) + Monster (真实 467 行)。
  引擎新增 src/map_max_skin_data
  .mjs, config_tables 补
  skillLevelRow (直读无回退),
  切片 ?skin=mapmax (?skinpage=
  0-2 合成样本图到全量/召集
  tips/图未到, 真实实体表优先
  但 small.jpg/MAX_WIDTH 无
  GameMap 状态图未到显形),
  check mapmax=sample[0-2|-empty]。
  怪癖照录: 图到窗宽写死
  800+27+29=856 高随图比 (皮肤
  912x646 被覆盖)、nScale=
  MAX_WIDTH/800、图未到 addChar
  点坐标 NaN (图到 wipe 重建)、
  实体点 anchorOffsetX=3 写两遍
  Y 从不写、Monster 缺行抛错
  中断 addChar、路线 source
  写死 "mpa_way"、skillArr 跨
  open 累加不清空、首格缺行
  次格有行 close skillMC0
  .destroy 抛错、CD 定时器 e
  从 -1 起无冷却 open 立即停、
  mouseMove 全体被 scenes.ismini
  门控、桌面双击用 hover 残留
  postX/postY (初始 0,0)、
  txt_name/routeImage 死节点、
  descLabel 残留「是否消耗
  测试」。真实核对: sample 节点
  63、Image 命中 26/缺失 0、
  赋值 source 命中 9/未赋值 0;
  sample1 召集 tips 未赋值 0;
  sample2 图未到节点 58/未赋值
  1; sample-empty 节点 55/未赋值
  1; autorevive=sample 回归不变
  (节点 35/赋值命中 1/未命中 1/
  未赋值 0)。新增 8 项全套
  768/768; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (寻路/0/26 召集
  发包/hover tips/技能特效/
  MapMini/Call) 未复刻; 第三方
  外报审计: 本窗无上报/外链。
  下一步: MapMini/Call 或
  npc/recharge 子面板 1:1, 或
  零区 live 打开 ?skin=mapmax
  截图核像素。
- 小地图面板 1:1 赋值层+切片接线
  (2026-12-28, 1:1 界面重写第五十
  九步): MapMiniSkin 155x179 (map
  目录剩 MapMini/Call, 本步小地
  图与 MapMax 同源实体/传送点),
  状态走 GameMap (mapName/
  areaName/MAX_WIDTH/MAX_HEIGHT/
  scenes.ismini/teleport) + 实体
  表 + Monster (真实 467 行)。
  引擎新增 src/map_mini_skin_data
  .mjs (复用 map_max 名字色/
  Boss 型/grip2Point), 切片
  ?skin=mapmini (?skinpage=0-2
  合成样本图到全量/非 mini/
  加载中, 真实实体表优先但
  small.jpg/MAX 无 GameMap 状态
  加载中显形), check
  mapmini=sample[0-2|-empty]。
  怪癖照录: 字段拼写 nimiImageW/
  isMayrecog/udpatePlayer、无
  open 靠 post_updateMiniBg、
  nameLabel 默认「测试」残留到
  首次 updateMiniBg、图尺寸三档
  (>28032 /40、>3840 /36 高<150
  抬 150、否则宽 150)、尺寸段被
  scenes.teleport 门控假时
  nScale 残留 0、图未到点坐标
  除零 Infinity (MapMax 为
  NaN)、传送箭头 -1/-4 偏移与
  死方法 updateMapSize 的 -3
  不一致、Label 构造传整行对象、
  miniGroup 滚动图<150 时偏移
  为正、target 真值即显 (x=0
  也显) 路线单张 map_xian 拉伸
  旋转、非 mini 窗写死 150x150
  且仍赋 mapName、每次
  updateMiniBg 新建 img 累积、
  close 误 addEventListener、
  clickBtn 死节点、areaName
  门控外赋值。真实核对: sample
  节点 23、Image 命中 10/缺失 0、
  赋值 source 命中 4/未赋值 0;
  sample1 非 mini 节点 18/未赋值
  0; sample2 加载中节点 21/未赋
  值 1; sample-empty 节点 18/未
  赋值 1; mapmax=sample 回归不变
  (节点 63/Image 命中 26/赋值
  命中 9/未赋值 0)。新增 8 项
  全套 776/776; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (寻路/切换
  MapMax/hover/右键透明/myRect
  闪烁 Tween/Call) 未复刻;
  第三方外报审计: 本窗无
  上报/外链。下一步: Call 或
  npc/recharge 子面板 1:1, 或
  零区 live 打开 ?skin=mapmini
  截图核像素。
- 召集确认面板 1:1 赋值层+切片接线
  (2026-12-28, 1:1 界面重写第六十
  步, map 目录收官): CallSkin
  426x300 (ViewBgWin6Skin 框+
  descLabel+立即前往/不去两钮),
  状态走 0/74 callObject (type/
  scenesId/x/y/name, 50 分钟过期,
  引擎 session 未解码 0/74 以合成
  样本直给) + Scenes.scencename。
  引擎新增 src/call_skin_data.mjs,
  切片 ?skin=call (?skinpage=0-2
  队伍/行会/场景缺行, 无参数无
  obj 关窗空态), check
  call=sample[0-2|-empty]。
  怪癖照录: 入口与 open 内重复
  post_deleteType、obj 假值立即
  close 残留皮肤默认「是否消耗」、
  Scenes 缺行删后读 scencename
  抛错标题描述均不赋值、1==type
  松比较 ("1" 亦队伍) 其余一切
  type 走行会、zlkp.replace 名字
  含 $& 展开 %s 又被下一次填掉
  参数错位末尾残留 %s、ok 发
  0/27 writeByte(type) cancel
  只关窗、close 不清标题/desc。
  真实核对: sample 节点 16、Image
  命中 4/缺失 0、未赋值 0、标题
  赋值 true (scene100 石墓一层);
  sample1 行会同; sample2 缺行
  未赋值 1; sample-empty 关窗
  未赋值 1; mapmini=sample 回归
  不变 (赋值命中 4/未赋值 0)。
  新增 6 项全套 782/782; 未 live
  复连, 浏览器真渲染截图仍待
  (本机无 chromium), 未声称像素
  对照完成。交互层 (0/27 发包/
  图标倒计时删除/新消息提示)
  未复刻; 第三方外报审计: 本窗
  无上报/外链。下一步: npc/
  recharge 等子面板 1:1, 或零区
  live 打开 ?skin=call 截图核像素。
- 狂暴状态面板 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十一
  步): ViolentStateWinSkin 912x646
  (violentState 目录仅 1 皮肤, 为
  剩余目录最小完整系统窗; npc 5/
  recharge 8/forge 23 皮肤更大),
  tabList TradeLineTabSkin+strList
  ResonateItem2Skin, 状态走属性 99
  狂暴值+货币属性+VIP 位图 70,
  配置 RageconstConfig (真实
  RageCardLv2 绿卡/RagePrice 元宝
  150/text1 五条规则/text2 六条
  收益), config_tables 补
  rageConf/rageConfMissing。引擎
  新增 src/violent_skin_data.mjs,
  切片 ?skin=violent (真实实体
  优先, 无实体 ?skinpage=0/1/2
  合成样本/?skintab= 定页签, 无
  参数空态), check violent=
  sample[0-2|-empty]。怪癖照录:
  页签0 名开启狂暴显 title1/text1
  规则、页签1 名狂暴介绍显
  title2 开启狂暴/text2 收益, 两
  开启钮分居两页签同 onClick;
  conf 缺失 setMoneyCost 读
  undefined.RagePrice 抛错中断
  open (页签已赋其余未跑),
  RagePrice 空/无 payer/缺行
  expendMoney 默认 3758/2000
  残留 costMoney 旧值判定;
  sztgR type==0 松比较走装备、
  只用 RagePrice[0], 会员条件
  卡名表越界拼 undefined, 消耗
  色十进制 2682369/15007744;
  violent 非 1 (含 2) 显未开启
  但点击走已开启提示, costMoney
  0 静默, 余额不足提示写死
  qatYuanbao, payBtn 我要充值
  开首充窗; 行非字符串 qYVI
  抛错计数。真实核对: sample
  节点 54、Image 命中 16/缺失 0、
  页签 2 行 5、未赋值 0; sample1
  页签1 节点 57、Image 17/0、
  行 6、未赋值 0; sample2 余额
  不足同 sample; sample-empty
  节点 54 未赋值 2; call=sample
  回归不变 (节点 16/Image 命中
  4/未赋值 0)。新增 7 项全套
  789/789; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (页签点选/开启
  发 26/64/不足提示/payBtn 开
  首充窗/post 监听重赋) 未复刻;
  第三方外报审计: 本窗无上报/
  外链。下一步: npc/recharge 等
  子面板 1:1, 或零区 live 打开
  ?skin=violent 截图核像素。
- 次元宝箱面板 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十二
  步, useItem 目录收官):
  UseBossBoxSkin 368x290 (useItem
  仅 1 皮肤为剩余最小完整系统窗;
  recycle 空壳页组/kuafu 加载屏/
  mainServerInfo/caution/gonggao
  静态文案/microterms 微端不做,
  npc 5/recharge 8/forge 23 更大),
  三 ItemBaseSkin 格+次元钥匙数
  (属性 89)+btnUse, 配置真实
  StdItems 1087 参与/1086 勇斗/
  1085 归属 (cost 均次元钥匙x1、
  icon 13172/13174/13176、
  iseffect 120、itemEff 2/3/4、
  无 showQuality 走缺省 0),
  config_tables 补 stdItemRow/
  stdItemsMissing。引擎新增
  src/boss_box_skin_data.mjs, 切片
  ?skin=bossbox (真实实体钥匙+
  背包三宝箱数优先, 无实体
  ?skinpage=0/1/2 合成样本, 无
  参数空态), check bossbox=
  sample[0-2|-empty]。怪癖照录:
  updateItem 逆序 i=2..0 赋值、
  缺行读 name 抛错截断已赋保留,
  自动选同逆序归属>勇斗>参与,
  全零不选残留默认「*2开启」/
  「:100」且 btnUse 点击读
  StdItems[undefined] 抛错; 选中
  格耗尽才重选、减少播 eff_bx
  特效, itemCount 覆写 a>0 显
  overLength (1 也显, 与
  ItemBase count>1 不同),
  labBox 名前二字换行+GOODS_COLOR
  色, btnUse 富文本只 *cost
  着色 (钥匙不足红 15007744/
  够 15064527)、无 cost 显 *0,
  close 不清 selectIndex/
  boxNumObj/keyNum 重开残留。
  真实核对: sample 节点 45、
  Image 命中 21/缺失 0、格项 3、
  赋值 source 命中 9/未命中 0、
  未赋值 3 (三格 itemEff 特效);
  sample1 钥匙 0 手选参与同数字
  动作 tip; sample2 全零未赋值
  4; sample-empty 格项 0 未赋值
  5; violent=sample 回归不变
  (节点 54/Image 命中 16/未赋值
  0)。新增 8 项全套 797/797; 未
  live 复连, 浏览器真渲染截图仍
  待 (本机无 chromium), 未声称
  像素对照完成。交互层 (点选/
  确认窗 UseItemConfirmView/数量
  不足提示/eff_bx 特效/订阅重赋)
  未复刻; 第三方外报审计: 本窗
  无上报/外链。下一步: npc/
  recharge 等子面板 1:1, 或零区
  live 打开 ?skin=bossbox 截图
  核像素。
- 洗红名面板 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十三
  步, npc 子窗): WashRedNameViewSkin
  (ViewBgWin4Skin 框 431x478+上下
  两组, npc 5 皮肤中列表项 2/
  NpcSkin 主窗/ShabakRewardsWin
  另窗, 本步取完整单窗), 状态走
  open 入参 [recog,npcId]+26/78
  washRedNameCount, 配置真实
  NpcFunctions 139 行仅 id15 带
  pkval param3 两档 (30PK 绑金
  100000 今日2次/100PK 元宝20
  无限)+NumericalIcon 2 绑定金币
  13009/4 元宝13123, config_tables
  补 npcFunctionRow/
  npcFunctionsMissing。引擎新增
  src/wash_red_name_skin_data.mjs,
  切片 ?skin=washredname (真实
  26/78 次数优先+npcId15, 无真实
  次数 ?skinpage=0/1/2 合成样本,
  无参数空态), check washredname=
  sample[0-2|-empty]。怪癖照录:
  setText 恒费用/洗红名与档数无关,
  26/78 未下发 undefined 拼今日
  次数文案, 两档共用同一计数;
  缺 NPC 行/param3/consume/
  NumericalIcon 行抛错截断已赋
  保留, icon 缺失前三项已赋后
  抛错, param3 超2档第三档无
  宿主抛错, 不足2档余组残留
  默认/上次值 (close 不清),
  limitday 缺失显无限, bg0/bg1
  恒隐, count 数字直赋 text,
  btn0 发 0/5 index0 其余一切
  target 发 index1。真实核对:
  sample 节点 38、Image 命中
  14/缺失 0、档项 2、赋值 source
  命中 2/未命中 0、未赋值 0、
  标题赋值 true; sample1
  undefined 文案同数字; sample2
  缺行未赋值 2; sample-empty
  未赋值 3; bossbox=sample 回归
  不变 (节点 45/Image 命中 21/
  未赋值 3)。新增 8 项全套
  805/805; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (点击发 0/5/
  26/78 订阅重赋) 未复刻; 第三方
  外报审计: 本窗无上报/外链。
  下一步: npc 余窗 (NpcSkin/
  ShabakRewardsWin) 或 recharge
  等子面板 1:1, 或零区 live 打开
  ?skin=washredname 截图核像素。
- 沙巴克奖励面板 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十四
  步, npc 子窗): ShabakRewardsWin-
  Skin 641x326 (dragDropUI 只是背景
  图无标题, npc 5 皮肤剩列表项 2/
  NpcSkin 主窗), 状态走 Guild
  sys10: open 发 10/25 查询、订阅
  10/26 城主/行会两串、领取发
  10/24 (guild.mjs pair26 用途
  本步核实), 配置真实 NoticeConfig
  仅 id4 三件 type0 count1 (950
  称号 quality5 itemEff5/1031 四象
  佩饰自选箱/1032 八卦佩饰自选箱),
  config_tables 补 noticeRow/
  noticeConfigMissing。引擎新增
  src/shabak_rewards_skin_data.mjs,
  切片 ?skin=shabakrewards (真实
  GuildStore pair26 优先, 无真实
  两串 ?skinpage=0/1/2 合成样本,
  无参数空态), check shabakrewards=
  sample[0-2|-empty]。怪癖照录:
  receiveLab 富文本畸形串
  「<a><u>领取奖励<u></a>」(第二
  标签非闭合、无 href), updateName
  先城主后行会与皮肤行序相反、
  空串显暂无且 10/26 未到前默认
  暂无不可区分, 松比较 0 显暂无/
  null 拼 "null"; NoticeConfig[4]
  缺行守卫跳过列表残留 (close 不
  清名单/列表), showreward 缺失
  ArrayCollection 无源清空与缺行
  不同, 配置 noticetips 与皮肤
  静态文案同文但 view 从不读。
  真实核对: sample 节点 48、
  Image 命中 16/缺失 0、奖励项 3、
  赋值 source 命中 6/未命中 0、
  未赋值 1 (950 itemEff 特效)、
  名单赋值 true; sample1 空串暂无
  同数字; sample2 缺行节点 21
  奖励项 0 未赋值 0; sample-empty
  未赋值 2; washredname=sample
  回归不变 (节点 38/Image 命中
  14/未赋值 0)。新增 8 项全套
  813/813; 未 live 复连, 浏览器
  真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (点击发 10/24/
  open 发 10/25/10/26 订阅重赋)
  未复刻; 第三方外报审计: 本窗
  无上报/外链。下一步: npc 余窗
  NpcSkin 主窗或 recharge 子面板
  1:1, 或零区 live 打开
  ?skin=shabakrewards 截图核像素。
- NPC 主窗 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十五
  步, npc 子窗收官): NpcSkin 642
  宽 (dragDropUI=ViewBgWin3Skin
  背景+关闭钮 txt_name 恒隐,
  npc 5 皮肤至此全覆盖), 旧类
  NpcView+NpcItemRender (两列表
  同渲染类不同皮肤, mfLabel 下划线
  sName, effGrp 从不赋值)。配置
  真实 Npc 227 行 (talk138/
  lookReward30/funcGroup113)、
  NpcFunctions 139 (funcType
  1:29/2:2/3:65/4:27/5:6/6:10)、
  FunExhibition 28、ShowActivityid
  6、NpcTransConf 238,
  config_tables 补 npcRow/
  funExhibitionRow/showActivityRow/
  npcTransRow。引擎新增
  src/npc_skin_data.mjs, 切片
  ?skin=npc (真实 NPC 打开态未
  接线, ?skinpage=0/1/2 真实
  config 行样本 101/185/227 传送
  态, 无参数空态), check npc=
  sample[0-2|-empty]。怪癖照录:
  无 talk 时 descLabel 被 Naoc
  摘除父节点且永不加回 (后续赋值
  落脱离树不可见), lookReward
  30 行 29 行 name 为空串、
  refresh 不隐藏 look 残留,
  <25 级有任务只列任务项,
  funcType4 任务显示缺行 (真实
  param1 10003+ 多不在
  TaskDisplayConfig) 旧抛错截断
  整表残留, funcType5 actIDArr
  [0]==12 另发 25/1 查奖励数只
  透出, 传送 random 行旧直接改
  配置 nX/nY 累加漂移本层只计数,
  缺 NPC 行整窗残留、open 不清
  名/话/列表。真实核对: sample
  节点 31、Image 命中 4/缺失 0、
  功能项 2 (战令商店/移动传送)、
  赋值 source 命中 0/未命中 0
  (本窗赋值无换图)、未赋值 2
  (effGrp×2); sample1 空名节点
  27/Image 命中 3/功能项 1/
  未赋值 1; sample2 传送态节点
  35/Image 命中 2/传送项 3/
  未赋值 0; sample-empty 节点
  23 未赋值 2; shabakrewards=
  sample 回归不变 (节点 48/Image
  命中 16/未赋值 1)。新增 9 项
  全套 822/822; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照
  完成。交互层 (点击分发商店/
  传送发 1/7/任务窗/活动) 未
  复刻; 第三方外报审计: 本窗无
  上报/外链。下一步: recharge
  等子面板 1:1, 或零区 live 打开
  ?skin=npc 截图核像素。
- 充值主窗 1:1 赋值层+切片接线
  (2026-12-29, 1:1 界面重写第六十六
  步, recharge 子窗首步): RechargeSkin
  1027x696 (dragDropUI 为整幅背景图
  apay_bg2_png 非 ViewBg 框, 八格
  cz_bg1+icon1-8 皮肤默认 cz_icon1-8
  +lab1-8+buyButton1-8 默认「10 元」),
  旧类 RechargeView。recharge 共
  8 皮肤, 本步只做主窗, 4366/F1/QQ/
  GameCat(+Item)/QRCode/Request
  七张渠道皮肤后续逐张。配置真实
  ProdItemMapConf 31 个 pfID 组
  (每组 8/10 行)、RechargeConf
  33 行, config_tables 补
  prodItemRows/prodItemPfMissing/
  rechargeRow。引擎新增
  src/recharge_skin_data.mjs, 切片
  ?skin=recharge (真实 pfID 打开态
  未接线, ?skinpage=0/1/2 真实
  config 组样本 pf10001 八档/
  pf10007 十档溢出/pf99999 缺组,
  无参数空态), check recharge=
  sample[0-2|-empty]。怪癖照录:
  open 按 price 升序逐档赋
  lab=ItemName、按钮=price/100+
  「 元」, icon1-8 从不赋值恒皮肤
  默认与档位无关; 10 行组旧循环
  r=8 读 this.lab9 抛错截断, 前
  8 档已赋值余 2 档永不显示
  (threwStage=slotOverflow); pfID
  组缺失 for..in 不抛错、少档尾部
  槽全残留不清空 (close 亦不清);
  onPay 读 RechargeConf[ItemId].Num
  缺行旧抛错显形, payFunction 按
  渠道走 Native/360/官网外部支付
  只透出 payIntent 不复刻不开通道。
  真实核对: sample 节点 55、Image
  命中 27/缺失 0、档位 8/8
  (100元宝/10 元 至 30000元宝/
  3000 元)、赋值 source 命中 0/
  未命中 0 (本窗赋值无换图)、
  未赋值 0; sample1 十档溢出 2
  (0.5 元至 30 元); sample2 缺组
  档位 0/8 未赋值 8; sample-empty
  同未赋值 8; npc=sample 回归不变
  (节点 31/Image 命中 4)。新增
  5 项全套 827/827; 未 live 复连,
  浏览器真渲染截图仍待 (本机无
  chromium), 未声称像素对照完成。
  交互层 (购买支付) 未复刻; 第三方
  外报审计: payFunction 外部支付
  通道不复刻。下一步: recharge
  渠道皮肤 (QQ/F1/GameCat 等) 或
  forge 子面板 1:1, 或零区 live
  打开 ?skin=recharge 截图核像素。

- 充值 GameCat 渠道窗 1:1 赋值层
  (2026-12-29 第六十七步, recharge
  子窗第二步): `src/recharge_
  gamecat_skin_data.mjs` 把旧
  RechargeGameCatView+ItemView 赋值
  喂 RechargeGameCatSkin (1027x696,
  同主窗背景/标题, payScroller>
  rechargeList TileLayout 4 列,
  ItemSkin 213x228 cz_bg1+icon+
  buyButton Btn32+lab+rebateImg
  cz_10bei1, rebateTxt 静态返利
  文案), 切片 `?skin=rechargegamecat`
  (?skinpage=0/1/2 真实组 pf10001
  八档/pf10025 十档返利隐藏/
  pf99999 缺组, 无参数空态), check
  `rechargegamecat=sample[0-2|-empty]`。
  规则: open rebateTxt 先 true 后
  Potato10025/BaYe10038/xiuLuoBaYe
  10039/HuoYan10046 四渠道置 false,
  ProdItemMapConf 组按 price 升序
  组 {idx,itemName,btnLab,cfgInfo}
  喂 List——与主窗不同无八槽上限,
  10 档全显不抛错; ItemView
  rebateImg 与 rebateTxt 同条件
  显隐, icon=idx>7?cz_icon8:
  cz_icon(idx+1) 封顶; pf 缺失
  dataProvider 空数组清空 (与主窗
  残留不同); close 不清列表/文案
  残留照录; onTouch 读 RechargeConf
  缺行抛错显形, payFunction 只透出
  payIntent 不开支付通道。真实核对:
  sample 节点 76/Image 命中 35 缺失
  0/档位 8/赋值 source 命中 8/
  未赋值 0, sample1 节点 92/命中
  43/档位 10/返利文案 false (十档
  三行超 Scroller 高, 裁剪为旧
  可滚行为), sample2 节点 12/档位
  0/pf 缺失, sample-empty 未赋值 1;
  recharge=sample 回归不变。新增
  6 项全套 833/833; 未 live 复连,
  像素对照仍待 (无 chromium)。
  下一步: recharge 余渠道皮肤
  (4366/F1/QQ/QRCode/Request) 或
  forge 子面板 1:1。

- 充值 Request 等待窗 1:1 赋值层
  (2026-12-29 第六十八步, recharge
  子窗第三步): 余下五张渠道皮肤
  (4366/F1/QQ/QRCode/Request) 中
  选最小最独立的 RechargeRequestSkin
  (329B/2 节点, 400x300 Rect 半透明
  遮罩+tipsLabel), `src/recharge_
  request_skin_data.mjs` 把旧
  RechargeRequestView 赋值喂入,
  切片 `?skin=rechargerequest`
  (?skinpage=0/1/2 initUI 赋值/
  close 残留/重开残留, 无参数未
  init 空态), check
  `rechargerequest=sample[0-2|-empty]`
  (文案在 main.min.js 语言表不需
  config)。规则: 构造 percentWidth/
  Height=100 覆盖皮肤 400x300 撑满;
  initUI 唯一赋值 tipsLabel=
  language_Error_101「正在拉起
  支付...」两行; 无 open 覆写/
  closeBtn/点击, close 不清文案、
  重开 initUI 不重跑残留照录
  (residual 显形); 本窗由
  RechargeMgr 拉订单 HttpRequest 前
  open、complete/error/10 秒超时
  close, 订单与支付只透出意图
  不复刻不发请求。真实核对:
  sample 节点 2/Image 0 命中 0
  缺失 0/tips 赋值 1/未赋值 0/
  rect 0,124 400x52, sample1/2
  残留 true 同值, sample-empty
  未赋值 1; rechargegamecat=sample
  回归不变 (节点 76/Image 命中 35)。
  新增 3 项全套 836/836; 未 live
  复连, 像素对照仍待 (无 chromium)。
  下一步: recharge 余渠道皮肤
  (4366/F1/QQ/QRCode) 或 forge
  子面板 1:1。

- 充值 4366 渠道窗 1:1 赋值层
  (2026-12-29 第六十九步, recharge
  子窗第四步): 余下四张渠道皮肤
  (4366/F1/QQ/QRCode) 中选最小的
  Recharge4366Skin (468B/4 节点
  458x573, 背景+closeBtn+img
  二维码位+linkLabel), `src/
  recharge_4366_skin_data.mjs` 把旧
  Recharge4366View 赋值喂入, 切片
  `?skin=recharge4366` (?skinpage=
  0/1/2 open pending/loaded/close
  残留, 无参数未 open 空态), check
  `recharge4366=sample[0-2|-empty]`。
  规则: initUI 无赋值; open 赋
  linkLabel textFlow="<u>前往官网
  充值<u>" (闭合误写第二个 <u>
  畸形照录, 与皮肤默认同文),
  img 先隐藏后 GET webUrl/qrcode
  (带 server/uname/role_id) 拉图,
  complete 空响应/error/图载入
  失败 img 恒隐藏, onload 才显+
  texture; linkClick window.open
  webUrl/pay 外链、pf10004 暴露
  window["4366Pay"] 回调均只透出
  意图不复刻; close 不清 texture/
  显隐/linkLabel 残留照录, 未 open
  先 close 读 httpReq 抛错显形。
  真实核对: sample 节点 4/Image
  命中 2 缺失 0 (img 空 source
  占位 1)/赋值 2/未赋值 0/img
  142,337 174x174 隐藏, sample1
  loaded img 显, sample2 残留
  true, sample-empty 未赋值 2;
  rechargerequest=sample 回归不变
  (节点 2/赋值 1)。新增 4 项全套
  840/840; 未 live 复连, 像素对照
  仍待 (无 chromium)。下一步:
  recharge 余渠道皮肤 (F1/QQ/
  QRCode) 或 forge 子面板 1:1。

- 充值 QRCode 渠道窗 1:1 赋值层
  (2026-12-29 第七十步, recharge
  子窗第五步): RechargeQRCodeSkin
  (1110B/11 节点 458x573, 背景+
  closeBtn+rect 白底+img 二维码位+
  pf37+linkLabel+unusualGroup),
  `src/recharge_qrcode_skin_data.mjs`
  把旧 RechargeQRCodeView 六渠道
  (ludashi/sougou/aqiyi/pf2144/
  shunwang/other) 赋值喂入, 切片
  `?skin=rechargeqrcode` (?skinpage=
  0/1/2 open pending/loaded/close
  残留, ?skinchannel= 选渠道默认
  sougou, 无参数未 open 空态),
  check `rechargeqrcode=sample
  [0-2|-empty]` (sougou 样本)。
  规则: initUI 无赋值; open 先
  rect 显/img 隐/link 隐 x311,
  sougou 换背景 saomachongzhi3_png
  (其它渠道不恢复默认残留照录)+
  link「前往官网充值」x311,
  aqiyi/pf2144/shunwang link
  「更多充值」x192, textFlow 闭合
  误写第二个 <u> 畸形照录,
  shunwang rect 隐走订单号请求链,
  aqiyi 暴露 window.iqiyiPay 回调+
  RechargeMgr.recharge, ludashi/
  sougou 无参 open 读 n.price 抛错
  显形 (missingArg, 基础赋值已
  生效); complete 空响应/error/
  支付错误/订单错误/图载入失败
  img 恒隐藏, onload 才显+texture;
  外部请求/外链/全局回调只透出
  意图不复刻, 标识不入层; pf37/
  unusualGroup/unusualLabel 是
  37 窗的本窗恒不赋值计未赋值 3
  (drag 未赋再 +1, 未 open 空态
  合计 7); close 不清 texture/
  显隐/link/背景/rect 残留照录,
  未 open 先 close 读 httpReq
  抛错显形。真实核对: sample
  节点 11/Image 命中 5 缺失 0
  (img 空 source 占位 1)/赋值 4/
  赋值 source 命中 1/未赋值 3/
  img 142,317 174x174 隐藏 link
  311,528 显, sample1 loaded img
  显, sample2 残留 true, sample-
  empty 赋值 0 未赋值 7;
  recharge4366=sample 回归不变
  (节点 4/赋值 2/未赋值 0)。
  新增 6 项全套 846/846; 未 live
  复连, 像素对照仍待 (无
  chromium)。下一步: recharge 余
  F1/QQ 渠道皮肤或 forge 子面板
  1:1。

- 充值 QQ 渠道窗 1:1 赋值层
  (2026-12-29 第七十一步, recharge
  子窗第六步): RechargeQQSkin
  (6380B/74 节点 1027x696, 背景+
  banner/标题+八格 cz_bg1+icon1-8+
  lab1-8+buyButton1-8+closeBtn+
  discountGrp/Lab1-8 隐藏+
  openBlue 蓝钻按钮),
  `src/recharge_qq_skin_data.mjs`
  把旧 RechargeQQView 赋值喂入,
  切片 `?skin=rechargeqq`
  (?skinpage=0/1/2 pf10006 QQ
  八档/pf10007 十档溢出/pf99999
  缺组残留, 无参数未 open 空态),
  check `rechargeqq=sample
  [0-2|-empty]`。规则: open 按
  ProdItemMapConf[pfID] price 升序
  逐档赋 lab=ItemName、buyButton
  label="￥"+price/10 (非主窗
  /100, QQ 组 price 以角计
  100..50000->￥10..￥5000)、
  labelDisplay.textColor=15655172
  (0xeee104); blueDiamond.
  is_blue_vip 算 r=1 全程未用
  (死变量透出); icon1-8 恒皮肤
  默认, discountGrp/Lab1-8 恒
  未赋值隐藏计未赋值 16; 十行组
  lab9 溢出抛错截断, 缺组/少档
  残留不清空; onPay 仅 pfID==
  QQGame(10006) 调 qqPayFun、
  openBlue 调全局 openBlueFunction,
  均只透出意图不复刻。真实核对:
  sample 节点 74/Image 命中 28
  缺失 0 (空 source 占位 1)/槽 8/
  未赋值 16/宿主缺失无, 首档￥10
  末档￥5000; sample1 档 8/10
  溢出 2 首档￥5; sample2 缺组
  档 0 未赋值 24; sample-empty
  同; rechargeqrcode=sample 回归
  不变 (赋值 4/未赋值 3)。新增
  8 项全套 854/854; 未 live 复连,
  像素对照仍待 (无 chromium)。
  下一步: recharge 余 F1 渠道皮肤
  或 forge 子面板 1:1。

- 充值 F1 渠道窗 1:1 赋值层
  (2026-12-29 第七十二步, recharge
  子窗第七步, recharge 8 皮肤收官):
  RechargeF1Skin (7329B/79 节点
  1027x696, 背景+biaoti_cz 标题+
  Scroller 865x540 内十格 grp1-10
  visible=false (cz_bg1+lab1-10+
  icon1-10 默认 cz_icon1-8/9-10 同
  cz_icon8+buyButton1-10 Btn32Skin
  默认「10 元」)+closeBtn),
  `src/recharge_f1_skin_data.mjs`
  把旧 RechargeF1View 赋值喂入
  (同皮肤 RechargeComiView pf10008
  共用, open/onClick/close 逐字
  相同仅 onPay 渠道参数不同,
  view 参数区分意图), 切片
  `?skin=rechargef1` (?skinpage=
  0/1/2 pf10007 F1 十档/pf10008
  Comi 十档/pf99999 缺组残留,
  无参数未 open 空态), check
  `rechargef1=sample[0-2|-empty]`。
  规则: open 按 ProdItemMapConf
  [pfID] price 升序逐档赋 grp
  visible=true、lab=ItemName、
  buyButton label=price+"元"
  (无空格, 非主窗 /100、非 QQ
  ￥/10; pf10007 十行 50..10000
  ->50元..10000元); 怪癖: 皮肤
  十格但只绑 buyButton1-8,
  grp9/10 点亮赋值可滚见却恒
  死按钮 (deadButton 2, payIntent
  恒 null); icon1-10 恒皮肤默认;
  >10 行 grp11 溢出抛错截断,
  缺组/少档残留且 grp 显隐不
  复位; onPay 签名请求+
  window.recharge/Native 回调
  只透出意图不复刻, 标识不入层。
  真实核对: sample 节点 79/Image
  命中 33 缺失 0/槽 10/显 10/
  死按钮 2/未赋值 0/宿主缺失无,
  首档 50元末档 10000元; sample1
  Comi 同数; sample2 缺组档 0
  显 0 未赋值 10; sample-empty 同
  (缺组 false); rechargeqq=sample
  回归不变 (槽 8/未赋值 16)。
  新增 8 项全套 862/862; 未 live
  复连, 像素对照仍待 (无
  chromium)。下一步: forge 子面板
  1:1 (recharge 皮肤已全做完)。

- 锻造主窗 1:1 赋值层
  (2026-12-29 第七十三步, forge
  子面板第一步): ForgeViewSkin
  (2098B/869x558, forgeList 三列
  ItemBase+rewardList 五列
  ForgeRewardItem+oneGrp 单件+
  obtain+txt_get+底部六钮),
  `src/forge_skin_data.mjs` 把旧
  ForgeView 赋值喂入, 切片
  `?skin=forge` (?skinpage=0/1/2
  概率档1展示19件/概率档3展示
  25件+十件奖励/概率档99缺行+
  单件奖励, 无参数未 open 空态),
  check `forge=sample[0-2|-empty]`。
  规则: childrenCreated 隐
  obtain/itemQua/itemIcon/
  rewardList/txt_get, 动态双
  QuickLabel useMaterial=
  「锻造一次消耗10个金刚石」
  (itemID263/one10) +
  curHave=「您当前拥有N颗」
  (单位恒颗), GetItemRoute
  [263] 无行 txt_get 恒隐;
  refeshReward 按 ForgeConfig
  [概率档].showRewards 喂
  forgeList (1/2/3 档 19/22/25
  件, 缺行空数组, ruleArr=
  [24,25,26] 越界 ruleId 空);
  updaView 空数组不动、单件显
  oneGrp 赋 quality/icon、多件
  显 rewardList; ItemBase
  type0 赋品质/图标/count>1
  才显数/yan 特效, 缺行残留
  默认, type 非0 货币分支只
  透出; 六钮只透出意图,
  forge/forgeTen 门槛链照录
  (等级门槛 999 照实、材料
  不足单锻带 getProps)。
  真实核对: sample 节点 206/
  Image 命中 89 缺失 0/展示
  19/未赋值 1/宿主缺失无;
  sample1 节点 300/展示 25/
  奖励 10/source 命中 72;
  sample2 缺行展示 0/单件
  itemIcon 10029 (id30);
  sample-empty 节点 35/未赋值
  5; rechargef1=sample 回归
  不变 (槽 10/未赋值 0)。
  新增 7 项全套 869/869; 未
  live 复连, 像素对照仍待
  (无 chromium)。下一步:
  forge 下一子面板 (历史记录/
  回收/精炼/升星/合成) 1:1。

- 锻造历史记录窗 1:1 赋值层
  (2026-12-29 第七十四步, forge
  子面板第二步):
  ForgeRecordSkin (478x340,
  dragDropUI ViewBgWin5Skin+
  隐藏底图 chat_bg_bg2 死节点+
  msgScroller 435x211>msgList
  ForgeRecordItemSkin 435x30
  (bg+desc)+sure「确 定」),
  `src/forge_record_skin_data.mjs`
  把旧 ForgeRecordView/
  ForgeRecordItemView 赋值喂入,
  切片 `?skin=forgerecord`
  (真实 ForgeStore.history
  优先, ?skinpage=0/1/2 样本
  3条/12条滚动/空历史 prev
  残留2条, 无参数且无真实
  历史未 open 空态), check
  `forgerecord=sample[0-2|-empty]`。
  规则: initUI 标题
  language_System34「历史记录」
  落 txt_name, open 滚动条
  autoVisibility/visible 恒
  false (列表仍可滚)、观察
  post_19_2 updateHistory;
  updateHistory 空历史不动
  dataProvider (新窗无空态
  文案、重开残留不清);
  history 由 19/2 生成 (首条
  idx=0、上限 200 满后 idx
  照涨不入列), desc=
  TIME_FORMAT_8「Y-M-D H:mm」
  (仅分补零)+「获得 |C:
  0x2eb52d&T:名|」,
  forgeRecordDesc 按旧公式
  提供 (forge.mjs Store 现存
  desc 占位拼法未改);
  条目 bg 按 idx 奇偶
  bg_quyu_1/2 (idx 缺失
  NaN 走 _2), desc 富文本
  原文透出; sure 只透出关窗
  意图, close 置 null 含皮肤
  无的 maxHight 照录; 本窗
  无第三方上报/外链。
  真实核对: sample 节点 28/
  Image 命中 7 缺失 0/条目
  3/source 命中 3/未赋值 0/
  宿主缺失无; sample1 节点
  55/条目 12/Image 命中 16;
  sample2 节点 25/残留 2/
  未赋值 1; sample-empty
  节点 19/未赋值 2;
  forge=sample 回归不变
  (节点 206/展示 19/未赋值
  1)。新增 7 项全套 876/876;
  未 live 复连, 像素对照仍待
  (无 chromium)。下一步:
  forge 下一子面板 (回收/
  精炼/升星/合成) 1:1。

- 锻造回收窗 1:1 赋值层
  (2026-12-29 第七十五步, forge
  子面板第三步):
  ForgeRecycleViewSkin
  (869x558, bgImg
  recovery_banner+
  recycleScroller 869x427>
  recycleList TileLayout
  ForgeRecycleItemViewSkin
  212x288 (recovery_bg+title+
  item ItemBase+txtGrp 回收
  可得/moneyImg/recycleMoney/
  cdTime/recycleNum+
  recycleBtn「回 收」+rect
  遮罩+angleImg 角标)),
  `src/forge_recycle_skin_data.mjs`
  把旧 ForgeRecycleView/
  ForgeRecycleItemView 赋值
  喂入, 切片
  `?skin=forgerecycle`
  (真实 ForgeStore.recycleInfo
  +recycleArr 优先,
  ?skinpage=0/1/2 样本全行
  vip1/openDay1 行 vip0/
  缺行999+遮罩, 无参数且
  19/7 未到未 open 空态),
  check
  `forgerecycle=sample[0-2|-empty]`。
  规则: name/父标题
  language_Omission_txt55
  「金币回收」, open 空
  ArrayCollection 喂 provider
  +发 19/7+观察 19/7/VIP
  变化 updateList、19/6
  postItemUpdated 单行刷新;
  getRecycleArr displaylimit
  过 isCheckOpen 且 cd==0
  行反而消失 (真实 9 行
  id1-6,11-13); 条目首句
  `"" == moneyImg.source`
  比较无操作不预清 (查不到
  残留 icon_yuanbao), 缺行/
  data 假残留皮肤默认
  (逆魔王布鞋/*20/30小时/
  剩余10/recovery_zs_1);
  angleImg privilegelimit
  0 空串否则 recovery_zs_N,
  item=item[0] ItemBase
  (真实全 type2 绑定金币
  count overLength 折万),
  title sztgR 名 (真实全
  绑定金币, 查不到残留),
  moneyImg displayaward
  type0 StdItems icon/非0
  NumericalIcon icon (银两
  13131/小金块13014 等),
  recycleMoney「*count」;
  num=-1 赋「任意回收」又
  隐藏, 否则「剩余次数：N」,
  cd>0 cdTime 入 txtGrp
  第1位显「倒计时：floor
  (cd/3600)小时」(不足1h
  显0小时) 到期重拉 19/7,
  无状态/cd<=0 cdTime 移出;
  rect 先显, recoverlimit
  过且 vip 够才藏 (vipLv
  未接线未知计数), 按钮
  无前置直发 19/6 只透出
  意图; 本窗无第三方上报/
  外链。真实核对: sample
  节点 238/Image 命中 71
  缺失 0/条目 8 (id3 cd0
  过滤)/遮罩 3/倒计时 3/
  source 命中 30/未赋值 0/
  宿主缺失无; sample1 节点
  151/条目 5/遮罩 4/Image
  命中 45; sample2 节点 64/
  条目 2/缺行 1/未赋值 1;
  sample-empty 节点 6/未赋值
  2; forge=sample 与
  forgerecord=sample 回归
  不变 (206/展示19/未赋值1,
  28/条目3/未赋值0)。新增
  7 项全套 883/883; 未
  live 复连, 像素对照仍待
  (无 chromium)。下一步:
  forge 下一子面板 (精炼/
  升星/合成) 1:1。
- 锻造洗炼窗 1:1 赋值层+切片接线 (2026-
  12-29 第七十六步, forge 子面板第四步
  ): ForgeRefiningSkin 875x
  558 (左 tabEq 装备列 ForgeRef
  iningButtonSkin 229x81 + 
  中 item/listCurAttr + 右 li
  stNewAttr + 下 listMoney/l
  istGoods + btnRefining/bt
  nReplace/lbShowDesc/ruleT
  ips ruleId78), 父壳 Baptism
  Win ForgeWinSkin 标题「洗炼」壳 
  ruleTips 恒隐。核旧 ForgeRefin
  ingView 全方法+六条目类+AttrShow
  View+ItemBase+getRiningIt
  emAttStrByType。怪癖照录: tabI
  tem 皮肤 visible=false 全类不置
   true (已装备/背包页签恒不可见照样决定发包
   tab+1), showGetPropsView
   定义从未调用 txt_get0/1 死赋值恒隐 
  (itemCosts 932/951), refr
  esh/setReplace 空函数 lbIsMo
  ney「元宝替换」恒隐, topLine==ref
  ining 清 refining, 无选中不清 m
  oney/btnReplace/lbFail 残留
  , 材料行缺失在 item/btnReplace 
  已赋后才清四列, attrColor 只 10 t
  ype 有色余无色多一空格/百分比 type 走 
  GetPercent/未知 type 名拼 nul
  l, 新属性 sort 初值 1 (旧串无此 ty
  pe 显升), 19/4 errcode 非零无动
  作/replace 全平+已自动替换/失败 lbF
  ail, 材料 type>0 只显需量 type0
   显拥有/需, 付费行 checkYes 不重置/
  open 重置 seletePos 与勾选可脱节,
   open 不重拉装备列; 点击门槛链 getIt
  emIDByCost2 (绑金缺口报 932/勾选
  跳过/无路由弹材料不足) 只透出意图; 本窗无第三
  方上报/外链。新增 forge_refining_
  skin_data+7 项测试, 切片 ?skin
  =forgerefining (真实 EquipS
  tore+refiningResult 优先, ?
  skinpage=0/1/2 样本, 无参数未 o
  pen 空态), check forgerefin
  ing=sample[0-2|-empty]。真实
  核对: sample 节点199/Image命中7
  5缺失0/装备4/当前属性2/新属性3/材料3/付
  费6/source命中16/未赋值2/宿主缺失无,
   sample1 节点156/装备2/付费4/Im
  age命中58, sample2 节点145/新属
  性0/付费0/未赋值2, sample-empty
   节点48/未赋值5; forge/forgere
  cord/forgerecycle sample 
  回归不变 (206/展示19/未赋值1, 28/条
  目3/未赋值0, 238/条目8/未赋值0)。全套
   890/890, 未 live 复连, 像素对照
  仍待 (无 chromium)。下一步: forg
  e 下一子面板 (升星/合成) 1:1。
- 锻造升星窗 1:1 赋值层+切片接线 (2026-
  12-29 第七十七步, forge 子面板第五步
  ): ForgeUpStarSkin 875x
  558 (左 tabEq 装备列 ForgeRef
  iningButtonSkin + 中 item/
  lbTitle/group_star 星图/
  listCurAttr + 右 listNext
  Attr/lbMax/rateLabel + 下
  listMoney/listGoods +
  btnUpStar/txt_get0-2/
  ruleTips ruleId80), 父壳
  ForgeWin ForgeWinSkin 标题
  「升星」壳 ruleTips 恒隐。核旧
  ForgeUpStarView 全方法+
  NextAttrItem+复用洗炼四条目
  类+ItemBase+getItemAttStr
  ByType/formatDoubleAttr+
  sortEquip/getStarPosList/
  getPropsTxt。怪癖照录: tab
  Item 无 provider 全类不赋值
  恒隐 (与洗炼窗不同), btn
  Replace/iconNo/lbFail 全类
  不赋值恒隐 (lbFail 还是洗炼
  失败文案残留), txt_get0-2
  真调用 getPropsTxt (852获取
  宝石/932获取绑金/954获取碎
  片, close 不解绑点击), 无
  选中不清 seleteItem/属性/
  星图/rate 残留 (点升星仍按
  旧装备), 星图颜色按总星数
  判 (<7 xx1 否则 xx2 全同
  色), 材料取当前星行
  consume 成功率取下一星行
  rate, 双属性只有上限
  type 出行纯文本无色下限/
  倍率被过滤, 满星 lbMax 显/
  money 隐但 btnUpStar 不隐
  且满星行无 consume 点击照
  样发 19/8, 缺口开获取窗传
  整个 gap 对象, 付费行全行
  不过 showlimit/open 重置
  seletePos 勾选残留, close
  moneyArr 不置 null 且
  nextAttrArr 重复置 null;
  点击门槛链 getItemIDByCost2
  (绑金缺口报 932/勾选跳过)
  只透出意图; 本窗无第三方
  上报/外链。新增 forge_
  upstar_skin_data+7 项测试,
  切片 ?skin=forgeupstar
  (真实 EquipStore+
  lastUpStar 优先, ?skinpage
  =0/1/2 样本, 无参数未
  open 空态), check forge
  upstar=sample[0-2|-empty]。
  真实核对: sample 节点171/
  Image命中65缺失0/装备4/
  当前属性3/下一属性3/材料
  2/付费2/source命中26/未
  赋值4/宿主缺失无, sample1
  节点98/满星/当前属性4/
  Image命中38, sample2 节点
  120/19/8失败/Image命中
  47, sample-empty 节点67/
  未赋值8; forge/forgerecord/
  forgerecycle/forgerefining
  sample 回归不变 (206/展示
  19/未赋值1, 28/条目3/未
  赋值0, 238/条目8/未赋值
  0, 199/装备4/未赋值2)。
  全套 897/897, 未 live 复
  连, 像素对照仍待 (无
  chromium)。下一步: forge
  下一子面板 (合成) 1:1。
- 锻造合成窗 1:1 赋值层+切片接线 (2026-
  12-29 第七十八步, forge 子面板第六步
  ): SynthesisViewSkin 869x558 (左
  TabList SynthesisTabSkin 页签+展开
  SynthesisTab2Skin 子页签 + 右
  itemList1 两列 SynthesisItem2Skin
  338x183 卡片/costList 材料行 与
  itemList2 一列 SynthesisItemSkin
  700x119 横条 item1-4 状态 +
  isVisible 即将开放), 父壳
  RecycleWin RecycleWinSkin 909x645
  tab 回收/合成标题「合成坊」切回
  不重 open。核旧 SynthesisView 全
  方法+Tab/Tab2/Item/Item2/Item2Item
  五条目类+SynthesisItemBase+
  ForgeMgr 菜单/红点/确认文。怪癖
  照录: selectList id 找不到兜底
  首个页签、子菜单过滤变短选中
  落空 updateView 不调双 scroller
  双显空列, onClickMenu tadIdx 赋
  下标非菜单 id 且不刷右列, 子项
  点击只滚 itemScroller2, Item2
  三钮先全隐 mergelimit 不过全隐
  limitLab 显 limitTips/材料不足
  钮暗但 enabled 恒 true 照样可点
  弹材料不足, Item sure 先无条件
  赋值 alpha 不复位/无 id 隐钮
  「合  成」死节点计未赋值,
  (3!=type||4!=type) 死条件 count
  恒折算, 材料行 type2 名恒绑金/
  type0 拥有 overLength 非 Change,
  ItemBase itemCount 赋值恒隐/
  compareImg/bestEquip/starLabel
  恒隐, clicklimit 直发 19/1 否则
  确认框, 背包 BagRemain[6|19]
  缺行静默, close itemList1 不置
  null; 清单状态恒 clickUp/item4
  赋值层按旧 currentState 显隐,
  展开页签高度清单未撑开与子列
  重叠待像素对照; 本窗无第三方
  上报/外链。新增
  forge_synthesis_skin_data+7 项
  测试, 切片 ?skin=forgesynthesis
  (真实等级/转生/开服天数优先,
  gameMode/ownedCount 未接线未知
  计数, ?skinpage=0/1/2 样本, 无
  参数未 open 空态), check
  forgesynthesis=sample[0-2|-empty]。
  真实核对: sample 节点698/Image
  命中179缺失0/页签7/子页签31/
  卡片10/材料行20/红点11/source
  命中40/未赋值0/宿主缺失无,
  sample1 节点644/横条6/Image命中
  268/未赋值6 (死钮), sample2
  节点92/页签4/选中落空双显/
  未赋值0, sample-empty 节点14/
  未赋值3; forge/forgerecord/
  forgerecycle/forgerefining/
  forgeupstar sample 回归不变
  (206/展示19/未赋值1, 28/条目3/
  未赋值0, 238/条目8/未赋值0,
  199/装备4/未赋值2, 171/装备4/
  未赋值4)。全套 904/904, 未
  live 复连, 像素对照仍待 (无
  chromium)。forge 子面板至此
  全做完 (主窗/记录/回收/洗炼/
  升星/合成), 剩 ForgeWin/
  RecycleWin 两父壳未单独做;
  下一步: 父壳或 tips/common
  系统 1:1。
- 锻造父壳 ForgeWin 1:1 赋值层+切片接线
  (2026-12-29 第七十九步, forge 父壳第一步
  ): ForgeWinSkin 919x644 (dragDropUI
  UIViewFrame ViewBgWin1Skin 912x646
  width=921 底+txt_name+btn_close +
  viewStack 869x558 居中 + ruleTips
  RuleTipsButton label="Button"
  ruleId=23)。核旧 ForgeWin 全四方法
  (构造/initUI/open/close)+UIViewFrame
  setTitle/destroy/onClickHandler+
  RuleTipsButton+PlayFunConfig[73]
  入口。关键更正: 本壳无页签/无红点,
  唯一子面板 ForgeUpStarView 填满
  viewStack; 洗炼是同皮肤另一壳
  BaptismWin (标题 language_System88
  「洗炼」), 锻造主窗另行打开。怪癖
  照录: name/标题/子名全字面量「升星」
  非语言表, open 入参全忽略只隐
  ruleTips (ruleId=23 锻造武器说明
  与升星无关、子自带 80, label/ruleId
  从不赋值计壳未赋值 1)+setTitle+
  子 open 无参转发, close 子 close+
  帧 destroy 后 dragDropUI/ruleTips
  置 null 但 forgeUpStar/viewStack
  引用不置 null, 同实例 close 后再
  open 首句 ruleTips.visible 对 null
  抛错标题/子都不跑; 本窗无第三方
  上报/外链。新增 forge_win_skin_data
  +7 项测试, 切片 ?skin=forgewin
  (子升星真实 EquipStore+lastUpStar
  优先, 子皮肤不在 EXML 闭包内另拉
  ForgeUpStarSkin 合并进 viewStack,
  ?skinpage=0/1/2 样本=open/close
  残留/同实例重开抛错, 无参数装备
  未加载未 open 空态), check
  forgewin=sample[0-2|-empty]。真实
  核对: sample 节点182 (壳11+子171)/
  Image命中67缺失0/装备4/source命中
  26/壳未赋值1/子未赋值4/未赋值5/
  宿主缺失无, sample1 节点182/close
  帧销毁, sample2 节点182/重开抛错,
  sample-empty 节点78 (壳11+子67)/
  ruleTips 可见/未赋值10; forge/
  forgerecord/forgerecycle/
  forgerefining/forgeupstar/
  forgesynthesis sample 回归不变
  (206/展示19/未赋值1, 28/条目3/未
  赋值0, 238/条目8/未赋值0, 199/装备
  4/未赋值2, 171/装备4/未赋值4,
  698/页签7/未赋值0)。全套 911/911,
  未 live 复连, 像素对照仍待 (无
  chromium)。下一步: RecycleWin
  父壳或 tips/common 系统 1:1。
- 洗炼父壳 BaptismWin 1:1 赋值层+切片接线
  (2026-12-29 第八十步, forge 父壳第二步
  ): 与 ForgeWin 同皮肤 ForgeWinSkin
  919x644 (dragDropUI UIViewFrame
  ViewBgWin1Skin 912x646 width=921
  底+txt_name+btn_close + viewStack
  869x558 居中 + ruleTips
  RuleTipsButton label="Button"
  ruleId=23)。核旧 BaptismWin 全四方法
  (构造/initUI/open/close)。怪癖照录:
  构造 name="ForgeWin" 字面量与
  ForgeWin 逐字相同 (复制粘贴, 非
  "BaptismWin"), 标题/子名走
  language_System88「洗炼」非字面量,
  唯一子面板 ForgeRefiningView
  (ForgeRefiningSkin 875x558) initUI
  全 0 填满 viewStack, 无页签/无红点,
  入口 PlayFunConfig[72] icon_xilian
  4 转门槛; open 入参全忽略只隐
  ruleTips (ruleId=23 锻造武器说明
  与洗炼无关、子自带 78, label/ruleId
  从不赋值计壳未赋值 1)+setTitle+
  子 open 无参转发, close 子 close+
  帧 destroy 后 dragDropUI/ruleTips
  置 null 但 forgeRefining/viewStack
  引用不置 null, 同实例 close 后再
  open 首句 ruleTips.visible 对 null
  抛错标题/子都不跑; 本窗无第三方
  上报/外链。新增 baptism_win_skin_data
  +7 项测试, 切片 ?skin=baptismwin
  (子洗炼真实 EquipStore+
  refiningResult 优先, 子皮肤不在
  EXML 闭包内另拉 ForgeRefiningSkin
  合并进 viewStack, ?skinpage=0/1/2
  样本=open/close 残留/同实例重开
  抛错, 无参数装备未加载未 open
  空态), check
  baptismwin=sample[0-2|-empty]。真实
  核对: sample 节点210 (壳11+子199)/
  Image命中77缺失0/装备4/source命中
  16/壳未赋值1/子未赋值2/未赋值3/
  宿主缺失无, sample1 节点210/close
  帧销毁, sample2 节点210/重开抛错,
  sample-empty 节点59 (壳11+子48)/
  ruleTips 可见/未赋值7; forge/
  forgerefining/forgewin/
  forgesynthesis sample 回归不变
  (206/展示19/未赋值1, 199/装备4/
  未赋值2, 182/装备4/未赋值5,
  698/页签7/未赋值0)。全套 918/918,
  未 live 复连, 像素对照仍待 (无
  chromium)。forge 两父壳至此全做完;
  下一步: RecycleWin 父壳或
  tips/common 系统 1:1。
- 回收父壳 RecycleWin 1:1 赋值层+切片接线
  (2026-12-29 第八十一步, forge 父壳第三步
  ): RecycleWinSkin 909x645 (dragDropUI
  UIViewFrame ViewBgWin1Skin 无尺寸 +
  tab TabBar x=908 y=50 VerticalLayout
  gap=-11 itemRendererSkinName=
  CommonTarBtnWinSkin2 39x111 up/down +
  pageGroup 869x558 x=22 y=57)。核旧
  RecycleWin 全七方法 (构造/initUI/open/
  onTabTouch/onTabTouching/setOpenIndex/
  checkIsOpen/close)。与 ForgeWin/
  BaptismWin 单子面板壳不同, 本壳双页签
  双子面板懒创建: 页签数据
  ["hc_tab_hs","hc_tab_hc"] 经
  CommonTabBarWin 赋 txtIcon1=data+"1"/
  txtIcon2=data+"2", idx0 子
  ForgeRecycleView 标题
  language_Omission_txt55「金币回收」,
  idx1 子 SynthesisView open(
  recycleTabIdx,recycleTabIdx2) 标题
  language_System32「合成坊」。怪癖照录:
  构造 dragDropUI.setParent 在构造里调
  (另两壳在 initUI)、name 从不赋值,
  open 入参先解包嵌套数组再真值才赋
  (传 0 不能复位 idx), idx 非 0/1 无
  case 标题/子全不动, 已建子切回只
  visible=true 不重 open 数据可陈旧,
  checkIsOpen 0-3 恒 true (2/3 死分支),
  close 从 this 按原 handler 摘 tab 上
  的包装监听是空摘、dragDropUI 不
  destroy 不置 null (与另两壳相反)、
  两子/tab/pageGroup 引用全残留同实例
  可再 open; 本窗无红点/无第三方上报/
  外链。新增 recycle_win_skin_data
  +7 项测试, 切片 ?skin=recyclewin
  (子回收真实 ForgeStore recycleInfo
  优先默认回收页, 两子皮肤不在 EXML
  闭包内另拉 ForgeRecycleViewSkin+
  SynthesisViewSkin 合并进 pageGroup
  非当前页子根隐藏, ?skinpage=0/1/2
  样本=回收页/合成页回收子已建隐藏/
  open 双子后 close 帧不销毁残留,
  无参数回收未加载未 open 空态),
  check recyclewin=sample[0-2|-empty]。
  真实核对: sample 节点266 (壳27+子
  239)/Image命中81缺失0/回收条目8/
  source命中34/未赋值0/宿主缺失无,
  sample1 节点965/合成页签7/source
  命中74/未赋值0, sample2 节点965/
  close 帧不销毁, sample-empty 节点27/
  页签项2/未赋值1; forge/forgerecycle/
  forgesynthesis/forgewin/baptismwin
  sample 回归不变 (206, 238, 698,
  182, 210)。全套 925/925, 未 live
  复连, 像素对照仍待 (无 chromium)。
  forge 三父壳至此全做完; 下一步:
  tips/common 系统 1:1。
- 技能描述 tip TipsSkillDescView 1:1
  赋值层+切片接线 (2026-12-29 第八十二步,
  tips/common 系统第一步): 选窗理由——
  通用 TipsSkin 在 main.min.js 无任何
  引用 (孤儿皮肤 bg/lab/pic 无驱动类),
  TipsEquipView 全类约 18KB 十二方法
  过重; 本窗 TipsType.TIPS_SKILL_DESC=4
  通用描述 tip 范围适中。
  TipsSkillDescSKin (strGrp width=335
  无高 + 9s_bg_2 scale9Grid 3,3,24,24
  全铺 + descLab x=17 y=14 width=294
  size=20 lineSpacing=3 stroke=2)。
  核旧 TipsSkillDescView 全四方法
  (构造/inItFunction 空/updateStr/close)
  + 基类 TipsBase (构造 touch 全关
  xy=null/$onAddToStage 挂 RESIZE/
  onResizeUI/$onRemoveFromStage
  xy=null/close 空)。怪癖照录:
  拼串固定序 name+level+「级」→
  conds 槽位 h[0..4] 固定序 (1 需要
  等级/4 需要转生/2 消耗绑金/3 消耗
  StdItems 名：count/6 需要内功等级,
  与入参顺序无关同槽后写覆盖, 松散
  ==, h=new Array(4) 写 h[4] 扩 5 槽,
  cond2/3 无 consume、cond3 物品缺行、
  未知 cond 静默无行); name 真值
  desc 缺失读 .length 抛错且抛在定位/
  赋值之前旧文案位置残留, name 假值
  desc 缺失拼字面 "undefined"; 整串
  trim 后先 onResizeUI 定位 (旧尺寸
  钳制) 再补尾 "\n" 赋 descLab.text
  纯 text 非 textFlow; 定位仅右/下
  钳制无左/上, xy 存未钳制副本;
  close 只清 descLab.text xy 残留靠
  移出舞台, 对象池复用。真实调用方
  三处只传 {conds:null,desc}/{desc}/
  {desc:"【名】"+desc} (name/level/
  conds 分支当前死分支), 另有一处
  直传 desc 字符串拼出 "undefined\n";
  本窗无按钮/红点/第三方上报/外链,
  touch 全关点击只透出无意图。未核清
  显形: descLab 自动高度/strGrp 高度
  (皮肤无高靠 Egret 布局)、舞台尺寸
  真实来源。新增
  tips_skill_desc_skin_data +7 项测试,
  切片 ?skin=tipsskilldesc (无参数未
  updateStr 空态, ?skinpage=0/1/2
  样本=全 conds 合成入参+真实
  StdItems 829 名/真实调用形状 desc
  取真实 SkillsLevelConf skillDesc/
  updateStr 后 close 残留), check
  tipsskilldesc=sample[0-2|-empty]。
  真实核对: sample 节点3/Image命中1
  缺失0/cond行5 槽5/source命中1/
  未赋值0/宿主缺失无, sample1 节点3/
  cond行0/真实 desc「永久增加战士
  物攻属性1-1」/未赋值0, sample2
  节点3/close 清文案位置钳 945,620
  xy 残留 1200,700/未赋值0,
  sample-empty 节点3/未赋值1;
  recyclewin/baptismwin/forgewin
  sample 回归不变 (266, 210, 182)。
  全套 932/932, 未 live 复连, 像素
  对照仍待 (无 chromium)。下一步:
  tips 其余窗 (TipsMoneyView/
  TipsBuffView 小窗或 TipsEquipView
  物品 tip 大窗) 或 common 系统 1:1。
- 货币描述 tip TipsMoneyView 1:1
  赋值层+切片接线 (2026-12-30
  第八十三步, tips/common 系统
  第二步): 选窗理由——
  TipsBuffView 仅纯 text 字符串
  小窗, 本窗走 textFlow 富文本
  解析且入参源于真实
  NumericalIcon description,
  范围适中可核全。TipsMoneySKin
  (strGrp width=335 无高 +
  9s_bg_2 scale9Grid 3,3,24,24
  全铺 + descLab y=14 left=8
  width=312 size=20 lineSpacing=2
  stroke=2)。核旧 TipsMoneyView
  全四方法 (构造/inItFunction
  空/updateStr/close) + 基类
  TipsBase。怪癖照录: 构造只设
  skinName, touch 全关/xy=null
  均来自基类不重设; updateStr
  入参真值才跑, 先 onResizeUI
  (null,xy) 定位 (旧尺寸右/下
  钳制无左/上, xy 存未钳制副本)
  再 descLab.textFlow=qYVI
  (入参+"\n") 无条件补尾换行
  不 trim, 非字符串真值拼串;
  入参假值整段空跑旧文案/位置
  残留, xy 缺失读 .x 抛错在赋值
  前同残留; qYVI 富文本 | 分段
  C/S/U 样式键 (E 事件等其余键
  忽略), 真实 NumericalIcon
  29 行 description 全平文无
  标记富文本分支当前死分支;
  调用方 TIPS_MONEY=8 经
  sztgR(type,id)[2] (type=0 走
  StdItems desc, 其余
  NumericalIcon[type] 忽略 id)
  且全有真值守卫; close 只清
  descLab.text, 不清 xy/位置,
  本类从不赋 data, 对象池复用;
  本窗无按钮/红点/第三方上报/
  外链。未核清显形: descLab
  自动高度/strGrp 高度、舞台
  尺寸来源、text="" 是否连带
  清 textFlow。新增
  tips_money_skin_data +8 项测试,
  切片 ?skin=tipsmoney (无参数
  未 updateStr 空态, ?skinpage=
  0/1/2 样本=真实 NumericalIcon
  [1] 金币 description/富文本
  合成入参+右下钳制/updateStr
  后 close 残留), check
  tipsmoney=sample[0-2|-empty]。
  真实核对: sample 节点3/Image
  命中1缺失0/段1/source命中1/
  未赋值0/宿主缺失无, sample1
  节点3/段3/位置钳945,620/
  未赋值0, sample2 节点3/close
  清文案位置钳945,620/未赋值0,
  sample-empty 节点3/未赋值1;
  tipsskilldesc sample 回归不变
  (节点3/cond行5/source命中1/
  未赋值0)。全套 940/940, 未
  live 复连, 像素对照仍待 (无
  chromium)。下一步: TipsBuffView
  小窗或 TipsEquipView 物品 tip
  大窗拆步, 或 common 系统 1:1。
- Buff/通用文本 tip
  TipsBuffView 1:1 赋值层+
  切片接线 (2026-12-30
  第八十四步, tips/common
  系统第三步): TipsBuffSkin
  (9s_bg_2 scale9 四边全铺 +
  txt 四边各6 size20
  lineSpacing3, 皮肤无宽高
  靠 txt 度量)。核旧全四
  方法+基类 TipsBase: 构造
  只设 skinName, inItFunction
  再关一遍 touch (与基类
  重复); 无 updateStr, 管理器
  TIPS_BUFF=1 对象池 pop 后
  直调覆写 onResizeUI: 先
  无条件 super 定位 (xy 缺失
  读 .x 抛错在赋值前全残留,
  仅右/下钳制), 再 input&&xy
  守卫赋 data=input/xy=原引用
  (覆盖基类副本)/txt.text=
  input+"" 纯 text 不 trim
  不补尾换行; input 假值 xy
  有效时只定位、data/txt
  旧值残留 (与货币 tip 假值
  整段空跑不同); 舞台 RESIZE
  基类以 (null,xy) 调覆写只
  重定位; 调用方入参多为
  i.str/data.tips/data.name/
  语言表串且全有真值守卫;
  close 清 data/txt 不清
  xy/位置, 对象池复用; 无
  按钮/红点/第三方上报/外链。
  新增 tips_buff_skin_data
  +7 项测试, 切片
  ?skin=tipsbuff (无参数未
  onResizeUI 空态, ?skinpage=
  0/1/2 样本=真实 BuffConf
  首行 name「减速」/假值只
  定位残留/close 残留),
  check tipsbuff=
  sample[0-2|-empty]。真实
  核对: sample 节点2/Image
  命中1缺失0/文案「减速」/
  未赋值0/宿主缺失无,
  sample1 位置500,500 文案
  残留/未赋值1, sample2
  close 清文案位置钳
  1080,620/未赋值0,
  sample-empty 节点2/未赋值1;
  tipsmoney sample 回归不变。
  全套 947/947, 未 live
  复连, 像素对照仍待 (无
  chromium)。下一步:
  TipsEquipView 物品 tip
  大窗拆步或其余 tips 小窗
  (TipsDropView 等), 或
  common 系统 1:1。
- 掉落名 tip TipsDropView 1:1
  赋值层+切片接线 (2026-12-30
  第八十五步, tips/common 系统
  第四步): 选窗核过候选——
  TipsStarLevel 非 TipsBase 子件,
  BossRefresh/OfflineReward/
  InsuffResources 为带按钮弹窗,
  LookRewards/SoldierSoul/Actor/
  EquipFashion 类体均大于本窗,
  本窗为 TipsBase 小窗最小,
  TipsEquipView 大窗留待拆步。
  TipsDropSkin (根 height30 +
  Group width125 + 底图
  com_bg_kuang_xian3 scale9
  5,5,34,34 + txt size14
  lineSpacing3)。核旧全四方法+
  基类 TipsBase: 构造建
  htmlParser+skinName,
  inItFunction 再关 touch;
  无 updateStr, 管理器
  TIPS_DROP=6 对象池 pop 后
  直调覆写 onResizeUI: 先
  无条件 super 定位 (xy 缺失
  抛错在赋值前全残留, 仅右/下
  钳制), 再 input&&xy 守卫赋
  data/xy=原引用/txt.textFlow=
  htmlParser.parser(input+"")
  (font/u/b/i/br, 不 trim),
  最后 x-=txt.textWidth/2
  居中 (钳制后再左移不再钳);
  假值只定位残留无居中, RESIZE
  (null,xy) 重定位丢居中;
  唯一业务调用 showDrop 拼
  掉落名多行 (65534 金币/
  65535 元宝/StdItems name,
  空串 return, xy=目标+(20,-25)),
  真实入参无 HTML 标记;
  close 空函数全残留 (与
  buff/money 不同), 对象池复用;
  无按钮/红点/第三方上报/外链。
  新增 tips_drop_skin_data
  +9 项测试, 切片 ?skin=tipsdrop
  (无参数空态, ?skinpage=0/1/2
  样本=金币+真实 StdItems 首行
  name「木剑」多行/假值只定位
  残留/close 全残留), check
  tipsdrop=sample[0-2|-empty]。
  真实核对: sample 节点3/Image
  命中1缺失0/文案「金币\n木剑」
  位置186,100 居中14/未赋值0/
  宿主缺失无, sample1 位置
  500,500 文案残留/未赋值1,
  sample2 close 全残留位置
  1141,690/未赋值0, sample-empty
  节点3/未赋值1; tipsbuff
  sample 回归不变 (节点2/文案
  「减速」/未赋值0)。全套
  956/956, 未 live 复连, 像素
  对照仍待 (无 chromium)。
  未核清: Group 高度/txt 换行与
  textWidth 真测 (本层估算标
  estimated)/舞台尺寸来源。
  下一步: TipsLookRewardsView
  等其余 tips 小窗或
  TipsEquipView 大窗拆步, 或
  common 系统 1:1。
- NPC 查看掉落 tip
  TipsLookRewardsView 1:1
  赋值层+切片接线 (2026-12-30
  第八十六步, tips/common 系统
  第五步): 选窗为上一步首选,
  核旧类体四方法、皮肤三节点,
  依赖仅 qYVI 与基类, 不过大;
  TipsEquipView 大窗仍留拆步。
  TipsLookRewardsSkin (皮肤
  class 名同为
  TipsLookRewardsView, strGrp
  width254 + 底图 9s_bg_2
  scale9 3,3,24,24 + descLab
  x17 y14 width213 size20
  lineSpacing3 stroke2)。核旧
  全四方法+基类 TipsBase:
  构造再关 touch (基类已关
  重复)+skinName 同类名,
  inItFunction 空函数;
  updateStr 真值才跑且顺序与
  货币 tip 相反——先 descLab.
  textFlow=qYVI(input) 原样
  直传 (不拼串/不补尾换行/
  不 trim), 后基类 onResizeUI
  定位 (仅右/下钳制, xy 存
  未钳副本); xy 缺失抛错在
  赋值后新文案已上屏、xy/位置
  残留, 假值整段空跑全残留
  (位置也不动), 非字符串真值
  qYVI 内 indexOf 抛错全残留;
  不覆写 onResizeUI, RESIZE
  基类 xy 真值才重定位不重赋;
  管理器 TIPS_NPCLOOKREWARDS
  =11 对象池 pop 后 updateStr,
  唯一业务调用 NpcView.
  openRewardTips (desc 非空才
  开, 源 Npc lookRewardDesc+"",
  xy=标签中心); 真实 Npc 227
  行 lookRewardStr 真值 30 行
  desc 全字符串全含 |C:&T:|
  标记自带尾换行; close 只清
  descLab.text xy/位置残留,
  对象池复用; 无按钮/红点/
  第三方上报/外链。新增
  tips_look_rewards_skin_data
  +8 项测试, 切片
  ?skin=tipslookrewards (无参数
  空态, ?skinpage=0/1/2 样本=
  真实 Npc 首行 lookRewardDesc
  /假值空跑全残留/close 残留),
  check tipslookrewards=
  sample[0-2|-empty]。真实
  核对: sample 节点3/Image
  命中1缺失0/段2/文案「炎之
  祖玛级装备…初阶勋章魂玉
  治疗玉\n」位置100,50/未赋值0/
  宿主缺失无, sample1 位置
  10,20 文案残留/未赋值1,
  sample2 close 清文案位置
  1026,620/未赋值0,
  sample-empty 节点3/未赋值1;
  tipsdrop sample 回归不变
  (节点3/文案「金币\n木剑」/
  位置186,100/未赋值0)。全套
  964/964, 未 live 复连, 像素
  对照仍待 (无 chromium)。
  未核清: descLab/strGrp 高度
  (皮肤无高靠布局)/舞台尺寸
  来源/text="" 是否连带清
  textFlow。下一步: 其余 tips
  小窗 (SoldierSoul/Actor/
  EquipFashion 等) 或
  TipsEquipView 大窗拆步, 或
  common 系统 1:1。
- 兵魂 tip TipsSoldierSoulView
  1:1 赋值层+切片接线
  (2026-12-30 第八十七步,
  tips/common 系统第六步):
  选窗为上一步首选, 依赖兵魂
  三表与 getItemAttStrByType
  带色变体均已在 soldier_soul
  层核过 (soulAttrLine);
  TipsEquipView 大窗仍留拆步。
  TipsSoldierSoulSkin (strGrp
  width311 + 底图 9s_bg_2
  scale9 3,3,24,24 + nameLab
  y10 left15 size22 0xF0B500
  默认「霜只哀伤 [9阶]」错字
  照录 + bindLab y43 left15
  width281 size20 lineSpacing4)。
  核旧全类+基类 TipsBase:
  构造 weaponID/type=0 再关
  touch, 无 inItFunction;
  updateStr input 缺失读 .ID
  抛错全残留, type1 取自己
  weaponInfo/type2 取他人
  weaponSoulInfo/其余 s 恒
  undefined, s 缺失仍无条件
  onResizeUI 定位旧文案星组
  全残留; 名称 language_
  SoldierSoul_Text{id}+" ["+
  soulOrder+"阶]" 表外拼
  undefined; 阶属性+洗炼
  soulTopLine 松散比较合并
  (getTotalAttrs splice 互删/
  value2=洗炼值/type 升序,
  坏段 NaN 保留); soulLv>0
  升级段 0xeee104 标题+
  0x1affff 属性; soulStar>0
  升星标题无尾换行先赋
  bindLab 后建星组 (y=bindLab
  高+44 只创建时定, 每调新加
  一行星+粉段标签, 不 close
  重复调星行累积, <=6 星
  forge_xx1/>6 common_xx,
  vis 恒 true 死分支照录),
  星行缺失回空/attribute 缺失
  抛错在星行上屏后; close 清
  两文案+移除星组置 null,
  xy/位置/weaponID 残留;
  管理器 TIPS_SOLDIERSOUL=13
  对象池, 唯一调用兵魂图标
  MOUSE_OVER 传 {ID,TYPE};
  无按钮/红点/第三方上报/外链。
  新增 tips_soldier_soul_skin_
  data+10 项测试, 切片
  ?skin=tipssoldiersoul (无参数
  空态, ?skinpage=0/1/2 样本=
  真实三表 3号9阶/10级/7星+
  洗炼"91,10"/type9 s缺失只
  定位残留/close 清文案星组),
  check tipssoldiersoul=
  sample[0-2|-empty]。真实
  核对: sample 节点4/Image
  命中1缺失0/名称「霜之哀伤
  [9阶]」/星7/星组y164/段15/
  bind「冰冻：+100(10)\n\n
  [升级属性]：10级…[升星
  属性]」/位置100,50/未赋值0/
  宿主缺失无, sample1 位置
  969,520 文案星组残留/未赋值2,
  sample2 close 清文案星0
  位置969,520/未赋值0,
  sample-empty 节点4/未赋值2;
  tipslookrewards sample 回归
  不变。全套 974/974, 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: bindLab
  自动高度 (星组 y 依赖)/
  strGrp 高度/舞台尺寸来源/
  text="" 是否连带清 textFlow。
  下一步: 其余 tips 小窗
  (Actor/EquipFashion/
  BossRefresh 等) 或
  TipsEquipView 大窗拆步, 或
  common 系统 1:1。
- 战力滚动数字窗
  TipsActorView 1:1 赋值层+
  切片接线 (2026-12-30
  第八十八步, tips/common
  系统第七步): 选窗为上一步
  首选, 无配置表依赖纯
  cur/tar/type+Tween 时序;
  TipsEquipView 大窗仍留拆步。
  TipsActorSkin 422x59
  (effGrp x181 y58 touch 全关
  + Group 224x58 x190 y14 内
  Scroller h29>attrStrGrp +
  sx_num_p x66 y7 + Scroller
  h24 visible=false>
  tarNumGrp, HorizontalLayout
  middle gap=-6; jobImg/
  fightnum_bg 皮肤注释掉
  运行时新建)。核旧全类
  (基类 BaseView 非
  TipsBase): 构造四数组空+
  关 touch; setData fireMc
  不存在才 pop MovieClip
  (scale1/ADD/effGrp), 每次
  新建 jobImg (y25 left65
  addChildAt0)+bg
  (fightnum_bg) 旧件不移除
  累积, cur/tar 缺失
  toString 抛错在已建件后
  (bg.source 已赋/jobImg.
  source 未赋), (tar-cur)
  算完丢弃死代码, type1
  fightnum_z/2 fightnum_m/
  其余 fightnum_d 松散比较,
  数组重置但 attrStrGrp 旧
  数字位不清累积, 逐位
  BitmapLabel width22
  num_5_fnt x20r y 按位数
  增长取 s[r-1]/否则 s[r]
  (暴涨越界/负数小数 NaN
  照录), tarPos=-28*+a[r];
  playEffMc eff_shuxing
  回调 destroy 置 null;
  playTween 末尾 pop 最右
  先滚, 相等跳过 (NaN 照滚),
  其余 150+600 串行, 滚完
  !addToEvent 才排 3000ms
  Naoc 只排一次, 数据层给
  tweenPlan 不真跑 Tween;
  playAddTween/addNumArr/
  tarNumGrp 全仓无人填充
  死代码核实; Naoc 清两
  数字组只摘最新 jobImg/bg
  (旧累积残留), fireMc/
  位置/alpha 不清入池;
  调用方 showJobAttrTips
  horizontalCenter=-250
  bottom330/430 alpha1,
  堆叠 bottom 递增 59,
  职业主攻增长才触发;
  无按钮/红点/第三方上报/
  外链。新增 tips_actor_
  skin_data+10 项测试, 切片
  ?skin=tipsactor (无参数
  空态, ?skinpage=0/1/2
  样本=999->1000 type2
  位数增长/重复 setData
  累积后缩位 1000->99
  type3/Naoc 关闭), check
  tipsactor=sample[0-2|
  -empty]。真实核对: sample
  节点9/Image 命中1缺失0/
  数字4/fightnum_m/tween
  3000ms/关闭定时3000/
  未赋值0/宿主缺失无,
  sample1 数字6 (累积4+新2)/
  jobImg2 bg2/fightnum_d/
  tween1500ms/关闭定时null
  (addToEvent 已 true)/
  未赋值0, sample2 Naoc
  数字0 jobImg0 bg0 fireMc
  残留/未赋值0, sample-
  empty 节点9/未赋值2;
  tipssoldiersoul sample
  回归不变 (节点4/命中1/
  星7/星组y164/段15/
  未赋值0)。全套 984/984,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: num_5_fnt 字形
  尺寸/Scroller 裁剪实测/
  RES_DIR_EFF 路径与
  eff_shuxing 时长/
  HorizontalLayout gap=-6
  实际排布/iFbP 判定来源。
  下一步: 其余 tips 小窗
  (EquipFashion/BossRefresh
  等) 或 TipsEquipView
  大窗拆步, 或 common
  系统 1:1。
- Boss 刷新提示窗
  TipsBossRefreshView 1:1
  赋值层+切片接线
  (2026-12-30 第八十九步,
  tips/common 系统第八步):
  选窗为上一步其余 tips
  小窗之一, Monster 配置
  一行+show/hide/tween
  时序; TipsEquipView 大窗
  仍留拆步。
  TipsBossRefreshSkin
  156x250 (bg_bosstips1/2,
  btn_close 60x60 x139 y-9
  btn_guanbi3/4, labTitle
  size20 0xeee104 y18,
  itemIcon source11000
  vc-28.5, itemName size18
  0xc9a87b bold vc22,
  btn_go"前  往"113x44
  vc59 tips_btn, checkLabel
  x54 y213 size19 0x28ee01,
  checkBox SetUpCheckBoxEui
  x22 y208 scale0.8)。
  核旧全类 (基类 BaseView):
  构造 btn 名 closeBtn/
  goBtn, checkBox.selected
  =false, labTitle 覆盖为
  language_Common_209
  "BOSS已刷新" (皮肤"更好
  的装备"), checkLabel=
  210"不再提示"; data
  setter _data 先赋,
  Monster[entityid] 真才
  itemIcon="monhead"+
  modelid/itemName=name,
  缺失残留皮肤默认
  11000/"手戳"或上次残留,
  e 缺失 entityid 处抛错
  且 checkBox 未重绑,
  无论真假 setCallback+
  initUI 重绑计数,
  selected 构造后不重置
  单例残留; clickCheck
  isShowTip=!selected
  (静态默认 true,
  bossSouce 拼写照录);
  上游 addBoss showwindow
  真+showlimit 门控+
  showwindow2 防重后入
  bossSouce; showBossTip
  isShowTip 假清源/
  isBossWait 等待/for..in
  取第一条, 单例复用
  right=getRightMiddlePos
  .x+30 bottom0 alpha1,
  Tween bottom350 120ms+
  wait10000+alpha0
  1000ms 后 hide+show
  递归, 再判 AutoFly=1 且
  mapID150 自动 goBtn
  (data 可能已换下一条
  顺序照录), TOUCH_TAP
  每次 show 都 add 计数;
  hideBossTip 删条目/清
  右中槽/摘监听一次/摘
  显示, data/图标/名/
  selected/位置 alpha 全
  残留; bossClick 仅
  Button: closeBtn hide+
  show, goBtn showwindow1
  发 send_49_2/2 开
  BossView[mold,bossId]/
  其余不发仍 hide+show,
  intent 只透出不真发;
  getRightMiddlePos 双槽
  累加怪癖纯逻辑复刻;
  无红点/第三方上报/外链。
  新增 tips_boss_refresh_
  skin_data+12 项测试,
  切片 ?skin=tipsbossrefresh
  (无参数空态,
  ?skinpage=0/1/2 样本=
  真实 BossConfig 行1
  沃玛教主 showwindow1/
  entityid 不存在残留/
  勾选后重复 setData 行12
  暗之双头血魔
  showwindow2 再 hide),
  check tipsbossrefresh=
  sample[0-2|-empty]。
  真实核对: sample 节点21/
  Image 命中6缺失0/
  沃玛教主 monhead30098
  图标命中/重绑1 监听1/0/
  tween11120ms/未赋值0/
  宿主缺失无, sample1
  图标名残留沃玛教主
  未赋2 重绑2 监听2/0,
  sample2 暗之双头血魔
  monhead30100 勾选true
  提示false 关闭true
  重绑2 监听2/1 未赋值0,
  sample-empty 节点21/
  手戳 11000/未赋值2;
  tipsactor sample 回归
  不变 (节点9/Image 命中1
  缺失0)。全套 996/996,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: monhead 图标
  图集尺寸/SetUpCheckBox
  勾选图与 initUI 内部/
  TOUCH_TAP 重复 add 去重/
  Naoc 后 checkBox 回调
  残留。下一步: 其余 tips
  小窗 (EquipFashion/
  UseItem/StarLevel 等) 或
  TipsEquipView 大窗拆步,
  或 common 系统 1:1。
- 使用物品提示窗
  TipsUseItemView 1:1
  赋值层+切片接线
  (2026-12-30 第九十步,
  tips/common 系统第九步):
  选窗为上一步其余 tips
  小窗之一, StdItems 一行
  +类型分支+倒计时;
  TipsUseItemView2/
  TipsGoodEquipView 留
  后续步, TipsEquipView
  大窗仍留拆步。
  TipsUseItemViewSkin
  155x223 (bg_zbgh,
  btn_close 60x60 x139 y-9
  btn_guanbi3/4, labTitle
  "更好的装备" size20
  0xeee104 y18 stroke2,
  itemIcon source11000
  vc-28.5 hc-0.5, itemName
  "手戳" size18 0xc9a87b
  bold hc1 vc19,
  dressEquip"穿  戴"
  113x44 hc1 vc53
  tips_btn, autoDress 空
  size18 0x28ee01 bottom12)。
  核旧全类: 构造
  _cdTime=0/timeNum=7/
  btn_close.name=closeBtn/
  dressEquip.name=dressBtn,
  不改标题按钮文案;
  updateType 类型4
  ItemOpenUITips 标题
  "前往升级"按钮"升  级",
  否则(含类型1/3/undefined)
  "快捷使用"/"使  用";
  data 仅 userItem 才换
  itemData 查 StdItems,
  行真才赋 icon+""/名/
  GOODS_COLOR[showQuality]
  (越界 undefined 照录),
  行假/非 userItem 图标
  名色全残留(非 userItem
  连 itemData 不换);
  showCountDown 参数不用,
  timeNum=7 摘旧 timer+
  tBiJo(1000,6)+立即
  updateTime 先显
  "6秒后自动关闭"后 tick
  5/4/3/2/1/0, removeTimer
  不清文案; useNum 恒1
  且旧 js 无消费。
  上游 showItemUseTips
  分流: 类型0 EquipTips
  TipsGoodEquipView/类型2
  TipsUseItemView2/其余
  本窗, 各单例复用,
  curItem 先换,
  right=getRightMiddlePos
  .x+(iFbP?220:30) bottom0
  alpha1, updateType&&
  调用, data, TOUCH_TAP
  每次 show 都 add 计数,
  showCountDown, Tween
  bottom350 120ms+
  wait6000+alpha0 1000ms
  后仅 EquipTips 自动
  穿戴、本窗不自动使用,
  hideItemUseTip;
  hide 删 tipsObj/摘
  timer/摘监听一次/Naoc,
  curItem 清空本窗字段
  全残留; itemUseClick
  仅 Button: closeBtn
  hide+showItemTip 续显,
  dressBtn curItem 真才
  onUseItem(curItem,
  btCount)(非 useNum)
  无论真假 hide+续显,
  intent 只透出不真发;
  无红点/第三方上报/外链。
  新增 tips_use_item_
  skin_data+12 项测试,
  切片 ?skin=tipsuseitem
  (无参数空态,
  ?skinpage=0/1/2 样本=
  真实 StdItems 行269
  祝福油 icon13003
  showQuality0 类型1/
  ItemOpenUI 行823
  麻痹戒指 icon13363
  showQuality5 类型4/
  行269 后 StdItems 缺失
  残留再非 userItem hide),
  check tipsuseitem=
  sample[0-2|-empty]。
  真实核对: 四样本节点15/
  Image 命中4缺失0/
  宿主缺失无, sample
  祝福油 13003 命中
  色15064527 快捷使用/
  使  用/6秒后自动关闭/
  监听1/0/未赋值0,
  sample1 麻痹戒指 13363
  色15007744 前往升级/
  升  级/未赋值0,
  sample2 图标名残留
  祝福油 监听3/1 关闭true
  未赋值0, sample-empty
  更好的装备/穿  戴
  手戳 11000/未赋值2;
  tipsbossrefresh sample
  回归不变 (节点21/
  Image 命中6缺失0)。
  全套 1008/1008,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: TOUCH_TAP 重复
  add 去重/KHNO timer
  精确时序/iFbP 判定来源/
  Naoc 入池后残留。
  下一步: 其余 tips
  (UseItemView2/GoodEquip/
  EquipFashion/
  InsuffResources/
  EquipContrast 等) 或
  TipsEquipView 大窗拆步,
  或 common 系统 1:1。
- 批量使用物品提示窗
  TipsUseItemView2 1:1
  赋值层+切片接线
  (2026-12-30 第九十一步,
  tips/common 系统第十步):
  选窗为上一步
  TipsUseItemView 下一步
  同上游分流类型2 本窗;
  TipsGoodEquipView 留
  后续步, TipsEquipView
  大窗仍留拆步。
  TipsUseItemViewSkin2
  156x250 (bg_bosstips1,
  btn_close 60x60 x139 y-9
  btn_guanbi3/4, labTitle
  "更好的装备" size20
  0xeee104 y18 stroke2,
  bag_equipk vc-35,
  itemIcon source11000
  vc-37, Group y130 x15
  w127: btnSub com_jianjian/
  btnAdd x95 com_jiajia/
  com_bg_kuang_3 scale9/
  lbCount"100" size20 白,
  dressEquip"穿  戴"
  113x44 hc1.5 vc68
  tips_btn, autoDress 空
  size18 0x28ee01 bottom12)。
  核旧全类: 构造
  _useNum=0/itemNum=0/
  timeNum=7 (无 _cdTime)/
  四按钮 name closeBtn/
  dressBtn/addBtn/subBtn,
  无 updateType;
  data 仅 userItem 才换
  itemData 查 StdItems,
  行真才赋 icon+""/标题
  labTitle=物品名 (无
  itemName 节点)/标题色
  GOODS_COLOR[showQuality]
  (越界 undefined 照录),
  数量取背包
  getItemDataBySeries
  (series).btCount 赋
  _useNum=itemNum, 背包
  查无 lbCount 仍赋残留
  _useNum (首次"0"),
  行假/非 userItem 图标
  标题色数量全残留
  (非 userItem 连
  itemData 不换); setter
  末尾无条件
  dressEquip.label=
  "批量使用" (连非
  userItem/行缺失也赋);
  addNum 守卫
  _useNum<itemNum 才++,
  subNum 守卫 _useNum>1
  才--, 不过空跑;
  useNum 返 _useNum 但
  旧 js 无消费, dressBtn
  用 curItem.btCount 非
  useNum, 数量选择实际
  不影响使用数量照录;
  showCountDown 无参,
  timeNum=7 摘旧 timer+
  tBiJo(1000,6)+立即
  updateTime 先显
  "6秒后自动关闭"后 tick
  5/4/3/2/1/0, removeTimer
  不清文案。
  上游 addTipsObj 路由:
  UseItemConfig[行.type]
  useType==1 类型3, 否则
  行.dup>1 类型2 本窗,
  否则类型1 (exclude/
  openLimit 前置另判);
  showItemUseTips 类型2
  本窗单例 useItemTip2,
  curItem 先换,
  right=getRightMiddlePos
  .x+(iFbP?220:30) bottom0
  alpha1, updateType&&
  跳过, data, TOUCH_TAP
  每次 show 都 add 计数,
  showCountDown 无参,
  Tween bottom350 120ms+
  wait6000+alpha0 1000ms
  后不自动使用,
  hideItemUseTip;
  hide 删 tipsObj/摘
  timer/摘监听一次/Naoc,
  curItem 清空本窗字段
  全残留; itemUseClick
  仅 Button: closeBtn
  hide+showItemTip 续显,
  dressBtn curItem 真才
  onUseItem(curItem,
  btCount) 无论真假
  hide+续显, addBtn/
  subBtn 只调 addNum/
  subNum 不 hide,
  intent 只透出不真发;
  无红点/第三方上报/外链。
  新增 tips_use_item2_
  skin_data+13 项测试,
  切片 ?skin=tipsuseitem2
  (无参数空态,
  ?skinpage=0/1/2 样本=
  真实 StdItems 行383
  1转神装包 icon13255
  type131 dup9999
  btCount5 sub 两次到3/
  行383 后行412 强化石
  凭证 icon13272 背包
  查无 lbCount 残留3/
  行383 后 StdItems 缺失
  残留再非 userItem hide),
  check tipsuseitem2=
  sample[0-2|-empty]。
  真实核对: 四样本节点28/
  Image 命中8缺失0/
  宿主缺失无, sample
  1转神装包 13255 命中
  色15064527 数量3/5
  批量使用/6秒后自动关闭/
  监听1/0/未赋值0,
  sample1 强化石凭证
  13272 色15064527
  数量残留3/5 监听2/0/
  未赋值0, sample2 图标
  标题数量残留1转神装包
  4/5 监听3/1 关闭true
  未赋值0, sample-empty
  更好的装备/穿  戴
  11000/数量100/未赋值3;
  tipsuseitem sample 回归
  不变 (节点15/Image
  命中4缺失0)。
  全套 1021/1021,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: TOUCH_TAP 重复
  add 去重/KHNO timer
  精确时序/iFbP 判定来源/
  Naoc 入池后残留/
  getItemDataBySeries
  背包三组构成。
  下一步: 其余 tips
  (GoodEquip/EquipFashion/
  InsuffResources/
  EquipContrast 等) 或
  TipsEquipView 大窗拆步,
  或 common 系统 1:1。
- 更好装备提示窗
  TipsGoodEquipView 1:1
  赋值层+切片接线
  (2026-12-30 第九十二步,
  tips/common 系统第十一步):
  优先候选 TipsUseItem
  View3 旧客户端确无此
  view (main.min.js 计数0,
  无 Skin3, UseItemTips3=3
  分流复用 TipsUseItemView
  已覆盖), 改做同上游
  showItemUseTips 类型0
  EquipTips 本窗;
  TipsGoodEquipSkin 155x223
  (bg_zbgh, bag_equipbg/
  bag_equipk/Btn9Skin 按钮
  visible=false, btn_close
  60x60 x139 y-9, 无 id 标题
  "更好的装备" x30 永不
  赋值, itemIcon source
  11000 vc-28.5, itemName
  "手戳" size18 0xc9a87b,
  dressEquip"穿  戴"113x44
  vc53, autoDress 空
  0x28ee01 bottom12)。
  核旧全类: 构造 _cdTime=0/
  timeNum=7/isDress=false/
  isUsing=false (死字段)/
  两按钮 name closeBtn/
  dressBtn, 无 updateType/
  addNum/subNum/useNum;
  data 仅 userItem 才换
  itemData 查 StdItems,
  行真才赋 icon+""/名/
  GOODS_COLOR[showQuality]
  (越界 undefined 照录),
  行假/非 userItem 图标名色
  全残留 (非 userItem 连
  itemData 不换); setter
  不赋 dressEquip.label,
  按钮文案恒"穿  戴";
  showCountDown(e,isEquip)
  timeNum=7/isDress=e 摘旧
  timer, !e 才注册 6 次+
  立即 updateTime 先显
  "6秒后自动穿戴" (txt139,
  txt138"秒后自动关闭"分支
  经此入口为死分支) 后
  tick 5/4/3/2/1/0,
  e&&isEquip 显硬编码
  "高战力"无 timer,
  e&&!isEquip 文案残留。
  上游: 推荐设置开且
  equipSouce 首条真时优先
  EquipTips(0) 本窗单例
  equipTip1, curItem 先换,
  right=getRightMiddlePos.x
  +(iFbP?220:30) bottom0
  alpha1, data, TOUCH_TAP
  每次 show 都 add 计数,
  a=转生 MzYki()>18 才真
  (玩家缺失走倒计时)
  showCountDown(a,true),
  Tween bottom350 120ms+
  wait6000+alpha0 1000ms
  后 !a 且 series 真才
  sendWearEquip 自动穿戴,
  hideItemUseTip; hide 删
  tipsObj/摘 timer/摘监听
  一次/Naoc, curItem 清空
  本窗字段全残留;
  itemUseClick 仅 Button:
  closeBtn hide+showItemTip
  续显, dressBtn curItem 真
  才 onUseItem(curItem,
  btCount) (手动非
  sendWearEquip) 无论真假
  hide+续显, add/sub 无
  方法无按钮不可达,
  intent 只透出不真发;
  无红点/第三方上报/外链。
  新增 tips_good_equip_
  skin_data+12 项测试,
  切片 ?skin=tipsgoodequip
  (无参数空态,
  ?skinpage=0/1/2 样本=
  真实 StdItems 行46
  黄金屠龙 icon10045
  showQuality5 转生5
  倒计时自动穿戴/行401
  冰雪屠龙 icon10021
  转生19 高战力/行46 后
  StdItems 缺失残留再非
  userItem hide),
  check tipsgoodequip=
  sample[0-2|-empty]。
  真实核对: 四样本节点20/
  Image 命中7缺失0/
  宿主缺失无, sample
  黄金屠龙 10045 命中
  色15007744 穿  戴/
  6秒后自动穿戴/自动穿
  1001/监听1/0/未赋值0,
  sample1 冰雪屠龙 10021
  高战力/自动穿无/
  未赋值0, sample2 图标名
  残留黄金屠龙 监听3/1
  关闭true 未赋值0,
  sample-empty 手戳/穿  戴
  11000/未赋值2;
  tipsuseitem2 sample 回归
  不变 (节点28/Image
  命中8缺失0)。
  全套 1033/1033,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: TOUCH_TAP 重复
  add 去重/KHNO timer
  精确时序/iFbP 判定来源/
  Naoc 入池后残留/
  getIsGoodEquip 分数与
  getItemUseState 判定/
  onUseItem 对装备效果。
  下一步: 其余 tips
  (EquipFashion/
  InsuffResources/
  EquipContrast/StarLevel
  等) 或 TipsEquipView
  大窗拆步, 或 common
  系统 1:1。
- 时装装备提示窗
  TipsEquipFashionView 1:1
  赋值层+切片接线
  (2026-12-30 第九十三步,
  tips/common 系统第十二步):
  上一步下一步其余 tips
  首选 EquipFashion, 核旧
  main.min.js 确有全类
  app.TipsEquipFashionView
  (计数4) 与皮肤
  TipsEquipFashionSKin.exml,
  未做过故做本窗
  (InsuffResources/
  EquipContrast/StarLevel
  亦存在留后续);
  TipsEquipFashionSKin 根无
  宽高, strGrp width334
  (9s_tipsbg/imgBg
  bag_piliangbg_1 scale9
  13,89,2,0/9s_tipsk 三图
  全铺 bottom-4, nameLab
  "" y10 left15 size22
  0xf0b500, 无 id 组 hc0
  top-84 gap-29 内
  fashionImg 默认
  sz_show_005_0_png +
  bindLab "" size20
  width300, effGrp x1)。
  核旧全类: 构造只设
  skinName 与 iFbP 定
  touch 开关 (覆写基类
  全关), inItFunction 空;
  上游 TIPS_FASHION=12
  管理器 pop 后 updateStr
  (s,a,TIPS_EQUIP=2) 第三参
  恒 2, 图标侧 fashionTips
  真才选本窗; updateStr
  i 假全残留不定位,
  userItem/TradeLine 仅
  s==5 查 series/s==2 用
  本体, r&&wItemId 才
  splitData=r 查 StdItems,
  行假除 splitData 全残留;
  imgBg quality>0 才显
  bag_piliangbg_+quality,
  type<100&&quality>1 才
  itemMc eff_kuang+quality
  循环 -1 (不中旧 Mc 残留);
  bagType==1 已穿戴名加
  [极] 条件与极品合并
  getTotalAttrs, 套装/
  wStar 锻造属性+星行
  (gap9/行 gap0, <=6
  forge_xx1 否则
  common_xx, UpstarConfig
  整表缺失抛错在 bindLab
  与星行上屏后), dup 假
  且 sourceStr 非空才拼
  (undefined 拼字照录);
  bagType!=1 开服天数
  提示+setAttr (sz 图按
  性别后缀玩家缺失不赋,
  非 sz 直加 _png, type
  127/131/133 双空格蓝字,
  128/129 慢回/130 瞬回
  药文案 staitcAttrs 缺失
  抛错), dup>1 iFbP 建
  拆分钮 (btCount>1) 否则
  bind 尾拼 Ctrl 拆分文案;
  使用钮 iFbP&&isShowUseBtn
  才建并挤拆分钮 x39/186;
  StdItems 行分支
  packageType==1 装备文案
  (useCond 全条件/VIP 空
  分支留换行) 否则 setAttr
  +dup 文案, 不建按钮;
  getAllAttrs 基础/特殊
  两组, 套装件名绿灰+
  (s/suitnum), bag/bind
  文案表全核; splitFun
  开 BagItemSplitView、
  useItemFun onUseItem
  (splitData) 无数量参,
  intent 只透出不真发;
  close 清名/bind/星组/
  两钮/itemMc (无拆分钮
  splitData 不清), imgBg/
  fashionImg/xy 全残留;
  无红点/第三方上报/外链。
  新增 tips_equip_fashion_
  skin_data+12 项测试,
  切片 ?skin=tipsequipfashion
  (无参数空态,
  ?skinpage=0/1/2 样本=
  真实 StdItems 行1027
  加勒比船长 sz_show_005
  背包使用钮/行1059
  救主灵刃 dup9999
  btCount3 拆分+使用钮/
  行1027 后 StdItems 缺失
  残留再 close 残留),
  check tipsequipfashion=
  sample[0-2|-empty]。
  真实核对: 四样本节点11/
  Image 命中4缺失0/
  宿主缺失无, sample
  加勒比船长
  sz_show_005_0_png 命中
  底 bag_piliangbg_5
  使用@113 未赋值0,
  sample1 救主灵刃
  bh_show_wp1_png 命中
  拆分@39 使用@186
  未赋值0, sample2 名/bind
  清空 图残留
  sz_show_005_0_png
  关闭true 未赋值0,
  sample-empty 空名
  sz_show_005_0_png/
  bag_piliangbg_1/未赋值4;
  tipsgoodequip sample 回归
  不变 (节点20/Image
  命中7缺失0)。
  全套 1045/1045,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: bindLab 自动高度
  (星组/按钮 y 依赖)/
  strGrp 高度与根宽高/
  iFbP 判定来源/getAllEquip
  与 getSuitAttrColor 判定
  (回调注入)/SuitItemCfg
  未接 ConfigTables
  (suitCfgFor 注入缺省
  回空)/富文本段样式/
  Naoc 入池残留。
  下一步: 其余 tips
  (InsuffResources/
  EquipContrast/StarLevel
  等) 或 TipsEquipView
  大窗拆步, 或 common
  系统 1:1。
- 资源不足提示窗
  TipsInsuffResourcesView
  1:1 赋值层+切片接线
  (2026-12-30 第九十四步,
  tips/common 系统第十三步):
  首选 InsuffResources 核实
  真实存在 (main.min.js
  计数8, 皮肤
  TipsInsuffResourcesSkin
  331x145 revive_bg+
  strLab+btnGoto 前往充值+
  btnClose), EquipContrast/
  StarLevel 亦存在留后续。
  核旧全类: 构造 moneyType=0
  +skinName/name+
  OPENVIEW_CENTER 居中,
  注册 CtcxUT 层, 无
  initUI, touch 不关;
  open 首参真值才覆写
  moneyType (传0/不传残留
  上次值), ==qatYuanbao=4
  strLab.textFlow=qYVI(
  language_Tips136
  还差点元宝充点零花钱玩玩
  单叹号, 与皮肤默认小钱
  双叹号不一致照录), 否则
  text="" (非元宝死分支,
  4 处调用方全传元宝:
  不足分流 case20/抽奖校验
  -4/商店购买/狂暴开启);
  绑监听 goto 后 close,
  label/dragDropUI 永不赋;
  btnGoto 先 onPay("")
  (实为 close+open
  RechargeView, 其后支付
  死代码) 再 close(this),
  intent 只透出不真开;
  close 解绑 close 后 goto
  (序相反), moneyType/
  文案全残留; 无红点/
  第三方上报/外链。
  新增 tips_insuff_
  resources_skin_data+12 项
  测试, 切片
  ?skin=tipsinsuffresources
  (无参数空态皮肤默认文案,
  ?skinpage=0/1/2 样本=
  open(4) 元宝/open(3
  qatBindYb) 空文案/
  open(4) close 后不传参
  重开残留), check
  tipsinsuffresources=
  sample[0-2|-empty]。
  真实核对: 四样本节点12/
  Image 命中3缺失0/
  宿主缺失无, sample 类型4
  yuanbao 零花钱文案段1
  未赋值0, sample1 类型3
  empty 空文案未赋值0,
  sample2 重开残留类型4
  yuanbao 未赋值0,
  sample-empty 类型0
  unopened 小钱双叹号
  未赋值1; tipsequipfashion
  sample 回归不变
  (节点11/Image 命中4缺失0)。
  全套 1057/1057,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: text="" 是否连带
  清 textFlow/TOUCH_TAP
  重复绑去重/居中精确坐标/
  dragDropUI 高度来源。
  下一步: 其余 tips
  (EquipContrast/StarLevel
  等) 或 TipsEquipView
  大窗拆步, 或 common
  系统 1:1。

- 装备对比提示窗
  TipsEquipContrastView
  1:1 赋值层+切片接线
  (2026-12-30 第九十五步,
  tips/common 第十四步):
  双栏各334, iFbP 真 touch
  开/假关且两 Scroller
  maxHeight=10000; updateStr
  任一 item 假整窗不动,
  StdItems 任一缺失只定位
  残留, 成功双 onResizeUI;
  imgBg q>0 才显
  bag_piliangbg_{q}, 右栏
  品质框特效误用左件
  type<100 (右 type 不查),
  条件不满足旧 itemMc 不
  销毁残留; 名称
  GOODS_COLOR[q]+topLine
  非空加 [极]; 基础/特殊
  分段 (基础 type 集11种),
  洗炼合并, 套装绿灰计数,
  共鸣独立查, wStar>0
  [锻造属性] 无尾换行+
  createStar 星行累积
  (<=6 forge_xx1/>6
  common_xx, vis 恒 true),
  UpstarConfig 缺失抛错
  部分上屏, dup 短路
  sourceStr, sourceStr
  undefined 拼 "undefined";
  close 清四文案/星组/
  itemMc, imgBg 残留。
  新增 tips_equip_contrast_
  skin_data+12 项测试,
  切片 ?skin=tipsequipcontrast
  (无参空态, skinpage0/1/2=
  极品套装共鸣vs已装备
  wStar7/左type150 q0/
  星行累积), check
  tipsequipcontrast=
  sample[0-2|-empty]。
  真实核对: 四样本节点22/
  Image 命中7缺失0/宿主
  缺失无, sample 星行0/1
  未赋值0, sample1 左底图
  隐藏未赋值0, sample2
  星行2/0, sample-empty
  未赋值4; tipsinsuffresources
  回归不变。全套 1069/1069,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: bindLab 自动高度/
  onResizeUI 精确坐标/
  getSuitAttrColor 与
  getAllEquip 判定注入/
  Suit/Resonance 表未接
  ConfigTables。
  下一步: TipsStarLevel
  子件单核或 TipsEquipView
  大窗拆步, 或 common
  系统 1:1; 分发签名/UI
  双套/网页版去留等楼主
  拍板项不擅自决定、
  不重复催问。
- 星级子件 TipsStarLevel 1:1
  赋值层+切片接线
  (2026-12-30 第九十六步,
  tips/common 第十五步):
  上一步首选子件单核, 核实
  真实存在 (main.min.js
  计数7, 皮肤
  TipsStarLevelSkin 25x23
  无id底图 common_xx_bg +
  starLv common_xx 隐藏),
  规模最小故做本件,
  TipsEquipView 大窗留拆步。
  核旧全类: 基类
  eui.Component 非 TipsBase,
  构造只设 skinName 不关
  touch, childrenCreated/
  $onRemoveFromStage 只调
  super 无清理无重置不入池,
  手工复用 source/visible
  全残留; 只有只写 setter
  starLvImg/starLvVis 无
  getter, 任意值不校验空值
  照赋, 底图无 id 永不赋
  vis=false 仍显空星槽;
  四调用方 (对比/时装/
  装备大窗 wStar, 兵魂
  soulStar) 行组宽300
  gap0 (兵魂 gap-2),
  o=1..wStar 先赋图
  (<=6 forge_xx1 否则
  common_xx 与默认同值)
  再 vis=(o<=wStar) 恒真
  false 死分支, 零负缺失
  零颗小数截尾。无红点/
  第三方上报/外链/意图。
  新增 tips_star_level_
  skin_data+12 项测试,
  切片 ?skin=tipsstarlevel
  (无参空态, skinpage0/1/2=
  wStar3 forge 可见/wStar7
  common 可见/forge 后
  vis=false 空槽图残留),
  check tipsstarlevel=
  sample[0-2|-empty]。
  真实核对: 四样本节点2/
  Image 命中2缺失0/宿主
  缺失无, sample forge
  星行3 未赋值0, sample1
  common 星行7 未赋值0,
  sample2 hidden 图残留
  forge 未赋值0,
  sample-empty common 隐藏
  未赋值2; tipsequipcontrast
  回归不变 (节点22/Image
  命中7缺失0)。
  全套 1081/1081,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: starLv 未就绪
  赋值抛错时序/touch
  默认值/底图 intrinsic
  尺寸/行组超宽布局。
  下一步: TipsEquipView
  大窗拆步第一步或其余
  tips/common 面板
  (TipsAttrItem/TipsSkin
  等); 分发签名/UI 双套/
  网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- 属性飘字子件 TipsAttrItem
  1:1 赋值层+切片接线
  (2026-12-30 第九十七步,
  tips/common 第十六步):
  上一步下一步 TipsAttrItem/
  TipsSkin 先核实: TipsSkin
  在 main.min.js 仅
  RankTipsSkin 子串 1 次,
  无独立类/调用方, 皮肤孤儿
  不做; TipsAttrItem 真实
  存在 (计数4, 皮肤
  TipsAttrItemSkin viewGrp
  257x58), 规模最小故做
  本件, TipsEquipView 大窗
  留拆步。核旧全类: 基类
  BaseView 入池, 构造
  _cdTime=0+skinName+touch
  双关, attrImgSource 只写
  setter, cdTime/checkTime
  无人用死代码; labelText
  普通方法: imgBg 赋与默认
  同值 fightnum_bg2, strImg
  赋 numsx_* 图名, valueStr
  "+"+attrNum (负数 "+-5"
  不校验), viewGrp x=y=
  alpha=0 后 150ms tween 到
  x=-130/alpha=1 (y 不进
  tween), addToEvent 假才
  排 3000ms Naoc, 重复调
  不顺延; Naoc 清
  addToEvent+removeTweens
  (this 非 viewGrp)+入池
  不清残留。唯一调用方
  TipsView.playTips 150ms
  节流, attrType==1?
  sx_num_p:sx_num_j,
  horizontalCenter=-260,
  bottom 触屏400/桌面500,
  列 tween bottom+45*序号/
  wait1000+100*(列长-序号)/
  移出 -310 淡出; 唯一
  生产者 showPlayerAttr
  attrType 恒1 (sx_num_j
  死分支), 仅差值>0 发,
  速度药百分比只门控、
  显示原始差。无红点/第三方
  上报/外链。新增
  tips_attr_item_skin_data+
  12 项测试, 切片
  ?skin=tipsattritem (无参
  空态, skinpage0/1/2=
  p 分支 +250/j 死分支
  +-5/Naoc 入池残留),
  check tipsattritem=
  sample[0-2|-empty]。
  真实核对: 四样本节点11/
  Image 命中3缺失0/宿主
  缺失无, sample p 未赋值0,
  sample1 j 未赋值0,
  sample2 pooled 残留
  未赋值0, sample-empty
  皮肤默认未赋值4;
  tipsstarlevel 回归不变
  (节点2/Image 命中2缺失0)。
  全套 1093/1093,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: BitmapLabel 测宽/
  addToEvent 基类初值/
  Naoc 精确语义/Tween 与
  3000ms 定时竞态。
  下一步: TipsEquipView
  大窗拆步第一步或其余
  tips/common 面板
  (TipsArticlesItem 无皮肤
  程序化件等); 分发签名/UI
  双套/网页版去留等楼主
  拍板项不擅自决定、
  不重复催问。
- 装备提示窗 TipsEquipView
  1:1 赋值层拆步一
  (2026-12-30 第九十八步,
  tips/common 第十七步):
  大窗拆步, 本步只做构造/
  inItFunction 空方法/
  updateSurplusUseCount/
  updateStr 入口分流与头部
  (splitData/itemId/imgBg/
  itemMc/useCountLab+监听+
  send_8_13 意图)/close
  清理残留/split-use 意图;
  正文 nameLab/bindLab 富
  文本/starGrp 星行/拆分
  使用按钮/getAllAttrs 等
  留后续步显形未赋值。
  核旧全类: 构造 iFbP 真
  touch 双开, 假双关且
  tipsScroller.maxHeight=
  1e4; i falsy 直接返回连
  onResizeUI 不调, s 不匹配
  TIPS_EQUIP=2/ROLE=5 静默
  无赋值仍 onResizeUI,
  StdItems 查不到 splitData
  已赋残留; imgBg 先隐
  showQuality>0 才显+换图
  (<=0 source 残留),
  type<100 且 showQuality>1
  才建/复用 itemMc 播
  eff_kuang, 不满足旧特效
  不停播残留; useCount 先
  清 text, UseLimit 真才
  绿色剩余次数 (缺失回退
  CanUseCount) +每次
  addListener+send_8_13;
  StdItems 分支不设
  splitData 残留、非
  packageType imgBg 全残留;
  updateSurplus 宽松相等
  不回退拼 undefined;
  close 清 split/itemMc/
  星行按钮, 不清 itemId/
  imgBg/useCountLab。
  无第三方上报/外链。
  新增 tips_equip_skin_
  data+13 项测试, 切片
  ?skin=tipsequip (无参
  空态, skinpage0/1/2=
  头部全赋/StdItems 残留/
  close 残留), check
  tipsequip=sample[0-2|
  -empty]。真实核对:
  四样本节点12/Image 命中3
  缺失0/宿主缺失无,
  sample/sample1/sample2
  未赋值4 (正文待做),
  sample-empty 未赋值7;
  tipsattritem 回归不变
  (节点11/Image 命中3
  缺失0/未赋值0)。
  全套 1106/1106,
  未 live 复连, 像素对照
  仍待 (无 chromium)。
  未核清: iFbP 语义/构造期
  tipsScroller 就绪/监听
  去重/textFlow 残留/
  onResizeUI/正文全部。
  下一步: TipsEquipView
  拆步二 (nameLab/bindLab
  正文与 getAllAttrs) 或
  其余 tips/common 面板;
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- 装备提示窗 TipsEquipView
  1:1 赋值层拆步二
  (2026-12-30 第九十九步,
  tips/common 第十八步):
  nameLab/bindLab 正文与
  getAllAttrs/setAttr/
  getOtherAttr 赋值层+切片
  接线; starGrp 星行、拆分
  使用按钮、套装/共鸣留
  后续步显形 pending
  (bodyPending=3 组, 命中
  pendingSegments 透出,
  套装/共鸣段可注入缺省
  空显形)。更正拆步一:
  StdItems 非 package 走
  setAttr 同样赋 imgBg/
  itemMc/nameLab, 非全残留。
  核旧全类怪癖: 穿戴
  bagType==1 名加「 [极]」
  (staitcAttrs+topLine 非空
  +getBestAttrs 恒真值,
  死变量 15774976 先赋后覆,
  showQuality 越界色拼
  undefined), 洗炼
  getTotalAttrs 合并
  value2, 否则原属性,
  无 staitcAttrs 正文空;
  getAllAttrs 基础组
  (5/9/11/13/15/17/19/21/
  23/25/27 宽松相等) 无色
  行+特殊组青字行, for-in
  空入参不抛; wStar>0
  bindLab 先赋 [锻造属性]
  头星下标签 pending
  (otherAttr 不进 bindLab);
  wStar<=0 dup 假且
  sourceStr!="" 才拼
  (undefined 照拼
  "undefined\n", dup 真
  短路); bag 分支开服天数
  绿字+setAttr+恒加换行+
  conds 文+dup 触屏按钮
  pending/桌面 Tips7 换行,
  使用钮段仅 bag 分支;
  StdItems package 无 [极]
  无共鸣段 (resonanceId
  不查) 蓝字无双空格,
  非 package setAttr+dup
  Tips7 换行不建钮不查
  conds; setAttr type127/
  131/133 与其余前导换行
  +蓝字双空格, 128/129
  慢回绿字 BuffConf
  hpMpArr, 130 瞬回速度药
  加成/玩家缺失空绿字,
  药品缺 staitcAttrs 读
  length 抛错 (名已赋
  bind 残留); topLine 非
  字符串 getBestAttrs 抛错
  (头部已赋正文残留);
  套装 suitId>0 先拼换行
  段 pending, 共鸣 v 空
  连 [内功共鸣] 标题不显。
  无第三方上报/外链。
  新增 14 项测试 (本文件
  27 项), 切片
  ?skin=tipsequip
  skinpage0/1/2/3=穿戴
  [极]正文/StdItems setAttr
  覆盖/close 清空/药品抛错
  残留, check
  tipsequip=sample[0-3|
  -empty]。真实核对: 五样本
  节点12/Image 命中3缺失0/
  宿主缺失无, sample 名
  测试之剑 [极] 未赋值3,
  sample1 材料底
  bag_piliangbg_5 特效残留
  eff_kuang3, sample2 名
  bind 清空, sample3 抛错
  setAttr bind 残留,
  sample-empty 星王项链
  未赋值8; tipsattritem
  回归不变 (节点11/Image
  命中3缺失0/未赋值0)。
  全套 1120/1120, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  iFbP 语义/监听去重/
  textFlow 残留/onResizeUI/
  套装共鸣判定与表未接/
  星行按钮创建。下一步:
  TipsEquipView 拆步三
  (starGrp 星行+拆分使用
  按钮) 或套装共鸣, 或其余
  tips/common 面板; 分发
  签名/UI 双套/网页版去留
  等楼主拍板项不擅自决定、
  不重复催问。
- 装备提示窗 TipsEquipView
  1:1 赋值层拆步三
  (2026-12-30 第一百步,
  tips/common 第十九步):
  starGrp 星行+星下标签与
  拆分/使用按钮创建赋值层
  +切片接线; 套装/共鸣留
  后续步显形 pending
  (bodyPending 3 组降 1 组,
  命中 pendingSegments 透出,
  段文本可注入缺省空)。
  核旧全类怪癖: 星行仅
  穿戴 wStar>0, bindLab 先
  赋 [锻造属性] 头, starGrp
  不存在才建 (x15 y=bind
  Lab.height+12 width300
  touch 双关 VerticalLayout
  gap9, 时装窗 +44 本窗
  +12), 已有复用不清子件
  不更新 y, 每次新加行组
  (width300 HorizontalLayout
  gap0)+wStar 颗 TipsStar
  Level (<=6 forge_xx1 否则
  common_xx, vis 恒真死
  分支, 小数截尾)+Label
  (size20 width300 stroke2
  lineSpacing4); 标签=
  getStarlvAttr 紫字逐行
  (UpstarConfig[id] 整表
  缺失抛错, bind/星行/空
  标签已上屏; 行/attribute
  缺失回空)+非空换行+dup
  假 sourceStr (undefined
  照拼)+getOtherAttr,
  otherAttr 不进 bindLab;
  无 close 复用累积多行组
  标签, wStar<=0/StdItems
  旧星行残留。按钮仅 bag
  分支: dup>1 触屏 bind 先
  赋, !splitBtn 且 btCount
  >1 才建拆分钮 (Btn9Skin
  「拆 分」tipsview x113
  y=bindLab.height+18,
  时装窗 +300), btCount
  <=1/缺失不建; 末尾触屏
  !useItemBtn 且 isShowUse
  Btn 才建使用钮 (「使 用」
  x=splitBtn?186:113 同 y,
  splitBtn 在则 x 改 39 含
  残留旧钮), 穿戴分支无
  使用钮段不对称照录;
  已有按钮复用不重定位,
  桌面/其它分支残留不隐,
  close 星行按钮全清且
  splitData 恒置 null (时装
  窗仅 splitBtn 在才清)。
  无第三方上报/外链。
  新增 8 项测试 (本文件
  35 项), 切片
  ?skin=tipsequip
  skinpage0-5 新增 4=穿戴
  wStar3 星行/5=bag 触屏
  双钮, check
  tipsequip=sample[0-5|
  -empty]。真实核对: 七样本
  节点12/Image 命中3缺失0/
  宿主缺失无, sample0-5
  未赋值1 (套装共鸣),
  sample4 星3 forge_xx1
  starGrpY112 紫字标签,
  sample5 拆分 x39/y98
  使用 x186/y98, sample-
  empty 星王项链未赋值6;
  tipsattritem 回归不变
  (节点11/Image 命中3
  缺失0/未赋值0)。
  全套 1128/1128, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  iFbP 语义/监听去重/
  textFlow 残留/onResizeUI/
  bindLab.height 量测/
  Btn9Skin 尺寸/Naoc 语义/
  套装共鸣判定与表未接。
  下一步: TipsEquipView
  拆步四 (套装/共鸣) 或其余
  tips/common 面板; 分发
  签名/UI 双套/网页版去留
  等楼主拍板项不擅自决定、
  不重复催问。
- 装备提示窗 TipsEquipView
  1:1 赋值层拆步四
  (2026-12-30 第一百零一步,
  tips/common 第二十步):
  getEquipSuitAttr 套装与
  getEquipResonanceAttr 共鸣
  赋值层+切片接线, 大窗
  正文 bodyPending 归 0;
  表/穿戴源未接时
  pendingSegments 逐段显形
  (suitCfgFor/resonanceCfg
  For/stdItemFor/equips/
  suitEquips/other* 注入,
  旧段文本注入已移除)。
  核旧全类怪癖: 套装 cfg
  缺失回 "" (调用方已拼
  换行), NeedItemId for-in
  逐件 getAllEquip
  (suitEquips+equips 宽松
  相等) 已穿绿 0x28ee01
  计数 (StdItems 行缺失
  也计数不拼名) 未穿灰
  0x808080, 属性行色
  getSuitAttrColor 数穿戴
  同组 floor(/100) 且
  %100>=本件件数 (含
  NeedItemId 外/重复/高阶)
  ==suitnum 才 2682369
  否则 8421504 十进制拼接,
  头 [套装属性](s/suitnum);
  共鸣 cfg/equips 假回 ""
  连 [内功共鸣] 标题不显,
  只查 equips 不含
  suitEquips, 逐档命中
  外层不 break 最后档胜出,
  青字 0x78fff5 逐行,
  cfg.attr 缺失读 length
  抛错 (名已赋 bind 残留);
  other 不对称: 套装
  otherType!=0 走他人
  (负数也走), 共鸣 >0
  才走他人 (负数走自己);
  StdItems package 套装
  恒走自己且无共鸣段。
  无第三方上报/外链。
  新增 7 项测试 (本文件
  42 项), 切片
  ?skin=tipsequip
  skinpage0-6 新增 6=穿戴
  套装 2/3+共鸣, check
  tipsequip=sample[0-6|
  -empty]。真实核对: 八样本
  节点12/Image 命中3缺失0/
  宿主缺失无, sample0-6
  未赋值0, sample6 套装
  (2/3) 绿绿灰+8421504
  属性行+共鸣青字行,
  sample-empty 星王项链
  未赋值5; tipsattritem
  回归不变 (节点11/Image
  命中3缺失0/未赋值0)。
  全套 1135/1135, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  iFbP 语义/监听去重/
  textFlow 残留/onResizeUI/
  bindLab.height 量测/
  Btn9Skin 尺寸/Naoc 语义/
  Suit/Resonance 表与穿戴
  源未接 ConfigTables。
  下一步: 其余 tips/common
  面板 (TipsArticlesItem 无
  皮肤程序化件等) 或
  forge/recharge/tips 剩余
  皮肤; 分发签名/UI 双套/
  网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- 获得道具窗 GetPropsView
  1:1 赋值层 (2026-12-30
  第一百零二步, tips/common
  第二十一步): GetPropsViewSkin
  372x391 + GetPropsItemSkin
  列表项 + ItemSlot.setGetProps
  槽位赋值层+切片接线; 同目录
  GaimItemWinSKin 为另一窗
  (onGetProps 实际打开它),
  留后续单独做。核旧全类怪癖:
  viewFrames 跳过 default4,
  帧状态=viewFrames[项数-1]
  (0 项或 >=6 项 undefined);
  open 假参整段不执行残留不清,
  setData 抛错 (route 行缺失)
  标题不赋、已 push 项残留;
  consume[0] 真取首项否则按
  本体查 (空数组查 undefined),
  查不到描述赋空串槽位残留;
  槽位品质 -1 走 quality_0+
  默认色 14606562, 越界色拼
  undefined; openParam 就地
  补 0 直接改配置对象, 无
  openParam check=1; 列表项
  "挂机" 宽松不等隐查看组,
  checkBtn 皮肤隐藏代码从不
  碰为死件, onCheck 1==check
  宽松走 backFunc 否则弹
  tips; backFunc 按 ";" 拆段
  ShopView 拆 r[0]/r[1]、已
  打开跳过、缺 r 抛错;
  getPropsTxt 缺行只隐藏
  textFlow 残留, 链接拼
  "<a><u>..<u></a>" 第二个
  <u> 非闭合照录。表/源未接
  时 pendingSegments 显形
  (itemInfoFor/openWindowFor/
  checkAllOpen 注入)。无第三
  方上报/外链。新增 11 项
  测试 (本文件 11 项), 切片
  ?skin=getprops skinpage0-2
  (0=商城 check1+挂机 check0
  帧 default1, 1=品质-1 空
  route 帧 undefined, 2=行
  缺失抛错标题不赋), check
  getprops=sample[0-2|-empty]。
  真实核对: sample0 节点45/
  Image 命中7缺失0/列表项2/
  未赋值0/宿主缺失无, sample1
  节点27/命中4/未赋值0,
  sample2 节点27/命中5/
  未赋值3 (标题/列表/帧),
  sample-empty 节点27/命中5/
  未赋值5; tipsequip 回归
  不变 (节点12/Image 命中3
  缺失0/未赋值0)。全套
  1146/1146, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: 本窗打开入口 (JS
  内无直接 open 调用方, 疑
  配置 Route 字符串)/
  GetItemRouteConfig 与
  OpenWindowConfig 真实行/
  close 后 dragDropUI 重建/
  帧状态切换后布局量测
  (绘制清单按默认态展开,
  帧状态只标注)。下一步:
  GaimItemWin 获得道具购买窗
  或其余 common 面板; 分发
  签名/UI 双套/网页版去留
  等楼主拍板项不擅自决定、
  不重复催问。
- 获得道具购买窗 GaimItemWin
  1:1 赋值层 (2026-12-30
  第一百零三步, tips/common
  第二十二步): GaimItemWinSKin
  317x364 + GaimItemListItemSKin
  70x70 单 btn 列表项赋值层+
  切片接线; onGetProps 实际
  打开本窗 (旧代码 73 处),
  与 GetPropsView/VipGaimItemWin
  区分。核旧全类怪癖: open
  e[0]/needNum/hashCode 假值
  残留不清 (needNum 负数归 0,
  e[0]=0 残留 _itemID 重跑,
  "0" 宽松跳过整段), 无参
  open 恒 setData; StdItems
  行缺残留, showQuality 缺拼
  quality_undefined; Route
  逐 for-in 过滤 (行缺跳过,
  13==id 首充行活动缺/
  state>=7 跳过, info 缺抛错
  描述已赋列表未赋,
  openParam 须 isCheckOpen),
  push Route 值本身; shopid
  真显购买组+输入=curNum,
  三字段全真才查 ShopConfig
  (中间层缺抛错 buyGrp 已显
  价格残留), Maxbatchbuy 覆盖
  maxNum 永不重置, 单价拼
  "单价:|C:0x28ee01&T:..|";
  无 shopid 隐购买组但
  _shopCfg 不清残留可买;
  buyBtn 0!=curNum 宽松
  (NaN 也发) 发购买后关窗,
  0 弹请选择购买数量, 无
  _shopCfg 弹配置表错误;
  closeView 宽松 ==, close
  后 hashCode=-1 其余残留;
  列表项 data 假/cfg 缺 icon
  残留, onTouch ShopView/
  FlyShoesView 拆 a[0]/a[1],
  每段都关 GaimItemWin
  (已打开跳过也关), 缺参
  抛错停段。表/源未接时
  pendingSegments 显形
  (stdItemFor/routeCfgFor/
  openWindowFor/shopCfgFor/
  itemInfoFor/checkOpen/
  firstChargeFor 注入)。无
  第三方上报/外链。新增 14
  项测试 (本文件 14 项),
  切片 ?skin=gaimitem
  skinpage0-2 (0=途径3+购买
  组单价, 1=无 shopid 隐
  购买组途径空, 2=ShopConfig
  中间层缺抛错), check
  gaimitem=sample[0-2|-empty]。
  真实核对: sample0 节点38/
  Image 命中10/列表项3/
  未赋值0/宿主缺失无 (赋值
  source 缺失1 为合成
  yan_2 特效图), sample1
  节点29/命中10/未赋值1
  (价格), sample2 节点32/
  命中11/未赋值1 (价格),
  sample-empty 节点29/
  命中10/未赋值5; getprops
  回归不变 (节点45/Image
  命中7缺失0/未赋值0)。
  全套 1160/1160, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  GetItemRouteConfig/
  OpenWindowConfig/ShopConfig
  真实行/isCheckOpen 与
  getActivityInfo 内部/qYVI
  富文本解析。下一步: 其余
  common 面板; 分发签名/
  UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复
  催问。
- 礼包选择窗
  CommonGiftSelectWin
  1:1 赋值层 (2026-12-30
  第一百零四步, tips/common
  第二十三步):
  CommonGiftSelectWinSKin
  全屏遮罩+居中框 +
  ItemSelectBaseSkin 71x71
  (ItemBase 60x60+isSelect
  勾) 列表项赋值层+切片
  接线; common 未做适中
  面板, 与 CommonGiftShow
  (只展示) 区分, 打开入口
  openUi type1 传
  wItemId+userItem。核旧
  全类怪癖: open e[0]/e[1]
  假值残留不清 (残留
  _itemID 重跑 select,
  "0" 宽松跳过), 行缺/
  select 缺列表残留,
  curItemData/lastSelected
  open 不重置换礼包残留
  旧选择; listClick 旧项
  setSelect 传新下标隐勾,
  旧下标越界抛错停更新前,
  新渲染器未建抛错状态
  已更新; dataChanged
  data 真才 itemData.data=
  data.item+隐勾, ItemBase
  type0 查 StdItems/
  type 非0 sztgR, count>1
  才显数, 行缺残留;
  receiveBtn 未选弹请先
  选择奖励, BagRemain[10]
  行缺/series 假静默不发,
  容量假弹 bagtips, 真发
  send_8_8(series,true,
  cur.index); closeView
  1==isSuccess 宽松弹领取
  成功关窗不核 itemID;
  close 后 dragDropUI
  destroy 置 null 其余
  残留。表/源未接时
  pendingSegments 显形
  (stdItemFor/itemInfoFor
  注入)。无第三方上报/
  外链。新增 13 项测试
  (本文件 13 项), 切片
  ?skin=giftselect
  skinpage0-2 (0=select
  三项点选第二项, 1=行无
  select 列表空, 2=open
  假值残留勾清 cur 残留),
  check giftselect=
  sample[0-2|-empty]。
  真实核对: sample0 节点55/
  Image 命中22/列表项3/
  未赋值0/宿主缺失无 (赋值
  source 缺失2 为合成
  money_icon/yan_2),
  sample1 节点22/命中4/
  未赋值1, sample2 节点55/
  命中22/未赋值0,
  sample-empty 节点22/命中4/
  未赋值1; gaimitem 回归
  不变 (节点38/Image 命中10
  缺失0/未赋值0)。全套
  1173/1173, 未 live 复连,
  像素对照仍待 (无
  chromium)。未核清:
  StdItems select 真实行/
  BagRemainConfig[10]
  真实行/overLength 大数
  格式/getBagCapacity
  格数。下一步: 其余
  common 面板 (如
  CommonGiftShow 只展示窗);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- 礼包展示窗 ShowGiftView
  (CommonGiftShowSKin)
  1:1 赋值层 (2026-12-30
  第一百零五步, tips/common
  第二十四步):
  CommonGiftShowSKin 全屏
  遮罩+居中框 +
  itemList TileLayout 2行6列
  赋值层+切片接线; 上一步
  点名的 common 只展示窗,
  与 CommonGiftSelectWin
  (选择+领取) 区分, 打开
  入口 ActivityCopiesItem2
  btnMore 传 itemCfg.rewards
  (btnMore 仅 rewards>3 显,
  本窗不核长度)。核旧
  全类怪癖: 构造只 skinName
  +OPENVIEW_CENTER 无四边0;
  initUI 绑 MouseScroller+
  itemRenderer=ItemBase
  覆盖皮肤 ItemSelectBaseSkin
  (实际 ItemBaseSkin 60x60
  无 isSelect 勾), 标题不在
  initUI; open e[0] 真才赋
  ArrayCollection (假值残留,
  空数组赋空列表, 非数组
  _source 非数组 length
  undefined), 再无条件隐
  滚动条+dragDropUI 标题
  「奖励预览」+绑 btnConfim
  (拼写缺 r), rect/itemList
  无点击绑定; close 后
  dragDropUI 置 null 再 open
  列表已赋后抛错停标题绑定
  前, 二次 close destroy
  抛错解绑不到达, 列表标题
  残留; ItemBase data 为
  rewards 项本身, 0==type
  查 StdItems/count>1 显数/
  yan_ 特效, type 非0 sztgR,
  行缺残留, data 假清三项
  imgNuBg 源残留, itemEff/
  userItem 分支 pending;
  onClick 不核 currentTarget
  只关窗。表/源未接时
  pendingSegments 显形
  (stdItemFor/itemInfoFor
  注入)。无第三方上报/
  外链/支付。新增 13 项测试
  (本文件 13 项), 切片
  ?skin=giftshow
  skinpage0-2 (0=rewards
  四项, 1=open 空数组空
  列表, 2=open 假值残留),
  check giftshow=
  sample[0-2|-empty]。真实
  核对: sample0 节点57/
  Image 命中24/列表项4/
  未赋值0/宿主缺失无 (赋值
  source 缺失2 为合成
  money_icon/yan_2),
  sample1 节点21/命中4/
  未赋值0, sample2 节点57/
  命中24/未赋值0,
  sample-empty 节点21/命中4/
  未赋值2; giftselect 回归
  不变 (节点55/Image 命中22
  缺失0/未赋值0)。全套
  1186/1186, 未 live 复连,
  像素对照仍待 (无
  chromium)。未核清:
  Activity*Config rewards
  真实行/itemEff 特效文件/
  overLength 大数格式/
  MouseScroller 内部。下一步:
  其余 common 面板 (如
  CommonDialog/
  CommonTarBtnWin); 分发签名/
  UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复
  催问。
- 通用对话框基类 CommonDialog
  (CommonDialogSkin) 1:1 赋值层
  (2026-12-31 第一百零六步,
  tips/common 第二十五步):
  CommonDialogSkin 426x301
  (dialogMask 900x900 alpha0.5 +
  bg/titleLabel「提示」/
  dialogCloseBtn 内联皮肤)
  赋值层+切片接线; 上一步点名
  的 common 面板。旧 main.min.js
  内 CommonDialog 无子类/无调用
  点 (只注册 app.CommonDialog),
  mCallback/notClickMask/hideBtn/
  topBtn/SetReturnButton/OnAdded
  均无外部引用, 疑似死代码基类,
  照录全类规则不编造调用方。
  核旧怪癖: title 三条件
  (titleLabel/m_Title/$stage)
  真才赋否则残留「提示」;
  hideBtn/topBtn setter 不看
  赋值恒真不可撤销, 且
  childrenCreated 后赋值不补
  隐藏/不设定时; SetReturnButton
  塞入缓存隐藏、覆盖 cache 旧
  保持隐藏丢失、假值恢复、
  cache 假不动; childrenCreated
  mask 尺寸=舞台宽高 (无守卫),
  hideBtn 隐 closeBtn (无守卫),
  topBtn+parent 才 50ms
  SetParent 定时; OnAdded 隐藏
  他人 mask、自己不显形、
  重复入表, mask 绑无守卫;
  OnRemoved 逆序 splice
  this/null 显形他人 (this 不在
  表尾残留), closeBtn 误写
  addEventListener 不解绑反
  重复绑泄漏; _Close 回调优先
  否则关 target 皆无 noop;
  _OnClick returnBtn 不受
  hideBtn、mask fallthrough、
  notClickMask 拦、同体二次
  _Close。无第三方上报/外链。
  新增 14 项测试 (本文件 14 项),
  切片 ?skin=commondialog
  skinpage0-2 (0=标题+舞台尺寸
  +OnAdded, 1=hideBtn/topBtn
  赋 false 恒真, 2=OnRemoved
  泄漏), check
  commondialog=sample[0-2|-empty]。
  真实核对: sample0 节点9/
  Image 命中2/未赋值0/宿主缺失
  无 (缺失1 为皮肤自带
  common_json.dialog_mask 图集
  帧缺失), sample1 节点9/命中2/
  未赋值1 (标题未赋), sample2
  节点9/命中2/未赋值0/
  close绑2, sample-empty 节点9/
  命中2/未赋值2; giftshow 回归
  不变 (节点57/Image 命中24/
  未赋值0)。全套 1200/1200,
  未 live 复连, 像素对照仍待
  (无 chromium)。未核清:
  aTwWrO/lEYZI/mAYZL 内部/
  dialog_mask 图集帧为何缺失。
  下一步: 其余 common 面板 (如
  CommonTarBtnWin 页签皮肤组/
  CircleTipsWin); 分发签名/
  UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复
  催问。
- 页签皮肤组 CommonTarBtn* 七皮肤
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百零七步,
  tips/common 系统第二十六步): 旧
  main.min.js 无
  CommonTarBtnWin 类,
  只有七张页签皮肤 (Win 39x111/Win2
  39x111 宿主最多/Win3 36x81
  仅仓库/Item 45x99 孤儿/Item1
  46x93/Item2 45x107
  孤儿/Item3 85x33 横版) +
  通用渲染器赋值, 照录不编造调用方。怪癖:
  CommonTabBarWin
  dataChanged 无守卫
  txtIcon1=data+"1"/txtIcon2=data+"2",
  null→null1/undefined→undefined1/对象→[object
  Object]1 照拼, txtIcon1 缺失先抛
  2 不赋; FriendTarBtnItem
  selected 选 down 否则 up、假
  data 读 selected
  抛、无调用方疑似死代码;
  NewTabBarItemRenderer
  barText=data+串、行距长3→8/长4→0/其余13、空串残留行距、null
  拼 null 长4; Renderer4
  同+System80 文案设 redDot
  函数名不等不清除; GuildTarBtnView
  不拼串不改行距; ActWar 读
  str/actId 设红点三件; Renderer2
  tabImg 拼串+isMy
  红点、Renderer3 data 拼串。状态
  up/down 按 selected 标注可见
  (Win 组 txtIcon1 只 down
  显/txtIcon2 只 up
  显)。红点判定只记意图。无第三方上报/外链/支付。新增
  14 项测试 (本文件 14 项), 切片
  ?skin=commontarbtn
  skinpage0-2 (0=hc_tab_hc
  选中 down, 1=data null 照拼,
  2=重赋空串), check
  commontarbtn=sample[0-2|-empty]。真实核对:
  sample0 节点4/Image
  命中4/未赋值0/宿主缺失无, sample1
  节点4/命中2 缺失2
  (null1/null2)/未赋值0,
  sample2 节点4/命中2 缺失2
  (1/2)/未赋值0, sample-empty
  节点4/命中4/未赋值2; commondialog
  回归不变 (节点9/Image
  命中2/未赋值0)。全套 1214/1214, 未
  live 复连, 像素对照仍待 (无
  chromium)。未核清:
  language_System80
  文案/rTRv.getFashionRedPoint
  内部/ItemSkin 与 ItemSkin2
  孤儿皮肤历史宿主。下一步: 其余 common 面板
  (如 CircleTipsWin); 分发签名/UI
  双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- 转生提示窗 RoleCircleTipsView
  (CircleTipsWinSkin 432x272 两空组)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百零八步,
  tips/common 系统第二十七步):
  上一步点名的 common 面板。
  皮肤只有 circleEffGrp 居中空组
  + closeGrp bottom30 134x51
  不可见热区, 无 Image/Label/
  Button, 视觉全在特效里。怪癖:
  open 参数全忽略 (调用方传转生
  等级 i 不读); effMc 假才 pop
  MovieClip scale1 不可触加进
  circleEffGrp (无守卫组缺失抛、
  effMc 残留不播不绑), 已在重
  open 不重建; 每次 open 重播
  playFileEff eff_zstjdc 1 次
  remove=false 空回调 + 重绑
  closeGrp TOUCH_TAP (组缺失只
  console.error 不抛); 点热区先
  close 再 RoleView 未开才 open
  [2,0] 转生页签、已开不切;
  close 参数数组整包传 super、
  销毁 effMc、解绑守卫、无条件
  写 circleTipsInfoCD=now+12e4。
  唯一开窗方 getZSRed 红点判定
  带副作用: 门槛全过返1, 仅
  i<2 且过冷却顺带弹窗 (已开
  短路), 死拼串表达式照录,
  材料持有未知 undefined 比较
  放行记 pending。特效
  res/eff/eff_zstjdc 本地实存
  10帧22fps 只核对不入仓。无第
  三方上报/外链/支付。新增 14
  项测试 (本文件 14 项), 切片
  ?skin=circletips skinpage0-2
  (0=open 播特效, 1=点热区关窗
  开 RoleView, 2=getZSRed 判定
  后 open), check
  circletips=sample[0-2|-empty]。
  真实核对: sample0 节点2/
  Image 命中0 缺失0 (皮肤无
  Image)/未赋值0/宿主缺失无,
  closeGrp rect 149,191 134x51,
  sample1 节点2/命中0/未赋值0/
  冷却至125000 角色窗open,
  sample2 节点2/命中0/未赋值0/
  红1弹窗open, sample-empty
  节点2/命中0/未赋值2;
  commontarbtn 回归不变 (节点4/
  Image 命中4/未赋值0)。全套
  1228/1228, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: RES_DIR_EFF 前缀值/
  Egret 重复绑去重/gIRYTi 基类
  内部/MzYki/mBjV 属性口径。
  下一步: 其余 common 面板 (如
  CommonViewSkin/
  VersionUpdateSkin); 分发签名/
  UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- 通用确认窗 CommonViewSkin 三宿主
  (GoToMapTipsView/JumpTipsView/
  UseItemConfirmView 共用 426x301)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百零九步,
  tips/common 系统第二十八步):
  上一步点名的 common 面板。
  dragDropUI 框 (ViewBgWin6Skin)+
  strLab 380x172+btnCofim「确定」+
  btnClose「取消」。怪癖:
  init 标题恒「提示」, Jump/UseItem
  文案居中、GoToMap 保持左对齐;
  Jump 的 btnClose 改名「前往查看」
  且点它先 open(JumpApp,JumpData)
  再关窗、点「确定」只关窗,
  JumpApp/Data 无条件赋值
  (undefined 覆盖), 文案假残留;
  GoToMap 驻守文案填当前地图名
  (缺失拼 undefined)+秒取整分钟,
  arg0 文案残留, 点「确定」空
  case 纯 noop 不关窗、点「取消」
  才关, 且全文件无开窗调用方
  疑似死代码; UseItem 文案
  「是否确认使用%s」, 无参重开
  itemData 残留点确定会用旧物,
  StdItems 缺行文案残留不用物,
  有行无件静默, 无论用没用都关窗;
  二次 close 时 dragDropUI 已 null
  destroy 先抛解绑不达。无第三方
  上报/外链/支付。新增 14 项测试
  (本文件 14 项), 切片
  ?skin=commonview skinpage0-2
  (0=Jump 智能回收, 1=UseItem
  用物, 2=GoToMap 点确定 noop),
  check commonview=sample[0-2|-empty]。
  真实核对: sample0-2 均节点20/
  Image 命中4 缺失0/未赋值0/
  宿主缺失无, txt_name 标题
  「提示」落框内, strLab rect
  23,54 380x172, 两钮 70,238 与
  260,239 109x44; sample-empty
  节点20/命中4/未赋值4;
  circletips 回归不变 (节点2/
  命中0/未赋值0)。全套
  1242/1242, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类内部/
  UIViewFrame.setTitle 内部/
  GoToMap 开窗方/qYVI 解析细节。
  下一步: 其余 common 面板 (如
  VersionUpdateSkin/
  ActivityCommonViewSkin); 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- 版本更新窗 VersionUpdateSkin
  (VersionUpdateView 独占 473x346)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百一十步,
  tips/common 系统第二十九步):
  上一步点名的 common 面板。
  居中 Group 内 chat_bg_tc1_2_png+
  txt_name「提 示」(静态, 代码从不
  赋值)+strLab 394x180+closeBtn
  「确 定」109x44 (label 静态)。
  怪癖: 构造 touchEnabled=false,
  无 initUI/dragDropUI; 不走视图
  管理器, 静态 openView() 每次 new
  新实例 stage.addChildAt(e,100)
  后 open() 无参, 重复触发叠实例
  互不关闭; open 参数全忽略, 顺序
  加 RESIZE 监听->绑 closeBtn->
  strLab 赋 language_Common_241
  「游戏已更新, 建议重新登录」->
  onResize 自身撑满舞台, strLab
  缺失时监听/绑钮已生效、撑满不达;
  点「确 定」只有 location.reload()
  不关窗不解绑不发包 (本层只透出
  计数绝不真刷新); close 多一步
  lEYZI.Naoc 摘除但全文件无调用方
  疑似死代码, 二次 close 不抛;
  调用方系统提示 case21 调
  openView 后缺 break 穿透 default
  再走通用提示。无外链/下载跳转/
  第三方上报/支付。新增 14 项测试
  (本文件 14 项), 切片
  ?skin=versionupdate skinpage0-2
  (0=case21 开窗, 1=点确定 reload
  透出, 2=close), check
  versionupdate=sample[0-2|-empty]。
  真实核对: sample0-2 均节点9/
  Image 命中2 缺失0/未赋值0/
  宿主缺失无, txt_name rect
  209,17 55x24, strLab rect
  39,71 394x180, closeBtn
  181,286 109x44; sample-empty
  节点9/命中2/未赋值2;
  commonview 回归不变 (节点20/
  命中4/未赋值0)。全套
  1256/1256, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类内部/
  lEYZI.Naoc 内部/Egret 重复
  addEventListener 去重/舞台尺寸
  来源内部。下一步: 其余 common
  面板 (如 ActivityCommonViewSkin);
  分发签名/UI 双套/网页版去留等
  楼主拍板项不擅自决定、不重复催问。
- 活动通用提示窗
  ActivityCommonViewSkin 四宿主
  (ActivityCommonView/
  ActivityWarTipsView/
  BagWareHouseTipsView/
  ActivityDefendTipsView 共用,
  皮肤只标宽470无高)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百一十一步,
  tips/common 系统第三十步):
  上一步点名的 common 面板。
  dragDropUI 框 (ViewBgWin5Skin
  473x346, 比皮肤宽3)+strLab
  394x180 居中+closeBtn「知道了」
  x181 y286 109x44 (label 静态)。
  怪癖: init 四宿主标题恒「提示」;
  ActivityCommonView _actID 初-1,
  arg 真才更新 (0 不重置)、
  !=-1 才查活动配置赋 description,
  无参重开残留 _actID 重查重赋,
  配置缺行文案残留, 且全文件无
  开窗调用方疑似死代码;
  War 文案「开服第%s天才开启该
  任务」arg0 残留; BagWH tips
  原样赋、假残留 (仓库特权未开
  才开); Defend 驻守模板填地图名
  (缺失拼 undefined)+秒取整分钟,
  与 GoToMap 同模板异皮肤重复
  一份; 点「知道了」四宿主只关窗;
  二次 close dragDropUI 已 null
  destroy 先抛解绑不达。无外链/
  第三方上报/支付/二维码。新增
  14 项测试 (本文件 14 项), 切片
  ?skin=activitycommon skinpage0-2
  (0=活动说明, 1=战令未开,
  2=驻守点知道了关窗), check
  activitycommon=sample[0-2|-empty]。
  真实核对: sample0-2 均节点15/
  Image 命中3 缺失0/未赋值0/
  宿主缺失无, dragDropUI rect
  0,0 473x346, txt_name 标题
  「提示」rect 237,17, strLab
  rect 37,-102 394x180 (皮肤无高
  设计 470x0, verticalCenter
  按 0 高算越界, 矩形越界15),
  closeBtn 181,286 109x44;
  sample-empty 节点15/命中3/
  未赋值3; versionupdate 回归
  不变 (节点9/命中2/未赋值0)。
  全套 1270/1270, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类内部/
  UIViewFrame.setTitle 内部/
  ActivityCommonView 开窗方/
  活动配置来源/qYVI 解析细节/
  皮肤无高时 Egret 实际测高。
  下一步: 其余 common 面板 (如
  YYPlatformFuLiWinSkin, YY 外链
  只透出不打开); 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- YY 平台福利入口
  YYPlatformFuLiWinSkin 双宿主
  (YYPlatformFuLiWin/
  YYPlatformFuLiRuleIcon,
  皮肤 72x72 up/down)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百一十二步,
  tips/common 系统第三十一步):
  上一步点名的 common 面板。
  iconDisplay 居中 (down 缩 .95)+
  redImage common_hongdian
  right0 top0+iconGrp 默认隐
  verticalCenter84 h90
  (icon_ptfl_bg 两半镜像
  scale9+arrGrp 横排 gap4)。
  入口 PlayFunConfig[34]
  icon_ptfl/level30; 子钮
  YYPlayFunConfig 三条
  (icon_dttq 大厅特权/
  icon_yyhy YY 会员/
  icon_wxhb 微信红包),
  YYMemberConfig/YYVIPConfig
  前端均空表 {}。怪癖:
  createTar 赋 icon_ptfl 后
  addBtnArr (先解绑旧子清空
  再逐条建 MainButton 绑
  TOUCH_TAP); id1 经
  yyDaTingBtn (YYInfo 缺/
  新手礼未领返 1 显示,
  三组礼包逐位查未领返 1,
  全领关已开大厅窗返 0 跳过;
  空 member 表三组不迭代,
  YYInfo 在且新手已领必跳过;
  无 id1 条返 undefined 但
  addBtnArr 调用路不可达),
  id3 经 YYwxBtn (活动10027
  缺则关已开微信窗返 0 跳过);
  updateBtnRed 逐钮先隐红点,
  type1 查 updateYYRed(1,1-4)/
  type2 查 (2,1-3)/type3 不查,
  返回最后一个正值非计数
  (真实只返 0/1, 空表下仅
  type1 新手未领可红);
  点子钮先置 YYClick=true 再
  open(view) (YY 平台窗只
  透出不真打开); RuleIcon
  点击先排 Tween down100ms
  回 up, YYClick 真则清位
  被吞不 toggle (防冒泡),
  否则 toggle iconGrp;
  checkShowIcon 恒 false
  入口永不挂主界面;
  checkShowRedPoint 首建
  双 addBtnArr, 上层
  updateRule 连调两次父钮
  redImage 显隐/红橙源赋值;
  监听 post_26_28/
  post_updateLevel 与
  post_25_9,10,1-5。无外链
  自动打开/第三方上报/支付/
  二维码。新增 14 项测试
  (本文件 14 项), 切片
  ?skin=yyfuli skinpage0-2
  (0=三钮全在+红点展开,
  1=id1全领/id3活动缺只剩
  会员钮透出关两窗,
  2=点子钮后 RuleIcon 点击
  被吞不收起), check
  yyfuli=sample[0-2|-empty]。
  真实核对: sample0/2 节点9/
  Image 命中4 (含赋值后
  icon_ptfl) 缺失0+子钮 icon
  命中3 合计7/未赋值0/
  宿主缺失无, sample1 命中
  合计5 (子钮1) 未赋值0,
  iconDisplay rect 36,36 0x0
  (sizeKnown 假), redImage
  56,0 16x16, iconGrp
  15,75 44x90 (自动测宽,
  矩形越界7), arrGrp
  25,126 24x0; sample-empty
  节点9/命中3/未赋值4;
  activitycommon 回归不变
  (节点15/命中3/未赋值0)。
  全套 1284/1284, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: RuleIconBase/
  mAYZL.open 字符串解析内部/
  eui.Button icon setter 内部/
  Tween 回调 this 绑定/
  YYInfo/YYMemberInfo 来源。
  下一步: allPlatformFuli
  子窗 (大厅特权/YY 会员/
  微信红包皮肤) 或其余
  common 小皮肤 (bar1Skin/
  btn11Skin 等); 分发签名/
  UI 双套/网页版去留等楼主
  拍板项不擅自决定、
  不重复催问。
- YY 微信红包子窗
  YYWxGiftWinSkin 单宿主
  (YYWxGiftWin, 皮肤 1027x690)
  1:1 赋值层+切片接线 (2026-12-31,
  1:1 界面重写第一百一十三步,
  tips/common 系统第三十二步):
  上一步点名的 allPlatformFuli
  子窗 (YYPlayFunConfig id3
  icon_wxhb)。dragDropUI
  apay_bg2_png+WX_bt 标题+
  closeBtn 61x57 内联 apay_x2+
  Group 868x545 内 wx_bg_png
  scale9+cdKeyText EditableText
  w399 prompt<请输入激活码>+
  btnGetAward 137x56 内联
  fl_jhm_btn_1+itemData
  ItemBase x726 y419。
  真实配置 ActivitiesConf[10027]
  ActivityType10014 isClosed1,
  Activity10014Config[10027]
  NormalRewards[{id492,type0,
  count1}] cdktype1015。
  怪癖: initUI 只绑两钮、
  不绑 post_26_80, updateCode
  无调用方且 codeState 全旧
  代码只有读无赋值恒
  undefined, 必落「未知错误」
  (死代码); 真回包提示在
  post_26_80 自身 (0 播
  payResultMC+成功提示,
  Text4[7-10] 空串同落
  未知错误); open 参数忽略、
  先清输入框再查配置,
  配置缺 itemData 残留旧
  奖励、NormalRewards 缺失
  [0] 抛/空数组赋 undefined,
  不查 isClosed; 领取钮
  trim 空静默 return 无提示,
  发未 trim 原文 send_26_63
  (只透出不真发), 无长度
  下限/不防重复/不清框;
  close 解绑两钮、open 不
  重绑。无外链自动打开/
  第三方上报/支付/二维码,
  公众号引导只在物品 desc。
  新增 14 项测试 (本文件
  14 项), 切片 ?skin=yywxgift
  skinpage0-2 (0=open 赋 492
  +输入点领取透出 send26_63,
  1=配置缺残留+纯空格静默,
  2=post2680 成功+updateCode
  未知错误), check
  yywxgift=sample[0-2|-empty]。
  真实核对: sample0-2 节点24/
  Image 命中10 缺失0/未赋值0/
  宿主缺失无, cdKeyText
  rect 330,368 399x30,
  btnGetAward 462,412 137x56,
  itemData 806,531 60x60,
  矩形越界0; sample-empty
  节点24/命中10/未赋值4;
  yyfuli 回归不变 (子钮1/2/3/
  命中7/未赋值0)。全套
  1298/1298, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  ItemBase data setter 内部/
  EditableText prompt 渲染/
  payResultMC 内部。下一步:
  allPlatformFuli 其余子窗
  (大厅特权/YY 会员皮肤) 或
  其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- YY 大厅特权子窗三宿主
  YYLobbyPrivilegesWinSkin+
  YYLobbyPrivilegesTabSkin+
  YYLobbyPrivilegesGiftItemSkin
  (YYLobbyPrivilegesWin+
  TabView+GiftItemView,
  1027x690/185x59/657x115)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十四步, tips/common
  系统第三十三步):
  YYPlayFunConfig id1 icon_dttq
  子窗。dragDropUI apay_bg2_png+
  两 apay_tab_bg scale9+
  closeBtn 61x57 内联 apay_x2+
  infoGroup 内 YY_bt1 标题+
  bgImage YY_banner2+downImg
  YY_t_ljxz+otherScroller 内
  otherList GiftItem 纵排+
  noviceGrp 内 YY_bg2_png+
  YY_t_xslb+receiveBtn 176x85
  内联 YY_btn_ljlq+receiveImg+
  redPoint+noviceList
  ItemBase 横排, btnScroller 内
  tabBar Tab 纵排 gap8; Tab
  YY_yq_1/down YY_yq_2+
  labelDisplay size25 bold+
  redPoint YY_yq_jiang;
  GiftItem apay_liebiao_bg_png+
  curDay+rewards ItemBase 横排+
  receiveBtn 113x46「领取奖励」
  内联 btn_apay+receiveImg+
  redPoint。真实配置
  YYMemberConfig={} 空表
  (四组全缺), 空表 noviceList
  不赋值/otherData 空, 样本
  注入合成配置/YYInfo。
  怪癖: open 参数忽略、
  _curIndex=0+四页签
  (新手/登录/等级/YY贵族)+
  setOpenIndex(0), updateCurInfo
  _curIndex=-1 时 noop,
  checkIsOpen 0-3 恒真其余
  preventDefault; case0
  freshmanGift 真才赋
  noviceList (缺残留旧),
  已领钮隐+已领图、未领
  currentState="up"+红点、
  非 YY "disabled"; case1-3
  for..in 逐条 day 自增
  (login rewards 原样/level
  awards+lvl/noble yyLv=
  [4,16,64][s-1] 第四条
  undefined 文案替
  undefined), 组缺照样
  replaceAll 清空, default
  无支只剩开头四赋值;
  downImg 第三方下载函数+
  reporting 只透出绝不真执行,
  新手领取 send_25_3/行
  send_25_4/5/6 只透出,
  非 YY/无 YYInfo 弹 Tips94,
  已领点钮静默 noop; Tab
  四消息防抖 500ms 红点
  updateYYRed>0, txt 空串
  label 残留; GiftItem
  type1-3 非 YY 支 enabled=
  false 不设 currentState,
  type3 判 YYIdentity>=day
  不是 yyLv, type4 超玩不查
  pfID、未达只 disabled 且
  enabled 保持 true、vip 不足
  弹 Tips95 (send_25_10
  只透出), data 假残留。
  新增 15 项测试 (本文件
  15 项), 切片 ?skin=yylobby
  skinpage0-2 (0=YY 新手礼
  未领点领取透出 send25_3,
  1=登录礼页可领/已领/未到
  三态+点行 send25_4,
  2=非 YY 贵族礼页四行+
  downImg 透出+Tips94),
  check yylobby=sample[0-2|-empty]。
  真实核对: sample0 节点66/
  Image 命中29 缺失0/未赋值0/
  宿主缺失无/越界0,
  noviceList 2 项 rect
  549,425 126x60, tabBar 4 项
  content 185x260; sample1
  节点132/命中53/未赋值0,
  otherList 3 行 content
  662x360, 嵌套 rewards 各1项;
  sample2 节点154/命中61/
  未赋值0, otherList 4 行
  content 662x481 (第4行出
  Scroller 裁剪, 矩形越界18
  为滚动内容); sample-empty
  节点32/命中11/未赋值10;
  yywxgift 回归不变 (节点24/
  命中10/未赋值0)。全套
  1313/1313, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  updateYYRed 内部计数/
  MouseScroller/RedDotControl
  内部/ItemBase data setter/
  YYInfo 来源。下一步:
  allPlatformFuli 其余子窗
  (YYMemberWin/YYChaoWanWin)
  或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- YY 会员窗三宿主
  YYMemberWinSkin+
  YYMemberGiftItemSkin+
  YYMemberNewServerItemSkin
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十五步, tips/common
  系统第三十四步):
  YYPlayFunConfig id2 icon_yyhy
  子窗。dragDropUI apay_bg2_png+
  YY_bt 标题+closeBtn 61x57
  内联 apay_x2+tab TabBar
  CrossServerTabSkin+redPoint
  +infoGrp 内 YY_banner/两
  apay_tab_bg scale9/YY_bg_png+
  YYmemberGrp (YY_t_hydj+
  YYLvImg)+openYyGrp
  (YY_t_wkt+openYYBtn Btn0Skin
  YY_btn_ljkt)+btnScroller 内
  tabBar YYLobbyPrivilegesTabSkin
  +giftGrp giftItem0/1+
  fuliGrp fuliItem0/1/2。
  真实 YYVIPConfig={} 空表
  (newServer/daily/weekly
  三组全缺, 五固定宿主全不
  赋值残留), 样本注入合成
  配置/YYMemberInfo/StdItems。
  怪癖: 命名错位 giftGrp 的
  YYMemberGiftItem 喂新服礼
  send_25_7、fuliGrp 的
  YYMemberNewServerItem 喂
  每日/每周 send_25_8/9;
  open 非会员/info 缺
  YYLvImg source 残留未赋值;
  setOpenIndex 先重置
  tabBar.selectedIndex=0 再赋
  dataProvider, 其余 idx 两组
  全显 tabBar 残留; updatePag
  tab0 有 cfg 守卫 tab1 无
  (cfg null 日常页抛, 空表
  for..in undefined 不抛),
  gift 第3条/fuli 第4条宿主
  undefined 赋 .data 抛, 条目
  不足余宿主残留不清;
  updateRed/updateYYRed(2,n)
  只查新服 1-3 档, 每日/每周
  index4/5 永不亮红点;
  openYYVip 第三方开通页只
  透出绝不真执行, send_25_7/
  8/9 只透出, 已领点钮静默
  noop, 非会员点宿主不触
  data 不抛; GiftItem 已领
  label 残留、titleImg+item
  同真双不可见、YYdesc 大写;
  NewServerItem yyDesc 小写、
  originalprice/yb 为 0 不赋
  残留、StdItems 查不到 title
  残留、type 其余等级够也
  无支 noop, data 假残留。
  新增 16 项测试 (本文件
  16 项), 切片 ?skin=yymember
  skinpage0-2 (0=会员5级
  新服页点可领 send25_7 后
  切日常福利点每日 send25_8,
  1=非会员开通组+openYYVip
  透出+每周页, 2=等级不足
  7~8级页点宿主 openYYVip
  透出), check
  yymember=sample[0-2|-empty]。
  真实核对: sample0 节点180/
  Image 命中81 缺失0/未赋值0/
  宿主缺失无/越界0; sample1
  节点180/命中81/未赋值1
  (YYLvImg 非会员残留);
  sample2 节点184/命中83/
  未赋值0/越界0; sample-empty
  节点162/命中69/未赋值10;
  yylobby 回归不变 (节点66/
  132/154/32)。全套
  1329/1329, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  SoldierSoulTabBarWin 内部/
  RedDotControl 内部/ItemBase
  data setter/YYMemberInfo
  来源/openYYVip 页内行为。
  下一步: allPlatformFuli
  其余子窗 (YYChaoWanWin)
  或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- YY 超玩窗双宿主
  YYChaoWanWinSkin+
  YYChaoWanDailyItemSkin
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十六步, tips/common
  系统第三十五步):
  PlayFunConfig id35
  icon_chaowan 入口
  (YYPlayFunConfig 无条目,
  RuleIcon checkShowIcon
  恒假入口永不挂)。dragDropUI
  apay_bg2_png+CW_bt 标题+
  closeBtn 61x57 内联
  apay_x2+infoGrp 内
  CW_banner/两 apay_tab_bg
  scale9/CW_bg/CW_t1+
  exchangeChaoWan CW_t2+
  moreGift CW_t3+YYmemberGrp
  (等级文案+chaowanLv)+
  otherScroller otherList
  复用大厅特权 GiftItem
  (type4)+dailyScroller
  dailyList DailyItem 横排
  gap12+btnScroller tabBar
  复用大厅特权 Tab (type3);
  DailyItem YY_bg3_png+title+
  YY_bg4 scale9+count+
  receiveBtn 113x46
  「立即领取」内联 btn_apay+
  rewards ItemBase 双列+
  redPoint。真实
  GameVIPConfig={} 空表
  (两组全缺, 两页均
  replaceAll([]) 清空),
  样本注入合成配置/
  YYchaowanInfo/vip。
  怪癖: RuleIcon 红点循环
  只查 updateYYRed(3,1)
  特权页、每日页 index2
  永不查 (页签红点两页
  都查); open 等级数字
  chaowanLv 下划线可点,
  exchangeChaoWan/moreGift/
  chaowanLv 三处全
  openChaoWanVip 第三方
  开通页只透出绝不真执行;
  updateCurInfo 不重赋
  等级数字残留; 其余 idx
  两 Scroller 全显两表
  残留, config null 抛;
  特权行已领再点照样
  send_25_10 (不查已领位)、
  未达只 disabled 且
  enabled 保持 true;
  DailyItem title 三色
  Vlv-VmaxLv 专属
  (maxLvArr=[5,8,10],
  index4 拼 Vundefined)、
  count 已领 0/1 未领 1/1
  红点、等级不足 count
  隐文案残留、receiveBtn
  全程不改已领照常可点
  弹 Tips100、info 缺
  短路 Tips101 不抛、
  info 真 data 缺抛;
  send_25_10/11 只透出。
  新增 13 项测试 (本文件
  13 项), 切片
  ?skin=yychaowan
  skinpage0-2 (0=vip6
  特权页点可领 send25_10
  后切每日页点未领
  send25_11, 1=info 缺
  openChaoWanVip 透出+
  每日点领取 Tips101,
  2=已领特权行再点照样
  send25_10 后 tabTouch5
  两 Scroller 全显残留),
  check
  yychaowan=sample[0-2|-empty]。
  真实核对: sample0-2
  节点183/Image 命中67
  缺失0/未赋值0/宿主缺失无/
  越界0, otherList 3 行
  content 657x357,
  dailyList 3 项 content
  642x365, tabBar 2 项
  content 185x126;
  sample-empty 节点31/
  命中10/未赋值9;
  yymember 回归不变
  (sample0 节点180/命中81/
  未赋值0)。全套
  1342/1342, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  RedDotControl 内部/ItemBase
  data setter/YYchaowanInfo
  来源/openChaoWanVip
  页内行为/getVip 档位语义。
  下一步: allPlatformFuli
  其余平台子窗 (QQ/4366 等,
  外链只透出) 或其余
  common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- QQ 大厅特权窗三宿主
  QQLobbyPrivilegesWinSkin+
  QQLobbyPrivilegesTabSkin+
  YYLobbyPrivilegesGiftItemSkin
  (行皮肤复用 YY 版)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十七步, tips/common
  系统第三十六步):
  allPlatformFuli 盘点:
  YY 五窗+4366 窗已做,
  其余平台子窗未做
  (QQ/360/37/7game/Ku25/
  ludashi/platformFuli/
  sogou/tanwan 等 19 目录),
  本步选 QQ 大厅特权
  (PlayFunConfig id57
  icon_qqdating 入口)。
  dragDropUI apay_bg2_png+
  biaoti_qqdating 标题+
  banner_qqdating+两
  com_bg_kuang_6 scale9+
  btnScroller tabBar 复用
  QQ Tab (185x59 qq_bt1/2)+
  otherScroller otherList
  复用 YY GiftItem 行皮肤+
  noviceGrp (qqdt_meir_erji+
  noviceTitleImg+receiveBtn
  内联 fc_btn_2+receiveImg+
  redPoint+noviceList
  ItemBase 横排)+closeBtn
  61x57 内联 apay_x2。
  真实 PlatformQQConfig={}/
  LoginQQConfig={} 双空表
  (noviceList 不赋值残留、
  成长页 replaceAll([])
  清空), 样本注入合成配置/
  QQGiftInfo/level/isQQpf/
  loginWay。
  怪癖: isQQpf() 旧代码
  写死恒 false——RuleIcon
  入口永不挂、updateQQRed
  恒 0 页签红点永不亮、
  新手/每日 receiveBtn 恒
  disabled 态但 enabled
  未置 false 点之弹 Tips127、
  成长行只 enabled=false
  currentState 保持 "";
  open 末尾 send_32_7 只
  透出; setOpenIndex 先全隐
  五件, reward 缺 noviceList
  残留上一页不清, 其余 idx
  五件全隐两表残留,
  PlatformQQConfig null
  新手/每日页读 reward 抛
  (标题已换) 成长页
  LoginQQConfig null 有守卫
  不抛; 礼包位非 0 非 1
  显示/点击/红点三口径
  不一致 (显示未领、点击
  静默、红点不红);
  成长行 onTouch 无守卫
  已领照样 send_32_9,
  type!=1 curDay 残留;
  updateQQRed 成长位计数
  逐条自增不看 id 与行按
  day=id 判位可错位;
  send_32_7/8/9/10 只透出。
  新增 15 项测试 (本文件
  15 项), 切片
  ?skin=qqlobby
  skinpage0-2 (0=QQ level50
  新手未领 clickReceive
  send32_8 后切成长页点
  已领行照样 send32_9,
  1=真实 isQQpf 恒假新手
  disabled 点领取 Tips127
  后切每日页, 2=全领已领图
  显后 tabTouch5 五件全隐
  残留), check
  qqlobby=sample[0-2|-empty]。
  真实核对: sample0
  节点137/Image 命中55
  缺失0/未赋值0/宿主缺失无/
  越界1, tabBar 3 项
  content 185x193,
  otherList 3 行 content
  662x360; sample1/2
  节点53/命中21/未赋值0;
  sample-empty 节点32/
  命中10/未赋值10;
  yychaowan 回归不变
  (sample0 节点183/命中67/
  未赋值0)。全套
  1357/1357, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  RedDotControl 内部/ItemBase
  data setter/QQGiftInfo
  来源/propSet.mBjV() 语义/
  MouseScroller 内部/isQQpf
  写死恒假是渠道裁剪还是
  残留。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/
  QQVipFuLi/360/37 等,
  外链只透出) 或其余
  common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- QQ 超级会员福利窗双宿主
  QQVipFuLiSkin+QQVipCodeSkin
  (二维码子窗主窗 EXML 不引用)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十八步, tips/common
  系统第三十七步):
  allPlatformFuli/QQFuli 盘点
  剩蓝钻/QQVipFuLi/QQVipCode,
  本步选最小 QQVipFuLi
  (PlayFunConfig id77
  icon_4366VIP level30
  openDay1, 标题 biaoti_4366vip
  与图标均复用 4366)。
  dragDropUI apay_bg2_png+
  banner_qqdating1+bg_qqvip_png+
  rechargeBtn/copyBtn/codeBtn
  三钮 137x56 Btn26Skin
  (tq_btn+iconDisplay)+
  lab/lab2/qqLabel+closeBtn
  61x57 内联 apay_x2; 子窗
  QQVipCodeSkin 无宽高
  percent100 (dialogMask+
  bg_tipstc2_png+titleLabel
  vip客服微信二维码+
  weixincode_qq_png+
  dialogCloseBtn btn_guanbi3/4),
  按 viewSkinClass 另建清单
  合并。真实累充
  getRechargeSum=AP_DRAW_YB_COUNT,
  kfQQ 渠道注入样本合成。
  怪癖: RuleIcon checkShowIcon
  写死恒 false 入口永不挂;
  showLimit=10000 恰达即显,
  未达 lab 用 language_System102
  「显示我的微信号」文案
  (QQ 版 System96 未用),
  qqLabel 未达也先赋 kfQQ
  仅 visible 遮, copy/code
  灰化 filters 但 enabled
  不动点之弹 System98,
  rechargeBtn 永不灰化
  onPay("") 空参只透出;
  复制/二维码以 qqLabel.visible
  为门非直接查累充, 复制无
  「复制成功」提示只透出,
  皮肤默认 qqLabel 显 open
  绑钮抛时门误开; lab 达标
  隐 text 残留不清;
  getPayer 缺 updateData 抛
  (lab2/qqLabel 已赋)。
  新增 14 项测试 (本文件
  14 项), 切片
  ?skin=qqvipfuli
  skinpage0-2 (0=累充12000
  已达 clickCopy 后 clickCode
  开二维码子窗, 1=累充3000
  need7000 灰化点复制弹
  System98, 2=累充9999 need1
  点二维码弹 System98 后
  点充值 onPay), check
  qqvipfuli=sample[0-2|-empty]。
  真实核对: sample0
  节点30/Image 命中12
  缺失0/未赋值0/宿主缺失无/
  子节点10/越界4 (子窗皮肤
  无宽高靠 percent100, 清单
  0 宽居中坐标负值),
  Btn26 iconDisplay 空串占位3;
  sample1/2 节点20/命中8/
  未赋值1/越界0;
  sample-empty 节点20/
  命中8/未赋值8;
  qqlobby 回归不变
  (sample0 节点137/命中55/
  未赋值0)。全套
  1371/1371, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  kfQQ 注入来源/
  AP_DRAW_YB_COUNT 口径/
  Btn26Skin iconDisplay
  赋值时机/checkShowIcon
  恒假是渠道裁剪还是残留。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/
  360/37 等, 外链只透出)
  或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- 360 福利双宿主
  FuLi360WinSkin+
  Fuli360AttestationWinSkin
  (大玩家+实名认证, 两窗各自
  RuleIcon 入口互不引用,
  切片以认证窗 1027x690 为主
  清单、大玩家窗无宽高按
  viewSkinClass 合并)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百一十九步, tips/common
  系统第三十八步):
  allPlatformFuli 盘点:
  QQ 蓝钻剩主窗+4 行皮肤
  偏大, 360Fuli 目录仅此
  两窗为最小完整平台子窗
  (旧类合计约 5.3k 字符),
  本步选 360 双宿主
  (PlayFunConfig id80
  icon_360dawanjia level999
  pfIDArray[10001] 大玩家、
  id89 icon_360shiming level1
  认证)。大玩家
  bg_360dawanjia_png+descLab
  富文本 Common265+btnClose
  内联 huanying_x+btnGetGfit
  (拼写照录) 内联
  btn_lijilingqu+redPoint+
  itemList ItemBaseSkin;
  认证 dragDropUI+两
  com_bg_kuang_6 scale9+
  biaoti_smrz+closeBtn 内联
  apay_x2+infoGrp
  (bg_360smrzlb_png+descLab+
  itemList 复用
  FuLi4366ItemSkin+getBtn
  Btn0Skin+redPoint+
  receiveImg)+btnScroller
  tabBar 行皮肤跨平台复用
  FuliLuDaShiGiftTabSkin2。
  真实 Platform360Config={}
  空表 (reward1 缺
  replaceAll([]) 清空皮肤
  5 空项、authentication 缺
  itemList 永不赋值),
  样本注入合成配置/info。
  怪癖: 大玩家已领
  updateInfo 自动关窗,
  info 空红点保持皮肤默认
  显, btnGetGfit 点击无条件
  send_32_11, close 不调
  super (认证窗调) 两窗
  不一致, effArr 声明未用;
  认证 giftInfo open 快照
  空则永空且 updateInfo
  无守卫读 giftInfo.fcm 抛
  (三件已隐 desc 残留),
  updatePag 空函数单页签
  「认证礼包」切页无事;
  fcm getter _fcm 为 0 走
  window.userInfo.cm
  parseInt、userInfo 缺抛,
  fcm=2 时 desc 已认证/
  红点亮但点击判 fcm==1
  不成立走 ActorInfoFunction
  三口径不一致; 已领隐钮
  点击照弹 Tips152
  「已经领取过了手机礼包
  了」文案残留; 认证
  RuleIcon 已领检查顺手
  关认证窗带副作用, 大玩家
  已领仍挂点击走
  window.openDawanjia 外链
  只透出; send_32_11/14、
  ActorInfoFunction 只透出。
  新增 15 项测试 (本文件
  15 项), 切片
  ?skin=fuli360
  skinpage0-2 (0=合成配置
  未认证未领点认证领取走
  ActorInfoFunction 后点
  大玩家 send32_11, 1=已
  认证未领 send32_14(1,1),
  2=真实空表双已领大玩家
  自动关窗隐钮弹 Tips152),
  check fuli360=sample[0-2|-empty]。
  真实核对: sample0
  节点100/Image 命中37
  缺失0/未赋值0/宿主缺失无/
  子节点51/越界32 (大玩家
  皮肤无宽高合并清单 0 宽
  居中坐标负值), tabBar
  1 项 content 185x59,
  认证 itemList 2 项、
  大玩家 itemList 3 项;
  sample1 同 sample0
  节点100/命中37/未赋值0;
  sample2 节点27/命中9/
  未赋值2 (空表 itemList+
  自动关红点); sample-empty
  节点23/命中7/未赋值13;
  qqvipfuli 回归不变
  (sample0 节点30/命中12/
  未赋值0)。全套
  1386/1386, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  ItemBase 与 FuLi4366ItemView
  data 格式/reward1 与
  authentication 真实条目
  形状 (现网空表)/
  window.userInfo.cm 与
  ActorInfoFunction/
  openDawanjia 注入来源/
  Btn0Skin 与
  FuliLuDaShiGiftTabSkin2
  内部/level999 是渠道裁剪
  还是残留。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/
  37/7game 等, 外链只透出)
  或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- 7game 福利双宿主
  Fuli7GameVipWinSkin+
  Fuli7GameWXGiftWinSkin
  (超级 VIP+微信礼包两窗
  各自 RuleIcon 入口互不
  引用, 切片以 VIP 窗
  1027x690 为主清单、微信窗
  按 viewSkinClass 合并)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百二十步, tips/common
  系统第三十九步):
  allPlatformFuli 盘点:
  YY/QQ 大厅/QQ 超级会员/
  360 已做, 剩余 QQ 蓝钻
  主窗+4 行皮肤偏大、37
  主窗+4 礼包、ludashi/
  sogou/platformFuli 多窗,
  多平台单礼包皮肤
  (2144/feihuo/game2/yaodou
  等) 依赖 PlatformFuli 通用
  基类偏大; 7gameFuli 目录
  仅此两窗为最小完整平台
  子窗 (旧类合计约 4.8k
  字符+4 RuleIcon), 本步
  选 7game 双宿主
  (PlayFunConfig id81
  icon_4366VIP 借图照录
  VIP、id82 icon_wxhb 微信、
  id83 icon_7you_chaihongbao
  拆红包无 view、id84
  icon_7you_fuli 福利群无
  view, 均 pfIDArray[10001]
  level1)。VIP dragDropUI+
  biaoti_chaojivip+
  banner_7youvip_png+
  bg_7youjqfuli_png+closeBtn
  内联 apay_x2+rechargeBtn/
  copyBtn Btn26Skin+
  lab/lab2/qqLabel; 微信
  dragDropUI+biaoti_weixinlibao
  +wx_bg_7youxi_png+closeBtn
  内联 apay_x2+InputCode
  EditableText maxChars120
  prompt「<请输入激活码>」+
  wxBuyBtn Btn0Skin。
  真实 Platform7youxiConfig={}
  空表 limit 缺 need=NaN
  走达标分支零累充也显 QQ
  不灰, 样本注入合成
  limit/kfQQ (synthetic)。
  怪癖: 两窗 open 均不调
  super.open, close 传
  arguments 数组当单参;
  VIP lab 达标隐文案残留
  不清, copyBtn 灰化仍可点
  弹 System98, qqLabel 显时
  手机版弹「手机版暂不
  支持~」桌面复制 kfQQ 只
  透出, rechargeBtn
  onPay("") 只透出, kfQQ 缺/
  payer 空抛错序照录; 微信
  open 不调 updateActorInfo
  已领开窗不自动关、
  giftInfo 快照空点击无事,
  InputCode 只读永不赋值,
  空码静默无提示, wxBuyBtn
  名 buy 实兑换 send_26_63,
  post_26_80 结果 0 发
  send_32_11 与 360 大玩家
  领取同命令号跨平台复用,
  isWxGift=2 点击已领提示/
  post 真值关窗/RuleIcon
  判 1== 照挂三口径不一致;
  RuleIcon VIP/拆红包/福利群
  checkShowIcon 恒假永不挂
  (拆红包红点恒真无从亮,
  两外链 window.open
  webUrl/kfQQGroupUrl 只
  透出且恒假后到不了),
  微信已领检查顺手关窗
  带副作用、基类假时不关。
  新增 12 项测试 (本文件
  12 项), 切片
  ?skin=fuli7game
  skinpage0-2 (0=合成 limit
  未达标灰化弹 System98 后
  微信有码 send26_63+
  post26_80(0) send32_11,
  1=达标显 QQ 复制只透出+
  已领弹 Tips124, 2=真实
  空表 NaN 显 QQ+post32_4
  已领自动关微信窗),
  check fuli7game=sample[0-2|-empty]。
  真实核对: sample0
  节点27/Image 命中11
  缺失0/未赋值1 (InputCode
  只读)/宿主缺失无/子节点10/
  越界0; sample1 同
  节点27/命中11/未赋值1;
  sample2 节点17/命中7/
  未赋值1/子节点0 (自动关);
  sample-empty 节点17/命中7/
  未赋值11; fuli360 回归
  不变 (sample0 节点100/
  命中37/未赋值0)。全套
  1398/1398, 未 live 复连,
  像素对照仍待 (无 chromium)。
  未核清: gIRYTi 基类调用序/
  Main.vZzwB.kfQQ 与
  window.webUrl/kfQQGroupUrl
  注入来源/limit 真实条目
  形状 (现网空表)/Btn26Skin
  与 Btn0Skin 内部/
  post_26_80 结果码语义/
  icon_4366VIP 借图是残留
  还是共用。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/
  37/Ku25/sogou 等, 外链只
  透出) 或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自
  决定、不重复催问。
- sogou 福利双宿主
  FuliSogouVipWinSkin (超级
  VIP 1027x690) +
  FuliSogouWeixinWinSkin
  (微信礼包 1027x690, 两窗
  各自 RuleIcon 入口、互不
  引用, 切片以 VIP 窗为主
  清单、微信窗按
  viewSkinClass 合并; 主窗
  id94 与微端窗不在本步)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百二十一步, tips/common
  系统第四十步):
  allPlatformFuli 盘点:
  game2 单礼包皮肤依赖
  PlatformFuli 通用基类偏大,
  Ku25 双窗含 4.5k 大窗,
  sogou VIP+微信双宿主为
  最小完整独立子窗 (旧类
  合计约 4.5k 字符+2
  RuleIcon), 本步选 sogou
  双宿主 (PlayFunConfig
  id94 icon_sgyxdt 主窗、
  id95 icon_wxhb 微信、id96
  icon_4366VIP 借图照录 VIP,
  均 pfIDArray[10001]
  level1)。VIP dragDropUI+
  biaoti_chaojivip+
  banner_sougouvip+
  bg_sougouvip_png+closeBtn
  内联 apay_x2+rechargeBtn/
  copyBtn Btn26Skin+lab/
  qqLabel (无 lab2); 微信
  dragDropUI+biaoti_weixinlibao
  +bg_sogouwxlb_png+closeBtn
  内联 apay_x2+InputCode
  EditableText maxChars120
  prompt「<请输入激活码>」+
  wxBuyBtn Btn0Skin。
  真实 PlatformSogouConfig={}
  空表 limit 缺 need=NaN
  走达标分支零累充也显 QQ
  不灰, 样本注入合成
  limit/showLabValue
  (synthetic; qqLabel 旧类
  构造器硬编码真号不入仓)。
  怪癖: 两窗 open 均不调
  super.open, close 传
  arguments 数组当单参;
  lab 达标隐文案残留不清,
  copyBtn 灰化仍可点弹
  System98, qqLabel 显时
  手机版弹「手机版暂不
  支持~」桌面复制
  showLabValue 只透出且无
  成功提示, rechargeBtn
  onPay("") 只透出, payer
  空抛错序照录; 微信 open
  giftInfo 快照在绑钮前、
  不调 updateActorInfo 已领
  开窗不自动关, post_32_24
  原地复用同一 info 对象
  快照非空更新可见、快照空
  post 后仍 null 点击无事,
  InputCode 只读永不赋值,
  空码静默无提示, wxBuyBtn
  名 buy 实兑换 send_26_63,
  post_26_80 结果 0 发
  send_32_24(loginWay) 拉
  信息非领取 (loginWay 由
  window.userInfo 派生),
  isWxGift 真值 post 自动
  关窗; 两 RuleIcon
  checkShowIcon 均基类&&
  info 才挂、已领照样挂无
  关窗副作用 (与 7game 微信
  已领摘图标不同), 无红点
  覆写走基类。
  新增 13 项测试 (本文件
  13 项), 切片
  ?skin=fulisogou
  skinpage0-2 (0=合成 limit
  未达标灰化弹 System98 后
  微信有码 send26_63+
  post26_80(0) send32_24,
  1=达标显 QQ 复制只透出+
  已领弹 Tips124, 2=真实
  空表 NaN 显 QQ+
  postSogouGift 已领自动关
  微信窗),
  check fulisogou=sample[0-2|-empty]。
  真实核对: sample0
  节点26/Image 命中11
  缺失0/未赋值1 (InputCode
  只读)/宿主缺失无/子节点10/
  越界0; sample1 同
  节点26/命中11/未赋值1;
  sample2 节点16/命中7/
  未赋值1/子节点0 (自动关);
  sample-empty 节点16/命中7/
  未赋值10; fuli7game 回归
  不变 (sample0 节点27/
  命中11/未赋值1/子节点10)。
  全套 1411/1411, 未 live
  复连, 像素对照仍待
  (无 chromium)。
  未核清: gIRYTi 基类调用序/
  showLabValue 真号不入仓/
  limit 真实条目形状 (现网
  空表)/Btn26Skin 与
  Btn0Skin 内部/post_26_80
  结果码语义/icon_4366VIP
  借图是残留还是共用/sogou
  主窗与微端窗未做。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/
  37/Ku25/sogou 主窗等, 外链
  只透出) 或其余 common
  小皮肤 (bar1Skin/btn11Skin
  等); 分发签名/UI 双套/
  网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- sogou 福利微端窗
  FuliSogouMicroWinSkin (微端礼包
  739x424, 单宿主+RuleIcon; sogou
  主窗 FuliSogouWin id94 与其
  Binding/Novice/Level/Login
  礼包子窗不在本步, 拆宿主先做微端) 1:1
  赋值层+切片接线 (2026-12-31, 1:1
  界面重写第一百二十二步, tips/common
  系统第四十一步): allPlatformFuli 盘点
  QQ 蓝钻主窗+4 行偏大、37 主窗+4 礼包、Ku25
  含 6.4k 大窗、game2/iqiyi 等单礼包依赖
  PlatformFuli 通用基类, sogou
  微端窗为最小完整独立子窗 (旧类约 2.8k
  字符+RuleIcon); PlayFunConfig
  无微端条目 (sogou 只有 id94 主窗/id95
  微信/id96 VIP),
  FuliSogouMicroRuleIcon
  类存在但无配置引用照录,
  主窗内是否挂此窗未核清。dragDropUI
  bg_zhuanshupifu_png+rewards
  List ItemBaseSkin
  横排+receiveImg
  apay_yilingqu+receiveBtn 内联
  lingqu_bt+microDownBtn
  Btn31Skin icon
  txt_djxz+closeBtn 内联
  apay_x2+redPoint。真实
  PlatformSogouConfig={} 空表
  reward2 缺 rewards 赋空列表, 样本注入合成
  reward2 两行 (synthetic)。怪癖:
  open 不调 super.open, 三件先全隐再按
  FuliSogouInfo.loginWay==3
  显领取钮否则显下载钮, 非微端红点须 flag!=1 且
  payer 等级 mBjV()>50; info
  空三件全隐且显钮已显后读 microGiftFlag 抛
  (绑钮/rewards 未到); config
  缺赋空列表不抛 (与 VIP 窗 limit 抛不同);
  已领口径不一致——open 红点/receiveImg 按
  flag==1、RuleIcon isGetAllMicro
  按 flag!=0 摘图标并关窗 (flag=2
  开窗红点照显 receiveImg 不显),
  receiveBtn 只判 loginWay==3 已领照样
  send_32_25 无提示; microDownBtn 调
  MicroDownFunction+isDown=1+FzTZ.reporting
  MICROTERMS_DOWNLOAD 第三方上报只透出;
  closeBtn 关窗后
  window.loginWay!=1 (与
  FuliSogouInfo.loginWay 不同源,
  index.js 写 1) 且 isDown==0
  再触发下载+上报且不置 isDown; close 传
  arguments 数组、置 giftInfo=null;
  RuleIcon
  OGsurv=[post_26_28,postSogouGift]、无红点覆写。新增
  13 项测试 (本文件 13 项), 切片
  ?skin=fulisogoumicro
  skinpage0-2 (0=loginWay3
  未领显领取钮+红点合成 reward2 两行
  clickReceive send32_25,
  1=非微端等级51 显下载钮+红点真实空表
  clickMicroDown 只透出后关窗不再弹, 2=已领
  receiveImg 显红点隐已领照样
  send32_25), check
  fulisogoumicro=sample[0-2|-empty]。真实核对:
  sample0 节点36/Image 命中15
  缺失0/未赋值0/宿主缺失无/子节点0/越界0
  (rewards 展开 2 项), sample1
  节点18/命中5/未赋值0/越界0, sample2 同
  sample1, sample-empty
  节点18/命中5/未赋值9; fulisogou 回归不变
  (sample0
  节点26/命中11/未赋值1/子节点10)。全套
  1424/1424, 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: gIRYTi
  基类调用序/主窗是否挂微端入口/reward2 真实行形状
  (现网空表)/mBjV 等级口径/Btn31Skin
  内部/MicroDownFunction
  页面注入方/post_32_25 结果语义/flag=2
  来源。下一步: allPlatformFuli 其余平台子窗
  (QQ 蓝钻/37/Ku25/sogou 主窗等,
  外链只透出) 或其余 common 小皮肤
  (bar1Skin/btn11Skin 等);
  分发签名/UI
  双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- Ku25 超级 VIP 窗
  Ku25SuperVipSkin (1027x690,
  单宿主+RuleIcon; Ku25 主窗
  Ku25BoxRewardsWin id91 五页签
  不在本步, 拆宿主先做超级 VIP)
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百二十三步, tips/common
  系统第四十二步): allPlatformFuli
  盘点 QQ 蓝钻主窗+4 行偏大、
  37 主窗+4 礼包、sogou 主窗+
  礼包子窗、game2/tanwan/
  shunwang 等单礼包依赖
  PlatformFuli 通用基类、
  鲁大师 VIP 码窗近乎纯静态,
  Ku25 超级 VIP 为最小完整
  独立子窗 (皮肤 1275B+旧类
  约 2k 字符+RuleIcon);
  PlayFunConfig id92
  view=Ku25BoxSuperVipView
  icon=icon_4366VIP 借图
  pfIDArray[10001]。dragDropUI
  apay_bg2_png+biaoti_chaojivip+
  banner_ku25vip+bg_ku25vip_png+
  closeBtn 内联 apay_x2+
  rechargeBtn/copyBtn Btn26Skin
  (copyBtn 0.75 缩放)+qqLabel
  皮肤默认硬编码文本 (真号
  不入仓)。真实
  PlatformKU25Config={} 空表
  limit 缺失 showLimit=
  undefined 恒不达标 qq 恒隐,
  样本合成 limit/kfQQ
  (synthetic)。怪癖: open
  不调 super.open, 绑
  recharge/close/copy 三钮后
  qq 先隐再读 config.limit
  (config 缺在此抛三钮已绑),
  累计充值>=limit (等号达标)
  才赋 kfQQ 并显、未达标
  text 不动皮肤默认残留隐藏;
  copy 未显弹 language_System98、
  显且手机版弹暂不支持、
  显且非手机复制只透出弹
  复制成功; rechargeBtn
  onPay("") 空参支付只透出;
  close 解绑三钮 qq 显隐/文本
  不复位; RuleIcon
  checkShowIcon 恒假红点恒 0
  (id92 入口图标永不挂照录)。
  新增 13 项测试 (本文件
  13 项), 切片
  ?skin=ku25supervip
  skinpage0-2 (0=合成达标 qq
  显复制成功+onPay 只透出,
  1=真实空表 qq 恒隐复制弹
  System98, 2=等号达标+手机版
  复制不支持), check
  ku25supervip=sample[0-2|-empty]。
  真实核对: sample0 节点15/
  Image 命中7 缺失0/未赋值0/
  宿主缺失无/子节点0/越界0,
  sample1 同节点15/命中7/
  未赋值1 (qqLabel.text 未赋),
  sample2 同 sample0,
  sample-empty 节点15/命中7/
  未赋值6; fulisogoumicro
  回归不变 (sample0 节点36/
  命中15/未赋值0/子节点0)。
  全套 1437/1437, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  gIRYTi 基类调用序/limit
  真实值 (现网空表)/
  getRechargeSum 口径/kfQQ
  注入来源/Btn26Skin 内部/
  language_System98 文案/
  icon_4366VIP 借图是残留
  还是共用/RuleIcon 恒假时
  id92 入口实际可达性。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/37/
  Ku25 主窗/sogou 主窗等,
  外链只透出) 或其余 common
  小皮肤 (bar1Skin/btn11Skin
  等); 分发签名/UI 双套/
  网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- VIP 客服二维码窗三宿主
  QQVipCodeSkin /
  VIP4366CodeSkin /
  FuliLuDaShiVipCodeSkin
  1:1 赋值层+切片接线
  (2026-12-31, 1:1 界面重写
  第一百二十四步, tips/common
  系统第四十三步):
  allPlatformFuli 主窗
  (QQ 蓝钻/37/Ku25 主窗/
  sogou 主窗) 偏大, 三个
  VIP 码子窗同构最小完整
  拆子窗先行。无 PlayFun
  入口/RuleIcon, 父窗
  codeBtn 门控 qqLabel.visible
  (QQ/4366) 或 wxLabel.visible
  (鲁大师) 假只弹 System98。
  怪癖: percent100 无
  setPostData; initUI 无赋值,
  open 不调 super 只绑
  dialogCloseBtn; onClick
  不看 target 任意点击都关窗;
  close 传 arguments 数组+
  $onClose+解绑, 鲁大师版
  有游离表达式
  t.FuLi4366MicroWin; 照录;
  鲁大师无 titleLabel/二维码
  图节点 (宽352, 码疑在 bg
  内未核清), QQ/4366 宽420
  标题与码图全皮肤静态。
  新增 13 项测试, 切片
  ?skin=vipcode skinpage0-2
  (0=QQ open, 1=4366 任意
  点击关窗, 2=鲁大师 close,
  皮肤文件随页切换), check
  vipcode=sample[0-2|-empty]。
  真实核对: sample0 节点10/
  Image 命中4 缺失0/未赋值0/
  宿主缺失无/越界9 (皮肤
  percent100 设计0x0 口径),
  sample1 同节点10/命中4/
  未赋值0, sample2 节点8/
  命中3/未赋值0/越界7,
  sample-empty 未赋值1;
  ku25supervip 回归不变
  (sample0 节点15/命中7/
  未赋值0/越界0)。
  全套 1450/1450, 未 live
  复连, 像素对照仍待
  (无 chromium)。未核清:
  gIRYTi 基类调用序/无
  setPostData 默认打开位置/
  $onClose 语义/鲁大师 bg
  是否含二维码/父窗门控细节。
  下一步: allPlatformFuli
  其余平台子窗 (QQ 蓝钻/37/
  Ku25 主窗/sogou 主窗等,
  外链只透出) 或其余 common
  小皮肤 (bar1Skin/btn11Skin
  等); 分发签名/UI 双套/
  网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- 外部渠道窗代码删除 (2026-12-31, 楼主定「这些外部渠道都不要了」+
  「已做的渠道窗代码也删掉」): 删除 YY 五窗 (入口/微信红包/大厅特权/
  会员/超玩)、QQ 大厅特权+超级会员、360/7game/sogou 双窗+sogou 微端窗、
  Ku25 超级 VIP、4366 福利窗、VIP 客服二维码三宿主、平台福利合并面板、
  充值渠道变体五窗 (4366/F1/GameCat/QQ/QRCode) 的赋值层 20 个 src 文件+
  对应 19 个测试文件+切片 ?skin= 接线与平台福利面板 (含 index.html
  platformpanel)+check_skin_view 样本条目+config_tables 渠道配置视图;
  PLATFORM_QUERY_MSG 协议映射移入 platform4366.mjs。保留: 协议层
  platform4366.mjs (sys32 下行解码, 删了真实下发变未注册)、充值主窗+
  等待窗、游戏内 VIP/月卡。后续不做 allPlatformFuli 及一切外部渠道
  福利/特权窗, 只推进游戏本体界面与系统。全套测试 1450→1232/1232。
- common 物品格皮肤组七皮肤 1:1 赋值层 (2026-12-31, 1:1 界面重写
  第一百二十五步): ItemBaseSkin/ItemBaseSkin2/ItemSelectBaseSkin/
  ItemSlotSkin/ItemSlotSkin2/ItemSlotSkin3/ImageBaseSkin，此前各窗
  只引用皮肤名、无独立赋值层，本步补齐。宿主核旧: ItemBase 与
  SynthesisItemBase 同 ItemBaseSkin 不同 dataChanged (后者
  itemCount 永不显、count 原值不缩写、data 假 icon 残留);
  ItemSelectBase 嵌套 itemData + isSelect (data 假残留默认显);
  ItemSlot (setItem/resum/setEquipBg/setStengthenData/setGetProps,
  ItemBaseSkin2 为 GodEquip 四格宿主、bg 赋 source 仍隐,
  ItemSlotSkin3 为 GetProps 宿主、frame 赋 source 仍隐);
  ItemSlot2 extends ItemSlot (ItemSlotSkin2 setData, bg 从不赋,
  redDot type1 残留); ImageBase (ImageBaseSkin, buff_zz2 永不可见,
  CD 灰滤镜/rect 高/updateRect 收尾)。overLength/GOODS_COLOR 照录,
  sztgR/isSatisfyItemAct/buffCDInfo 注入未核清显形。新增 15 项测试,
  切片 ?skin=itemcell skinpage0-2 (0=ItemBase userItem 星5极品,
  1=SynthesisItemBase, 2=data 假清格), check
  itemcell=sample[0-2|-empty]。真实核对: sample 节点8/Image 命中5
  缺失0/未赋值0/宿主缺失无/越界0, sample1 未赋值2 (bestEquip/
  starLabel 从不碰), sample2 命中3 缺失0 空串1/未赋值0,
  sample-empty 未赋值6; 其余六皮肤真实文件节点6/10/9/8/5/4,
  Image 命中3/6/4/4/2/2 缺失均0, 越界1/0/2/2/3/0 (Skin3 无宽
  设计0x121)。全套 1247/1247 (1232+15), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清: sztgR 内部映射/isSatisfyItemAct
  内部/buffCDInfo 来源/ItemBaseSkin2 与 ItemSlotSkin3 是否有
  EXML 外动态宿主。下一步候选 (只本体): 其余 common 小皮肤
  (bar1-4Skin+RedDotSkin 组、Btn*Skin 组等)/role 等本体面板/
  交互层/像素对照; 分发签名/UI 双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- common 进度条/红点皮肤组五皮肤 1:1 赋值层 (2026-12-31, 1:1 界面重写
  第一百二十六步): bar1Skin/bar2Skin/bar3Skin/bar4Skin/RedDotSkin，
  此前各窗只引用皮肤名/宿主、无独立赋值层，本步补齐。宿主核旧:
  bar3 为 e:ProgressBar 三处 (ActivityWar pbTaskInt/pbTask、PersonalBoss
  slider)、bar4 一处 (VipView bar)，bar1/bar2 EXML/JS 均无引用疑死皮肤
  照录；RedDotSkin 为主题 default.thm 给 app.RedDotControl 的默认皮肤
  (EXML 126 处靠主题)。ProgressBar/Range 照录: thumb source 从不改、
  只按 value/maximum 裁 scrollRect (分母 maximum 非 max-min、maximum=0
  且 value=0 时宽 NaN、pbTask maximum 可赋 false 变 0)，labelFunction
  三口径 (默认 "v / m"/调用点 "v/m"/slider "v%")，value 经
  nearestValidValue 夹取取近，500ms slide 动画只透出。RedDotControl
  照录: updateShow 结果 1 红/2 橙/其余隐且 source 残留，setRedImg 只换图
  不拨 visible、非 1/2 全残留，无函数直接 updateShow 抛错，
  updateShowFunctions/showMessages 拆串查 ins() 方法、delay 500ms 守卫。
  新增 12 项测试, 切片 ?skin=barreddot skinpage0-2 (0=bar3 slash 50/200,
  1=bar3 percent 夹满, 2=RedDot 橙点显，皮肤文件随页切换), check
  barreddot=sample[0-2|-empty]。真实核对: sample 节点2/Image 命中1
  缺失0/未赋值0/宿主缺失无/越界1 (皮肤无宽高设计0x0)，sample1 同
  节点2/命中1/未赋值0，sample2 节点1/命中1 (common_chengdian)/未赋值0/
  越界1，sample-empty 未赋值2；其余三皮肤真实文件节点1/2/2、Image 命中
  均1 缺失0、越界0/1/1；itemcell 回归不变 (节点8/命中5/未赋值0)。
  全套 1259/1259 (1247+12), 未 live 复连, 像素对照仍待 (无 chromium)。
  未核清: bar1/bar2 是否有 EXML/JS 外动态引用/各 updateShowFunction
  内部判定/KHNO 定时器与监听内部/ProgressBar 动画帧曲线。下一步候选
  (只本体): 其余 common 小皮肤 (Btn*Skin 组等)/role 等本体面板/交互层/
  像素对照; 分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- common Btn*Skin 组三十二皮肤 1:1 赋值层 (2026-12-31, 1:1 界面重写
  第一百二十七步): Btn1-10/12-22/24-26/30-32/BtnResurrection/
  BtnTab/BtnTab1/BtnTab2/btn11Skin (common 目录全部 Btn*Skin),
  此前各窗只引用皮肤名/宿主、无独立赋值层，本步补齐
  (src/btn_skin_data.mjs)。宿主核旧: eui.Button 为主 (Btn9 EXML142/
  JS5 本体通用钮、Btn26 41 其中渠道36/本体5、Btn32 27、Btn30 6、
  Btn4 4、Btn22 2、Btn10 1、BtnResurrection EXML3/JS1);
  eui.ToggleButton Btn13/24/25; ItemRenderer/TabBar Btn3 ({data} 绑定)/
  BtnTabSkin2 (label 无绑定+redPoint 永不显)、Btn14 ShopBuyBtnView
  (JS 唯一引用)、Btn9 另 RankRightMenuItem 同皮; app.BtnItem
  (extends Component 非 Button) 宿 Btn15; app.ChatMenuBtnItem 宿 Btn2、
  app.UnfoldBtnItem 宿 Btn6 (皮肤 class btn6Skin 小写且无 states,
  JS skinName Btn6Skin 大写不一致照录)、app.FashionBtnItemView 宿
  Btn17-20 (部件 id=icon 非 iconDisplay, childrenCreated icon=""
  不落皮肤); Btn31 四引用全在 allPlatformFuli 渠道窗, 本体无宿主只
  登记不推进渠道窗; Btn1/5/7/8/12/16/21/BtnTab/BtnTab1/btn11
  EXML/JS 均无引用疑死皮肤照录 (btn11 class Main.Btn11Skin 与
  web/Btn11Skin 非 common 同名不同文件)。怪癖: Button label/icon
  先存值 partAdded 补落、Btn10 label/icon 默认隐赋了仍不显、
  多数皮肤无 disabled 态请求落基础属性、Toggle 选中无
  AndSelected 落 down、ItemRenderer 禁用 touch 仍 down (与 Button
  口径不同)、ShopBuy/Rank dataChanged 真值才赋且 data=null 读
  .source/.text 抛错、BtnItem setData lock/select/双色/destroy 清空。
  新增 12 项测试, 切片 ?skin=btn skinpage0-2 (0=Btn9 label 使 用,
  1=Btn24 Toggle 选中 down, 2=Btn15 lock+select 显, 皮肤文件随页
  切换), check btn=sample[0-2|-empty]。真实核对: sample 节点2/
  Image 命中1 缺失0/未赋值0/宿主缺失无/越界2 (Btn9 无宽高设计0x0),
  sample1 节点2/命中1/未赋值0/越界0, sample2 节点4/命中3/未赋值1
  (icon 从不赋)/越界4 (Btn15 无宽高), sample-empty 未赋值1;
  其余二十九皮肤真实文件节点1-5、Image 缺失仅 Btn1 t_b_bg2 与
  btn11 t_b_quanti 各1 (其余命中/空串占位照录), 越界0-3;
  barreddot/itemcell 回归不变 (节点2/命中1/未赋值0, 节点8/命中5/
  未赋值0)。全套 1271/1271 (1259+12), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清: 死皮肤是否有 EXML/JS 外动态引用/
  Btn6 大小写 skinName 运行时是否命中/BtnItem begin/end 读取方/
  各 Button 点击处理 (宿主窗本体)。下一步候选 (只本体): 其余
  common 小皮肤 (MainBtn*Skin 组/CommonBtnSkin/chatBtnSkin 等)/
  role 等本体面板/交互层/像素对照; 分发签名/UI 双套/网页版去留等
  楼主拍板项不擅自决定、不重复催问。
- common MainBtn*Skin 组八皮肤 1:1 赋值层 (2026-12-31, 1:1 界面重写
  第一百二十八步): MainBtnSkin/MainBtn2-8Skin (common 目录全部
  MainBtn*Skin), 此前主界面只引用皮肤名/宿主、无独立赋值层
  (MainBottom 图标表在 main_button_icons.mjs), 本步补齐
  (src/mainbtn_skin_data.mjs)。宿主核旧: app.MainButton3
  (extends eui.Button) 为 EXML 宿主 (MainBtnSkin 1 跨服钮/
  MainBtn2 2 phone/MainBtn3 6/MainBtn4 2/MainBtn5 7/MainBtn6 1/
  MainBtn7 12), app.MainButton (skinName=MainBtnSkin,
  updateShow 空) 为 RuleIconBase 默认 tar 本体用法、YY 渠道窗
  用法只登记不推进; MainBtn8 EXML/JS 均无引用疑死皮肤照录。
  八皮肤 states 均 up/down/disabled, iconDisplay down 态 y=1
  scale0.95。怪癖: setButtonInfo 直写 iconDisplay.source 不更新
  Button._icon 存值 (partAdded 补落可覆写)、imageLabel 假值只隐
  旧图残留、图标赋值与 PlayFunConfig 行无关而 tap/mouse 监听
  靠行挂、updateRed 1红2橙其余只隐 source 残留且配置缺失/
  updateClase 未设/redImage 缺失抛错、removeButton 不清 getRed、
  tapExecute(1) 快捷键 Tween down200ms 后 onClick 而真实触摸
  直达、onClick configid 3/40 继续 8/44/66 返回、phone 八处
  label="Button" 无 labelDisplay 永不显、MainBtnSkin/8 redImage
  默认显、MainBtn2 redImage 只有 source.up、RuleIcon 红点走
  tar.redDot 守卫而本组部件叫 redImage 永不落、txtCount/
  ingGrp/timeLab 非 MainButton3 本体赋值 (外部守卫/跨服逻辑)。
  新增 9 项测试, 切片 ?skin=mainbtn skinpage0-2 (0=MainBtn3
  setButtonInfo 角色, 1=MainBtnSkin 跨服 ingGrp 显, 2=MainBtn5
  updateRed 橙点, 皮肤文件随页切换), check
  mainbtn=sample[0-2|-empty]。真实核对: sample 节点4/Image
  命中3 缺失0/未赋值1 (redImage)/宿主缺失无/越界2, sample1
  节点6/命中3/未赋值2 (redImage/txtCount)/越界3, sample2
  节点3/命中3/未赋值0/越界1, sample-empty 未赋值3; 其余五
  皮肤真实文件节点2/2/3/3/3、Image 命中1/2/2/1/1 缺失
  0/0/1/1/0 (MainBtn6 默认 m_btn_map、MainBtn7 默认
  icon_haoyou 运行时换图前缺失照录), 越界0/1/1/0/0;
  btn/barreddot/itemcell 回归不变 (节点2/命中1/未赋值0,
  节点2/命中1/未赋值0, 节点8/命中5/未赋值0)。全套
  1280/1280 (1271+9), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: MainBtn8 是否有 EXML/JS 外动态
  引用/PlayFunConfig 各行 iconSkin 实际取值/txtCount 外部
  赋值是否落本组/KHNO 定时器内部。下一步候选 (只本体):
  其余 common 小皮肤 (CommonBtnSkin/chatBtnSkin/Button*Skin/
  CheckBox/HSlider/ViewBgWin 组等)/role 等本体面板/交互层/
  像素对照; 分发签名/UI 双套/网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- common 其余按钮小皮肤组十一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百二十九步): ButtonAttr/ButtonClose/ButtonReturn/ButtonUI/
  CloseButton/CommonBtn/chatBtn/ChatBtnMenu/ChatBtnBigMenu/
  ShortcutKeyBtn/RuleButton (Btn*/MainBtn* 两组后 common 剩余按钮类),
  此前各窗只引用皮肤名/宿主、无独立赋值层，本步补齐
  (src/misc_btn_skin_data.mjs)。宿主核旧: eui.Button ButtonClose
  EXML5 (内嵌 btn_close 内联皮 btn_guanbi 三态同图)/CloseButton EXML6
  (down 态 btn_guanbi2, 两处 label="Button" 一处 label="取  消"
  icon="btn_0" 但无 labelDisplay/iconDisplay 部件只存值永不显);
  app.ButtonStateElement (extends eui.Button) 宿 CommonBtnSkin
  (EXML1 ButtonRoleSkin 内嵌+JS1, bg/bg0 空图 bg0 只 down 显,
  redDot 默认隐); app.ChatMenuItem 宿 ChatBtnMenu (List
  itemRendererSkinName, 数据五串 chat_t_*_1, dataChanged
  btnIcon.source=data)、app.ChatWinMenuItem 宿 ChatBtnBigMenu
  (labelDisplay.text=data, 默认 text="button");
  app.ShortcutKeyView (extends BaseView) 宿 ShortcutKeyBtn
  (EXML 十二处全在注释内不生效, 代码建 btnArr 用);
  ButtonAttr/ButtonReturn/ButtonUI/chatBtn/RuleButton EXML/JS
  均无引用疑死皮肤照录 (chatBtn tarText 与 app.ChatBtnItem 同名
  部件但无 skinName 证据链, 只登记疑似宿主)。怪癖:
  ButtonStateElement setBackFunc 第三参忽略、childrenCreated 按
  btnId 且 targetObj 是 RoleView 才设 redDot 红点函数 (12 个 btnId
  映射, 6 设 param=职业 7 param=null)、setImagePath null 不清除
  残留且 down 图靠后缀 2、onClickFunc 未开放读 SystemOpen[btnId]
  .name 配置缺失抛错、destroy 不清 targetObj; ShortcutKeyView
  id/label setter 互斥切换 (id 越界回退 anjian_sz, label 显字隐图)、
  destory 旧拼写且不清 labelDisplay; ChatBtnItem data null 读
  .selected 抛错。新增 10 项测试, 切片 ?skin=miscbtn skinpage0-2
  (0=CommonBtn setImagePath btn_js_zb, 1=ShortcutKeyBtn id6
  anjian_q+effect 显, 2=ChatBtnMenu dataChanged chat_t_2_1,
  皮肤文件随页切换), check miscbtn=sample[0-2|-empty]。真实核对:
  sample 节点3/Image 命中2 缺失0/未赋值1 (redDot)/宿主缺失无/越界1,
  sample1 节点4/命中3/未赋值0/越界1, sample2 节点2/命中2/未赋值0/
  越界0, sample-empty 未赋值3; 其余八皮肤真实文件节点1-10、Image
  全命中 (chatBtn tarText 空串占位1), 越界0-1; mainbtn/btn 回归不变
  (节点4/命中3/未赋值1, 节点2/命中1/未赋值0)。全套 1290/1290
  (1280+10), 未 live 复连, 像素对照仍待 (无 chromium)。未核清:
  五疑死皮肤是否有 EXML/JS 外动态引用/chatBtnSkin 与 ChatBtnItem
  链接/ButtonRoleSkin 宿主窗赋值。下一步候选 (只本体): 其余
  common 小皮肤 (CheckBox/HSlider/ViewBgWin 组/SelectInput/
  moneyPanel 等)/role 等本体面板/交互层/像素对照; 分发签名/UI
  双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- common 窗框小皮肤组十一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十步): ViewBgWinSkin/ViewBgWin1-7Skin/UIViewBgWinSkin/
  UIViewFrameSkin/UIViewFrameSkin2 (各系统窗 dragDropUI 窗框),
  此前各窗只引用皮肤名/宿主、无独立赋值层，本步补齐
  (src/view_frame_skin_data.mjs)。宿主核旧: app.UIViewFrame
  (extends eui.Component, 构造只设 touchEnabled, 无默认 skinName,
  皮肤全由 EXML dragDropUI 给; ViewBgWin1 EXML17、5 EXML12、
  7 EXML10、4 EXML7、6 EXML6、2/3/UIViewBgWin 各 EXML1
  (Bag/Npc/Role), UIViewFrame EXML11 其中 1 处注释内有效 10
  (currentState default5/13/12/9/7/6/10), Frame2 EXML2
  (GetProps default/ShortcutKeySet default4); ViewBgWinSkin
  七态合一版 EXML/JS 均无引用疑死皮肤照录, 实际用拆分单态版)。
  怪癖: ViewBgWin2/3 与 Frame2 default4 的 txt_name 默认隐、
  setTitle 赋了永不显 (背包/NPC/快捷键窗), setTitle 守卫缺失
  静默跳过不抛, setFunc 定义但调用点 0、_func 恒空,
  setCurrentState 默认参只认 undefined、null/states 外值照设,
  Frame default 态 btn_close 隐而 btn_bg 只 default 显、
  bg 只 default14 显、txt_name default3 无此部件/default9 隐,
  Frame2 states 首态 default1 非 default, UIViewBgWin
  btn_close 在左上外侧 x=-41.34, ViewBgWin2 皮肤高 570 与
  Group 529、6 皮肤高 300 与 Group 301 不一致, partAdded 只
  btn_close 挂 tap+begin 两监听、begin 只停冒泡、tap 播 VIEW
  音效后按 _parent.parent 是否层关窗、_parent 空不关,
  destroy 摘监听清 parent 回池但不清 _func, bg/btn_bg JS
  无赋值恒默认图。新增 10 项测试, 切片 ?skin=viewframe
  skinpage0-2 (0=ViewBgWin1 setTitle 首领, 1=UIViewFrame
  default5+setTitle 成就, 2=Frame2 default4+setTitle 快捷键
  隐标题, 皮肤文件随页切换), check
  viewframe=sample[0-2|-empty]。真实核对: sample 节点8/Image
  命中2 缺失0/未赋值1/宿主缺失无/越界5, sample1 节点13/
  命中6/未赋值3/越界13 (Frame 无基础宽高设计0x0), sample2
  节点10/命中3/未赋值2/越界3, sample-empty 未赋值2; 其余
  八皮肤真实文件节点均8、Image 命中2 缺失0、越界5-7;
  miscbtn/mainbtn 回归不变 (节点3/命中2/未赋值1, 节点4/
  命中3/未赋值1)。全套 1300/1300 (1290+10), 未 live 复连,
  像素对照仍待 (无 chromium)。未核清: ViewBgWinSkin 合一版
  是否有 EXML/JS 外动态引用/currentState 设 states 外值时
  EUI 实际落点/VbTul 层类本体。下一步候选 (只本体): 其余
  common 小皮肤 (CheckBox/HSlider/SelectInput/moneyPanel/
  ActWleFareTab/monsterTalk 等)/role 等本体面板/交互层/
  像素对照; 分发签名/UI 双套/网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- common 其余控件小皮肤组七皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十一步): CheckBox2/CheckBox3/HSlider1Skin/SelectInputSkin/
  moneyPanelSkin/ActWleFareTabSkin/MonsterTalkSkin (common 目录除外部
  渠道 YYPlatformFuLiWinSkin 外剩余控件皮肤, 此前各宿主窗只引用皮肤
  名/部件, 本步补齐 src/common_control_skin_data.mjs)。宿主核旧:
  CheckBox2 EXML19/CheckBox3 EXML5 全 e:CheckBox (无 labelDisplay,
  label 只存值永不显, disabled 图与 down 同为勾选图, CheckBox3
  min34x36 大于皮肤 25x24); HSlider1Skin EXML5 设置页五条 e:HSlider
  经 app.ComHSlider 包裹 (HsValue 标签 floor 取整、滑杆存原值,
  onChange 只改标签、onChangeEnd 才派 SET_HSLIDER, 容器空不 init
  赋值抛错, destory 旧拼写不清 hSlider/hsLab, 设置页 range 0/100
  第5条 type21); SelectInputSkin EXML3 app:SelectInput (构造不设
  skinName, dataProvider 包 ArrayCollection, itemRenderer 默认皮肤
  MainSelectItem, onClikcItem 旧拼写回调后恒 hide, showView 一帧后
  才挂 stage tap 防自关, direction 2==t 宽松等切 group top/bottom,
  close 清回调回池 list 但 dataProvider 不清); moneyPanelSkin EXML9
  +JS 代码建1 app:moneyPanel (setData 行缺残留不清, 1<=e<5 按行 id
  查 iconArr 四图否则 n.icon 强转串, hover 重复挂监听, setCount
  富文本原文透出, moneyMove 悬停 TIPS_MONEY); ActWleFareTabSkin
  EXML1 活动福利 tabItem 渲染器 app.SignAwardTabItem (dataChanged
  signData=data 后读 tabName, data 空抛错已置空, flqd_tab2 盖层
  down 态隐, redPoint 无 skinName/img 子件 visible 真也不显图);
  MonsterTalkSkin EXML0/JS1 app.MonsterTalkView (touch 全关, open
  缺参 undefined 照赋, 8000ms 定时重复 open 不重置, close 残留
  txtDesc)。新增 10 项测试, 切片 ?skin=commoncontrol skinpage0-2
  (0=CheckBox2 selected, 1=moneyPanel setData+setCount, 2=MonsterTalk
  open, 皮肤文件随页切换), check commoncontrol=sample[0-2|-empty]。
  真实核对: sample 节点2/Image 命中1缺失0/未赋值0/宿主缺失无/越界1,
  sample1 节点4/命中2/未赋值0/越界2, sample2 节点4/命中2/未赋值0/
  越界4, sample-empty 未赋值1; 其余四皮肤真实文件节点1/2/3/4、
  Image 全命中, 越界0/2/3/0; viewframe 回归不变 (节点8/命中2/
  未赋值1)。全套 1310/1310 (1300+10), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: eui.CheckBox/HSlider/TabBar 内部状态落点/
  NumericalIcon 真实行/MainSelectItem 皮肤本体/RedDotControl 主题
  默认皮肤。下一步候选 (只本体): 根目录小皮肤 (bloodBar 组/Btn0/
  Btn11/Btn23/UIView2 等)/其余本体目录面板/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- web 根目录小皮肤组十二皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十二步): Btn0Skin/Btn11Skin/Btn23Skin/GameFightSceneSkin/
  UIView2Skin/bloodBarSkin/bloodBarSkin2-6/bloodyelskin (web/ 根目录
  全部皮肤, 此前仅作其他宿主测试夹具引用, 本步补齐
  src/root_skin_data.mjs)。宿主核旧: Btn0 EXML77 (渠道窗26只登记
  不推进/本体51) e:Button 只有 iconDisplay 无 labelDisplay label
  永不显; Btn11 EXML9 (UIView2 四钮+debugView 五钮) 无 iconDisplay
  icon 永不显、底图恒空串; Btn23 EXML10 (CreateRole2/ZhuanZhi
  job+boy/girl) 宿主 e:Button 非 ToggleButton, selected 态靠
  CreateRoleView2.updateRole 手动设 currentState, gameMode1 时
  job1/3 隐、job2 借 job1 label 且 selected.source=login_zs_1;
  GameFightScene EXML0/JS1 app.GameSceneView (_mapgBgImge 旧拼写,
  initUI 关 touch 挂 map, 滚动钳制 visible/x/y, source 不改);
  UIView2 EXML0/JS0 疑死 (btn3-6 全隐、x302/445 溢出宽212);
  bloodBar EXML0/JS1 app.CharNameLabel (构造建 ProgressBar 后立刻
  设 labelDisplay.size, 只 addChild 名字标签 _hpBar 未见挂树,
  updateHp 上限钳制无下限、updateMaxHp 不刷新 value);
  bloodBar2 EXML6 无 labelDisplay, bloodBar3 EXML2/4 EXML1 label
  visible=false 赋了不显, bloodBar5/6 EXML各1 默认文案 "58/199"
  残留, ProgressBar 标签默认公式 value+" / "+maximum;
  bloodyel EXML0/JS0 疑死黄条。新增 10 项测试, 切片 ?skin=rootskin
  skinpage0-2 (0=Btn23 selectJob gameMode1, 1=bloodBarSkin5
  setValue 58/199, 2=GameFightScene mapBg, 皮肤文件随页切换),
  check rootskin=sample[0-2|-empty]。真实核对: sample 节点5/Image
  命中3缺失0/未赋值1/宿主缺失无/越界2, sample1 节点3/命中1/
  未赋值0/越界0, sample2 节点2/命中1/未赋值0/越界0,
  sample-empty 未赋值3; 其余九皮肤真实文件节点1/3/5/3/2/3/3/3/3、
  宿主缺失均无; commoncontrol 回归不变 (节点2/命中1/未赋值0)。
  全套 1320/1320 (1310+10), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: CharNameLabel _hpBar 是否别处挂树/
  UIView2 与 bloodyelskin 动态引用/eui.Button 状态落点。下一步
  候选 (只本体): 其余本体目录面板 (CreateRole/Warehouse/role 等)/
  交互层/像素对照; 分发签名/UI 双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- eui_skins 根目录默认主题小皮肤组十皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十三步): ButtonSkin/HScrollBarSkin/ProgressBarSkin/
  ProgressBarSkin1/RadioButtonSkin/ScrollerSkin/ScrollerSkin1/
  TextInputSkin/VScrollBarSkin/VScrollBarSkin1 (eui_skins 根目录全部
  皮肤, 此前仅作主题默认/宿主部件引用, 本步补齐
  src/eui_default_skin_data.mjs)。盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test 提及者 290 (含 allPlatformFuli 渠道 91 只登记
  不推进, 主面板多以路径引用故提及法高估剩余); 本组最小成组本体
  小皮肤故先补。宿主核旧: default.thm generateEUI2.skins 把
  Button/HScrollBar/TextInput/ProgressBar/RadioButton/Scroller/
  VScrollBar 七宿主默认指到本组, 另指 CheckBox/HSlider/Panel/
  ToggleSwitch/VSlider/ItemRenderer 六文件在根目录不存在残留照录;
  ProgressBar1/Scroller1/VScrollBar1 为显式变体。怪癖: ButtonSkin
  EXML18 无底图、label 在前 icon 在后盖住、三态无视觉差异;
  HScrollBar 13x7 但 minHeight8, VScrollBar 16x14 但 minHeight20
  且 thumb horizontalCenter2 偏右; ProgressBarSkin EXML1 底/ thumb
  track_pb/thumb_pb 资源索引缺失, ProgressBarSkin1 EXML0/JS0 疑死
  宽30 thumb 固定宽4; RadioButton EXML2 六态、红点三 unselected
  态隐、label 只 upAndSelected 隐其余 selected 态仍显、无
  iconDisplay; Scroller EXML2 竖条 right-8 溢出, Scroller1 EXML2
  竖条 right0+autoVisibility=false 恒显; TextInput EXML4 底图
  source="" 恒空、Rect 底被注释、disabled 红字 0xe50000、prompt
  四态走 eui getCurrentState; VScrollBar1 EXML1 thumb top0/bottom0
  满高。新增 10 项测试, 切片 ?skin=euidefault skinpage0-2
  (0=RadioButton setSelected, 1=TextInput prompt, 2=Scroller
  scroll 溢出, 皮肤文件随页切换), check
  euidefault=sample[0-2|-empty]。真实核对: sample 节点4/Image
  命中2缺失0/未赋值0/宿主缺失无/越界3, sample1 节点3/命中0
  空串1/未赋值0/越界2, sample2 节点2/Image0/未赋值0/越界1,
  sample-empty 未赋值1; 其余七皮肤真实文件节点2/2/3/3/4/2/2,
  ProgressBarSkin Image 缺失2、其余命中或空串, Scroller1 嵌套
  展开 VScrollBar1; rootskin 回归不变 (节点5/命中3/未赋值1)。
  全套 1330/1330 (1320+10), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: 主题六缺失文件映射落点/ProgressBar1 与
  VScrollBar1 thumb 约束冲突实际尺寸/Scroller right-8 裁剪。
  下一步候选 (只本体): 其余本体目录面板 (CreateRole/Warehouse/
  role 等未覆盖小组)/交互层/像素对照; 分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自决定、不重复催问。
- CreateRole 目录四皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十四步): CreateRole2Skin/SwitchPlayerSkin/
  SwitchPlayerItemSkin/ChangeNameViewSkin (web/CreateRole 目录
  全部皮肤, 此前仅 Btn23 组提及 CreateRoleView2 宿主行为,
  本步补齐 src/create_role_skin_data.mjs)。盘点: EXML 共 615,
  类名未在现有 src/tools/slice/test 提及者 282 (含
  allPlatformFuli 渠道约 91 只登记不推进, 提及法高估剩余);
  activityWelfare 三皮肤主窗 102 节点偏大, CreateRole 四窗
  合计约 59 节点为剩余最小成组本体小组。四皮肤 EXML 引用均
  0、JS skinName 赋值各 1。宿主核旧: CreateRole2
  app.CreateRoleView2 (group 按舞台高缩放, job/boy/girl 构造
  直写 selected.source, open closeButton 宽松等 1==arg0,
  gameMode1 job1/3 隐+job2 借 label 与 login_zs_1 且 job 钮
  点击只播音 return, diceBtn 无 break 落穿 nameInput,
  closeButton 关窗传构造器 i, sendCreateRole 去空格只判定
  发送原文、空名弹「角色名不能为空！」, updateTiem/
  createRuselt 旧拼写倒计时自动建角、|code|==6 重随名,
  close 不销毁 createMc, nameInput maxChars7);
  SwitchPlayer app.SwitchPlayerView (标题/按钮「切换角色/
  创建角色」, selectRolId 宽松等定位, 空列表 roles[idx].
  select 抛错且标签未赋值, 角色>=3 Naoc 摘创建钮, 切换同
  角色弹「当前角色无需切换」+close(i) 怪癖、异角色改
  selectRolId 后 closesocket 重登只透出); SwitchPlayerItem
  app.SwitchPlayerItem (data 空首行抛错, levelLabel 职业名+
  转生+等级, hairImage name_<job>_<sex>, guildLabel 行会
  空显「无」); ChangeName app.ChangeNameWin (标题「修改
  名字」, open arg0 真值才设 itemID 传 0 残留, maxChars7,
  sure itemID0 静默/空名弹 Tips71/物品缺失静默/否则
  send_26_40 只透出, closeView 非 0 无事)。QQ/YY 文本过滤
  与 reporting/外报只记 pending 不复刻。新增 10 项测试,
  切片 ?skin=createrole skinpage0-2 (0=CreateRole2 open
  法师女, 1=SwitchPlayerItem dataChanged, 2=ChangeName
  open, 皮肤文件随页切换), check
  createrole=sample[0-2|-empty]。真实核对: sample 节点53/
  Image 命中12缺失0空串7/未赋值0/宿主缺失无/越界52
  (percent100 设计0x0), sample1 节点7/命中4/未赋值0/
  越界7, sample2 节点19/命中5/未赋值0/越界8,
  sample-empty 未赋值11; SwitchPlayerSkin 真实文件节点23/
  Image 命中4缺失0/越界5; euidefault 回归不变 (节点4/
  命中2/未赋值0)。全套 1340/1340 (1330+10), 未 live 复连,
  像素对照仍待 (无 chromium)。未核清: lEYZI.Naoc 摘除
  细节/s_255_4 与 s_255_6 协议本体/roleMc 特效资源/
  close(i) 实际关窗落点。下一步候选 (只本体): 其余本体
  目录面板 (activityWelfare/boss MagicBoss/result 等未覆盖
  小组)/交互层/像素对照; 分发签名/UI 双套/网页版去留等
  楼主拍板项不擅自决定、不重复催问。
- inspire 目录两皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十五步): InspireSkin/InspireItemSkin (web/inspire
  目录全部皮肤, 此前仅 fuben 组提及 InspireView 属交互层、
  activity 协议层解码 sinspire, 本步补齐
  src/inspire_skin_data.mjs)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test 提及者 280 (含 allPlatformFuli
  渠道只登记不推进, 提及法高估剩余); 本目录两皮肤合计约
  10 节点为剩余最小完整本体目录。宿主核旧: InspireView
  (474x71, EXML 引用 0/JS 1, initUI bottom323/
  horizontalCenter 字符串 "25", open 订阅 post_25_6 后回放
  info.item 逐条 refresh 且不重置 visible, refresh type==1
  显 inspire_1 其余任意值显 inspire_2 且另一件不隐藏,
  配置/inspire 缺失 costs 空残留、inspire 行缺失读 .costs
  抛错未显, close 传 arguments 数组+双件 destroy 置 null,
  close 后 refresh 抛错); InspireItemView (265x72,
  InspireItemSkin EXML 引用 2 全在主窗/JS 0,
  touchEnabled=false 只有 icon 可点, setData icon 按 type
  换 boss_gw_jb/yb、txtAdd ihUJ 时只显剩余次数、costs 只用
  首条 type0 查 StdItems 否则 NumericalIcon 行缺失抛错且
  消耗残留默认、txtConsume「消耗：      」六空格, 真实配置
  两档绑金 500000 图标 13009/元宝 10 图标 13123,
  onClick send_25_1 cInspire=8 只透出, destroy 清四件)。
  sinspire 错误码 1-5 对应 Tips83/65/66/67/68 已核旧。
  新增 11 项测试, 切片 ?skin=inspire skinpage0-2
  (0=Inspire open 双件, 1=InspireItem 元宝档, 2=ihUJ 绑金
  档, 皮肤文件随页切换), check
  inspire=sample[0-2|-empty]。真实核对: sample 节点14/
  Image 命中8缺失0/未赋值0/宿主缺失无/越界10 (子件赋值记
  runtimeData, 展开子清单标签仍皮肤默认), sample1 节点6/
  命中4/未赋值0/越界3, sample2 同, sample-empty 未赋值2;
  createrole 回归不变 (节点53/命中12/未赋值0)。全套
  1351/1351 (1340+11), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: ihUJ 旗本体语义/
  getActivityConfigById 选表规则/Naoc 摘除细节。下一步
  候选 (只本体): 其余本体目录面板 (changePowerful/
  gonggao/team/setup 下拉等未覆盖小组)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- changePowerful 目录两皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十六步): ChangePowerfulSkin/ChangePowerfulItemSkin
  (web/changePowerful 目录全部皮肤, 此前仅 auto_revive 组提及
  type6 打开 ChangePowerfulWin, 本步补齐
  src/change_powerful_skin_data.mjs)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test 提及者 278 (含 allPlatformFuli 渠道
  只登记不推进, 提及法高估剩余); 优先候选 gonggao/
  changePowerful 中本目录两皮肤合计约 11 节点、文件更小先补。
  宿主核旧: ChangePowerfulWin (426x478, EXML 引用 0/JS 1,
  构造 setPostData top55/left200, initUI itemRenderer=
  ChangePowerfulItemView+ArrayCollection+dragDropUI.setParent
  +setTitle(""), open 不调 super.open、MouseScroller.bind 后
  replaceAll(getPowerList), getPowerList 只收 openparam 真值且
  isCheckOpen 真的 tag、整数键升序 1/2/3/4 与配置书写序
  1/2/4/3 不同, close 传 arguments 数组+post_gaimItemView
  (10001) 只透出+unbind); ChangePowerfulItemView (369x98,
  EXML 引用 1 在主窗 itemRendererSkinName/JS 0, 构造不设
  skinName, power0-3 默认隐全挂 tap、移出舞台全摘,
  dataChanged 先全隐四件、data 假值图标/powerID/textFlow
  残留、tag 行缺图标残留、合格行 (isCheckOpen==1 且
  isCheckClose==0) 依次填 power[n] 绿下划线/无 buttonUI
  白字、超 4 件 power4 抛错前四件已赋, onTouch 以 powerID
  查行 buttonUI 五 type 开窗只透出)。isCheckOpen/Close 本体
  已核 (无玩家 open 恒假、阈值 0 跳过、close 达到即真)。
  真实配置 GrowTipsTagConfig 4 tag icon bq_icon_5/1/3/2、
  GrowTipsConfig tag1 六行 (zs<4 合格 1/2/3/4、zs>=4 换
  2/3/5/6 仍恰四件)/tag2 两行/tag3 三行/tag4 三行。
  新增 12 项测试, 切片 ?skin=changepowerful skinpage0-2
  (0=主窗 open 真实配置四 tag, 1=Item tag1 zs0, 2=Item
  tag1 zs4, 皮肤文件随页切换), check
  changepowerful=sample[0-2|-empty]。真实核对: sample
  节点46/Image 命中11缺失0/未赋值0/宿主缺失无/越界8
  (列表展开四件子标签逐件赋值), sample1 节点7/命中2/
  未赋值0/越界1, sample2 同, sample-empty 节点14/命中3/
  未赋值3; inspire 回归不变 (节点14/命中8/未赋值0)。
  全套 1363/1363 (1351+12), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: vKruVZ/fEHj 监听包装/mAYZL.open
  字符串 param1 解析类名/post_gaimItemView(10001) 消费方。
  下一步候选 (只本体): 其余本体目录面板 (gonggao/team
  剩余/setup 下拉等未覆盖小组)/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- gonggao 目录两皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十七步): GongGaoWinSkin/ShengQuNoticeWinSkin
  (web/gonggao 目录全部皮肤, 此前无独立赋值层; main 目录
  GongGaoView 公告页签窗不在本目录留待 main 组, 本步补齐
  src/gonggao_skin_data.mjs)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test 提及者 275 (含 allPlatformFuli
  渠道 91 只登记不推进, 提及法高估剩余); 本目录两皮肤
  合计约 7 节点为剩余最小完整本体目录。宿主核旧:
  GongGaoWin (宽418/无 height 属性, EXML 引用 0/JS 1,
  dragDropUI 是普通 Image bg_tipstc2_png 非 UIViewFrame,
  initUI 只给 sureBtn/closeBtn 挂 onClick, open
  if(arguments 数组) 恒真无参也赋 str.textFlow=
  qYVI(e[0]) 且按 str.height+113 居中 x/y 不调
  super.open, 调用方通知 type10 已开不重开, sure/close
  任一 close(this) 只透出, close 传 arguments 数组);
  ShengQuNoticeWin (426x300, EXML 引用 0/JS 1, initUI
  setParent+setTitle("公告")+noticeLab.text="" 清空
  默认宵禁文案, open 空体/onChange 空体、JS 内无
  open 调用点疑似死窗, close 同 arguments 数组)。
  qYVI 假值回空/无 <u> 转义/按 | 分段解析已核, 本层
  原文透出+纯文本粗提取记 pending。新增 11 项测试,
  切片 ?skin=gonggao skinpage0-2 (0=GongGao open 合成
  公告文, 1=ShengQu initUI 清空, 2=ShengQu 未 initUI
  默认宵禁文案, 皮肤文件随页切换), check
  gonggao=sample[0-2|-empty]。真实核对: sample 节点13/
  Image 命中3缺失0/未赋值1 (dragDropUI 恒未赋)/宿主缺失
  无/越界11 (皮肤无 height 设计高0), sample1 节点10/
  命中2/未赋值0/越界7, sample2 节点10/命中2/未赋值2,
  sample-empty 未赋值4; changepowerful 回归不变 (节点46/
  命中11/未赋值0)。全套 1374/1374 (1363+11), 未 live
  复连, 像素对照仍待 (无 chromium)。未核清: vKruVZ
  监听包装/qYVI 分段语法/str.height 实测排版高/
  ShengQuNoticeWin 实际触发方。下一步候选 (只本体):
  其余本体目录面板 (team 剩余/setup 下拉/main 剩余等
  未覆盖小组)/交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、不重复催问。
- mainServerInfo 目录一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十八步): MainServerInfoWinSkin (web/mainServerInfo 目录
  全部皮肤, 此前无独立赋值层; char/otherplayer 为空壳皮肤 JS 无
  引用, 先做有宿主的区服信息窗)。盘点: EXML 共 615, 类名未提及
  239 (含渠道只登记不推进, 提及法高估剩余)。宿主核旧:
  MainServerInfoWin (660x677, EXML 引用 0/JS 1, OPENVIEW_CENTER,
  initUI dragDropUI default7+setParent、title「区服信息」,
  open 参数全忽略不调 super: serverID 真值拼「当前服务器：S<n>」、
  sectionOpenDay 真值拼「开服天数：第|C:0x28ee01&T:<n>|天」、
  combineServerCount 真值且天数>=8 拼「当前合服次数：<n>」,
  再 for-in 遍历 ServerInfoConfig 后合格者覆盖 s (非最大阈值,
  行 null 抛错、ServerInfo 缺失拼 undefined 照录), 全文
  contentLabel.textFlow=qYVI(n); close 传 arguments 数组+
  $onClose+dragDropUI.destroy 置 null)。GlobalData 三字段默认
  0, serverID/sectionOpenDay 由 26/28 下发 (global.mjs 已接),
  combineServerCount 全 JS 无赋值点合服行恒不显示。真实
  ServerInfoConfig 五键 1/8/25/50/85 版本说明, config_tables
  补 serverInfoConf 原表透出 (缺表 null 与空表区分)。入口
  MainServerInfoRuleIcon 只设刷新订阅无 checkShowIcon 覆写。
  新增 11 项测试, 切片 ?skin=mainserverinfo skinpage0-2
  (0=开服30天合服1版25, 1=开服7天合服行不拼版1, 2=三字段
  全0空文), check mainserverinfo=sample[0-2|-empty]。真实核对:
  sample 节点20/Image 命中8缺失0/未赋值0/越界0/版本键25,
  sample1 版本键1, sample2 版本键null, sample-empty 未赋值3;
  gonggao 回归不变 (节点13/命中3/未赋值1)。全套 1385/1385
  (1374+11), 未 live 复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 分段语法/UIViewFrame default7 帧细节/
  combineServerCount 外部注入方。下一步候选 (只本体):
  其余本体目录面板 (caution/multiVersion/setup 下拉/team
  剩余/main 剩余等未覆盖小组)/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- caution 目录一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百三十九步): CautionViewSkin (web/caution 目录
  全部皮肤, 此前无独立赋值层; 本体通用确认窗,
  CautionView.show 全 JS 调用点 50 处, 本步补齐
  src/caution_skin_data.mjs)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test/README 提及者 237 (含
  allPlatformFuli 渠道只登记不推进, 提及法高估剩余);
  本目录一皮肤为剩余最小完整本体目录之一 (同为
  一皮肤的 char/otherplayer 为空壳 JS 无引用,
  multiVersion 疑三端互通留后)。宿主核旧:
  CautionView (800x800, EXML 引用 0/JS 1, percent
  100x100, skinName 只在 initUI 赋, 皮肤无 states 而
  currentState="normal" 照设, open 参数全忽略不调
  super 只绑三钮+checkBox 回调; 静态 show type 真值
  先查内存 _cautionObj 不再提示 (无持久化/不上服),
  已勾且回调非空直达回调不开窗, type 唯一非零
  COMPOSE=1 合成两调用点其余默认 0; setCautionLabel
  check 可见=type>0、string 才 qYVI 否则 textFlow
  原样、options 钮名/标题真值才覆盖省略残留、
  cautionLabel.visible 不恢复; showContent 无调用点,
  setCautionContent 隐文案+子件按 480 宽居中累积
  不移除、check/cautionType 残留; onTap confirm/
  cancel 先回调后关窗 (抛错关窗不到达)、dialogClose
  只关、checkBox 仅 type 真值写内存; close 解绑三钮
  不解 checkBox、回调置 null 其余全残留)。
  新增 13 项测试, 切片 ?skin=caution skinpage0-2
  (0=普通确认 type0 check 隐, 1=合成确认 type1
  check 显+钮名标题覆盖, 2=content 子件 200x100
  文案隐), check caution=sample[0-2|-empty]。真实核对:
  sample 节点26/Image 命中6缺失0/未赋值3
  (dialogMask/bg/titleLabel 恒未赋)/宿主缺失无/越界0,
  sample1 未赋值2, sample2 未赋值4 (checkLabel
  残留未赋), sample-empty 未赋值9;
  mainserverinfo 回归不变 (节点20/命中8/未赋值0)。
  全套 1398/1398 (1385+13), 未 live 复连, 像素对照仍待
  (无 chromium)。未核清: qYVI 分段语法/currentState
  无 states 落点/SetUpCheckBoxEui selected 内部/
  showContent 触发方。下一步候选 (只本体):
  其余本体目录面板 (multiVersion/setup 下拉/team
  剩余/main 剩余等未覆盖小组)/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- guanzhi 目录一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百四十步): GuanZhiSkin (web/role/guanzhi 目录全部
  皮肤, 此前无独立赋值层; 本体官职窗双宿主同皮, 本步补齐
  src/guanzhi_skin_data.mjs)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test/README 提及者 236 (含
  allPlatformFuli 渠道只登记不推进, 提及法高估剩余);
  本目录一皮肤为剩余最小完整本体目录之一 (char/otherplayer
  空壳 JS 无引用, multiVersion 疑三端互通留后, microterms
  微端下载不推进)。宿主核旧: GuanZhiSkin (912x646, EXML
  引用 0/JS 2, gNextList EXML itemRendererSkinName 亦写
  FourImagesAttrItemCurSkin 照录、JS 换 Next 渲染器类);
  GuanZhiView (自己) 与 OtherPlayerGuanZhiView (他人只读)
  构造只设 skinName, initUI 只建 costArr; 自己 open 参数全
  忽略不调 super, 标题「加官进爵」, 订阅 post_8_1/8_4/8_3/
  post_g_0_7/postMoneyChange, getPropsTxt(txt_get,932) 后
  textFlow 覆写「<u>获取道具<u>」未闭合照录且 visible 被
  updateCostList 按下一官职行覆写; updateView 当前/下一
  属性逐条 getItemAttStrByType(attr,attrs) 无 isNext,
  双列同走当前分支全名、76 型空串过滤, office0 无当前行
  cur 列隐/cur 图残留, levelLabel circle>0「需要等级：
  <circle>转<levellimit>级」否则半角冒号「需要等级:
  <levellimit>级」色不够 0xe50000 否则 0xe5ddcf, 满级
  isMaxLab 显/箭头隐/curGzImage.x=366/gCurList.x=392
  不恢复; updateCostList 红点=getOfficeRed、消耗
  FourImagesCostItem 余额/需求; levelUp 不足 Tips119、
  缺口 onGetProps 开 GaimItemWin (type2 缺口硬编码 932)
  否则 send_26_67 只透出; 他人 open 无 txt_get 赋值/订阅/
  updateCostList, costArr 恒空、txt_get 非满级默认显空文、
  levelLabel/redPoint 不碰, close 只 super.close(arguments
  数组), 自己 close 另摘监听解绑。真实 OfficeConfig 28 行。
  新增 13 项测试, 切片 ?skin=guanzhi skinpage0-2
  (0=自己官职1转生等级够红点显, 1=自己官职0无当前行
  等级不够, 2=他人官职28满级只读), check
  guanzhi=sample[0-2|-empty]。真实核对: sample 节点54/
  Image 命中13缺失0/未赋值0/宿主缺失无/越界5 (空态同5,
  窗框设计), 属性3/3 消耗2; sample1 节点45/命中10/
  未赋值1 (curGzImage 残留), sample2 节点43/命中12/
  未赋值1 (redPoint 不碰), sample-empty 节点31/未赋值14;
  caution 回归不变 (节点26/命中6/未赋值3)。全套 1411/1411
  (1398+13), 未 live 复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 分段语法/RedDotControl 内部/
  getOfficialPositicon 数据源/UIViewFrame 帧细节。
  下一步候选 (只本体): 其余本体目录面板 (zhuanzhi/
  scStarcraft/setup 下拉/team 剩余/main 剩余等未覆盖
  小组)/交互层/像素对照; 分发签名/UI 双套/网页版去留等
  楼主拍板项不擅自决定、不重复催问。
- zhuanzhi 目录一皮肤 1:1 赋值层 (2027-01-01, 1:1 界面重写
  第一百四十一步): ZhuanZhiSkin (web/zhuanzhi 目录全部
  皮肤, 此前无独立赋值层; 本体转职/转性窗单宿主双模式,
  本步补齐 src/zhuanzhi_skin_data.mjs, config_tables 补
  transferConfig 视图)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test/README 提及者 235 (含
  allPlatformFuli 渠道只登记不推进, 提及法高估剩余);
  本目录一皮肤为剩余最小完整本体目录之一 (char/
  otherplayer 空壳 JS 无引用, multiVersion 疑三端互通
  留后, microterms 微端下载不推进)。宿主核旧:
  ZhuanZhiSkin (1021x650, EXML 引用 0/JS 1, dragDropUI
  纯底图 jobchange_bg 非 UIViewFrame, label2 皮肤旧文
  initUI 被 tips2 覆写, strList ResonateItem2Skin,
  job1-3/boy/girl Btn23Skin); ZhuanZhiView 构造
  _selectJob=1/_selectSex=0, initUI 五钮 selected.source
  login_*_1 + label2=tips2[gameMode] (只 initUI 赋残留)
  + strList 渲染器 ResonateItem2Render; open 参数全忽略
  不调 super, strList=tips1[gameMode].split(",") (模式
  越界旧抛错中断), select 取当前职业性别, 模式1 建
  roleMc/selectMc 入 roleGrp (重开累积), updateRole
  选中态/职业介绍 language_Common_55/标题组显隐按模式
  (模式1 job2/3 隐 + job1.x=job2.x, 回模式0 不恢复
  残留照录, selectJob 越界旧抛错), CD=zhuanZhiCD
  (0/3 尾 u32) 未到 cdTime textFlow 显、过期只隐
  textFlow 残留; btn_operation 无修改弹 Tips187,
  有修改 CautionView.show(189 拼性别职业+tips3) 回调
  send_0_28 只透出 (客户端不查 CD/转职卡); close
  模式1 才销毁模型 (未建过旧抛错)。真实
  TransferConfig tips1/2/3 双模式、CD 86400、转职卡
  1010/永久 1011。新增 16 项测试, 切片 ?skin=zhuanzhi
  skinpage0-2 (0=模式0 法师女 CD 未到, 1=模式1 转性
  隐职业组, 2=模式0 战士男无 CD), check
  zhuanzhi=sample[0-2|-empty]。真实核对: sample 节点87/
  Image 命中26缺失0/未赋值3 (dragDropUI/roleGrp/
  label1 静态)/说明7条, sample1 节点72/命中21/
  未赋值2/说明2条, sample2 节点87/命中26/未赋值3,
  sample-empty 节点66/未赋值24; guanzhi 回归不变
  (节点54/命中13/未赋值0)。全套 1427/1427
  (1411+16), 未 live 复连, 像素对照仍待 (无
  chromium)。未核清: qYVI 分段语法/gameMode 取值
  来源/formatTimeNum 补零口径/create 模型资源落点。
  下一步候选 (只本体): 其余本体目录面板 (scStarcraft/
  ghost 剩余/setup 下拉/team 剩余/main 剩余等未覆盖
  小组)/交互层/像素对照; 分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自决定、不重复催问。
- scStarcraft 目录一皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十二步): ShaChengStarcraftWinSkin
  (web/scStarcraft 目录全部皮肤, 此前无独立
  赋值层; 本体沙城争霸窗单宿主三活动,
  本步补齐 src/shacheng_skin_data.mjs)。
  盘点: EXML 共 615, 类名未在现有 src/tools/
  slice/test/README 提及者 234 (含
  allPlatformFuli 渠道只登记不推进, 提及法
  高估剩余); 本目录一皮肤为剩余最小完整
  本体目录之一。宿主核旧:
  ShaChengStarcraftWinSkin (912x646, EXML
  引用 0/JS 1); initUI 标题「沙城争霸」+
  tabList TradeLineTabView/奖励 ItemBase
  渲染器; open 参数全忽略不调 super,
  actID=开服<=3?41 首沙:跨服?26:13,
  三 RoleInnerModel 重开覆盖不销毁,
  页签沙城争霸/活动说明, appoint/name
  先隐 imgModel 不碰, send_10_25/
  setActTimeCD/send_26_66/setTabGrp2Info/
  updateList(0) 序照录; updateName 空
  「沙城行会:暂无」isHaveGuild 不重置残留,
  updateTab1Info type4 城主/type3 双副位
  appoint 先显后隐、第三副位 imgModel3
  旧抛错; setActTimeCD notice+isCheckOpen
  +redDot「活动进行中」/TimeDetail 每日型
  与周型 CD、周日硬编码 3 天、分钟相等
  两支不入、未达 openDay 拼差可为负,
  getShaBaKeCD 时分补零秒丢弃; 页签二
  Ntipstext_2/3+rewards/czrewards
  (dukeRewadr/receliveBtn 拼写照录);
  receliveBtn send_10_24 只透出, goBtn
  恒弹「确定前往沙巴克？」toflyid 真值
  才 s_1_6+关窗只透出 (跨服 26 无
  toflyid); close 三 model destory 未
  open 旧抛错。真实活动 13/41 奖励 6/3
  toflyid 5/69、26 奖励 5/1。新增 20 项
  测试, 切片 ?skin=shacheng skinpage0-2
  (0=act13 周三 CD+城主双副位, 1=act41
  首沙, 2=act26 跨服周日), check
  shacheng=sample[0-2|-empty]。真实核对:
  sample 节点170/Image 命中69缺失0/
  未赋值0/宿主缺失无/越界14 (模型组窗框
  设计), sample1 节点170/命中69/未赋值4,
  sample2 节点143/命中54/未赋值4,
  sample-empty 节点81/未赋值23; zhuanzhi
  回归不变 (节点87/命中26/未赋值3)。
  全套 1447/1447 (1427+20), 未 live 复连,
  像素对照仍待 (无 chromium)。未核清:
  qYVI 分段语法/RoleInnerModel 内部/
  post_10_26 完整布局/redDot 来源。
  下一步候选 (只本体): 其余本体目录面板
  (ghost 剩余/setup 下拉/team 剩余/main
  剩余等未覆盖小组)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板
  项不擅自决定、不重复催问。
- ghost 目录剩余一皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十三步): GhostAutoViewSkin
  (web/ghost 目录五皮肤之一, 其余四
  此前已覆盖; 本体神魔自动修炼目标
  等级选择小窗, 本步补齐
  src/ghost_auto_skin_data.mjs)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 233 (含 allPlatformFuli
  渠道只登记不推进, 提及法高估剩余),
  本步后 232。宿主核旧:
  GhostAutoViewSkin (宽 470 无
  height, 窗框 ViewBgWin5Skin
  473x346, EXML 引用 0/JS 1);
  initUI 标题「神魔」+ sureBtn
  「确 定」/cancelBtn「取 消」
  (皮肤旧文两钮同为「确 定」,
  strLab 皮肤旧文「神魔字体」笔误
  open 覆写); open(id,name,lvMin,
  lvMax) curNum=lvMin, GhostView
  不存在消耗名空串、checkYes 勾选
  显「元宝」、未勾查
  demonsbodyConfig[id][lvMin] 行
  getItemIDByCost itemId2=首个
  非 type2 cost id (真实恒 970
  神魔结晶) 拼「消耗%s自动修炼
  神魔之体」, typeLab=name+「升到」,
  id 不在表旧抛错中断; add/jian
  ±1 钳 [lvMin,lvMax], 未 open
  先点 NaN 照录; sureBtn
  GhostView 存在才 upPost2(id,
  curNum) 只透出无论存在与否关窗,
  cancelBtn 只关窗。调用方
  ResonateItemRender 自动钮:
  isAuto 时任意行点击停自动不查
  id, 满级弹提示, 否则未开才
  open(+id,name,nLv+1,10)
  lvMax 硬编码; upPost2 后
  150ms 定时 send_31_2 只透出,
  元宝不足先停仍照发一拍怪癖
  头注照录。新增 16 项测试, 切片
  ?skin=ghostauto skinpage0-2
  (0=未勾元宝神魔结晶+加两级,
  1=勾元宝代替+下限钳制,
  2=lvMin=lvMax=10+确定透出),
  check ghostauto=sample[0-2|-empty]。
  真实核对: sample0-2 节点29/
  Image 命中5缺失0/未赋值2
  (add/jian 静态钮)/宿主缺失无/
  越界29 (皮肤无 height 设计高0
  口径), sample-empty 节点29/
  未赋值8; shacheng 回归不变
  (节点170/命中69/未赋值0)。
  全套 1463/1463 (1447+16), 未
  live 复连, 像素对照仍待 (无
  chromium)。未核清: qYVI 分段
  语法/StdItems[0] 是否存在/
  language_Tips85 全文。
  下一步候选 (只本体): 其余本体
  目录面板 (setup 下拉/team 剩余/
  main 剩余等未覆盖小组)/交互层/
  像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- setup 目录下拉四皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十四步): SetDropDownSkin/
  SetDropDownItemSkin/SetAIDropDown
  Skin/SetAIDropDownItemSkin (web/
  setup 目录此前未覆盖全部四皮肤,
  本体设置-保护技能下拉+设置-AI
  技能下拉, 本步补齐
  src/setup_dropdown_skin_data.mjs)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 233 (含 allPlatformFuli
  渠道只登记不推进, 提及法高估
  剩余), 本步后 229。宿主核旧:
  两宿主 SetDropDownView/
  SetAIDropDownView 同构 (EXML
  引用各 1/JS 类名各 5, states
  up/down, value 皮肤旧文「回城
  卷轴随」, 保护版 btn 恒隐/AI 版
  btn 可见均 touchEnabled=false);
  init up 态+list ITEM_TAP+本体
  tap+REMOVED_FROM_STAGE, onTap
  本体与 btn 状态各自独立翻转
  (失同步照录)+stopPropagation+
  stage 挂解, listSelect 查
  SkillConf/SkillsLevelConf[id][1]
  (不在表旧抛错/在表无 1 级行
  静默), AI 版只改名不发包,
  保护版名+图标+ywzle/send_17_5
  (4,dropIndex,id) 只透出;
  getEnabled=list.touchEnabled
  (up 假/down 真); 两 ItemView
  dataChanged 名(+图标) 守卫不中
  残留, AI 版取 [1] 丢弃缺表仍
  抛错。调用方死下拉怪癖:
  hp1Drop/hp2Drop touchEnabled/
  touchChildren=false 且全 JS 无
  setData/setDropIndex 调用, list
  恒空 dropIndex 恒 -1, 显示写死
  55 回城 skillicon_ty2/58 随机
  skillicon_ty5, 存量只纠正发包;
  isAutoReleaseArr2 visible=false
  且 JS 零引用整件死代码。新增
  20 项测试, 切片 ?skin=
  setupdropdown skinpage0-2
  (0=hp1 写死回城+存量58纠正
  透出, 1=保护下拉展开选随机,
  2=AI 下拉展开选回城), check
  setupdropdown=sample[0-2|-empty]
  (drawState 透传 down 展开
  list)。真实核对: sample 节点8/
  Image 命中3缺失0/未赋值2/越界8
  (皮肤无宽高设计0口径),
  sample1 节点14/命中5/未赋值1/
  越界14, sample2 节点11/命中2/
  未赋值1/越界11, sample-empty
  节点8/命中2/未赋值4; ghostauto
  回归不变 (节点29/命中5/
  未赋值2)。全套 1483/1483
  (1463+20), 未 live 复连, 像素
  对照仍待 (无 chromium)。未核清:
  ITEM_TAP 后 tap 冒泡关下拉事件
  序/Btn13Skin 展开/BaseView
  监听封装细节。下一步候选
  (只本体): 其余本体目录面板
  (team 剩余/main 剩余等未覆盖
  小组)/交互层/像素对照; 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- team 目录剩余两皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十五步): TeamMainViewSkin/
  TeamAddViewSkin (web/team 目录此前
  未覆盖的剩余两皮肤, team 目录收官,
  本体主界面小队条+邀请组队输入窗)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 229 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估
  剩余), 本步后 227。宿主核旧:
  TeamMainView (194x67, EXML 引用
  0/JS 类名 4, bg visible=false,
  gList TileLayout verticalGap2,
  left5/top230) 全 JS 无 open 调用、
  只有解散消息 close, 死小队条照录;
  open 只挂四监听不刷列表, update
  逐个 new TeamMainItemView+setData
  但 setData 空函数, 每项恒皮肤旧文
  「斩你个娃儿/4转125」, height=
  37+gList.height 写 bg.height 但
  bg 恒隐, close 清子项 teamArr=null
  height 残留。TeamAddView (478x344,
  EXML 引用 0/JS 类名 4, ViewBgWin5
  框+TextInput+ConfirmBtn「确 定」)
  initUI typeLb「请输入想要邀请入队
  的玩家名字」, setTxt 空函数, open
  不调父类、标题「邀请组队」+绑
  ConfirmBtn、输入不清残留, confirm
  trim 非空才 onSendInviteJoinTeam
  (0,原文未 trim) 只透出+关窗, 空/
  纯空白无提示不关窗; close destroy
  dragDropUI 置 null, 二次 close/
  再 open 旧抛错照录。调用方
  TeamView addBtn 唯一打开处。新增
  20 项测试, 切片 ?skin=teammainadd
  skinpage0-2 (0=小队条三成员恒旧文,
  1=邀请窗带空格确认原文透出,
  2=纯空白确认无操作), check
  teammainadd=sample[0-2|-empty]。
  真实核对: sample 节点4/Image 命中
  1缺失0/未赋值0/越界2, sample1
  节点21/命中5/未赋值1/越界8,
  sample2 节点21/命中5/未赋值1/
  越界8, sample-empty 节点4/命中1/
  未赋值2; setupdropdown 回归不变
  (节点8/命中3/未赋值2)。全套
  1503/1503 (1483+20), 未 live
  复连, 像素对照仍待 (无 chromium)。
  未核清: $onClose/HFTK/vKruVZ/fEHj
  封装细节/TileLayout 实测 gList
  高度/ViewBgWin5Skin 与 TextInputSkin
  展开细节。下一步候选 (只本体):
  其余本体目录面板 (main 剩余等未
  覆盖小组)/交互层/像素对照; 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- crystalIdentify 目录两皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十六步): CrystalIdentifyWinSkin/
  CrystalIdentifyItemSkin (web/
  crystalIdentify 目录全部两皮肤, 目录
  收官, 本体活动-水晶鉴定窗+鉴定项)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 227 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估
  剩余), 本步后 225。宿主核旧:
  CrystalIdentifyWin (912x646, EXML 引用
  0/JS 类名 4, ViewBgWin1 框+RuleTips
  ruleId31+playList TileLayout 2x2)
  initUI 标题「水晶鉴定」, open 不调父类
  挂六监听、args[0] 真才改 actID,
  updateList 查 ActivitiesConf 系+
  Activity<Type>Config+AppraisalMain
  Config[type], isCheckOpen 假 push null
  占位 idx 照递增, 任一缺失 dataProvider
  残留; 现行配置 PActivitiesConf[3]
  ActivityType2/Level999/isClosed1、
  Activity2Config[3] openView 字符串+
  999/999 无 buttoncolor、四行
  serveropenday 全 999/999, 现行四项全
  null 每项 allGrp 恒隐照录。appResult
  issure0 才 send_25_2+payResultMC,
  否则 Tips52 鉴定失败; close destroy+
  双置 null, 二次 close/再 open 旧抛错
  照录。CrystalIdentifyItemView (427x270,
  EXML 引用 1/JS 类名 3, 构造不设
  skinName 靠 itemRendererSkinName,
  itemId=302 硬编码) dataChanged 空只隐
  allGrp 残留, 真赋标题/数量/图标
  (302 精力水晶 icon13158)/剩余次数
  (id4 不限次数)/expLabel 取 data.tips,
  info 缺失整段残留、item 缺行旧抛错;
  gold 段红点须 buttoncolor 真 (现行无
  恒不赋) 且仅 id1 可亮, consumeGrp
  gold count>0 才显 (id1 为 0 恒隐),
  moneyImg 绑金 icon13009、moneyNum
  颜色白/红; txt_get 仅 idx0 每次重复
  绑+隐藏+getPropsTxt 透出。onClick
  次数不足 Tips53 先查, mexp 超 Tips56,
  转生上限 Tips55, id!=1 只查材料不查
  货币发 send_25_1(type,4,[id]), id1
  useNum>=5 才查货币 (材料不够优先
  Tips54, 货币不够 Tips58), 材料不足
  onGetProps 开 GaimItemWin 透出。新增
  20 项测试, 切片 ?skin=crystalidentify
  skinpage0-2 (0=鉴定窗混合开放 null
  占位, 1=项 id1 超值鉴定消耗隐,
  2=项 id4 不限次数货币不足红), check
  crystalidentify=sample[0-2|-empty]。
  真实核对: sample 节点94/Image 命中30
  缺失0/未赋值0/越界5, sample1 节点19/
  命中7/未赋值2/越界2, sample2 节点19/
  命中7/未赋值3/越界2, sample-empty
  节点14/命中2/未赋值2/越界5;
  teammainadd 回归不变 (节点4/命中1/
  未赋值0)。全套 1523/1523 (1503+20),
  未 live 复连, 像素对照仍待 (无
  chromium)。未核清: HFTK/vKruVZ/
  $onClose 封装细节/getPropsTxt/
  setRedImg/payResultMC 展开/
  ViewBgWin1Skin 与 Btn9Skin 展开细节/
  isCheckOpen 全条件。下一步候选
  (只本体): 其余本体目录面板 (main
  剩余/growway/timing/boss 剩余等未覆盖
  小组)/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项不
  擅自决定、不重复催问。
- growway 目录两皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十七步): GrowWaySkin/
  GrowWayRendererSkin (web/growway
  目录全部两皮肤, 目录收官, 本体
  成长之路窗+成长项渲染器)。盘点:
  EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 225 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估
  剩余), 本步后 223。宿主核旧:
  GrowWayView (947x无height, EXML
  引用 0/JS 类名 2, ViewBgWin1 框+
  tab CommonTarBtnWinSkin2+btnList
  TradeLineTabSkin+itemList
  GrowWayRendererSkin+左右翻页钮)
  initUI 标题「成长之路」, open 参数
  全忽略, 遍历 GrowWayTabConfig
  子行 title 末行胜出作页签数据,
  tabIdxAry 不清空重开重复追加,
  不设 tab.selectedIndex/不重置
  tabIdx 照录; updatePag 按钮
  {id:index,name:itemname,tabinfo
  浅拷贝}, pagMax=s.length 恒
  undefined 怪癖后被 updateItemList
  覆写, tabinfo 缺失 slice 抛错
  部分残留; updateItemList 页码钳制
  (pagMax0 时 pagIdx=-1 页码 0/0)、
  缺行 id 过滤、itemList 恒赋新集合
  (按钮缺失空表页码残留); close
  三 itemRenderer 置 null, 再 open
  不重设残留显形。GrowWayItem-
  Renderer (690x无height, EXML 引用
  1/JS 类名 3) dataChanged 先 Naoc
  移除 title/list/desc 三段, row=
  GrowWayConfig[data] 缺失在
  row.title 抛错三段已移除, title/
  items/desc 真才逐段 textFlow/
  ItemBase 列表重加 (空 title 不
  重加), 内层 ItemBase 品质/图标/
  数量/iseffect 派生、itemEff
  pending。现行真实配置 (check
  注入, 不入仓): 五页签
  czzl_tab_0..4 按钮 6/7/5/6/3,
  GrowWayConfig 46 行引用全命中
  (19-21 缺无人引用), 首开 1/1
  itemList=[1] 仅 desc, items 291
  件全 type0/count1 StdItems 全
  命中。新增 20 项测试, 切片
  ?skin=growway skinpage0-2
  (0=成长窗 open 首项仅 desc,
  1=项标题+items, 2=项三段齐,
  合成样本), check
  growway=sample[0-2|-empty]
  真实三表注入。真实核对: sample
  节点86/Image 命中39 缺失0/
  未赋值2/越界86 (皮肤无 height
  设计高 0 口径), sample1 节点170/
  命中72/未赋值1/越界168,
  sample2 节点17/命中4/未赋值0/
  越界15 pending itemEff,
  sample-empty 节点28/命中7/
  未赋值7/越界28; crystalidentify
  回归不变 (节点94/命中30/
  未赋值0)。全套 1543/1543
  (1523+20), 未 live 复连, 像素
  对照仍待 (无 chromium)。未核清:
  addChangingEvent/vKruVZ/fEHj/
  $onClose 封装细节/initUI 重跑与
  tab.selectedIndex 默认值/
  generateTextFlow1 差异/
  overLength 大数格式/子皮肤展开
  细节。下一步候选 (只本体): 其余
  本体目录面板 (main 剩余/timing/
  boss 剩余等未覆盖小组)/交互层/
  像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- timing 目录两皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十八步): ActivityTiming-
  Skin1/Skin2 (web/timing 目录全部
  两皮肤, 目录收官, 本体定时/等级
  活动弹窗)。盘点: EXML 共 615,
  类名未在现有 src/tools/slice/test/
  README 提及者本步前 222 (含
  allPlatformFuli 渠道 64 只登记
  不推进, 提及法高估剩余), 本步后
  220。宿主核旧: ActivityTimePop-
  Win1 (452x579, EXML 引用 0/JS
  类名 2, dragDropUI 为 Image
  timing_bg1 非 UIViewFrame 宿主
  从不赋值, itemList ItemBaseSkin
  内嵌 4 空 Object 占位) 与
  ActivityTimePopWin2 (506x405,
  无 itemList), 构造 clickParam=
  null/closeCD=30/popID=0。open
  每次重绑两钮, args[0] 假值残留
  旧 popID, PopupConfig 行真才赋
  title/desc textFlow/goBtn.label=
  buttondes+""/closeCD/(Win1)
  rewards/clickParam, 缺行整段
  残留; 末尾 updateTime 立即扣 1
  秒再挂每秒定时器 (显示恒少 1),
  closeCD 缺失 NaN 秒恒不自关,
  closeCD=1 open 即自关但定时器
  仍重挂。onClick goBtn 先
  clickResult 后恒关窗, type1/2
  Win1 ZbzdY 判重/Win2 直开差异
  照录, type3 两窗判重, type4
  空分支; close 不重置 popID/
  clickParam/旧文。调用方
  getPopViewData 按 ConditionType
  分 time/levelData, 时分/等级
  命中 isPop 一次性 open(view,id)。
  现行真实配置 (check 注入, 不
  入仓): PopupConfig 4 行全
  Win2/ConditionType2/levellimit
  999/closeCD60/rewards 空,
  Win1 现行无行引用。新增 20 项
  测试, 切片 ?skin=timing
  skinpage0-2 (0=Win1 合成行1
  奖励两格, 1=Win2 合成行2,
  2=Win1 合成行3 type3), check
  timing=sample[0-2|-empty]
  (0/2 真实行 Win2, 1 合成 Win1)。
  真实核对: sample 节点14/Image
  命中3 缺失0/未赋值2/越界0
  (cdLab 59秒), sample1 节点42/
  命中13/未赋值2/越界0 奖励格2,
  sample2 节点14/命中3/未赋值2/
  越界0, sample-empty 节点60/
  命中20/未赋值7/越界0 占位格4;
  growway 回归不变 (节点86/
  命中39/未赋值2)。全套
  1563/1563 (1543+20), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/
  fEHj/$onClose/KHNO 封装细节/
  qYVI 与 ruleRichSegments 差异/
  ArrayCollection(undefined) 语义/
  overLength 大数格式/isCheckOpen
  全条件/ItemBaseSkin 展开细节。
  下一步候选 (只本体): 其余本体
  目录面板 (main 剩余/shop 剩余
  两皮肤/boss 剩余等未覆盖小组)/
  交互层/像素对照; 分发签名/UI
  双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- boss 目录剩余三皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百四十九步): MagicBossInfo-
  ShowSkin/Skin2/Skin3 (web/boss
  目录剩余三皮肤, 本步收官, 本体
  归属 Boss 血条窗)。盘点: EXML
  共 615, 类名未在现有 src/tools/
  slice/test/README 提及者本步前
  220 (含 allPlatformFuli 渠道 64
  只登记不推进, 提及法高估剩余),
  本步后 217 (boss 3->0)。宿主核
  旧: MagicBossInfoShowView 构造
  按 fubenID==23 选 Skin2 否则 Skin
  (构造后不换), Skin 无 playerHp-
  Label/btnBOSS/btnPlayer 三部件,
  open/updatePlayerData 首行引
  btnPlayer 即抛错后续全不执行;
  MagicBossInfoShowView2 恒 Skin3,
  无 close 覆盖。怪癖照录: View
  扫实体表最后命中非宠物怪胜、
  playerHpBar value 不取 min 可超
  maximum、labelFunction boss 用
  overLength 形玩家用原样形、
  stopPlayerMc 误置 isPlayMc=true
  玩家 Mc 只播一次永不重播、close
  再 vKruVZ 重绑非解绑且不重置
  recog/isPlayMc/旧文、本人无
  propSet 早退 visible 不动、
  snatchPlayer 提示后保持待 PK
  模式; View2 bossAvatar/名字色
  从不赋值恒皮肤默认、归属 id
  相同不重发不隐藏、isBelong=0
  整段忽略不隐藏。现行真实配置
  (check 注入, 不入仓): Monster
  467 行, ascriptionopen=1 共 11
  行 (nameQuality 5 共 8/6 共 1/
  缺失 2), modelid 全有值。新增
  24 项测试, 切片 ?skin=magicboss-
  info skinpage0-2 (0=Skin2 Boss+
  归属, 1=Skin3 View2, 2=Skin
  open 抛错+Boss, 合成样本), check
  magicbossinfo=sample[0-2|-empty]
  (0/1 真实 Monster 归属怪行注入,
  2 合成)。真实核对: sample 节点
  29/Image 命中10 缺失0 空占位1/
  未赋值1/越界7, sample1 节点20/
  命中10/未赋值1/越界0, sample2
  节点18/命中5 空占位3/未赋值4/
  越界0 抛错显形, sample-empty
  节点18/命中5/未赋值9/越界0;
  timing 回归不变 (节点14/命中3/
  未赋值2)。全套 1587/1587
  (1563+24), 未 live 复连, 像素
  对照仍待 (无 chromium)。未核清:
  vKruVZ/fEHj/$onClose/HFTK 封装
  (含 Skin 缺部件传 undefined)、
  YUwhM 键序/isRange 范围口径/
  overLength 大数格式/bloodBar-
  Skin 展开/CharPet 判定/关注好友
  颜色源。下一步候选 (只本体):
  其余本体目录面板 (main 剩余13/
  activityWelfare 3/dimensionBoss
  3/shop 剩余2/role 子目录等未
  覆盖小组)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等
  楼主拍板项不擅自决定、不重复
  催问。
- shop 目录剩余两皮肤 1:1 赋值层
  (2027-01-01, 1:1 界面重写
  第一百五十步): ShopBatchBuySkin/
  ShopTarBtnItemSkin (web/shop 目录
  剩余两皮肤, 本步收官, 本体批量
  购买窗+商店页签皮肤)。盘点: EXML
  共 615, 类名未在现有 src/tools/
  slice/test/README 提及者本步前
  217 (含 allPlatformFuli 渠道 64
  只登记不推进, 提及法高估剩余),
  本步后 215 (shop 2->0)。宿主核
  旧: ShopBatchBuyView (478x346,
  EXML 引用 0/JS 皮肤名 1), 构造
  itemID/currentNum 全类未用,
  limitNum 默认 0; ShopTarBtnItemSkin
  (140x63, EXML/JS 引用均 0) 无宿主
  疑似孤儿皮肤, 只标 up/down 态、
  labelDisplay 无宿主恒空文。怪癖
  照录: open args[0] 假值残留旧四
  字段、initViewData 先读 e.shop.id
  后判空致配置行缺失首行抛错全不赋、
  maxNum=limitNum>-1?limitNum:
  Maxbatchbuy (无参首开 maxNum=0)、
  lbNum 恒重置 1、价格图标行缺失
  itemData 已赋后抛、type0 才
  textFlow 覆盖名描 (id=0/货币商品
  保留 sztgR 平文)、手输不钳制
  (超限/空串照算, add 反降回
  maxNum)、btnBuy 发包不关窗不校验、
  close destroy dragDropUI 不重置
  旧值。现行真实配置 (check 注入,
  不入仓): ShopConfig 199 行,
  batchbuy 真 143 行, Maxbatchbuy
  1 共 93/99 共 21/999 共 29。新增
  22 项测试, 切片 ?skin=shopbatchbuy
  skinpage0-2 (0=批量窗合成行11+
  add10, 1=页签 down 态, 2=行缺失
  抛错), check
  shopbatchbuy=sample[0-2|-empty]
  (0 真实 ShopConfig 首个 batchbuy
  type0 行注入)。真实核对: sample
  节点51/Image 命中14 缺失0 空占位4/
  未赋值7/越界5 (真实行 shopId93
  maxNum999 lbNum11 总价968),
  sample1 节点3/命中2/未赋值1/越界0,
  sample2 节点51/命中14/未赋值15/
  越界5 抛错显形, sample-empty
  节点51/命中14/未赋值16/越界5;
  magicbossinfo 回归不变 (节点29/
  命中10/未赋值1)。全套
  1609/1609 (1587+22), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/fEHj/
  $onClose/MouseScroller 封装细节/
  qYVI 与 ruleRichSegments 差异/
  dragDropUI destroy 后 initUI 重跑/
  ItemBaseSkin 展开细节/页签皮肤
  历史宿主/overLength 大数格式。
  下一步候选 (只本体): 其余本体
  目录面板 (main 剩余13/
  activityWelfare 3/dimensionBoss
  3/role 子目录等未覆盖小组)/
  交互层/像素对照; 分发签名/UI
  双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- dimensionBoss 目录三皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十一步): DimensionBossSkin/
  DimensionBossListItemSkin/
  DimensionBossRoleInfoSkin
  (web/dimensionBoss 目录三皮肤, 本步
  收官, 本体次元首领窗+奖励项+人数牌)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者本步前
  215 (含 allPlatformFuli 渠道 64
  只登记不推进, 提及法高估剩余),
  本步后 212 (dimensionBoss 3->0)。宿主核
  旧: DimensionBossView (984x676,
  EXML 引用 0/JS 皮肤名 1),
  DimensionBossListItem (270x182,
  EXML 引用 3 全在主窗 rewardItem1/2/3),
  DimensionBossRoleInfo (225x300,
  EXML 引用 0/JS 皮肤名 1)。怪癖
  照录: Serial 找不到残留旧
  bossConfig、表空首开 btn_go 已赋后
  bossConfig.timeslot 抛错、非活动时段
  actTime 空文、chanceshowbrave 真实
  缺失 replaceAll(undefined) 清空、
  onRefreshData 四重置后 bossVo/
  Monster/Props 缺失抛错、倒计时初始
  1 秒 update 后变 0 不挂定时器不发包、
  onEnterMap 行缺失 n.mold 先抛 &&n
  死判空、btn_go 发 49_2 不查时段、
  imgBossName/helpBtn 恒不赋值、
  RoleInfo 恒取 cfgList 首行且皮肤
  默认文与实赋文不一致。现行真实配置
  (check 注入, 不入仓): BossConfig
  51 行, mold7 仅 1 行 Serial31
  entityid386, timeslot 3 段,
  Monster[386] propid369,
  Props nMaxHpAdd 2800000。新增
  23 项测试, 切片 ?skin=dimensionboss
  skinpage0-2 (0=主窗活动时段内+活怪,
  1=人数牌 open, 2=表空抛错), check
  dimensionboss=sample[0-2|-empty]
  (0 真实 mold7 行注入 hpMax0 走
  Monster/Props 兜底)。真实核对: sample
  节点216/Image 命中84 缺失0/
  未赋值4/越界0 物品格13 (真实行
  Serial31 hp1400000/2800000),
  sample1 节点52/命中20/未赋值0/越界0,
  sample2 节点99/命中19/未赋值15/
  越界0 抛错显形, sample-empty
  节点99/命中19/未赋值16/越界0;
  shopbatchbuy 回归不变 (节点51/
  命中14/未赋值7)。全套
  1632/1632 (1609+23), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/fEHj/
  HFTK/Naoc/$onClose 封装、qYVI 与
  ruleRichSegments 差异、平台位置
  判定/YUwhM 键序/ItemBaseSkin 展开/
  RedDotControl 与 RuleTipsButton
  内层/overLength 大数格式。
  下一步候选 (只本体): 其余本体
  目录面板 (main 剩余13/
  activityWelfare 3/role 子目录等未
  覆盖小组)/交互层/像素对照; 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- activityWelfare 目录三皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十二步): ActivityWlelfareViewSkin/
  ActivityWlelfareCardItemView/
  SignItemViewSkin (web/activityWelfare
  目录三皮肤, 本步收官, 本体福利窗
  签到/月卡/激活码/摇钱树, 非外部渠道,
  拼写 Wlelfare 照旧)。盘点: EXML 共 615,
  类名未在现有 src/tools/slice/test/README 提及者本步前
  212 (含 allPlatformFuli 渠道 64
  只登记不推进, 提及法高估剩余),
  本步后 209 (activityWelfare 3->0)。宿主核
  旧: ActivityWlelfareView (1027x690,
  EXML 引用 0/JS 皮肤名 1),
  ActivityWlelfareCardItem (宽400无高,
  EXML/JS 引用 0/1, initUI 改 renderer 类),
  SignItemView (96x95, EXML 引用 1
  主窗 listCalenda, JS 皮肤名 0)。怪癖
  照录: 现行 ActivityWelfareConf 只有
  10005/10408/10149/10148/10011 五行,
  直开月卡 10007-10010 与 "yqs" 摇钱树
  先 setGroup/setData 赋值后无 view
  行匹配关窗、signStates 反转串
  s[day] 与 dayAwardInfo[GiftNums]
  读位错位、state 从不重置、全领
  awawardIndex 残留旧值、bmpLb_curM
  赋文恒不显、btnSign/redDotSign/
  lbDesc 恒不赋值、10008/10010
  cardTimer 残留 lbDay「剩余NaN天」、
  摇钱树奖励同 Opendaylimit 先行胜、
  times 表 0 值被 objectToArray 吞、
  激活码原长<5 才拒不 trim 发包、
  close 后 dayAwardInfo=null、未 open
  先 close tabList.removeAll 抛错。
  现行真实配置 (check 注入, 不入仓):
  Activity10005Config 5 档 GiftNums
  2/5/10/18/26, Activity10007Config
  4 行 name 各 3 行, SignPrizeConfig
  31 行全 id826, Moneytree limit
  zsLevel2。新增 27 项测试, 切片
  ?skin=activitywelfare skinpage0-2
  (0=无参签到组, 1=直开月卡10007
  赋值后关窗, 2=摇钱树配置缺失抛错),
  check activitywelfare=sample[0-2|-empty]
  (0 真实表注入+合成 actInfo)。真实核对:
  sample 节点524/Image 命中258 缺失0/
  未赋值22/越界1 签到项31 页签6
  奖励页签5 物品格6 (awaward5),
  sample1 节点163/命中47/未赋值21/
  越界1 卡项3 关闭true,
  sample2 节点460/命中228/未赋值36/
  越界1 抛错显形, sample-empty
  节点105/命中24/未赋值45/越界1;
  dimensionboss 回归不变 (节点216/
  命中84/未赋值4)。全套
  1659/1659 (1632+27), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/fEHj/
  HFTK/Naoc/$onClose 封装、qYVI 与
  ruleRichSegments 差异、MouseScroller/
  RedDotControl/RuleTipsButton 内层、
  getRedCashCow 判定、setView 子窗、
  ItemBaseSkin 展开/overLength 大数
  格式/剪贴板权限路径。下一步候选
  (只本体): 其余本体目录面板
  (main 剩余13/role 子目录等未
  覆盖小组)/交互层/像素对照; 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- onlineRewards 目录剩余一皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十三步): OnlineRewards-
  TipsViewSkin (web/onlineRewards
  目录剩余一皮肤, 主窗第五十五步
  已做, 本步收官, 本体在线奖励
  达标提示窗)。盘点: EXML 共 615,
  类名未在现有 src/tools/slice/test/README 提及者本步前
  208 (含 allPlatformFuli 渠道 64
  只登记不推进, 提及法高估剩余),
  本步后 207 (onlineRewards 1->0)。
  宿主核旧: OnlineRewardsTipsView
  (426x301, EXML 引用 0/JS 皮肤名 1,
  构造 skinName+OPENVIEW_CENTER),
  调用方仅 OnlineRewardsManager
  两处触发。怪癖照录: descLabel
  皮肤默认「是否消耗\t测试」残留文、
  btn_close right-39/top-7 越出
  皮肤、open args 全忽略不调
  super.open 且赋值先行 (descLabel
  缺失抛错两钮不绑、btn_close 缺失
  okButton 不绑)、okButton 先 open
  ActivityWlelfareView (拼写照录,
  Manager actId 未 init 为 undefined
  照透) 后 close 开窗抛错关窗不
  到达、close super 数组作单参+
  解绑序 btn_close 先缺失则
  okButton 不解、文案残留不清;
  Manager updateInfo 判定 >= 恰
  达标开窗不发 25_2, updateGetTime
  判定严格 > 晚 1 秒先发 25_2 再
  开窗, 条件不满足不重挂 1 秒
  定时停摆、info.index/rewardNumMax
  配置缺失判空前抛错、10 秒自动关
  定时不随手动关窗取消 (重开后
  到点仍关新窗)。现行真实配置
  (check 注入, 不入仓):
  Activity10038Config[10408].reward
  6 档 max6, ActivityWelfareConf
  有 actId10408 行。新增 14 项测试
  (扩展既有 online_rewards 文件,
  非新建), 切片
  ?skin=onlinerewardstips skinpage0-2
  (onlinerewards 已被主窗占用;
  0=updateInfo 恰达标开窗, 1=tap
  okButton, 2=配置缺失抛错), check
  onlinerewardstips=sample[0-2|-empty]
  (0 真实 reward/福利行注入+合成
  info)。真实核对: sample 节点10/
  Image 命中3 缺失0/未赋值0/越界5
  isCanGet true max6 openCount1,
  sample1 节点10/命中3/未赋值0/
  越界5 关闭true, sample2 节点10/
  命中3/未赋值3/越界5 抛错显形,
  sample-empty 节点10/命中3/未赋值3/
  越界5; activitywelfare 回归不变
  (节点524/命中258/未赋值22/越界1)。
  全套 1673/1673 (1659+14), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/fEHj/
  $onClose/ZbzdY/rqDkE/tBiJo 封装、
  Btn9Skin 内层、OPENVIEW_CENTER
  精确坐标。下一步候选 (只本体):
  其余本体目录面板 (main 剩余13/
  role 子目录等未覆盖小组)/交互层/
  像素对照; 分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自决定、
  不重复催问。
- vipPrivilege 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十四步): VipPrivilege-
  ViewSkin+VipPrivilegeItemSkin
  (web/vipPrivilege 目录全部皮肤,
  本步收官, 本体 VIP6/7 会员特权
  说明窗, vip 主窗 btnViptq 在
  curentShowLv>5 时开窗传等级)。
  盘点: EXML 共 615, 类名未在现有
  src/tools/slice/test/README 提及者
  本步前 207 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估
  剩余), 本步后 205
  (vipPrivilege 2->0)。宿主核旧:
  VipPrivilegeView (400x500, EXML
  引用 0/JS 皮肤名 1, OPENVIEW_
  CENTER) + VipPrivilegeItem
  (宽350, EXML 引用 1/JS 0,
  initUI 赋 itemRenderer 覆盖
  EXML itemRendererSkinName)。
  怪癖照录: open 不调 super.open,
  6==/7== 松比较 ("6" 也进), 非
  6/7 (含无参/8) 什么都不赋,
  标题/描述皮肤默认残留文与
  EXML 内嵌 5 个空项照显, 先开 6
  再开 8 旧文案列表残留不清;
  showVip6/7 标题同、描述与五项
  豪礼硬编码 id/count 分档, 赋值
  序标题->描述->列表缺失抛错后项
  不到达; initUI btnClose 绑定
  先行缺失抛错则滚动绑定/渲染器
  赋值不到达; close 不调
  super.close 无 $onClose, 依次
  unbind/removeObserve/fEHj,
  文案列表残留; 项 dataChanged
  itemBase.data 先行, data 空/
  itemBase 缺失抛错 labDesc 不赋。
  现行真实配置 (check 注入, 不入仓):
  StdItems 十个硬编码 id 全命中
  无 stdMissing, 含 itemEff 行。
  新增 17 项测试, 切片
  ?skin=vipprivilege skinpage0-2
  (0=open6 橙星, 1=open7 橙月,
  2=open8 默认残留), check
  vipprivilege=sample[0-2|-empty]
  (0/1 真实 StdItems 注入)。真实
  核对: sample 节点97/Image 命中28
  缺失0/未赋值3/越界0 特权项5
  物品格5, sample1 节点97/命中27/
  未赋值3 特权项5, sample2 节点42/
  命中6/未赋值8 列表0, sample-empty
  节点42/命中6/未赋值11;
  onlinerewardstips 回归不变
  (节点10/命中3/未赋值0)。全套
  1690/1690 (1673+17), 未 live
  复连, 像素对照仍待 (无
  chromium)。未核清: vKruVZ/fEHj/
  MouseScroller 内层 (unbind 缺失
  宿主是否抛错)、qYVI 分段语法、
  ItemBaseSkin 展开/overLength
  大数格式、curentShowLv 上限
  是否恒 <=7。下一步候选
  (只本体): 其余本体目录面板
  (main 剩余13/role 子目录等未
  覆盖小组)/交互层/像素对照; 分发
  签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- role/exchange 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十五步): RoleExchangSkin+
  RoleExchangtemSkin (web/role/exchange
  目录全部皮肤, 本步收官, 本体获得修为
  兑换窗; sys11 协议 circle.mjs 此前已
  接入)。盘点: EXML 共 615, 类名未在
  现有 src/tools/slice/test/README 提及
  者本步前 205 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估
  剩余), 本步后 203 (role/exchange
  2->0)。宿主核旧: RoleExchangView
  (381x460, EXML 引用 0/JS 皮肤名 1,
  OPENVIEW_CENTER) + RoleExchangItemView
  (337x115, EXML 0/JS 1, 渲染器由
  ScrollViewContainer 赋值)。怪癖照录:
  open 只 send_11_1 不直接 setData
  (等 post_11_1/postPlayerChange),
  close 把 dataAry 置 null 使重开后
  setData 抛错, 未 open 先 close 滚动
  容器缺失抛错; 兑换行 type2 按钮先设
  「兑换」又被无条件覆盖「使用」(死
  赋值, 三行同文案), StdItems/
  NumericalIcon 缺行在 desc1 已赋后
  抛错 desc2/3 不到达, 点击无次数/
  余额拦截直接 send_11_3, 11/3 回包
  不看码扣剩余次数钳制>=0。真实配置
  (check 注入不入仓): ExchangCircle
  Config 三行 type1/2/3、NumericalIcon
  [5]/[9]、StdItems[259] 转生丹无
  showQuality 故格底 quality_0。新增
  17 项测试, 切片 ?skin=roleexchange
  skinpage0-2 (0=三行混合红绿, 1=不足
  useTimes0, 2=StdItems 缺行), check
  roleexchange=sample[0-2|-empty]
  (0/1 真实三表注入)。真实核对:
  sample 节点80/Image 命中27缺失0/
  未赋值0/越界3 兑换项3, sample1
  节点80/命中27/未赋值0, sample2
  节点80/命中26/未赋值0, sample-empty
  节点20/命中6/未赋值2; vipprivilege
  回归不变 (节点97/命中28/未赋值3)。
  全套 1707/1707 (1690+17), 未 live
  复连, 像素对照仍待 (无 chromium)。
  未核清: ScrollViewContainer/
  UIViewFrame 内层、qYVI 分段语法、
  replaceItemAt 越界/-1 语义、ItemSlot
  特效 MovieClip。下一步候选 (只本体):
  其余本体目录面板 (main 剩余13/role
  子目录等未覆盖小组)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- role/equip 目录剩余两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十六步): RoleAttrItemSkin+
  StateSkin (web/role/equip 其余皮肤
  此前 role 步已覆盖, 本步收官该目录,
  本体角色属性行+状态面板)。盘点:
  EXML 共 615, 类名未提及者本步前 203
  (含 allPlatformFuli 渠道 64 只登记
  不推进), 本步后 201 (role/equip
  2->0)。宿主核旧: StateView (194x573,
  EXML 引用 0/JS 皮肤名 1, 全仓只有
  定义无实例化为死宿主, 状态实际走
  AttrView 内嵌 stateList) +
  RoleAttrItemSkin 双宿主 (232x28,
  EXML 0/JS 2): 活宿主 RoleAttrItemView
  (AttrView 与 OtherPlayerAttrView 的
  attrList 实际渲染器都是它) 与死宿主
  OtherPlayerAttrtemView (无任何引用)。
  怪癖照录: StateView init 先
  refreshData 赋 16 行 (stateName 18 项
  中 13 喇叭/15 活跃度 case 空跳过,
  转生等级<50 跳过, editionConf 缺失
  交易额度跳过, case18 行会等级永不达)
  再绑 btn_close (缺失则行已赋后抛错
  MouseScroller.bind 不到达), onClose
  只发 ROLE_ATTR_CLOSE 无参不自关,
  $onClose 后 collection 置 null 再
  refreshData replaceAll 抛错; 属性行
  活宿主名无冒号/addListener 空函数使
  onClickHandler 与 func 恒死, 死宿主
  名加全角冒号/tips 传原始字符串/恒绑
  mouse 不分移动端, 皮肤默认文
  「药品回复率:」「1000」残留; 状态行
  复活加速特判不读 attr_value 重算
  (-1 永久/0 时/>0 倒计时 pending)。
  真实配置 (check 注入不入仓):
  HumanAttrConfig 31 行 (物攻行带
  tips), editionConf Button=0 故交易
  额度行恒「无限制」。新增 22 项测试,
  切片 ?skin=roleequip skinpage0-2
  (0=StateSkin 状态16行, 1=属性行活
  宿主, 2=同皮死宿主), check
  roleequip=sample[0-2|-empty]。
  真实核对: sample 节点58/Image 命中
  2缺失0/未赋值0/越界33 (list 位置
  356x200 x169y134 与 scroller 不对齐
  照录) 状态项16, sample1 节点3/
  命中1/未赋值0 属性项1 (物攻),
  sample2 节点3/命中1/未赋值0
  (物攻：), sample-empty 节点10/
  命中2/未赋值4; roleexchange 回归
  不变 (节点80/命中27/未赋值0)。
  全套 1729/1729 (1707+22), 未 live
  复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 分段语法、MPDpiB 大数
  格式化、MouseScroller/vKruVZ/Naoc
  内层、复活加速 >0 倒计时格式、
  serverAlias 来源。下一步候选
  (只本体): role/title 三皮肤
  (TitleAttribItemViewSkin/
  TitleItemViewSkin/TitleItemViewSkin2)
  或 char/CharSkin 等未覆盖小组/
  交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- role/newRing 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十七步): NewRingSkin+
  NewRingTabItenSkin (web/role/newRing
  全部皮肤, 本步收官, 本体神戒升级/
  激活面板)。盘点: EXML 共 615, 类名
  未提及者本步前复算 197 (含
  allPlatformFuli 渠道 64 只登记
  不推进; 上一轮记 201 为 203-2 推算
  未复算, 与子串复算差 4), 本步后 193
  (role/newRing 2->0, 另 RingAttrItem
  Skin 头注顺带提及 -1、RingSkin 为
  NewRingSkin 子串误提 -1)。宿主核旧:
  NewRingSkin 双宿主同皮 (384x556,
  EXML 引用 0/JS 皮肤名 2)——主宿主
  NewRingView 与他宿主
  OtherNewPlayerRingView (标题同
  「神戒」); NewRingTabItenSkin
  (无尺寸, EXML 引用 1/JS 0, 两页签
  宿主均不设 skinName 靠 iconList
  itemRendererSkinName 赋皮)。
  怪癖照录: 主宿主 init 按 index sort、
  他宿主不 sort (真实页签序
  1,2,4,5,6,3 vs 1,2,3,4,5,6);
  他宿主 btn_strengthen 从不绑定
  onTouchAp 死、setCostList 从不调用
  死、updateData 默认按钮/消耗/获取
  全隐且满级不反设, 未拥有 type2
  txt_max「未激活」(主宿主不显);
  主宿主 txt_get 先隐后 updateData
  设回显 (满级除外), open id=0 忽略,
  setRuleId 找不到落 0 松比较;
  itemList 恒隐空 itemArr、img_money/
  txt_consume/tabBar 整组从不赋值
  残留 (未赋值 6), bt_lv 默认「5」/
  按钮「升 级」残留; 页签他宿主红点
  恒隐, 主宿主 getRingInfo 末中胜
  不 break, tabImg 缺失拼
  "undefined_d", 表缺失图标已赋后
  抛错。真实配置 (check 注入不入仓):
  RingTabConfig 6 行 (type1 四行/
  type2 两行, id3 ringLimit=[2]),
  SpecialRingConfig id1 381 级/id4 56/
  id5 71/id6 51 无 LVlimit,
  RingBuyJobConfig id2/id3 各 lv1
  三职业。新增 24 项测试, 切片
  ?skin=newring skinpage0-2 (0=主宿主
  面板, 1=他宿主同皮, 2=页签皮肤),
  check newring=sample[0-2|-empty]。
  真实核对: sample 节点85/Image 命中
  29缺失0/未赋值6/越界7 页签6 消耗2
  红点5, sample1 节点77/命中27/
  未赋值6/越界7 页签6 消耗0 红点0,
  sample2 节点4/命中3/未赋值0/越界4
  页签项1, sample-empty 节点47/
  命中9/未赋值19/越界2; roleequip
  回归不变 (节点58/命中2/未赋值0/
  越界33)。全套 1753/1753
  (1729+24), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清:
  getItemAttStrByType 本参数组合、
  qYVI 分段、isCheckOpen/isRedDot
  内层、getPropsTxt(421) 文案、特效
  帧。下一步候选 (只本体):
  role/halidom 两皮肤
  (RoleWeaponSoulViewSkin/
  WeaponSoulItemViewSkin) 或
  role/ring 两皮肤
  (RingIconItemSkin/RingIconItemSkin2)
  或 openServerTreasure 两皮肤/
  交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- role/halidom 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十八步): RoleWeaponSoulViewSkin+
  WeaponSoulItemViewSkin (web/role/halidom
  全部皮肤, 本步收官, 本体角色页兵魂四件
  总览面板)。盘点: EXML 共 615, 类名
  未提及者本步前复算 189 (含
  allPlatformFuli 渠道 64 只登记
  不推进; 上一步记 193 与子串复算差 4,
  本目录两皮肤已因上一步下一步候选
  被提及), 本步后 187 (下一步候选
  顺带提及 openServerTreasure 两皮肤
  -2)。宿主核旧: RoleWeaponSoulViewSkin
  双宿主同皮 (379x443, EXML 引用 0/JS
  皮肤名 2)——主宿主 RoleWeaponSoulView
  与他宿主 OtherRoleWeaponSoulView
  (标题同「兵魂」); WeaponSoulItemViewSkin
  (无尺寸, EXML 引用 4 全在主皮内嵌四件/
  JS 0, 项宿主不设 skinName 靠 EXML 赋皮)。
  怪癖照录: 主宿主 childrenCreated 先
  send_58_1(1) 再 init 按已有 weaponInfo
  赋四件阶数, 不观察 post_58_1 回包不刷新
  (重开才更新), 钱币 post_8_1/8_4/8_3
  只刷红点, init 重调重复观察不去重;
  他宿主不发不绑, goBtn/redPoint 恒隐,
  无 onClick/updateRed 方法 (死按钮靠
  隐藏); 项 setData 先赋名图/播特效后查
  数据, 信息缺失显「零阶」, type 非 1
  一律走他人路, 他人 weaponSoulInfo
  缺失名图已赋后抛错, 阶数表外 (>99/负/
  缺失) getCStr 空串只剩「阶」; 皮肤
  默认 weaponName=role_bh_mc4/curOrder
  「二十阶」残留 (真实最高阶恰 20);
  项 $onRemoveFromStage 同 handler 重复
  解绑两次, weaponInfo 死字段从不使用。
  真实配置 (check 注入不入仓):
  soulWptableConfig 4 行 type1-4,
  soulWeaponLorderConfig 四件各阶 0-20,
  SystemOpen 22 行 id20 circle/openCircle
  均 3 (3 转开启)。新增 25 项测试, 切片
  ?skin=halidom skinpage0-2 (0=主宿主
  面板, 1=他宿主同皮, 2=单件皮肤),
  check halidom=sample[0-2|-empty]。
  真实核对: sample 节点35/Image 命中
  14缺失0/未赋值0/越界12 四件4 阶数
  二十/一/零/零 红点真, sample1 节点35/
  命中14/未赋值0/越界12 阶数三/十二/
  零/零 红点假, sample2 节点6/命中3/
  未赋值1/越界6 (无设计尺寸), sample-
  empty 节点35/命中14/未赋值6/越界12;
  newring 回归不变 (节点85/命中29/
  未赋值6/越界7)。全套 1778/1778
  (1753+25), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清:
  getWeaponRed 内层、tipsGrp 双绑事件名、
  eff_bh1-4 特效帧、RedDotControl 内层。
  下一步候选 (只本体): role/ring 两皮肤
  (RingIconItemSkin/RingIconItemSkin2) 或
  openServerTreasure 两皮肤
  (OpenServerTreasureViewSkin/
  OpenServerTreasureWinSkin)/
  交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- role/ring 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写
  第一百五十九步): RingIconItemSkin+
  RingIconItemSkin2 (web/role/ring
  两枚特戒图标项皮肤; 同目录 RingSkin
  为 NewRingSkin 子串误提、
  RingAttrItemSkin 头注顺带提及, 两者
  赋值层未做不在本步范围)。盘点: EXML
  共 615, 类名未提及者本步前复算 188
  (含 allPlatformFuli 渠道 64 只登记
  不推进; 上一步记 187 与子串复算差 1,
  本目录两皮肤已因上一步下一步候选
  被提及), 本步后 186 (下一步候选
  顺带提及 openServerSports 两皮肤
  -2)。宿主核旧: RingIconItemSkin
  (72x72, EXML 引用 2 全是 RingSkin/
  NewRingSkin 隐藏 tabBar 的
  itemRendererSkinName 疑死路/JS 1)
  宿主 RingIconItemView dataChanged
  赋 effect/icon/redPoint; RingIcon
  ItemSkin2 (80x80, EXML/JS 引用均 0)
  疑似宿主 RingItemView 部件恰合但
  从不设 skinName、无实例化, 整条
  未接线死代码显形 unwired。
  怪癖照录: visible=null!=data 只隐
  根残留不清, effect=1==ZbzdY 松比较,
  icon 拼 btn_sj_{pos}_u/_d 不看 name,
  pos1 查 SpecialRingConfig[pos]
  [lv+1] 下一级 cost (满级红点隐、
  空 cost isRedDot 返 1 红点亮、lv
  字符串拼串查表、pos"01" 表键缺失
  已赋后抛错), 非 pos1 先查
  getRingLiveState 已激活红点隐,
  未激活查 RingBuyJobConfig[pos]
  [lv][1] 职业硬编码 1 不看 job
  (真实表仅 pos2/3 lv1, pos4 进页签
  未激活必抛, pos5/6 被
  AttrLookupConfig name ringid1..4
  过滤永不进页签); Skin2 默认
  icon_ring_4 残留, setData 任意值
  直赋 icon.source。真实配置
  (check 注入不入仓):
  SpecialRingConfig pos1/4/5/6
  (lv 上限 380/55/70/50),
  RingBuyJobConfig pos2/3 lv1
  job1..3, AttrLookupConfig[3].name
  ringid1..4。新增 27 项测试, 切片
  ?skin=ringicon skinpage0-2 (0=选中
  pos1, 1=未选中 pos2, 2=Skin2 单件),
  check ringicon=sample[0-2|-empty]。
  真实核对: sample 节点4/Image 命中
  2缺失0/未赋值0/越界0 icon
  btn_sj_1_u 红点真, sample1 节点4/
  命中2/未赋值0/越界0 btn_sj_2_d
  红点假, sample2 节点2/命中2/
  未赋值0/越界1, sample-empty 节点4/
  命中1/未赋值3/越界0; halidom
  回归不变 (节点35/命中14/未赋值0/
  越界12)。全套 1805/1805
  (1778+27), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清:
  isRedDot 持有量 MPDpiB 内层、
  getRingLiveState 字典时序、
  RedDotControl 内层、RingItemView
  与 Skin2 真实接线、隐藏 tabBar
  路是否曾启用。下一步候选 (只本体):
  openServerTreasure 两皮肤
  (OpenServerTreasureViewSkin/
  OpenServerTreasureWinSkin) 或
  openServerSports 两皮肤
  (OpenServerSportsViewSkin/
  OpenServerSportsWinSkin)/
  交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- openServerTreasure 目录两皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十步):
  OpenServerTreasureViewSkin+OpenServerTreasureWinSkin
  (web/openServerTreasure
  寻宝抽奖面板+父窗)。盘点: EXML 共 615,
  类名未提及者本步前复算 185 (含 allPlatformFuli
  渠道 64 只登记不推进; 上一步记 186 差 1 为复算口径),
  本步后 181 (下一步候选顺带提及 openServerSports
  物品皮肤与 openServerGift 三皮肤 -4)。宿主核旧:
  ViewSkin (874x556, state1/state2
  ruleId69/101, EXML 引用 0/JS 1) 宿主
  OpenServerTreasureView
  open(type,actId) 先 updateRewards 后
  updateInfo, 两 List ItemBase 高级/普通奖励;
  WinSkin (1027x690, EXML 0/JS 1) 宿主
  OpenServerTreasureWin (Win2 全继承无区别,
  Win3 viewType=2 面板 state2)。怪癖照录:
  日行缺失 curDayMoney/列表残留, DrawPrice
  缺失列表已赋后抛, FirstCost 缺失第二行隐但
  updateInfo 读 firstCost 抛, sztgR
  行缺失抛, freeNum 缺失 isFree 残留
  (空数组真值判假), labConsume2「(优先消耗」与
  extractMoney2「*count)」拆括号,
  extractMoney 数字直赋, actTime
  秒按毫秒常量除恒「0时X分」, mouseMove2 与
  mouseMove 逐字相同从不绑定死代码, canLuckDraw
  四码 -1/-2/-3/-4 (货币不足开元宝不足窗只透出,
  send_25_1 只透出不真发), Win arg 全不在册
  actId 残留、重开已有 curPanel
  不重开刷新、addEvent 不去重。真实配置 (check
  注入不入仓): PActivitiesConf 10025
  ActivityType10010,
  Activity10010Config[10025] 第1/2天
  Maxcount300/DrawPrice 元宝10/FirstCost
  抽奖券1165x2/SpecialCount[20,40]/freeNum[]/高级6普通17,
  Activity10020Config 7 活动
  Maxcount199/999,
  BagRemainConfig[12]。新增 29 项测试, 切片
  ?skin=opentreasure skinpage0-2
  (0=View 面板, 1=Win, 2=Win3), check
  opentreasure=sample[0-2|-empty]。真实核对:
  sample 节点275/Image
  命中139缺失0/未赋值3/越界96 次数7/300 again13
  红点真 高级6普通17, sample1
  节点7/命中3/未赋值3/越界0 state1, sample2
  节点7/命中3/未赋值3/越界0 state2,
  sample-empty 节点68/命中24/未赋值30/越界0;
  ringicon 回归不变 (节点4/命中2/未赋值0/越界0)。全套
  1834/1834 (1805+29), 未 live 复连,
  像素对照仍待 (无 chromium)。未核清: qYVI
  textFlow 内层、MPDpiB 持有量内层、ItemBase
  项渲染、kfcj 特效帧、RuleTipsButton
  ruleId69/101。下一步候选 (只本体):
  openServerSports 三皮肤
  (OpenServerSportsViewSkin/OpenServerSportsWinSkin/OpenServerSportsItemSkin)
  或 openServerGift 三皮肤
  (OpenServerGiftWinSkin/OpenServerGiftViewSkin/OpenServerGiftItemSkin)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板项不擅自决定、不重复催问。
- openServerSports 目录三皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十一步):
  OpenServerSportsViewSkin+OpenServerSportsWinSkin
  +OpenServerSportsItemSkin (web/openServerSports
  开服竞技达标面板+父窗+达标行)。盘点: EXML 共 615,
  类名未提及者本步前复算 181 (含 allPlatformFuli
  渠道 64 只登记不推进; 三皮肤上一步下一步候选
  已提及), 本步后 177 (下一步候选顺带提及
  InvestmentItemSkin/InvestmentViewSkin/
  SevenDayItemViewSkin/SevenDayLoginViewSkin -4)。
  宿主核旧: ViewSkin (707x538, EXML 引用 0/JS 1)
  宿主 OpenServerSportsView updateView 直驱,
  WinSkin (1027x690, EXML 0/JS 1) 宿主
  OpenServerSportsWin 页签父窗, ItemSkin
  (700x86, EXML 2 含 Ku25 渠道登记/JS 0) 宿主
  OpenServerSportsItemView。怪癖照录: 父窗
  curPanel.open() 无参 actId 恒 0 不观察/
  sportsName 残留「达标目标」/updateInfo 恒无-op,
  updateView 不写 actId, conf 缺失清描述后抛,
  info 缺失列表时间残留, endTime=1262275200
  隐时间, cdTime=0 不启定时残留/负值照启清空,
  displaylimit 过滤不影响进度 r、gameMode1
  职业过滤影响 r 且行缺失读 subtype 抛,
  rows null 时间已刷后抛, 排序 state 1<0<2,
  Win actIdIdx 假残留/找不到页签选中残留/
  重开 curPanel 不重开/close 引用不置空,
  Item 配置行缺失名称奖励残留、state2 进度隐
  值不隐、其余 state label 残留, send_25_1
  类型判第三项常量恒真恒 writeInt 只透出。
  真实配置 (check 注入不入仓):
  ActivityCompetitionConf 5 页签
  10214/10215/10020/10213/10016 无 openlimit,
  五活动 ActivityType 均 10019,
  Activity10019Config 行数 10/7/22/8/8,
  仅 10213 带 scheduletips。新增 43 项测试, 切片
  ?skin=opensports skinpage0-2
  (0=View 面板, 1=Win, 2=Item), check
  opensports=sample[0-2|-empty]。真实核对:
  sample 节点136/Image 命中28缺失0/未赋值2/
  越界56 行8 进度已击败怪物600, sample1
  节点40/命中17/未赋值2/越界0 页签5选中3,
  sample2 节点23/命中8/未赋值0/越界0,
  sample-empty 节点16/命中3/未赋值9/越界0;
  opentreasure 回归不变 (节点275/命中139/
  未赋值3/越界96)。全套 1877/1877 (1834+43),
  未 live 复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 内层、ItemBase 项渲染、页签项
  ActivityPayButtonSkin 赋值、isCheckOpen 内层、
  disposableObj 生产方。下一步候选 (只本体):
  openServerGift 三皮肤
  (OpenServerGiftWinSkin/OpenServerGiftViewSkin/OpenServerGiftItemSkin)
  或 openServer 余下 Investment 两皮肤
  (InvestmentItemSkin/InvestmentViewSkin) 与
  SevenDayLogin 两皮肤
  (SevenDayItemViewSkin/SevenDayLoginViewSkin)
  /交互层/像素对照; 分发签名/UI 双套/
  网页版去留等楼主拍板项不擅自决定、
  不重复催问。
- openServerGift 目录三皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十二步):
  OpenServerGiftWinSkin+OpenServerGiftViewSkin
  +OpenServerGiftItemSkin (web/openServerGift
  开服好礼父窗+礼包面板+礼包项)。盘点: EXML
  共 615, 类名未提及者本步前复算 177 (含
  allPlatformFuli 渠道 64 只登记不推进;
  三皮肤上一步下一步候选已提及), 本步后仍
  177 (下一步候选 Investment/SevenDayLogin
  四皮肤亦已提及, 无新增扣减)。宿主核旧:
  WinSkin (1027x690, EXML 引用 0/JS 1) 宿主
  OpenServerGiftWin 页签父窗, ViewSkin
  (707x538, EXML 0/JS 1) 宿主
  OpenServerGiftView 礼包面板, ItemSkin
  (142x227, EXML 1/JS 0) 宿主
  OpenServerGiftItemView。怪癖照录: Win
  open arg 全忽略/updatePag 每次重建面板
  (项缺失旧面板残留、定义缺失已关引用不
  置空)/close 后 selectIdx=null 致
  selectedIndex 赋 null/页签项 redpoint
  真但 info 缺失红点恒隐且投资判 info.id
  非 actId; View buyImg 皮肤默认显、
  state1 已购/2 可购/0 未开启 (配置行或
  BuyDayLmt 缺失落 0、times 缺失落 2)、
  排序 state 降序、listInfo 空读 [0].isVis
  抛且旧列表残留、cdTime=0 不启定时残留/
  负值照启清空、state0 点击全忽略、
  lastSelected 越界抛、updateView 按
  GiftBoxNum 扫描与礼包项按键查可分叉、
  无匹配详情残留、price 缺失图标已赋后抛、
  send_25_1 cBuy=12 只透出 (真实 type
  10002=Discount writeByte); Item state1
  遮罩+已购买同显、data 假全残留、配置行
  缺失图标标题残留、actlogo 缺失拼
  undefined。真实配置 (check 注入不入仓):
  ActivityOpenServiceConf 10 页签
  10028-10034/10004/10023/10024 全无
  openlimit/redpoint (新充七行与锻造好礼
  无 conf 行), 开服礼包 10023 在
  PActivitiesConf type 10002,
  Activity10002Config[10023] 6 行
  BuyDayLmt 1/1/1/2/3/4、price
  498/680/518/388/999/999。新增 35 项测试,
  切片 ?skin=opengift skinpage0-2
  (0=View 面板, 1=Win, 2=Item), check
  opengift=sample[0-2|-empty]。真实核对:
  sample 节点92/Image 命中52缺失0/未赋值0/
  越界16 礼包6 状态序 2:2,3:2,4:2,1:1,5:0,
  6:0 当前礼包2 金额680, sample1 节点65/
  命中27/未赋值2/越界5 页签10选中0
  panelActId10028, sample2 节点8/命中6/
  未赋值0/越界1, sample-empty 节点20/命中6/
  未赋值9/越界0; opensports 回归不变
  (节点136/命中28/未赋值2/越界56)。全套
  1912/1912 (1877+35), 未 live 复连,
  像素对照仍待 (无 chromium)。未核清:
  qYVI 内层、ItemBase 项渲染、页签项
  ActivityPayButtonSkin 其余赋值、
  isCheckOpen 内层、HFTK 观察去重、
  info.times 服务端语义。下一步候选
  (只本体): openServer 余下 Investment
  两皮肤 (InvestmentItemSkin/
  InvestmentViewSkin) 与 SevenDayLogin
  两皮肤 (SevenDayItemViewSkin/
  SevenDayLoginViewSkin)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- openServerGift/Investment 目录两皮肤
  1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十三步):
  InvestmentViewSkin+InvestmentItemSkin
  (web/openServerGift/Investment 开服投资
  面板+登录天数项; 本体活动非渠道)。
  盘点: EXML 共 615, 类名未提及者本步前
  177 (含 allPlatformFuli 渠道 64 只登记
  不推进; 两皮肤上一步下一步候选已提及),
  本步后仍 177 (下一步候选 SevenDayLogin
  两皮肤亦已提及, 无新增扣减)。宿主核旧:
  ViewSkin (707x538, EXML 引用 0/JS 1)
  宿主 InvestmentView, ItemSkin
  (700x115, EXML 1/JS 0) 宿主
  InvestmentItemView。入口不在
  ActivityOpenServiceConf 页签表, 在
  ActivityPayConf[1][150] actId10006
  openlimit level999 (父窗判定 pending)。
  怪癖照录: View arg 假 actId 残留且
  actId0 跳 conf 仍绑仍刷新、conf 缺失
  读 description 抛在绑 receiveBtn 前、
  description 假 actDesc 残留、横幅取
  首个 consume 行 (空数组读 [0].count
  抛、无 consume 残留「0」)、
  buyBannerDay「5」/buyBannerImg/
  redPoint 从不赋值、info 缺失旧列表与
  时间残留、cdTime=0 不启定时残留/负值
  清空、未购 buyGrp 显+高245+buyText 显
  且 buyText 从不回隐、BuyTime 与
  egret timer 比 >>0 截断且已过 buyTime
  残留、配置缺失恒 5 项/空表零项/键不
  连续按 index1..keys、DayInfo 读
  index 位、send_25_1 cBuyInvestment=13
  无载荷只透出; Item receiveImg 皮肤
  默认显、info 缺失显隐 label 残留仅
  enabled/redPoint/curDay 重置、已领
  label 色残留、未达标 (LoginDay 缺失
  亦落) 禁用+「未达标」0xb9b9b9、达标
  红点+「领取奖励」0xf0c896、未购双隐、
  配置行缺失 rewards 残留、data 假全
  残留、onTouch cReceiveInvestment=14
  [index] 只透出 (type10006 writeByte)。
  真实配置 (check 注入不入仓):
  PActivitiesConf[10006] type10006
  Duration9 description 非空,
  Activity10006Config[10006] 5 行
  needDays1-5 consume 元宝各 1000
  GiftTable 各 4 件 buyDayLmt7。新增
  30 项测试, 切片 ?skin=invest
  skinpage0-2 (0=View 未购, 1=View 已购,
  2=Item), check
  invest=sample[0-2|-empty]。真实核对:
  sample 节点125/Image 命中21缺失0/
  未赋值3/越界30 天数项5 状态
  1:1,2:0,3:0,4:0,5:0 横幅1000/1000
  buyGrp 显高245, sample1 节点125/
  命中21/未赋值5/越界30 buyGrp 隐高372,
  sample2 节点54/命中23/未赋值0/越界0
  奖励4, sample-empty 节点30/命中6/
  未赋值13/越界0; opengift 回归不变
  (节点92/命中52/未赋值0/越界16)。
  全套 1942/1942 (1912+30), 未 live
  复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 内层、ItemBase 项渲染、
  ActivityPayConf 父窗 openlimit 判定、
  HFTK 观察去重、info.IsBuy/LoginDay/
  DayInfo/BuyTime 服务端语义、
  GiftTable 缺失 ArrayCollection 内层、
  BitmapLabel 测宽。下一步候选
  (只本体): openServer 余下
  SevenDayLogin 两皮肤
  (SevenDayItemViewSkin/
  SevenDayLoginViewSkin)/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- openServerGift/sevenDay 目录两皮肤
  1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十四步):
  SevenDayLoginViewSkin+SevenDayItemViewSkin
  (web/openServerGift/sevenDay 七日登录
  面板+天数格; 本体活动非渠道)。
  盘点: EXML 共 615, 类名未提及者本步前
  177 (含 allPlatformFuli 渠道 64 只登记
  不推进; 两皮肤上一步下一步候选已提及),
  本步后仍 177 (下一步候选只本体交互层/
  像素对照, 无新增扣减)。宿主核旧:
  ViewSkin (707x538, EXML 引用 0/JS 1)
  宿主 SevenDayLoginView, ItemSkin
  (140x161, EXML 1/JS 0) 宿主
  SevenDayItemView。入口
  ActivityOpenServiceConf[8] actId10004
  七日登录 (无 openlimit/redpoint),
  conf PActivitiesConf[10004] type10004
  Duration10 isClosed1 无 description
  (同 type actId10039 入口表无)。
  怪癖照录: View arg 假 actId 残留仍
  send_25_2(actId) 无条件透出、actTime
  皮肤静态假文本「2天5时30分」cdTime=0
  不启定时残留/负值清空、dayInfo 第 d 天
  读 bit d (bit0 不用)、redDot 扫描首个
  命中 break 至多一格红点、全领或无 info
  curIndex 落第7天、未领/未达标领取钮
  恒显不按 loginDay 禁用、点已领天只切
  选中、refeshView lastIndex/e 越界抛
  (按钮显隐已重置)、配置行缺失
  rewardList 残留、reveiveFun (旧拼写)
  BagRemainConfig[7] 缺失静默/背包不足
  IrCm 提示/send_25_1 cBuy=12 [curIndex]
  只透出 (type10004 writeByte)、close
  dayInfo=null 其余不重置; Item
  dataChanged 无 data 守卫抛、
  receive/redPoint 按 1== 直赋、
  isSelect/dayImg 不随 data 重置靠
  setSelect/setCurDay 外部驱动。真实配置
  (check 注入不入仓):
  Activity10004Config[10004] 7 行
  GiftTable 各 3 件, BagRemainConfig[7]
  bagremain[0,16,16]。新增 30 项测试,
  切片 ?skin=sevenday skinpage0-2
  (0=View 第2天可领, 1=View 全领,
  2=Item), check
  sevenday=sample[0-2|-empty]。真实核对:
  sample 节点100/Image 命中62缺失0/
  未赋值0/越界1 当前天2
  dayInfo[1,0,0,0,0,0,0] 红点仅第2格
  奖励3, sample1 节点100/命中62/未赋值0/
  越界1 当前天7 全领, sample2 节点7/
  命中6/未赋值2/越界2, sample-empty
  节点73/命中47/未赋值13/越界1;
  invest 回归不变 (节点125/命中21/
  未赋值3/越界30)。全套 1972/1972
  (1942+30), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清: qYVI/
  replace 内层、ItemBase 项渲染、父窗
  isClosed/openlimit 判定、HFTK 观察
  去重、info.dayInfo/loginDay 与
  redDot 服务端语义、getBagCapacity
  内层、GiftTable 缺失 ArrayCollection
  内层。下一步候选 (只本体): 交互层/
  像素对照/其余本体小皮肤盘点;
  分发签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- web/fuben 排行/奖励五皮肤
  1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十五步):
  FubenRankSkin+FubenRankPagSkin+
  FubenRankItemSkin+FubenScoreSkin+
  FubenScoreItemSkin (副本活动积分排行
  弹窗父窗+排行页+排行行+奖励页+奖励行;
  本体非渠道; 同目录 FubenSkin 已做,
  LabelSkinSkin/debugViewSkin 属
  DebugView 调试窗不做; achievement
  三皮肤此前已建模、MedalItemViewSkin
  无宿主类, 故选本组)。
  盘点: EXML 共 615, 此前口径类名
  未提及 177, 本步按 README+docs30+
  engine 全文复算本步前 178 (含
  allPlatformFuli 渠道 64 只登记
  不推进; 差 1 为算法差异如实记录,
  提及法高估剩余), 本步后 173。
  宿主核旧: RankSkin (456x580,
  EXML 0/JS 1) FuBenRankView,
  PagSkin (382x450, 0/1)
  FubenRankPagView, RankItemSkin
  (380x39, 0/1) FubenRankItemView,
  ScoreSkin (382x450, 0/1)
  FubenScoreView, ScoreItemSkin
  (380x78, EXML 2/JS 1)
  FubenScoreItemView。入口 FuBenView
  查看排名/宝箱点击 open(我的积分,
  我的排名, PActivity3=3,
  currentActId 或沙巴克 26)。
  怪癖照录: 父窗 e[2] 非 3 只复位
  三标签其余残留、actId11/24/38
  两页签否则三页签 (26 亦三)、
  子页已创建切回不重开不重拉、
  配置/rankAward 缺失奖励页已创建
  但 open 不调用标签停皮肤默认、
  killReward 分支 pagAry 从不含
  经页签不可达、actId38 排名奖励
  追加参与奖行、26 行会文案与
  setLabVis 三页签显隐互斥、
  selectedIndex 越界全隐标题残留、
  pagAry null updatePag/close 抛;
  排行页 list 皮肤 EXML 误写
  FubenScoreItemSkin 运行时覆盖
  FubenRankItemSkin、label3 运行时
  角色名与皮肤静态角色名称不同、
  定时器已存在不立即拉、sendRank
  按活动类型映射 RankDetailType
  (conf 缺失落 rtScore1001)、
  setRankListData 类型白名单外
  忽略旧列表残留、沙巴克排行
  无条件替换; 排行行奇数行底图
  bg_quyu_1、前三奖牌图+三色、
  rank 缺失拼 undefined、逃脱
  已逃脱覆盖积分、data 缺失抛;
  奖励页 rankLabel0/1 从不赋值;
  奖励行 rankImage 从不赋值前三
  亦不显奖牌、numLabel 恒显
  rank 优先 0 落 value、awards
  数组复用移除后重建。真实配置
  (check 注入不入仓): actId38
  type26 rankAward5 行+partake
  Award1 件, actId4 rankAward4/
  phaseAward8, actId11 killaward1。
  新增 32 项测试, 切片
  ?skin=fubenrank skinpage0-4
  (0=父窗 actId38, 1=排行页四行,
  2=奖励页, 3=排行行, 4=奖励行),
  check fubenrank=sample[0-4|-empty]。
  真实核对: sample 节点27/Image
  命中11缺失0/未赋值0/越界15
  标题积分排行 两页签, sample1
  节点31/命中10/未赋值0/越界2
  排行行4, sample2 节点85/命中13/
  未赋值2 (rankLabel0/1)/越界42
  奖励行6 (5+参与奖), sample3
  节点5/命中2/未赋值0/越界1,
  sample4 节点15/命中7/未赋值1
  (rankImage)/越界0, sample-empty
  节点17/命中3/未赋值6/越界5;
  sevenday 回归不变 (节点100/
  命中62/未赋值0/越界1)。
  全套 2004/2004 (1972+32),
  未 live 复连, 像素对照
  仍待 (无 chromium)。未核清:
  setTitle 在 ViewBgWin4Skin 落点、
  CommonTarBtnWinSkin2 项内结构、
  ItemBase 项渲染、HFTK 观察去重、
  KHNO 定时器存在判定、
  ArrayCollection(undefined) 内层、
  排行行服务端形状、EscapeRoleInfo
  来源。下一步候选 (只本体):
  web/friend 9 皮肤/web/bag 余下
  4 皮肤/交互层/像素对照;
  分发签名/UI 双套/网页版去留等楼主
  拍板项不擅自决定、不重复催问。
- web/bag 余下四皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十六步):
  BagBatchUseSkin+BagGoldChangeSkin+
  BagItemSplitSkin+BagRecycleSkin
  (批量使用/货币转换含提现/物品拆分/
  单件回收; 本体非渠道; BagViewSkin
  已做, BagUpSkin 是其按钮皮肤已引用)。
  盘点: EXML 共 615, 此前口径类名
  未提及 172, 本步按 README+docs30+
  engine 全文复算本步前 171 (含
  allPlatformFuli 渠道 64 只登记
  不推进; 差 1 算法差异如实记录,
  提及法高估剩余), 本步后 167。
  宿主核旧: BatchUseSkin (根无尺寸
  全屏, 内容 Group 315x390, EXML 0/
  JS 1) BagBatchUseWin, 入口 StdItems
  openUi type1 共 120 行配置字符串
  打开; GoldChangeSkin (473x346, 0/1)
  BagGoldChangeView, BagView 金币/
  元宝/提现图标 open(1/2/3); ItemSplit-
  Skin (300x347, 0/1) BagItemSplitView,
  Ctrl+点击 dup>1 打开; RecycleSkin
  (431x478, 0/1) BagRecycleView,
  recoveryBtn2/菜单/拖拽落区。
  怪癖照录: 批量使用无 showQuality
  (120 行中 103 行) 名称颜色拼
  undefined/品质底隐、假参残留、
  add 钳 curItemNum 为 0 时落 0、
  配置缺失数量仍赋值; 货币转换
  提现 moneyType 3 变 4 再调不重进、
  curImg 赋值不显、addYiWan/
  addYiBaiWan 死按钮隐、jianBtn 清零
  addBtn 全额、setPos 百分比死分支、
  无 withdraw else 分支抛、提现
  submitWithdraw 外部 HTTP 只透出
  不请求账号不进 effect; 拆分
  quality_undefined/颜色回退、
  按钮上限 btCount-1 与输入上限
  全量不一致、配置缺失静态金砖残留、
  Cancels 关闭钮带取消文案; 回收
  quality_undefined source 缺失、
  recoverView 真 textFlow 清空、
  配置缺失 itemGrp 已显其余残留、
  BagRemainConfig[5] 缺失静默、
  post_8_11 与 send_8_11 同号异向。
  真实配置 (check 注入不入仓):
  StdItems 1379 行/openUi 指向
  BagBatchUseWin 120/recoverView 986/
  showQuality 缺失 663,
  BagRemainConfig[5] bagremain[0,5,5]。
  新增 39 项测试, 切片 ?skin=bagmisc
  skinpage0-4 (0=批量使用金条249,
  1=金币转换, 2=拆分时装40, 3=回收
  木剑1, 4=提现), check
  bagmisc=sample[0-4|-empty]。真实核对:
  sample 节点36/Image 命中12缺失0/
  未赋值7/越界35 (根 0x0), sample1
  节点62/命中20/未赋值9/越界6,
  sample2 节点26/命中9/未赋值7/越界1,
  sample3 节点34/命中12缺失1
  (quality_undefined)/未赋值2/越界5
  回收行1, sample4 节点62/命中18/
  未赋值5/越界6 moneyType4, sample-
  empty 节点36/命中12/未赋值15/越界35;
  fubenrank 回归不变 (节点27/命中11/
  未赋值0/越界15)。全套 2043/2043
  (2004+39), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清: qYVI
  textFlow 内层、ItemBase 项渲染、
  setTitle 落点、HFTK 观察去重、
  Main.vZzwB.withdraw 来源实值、
  MPDpiB 其余 type、getBagCapacity
  内层、CautionView 回调、userItem
  instanceof、MouseScroller、litboom
  特效、submitWithdraw 外部接口。
  下一步候选 (只本体): web/friend
  9 皮肤/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项
  不擅自决定、不重复催问。
- web/friend 余下九皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十七步):
  FriendAddViewSkin+FriendBlackListItemSkin+
  FriendColorBtnSkin+FriendColorMenuViewSkin+
  FriendFunMenuBtnSkin+FriendFunMenuViewSkin+
  FriendHederSkin+FriendQQItemSkin+
  FriendViewPageSkin (添加窗/死黑名单项/
  关注颜色菜单/功能菜单/表头/QQ 项变体/
  好友页; 本体非渠道, 蓝钻只登记)。
  FriendViewSkin+FriendCommonItemSkin
  第十九步已做; ViewPage updateData/
  Heder setHeadTxt/项 gp 赋值已覆盖部分
  复用 friend_skin_data, 本步补宿主事件面。
  盘点: EXML 共 615, 上步后口径类名
  未提及 167, 本步复算本步前 167 (含
  allPlatformFuli 渠道 64 只登记不推进;
  九皮肤中 Heder/ViewPage/QQItem 已提及,
  其余六未提及, 提及法高估剩余),
  本步后 161。
  宿主核旧: AddViewSkin (478x345, EXML 0/
  JS 1) FriendAddGoodFriendView, FriendView
  add/addConcern/addBlackBtn open(1/3/2);
  BlackListItemSkin (867x48, 0/0) 无宿主
  死皮肤; ColorBtnSkin (92x32, 1/0)
  FriendColorMenuItem; ColorMenuViewSkin
  (98x134, 0/1) FriendColorMenuView,
  setColorBtn 打开; FunMenuBtnSkin
  (109x44, 1/0) FriendFunMenuItem;
  FunMenuViewSkin (根无尺寸, 0/5) 五宿主
  共用 (Friend 死宿主/Common/Bag/Forge/
  Guild); HederSkin (862x42, 1/0)
  FriendHeaderView; QQItemSkin (858x48,
  0/1) FriendCommonItemView QQGame 分支
  变体 (非申请项, 本服永不选中);
  ViewPageSkin (862x565, 1/0)
  FriendViewPage。
  怪癖照录: 添加窗未知 type 标题/提示
  undefined、黑名单误用 Concern 数据类、
  原文未 trim 发送、空输入不关闭;
  死黑名单项双底图同显; 颜色菜单
  szys_4 资源缺失、open 改高 96/bg101、
  COLOR_SET idx+2 不自关; 菜单钮 data
  缺失抛; 功能菜单 Friend 宿主无人打开
  MENU_ONCLICK 无监听、Common itemData
  空残留/空时多分支读 nickName 抛而
  组队分支有守卫、Guild iconList 未
  close 重开累积/close 不调 super、
  五宿主 x 偏移/行高/bg 高各异;
  表头 PlayerName 无守卫缺失抛、六组
  默认全显、setHead 越界全隐; QQ 项
  本体 gp 同 CommonItem、蓝钻
  blueImg/blueYearImg 只登记不赋值、
  取消选中离线关注/黑名单变在线色、
  near guild 残留选中色、setColor 拼
  szys_0; 好友页静态提示与语言包不一致、
  关注页数量文案仍「好友数量」、越界
  tab 列表残留、crrentType 拼写。
  真实配置 (check 注入不入仓): 无专属
  配置表, Scenes 356 行注入核对。
  新增 36 项测试, 切片 ?skin=friendmisc
  skinpage0-8 (0=添加好友窗, 1=死黑名单项,
  2=颜色钮, 3=颜色菜单, 4=菜单钮,
  5=功能菜单 Common, 6=表头, 7=QQ 项,
  8=好友页), check
  friendmisc=sample[0-8|-empty]。真实核对:
  sample 节点21/Image 命中5缺失0/
  未赋值1/越界8, sample1 节点5/命中3/
  未赋值5/越界1, sample2 节点1/命中1/
  未赋值0/越界0, sample3 节点8/命中3
  缺失1 (szys_4)/未赋值0/越界1 列表3,
  sample4 节点3/命中1/未赋值0/越界1,
  sample5 节点36/命中9/未赋值0/越界36
  (根 0x0) 列表8, sample6 节点48/
  命中21/未赋值0/越界0, sample7 节点39/
  命中18/未赋值27 (其余 gp/蓝钻)/
  越界5, sample8 节点135/命中53/
  未赋值2/越界13 列表2, sample-empty
  节点21/命中5/未赋值4/越界8;
  bagmisc 回归不变 (节点36/命中12/
  未赋值7/越界35)。全套 2079/2079
  (2043+36), 未 live 复连, 像素对照
  仍待 (无 chromium)。未核清: setTitle
  落点、TextInputSkin 内层、
  ArrayCollection/validateNow 内层、
  MouseScroller、findIsFriend/附近列表
  内层、getSecondByDay/protectDay 实值、
  CautionView 回调、OtherPlayerView/
  PrivateDealsWin 已开判定、舞台宽高、
  FunMenu 根 width、qYVI 内层、蓝钻
  渠道 (只登记不核)。下一步候选
  (只本体): 其余本体小皮肤盘点
  (activity/guild/chat 等)/交互层/
  像素对照; 分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自决定、
  不重复催问。
- web/activityWar 整目录八皮肤 1:1 赋值层
  (2027-01-02, 1:1 界面重写第一百六十八步):
  ActivityWarViewSkin+ActivityWarButtonSkin+
  ActivityWarItemViewSkin+
  ActivityWarTaskItemViewSkin+
  ActivityWarGiftAdvViewSkin+
  ActivityWarGiftAdvGoodsViewSkin+
  ActivityWarGiftGoodsViewSkin+
  WarShopItemViewSkin (玛法战令主窗/任务
  页签钮/奖励等级项/任务项/黄金凭证窗/
  买等级窗/至尊凭证窗/战令商店项; 本体
  非渠道)。同目录此前无一做过, 本步整
  目录收官; 共用 ActivityCommonViewSkin
  (开服天数提示) 第111步已做只登记入口。
  盘点: EXML 共 615, 上步后口径类名
  未提及 161, 本步复算本步前 161 (含
  allPlatformFuli 渠道 64 只登记不推进;
  八皮肤全未提及, 提及法高估剩余),
  本步后 153。
  宿主核旧: ViewSkin (1027x690, EXML 0/
  JS 1) ActivityWarView, RuleIcon 入口
  +openCheck; ButtonSkin (130x40, 1/0)
  ActivityWarTaskTabItemView; ItemViewSkin
  (79x359, 1/0) ActivityWarItemView;
  TaskItemViewSkin (703x115, 1/0)
  ActivityWarTaskItemView; GiftAdvViewSkin
  (315x405, 0/1) ActivityWarGiftAdvView;
  GiftAdvGoodsViewSkin (576x452, 0/1)
  ActivityWarGiftAdvGoodsView;
  GiftGoodsViewSkin (576x452, 0/1)
  ActivityWarGiftGoodsView 死宿主无人
  open; WarShopItemViewSkin (271x136,
  0/0) 死皮肤, 实际套 ShopItemViewSkin,
  宿主 WarShopItemView 赋值通用。
  怪癖照录: 主窗 btnHelp 绑定无 case/
  btnHelp0 未绑、越界页签三钮全 up、
  商店页 updateData 仍刷任务、翻页无
  夹取负页清空、静态红字「战令币不会
  被清零」与 NumericalIcon 描述相反、
  getConfigList/findWarActInfo 查不到抛;
  奖励项特效 x=y 自赋值、goodsCommondMc
  拼写; 任务项 receiveImg 恒隐、
  NumericalIcon 查了丢弃、state2 直发
  领取; 黄金窗 open 不调 initData、
  extrState 与 rewardCPrice 合计丢弃;
  买等级窗 lbCount 回包重置、满级
  initData 关窗、addLv 目标不越满级;
  至尊窗两钮隐死钮、initData 无调用方、
  rewardC 真实 0 行、价格 B 价 C 名错配、
  actId 未赋值; 商店项 conf 缺失
  batchbuy 处抛、buySell 原地改写、
  配置错误原文不解析、remove 不解绑。
  真实配置 (check 注入不入仓):
  Activity14Config[50] 60 行/
  Activity15Config[51] 9 行/set
  proportion6/tab 三行/ShopConfig[6]
  13 行/rewardC 0 行。
  新增 33 项测试, 切片 ?skin=activitywar
  skinpage0-7 (0=主窗页0, 1=页签钮,
  2=奖励项, 3=任务项, 4=黄金窗,
  5=买等级窗, 6=至尊死窗, 7=商店项),
  check activitywar=sample[0-7|-empty]。
  真实核对: sample 节点332/Image 命中132
  缺失0/未赋值15/越界2 列表7, sample1
  节点4/命中2/未赋值0/越界2, sample2
  节点25/命中14/未赋值2/越界0,
  sample3 节点12/命中3/未赋值1/越界0,
  sample4 节点15/命中4/未赋值2/越界4,
  sample5 节点55/命中18/未赋值5/越界3
  列表1, sample6 节点31/命中10/未赋值4/
  越界3, sample7 节点10/命中4/未赋值3/
  越界0, sample-empty 节点135/命中28/
  未赋值35/越界2; friendmisc 回归不变
  (节点21/命中5/未赋值1/越界8)。
  全套 2112/2112 (2079+33), 未 live
  复连, 像素对照仍待 (无 chromium)。
  未核清: qYVI 内层、ItemBase 项渲染、
  setTitle 落点、HFTK 观察去重、
  MouseScroller、CautionView 回调、
  RedDotControl、MovieClip 特效资源、
  ShopHotView/ShopBuyBtnView 内层、
  convertItemIcon/findShopCnf/
  findItemIcon/getBagCapacity/MPDpiB
  内层、getWarCurrency 来源、
  RuleTipsButton 内层、warActId 协议帧。
  下一步候选 (只本体): 其余本体小皮肤
  盘点 (activityCopies/guild/fourImages
  等)/交互层/像素对照; 分发签名/UI
  双套/网页版去留等楼主拍板项不擅自
  决定、不重复催问。
- wordFormula 四皮肤 1:1 赋值层+切片接线
  (2027-01-02, 1:1 界面重写第一百六十九步):
  WordFormulaViewSkin/WordFormulaItemViewSkin/
  WordFormulaLevelUpWinSkin/
  WordFormulaShowInfoViewSkin (role 字诀,
  RoleTabEnum.WORDFORMULA=22 自己/他人双面板,
  sys29 StrengthenType.WordFormu=5 已接入,
  send_29_1/29_2 只透出)。怪癖照录:
  ItemView.setSeleted 无 seletectd 节点死代码
  真调抛; 升阶窗满阶切回 txt_get 恒隐不恢复、
  costLab 恒隐死件、lbMax 皮肤残留「青龙之魂
  已达满阶」、postFourResult 无参落失败特效、
  GET_PROPS 监听与 StrengthenMgr case6 实际
  发的 SPECIAL 事件错位永不触发; 提示窗
  txtAttrib 语言键 Tips1-4 不存在+恒隐双死、
  txtLimit 文案写了恒隐 (真实配置无 limit
  行)、gNextList 只设渲染器永不喂数据;
  WordFormulaData 静态类无调用方死代码。
  ?skin=wordformula (skinpage0 面板/1 格/
  2 升阶窗/3 提示), check
  wordformula=sample[0-3|-empty]。真实核对
  (WordFormulaConfig 4 部位x51 行 lv0-50
  注入): sample 节点19/Image 命中6缺失0/
  未赋值1 (bg)/越界1, sample1 节点2/命中1/
  未赋值0/越界2, sample2 节点86/命中20/
  未赋值1 (costLab)/越界17 列表13, sample3
  节点27/命中6/未赋值0/越界27 (皮肤无高)
  列表4, sample-empty 节点19/命中6/未赋值7/
  越界1; activitywar 回归不变 (节点332/
  命中132/未赋值15)。全套 2143/2143
  (2112+31), 未 live 复连, 像素对照仍待
  (无 chromium)。盘点: EXML 615 类名未提及
  190->186 (含外部渠道约 91 只登记不推进)。
  未核清: RoleBasePanel/gIRYTi/TipsBase 基类
  时序、双绑法、HFTK 去重、getItemAttStr
  ByType/qYVI/isRedDot/MPDpiB/getItemIDByCost
  内层、MovieClip 特效、项渲染、29/2 result
  语义。下一步候选 (只本体): 其余本体小皮肤
  (activityCopies/guild/fourImages/result 等)/
  交互层/像素对照; 分发签名/UI 双套/网页版
  去留等楼主拍板项不擅自决定、不重复催问。
- fourImages 七皮肤 1:1 赋值层+切片接线
  (2027-01-02, 1:1 界面重写第一百七十步):
  FourImagesViewSkin/FourImagesItemViewSkin/
  FourImageLevelUpWinSkin/
  FourImagesShowInfoViewSkin/
  FourImagesStarViewSkin/
  FourImagesLevelViewSkin/
  FourImagesInfoLevelViewSkin (role 四象,
  RoleTabEnum.FOUR 自己/他人双宿主同皮,
  sys29 StrengthenType.Four=2 已接入,
  send_29_1/29_2 只透出; 同目录
  AttrItemCur/Next/CostItem 三皮此前已做,
  本步整目录收官)。怪癖照录: 格
  lbLevel 恒隐只清不清显、listStar 八星格
  恒隐无人 setData、setSeleted 节点存在
  但 source 空串无调用方; 面板 updateData
  死表达式 strengthenDic[2]、他人宿主无
  $onClose 双绑不解、seltecdFourImagesItem
  拼写字段无人赋值; 升阶窗 txt_get 满阶
  切回恒隐、costLab 恒隐、postFourResult
  无参落失败特效、onChange 关 GaimItemWin
  (字诀窗无此步)、getMaxLv pop 末行键序
  依赖、getAttrib 整表缺失抛、convertItem
  Icon 非 type0 查 NumericalIcon[type]
  错位; 提示窗 txtAttrib 语言键存在但恒隐、
  txtLimit 写文恒隐 (真实配置无 limit 行)、
  limit 非4长空循环、gNextList 只设渲染器
  永不喂数据、无行 getAttrib(pos,1) 丢弃;
  LevelView 宿主无方法无实例化、
  InfoLevelView 无宿主, 两死皮肤。
  ?skin=fourimages (skinpage0 面板/1 格/
  2 升阶窗/3 提示/4 星格/5 Level 死皮/
  6 InfoLevel 死皮), check
  fourimages=sample[0-6|-empty]。真实核对
  (FourStarsConfig 4 部位x41 行 lv0-40
  注入): sample 节点135/Image 命中70缺失0
  空串4/未赋值1 (bg)/越界0, sample1
  节点31/命中17/未赋值3/越界1, sample2
  节点75/命中18/未赋值2/越界17 列表8,
  sample3 节点18/命中3/未赋值0/越界2,
  sample4 节点2/命中2/未赋值1/越界0,
  sample5 节点24/命中15/未赋值12/越界0,
  sample6 节点28/命中19/未赋值13/越界0,
  sample-empty 节点135/命中70/未赋值7/
  越界0; wordformula 回归不变 (节点19/
  命中6/未赋值1/越界1)。全套 2169/2169
  (2143+26), 未 live 复连, 像素对照仍待
  (无 chromium)。盘点 (本步口径: EXML
  615 类名在仓库全部 .mjs/.md/.json/.html
  未提及): 149->142 (含 allPlatformFuli
  渠道 64 只登记不推进, 提及法高估剩余)。
  未核清: BaseView/gIRYTi/TipsBase 基类
  时序、双绑法、HFTK 去重、属性串/qYVI/
  isRedDot/MPDpiB/getItemIDByCost/
  getPropsTxt 内层、MovieClip 特效、项
  渲染、GET_PROPS_STRENGTHEN_FOUR_IMAGE
  触发方、29/2 result 语义、getMaxLv
  键序。下一步候选 (只本体): 其余本体
  小皮肤 (activityCopies 余7/guild 余7/
  result 8+1/activitypay 6/CrossServer
  4+2+2/chat 余3 等; phone/main 需先判
  是否本体)/交互层/像素对照; 分发签名/
  UI 双套/网页版去留等楼主拍板项不擅自
  决定、不重复催问。
