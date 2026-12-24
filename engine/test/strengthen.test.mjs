// 强化 sys29: 合成包验证 (布局核旧
// StrengthenMgr/StrengthenType/RoleData.
// getCurStrengthenData)。零区两份 fixture 均无
// sys29 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeStrengthenInit, encodeStrengthenInfo }
  from "../src/codec.mjs";
import { StrengthenStore, STRENGTHEN_TYPE,
         curEquipTarget, costAffordable }
  from "../src/strengthen.mjs";
import { strengthenPanelStateFor }
  from "../src/strengthen_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
const data29 = (type, entries) => {
  const w = new Writer().i8(type).i8(entries.length);
  for (const [pos, lv] of entries) w.i8(pos).i32(lv);
  return readerOf(w);
};
const upd29 = (result, type, pos, lv) =>
  readerOf(new Writer().i8(result).i8(type).i8(pos).i32(lv));
// 合成配置仿真实六表结构 (数值取真实量级, 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    411: { id: 411, name: "强化石", icon: 1 },
    853: { id: 853, name: "四象石", icon: 2 },
    421: { id: 421, name: "特戒石", icon: 3 },
    823: { id: 823, name: "职业戒石", icon: 4 },
  },
  NumericalIcon: { 2: { type: 2, name: "金币", icon: 9 } },
  EquipStrengthenConfig: {
    1: { 1: { pos: 1, lv: 1, attr: [{ type: 5, value: 0 }],
              cost: [{ type: 0, id: 411, count: 1 },
                     { type: 2, id: 2, count: 100 }] },
         2: { pos: 1, lv: 2, attr: [{ type: 5, value: 2 }],
              cost: [{ type: 0, id: 411, count: 2 }] } },
    4: { 38: { pos: 4, lv: 38, attr: [],
               limit: [{ lv: 80 }],
               cost: [{ type: 0, id: 411, count: 9 }] } },
    8: { 125: { pos: 8, lv: 125, attr: [], cost: [] } },
  },
  FourStarsConfig: {
    1: { 0: { pos: 1, lv: 0, fsname: "", endname: "0阶",
              attr: [], cost: [] },
         1: { pos: 1, lv: 1, fsname: "", endname: "1阶",
              attr: [{ type: 6, value: 100 }],
              cost: [{ type: 0, id: 853, count: 5 }] },
         2: { pos: 1, lv: 2, fsname: "青龙", endname: "2阶",
              attr: [], cost: [],
              limit: [{ lv: 1 }, {}, {}, {}] } },
  },
  SpecialRingConfig: {
    1: { 0: { pos: 1, lv: 0, attr: [], cost: [] },
         1: { pos: 1, lv: 1, attr: [],
              cost: [{ type: 0, id: 421, count: 3 }] },
         2: { pos: 1, lv: 2, attr: [], cost: [] } },
    4: { 0: { pos: 4, lv: 0, attr: [], cost: [] },
         1: { pos: 4, lv: 1, attr: [],
              cost: [{ type: 0, id: 421, count: 7 }] } },
  },
  RingBuyJobConfig: {
    2: { 1: { 1: { pos: 2, lv: 1, job: 1, attr: [],
                   cost: [{ type: 0, id: 823, count: 1 }] },
              2: { pos: 2, lv: 1, job: 2, attr: [],
                   cost: [{ type: 0, id: 823, count: 2 }] } } },
    3: { 1: { 1: { pos: 3, lv: 1, job: 1, attr: [],
                   cost: [{ type: 0, id: 823, count: 1 }] } } },
  },
  RingTabConfig: {
    1: { id: 1, type: 1, index: 1, ringname: "t_ring" },
    2: { id: 2, type: 2, index: 2, ringname: "t_ring3" },
    4: { id: 4, type: 1, index: 3, ringname: "t_ring5",
         showLimit: { openDay: 3 } },
  },
  WordFormulaConfig: {
    1: { 0: { pos: 1, lv: 0, endname: "0级", colorid: 1,
              attr: [], cost: [] },
         1: { pos: 1, lv: 1, endname: "1级", colorid: 1,
              attr: [{ type: 76, value: 1 }],
              cost: [{ type: 0, id: 1335, count: 2 }] } },
  },
});
const confOf = (tables) => ({
  row: (k, p, l) => tables.strengthenRow(k, p, l),
  maxLv: (k, p) => tables.strengthenMaxLv(k, p),
  posList: (k) => tables.strengthenPosList(k),
  ringJobRow: (p, l, j) => tables.ringJobRow(p, l, j),
  ringTabRow: (id) => tables.ringTabRow(id),
});
const wiredStore = () => {
  const store = new StrengthenStore();
  store.setConfProviders(confOf(makeTables()));
  return store;
};

test("29/1 解码整表替换+Equip 补位到 8+排序", () => {
  const store = new StrengthenStore();
  let ev = store.apply(29, 1, data29(1, [[2, 5], [1, 3]]));
  assert.deepEqual([ev.type, ev.strengthenType,
                    ev.rawCount, ev.remaining],
    ["strengthen-data", 1, 2, 0]);
  // 补位 pos=条目数+1..8 (不看已有 pos)
  assert.deepEqual(store.entries(1).map((e) => [e.pos, e.lv]),
    [[1, 3], [2, 5], [3, 0], [4, 0], [5, 0],
     [6, 0], [7, 0], [8, 0]]);
  assert.deepEqual(store.arr.map((e) => e.pos), [2, 1]);
  // 非 Equip 不补位, 整表替换
  store.apply(29, 1, data29(2, [[1, 7]]));
  assert.deepEqual(store.entries(2), [{ pos: 1, lv: 7 }]);
  store.apply(29, 1, data29(2, [[3, 1], [1, 2]]));
  assert.deepEqual(store.entries(2).map((e) => e.pos), [1, 3]);
  assert.equal(store.fourEntry(3).lv, 1);
  assert.equal(store.fourEntry(9), null);
  assert.equal(store.apply(29, 3, readerOf(new Writer())), null);
  assert.equal(store.apply(18, 1, readerOf(new Writer())), null);
  store.clear();
  assert.deepEqual([store.entries(1), store.arr], [null, []]);
});

test("29/2 result0 折叠更新/追加/钩子/无 dic 容忍", () => {
  const store = wiredStore();
  store.apply(29, 1, data29(3, [[1, 1]]));
  let ev = store.apply(29, 2, upd29(0, 3, 1, 2));
  assert.deepEqual([ev.result, ev.hook, ev.createdDic],
    [0, "postResult", false]);
  assert.equal(store.entry(3, 1).lv, 2);
  ev = store.apply(29, 2, upd29(0, 3, 4, 1));
  assert.deepEqual(store.entries(3).map((e) => e.pos), [1, 4]);
  // Equip 无钩子; Four/WordFormu 各自钩子
  assert.equal(store.apply(29, 2, upd29(0, 1, 1, 1)).hook, null);
  assert.equal(store.apply(29, 2, upd29(0, 2, 1, 1)).hook,
    "postFourResult");
  assert.equal(store.apply(29, 2, upd29(0, 5, 1, 1)).hook,
    "postWordFormuResult");
  // 无 dic 旧抛错, 本层建表
  const bare = new StrengthenStore();
  ev = bare.apply(29, 2, upd29(0, 4, 2, 1));
  assert.equal(ev.createdDic, true);
  assert.deepEqual(bare.entries(4), [{ pos: 2, lv: 1 }]);
});

test("29/2 result1-6 tip 键/获取途径事件透出", () => {
  const store = wiredStore();
  store.apply(29, 1, data29(1,
    [[1, 38], [2, 38], [3, 38], [4, 38],
     [5, 38], [6, 38], [7, 38], [8, 38]]));
  assert.equal(store.apply(29, 2, upd29(1, 1, 1, 0)).tip,
    "language_Tips83");
  assert.equal(store.apply(29, 2, upd29(1, 3, 1, 0)).tip, null);
  assert.equal(store.apply(29, 2, upd29(2, 1, 1, 0)).tip,
    "language_Tips84");
  assert.equal(store.apply(29, 2, upd29(3, 3, 1, 0)).tip,
    "language_Tips85");
  assert.equal(store.apply(29, 2, upd29(4, 1, 1, 0)).tip,
    "language_Tips86");
  // Four result4: 下一级 limit 满 4 条填名
  let ev = store.apply(29, 2, upd29(4, 2, 1, 1));
  assert.deepEqual([ev.tip, ev.tipParam],
    ["language_FourImages_Text0", "1阶"]);
  // Equip result5: 最大 lv 行 limit 填 Tips88
  ev = store.apply(29, 2, upd29(5, 1, 4, 0));
  assert.deepEqual([ev.tip, ev.tipParam],
    ["language_Tips88", 80]);
  // result6 获取途径事件按 type (3/4/5 共用)
  assert.equal(store.apply(29, 2, upd29(6, 1, 1, 0))
    .getPropsEvent, "GET_PROPS_STRENGTHEN_EQUIP");
  assert.equal(store.apply(29, 2, upd29(6, 5, 1, 0))
    .getPropsEvent, "GET_PROPS_STRENGTHEN_SPECIAL");
  assert.equal(store.apply(29, 2, upd29(9, 1, 1, 0)).tip, null);
  assert.equal(store.lastUpdate.result, 9);
});

test("Equip 下一目标 getCurStrengthenData+isMaxLevel", () => {
  assert.equal(curEquipTarget(null), null);
  assert.equal(curEquipTarget([]), null);
  const full = (lv) => [1, 2, 3, 4, 5, 6, 7, 8]
    .map((pos) => ({ pos, lv }));
  assert.deepEqual(curEquipTarget(full(5)), [6, 1]);
  assert.deepEqual(curEquipTarget(full(125)), [125, 1]);
  const mixed = full(5); mixed[2].lv = 3; mixed[3].lv = 3;
  // 尾 lv5, 逆序首个不同 pos4 lv3 -> 目标 [3? 见旧逻辑]
  // o=4,pos=5<=8,lv=a=3
  assert.deepEqual(curEquipTarget(mixed), [3, 5]);
  const store = wiredStore();
  assert.equal(store.isMaxLevel(1), 1); // 无 dic 也 1
  store.apply(29, 1, data29(1,
    [1, 2, 3, 4, 5, 6, 7, 8].map((p) => [p, 125])));
  assert.equal(store.isMaxLevel(1), 0);
  assert.equal(store.isMaxLevel(2), null); // 旧 undefined
  // Special 满级: 配置部位 1/4 均到最大 lv
  store.apply(29, 1, data29(3, [[1, 2], [4, 1]]));
  assert.equal(store.isMaxLevel(3), 0);
  store.apply(29, 1, data29(3, [[1, 1], [4, 1]]));
  assert.equal(store.isMaxLevel(3), 1);
});

test("红点材料判定 findItemFromBag/four/redById", () => {
  const store = wiredStore();
  const bal = (have) => (type, id) =>
    type === 0 ? (have[id] ?? 0) : 99999;
  // Equip 无数据查 [1][1] cost 强化石1+金币100
  assert.equal(store.findItemFromBag(1,
    { balance: bal({ 411: 1 }) }), 1);
  assert.equal(store.findItemFromBag(1,
    { balance: bal({}) }), 0);
  assert.equal(store.findItemFromBag(1, {}), null);
  assert.equal(costAffordable([], null), 1);
  assert.equal(costAffordable(null, null), 1);
  // Four 红点: pos1 下一级耗 853x5
  assert.equal(store.fourImageRed(bal({ 853: 5 })), true);
  assert.equal(store.fourImageRed(bal({ 853: 4 })), false);
  assert.equal(store.fourImageRed(null), null);
  store.apply(29, 1, data29(2, [[1, 2]])); // 已满 (max2)
  assert.equal(store.fourImageRed(bal({ 853: 99 })), false);
  // Special: pos1 候选 lv1 耗 421x3 (pos4 有
  // showLimit 未注入开放判定 -> null)
  assert.equal(store.findItemFromBag(3,
    { balance: bal({ 421: 3 }) }), 1);
  assert.equal(store.findItemFromBag(3,
    { balance: bal({ 421: 2 }) }), null);
  assert.equal(store.findItemFromBag(3,
    { balance: bal({ 421: 2 }),
      isCheckOpen: () => true }), 0);
  // RingJob 无 dic 直接 0; 有 dic 查候选
  assert.equal(store.findItemFromBag(4,
    { balance: bal({ 823: 9 }), job: 1 }), 0);
  store.apply(29, 1, data29(4, [[2, 0]]));
  assert.equal(store.findItemFromBag(4,
    { balance: bal({ 823: 1 }), job: 1 }), 1);
  assert.equal(store.findItemFromBag(4,
    { balance: bal({ 823: 1 }) }), null); // job 未注入
  // redById: 421 命中 Special, 853 命中 Four
  assert.equal(store.redById(421,
    { balance: bal({ 421: 3 }) }), 1);
  assert.equal(store.redById(999,
    { balance: bal({}), job: 1,
      isCheckOpen: () => true }), 0);
});

test("isSatisLv/isCan* 派生与怪癖", () => {
  const store = wiredStore();
  // 无数据目标行 [1][1] 无 limit 恒 1
  assert.equal(store.isSatisLv(1), 1);
  store.apply(29, 1, data29(1,
    [1, 2, 3, 4, 5, 6, 7, 8].map((p) => [p, 37])));
  // 目标 [38,1] 行未合成 -> null 不冒充
  assert.equal(store.isSatisLv(99), null);
  const bal = (have) => (type, id) => have[id] ?? 0;
  // isCanJobRing 只查 cost[0], 系统开放未注入 null
  const row = { pos: 2, cost: [{ type: 0, id: 823, count: 1 }] };
  assert.equal(store.isCanJobRing(row,
    { balance: bal({ 823: 1 }) }), null);
  assert.equal(store.isCanJobRing(row,
    { balance: bal({ 823: 1 }),
      systemOpen: () => true }), 1);
  store.apply(29, 1, data29(4, [[2, 1]]));
  assert.equal(store.isCanJobRing(row,
    { balance: bal({ 823: 9 }),
      systemOpen: () => true }), 0); // 已激活跳过
  // isCanStrengthenRing: 余额查尾条与 cost[1] 比较
  const ringData = { cost: [{ type: 0, id: 1, count: 99 },
                            { type: 0, id: 2, count: 5 },
                            { type: 0, id: 3, count: 99 }] };
  assert.equal(store.isCanStrengthenRing(ringData,
    { balance: bal({ 3: 5 }), systemOpen: () => true }), 1);
  assert.equal(store.isCanStrengthenRing(ringData,
    { balance: bal({ 3: 4, 2: 99 }),
      systemOpen: () => true }), 0);
  assert.equal(store.isCanStrengthenRing({ cost: [] },
    { balance: bal({}), systemOpen: () => true }), null);
  // isSatisStrengthened 未开放旧 undefined -> null
  assert.equal(store.isSatisStrengthened(
    { systemOpen: () => false }), null);
  assert.equal(store.isEnoughStrengthened(
    { systemOpen: () => false }), 0);
  assert.equal(store.isTreasure({}), null);
});

test("codec 强化发送包布局 29/1 与 29/2", () => {
  let d = decodeClientPacket(encodeStrengthenInit(0x1234, 7, 3));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(),
                    d.payload.remaining], [29, 1, 3, 0]);
  d = decodeClientPacket(encodeStrengthenInfo(0x1234, 7, 1, 8));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(),
                    d.payload.i8(), d.payload.remaining],
    [29, 2, 1, 8, 0]);
});

test("会话强化 API 发包+校验+29 派发", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestStrengthenInit(1), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setStrengthenTables(makeTables());
  ses.requestStrengthenInit(1);
  ses.requestStrengthen(2, 3);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload.i8(),
            d.payload.remaining ? d.payload.i8() : null];
  }), [[29, 1, 1, null], [29, 2, 2, 3]]);
  assert.throws(() => ses.requestStrengthenInit(0), RangeError);
  assert.throws(() => ses.requestStrengthenInit(6), RangeError);
  assert.throws(() => ses.requestStrengthen(1, 0), RangeError);
  assert.throws(() => ses.requestStrengthen(1, 128), RangeError);
  ses.handleFrame(new Writer().u16(0x1234).u8(29).u8(1)
    .i8(2).i8(1).i8(1).i32(7).bytes());
  assert.deepEqual([events.at(-1).type,
                    ses.strengthen.fourEntry(1).lv],
    ["strengthen-data", 7]);
  // 配置注入后派生可用
  assert.equal(ses.strengthen.isMaxLevel(2), null);
});

test("config_tables 强化六表视图+消耗名解析", () => {
  const tables = makeTables();
  assert.deepEqual(tables.strengthenPosList("equip"), [1, 4, 8]);
  assert.deepEqual(tables.strengthenPosList("ringJob"), [2, 3]);
  assert.equal(tables.strengthenMaxLv("four", 1), 2);
  assert.equal(tables.ringJobRow(2, 1, 2).cost[0].count, 2);
  assert.equal(tables.ringTabRow(4).showLimit.openDay, 3);
  const v = tables.strengthenView(1, 1, 1);
  assert.deepEqual([v.isMax, v.next.lv,
                    v.next.cost[0].name, v.cur.cost[1].name],
    [false, 2, "强化石", "金币"]);
  const unloaded = tables.strengthenView(1, 1, null);
  assert.deepEqual([unloaded.lv, unloaded.cur, unloaded.isMax],
    [null, null, null]);
  const ring = tables.strengthenView(4, 2, 0, 1);
  assert.deepEqual([ring.cur.lv, ring.next, ring.isMax],
    [1, null, false]);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.strengthenPosList("equip"), []);
  assert.equal(bare.strengthenRow("equip", 1, 1), null);
  assert.equal(bare.strengthenView(1, 1, 1).cur, null);
});

test("强化面板分节行文案+选中详情+未加载态", () => {
  const tables = makeTables();
  const store = wiredStore();
  const empty = strengthenPanelStateFor({
    strengthen: store, tables, open: true });
  assert.match(empty.summaryText, /未加载/);
  assert.equal(empty.sections.length, 5);
  store.apply(29, 1, data29(1, [[1, 1], [2, 1]]));
  store.apply(29, 1, data29(2, [[1, 0]]));
  store.apply(29, 2, upd29(6, 1, 1, 0));
  const panel = strengthenPanelStateFor({
    strengthen: store, tables, open: true, job: 1 });
  assert.match(panel.summaryText, /已加载2\/5类/);
  assert.equal(panel.sections[0].rows.length, 8);
  assert.match(panel.sections[0].rows[0].display,
    /装备强化 pos1 lv1\/2 下一级耗 强化石x2/);
  assert.match(panel.sections[1].rows[0].display,
    /四象 pos1 lv0\/2 下一级耗 四象石x5/);
  assert.equal(panel.sections[2].loaded, false);
  assert.match(panel.lastText,
    /result=6 .*获取途径=GET_PROPS_STRENGTHEN_EQUIP/);
  const sel = strengthenPanelStateFor({
    strengthen: store, tables, open: true,
    selected: { type: 2, pos: 1 } });
  assert.match(sel.detailText, /四象 pos1 lv0 .* -> lv1/);
});

test("两份 fixture 均无 sys29 真实帧 (合成验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  assert.equal(zero.fixtureA.filter((f) => f.sys === 29).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames.filter((f) => f.sys === 29).length, 0);
});
