// FourImages 七皮肤 1:1 数据赋值测试:
// 四象面板/四象格/升阶窗/悬停提示/星格/
// 两死皮肤, check fourimages=sample[0-6|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FOUR_IMAGES_SKINS,
  FOUR_IMAGES_SAMPLE_DATA,
  FOUR_IMAGES_NAMES,
  FOUR_IMAGES_TITLES,
  fourImagesCStr,
  fourImagesSkinData,
  fourImagesListItemsFor,
  applyFourImagesSkinData,
  fourImagesSkinSignature,
} from "../src/four_images_skin_data.mjs";

const view = (params = {}, prev, event = "init") =>
  fourImagesSkinData({ event, params, prev });
const win = (params = {}, prev, event = "open") =>
  fourImagesSkinData({
    skin: "FourImageLevelUpWinSkin",
    event, params, prev });
const show = (params = {}, prev,
    event = "updateStr") =>
  fourImagesSkinData({
    skin: "FourImagesShowInfoViewSkin",
    event, params: { pos: 1, ...params }, prev });
const item = (params = {}, prev, event = "setData") =>
  fourImagesSkinData({
    skin: "FourImagesItemViewSkin",
    event, params: { pos: 1, ...params }, prev });

test("皮肤元数据: 七皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(FOUR_IMAGES_SKINS).length, 7);
  const v = FOUR_IMAGES_SKINS.FourImagesViewSkin;
  assert.equal(v.host, "app.FourImagesView");
  assert.equal(v.width, 384);
  assert.equal(v.height, 447);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 2);
  assert.equal(v.parts.bg.source, "bg_sixiang_png");
  assert.equal(v.parts.goBtn.label, "前往提升");
  assert.equal(v.parts.redPoint.visible, false);
  const i = FOUR_IMAGES_SKINS.FourImagesItemViewSkin;
  assert.equal(i.host, "app.FourImagesItemView");
  assert.equal(i.width, 144);
  assert.equal(i.height, 173);
  assert.equal(i.exmlRefs, 4);
  assert.equal(i.parts.seletectd.source, "");
  assert.equal(i.parts.seletectd.visible, false);
  assert.equal(i.parts.lbLevel.text, "四阶青龙");
  assert.equal(i.parts.lbLevel.visible, false);
  assert.equal(i.parts.listStar.visible, false);
  const w = FOUR_IMAGES_SKINS.FourImageLevelUpWinSkin;
  assert.equal(w.host, "app.FourImageLevelUpWin");
  assert.equal(w.width, 912);
  assert.equal(w.parts.lbMax.text, "青龙之魂已达满阶");
  assert.equal(w.parts.costLab.visible, false);
  const s = FOUR_IMAGES_SKINS
    .FourImagesShowInfoViewSkin;
  assert.equal(s.height, 342.33);
  assert.equal(s.parts.lbTitle.text, "5星28阶青龙之魂");
  assert.equal(s.parts.curOrder.text, "二阶");
  const star = FOUR_IMAGES_SKINS.FourImagesStarViewSkin;
  assert.equal(star.exmlRefs, 8);
  assert.equal(star.parts.star_1.visible, false);
  const lv = FOUR_IMAGES_SKINS.FourImagesLevelViewSkin;
  assert.equal(lv.host, "app.FourImagesLevelView");
  assert.equal(lv.exmlRefs, 0);
  const info = FOUR_IMAGES_SKINS
    .FourImagesInfoLevelViewSkin;
  assert.equal(info.host, null);
  assert.equal(info.jsRefs, 0);
  assert.deepEqual(FOUR_IMAGES_NAMES,
    ["青龙之魂", "白虎之魂", "朱雀之魂", "玄武之魂"]);
  assert.deepEqual(FOUR_IMAGES_TITLES,
    ["青龙", "白虎", "朱雀", "玄武"]);
});

test("CStr: 中文数字查表边界", () => {
  assert.equal(fourImagesCStr(0), "零");
  assert.equal(fourImagesCStr(10), "十");
  assert.equal(fourImagesCStr(40), "四十");
  assert.equal(fourImagesCStr(99), "九十九");
  assert.equal(fourImagesCStr(100), "");
  assert.equal(fourImagesCStr(-1), "");
});

test("面板 init 自己: 发包透出/四格标题/红点", () => {
  const d = view();
  assert.equal(d.branch, "FourImagesView.init");
  assert.ok(d.effects.some(
    (e) => e.startsWith("send_29_1:Four(2)")));
  assert.deepEqual(
    d.itemViews.map((c) => c.lbTitle),
    ["青龙1阶", "白虎", "朱雀2阶", "玄武0阶"]);
  assert.deepEqual(
    d.itemViews.map((c) => c.iconSource),
    ["sx_icon_1", "sx_icon_2",
      "sx_icon_3", "sx_icon_4"]);
  // pos2 无行 lbLevel 清空, 其余残留静态
  assert.equal(d.itemViews[1].lbLevel, "");
  assert.equal(d.itemViews[0].lbLevel, "四阶青龙");
  assert.equal(d.viewRed, true);
  assert.equal(d.parts.redPoint.visible, true);
  assert.equal(d.unassigned, 1); // bg
});

test("面板 init 他人: goBtn 隐/不发包/红点残留", () => {
  const d = view({ other: true });
  assert.equal(d.branch,
    "OtherPlayerFourImagesView.init");
  assert.equal(d.parts.goBtn.visible, false);
  assert.ok(!d.effects.some(
    (e) => e.startsWith("send_29_1")));
  assert.equal(d.viewRed, null);
  assert.equal(d.parts.redPoint.visible, false);
  // otherLevels 2/1/null/0
  assert.deepEqual(
    d.itemViews.map((c) => c.lbTitle),
    ["青龙2阶", "白虎1阶", "朱雀", "玄武0阶"]);
});

test("面板 updateData 死表达式/mouseMove 双 type", () => {
  const d = view({}, view(), "updateData");
  assert.ok(d.effects.some(
    (e) => e.includes("死表达式")));
  const m0 = view({ pos: 2 }, view(), "mouseMove");
  assert.ok(m0.effects.some(
    (e) => e.includes("TIPS_FOURIMAGE:pos2:type0")));
  const m1 = view({ pos: 2 },
    view({ other: true }), "mouseMove");
  assert.ok(m1.effects.some(
    (e) => e.includes("TIPS_FOURIMAGE:pos2:type1")));
  const out = view({ mouseOut: true },
    view(), "mouseMove");
  assert.ok(out.effects.some(
    (e) => e.includes("closeTips")));
});

test("面板 onClick/$onClose/destroy", () => {
  const c = view({}, view(), "onClick");
  assert.ok(c.effects.some(
    (e) => e.includes("open:FourImageLevelUpWin")));
  const x = view({}, view(), "$onClose");
  assert.equal(x.effects.filter(
    (e) => e.includes("mouseMove两次")).length, 4);
  assert.ok(x.effects.some(
    (e) => e.includes("seltecdFourImagesItem=null")));
  const de = view({}, view({ other: true }),
    "destroy");
  assert.ok(de.effects.some(
    (e) => e.includes("空函数")));
});

test("红点: 材料不足/满阶清零/无行取 lv1", () => {
  const poor = view({
    owned: { "0:9001": 0, "0:9002": 0,
      "0:9004": 0, "2:2": 0 } },
    undefined, "updateRedPoint");
  assert.equal(poor.viewRed, false);
  const rich = view({
    levels: { 1: 2, 2: 2, 3: 2, 4: 2 } },
    undefined, "updateRedPoint");
  assert.equal(rich.viewRed, false);
});

test("格 setData 自己/他人/无行/配置缺失抛", () => {
  const a = item();
  assert.equal(a.parts.lbTitle.text, "青龙1阶");
  assert.equal(a.level, 1);
  const b = item({ other: 1 });
  assert.equal(b.parts.lbTitle.text, "青龙2阶");
  const c = item({ pos: 2 });
  assert.equal(c.parts.lbTitle.text, "白虎");
  assert.equal(c.parts.lbLevel.text, "");
  assert.equal(c.parts.lbLevel.visible, false);
  const d = item({ levels: { 1: 9 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "setData:s.fsname");
  assert.equal(d.parts.lbTitle.text, "青龙");
});

test("格 fsname 前缀/updateData 图标/setSeleted", () => {
  const config = structuredClone(
    FOUR_IMAGES_SAMPLE_DATA.config);
  config[1][1].fsname = "星";
  const a = item({ config });
  assert.equal(a.parts.lbTitle.text, "青龙星1阶");
  const u = item({ pos: 3 }, undefined, "updateData");
  assert.equal(u.parts.icon.source, "sx_icon_3");
  const s = item({ value: true },
    undefined, "setSeleted");
  assert.equal(s.parts.seletectd.visible, true);
  assert.equal(s.parts.seletectd.source, "");
});

test("升阶窗 initUI/open: 标题/页签/当前页赋值", () => {
  const init = win({}, undefined, "initUI");
  const d = win({}, init);
  assert.equal(d.title, "四象之力");
  assert.deepEqual(d.tabData.map((t) => t.name),
    FOUR_IMAGES_NAMES);
  assert.equal(d.selectedIndex, 0);
  assert.equal(d.parts.curLV.text, "当前等级：1");
  assert.equal(d.parts.nextLv.text, "下一等级：2");
  assert.equal(d.parts.curOrder.text, "一阶");
  assert.equal(d.effFile, "eff_sx1");
  assert.equal(d.cfgCur.lv, 2);
  assert.equal(d.costData.length, 2);
  assert.ok(d.effects.some(
    (e) => e.includes("GET_PROPS_STRENGTHEN_"
      + "FOUR_IMAGE")));
  // costLab/pageGroup 未赋值
  assert.equal(d.unassigned, 2);
});

test("升阶窗红点: 逐 pos 显隐", () => {
  const d = win();
  // pos1 下一级够; pos2 无行 lv1 材料 0 不够;
  // pos3 满阶隐; pos4 lv1 够
  assert.deepEqual([1, 2, 3, 4].map(
    (p) => d.parts[`redPoint${p}`].visible),
    [true, false, false, true]);
});

test("升阶窗无数据行页: 零阶硬编码", () => {
  const d = win({ itemIndex: 1 }, win(), "onChange");
  assert.equal(d.parts.curLV.text, "当前等级：0");
  assert.equal(d.parts.nextLv.text, "下一等级：1");
  assert.equal(d.parts.curOrder.text, "零阶");
  assert.equal(d.cfgCur.lv, 1);
  assert.equal(d.effFile, "eff_sx2");
});

test("升阶窗满阶页与 txt_get 切回恒隐", () => {
  const max = win({ itemIndex: 2 }, win(), "onChange");
  assert.equal(max.parts.lbMax.text, "朱雀之魂已达满阶");
  assert.equal(max.parts.lbMax.visible, true);
  assert.equal(max.parts.lbMax0.visible, true);
  assert.equal(max.parts.btnUp.visible, false);
  assert.equal(max.parts.txt_get.visible, false);
  assert.equal(max.parts.nextLv.visible, false);
  const back = win({ itemIndex: 0 }, max, "onChange");
  assert.equal(back.parts.btnUp.visible, true);
  assert.equal(back.parts.lbMax.visible, false);
  assert.equal(back.parts.txt_get.visible, false);
});

test("升阶窗配置缺失残留与抛错点", () => {
  const d = win({ levels: { 1: 9 } });
  assert.equal(d.threw, true);
  // updateList n 假残留后 setAttribData s 缺失抛
  assert.equal(d.throwStage, "setAttribData:s.cost");
  assert.equal(d.parts.curLV.text, "当前等级:9");
  const emptyCost = structuredClone(
    FOUR_IMAGES_SAMPLE_DATA.config);
  emptyCost[1][1].cost = [];
  const empty = win({ config: emptyCost,
    levels: { 1: 0 } });
  assert.equal(empty.threw, true);
  assert.equal(empty.throwStage,
    "setAttribData:s.cost[0].id");
});

test("升阶窗 levelUp 发包/材料拦截/onGetProps", () => {
  const d = win({}, win(), "levelUp");
  assert.ok(d.effects.some(
    (e) => e.startsWith("send_29_2:Four(2):1")));
  const blocked = win({
    costItem: { itemId: 853, itemId2: 0 } },
    win(), "levelUp");
  assert.ok(blocked.effects.some(
    (e) => e.includes("open:GaimItemWin:853")));
  assert.ok(!blocked.effects.some(
    (e) => e.startsWith("send_29_2")));
  const fb = win({
    item: { itemId: 0, itemId2: 854 } },
    win(), "onGetProps");
  assert.ok(fb.effects.some(
    (e) => e.includes("open:GaimItemWin:854")));
  const opened = win({
    item: { itemId: 853, itemId2: 0 },
    gaimItemOpen: true }, win(), "onGetProps");
  assert.ok(opened.effects.some(
    (e) => e.includes("已开不重开")));
});

test("升阶窗 onChange 关 GaimItemWin/postFourResult", () => {
  const d = win({ itemIndex: 3, gaimItemOpen: true },
    win(), "onChange");
  assert.ok(d.effects.some(
    (e) => e.includes("close:GaimItemWin")));
  const ok = win({ result: 4 }, win(),
    "postFourResult");
  assert.ok(ok.effects.some(
    (e) => e.includes("payResultMC:0")));
  const no = win({}, win(), "postFourResult");
  assert.ok(no.effects.some(
    (e) => e.includes("payResultMC:1")));
  const other = win({ result: 2 }, win(),
    "postFourResult");
  assert.ok(!other.effects.some(
    (e) => e.includes("payResultMC")));
});

test("升阶窗 close 解绑与 mc 销毁", () => {
  const d = win({}, win(), "close");
  assert.ok(d.effects.some(
    (e) => e.includes("post_gaimItemView")));
  assert.ok(d.effects.some(
    (e) => e.includes("mc.destroy")));
  assert.equal(d.mcAlive, false);
});

test("提示窗自己有行: 标题/阶/属性/txtAttrib 恒隐", () => {
  const d = show();
  assert.equal(d.parts.lbTitle.text, "1阶青龙之魂");
  assert.equal(d.parts.curOrder.text, "一阶");
  assert.deepEqual(d.curAttrib, ["合成属性甲+100"]);
  assert.equal(d.parts.txtAttrib.visible, false);
  assert.ok(d.effects.some(
    (e) => e.includes("language_FourImages_Tips1")));
  assert.equal(d.parts.gNextList.visible, false);
  assert.equal(d.parts.txtLimit.visible, false);
  assert.equal(d.unassigned, 0);
});

test("提示窗他人/无行零阶/pos 假残留", () => {
  const other = show({ type: 1 });
  assert.equal(other.parts.lbTitle.text, "2阶青龙之魂");
  const none = show({ pos: 2 });
  assert.equal(none.parts.lbTitle.text, "白虎之魂");
  assert.equal(none.parts.curOrder.text, "零阶");
  assert.ok(none.effects.some(
    (e) => e.includes("求值丢弃")));
  const fake = show({ pos: 0 });
  assert.equal(fake.parts.lbTitle.text,
    "5星28阶青龙之魂");
});

test("提示窗 limit 四长写文恒隐/非四长死循环", () => {
  const config = structuredClone(
    FOUR_IMAGES_SAMPLE_DATA.config);
  config[1][2].limit = [{ lv: 2 }, {}, {}, {}];
  const d = show({ config });
  assert.equal(d.parts.txtLimit.text,
    "需要四象神兽都达到2阶才能升阶");
  assert.equal(d.parts.txtLimit.visible, false);
  const config2 = structuredClone(
    FOUR_IMAGES_SAMPLE_DATA.config);
  config2[1][2].limit = [{ lv: 2 }];
  const d2 = show({ config: config2 });
  assert.ok(d2.effects.some(
    (e) => e.includes("空循环死代码")));
  assert.equal(d2.parts.txtLimit.text,
    "需要四象神兽都达到5星0阶才能升阶");
});

test("提示窗配置缺失抛/close", () => {
  const d = show({ levels: { 1: 9 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "setData:r.fsname");
  const c = show({}, show(), "close");
  assert.ok(c.effects.some(
    (e) => e.includes("mc.destroy")));
  assert.equal(c.mcAlive, false);
});

test("星格 setData 仅 1 显", () => {
  const star = (value) => fourImagesSkinData({
    skin: "FourImagesStarViewSkin",
    event: "setData", params: { value } });
  assert.equal(star(1).parts.star_1.visible, true);
  assert.equal(star(2).parts.star_1.visible, false);
  assert.equal(star(0).parts.star_1.visible, false);
  assert.equal(star(1).unassigned, 1); // star_0
});

test("两死皮肤不赋值", () => {
  for (const skin of ["FourImagesLevelViewSkin",
      "FourImagesInfoLevelViewSkin"]) {
    const d = fourImagesSkinData({
      skin, event: "init" });
    assert.ok(d.branch.endsWith("deadSkin"));
    assert.equal(d.assigned.length, 0);
    assert.equal(d.unassigned,
      Object.keys(FOUR_IMAGES_SKINS[skin].parts)
        .length);
  }
});

test("空样本与未知事件", () => {
  const d = fourImagesSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 7);
  const u = view({}, undefined, "nope");
  assert.equal(u.branch, "unknownHostEvent");
  assert.ok(u.pendingSegments
    .includes("unknownHostEvent"));
});

test("listItemsFor 四列表皮肤名", () => {
  const d = win();
  const f = fourImagesListItemsFor(d);
  const tab = f({ tag: "List",
    attrs: { id: "tabList" } });
  assert.equal(tab.length, 4);
  assert.equal(tab[0].skinName, "TradeLineTabSkin");
  const cost = f({ tag: "List",
    attrs: { id: "costList" } });
  assert.equal(cost[0].skinName,
    "FourImagesCostItemSkin");
  const cur = f({ tag: "List",
    attrs: { id: "gCurList" } });
  assert.equal(cur[0].skinName,
    "FourImagesAttrItemCurSkin");
  const next = f({ tag: "List",
    attrs: { id: "gNextList" } });
  assert.equal(next[0].skinName,
    "FourImagesAttrItemNextSkin");
  assert.equal(f({ tag: "Label",
    attrs: { id: "tabList" } }), null);
});

test("apply: 宿主缺失/签名/子格赋值", () => {
  const d = view();
  const list = { items: [
    { id: "bg", tag: "Image", path: "bg",
      visible: true, rect: {} },
    { id: "goBtn", tag: "Button", path: "goBtn",
      visible: true, button: {}, rect: {} },
    { id: "redPoint", tag: "Group",
      path: "redPoint", visible: false, rect: {} },
    { id: "icon", tag: "Image",
      path: "fourImagesItemView_1/icon",
      visible: true, rect: {} },
    { id: "lbTitle", tag: "BitmapLabel",
      path: "fourImagesItemView_1/lbTitle",
      visible: true, rect: {} },
  ] };
  const stats = applyFourImagesSkinData(list, d);
  assert.ok(stats.hostMissing
    .includes("fourImagesItemView_1"));
  assert.equal(list.items[3].source, "sx_icon_1");
  assert.equal(list.items[4].text, "青龙1阶");
  assert.equal(list.items[1].button.label, "前往提升");
  assert.equal(stats.viewRed, true);
  assert.equal(fourImagesSkinSignature(d),
    fourImagesSkinSignature(structuredClone(d)));
  assert.equal(fourImagesSkinSignature(null), "none");
});
