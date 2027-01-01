// team 目录剩余两皮肤 1:1 数据赋值测试:
// TeamMainView 小队条 + TeamAddView 邀请窗,
// check teammainadd=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  TEAM_MAIN_ADD_SKINS,
  TEAM_MAIN_ITEM_DEFAULTS,
  teamMainAddSkinData,
  teamMainAddListItemsFor,
  applyTeamMainAddSkinData,
  teamMainAddSkinSignature,
} from "../src/team_main_add_skin_data.mjs";

const main = (event = "initUI") =>
  teamMainAddSkinData({ event });
const add = (event = "initUI") =>
  teamMainAddSkinData({
    skin: "TeamAddViewSkin", event });
const ev = (d, event, params = {}) =>
  teamMainAddSkinData({
    skin: d.skinName, event, prev: d, params });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸", () => {
  assert.equal(
    Object.keys(TEAM_MAIN_ADD_SKINS).length, 2);
  const m = TEAM_MAIN_ADD_SKINS.TeamMainViewSkin;
  assert.equal(m.host, "app.TeamMainView");
  assert.equal(m.width, 194);
  assert.equal(m.height, 67);
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 4);
  assert.equal(m.parts.bg.visible, false);
  assert.equal(m.parts.bg.source, "team_json.team_bg");
  const a = TEAM_MAIN_ADD_SKINS.TeamAddViewSkin;
  assert.equal(a.host, "app.TeamAddView");
  assert.equal(a.width, 478);
  assert.equal(a.height, 344);
  assert.equal(a.parts.ConfirmBtn.text, "确 定");
  assert.equal(a.parts.typeLb.text, "");
});

test("空态: 未赋值 2 件/bg 恒隐", () => {
  const d = teamMainAddSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 2);
  assert.equal(d.parts.bg.visible, false);
  assert.equal(d.children, 0);
});

test("Main initUI: left5/top230/teamArr 空/不可触", () => {
  const d = main();
  assert.equal(d.left, 5);
  assert.equal(d.top, 230);
  assert.deepEqual(d.teamArr, []);
  assert.equal(d.touchEnabled, false);
});

test("Main open: 只挂四监听不刷列表", () => {
  const d = ev(main(), "open");
  assert.equal(d.effects
    .filter((e) => e.startsWith("listen:")).length, 4);
  assert.equal(d.children, 0);
  assert.equal(d.height, null);
});

test("Main update: 子项数/height/bg 高/bg 仍隐", () => {
  const d = ev(main(), "updateNearTeamList", {
    myTeamList: [{ roleId: 1 }, { roleId: 2 },
      { roleId: 3 }] });
  assert.equal(d.children, 3);
  assert.equal(d.gListHeight, 3 * 52 + 2 * 2);
  assert.equal(d.height, 37 + 160);
  assert.equal(d.bgHeight, d.height);
  assert.equal(d.parts.bg.visible, false);
  assert.equal(d.unassigned, 0);
});

test("Main update setData 空: 每项恒皮肤旧文", () => {
  const d = ev(main(), "updateNearTeamList", {
    myTeamList: [{ roleId: 9, nickName: "真名" }] });
  assert.deepEqual(d.itemDefaults[0],
    TEAM_MAIN_ITEM_DEFAULTS);
  assert.equal(d.itemDefaults[0].lbPlayerName,
    "斩你个娃儿");
});

test("Main update 空队: height 37", () => {
  const d = ev(main(), "updateNearTeamList",
    { myTeamList: [] });
  assert.equal(d.children, 0);
  assert.equal(d.height, 37);
});

test("Main update gListHeight 可注入覆盖", () => {
  const d = ev(main(), "updateNearTeamList", {
    myTeamList: [{ roleId: 1 }], gListHeight: 100 });
  assert.equal(d.height, 137);
});

test("Main close: 清子项/teamArr null/height 残留", () => {
  let d = ev(main(), "updateNearTeamList",
    { myTeamList: [{ roleId: 1 }] });
  const h = d.height;
  d = ev(d, "close");
  assert.equal(d.children, 0);
  assert.equal(d.teamArr, null);
  assert.equal(d.height, h);
  assert.equal(d.closed, true);
});

test("destroyMsg: 清 myTeamList/close 小队条透出", () => {
  const d = ev(main(), "destroyMsg");
  assert.deepEqual(d.teamArr, []);
  assert.ok(d.effects.includes("close:TeamMainView透出"));
});

test("Add initUI: typeLb 提示文/setTxt 空操作", () => {
  let d = add();
  assert.equal(d.parts.typeLb.text,
    "请输入想要邀请入队的玩家名字");
  d = ev(d, "setTxt");
  assert.equal(d.parts.typeLb.text,
    "请输入想要邀请入队的玩家名字");
});

test("Add open: 标题邀请组队/绑 ConfirmBtn/输入残留", () => {
  let d = ev(add(), "input", { text: "旧名字" });
  d = ev(d, "open");
  assert.equal(d.title, "邀请组队");
  assert.ok(d.effects.includes("bindConfirmBtn透出"));
  assert.equal(d.parts.playerNameText.text, "旧名字");
});

test("Add confirm 非空: 原文未 trim 发包透出+关窗", () => {
  let d = ev(add(), "open");
  d = ev(d, "input", { text: " 样本甲 " });
  d = ev(d, "confirm");
  assert.ok(d.effects.includes(
    "onSendInviteJoinTeam:0, 样本甲 透出"));
  assert.ok(d.effects.includes("close:TeamAddView透出"));
  assert.equal(d.closed, true);
});

test("Add confirm 空/纯空白: 无操作不关窗无提示", () => {
  let d = ev(add(), "open");
  d = ev(d, "input", { text: "   " });
  const n = d.effects.length;
  d = ev(d, "confirm");
  assert.equal(d.effects.length, n);
  assert.equal(d.closed, false);
  const d2 = ev(add(), "confirm");
  assert.equal(d2.closed, false);
});

test("Add close: destroy+置 null+解绑", () => {
  let d = ev(add(), "open");
  d = ev(d, "close");
  assert.equal(d.dragDropUINull, true);
  assert.ok(d.effects.includes("dragDropUI.destroy透出"));
  assert.ok(d.effects.includes("unbindConfirmBtn透出"));
  assert.equal(d.closed, true);
});

test("Add 二次 close: destroy 处抛错解绑不达", () => {
  let d = ev(add(), "open");
  d = ev(d, "close");
  const n = d.effects
    .filter((e) => e === "unbindConfirmBtn透出").length;
  d = ev(d, "close");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "dragDropUI.destroy");
  assert.equal(d.effects
    .filter((e) => e === "unbindConfirmBtn透出").length, n);
});

test("Add close 后再 open: setParent 抛错", () => {
  let d = ev(add(), "open");
  d = ev(d, "close");
  d = ev(d, "open");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "dragDropUI.setParent");
});

test("listItemsFor: 无 List 恒 null", () => {
  const f = teamMainAddListItemsFor(main());
  assert.equal(f({ tag: "List",
    itemRendererSkinName: "TeamMainItemViewSkin" }),
    null);
});

test("apply Main: bg/gList 赋值/宿主缺失", () => {
  const d = ev(main(), "updateNearTeamList",
    { myTeamList: [{ roleId: 1 }] });
  const list = { items: [
    { id: "bg", tag: "Image", path: "Image#bg",
      visible: false },
    { id: "gList", tag: "Group", path: "Group#gList",
      visible: true },
  ] };
  const stats = applyTeamMainAddSkinData(
    list, d, { resIndex: null });
  assert.equal(list.items[0].source, "team_json.team_bg");
  assert.equal(list.items[0].visible, false);
  assert.equal(list.items[0].effectiveVisible, false);
  assert.equal(list.items[1].runtimeData.children, 1);
  assert.deepEqual(stats.hostMissing, []);
  assert.ok(teamMainAddSkinSignature(d)
    .includes("TeamMainViewSkin"));
});

test("apply Add: typeLb/标题 txt_name/labelDisplay", () => {
  let d = ev(add(), "open");
  d = ev(d, "input", { text: "样本甲" });
  const list = { items: [
    { id: "dragDropUI", tag: "UIViewFrame",
      path: "UIViewFrame#dragDropUI", visible: true },
    { id: "txt_name", tag: "Label",
      path: "UIViewFrame#dragDropUI@ViewBgWin5Skin/Label#txt_name",
      visible: true, label: { text: "" } },
    { id: "playerNameText", tag: "TextInput",
      path: "TextInput#playerNameText", visible: true,
      label: { text: "" } },
    { id: "typeLb", tag: "Label", path: "Label#typeLb",
      visible: true, label: { text: "" } },
    { id: "ConfirmBtn", tag: "Button",
      path: "Button#ConfirmBtn", visible: true,
      button: { label: "确 定" } },
    { id: "labelDisplay", tag: "Label",
      path: "Button#ConfirmBtn/skinName[0]/Skin[0]/Label#labelDisplay",
      visible: true, label: { text: "" } },
  ] };
  const stats = applyTeamMainAddSkinData(
    list, d, { resIndex: null });
  assert.equal(list.items[1].label.text, "邀请组队");
  assert.equal(list.items[3].label.text,
    "请输入想要邀请入队的玩家名字");
  assert.equal(list.items[5].label.text, "确 定");
  assert.deepEqual(stats.hostMissing, []);
});
