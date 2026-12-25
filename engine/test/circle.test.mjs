// 转生/经脉 sys11: 合成包验证 (布局核旧 CircleMgr/
// MeridiansMgr/RoleData/RoleCircleView/MeridiansView/
// RoleExchangView/ItemView)。零区两份 fixture 均无
// sys11 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeExchangeListRequest, encodeCircleUp,
         encodeExchangeCircle, encodeMeridiansUp }
  from "../src/codec.mjs";
import { CircleStore } from "../src/circle.mjs";
import { circlePanelStateFor } from "../src/circle_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实四表结构 (数值取真实量级, 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    259: { id: 259, name: "转生丹", icon: 13133 },
    911: { id: 911, name: "曜石[二转]", icon: 13384 },
    1015: { id: 1015, name: "内功丹", icon: 13480 },
  },
  NumericalIcon: {
    2: { id: 2, name: "绑定金币", icon: 13009 },
    5: { id: 5, name: "经验值", icon: 13127 },
    9: { id: 9, name: "回收积分", icon: 13134 },
  },
  ExchangCircleConfig: {
    1: { type: 1, value: 100, useLimit: 50, cost: 1 },
    2: { type: 2, value: 30, useLimit: 5, cost: 200000 },
    3: { type: 3, value: 10, useLimit: 1, cost: 30 },
  },
  MeridiansConfig: {
    0: { level: 0, circle: 5, attrs: [{ type: 47, value: 0 }],
         levellimit: 1, serveropenday: 1 },
    1: { level: 1, circle: 5, attrs: [{ type: 47, value: 1 }],
         cost: [{ type: 0, id: 1015, count: 2 }],
         levellimit: 1, serveropenday: 1 },
    9: { level: 9, circle: 5, attrs: [{ type: 47, value: 9 }],
         cost: [{ type: 0, id: 1015, count: 10 }],
         levellimit: 1, serveropenday: 1 },
    10: { level: 10, circle: 6, attrs: [{ type: 47, value: 10 }],
          cost: [{ type: 0, id: 1015, count: 12 }],
          levellimit: 1, serveropenday: 1 },
    100: { level: 100, circle: 7,
           attrs: [{ type: 47, value: 100 }],
           cost: [{ type: 0, id: 1015, count: 300 }],
           levellimit: 1, serveropenday: 1 },
  },
  MeridiansSetConfig: {
    limit: 100, equipOpen: { openDay: 8 },
    equipOpenBS: { openDay: 8 }, openLimit: { openDay: 8 },
  },
  CircleLevel: {
    0: { level: 0, levellimit: 50, openday: 1, costlevel: 0,
         item1: [], item2: [], item3: [],
         attrs: [{ type: 5, value: 0 }] },
    1: { level: 1, levellimit: 50, openday: 1, costlevel: 2,
         item1: { type: 2, id: 2, count: 120000 },
         item2: [], item3: { type: 0, id: 911, count: 2 },
         attrs: [{ type: 5, value: 100 }] },
    2: { level: 2, levellimit: 55, openday: 1, costlevel: 4,
         item1: { type: 2, id: 2, count: 240000 },
         item2: { type: 0, id: 911, count: 3 }, item3: [],
         attrs: [{ type: 5, value: 200 }] },
  },
});
const confOf = (tables) => ({
  exchangeRows: () => tables.exchangeConfRows(),
  meridiansRow: (lv) => tables.meridiansRow(lv),
  meridiansRows: () => tables.meridiansConfRows(),
  meridiansLimit: () => tables.meridiansLimit(),
  circleLevelRow: (lv) => tables.circleLevelRow(lv),
});

test("11/1 兑换次数折叠 useTimes=useLimit-used+初始剩余", () => {
  const store = new CircleStore();
  store.setConfProviders(confOf(makeTables()));
  // 构建初值 useTimes=useLimit, type1 id 硬编码 259
  assert.deepEqual(store.exchangeEntries().map(
    (e) => [e.idx, e.type, e.useTimes, e.id]),
    [[0, 1, 50, 259], [1, 2, 5, 0], [2, 3, 1, 0]]);
  const ev = store.apply(11, 1, readerOf(
    new Writer().i8(3).i8(1).i8(20).i8(2).i8(5).i8(3).i8(0)));
  assert.equal(ev.type, "circle-exchange-list");
  assert.deepEqual(ev.items.map((i) => [i.type, i.used, i.useTimes]),
    [[1, 20, 30], [2, 5, 0], [3, 0, 1]]);
  assert.equal(store.exchangeLoaded, true);
  // used>useLimit 时 useTimes 为负照旧公式不钳制
  store.apply(11, 1, readerOf(new Writer().i8(1).i8(3).i8(2)));
  assert.equal(store.exchangeEntry(3).useTimes, -1);
  // count 负数循环不执行
  const neg = store.apply(11, 1, readerOf(new Writer().i8(-1)));
  assert.deepEqual([neg.count, neg.items.length], [-1, 0]);
  assert.equal(store.apply(11, 99, readerOf(new Writer())), null);
  assert.equal(store.apply(12, 1, readerOf(new Writer())), null);
});

test("11/1 未知 type 容忍透出+配置后注入折叠暂存", () => {
  const store = new CircleStore();
  // 配置未注入先到 11/1: 旧抛 TypeError, 本层暂存
  const ev = store.apply(11, 1, readerOf(
    new Writer().i8(2).i8(1).i8(7).i8(99).i8(1)));
  assert.deepEqual(ev.unknownTypes, [1, 99]);
  assert.deepEqual(store.unknownExchangeTypes(), [1, 99]);
  store.setConfProviders(confOf(makeTables()));
  assert.equal(store.exchangeEntry(1).useTimes, 43); // 50-7
  assert.deepEqual(store.unknownExchangeTypes(), [99]);
  // 只构建一次: 再注入不重建 (旧 RoleData 怪癖)
  store.exchangeEntry(1).useTimes = 1;
  store.setConfProviders(confOf(makeTables()));
  assert.equal(store.exchangeEntry(1).useTimes, 1);
  // clear 复位剩余为上限
  store.clear();
  assert.equal(store.exchangeEntry(1).useTimes, 50);
  assert.equal(store.exchangeLoaded, false);
});

test("11/2 转生结果 result=1 透出 autoRequestGlobal45 不假发", () => {
  const store = new CircleStore();
  let ev = store.apply(11, 2, readerOf(new Writer().i8(1)));
  assert.deepEqual([ev.type, ev.result, ev.autoRequestGlobal45],
    ["circle-up-result", 1, true]);
  ev = store.apply(11, 2, readerOf(new Writer().i8(0)));
  assert.deepEqual([ev.result, ev.autoRequestGlobal45],
    [0, false]);
  assert.equal(store.lastCircleResult, 0);
});

test("11/3 兑换回包码透出+pending 行无条件扣 1 钳制", () => {
  const store = new CircleStore();
  store.setConfProviders(confOf(makeTables()));
  store.apply(11, 1, readerOf(new Writer().i8(1).i8(2).i8(4)));
  assert.equal(store.exchangeEntry(2).useTimes, 1);
  // 无 pending 只透出不折叠
  let ev = store.apply(11, 3, readerOf(new Writer().i8(0)));
  assert.deepEqual([ev.code, ev.decremented], [0, false]);
  // pending 后回包: 不看码 (码非 0 也扣, 旧怪癖)
  store.noteExchangeSent(2);
  ev = store.apply(11, 3, readerOf(new Writer().i8(7)));
  assert.deepEqual([ev.type, ev.code, ev.exchangeType,
                    ev.decremented, ev.useTimes],
    ["circle-exchange-result", 7, 2, true, 0]);
  // 再扣钳制 >=0
  ev = store.apply(11, 3, readerOf(new Writer().i8(0)));
  assert.equal(ev.useTimes, 0);
  assert.equal(store.lastExchangeCode, 0);
});

test("11/4 经脉结果/等级存 Store (权威仍是属性105)", () => {
  const store = new CircleStore();
  const ev = store.apply(11, 4,
    readerOf(new Writer().i8(1).i8(10)));
  assert.deepEqual([ev.type, ev.result, ev.meridiansLevel],
    ["meridians-up-result", 1, 10]);
  assert.deepEqual([store.meridiansResult, store.meridiansLevel],
    [1, 10]);
  store.clear();
  assert.deepEqual([store.meridiansResult, store.meridiansLevel],
    [null, null]);
});

test("红点派生 getDot/getRedById/getZSRed+未注入透出 null", () => {
  const bare = new CircleStore();
  assert.equal(bare.meridiansDot({ level: 0, circle: 9,
    systemOpen: true, balanceFor: () => 99 }), null);
  assert.equal(bare.circleDot({ circle: 0, level: 99,
    sectionOpenDay: 99, balanceFor: () => 99 }), null);
  assert.equal(bare.meridiansRedById(1015, {}), null);
  const store = new CircleStore();
  store.setConfProviders(confOf(makeTables()));
  const rich = () => 999999;
  // 系统未开放/转生不足/余额不足/满级 -> 0
  assert.equal(store.meridiansDot({ level: 0, circle: 9,
    systemOpen: false, balanceFor: rich }), 0);
  assert.equal(store.meridiansDot({ level: 0, circle: 4,
    systemOpen: true, balanceFor: rich }), 0); // 需 5 转
  assert.equal(store.meridiansDot({ level: 0, circle: 5,
    systemOpen: true, balanceFor: () => 1 }), 0); // 需 2 内功丹
  assert.equal(store.meridiansDot({ level: 100, circle: 9,
    systemOpen: true, balanceFor: rich }), 0);
  assert.equal(store.meridiansDot({ level: 0, circle: 5,
    systemOpen: true, balanceFor: rich }), 1);
  // 余额/开放未知 -> null 不冒充
  assert.equal(store.meridiansDot({ level: 0, circle: 5,
    systemOpen: true }), null);
  assert.equal(store.meridiansDot({ level: 0, circle: 5,
    balanceFor: rich }), null);
  assert.equal(store.meridiansRedById(1015, { level: 0,
    circle: 5, systemOpen: true, balanceFor: rich }), 1);
  assert.equal(store.meridiansRedById(999, { level: 0,
    circle: 5, systemOpen: true, balanceFor: rich }), 0);
  // 转生红点: 等级/开服/余额/满转
  assert.equal(store.circleDot({ circle: 0, level: 49,
    sectionOpenDay: 9, balanceFor: rich }), 0);
  assert.equal(store.circleDot({ circle: 0, level: 50,
    sectionOpenDay: 9, balanceFor: rich }), 1);
  assert.equal(store.circleDot({ circle: 0, level: 50,
    sectionOpenDay: 9, balanceFor: () => 0 }), 0);
  assert.equal(store.circleDot({ circle: 2, level: 99,
    sectionOpenDay: 9, balanceFor: rich }), 0); // 无 3 转行
  assert.equal(store.circleDot({ circle: 0, level: 50,
    balanceFor: rich }), null); // 开服天数未知
});

test("codec 转生/经脉发送包布局 (三空载荷+11/3 type)", () => {
  for (const [encode, msg] of [[encodeExchangeListRequest, 1],
                               [encodeCircleUp, 2],
                               [encodeMeridiansUp, 4]]) {
    const d = decodeClientPacket(encode(0x1234, 7));
    assert.deepEqual([d.sys, d.msg, d.payload.remaining],
      [11, msg, 0]);
  }
  const d = decodeClientPacket(encodeExchangeCircle(0x1234, 7, 2));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(),
                    d.payload.remaining], [11, 3, 2, 0]);
});

test("会话转生/经脉 API 发包+11/3 pending+校验+11/2 补发 26/45", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestExchangeList(), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setCircleTables(makeTables());
  ses.requestExchangeList();
  ses.requestCircleUp();
  ses.exchangeCircle(1);
  ses.requestMeridiansUp();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b); return [d.sys, d.msg];
  }), [[11, 1], [11, 2], [11, 3], [11, 4]]);
  assert.equal(ses.circle.pendingExchangeType, 1);
  assert.throws(() => ses.exchangeCircle(128), RangeError);
  assert.throws(() => ses.exchangeCircle(-1), RangeError);
  assert.throws(() => ses.exchangeCircle(1.5), RangeError);
  // 11/3 回包经会话派发扣 pending 行
  ses.handleFrame(new Writer().u16(0x1234).u8(11).u8(3)
    .i8(0).bytes());
  assert.equal(events.at(-1).type, "circle-exchange-result");
  assert.equal(ses.circle.exchangeEntry(1).useTimes, 49);
  // 11/2 result=1 自动补发 26/45 (sys26 已接入)
  const before = sent.length;
  ses.handleFrame(new Writer().u16(0x1234).u8(11).u8(2)
    .i8(1).bytes());
  assert.equal(events.at(-1).autoRequestGlobal45, true);
  assert.equal(sent.length, before + 1);
  const resent = decodeClientPacket(sent.at(-1));
  assert.deepEqual([resent.sys, resent.msg], [26, 45]);
});

test("config_tables 转生/经脉四表视图+消耗名解析", () => {
  const tables = makeTables();
  assert.deepEqual(tables.exchangeConfRows().map((r) => r.type),
    [1, 2, 3]);
  const v1 = tables.exchangeView(1);
  assert.deepEqual([v1.costKind, v1.itemId, v1.costName, v1.cost],
    ["item", 259, "转生丹", 1]);
  const v2 = tables.exchangeView(2);
  assert.deepEqual([v2.costKind, v2.costName, v2.cost],
    ["exp", "经验值", 200000]);
  const v3 = tables.exchangeView(3);
  assert.deepEqual([v3.costKind, v3.costName, v3.cost],
    ["recycle", "回收积分", 30]);
  assert.equal(tables.exchangeView(99), null);
  assert.equal(tables.meridiansLimit(), 100);
  const mv = tables.meridiansView(9);
  assert.deepEqual([mv.breakthrough, mv.isMax, mv.next.level,
                    mv.next.circle, mv.next.cost[0].name,
                    mv.next.cost[0].count],
    [true, false, 10, 6, "内功丹", 12]);
  assert.equal(tables.meridiansView(100).isMax, true);
  assert.equal(tables.meridiansView(100).next, null);
  assert.equal(tables.meridiansView(null).cur, null);
  const cv = tables.circleView(0);
  assert.deepEqual([cv.isMax, cv.next.level, cv.next.levellimit,
                    cv.next.costlevel],
    [false, 1, 50, 2]);
  // item2=[] 空项过滤, item1 绑定金币/item3 物品名解析
  assert.deepEqual(cv.next.items.map((i) => [i.slot, i.name]),
    [["item1", "绑定金币"], ["item3", "曜石[二转]"]]);
  assert.equal(tables.circleView(2).isMax, true);
  assert.equal(tables.circleMaxLevel(), 2);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.exchangeConfRows(), []);
  assert.equal(bare.meridiansLimit(), null);
  assert.equal(bare.meridiansView(0).next, null);
  assert.equal(bare.circleView(0).isMax, true);
});

test("转生/经脉面板行文案+红点+未加载态", () => {
  const tables = makeTables();
  const store = new CircleStore();
  store.setConfProviders(confOf(tables));
  const empty = circlePanelStateFor({
    circle: store, tables, open: true });
  assert.equal(empty.loaded, false);
  assert.match(empty.summaryText, /转生未加载/);
  assert.match(empty.summaryText, /兑换次数未拉取/);
  store.apply(11, 1, readerOf(
    new Writer().i8(2).i8(1).i8(20).i8(2).i8(5)));
  const panel = circlePanelStateFor({
    circle: store, tables, open: true,
    circleLv: 0, level: 50, meridiansLv: 9,
    sectionOpenDay: 9, systemOpen: true,
    exp: 100000, recycleIntegral: 30,
    itemCountFor: (id) => (id === 259 ? 3 : 0),
    balanceFor: () => 999999,
  });
  assert.deepEqual(panel.rows.map((r) => r.display), [
    "兑换1 得100修为 耗1转生丹 (有3) 剩余30/50",
    "兑换2 得30修为 耗200000经验值 (有100000) 剩余0/5 不足",
    "兑换3 得10修为 耗30回收积分 (有30) 剩余1/1",
  ]);
  assert.equal(panel.circleReady, 1);
  assert.match(panel.circleText, /0转 -> 1转 需50级 降2级/);
  assert.equal(panel.meridiansDot, 0); // 0 转 < 下一级需 6 转
  assert.match(panel.meridiansText,
    /经脉9级 可突破 -> 10级 需6转 12内功丹/);
  assert.equal(panel.meridiansLevelSource, "prop");
  // 属性未到退 11/4 下发值并标注来源
  store.apply(11, 4, readerOf(new Writer().i8(1).i8(10)));
  const fallback = circlePanelStateFor({
    circle: store, tables, open: true });
  assert.deepEqual([fallback.meridiansLevel,
                    fallback.meridiansLevelSource], [10, "11/4"]);
});

test("两份 fixture 均无 sys11 真实帧 (合成验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  assert.equal(zero.fixtureA.filter((f) => f.sys === 11).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames.filter((f) => f.sys === 11).length, 0);
});
