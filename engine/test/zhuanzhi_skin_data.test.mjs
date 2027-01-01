// zhuanzhi 目录一皮肤 1:1 数据赋值测试:
// ZhuanZhiSkin 单宿主双模式, check
// zhuanzhi=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ZHUANZHI_SKINS,
  ZHUANZHI_TRANSFER_FALLBACK,
  zhuanzhiSkinData,
  zhuanzhiListItemsFor,
  applyZhuanzhiSkinData,
  zhuanzhiSkinSignature,
  zhuanzhiCdText,
  zhuanzhiPlainText,
} from "../src/zhuanzhi_skin_data.mjs";

const openWin = (params) => zhuanzhiSkinData({
  event: "open",
  prev: zhuanzhiSkinData({
    event: "initUI", params }),
  params });

test("皮肤元数据: 1021x650/单宿主/引用数/默认", () => {
  const m = ZHUANZHI_SKINS.ZhuanZhiSkin;
  assert.equal(Object.keys(ZHUANZHI_SKINS).length, 1);
  assert.equal(m.width, 1021);
  assert.equal(m.height, 650);
  assert.equal(m.host, "app.ZhuanZhiView");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  assert.equal(m.parts.title_label.visible, false);
  assert.equal(m.parts.job1.source, "login_zs_2");
  assert.match(m.parts.label2.text, /三内不可再次转置/);
});

test("空态: 未赋值全部件, 默认 select 1/0", () => {
  const d = zhuanzhiSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.selectJob, 1);
  assert.equal(d.selectSex, 0);
  assert.equal(d.unassigned,
    Object.keys(ZHUANZHI_SKINS.ZhuanZhiSkin.parts).length);
});

test("initUI 模式0: selected 图 + label2=tips2[0]", () => {
  const d = zhuanzhiSkinData({
    event: "initUI", params: { gameMode: 0 } });
  assert.equal(d.parts.job1.selectedSource, "login_zs_1");
  assert.equal(d.parts.girl.selectedSource, "login_nv_1");
  assert.equal(d.parts.label2.text,
    ZHUANZHI_TRANSFER_FALLBACK.tips2[0]);
  assert.ok(d.effects.includes(
    "strListRenderer:ResonateItem2Render"));
});

test("initUI 模式1: label2=tips2[1] 转性文案", () => {
  const d = zhuanzhiSkinData({
    event: "initUI", params: { gameMode: 1 } });
  assert.match(d.parts.label2.text, /性别转换成功/);
});

test("open 模式0: strList 七条 + 选中态 + 介绍", () => {
  const d = openWin({ gameMode: 0, curJob: 2,
    curSex: 1, zhuanZhiCD: 1000, serverTimeSec: 2000 });
  assert.equal(d.strItems.length, 7);
  assert.equal(d.strItems[0], "职业技能PK(再转原职业保留)");
  assert.equal(d.parts.job2.state, "selected");
  assert.equal(d.parts.job1.state, "up");
  assert.equal(d.parts.girl.state, "selected");
  assert.match(d.parts.jobIntroduce.text, /远程魔法/);
  assert.equal(d.parts.title_image.visible, true);
  assert.equal(d.parts.title_label.visible, false);
  assert.equal(d.parts.cdTime.visible, false);
  assert.equal(d.cdRemain, -1000);
});

test("open 模式1: 隐职业组 + job1.x 移位 + 模型透出", () => {
  const d = openWin({ gameMode: 1, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  assert.equal(d.strItems.length, 2);
  assert.equal(d.parts.job2.visible, false);
  assert.equal(d.parts.job3.visible, false);
  assert.equal(d.parts.job1.x, 135);
  assert.equal(d.parts.title_label.visible, true);
  assert.equal(d.parts.job_list.visible, false);
  assert.equal(d.roleMcCount, 1);
  assert.ok(d.effects.includes("roleMcPlay:create_1_0"));
});

test("模式1 回模式0: job2/3 显隐与 job1.x 残留不恢复", () => {
  const d1 = openWin({ gameMode: 1, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const d0 = zhuanzhiSkinData({
    event: "open", prev: d1,
    params: { gameMode: 0, curJob: 1, curSex: 0,
      zhuanZhiCD: 0, serverTimeSec: 10 } });
  assert.equal(d0.parts.job2.visible, false);
  assert.equal(d0.parts.job1.x, 135);
  assert.equal(d0.parts.title_image.visible, true);
});

test("CD 未到: cdTime textFlow 两段格式 + 可见", () => {
  const d = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 90061, serverTimeSec: 0 });
  assert.equal(d.cdRemain, 90061);
  assert.equal(d.parts.cdTime.visible, true);
  assert.match(d.cdFlow, /转职CD：/);
  assert.match(zhuanzhiPlainText(d.cdFlow), /1天1小时/);
  assert.equal(zhuanzhiCdText(3661), "1小时1分钟");
  assert.equal(zhuanzhiCdText(61), "1分钟1秒");
  assert.equal(zhuanzhiCdText(0), "");
});

test("CD 过期重开: visible 隐但 textFlow 残留", () => {
  const d1 = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 3600, serverTimeSec: 0 });
  const d2 = zhuanzhiSkinData({
    event: "open", prev: d1,
    params: { gameMode: 0, curJob: 1, curSex: 0,
      zhuanZhiCD: 3600, serverTimeSec: 7200 } });
  assert.equal(d2.parts.cdTime.visible, false);
  assert.equal(d2.parts.cdTime.textFlow, d1.cdFlow);
});

test("tap 选职业/性别: 播效 + updateRole", () => {
  const d0 = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const d = zhuanzhiSkinData({
    event: "tap", prev: d0,
    params: { gameMode: 0, target: "job3" } });
  assert.equal(d.selectJob, 3);
  assert.equal(d.parts.job3.state, "selected");
  assert.match(d.parts.jobIntroduce.text, /远程道术/);
  const d2 = zhuanzhiSkinData({
    event: "tap", prev: d,
    params: { gameMode: 0, target: "girl" } });
  assert.equal(d2.selectSex, 1);
  assert.equal(d2.parts.girl.state, "selected");
  assert.equal(d2.parts.boy.state, "up");
});

test("btn_operation 无修改: Tips 透出不发包", () => {
  const d0 = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const d = zhuanzhiSkinData({
    event: "tap", prev: d0,
    params: { gameMode: 0, target: "btn_operation" } });
  assert.ok(d.effects.some((e) =>
    e.startsWith("tips:") && e.includes("没有任何修改")));
  assert.ok(!d.effects.some((e) =>
    e.startsWith("send_0_28")));
  assert.equal(d.confirmText, null);
});

test("btn_operation 有修改: 确认文 + send_0_28 透出", () => {
  const d0 = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const d1 = zhuanzhiSkinData({
    event: "tap", prev: d0,
    params: { gameMode: 0, target: "job2" } });
  const d = zhuanzhiSkinData({
    event: "tap", prev: d1,
    params: { gameMode: 0, target: "btn_operation" } });
  assert.match(d.confirmText, /男性 {2}法师/);
  assert.match(d.confirmText, /初阶秘籍/);
  assert.ok(d.effects.includes("send_0_28:2,0透出"));
});

test("模式越界 open: tips1.split 抛错中断", () => {
  const d = zhuanzhiSkinData({
    event: "open",
    prev: zhuanzhiSkinData({
      event: "initUI", params: { gameMode: 2 } }),
    params: { gameMode: 2, curJob: 1, curSex: 0 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "tips1.split");
  assert.equal(d.strItems.length, 0);
});

test("selectJob 越界: jobN.currentState 抛错", () => {
  const d0 = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const d = zhuanzhiSkinData({
    event: "selectJob", prev: d0,
    params: { gameMode: 0, job: 4 } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "job4.currentState");
});

test("close 模式1 销毁模型; 未建过抛错; 模式0 残留", () => {
  const d1 = openWin({ gameMode: 1, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const c1 = zhuanzhiSkinData({
    event: "close", prev: d1,
    params: { gameMode: 1 } });
  assert.equal(c1.roleMcCount, 0);
  assert.ok(c1.effects.includes("roleMcDestroy"));
  const c2 = zhuanzhiSkinData({
    event: "close",
    prev: zhuanzhiSkinData({ event: "initUI",
      params: { gameMode: 1 } }),
    params: { gameMode: 1 } });
  assert.equal(c2.threw, true);
  assert.equal(c2.throwStage, "roleMc.destroy");
});

test("listItemsFor/apply/signature", () => {
  const d = openWin({ gameMode: 0, curJob: 1,
    curSex: 0, zhuanZhiCD: 0, serverTimeSec: 10 });
  const feed = zhuanzhiListItemsFor(d);
  const items = feed({ tag: "List",
    attrs: { id: "strList" } });
  assert.equal(items.length, 7);
  assert.equal(items[0].skinName, "ResonateItem2Skin");
  assert.equal(feed({ tag: "List",
    attrs: { id: "other" } }), null);
  const list = { items: [
    { id: "title_label", path: "title_label",
      tag: "Label", visible: false,
      label: { text: "性别转换" } },
    { id: "job1", path: "job_list/job1",
      tag: "Button", visible: true,
      label: { text: "战士" } },
  ] };
  const stats = applyZhuanzhiSkinData(list, d);
  assert.equal(stats.strItems, 7);
  assert.ok(stats.hostMissing.includes("dragDropUI"));
  assert.equal(list.items[1].runtimeData.state,
    "selected");
  assert.equal(typeof zhuanzhiSkinSignature(d),
    "string");
  assert.equal(zhuanzhiSkinSignature(null), "none");
});
