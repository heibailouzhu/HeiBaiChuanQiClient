// 行会 sys10: 合成包验证 (布局核 main.min bfhrJ/GuildData/
// GuildMemberInfo/GuildListInfo/GuildApplyInfo)。
// 零区 fixture 无 sys10, 真实字节待楼主批准零区实测核对。
import { test } from "node:test";
import assert from "node:assert/strict";
import { Writer, Reader, decodeClientPacket, encodeServerPacket,
         encodeGuildInfoRequest, encodeGuildCreate,
         encodeGuildJoinApply, encodeGuildDealApply,
         encodeGuildChangePost, encodeGuildSetAddFlag,
         encodeGuildDeclareWar } from "../src/codec.mjs";
import { GuildStore, guildPostLabel } from "../src/guild.mjs";
import { guildPanelStateFor, guildLogText } from "../src/guild_panel.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const infoW = (w) => w.i8(1).u32(7001).string("黑白楼").string("楼主")
  .string("公告").u16(5).i32(42).i32(100).i32(123456).i32(888)
  .i8(4).i8(1).u16(60);
const memberW = (w, m) => w.u32(m.roleId).string(m.nickName)
  .i32(m.level).i8(m.turn).i8(m.job).i8(m.sex).i8(m.post)
  .i32(m.devote).i8(m.online).u32(m.loginTime).u32(m.superLv);
const M = (roleId, nickName, extra = {}) => ({
  roleId, nickName, level: 80, turn: 5, job: 1, sex: 0, post: 0,
  devote: 100, online: 1, loginTime: 1700000000, superLv: 0,
  ...extra,
});

test("10/1 有行会全量 / state=2 不改 inGuild / 其余无行会", () => {
  const store = new GuildStore();
  const r = readerOf(infoW(new Writer()));
  const ev = store.apply(10, 1, r);
  assert.equal(ev.type, "guild-info");
  assert.equal(r.remaining, 0);
  assert.equal(store.inGuild, true);
  assert.equal(store.info.guildName, "黑白楼");
  assert.equal(store.info.memberMaxNum, 100);
  assert.equal(store.myPost, 4);
  assert.equal(guildPostLabel(store.myPost), "会长");
  // state=2 只关展示标记, inGuild 与 info 保留
  store.apply(10, 1, readerOf(new Writer().i8(2)));
  assert.equal(store.inGuild, true);
  assert.equal(store.info.guildId, 7001);
  // state=0 无行会, info 保留 (旧怪癖)
  store.apply(10, 1, readerOf(new Writer().i8(0)));
  assert.equal(store.inGuild, false);
  assert.equal(store.info.guildId, 7001);
});

test("10/2 成员全量排序: 在线>职位>贡献", () => {
  const store = new GuildStore();
  const w = new Writer().i32(4);
  memberW(w, M(11, "甲", { post: 0, devote: 999 }));
  memberW(w, M(22, "乙", { post: 4, online: 0 }));
  memberW(w, M(33, "丙", { post: 3, devote: 10 }));
  memberW(w, M(44, "丁", { post: 0, devote: 50, superLv: 3 }));
  const r = readerOf(w);
  const ev = store.apply(10, 2, r);
  assert.equal(ev.count, 4);
  assert.equal(r.remaining, 0);
  assert.deepEqual(store.members.map((m) => m.roleId),
    [33, 11, 44, 22]);
  assert.equal(store.member(44).superLv, 3);
});

test("10/3 行会列表排序+已申请, 10/10 申请结果回写 isApply", () => {
  const store = new GuildStore();
  const entry = (w, name, id, lv, num, isApply) => w.string(name)
    .u32(id).i32(id).string("会长" + id).i32(lv).i32(num).i32(100)
    .i8(1).i32(60).i8(0).bool(isApply);
  const w = new Writer().i32(3);
  entry(w, "小会", 1, 3, 90, false);
  entry(w, "大会", 2, 5, 10, false);
  entry(w, "中会", 3, 5, 50, true);
  const r = readerOf(w);
  store.apply(10, 3, r);
  assert.equal(r.remaining, 0);
  assert.deepEqual(store.guildList.map((g) => g.guildId), [3, 2, 1]);
  assert.equal(store.guildList[0].isApply, true);
  // 申请小会 state=0 已发送 -> isApply 回写
  store.apply(10, 10, readerOf(new Writer().u32(1).i8(0)));
  assert.equal(store.guildList.find((g) => g.guildId === 1).isApply,
    true);
  assert.deepEqual(store.joinApply, { guildId: 1, state: 0 });
});

test("10/4/5/14/19/20 结果状态, 解散清成员与申请", () => {
  const store = new GuildStore();
  store.apply(10, 1, readerOf(infoW(new Writer())));
  const w = new Writer().i32(1);
  memberW(w, M(11, "甲"));
  store.apply(10, 2, readerOf(w));
  const ev = store.apply(10, 4,
    readerOf(new Writer().i8(0).u32(7001)));
  assert.equal(ev.ok, true);
  assert.equal(ev.guildId, 7001);
  store.apply(10, 20, readerOf(new Writer().u32(7001)));
  assert.equal(store.approveGuildId, 7001);
  store.apply(10, 19, readerOf(new Writer().u32(8002)));
  assert.equal(store.declareWarGuildId, 8002);
  store.apply(10, 14, readerOf(new Writer().i8(1)));
  assert.equal(store.leftGuildState, 1);
  store.apply(10, 5, readerOf(new Writer().i8(0)));
  assert.equal(store.inGuild, false);
  assert.deepEqual(store.members, []);
});

test("10/6 申请列表 / 10/7 建筑 / 10/15 设置 / 10/21 捐献次数", () => {
  const store = new GuildStore();
  const w = new Writer().i32(1).u32(99).string("新人").i32(70)
    .i8(2).i8(2).i8(1).u32(5);
  const r = readerOf(w);
  store.apply(10, 6, r);
  assert.equal(r.remaining, 0);
  assert.equal(store.applications[0].roleName, "新人");
  assert.equal(store.removeApplication(99), true);
  store.apply(10, 7, readerOf(new Writer().i8(3)
    .i8(1).i8(2).i8(2).i8(1).i8(3).i8(4)));
  assert.deepEqual(store.builds,
    [{ type: 1, level: 2 }, { type: 2, level: 1 },
     { type: 3, level: 4 }]);
  store.apply(10, 15, readerOf(new Writer().i8(1).u16(80)));
  assert.deepEqual(store.setData, { isApp: 1, setLv: 80 });
  store.apply(10, 21, readerOf(new Writer().i8(2)
    .i8(1).i8(3).i8(2).i8(1)));
  assert.equal(store.donateNum(1), 3);
  assert.equal(store.donateNum(9), 0);
});

test("10/22 宣战列表 / 10/23 日志时间降序 / 10/24 红点", () => {
  const store = new GuildStore();
  store.apply(10, 22, readerOf(new Writer().i8(2).u32(8002).u32(8003)));
  assert.equal(store.isDeclareWar(8003), true);
  assert.equal(store.isDeclareWar(1), false);
  const logW = (w, t, type, n1, n2, p1) => w.u32(t).i8(type)
    .string(n1).string(n2).i32(p1).i32(0);
  const w = new Writer().i8(2);
  logW(w, 100, 2, "甲", "", 0);
  logW(w, 300, 6, "乙", "", 3);
  const r = readerOf(w);
  store.apply(10, 23, r);
  assert.equal(r.remaining, 0);
  assert.deepEqual(store.logs.map((l) => l.logTime), [300, 100]);
  assert.equal(guildLogText(store.logs[0]), "任命 乙 副会长");
  store.apply(10, 24, readerOf(new Writer().i8(2).i8(1).i8(1)));
  assert.equal(store.guildRed, 2);
  store.apply(10, 24, readerOf(new Writer().i8(2).i8(1).i8(2)));
  assert.equal(store.guildRed, 0); // redState=2 无红点
});

test("空 handler ack 透出 / 10/25 提示码 / 10/26 两字符串 / 未知 msg", () => {
  const store = new GuildStore();
  for (const msg of [8, 9, 11, 12, 13, 16, 17, 18]) {
    const ev = store.apply(10, msg, readerOf(new Writer()));
    assert.equal(ev.type, "guild-ack");
    assert.equal(ev.msg, msg);
    assert.equal(ev.remaining, 0);
  }
  assert.equal(store.apply(10, 25,
    readerOf(new Writer().i8(3))).code, 3);
  const ev26 = store.apply(10, 26,
    readerOf(new Writer().string("a").string("b")));
  assert.deepEqual([ev26.a, ev26.b], ["a", "b"]);
  assert.equal(store.apply(10, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(9, 1, readerOf(new Writer())), null);
});

test("C->S 编码: 创建/申请/处理申请顺序/改职位/设置/宣战", () => {
  const dec = (bytes) => decodeClientPacket(bytes);
  let d = dec(encodeGuildInfoRequest(7, 1));
  assert.deepEqual([d.sys, d.msg, d.payload.remaining], [10, 1, 0]);
  d = dec(encodeGuildCreate(7, 2, "黑白楼"));
  assert.equal(d.msg, 4);
  assert.equal(d.payload.string(), "黑白楼");
  d = dec(encodeGuildJoinApply(7, 3, 7001));
  assert.equal(d.payload.u32(), 7001);
  assert.equal(d.payload.u8(), 0);
  // 10/17 先 agree 后 roleId (旧 sendDealGuildApply 顺序)
  d = dec(encodeGuildDealApply(7, 4, 99, true));
  assert.equal(d.payload.u8(), 1);
  assert.equal(d.payload.u32(), 99);
  d = dec(encodeGuildChangePost(7, 5, 99, 3));
  assert.equal(d.payload.u32(), 99);
  assert.equal(d.payload.u8(), 3);
  d = dec(encodeGuildSetAddFlag(7, 6, true, 80));
  assert.equal(d.payload.u8(), 1);
  assert.equal(d.payload.u16(), 80);
  d = dec(encodeGuildDeclareWar(7, 7, 8002));
  assert.equal(d.payload.u32(), 8002);
});

test("面板纯逻辑: 摘要/成员行/列表行/未加载态", () => {
  const empty = guildPanelStateFor({ open: true });
  assert.equal(empty.summaryText, "行会未加载");
  const store = new GuildStore();
  store.apply(10, 1, readerOf(infoW(new Writer())));
  const w = new Writer().i32(1);
  memberW(w, M(11, "甲", { post: 4 }));
  store.apply(10, 2, readerOf(w));
  const st = guildPanelStateFor({ guild: store, open: true,
                                  selfRoleId: 11 });
  assert.match(st.summaryText, /黑白楼 5级 42\/100人/);
  assert.match(st.summaryText, /会长/);
  assert.equal(st.memberRows[0].isSelf, true);
  assert.match(st.memberRows[0].display, /会长 甲/);
  assert.ok(st.signature.length > 0);
});

test("会话接入: sys10 派发 + 发包 API 校验", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (ev) => events.push(ev),
  });
  ses.state = "in-game";
  ses.salt = 7;
  ses.requestGuildInfo();
  let d = decodeClientPacket(sent.at(-1));
  assert.deepEqual([d.sys, d.msg], [10, 1]);
  ses.applyJoinGuild(7001);
  d = decodeClientPacket(sent.at(-1));
  assert.deepEqual([d.sys, d.msg], [10, 10]);
  assert.throws(() => ses.applyJoinGuild(0), RangeError);
  assert.throws(() => ses.createGuild("  "), RangeError);
  assert.throws(() => ses.changeGuildPost(99, 5), RangeError);
  // 服务端 10/1 经 handleFrame 折叠进 ses.guild
  const frame = encodeServerPacket(7, 10, 1, (w) => infoW(w));
  const ev = ses.handleFrame(frame);
  assert.equal(ev.type, "guild-info");
  assert.equal(ses.guild.inGuild, true);
  assert.equal(events.at(-1).type, "guild-info");
  // 回复申请移除本地申请
  const w = new Writer().i32(1).u32(99).string("新人").i32(70)
    .i8(0).i8(1).i8(0).u32(0);
  ses.guild.apply(10, 6, readerOf(w));
  ses.replyGuildApplication(99, true);
  assert.deepEqual(ses.guild.applications, []);
  d = decodeClientPacket(sent.at(-1));
  assert.deepEqual([d.sys, d.msg], [10, 17]);
});
