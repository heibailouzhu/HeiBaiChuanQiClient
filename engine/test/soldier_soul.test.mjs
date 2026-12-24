// 兵魂 sys58: 合成包验证 (布局核旧 SoldierSoulMgr/Data/
// Order/Level/UpStar/UpRefine 视图)。零区两份 fixture
// 均无 sys58 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeSoldierSoulListRequest, encodeSoldierSoulUpgrade,
         encodeSoldierSoulRefine, encodeSoldierSoulReplaceRefine }
  from "../src/codec.mjs";
import { SoldierSoulStore, parseSoulAttrString }
  from "../src/soldier_soul.mjs";
import { soldierSoulPanelStateFor } from "../src/soldier_soul_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const listW = (entries, discarded = 1) => {
  const w = new Writer().i8(discarded).i8(entries.length);
  for (const [id, order, star, lv, top, refine] of entries)
    w.i8(id).i32(order).i32(star).i32(lv).string(top).string(refine);
  return readerOf(w);
};
// 合成配置仿真实七表结构: pos1/2, 阶0-2/星0-2/级0-2
const makeTables = () => new ConfigTables({
  soulWptableConfig: {
    1: { type: 1, tabImg: "sw_bh_icon1", wpeff: "",
         ruleid: 87, wpname: "sw_bh_mc1" },
    2: { type: 2, tabImg: "sw_bh_icon2", wpeff: "",
         ruleid: 88, wpname: "sw_bh_mc2" },
  },
  soulWeaponLorderConfig: {
    1: { 0: { pos: 1, lv: 0, attr: [{ type: 85, value: 0 }],
              cost: [{ type: 0, id: 1059, count: 0 }] },
         1: { pos: 1, lv: 1, attr: [{ type: 85, value: 10 }],
              cost: [{ type: 0, id: 1059, count: 1 }],
              buffid: [244] },
         2: { pos: 1, lv: 2, attr: [{ type: 85, value: 20 }],
              cost: [{ type: 0, id: 1059, count: 2 }] } },
  },
  soulWeaponLvConfig: {
    1: { 0: { pos: 1, lv: 0, attr: [{ type: 5, value: 0 }], cost: [] },
         1: { pos: 1, lv: 1, attr: [{ type: 5, value: 40 }],
              cost: [{ type: 0, id: 1063, count: 1 }] },
         2: { pos: 1, lv: 2, attr: [{ type: 5, value: 80 }],
              cost: [{ type: 0, id: 1063, count: 2 }] } },
  },
  soulWeaponstarConfig: {
    1: { 0: { pos: 1, level: 0, consume: [], rate: 10000,
              attribute: [{ type: 9, value: 0 }] },
         1: { pos: 1, level: 1, rate: 10000,
              consume: [{ type: 0, id: 954, count: 1 }],
              attribute: [{ type: 9, value: 1 }],
              limit: [{ lv: 3, pos: 1 }],
              limitMsg: "兵魂甲3阶后可升星" },
         2: { pos: 1, level: 2, rate: 5000,
              consume: [{ type: 0, id: 954, count: 2 }],
              attribute: [{ type: 9, value: 2 }],
              limitMsg: "兵魂甲3阶后可升星" } },
  },
  soulWpRefiningConfig: {
    1: { type: 1, consume: [{ type: 0, id: 480, count: 10 }],
         limit: [{ lv: 7, pos: 1 }], attribute: 11,
         limitMsg: "兵魂甲7阶后可洗炼" },
  },
  soulWpReplaceConfig: {
    1: { 1: { 954: { idx: 2, type: 1, pos: 1, itemid: 954,
                     price: { type: 4, id: 4, count: 10 } },
              1059: { idx: 1, type: 1, pos: 1, itemid: 1059,
                      price: { type: 4, id: 4, count: 80 } } } },
    2: { 1: { 480: { idx: 2, type: 2, pos: 1, itemid: 480,
                     price: { type: 4, id: 4, count: 10 } } } },
  },
  soulWpViewConfig: {
    1: { type: 1, view: "app.SoldierSoulOrderView", icon: "sw_bh_bhjj" },
    3: { type: 3, view: "app.SoldierSoulUpStarView", icon: "sw_bh_bhsx",
         showLimit: { zsLevel: 4 } },
  },
});
const wireStore = (store, tables) => store.setConfProviders({
  limitMsgFor: (kind, id, value) => tables.soulLimitMsg(kind, id, value),
});

test("58/1 列表整表替换+id升序+同id后写覆盖+discarded透出", () => {
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([[4, 1, 1, 1, "", ""]]));
  const ev = store.apply(58, 1, listW([
    [2, 3, 1, 5, "5,10|9,2", "5,12"],
    [1, 7, 2, 10, "", ""],
    [2, 4, 2, 6, "5,11", ""],
  ], 9));
  assert.equal(ev.type, "soldier-soul-list");
  assert.equal(ev.discarded, 9);
  assert.equal(ev.count, 3);
  assert.equal(ev.duplicates, 1);
  assert.deepEqual(store.list().map((e) => e.soulID), [1, 2]);
  assert.deepEqual(store.getById(2), {
    soulID: 2, soulOrder: 4, soulStar: 2, soulLv: 6,
    soulTopLine: "5,11", soulRefine: "",
  });
  assert.equal(store.loaded, true);
  assert.equal(store.size, 2);
});

test("58/1 count:i8 负数清表不读 (旧 readByte 怪癖)", () => {
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([[1, 1, 1, 1, "", ""]]));
  // discarded=1, count 字节 200 -> i8 -56, 后面无条目也不读
  const ev = store.apply(58, 1, readerOf(new Writer().i8(1).u8(200)));
  assert.equal(ev.count, -56);
  assert.equal(store.size, 0);
  assert.equal(store.loaded, true);
});

test("58/2 升阶/星/级按 kind 写回, err11 也更新", () => {
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([[1, 3, 1, 5, "", ""]]));
  const up = (err, kind, value) => store.apply(58, 2,
    readerOf(new Writer().i8(err).i8(0).i8(1).i8(kind).i8(value)));
  let ev = up(0, 1, 4);
  assert.deepEqual([ev.ok, ev.updated, ev.kindName],
    [true, true, "order"]);
  assert.equal(store.getById(1).soulOrder, 4);
  ev = up(11, 2, 2); // err11 同样更新 (怪癖复刻)
  assert.deepEqual([ev.err, ev.ok, ev.updated], [11, false, true]);
  assert.equal(store.getById(1).soulStar, 2);
  ev = up(0, 3, 6);
  assert.equal(store.getById(1).soulLv, 6);
});

test("58/2 err1 tip/err7,8 limitMsg 注入才透出; 未知id/kind透出", () => {
  const tables = makeTables();
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([[1, 3, 1, 5, "", ""]]));
  const up = (err, id, kind, value) => store.apply(58, 2,
    readerOf(new Writer().i8(err).i8(0).i8(id).i8(kind).i8(value)));
  assert.equal(up(1, 1, 1, 4).tip, "language_Common_229");
  // 未注入配置: limitMsg null 不冒充
  assert.equal(up(8, 1, 2, 0).limitMsg, null);
  wireStore(store, tables);
  // err8 查星表 [value+1] 行 limitMsg
  assert.equal(up(8, 1, 2, 0).limitMsg, "兵魂甲3阶后可升星");
  // err7 查级表 [value+1], 合成级表无 limitMsg -> null
  assert.equal(up(7, 1, 3, 0).limitMsg, null);
  // 未知 weaponID 不建条目; 未知 kind 不写
  const unk = up(0, 9, 1, 4);
  assert.deepEqual([unk.unknown, unk.updated], [true, false]);
  assert.equal(store.getById(9), null);
  const badKind = up(0, 1, 9, 4);
  assert.deepEqual([badKind.unknownKind, badKind.updated,
                    badKind.kindName], [true, false, null]);
  assert.equal(store.getById(1).soulOrder, 3); // 未被改
});

test("58/3 洗炼折叠 topLine/refine+replace/失败派生+err9 limitMsg", () => {
  const tables = makeTables();
  const store = new SoldierSoulStore();
  wireStore(store, tables);
  store.apply(58, 1, listW([[1, 7, 2, 10, "5,10", ""]]));
  const refine = (err, id, replace, curr, next) => store.apply(58, 3,
    readerOf(new Writer().i8(err).i8(0).i8(id).i8(replace)
      .string(curr).string(next)));
  let ev = refine(0, 1, 0, "5,10|9,2", "5,15|9,3");
  assert.equal(ev.type, "soldier-soul-refine");
  assert.deepEqual([ev.updated, ev.autoReplaced, ev.refineFailed],
    [true, false, false]);
  assert.equal(store.getById(1).soulTopLine, "5,10|9,2");
  assert.equal(store.getById(1).soulRefine, "5,15|9,3");
  assert.deepEqual(ev.newAttrs.attrs,
    [{ type: 5, value: 15 }, { type: 9, value: 3 }]);
  // replace=1 已自动替换
  ev = refine(0, 1, 1, "5,15|9,3", "5,15|9,3");
  assert.equal(ev.autoReplaced, true);
  // newAttr 空 = 洗炼失败
  ev = refine(0, 1, 0, "5,15|9,3", "");
  assert.equal(ev.refineFailed, true);
  // err9 limitMsg; err 非 0 不折叠
  ev = refine(9, 1, 0, "x", "y");
  assert.equal(ev.limitMsg, "兵魂甲7阶后可洗炼");
  assert.equal(ev.updated, false);
  assert.equal(store.getById(1).soulTopLine, "5,15|9,3");
  // 未知 id 透出不建条目不崩 (旧视图会抛, 偏离标注)
  ev = refine(0, 9, 0, "5,1", "5,2");
  assert.deepEqual([ev.unknown, ev.updated], [true, false]);
  assert.equal(store.getById(9), null);
});

test("58/4 确认替换折叠; 未知msg/sys null", () => {
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([[1, 7, 2, 10, "5,10", "5,15"]]));
  const ev = store.apply(58, 4, readerOf(new Writer()
    .i8(0).i8(0).i8(1).string("5,15").string("")));
  assert.equal(ev.type, "soldier-soul-refine-replace");
  assert.deepEqual([ev.updated, ev.replace], [true, null]);
  assert.equal(store.getById(1).soulTopLine, "5,15");
  assert.equal(store.getById(1).soulRefine, "");
  const fail = store.apply(58, 4, readerOf(new Writer()
    .i8(3).i8(0).i8(1).string("x").string("y")));
  assert.deepEqual([fail.ok, fail.updated], [false, false]);
  assert.equal(store.apply(58, 5, readerOf(new Writer())), null);
  assert.equal(store.apply(51, 1, readerOf(new Writer())), null);
});

test("parseSoulAttrString 空串/坏段容忍透出", () => {
  assert.deepEqual(parseSoulAttrString(""), { attrs: [], bad: [] });
  assert.deepEqual(parseSoulAttrString(null), { attrs: [], bad: [] });
  const r = parseSoulAttrString("5,10|bad|9,|7,3,99||11,2");
  // "9," 旧视图 Number("")=0 不算坏段, 复刻; 多余字段取前二
  assert.deepEqual(r.attrs, [{ type: 5, value: 10 },
                             { type: 9, value: 0 },
                             { type: 7, value: 3 },
                             { type: 11, value: 2 }]);
  assert.deepEqual(r.bad, ["bad", ""]);
});

test("codec 兵魂发送包: 首字节恒1 + i8 布局", () => {
  const d1 = decodeClientPacket(encodeSoldierSoulListRequest(7, 3));
  assert.deepEqual([d1.sys, d1.msg], [58, 1]);
  assert.equal(d1.payload.i8(), 1);
  assert.equal(d1.payload.remaining, 0);
  const d2 = decodeClientPacket(encodeSoldierSoulUpgrade(7, 3, 2, 2, 5, 6));
  assert.deepEqual([d2.sys, d2.msg], [58, 2]);
  assert.deepEqual([d2.payload.i8(), d2.payload.i8(), d2.payload.i8(),
                    d2.payload.i8(), d2.payload.i8()], [1, 2, 2, 5, 6]);
  assert.equal(d2.payload.remaining, 0);
  const d3 = decodeClientPacket(encodeSoldierSoulRefine(7, 3, 1, 4));
  assert.deepEqual([d3.sys, d3.msg], [58, 3]);
  assert.deepEqual([d3.payload.i8(), d3.payload.i8(), d3.payload.i8()],
    [1, 1, 4]);
  const d4 = decodeClientPacket(encodeSoldierSoulReplaceRefine(7, 3, 1));
  assert.deepEqual([d4.sys, d4.msg], [58, 4]);
  assert.deepEqual([d4.payload.i8(), d4.payload.i8()], [1, 1]);
  assert.equal(d4.payload.remaining, 0);
});

test("会话兵魂 API: 校验/cur默认取Store/升星掩码/派发折叠", () => {
  const sent = [];
  const ses = new GameSession({ send: (b) => sent.push(b) });
  assert.throws(() => ses.requestSoldierSouls(), /state/);
  ses.state = "in-game"; ses.salt = 1;
  assert.throws(() => ses.upgradeSoldierSoulOrder(0), RangeError);
  assert.throws(() => ses.upgradeSoldierSoulOrder(128), RangeError);
  assert.throws(() => ses.refineSoldierSoul(1, 128), RangeError);
  assert.throws(() => ses.upgradeSoldierSoulStar(1, { selectMask: -1 }),
    RangeError);
  // Store 无条目且未给 cur 抛错不猜
  assert.throws(() => ses.upgradeSoldierSoulOrder(1), /cur required/);
  ses.setSoldierSoulTables(makeTables());
  const ev = ses._dispatch(58, 1, listW([[1, 3, 1, 5, "", ""]]));
  assert.equal(ev.type, "soldier-soul-list");
  ses.requestSoldierSouls();
  ses.upgradeSoldierSoulOrder(1);                    // cur=3
  ses.upgradeSoldierSoulStar(1, { selectMask: 6 }); // cur=1
  ses.upgradeSoldierSoulLevel(1, { cur: 9 });       // 显式 cur
  ses.refineSoldierSoul(1, 4);
  ses.replaceSoldierSoulRefine(1);
  const pkts = sent.map((b) => decodeClientPacket(b));
  assert.deepEqual(pkts.map((d) => [d.sys, d.msg]),
    [[58, 1], [58, 2], [58, 2], [58, 2], [58, 3], [58, 4]]);
  const payload = (d) => {
    const out = [];
    while (d.payload.remaining) out.push(d.payload.i8());
    return out;
  };
  assert.deepEqual(payload(pkts[1]), [1, 1, 1, 3, 0]);
  assert.deepEqual(payload(pkts[2]), [1, 1, 2, 1, 6]);
  assert.deepEqual(payload(pkts[3]), [1, 1, 3, 9, 0]);
  assert.deepEqual(payload(pkts[4]), [1, 1, 4]);
  // 派发 58/2 err8 经会话注入配置透出 limitMsg
  const err8 = ses._dispatch(58, 2, readerOf(new Writer()
    .i8(8).i8(0).i8(1).i8(2).i8(0)));
  assert.equal(err8.limitMsg, "兵魂甲3阶后可升星");
  // reconnect 清理
  ses._creds = { account: "a", token: "t", serverId: 1 };
  ses.reconnect();
  assert.equal(ses.soldierSouls.loaded, false);
  assert.equal(ses.soldierSouls.size, 0);
});

test("config_tables 兵魂七表: 行/上限/下一行/limitMsg/替代行", () => {
  const tables = makeTables();
  assert.deepEqual(tables.soulIds(), [1, 2]);
  assert.equal(tables.soulRow(1).wpname, "sw_bh_mc1");
  assert.equal(tables.soulRow(9), null);
  assert.equal(tables.soulMaxOrder(1), 2);
  assert.equal(tables.soulMaxStar(1), 2);
  assert.equal(tables.soulMaxLevel(1), 2);
  assert.equal(tables.soulMaxOrder(9), null);
  assert.deepEqual(tables.soulReplaceRows(1, 1).map((r) => r.idx),
    [1, 2]);
  assert.deepEqual(tables.soulViewRows().map((r) => r.type), [1, 3]);
  assert.equal(tables.soulLimitMsg("star", 1, 0), "兵魂甲3阶后可升星");
  assert.equal(tables.soulLimitMsg("lv", 1, 0), null);
  assert.equal(tables.soulLimitMsg("refine", 1, null),
    "兵魂甲7阶后可洗炼");
  assert.equal(tables.soulLimitMsg("bogus", 1, 0), null);
  const view = tables.soulView(1,
    { soulOrder: 1, soulStar: 0, soulLv: 2 });
  assert.deepEqual(view.orderAttr, [{ type: 85, value: 10 }]);
  assert.equal(view.nextOrder.lv, 2);
  assert.deepEqual(view.nextOrder.cost, [{ type: 0, id: 1059, count: 2 }]);
  assert.equal(view.nextStar.level, 1);
  assert.equal(view.nextStar.limitMsg, "兵魂甲3阶后可升星");
  assert.equal(view.nextLevel, null); // 已满级
  assert.equal(view.refining.attribute, 11);
  assert.equal(tables.soulView(9), null);
  // 缺表不崩
  const bare = new ConfigTables({});
  assert.deepEqual(bare.soulIds(), []);
  assert.equal(bare.soulView(1), null);
  assert.equal(bare.soulLimitMsg("star", 1, 0), null);
});

test("兵魂面板全量pos行+阶星级+待替换派生+选中详情/未加载", () => {
  const empty = soldierSoulPanelStateFor({
    souls: new SoldierSoulStore(), open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "兵魂未加载");
  const tables = makeTables();
  const store = new SoldierSoulStore();
  store.apply(58, 1, listW([
    [1, 7, 2, 10, "5,10", "5,15"],
    [9, 1, 0, 1, "5,10", "5,10"], // 配置外 + topLine==refine
  ]));
  const panel = soldierSoulPanelStateFor({
    souls: store, tables, open: true, selectedId: 1 });
  assert.equal(panel.loaded, true);
  assert.equal(panel.summaryText, "兵魂 已加载 2 把");
  assert.deepEqual(panel.rows.map((r) => r.id), [1, 2, 9]);
  assert.equal(panel.rows[0].display, "兵魂1 7阶 2星 10级 待替换洗炼");
  assert.equal(panel.rows[1].display, "兵魂2 无数据");
  assert.equal(panel.rows[2].unknown, true);
  assert.equal(panel.rows[2].hasPendingRefine, false); // 相等视为空
  assert.equal(panel.selected.name, "兵魂1");
  assert.equal(panel.selected.maxOrder, 2);
  assert.deepEqual(panel.selected.topLineAttrs.attrs,
    [{ type: 5, value: 10 }]);
  assert.deepEqual(panel.selected.refineAttrs.attrs,
    [{ type: 5, value: 15 }]);
  assert.equal(panel.selected.hasPendingRefine, true);
  // 无配置表只列已有占位不猜名
  const bare = soldierSoulPanelStateFor({ souls: store, open: true });
  assert.deepEqual(bare.rows.map((r) => r.id), [1, 9]);
  assert.equal(bare.rows[0].name, "兵魂1");
});

test("零区 fixture 无 sys58 真实帧 (合成验证, 待实测)", () => {
  for (const name of ["capture-zero-20261222.json",
                      "capture-combat-zero-20261223.json"]) {
    const r = JSON.parse(fs.readFileSync(
      new URL(`../fixtures/${name}`, import.meta.url), "utf8"));
    const frames = r.fixtureA ?? r.frames ?? [];
    assert.equal(frames.filter((f) => f.sys === 58).length, 0,
      `${name} 应无 sys58 帧`);
  }
});
