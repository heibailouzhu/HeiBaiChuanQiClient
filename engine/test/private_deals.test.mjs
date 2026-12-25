// 私人交易 sys13: 合成包验证 (布局
// 核旧 XZAqnu/PrivateDealsWin/
// IsAgreeTransView/BagView 拖入)。
// 零区两份 fixture 均无 sys13 真实
// 帧, 本门为合成验证, 真实字节待
// 楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         encodeTradeInvite, encodeTradeReply,
         encodeTradePutItem,
         encodeTradeSetMoney, encodeTradeLock,
         encodeTradeCancel, encodeTradeConfirm }
  from "../src/codec.mjs";
import { PrivateDealsStore,
         TRADE_INVITE_TTL_MS }
  from "../src/private_deals.mjs";
import { privateDealsPanelStateFor }
  from "../src/private_deals_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// 合成配置仿真实结构 (量级取真实
// taxconfig Jiaodemand=[3,3]/tax=3,
// 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    301: { id: 301, name: "裁决之杖",
           icon: 1234, denyDeal: 0 },
    1: { id: 1, name: "木剑", icon: 10,
         denyDeal: 1 },
    100: { id: 100, name: "金创药",
           icon: 200 },
  },
  taxconfig: {
    openlv: 1, Jiaodemand: [3, 3], tax: 3,
    rule2: "1.私人交易功能1级开放\n2.略",
    rule1: "交易行规则", cost: 1000,
  },
});
const mkStore = (nowRef = { t: 100000 }) => {
  const store = new PrivateDealsStore(
    { now: () => nowRef.t });
  const tables = makeTables();
  store.setConfProviders({
    taxConfig: () => tables.taxConfig(),
    itemView: (id) => tables.itemView(id),
  });
  return store;
};
function writeItem(w, o = {}) {
  const it = { series: 1.5, wItemId: 301,
    btQuality: 3, btStrong: 5, btCount: 1,
    topLine: "极品", ...o };
  w.f64(it.series).u16(it.wItemId)
   .u8(it.btQuality).u8(it.btStrong)
   .u32(it.btCount).u8(10).u8(0)
   .u16(0).u16(0).u32(0);
  for (let i = 0; i < 5; i++) w.u32(0);
  w.u32(0).u8(0).i8(0).u16(0).u8(0)
   .i8(0).u8(0).u16(1)
   .string(it.topLine).string("")
   .string("");
  return it;
}
const openTrade = (store) =>
  store.apply(13, 3, readerOf(new Writer()
    .u32(777).string("对方").i32(84).i8(5)));

test("13/1 邀请上限3/同id覆盖/过期只查首条", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  const invite = (id, name) => store.apply(
    13, 1, readerOf(new Writer()
      .u32(id).string(name)));
  let ev = invite(1, "甲");
  assert.equal(ev.type, "trade-invite");
  assert.equal(ev.invite.time,
               100000 + TRADE_INVITE_TTL_MS);
  assert.equal(ev.remaining, 0);
  invite(2, "乙"); invite(3, "丙");
  // 满 3 条: 新邀请与同 id 重邀都丢弃
  assert.equal(invite(4, "丁").dropped, true);
  assert.equal(invite(1, "甲2").dropped, true);
  assert.equal(store.invites.size, 3);
  assert.equal(store.hasInvite, true);
  // 首条未过期: 后面过期也不清 (怪癖)
  store.invites.get(2).time = 1;
  assert.deepEqual(store.pruneInvites(100001),
                   { expired: null, empty: false });
  assert.equal(store.invites.size, 3);
  // 首条过期只删首条
  const res = store.pruneInvites(130001);
  assert.equal(res.expired.InitiateId, 1);
  assert.equal(store.invites.size, 2);
  // 取首条回复删之
  assert.equal(store.takeFirstInvite()
                 .InitiateId, 2);
  assert.equal(store.invites.size, 1);
});

test("13/2 结果串/13/3 开窗重置/跨服拦截", () => {
  const store = mkStore();
  let ev = store.apply(13, 2, readerOf(
    new Writer().string("甲")));
  assert.deepEqual([ev.type, ev.name,
    ev.closeAgreeView, ev.remaining],
    ["trade-invite-result", "甲", true, 0]);
  ev = openTrade(store);
  assert.deepEqual([ev.type, ev.opened,
    ev.otherInfo.playerName,
    ev.otherInfo.playerLevel,
    ev.otherInfo.playerZsLevel,
    ev.remaining],
    ["trade-open", true, "对方", 84, 5, 0]);
  assert.equal(store.isDeals, true);
  // 已开窗再 13/3 只更新对方不重置格
  store.myItems[0] = { wItemId: 301 };
  ev = openTrade(store);
  assert.equal(ev.opened, false);
  assert.equal(store.myItems[0].wItemId, 301);
  // 跨服注入: 不读包透出 Tips163
  const bare = mkStore();
  ev = bare.apply(13, 3, readerOf(
    new Writer().u32(1).string("x")
      .i32(1).i8(0)),
    { crossServer: true });
  assert.equal(ev.type, "trade-open-blocked");
  assert.equal(ev.tip, "Tips163");
  assert.equal(bare.isDeals, false);
});

test("13/4 自己格 bool头/放清/越界透出", () => {
  const store = mkStore();
  openTrade(store);
  // ok=false 不读余下
  let ev = store.apply(13, 4, readerOf(
    new Writer().bool(false).i8(1)));
  assert.deepEqual([ev.ok, ev.type,
                    ev.remaining],
                   [false, null, 1]);
  const w = new Writer().bool(true).i8(1).i8(2);
  writeItem(w);
  ev = store.apply(13, 4, readerOf(w));
  assert.deepEqual([ev.ok, ev.type, ev.pos,
    ev.item.wItemId, ev.remaining],
    [true, 1, 2, 301, 0]);
  assert.equal(store.myItems[2].topLine, "极品");
  ev = store.apply(13, 4, readerOf(
    new Writer().bool(true).i8(2).i8(2)));
  assert.equal(store.myItems[2], null);
  // pos 越界旧抛错, 本层透出不崩
  const w2 = new Writer().bool(true).i8(1).i8(9);
  writeItem(w2);
  ev = store.apply(13, 4, readerOf(w2));
  assert.equal(ev.outOfRange, true);
  // 未知 type 透出不折叠
  ev = store.apply(13, 4, readerOf(
    new Writer().bool(true).i8(7)));
  assert.equal(ev.type, 7);
});

test("13/5 对方格无bool头/13/6/7 货币", () => {
  const store = mkStore();
  openTrade(store);
  const w = new Writer().i8(1).i8(0);
  writeItem(w, { series: 2.5, wItemId: 100,
                 topLine: "" });
  let ev = store.apply(13, 5, readerOf(w));
  assert.deepEqual([ev.type, ev.pos,
    store.otherItems[0].wItemId,
    ev.remaining], [1, 0, 100, 0]);
  ev = store.apply(13, 5, readerOf(
    new Writer().i8(2).i8(0)));
  assert.equal(store.otherItems[0], null);
  // 自己货币金币1/元宝4, 未知 type 不折叠
  ev = store.apply(13, 6, readerOf(
    new Writer().bool(true).i8(1).i32(5000)));
  assert.deepEqual([ev.moneyType, ev.num,
    store.myMoney[1], ev.remaining],
    [1, 5000, 5000, 0]);
  store.apply(13, 6, readerOf(
    new Writer().bool(true).i8(4).i32(88)));
  assert.equal(store.myMoney[4], 88);
  ev = store.apply(13, 6, readerOf(
    new Writer().bool(true).i8(2).i32(9)));
  assert.equal(store.myMoney[2], undefined);
  ev = store.apply(13, 6, readerOf(
    new Writer().bool(false).i8(1)));
  assert.deepEqual([ev.ok, ev.remaining],
                   [false, 1]);
  // 对方货币
  ev = store.apply(13, 7, readerOf(
    new Writer().bool(true).i8(4).i32(66)));
  assert.equal(store.otherMoney[4], 66);
  assert.equal(store.myMoney[4], 88);
});

test("13/8 锁定/13/9/10 关闭不清isOtherLock", () => {
  const store = mkStore();
  openTrade(store);
  let ev = store.apply(13, 8, readerOf(
    new Writer().bool(true).bool(true)));
  assert.deepEqual([ev.isLock,
    ev.isOtherLock, ev.remaining],
    [true, true, 0]);
  ev = store.apply(13, 9, readerOf(new Writer()));
  assert.deepEqual([ev.type, ev.msg,
    ev.wasDeals, ev.autoCancel],
    ["trade-closed", 9, true, true]);
  assert.equal(store.isDeals, false);
  assert.equal(store.isLock, false);
  // 怪癖: isOtherLock 不清
  assert.equal(store.isOtherLock, true);
  ev = store.apply(13, 10,
                   readerOf(new Writer()));
  assert.equal(ev.msg, 10);
  assert.equal(store.closedCount, 2);
  // 未注册 msg 返回 null
  assert.equal(store.apply(13, 11,
    readerOf(new Writer())), null);
  assert.equal(store.apply(12, 1,
    readerOf(new Writer())), null);
});

test("canPutItem 拖入判定分支", () => {
  const store = mkStore();
  const best = { wItemId: 301, topLine: "极品" };
  const plain = { wItemId: 100, topLine: "" };
  const denied = { wItemId: 1, topLine: "" };
  // 未交易 Tips31
  assert.equal(store.canPutItem(plain).tip,
               "Tips31");
  openTrade(store);
  // topLine 分支 Jiaodemand=[3,3] 或判定
  assert.equal(store.canPutItem(best,
    { circle: 3 }).ok, true);
  assert.equal(store.canPutItem(best,
    { vip: 3 }).ok, true);
  assert.deepEqual(store.canPutItem(best,
    { circle: 2, vip: 2 }),
    { ok: false, tip: "Tips123",
      demand: [3, 3] });
  // 转生/VIP 未注入透出 null 不冒充
  assert.equal(store.canPutItem(best).ok, null);
  // 空 topLine 分支 denyDeal
  assert.equal(store.canPutItem(plain).ok, true);
  assert.equal(store.canPutItem(denied).tip,
               "Tips43");
  assert.equal(store.canPutItem(
    { wItemId: 999, topLine: "" }).ok, null);
  // 已锁定 Tips42 优先
  store.isLock = true;
  assert.equal(store.canPutItem(plain).tip,
               "Tips42");
});

test("codec 发送 13/1-13/7 布局", () => {
  let d = decodeClientPacket(
    encodeTradeInvite(0x1234, 7, 0, "甲"));
  assert.deepEqual([d.sys, d.msg,
    d.payload.u32(), d.payload.string(),
    d.payload.remaining],
    [13, 1, 0, "甲", 0]);
  d = decodeClientPacket(
    encodeTradeReply(0x1234, 7, 777, 1));
  assert.deepEqual([d.sys, d.msg,
    d.payload.u32(), d.payload.i8(),
    d.payload.remaining], [13, 2, 777, 1, 0]);
  d = decodeClientPacket(
    encodeTradePutItem(0x1234, 7, 1, 2, 1.5));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8(), d.payload.i8(),
    d.payload.f64(), d.payload.remaining],
    [13, 3, 1, 2, 1.5, 0]);
  d = decodeClientPacket(
    encodeTradeSetMoney(0x1234, 7, 4, 88));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8(), d.payload.i32(),
    d.payload.remaining], [13, 4, 4, 88, 0]);
  for (const [enc, msg] of
       [[encodeTradeLock, 5],
        [encodeTradeCancel, 6],
        [encodeTradeConfirm, 7]]) {
    d = decodeClientPacket(enc(0x1234, 7));
    assert.deepEqual([d.sys, d.msg,
      d.payload.remaining], [13, msg, 0]);
  }
});

test("会话 API 前置/校验/派发/关窗回发13/6", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e),
    now: () => 100000 });
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setPrivateDealsTables(makeTables());
  const frame = (msg, fill) => {
    const w = new Writer().u16(0x1234)
      .u8(13).u8(msg);
    fill?.(w);
    return w.bytes();
  };
  // 未交易锁定/确认/放物/货币不发
  assert.equal(ses.lockTrade(), false);
  assert.equal(ses.confirmTrade(), false);
  assert.equal(ses.putTradeItem(0, 1.5), false);
  assert.equal(ses.setTradeMoney(1, 100), false);
  assert.equal(sent.length, 0);
  // 发起按名字/空邀请不发
  assert.equal(ses.inviteTrade(0, ""), false);
  assert.equal(ses.inviteTrade(0, "甲"), true);
  // 收到邀请后回复首条同意
  ses.handleFrame(frame(1,
    (w) => w.u32(777).string("对方")));
  assert.equal(events.at(-1).type,
               "trade-invite");
  assert.equal(ses.replyFirstTradeInvite(true),
               true);
  assert.equal(ses.privateDeals.invites.size, 0);
  assert.equal(ses.replyFirstTradeInvite(true),
               false);
  // 开窗后放物/货币/锁定
  ses.handleFrame(frame(3, (w) => w.u32(777)
    .string("对方").i32(84).i8(5)));
  assert.equal(ses.putTradeItem(2, 1.5), true);
  assert.equal(ses.setTradeMoney(4, 88), true);
  assert.equal(ses.lockTrade(), true);
  // 未收到 13/8 前确认不发 (isLock 权威
  // 是下行, 本地发锁定不置位)
  assert.equal(ses.confirmTrade(), false);
  ses.handleFrame(frame(8,
    (w) => w.bool(true).bool(false)));
  assert.equal(ses.confirmTrade(), true);
  // 已锁定放物不发
  assert.equal(ses.putTradeItem(0, 2.5), false);
  // 13/9 关闭自动回发 13/6
  const before = sent.length;
  ses.handleFrame(frame(9));
  assert.equal(events.at(-1).type,
               "trade-closed");
  assert.equal(sent.length, before + 1);
  const last = decodeClientPacket(sent.at(-1));
  assert.deepEqual([last.sys, last.msg],
                   [13, 6]);
  // 发送序列核对
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[13, 1], [13, 2], [13, 3], [13, 4],
       [13, 5], [13, 7], [13, 6]]);
  // 参数域校验
  assert.throws(() => ses.putTradeItem(5, 1),
                RangeError);
  assert.throws(() => ses.setTradeMoney(2, 1),
                RangeError);
  assert.throws(() => ses.setTradeMoney(1, -1),
                RangeError);
  assert.throws(() => ses.inviteTrade(-1, ""),
                RangeError);
  // 未注册 msg 计数忽略
  const unk = ses.store.unknownCount;
  ses.handleFrame(frame(11));
  assert.equal(ses.store.unknownCount, unk + 1);
});

test("config_tables taxconfig 与 denyDeal", () => {
  const tables = makeTables();
  const tax = tables.taxConfig();
  assert.deepEqual([tax.Jiaodemand, tax.tax,
    tax.openlv], [[3, 3], 3, 1]);
  assert.match(tax.rule2, /私人交易/);
  assert.equal(tables.itemView(1).denyDeal, 1);
  assert.equal(tables.itemView(100).denyDeal,
               null);
  assert.equal(new ConfigTables({})
                 .taxConfig(), null);
});

test("交易面板邀请/格子/汇总/未下发态", () => {
  const nowRef = { t: 100000 };
  const store = mkStore(nowRef);
  const bare = privateDealsPanelStateFor({
    deals: store, open: true,
    nowMs: nowRef.t });
  assert.match(bare.detailText, /未下发/);
  assert.equal(bare.summaryText, "未在交易");
  store.apply(13, 1, readerOf(
    new Writer().u32(777).string("对方")));
  let panel = privateDealsPanelStateFor({
    deals: store, tables: makeTables(),
    open: true, nowMs: nowRef.t });
  assert.match(panel.invites[0].display,
               /对方 邀请交易 剩余30秒/);
  openTrade(store);
  const w = new Writer().bool(true).i8(1).i8(0);
  writeItem(w);
  store.apply(13, 4, readerOf(w));
  store.apply(13, 6, readerOf(
    new Writer().bool(true).i8(1).i32(5000)));
  store.apply(13, 8, readerOf(
    new Writer().bool(true).bool(true)));
  panel = privateDealsPanelStateFor({
    deals: store, tables: makeTables(),
    open: true, nowMs: nowRef.t });
  assert.match(panel.summaryText,
    /与对方 5转Lv\.84 交易中 我:金币5000 元宝0 已锁定/);
  assert.match(panel.myRows[0].display,
               /我格0: 裁决之杖 \[极\]/);
  assert.match(panel.detailText,
               /series1\.5 品质3 强化5/);
  assert.equal(panel.isDeals, true);
});

test("fixture 两份均无 sys13 真实帧 (验证口径)", () => {
  const zero = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-zero-20261222.json",
    import.meta.url), "utf8"));
  assert.equal(zero.fixtureA
    .filter((f) => f.sys === 13).length, 0);
  const combat = JSON.parse(fs.readFileSync(new URL(
    "../fixtures/capture-combat-zero-20261223.json",
    import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 13).length, 0);
});
