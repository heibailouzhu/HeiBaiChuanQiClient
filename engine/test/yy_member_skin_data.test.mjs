// YY 会员窗三宿主 1:1 数据
// 赋值测试: 事件序列喂状态
// 机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// yymember=sample[0-2|-empty]。
// 样本 YYVIPConfig/YYMemberInfo
// 为合成 (真实为空表)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  YY_MEMBER_SKIN,
  YY_MEMBER_GIFT_SKIN,
  YY_MEMBER_NEW_SKIN,
  YY_MEMBER_TEXTS,
  yyMemberBit,
  yyMemberRedCount,
  yyMemberGiftItemState,
  yyMemberNewItemState,
  yyMemberSkinData,
  yyMemberListItemsFor,
  applyYyMemberSkinData,
  yyMemberSkinSignature,
} from "../src/yy_member_skin_data.mjs";

// 合成样本: 会员5级, 新服
// index1已领(bit1), 每日
// index2已领, 每周未领
const cfg = {
  newServerGiftDisplay: {
    0: [
      { index: 1, viplvl: 1,
        YYdesc: "会员专属", itemDesc: "新服礼一",
        item: { id: 101, type: 0, count: 1 } },
      { index: 2, viplvl: 3,
        itemDesc: "新服礼二",
        titleImg: "YY_t_gift2" }],
    1: [
      { index: 3, viplvl: 4,
        item: { id: 102, type: 0, count: 1 } },
      { index: 4, viplvl: 6,
        item: { id: 103, type: 0, count: 1 } }],
    2: [
      { index: 5, viplvl: 7,
        item: { id: 104, type: 0, count: 1 } },
      { index: 6, viplvl: 8,
        item: { id: 105, type: 0, count: 1 } }] },
  dailyGiftDisplay: {
    a: { type: 1, index: 1, viplvl: 1,
      item: { id: 101, type: 0, count: 1 },
      itemDesc: "每日一", yyDesc: "会员价",
      originalprice: 100, yb: 10 },
    b: { type: 1, index: 2, viplvl: 3,
      item: { id: 999, type: 0, count: 1 } },
    c: { type: 1, index: 3, viplvl: 9,
      item: { id: 102, type: 0, count: 1 } } },
  weeklyGiftDisplay: {
    a: { type: 2, index: 1, viplvl: 2,
      item: { id: 103, type: 0, count: 1 },
      originalprice: 0, yb: 50 },
    b: { type: 2, index: 2, viplvl: 5,
      item: { id: 104, type: 0, count: 1 } },
    c: { type: 3, index: 3, viplvl: 1,
      item: { id: 105, type: 0, count: 1 } } },
};
const vipEnv = {
  yyMemberInfo: { isYYVip: true,
    YYVipLv: 5, newServerGift: 0b01,
    everyDayGift: 0b10, everyWeekGift: 0 },
  yyVipConfig: cfg,
  stdItems: { 101: { name: "样本剑" },
    102: { name: "样本甲" } },
};

test("空态未赋值: 三皮肤尺寸, curIndex-1, 未赋值10", () => {
  const d = yyMemberSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(YY_MEMBER_SKIN.width, 1027);
  assert.equal(YY_MEMBER_SKIN.height, 690);
  assert.equal(YY_MEMBER_GIFT_SKIN.width, 259);
  assert.equal(YY_MEMBER_GIFT_SKIN.height, 365);
  assert.equal(YY_MEMBER_NEW_SKIN.width, 207);
  assert.equal(d.className, "YYMemberWin");
  assert.equal(d.curIndex, -1);
  assert.equal(d.unassigned, 10);
  assert.equal(yyMemberBit(0b101, 3), 1);
  assert.equal(yyMemberBit(undefined, 1), 0);
});

test("initUI设两renderer; 部件缺失抛", () => {
  const d = yyMemberSkinData({
    events: [{ type: "initUI" }] });
  assert.equal(d.branch, "initUI");
  const bad = yyMemberSkinData({
    hosts: { tabBar: false },
    events: [{ type: "initUI" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "tabBar.itemRenderer");
});

test("open会员: 等级图YY_t_hy5, 新服页三页签, gift两宿主赋值, 红点亮", () => {
  const d = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.equal(d.yyMemberGrpVisible, true);
  assert.equal(d.openYyGrpVisible, false);
  assert.equal(d.yyLvSource, "YY_t_hy5");
  assert.deepEqual(d.tabData.map((t) => t.icon),
    ["kf_fanye_xfhl", "kf_fanye_rcfl"]);
  assert.deepEqual(d.tabBarData.map((t) => t.txt),
    [YY_MEMBER_TEXTS.tab113,
     YY_MEMBER_TEXTS.tab114,
     YY_MEMBER_TEXTS.tab115]);
  assert.equal(d.giftGrpVisible, true);
  assert.equal(d.fuliGrpVisible, false);
  assert.equal(d.giftData[0].index, 1);
  assert.equal(d.giftData[1].index, 2);
  // index1已领: 钮隐已领图显 label残留
  assert.equal(d.giftStates[0].buyVisible, false);
  assert.equal(
    d.giftStates[0].receiveImgVisible, true);
  assert.equal(d.giftStates[0].buyLabel, "购 买");
  // index2可领: 领取+红点, titleImg显itemData隐
  assert.equal(d.giftStates[1].buyLabel, "领 取");
  assert.equal(d.giftStates[1].redPointVisible, true);
  assert.equal(d.giftStates[1].titleImgSource,
    "YY_t_gift2");
  assert.equal(d.giftStates[1].itemDataVisible,
    false);
  // updateYYRed(2,1) 可领未领 → 主红点亮
  assert.equal(d.redPointVisible, true);
  assert.deepEqual(d.tabBarReds, [1, 1, 0]);
  assert.equal(d.unassigned, 0);
});

test("open非会员/info缺: openYyGrp显, YYLvImg未赋值残留", () => {
  const d = yyMemberSkinData({
    env: { yyMemberInfo: { isYYVip: false,
      YYVipLv: 0 }, yyVipConfig: cfg },
    events: [{ type: "open" }] });
  assert.equal(d.openYyGrpVisible, true);
  assert.equal(d.yyMemberGrpVisible, false);
  assert.equal(d.yyLvSource, "YY_t_hy1");
  assert.equal(d.unassigned, 1);
  assert.equal(d.giftStates[0].buyLabel,
    "开通并领取");
  assert.equal(d.redPointVisible, false);
  const none = yyMemberSkinData({
    env: { yyVipConfig: cfg },
    events: [{ type: "open" }] });
  assert.equal(none.openYyGrpVisible, true);
  assert.equal(none.giftStates[1].buyLabel,
    "开通并领取");
});

test("真实空表: 五宿主全不赋值残留, 不抛", () => {
  const d = yyMemberSkinData({
    env: { yyMemberInfo: vipEnv.yyMemberInfo,
      yyVipConfig: {} },
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "tabBarChange", index: 1 }] });
  assert.equal(d.threw, false);
  assert.deepEqual(d.giftData, [null, null]);
  assert.deepEqual(d.fuliData,
    [null, null, null]);
  assert.equal(d.giftStates[0].assigned, false);
  assert.equal(d.redPointVisible, false);
});

test("tabTouch1日常福利: 每日三宿主三态, tabBar两条index4/5红点恒0", () => {
  const d = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d.giftGrpVisible, false);
  assert.equal(d.fuliGrpVisible, true);
  assert.deepEqual(d.tabBarData.map((t) => t.index),
    [4, 5]);
  // 每日/每周页签 updateYYRed 不查 → 恒0
  assert.deepEqual(d.tabBarReds, [0, 0]);
  // a可领购买+标题查StdItems+价格文案
  assert.equal(d.fuliStates[0].buyLabel, "购 买");
  assert.equal(d.fuliStates[0].title, "样本剑");
  assert.equal(d.fuliStates[0].originalPrice,
    "原价：      100");
  assert.equal(d.fuliStates[0].curPrice,
    "现价：      10");
  assert.equal(d.fuliStates[0].yyDesc, "会员价");
  // b已领 label残留, StdItems缺title残留空
  assert.equal(d.fuliStates[1].buyVisible, false);
  assert.equal(d.fuliStates[1].title, "");
  // c等级不足升级并购买
  assert.equal(d.fuliStates[2].buyLabel,
    "升级并购买");
});

test("tabBarChange每周: originalprice0不赋残留, type3条目照常赋值", () => {
  const first = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 }] });
  const d = yyMemberSkinData({
    prev: first, env: vipEnv,
    events: [{ type: "tabBarChange", index: 1 }] });
  assert.equal(d.fuliData[0].type, 2);
  // originalprice=0 假不赋, 残留每日原价
  assert.equal(d.fuliStates[0].originalPrice,
    "原价：      100");
  assert.equal(d.fuliStates[0].curPrice,
    "现价：      50");
  assert.equal(d.fuliStates[2].buyLabel, "购 买");
});

test("clickGift: 已领noop/可领send_25_7/不足openYYVip透出", () => {
  const claimed = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 0 }] });
  assert.equal(claimed.action, "noopClaimed");
  assert.equal(claimed.sendCount, 0);
  const ok = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "clickGift", index: 1 }] });
  assert.equal(ok.lastSend, "send_25_7");
  assert.deepEqual(ok.pendingSegments,
    ["send25_7"]);
  const low = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabBarChange", index: 2 },
      { type: "clickGift", index: 0 }] });
  assert.equal(low.action, "openYYVip");
  assert.deepEqual(low.pendingSegments,
    ["openYYVip"]);
  assert.equal(low.giftStates[0].buyLabel,
    "升级并领取");
});

test("clickFuli: type1 send_25_8/type2 send_25_9/type3无支noop/已领noop", () => {
  const daily = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "clickFuli", index: 0 },
      { type: "clickFuli", index: 1 }] });
  assert.equal(daily.lastSend, "send_25_8");
  assert.equal(daily.sendCount, 1);
  assert.equal(daily.action, "noopClaimed");
  const weekly = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "tabBarChange", index: 1 },
      { type: "clickFuli", index: 0 },
      { type: "clickFuli", index: 2 }] });
  assert.equal(weekly.lastSend, "send_25_9");
  assert.equal(weekly.action, "noopType");
  assert.equal(weekly.sendCount, 1);
});

test("非会员点宿主/openYYBtn: openYYVip只透出, data缺也不抛", () => {
  const d = yyMemberSkinData({
    env: { yyVipConfig: {} },
    events: [{ type: "open" },
      { type: "clickGift", index: 0 },
      { type: "clickOpenYY" },
      { type: "clickClose" }] });
  assert.equal(d.threw, false);
  assert.deepEqual(d.pendingSegments,
    ["openYYVip", "closeView:self"]);
  // 会员但 data 缺 → data.index 抛
  const bad = yyMemberSkinData({
    env: { yyMemberInfo: vipEnv.yyMemberInfo,
      yyVipConfig: {} },
    events: [{ type: "open" },
      { type: "clickGift", index: 0 }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "data.index");
});

test("updatePag溢出抛: gift第3条/fuli第4条, cfg null日常页抛", () => {
  const over = { ...cfg,
    newServerGiftDisplay: { 0: [
      { index: 1, viplvl: 1 },
      { index: 2, viplvl: 1 },
      { index: 3, viplvl: 1 }] } };
  const d = yyMemberSkinData({
    env: { ...vipEnv, yyVipConfig: over },
    events: [{ type: "open" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "giftItem2.data");
  const over2 = { ...cfg, dailyGiftDisplay: {
    a: { type: 1, index: 1, viplvl: 1 },
    b: { type: 1, index: 2, viplvl: 1 },
    c: { type: 1, index: 3, viplvl: 1 },
    d: { type: 1, index: 4, viplvl: 1 } } };
  const d2 = yyMemberSkinData({
    env: { ...vipEnv, yyVipConfig: over2 },
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d2.throwStage, "fuliItem3.data");
  const nul = yyMemberSkinData({
    env: { yyMemberInfo: vipEnv.yyMemberInfo,
      yyVipConfig: null },
    events: [{ type: "open" }] });
  assert.equal(nul.threw, false);
  const nul2 = yyMemberSkinData({
    env: { yyMemberInfo: vipEnv.yyMemberInfo,
      yyVipConfig: null },
    events: [{ type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(nul2.throwStage,
    "yyVipConfig.dailyGiftDisplay");
});

test("setOpenIndex其余idx: 两组全显tabBar残留; tabChanging prevent", () => {
  const d = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "tabTouch", index: 5 }] });
  assert.equal(d.giftGrpVisible, true);
  assert.equal(d.fuliGrpVisible, true);
  assert.equal(d.tabBarData.length, 3);
  assert.equal(d.tabBarSelected, 0);
  const ch = yyMemberSkinData({
    events: [{ type: "tabChanging", index: 1 },
      { type: "tabChanging", index: 2 }] });
  assert.equal(ch.prevented, true);
});

test("GiftItem双真怪癖: titleImg+item同真双不可见; desc大小写", () => {
  const s = yyMemberGiftItemState(
    { index: 9, viplvl: 1,
      titleImg: "YY_x", item: { id: 1 },
      YYdesc: "大写", yyDesc: "小写不读" },
    vipEnv);
  assert.equal(s.itemDataVisible, false);
  assert.equal(s.titleImgVisible, false);
  assert.equal(s.yyDesc, "大写");
  const n = yyMemberNewItemState(
    { type: 1, index: 9, viplvl: 1,
      YYdesc: "大写不读", yyDesc: "小写" },
    vipEnv);
  assert.equal(n.yyDesc, "小写");
  // data 假残留
  const prev = yyMemberGiftItemState(
    { index: 2, viplvl: 1, itemDesc: "旧" },
    vipEnv);
  const kept = yyMemberGiftItemState(
    null, vipEnv, prev);
  assert.equal(kept.itemDesc, "旧");
  assert.equal(kept.buyLabel, "领 取");
});

test("updateYYRed type2: 只查1-3, 非会员/已领/等级不足恒0", () => {
  assert.equal(yyMemberRedCount(1, vipEnv), 1);
  assert.equal(yyMemberRedCount(2, vipEnv), 1);
  assert.equal(yyMemberRedCount(3, vipEnv), 0);
  assert.equal(yyMemberRedCount(4, vipEnv), 0);
  assert.equal(yyMemberRedCount(5, vipEnv), 0);
  assert.equal(yyMemberRedCount(1,
    { yyVipConfig: cfg }), 0);
  assert.equal(yyMemberRedCount(1,
    { yyMemberInfo: { isYYVip: true,
        YYVipLv: 5, newServerGift: 0b11 },
      yyVipConfig: cfg }), 0);
});

test("post25_10双绑updatePag+updateRed; close解绑重开重绑", () => {
  const d = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "open" },
      { type: "post25_10" },
      { type: "close" },
      { type: "clickClose" }] });
  assert.equal(d.branch, "clickCloseUnbound");
  assert.equal(d.boundClose, false);
  assert.equal(d.redPointVisible, true);
  const re = yyMemberSkinData({
    prev: d, env: vipEnv,
    events: [{ type: "open" }] });
  assert.equal(re.boundClose, true);
  assert.equal(re.boundTabBar, true);
});

test("apply仿真皮肤: 主窗/页签/固定宿主赋值与source命中", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="YYMemberWinSkin" width="1027" height="690" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Button id="closeBtn" x="931" y="56" width="61" height="57"/>
  <e:TabBar id="tab" itemRendererSkinName="CrossServerTabSkin"><e:layout><e:VerticalLayout/></e:layout></e:TabBar>
  <app:RedDotControl id="redPoint" visible="false"/>
  <e:Group id="infoGrp" width="878" height="556">
    <e:Group id="YYmemberGrp" visible="false"><e:Image id="YYLvImg" source="YY_t_hy1"/></e:Group>
    <e:Group id="openYyGrp" visible="false"><e:Button id="openYYBtn" width="118" height="48"/></e:Group>
    <e:Scroller id="btnScroller" width="185" height="388">
      <e:TabBar id="tabBar" itemRendererSkinName="YYLobbyPrivilegesTabSkin"><e:layout><e:VerticalLayout gap="8"/></e:layout></e:TabBar>
    </e:Scroller>
    <e:Group id="giftGrp" width="643" height="382">
      <app:YYMemberGiftItem id="giftItem0" skinName="YYMemberGiftItemSkin"/>
      <app:YYMemberGiftItem id="giftItem1" skinName="YYMemberGiftItemSkin"/>
    </e:Group>
    <e:Group id="fuliGrp" width="643" height="382">
      <app:YYMemberNewServerItem id="fuliItem0" skinName="YYMemberNewServerItemSkin"/>
      <app:YYMemberNewServerItem id="fuliItem1" skinName="YYMemberNewServerItemSkin"/>
      <app:YYMemberNewServerItem id="fuliItem2" skinName="YYMemberNewServerItemSkin"/>
    </e:Group>
  </e:Group>
</e:Skin>`);
  const sub = (cls, body) => parseExmlSkin(
    `<?xml version="1.0"?><e:Skin class="${cls}" width="200" height="100" xmlns:e="http://ns.egret.com/eui">${body}</e:Skin>`);
  const skins = {
    CrossServerTabSkin: sub("CrossServerTabSkin",
      `<e:Image id="iconDisplay" source="kf_fanye_xfhl"/>`),
    YYLobbyPrivilegesTabSkin: sub(
      "YYLobbyPrivilegesTabSkin",
      `<e:Label id="labelDisplay" text=""/><e:Image id="redPoint" source="YY_yq_jiang" visible="false"/>`),
    YYMemberGiftItemSkin: sub("YYMemberGiftItemSkin",
      `<e:Button id="buyBtn" label="购 买" width="113" height="46"/><e:Image id="receiveImg" source="apay_yilingqu"/><e:Image id="redPoint" source="YY_yq_jiang" visible="false"/><e:Label id="itemDesc" text=""/><e:Label id="YYDesc" text=""/>`),
    YYMemberNewServerItemSkin: sub(
      "YYMemberNewServerItemSkin",
      `<e:Button id="buyBtn" label="购 买" width="113" height="46"/><e:Image id="receiveImg" source="apay_yilingqu"/><e:Label id="title" text=""/><e:Label id="originalPrice" text=""/><e:Label id="curPrice" text=""/>`),
  };
  const data = yyMemberSkinData({
    env: vipEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  const list = buildDrawList(skin, {
    skinFor: (name) => skins[name] ?? null,
    listItemsFor: yyMemberListItemsFor(data),
  });
  const resIndex = { sheets: new Map(),
    index: new Map([
    ["apay_bg2_png", { url: "a.png" }],
    ["YY_t_hy5", { url: "b.png" }],
    ["apay_yilingqu", { url: "c.png" }],
    ["YY_yq_jiang", { url: "d.png" }],
    ["kf_fanye_xfhl", { url: "e.png" }],
    ["kf_fanye_rcfl", { url: "f.png" }],
  ]) };
  const stats = applyYyMemberSkinData(
    list, data, { resIndex });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  assert.ok(stats.sourceHit >= 6);
  const lv = list.items.find(
    (i) => i.id === "YYLvImg");
  assert.equal(lv.source, "YY_t_hy5");
  const fuli0 = list.items.find((i) =>
    i.path.includes("fuliItem0")
    && i.id === "originalPrice");
  assert.equal(fuli0.text, "原价：      100");
  assert.ok(yyMemberSkinSignature(data)
    .includes("YYMemberWin"));
  assert.equal(yyMemberSkinSignature(null),
    "none");
});
