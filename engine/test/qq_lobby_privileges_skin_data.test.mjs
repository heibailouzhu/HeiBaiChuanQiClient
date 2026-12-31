// QQ 大厅特权窗三宿主 1:1
// 数据赋值测试: 事件序列喂
// 状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// qqlobby=sample[0-2|-empty]。
// 样本 PlatformQQConfig/
// LoginQQConfig/QQGiftInfo/
// isQQpf 为合成 (真实空表、
// isQQpf 恒假)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  QQ_LOBBY_SKIN,
  QQ_LOBBY_TAB_SKIN,
  QQ_LOBBY_GIFT_SKIN,
  QQ_LOBBY_ENTRY,
  QQ_LOBBY_TEXTS,
  qqLobbyBit,
  qqLobbyRedCount,
  qqLobbyRuleIcon,
  qqLobbyGiftItemState,
  qqLobbyTabState,
  qqLobbyPrivilegesSkinData,
  qqLobbyListItemsFor,
  applyQqLobbySkinData,
  qqLobbySkinSignature,
} from "../src/qq_lobby_privileges_skin_data.mjs";

// 合成样本: QQ 平台 level50,
// 新手/每日未领, 成长
// id1已领(bit1)/id2可领/
// id3等级不足
const platformCfg = {
  reward1: [{ id: 101, type: 0, count: 1 },
    { id: 102, type: 0, count: 2 }],
  reward2: [{ id: 103, type: 0, count: 1 }],
};
const loginCfg = {
  a: { id: 1, level: 10,
    reward: [{ id: 101, type: 0, count: 1 }] },
  b: { id: 2, level: 30,
    reward: [{ id: 102, type: 0, count: 1 },
      { id: 103, type: 0, count: 2 }] },
  c: { id: 3, level: 99,
    reward: [{ id: 104, type: 0, count: 1 }] },
};
const qqEnv = {
  platformQQConfig: platformCfg,
  loginQQConfig: loginCfg,
  qqGiftInfo: { ifRegisterGift: 0,
    isActiveGift: 0, isLevelGift: 0b001 },
  level: 50, isQQpf: true, loginWay: 1,
};

test("空态未赋值: 三皮肤尺寸, curIndex-1, 未赋值10", () => {
  const d = qqLobbyPrivilegesSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(QQ_LOBBY_SKIN.width, 1027);
  assert.equal(QQ_LOBBY_SKIN.height, 690);
  assert.equal(QQ_LOBBY_TAB_SKIN.width, 185);
  assert.equal(QQ_LOBBY_TAB_SKIN.height, 59);
  assert.equal(QQ_LOBBY_GIFT_SKIN.width, 657);
  assert.equal(QQ_LOBBY_GIFT_SKIN.height, 115);
  assert.equal(QQ_LOBBY_ENTRY.id, 57);
  assert.equal(d.className,
    "QQLobbyPrivilegesWinView");
  assert.equal(d.curIndex, -1);
  assert.equal(d.unassigned, 10);
  assert.equal(qqLobbyBit(0b101, 3), 1);
  assert.equal(qqLobbyBit(undefined, 1), 0);
});

test("initUI设三renderer; 部件缺失抛", () => {
  const d = qqLobbyPrivilegesSkinData({
    events: [{ type: "initUI" }] });
  assert.equal(d.branch, "initUI");
  const bad = qqLobbyPrivilegesSkinData({
    hosts: { noviceList: false },
    events: [{ type: "initUI" }] });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "noviceList.itemRenderer");
});

test("open新手页QQ未领: 三页签type1, 钮up红点, send32_7透出", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.deepEqual(
    d.tabData.map((t) => t.txt),
    [QQ_LOBBY_TEXTS.tab193,
     QQ_LOBBY_TEXTS.tab194,
     QQ_LOBBY_TEXTS.tab195]);
  assert.deepEqual(
    d.tabData.map((t) => t.type), [1, 1, 1]);
  assert.equal(d.noviceGrpVisible, true);
  assert.equal(d.otherScrollerVisible, false);
  assert.equal(d.noviceTitleSource,
    "qqdt_xinshou_dabiaoti");
  assert.equal(d.noviceData.length, 2);
  assert.equal(d.receiveBtnVisible, true);
  assert.equal(d.receiveBtnState, "up");
  assert.equal(d.receiveImgVisible, false);
  assert.equal(d.redPointVisible, true);
  assert.equal(d.lastSend, "send_32_7");
  assert.deepEqual(d.tabBarReds, [1, 1, 1]);
});

test("真实恒假: 非QQ钮disabled, 红点恒0, 点领取Tips127", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: { ...qqEnv, isQQpf: false },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(d.receiveBtnState, "disabled");
  assert.equal(d.receiveBtnVisible, true);
  assert.equal(d.redPointVisible, false);
  assert.deepEqual(d.tabBarReds, [0, 0, 0]);
  assert.equal(d.tip, QQ_LOBBY_TEXTS.tips127);
  assert.equal(d.sendCount, 1);
  assert.equal(qqLobbyRedCount(1, 1, qqEnv), 1);
  assert.equal(qqLobbyRedCount(1, 1,
    { ...qqEnv, isQQpf: false }), 0);
  assert.equal(qqLobbyRuleIcon(qqEnv).showIcon,
    false);
  assert.equal(qqLobbyRuleIcon(qqEnv).redPoint, 1);
  assert.equal(qqLobbyRuleIcon(
    { ...qqEnv, isQQpf: false }).redPoint, 0);
});

test("新手领取send32_8; 已领图显钮隐再点静默; info缺Tips127", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(d.lastSend, "send_32_8");
  const claimed = qqLobbyPrivilegesSkinData({
    env: { ...qqEnv, qqGiftInfo: {
      ifRegisterGift: 1, isActiveGift: 1,
      isLevelGift: 0b111 } },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(claimed.receiveImgVisible, true);
  assert.equal(claimed.receiveBtnVisible, false);
  assert.equal(claimed.redPointVisible, false);
  assert.equal(claimed.action, "none");
  assert.equal(claimed.sendCount, 1);
  const noInfo = qqLobbyPrivilegesSkinData({
    env: { ...qqEnv, qqGiftInfo: null },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(noInfo.receiveBtnState,
    "disabled");
  assert.equal(noInfo.tip,
    QQ_LOBBY_TEXTS.tips127);
});

test("礼包位2三口径不一致: 显示未领钮红, 点击静默, 红点0", () => {
  const env = { ...qqEnv, qqGiftInfo: {
    ifRegisterGift: 2, isActiveGift: 2,
    isLevelGift: 0b111 } };
  const d = qqLobbyPrivilegesSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(d.receiveBtnVisible, true);
  assert.equal(d.receiveBtnState, "up");
  assert.equal(d.redPointVisible, true);
  assert.equal(d.action, "none");
  assert.equal(qqLobbyRedCount(1, 1, env), 0);
  assert.equal(qqLobbyRedCount(1, 3, env), 0);
});

test("成长页三行三态; 点可领行send32_9无守卫", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "clickGift", index: 0 }] });
  assert.equal(d.otherScrollerVisible, true);
  assert.equal(d.noviceGrpVisible, false);
  assert.equal(d.scrollV, 0);
  assert.equal(d.otherData.length, 3);
  assert.deepEqual(d.otherData[1][0], {
    rewards: loginCfg.b.reward,
    day: 2, lv: 30, type: 1 });
  assert.equal(d.giftStates[0].btnVisible,
    false);
  assert.equal(
    d.giftStates[0].receiveImgVisible, true);
  assert.equal(d.giftStates[1].btnVisible,
    true);
  assert.equal(
    d.giftStates[1].redPointVisible, true);
  assert.ok(d.giftStates[1].curDay
    .includes("&T:30|"));
  assert.equal(d.giftStates[2].btnEnabled,
    false);
  assert.equal(d.giftStates[2].btnState,
    "disabled");
  assert.equal(d.giftStates[2].btnVisible,
    true);
  // 已领行 onTouch 无守卫照样发
  assert.equal(d.lastSend, "send_32_9");
});

test("成长行非QQ只enabled=false态保持空; type非1 curDay残留", () => {
  const s = qqLobbyGiftItemState(
    [{ rewards: [], day: 2, lv: 30, type: 1 }],
    { ...qqEnv, isQQpf: false });
  assert.equal(s.btnEnabled, false);
  assert.equal(s.btnState, "");
  assert.equal(s.btnVisible, true);
  const prev = qqLobbyGiftItemState(
    [{ rewards: [], day: 1, lv: 10, type: 1 }],
    qqEnv);
  const other = qqLobbyGiftItemState(
    [{ rewards: [], day: 1, lv: 10, type: 9 }],
    qqEnv, prev);
  assert.equal(other.curDay, prev.curDay);
  assert.equal(other.btnEnabled, true);
  const falsy = qqLobbyGiftItemState(
    null, qqEnv, prev);
  assert.equal(falsy.curDay, prev.curDay);
  const bad = qqLobbyGiftItemState(
    [null], qqEnv);
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "data[0].rewards");
});

test("每日页标题reward2领取send32_10; reward缺noviceList残留", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 2 },
      { type: "clickReceive" }] });
  assert.equal(d.noviceTitleSource,
    "qqdt_meir_dabiaoti");
  assert.equal(d.noviceData.length, 1);
  assert.equal(d.lastSend, "send_32_10");
  const residual = qqLobbyPrivilegesSkinData({
    env: { ...qqEnv, platformQQConfig: {
      reward1: platformCfg.reward1 } },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 2 }] });
  // reward2 缺: 每日页仍显新手奖励残留
  assert.equal(residual.noviceData.length, 2);
  assert.equal(residual.noviceTitleSource,
    "qqdt_meir_dabiaoti");
});

test("真实空表: noviceList不赋值, 成长replaceAll清空不抛", () => {
  const d = qqLobbyPrivilegesSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d.threw, false);
  assert.equal(d.noviceData, null);
  assert.equal(d.otherData.length, 0);
  assert.equal(d.receiveBtnState, "disabled");
});

test("配置null: 新手页读reward1抛标题已换, 成长页不抛", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: { platformQQConfig: null,
      loginQQConfig: null },
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "platformQQConfig.reward1");
  assert.equal(d.noviceGrpVisible, true);
  const grow = qqLobbyPrivilegesSkinData({
    env: { platformQQConfig: {},
      loginQQConfig: null },
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(grow.threw, false);
  assert.equal(grow.otherData.length, 0);
});

test("其余idx五件全隐残留; tabChanging只放0-2; updateCurInfo-1 noop", () => {
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "tabTouch", index: 5 }] });
  assert.equal(d.noviceGrpVisible, false);
  assert.equal(d.otherScrollerVisible, false);
  assert.equal(d.receiveBtnVisible, false);
  assert.equal(d.otherData.length, 3);
  const ch = qqLobbyPrivilegesSkinData({
    events: [{ type: "tabChanging", index: 2 }] });
  assert.equal(ch.prevented, false);
  const ch2 = qqLobbyPrivilegesSkinData({
    events: [{ type: "tabChanging", index: 3 }] });
  assert.equal(ch2.prevented, true);
  const noop = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "updateCurInfo" }] });
  assert.equal(noop.curIndex, -1);
  assert.equal(noop.tabData.length, 0);
});

test("updateQQRed成长位计数不看id: id错位红点与行判位不一致", () => {
  const env = { ...qqEnv,
    loginQQConfig: {
      a: { id: 5, level: 10, reward: [] } },
    qqGiftInfo: { ifRegisterGift: 1,
      isActiveGift: 1, isLevelGift: 0b001 } };
  // 红点查第1位已领→0, 行按day5查第5位未领
  assert.equal(qqLobbyRedCount(1, 2, env), 0);
  const s = qqLobbyGiftItemState(
    [{ rewards: [], day: 5, lv: 10, type: 1 }],
    env);
  assert.equal(s.redPointVisible, true);
  assert.equal(qqLobbyRedCount(2, 1, qqEnv), 0);
  assert.equal(qqLobbyRedCount(1, 9, qqEnv), 0);
});

test("页签txt空串label残留; close解绑后点击noop", () => {
  const prev = qqLobbyTabState(
    { type: 1, index: 1, txt: "新手" }, qqEnv);
  assert.equal(prev.label, "新手");
  assert.equal(prev.redPointVisible, true);
  const empty = qqLobbyTabState(
    { type: 1, index: 1, txt: "" },
    qqEnv, prev);
  assert.equal(empty.label, "新手");
  const d = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "close" },
      { type: "clickReceive" },
      { type: "clickClose" }] });
  assert.equal(d.branch, "clickCloseUnbound");
  assert.equal(d.boundReceive, false);
  assert.equal(d.boundTab, false);
});

test("apply仿真皮肤: 主窗/页签/成长行赋值与签名", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="QQLobbyPrivilegesWinSkin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*" width="1027" height="690">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Group id="noviceGrp" width="680" height="451">
    <e:Image id="noviceTitleImg"
      source="qqdt_xinshou_dabiaoti"/>
    <e:Button id="receiveBtn" label=""/>
    <e:Image id="receiveImg"
      source="apay_yilingqu" visible="false"/>
    <app:RedDotControl id="redPoint"
      visible="false"/>
    <e:List id="noviceList"
      itemRendererSkinName="ItemBaseSkin">
      <e:layout><e:HorizontalLayout/></e:layout>
    </e:List>
  </e:Group>
  <e:Scroller id="btnScroller" width="186"
    height="440">
    <e:TabBar id="tabBar" width="200"
      height="200"
      itemRendererSkinName="QQLobbyPrivilegesTabSkin">
      <e:layout><e:VerticalLayout gap="8"/>
      </e:layout>
    </e:TabBar>
  </e:Scroller>
  <e:Scroller id="otherScroller" width="668"
    height="450">
    <e:List id="otherList"
      itemRendererSkinName="YYLobbyPrivilegesGiftItemSkin">
      <e:layout><e:VerticalLayout/></e:layout>
    </e:List>
  </e:Scroller>
  <e:Button id="closeBtn" label="" width="61"
    height="57"/>
</e:Skin>`);
  const tabSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="QQLobbyPrivilegesTabSkin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down" width="185" height="59">
  <e:Image source="qq_bt1" source.down="qq_bt2"/>
  <e:Label id="labelDisplay" text=""/>
  <e:Image id="redPoint"
    source="qqdt_jiangli_sign" visible="false"/>
</e:Skin>`);
  const giftSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="YYLobbyPrivilegesGiftItemSkin"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*" width="657" height="115">
  <e:Image source="apay_liebiao_bg_png"/>
  <e:Label id="curDay" text=""/>
  <e:List id="rewards"
    itemRendererSkinName="ItemBaseSkin">
    <e:layout><e:HorizontalLayout/></e:layout>
  </e:List>
  <e:Button id="receiveBtn" label="领取奖励"
    width="113" height="46"/>
  <e:Image id="receiveImg"
    source="apay_yilingqu"/>
  <app:RedDotControl id="redPoint"
    visible="false"/>
</e:Skin>`);
  const itemSkin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="80" height="80">
  <e:Image id="icon" source=""/>
</e:Skin>`);
  const data = qqLobbyPrivilegesSkinData({
    env: qqEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  const list = buildDrawList(skin, {
    listItemsFor: qqLobbyListItemsFor(data),
  });
  const stats = applyQqLobbySkinData(
    list, data, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("item["));
  assert.equal(
    byId("tabBar").runtimeData.items, 3);
  assert.equal(
    byId("otherList").runtimeData.items, 3);
  assert.equal(
    byId("noviceList").runtimeData.items, 2);
  assert.equal(byId("noviceGrp").visible,
    false);
  assert.equal(byId("otherScroller").visible,
    true);
  assert.equal(
    byId("noviceTitleImg").source,
    "qqdt_xinshou_dabiaoti");
  const items = qqLobbyListItemsFor(data);
  assert.equal(items({ id: "tabBar" }).length,
    3);
  assert.equal(
    items({ id: "rewards",
      path: "otherList/item[1]/rewards" })
      .length, 2);
  assert.equal(
    items({ id: "noviceList" }).length, 2);
  assert.ok(qqLobbySkinSignature(data)
    .includes("QQLobbyPrivilegesWinView"));
  assert.equal(qqLobbySkinSignature(null),
    "none");
});
