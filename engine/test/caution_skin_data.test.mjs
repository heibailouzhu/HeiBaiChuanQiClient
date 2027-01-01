// caution 目录一皮肤 1:1 数据赋值测试:
// CautionViewSkin, check
// caution=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CAUTION_SKINS,
  CAUTION_COMPOSE_TYPE,
  cautionSkinData,
  cautionPlainText,
  applyCautionSkinData,
  cautionSkinSignature,
} from "../src/caution_skin_data.mjs";

const opened = () => cautionSkinData({
  event: "open",
  prev: cautionSkinData({ event: "initUI" }) });
const show = (params) => cautionSkinData({
  event: "show", prev: opened(), params });

test("皮肤元数据: 800x800/宿主/引用数/默认文", () => {
  const m = CAUTION_SKINS.CautionViewSkin;
  assert.equal(Object.keys(CAUTION_SKINS).length, 1);
  assert.equal(m.width, 800);
  assert.equal(m.height, 800);
  assert.equal(m.host, "app.CautionView");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  const d = cautionSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 9);
  assert.equal(d.parts.titleLabel.text, "提示");
  assert.equal(d.parts.checkLabel.text, "不再提示！！！");
  assert.equal(d.parts.confirmBtn.text, "确 定");
  assert.equal(d.cautionType, 0);
});

test("initUI 只设 skinName, open 绑三钮+checkBox", () => {
  const a = cautionSkinData({ event: "initUI" });
  assert.equal(a.branch, "CautionView.initUI");
  assert.equal(a.unassigned, 9);
  const b = opened();
  assert.equal(b.branch, "CautionView.open");
  assert.deepEqual(b.assigned,
    ["confirmBtn", "cancelBtn",
     "dialogCloseBtn", "checkBox"]);
  assert.equal(b.unassigned, 5);
});

test("show 普通: type0 check 隐, 文案 qYVI 透出", () => {
  const d = show({ text: "|C:0xFFFFFF&T:确定删除|",
    callback: "confirmFn" });
  assert.equal(d.branch, "CautionView.show");
  assert.equal(d.bypassed, false);
  assert.equal(d.parts.checkLabel.visible, false);
  assert.equal(d.parts.checkBox.visible, false);
  assert.equal(d.parts.cautionLabel.text, "确定删除");
  assert.equal(d.textFlow, "|C:0xFFFFFF&T:确定删除|");
  assert.equal(d.currentState, "normal");
  // dialogMask/bg/titleLabel 恒未赋
  assert.equal(d.unassigned, 3);
});

test("show type1 合成: check 显, options 覆盖钮名标题", () => {
  const d = show({ text: "合成确认",
    cautionType: CAUTION_COMPOSE_TYPE,
    callback: "composeFn",
    options: { btnName: "合 成", title: "合成提示" } });
  assert.equal(d.cautionType, 1);
  assert.equal(d.parts.checkLabel.visible, true);
  assert.equal(d.parts.checkBox.visible, true);
  assert.equal(d.parts.confirmBtn.text, "合 成");
  assert.equal(d.parts.titleLabel.text, "合成提示");
  assert.equal(d.unassigned, 2);
});

test("不再提示 bypass: 已勾直达回调不开窗", () => {
  const d = show({ text: "合成确认", cautionType: 1,
    cautionValue: true, callback: "composeFn" });
  assert.equal(d.branch, "CautionView.show.bypass");
  assert.equal(d.bypassed, true);
  assert.ok(d.effects.includes("confirmCallbackDirect透出"));
  assert.equal(d.parts.cautionLabel.text, "");
  // 未勾/无回调/type0 均正常开窗
  assert.equal(show({ text: "x", cautionType: 1,
    cautionValue: false, callback: "f" }).bypassed, false);
  assert.equal(show({ text: "x", cautionType: 1,
    cautionValue: true }).bypassed, false);
  assert.equal(show({ text: "x", cautionType: 0,
    cautionValue: true, callback: "f" }).bypassed, false);
});

test("options 省略残留: 钮名标题不清, 空串不覆盖", () => {
  const a = show({ text: "一",
    options: { btnName: "合 成", title: "合成提示" } });
  const b = cautionSkinData({ event: "show",
    prev: a, params: { text: "二",
      options: { btnName: "", title: "" } } });
  assert.equal(b.parts.confirmBtn.text, "合 成");
  assert.equal(b.parts.titleLabel.text, "合成提示");
  assert.equal(b.parts.cautionLabel.text, "二");
});

test("非 string 文案原样 textFlow, 数组纯文本拼段", () => {
  const d = show({ text: [{ text: "甲" }, "乙"] });
  assert.deepEqual(d.textFlow, [{ text: "甲" }, "乙"]);
  assert.equal(d.parts.cautionLabel.text, "甲乙");
  const e = show({});
  assert.equal(e.textFlow, null);
  assert.equal(e.parts.cautionLabel.text, "");
  assert.equal(cautionPlainText(null), "");
});

test("setCautionContent: 隐文案/480 居中/子件累积", () => {
  const a = cautionSkinData({
    event: "setCautionContent", prev: opened(),
    params: { contentSkin: "SampleSkin",
      contentWidth: 200, contentHeight: 100,
      callback: "f" } });
  assert.equal(a.parts.cautionLabel.visible, false);
  assert.deepEqual(a.contentChildren[0],
    { skinName: "SampleSkin", width: 200,
      height: 100, x: 140, y: 350 });
  const b = cautionSkinData({
    event: "setCautionContent", prev: a,
    params: { contentWidth: 600, contentHeight: 900 } });
  assert.equal(b.contentChildren.length, 2);
  assert.equal(b.contentChildren[1].x, -60);
  assert.equal(b.contentChildren[1].y, -50);
});

test("content 后 show: cautionLabel 仍隐不恢复", () => {
  const a = cautionSkinData({
    event: "setCautionContent", prev: opened(),
    params: { contentWidth: 200, contentHeight: 100 } });
  const b = cautionSkinData({ event: "show",
    prev: a, params: { text: "再来" } });
  assert.equal(b.parts.cautionLabel.visible, false);
  assert.equal(b.parts.cautionLabel.text, "再来");
  assert.equal(b.contentChildren.length, 1);
});

test("tap confirm/cancel/dialogClose 回调与关窗序", () => {
  const base = show({ text: "x", callback: "cf",
    callback2: "cancelFn" });
  const c = cautionSkinData({ event: "tap",
    prev: base, params: { target: "confirmBtn" } });
  assert.deepEqual(c.effects.slice(-2),
    ["confirmCallback透出", "closeThis透出"]);
  assert.equal(c.closed, true);
  const n = cautionSkinData({ event: "tap",
    prev: base, params: { target: "cancelBtn" } });
  assert.deepEqual(n.effects.slice(-2),
    ["cancelCallback透出", "closeThis透出"]);
  const x = cautionSkinData({ event: "tap",
    prev: base, params: { target: "dialogCloseBtn" } });
  assert.ok(!x.effects.includes("confirmCallback透出"));
  assert.equal(x.closed, true);
  // 回调抛错 close 不到达
  const t = cautionSkinData({ event: "tap",
    prev: base, params: { target: "confirmBtn",
      callbackThrows: true } });
  assert.equal(t.threw, true);
  assert.equal(t.closed, false);
});

test("tap checkBox: type 真值才存内存, type0 无事", () => {
  const a = show({ text: "合成", cautionType: 1,
    callback: "f" });
  const b = cautionSkinData({ event: "tap",
    prev: a, params: { target: "checkBox",
      selected: true } });
  assert.deepEqual(b.storedCaution,
    { type: 1, value: true });
  assert.equal(b.parts.checkBox.selected, true);
  assert.equal(b.closed, false);
  const c0 = show({ text: "x", callback: "f" });
  const c = cautionSkinData({ event: "tap",
    prev: c0, params: { target: "checkBox",
      selected: true } });
  assert.equal(c.storedCaution, null);
  // 负 type: check 隐但真值仍存
  const neg = show({ text: "x", cautionType: -1,
    callback: "f" });
  assert.equal(neg.parts.checkBox.visible, false);
  const negTap = cautionSkinData({ event: "tap",
    prev: neg, params: { target: "checkBox",
      selected: true } });
  assert.deepEqual(negTap.storedCaution,
    { type: -1, value: true });
});

test("close: 回调置 null, 其余全残留", () => {
  const a = show({ text: "合成确认", cautionType: 1,
    callback: "f", callback2: "g",
    options: { btnName: "合 成", title: "合成提示" } });
  const b = cautionSkinData({ event: "close",
    prev: a });
  assert.equal(b.closed, true);
  assert.equal(b.callback, null);
  assert.equal(b.callback2, null);
  assert.equal(b.cautionType, 1);
  assert.equal(b.parts.cautionLabel.text, "合成确认");
  assert.equal(b.parts.confirmBtn.text, "合 成");
  assert.equal(b.parts.checkBox.visible, true);
  assert.ok(b.effects.includes("unbindThreeBtns"));
});

test("apply 落绘制清单 + 签名", () => {
  const d = show({ text: "确定删除",
    cautionType: 1, callback: "f" });
  const ids = ["dialogMask", "bg", "titleLabel",
    "cautionLabel", "checkLabel", "checkBox",
    "confirmBtn", "cancelBtn", "dialogCloseBtn"];
  const list = { items: ids.map((id) => ({
    id, path: id, visible: true,
    tag: id === "dialogMask" || id === "bg"
      ? "Image" : "Label",
    label: { text: "" } })) };
  const stats = applyCautionSkinData(list, d, {});
  // dialogMask/bg/titleLabel 未赋 (无 options)
  assert.equal(stats.unassigned, 3);
  assert.deepEqual(stats.hostMissing, []);
  const lab = list.items.find(
    (i) => i.id === "cautionLabel");
  assert.equal(lab.label.text, "确定删除");
  assert.equal(lab.runtimeData.cautionType, 1);
  assert.ok(cautionSkinSignature(d)
    .includes("CautionView.show"));
});
