// 聊天消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.ChatMgr (postChatInfo/postSystemChat/
//   postPrivateChat/postChatState/post_LookItem/post_9_11/12/15,
//   s_9_1/lookItem/requestKFNotice), app.ChatMessage,
//   app.ChatModel (各频道上限 200), app.ChannelID 枚举。
// 频道: 0私聊 1附近 2行会 3队伍 4世界 5系统提示 6系统
//       7活动 8个人日志 (本地, 不上行)。
// 重要: 旧客户端 s_9_1 发包前还会把聊天内容经 HTTP 上报到
//   reportURL 等第三方地址 (含账号/token/角色 id)。自有引擎
//   只发 9/1 游戏包, 不复刻任何第三方上报。
// 真实字节: 零区 fixture 有 9/1x8 (定长 1026 字节零填充,
//   解码后尾随填充不读) 与 9/2x7 (恰好读完); 其余 msg
//   为合成包验证, 真实字节待楼主批准零区实测核对。
import { decodeChatMessage } from "./codec.mjs";
import { decodeUserItem } from "./bag.mjs";

export const CHAT_CHANNELS = [
  { id: 0, key: "private", label: "私聊" },
  { id: 1, key: "near", label: "附近" },
  { id: 2, key: "guild", label: "行会" },
  { id: 3, key: "team", label: "队伍" },
  { id: 4, key: "world", label: "世界" },
  { id: 5, key: "systemTips", label: "系统" },
  { id: 6, key: "system", label: "系统公告" },
  { id: 7, key: "activity", label: "活动" },
  { id: 8, key: "personal", label: "个人" },
];
export const channelLabel = (id) =>
  CHAT_CHANNELS.find((c) => c.id === id)?.label ?? `频道${id}`;
// 可上行发送的频道 (旧客户端 ChatView getChannelId 映射后
// s_9_1; 系统/活动/个人只收不发)
export const SENDABLE_CHANNELS = [0, 1, 2, 3, 4];
export const CHAT_CAP = 200; // ChatModel 各数组上限
export const CHAT_SEND_CD_MS = 2000; // 旧客户端本地发送冷却

// 9/2 系统提示类型 -> 旧客户端去向 (postSystemChat switch):
// 只分类透出, 弹窗/飘字等 UI 表现由渲染层决定。
export const SYSTEM_TIP_KINDS = {
  1: "exp", 2: "exp", 3: "money", 4: "fight", 5: "tip",
  6: "ignore", 7: "ignore", 8: "notice", 9: "notice",
  10: "announce", 11: "notice", 12: "notice", 13: "bullet",
  14: "boss", 15: "bullet2", 16: "jump", 17: "tip", 18: "tip",
  19: "tip", 20: "yuanbao", 21: "version",
};
export const systemTipKind = (type) => SYSTEM_TIP_KINDS[type] ?? "tip";

// 9/2: type:u16, [message:string] (包只剩 type 时无正文)
export function decodeSystemChat(r) {
  const type = r.u16();
  const message = r.remaining > 0 ? r.string() : "";
  return { type, kind: systemTipKind(type), message };
}
// 9/4: state:i8 (1=发送成功, 旧客户端清输入框/私聊回显)
export const decodeChatState = (r) => ({ state: r.i8() });
// 9/6 查看聊天物品结果: flag:i8, flag!=0 时 userItem 全量
export function decodeLookItem(r) {
  const flag = r.i8();
  return { flag, item: flag ? decodeUserItem(r) : null };
}
// 9/11 跨服公告列表: discard:i8, count:i32,
//   {type:i8, time:u32, message:string}[count]
export function decodeKfNotices(r) {
  r.i8();
  const count = r.i32(), notices = [];
  for (let i = 0; i < count; i++)
    notices.push({ type: r.i8(), time: r.u32(), message: r.string() });
  return { notices };
}
// 9/15 按角色清聊天: roleId:u32 (0 时只清自己 isMe 的)
export const decodeChatPurge = (r) => ({ roleId: r.u32() });

// 聊天状态: 与 ChatModel 一致分频道存 (各上限 200, 超限挤掉
// 最旧), all 为综合流 (同样 200)。与旧客户端的差异如实标注:
// - systemTips 数组旧客户端 setSystemData 不设上限, 这里统一
//   200 防内存无限涨 (长挂机更安全, 行为差异仅在 >200 条后)。
// - 9/15 清理旧客户端按 roleID/isMe 删 all/world/guild/near/
//   private/team 与 allMsg (不含 system/personal), 这里同范围。
export class ChatStore {
  constructor() {
    this.byChannel = new Map(CHAT_CHANNELS.map((c) => [c.id, []]));
    this.all = [];
    this.systemTips = [];   // 9/2 (不进频道流, 旧客户端走飘字/公告)
    this.kfNotices = [];    // 9/11 跨服公告 (旧客户端只追加)
    this.lastSendState = null; // 最近 9/4
    this.seq = 0;
  }
  _push(list, entry) {
    list.push(entry);
    if (list.length > CHAT_CAP) list.splice(0, list.length - CHAT_CAP);
  }
  // 9/1 入流: 未知频道也收 (进 all + 自建桶, 不丢消息)
  addMessage(m) {
    const entry = { ...m, seq: ++this.seq, isMe: !!m.isMe };
    if (!this.byChannel.has(entry.channel))
      this.byChannel.set(entry.channel, []);
    this._push(this.byChannel.get(entry.channel), entry);
    this._push(this.all, entry);
    return entry;
  }
  channel(id) { return this.byChannel.get(id) ?? []; }
  clear() {
    for (const list of this.byChannel.values()) list.length = 0;
    this.all = [];
    this.systemTips = [];
    // kfNotices 旧客户端 removeAllArr 不清, 保留
  }
  // 9/15: 删指定 roleId 的消息; roleId=0 时只删 isMe。
  // 旧客户端条件 (0!=i && roleID==i || isMe) 恒删 isMe, 同此。
  purge(roleId) {
    const hit = (e) => e.isMe
      || (roleId !== 0 && e.playerId != null
          && BigInt(e.playerId) === BigInt(roleId));
    let removed = 0;
    const sweep = (list) => {
      for (let i = list.length - 1; i >= 0; i--)
        if (hit(list[i])) { list.splice(i, 1); removed++; }
    };
    sweep(this.all);
    for (const id of [0, 1, 2, 3, 4]) sweep(this.channel(id));
    return removed;
  }
  // 派发 sys9; 未知 msg 返回 null (调用方计数)。
  apply(sys, msg, r) {
    if (sys !== 9) return null;
    switch (msg) {
      case 1: {
        const m = decodeChatMessage(r);
        // 9/1 定长零填充包: 尾随字节是填充, 不校验恰好读完
        return { type: "chat", entry: this.addMessage(m),
                 padding: r.remaining };
      }
      case 2: {
        const tip = decodeSystemChat(r);
        this._push(this.systemTips, { ...tip, seq: ++this.seq });
        return { type: "system-chat", tipType: tip.type,
                 kind: tip.kind, message: tip.message };
      }
      case 3: // postPrivateChat 旧客户端为空实现, 透出不吞
        return { type: "chat-private-empty", padding: r.remaining };
      case 4: {
        const { state } = decodeChatState(r);
        this.lastSendState = state;
        return { type: "chat-state", state };
      }
      case 6: {
        const { flag, item } = decodeLookItem(r);
        return { type: "chat-look-item", flag, item };
      }
      case 11: {
        const { notices } = decodeKfNotices(r);
        this.kfNotices.push(...notices);
        return { type: "kf-notices", notices,
                 total: this.kfNotices.length };
      }
      case 12:
        this.clear();
        return { type: "chat-clear" };
      case 15: {
        const { roleId } = decodeChatPurge(r);
        return { type: "chat-purge", roleId,
                 removed: this.purge(roleId) };
      }
      default: return null;
    }
  }
}
