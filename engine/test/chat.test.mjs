// 聊天 sys9: 合成包 + 零区 fixture 真实 9/1/9/2 字节回归
// (布局核 main.min ChatMgr/ChatMessage/ChatModel/ChannelID)
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeServerPacket, decodeClientPacket,
         encodeLookItem, encodeKfNoticeRequest } from "../src/codec.mjs";
import { ChatStore, channelLabel, systemTipKind, CHAT_CAP }
  from "../src/chat.mjs";
import { chatPanelStateFor, stripChatMarkup, validateChatSend }
  from "../src/chat_panel.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
function chatPacket(w, { channel = 4, sender = "甲", message = "你好",
                         level = 84, playerId = 123n, item = null } = {}) {
  w.i8(channel).string(sender).string(message).i32(level)
   .u64(playerId).i8(item ? 1 : 0);
  if (item) w.u32(item.createTime).u16(item.wSeries)
             .i8(item.btServer).i8(item.btReserve);
  return w;
}

test("频道标签与系统提示分类", () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(channelLabel),
    ["私聊", "附近", "行会", "队伍", "世界", "系统"]);
  assert.equal(channelLabel(99), "频道99");
  assert.equal(systemTipKind(1), "exp");
  assert.equal(systemTipKind(11), "notice");
  assert.equal(systemTipKind(999), "tip");
});

test("9/1 入流分频道+综合, 展示物品字段保留", () => {
  const chat = new ChatStore();
  const ev = chat.apply(9, 1, readerOf(chatPacket(new Writer(),
    { item: { createTime: 7, wSeries: 8, btServer: 1, btReserve: 0 } })));
  assert.equal(ev.type, "chat");
  assert.equal(ev.entry.senderName, "甲");
  assert.deepEqual(ev.entry.item,
    { createTime: 7, wSeries: 8, btServer: 1, btReserve: 0 });
  chat.apply(9, 1, readerOf(chatPacket(new Writer(),
    { channel: 1, sender: "乙", message: "附近见" })));
  assert.equal(chat.channel(4).length, 1);
  assert.equal(chat.channel(1).length, 1);
  assert.equal(chat.all.length, 2);
  assert.equal(chat.apply(9, 99, readerOf(new Writer())), null);
  assert.equal(chat.apply(8, 1, readerOf(new Writer())), null);
});

test("频道上限 200 挤掉最旧", () => {
  const chat = new ChatStore();
  for (let i = 0; i < CHAT_CAP + 5; i++)
    chat.addMessage({ channel: 4, senderName: "甲", message: `m${i}` });
  assert.equal(chat.channel(4).length, CHAT_CAP);
  assert.equal(chat.channel(4)[0].message, "m5");
  assert.equal(chat.all.length, CHAT_CAP);
});

test("9/2 系统提示/9/4 状态/9/3 空实现透出", () => {
  const chat = new ChatStore();
  const w = new Writer(); w.u16(5).string("称号已激活");
  const ev = chat.apply(9, 2, readerOf(w));
  assert.deepEqual([ev.type, ev.kind, ev.message],
    ["system-chat", "tip", "称号已激活"]);
  const w2 = new Writer(); w2.u16(4); // 无正文
  assert.equal(chat.apply(9, 2, readerOf(w2)).message, "");
  assert.equal(chat.systemTips.length, 2);
  const w3 = new Writer(); w3.i8(1);
  assert.equal(chat.apply(9, 4, readerOf(w3)).state, 1);
  assert.equal(chat.lastSendState, 1);
  assert.equal(chat.apply(9, 3, readerOf(new Writer())).type,
    "chat-private-empty");
});

test("9/11 跨服公告追加 + 9/12 清空保留公告 + 9/15 按角色清理", () => {
  const chat = new ChatStore();
  const w = new Writer();
  w.i8(0).i32(2).i8(1).u32(100).string("公告一")
   .i8(2).u32(200).string("公告二");
  const ev = chat.apply(9, 11, readerOf(w));
  assert.equal(ev.total, 2);
  assert.equal(chat.kfNotices[1].message, "公告二");
  chat.addMessage({ channel: 4, senderName: "甲", message: "a",
                    playerId: 123n });
  chat.addMessage({ channel: 4, senderName: "我", message: "b",
                    playerId: 999n, isMe: true });
  chat.addMessage({ channel: 5, senderName: "", message: "系统",
                    playerId: 123n });
  const wp = new Writer(); wp.u32(123);
  const purge = chat.apply(9, 15, readerOf(wp));
  // 综合流 3 条全删 + 世界频道 2 条; 系统频道桶不在清理范围
  assert.equal(purge.removed, 5);
  assert.equal(chat.all.length, 0);
  assert.equal(chat.channel(5).length, 1);
  chat.apply(9, 12, readerOf(new Writer()));
  assert.equal(chat.channel(5).length, 0);
  assert.equal(chat.kfNotices.length, 2);
});

test("9/6 查看物品结果 flag 两分支", () => {
  const chat = new ChatStore();
  const w = new Writer(); w.i8(0);
  assert.deepEqual(chat.apply(9, 6, readerOf(w)),
    { type: "chat-look-item", flag: 0, item: null });
});

test("C->S 9/6 series 怪癖与 9/11 请求布局", () => {
  let d = decodeClientPacket(encodeLookItem(0x5001, 1, "12345"));
  assert.deepEqual([d.sys, d.msg], [9, 6]);
  assert.equal(d.payload.u64(), 12345n);
  assert.equal(d.payload.remaining, 0);
  d = decodeClientPacket(encodeLookItem(0x5001, 2, "1.5e9"));
  assert.equal(d.payload.f64(), 1.5e9);
  d = decodeClientPacket(encodeKfNoticeRequest(0x5001, 3, 2, 200));
  assert.deepEqual([d.sys, d.msg, d.payload.u8(), d.payload.i32(),
                    d.payload.u32()], [9, 11, 5, 2, 200]);
});

test("富文本标记剥离保留文本与首色", () => {
  assert.deepEqual(stripChatMarkup("|C:0xe50000&T:◇称号◇| 上线了"),
    { text: "◇称号◇ 上线了", color: "#e50000" });
  assert.deepEqual(stripChatMarkup("普通文本"),
    { text: "普通文本", color: null });
  assert.equal(stripChatMarkup("|E:-2,25,&U:&C:0x28ee01&T:开启狂暴|，加成").text,
    "开启狂暴，加成");
});

test("面板页签/系统合并/发送校验", () => {
  const chat = new ChatStore();
  chat.addMessage({ channel: 4, senderName: "甲", message: "世界好" });
  const w = new Writer(); w.u16(11).string("|C:0xe50000&T:公告|");
  chat.apply(9, 2, readerOf(w));
  const all = chatPanelStateFor({ chat, tab: -1, open: true });
  assert.equal(all.lines.length, 1);
  assert.equal(all.lines[0].display, "甲：世界好");
  const sys = chatPanelStateFor({ chat, tab: 5, open: true });
  assert.equal(sys.lines[0].text, "公告");
  assert.equal(sys.sendable, false);
  assert.equal(chatPanelStateFor({ chat: null }).lines.length, 0);
  assert.equal(validateChatSend({ channel: 4, text: " hi " }).ok, true);
  assert.equal(validateChatSend({ channel: 5, text: "hi" }).ok, false);
  assert.equal(validateChatSend({ channel: 4, text: "  " }).ok, false);
  assert.equal(validateChatSend({ channel: 0, text: "hi" }).ok, false);
  const cd = validateChatSend({ channel: 4, text: "hi",
                                now: 1500, lastSentAt: 1000 });
  assert.deepEqual([cd.ok, cd.waitMs], [false, 1500]);
});

test("会话 sendChat 发 9/1 且冷却拒绝, 收 9/1 进 ChatStore", () => {
  const sent = [];
  let now = 10000;
  const ses = new GameSession({ send: (b) => sent.push(b),
                                now: () => now });
  ses.state = "in-game"; ses.salt = 0x5001;
  ses.sendChat(4, "大家好");
  const d = decodeClientPacket(sent.at(-1));
  assert.deepEqual([d.sys, d.msg, d.payload.u8(),
                    d.payload.string(), d.payload.string()],
    [9, 1, 4, "大家好", ""]);
  assert.throws(() => ses.sendChat(4, "太快"), /频繁/);
  now += 2000;
  ses.sendChat(0, "私聊你", { target: "甲" });
  // 收包: 服务端 9/1 定长填充同样进 store
  const w = new Writer().u16(0x5001).u8(9).u8(1);
  chatPacket(w, { channel: 5, sender: "", message: "系统广播" });
  const frame = new Uint8Array(1026);
  frame.set(w.bytes());
  const ev = ses.handleFrame(frame);
  assert.equal(ev.type, "chat");
  assert.equal(ses.chat.channel(5)[0].message, "系统广播");
  assert.ok(ev.padding > 900);
});

test("零区 fixture 真实 9/1 定长填充与 9/2 恰好读完", () => {
  const r = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const chat = new ChatStore();
  const frames = r.fixtureA.filter((f) => f.dir === "S" && f.sys === 9);
  assert.equal(frames.filter((f) => f.msg === 1).length, 8);
  assert.equal(frames.filter((f) => f.msg === 2).length, 7);
  for (const f of frames) {
    const d = decodeServerPacket(Buffer.from(f.hex, "hex"));
    const ev = chat.apply(d.sys, d.msg, d.payload);
    assert.ok(ev, `9/${f.msg} 应可解码`);
    if (f.msg === 1) {
      assert.equal(f.len, 1026); // 定长零填充包
      assert.equal(ev.entry.channel, 5);
      assert.ok(ev.entry.message.length > 0);
      assert.ok(ev.padding > 0);
    } else {
      assert.equal(d.payload.remaining, 0);
      assert.ok(ev.message.length > 0);
    }
  }
  assert.equal(chat.channel(5).length, 8);
  assert.equal(chat.systemTips.length, 7);
});
