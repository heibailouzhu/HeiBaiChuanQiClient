// 跨服 kuafu (sys33) 解码
// 与状态折叠 (离线, 不连
// 服务器、不自动连跨服)
// 证据: 旧 app.KFManager
// (sysId=kuafu=33, 注册
// msg1 post_g_33_1; 字段
// _kfRoleId 只读 getter
// kfRoleId + original
// RoleId 发送时写入):
// - 发送 s_33_1(): 先开
//   KFView (type=true,
//   speed=随机 2000-4000
//   ms 进度条, 文案
//   language_Common_231
//   「前往跨服...」, 30s
//   未完成弹 Tips138 并
//   onClose 断开), 延迟
//   同 speed 后写
//   originalRoleId=
//   MiOx.roleId 再发空
//   载荷 33/1。调用点:
//   活动 sys25 sKuaFu
//   (Operate 28) 成功
//   (result byte 0) 时
//   crossServerActID=
//   actId 后自动发;
//   失败弹 Tips140[
//   result-1] (转生未达
//   6 转/开服未达 32 天);
//   聊天输入「@#@kf」
//   隐藏指令直发 (ChatMgr
//   在上报逻辑之前返回)。
// - 下行 33/1 post_g_33_1:
//   result:i8 (readByte);
//   非 0: 关 KFView + 弹
//   language_Tips138
//   「跨服服务器连接
//   失败！」(带颜色码),
//   不再读后续字段;
//   0: host:readString,
//   serverId:u32,
//   kfRoleId:u32 (写
//   _kfRoleId), port:u32,
//   调 ubnV.KFLogin(
//   kfRoleId, serverId,
//   host, port, serverId)。
// - KFLogin(e,i,r,n,o):
//   关当前 socket、新建,
//   ihUJ=true (跨服标志),
//   _kFRoleId=e,
//   _KFServerId=i,
//   _KFOriginalSrvid=o
//   (调用方传 o=serverId
//   与 i 相同, 怪癖照实),
//   host 含「:端口」且
//   非空时 port 改
//   parseInt(冒号后)
//   (host 本身不裁剪,
//   wss 分支拼
//   wss://host:port 会
//   双端口怪癖); https
//   页面或 wx 走
//   connectByUrl(wss://
//   host:port), 否则
//   connect(host,port)
//   明文。跨服进图后
//   255/9 回 accountId,
//   客户端发 0/1(account
//   Id, kfRoleId) (TKZUv
//   g_255_9; codec 已有
//   encodeKfCheckAccount/
//   decodeKfAccount)。
// - 回本服: KuaFuQuit
//   RuleIcon 与 Main
//   Button3 configid66:
//   开 KFView (type=false
//   文案 Common_231_1
//   「回到本服...」) 延迟
//   2-4s 后 reLogin()
//   重连本服, 不发 sys33。
//   跨服中 ihUJ 且
//   crossServerActID!=0
//   进图后 showCross
//   ServerView(actId)。
// 本层只折叠结果并透出
// 连接计划 (needsCross
// Connect), 不自动断开/
// 连接跨服网关 (连跨服
// 须楼主当次批准, 同
// activity.mjs 先例)。
// 安全: KFManager/KFView/
// KuaFuQuitRuleIcon/Main
// Button3 grep http/
// report/navigate/window
// .open/ExternalInterface/
// location/XMLHttpRequest
// 无命中, 无第三方跳转;
// ubnV 通用 socket 层有
// reporting 上报与
// location.protocol 判
// wss (连的是服务端下发
// 的跨服网关, 非第三方
// 站点), 上报不复刻;
// ChatMgr/BagGoldChange
// View 把 originalRoleId
// 拼进聊天/金币 HTTP
// 上报参数 (第三方上报,
// 已在聊天系统丢弃, 本
// 层不复刻)。host 为
// 服务端下发, 本层只
// 透出不连接。
// 未定性: result 非 0
// 各值区别 (旧统一
// Tips138)、host 实际
// 格式 (是否带端口)、
// serverId 与 original
// Srvid 同值是否服务端
// 约定、30s 超时后
// onClose 的重连路径。

export const KUAFU_FAIL_TIP =
  "跨服服务器连接失败！";
// language_Tips138 原文
// (带颜色码)
export const KUAFU_FAIL_TIP_RAW =
  "|C:0xe50000&T:跨服服务器连接失败！|";
// language_Common_231/231_1
export const KUAFU_GO_LABEL =
  "前往跨服...";
export const KUAFU_BACK_LABEL =
  "回到本服...";
// language_Tips140 (活动
// sKuaFu 失败, result-1
// 索引; 越界旧取 undefined
// 拼进文案, 本层 null)
export const KUAFU_ACT_TIPS = [
  "转生未达到6转，无法参加跨服活动",
  "开服天数未达到32天，无法参加跨服活动",
];
export const kuafuActTip = (result) =>
  KUAFU_ACT_TIPS[result - 1] ?? null;
// KFView 进度随机时长
// MathUtils.limit(2e3,4e3)
// 与 30s 超时 (旧常量)
export const KUAFU_VIEW_MS = [2000, 4000];
export const KUAFU_TIMEOUT_MS = 30000;

// 旧 KFLogin 连接计划派生
// (不真连): host 含冒号
// 端口覆盖 port; wss 拼
// 接照旧 (host 带端口时
// 双端口怪癖照实透出)。
export function kuafuConnectPlan({
    host, serverId, kfRoleId, port,
    secure = false } = {}) {
  const parts = String(host ?? "")
    .split(":");
  const effectivePort =
    parts[1] && parts[1].length
      ? parseInt(parts[1], 10)
      : port;
  return {
    kfRoleId, kfServerId: serverId,
    // 旧 o 传 serverId 本身
    originalSrvid: serverId,
    host, port, effectivePort,
    url: secure
      ? `wss://${host}:${effectivePort}`
      : null,
    needsCrossConnect: true,
  };
}

export class KuafuStore {
  constructor() { this.clear(); }
  clear() {
    this.loaded = false;
    this.kfRoleId = undefined;
    // 旧发送时写 MiOx.roleId
    this.originalRoleId = undefined;
    this.result = null;
    this.plan = null;
    this.applyCount = 0;
  }
  // 旧 s_33_1 延迟后写
  // originalRoleId 再发包;
  // 会话发送前调用。
  noteApply(roleId) {
    this.originalRoleId = roleId;
    this.applyCount++;
  }
  // 派发 sys33; 未注册 msg
  // 返回 null。
  apply(sys, msg, r) {
    if (sys !== 33 || msg !== 1)
      return null;
    this.loaded = true;
    const result = r.i8();
    this.result = result;
    if (result) {
      // 旧关 KFView+弹
      // Tips138, 不读后续
      return { type: "kuafu-result",
               sys, msg, result,
               ok: false,
               tip: KUAFU_FAIL_TIP,
               closeView: true,
               remaining: r.remaining };
    }
    const host = r.string();
    const serverId = r.u32();
    const kfRoleId = r.u32();
    this.kfRoleId = kfRoleId;
    const port = r.u32();
    this.plan = kuafuConnectPlan({
      host, serverId, kfRoleId, port });
    return { type: "kuafu-result",
             sys, msg, result, ok: true,
             host, serverId, kfRoleId,
             port, plan: this.plan,
             needsCrossConnect: true,
             remaining: r.remaining };
  }
}
