// 神魔 sys31: 合成包验证 (布局核旧
// GhostMgr/GhostView/GhostAutoView/
// RoleGhostView/ResonateItemRender)。
// 零区两份 fixture 均无 sys31 真实帧,
// 本门为合成验证, 真实字节待楼主批准
// 零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeGhostListRequest,
         encodeGhostUp } from "../src/codec.mjs";
import { GhostStore, ghostSuccessPct,
         GHOST_RESULT_TEXTS } from "../src/ghost.mjs";
import { ghostPanelStateFor }
  from "../src/ghost_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实四表结构 (数值取真实量级,
// 非本体): 5 pos x lv0-2/10, 共鸣两 kind
const bodyRow = (pos, level, name, type, value) => ({
  pos, level, name, text: `${level}级`,
  attr: [{ type, value }],
  cost: [{ type: 0, id: 970, count: 1 },
         { type: 2, id: 2, count: 100 }],
  probability: level === 1 ? 10000 : 4000,
});
const makeTables = () => {
  const names = { 1: ["嗜血", 79], 2: ["穿杨", 82],
    3: ["怒斩", 75], 4: ["激斗", 136], 5: ["强身", 6] };
  const body = {};
  for (const [pos, [name, type]] of
       Object.entries(names)) {
    body[pos] = {};
    for (const lv of [0, 1, 2, 10])
      body[pos][lv] = bodyRow(Number(pos), lv,
        name, type, lv * 100);
  }
  return new ConfigTables({
    StdItems: {
      970: { id: 970, name: "神魔结晶", icon: 13417 },
    },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币", icon: 13009 },
    },
    demonsbodyConfig: body,
    demonslevelConfig: {
      0: { 1: { pos: 0, level: 1, text: "均达1",
                attr: [{ type: 77, value: 2 }] },
           2: { pos: 0, level: 2, text: "均达2",
                attr: [{ type: 77, value: 5 }] } },
      1: { 1: { pos: 1, level: 1, text: "最高1",
                attr: [{ type: 77, value: 5 }] },
           2: { pos: 1, level: 2, text: "最高2",
                attr: [{ type: 77, value: 10 }] },
           10: { pos: 1, level: 10, text: "最高10",
                 attr: [{ type: 77, value: 50 }] } },
    },
    demonsconstConfig: {
      maxlevel: 10,
      titleattr: ["吸血+1%", "暴击率+1%"],
      demonspoints: "祝福值说明",
    },
    DemonsReplaceConfig: {
      970: { id: 0, itemid: 970, price: 50 },
    },
  });
};
const confOf = (tables) => ({
  bodyRow: (pos, lv) => tables.ghostBodyRow(pos, lv),
  bodyPosList: () => tables.ghostPosList(),
  levelRow: (kind, lv) =>
    tables.ghostLevelRow(kind, lv),
  constConfig: () => tables.ghostConstConfig(),
  replaceConfig: () => tables.ghostReplaceConfig(),
});
const mkStore = () => {
  const store = new GhostStore();
  store.setConfProviders(confOf(makeTables()));
  return store;
};
// 31/1 合成包: rows = [id,nLv,nBless]
const listPacket = (rows) => {
  const w = new Writer().i8(rows.length);
  for (const r of rows) w.i8(r[0]).i32(r[1]).i32(r[2]);
  return readerOf(w);
};

test("31/1 列表整表清空/同id覆盖/count负数", () => {
  const store = mkStore();
  let ev = store.apply(31, 1, listPacket([
    [1, 2, 500], [2, 0, 120], [1, 3, 600],
  ]));
  assert.deepEqual([ev.type, ev.count, ev.total,
                    ev.remaining],
    ["ghost-list", 3, 2, 0]);
  assert.deepEqual(store.entry(1),
    { nLv: 3, nBless: 600 }); // 后写覆盖
  assert.equal(store.loaded, true);
  // 第二包整表清空旧条目不残留
  ev = store.apply(31, 1, listPacket([[5, 1, 0]]));
  assert.deepEqual([ev.total, store.entry(1)],
    [1, null]);
  // count 负数旧循环不执行但表已清
  ev = store.apply(31, 1, readerOf(new Writer().i8(-1)));
  assert.deepEqual([ev.count, ev.total], [-1, 0]);
  store.clear();
  assert.deepEqual([store.loaded, store.totalLevel()],
    [false, 0]);
});

test("31/2 result0成功/4失败带新值折叠", () => {
  const store = mkStore();
  let ev = store.apply(31, 2, readerOf(
    new Writer().i8(0).i8(1).i32(1).i32(0)));
  assert.deepEqual([ev.type, ev.result, ev.applied,
                    ev.success, ev.id, ev.nLv,
                    ev.remaining],
    ["ghost-up-result", 0, true, true, 1, 1, 0]);
  // 4=失败: 等级清零/祝福值增加由新值体现
  ev = store.apply(31, 2, readerOf(
    new Writer().i8(4).i8(1).i32(0).i32(5)));
  assert.deepEqual([ev.result, ev.tip, ev.applied,
                    ev.success, ev.nLv, ev.nBless],
    [4, "失败", true, false, 0, 5]);
  assert.deepEqual(store.entry(1),
    { nLv: 0, nBless: 5 });
  assert.deepEqual([store.lastResult,
                    store.resultCount], [4, 2]);
});

test("31/2 result1-3只提示不读后续/越界tip null", () => {
  const store = mkStore();
  store.apply(31, 1, listPacket([[1, 10, 0]]));
  for (const [result, tip] of
       [[1, "最大等级"], [2, "时间未到"],
        [3, "等级转生未到"]]) {
    // 尾随多余字节旧不读, remaining 原样透出
    const ev = store.apply(31, 2, readerOf(
      new Writer().i8(result).i8(1).i32(9).i32(9)));
    assert.deepEqual([ev.result, ev.tip, ev.applied,
                      ev.remaining],
      [result, tip, false, 9]);
  }
  assert.deepEqual(store.entry(1),
    { nLv: 10, nBless: 0 }); // 未被改写
  // result>4/负数旧文案表越界 undefined
  for (const result of [5, -1]) {
    const ev = store.apply(31, 2,
      readerOf(new Writer().i8(result)));
    assert.deepEqual([ev.tip, ev.applied],
      [null, false]);
  }
  assert.equal(GHOST_RESULT_TEXTS[4], "失败");
  assert.equal(store.apply(31, 99,
    readerOf(new Writer())), null);
  assert.equal(store.apply(49, 1,
    readerOf(new Writer())), null);
});

test("成功率公式/总等级/共鸣派生", () => {
  assert.equal(ghostSuccessPct(0), 40);
  assert.equal(ghostSuccessPct(99), 40);
  assert.equal(ghostSuccessPct(100), 40.1);
  assert.equal(ghostSuccessPct(5000), 45);
  assert.equal(ghostSuccessPct(9999), 49.9);
  assert.equal(ghostSuccessPct(10000), 100);
  assert.equal(ghostSuccessPct(20000), 100);
  const store = mkStore();
  // 部分激活: min=0, max=2, 加成只取最高
  store.apply(31, 1, listPacket([
    [1, 2, 0], [2, 1, 0], [9, 7, 0],
  ]));
  assert.equal(store.totalLevel(), 3); // 只加总1-5
  assert.deepEqual(store.resonance(),
    { minLv: 0, maxLv: 2, bonusMin: 0,
      bonusMax: 10, bonus: 10 });
  // 全激活: min=1 max=2 加成 2+10
  store.apply(31, 1, listPacket([
    [1, 2, 0], [2, 1, 0], [3, 1, 0],
    [4, 2, 0], [5, 1, 0],
  ]));
  assert.deepEqual(store.resonance(),
    { minLv: 1, maxLv: 2, bonusMin: 2,
      bonusMax: 10, bonus: 12 });
  assert.equal(store.totalLevel(), 7);
  // 无配置注入 bonus 透出 null
  const bare = new GhostStore();
  bare.apply(31, 1, listPacket([[1, 1, 0]]));
  assert.equal(bare.resonance().bonus, null);
});

test("红点 getRed/getRedById只查lv1行cost", () => {
  const store = mkStore();
  const ctx = { circle: 4, itemCount: 1 };
  assert.equal(store.getRed(0, ctx), 1); // 全未激活
  assert.equal(store.getRed(3, ctx), 1);
  store.apply(31, 1, listPacket([
    [1, 1, 0], [2, 1, 0], [3, 1, 0],
    [4, 1, 0], [5, 0, 300], // nLv0 仍未激活
  ]));
  assert.equal(store.getRed(0, ctx), 1);
  assert.equal(store.getRed(1, ctx), 0);
  store.apply(31, 2, readerOf(
    new Writer().i8(0).i8(5).i32(1).i32(300)));
  assert.equal(store.getRed(0, ctx), 0);
  // 转生<4 或无结晶无红点; 未注入透出 null
  assert.equal(store.getRed(0,
    { circle: 3, itemCount: 9 }), 0);
  assert.equal(store.getRed(0,
    { circle: 9, itemCount: 0 }), 0);
  assert.equal(store.getRed(0, {}), null);
  // getRedById: 970 在 lv1 行 cost 命中
  const store2 = mkStore();
  assert.equal(store2.getRedById(970, ctx), 1);
  assert.equal(store2.getRedById(12345, ctx), 0);
  assert.equal(new GhostStore()
    .getRedById(970, ctx), null);
});

test("codec 神魔发送包布局 31/1空+31/2双byte", () => {
  let d = decodeClientPacket(
    encodeGhostListRequest(0x1234, 7));
  assert.deepEqual([d.sys, d.msg, d.payload.remaining],
    [31, 1, 0]);
  d = decodeClientPacket(encodeGhostUp(0x1234, 7, 3, 1));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(),
                    d.payload.i8(),
                    d.payload.remaining],
    [31, 2, 3, 1, 0]);
  d = decodeClientPacket(encodeGhostUp(0x1234, 7, 5));
  assert.deepEqual([d.payload.i8(), d.payload.i8()],
    [5, 0]);
});

test("会话 神魔 API 发包+校验+31派发", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestGhostList(), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setGhostTables(makeTables());
  ses.requestGhostList();
  ses.requestGhostUp(2, true);
  ses.requestGhostUp(2);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload.remaining
      ? d.payload.i8() : null,
      d.payload.remaining ? d.payload.i8() : null];
  }), [[31, 1, null, null], [31, 2, 2, 1],
       [31, 2, 2, 0]]);
  assert.throws(() => ses.requestGhostUp(0), RangeError);
  assert.throws(() => ses.requestGhostUp(128),
    RangeError);
  assert.throws(() => ses.requestGhostUp(1.5),
    RangeError);
  assert.throws(() => ses.requestGhostUp(1, 2),
    RangeError);
  ses.handleFrame(new Writer().u16(0x1234).u8(31).u8(1)
    .i8(1).i8(1).i32(2).i32(500).bytes());
  assert.deepEqual([events.at(-1).type,
                    ses.ghost.entry(1).nLv],
    ["ghost-list", 2]);
  ses.handleFrame(new Writer().u16(0x1234).u8(31).u8(2)
    .i8(3).bytes());
  assert.deepEqual([events.at(-1).tip,
                    events.at(-1).applied],
    ["等级转生未到", false]);
  // 未注册 msg 计数忽略不崩
  const before = ses.store.unknownCount;
  ses.handleFrame(new Writer().u16(0x1234).u8(31).u8(9)
    .bytes());
  assert.equal(ses.store.unknownCount, before + 1);
});

test("config_tables 神魔四表视图+名解析", () => {
  const tables = makeTables();
  assert.deepEqual(tables.ghostPosList(),
    [1, 2, 3, 4, 5]);
  assert.equal(tables.ghostBodyRow(1, 1).name, "嗜血");
  assert.equal(tables.ghostBodyRow(1, 9), null);
  assert.equal(tables.ghostLevelRow(0, 2)
    .attr[0].value, 5);
  assert.deepEqual(tables.ghostConstConfig().maxlevel,
    10);
  assert.deepEqual(tables.ghostReplaceConfig(),
    { itemid: 970, price: 50, itemName: "神魔结晶" });
  const v = tables.ghostView(2, 1);
  assert.deepEqual([v.name, v.level, v.probability,
                    v.next.level, v.next.cost[0].name,
                    v.next.cost[1].name, v.maxLevel],
    ["穿杨", 1, 10000, 2, "神魔结晶", "绑定金币", 10]);
  assert.equal(tables.ghostView(2, 10).next, null);
  assert.equal(tables.ghostView(99, 0), null);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.ghostPosList(), []);
  assert.equal(bare.ghostReplaceConfig(), null);
  assert.equal(bare.ghostView(1, 0), null);
  assert.deepEqual(bare.ghostConstConfig(),
    { maxlevel: null, titleattr: [],
      demonspoints: null });
});

test("神魔面板行文案+详情+共鸣红点", () => {
  const tables = makeTables();
  const store = mkStore();
  const empty = ghostPanelStateFor({
    ghost: store, tables, open: true,
    circle: 5, itemCount: 3 });
  assert.match(empty.summaryText, /未加载/);
  assert.equal(empty.rows.length, 5);
  assert.match(empty.rows[0].display,
    /嗜血 Lv\.0 祝福值0 成功率40% 红点/);
  store.apply(31, 1, listPacket([
    [1, 2, 5000], [2, 1, 10000], [3, 10, 0],
  ]));
  const panel = ghostPanelStateFor({
    ghost: store, tables, open: true,
    circle: 5, itemCount: 3, selectedPos: 1 });
  assert.match(panel.rows[0].display,
    /嗜血 Lv\.2 祝福值5000 成功率45%/);
  assert.match(panel.rows[1].display, /满保险/);
  assert.equal(panel.rows[2].isMax, true);
  assert.equal(panel.rows[3].isRed, 1); // 未激活
  assert.match(panel.detailText,
    /嗜血 Lv\.2 属性 type79=200/);
  assert.match(panel.summaryText,
    /总等级13 均达0级 最高10级 攻魔道上限\+50/);
  assert.match(panel.replaceText,
    /使用元宝代替神魔结晶,50元宝\/个/);
  assert.equal(panel.red, 1);
  const sel = ghostPanelStateFor({
    ghost: store, tables, open: true,
    selectedPos: 2, useYuanbao: true });
  assert.match(sel.detailText, /穿杨 Lv\.1/);
  assert.match(sel.detailText, /-> Lv\.2/);
  assert.match(sel.replaceText, /已开/);
  assert.equal(sel.red, null); // 未注入不冒充
});

test("fixture 两份均无 sys31 真实帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json",
    import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 31).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 31).length, 0);
});
