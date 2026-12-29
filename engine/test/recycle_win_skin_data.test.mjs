// 回收父壳 RecycleWin 1:1 数据
// 赋值测试: 合成 open 双页签/
// close/未 open 喂赋值层,
// 仿真实 RecycleWinSkin +
// 两子皮肤结构核 apply 合并;
// 真实资源核对走
// tools/check_skin_view
// recyclewin=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  recycleWinSkinData,
  recycleWinClickIntent,
  recycleWinListItemsFor,
  applyRecycleWinSkinData,
  recycleWinSkinSignature,
  RECYCLE_WIN_TITLES,
  RECYCLE_WIN_TAB_DATA,
} from "../src/recycle_win_skin_data.mjs";

test("回收壳: open默认回收页标题金币回收/懒建子", () => {
  const d = recycleWinSkinData({
    recycleInput: { ids: [] } });
  assert.equal(d.name, null);
  assert.equal(d.setParentInConstructor,
    true);
  assert.equal(d.idx, 0);
  assert.equal(d.title, "金币回收");
  assert.equal(d.title,
    RECYCLE_WIN_TITLES[0]);
  assert.equal(d.titleLiteral, false);
  assert.deepEqual(
    d.tabs.map((t) => t.data),
    RECYCLE_WIN_TAB_DATA);
  assert.deepEqual(
    d.tabs.map((t) => t.icon1),
    ["hc_tab_hs1", "hc_tab_hc1"]);
  assert.equal(d.tabs[0].selected, true);
  assert.equal(d.tabs[1].selected, false);
  assert.deepEqual(d.checkIsOpen,
    [true, true, true, true]);
  assert.equal(d.recycleCreated, true);
  assert.equal(d.synthesisCreated, false);
  assert.equal(d.recycleVisible, true);
  assert.equal(d.synthesis, null);
  assert.equal(d.childFresh, true);
  assert.equal(d.shellUnassigned, 0);
  assert.equal(d.unassigned,
    d.childUnassigned);
});

test("回收壳: open入参解包真值才赋/合成页标题", () => {
  const d = recycleWinSkinData({
    openArgs: [[1, 2, 3]],
    synthesisInput: {} });
  assert.equal(d.idx, 1);
  assert.equal(d.recycleTabIdx, 2);
  assert.equal(d.recycleTabIdx2, 3);
  assert.equal(d.title, "合成坊");
  assert.equal(d.synthesisCreated, true);
  assert.equal(d.synthesisVisible, true);
  assert.equal(d.synthesis.tadIdx, 2);
  assert.equal(d.synthesis.tabListIdx, 3);
  // 传 0 不能复位 idx (真值才赋)
  const d2 = recycleWinSkinData({
    idx: 1, openArgs: [0, 0, 0],
    synthesisInput: {} });
  assert.equal(d2.idx, 1);
  assert.equal(d2.recycleTabIdx, 1);
  // idx 非 0/1 无 case 标题残留
  const d3 = recycleWinSkinData({
    openArgs: [2],
    prevTitle: "金币回收" });
  assert.equal(d3.idx, 2);
  assert.equal(d3.title, "金币回收");
  assert.equal(d3.recycleCreated, false);
});

test("回收壳: 已建子切回只显形不重open/双子显隐", () => {
  const d = recycleWinSkinData({
    idx: 0, visited: [1],
    recycleInput: { ids: [] },
    synthesisInput: {} });
  assert.equal(d.childFresh, true);
  assert.equal(d.childReopened, false);
  assert.equal(d.recycleVisible, true);
  assert.equal(d.synthesisCreated, true);
  assert.equal(d.synthesisVisible, false);
  const back = recycleWinSkinData({
    idx: 1, visited: [0, 1],
    recycleInput: { ids: [] },
    synthesisInput: {} });
  assert.equal(back.childFresh, false);
  assert.equal(back.childReopened, false);
  assert.equal(back.synthesisVisible, true);
  assert.equal(back.recycleVisible, false);
});

test("回收壳: 未open空态页签已赋/标题子未建", () => {
  const d = recycleWinSkinData({
    opened: false });
  assert.equal(d.opened, false);
  assert.equal(d.title, null);
  assert.equal(d.tabs.length, 2);
  assert.equal(d.tabSelectedAssigned,
    false);
  assert.equal(d.recycleCreated, false);
  assert.equal(d.synthesisCreated, false);
  assert.equal(d.shellUnassigned, 1);
  assert.equal(d.unassigned, 1);
  assert.equal(d.frameDestroyed, false);
});

test("回收壳: close帧不销毁/引用残留/监听空摘", () => {
  const d = recycleWinSkinData({
    closed: true, visited: [1],
    recycleInput: { ids: [] },
    synthesisInput: {} });
  assert.equal(d.opened, false);
  assert.equal(d.closed, true);
  assert.equal(d.title, "金币回收");
  assert.equal(d.frameDestroyed, false);
  assert.equal(d.frameNulled, false);
  assert.equal(d.childRefsRetained, true);
  assert.equal(d.closeListenerMismatch,
    true);
  assert.equal(d.recycleCreated, true);
  assert.equal(d.synthesisCreated, true);
});

test("回收壳: 关闭钮/页签意图只透出", () => {
  const d = recycleWinSkinData({
    recycleInput: { ids: [] } });
  assert.deepEqual(
    recycleWinClickIntent(d, "btn_close"),
    { kind: "closeRecycleWin",
      childClose: true,
      frameDestroy: false,
      reproduced: false });
  assert.deepEqual(
    recycleWinClickIntent(d, "tab1"),
    { kind: "recycleWinTab", index: 1,
      title: "合成坊",
      checkIsOpen: true,
      reproduced: false });
  assert.equal(
    recycleWinClickIntent(d, "other").kind,
    "unknown");
  assert.notEqual(
    recycleWinSkinSignature(d), "none");
  assert.equal(
    recycleWinSkinSignature(null), "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="RecycleWinSkin" width="909" height="645" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<app:UIViewFrame id="dragDropUI" skinName="ViewBgWin1Skin"/>
<e:TabBar id="tab" y="50" x="908" itemRendererSkinName="CommonTarBtnWinSkin2"><e:layout><e:VerticalLayout gap="-11"/></e:layout></e:TabBar>
<e:Group id="pageGroup" width="869" height="558" y="57" x="22"/>
</e:Skin>`;
const FRAME = `<?xml version="1.0"?>
<e:Skin class="ViewBgWin1Skin" width="912" height="646" xmlns:e="http://ns.egret.com/eui">
<e:Group width="100%" height="100%">
<e:Image source="com_bg_kuang_3_png" width="100%" height="100%"/>
<e:Label id="txt_name" size="24" top="17"/>
<e:Button id="btn_close" label="" width="60" height="60"/>
</e:Group>
</e:Skin>`;
const TAB = `<?xml version="1.0"?>
<e:Skin class="CommonTarBtnWinSkin2" width="39" height="111" states="up,down" xmlns:e="http://ns.egret.com/eui">
<e:Image source="role_tab4"/>
<e:Image id="txtIcon1" width="39" height="111" visible.up="false" source="hc_tab_hc1"/>
<e:Image id="txtIcon2" width="39" height="111" visible.down="false" source="hc_tab_hc2"/>
</e:Skin>`;
const RECYCLE = `<?xml version="1.0"?>
<e:Skin class="ForgeRecycleViewSkin" width="869" height="558" xmlns:e="http://ns.egret.com/eui">
<e:Image id="bgImg" source="recovery_banner"/>
<e:Scroller id="recycleScroller"><e:List id="recycleList"/></e:Scroller>
</e:Skin>`;
const SYNTHESIS = `<?xml version="1.0"?>
<e:Skin class="SynthesisViewSkin" width="869" height="558" xmlns:e="http://ns.egret.com/eui">
<e:Scroller id="tabScroller"><e:List id="TabList"/></e:Scroller>
<e:Scroller id="itemScroller1"><e:List id="itemList1"/></e:Scroller>
<e:Scroller id="itemScroller2"><e:List id="itemList2"/></e:Scroller>
<e:Label id="isVisible" text=""/>
</e:Skin>`;

const build = (d) => {
  const skinFor = (name) =>
    name === "ViewBgWin1Skin"
      ? parseExmlSkin(FRAME)
      : name === "CommonTarBtnWinSkin2"
      ? parseExmlSkin(TAB) : null;
  const opts = { skinFor,
    listItemsFor:
      recycleWinListItemsFor(d) };
  return {
    list: buildDrawList(
      parseExmlSkin(SKIN), opts),
    subLists: {
      recycle: buildDrawList(
        parseExmlSkin(RECYCLE), opts),
      synthesis: buildDrawList(
        parseExmlSkin(SYNTHESIS), opts),
    } };
};

test("回收壳: apply页签换图/标题/双子合并显隐", () => {
  const d = recycleWinSkinData({
    idx: 1, visited: [0],
    recycleInput: { ids: [] },
    synthesisInput: {} });
  const { list, subLists } = build(d);
  const before = list.items.length;
  const stats = applyRecycleWinSkinData(
    list, d, { subLists });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.tabItems, 2);
  assert.ok(stats.subNodes > 0);
  assert.equal(list.items.length,
    before + stats.subNodes);
  const icons = list.items.filter(
    (i) => i.id === "txtIcon1")
    .map((i) => i.runtimeData.source);
  assert.deepEqual(icons,
    ["hc_tab_hs1", "hc_tab_hc1"]);
  const txt = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txt.runtimeData.text,
    "合成坊");
  const recycleRoot = list.items.find(
    (i) => i.path.endsWith(
      "/recycleView"));
  assert.equal(recycleRoot.visible, false);
  assert.equal(
    recycleRoot.effectiveVisible, false);
  const bg = list.items.find(
    (i) => i.id === "bgImg");
  assert.equal(bg.effectiveVisible, false);
  assert.ok(bg.rect.x >= 22);
  const again = build(d);
  const stats2 = applyRecycleWinSkinData(
    again.list, d);
  assert.ok(stats2.hostMissing.includes(
    "recycleView(subList)"));
  assert.ok(stats2.hostMissing.includes(
    "synthesisPanel(subList)"));
});
