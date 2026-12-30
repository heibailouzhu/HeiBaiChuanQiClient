// 页签皮肤组 CommonTarBtn*
// 1:1 数据赋值测试: 渲染器
// data 喂状态机, 仿真实皮肤
// 结构核 apply; 真实资源核对
// 走 tools/check_skin_view
// commontarbtn=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  COMMON_TAR_BTN_SKINS,
  commonTarBtnSkinData,
  commonTarBtnLineSpacing,
  commonTarBtnListItemsFor,
  applyCommonTarBtnSkinData,
  commonTarBtnSkinSignature,
} from "../src/common_tar_btn_skin_data.mjs";

const win = (data, extra = {}) =>
  commonTarBtnSkinData({
    data, hasData: true, ...extra });

test("空态未赋值: WinSkin2 默认 hc_tab_hc1/2, 未赋值2", () => {
  const d = commonTarBtnSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName,
    "CommonTarBtnWinSkin2");
  assert.equal(d.txtIcon1Source, "hc_tab_hc1");
  assert.equal(d.txtIcon2Source, "hc_tab_hc2");
  assert.equal(d.state, "up");
  assert.equal(d.unassigned, 2);
});

test("CommonTabBarWin: data 前缀拼 1/2 (含尾下划线)", () => {
  const d = win("hc_tab_hc",
    { selected: true });
  assert.equal(d.txtIcon1Source, "hc_tab_hc1");
  assert.equal(d.txtIcon2Source, "hc_tab_hc2");
  assert.equal(d.state, "down");
  assert.equal(d.unassigned, 0);
  const w = win("cangku_tabt1_", {
    skin: "CommonTarBtnWinSkin3" });
  assert.equal(w.txtIcon1Source,
    "cangku_tabt1_1");
  assert.equal(w.txtIcon2Source,
    "cangku_tabt1_2");
});

test("CommonTabBarWin 假值照拼: null/undefined/空/对象", () => {
  assert.equal(win(null).txtIcon1Source,
    "null1");
  assert.equal(win(undefined).txtIcon2Source,
    "undefined2");
  assert.equal(win("").txtIcon1Source, "1");
  assert.equal(win({}).txtIcon1Source,
    "[object Object]1");
  assert.equal(win(0).txtIcon1Source, "01");
});

test("CommonTabBarWin 无守卫: txtIcon1 缺失先抛, 2 不赋", () => {
  const d = win("x_",
    { hosts: { txtIcon1: false } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "txtIcon1");
  assert.equal(d.txtIcon2Source, "hc_tab_hc2");
  const d2 = win("x_",
    { hosts: { txtIcon2: false } });
  assert.equal(d2.txtIcon1Source, "x_1");
  assert.equal(d2.throwStage, "txtIcon2");
  assert.equal(d2.unassigned, 1);
});

test("FriendTarBtnItem: selected 选 down 否则 up, 假 data 抛", () => {
  const base = {
    skin: "CommonTarBtnItemSkin",
    renderer: "FriendTarBtnItem" };
  const up = commonTarBtnSkinData({
    ...base, hasData: true,
    data: { selected: false,
      up: "u_png", down: "d_png" } });
  assert.equal(up.tarTextSource, "u_png");
  const down = commonTarBtnSkinData({
    ...base, hasData: true,
    data: { selected: 1,
      up: "u_png", down: "d_png" } });
  assert.equal(down.tarTextSource, "d_png");
  const bad = commonTarBtnSkinData({
    ...base, hasData: true, data: null });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "dataSelected");
  assert.equal(bad.tarTextSource,
    "friend_json.t_gxyq_hy");
});

test("NewTabBarItemRenderer: text=data+串, 行距按长度", () => {
  const base = {
    skin: "CommonTarBtnItemSkin1",
    renderer: "NewTabBarItemRenderer" };
  const d3 = commonTarBtnSkinData({
    ...base, hasData: true, data: "合成页" });
  assert.equal(d3.barTextText, "合成页");
  assert.equal(d3.lineSpacing, 8);
  const d4 = commonTarBtnSkinData({
    ...base, hasData: true, data: "合成页签" });
  assert.equal(d4.lineSpacing, 0);
  const d2 = commonTarBtnSkinData({
    ...base, hasData: true, data: "页签" });
  assert.equal(d2.lineSpacing, 13);
  assert.equal(commonTarBtnLineSpacing(
    "", 8), 8);
});

test("NewTabBarItemRenderer 空串残留行距, null 拼 null 长4", () => {
  const base = {
    skin: "CommonTarBtnItemSkin1",
    renderer: "NewTabBarItemRenderer" };
  const prev = commonTarBtnSkinData({
    ...base, hasData: true, data: "合成页" });
  const empty = commonTarBtnSkinData({
    ...base, hasData: true, data: "",
    prev });
  assert.equal(empty.barTextText, "");
  assert.equal(empty.lineSpacing, 8);
  const nul = commonTarBtnSkinData({
    ...base, hasData: true, data: null });
  assert.equal(nul.barTextText, "null");
  assert.equal(nul.lineSpacing, 0);
});

test("Renderer4: System80 文案才设红点函数, 不等不清除", () => {
  const base = {
    skin: "CommonTarBtnItemSkin1",
    renderer: "NewTabBarItemRenderer4",
    system80Text: "合成八十" };
  const hit = commonTarBtnSkinData({
    ...base, hasData: true,
    data: "合成八十" });
  assert.equal(hit.redDotUpdateShowFunctions,
    "UyfaJ.isShowRed");
  assert.equal(hit.redDotVisible, false);
  const miss = commonTarBtnSkinData({
    ...base, hasData: true, data: "其他",
    prev: hit });
  assert.equal(miss.redDotUpdateShowFunctions,
    "UyfaJ.isShowRed");
});

test("GuildTarBtnView 不拼串不改行距; ActWar 读 str/actId", () => {
  const g = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin1",
    renderer: "GuildTarBtnView",
    hasData: true, data: "合成页" });
  assert.equal(g.barTextText, "合成页");
  assert.equal(g.lineSpacing, 13);
  const a = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin1",
    renderer: "ActWarTarBtnView",
    hasData: true,
    data: { str: "战页", actId: 7 } });
  assert.equal(a.barTextText, "战页");
  assert.equal(a.redDotParam, 7);
  assert.equal(a.redDotShowMessages,
    "TQkyOx.post_25_4");
  const bad = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin1",
    renderer: "ActWarTarBtnView",
    hasData: true, data: null });
  assert.equal(bad.throwStage, "dataStr");
});

test("Renderer2: tabImg 拼串 + isMy 红点; Renderer3 data 拼串", () => {
  const base = {
    skin: "CommonTarBtnItemSkin3",
    renderer: "NewTabBarItemRenderer2" };
  const d = commonTarBtnSkinData({
    ...base, hasData: true,
    data: { tabImg: "sz_tab_t2",
      isMy: true, tabType: 1 },
    fashionRedPoint: true });
  assert.equal(d.barTextSource, "sz_tab_t2");
  assert.equal(d.redDotVisible, true);
  assert.equal(d.redDots, 1);
  const notMine = commonTarBtnSkinData({
    ...base, hasData: true,
    data: { tabImg: "sz_tab_t2",
      isMy: false, tabType: 1 },
    fashionRedPoint: true });
  assert.equal(notMine.redDotVisible, false);
  const pend = commonTarBtnSkinData({
    ...base, hasData: true,
    data: { tabImg: 9, isMy: true,
      tabType: 1 } });
  assert.equal(pend.barTextSource, "9");
  assert.ok(pend.pendingSegments
    .includes("fashionRedPoint"));
  const r3 = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin3",
    renderer: "NewTabBarItemRenderer3",
    hasData: true, data: null });
  assert.equal(r3.barTextSource, "null");
});

test("七皮肤元数据: 尺寸/family/默认源照 EXML", () => {
  assert.equal(Object.keys(
    COMMON_TAR_BTN_SKINS).length, 7);
  assert.equal(COMMON_TAR_BTN_SKINS
    .CommonTarBtnWinSkin.width, 39);
  assert.equal(COMMON_TAR_BTN_SKINS
    .CommonTarBtnWinSkin3.height, 81);
  assert.equal(COMMON_TAR_BTN_SKINS
    .CommonTarBtnItemSkin3.width, 85);
  assert.equal(COMMON_TAR_BTN_SKINS
    .CommonTarBtnItemSkin2.redDot, false);
  const empty2 = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin2" });
  assert.equal(empty2.barTextText, "");
  assert.equal(empty2.unassigned, 1);
});

test("apply WinSkin2: down 显 txtIcon1 隐 txtIcon2", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="CommonTarBtnWinSkin2"
      states="up,down" width="39"
      height="111"
      xmlns:e="http://ns.egret.com/eui">
      <e:Image verticalCenter="0"
        horizontalCenter="0"
        source="role_tab4"/>
      <e:Image visible.up="false"
        source="role_tab3"/>
      <e:Image id="txtIcon1" width="39"
        height="111" visible.up="false"
        source="hc_tab_hc1"/>
      <e:Image id="txtIcon2" width="39"
        height="111" visible.down="false"
        source="hc_tab_hc2"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const stats = applyCommonTarBtnSkinData(
    list, win("hc_tab_hc",
      { selected: true }));
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing, []);
  const i1 = list.items
    .find((i) => i.id === "txtIcon1");
  const i2 = list.items
    .find((i) => i.id === "txtIcon2");
  assert.equal(i1.visible, true);
  assert.equal(i2.visible, false);
  assert.equal(i1.runtimeData.source,
    "hc_tab_hc1");
  assert.equal(i2.runtimeData.source,
    "hc_tab_hc2");
});

test("apply ItemSkin1: barText 文本/行距 + redDot 隐", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="CommonTarBtnItemSkin1"
      states="up,down" width="46"
      height="93"
      xmlns:e="http://ns.egret.com/eui"
      xmlns:app="app.*">
      <e:Image source="common_yeqian_6"/>
      <e:Image visible.up="false"
        source="common_yeqian_5"/>
      <e:Label id="barText" width="24"
        size="22" lineSpacing="13"/>
      <app:RedDotControl id="redDot"
        width="20" height="20"
        visible="false"/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = commonTarBtnSkinData({
    skin: "CommonTarBtnItemSkin1",
    renderer: "NewTabBarItemRenderer",
    hasData: true, data: "合成页" });
  const stats = applyCommonTarBtnSkinData(
    list, d);
  assert.equal(stats.unassigned, 0);
  const bar = list.items
    .find((i) => i.id === "barText");
  assert.equal(bar.runtimeData.text, "合成页");
  assert.equal(bar.runtimeData.lineSpacing, 8);
  const dot = list.items
    .find((i) => i.id === "redDot");
  if (dot) assert.equal(dot.visible, false);
});

test("listItemsFor 恒 null, signature 随 data 变", () => {
  assert.equal(commonTarBtnListItemsFor(
    win("a_"))({ tag: "TabBar" }), null);
  assert.notEqual(
    commonTarBtnSkinSignature(win("a_")),
    commonTarBtnSkinSignature(win("b_")));
  assert.equal(
    commonTarBtnSkinSignature(null), "none");
  const unknown = commonTarBtnSkinData({
    renderer: "Nope", hasData: true,
    data: "x" });
  assert.equal(unknown.branch,
    "unknownRenderer");
});
