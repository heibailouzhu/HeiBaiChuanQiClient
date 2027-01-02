// WordFormula 四皮肤 1:1 数据赋值测试:
// 字诀面板/字诀格/升阶窗/悬停提示,
// check wordformula=sample[0-3|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  WORD_FORMULA_SKINS,
  WORD_FORMULA_SAMPLE_DATA,
  WORD_FORMULA_NAMES,
  wordFormulaCStr,
  wordFormulaSkinData,
  wordFormulaListItemsFor,
  applyWordFormulaSkinData,
  wordFormulaSkinSignature,
} from "../src/word_formula_skin_data.mjs";

const view = (params = {}, prev, event = "initUI") =>
  wordFormulaSkinData({
    event, params: { roleType: 1, ...params }, prev });
const win = (params = {}, prev, event = "open") =>
  wordFormulaSkinData({
    skin: "WordFormulaLevelUpWinSkin",
    event, params, prev });
const show = (params = {}, prev,
    event = "updateStr") =>
  wordFormulaSkinData({
    skin: "WordFormulaShowInfoViewSkin",
    event, params: { pos: 1, level: 1, ...params },
    prev });
const item = (params = {}, prev, event = "setData") =>
  wordFormulaSkinData({
    skin: "WordFormulaItemViewSkin",
    event, params: { pos: 1, roleType: 1, ...params },
    prev });

test("皮肤元数据: 四皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(WORD_FORMULA_SKINS).length, 4);
  const v = WORD_FORMULA_SKINS.WordFormulaViewSkin;
  assert.equal(v.host, "app.WordFormulaView");
  assert.equal(v.width, 384);
  assert.equal(v.height, 447);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.bg.source, "bg_zijue_png");
  assert.equal(v.parts.goBtn.label, "前往提升");
  assert.equal(v.parts.redPoint.visible, false);
  const i = WORD_FORMULA_SKINS
    .WordFormulaItemViewSkin;
  assert.equal(i.host, "app.WordFormulaItemView");
  assert.equal(i.width, 100);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 0);
  assert.equal(i.parts.icon.source, "zj_1_1");
  const w = WORD_FORMULA_SKINS
    .WordFormulaLevelUpWinSkin;
  assert.equal(w.host, "app.WordFormulaLevelUpWin");
  assert.equal(w.width, 912);
  assert.equal(w.height, 646);
  // 皮肤静态假文本/四象残留
  assert.equal(w.parts.curLV.text, "当前等级:9");
  assert.equal(w.parts.lbMax.text, "青龙之魂已达满阶");
  assert.equal(w.parts.costLab.visible, false);
  assert.equal(w.parts.btnUp.label, "立即升星");
  const s = WORD_FORMULA_SKINS
    .WordFormulaShowInfoViewSkin;
  assert.equal(s.host,
    "app.WordFormulaShowInfoView");
  assert.equal(s.width, 248);
  assert.equal(s.height, null);
  assert.equal(s.parts.gNextList.visible, false);
  assert.equal(s.parts.txtAttrib.visible, false);
  assert.deepEqual(WORD_FORMULA_NAMES,
    ["天字诀", "下字诀", "无字诀", "双字诀"]);
});

test("空态: 四皮肤未赋值件数", () => {
  assert.equal(wordFormulaSkinData({}).unassigned, 7);
  assert.equal(item({}, null, null).unassigned, 2);
  assert.equal(win({}, null, null).unassigned, 18);
  assert.equal(show({}, null, null).unassigned, 7);
});

test("getCStr: 中文数字表 0-99, 越界空串", () => {
  assert.equal(wordFormulaCStr(0), "零");
  assert.equal(wordFormulaCStr(9), "九");
  assert.equal(wordFormulaCStr(10), "十");
  assert.equal(wordFormulaCStr(11), "十一");
  assert.equal(wordFormulaCStr(20), "二十");
  assert.equal(wordFormulaCStr(50), "五十");
  assert.equal(wordFormulaCStr(99), "九十九");
  assert.equal(wordFormulaCStr(100), "");
  assert.equal(wordFormulaCStr(-1), "");
  assert.equal(wordFormulaCStr(undefined), "");
});

test("View initUI 自己: 四格标题/颜色/图标按等级", () => {
  const d = view();
  assert.equal(d.threw, false);
  assert.deepEqual(d.itemViews.map((c) => c.lbTitle),
    ["天字诀1级", "下字诀0级",
      "无字诀2级", "双字诀1级"]);
  assert.deepEqual(
    d.itemViews.map((c) => c.iconSource),
    ["zj_2_1", "zj_1_2", "zj_3_3", "zj_2_4"]);
  assert.equal(d.itemViews[0].lbTitleColor, 2682369);
  assert.deepEqual(d.itemViews.map((c) => c.pos),
    [1, 2, 3, 4]);
  // bg/goBtn/redPoint 未赋值
  assert.equal(d.unassigned, 3);
});

test("View initUI roleType 未赋值: 四格全落 0 级", () => {
  const d = wordFormulaSkinData({
    event: "initUI", params: {} });
  assert.deepEqual(d.itemViews.map((c) => c.level),
    [0, 0, 0, 0]);
  assert.equal(d.itemViews[2].lbTitle, "无字诀0级");
});

test("View 他人面板: 取 otherLevels, goBtn 隐不发包", () => {
  const init = view({ roleType: 2 });
  assert.deepEqual(init.itemViews.map((c) => c.level),
    [2, 1, 0, 0]);
  const d = view({}, init, "initOtherPlayerView");
  assert.equal(d.parts.goBtn.visible, false);
  assert.ok(!d.effects.some(
    (e) => e.startsWith("send_29")));
});

test("View initMyRoleView: send_29_1 透出+红点", () => {
  const d = view({}, view(), "initMyRoleView");
  assert.ok(d.effects.includes(
    "send_29_1:WordFormu(5)透出(writeByte)"));
  assert.ok(d.effects.includes(
    "observe:post_StrengthenData->updateData"));
  // pos1 下一级材料 9001x3 拥有 5 够 -> 红
  assert.equal(d.viewRed, true);
  assert.equal(d.parts.redPoint.visible, true);
});

test("View 红点: 材料全不足/全满级不红", () => {
  const poor = view({ owned: {} }, null,
    "updateRedPoint");
  assert.equal(poor.viewRed, false);
  const maxed = view(
    { levels: { 1: 2, 2: 2, 3: 2, 4: 2 } },
    null, "updateRedPoint");
  assert.equal(maxed.viewRed, false);
  assert.equal(maxed.parts.redPoint.visible, false);
});

test("View mouseMove/onClick/$onClose 透出", () => {
  const init = view();
  const over = view({ pos: 3 }, init, "mouseMove");
  assert.ok(over.effects.some((e) =>
    e === "tips:TIPS_WordFormula:pos3:type2透出"));
  const out = view({ mouseOut: true }, init,
    "mouseMove");
  assert.ok(out.effects.includes("closeTips透出"));
  const click = view({}, init, "onClick");
  assert.ok(click.effects.includes(
    "open:WordFormulaLevelUpWin透出"));
  const close = view({}, init, "$onClose");
  assert.ok(close.effects.includes(
    "unbind:itemView1:mouseMove两次"));
  assert.ok(close.effects.includes(
    "unbind:goBtn:onClick"));
});

test("Item setData: 自己/他人/未知 roleType", () => {
  const mine = item();
  assert.equal(mine.level, 1);
  assert.equal(mine.parts.lbTitle.text, "天字诀1级");
  assert.equal(mine.parts.icon.source, "zj_2_1");
  assert.equal(mine.unassigned, 0);
  const other = item({ roleType: 2 });
  assert.equal(other.level, 2);
  assert.equal(other.parts.lbTitle.text, "天字诀2级");
  const unknown = item({ roleType: 9 });
  assert.equal(unknown.level, 0);
  assert.equal(unknown.parts.lbTitle.text, "天字诀0级");
});

test("Item setData 配置缺失: level 照设三件残留", () => {
  const d = item({ config: null });
  assert.equal(d.level, 1);
  assert.equal(d.parts.lbTitle.text, "");
  assert.equal(d.parts.icon.source, "zj_1_1");
  assert.equal(d.unassigned, 2);
});

test("Item setSeleted: 无 seletectd 节点死代码抛", () => {
  const d = item({ value: true }, null, "setSeleted");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "setSeleted:seletectd.visible");
  const init = item({}, null, "init");
  assert.equal(init.threw, false);
});

test("Win open: 标题/页签/首部位/红点/costLab 死件", () => {
  const d = win();
  assert.equal(d.threw, false);
  assert.equal(d.title, "字诀");
  assert.equal(d.selectedIndex, 0);
  assert.deepEqual(d.tabData.map((t) => t.name),
    WORD_FORMULA_NAMES);
  assert.equal(d.parts.curLV.text, "当前等级：1");
  assert.equal(d.parts.nextLv.text, "下一等级：2");
  assert.equal(d.parts.nextLv.visible, true);
  assert.equal(d.parts.curOrder.text, "一级");
  assert.equal(d.effFile, "effzijue_2_1");
  assert.equal(d.cfgCur.lv, 2);
  assert.deepEqual(d.costData,
    [{ id: 9001, type: 0, count: 3 }]);
  // 红点: pos1 够(5>=3)/pos2 不够/pos3 满/pos4 不够(1<3)
  assert.equal(d.parts.redPoint1.visible, true);
  assert.equal(d.parts.redPoint2.visible, false);
  assert.equal(d.parts.redPoint3.visible, false);
  assert.equal(d.parts.redPoint4.visible, false);
  // 只 costLab 永不赋值
  assert.equal(d.unassigned, 1);
  assert.equal(d.parts.costLab.visible, false);
  assert.ok(d.effects.includes(
    "observe:GET_PROPS_STRENGTHEN_"
    + "WORD_FORMULA->onGetProps"));
});

test("Win initUI: 四列表渲染器双路", () => {
  const d = win({}, null, "initUI");
  assert.ok(d.effects.includes(
    "tabList.itemRenderer:TradeLineTabView"));
  assert.ok(d.effects.includes(
    "costList.itemRenderer:WordFormulaCostItem"));
  assert.ok(d.effects.includes(
    "gNextList.itemRenderer:"
    + "WordFormulaAttrItemNextView"));
});

test("Win 切满阶页签再切回: txt_get 恒隐残留", () => {
  const opened = win();
  const maxed = win({ itemIndex: 2 }, opened,
    "onChange");
  assert.equal(maxed.parts.lbMax.text, "无字诀已达满阶");
  assert.equal(maxed.parts.lbMax.visible, true);
  assert.equal(maxed.parts.lbMax0.visible, true);
  assert.equal(maxed.parts.btnUp.visible, false);
  assert.equal(maxed.parts.costList.visible, false);
  assert.equal(maxed.parts.txt_get.visible, false);
  assert.equal(maxed.cfgCur, null);
  // 下一级属性空 -> nextLv 隐
  assert.equal(maxed.parts.nextLv.visible, false);
  const back = win({ itemIndex: 0 }, maxed,
    "onChange");
  assert.equal(back.parts.btnUp.visible, true);
  assert.equal(back.parts.costList.visible, true);
  assert.equal(back.parts.lbMax.visible, false);
  // 怪癖: txt_get 不恢复
  assert.equal(back.parts.txt_get.visible, false);
});

test("Win 0 级不走满阶支 (max=0 亦然)", () => {
  const d = win({ levels: { 1: 0, 2: 0, 3: 0, 4: 0 },
    config: { 1: { 0: { pos: 1, lv: 0,
      endname: "0级", colorid: 1, attr: [],
      cost: [] } } } }, null, "updateList");
  // 下一级配置缺失在 setAttribData 抛, 非满阶支
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "setAttribData:a.cost");
  assert.equal(d.parts.lbMax.visible, false);
});

test("Win updateList 配置缺失: n.colorid 抛在赋值前", () => {
  const d = win({ config: null }, null, "updateList");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "updateList:n.colorid");
  assert.equal(d.parts.curLV.text, "当前等级:9");
});

test("Win cost 空数组: a.cost[0].id 抛", () => {
  const cfg = structuredClone(
    WORD_FORMULA_SAMPLE_DATA.config);
  cfg[1][2].cost = [];
  const d = win({ config: cfg }, null, "updateList");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "setAttribData:a.cost[0].id");
});

test("Win levelUp: 材料缺转获取窗不发包, 够发 29/2", () => {
  const opened = win();
  const lack = win({ costItem: { itemId: 9001,
    itemId2: 0 } }, opened, "levelUp");
  assert.ok(lack.effects.includes(
    "open:GaimItemWin:9001透出"));
  assert.ok(lack.effects.includes(
    "levelUp:return:false"));
  assert.ok(!lack.effects.some(
    (e) => e.startsWith("send_29_2")));
  const ok = win({ costItem: { itemId: 0,
    itemId2: 0 } }, opened, "levelUp");
  assert.ok(ok.effects.includes(
    "send_29_2:WordFormu(5):1透出"
    + "(writeByte+writeByte)"));
});

test("Win onGetProps: itemId2 回退/已开不重开/cfgCur 空", () => {
  const opened = win();
  const fb = win({ item: { itemId: 0, itemId2: 9002 } },
    opened, "onGetProps");
  assert.ok(fb.effects.includes(
    "open:GaimItemWin:9002透出"));
  const already = win({ item: { itemId: 9001 },
    gaimItemOpen: true }, opened, "onGetProps");
  assert.ok(already.effects.includes(
    "GaimItemWin已开不重开"));
  const noCfg = win({ cfgCur: null,
    item: { itemId: 9001 } }, opened, "onGetProps");
  assert.ok(!noCfg.effects.some(
    (e) => e.includes("GaimItemWin:9001")));
});

test("Win postFourResult: 4 成功/真非4 无-op/假失败", () => {
  const ok = win({ result: 4 }, null,
    "postFourResult");
  assert.ok(ok.effects.includes("payResultMC:0透出"));
  const other = win({ result: 1 }, null,
    "postFourResult");
  assert.ok(!other.effects.some(
    (e) => e.startsWith("payResultMC")));
  const undef = win({}, null, "postFourResult");
  assert.ok(undef.effects.includes("payResultMC:1透出"));
});

test("Win updateRedPoint: cfgCur 材料 replaceAll", () => {
  const opened = win();
  const d = win({ owned: { "0:9001": 0 } }, opened,
    "updateRedPoint");
  assert.equal(d.parts.redPoint1.visible, false);
  assert.ok(d.effects.includes(
    "costArr.replaceAll:cfgCur.cost"));
});

test("Win close: 解绑/Mc 销毁", () => {
  const d = win({}, win(), "close");
  assert.ok(d.effects.includes("mc.destroy"));
  assert.ok(d.effects.includes(
    "unbind:tabList:ITEM_TAP:onChange"));
  assert.equal(d.mcAlive, false);
});

test("Show updateStr: 标题/阶/属性, txtAttrib 双死", () => {
  const d = show();
  assert.equal(d.threw, false);
  assert.equal(d.parts.lbTitle.text, "天字诀1级");
  assert.equal(d.parts.curOrder.text, "一级");
  assert.equal(d.effFile, "effzijue_2_1");
  assert.deepEqual(d.curAttrib, ["合成属性甲+10"]);
  assert.equal(d.parts.txtAttrib.visible, false);
  assert.equal(d.parts.txtLimit.visible, false);
  assert.equal(d.parts.gNextList.visible, false);
  assert.equal(d.unassigned, 0);
  assert.ok(d.effects.some((e) =>
    e.includes("语言键缺失恒隐")));
});

test("Show 0 级: 标题无 endname", () => {
  const d = show({ level: 0 });
  assert.equal(d.parts.lbTitle.text, "天字诀");
  assert.equal(d.parts.curOrder.text, "零级");
});

test("Show pos 假/配置缺失: 全残留不抛", () => {
  const noPos = show({ pos: 0 });
  assert.equal(noPos.parts.lbTitle.text, "");
  const noCfg = show({ config: null });
  assert.equal(noCfg.threw, false);
  assert.equal(noCfg.parts.lbTitle.text, "");
  assert.ok(noCfg.effects.includes(
    "setData:配置缺失return残留"));
});

test("Show limit 四条: 文案写了仍恒隐", () => {
  const cfg = structuredClone(
    WORD_FORMULA_SAMPLE_DATA.config);
  cfg[1][2].limit = [{ lv: 2 }, { lv: 2 },
    { lv: 2 }, { lv: 2 }];
  const d = show({ config: cfg });
  assert.equal(d.parts.txtLimit.text,
    "需要天下无双都达到2级才能升阶");
  assert.equal(d.parts.txtLimit.visible, false);
});

test("Show close: mc 销毁不调 super", () => {
  const opened = show();
  const d = show({}, opened, "close");
  assert.ok(d.effects.includes("mc.destroy"));
  // close 本身不新增 super 透出
  assert.equal(
    d.effects.filter((e) => e.includes("super"))
      .length,
    opened.effects.filter(
      (e) => e.includes("super")).length);
});

test("listItemsFor: 四列表皮肤名", () => {
  const d = win();
  const fn = wordFormulaListItemsFor(d);
  const tab = fn({ tag: "List",
    attrs: { id: "tabList" } });
  assert.equal(tab.length, 4);
  assert.equal(tab[0].skinName, "TradeLineTabSkin");
  assert.equal(tab[0].data.name, "天字诀");
  const cost = fn({ tag: "List",
    attrs: { id: "costList" } });
  assert.equal(cost[0].skinName,
    "FourImagesCostItemSkin");
  const cur = fn({ tag: "List",
    attrs: { id: "gCurList" } });
  assert.equal(cur[0].skinName,
    "FourImagesAttrItemCurSkin");
  const next = fn({ tag: "List",
    attrs: { id: "gNextList" } });
  assert.equal(next[0].skinName,
    "FourImagesAttrItemNextSkin");
  assert.equal(fn({ tag: "Label",
    attrs: { id: "tabList" } }), null);
});

test("apply: View 子格/Win 部件落绘制清单", () => {
  const mk = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true, ...extra });
  const viewList = { items: [
    mk("bg", "Image", "bg"),
    mk("itemView1", "Group", "itemView1"),
    mk("icon", "Image", "itemView1/icon"),
    mk("lbTitle", "Label", "itemView1/lbTitle"),
    mk("goBtn", "Button", "goBtn",
      { button: { label: "前往提升" } }),
    mk("redPoint", "Group", "redPoint"),
  ] };
  const vd = view({}, view(), "initMyRoleView");
  const vs = applyWordFormulaSkinData(
    viewList, vd, { resIndex: null });
  assert.ok(vs.hostMissing.includes("itemView2"));
  const icon = viewList.items
    .find((i) => i.path === "itemView1/icon");
  assert.equal(icon.source, "zj_2_1");
  assert.equal(icon.runtimeData.level, 1);
  const title = viewList.items
    .find((i) => i.path === "itemView1/lbTitle");
  assert.equal(title.text, "天字诀1级");

  const winList = { items: [
    mk("curLV", "Label", "pageGroup/curLV"),
    mk("lbMax", "Label", "pageGroup/lbMax"),
    mk("btnUp", "Button", "pageGroup/btnUp",
      { button: { label: "立即升星" } }),
  ] };
  const ws = applyWordFormulaSkinData(
    winList, win(), { resIndex: null });
  assert.equal(ws.unassigned, 1);
  assert.equal(ws.costCount, 1);
  assert.equal(winList.items[0].text, "当前等级：1");
  assert.equal(winList.items[1].visible, false);
});

test("signature: undefined 显形/空 none", () => {
  assert.equal(wordFormulaSkinSignature(null), "none");
  const d = show();
  assert.ok(wordFormulaSkinSignature(d)
    .includes("__undef"));
});
