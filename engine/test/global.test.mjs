// 全局 sys26: 合成包 + 零区 fixture 真实帧
// (26/8 服务器时间/26/28 开服天数尾随字节
// 旧不读, 26/78 洗红名恰好读完, 26/31 未
// 注册原样透出; 其余消息合成验证, 布局核
// 旧 edHC/GlobalData/OtherPlayerInfos)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket,
         encodeServerPacket,
         encodeGlobal4Request,
         encodeGlobalQQBlueReport,
         encodeGlobalQQGiftRequest,
         encodeGlobalQQGiftClaim,
         encodeGlobalChangeName,
         encodeGlobalNearPlayersRequest,
         encodeGlobalRoleCircleRequest,
         encodeGlobalWorship,
         encodeGlobalBuyCard,
         encodeGlobalBuyCardConfirm,
         encodeGlobalRedeemCode,
         encodeGlobalViolentOpen,
         encodeGlobalRankRequest,
         encodeGlobalShabakRequest,
         encodeGlobalOfficeUp,
         encodeGlobalCashCowRequest,
         encodeGlobalCashCowClaim,
         encodeGlobalCumulativeRequest,
         encodeGlobalCumulativeClaim,
         encodeGlobalGuildRankRequest,
         encodeGlobalCrossRankRequest,
         encodeGlobalDummyRequest }
  from "../src/codec.mjs";
import { GlobalStore, formatMiniDateTime,
         getValueAtBit, RANK_DETAIL_TYPE,
         SYSTEM_OPEN_ENUM }
  from "../src/global.mjs";
import { globalPanelStateFor }
  from "../src/global_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";
import { PROP } from "../src/entity.mjs";

const readerOf = (w) => new Reader(w.bytes());
function writeItem(w, o = {}) {
  const it = { series: 1.5, wItemId: 100,
    btQuality: 3, btStrong: 5, btCount: 1,
    nStrongMax: 10, inscriptLevel: 0,
    wIdentifySlotNum: 0, wStar: 4,
    nDeadlineMini: 0, smith: [], scenesId: 0,
    btFlag: 0, btLuck: 0, monsterId: 0,
    btDeportId: 0, btHandPos: 0, btSharp: 0,
    bagType: 1, topLine: "", refining: "",
    killName: "", ...o };
  w.f64(it.series).u16(it.wItemId)
   .u8(it.btQuality).u8(it.btStrong)
   .u32(it.btCount).u8(it.nStrongMax)
   .u8(it.inscriptLevel).u16(it.wIdentifySlotNum)
   .u16(it.wStar).u32(it.nDeadlineMini);
  for (let i = 0; i < 5; i++)
    w.u32(it.smith[i] ?? 0);
  w.u32(it.scenesId).u8(it.btFlag).i8(it.btLuck)
   .u16(it.monsterId).u8(it.btDeportId)
   .i8(it.btHandPos).u8(it.btSharp)
   .u16(it.bagType).string(it.topLine)
   .string(it.refining).string(it.killName);
}
// OtherPlayerInfos 最小合成 (同 equip.test)
function writeOther(w, name = "榜首") {
  w.u32(777).string(name).i8(0).i8(5)
   .u32(90).i8(0);
  w.i8(1); w.i8(0);
  writeItem(w, { series: 11.5, wItemId: 100 });
  w.i8(0); // skills
  w.u16(160);
  for (let id = 0; id < 160; id++) w.u32(0);
  w.string("测试行会");
  w.i8(0); // strengthen groups
  w.i32(0).i32(0); // titles/titles2
  w.i8(0).i8(0).i8(0); // fashion/ghost/soul
  w.i32(0); // pei
  return w;
}
// 合成配置仿真实结构 (量级取真实, 非本体)
const makeTables = () => new ConfigTables({
  SystemOpen: {
    1: { id: 1, hierarchy: 1, level: 0,
         circle: 0, day: 0, openLevel: 0,
         openCircle: 0, openDay: 0 },
    8: { id: 8, hierarchy: 2, level: 1,
         circle: 5, day: 2, openLevel: 1,
         openCircle: 5, openDay: 2 },
    9: { id: 9, hierarchy: 1, level: 1,
         circle: 0, day: 0, openLevel: 1,
         openCircle: 0, openDay: 0 },
    22: { id: 22, hierarchy: 2, level: 1,
          circle: 3, day: 15, openLevel: 1,
          openCircle: 3, openDay: 15 },
  },
  SystemOpenMain: {
    1: { id: 1, sub: [{ id: 2 }, { id: 3 }] },
    2: { id: 2, sub: [{ id: 8 }] },
  },
  LevelUpExp: {
    84: { level: 84, value: 6000000 },
    999: { level: 999, value: 2100000000 },
  },
  OfficeConfig: {
    1: { officelevel: 1, circle: 0,
         levellimit: 30,
         consume: [{ type: 2, id: 2,
                     count: 1000 }] },
    2: { officelevel: 2, circle: 1,
         levellimit: 40, consume: [] },
  },
  PopupConfig: {
    1: { id: 1, ConditionType: 2,
         levellimit: 999, opelimit: [],
         PopupType: "app.ActivityTimePopWin2" },
    2: { id: 2, ConditionType: 1,
         timelimit: 3600,
         opelimit: { level: 50 },
         PopupType: "app.X" },
  },
  GetItemRouteConfig: {
    824: { itemid: 824, Route: [15] },
  },
  MoneytreeconstConfig: {
    limit: { zsLevel: 2 },
    cost1: [{ type: 0, id: 1071, count: 1 }],
    cost2: [{ type: 4, id: 4, count: 10 }],
    times: [1, 3, 6], ruledisplay: "2转开启",
  },
  OnlineTimeRewardConfig: {
    1: { 1: { type: 1, id: 1,
              onlineTimes: 600 },
         2: { type: 1, id: 2,
              onlineTimes: 1800 } },
    2: { 10: { type: 2, id: 10,
               onlineTimes: 2 } },
  },
  LevelBlueDiamondConfig: {},
  BlueDiamondDailyConfig: {},
});
const wireTables = (store, tables) => {
  store.setConfProviders({
    systemOpenRows: () => tables.systemOpenRows(),
    systemOpenMainRows: () =>
      tables.systemOpenMainRows(),
    levelUpExpRow: (lv) =>
      tables.levelUpExpRow(lv),
    officeRow: (p) => tables.officeRow(p),
    popupRows: () => tables.popupRows(),
    getItemRouteRow: (id) =>
      tables.getItemRouteRow(id),
    moneytreeConfig: () =>
      tables.moneytreeConfig(),
    onlineTimeRow: (t, id) =>
      tables.onlineTimeRow(t, id),
    onlineTimeRows: (t) =>
      tables.onlineTimeRows(t),
    blueDiamondLevelRows: () =>
      tables.blueDiamondLevelRows(),
    blueDiamondDailyRows: () =>
      tables.blueDiamondDailyRows(),
  });
  return store;
};

test("26/8 服务器时间 + 26/28 区服/开服天数 + 空 handler 7/40", () => {
  let now = 1000000;
  const store = new GlobalStore(
    { now: () => now });
  const mini = 535665729;
  const ev = store.apply(26, 8,
    readerOf(new Writer().u32(mini)));
  assert.equal(ev.serverTimeMs,
    formatMiniDateTime(mini));
  assert.equal(ev.remaining, 0);
  now += 5000;
  assert.equal(store.serverTimeMs(),
    formatMiniDateTime(mini) + 5000);
  // 高位掩掉怪癖
  assert.equal(formatMiniDateTime(
    mini | 0x80000000), formatMiniDateTime(mini));
  const ev28 = store.apply(26, 28, readerOf(
    new Writer().i32(1).u16(1546)));
  assert.deepEqual(
    [ev28.serverID, ev28.sectionOpenDay],
    [1, 1546]);
  // 空 handler 不读尾随
  const ev7 = store.apply(26, 7,
    readerOf(new Writer().u32(9).u32(9)));
  assert.equal(ev7.remaining, 8);
  const ev40 = store.apply(26, 40,
    readerOf(new Writer().i8(1)));
  assert.equal(ev40.remaining, 1);
  const ev31 = store.apply(26, 31,
    readerOf(new Writer().u32(0)));
  assert.equal(ev31.type,
    "global-unknown-downlink");
  assert.deepEqual(ev31.bytes, [0, 0, 0, 0]);
  assert.equal(ev31.remaining, 0);
  assert.equal(store.unknown31.count, 1);
  assert.equal(store.apply(25, 1,
    readerOf(new Writer())), null);
});

test("26/44 附近玩家剔除队友 + 26/45 各转人数不清旧表", () => {
  const store = new GlobalStore();
  store.setContextProviders(
    { teamRoleIds: () => [222] });
  const w = new Writer().u32(2);
  w.u32(111).string("甲").i8(0).u32(80)
   .i8(3).i8(1).i8(0).string("行会甲")
   .u32(9);
  w.u32(222).string("队友").i8(1).u32(81)
   .i8(3).i8(1).i8(1).string("").u32(0);
  const ev = store.apply(26, 44, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(ev.filteredTeamIds, [222]);
  assert.equal(store.nearPlayerList.length, 1);
  assert.equal(store.nearPlayerList[0].nickName,
    "甲");
  const ev45 = store.apply(26, 45, readerOf(
    new Writer().i8(2).i8(0).i32(100)
      .i8(5).i32(7)));
  assert.deepEqual(ev45.all, [
    { level: 0, count: 100 },
    { level: 5, count: 7 }]);
  // 第二次只下发 5 转, 0 转旧值残留
  store.apply(26, 45, readerOf(
    new Writer().i8(1).i8(5).i32(8)));
  assert.deepEqual(store.roleCircleRows(), [
    { level: 0, count: 100 },
    { level: 5, count: 8 }]);
});

test("26/65/87 排行榜含 OtherPlayerInfos + 26/66 沙城 + 26/86 行会榜", () => {
  const store = new GlobalStore();
  const w = new Writer().i16(4).i8(2);
  w.u32(777).u32(90).string("榜首").u32(5)
   .u32(12345).string("0_0").string("测试行会")
   .i8(1);
  writeOther(w);
  w.u32(888).u32(85).string("第二").u32(4)
   .u32(0).string("1_2").string("").i8(0);
  const r = readerOf(w);
  const ev = store.apply(26, 65, r);
  assert.equal(r.remaining, 0);
  assert.equal(ev.rankType, 4);
  assert.equal(ev.list[0].rank, 1);
  assert.equal(ev.list[0].discarded, 12345);
  assert.equal(ev.list[0].superPL, 0);
  assert.equal(ev.list[0].otherInfo.name, "榜首");
  assert.equal(ev.list[1].otherInfo, undefined);
  // 87 同 handler
  const ev87 = store.apply(26, 87, readerOf(
    new Writer().i16(9).i8(0)));
  assert.deepEqual([ev87.source, ev87.rankType],
    [87, 9]);
  const w66 = new Writer().i8(2);
  w66.i8(1).i8(1); writeOther(w66, "沙城主");
  w66.i8(2).i8(0);
  const ev66 = store.apply(26, 66,
    readerOf(w66));
  assert.equal(ev66.list[0].otherInfo.name,
    "沙城主");
  assert.equal(ev66.list[1].otherInfo, undefined);
  const ev86 = store.apply(26, 86, readerOf(
    new Writer().i16(10021).i8(1)
      .i32(55).i32(7).string("黑白行会")));
  assert.deepEqual(ev86.list, [
    { rank: 1, guildID: 55, level: 7,
      name: "黑白行会" }]);
});

test("26/46/78/79/80/81/82/83/85 杂项回包与文案怪癖", () => {
  const store = new GlobalStore(
    { now: () => 5000 });
  assert.equal(store.apply(26, 46,
    readerOf(new Writer().u32(42))).result, 42);
  assert.equal(store.apply(26, 78,
    readerOf(new Writer().i8(3))).count, 3);
  const ev79 = store.apply(26, 79,
    readerOf(new Writer().i8(6)));
  assert.match(ev79.tip, /特殊字符/);
  const ev80 = store.apply(26, 80,
    readerOf(new Writer().i8(0)));
  assert.deepEqual([ev80.payEffect,
    ev80.tip.includes("兑换成功")], [true, true]);
  // 空文案 result=7 走未知错误
  assert.equal(store.apply(26, 80,
    readerOf(new Writer().i8(7))).tip,
    "未知错误");
  assert.equal(store.apply(26, 80,
    readerOf(new Writer().i8(99))).tip,
    "未知错误");
  assert.equal(store.apply(26, 81,
    readerOf(new Writer().i8(0))).value, 0);
  const ev82 = store.apply(26, 82, readerOf(
    new Writer().i8(0).u32(2).u32(1).u32(0)));
  assert.deepEqual(ev82.gift, {
    isNoviceGift: 0, isLevelGift: 2,
    isDayGift: 1, isGodGift: 0 });
  assert.equal(store.apply(26, 83,
    readerOf(new Writer().i8(5))).times, 5);
  const ev85 = store.apply(26, 85, readerOf(
    new Writer().u32(700).u32(1).i32(1)));
  assert.deepEqual(ev85.data, {
    time: 700, day: 1, received: 1,
    time2: 5000 });
});

test("26/93/94/95 假人增删/属性覆写满值/同 id 丢弃", () => {
  const store = new GlobalStore(
    { random: () => 0 });
  const ev93 = store.apply(26, 93, readerOf(
    new Writer().i8(3).u32(10).u32(10)
      .u32(20)));
  assert.deepEqual(ev93.added, [10, 20]);
  const writeDummy = (hp) => new Writer()
    .u32(10).string("假人甲\\黑白行会\\会长")
    .u32(3).u32(hp).u32(50).u32(1000)
    .u32(500).i8(0).i8(1).u16(88).u32(4)
    .u16(11).u16(12).i32(13).i16(14).u32(15)
    .u16(16).u16(17).i16(18).u32(19).u32(20)
    .i32(21).u32(22);
  const ev94 = store.apply(26, 94,
    readerOf(writeDummy(1)));
  assert.equal(ev94.remaining, 0);
  assert.equal(ev94.applied, true);
  assert.equal(ev94.dummy.name, "假人甲");
  assert.equal(ev94.dummy.guildName,
    "<黑白行会>(会长)");
  assert.deepEqual([ev94.dummy.hp,
    ev94.dummy.mp, ev94.dummy.x,
    ev94.dummy.y, ev94.dummy.dir],
    [1000, 500, 211, 145, 0]);
  // 同 id 重复下发丢弃
  const again = store.apply(26, 94,
    readerOf(writeDummy(2)));
  assert.equal(again.applied, false);
  assert.equal(store.dummyChars[10].hpRaw, 1);
  const ev95 = store.apply(26, 95,
    readerOf(new Writer().u32(10)));
  assert.deepEqual([ev95.removed,
    store.dummyRecogArray,
    store.dummyHidden[10]], [true, [20], true]);
});

test("SystemOpen 派生: dicMenu/末行残留/+1 子表/子序不重置/开放判定", () => {
  const tables = makeTables();
  const store = wireTables(new GlobalStore(),
                           tables);
  const menu = store.dicMenu();
  assert.deepEqual(menu[1].map((r) => r.id),
    [1, 9]);
  assert.deepEqual(menu[2].map((r) => r.id),
    [8, 22]);
  assert.equal(store.sysOpenCfgById(8).id, 8);
  // 找不到返回最后一行 (怪癖)
  assert.equal(store.sysOpenCfgById(999).id, 22);
  // getSubIdsByMainId(0) 查 main1
  assert.deepEqual(store.subIdsByMainId(0),
    [{ id: 2 }, { id: 3 }]);
  assert.equal(store.subIdsByMainId(99), null);
  // 子序跨主表不重置: id8 在 main2 首位但 s=2
  assert.deepEqual(store.sysOpenById(8), [1, 2]);
  assert.equal(store.sysOpenById(999), null);
  assert.equal(SYSTEM_OPEN_ENUM.Meridians, 8);
  assert.equal(store.isOpenSystemById(8, {
    level: 90, circle: 5,
    sectionOpenDay: 2 }), 1);
  assert.equal(store.isOpenSystemById(8, {
    level: 90, circle: 4,
    sectionOpenDay: 99 }), 0);
  assert.equal(store.isOpenSystemById(8, {
    level: null, circle: 5,
    sectionOpenDay: 2 }), null);
  // isCheckOpen 字段: openDay/zsLevel/vip 等
  assert.equal(store.checkOpen(
    { level: 10, openDay: 3 },
    { level: 9, sectionOpenDay: 99 }), false);
  assert.equal(store.checkOpen(null, {}), true);
  assert.equal(store.checkOpen(
    { vip: 4 }, { vipLv: null }), null);
  assert.equal(store.checkOpen(
    { smLevel: 10, ngLevel: 5 },
    { ghostTotalLevel: 10,
      meridiansLevel: 5 }), true);
});

test("配置派生: 升级经验/官职红点/摇钱树/累计在线/QQ红点/弹窗/获取途径/消耗缺口", () => {
  const tables = makeTables();
  const store = wireTables(new GlobalStore(
    { now: () => 100000 }), tables);
  assert.equal(store.levelUpExp(84), 6000000);
  assert.equal(store.levelUpExp(1000, 123), 123);
  assert.equal(store.officeRed({ office: 0,
    circle: 0, level: 30,
    balanceFor: () => 1000 }), true);
  assert.equal(store.officeRed({ office: 0,
    circle: 0, level: 29,
    balanceFor: () => 9999 }), false);
  assert.equal(store.officeRed({ office: 2,
    circle: 9, level: 99,
    balanceFor: () => 0 }), false);
  // 摇钱树: 26/83 未到透出 null
  assert.equal(store.redCashCow(
    { zsLevel: 5 }), null);
  store.apply(26, 83, readerOf(
    new Writer().i8(3)));
  assert.equal(store.redCashCow(
    { zsLevel: 1 }), 0);
  assert.equal(store.redCashCow(
    { zsLevel: 2 }), 1); // redCashCowOnce
  store.redCashCowOnce = false;
  assert.equal(store.redCashCow({ zsLevel: 2,
    balanceFor: () => 0 }), 0);
  assert.equal(store.redCashCow({ zsLevel: 2,
    balanceFor: (t, id) =>
      id === 1071 ? 1 : 0 }), 1);
  // 累计在线: time700 已过 id1 600, id2 未到
  store.apply(26, 85, readerOf(
    new Writer().u32(700).u32(1).i32(0)));
  assert.equal(store.redCumulativeOnlineById(
    1, 100000), 1);
  assert.equal(store.redCumulativeOnlineById(
    2, 100000), 0);
  assert.equal(store.redCumulativeOnlineById(
    10, 100000), 0); // type2 需 day>=2
  assert.equal(store.redCumulativeOnline(
    100000), 1);
  // received 位图 id1 已领
  store.cumulativeOnlineData.received = 1;
  assert.equal(store.redCumulativeOnlineById(
    1, 100000), 0);
  assert.equal(getValueAtBit(1, 1), 1);
  // QQ 红点: 新手未领
  store.apply(26, 82, readerOf(
    new Writer().i8(0).u32(0).u32(0).u32(0)));
  assert.equal(store.qqRed(1, 2,
    { blueInfo: [1, 0, 3], level: 90 }), 1);
  // 蓝钻配置空表 type3/4 恒 0
  assert.equal(store.qqRed(1, 3,
    { blueInfo: [2, 1, 9], level: 90 }), 0);
  assert.deepEqual(GlobalStore.qqBlueInfo({
    is_blue_vip: 1, is_super_blue_vip: 1,
    is_blue_year_vip: 1, blue_vip_level: 7 }),
    [2, 1, 7]);
  // 弹窗分桶 + 获取途径 (无 openParam 恒 true)
  const pop = store.popViewData({ level: 60 });
  assert.deepEqual(Object.keys(pop.levelData),
    ["1"]);
  assert.deepEqual(Object.keys(pop.timeData),
    ["2"]);
  assert.equal(store.itemRoute(824), true);
  assert.equal(store.itemRoute(999), false);
  // 消耗缺口: type2 硬编码 932
  assert.deepEqual(store.itemIdByCost(
    [{ type: 0, id: 100, count: 5 },
     { type: 2, id: 2, count: 100 }],
    (t, id) => id === 100 ? 5 : 0),
    { itemId: 932, itemId2: 100, needNum: 0 });
  assert.deepEqual(store.itemIdByCost2(
    [{ type: 0, id: 100, count: 5 },
     { type: 0, id: 200, count: 3 }],
    [100], () => 0),
    { itemId: 200, itemId2: 200, needNum: 3 });
});

test("codec 发送全覆盖 22 对布局", () => {
  const head = (bytes) => {
    const p = decodeClientPacket(bytes);
    return [p.sys, p.msg, p.payload];
  };
  const empty = [
    [encodeGlobal4Request, 4],
    [encodeGlobalQQGiftRequest, 7],
    [encodeGlobalNearPlayersRequest, 44],
    [encodeGlobalRoleCircleRequest, 45],
    [encodeGlobalViolentOpen, 64],
    [encodeGlobalShabakRequest, 66],
    [encodeGlobalOfficeUp, 67],
    [encodeGlobalCashCowRequest, 68],
    [encodeGlobalCashCowClaim, 69],
    [encodeGlobalCumulativeRequest, 70],
  ];
  for (const [fn, msg] of empty) {
    const [sys, m, payload] = head(fn(7, 1));
    assert.deepEqual([sys, m,
      payload.remaining], [26, msg, 0]);
  }
  let [, , p] = head(
    encodeGlobalQQBlueReport(7, 1, 2, 1, 7));
  assert.deepEqual([p.i8(), p.i8(), p.i8(),
    p.remaining], [2, 1, 7, 0]);
  [, , p] = head(encodeGlobalQQGiftClaim(7, 1,
    3, 2));
  assert.deepEqual([p.i8(), p.i8()], [3, 2]);
  [, , p] = head(encodeGlobalChangeName(7, 1,
    1234.5, "新名字"));
  assert.deepEqual([p.f64(), p.string(),
    p.remaining], [1234.5, "新名字", 0]);
  [, , p] = head(encodeGlobalWorship(7, 1,
    RANK_DETAIL_TYPE.rtMoBaiRankList, "榜首"));
  assert.deepEqual([p.i32(), p.string()],
    [4, "榜首"]);
  for (const [fn, msg] of [
      [encodeGlobalBuyCard, 61],
      [encodeGlobalBuyCardConfirm, 62]]) {
    const [sys, m, payload] = head(fn(7, 1, 3));
    assert.deepEqual([sys, m, payload.i8()],
      [26, msg, 3]);
  }
  [, , p] = head(encodeGlobalRedeemCode(7, 1,
    "HeiBai"));
  assert.equal(p.string(), "HeiBai");
  [, , p] = head(encodeGlobalRankRequest(7, 1,
    4, 100));
  assert.deepEqual([p.i16(), p.i8()], [4, 100]);
  [, , p] = head(encodeGlobalCumulativeClaim(
    7, 1, 1, 7));
  assert.deepEqual([p.i8(), p.i32()], [1, 7]);
  [, , p] = head(encodeGlobalGuildRankRequest(
    7, 1, 10021, 50));
  assert.deepEqual([p.i16(), p.i8()],
    [10021, 50]);
  [, , p] = head(encodeGlobalCrossRankRequest(
    7, 1, 9, 100));
  assert.deepEqual([p.i16(), p.i8()], [9, 100]);
  [, , p] = head(encodeGlobalDummyRequest(7, 1,
    4000000000));
  assert.equal(p.u32(), 4000000000);
});

test("会话 API 发包/校验 + sys26 折叠 + 11/2 自动补发 26/45", () => {
  const sent = [], events = [];
  const s = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => s.requestCashCow(),
    /requestCashCow in state/);
  s.state = "in-game"; s.salt = 9;
  s.setGlobalTables(makeTables());
  s.requestRoleCircleCounts();
  s.requestNearPlayers();
  s.requestRankList(4, 100);
  s.redeemCode("HeiBai");
  s.changeName(1234.5, "新名字");
  s.requestDummyInfo(10);
  const heads = sent.map((b) => {
    const p = decodeClientPacket(b);
    return [p.sys, p.msg];
  });
  assert.deepEqual(heads, [[26, 45], [26, 44],
    [26, 65], [26, 63], [26, 40], [26, 94]]);
  assert.throws(() => s.redeemCode(""),
    RangeError);
  assert.throws(() => s.requestRankList(4, 0),
    RangeError);
  assert.throws(() => s.requestDummyInfo(-1),
    RangeError);
  assert.throws(() => s.changeName(NaN, "x"),
    RangeError);
  // sys26 下发折叠进 globalData
  s.handleFrame(encodeServerPacket(9, 26, 28,
    (w) => w.i32(1).u16(30)));
  assert.equal(s.globalData.sectionOpenDay, 30);
  assert.equal(events.at(-1).type,
    "global-section");
  // 11/2 result=1 自动补发 26/45
  const before = sent.length;
  s.handleFrame(encodeServerPacket(9, 11, 2,
    (w) => w.i8(1)));
  assert.equal(sent.length, before + 1);
  const p = decodeClientPacket(sent.at(-1));
  assert.deepEqual([p.sys, p.msg], [26, 45]);
  // result!=1 不补发
  s.handleFrame(encodeServerPacket(9, 11, 2,
    (w) => w.i8(0)));
  assert.equal(sent.length, before + 1);
  // 未注册 26/31 原样透出, 不再计 unknown
  const unknown = s.store.unknownCount;
  s.handleFrame(encodeServerPacket(9, 26, 31,
    (w) => w.u32(0)));
  assert.equal(s.store.unknownCount, unknown);
  assert.equal(events.at(-1).type,
    "global-unknown-downlink");
  assert.equal(s.globalData.unknown31.count, 1);
  assert.equal(s.decodeErrors, 0);
});

test("面板纯逻辑: 汇总/各转/附近/排行/系统开放/福利行", () => {
  const tables = makeTables();
  const store = wireTables(new GlobalStore(
    { now: () => 0 }), tables);
  store.apply(26, 28, readerOf(
    new Writer().i32(1).u16(30)));
  store.apply(26, 45, readerOf(
    new Writer().i8(1).i8(5).i32(7)));
  store.apply(26, 78, readerOf(
    new Writer().i8(2)));
  store.apply(26, 83, readerOf(
    new Writer().i8(3)));
  const panel = globalPanelStateFor({
    globalData: store, tables, open: true,
    level: 90, circle: 5, office: 0,
    balanceFor: () => 9999 });
  assert.match(panel.summaryText, /开服30天/);
  assert.match(panel.summaryText, /洗红名2次/);
  assert.deepEqual(panel.roleCircleRows
    .map((r) => r.display), ["5转 7人"]);
  const sys8 = panel.systemRows
    .find((r) => r.id === 8);
  assert.equal(sys8.state, 1);
  assert.match(sys8.display, /已开放/);
  assert.match(panel.welfareText, /摇钱树3次/);
  assert.equal(panel.cashCowRed, 1);
  assert.equal(panel.officeRed, true);
  assert.ok(panel.signature.length > 0);
  const empty = globalPanelStateFor({});
  assert.match(empty.summaryText, /未加载/);
});

test("fixture 真实 sys26 帧: 8/28 尾随旧不读, 78 恰好, 31 未注册; 全程回放 254 无回归", () => {
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
      import.meta.url), "utf8"));
  const combat = JSON.parse(fs.readFileSync(
    new URL(
      "../fixtures/capture-combat-zero-20261223.json",
      import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 26).length, 0);
  const gFrames = zero.fixtureA
    .filter((f) => f.sys === 26);
  assert.deepEqual(gFrames.map((f) => f.msg),
    [8, 78, 28, 31]);
  const store = new GlobalStore(
    { now: () => 0 });
  // 经会话全程回放 (254 条 S 帧)
  const sent = [];
  const s = new GameSession(
    { send: (b) => sent.push(b) });
  s.connect("XXXX", "X".repeat(32), 1);
  let sCount = 0;
  for (const f of zero.fixtureA) {
    if (f.dir !== "S") continue;
    if (f.sys != null) sCount++; // 切片回放口径
    s.handleFrame(Buffer.from(f.hex, "hex"));
    if (s.state === "roles") s.enterGame();
  }
  assert.equal(sCount, 254);
  assert.equal(s.state, "in-game");
  assert.equal(s.decodeErrors, 0);
  assert.equal(s.globalData.serverID, 1);
  assert.equal(s.globalData.sectionOpenDay,
    1546);
  assert.equal(s.globalData.washRedNameCount, 0);
  assert.equal(s.globalData.serverTimeMini,
    535665729);
  // 单帧尾随: 26/8 remaining4, 26/28 remaining10
  const salt = zero.groups.A.salt;
  for (const [msg, remaining] of
      [[8, 4], [78, 0], [28, 10]]) {
    const f = gFrames.find((x) => x.msg === msg);
    const bytes = Buffer.from(f.hex, "hex");
    const payload = new Reader(bytes, 4);
    const ev = store.apply(26, msg, payload);
    assert.equal(ev.remaining, remaining,
      `26/${msg} remaining`);
    assert.ok(salt > 0);
  }
});
