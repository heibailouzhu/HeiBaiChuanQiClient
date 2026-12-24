// 好友 sys41: 合成包 + 零区 fixture 真实 41/3 回放验证
// (布局核 main.min KWGP/SCFriendData/FriendView)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket, decodeServerPacket,
         encodeFriendListRequest, encodeFriendAdd,
         encodeFriendAddConcern, encodeFriendAddBlack,
         encodeFriendReply, encodeFriendAcceptAll,
         encodeFriendReportRequest, encodeFriendDelete,
         encodeFriendSetConcernColor } from "../src/codec.mjs";
import { FriendStore, FRIEND_STATE } from "../src/friend.mjs";
import { friendPanelStateFor } from "../src/friend_panel.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const entryW = (w, f) => w.u32(f.roleId).string(f.nickName)
  .i8(f.profession).i32(f.level).i8(f.icon).i8(f.sex).i8(f.color)
  .i8(f.turn).i8(f.online).string(f.guild).u32(f.time).u32(f.superLv);
const F = (roleId, nickName, extra = {}) => ({
  roleId, nickName, profession: 1, level: 80, icon: 0, sex: 0,
  color: 0, turn: 5, online: 1, guild: "", time: 1700000000,
  superLv: 0, ...extra,
});
const listW = (type, list) => {
  const w = new Writer().i32(list.length).i8(type);
  for (const f of list) entryW(w, f);
  return readerOf(w);
};

test("41/3 三列表整表替换/在线在前/未知 type 丢弃", () => {
  const store = new FriendStore();
  const ev = store.apply(41, 3, listW(1, [
    F(11, "离线甲", { online: 0 }), F(12, "在线乙", { guild: "黑白楼" }),
  ]));
  assert.equal(ev.type, "friend-list");
  assert.deepEqual(store.friends.map((f) => f.roleId), [12, 11]);
  assert.equal(store.friends[0].guild, "黑白楼");
  assert.equal(store.onlineCount(), 1);
  assert.ok(store.isFriend(11));
  store.apply(41, 3, listW(3, [F(13, "关注丙", { color: 2 })]));
  assert.equal(store.concernOf(13).color, 2);
  store.apply(41, 3, listW(2, [F(14, "黑丁")]));
  assert.deepEqual([...store.loadedTypes].sort(), [1, 2, 3]);
  const dropped = store.apply(41, 3, listW(5, [F(15, "仇人戊")]));
  assert.equal(dropped.type, "friend-list-discarded");
  assert.equal(store.friends.length, 2); // 未污染好友表
  store.apply(41, 3, listW(1, []));      // 整表替换为空
  assert.equal(store.friends.length, 0);
});

test("41/8 申请去重/41/7 删除三列表/41/9 仇人 time 降序", () => {
  const store = new FriendStore();
  store.apply(41, 3, listW(1, [F(11, "甲")]));
  store.apply(41, 3, listW(3, [F(11, "甲")]));
  const reqW = () => readerOf(new Writer().u32(21).string("申请人")
    .i32(66).i8(2).i8(1).u32(3));
  assert.equal(store.apply(41, 8, reqW()).type, "friend-application");
  assert.equal(store.apply(41, 8, reqW()).type,
    "friend-application-duplicate");
  assert.equal(store.applications.length, 1);
  assert.equal(store.applications[0].profession, 2);
  const del = store.apply(41, 7, readerOf(new Writer().u32(11)));
  assert.deepEqual(del.removedFrom, ["friends", "concernList"]);
  assert.equal(store.friends.length + store.concernList.length, 0);
  const repW = new Writer().i8(2)
    .u32(31).string("旧仇").u32(100).u32(7).i8(1)
    .u32(32).string("新仇").u32(200).u32(8).i8(2);
  const rep = store.apply(41, 9, readerOf(repW));
  assert.deepEqual(rep.list.map((r) => r.roleId), [32, 31]);
  assert.equal(store.reportLoaded, true);
  assert.equal(store.apply(41, 1, readerOf(new Writer())), null);
  assert.equal(store.apply(40, 3, readerOf(new Writer())), null);
});

test("好友发送编码 9 条布局 (含 41/2 先 agree 后 id)", () => {
  const dec = (bytes) => decodeClientPacket(bytes);
  let d = dec(encodeFriendListRequest(1, 0, 3));
  assert.deepEqual([d.sys, d.msg, d.payload.u8()], [41, 3, 3]);
  d = dec(encodeFriendAdd(1, 0, 0, "按名加"));
  assert.deepEqual([d.msg, d.payload.u32(), d.payload.string()],
    [1, 0, "按名加"]);
  assert.equal(dec(encodeFriendAddConcern(1, 0, 9)).msg, 5);
  assert.equal(dec(encodeFriendAddBlack(1, 0, 9)).msg, 4);
  d = dec(encodeFriendReply(1, 0, 21, true));
  assert.deepEqual([d.msg, d.payload.u8(), d.payload.u32()], [2, 1, 21]);
  assert.equal(dec(encodeFriendAcceptAll(1, 0)).msg, 9);
  assert.equal(dec(encodeFriendReportRequest(1, 0)).msg, 8);
  d = dec(encodeFriendDelete(1, 0, 2, 14));
  assert.deepEqual([d.msg, d.payload.u8(), d.payload.u32(),
    d.payload.string()], [7, 2, 14, ""]);
  d = dec(encodeFriendSetConcernColor(1, 0, 13, 2));
  assert.deepEqual([d.msg, d.payload.u8(), d.payload.u32()], [6, 2, 13]);
});

test("会话好友 API 校验/回复移除申请/全部接受清空", () => {
  const sent = [];
  const ses = new GameSession({ send: (b) => sent.push(b) });
  assert.throws(() => ses.requestFriendList(1), /state/);
  ses.state = "in-game"; ses.salt = 1;
  assert.throws(() => ses.requestFriendList(5), RangeError);
  assert.throws(() => ses.addFriend(0, "  "), RangeError);
  assert.throws(() => ses.deleteFriend(4, 1), RangeError);
  assert.throws(() => ses.setConcernColor(1, 256), RangeError);
  ses.friends.apply(41, 8, readerOf(new Writer().u32(21)
    .string("申请人").i32(66).i8(2).i8(1).u32(0)));
  ses.replyFriendApplication(21, true);
  assert.equal(ses.friends.applications.length, 0);
  ses.friends.apply(41, 8, readerOf(new Writer().u32(22)
    .string("乙").i32(1).i8(1).i8(0).u32(0)));
  ses.acceptAllFriendApplications();
  assert.equal(ses.friends.applications.length, 0);
  ses.requestFriendList(1); ses.addFriend(0, "丙");
  const msgs = sent.map((b) => decodeClientPacket(b).msg);
  assert.deepEqual(msgs, [2, 9, 3, 1]);
});

test("好友面板行/摘要/未加载态", () => {
  const empty = friendPanelStateFor({ friends: new FriendStore(),
                                      open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "好友未加载");
  const store = new FriendStore();
  store.apply(41, 3, listW(1, [F(11, "甲", { guild: "黑白楼" })]));
  store.apply(41, 8, readerOf(new Writer().u32(21).string("申请人")
    .i32(66).i8(2).i8(1).u32(0)));
  const panel = friendPanelStateFor({ friends: store, open: true });
  assert.equal(panel.loaded, true);
  assert.match(panel.friendRows[0].display, /甲 Lv80 5转 战士/);
  assert.match(panel.summaryText, /好友 1\/99 在线 1/);
  assert.match(panel.applicationRows[0].display, /申请加好友/);
});

test("零区 fixture 真实 41/3 两条恰好读完 (空好友/关注)", () => {
  const r = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const frames = r.fixtureA.filter((f) => f.dir === "S" && f.sys === 41);
  assert.equal(frames.length, 2);
  const store = new FriendStore();
  const types = [];
  for (const f of frames) {
    const d = decodeServerPacket(Buffer.from(f.hex, "hex"), r.groups.A.salt);
    const ev = store.apply(d.sys, d.msg, d.payload);
    assert.equal(ev.type, "friend-list");
    assert.equal(ev.count, 0);
    assert.equal(d.payload.remaining, 0);
    types.push(ev.listType);
  }
  assert.deepEqual(types, [FRIEND_STATE.Friend, FRIEND_STATE.Concern]);
});
