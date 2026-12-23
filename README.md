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
  全套测试 41 项,Actions 通过)。布局核 main.min handler,无真实战斗
  抓包样本,待批准零区实测补回归。
- 游戏资源约 3GB 不入仓、不塞安装包，微端边玩边下载+本地缓存。

## 文档
- `docs/30-客户端引擎与多端规划.md` 总规划与决策记录
- `docs/30b-引擎实验室-协议考古.md` 协议静态分析
- `docs/30c-引擎实验室-零区抓包验证.md` 零区实测结论

## 安全约定
- 仓库内禁止任何 token/密码/账号凭证；抓包脚本账号走环境变量 `ACCOUNT`，token 只在服务器内使用。
- fixture 已脱敏（token/账号/角色名等长替换）。
