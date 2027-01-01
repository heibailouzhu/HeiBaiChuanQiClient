// changePowerful 目录两皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿真实皮肤结构核 apply;
// 真实资源核对走 tools/check_skin_view
// changepowerful=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  CHANGE_POWERFUL_SKINS,
  changePowerfulSkinData,
  changePowerfulListItemsFor,
  applyChangePowerfulSkinData,
  changePowerfulSkinSignature,
  changePowerfulIsCheckOpen,
  changePowerfulIsCheckClose,
} from "../src/change_powerful_skin_data.mjs";

const PLAYER = { level: 50, zsLevel: 0, openDay: 10,
  vip: 0, office: 0, smLevel: 0, ngLevel: 0 };
const ITEM = { skin: "ChangePowerfulItemSkin" };

test("空态未赋值: 主窗三件/item 四标签默认隐, refs 照录", () => {
  const d = changePowerfulSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.host, "app.ChangePowerfulWin");
  assert.equal(d.unassigned, 3);
  assert.equal(Object.keys(CHANGE_POWERFUL_SKINS).length, 2);
  assert.equal(CHANGE_POWERFUL_SKINS.ChangePowerfulSkin.exmlRefs, 0);
  assert.equal(CHANGE_POWERFUL_SKINS.ChangePowerfulSkin.jsRefs, 1);
  assert.equal(
    CHANGE_POWERFUL_SKINS.ChangePowerfulItemSkin.exmlRefs, 1);
  assert.equal(
    CHANGE_POWERFUL_SKINS.ChangePowerfulItemSkin.jsRefs, 0);
  assert.equal(CHANGE_POWERFUL_SKINS.ChangePowerfulSkin.width, 426);
  const it = changePowerfulSkinData({ ...ITEM });
  assert.equal(it.unassigned, 5);
  assert.equal(it.parts.imgIcon.source, "bq_icon_1");
  assert.equal(it.parts.power0.visible, false);
  assert.equal(it.parts.power1.text, "交易行");
});

test("construct/initUI: postData top55 left200, 标题空串", () => {
  let d = changePowerfulSkinData({ event: "construct" });
  assert.deepEqual(d.postData, { top: 55, left: 200 });
  d = changePowerfulSkinData({ event: "initUI", prev: d });
  assert.equal(d.title, "");
  assert.ok(d.effects.includes("itemRendererChangePowerfulItemView"));
  assert.ok(d.effects.includes("dragDropUISetParent"));
});

test("open 真实配置: tag 整数键升序 1/2/3/4, 四件行状态", () => {
  const d = changePowerfulSkinData({
    event: "open", params: { player: PLAYER } });
  assert.deepEqual(d.powerList, [1, 2, 3, 4]);
  assert.deepEqual(d.items.map((i) => i.icon),
    ["bq_icon_5", "bq_icon_1", "bq_icon_3", "bq_icon_2"]);
  // tag1 zs0: 合格行 1/2/3/4 填满
  assert.deepEqual(
    d.items[0].powers.map((p) => p.text),
    ["首充", "挂机打宝", "交易购买", "装备合成"]);
  assert.deepEqual(
    d.items[0].powers.map((p) => p.powerID), [1, 2, 3, 4]);
  assert.ok(d.items[0].powers.every((p) => p.visible && p.underline));
  assert.equal(d.items[1].powers.filter((p) => p.visible).length, 2);
  assert.equal(d.items[2].powers.filter((p) => p.visible).length, 1);
  assert.equal(d.unassigned, 1); // dragDropUI 未赋 (initUI 才赋)
  assert.ok(d.effects.includes("mouseScrollerBind"));
});

test("open 无玩家全空; 无 openparam 行被排除", () => {
  let d = changePowerfulSkinData({ event: "open", params: {} });
  assert.deepEqual(d.powerList, []);
  d = changePowerfulSkinData({ event: "open", params: {
    player: PLAYER,
    tags: { 9: { tagid: 9, icon: "x" },
      8: { tagid: 8, openparam: {}, icon: "y" } } } });
  assert.deepEqual(d.powerList, [8]);
});

test("close: arguments 数组/post10001/unbind 只透出", () => {
  const d = changePowerfulSkinData({ event: "close" });
  assert.ok(d.effects.includes("closeArgsArray"));
  assert.ok(d.effects.includes("postGaimItemView10001透出"));
  assert.ok(d.effects.includes("mouseScrollerUnbind"));
});

test("dataChanged tag1 zs4: 首充/合成关闭, 升星/洗炼开启", () => {
  const d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged",
    params: { data: 1, player: { ...PLAYER, zsLevel: 4 } } });
  assert.equal(d.parts.imgIcon.source, "bq_icon_5");
  assert.deepEqual([0, 1, 2, 3].map((n) => d.parts["power" + n].text),
    ["挂机打宝", "交易购买", "装备洗炼", "装备升星"]);
  assert.equal(d.parts.power0.textFlow, "|C:0x28ee01&U&T:挂机打宝|");
  assert.equal(d.unassigned, 0);
});

test("dataChanged 无 buttonUI 白字无下划线; 无玩家全隐图标仍赋", () => {
  let d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", params: { data: 7, player: PLAYER,
      tags: { 7: { tagid: 7, icon: "bq_icon_9" } },
      rows: { 7: { 1: { id: 1, buttontext: "纯文案",
        openparam: {} } } } } });
  assert.equal(d.parts.power0.text, "纯文案");
  assert.equal(d.parts.power0.color, "0xFFFFFF");
  assert.equal(d.parts.power0.underline, false);
  d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", params: { data: 1 } });
  assert.equal(d.parts.imgIcon.source, "bq_icon_5");
  assert.ok([0, 1, 2, 3].every(
    (n) => d.parts["power" + n].visible === false));
});

test("dataChanged 残留: data 假值/tag 缺失图标与 powerID 不清", () => {
  let d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", params: { data: 1, player: PLAYER } });
  d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", prev: d, params: { data: 0 } });
  assert.equal(d.parts.imgIcon.source, "bq_icon_5");
  assert.equal(d.parts.power0.visible, false);
  assert.equal(d.parts.power0.powerID, 1);
  assert.equal(d.parts.power0.text, "首充");
  d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", prev: d,
    params: { data: 99, player: PLAYER } });
  assert.equal(d.parts.imgIcon.source, "bq_icon_5");
});

test("合格行超 4 抛错: 前四件已赋值", () => {
  const rows = { 7: {} };
  for (let i = 1; i <= 5; i++)
    rows[7][i] = { id: i, buttontext: "行" + i, openparam: {} };
  const d = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", params: { data: 7, player: PLAYER,
      tags: { 7: { tagid: 7, icon: "x" } }, rows } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "powerOverflow");
  assert.equal(d.parts.power3.text, "行4");
  assert.ok(d.parts.power3.visible);
});

test("touch/openView 五 type 只透出, 无 buttonUI/查不到无事", () => {
  const base = changePowerfulSkinData({ ...ITEM,
    event: "dataChanged", params: { data: 1, player: PLAYER } });
  let d = changePowerfulSkinData({ ...ITEM, event: "touch",
    prev: base, params: { index: 0 } });
  assert.deepEqual(d.lastOpen,
    [{ view: "app.ActvityFirstChargeView", args: [] }]);
  d = changePowerfulSkinData({ ...ITEM, event: "touch",
    prev: base, params: { index: 1 } });
  assert.deepEqual(d.lastOpen,
    [{ view: "app.FlyShoesView", args: [2] }]);
  const mk = (buttonUI, extra = {}) =>
    changePowerfulSkinData({ ...ITEM, event: "touch",
      params: { data: 7, powerID: 1, ...extra,
        rows: { 7: { 1: { id: 1, buttonUI } } } } });
  assert.equal(mk({ type: 2, param1: "A" }).lastOpen.length, 1);
  assert.equal(mk({ type: 2, param1: "A", param2: "B" })
    .lastOpen.length, 2);
  assert.equal(mk({ type: 3, param1: "A" }).lastOpen.length, 0);
  assert.deepEqual(mk({ type: 4 }, {
    changePowerfulWin: { x: 1, y: 2, width: 426, height: 478 } })
    .lastOpen.map((o) => o.view),
    ["app.BagView", "app.BagGoldChangeView"]);
  assert.equal(mk({ type: 4 }, { bagOpen: true }).lastOpen.length, 0);
  assert.equal(mk({ type: 5, param1: "A", param2: 1 }).lastOpen.length, 0);
  assert.equal(mk({ type: 5, param1: "A", param2: 1, param3: 2 })
    .lastOpen.length, 1);
  assert.equal(mk({ type: 9, param1: "A" }).lastOpen.length, 0);
  d = changePowerfulSkinData({ ...ITEM, event: "touch",
    params: { data: 99, powerID: 1 } });
  assert.equal(d.lastOpen, null);
});

test("isCheckOpen/Close: 阈值 0 跳过, close 达到即真", () => {
  assert.equal(changePowerfulIsCheckOpen(null, null), false);
  assert.equal(changePowerfulIsCheckOpen(PLAYER, null), true);
  assert.equal(changePowerfulIsCheckOpen(PLAYER,
    { level: 0, zsLevel: 0 }), true);
  assert.equal(changePowerfulIsCheckOpen(PLAYER, { level: 51 }), false);
  assert.equal(changePowerfulIsCheckClose(PLAYER, null), false);
  assert.equal(changePowerfulIsCheckClose(PLAYER, { level: 50 }), true);
  assert.equal(changePowerfulIsCheckClose(PLAYER, { zsLevel: 1 }), false);
});

test("apply 仿皮肤: 主窗展开四件子标签, item 单件赋值", () => {
  const itemSkin = parseExmlSkin(`<e:Skin class="ChangePowerfulItemSkin"
    xmlns:e="http://ns.egret.com/eui" width="369" height="98">
    <e:Image source="bq_bg2"/>
    <e:Image id="imgIcon" source="bq_icon_1" left="16"/>
    <e:Group x="148.5" y="20" width="200" height="64">
      <e:Label id="power0" text="主线任务" visible="false"/>
      <e:Label id="power1" text="交易行" visible="false"/>
      <e:Label id="power2" text="主线任务" visible="false"/>
      <e:Label id="power3" text="主线任务" visible="false"/>
    </e:Group></e:Skin>`);
  const mainSkin = parseExmlSkin(`<e:Skin class="ChangePowerfulSkin"
    xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*"
    width="426" height="478">
    <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin4Skin"/>
    <e:Image source="bq_biaoti" x="136" y="0"/>
    <e:Scroller id="powerScroller" width="386" height="392">
      <e:List id="powerList"
        itemRendererSkinName="ChangePowerfulItemSkin">
        <e:layout><e:VerticalLayout gap="2"/></e:layout>
      </e:List>
    </e:Scroller></e:Skin>`);
  const d = changePowerfulSkinData({
    event: "open", params: { player: PLAYER } });
  const list = buildDrawList(mainSkin, {
    skinFor: (n) => n === "ChangePowerfulItemSkin" ? itemSkin : null,
    listItemsFor: changePowerfulListItemsFor(d),
  });
  const stats = applyChangePowerfulSkinData(list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  const labels = list.items.filter(
    (i) => i.id === "power0" && i.runtimeData?.tagid === 1);
  assert.equal(labels.length, 1);
  assert.equal(labels[0].label.text, "首充");
  assert.equal(labels[0].visible, true);
  assert.ok(changePowerfulSkinSignature(d).includes("powerList"));
});
