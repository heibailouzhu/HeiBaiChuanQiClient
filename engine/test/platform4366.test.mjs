// 平台福利 sys32: 两份
// fixture 均无 sys32 真实
// 帧, 全部合成包验证 (布局
// 核旧 FuLi4366Mgr + 各渠道
// Info/Data 类), 真实字节
// 待楼主批准零区实测。
// 渠道外链/下载/绑手机/
// 实名/上报不复刻。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         PLATFORM4366_SEND_LAYOUTS,
         encodePlatform4366 }
  from "../src/codec.mjs";
import { Platform4366Store,
         PLATFORM_INFO_LAYOUTS,
         SHARED_MSG_PLATFORM,
         platformKeyOf, valueAtBit,
         fuli4366Red, qqGiftRed }
  from "../src/platform4366.mjs";
import { platform4366PanelStateFor }
  from "../src/platform4366_panel.mjs";
import { GameSession }
  from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());

test("32/1 4366礼包字段序/宽度+红点", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 1, readerOf(
    new Writer().i8(1).i8(0).i8(1)
      .i16(7).u32(0b101).i8(1)));
  assert.deepEqual(
    [ev.kind, ev.remaining], ["gift4366", 0]);
  assert.deepEqual(store.gift4366, {
    isWxGift: 1, isPhoneGift: 0,
    isCardGift: 1, loginDayNum: 7,
    isLoginGift: 5, isMicro: 1 });
  // readByte 有符号
  const ev2 = new Platform4366Store()
    .apply(32, 4, readerOf(
      new Writer().u8(0xff)));
  assert.equal(ev2.info.isWxGift, -1);
  assert.equal(valueAtBit(5, 1), 1);
  assert.equal(valueAtBit(5, 2), 0);
  assert.equal(valueAtBit(5, 3), 1);
  const red = fuli4366Red(store.gift4366, {
    isBingPhone: 1,
    loginConfig: [{ day: 1 }, { day: 3 },
                  { day: 7 }] });
  // 绑手机未领+已绑=红; 实名已领;
  // 登录礼需绑手机+实名都已领才判
  assert.deepEqual(red, { 1: 1, 2: 0, 3: 0 });
  const red2 = fuli4366Red(
    { ...store.gift4366, isPhoneGift: 1 },
    { loginConfig: [{ day: 1 },
                    { day: 2 }] });
  assert.equal(red2[3], 1);
});

test("32/2 QQ礼包+红点位图", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 2, readerOf(
    new Writer().i8(0).i8(1).u32(0b10)));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(store.qqGift, {
    isActiveGift: 0, ifRegisterGift: 1,
    isLevelGift: 2 });
  assert.deepEqual(qqGiftRed(store.qqGift, {
    level: 50,
    levelConfig: [{ level: 10 },
                  { level: 30 }] }),
    { 1: 0, 2: 1, 3: 1 });
});

test("32/3 360 三字节+红点/32/4 7game", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 3, readerOf(
    new Writer().i8(0).i8(1).i8(0)));
  assert.deepEqual(
    [ev.remaining, ev.redDawanjia,
     ev.redAttestation], [0, true, true]);
  const ev4 = store.apply(32, 4, readerOf(
    new Writer().i8(1)));
  assert.deepEqual(
    [ev4.kind, store.fuli7game.isWxGift],
    ["fuli7game", 1]);
});

test("32/5 鲁大师 16 字段序", () => {
  const store = new Platform4366Store();
  const w = new Writer();
  [3, 2, 1, 1, 0, 1, 0, 1, 0]
    .forEach((v) => w.i8(v));
  w.u32(11).u32(22).u32(33).u32(44)
    .i8(1).i8(0).u32(55);
  const ev = store.apply(32, 5, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(store.luDaShi, {
    vipLevel: 3, plusLevel: 2,
    bindPhone: 1, fcm: 1,
    sVipGiftFlag: 0, gameBoxGiftFlag: 1,
    phoneBindGiftFlag: 0,
    weChatGiftFlag: 1, fcmGiftFlag: 0,
    vipTitleFlag: 11, vipGiftFlag: 22,
    memberTitleFlag: 33,
    memberGiftFlag: 44,
    memberDailyGiftFlag: 1,
    gameBoxDailyGiftFlag: 0,
    gameBoxLevelGiftFlag: 55 });
});

test("32/15 37 全量含丢弃字节+16-20 更新", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 15, readerOf(
    new Writer().i8(1).i8(9).i8(0)
      .i32(0b110).i32(0b101)));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(store.fuli37, {
    bindPhone: 0, dayGiftFlag: 5,
    levelGiftFlag: 6, bindingGiftFlag: 0,
    indulgeGiftFlag: 0, microGiftFlag: 1,
    unknownByte: 9 });
  // flag!=1 不置位
  let u = store.apply(32, 17, readerOf(
    new Writer().i8(0)));
  assert.deepEqual(
    [u.applied, store.fuli37.indulgeGiftFlag],
    [false, 0]);
  u = store.apply(32, 17, readerOf(
    new Writer().i8(1)));
  assert.deepEqual(
    [u.applied, store.fuli37.indulgeGiftFlag],
    [true, 1]);
  u = store.apply(32, 19, readerOf(
    new Writer().i8(1).i32(0b111)));
  assert.equal(store.fuli37.dayGiftFlag, 7);
  u = store.apply(32, 20, readerOf(
    new Writer().i8(2).i32(99)));
  assert.deepEqual(
    [u.applied, store.fuli37.levelGiftFlag],
    [false, 6]);
  // 未建先更新: orphan 透出不崩
  const orphan = new Platform4366Store()
    .apply(32, 16, readerOf(
      new Writer().i8(1)));
  assert.equal(orphan.orphan, true);
});

test("32/24 搜狗全量+25-29 更新", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 24, readerOf(
    new Writer().i8(5).i8(0).i8(0).i8(1)
      .i32(3).i32(7).i8(0)));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(store.sogou, {
    loginDays: 5, isWxGift: 0,
    microGiftFlag: 0, noviceGiftFlag: 1,
    loginGiftFlag: 3, levelGiftFlag: 7,
    phoneBindGiftFlag: 0 });
  store.apply(32, 25, readerOf(
    new Writer().i8(1)));
  store.apply(32, 27, readerOf(
    new Writer().i8(1).i32(15)));
  const u = store.apply(32, 29, readerOf(
    new Writer().i8(0)));
  assert.deepEqual(
    [store.sogou.microGiftFlag,
     store.sogou.loginGiftFlag,
     u.applied,
     store.sogou.phoneBindGiftFlag],
    [1, 15, false, 0]);
});

test("32/35 酷25 字段序", () => {
  const store = new Platform4366Store();
  const ev = store.apply(32, 35, readerOf(
    new Writer().u32(100).i8(1).i8(2)
      .i8(1).u32(50).i8(0)));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(store.ku25, {
    todayPayNum: 100, boxDown: 1,
    isCard: 2, everyDayLogin: 1,
    everyDayPay: 50, wxGift: 0 });
});

test("共用下行按 pfId 布局读/未知 pf 不读", () => {
  assert.deepEqual(
    Object.keys(SHARED_MSG_PLATFORM)
      .map(Number),
    [38, 40, 42, 44, 46, 48, 51, 56, 61]);
  assert.equal(platformKeyOf(10019),
               "qidian");
  assert.equal(platformKeyOf(10001), null);
  // 起点 38: 三 i8
  const qd = new Platform4366Store(
    { pfId: 10019 });
  let ev = qd.apply(32, 38, readerOf(
    new Writer().i8(1).i8(0).i8(1)));
  assert.deepEqual(
    [ev.platform, ev.mismatch,
     ev.remaining], ["qidian", false, 0]);
  assert.deepEqual(qd.platform, {
    phoneBindState: 1, svipGiftFlag: 0,
    phoneBindGiftFlag: 1 });
  // 顺网 56: f64+i8x5+f64
  const sw = new Platform4366Store(
    { pfId: 10036 });
  ev = sw.apply(32, 56, readerOf(
    new Writer().f64(7).i8(1).i8(0)
      .i8(1).i8(0).i8(3).f64(15)));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(
    [sw.platform.loginDays,
     sw.platform.boxLoginGiftFlag,
     sw.platform.boxLevelGiftFlag],
    [7, 3, 15]);
  // 迅玩 61: 三 u32
  const xw = new Platform4366Store(
    { pfId: 10037 });
  xw.apply(32, 61, readerOf(
    new Writer().u32(1).u32(2).u32(3)));
  assert.deepEqual(xw.platform, {
    memberTitleGiftFlag: 1,
    memberPrivilegeGiftFlag: 2,
    memberDailyGiftFlag: 3 });
  // 飞火空 readFuliInfo 不读
  const fh = new Platform4366Store(
    { pfId: 10026 });
  ev = fh.apply(32, 44, readerOf(
    new Writer().i8(1).i8(2)));
  assert.deepEqual(
    [ev.platform, ev.mismatch,
     ev.remaining], ["feihuo", true, 2]);
  // 未知 pf 整包不读
  const unk = new Platform4366Store();
  ev = unk.apply(32, 38, readerOf(
    new Writer().i8(1).i8(2).i8(3)));
  assert.deepEqual(
    [ev.platform, ev.unread,
     ev.expectedPlatform, ev.remaining],
    [null, true, "qidian", 3]);
  // msg 与 pf 渠道不一致按 pf 读
  const mis = new Platform4366Store(
    { pfId: 10020 });
  ev = mis.apply(32, 38, readerOf(
    new Writer().i8(1)));
  assert.deepEqual(
    [ev.platform, ev.mismatch,
     ev.remaining], ["yaodou", true, 0]);
  // 10 渠道布局齐
  assert.deepEqual(
    Object.keys(PLATFORM_INFO_LAYOUTS)
      .sort(),
    ["feihuo", "game2", "iqiyi",
     "kuaiwan", "pf2144", "qidian",
     "shunwang", "tanwan", "xunwan",
     "yaodou"]);
  // 未注册 msg/sys 返回 null
  assert.equal(unk.apply(32, 6,
    readerOf(new Writer())), null);
  assert.equal(unk.apply(31, 1,
    readerOf(new Writer())), null);
});

test("codec 46 发送布局字节", () => {
  const msgs = Object.keys(
    PLATFORM4366_SEND_LAYOUTS).map(Number);
  assert.equal(msgs.length, 46);
  const check = (msg, args, payload) => {
    const d = decodeClientPacket(
      encodePlatform4366(7, 0, msg, ...args));
    assert.deepEqual([d.sys, d.msg],
                     [32, msg]);
    const rest = [];
    while (d.payload.remaining > 0)
      rest.push(d.payload.u8());
    assert.deepEqual(rest, payload);
  };
  check(1, [], []);
  check(2, [7], [7]);
  check(13, [4, 3, 2], [4, 3, 2]);
  check(14, [1, 1], [1, 1]);
  // 15: vip/loginWay/0/fcm 四 i32
  check(15, [3, 1, 1],
    [3, 0, 0, 0, 1, 0, 0, 0,
     0, 0, 0, 0, 1, 0, 0, 0]);
  check(36, [4, 9], [4, 9]);
  check(36, [1], [1, 0]); // 第二参默认0
  check(43, [2], [2]);
  check(45, [], []); // 死发送
  check(61, [2, 3], [2, 3]);
  assert.throws(() =>
    encodePlatform4366(7, 0, 21),
    RangeError);
});

test("会话派发+API 校验+按 pf 查询", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b) });
  ses.state = "in-game";
  ses.salt = 0x1234;
  ses.requestPlatform4366(2, 7);
  ses.requestPlatform4366(36, 1);
  assert.equal(ses.setPlatform4366(10021),
               "hu37");
  ses.requestPlatform4366Query(
    { loginWay: 1, vipLevel: 3, fcm: 1 });
  ses.setPlatform4366(10023);
  ses.requestPlatform4366Query(
    { loginWay: 2 });
  ses.setPlatform4366(null);
  ses.requestPlatform4366Query();
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[32, 2], [32, 36], [32, 15],
       [32, 24], [32, 1]]);
  assert.throws(() =>
    ses.requestPlatform4366(21), RangeError);
  assert.throws(() =>
    ses.requestPlatform4366(2), RangeError);
  assert.throws(() =>
    ses.requestPlatform4366(2, 128),
    RangeError);
  assert.throws(() =>
    ses.requestPlatform4366(2, 1.5),
    RangeError);
  assert.throws(() =>
    ses.requestPlatform4366(1, 1),
    RangeError);
  // 下行派发进 store (pf=sogou 读 24)
  const f = new Writer().u16(0x1234)
    .u8(32).u8(24).i8(5).i8(0).i8(0)
    .i8(1).i32(3).i32(7).i8(0).bytes();
  const ev = ses.handleFrame(f);
  assert.deepEqual(
    [ev.type, ev.kind,
     ses.platform4366.sogou.loginDays],
    ["platform4366", "sogou", 5]);
  ses.state = "roles";
  assert.throws(() =>
    ses.requestPlatform4366(1), /in state/);
});

test("面板行/红点/未下发/查询 msg", () => {
  const store = new Platform4366Store(
    { pfId: 10004 });
  let panel = platform4366PanelStateFor({
    store, open: true });
  assert.match(panel.summaryText, /未下发/);
  assert.equal(panel.queryMsg, 1);
  store.apply(32, 1, readerOf(
    new Writer().i8(0).i8(0).i8(0)
      .i16(3).u32(0).i8(0)));
  store.apply(32, 35, readerOf(
    new Writer().u32(10).i8(0).i8(0)
      .i8(0).u32(0).i8(0)));
  panel = platform4366PanelStateFor({
    store, open: true, isBingPhone: 1 });
  assert.equal(panel.rows.length, 2);
  assert.equal(panel.rows[0].red, 1);
  assert.match(panel.rows[0].display,
               /4366 微信未领/);
  assert.match(panel.rows[1].display,
               /酷25 今日充值10/);
  const sw = new Platform4366Store(
    { pfId: 10036 });
  assert.equal(platform4366PanelStateFor({
    store: sw }).queryMsg, 55);
});

test("fixture 无 sys32 帧 (合成验证明示)", () => {
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  assert.equal(zero.fixtureA.filter(
    (f) => f.sys === 32).length, 0);
  const combat = JSON.parse(
    fs.readFileSync(new URL(
      "../fixtures/capture-combat-zero-20261223.json",
      import.meta.url), "utf8"));
  assert.equal(combat.frames.filter(
    (f) => f.sys === 32).length, 0);
});
