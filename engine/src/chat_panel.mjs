// 聊天面板纯逻辑 (离线, 不连服务器): ChatStore -> 面板渲染
// 状态 (页签/消息行/发送校验), 切片页只负责 DOM。
// 消息正文含旧客户端富文本标记: |C:0xRRGGBB&T:文本| 颜色段、
// |E:...| 表情/链接段等。本层剥成纯文本显示并透出首个颜色,
// 不把标记原文糊到界面上; 完整富文本渲染待 UI 定版。
import { SENDABLE_CHANNELS, CHAT_SEND_CD_MS,
         channelLabel } from "./chat.mjs";

// 页签: -1 综合, 其余为频道 id (可发频道 + 系统提示)
export const CHAT_TABS = [
  { id: -1, label: "综合" },
  ...SENDABLE_CHANNELS.map((id) => ({ id, label: channelLabel(id) })),
  { id: 5, label: "系统" },
];
export const clampChatTab = (tab) =>
  CHAT_TABS.some((t) => t.id === tab) ? tab : -1;

// 剥富文本标记: |C:0x..&T:文本| -> 文本 (记首色),
// |E:...&T:文本| -> 文本, 其余 |...| 段整段去掉,
// 裸 |C:0x..&T: 前缀 (无闭合) 同样处理。
export function stripChatMarkup(text) {
  let color = null;
  let out = String(text ?? "").replace(
    /\|([A-Z]):([^|]*)\|/g, (_m, kind, body) => {
      const t = body.match(/(?:^|&)T:([\s\S]*)$/);
      if (kind === "C" && !color) {
        const c = body.match(/^0x([0-9a-fA-F]{6})/);
        if (c) color = `#${c[1]}`;
      }
      return t ? t[1] : "";
    });
  out = out.replace(/\|C:0x([0-9a-fA-F]{6})&T:/g, (_m, hex) => {
    if (!color) color = `#${hex}`;
    return "";
  }).replace(/\|[A-Z]:[^|]*$/g, "");
  return { text: out, color };
}

function lineFor(entry) {
  const { text, color } = stripChatMarkup(entry.message);
  const sender = entry.senderName ?? "";
  return {
    seq: entry.seq,
    channel: entry.channel,
    channelLabel: channelLabel(entry.channel),
    sender,
    level: entry.level ?? null,
    isMe: !!entry.isMe,
    hasItem: entry.isGoods === 1,
    color,
    text,
    display: sender ? `${sender}：${text}` : text,
  };
}

// chat 可为 null (未进图): 面板仍可打开显示空态。
// limit 只取最近 N 行渲染 (store 里仍保留 200)。
export function chatPanelStateFor({
  chat = null, tab = -1, open = false, limit = 60,
} = {}) {
  const activeTab = clampChatTab(tab);
  const source = !chat ? []
    : activeTab === -1 ? chat.all
    : activeTab === 5
      ? [...chat.channel(5),
         ...chat.systemTips.map((t) => ({
           seq: t.seq, channel: 5, senderName: "",
           message: t.message, level: null, isMe: false,
         }))].sort((a, b) => a.seq - b.seq)
      : chat.channel(activeTab);
  const lines = source.slice(-limit).map(lineFor);
  const tabs = CHAT_TABS.map((t) => ({
    ...t,
    active: t.id === activeTab,
    count: !chat ? 0
      : t.id === -1 ? chat.all.length
      : t.id === 5 ? chat.channel(5).length + chat.systemTips.length
      : chat.channel(t.id).length,
  }));
  const signature = JSON.stringify([
    open, activeTab, tabs.map((t) => t.count),
    lines.map((l) => [l.seq, l.display, l.color]),
  ]);
  return {
    open: !!open,
    activeTab,
    tabs,
    lines,
    total: source.length,
    sendable: SENDABLE_CHANNELS.includes(activeTab),
    summaryText: source.length
      ? `${tabs.find((t) => t.active).label} ${source.length} 条`
      : "暂无消息",
    signature,
  };
}

// 发送校验 (旧客户端 s_9_1 前置规则): 空内容不发; 私聊须有
// 目标名; 本地冷却 2s。返回 {ok} 或 {ok:false, reason, waitMs}。
export function validateChatSend({
  channel, text, target = "", now = Date.now(), lastSentAt = 0,
} = {}) {
  if (!SENDABLE_CHANNELS.includes(channel))
    return { ok: false, reason: "该频道不能发言" };
  if (!String(text ?? "").trim())
    return { ok: false, reason: "内容为空" };
  if (channel === 0 && !String(target ?? "").trim())
    return { ok: false, reason: "私聊须填写目标名字" };
  const waitMs = lastSentAt + CHAT_SEND_CD_MS - now;
  if (lastSentAt && waitMs > 0)
    return { ok: false, reason: "聊天过于频繁", waitMs };
  return { ok: true };
}
