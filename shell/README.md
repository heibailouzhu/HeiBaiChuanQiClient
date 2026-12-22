# 黑白传奇微端壳（client-shell）

楼主 2026-12-22 拍板「微端壳先行 + 引擎实验室并行」后的第一批本地验证骨架。
目标：Mac / Windows / 安卓能装、双击进游戏；游戏本体仍是现有 Egret H5（远程加载，资源边玩边下，不进安装包）。

## 1. 选型结论

**桌面选 Electron，安卓选 Capacitor。Tauri 本期不选。**

| 维度 | Electron | Tauri | Capacitor（安卓） |
|---|---|---|---|
| 渲染一致性 | 自带 Chromium，三端同一引擎，Egret Canvas/WebGL 行为一致【推断，待真机帧率实测】 | Mac 用 WKWebView、Win 用 WebView2，引擎与版本随系统漂移，老 Egret 兼容风险最高【推断】 | 安卓系统 WebView（Chromium 内核），版本随设备漂移，需定最低 WebView 版本【推断】 |
| 包体积 | 安装包约 80–150MB【推断】，对微端可接受（资源不在包内） | 约 5–15MB【推断】，最优但非决定因素 | APK 约 5–10MB【推断】 |
| 自动更新 | electron-updater 成熟（Mac 需签名+公证、Win 需 NSIS） | 官方 updater 可用，同样依赖签名 | 无静默更新：官网直装靠应用内提示下载新 APK |
| 缓存控制 | 独立 partition、clearCache API 明确【本机代码已用】 | 各平台 WebView 缓存 API 不一、控制力弱【推断】 | WebView 缓存，清理与配额控制有限【推断】 |
| ws/wss | Chromium 规则：https 页面禁 ws:// 混合内容 | WKWebView/WebView2 同样禁混合内容 | cleartext 开关可过渡放行 http/ws【配置已开】 |
| linux.do 登录 | 壳内导航白名单放行 linux.do（https）【代码+单测已验】；通行密钥/2FA 在内嵌浏览器可能受限，备选系统浏览器+深链回跳【待实测】 | 同左，且 WebView 差异更大 | 同左；Discourse OAuth 在 WebView 内可用性待真机实测 |
| 签名/公证 | Mac Developer ID+公证、Win 代码签名，均需证书 | 同左 | APK 自有 keystore 签名即可直装 |
| 构建机器 | Mac 包必须 macOS 构建；Win 包建议 Windows 构建（Linux 交叉需 Wine、签名麻烦） | 需 Rust 工具链 + 各平台原生依赖；本机无 cargo【实测】 | 需 JDK 17 + Android SDK；本机无 java【实测】 |
| 团队契合 | JS/TS，与现有 React/Go 栈一致 | 需 Rust 能力储备 | JS，与桌面共用 www 启动页 |

决定性理由：本项目风险不在包体积，而在**老 Egret 客户端在不同 WebView 上的兼容与性能一致性**。Electron 用体积换确定性；等引擎实验室（自有 TS 客户端）落地后，同一 Electron/Capacitor 壳可直接复用，Tauri 可在那时再评估迁移。

## 2. 骨架结构

```
config/default.json     服务器地址占位配置（官网域名；禁止写账号/token）
src/main.js             Electron 主进程：窗口/全屏(F11)/刷新(F5)/清缓存(Ctrl+Shift+Delete)、
                        独立缓存分区、导航白名单、外链交系统浏览器、权限默认拒绝
src/url-policy.js       导航策略：官网+linux.do(https) 壳内打开，其余外链外跳，file:/javascript: 拦截
src/logger.js           日志脱敏：account/token/password/code 等 query 参数一律 [redacted]
src/updater.js          自动更新占位：未配 updateFeedUrl 时不启用
src/preload.js          只暴露只读壳信息，远程页无 Node 能力（contextIsolation+sandbox）
www/                    安卓启动页 + 桌面离线错误页
capacitor.config.json   安卓配置（cleartext 为 http+ws 现状的过渡开关）
build/entitlements.mac.plist  Mac 公证 entitlements 占位
test/policy.test.js     导航策略/脱敏/配置单测
package.json            electron-builder 三端打包配置（publish 地址为占位 example.invalid）
```

改服务器地址：改 `config/default.json` 的 `baseUrl`/`allowedHosts`，并同步 `www/launcher.js`（安卓启动页）。本地联调可用环境变量 `HBCQ_BASE_URL` 覆盖（不接受任何凭据类配置）。

## 3. 本地验证（2026-12-22，本机 Linux，Node v24.22.1 / npm 10.9.4）

- `npm run check`：7 个 JS 文件语法检查 + 4 个单测（导航白名单、外链外跳、危险协议拦截、token 脱敏、配置无凭据）全过。
- `npm install --ignore-scripts`：436 个包安装成功（约 50s），依赖可解析；已生成 package-lock.json。验证后已删 node_modules（约 569MB）省空间，`npm install` 可恢复。
- `cap --version` → 6.2.4；`electron-builder --version` → 25.1.8。
- Electron 二进制下载后 `electron --version` → v33.4.11（有 dbus 报错为无桌面环境所致，不影响）。
- 无头启动实测：本地起静态服务器，`HBCQ_BASE_URL=http://127.0.0.1:18765 electron --ozone-platform=headless`，主进程正常启动、打印脱敏后的加载地址、自动更新正确处于禁用态，进程常驻至超时被杀。**未验证**：真实页面渲染、进游戏、帧率（无桌面/真机，且本批不碰线上、不使用账号）。

## 4. 三端构建路径（还缺什么）

- **Mac**：需 macOS 构建机（楼主的 Mini 可用）+ Xcode Command Line Tools；`npm run dist:mac` 产 dmg+zip。正式分发需 Apple Developer 账号（Developer ID 证书）做签名+公证，否则玩家打开会遇 Gatekeeper 拦截（右键打开可绕，体验差）。图标需 `build/icon.icns`（1024px 源图生成，待做）。
- **Windows**：建议 Windows 构建机或 CI；`npm run dist:win` 产 NSIS 安装包。无代码签名证书时 SmartScreen 会警告（可「仍要运行」），正式对外建议买 OV/EV 证书。图标需 `build/icon.ico`。
- **安卓**：需 JDK 17 + Android SDK（本机均无，未生成 android/ 原生工程）；`npm run cap:add:android && npm run cap:sync` 后用 Android Studio/Gradle 出 APK，keystore 自行保管。图标/启动图待做；横屏锁定、安全区、返回键行为要在原生工程里补。
- **更新服务器**：HTTPS 静态目录放 electron-updater 的 latest.yml + 安装包，`config/default.json` 填 `updateFeedUrl` 并改 package.json 的 publish 占位地址后才启用。

## 5. 风险清单

1. **https 与 ws 混合内容（最高优先）**：现官网 http、游戏 ws 直连网关。壳内加载 http 可玩；一旦官网切 https，ws:// 会被 Chromium/WebView 拦截，必须先完成 WSS 反代并验证 Egret 拼址。安卓 cleartext 开关只是过渡。
2. **token 在 URL 里**：play 链接 query 带 account/token。壳已做日志脱敏与导航白名单，但浏览器历史/缓存仍可能留痕；长期应改一次性短票据（与服务端契约相关，另案）。
3. **资源缓存配额**：3GB 资源靠 WebView/Electron HTTP 缓存边玩边下，缓存可能被系统淘汰导致重复下载。正式版需自有资源缓存层（清单+哈希+淘汰策略），与引擎实验室共用，壳骨架尚未实现。
4. **linux.do 登录内嵌可用性**：OAuth 跳转已白名单放行，但 2FA/通行密钥在内嵌 WebView 可能失败，需真机实测；备选系统浏览器登录+自定义协议深链回壳。
5. **安卓 WebView 碎片化**：老设备 WebView 版本旧，Egret 性能与兼容需定最低版本并在启动页检测提示。
6. **应用商店政策**：纯远程内容壳上架（尤其苹果）大概率被拒；本规划按官网直装/APK 直装，若要上架需另案。
7. **未签名分发信任**：Mac 未公证、Win 未签名都会有系统警告，朋友试玩可接受，对外推广前需解决。
