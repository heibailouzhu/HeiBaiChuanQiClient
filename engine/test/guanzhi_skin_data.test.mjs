// role/guanzhi 目录一皮肤 1:1 数据赋值测试:
// GuanZhiSkin 双宿主, check
// guanzhi=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  GUANZHI_SKINS,
  guanzhiSkinData,
  guanzhiListItemsFor,
  applyGuanzhiSkinData,
  guanzhiSkinSignature,
} from "../src/guanzhi_skin_data.mjs";

const ROW1 = { officelevel: 1, circle: 0,
  levellimit: 30,
  attribute: [{ type: 5, value: 20 },
    { type: 76, value: 0 },
    { type: 77, value: 1 },
    { type: 141, value: 100 }],
  consume: [{ type: 2, id: 2, count: 1000 },
    { type: 0, id: 994, count: 5 }] };
const ROW2 = { officelevel: 2, circle: 1,
  levellimit: 40,
  attribute: [{ type: 5, value: 45 },
    { type: 76, value: 0 },
    { type: 77, value: 2 },
    { type: 141, value: 200 }],
  consume: [{ type: 2, id: 2, count: 5000 },
    { type: 0, id: 995, count: 6 }] };
const ROW28 = { officelevel: 28, circle: 10,
  levellimit: 120,
  attribute: [{ type: 5, value: 2350 }],
  consume: [{ type: 2, id: 2, count: 1000000 }] };
const TABLES = {
  officeRow: (lv) => ({ 1: ROW1, 2: ROW2,
    28: ROW28 })[lv] ?? null,
  getItemRouteRow: (id) => id === 932
    ? { itemid: 932, Route: [13, 4, 10, 1],
        itemstr: "获取绑金" } : null,
  costNameIcon: (type, id) => ({
    icon: type === 2 ? "icon_bindgold"
      : `icon_${id}` }),
};
const openSelf = (params) => guanzhiSkinData({
  event: "open",
  prev: guanzhiSkinData({ event: "initUI" }),
  params: { tables: TABLES, ...params } });
const openOther = (params) => guanzhiSkinData({
  host: "app.OtherPlayerGuanZhiView",
  event: "open",
  prev: guanzhiSkinData({
    host: "app.OtherPlayerGuanZhiView",
    event: "initUI" }),
  params: { tables: TABLES, ...params } });

test("皮肤元数据: 912x646/双宿主/引用数/默认", () => {
  const m = GUANZHI_SKINS.GuanZhiSkin;
  assert.equal(Object.keys(GUANZHI_SKINS).length, 1);
  assert.equal(m.width, 912);
  assert.equal(m.height, 646);
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 2);
  const d = guanzhiSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 14);
  assert.equal(d.parts.btnUp.text, "升阶官职");
  assert.equal(d.parts.isMaxLab.visible, false);
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.parts.gzImage.source, "gz_zw_0");
});

test("initUI 只建 costArr, 部件全未赋", () => {
  const d = guanzhiSkinData({ event: "initUI" });
  assert.equal(d.branch, "GuanZhiView.initUI");
  assert.equal(d.unassigned, 14);
  assert.ok(d.effects.includes("costArrCreated"));
});

test("自己 open office1: 双列/消耗/红点/标题", () => {
  const d = openSelf({ office: 1, circle: 1,
    level: 40,
    balances: { "2:2": 5000, "0:995": 6 } });
  assert.equal(d.branch, "GuanZhiView.open");
  assert.equal(d.title, "加官进爵");
  assert.equal(d.parts.currentLabel.text,
    "当前官职：");
  assert.equal(d.parts.gzImage.source, "gz_zw_1");
  assert.equal(d.parts.curGzImage.source,
    "gz_zw_1");
  assert.equal(d.parts.nextGzImage.source,
    "gz_zw_2");
  // 76 型空串过滤, 下一列同当前分支全名
  assert.deepEqual(d.curItems.map((i) => i.text),
    ["体力上限：+20", "攻魔道：0 - 1",
     "药品回复率：+1%"]);
  assert.equal(d.nextItems[0].text,
    "体力上限：+45");
  assert.equal(d.parts.levelLabel.text,
    "需要等级：1转40级");
  assert.equal(d.parts.levelLabel.textColor,
    "0xe5ddcf");
  assert.equal(d.parts.txt_get.text, "获取道具");
  assert.equal(d.parts.txt_get.textFlow,
    "<u>获取道具<u>");
  assert.equal(d.parts.txt_get.visible, true);
  assert.equal(d.costs.length, 2);
  assert.equal(d.costs[0].text, "5000/5000");
  assert.equal(d.costs[0].enough, true);
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.unassigned, 0);
});

test("office0 无当前行: cur 列隐/cur 图残留", () => {
  const d = openSelf({ office: 0, circle: 0,
    level: 10, balances: {} });
  assert.equal(d.parts.gCurList.visible, false);
  assert.equal(d.parts.gzImage.source, "gz_zw_0");
  assert.ok(!d.assigned.includes("curGzImage"));
  assert.equal(d.unassigned, 1);
  assert.equal(d.parts.nextGzImage.source,
    "gz_zw_1");
  // circle0 半角冒号, 等级不够红字
  assert.equal(d.parts.levelLabel.text,
    "需要等级:30级");
  assert.equal(d.parts.levelLabel.textColor,
    "0xe50000");
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.costs[0].haveKnown, false);
  assert.equal(d.balanceUnknown, 2);
});

test("满级28: isMax/箭头隐/x 右移/消耗隐", () => {
  const d = openSelf({ office: 28, circle: 10,
    level: 120, balances: { "2:2": 9 } });
  assert.equal(d.parts.isMaxLab.visible, true);
  assert.equal(d.parts.jiantou.visible, false);
  assert.equal(d.parts.btnUp.visible, false);
  assert.equal(d.parts.txt_get.visible, false);
  assert.equal(d.parts.costList.visible, false);
  assert.equal(d.parts.curGzImage.x, 366);
  assert.equal(d.parts.gCurList.x, 392);
  assert.equal(d.parts.redPoint.visible, false);
  // 后非满级 x 不恢复
  const e = guanzhiSkinData({
    event: "updateView", prev: d,
    params: { tables: TABLES, office: 1,
      circle: 1, level: 40,
      balances: { "2:2": 5000, "0:995": 6 } } });
  assert.equal(e.parts.curGzImage.x, 366);
  assert.equal(e.parts.isMaxLab.visible, false);
});

test("他人 open: 只读, txt_get 空显/消耗恒空", () => {
  const d = openOther({ office: 1 });
  assert.equal(d.branch,
    "OtherPlayerGuanZhiView.open");
  assert.equal(d.parts.btnUp.visible, false);
  assert.equal(d.parts.txt_get.visible, true);
  assert.equal(d.parts.txt_get.text, "");
  assert.equal(d.costs.length, 0);
  assert.equal(d.parts.costList.visible, true);
  // levelLabel/redPoint 不碰
  assert.ok(!d.assigned.includes("levelLabel"));
  assert.ok(!d.assigned.includes("redPoint"));
  assert.equal(d.nextItems.length, 3);
});

test("他人满级: isMax 显, redPoint 不碰", () => {
  const d = openOther({ office: 28 });
  assert.equal(d.parts.isMaxLab.visible, true);
  assert.equal(d.parts.txt_get.visible, false);
  assert.equal(d.parts.curGzImage.x, 366);
  assert.ok(!d.assigned.includes("redPoint"));
  assert.equal(d.unassigned, 1);
});

test("updateCostList 单独: 红点/消耗/txt_get", () => {
  const base = openSelf({ office: 1, circle: 1,
    level: 40,
    balances: { "2:2": 5000, "0:995": 6 } });
  const d = guanzhiSkinData({
    event: "updateCostList", prev: base,
    params: { tables: TABLES, office: 1,
      circle: 1, level: 40,
      balances: { "2:2": 100, "0:995": 6 } } });
  assert.equal(d.parts.redPoint.visible, false);
  assert.equal(d.costs[0].text, "100/5000");
  assert.equal(d.costs[0].enough, false);
  assert.equal(d.costs[0].segments[0].color,
    "0xe50000");
});

test("levelUp: 不足 Tips119/缺口开获取/够发包", () => {
  const low = guanzhiSkinData({
    event: "levelUp",
    params: { tables: TABLES, office: 1,
      circle: 0, level: 40, balances: {} } });
  assert.ok(low.effects.some(
    (e) => e.includes("tips119")));
  const lack = guanzhiSkinData({
    event: "levelUp",
    params: { tables: TABLES, office: 1,
      circle: 1, level: 40,
      balances: { "2:2": 100, "0:995": 6 } } });
  // type2 货币缺口硬编码 932
  assert.equal(lack.gaimItem.itemId, 932);
  assert.equal(lack.lastReturn, false);
  assert.ok(!lack.effects.includes("send_26_67透出"));
  const lackItem = guanzhiSkinData({
    event: "onGetProps",
    params: { tables: TABLES, office: 1,
      balances: { "2:2": 5000, "0:995": 2 } } });
  assert.equal(lackItem.gaimItem.itemId, 995);
  assert.equal(lackItem.gaimItem.needNum, 4);
  const ok = guanzhiSkinData({
    event: "levelUp",
    params: { tables: TABLES, office: 1,
      circle: 1, level: 40,
      balances: { "2:2": 5000, "0:995": 6 } } });
  assert.ok(ok.effects.includes("send_26_67透出"));
  const max = guanzhiSkinData({
    event: "levelUp",
    params: { tables: TABLES, office: 28,
      circle: 10, level: 120, balances: {} } });
  assert.equal(max.effects.length, 0);
});

test("getPropsTxt 路由缺失 visible 被覆写", () => {
  const tables = { ...TABLES,
    getItemRouteRow: () => null };
  const d = guanzhiSkinData({ event: "open",
    prev: guanzhiSkinData({ event: "initUI" }),
    params: { tables, office: 1, circle: 1,
      level: 40,
      balances: { "2:2": 5000, "0:995": 6 } } });
  // 下一官职行在, updateCostList 覆写为显
  assert.equal(d.parts.txt_get.visible, true);
  assert.equal(d.parts.txt_get.text, "获取道具");
});

test("close 双宿主差异与残留", () => {
  const base = openSelf({ office: 1, circle: 1,
    level: 40,
    balances: { "2:2": 5000, "0:995": 6 } });
  const d = guanzhiSkinData({ event: "close",
    prev: base });
  assert.equal(d.closed, true);
  assert.ok(d.effects.includes("unbindBtnUp"));
  assert.equal(d.parts.gzImage.source, "gz_zw_1");
  const other = guanzhiSkinData({
    host: "app.OtherPlayerGuanZhiView",
    event: "close", prev: openOther({ office: 1 }) });
  assert.ok(!other.effects.includes("unbindBtnUp"));
  assert.ok(other.effects.includes(
    "superCloseArgumentsArray"));
});

test("listItemsFor 三列皮肤名", () => {
  const d = openSelf({ office: 1, circle: 1,
    level: 40,
    balances: { "2:2": 5000, "0:995": 6 } });
  const fn = guanzhiListItemsFor(d);
  assert.equal(fn({ tag: "List",
    attrs: { id: "gCurList" } })[0].skinName,
    "FourImagesAttrItemCurSkin");
  assert.equal(fn({ tag: "List",
    attrs: { id: "gNextList" } })[0].skinName,
    "FourImagesAttrItemNextSkin");
  assert.equal(fn({ tag: "List",
    attrs: { id: "costList" } }).length, 2);
  assert.equal(fn({ tag: "List",
    attrs: { id: "other" } }), null);
});

test("apply 落绘制清单 + 签名", () => {
  const d = openSelf({ office: 1, circle: 1,
    level: 40,
    balances: { "2:2": 5000, "0:995": 6 } });
  const ids = Object.keys(
    GUANZHI_SKINS.GuanZhiSkin.parts);
  const items = ids.map((id) => ({
    id, path: id, visible: true,
    tag: ["gzImage", "curGzImage",
      "nextGzImage", "jiantou"].includes(id)
      ? "Image" : "Label",
    rect: { x: 0, y: 0, width: 10, height: 10 },
    label: { text: "" } }));
  items.push({ id: "txt_name",
    path: "dragDropUI@ViewBgWin1Skin/txt_name",
    visible: true, tag: "Label",
    rect: { x: 0, y: 0, width: 10, height: 10 },
    label: { text: "" } });
  const list = { items };
  const stats = applyGuanzhiSkinData(list, d, {});
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing, []);
  const name = items.find((i) => i.id === "txt_name");
  assert.equal(name.label.text, "加官进爵");
  assert.ok(guanzhiSkinSignature(d)
    .includes("GuanZhiView.open"));
});
