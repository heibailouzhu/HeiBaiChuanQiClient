// 祝福 sys18: 合成包验证 (布局核旧 BlessMgr/
// BlessView/OtherPlayerBlessView/RoleData.
// setBless/getStarLev)。零区两份 fixture 均无
// sys18 真实帧, 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket, encodeBless }
  from "../src/codec.mjs";
import { BlessStore, BLESS_ITEM_ID, blessStarLevel,
         blessLevelByNeed } from "../src/bless.mjs";
import { blessPanelStateFor } from "../src/bless_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实两表结构 (数值取真实量级, 非本体):
// BlessConfig level0-20 节选关键行 + 满星行
const makeTables = () => new ConfigTables({
  StdItems: {
    269: { id: 269, name: "祝福油", icon: 13003 },
  },
  BlessConfig: {
    0: { level: 0, needBlessValue: 0, blessdown: 0,
         attrs: [{ type: 45, value: 0 }] },
    1: { level: 1, needBlessValue: 8, blessdown: 0,
         attrs: [{ type: 45, value: 1 }] },
    5: { level: 5, needBlessValue: 298, blessdown: 45,
         attrs: [{ type: 45, value: 5 }] },
    6: { level: 6, needBlessValue: 458, blessdown: 65,
         attrs: [{ type: 45, value: 6 }] },
    20: { level: 20, needBlessValue: 8888, blessdown: 1088,
          attrs: [{ type: 45, value: 20 }] },
  },
  BlesseConstConfig: {
    blessone: 1, blessten: 10, itemid: 269, openlv: 0,
  },
});
const confOf = (tables) => ({
  blessRows: () => tables.blessConfRows(),
  blessConst: () => tables.blessConstConfig(),
});

test("18/1 回包 i32 透出计数 (旧丢弃无命名)", () => {
  const store = new BlessStore();
  let ev = store.apply(18, 1, readerOf(new Writer().i32(123)));
  assert.deepEqual([ev.type, ev.result, ev.resultCount,
                    ev.remaining],
    ["bless-result", 123, 1, 0]);
  ev = store.apply(18, 1, readerOf(new Writer().i32(-1)));
  assert.deepEqual([ev.result, ev.resultCount], [-1, 2]);
  assert.equal(store.lastResult, -1);
  // 尾随字节透出 remaining 不吞
  ev = store.apply(18, 1,
    readerOf(new Writer().i32(0).i8(9)));
  assert.equal(ev.remaining, 1);
  assert.equal(store.apply(18, 2, readerOf(new Writer())), null);
  assert.equal(store.apply(11, 1, readerOf(new Writer())), null);
  store.clear();
  assert.deepEqual([store.lastResult, store.resultCount],
    [null, 0]);
});

test("星级派生 getStarLev 区间/满星/负值满星怪癖", () => {
  const rows = makeTables().blessConfRows();
  assert.equal(blessStarLevel(rows, 0), 0);
  assert.equal(blessStarLevel(rows, 7), 0);
  assert.equal(blessStarLevel(rows, 8), 1);
  assert.equal(blessStarLevel(rows, 457), 5);
  assert.equal(blessStarLevel(rows, 458), 6);
  assert.equal(blessStarLevel(rows, 8888), 20); // 满星落底
  assert.equal(blessStarLevel(rows, 99999), 20);
  assert.equal(blessStarLevel(rows, -1), 20); // 负值满星怪癖
  assert.equal(blessStarLevel([], 100), null); // 旧抛错本层 null
  assert.equal(blessStarLevel(rows, null), null);
  // 红点等级循环与星级不同: 负值/首行不满足为 0
  assert.equal(blessLevelByNeed(rows, -1), 0);
  assert.equal(blessLevelByNeed(rows, 457), 5);
  assert.equal(blessLevelByNeed(rows, 8888), 20);
  assert.equal(blessLevelByNeed([], 100), 0); // 旧空表 i=0
  assert.equal(blessLevelByNeed(rows, null), null);
});

test("进度/星级图标派生同旧 refreshData", () => {
  const store = new BlessStore();
  store.setConfProviders(confOf(makeTables()));
  // 5 星区间 298-458, 值 378 -> floor(100*80/160)=50
  let p = store.progress(378);
  assert.deepEqual([p.level, p.progressPct, p.isMax,
                    p.next.needBlessValue],
    [5, 50, false, 458]);
  p = store.progress(8888);
  assert.deepEqual([p.level, p.progressPct, p.isMax, p.next],
    [20, 100, true, null]);
  p = store.progress(null);
  assert.deepEqual([p.level, p.progressPct], [null, null]);
  const bare = new BlessStore();
  assert.equal(bare.progress(100).level, null);
  assert.deepEqual(store.starIcons(0), { kind: "star", lit: 0 });
  assert.deepEqual(store.starIcons(5), { kind: "star", lit: 5 });
  assert.deepEqual(store.starIcons(15), { kind: "moon", lit: 5 });
  assert.deepEqual(store.starIcons(20), { kind: "moon", lit: 10 });
  assert.deepEqual(store.starIcons(21), { kind: "sun", lit: 1 });
  assert.equal(store.starIcons(null), null);
});

test("红点 isCanBless/isCanBless2/getRedById+自动资格", () => {
  const store = new BlessStore();
  store.setConfProviders(confOf(makeTables()));
  // 等级<=5 需 1 油, >5 需 5 油 (硬编码)
  assert.equal(store.canBless({ blessValue: 298,
    itemCount: 1 }), 1);
  assert.equal(store.canBless({ blessValue: 458,
    itemCount: 4 }), 0);
  assert.equal(store.canBless({ blessValue: 458,
    itemCount: 5 }), 1);
  assert.equal(store.needItemCount(458), 5);
  assert.equal(store.needItemCount(null), null);
  // 未注入透出 null 不冒充
  assert.equal(store.canBless({ blessValue: 0 }), null);
  assert.equal(store.canBless({ itemCount: 9 }), null);
  // isCanAuto: VIP>3 或转生>5
  assert.equal(store.canAuto({ vipLevel: 4, circle: 0 }), true);
  assert.equal(store.canAuto({ vipLevel: 3, circle: 6 }), true);
  assert.equal(store.canAuto({ vipLevel: 3, circle: 5 }), false);
  assert.equal(store.canAuto({ circle: 6 }), true);
  assert.equal(store.canAuto({ circle: 5 }), null); // VIP 未知
  assert.equal(store.canAuto({}), null);
  assert.equal(store.canBless2({ blessValue: 0, itemCount: 1,
    vipLevel: 4, circle: 0 }), 1);
  assert.equal(store.canBless2({ blessValue: 0, itemCount: 1,
    vipLevel: 0, circle: 0 }), 0);
  assert.equal(store.canBless2({ blessValue: 0, itemCount: 1,
    circle: 0 }), null);
  assert.equal(store.redById(BLESS_ITEM_ID,
    { blessValue: 0, itemCount: 1 }), 1);
  assert.equal(store.redById(999,
    { blessValue: 0, itemCount: 1 }), 0);
});

test("codec 祝福发送包布局 (18/1 value:i8 旧恒 1)", () => {
  const d = decodeClientPacket(encodeBless(0x1234, 7));
  assert.deepEqual([d.sys, d.msg, d.payload.i8(),
                    d.payload.remaining], [18, 1, 1, 0]);
  const d10 = decodeClientPacket(encodeBless(0x1234, 7, 10));
  assert.equal(d10.payload.i8(), 10);
});

test("会话祝福 API 发包+校验+18/1 派发", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestBless(), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setBlessTables(makeTables());
  ses.requestBless();
  ses.requestBless(10);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload.i8()];
  }), [[18, 1, 1], [18, 1, 10]]);
  assert.throws(() => ses.requestBless(0), RangeError);
  assert.throws(() => ses.requestBless(128), RangeError);
  assert.throws(() => ses.requestBless(-1), RangeError);
  assert.throws(() => ses.requestBless(1.5), RangeError);
  // 18/1 回包经会话派发透出
  ses.handleFrame(new Writer().u16(0x1234).u8(18).u8(1)
    .i32(42).bytes());
  assert.deepEqual([events.at(-1).type, events.at(-1).result],
    ["bless-result", 42]);
  assert.equal(ses.bless.resultCount, 1);
  // 配置注入后 Store 派生可用
  assert.equal(ses.bless.starLevel(458), 6);
  assert.equal(ses.bless.constConfig().itemid, 269);
});

test("config_tables 祝福两表视图+消耗名解析", () => {
  const tables = makeTables();
  assert.deepEqual(tables.blessConfRows().map((r) => r.level),
    [0, 1, 5, 6, 20]);
  assert.equal(tables.blessMaxLevel(), 20);
  assert.deepEqual(tables.blessConstConfig(),
    { blessone: 1, blessten: 10, itemid: 269, openlv: 0 });
  const v = tables.blessView(378);
  assert.deepEqual([v.level, v.progressPct, v.isMax,
                    v.cur.needBlessValue, v.next.level,
                    v.cost.name, v.cost.blessone,
                    v.cost.blessten],
    [5, 50, false, 298, 6, "祝福油", 1, 10]);
  const max = tables.blessView(8888);
  assert.deepEqual([max.level, max.isMax, max.progressPct,
                    max.next], [20, true, 100, null]);
  const unloaded = tables.blessView(null);
  assert.deepEqual([unloaded.level, unloaded.cur,
                    unloaded.cost.name], [null, null, "祝福油"]);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.blessConfRows(), []);
  assert.equal(bare.blessMaxLevel(), null);
  assert.equal(bare.blessView(100).level, null);
  assert.equal(bare.blessView(100).cost.name, null);
});

test("祝福面板行文案+选中详情+红点+未加载态", () => {
  const tables = makeTables();
  const store = new BlessStore();
  store.setConfProviders(confOf(tables));
  const empty = blessPanelStateFor({
    bless: store, tables, open: true });
  assert.match(empty.summaryText, /祝福值未加载/);
  assert.equal(empty.canBless, null);
  const panel = blessPanelStateFor({
    bless: store, tables, open: true,
    blessValue: 378, itemCount: 3, circle: 6,
  });
  assert.equal(panel.level, 5);
  assert.match(panel.blessText, /5星 祝福值378\/458 进度50%/);
  assert.match(panel.costText, /耗1祝福油 \(有3\)/);
  assert.equal(panel.canBless, 1);
  assert.equal(panel.canAuto, true); // 6 转
  assert.equal(panel.canBless2, 1);
  assert.deepEqual(panel.rows.map((r) => r.display), [
    "0星 需祝福值0",
    "1星 需祝福值8",
    "5星 需祝福值298 掉45点 当前",
    "6星 需祝福值458 掉65点",
    "20星 需祝福值8888 掉1088点",
  ]);
  // 默认选中当前星, 详情含下一星对照
  assert.equal(panel.selectedLevel, 5);
  assert.match(panel.detailText,
    /5星 需祝福值298 失败掉45点 属性 type45=5 -> 6星/);
  const sel = blessPanelStateFor({
    bless: store, tables, open: true,
    blessValue: 378, itemCount: 0, selectedLevel: 20,
    otherValue: 8,
  });
  assert.match(sel.detailText, /20星 .* 已满星/);
  assert.equal(sel.canBless, 0);
  assert.equal(sel.otherText, "他人祝福值8 1星");
  // 负祝福值满星怪癖标注
  const neg = blessPanelStateFor({
    bless: store, tables, open: true, blessValue: -5 });
  assert.equal(neg.level, 20);
  assert.match(neg.blessText, /负值满星\(旧怪癖\)/);
});

test("两份 fixture 均无 sys18 真实帧 (合成验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  assert.equal(zero.fixtureA.filter((f) => f.sys === 18).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames.filter((f) => f.sys === 18).length, 0);
});
