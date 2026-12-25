// 副本 sys20: 合成包验证 (布局核旧
// FuBenMgr/FuBenView/GameMapInfo/
// FightResultWin/发送调用点)。
// 零区两份 fixture 均无 sys20 真实帧,
// 本门为合成验证, 真实字节待楼主批准
// 零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeFuben1, encodeFubenExit,
         encodeFubenWin }
  from "../src/codec.mjs";
import { FubenStore } from "../src/fuben.mjs";
import { fubenPanelStateFor }
  from "../src/fuben_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实 StaticFubens/
// FubenType*Conf 结构 (量级取真实,
// 非本体): type1/type2/type4/孤行
const makeTables = () => new ConfigTables({
  StaticFubens: {
    0: { fbid: 0, fbname: "主场景",
         fbConfType: 0, destoryTime: -1,
         reliveConfId: 1 },
    1: { fbid: 1, fbname: "石墓烧猪",
         fbConfType: 1, destoryTime: 5,
         reliveConfId: 1, enterType: 0,
         scenes: [155], onHook: 1,
         delayOnHook: 1 },
    4: { fbid: 4, fbname: "独闯天涯",
         fbConfType: 4, destoryTime: 30,
         reliveConfId: 5, enterType: 2,
         scenes: [168, 169], defSceneID: 168 },
    6: { fbid: 6, fbname: "夜战沃玛三",
         fbConfType: 2, destoryTime: 3600,
         reliveConfId: 2, enterType: 2,
         scenes: [166], warType: 1 },
    22: { fbid: 22, fbname: "跨服领主",
          fbConfType: 2, destoryTime: -1,
          reliveConfId: 2, enterType: 2,
          scenes: [316], onHook: 1,
          delayOnHook: 1 },
  },
  FubenType1Conf: {
    1: { fbId: 1,
         fbRefresh: [{ x: 1, y: 2,
                       entityid: 45 }],
         fbEnterLimit: [{ type: 1,
                          param1: 10 }] },
  },
  FubenType2Conf: {
    6: { fbId: 6, fbRefresh: [],
         fbEnterLimit: [{ type: 2,
                          param1: 30 }] },
    22: { fbId: 22, fbRefresh: [],
          fbEnterLimit: [] },
  },
  FubenType3Conf: {
    22: { fbId: 22 }, // 真实孤行同此
  },
});
const mkStore = (nowRef = { t: 100000 }) => {
  const store = new FubenStore(
    { now: () => nowRef.t });
  const tables = makeTables();
  store.setConfProviders({
    staticFubenRow: (fbid) =>
      tables.staticFubenRow(fbid),
    staticFubenRows: () =>
      tables.staticFubenRows(),
    fubenView: (fbid) =>
      tables.fubenView(fbid),
  });
  return store;
};

test("20/4 剩余秒数转截止时刻+倒计时floor", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  store.setFubenID(1);
  const ev = store.apply(20, 4,
    readerOf(new Writer().i32(90)));
  assert.deepEqual([ev.type, ev.seconds,
                    ev.timeRemaining,
                    ev.remaining],
    ["fuben-time", 90, 190000, 0]);
  assert.equal(store.timeLoaded, true);
  nowRef.t = 100500;
  assert.deepEqual(store.countdown(),
    { visible: true, remainingMs: 89500,
      remainingSec: 89 }); // floor
  nowRef.t = 190000; // e=0 不显 (旧 e>0)
  assert.equal(store.countdown().visible,
               false);
  nowRef.t = 200000;
  assert.equal(store.countdown().visible,
               false);
});

test("20/4 负数照设过去时刻/fubenID0不显/尾随透出", () => {
  const nowRef = { t: 50000 };
  const store = mkStore(nowRef);
  store.setFubenID(0); // 主场景
  const ev = store.apply(20, 4,
    readerOf(new Writer().i32(-5).u8(0xee)));
  assert.equal(ev.timeRemaining, 45000);
  assert.equal(ev.remaining, 1); // 旧不读尾随
  assert.equal(store.countdown().visible,
               false);
  // 副本内但剩余为负亦不显
  store.setFubenID(1);
  store.apply(20, 4,
    readerOf(new Writer().i32(0)));
  assert.equal(store.countdown().visible,
               false);
});

test("20/5 波次三i8有符号溢出照实透出", () => {
  const store = mkStore();
  store.setFubenID(1);
  const ev = store.apply(20, 5,
    readerOf(new Writer()
      .i8(3).i8(10).i8(25)));
  assert.deepEqual([ev.type, ev.curWave,
                    ev.allWave,
                    ev.surplusMonNum,
                    ev.remaining],
    ["fuben-wave", 3, 10, 25, 0]);
  assert.deepEqual(store.wave,
    { curWave: 3, allWave: 10,
      surplusMonNum: 25 });
  // readByte 有符号: 200 溢出为 -56
  const ev2 = store.apply(20, 5,
    readerOf(new Writer()
      .u8(3).u8(10).u8(200)));
  assert.equal(ev2.surplusMonNum, -56);
  assert.equal(store.waveLoaded, true);
});

test("setFubenID变化清timeRemaining不清波次", () => {
  const store = mkStore();
  assert.equal(store.fubenID, null); // 旧未初始化
  assert.equal(store.setFubenID(1), true);
  store.apply(20, 4,
    readerOf(new Writer().i32(60)));
  store.apply(20, 5,
    readerOf(new Writer().i8(2).i8(5).i8(9)));
  assert.equal(store.setFubenID(1), false);
  assert.notEqual(store.timeRemaining, 0);
  assert.equal(store.setFubenID(0), true);
  assert.equal(store.timeRemaining, 0);
  // 离开副本波次残留怪癖
  assert.deepEqual(store.wave,
    { curWave: 2, allWave: 5,
      surplusMonNum: 9 });
  assert.equal(store.inFuben, false);
});

test("aaCamp/onHookInfo 配置判定与未注入透出", () => {
  const bare = new FubenStore();
  bare.setFubenID(6);
  assert.equal(bare.aaCamp(), null);
  assert.equal(bare.onHookInfo(), null);
  const store = mkStore();
  store.setFubenID(6); // warType=1
  assert.equal(store.aaCamp(), true);
  assert.deepEqual(store.onHookInfo(),
    { hasRow: true, onHook: false,
      delayOnHook: null });
  store.setFubenID(1); // onHook+delayOnHook
  assert.equal(store.aaCamp(), false);
  assert.deepEqual(store.onHookInfo(),
    { hasRow: true, onHook: true,
      delayOnHook: 1 });
  store.setFubenID(99); // 无配置行
  assert.equal(store.aaCamp(), false);
  assert.deepEqual(store.onHookInfo(),
    { hasRow: false, onHook: false,
      delayOnHook: null });
});

test("未注册msg/异sys返回null不解码", () => {
  const store = mkStore();
  assert.equal(store.apply(20, 1,
    readerOf(new Writer())), null);
  assert.equal(store.apply(20, 6,
    readerOf(new Writer())), null);
  assert.equal(store.apply(25, 4,
    readerOf(new Writer())), null);
});

test("codec 发送20/1/2/3 各i32 fubenId", () => {
  for (const [enc, msg] of
       [[encodeFuben1, 1],
        [encodeFubenExit, 2],
        [encodeFubenWin, 3]]) {
    const d = decodeClientPacket(
      enc(0x1234, 7, 22));
    assert.deepEqual([d.sys, d.msg,
                      d.payload.i32(),
                      d.payload.remaining],
      [20, msg, 22, 0]);
  }
});

test("会话API校验/派发/切图fubenID接线", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e),
    now: () => 100000 });
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setFubenTables(makeTables());
  // 未进图 exitFuben 缺省 id 报错
  assert.throws(() => ses.exitFuben(),
                RangeError);
  // 0/13 切图进副本 fubenID=1
  ses.activity.currentActId = 99;
  const mapFrame = (fubenID) =>
    new Writer().u16(0x1234).u8(0).u8(13)
      .string("石墓").string("D711")
      .i16(101).i16(fubenID).i16(10).i16(20)
      .u32(0).u32(0).i32(0).i32(0).i32(0)
      .bytes();
  ses.handleFrame(mapFrame(1));
  assert.equal(ses.fuben.fubenID, 1);
  assert.equal(ses.activity.currentActId, 0);
  // 同 fubenID 再切图不清 currentActId
  ses.activity.currentActId = 55;
  ses.handleFrame(mapFrame(1));
  assert.equal(ses.activity.currentActId, 55);
  // 20/4 + 20/5 派发进 fuben store
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(20).u8(4).i32(120).bytes());
  assert.deepEqual([events.at(-1).type,
                    ses.fuben.timeRemaining],
    ["fuben-time", 220000]);
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(20).u8(5).i8(1).i8(3).i8(7).bytes());
  assert.equal(events.at(-1).type,
               "fuben-wave");
  // 发送: 20/1 选中 / 20/3+20/2 缺省当前
  ses.requestFuben1(22);
  ses.requestFubenWin();
  ses.exitFuben();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg, d.payload.i32()];
  }), [[20, 1, 22], [20, 3, 1], [20, 2, 1]]);
  assert.throws(() => ses.exitFuben(1.5),
                RangeError);
  assert.throws(() => ses.requestFuben1("1"),
                RangeError);
  assert.throws(
    () => ses.requestFubenWin(2147483648),
    RangeError);
  // 切回主场景清 timeRemaining 波次残留
  ses.handleFrame(mapFrame(0));
  assert.equal(ses.fuben.timeRemaining, 0);
  assert.equal(ses.fuben.wave.curWave, 1);
  // 未注册 msg 计数忽略不崩
  const before = ses.store.unknownCount;
  ses.handleFrame(new Writer().u16(0x1234)
    .u8(20).u8(9).bytes());
  assert.equal(ses.store.unknownCount,
               before + 1);
});

test("config_tables 副本四表视图", () => {
  const tables = makeTables();
  assert.deepEqual(
    tables.staticFubenRows()
      .map((r) => r.fbid),
    [0, 1, 4, 6, 22]);
  const v1 = tables.fubenView(1);
  assert.equal(v1.fbname, "石墓烧猪");
  assert.equal(v1.typeConf.fbId, 1);
  assert.equal(
    v1.typeConf.fbEnterLimit[0].param1, 10);
  // fbConfType4 无类型表
  assert.equal(tables.fubenView(4).typeConf,
               null);
  // fbId22 取 type2 表非 Type3 孤行
  assert.equal(
    tables.fubenView(22).typeConf.fbId, 22);
  assert.deepEqual(
    tables.fubenTypeRow(3, 22), { fbId: 22 });
  assert.equal(tables.fubenView(99), null);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.staticFubenRows(), []);
  assert.equal(bare.fubenView(1), null);
});

test("副本面板汇总行详情选中与波次残留", () => {
  const nowRef = { t: 100000 };
  const tables = makeTables();
  const store = mkStore(nowRef);
  const empty = fubenPanelStateFor({
    fuben: store, tables, open: true,
    nowMs: nowRef.t });
  assert.match(empty.summaryText, /未进图/);
  assert.equal(empty.rows.length, 5);
  assert.match(empty.rows[1].display,
    /1 石墓烧猪 type1 挂机/);
  store.setFubenID(6);
  store.apply(20, 4,
    readerOf(new Writer().i32(3661)));
  store.apply(20, 5,
    readerOf(new Writer().i8(2).i8(4).i8(13)));
  const panel = fubenPanelStateFor({
    fuben: store, tables, open: true,
    nowMs: nowRef.t });
  assert.match(panel.summaryText,
    /副本6 夜战沃玛三 剩余3661秒 波次2\/4 剩余怪13 阵营战/);
  assert.equal(panel.selected.fbid, 6);
  assert.match(panel.detailText,
    /destoryTime3600.*类型表fbId6/);
  const sel = fubenPanelStateFor({
    fuben: store, tables, open: true,
    selectedFbid: 4, nowMs: nowRef.t });
  assert.match(sel.detailText, /无类型表/);
  // 离开副本: 主场景 + 波次残留标注
  store.setFubenID(0);
  const out = fubenPanelStateFor({
    fuben: store, tables, open: true,
    nowMs: nowRef.t });
  assert.match(out.summaryText,
    /主场景 fubenID0 波次2\/4 剩余怪13\(离开副本波次残留同旧\)/);
  // 配置未注入
  const bare = fubenPanelStateFor({
    fuben: new FubenStore(), open: true });
  assert.equal(bare.loaded, false);
  assert.match(bare.detailText, /未加载/);
});

test("fixture 两份均无 sys20 真实帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json",
    import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 20).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 20).length, 0);
});
