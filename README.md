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
  下一步:切片页接 GameSession 真实连接渲染(浏览器 WS 登录->
  进图->移动/攻击;零区实测须楼主当次批准)+ UI 系统。
- 切片接 GameSession live 模式完成(2026-12-24 凌晨,本地实现未连服务器):
  `src/browser_transport.mjs` 浏览器 WS 传输层(一帧一包、Blob/ArrayBuffer
  保序、心跳 tick、断线退避重连 pid 不清自动重进、手动断开不重连、
  凭证只在内存且 URL 带 token 直接拒绝)+切片页 `?live=1` 登录面板
  (网关/账号/token/选角进图,token 输入后即清)、实体视图与回放共用
  渲染、WASD 移动/F 或点击锁怪/1-6 技能、地图与清单不一致 HUD 警告。
  假 WS 喂零区 fixture 全程回放到 in-game 验证 live 路径,全套测试 64 项;
  CI 改跑全部测试(此前漏 session)。真实连接渲染待楼主批准零区实测;
  下一步 UI 系统。
- 按图自动切清单完成(2026-12-24 凌晨,engine 分支):0/13 mapFile
  自动加载 manifest-<图小写>.json,失败保留当前图/防竞态/缓存;
  headless 回放 D001 自动切 D711 验证 254/254,全套测试 69 项。
  下一步 UI 系统;真实连接渲染待楼主批准零区实测。
- UI 第一块 HUD 完成(2026-12-24 凌晨,engine 分支):hud.mjs 血蓝/
  经验条(64位合并)/技能栏 1-6/目标名牌,切片底部 HUD 回放/live
  共用,headless 回放 254/254 验证,全套测试 74 项。下一步背包与
  技能名图标配置表;真实连接渲染待楼主批准零区实测。
- 背包解码完成(2026-12-24 凌晨,engine 分支):bag.mjs userItem
  全字段+sys8 全消息+BagStore 折叠+会话接入,合成包验证(零区
  抓包无 sys8),全套测试 79 项。下一步物品/技能名图标配置表与
  背包面板;真实连接渲染待楼主批准零区实测。
- 配置表消费+配置包加载完成(2026-12-24,engine 分支):
  config_tables.mjs 三表物品/技能名图标、config_package.mjs
  解 config.xml zip(242 表真实包核对),全套测试 90 项。
- 背包面板渲染完成(2026-12-24,engine 分支):bag_panel.mjs
  三页签/格子/选中详情,切片 B 开关、live 进图自动请求背包、
  双击使用,物品名文本占位待图标资源解析;headless 回放
  254/254 验证,全套测试 95 项。下一步图标资源解析/角色面板;
  真实背包字节与真实连接渲染待楼主批准零区实测。
- 图标资源解析完成(2026-12-24,engine 分支):icon_atlas.mjs
  Egret 图集解析+CSS 背景层,物品/品质底走 itemIcon 图集、
  技能走 main 图集,背包格与 HUD 技能格显示真实图标(帧缺失
  回退文本);真实核对物品图标 0 缺失、技能 51/57(6 个资源
  本身缺失);headless 回放 254/254 图集加载验证,全套测试
  102 项。下一步角色/装备面板;真实连接渲染待楼主批准零区实测。
- 角色/装备面板完成(2026-12-24,engine 分支):equip.mjs sys7
  自己装备解码(7/3 全量/7/1 穿/7/2 脱/7/4 更新,nPos=type-1,
  suit 分桶怪癖保留,查看他人未做)+role_panel.mjs 身份/属性行/
  16 固定槽+扩展槽,切片 C 开关、live 进图自动请求 7/3、双击
  脱下、背包装备页双击穿戴;headless 回放 254/254 显示真实
  属性行、装备未加载态(fixture 无 sys7),全套测试 112 项。
  下一步聊天/任务 UI 或查看他人装备;真实装备字节与真实
  连接渲染待楼主批准零区实测。
- 游戏资源约 3GB 不入仓、不塞安装包，微端边玩边下载+本地缓存。

## 文档
- `docs/30-客户端引擎与多端规划.md` 总规划与决策记录
- `docs/30b-引擎实验室-协议考古.md` 协议静态分析
- `docs/30c-引擎实验室-零区抓包验证.md` 零区实测结论

## 安全约定
- 仓库内禁止任何 token/密码/账号凭证；抓包脚本账号走环境变量 `ACCOUNT`，token 只在服务器内使用。
- fixture 已脱敏（token/账号/角色名等长替换）。
