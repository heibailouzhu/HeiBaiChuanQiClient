// 批量使用物品提示窗
// TipsUseItemView2 1:1
// 数据赋值测试: 合成
// userItem/StdItems 行喂
// 赋值层, 仿真实
// TipsUseItemViewSkin2
// 结构核 apply; 真实资源
// 核对走 tools/check_skin
// _view tipsuseitem2=
// sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  TIPS_USE_ITEM2_GOODS_COLOR,
  tipsUseItem2SkinData,
  tipsUseItem2AdjustNum,
  tipsUseItem2Route,
  tipsUseItem2ClickIntent,
  tipsUseItem2ListItemsFor,
  applyTipsUseItem2SkinData,
  tipsUseItem2SkinSignature,
} from "../src/tips_use_item2_skin_data.mjs";

const STD = {
  383: { id: 383, name: "1转神装包",
    icon: 13255, showQuality: 0 },
  412: { id: 412, name: "强化石凭证",
    icon: 13272, showQuality: 2 },
};
const stdItemFor = (id) =>
  STD[id] ?? null;
const item383 = { wItemId: 383,
  series: 1001, btCount: 5,
  bagType: 0, isUserItem: true };
const prevOf = (d) => ({
  labTitle: d.labTitle,
  labTitleColor: d.labTitleColor,
  dressLabel: d.dressLabel,
  iconSource: d.iconSource,
  lbCount: d.lbCount,
  useNum: d.useNum,
  itemNum: d.itemNum,
  autoDress: d.autoDress,
  timeNum: d.timeNum,
  itemData: d.itemData,
  curItem: d.curItem,
  right: d.right,
  bottom: d.bottom,
  alpha: d.alpha,
  listenerAdds: d.listenerAdds,
  listenerRemoves: d.listenerRemoves,
  timerRemoves: d.timerRemoves });

test("useItem2: 命中标题变物品名与批量使用", () => {
  const d = tipsUseItem2SkinData({
    item: item383, stdItemFor });
  assert.equal(d.skinName,
    "TipsUseItemViewSkin2");
  assert.equal(d.type, 2);
  // labTitle 直接是物品名
  assert.equal(d.labTitle, "1转神装包");
  assert.equal(d.labTitleColor,
    TIPS_USE_ITEM2_GOODS_COLOR[0]);
  assert.equal(d.dressLabel, "批量使用");
  assert.equal(d.dressAssigned, true);
  assert.equal(d.closeBtnName,
    "closeBtn");
  assert.equal(d.dressBtnName,
    "dressBtn");
  assert.equal(d.addBtnName, "addBtn");
  assert.equal(d.subBtnName, "subBtn");
  assert.equal(d.iconSource, "13255");
  assert.equal(d.lbCount, "5");
  assert.equal(d.useNum, 5);
  assert.equal(d.itemNum, 5);
  assert.equal(d.bagFound, true);
  assert.equal(d.iconAssigned, true);
  assert.equal(d.titleAssigned, true);
  assert.equal(d.countAssigned, true);
  assert.equal(d.itemData, item383);
  assert.equal(d.curItem, item383);
  assert.equal(d.autoDress,
    "6秒后自动关闭");
  assert.equal(d.timeNum, 6);
  assert.equal(d.right, 30);
  assert.equal(d.bottom, 0);
  assert.equal(d.alpha, 1);
  assert.equal(d.tweenTotalMs, 7120);
  assert.equal(d.listenerAdds, 1);
  assert.equal(d.timerRemoves, 1);
  assert.equal(d.timerActive, true);
  assert.equal(d.unassigned, 0);
});

test("useItem2: 数量取背包行btCount非curItem", () => {
  const d = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    bagItem: { series: 1001,
      btCount: 9 } });
  assert.equal(d.useNum, 9);
  assert.equal(d.itemNum, 9);
  assert.equal(d.lbCount, "9");
  // bagItemFor 按 series 查
  const d2 = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    bagItemFor: (series) =>
      series === 1001
        ? { btCount: 2 } : null });
  assert.equal(d2.useNum, 2);
  assert.equal(d2.lbCount, "2");
});

test("useItem2: 背包查无lbCount显残留useNum", () => {
  // 首次查无: _useNum 初值 0
  const d0 = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    bagItem: null });
  assert.equal(d0.bagFound, false);
  assert.equal(d0.useNum, 0);
  assert.equal(d0.itemNum, 0);
  assert.equal(d0.lbCount, "0");
  // 行命中 lbCount 仍赋,
  // 不计未赋值
  assert.equal(d0.countAssigned, true);
  assert.equal(d0.unassigned, 0);
  // 复用查无: 标题/图标换新,
  // useNum/itemNum/lbCount 残留
  const prev = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    numClicks: ["sub", "sub"] });
  assert.equal(prev.useNum, 3);
  const d = tipsUseItem2SkinData({
    item: { wItemId: 412,
      series: 2002, btCount: 2,
      isUserItem: true },
    stdItemFor, bagItem: null,
    prev: prevOf(prev) });
  assert.equal(d.labTitle, "强化石凭证");
  assert.equal(d.iconSource, "13272");
  assert.equal(d.labTitleColor,
    TIPS_USE_ITEM2_GOODS_COLOR[2]);
  assert.equal(d.useNum, 3);
  assert.equal(d.itemNum, 5);
  assert.equal(d.lbCount, "3");
  assert.equal(d.unassigned, 0);
});

test("useItem2: add/sub守卫与空跑", () => {
  // sub 两次 5->3
  const d = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    numClicks: ["sub", "sub"] });
  assert.equal(d.useNum, 3);
  assert.equal(d.lbCount, "3");
  assert.equal(d.itemNum, 5);
  // add 到顶 itemNum 后空跑
  const top = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    numClicks: ["add", "add"] });
  assert.equal(top.useNum, 5);
  assert.equal(top.lbCount, "5");
  // sub 到 1 后空跑 (不下 0)
  const low = tipsUseItem2SkinData({
    item: { ...item383, btCount: 2 },
    stdItemFor,
    numClicks: ["sub", "sub", "sub"] });
  assert.equal(low.useNum, 1);
  assert.equal(low.lbCount, "1");
  // 纯函数守卫
  assert.deepEqual(
    tipsUseItem2AdjustNum(
      { useNum: 5, itemNum: 5,
        lbCount: "5" }, "add"),
    { useNum: 5, itemNum: 5,
      lbCount: "5", changed: false });
  assert.deepEqual(
    tipsUseItem2AdjustNum(
      { useNum: 1, itemNum: 5,
        lbCount: "1" }, "sub"),
    { useNum: 1, itemNum: 5,
      lbCount: "1", changed: false });
  assert.deepEqual(
    tipsUseItem2AdjustNum(
      { useNum: 0, itemNum: 0,
        lbCount: "0" }, "sub"),
    { useNum: 0, itemNum: 0,
      lbCount: "0", changed: false });
  assert.equal(
    tipsUseItem2AdjustNum(
      { useNum: 3, itemNum: 5,
        lbCount: "3" }, "add").useNum,
    4);
});

test("useItem2: StdItems缺失残留但按钮仍赋", () => {
  const prev = tipsUseItem2SkinData({
    item: item383, stdItemFor });
  const missing = { wItemId: 999999,
    series: 3003, btCount: 1,
    isUserItem: true };
  const d = tipsUseItem2SkinData({
    item: missing, stdItemFor,
    prev: prevOf(prev) });
  assert.equal(d.itemData, missing);
  assert.equal(d.curItem, missing);
  assert.equal(d.stdItem, null);
  assert.equal(d.bagFound, null);
  assert.equal(d.iconSource, "13255");
  assert.equal(d.labTitle, "1转神装包");
  assert.equal(d.lbCount, "5");
  assert.equal(d.useNum, 5);
  assert.equal(d.iconAssigned, false);
  assert.equal(d.countAssigned, false);
  assert.equal(d.unassigned, 3);
  // setter 末尾无条件赋
  assert.equal(d.dressLabel, "批量使用");
  assert.equal(d.dressAssigned, true);
  // 首次缺失残留皮肤默认
  const d0 = tipsUseItem2SkinData({
    item: missing, stdItemFor });
  assert.equal(d0.iconSource, "11000");
  assert.equal(d0.labTitle, "更好的装备");
  assert.equal(d0.labTitleColor,
    0xeee104);
  assert.equal(d0.lbCount, "100");
  assert.equal(d0.useNum, 0);
  assert.equal(d0.dressLabel, "批量使用");
});

test("useItem2: 非userItem全残留含itemData", () => {
  const prev = tipsUseItem2SkinData({
    item: item383, stdItemFor });
  const plain = { wItemId: 412,
    series: 4004, btCount: 1 };
  const d = tipsUseItem2SkinData({
    item: plain, stdItemFor,
    prev: { ...prevOf(prev),
      dressLabel: "穿  戴" } });
  assert.equal(d.curItem, plain);
  assert.equal(d.itemData, item383);
  assert.equal(d.iconSource, "13255");
  assert.equal(d.labTitle, "1转神装包");
  assert.equal(d.lbCount, "5");
  assert.equal(d.unassigned, 3);
  // 非 userItem 也赋批量使用
  assert.equal(d.dressLabel, "批量使用");
});

test("useItem2: showQuality越界颜色undefined照录", () => {
  const d = tipsUseItem2SkinData({
    item: { wItemId: 1, series: 5,
      btCount: 1, isUserItem: true },
    stdItemFor: () => ({ id: 1,
      name: "越界物", icon: 10000,
      showQuality: 9 }) });
  assert.equal(d.labTitle, "越界物");
  assert.equal(d.labTitleColor,
    undefined);
  assert.equal(d.colorAssigned, true);
  assert.equal(d.unassigned, 0);
});

test("useItem2: 倒计时6次tick序列与超限停", () => {
  const seq = [0, 1, 2, 3, 4, 5, 6]
    .map((ticks) =>
      tipsUseItem2SkinData({
        item: item383, stdItemFor,
        ticks }).autoDress);
  assert.deepEqual(seq, [
    "6秒后自动关闭",
    "5秒后自动关闭",
    "4秒后自动关闭",
    "3秒后自动关闭",
    "2秒后自动关闭",
    "1秒后自动关闭",
    "0秒后自动关闭"]);
  const over = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    ticks: 99 });
  assert.equal(over.timeNum, 0);
  assert.equal(over.autoDress,
    "0秒后自动关闭");
  // right 偏移
  assert.equal(tipsUseItem2SkinData({
    item: item383, stdItemFor,
    posX: 185 }).right, 215);
  assert.equal(tipsUseItem2SkinData({
    item: item383, stdItemFor,
    posX: 185, iFbP: true }).right,
    405);
});

test("useItem2: 单例复用重复add与hide残留", () => {
  const first = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    numClicks: ["sub"] });
  const second = tipsUseItem2SkinData({
    item: { wItemId: 999999,
      series: 3003, btCount: 1,
      isUserItem: true },
    stdItemFor, prev: prevOf(first) });
  assert.equal(second.listenerAdds, 2);
  assert.equal(second.listenerRemoves,
    0);
  assert.equal(second.timerRemoves, 2);
  assert.equal(second.useNum, 4);
  const hidden = tipsUseItem2SkinData({
    item: { wItemId: 412,
      series: 4004, btCount: 1 },
    stdItemFor,
    prev: { ...prevOf(second),
      bottom: 350, alpha: 0 },
    closed: true });
  assert.equal(hidden.closed, true);
  assert.equal(hidden.pooled, true);
  assert.equal(hidden.curItem, null);
  assert.equal(hidden.removedTipsObj
    .wItemId, 412);
  assert.equal(hidden.listenerAdds, 3);
  assert.equal(hidden.listenerRemoves,
    1);
  assert.equal(hidden.timerRemoves, 4);
  assert.equal(hidden.timerActive,
    false);
  // 本窗字段全残留
  assert.equal(hidden.iconSource,
    "13255");
  assert.equal(hidden.labTitle,
    "1转神装包");
  assert.equal(hidden.lbCount, "4");
  assert.equal(hidden.useNum, 4);
  assert.equal(hidden.itemNum, 5);
  assert.equal(hidden.dressLabel,
    "批量使用");
  assert.equal(hidden.autoDress,
    "6秒后自动关闭");
  assert.equal(hidden.bottom, 350);
  assert.equal(hidden.alpha, 0);
  assert.equal(hidden.unassigned, 0);
});

test("useItem2: 上游addTipsObj类型路由", () => {
  assert.deepEqual(
    tipsUseItem2Route(
      { useType: 1, dup: 9999 }),
    { type: 3,
      view: "TipsUseItemView" });
  assert.deepEqual(
    tipsUseItem2Route(
      { useType: undefined, dup: 9999 }),
    { type: 2,
      view: "TipsUseItemView2" });
  assert.deepEqual(
    tipsUseItem2Route(
      { useType: 0, dup: 1 }),
    { type: 1,
      view: "TipsUseItemView" });
  assert.equal(
    tipsUseItem2Route({}).type, 1);
});

test("useItem2: itemUseClick意图只透出", () => {
  assert.deepEqual(
    tipsUseItem2ClickIntent(
      item383, "closeBtn"),
    { kind: "close", onUseItem: null,
      hide: true, showItemTip: true,
      reproduced: false });
  // dress 用 btCount 非 useNum
  const dress = tipsUseItem2ClickIntent(
    item383, "dressBtn",
    { useNum: 3 });
  assert.equal(dress.kind, "dress");
  assert.equal(dress.onUseItem.count,
    5);
  assert.equal(dress.ignoredUseNum, 3);
  assert.equal(dress.hide, true);
  assert.equal(dress.showItemTip, true);
  const noSeries =
    tipsUseItem2ClickIntent(
      { wItemId: 383, btCount: 1 },
      "dressBtn");
  assert.equal(noSeries.onUseItem, null);
  assert.equal(noSeries.hide, true);
  // add/sub 不 hide 不续显
  assert.deepEqual(
    tipsUseItem2ClickIntent(
      item383, "addBtn"),
    { kind: "addNum", hide: false,
      showItemTip: false,
      reproduced: false });
  assert.equal(
    tipsUseItem2ClickIntent(
      item383, "subBtn").kind,
    "subNum");
  assert.equal(
    tipsUseItem2ClickIntent(
      item383, "itemIcon",
      { isButton: false }).kind,
    "none");
  assert.equal(
    tipsUseItem2ClickIntent(
      item383, "unknownBtn").kind,
    "none");
});

test("useItem2: 空态皮肤默认文案", () => {
  const d = tipsUseItem2SkinData({
    opened: false });
  assert.equal(d.everOpened, false);
  assert.equal(d.labTitle, "更好的装备");
  assert.equal(d.labTitleColor,
    0xeee104);
  assert.equal(d.dressLabel, "穿  戴");
  assert.equal(d.dressAssigned, false);
  assert.equal(d.iconSource, "11000");
  assert.equal(d.lbCount, "100");
  assert.equal(d.useNum, 0);
  assert.equal(d.itemNum, 0);
  assert.equal(d.autoDress, "");
  assert.equal(d.timeNum, 7);
  assert.equal(d.tweenTotalMs, 0);
  assert.equal(d.listenerAdds, 0);
  assert.equal(d.unassigned, 3);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TipsUseItemViewSkin2" xmlns:e="http://ns.egret.com/eui" xmlns:w="http://ns.egret.com/wing" width="156" height="250">
    <e:Image source="bg_bosstips1" />
    <e:Button id="btn_close" label="" width="60" height="60" y="-9" x="139">
        <e:skinName>
            <e:Skin states="up,down,disabled">
                <e:Image width="100%" height="100%" source="btn_guanbi3" source.down="btn_guanbi4" source.disabled="btn_guanbi4" />
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" />
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Label id="labTitle" text="更好的装备" size="20" textColor="0xeee104" y="18" stroke="2" horizontalCenter="0" />
    <e:Image source="bag_equipk" horizontalCenter="0" verticalCenter="-35" />
    <e:Image id="itemIcon" source="11000" verticalCenter="-37" horizontalCenter="0" />
    <e:Group y="130" x="15" width="127">
        <e:Button id="btnSub" label="" width="32" y="1">
            <e:skinName>
                <e:Skin states="up,down,disabled" xmlns:app="app.*">
                    <e:Image scaleX.down="0.95" scaleY.down="0.95" source="com_jianjian" source.down="com_jianjian" />
                    <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" />
                </e:Skin>
            </e:skinName>
        </e:Button>
        <e:Button id="btnAdd" label="" x="95" y="1">
            <e:skinName>
                <e:Skin states="up,down,disabled" xmlns:app="app.*">
                    <e:Image scaleX.down="0.95" scaleY.down="0.95" source="com_jiajia" source.down="com_jiajia" />
                    <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" />
                </e:Skin>
            </e:skinName>
        </e:Button>
        <e:Image anchorOffsetX="0" width="60" source="com_bg_kuang_3" scale9Grid="15,13,2,3" horizontalCenter="0"/>
        <e:Label id="lbCount" text="100" size="20" horizontalCenter="0" textAlign="center" verticalCenter="0" textColor="0xffffff"/>
    </e:Group>
    <e:Button id="dressEquip" label="穿  戴" scaleX="1" scaleY="1" width="113" height="44" horizontalCenter="1.5" verticalCenter="68">
        <e:skinName>
            <e:Skin states="up,down,disabled" xmlns:app="app.*">
                <e:Image source="tips_btn" source.down="tips_btn" horizontalCenter="0" verticalCenter="0" scaleX.down="0.95" scaleY.down="0.95"/>
                <e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0" size="18" textColor="0xf0c896" stroke="2"/>
            </e:Skin>
        </e:skinName>
    </e:Button>
    <e:Label id="autoDress" text="" size="18" textColor="0x28ee01" touchEnabled="false" horizontalCenter="1" bottom="12" stroke="2"/>
</e:Skin>`;

test("useItem2: apply仿真实皮肤", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = tipsUseItem2SkinData({
    item: item383, stdItemFor,
    numClicks: ["sub", "sub"] });
  const stats = applyTipsUseItem2SkinData(
    list, d, {});
  assert.equal(stats.iconSource, "13255");
  assert.equal(stats.labTitle,
    "1转神装包");
  assert.equal(stats.dressLabel,
    "批量使用");
  assert.equal(stats.lbCount, "3");
  assert.equal(stats.useNum, 3);
  assert.equal(stats.itemNum, 5);
  assert.equal(stats.autoDress,
    "6秒后自动关闭");
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const title = list.items
    .find((i) => i.id === "labTitle");
  assert.equal(title.runtimeData.text,
    "1转神装包");
  const count = list.items
    .find((i) => i.id === "lbCount");
  assert.equal(count.runtimeData.text,
    "3");
  const icon = list.items
    .find((i) => i.id === "itemIcon");
  assert.equal(icon.runtimeData.source,
    "13255");
  const dress = list.items
    .find((i) => i.id === "dressEquip");
  assert.equal(dress.runtimeData.name,
    "dressBtn");
  assert.equal(dress.runtimeData.label,
    "批量使用");
  const add = list.items
    .find((i) => i.id === "btnAdd");
  assert.equal(add.runtimeData.name,
    "addBtn");
  const sub = list.items
    .find((i) => i.id === "btnSub");
  assert.equal(sub.runtimeData.name,
    "subBtn");
  assert.equal(
    tipsUseItem2ListItemsFor(d)(), null);
  assert.match(
    tipsUseItem2SkinSignature(d),
    /13255/);
  assert.equal(
    tipsUseItem2SkinSignature(null),
    "none");
});
