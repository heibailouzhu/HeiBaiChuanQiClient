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
