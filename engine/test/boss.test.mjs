// Boss sys49: 合成包验证 + 49/4 真实帧
// (布局核旧 UyfaJ/BossData/BossView/
// MagicBossView/PersonalBossView/
// DimensionBossView)。零区 fixture 有真实
// 49/4 一帧, 其余消息无真实帧为合成验证,
// 真实字节待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         decodeServerPacket, encodeBossListRequest,
         encodeBossGoto } from "../src/codec.mjs";
import { BossStore, formatMiniDateTime,
         dedupeBossRows } from "../src/boss.mjs";
import { bossPanelStateFor } from "../src/boss_panel.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实五表结构 (数值取真实量级,
// 非本体): mold1/2/5/6/7 各一行
const makeTables = () => new ConfigTables({
  StdItems: {
    463: { id: 463, name: "禁地卷轴", icon: 13000 },
    957: { id: 957, name: "测试掉落", icon: 1 },
  },
  BossConfig: {
    1: { Serial: 1, mold: 1, entityid: 200, endmap: 50,
         describe: "神装Boss说明", delivery: 1,
         levellimit: 45, berebornlimit: 2, openday: 3,
         dropId: [{ type: 0, id: 957, count: 0 }],
         consume: [{ type: 0, id: 463, count: 1 }],
         showascription: [{ type: 0, id: 957, count: 1 }],
         showbrave: [], showpartake: [] },
    2: { Serial: 2, mold: 2, entityid: 93, endmap: 27,
         describe: "祖玛教主之家", delivery: 1, vip: 2,
         showwindow: 1, showlimit: { zslv: 2 },
         dropId: [{ type: 0, id: 957, count: 0 }],
         consume: [] },
    3: { Serial: 3, mold: 2, entityid: 93, endmap: 108,
         describe: "同entityid去重行", delivery: 1,
         dropId: [], consume: [] },
    27: { Serial: 27, mold: 5, entityid: 154, endmap: 153,
          monsterName: "极品祖玛卫士", delivery: 1,
          levellimit: 36, openday: 3,
          dropId: [], consume: [{ type: 0, id: 463, count: 1 }] },
    31: { Serial: 31, mold: 7, entityid: 386, endmap: 60,
          delivery: 1, showwindow: 1,
          timeslot: [{ StartTime: 37800, EndTime: 39000 },
                     { StartTime: 52200, EndTime: 53400 }],
          dropId: [], consume: [] },
    38: { Serial: 38, mold: 6, entityid: 191, endmap: 187,
          describe: "个人Boss", delivery: 1,
          levellimit: 70, openday: 31,
          dropId: [], consume: [],
          firstprize: [{ type: 0, id: 463, count: 10 }] },
  },
  ShenZhuangBossConfig: { number: 10000, level: 1,
                          pidlevel: 999 },
  Monster: {
    93: { entityid: 93, name: "祖玛教主", modelid: 30093,
          propid: 93 },
    154: { entityid: 154, name: "极品祖玛卫士",
           modelid: 30154, propid: 154 },
    191: { entityid: 191, name: "沃玛教主", modelid: 30191,
           propid: 191 },
    200: { entityid: 200, name: "神装怪", modelid: 30200,
           propid: 200 },
    386: { entityid: 386, name: "次元怪", modelid: 30386,
           propid: 386 },
  },
  Scenes: {
    27: { sceneid: 27, scencename: "祖玛教主之家" },
    50: { sceneid: 50, scencename: "神装地图" },
    60: { sceneid: 60, scencename: "次元地图" },
    108: { sceneid: 108, scencename: "石墓七层" },
    153: { sceneid: 153, scencename: "祖玛禁地" },
    187: { sceneid: 187, scencename: "沃玛寺庙" },
  },
  Props: {
    93: { id: 93, nMaxHpAdd: 500000 },
    154: { id: 154, nMaxHpAdd: 800000 },
    191: { id: 191, nMaxHpAdd: 300000 },
    200: { id: 200, nMaxHpAdd: 900000 },
    386: { id: 386, nMaxHpAdd: 1000000 },
  },
});
const confOf = (tables) => ({
  bossRow: (serial) => tables.bossRow(serial),
  bossRows: () => tables.bossConfRows(),
  shenZhuang: () => tables.shenZhuangConfig(),
});
const mkStore = (opts) => {
  const store = new BossStore(opts);
  store.setConfProviders(confOf(makeTables()));
  return store;
};
// 49/1 合成包: rows = [serial,refreshRaw,
// deliveryTime,hpMaxCount,hpCurrent]
const listPacket = (rows) => {
  const w = new Writer().i32(rows.length);
  for (const r of rows)
    w.i32(r[0]).i32(r[1]).i32(r[2]).i32(r[3]).i32(r[4]);
  return readerOf(w);
};

test("49/1 列表折叠/无配置丢弃/不整表清空残留", () => {
  const store = mkStore();
  let ev = store.apply(49, 1, listPacket([
    [2, 1000, 3, 5000, 4000],
    [999, 1000, 1, 1, 1], // 无配置丢弃
    [38, 2000, 2, 3000, 3000],
  ]));
  assert.deepEqual([ev.type, ev.count, ev.dropped,
                    ev.total, ev.remaining],
    ["boss-list", 3, 1, 2, 0]);
  assert.equal(store.droppedNoConfig, 1);
  const vo = store.bossList[2].bossVo;
  assert.deepEqual([store.bossList[2].mold,
                    vo.deliveryTime, vo.hpMaxCount,
                    vo.hpCurrent], [2, 3, 5000, 4000]);
  assert.equal(vo.refreshTime, formatMiniDateTime(1000));
  // 第二包只下发 serial2: 38 残留不清空
  ev = store.apply(49, 1, listPacket([[2, 3000, 1, 5, 5]]));
  assert.equal(ev.total, 2);
  assert.equal(store.bossList[38].bossVo.deliveryTime, 2);
  assert.equal(store.bossList[2].bossVo.hpCurrent, 5);
  // count 负数旧循环不执行
  ev = store.apply(49, 1, readerOf(new Writer().i32(-1)));
  assert.deepEqual([ev.count, ev.entries.length], [-1, 0]);
  store.clear();
  assert.deepEqual([Object.keys(store.bossList).length,
                    store.droppedNoConfig], [0, 0]);
});

test("formatMiniDateTime 高位掩掉+时区偏移", () => {
  assert.equal(formatMiniDateTime(0, 0), Date.UTC(2010, 0));
  assert.equal(formatMiniDateTime(1000, 0),
    Date.UTC(2010, 0) + 1000000);
  // 高位 bit31 被 0x7fffffff 掩掉
  assert.equal(formatMiniDateTime(-2147483648 + 5, 0),
    Date.UTC(2010, 0) + 5000);
  assert.equal(formatMiniDateTime(0, -480),
    Date.UTC(2010, 0) - 480 * 60000);
});

test("49/2 前往结果 isSuccess 0=成功+actTime", () => {
  const store = mkStore({ now: () => 1700000000000 });
  let ev = store.apply(49, 2,
    readerOf(new Writer().i8(0).u32(1700003600)));
  assert.deepEqual([ev.type, ev.isSuccess, ev.success,
                    ev.actTime, ev.remaining],
    ["boss-goto-result", 0, true, 3600, 0]);
  assert.equal(store.isSuccess, 0);
  ev = store.apply(49, 2,
    readerOf(new Writer().i8(1).u32(1700000000)));
  assert.deepEqual([ev.isSuccess, ev.success, ev.actTime],
    [1, false, 0]);
  assert.equal(store.isSuccess, 1);
});

test("49/3 归属 isBelong1 全字段/0 替换/2 怪癖", () => {
  const store = mkStore();
  let ev = store.apply(49, 3, readerOf(new Writer()
    .i8(7).i32(31).i8(1).u32(12345).i8(1).i8(0)
    .string("甲").string("行会乙").i8(0)
    .i32(1000000).i32(654321).u64(9007199254740993n)));
  assert.equal(ev.type, "boss-belong");
  assert.deepEqual([ev.belong.unknown, ev.belong.nBossid,
                    ev.belong.isBelong, ev.belong.playerId,
                    ev.belong.job, ev.belong.sex,
                    ev.belong.playerName,
                    ev.belong.guildName, ev.belong.isSbk,
                    ev.belong.maxHp, ev.belong.currentHp,
                    ev.belong.recog, ev.remaining],
    [7, 31, 1, 12345, 1, 0, "甲", "行会乙", 0,
     1000000, 654321, 9007199254740993n, 0]);
  // isBelong0: 后续不读, 整体替换旧字段不残留
  ev = store.apply(49, 3,
    readerOf(new Writer().i8(0).i32(2).i8(0)));
  assert.deepEqual([ev.belong.isBelong,
                    ev.belong.playerName, ev.remaining],
    [0, undefined, 0]);
  // isBelong2: 旧不读后续字段 (视图按有归属处理)
  ev = store.apply(49, 3,
    readerOf(new Writer().i8(0).i32(2).i8(2).i32(9)));
  assert.deepEqual([ev.belong.isBelong, ev.remaining],
    [2, 4]);
});

test("49/4 次数 type0/1/其他写dic[0]+真实帧", () => {
  const store = mkStore();
  let ev = store.apply(49, 4,
    readerOf(new Writer().i8(0).i32(5)));
  assert.deepEqual([ev.type, ev.key, ev.bossTimes,
                    ev.levelLimt], ["boss-times", 7, 5, 1]);
  ev = store.apply(49, 4,
    readerOf(new Writer().i8(1).i32(3)));
  assert.deepEqual([ev.key, ev.bossTimes, ev.levelLimt],
    [16, 3, 999]);
  ev = store.apply(49, 4,
    readerOf(new Writer().i8(9).i32(7)));
  assert.deepEqual([ev.key, ev.bossTimes, ev.levelLimt],
    [0, 7, 0]); // 其他 type 写 dic[0] 怪癖
  assert.deepEqual(store.bossTimesDic[7],
    { bossTimes: 5, levelLimt: 1 });
  // 真实帧: 零区 fixture 49/4 type0 bossTimes4638
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const f = zero.fixtureA.find(
    (x) => x.sys === 49 && x.msg === 4);
  assert.ok(f, "fixture 应有真实 49/4");
  const d = decodeServerPacket(
    Buffer.from(f.hex, "hex"), zero.groups.A.salt);
  const store2 = mkStore();
  ev = store2.apply(49, 4, d.payload);
  assert.deepEqual([ev.bossType, ev.key, ev.bossTimes,
                    ev.remaining], [0, 7, 4638, 0]);
});

test("49/6 战斗结果+49/5 未注册返回 null", () => {
  const store = mkStore();
  const ev = store.apply(49, 6, readerOf(new Writer()
    .string("祖玛教主").i8(2)
    .u32(0).u32(957).u32(1)
    .u32(2).u32(1).u32(5000)));
  assert.deepEqual([ev.type, ev.name, ev.list,
                    ev.fightResultCount, ev.remaining],
    ["boss-fight-result", "祖玛教主",
     [{ type: 0, id: 957, count: 1 },
      { type: 2, id: 1, count: 5000 }], 1, 0]);
  assert.equal(store.lastFightResult.name, "祖玛教主");
  // post_49_5 存在但未注册: 照实 null 不解码
  assert.equal(store.apply(49, 5,
    readerOf(new Writer().u32(10))), null);
  assert.equal(store.apply(49, 99, readerOf(new Writer())),
    null);
  assert.equal(store.apply(7, 1, readerOf(new Writer())),
    null);
});

test("页签 getRankTab/listByTab/magic/次元派生", () => {
  const store = mkStore();
  store.apply(49, 1, listPacket([
    [1, 0, 1, 1, 1], [2, 0, 1, 1, 1],
    [38, 0, 2, 1, 1], [31, 0, 1, 1, 1],
  ]));
  // mold6 pidlevel999: 70 级不出页签, 999 级出
  assert.deepEqual(store.rankTabs(70).map((t) => t.mold),
    [1, 2]);
  assert.deepEqual(store.rankTabs(999).map((t) => t.mold),
    [1, 2, 6]);
  assert.deepEqual(store.rankTabs(999).map((t) => t.label),
    ["神装", "boss_tab_classic", "个人"]);
  // level 未知 mold6 gated null 透出
  const tabs = store.rankTabs(null);
  assert.equal(tabs.find((t) => t.mold === 6).gated, null);
  // listByTab 靠 tabBarArr 首条目 mold 反查
  store.rankTabs(999);
  assert.deepEqual(Object.keys(store.listByTab(1)), ["2"]);
  assert.deepEqual(store.listByTab(99), {});
  assert.deepEqual(Object.keys(store.listByMold(7)), ["31"]);
  assert.equal(store.dimensionBossInfo().bossVo.serial, 31);
  assert.deepEqual(store.dimensionBossCfgList()
    .map((r) => r.Serial), [31]);
  assert.deepEqual(store.magicBossCfgList(1, 0),
    [{ type: 0, id: 957, count: 1 }]);
  assert.deepEqual(store.magicBossCfgList(1, 2), []);
  assert.deepEqual(store.magicBossCfgList(999, 0), []);
});

test("红点 isShowRed 返回2+次元时段含端点", () => {
  const store = mkStore();
  store.apply(49, 1, listPacket([[38, 0, 2, 1, 1]]));
  assert.equal(store.isShowRed(999), 2); // 不是 1
  assert.equal(store.isShowRed(70), 0); // pidlevel999
  assert.equal(store.isShowRed(null), null);
  const store2 = mkStore();
  store2.apply(49, 1, listPacket([[38, 0, 0, 1, 1]]));
  assert.equal(store2.isShowRed(999), 0); // deliveryTime0
  // 次元时段 37800-39000 秒-of-day 含端点
  const at = (sec) => {
    const d = new Date(2026, 0, 1, 0, 0, 0);
    return d.getTime() + sec * 1000;
  };
  assert.equal(store.redDimensionBoss(at(37799)), 0);
  assert.equal(store.redDimensionBoss(at(37800)), 1);
  assert.equal(store.redDimensionBoss(at(39000)), 1);
  assert.equal(store.redDimensionBoss(at(39001)), 0);
  assert.equal(store.redDimensionBoss(at(52200)), 1);
});

test("getNoRepeat 去重保留刷新晚者+mold1互删", () => {
  const rows = dedupeBossRows([
    { serial: 2, entityid: 93, refreshTime: 200 },
    { serial: 3, entityid: 93, refreshTime: 100 },
    { serial: 4, entityid: 101, refreshTime: 300 },
  ]);
  assert.deepEqual(rows.map((r) => r.serial), [2, 4]);
  // 相等删前者保留后者
  assert.deepEqual(dedupeBossRows([
    { serial: 2, entityid: 93, refreshTime: 100 },
    { serial: 3, entityid: 93, refreshTime: 100 },
  ]).map((r) => r.serial), [3]);
  // mold1 无 entityid: null==undefined 全删
  // (旧 mold1 走 MagicBossView 不经此函数)
  assert.deepEqual(dedupeBossRows([
    { serial: 1, refreshTime: 300 },
    { serial: 5, refreshTime: 100 },
    { serial: 6, refreshTime: 200 },
  ]).map((r) => r.serial), []);
});

test("刷新提示 addBoss 队列/showwindow2去重", () => {
  const store = mkStore();
  let r = store.noteBossTip(2); // showwindow1
  assert.deepEqual([r.queued, r.tip.bossId,
                    r.tip.entityid, r.tip.showlimit],
    [true, 2, 93, { zslv: 2 }]);
  r = store.noteBossTip(38); // 无 showwindow
  assert.deepEqual([r.queued, r.reason],
    [false, "no-showwindow"]);
  r = store.noteBossTip(999); // 无配置
  assert.equal(r.queued, false);
  store.isShowTip = false;
  assert.equal(store.noteBossTip(31).reason, "tip-off");
  store.isShowTip = true;
  // showwindow2 已有则跳过 (合成配置注入)
  const store2 = new BossStore();
  store2.setConfProviders({
    bossRow: (id) => ({ Serial: id, mold: 2,
      entityid: id, showwindow: 2 }),
    bossRows: () => [], shenZhuang: () => null,
  });
  assert.equal(store2.noteBossTip(10).queued, true);
  assert.deepEqual(
    [store2.noteBossTip(11).queued,
     store2.noteBossTip(11).reason],
    [false, "showwindow2-exists"]);
});

test("codec Boss 发送包布局 49/1空+49/2双i32", () => {
  let d = decodeClientPacket(encodeBossListRequest(0x1234, 7));
  assert.deepEqual([d.sys, d.msg, d.payload.remaining],
    [49, 1, 0]);
  d = decodeClientPacket(encodeBossGoto(0x1234, 7, 2, 93));
  assert.deepEqual([d.sys, d.msg, d.payload.i32(),
                    d.payload.i32(), d.payload.remaining],
    [49, 2, 2, 93, 0]);
});

test("会话 Boss API 发包+校验+49派发", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.requestBossList(), /state/);
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setBossTables(makeTables());
  ses.requestBossList();
  ses.requestBossGoto(2, 93);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[49, 1], [49, 2]]);
  assert.equal(ses.boss.bossId, 2); // 先写 bossId
  assert.throws(() => ses.requestBossGoto(0, 93), RangeError);
  assert.throws(() => ses.requestBossGoto(2, -1), RangeError);
  assert.throws(() => ses.requestBossGoto(2.5, 93), RangeError);
  ses.handleFrame(new Writer().u16(0x1234).u8(49).u8(4)
    .i8(1).i32(3).bytes());
  assert.deepEqual([events.at(-1).type, events.at(-1).key],
    ["boss-times", 16]);
  assert.equal(ses.boss.bossTimesDic[16].levelLimt, 999);
  // 49/5 未注册计数忽略不崩
  const before = ses.store.unknownCount;
  ses.handleFrame(new Writer().u16(0x1234).u8(49).u8(5)
    .u32(1).bytes());
  assert.equal(ses.store.unknownCount, before + 1);
});

test("config_tables Boss五表视图+名解析", () => {
  const tables = makeTables();
  assert.deepEqual(tables.bossConfRows().map((r) => r.Serial),
    [1, 2, 3, 27, 31, 38]);
  assert.deepEqual(tables.shenZhuangConfig(),
    { number: 10000, level: 1, pidlevel: 999 });
  const v2 = tables.bossView(2);
  assert.deepEqual([v2.name, v2.sceneName, v2.icon, v2.hp,
                    v2.vip, v2.dropId[0].name],
    ["祖玛教主", "祖玛教主之家", 30093, 500000, 2,
     "测试掉落"]);
  const v1 = tables.bossView(1); // mold1 名取地图名
  assert.deepEqual([v1.name, v1.monsterName,
                    v1.consume[0].name,
                    v1.showascription[0].name],
    ["神装地图", "神装怪", "禁地卷轴", "测试掉落"]);
  assert.equal(tables.bossView(999), null);
  const bare = new ConfigTables({});
  assert.deepEqual(bare.bossConfRows(), []);
  assert.deepEqual(bare.shenZhuangConfig(),
    { number: null, level: null, pidlevel: null });
  assert.equal(bare.bossView(1), null);
});

test("Boss面板页签行文案+详情+归属次数结果", () => {
  const tables = makeTables();
  const store = mkStore();
  const empty = bossPanelStateFor({
    boss: store, tables, open: true, level: 70 });
  assert.match(empty.summaryText, /未加载/);
  assert.deepEqual(empty.rows, []);
  store.apply(49, 1, listPacket([
    [2, 1000, 3, 5000, 4000],
    [3, 500, 1, 5000, 5000], // 同 entityid 刷新更早被删
    [38, 0, 2, 1, 1],
  ]));
  store.apply(49, 4, readerOf(new Writer().i8(0).i32(5)));
  store.apply(49, 3, readerOf(new Writer()
    .i8(0).i32(2).i8(1).u32(1).i8(1).i8(0)
    .string("甲").string("").i8(1)
    .i32(100).i32(50).u64(42n)));
  store.apply(49, 6, readerOf(new Writer()
    .string("祖玛教主").i8(1).u32(0).u32(957).u32(2)));
  const refresh = store.bossList[2].bossVo.refreshTime;
  const panel = bossPanelStateFor({
    boss: store, tables, open: true, level: 70,
    nowMs: refresh - 3661000,
  });
  assert.deepEqual(panel.tabs.map((t) => t.mold), [2]);
  assert.equal(panel.rows.length, 1); // 去重后一行
  assert.match(panel.rows[0].display,
    /祖玛教主 VIP2 刷新倒计时1时1分1秒 可前往3次/);
  assert.match(panel.detailText, /祖玛教主之家/);
  assert.match(panel.belongText, /归属 甲 血量50\/100/);
  assert.match(panel.timesText, /次数\[7\]=5\(需1级\)/);
  assert.match(panel.fightText, /战斗结果 祖玛教主 奖励 测试掉落x2/);
  assert.equal(panel.isShowRed, 0); // pidlevel999
  const sel = bossPanelStateFor({
    boss: store, tables, open: true, level: 999,
    selectedMold: 6, nowMs: refresh,
  });
  assert.deepEqual(sel.tabs.map((t) => t.mold), [2, 6]);
  assert.match(sel.rows[0].display, /沃玛教主 血量300000/);
  assert.equal(sel.isShowRed, 2);
});

test("fixture sys49 仅真实49/4一帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  assert.deepEqual(zero.fixtureA.filter((f) => f.sys === 49)
    .map((f) => f.msg), [4]);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames.filter((f) => f.sys === 49)
    .length, 0);
});
