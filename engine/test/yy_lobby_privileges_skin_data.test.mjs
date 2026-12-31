// YY 大厅特权子窗三宿主
// 1:1 数据赋值测试: 事件序列
// 喂状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// yylobby=sample[0-2|-empty]。
// 样本 YYMemberConfig/YYInfo
// 为合成 (真实为空表)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  YY_LOBBY_SKIN,
  YY_LOBBY_TAB_SKIN,
  YY_LOBBY_GIFT_SKIN,
  YY_LOBBY_YYLV,
  YY_LOBBY_TEXTS,
  yyLobbyBit,
  yyLobbyGiftItemState,
  yyLobbyTabState,
  yyLobbyPrivilegesSkinData,
  yyLobbyPrivilegesListItemsFor,
  applyYyLobbyPrivilegesSkinData,
  yyLobbyPrivilegesSkinSignature,
} from "../src/yy_lobby_privileges_skin_data.mjs";

// 合成样本 env: YY 大厅登录,
// 新手礼未领, 登录2天第2天
// 已领 (bit2), 等级50,
// YYIdentity=2
const yyEnv = {
  pfID: 10001, loginWay: "yy",
  yyInfo: {
    YYNoviceGift: 0, YYLoginDay: 2,
    YYLoginGift: 0b10,
    YYLevelGift: 0, YYNobleGift: 0,
    YYIdentity: 2 },
  yyMemberConfig: {
    freshmanGift: [
      { id: 1, type: 0, count: 1 },
      { id: 2, type: 0, count: 2 }],
    loginGift: {
      a: [{ id: 3, type: 0, count: 1 }],
      b: [{ id: 4, type: 0, count: 1 }],
      c: [{ id: 5, type: 0, count: 1 }] },
    levelGift: {
      a: { awards:
        [{ id: 6, type: 0, count: 1 }],
        lvl: 30 },
      b: { awards:
        [{ id: 7, type: 0, count: 1 }],
        lvl: 60 } },
    nobleGift: {
      a: [{ id: 8, type: 0, count: 1 }],
      b: [{ id: 9, type: 0, count: 1 }],
      c: [{ id: 10, type: 0, count: 1 }],
      d: [{ id: 11, type: 0, count: 1 }] },
  },
  level: 50, vip: 3,
  redCounts: { "1_2": 2 },
};

test("空态未赋值: 三皮肤尺寸, curIndex-1, 未赋值10", () => {
  const d = yyLobbyPrivilegesSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(YY_LOBBY_SKIN.width, 1027);
  assert.equal(YY_LOBBY_SKIN.height, 690);
  assert.equal(YY_LOBBY_TAB_SKIN.width, 185);
  assert.equal(YY_LOBBY_GIFT_SKIN.width, 657);
  assert.equal(d.className,
    "YYLobbyPrivilegesWin");
  assert.equal(d.curIndex, -1);
  assert.deepEqual(YY_LOBBY_YYLV, [4, 16, 64]);
  assert.equal(d.unassigned, 10);
});

test("initUI设三renderer; 部件缺失抛", () => {
  const d = yyLobbyPrivilegesSkinData({
    events: [{ type: "initUI" }] });
  assert.equal(d.unassigned, 8);
  const bad = yyLobbyPrivilegesSkinData({
    hosts: { otherList: false },
    events: [{ type: "initUI" }] });
  assert.equal(bad.throwStage,
    "otherList.itemRenderer");
});

test("open四页签+case0新手礼未领: up+红点+noviceList赋值", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" }] });
  assert.equal(d.curIndex, 0);
  assert.equal(d.selectedIndex, 0);
  assert.deepEqual(
    d.tabData.map((t) => t.txt),
    ["新手礼包", "登录礼包",
      "等级礼包", "YY贵族礼包"]);
  assert.equal(d.noviceGrpVisible, true);
  assert.equal(d.otherScrollerVisible, false);
  assert.equal(d.receiveBtnState, "up");
  assert.equal(d.redPointVisible, true);
  assert.equal(d.noviceListData.length, 2);
  assert.equal(d.unassigned, 0);
  // tab 红点: index2 有计数
  assert.equal(
    d.tabStates[1].redPointVisible, true);
  assert.equal(
    d.tabStates[0].redPointVisible, false);
  assert.equal(d.tabStates[0].label,
    "新手礼包");
});

test("真实空表: noviceList不赋值/otherData空, 非YY钮disabled", () => {
  const d = yyLobbyPrivilegesSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 }] });
  assert.equal(d.noviceListData, null);
  assert.deepEqual(d.otherData, []);
  assert.equal(d.receiveBtnState, "disabled");
  assert.equal(d.redPointVisible, false);
  assert.equal(d.unassigned, 1);
});

test("新手礼已领: 钮隐+已领图+红点灭; 点钮静默noop", () => {
  const env = { ...yyEnv,
    yyInfo: { ...yyEnv.yyInfo,
      YYNoviceGift: 1 } };
  const d = yyLobbyPrivilegesSkinData({
    env,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(d.receiveBtnVisible, false);
  assert.equal(d.receiveImgVisible, true);
  assert.equal(d.redPointVisible, false);
  assert.equal(d.action, "noopClaimed");
  assert.equal(d.sendCount, 0);
});

test("点新手领取: YY未领透出send25_3; 非YY弹Tips94", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(d.lastSend, "send_25_3");
  assert.ok(d.pendingSegments
    .includes("send25_3"));
  const no = yyLobbyPrivilegesSkinData({
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickReceive" }] });
  assert.equal(no.tip, YY_LOBBY_TEXTS.tips94);
  assert.equal(no.sendCount, 0);
});

test("登录礼页: day逐条, 可领/已领/未到三态, 点行send25_4", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 1 },
      { type: "clickGift", index: 0 }] });
  assert.equal(d.scrollV, 0);
  assert.deepEqual(
    d.otherData.map((e) => e[0].day),
    [1, 2, 3]);
  assert.equal(d.giftStates[0].redPointVisible,
    true);
  assert.equal(d.giftStates[0].btnEnabled, true);
  assert.match(d.giftStates[0].curDay, /&T:1\|/);
  assert.equal(d.giftStates[1].btnVisible, false);
  assert.equal(
    d.giftStates[1].receiveImgVisible, true);
  assert.equal(d.giftStates[2].btnEnabled, false);
  assert.equal(d.giftStates[2].btnState,
    "disabled");
  assert.equal(d.lastSend, "send_25_4");
});

test("等级礼页: awards/lvl映射, level判门槛, send25_5", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 2 },
      { type: "clickGift", index: 1 }] });
  assert.equal(d.otherData[0][0].lv, 30);
  assert.equal(
    d.otherData[0][0].rewards[0].id, 6);
  assert.equal(d.giftStates[0].redPointVisible,
    true);
  assert.match(d.giftStates[0].curDay, /&T:30\|/);
  assert.equal(d.giftStates[1].btnState,
    "disabled");
  assert.equal(d.lastSend, "send_25_5");
});

test("贵族礼页: yyLv=[4,16,64]第四条undefined, 判day非yyLv", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "tabTouch", index: 3 },
      { type: "clickGift", index: 0 }] });
  assert.deepEqual(
    d.otherData.map((e) => e[0].yyLv),
    [4, 16, 64, undefined]);
  assert.match(d.giftStates[3].curDay,
    /undefined/);
  // YYIdentity=2: day2 可领 day3 不可
  assert.equal(d.giftStates[1].redPointVisible,
    true);
  assert.equal(d.giftStates[2].btnEnabled, false);
  assert.equal(d.lastSend, "send_25_6");
});

test("非YY行: enabled=false不设currentState残留空串", () => {
  const s = yyLobbyGiftItemState(
    [{ rewards: [], day: 1, type: 1 }], {});
  assert.equal(s.btnEnabled, false);
  assert.equal(s.btnState, "");
  assert.equal(s.redPointVisible, false);
});

test("type4超玩: 不查pfID, 未达只disabled且enabled保持true", () => {
  const low = yyLobbyGiftItemState(
    [{ rewards: [], day: 1, type: 4, lv: 5 }],
    { vip: 3, yyChaowanInfo:
      { vipGift: 0 } });
  assert.equal(low.btnState, "disabled");
  assert.equal(low.btnEnabled, true);
  assert.match(low.curDay, /VIP5/);
  const ok = yyLobbyGiftItemState(
    [{ rewards: [], day: 1, type: 4, lv: 3 }],
    { vip: 3, yyChaowanInfo:
      { vipGift: 0 } });
  assert.equal(ok.redPointVisible, true);
  const got = yyLobbyGiftItemState(
    [{ rewards: [], day: 2, type: 4, lv: 3 }],
    { vip: 3, yyChaowanInfo:
      { vipGift: 0b10 } });
  assert.equal(got.btnVisible, false);
  assert.equal(got.receiveImgVisible, true);
  // data 假残留
  const prev = yyLobbyGiftItemState(null, {},
    ok);
  assert.equal(prev.curDay, ok.curDay);
});

test("tabChanging 0-3放行其余prevent; updateCurInfo -1 noop", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "updateCurInfo" },
      { type: "tabChanging", index: 3 },
      { type: "tabChanging", index: 4 }] });
  assert.equal(d.curIndex, -1);
  assert.equal(d.prevented, true);
  const ok = yyLobbyPrivilegesSkinData({
    events: [{ type: "tabChanging",
      index: 0 }] });
  assert.equal(ok.prevented, false);
});

test("downImg只透出下载+上报; close解绑; 未绑点击noop", () => {
  const d = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" },
      { type: "clickDown" },
      { type: "close" },
      { type: "clickClose" }] });
  assert.ok(d.pendingSegments
    .includes("downYYGameHallFun"));
  assert.ok(d.pendingSegments.includes(
    "reporting:MICROTERMS_DOWNLOAD"));
  assert.equal(d.boundClose, false);
  assert.equal(d.mouseScrollerBound, false);
  assert.equal(d.branch, "clickCloseUnbound");
});

test("TabState txt空串残留; bit位序day-1; clickGift缺行抛", () => {
  const s = yyLobbyTabState(
    { txt: "登录礼包" }, 0);
  assert.equal(s.label, "登录礼包");
  const s2 = yyLobbyTabState({ txt: "" }, 3, s);
  assert.equal(s2.label, "登录礼包");
  assert.equal(s2.redPointVisible, true);
  assert.equal(yyLobbyBit(0b10, 2), 1);
  assert.equal(yyLobbyBit(0b10, 1), 0);
  const d = yyLobbyPrivilegesSkinData({
    events: [{ type: "clickGift",
      index: 0 }] });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "data[0].type");
});

test("apply仿皮肤核赋值; listItems三表+嵌套rewards; signature", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="YYLobbyPrivilegesWinSkin" `
    + `xmlns:e="http://ns.egret.com/eui" `
    + `xmlns:app="app.*" `
    + `width="1027" height="690">`
    + `<e:Image id="dragDropUI" `
    + `source="apay_bg2_png"/>`
    + `<e:Button id="closeBtn" `
    + `width="61" height="57"/>`
    + `<e:Group id="infoGroup" `
    + `width="679" height="555">`
    + `<e:Image id="downImg" `
    + `source="YY_t_ljxz"/>`
    + `<e:Scroller id="otherScroller" `
    + `width="668" height="393">`
    + `<e:List id="otherList" `
    + `itemRendererSkinName="YYLobbyPrivilegesGiftItemSkin"/>`
    + `</e:Scroller>`
    + `<e:Group id="noviceGrp" `
    + `width="668" height="393">`
    + `<e:Button id="receiveBtn" `
    + `width="176" height="85"/>`
    + `<e:Image id="receiveImg" `
    + `source="apay_yilingqu"/>`
    + `<app:RedDotControl id="redPoint" `
    + `visible="false"/>`
    + `<e:List id="noviceList" `
    + `itemRendererSkinName="ItemBaseSkin"/>`
    + `</e:Group></e:Group>`
    + `<e:Scroller id="btnScroller" `
    + `width="185" height="536">`
    + `<e:TabBar id="tabBar" `
    + `width="200" height="200" `
    + `itemRendererSkinName="YYLobbyPrivilegesTabSkin"/>`
    + `</e:Scroller></e:Skin>`);
  const data = yyLobbyPrivilegesSkinData({
    env: yyEnv,
    events: [{ type: "initUI" },
      { type: "open" }] });
  const list = buildDrawList(skin, {
    listItemsFor:
      yyLobbyPrivilegesListItemsFor(data) });
  const stats
    = applyYyLobbyPrivilegesSkinData(
      list, data, {});
  assert.equal(stats.hostMissing.length, 0);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items
    .find((i) => i.id === id
      && !i.path.includes("item["));
  assert.equal(
    byId("tabBar").runtimeData.items, 4);
  assert.equal(
    byId("noviceList").runtimeData.items, 2);
  assert.equal(
    byId("receiveBtn").runtimeData
      .currentState, "up");
  assert.equal(byId("redPoint").visible, true);
  assert.equal(
    byId("otherScroller").visible, false);
  const items
    = yyLobbyPrivilegesListItemsFor(data);
  assert.equal(items({ id: "tabBar" }).length,
    4);
  assert.equal(
    items({ id: "noviceList" }).length, 2);
  assert.match(
    yyLobbyPrivilegesSkinSignature(data),
    /YYLobbyPrivilegesWin/);
  assert.equal(
    yyLobbyPrivilegesSkinSignature(null),
    "none");
});
