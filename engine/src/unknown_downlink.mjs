// 未注册下行透出仓 (离线, 不连服务器)
// 证据: 2026-12-25 零区 live 实测出现 sys52 msg1 下发, 旧客户端
// main.min/lib.min/socket.min 中无 sys52 系统枚举 (jDIWJt 无 52)、
// 无 sysId=52 的类、无 YrTisc 注册、无 writeCmd/getBytesTwo(52,*)
// 发送点 (protocol-registry.json registrations/sendSites 均无
// sys52); 旧客户端按未注册消息整帧丢弃。语义未定性不猜, 本层
// 计数+末帧字节原样透出 (同 pk 24/3、entity 0/37·0/52 口径)。
// sys0 的 37/52 与 sys26 的 31 分别折叠进 EntityStore/GlobalStore,
// 本仓只收无对应系统的 52/1。
import { readRawRemaining } from "./entity.mjs";

export class UnknownDownlinkStore {
  constructor() { this.clear(); }
  clear() {
    this.records = {}; // "sys/msg" -> {count, lastBytes}
  }
  // 派发未注册下行 52/1; 其余返回 null。
  apply(sys, msg, r) {
    if (sys !== 52 || msg !== 1) return null;
    const bytes = readRawRemaining(r);
    const rec = this.records[`${sys}/${msg}`] ??=
      { count: 0, lastBytes: null };
    rec.count++;
    rec.lastBytes = bytes;
    return { type: "unknown-downlink", sys, msg,
             bytes, count: rec.count,
             unregistered: true, remaining: 0 };
  }
}
