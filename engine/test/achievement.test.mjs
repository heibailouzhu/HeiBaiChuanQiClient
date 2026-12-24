// 成就/勋章 sys28: 合成包验证 (布局核旧 AchievementMgr/
// View/ItemView) + 零区 fixture 真实 28/3 红点帧 181 条
// 回归。其余消息真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket, decodeServerPacket,
         encodeAchievementListRequest, encodeAchievementGetGift,
         encodeAchievementRedDotRequest, encodeMedalDataRequest,
         encodeMedalUpLevel } from "../src/codec.mjs";
import { AchievementStore, achievementProgress }
  from "../src/achievement.mjs";
import { achievementPanelStateFor } from "../src/achievement_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const listW = (page, entries) => {
  const w = new Writer().i8(page).i32(entries.length);
  for (const [id, c1, d1, c2, d2, nSate] of entries)
    w.i32(id).i32(c1).i32(d1).i32(c2).i32(d2).i8(nSate);
  return readerOf(w);
};
// 合成配置仿真实三表结构: 2 页/3 成就/勋章 0-2 级
const makeTables = () => new ConfigTables({
  StdItems: {
    217: { id: 217, name: "勋章甲" },
    218: { id: 218, name: "勋章乙" },
  },
  AchievePageConfig: {
    2: { id: 2, page: "收藏装备" },
    1: { id: 1, page: "提升等级" },
  },
  AchieveConfig: {
    1: {
      1: { id: 1, page: 1, name: "天道酬勤I",
           achievement: "角色等级达到10级", parameter1: 1,
           type1: { type: 1001, value: [10] },
           award: [{ type: 2, id: 0, count: 1000 }] },
      2: { id: 2, page: 1, name: "天道酬勤II",
           achievement: "角色等级达到20级", parameter1: 1,
           preachievement: 1,
           award: [{ type: 2, id: 0, count: 2000 }] },
    },
    2: {
      210: { id: 210, page: 2, name: "祖玛级I",
             achievement: "装备1件祖玛级装备", parameter1: 14,
             award: [{ type: 12, id: 0, count: 10 }] },
    },
  },
  MedalConfig: {
    0: { level: 0, medal: 0, nextmedal: 217, nextlevel: 28,
         openday: 8, popularity: 30,
         needitem: [{ type: 2, id: 0, count: 50000 }],
         achievementid: [] },
    1: { level: 1, medal: 217, nextmedal: 218, nextlevel: 35,
         openday: 8, circle: 1, popularity: 40,
         needitem: [], achievementid: [1] },
    2: { level: 2, medal: 218, nextmedal: 0 },
  },
});

test("28/1 列表整表替换+排序可领取>未达成>已领取+claimable", () => {
  const store = new AchievementStore();
  store.apply(28, 1, listW(2, [[210, 1, 0, 0, 0, 0]]));
  const ev = store.apply(28, 1, listW(1, [
    [2, 20, 15, 0, 0, 0],
    [1, 10, 10, 0, 0, 1],
    [3, 5, 5, 0, 0, 2],
    [4, 5, 1, 0, 0, 0],
  ]));
  assert.equal(ev.type, "achievement-list");
  assert.equal(ev.pageIndex, 1);
  assert.equal(ev.total, 4);
  assert.equal(ev.claimable, 1);
  assert.deepEqual(ev.achievements.map((e) => e.id), [1, 2, 4, 3]);
  assert.equal(store.loaded, true);
  assert.equal(store.hasClaimable(), true);
  assert.equal(store.getById(210), null); // 切页整表替换
  // count 负数清表 (旧循环不执行)
  const neg = store.apply(28, 1,
    readerOf(new Writer().i8(3).i32(-1)));
  assert.equal(neg.total, 0);
  assert.equal(store.pageIndex, 3);
  assert.equal(store.hasClaimable(), false);
  assert.equal(store.apply(28, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(58, 1, readerOf(new Writer())), null);
});

test("进度文案派生同旧 ItemView (双条件/单条件钳制/双零)", () => {
  const p = (c1, d1, c2, d2) =>
    achievementProgress({ condition1: c1, complete1: d1,
                          condition2: c2, complete2: d2 });
  assert.deepEqual(p(10, 10, 5, 0), { text: "1/1", reached: true });
  assert.deepEqual(p(10, 3, 5, 5), { text: "1/1", reached: true });
  assert.deepEqual(p(10, 3, 5, 2), { text: "0/1", reached: false });
  assert.deepEqual(p(10, 15, 0, 0), { text: "10/10", reached: true });
  assert.deepEqual(p(10, 3, 0, 0), { text: "3/10", reached: false });
  assert.deepEqual(p(0, 0, 7, 9), { text: "7/7", reached: true });
  assert.deepEqual(p(0, 0, 0, 0), { text: "0/0", reached: true });
});

test("28/2 领奖回包: 成功透出自动拉红点, 失败码1弹提示不刷新", () => {
  const store = new AchievementStore();
  store.apply(28, 1, listW(1, [[1, 10, 10, 0, 0, 1]]));
  const ok = store.apply(28, 2,
    readerOf(new Writer().i32(1).i8(0)));
  assert.deepEqual([ok.ok, ok.autoRequestRedDot, ok.refreshList],
    [true, true, true]);
  assert.deepEqual(store.giftData, { id: 1, errorCode: 0 });
  // 成功不改本地 nSate (旧 Mgr 无折叠, 靠重拉列表)
  assert.equal(store.getById(1).nSate, 1);
  const fail = store.apply(28, 2,
    readerOf(new Writer().i32(1).i8(1)));
  assert.equal(fail.tip, "language_Achievement_GetGiftFail");
  assert.deepEqual([fail.autoRequestRedDot, fail.refreshList],
    [false, false]);
  const other = store.apply(28, 2,
    readerOf(new Writer().i32(1).i8(7)));
  assert.deepEqual([other.tip, other.refreshList], [null, true]);
});

test("28/3 页红点整表替换+findPageIndex 语义", () => {
  const store = new AchievementStore();
  const ev = store.apply(28, 3,
    readerOf(new Writer().i8(3).i8(1).i8(2).i8(4)));
  assert.deepEqual(ev.pageReds, [1, 2, 4]);
  assert.equal(store.pageRed(2), 1);
  assert.equal(store.pageRed(3), 0);
  store.apply(28, 3, readerOf(new Writer().i8(0)));
  assert.deepEqual(store.pageReds, []);
  assert.equal(store.redsLoaded, true);
});

test("28/11 勋章数据+成就名注入 / 28/12 升级回包透出", () => {
  const tables = makeTables();
  const store = new AchievementStore();
  // 未注入配置: name=null 不冒充
  let ev = store.apply(28, 11, readerOf(
    new Writer().i32(1).i8(2).i32(1).i32(1).i32(999).i32(0)));
  assert.equal(ev.curMedalLevel, 1);
  assert.deepEqual(ev.achievesState, [
    { id: 1, state: 1, type: 3, name: null },
    { id: 999, state: 0, type: 3, name: null },
  ]);
  store.setConfProviders({
    achieveNameFor: (id) => tables.achieveConf(id)?.name ?? null,
  });
  ev = store.apply(28, 11, readerOf(
    new Writer().i32(1).i8(1).i32(210).i32(0)));
  assert.equal(ev.achievesState[0].name, "祖玛级I"); // 跨页查
  assert.equal(store.medalLoaded, true);
  const up = store.apply(28, 12,
    readerOf(new Writer().i32(2).i8(0)));
  assert.deepEqual([up.curMedalLevel, up.result,
                    up.achievesStateStale], [2, 0, true]);
  assert.equal(store.curMedalLevel, 2);
  assert.equal(store.medalUpResult, 0);
  store.clear();
  assert.deepEqual([store.loaded, store.curMedalLevel,
                    store.pageReds.length], [false, null, 0]);
});

test("codec 成就/勋章发送包布局", () => {
  const dec = (bytes) => decodeClientPacket(bytes);
  let d = dec(encodeAchievementListRequest(0x1234, 7, 3));
  assert.deepEqual([d.sys, d.msg, d.payload.i8()], [28, 1, 3]);
  d = dec(encodeAchievementGetGift(0x1234, 7, 210));
  assert.deepEqual([d.sys, d.msg, d.payload.i32()], [28, 2, 210]);
  for (const [enc, msg] of [[encodeAchievementRedDotRequest, 3],
                            [encodeMedalDataRequest, 11],
                            [encodeMedalUpLevel, 12]]) {
    d = dec(enc(0x1234, 7));
    assert.deepEqual([d.sys, d.msg, d.payload.remaining],
      [28, msg, 0]);
  }
});

test("会话成就 API 发包+28/2 成功自动补发 28/3+校验", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestAchievementList(1), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setAchievementTables(makeTables());
  ses.requestAchievementList(1);
  ses.claimAchievementGift(1);
  ses.requestMedalData();
  ses.upgradeMedal();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b); return [d.sys, d.msg];
  }), [[28, 1], [28, 2], [28, 11], [28, 12]]);
  assert.throws(() => ses.requestAchievementList(200), RangeError);
  assert.throws(() => ses.claimAchievementGift(0), RangeError);
  // 服务端 28/2 成功帧经会话派发后自动补发 28/3
  const frame = new Writer().u16(0x1234).u8(28).u8(2)
    .i32(1).i8(0).bytes();
  ses.handleFrame(frame);
  const last = decodeClientPacket(sent.at(-1));
  assert.deepEqual([last.sys, last.msg], [28, 3]);
  assert.equal(events.at(-1).type, "achievement-gift");
  // 失败码不补发
  const before = sent.length;
  ses.handleFrame(new Writer().u16(0x1234).u8(28).u8(2)
    .i32(1).i8(1).bytes());
  assert.equal(sent.length, before);
});

test("config_tables 成就/勋章三表: 页签/按页与跨页查/勋章视图", () => {
  const tables = makeTables();
  assert.deepEqual(tables.achievePageRows().map((r) => r.id),
    [1, 2]);
  assert.equal(tables.achieveRow(1, 2).name, "天道酬勤II");
  assert.equal(tables.achieveRow(2, 2), null); // 按页查不跨页
  assert.equal(tables.achieveConf(210).name, "祖玛级I");
  const view = tables.achievementView(1, 1);
  assert.deepEqual([view.name, view.award[0].count],
    ["天道酬勤I", 1000]);
  assert.equal(tables.achievementView(1, 999), null);
  assert.equal(tables.medalMaxLevel(), 2);
  const m0 = tables.medalView(0);
  assert.deepEqual([m0.medalName, m0.nextmedalName, m0.isMax],
    [null, "勋章甲", false]);
  const m2 = tables.medalView(2);
  assert.deepEqual([m2.medalName, m2.isMax, m2.needitem],
    ["勋章乙", true, []]);
  assert.equal(tables.medalView(9), null);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.achievePageRows(), []);
  assert.equal(bare.medalView(0), null);
  assert.equal(bare.medalMaxLevel(), null);
});

test("成就面板页签红点+行排序文案+stalePage+勋章节", () => {
  const tables = makeTables();
  const store = new AchievementStore();
  store.setConfProviders({
    achieveNameFor: (id) => tables.achieveConf(id)?.name ?? null,
  });
  const empty = achievementPanelStateFor({
    achievements: store, tables, open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "成就未加载");
  assert.deepEqual(empty.pages.map((p) => p.name),
    ["提升等级", "收藏装备"]);
  store.apply(28, 3, readerOf(new Writer().i8(1).i8(2)));
  store.apply(28, 1, listW(1, [
    [2, 20, 15, 0, 0, 0],
    [1, 10, 10, 0, 0, 1],
    [99, 5, 5, 0, 0, 2],
  ]));
  store.apply(28, 11, readerOf(
    new Writer().i32(1).i8(1).i32(1).i32(1)));
  const panel = achievementPanelStateFor({
    achievements: store, tables, open: true, selectedId: 1 });
  assert.deepEqual(panel.pages.map((p) => p.red), [0, 1]);
  assert.deepEqual(panel.rows.map((r) => r.display), [
    "天道酬勤I 10/10 可领取",
    "天道酬勤II 15/20 未达成",
    "成就99 5/5 已领取",
  ]);
  assert.equal(panel.claimable, 1);
  assert.equal(panel.selected.award[0].count, 1000);
  assert.equal(panel.medal.view.medalName, "勋章甲");
  assert.equal(panel.medal.conditions[0].display,
    "完成成就：天道酬勤I 已满足");
  assert.match(panel.summaryText, /红点页\[2\]/);
  // 选中别页不拿当前页数据冒充
  const stale = achievementPanelStateFor({
    achievements: store, tables, open: true, page: 2 });
  assert.equal(stale.stalePage, true);
  assert.deepEqual(stale.rows, []);
});

test("零区 fixture 真实 28/3 红点 181 条恰好读完回放", () => {
  const r = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const frames = r.fixtureA.filter((f) => f.sys === 28);
  assert.equal(frames.length, 181);
  assert.ok(frames.every((f) => f.msg === 3));
  const store = new AchievementStore();
  const seen = new Set();
  for (const f of frames) {
    const buf = Buffer.from(f.hex, "hex");
    const d = decodeServerPacket(buf, buf[0] | (buf[1] << 8));
    const ev = store.apply(d.sys, d.msg, d.payload);
    assert.equal(d.payload.remaining, 0);
    seen.add(ev.pageReds.join(","));
  }
  assert.deepEqual([...seen].sort(),
    ["1", "1,2", "1,2,3", "1,2,3,4"]);
  assert.deepEqual(store.pageReds, [1, 2, 3, 4]); // 末帧状态
  const c = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(c.frames.filter((f) => f.sys === 28).length, 0);
});
