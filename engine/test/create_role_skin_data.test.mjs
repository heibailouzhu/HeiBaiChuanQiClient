// CreateRole 目录四皮肤 1:1
// 数据赋值测试: 宿主 params 喂
// 状态机, 仿真实皮肤结构核
// apply; 真实资源核对走
// tools/check_skin_view
// createrole=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  CREATE_ROLE_SKINS,
  createRoleSkinData,
  createRoleListItemsFor,
  applyCreateRoleSkinData,
  createRoleSkinSignature,
} from "../src/create_role_skin_data.mjs";

test("空态未赋值: CreateRole2Skin, 四皮肤 refs 照录", () => {
  const d = createRoleSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "CreateRole2Skin");
  assert.equal(d.host, "app.CreateRoleView2");
  assert.equal(d.unassigned, 11);
  assert.equal(
    Object.keys(CREATE_ROLE_SKINS).length, 4);
  for (const meta of Object.values(
      CREATE_ROLE_SKINS)) {
    assert.equal(meta.exmlRefs, 0);
    assert.equal(meta.jsRefs, 1);
  }
  assert.equal(
    CREATE_ROLE_SKINS.SwitchPlayerSkin.width,
    431);
  assert.equal(
    CREATE_ROLE_SKINS.SwitchPlayerItemSkin
      .height, 110);
  assert.equal(
    CREATE_ROLE_SKINS.ChangeNameViewSkin
      .host, "app.ChangeNameWin");
});

test("CreateRole open: 职业性别 selected, close 宽松等", () => {
  const d = createRoleSkinData({
    event: "open",
    params: { showClose: 1, job: 2, sex: 1,
      nickName: "合成侠客", stageH: 420 } });
  assert.equal(d.closeVisible, true);
  assert.equal(d.parts.closeButton.visible,
    true);
  assert.equal(d.groupScale, 0.5);
  assert.equal(d.parts.job2.state, "selected");
  assert.equal(d.parts.job1.state, "up");
  assert.equal(d.parts.girl.state, "selected");
  assert.equal(d.parts.boy.state, "up");
  assert.equal(d.roleEff, "create_2_1");
  assert.equal(d.nameText, "合成侠客");
  assert.equal(d.maxChars, 7);
  assert.equal(d.unassigned, 0);
  const d2 = createRoleSkinData({
    event: "open",
    params: { showClose: 0, nickName: "null" } });
  assert.equal(d2.closeVisible, false);
  assert.ok(d2.effects.some(
    (e) => e.includes("s_255_6")));
});

test("gameMode1: job2 借 label/selected 源, 点击忽略", () => {
  let d = createRoleSkinData({
    event: "open",
    params: { gameMode: 1, job: 3, sex: 0,
      nickName: "甲" } });
  assert.equal(d.selectJob, 1);
  assert.equal(d.parts.job1.visible, false);
  assert.equal(d.parts.job3.visible, false);
  assert.equal(d.parts.job2.state, "selected");
  assert.equal(d.parts.job2.text, "战士");
  assert.equal(d.selectedSources.job2,
    "login_zs_1");
  d = createRoleSkinData({
    event: "clickJob",
    params: { job: 3 }, prev: d });
  assert.equal(d.selectJob, 1);
  assert.ok(d.effects.includes(
    "gameModeJobClickIgnored"));
});

test("dice 落穿, sendCreate 去空格判定发送原文", () => {
  let d = createRoleSkinData({
    event: "open",
    params: { job: 1, sex: 0, nickName: "甲" } });
  d = createRoleSkinData({
    event: "dice", prev: d });
  assert.ok(d.effects.includes(
    "diceFallthroughNameInput"));
  d = createRoleSkinData({
    event: "sendCreate",
    params: { name: " 甲 乙 " }, prev: d });
  assert.equal(d.lastSend.cmd, "s_255_4");
  assert.equal(d.lastSend.name, " 甲 乙 ");
  const empty = createRoleSkinData({
    event: "sendCreate",
    params: { name: "   " }, prev: d });
  assert.equal(empty.tip, "角色名不能为空！");
  const chan = createRoleSkinData({
    event: "sendCreate",
    params: { name: "甲", channel: "qq" },
    prev: d });
  assert.ok(chan.pendingSegments.includes(
    "externalChannelFilter"));
});

test("updateTiem 倒计时自动建角, createRuselt 六", () => {
  let d = createRoleSkinData({
    event: "open",
    params: { job: 1, sex: 0, nickName: "甲" } });
  d = createRoleSkinData({
    event: "updateTiem",
    params: { remainSec: 2.2 }, prev: d });
  assert.equal(d.timeText, "3秒后自动创建");
  d = createRoleSkinData({
    event: "updateTiem",
    params: { remainSec: 0 }, prev: d });
  // 到 0 先写 "0秒后自动创建"
  // 再 sendCreateRole 清空 timeLab
  assert.equal(d.timeText, "");
  assert.equal(d.isAutoEnter, true);
  assert.equal(d.lastSend.cmd, "s_255_4");
  const r = createRoleSkinData({
    event: "createRuselt",
    params: { code: -6 } });
  assert.ok(r.effects.some(
    (e) => e.includes("s_255_6")));
  const r2 = createRoleSkinData({
    event: "createRuselt",
    params: { code: 5 } });
  assert.equal(r2.effects.length, 0);
});

test("SwitchPlayer open: 定位/标签/三角色摘创建钮", () => {
  const roles = [
    { id: 11, name: "甲" },
    { id: 22, name: "乙" },
    { id: 33, name: "丙" }];
  const d = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "open",
    params: { roles, selectRolId: 22 } });
  assert.equal(d.selectIdx, 1);
  assert.equal(d.roles[1].select, true);
  assert.equal(d.title, "切换角色");
  assert.equal(d.parts.createBtn.text,
    "创建角色");
  assert.equal(d.createBtnRemoved, true);
  assert.equal(d.parts.createBtn.visible,
    false);
  assert.equal(d.unassigned, 0);
  const empty = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "open",
    params: { roles: [], selectRolId: 1 } });
  assert.equal(empty.threw, true);
  assert.equal(empty.throwStage, "openSelect");
  assert.equal(empty.parts.createBtn.text, "");
});

test("SwitchPlayer 选择/切换同角色/越界抛错", () => {
  let d = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "open",
    params: { roles: [{ id: 11 }, { id: 22 }],
      selectRolId: 11 } });
  d = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "selectRole",
    params: { index: 1 }, prev: d });
  assert.equal(d.roles[0].select, false);
  assert.equal(d.roles[1].select, true);
  const same = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "clickSwitch", prev:
      createRoleSkinData({
        skin: "SwitchPlayerSkin",
        event: "open",
        params: { roles: [{ id: 11 }],
          selectRolId: 11 } }) });
  assert.equal(same.tip, "当前角色无需切换");
  assert.ok(same.effects.includes(
    "closeCtorArg"));
  const diff = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "clickSwitch", prev: d });
  assert.equal(diff.selectedRoleId, 22);
  assert.ok(diff.effects.some(
    (e) => e.includes("closesocket")));
  const oob = createRoleSkinData({
    skin: "SwitchPlayerSkin",
    event: "selectRole",
    params: { index: 9 }, prev: d });
  assert.equal(oob.threw, true);
  assert.equal(oob.roles[1].select, false);
});

test("SwitchPlayerItem dataChanged 转生/行会/头像", () => {
  const d = createRoleSkinData({
    skin: "SwitchPlayerItemSkin",
    event: "dataChanged",
    params: { data: { name: "合成侠客",
      job: 2, sex: 1, level: 80, zsLevel: 3,
      guildName: "", select: true } } });
  assert.equal(d.parts.nameLabel.text,
    "合成侠客");
  assert.equal(d.parts.levelLabel.text,
    "法师 3转80级");
  assert.equal(d.parts.hairImage.source,
    "name_2_1");
  assert.equal(d.parts.selectImg.visible, true);
  assert.equal(d.parts.guildLabel.text,
    "行会：无");
  assert.equal(d.unassigned, 0);
  const d2 = createRoleSkinData({
    skin: "SwitchPlayerItemSkin",
    event: "dataChanged",
    params: { data: { name: "乙", job: 1,
      sex: 0, level: 10, zsLevel: 0,
      guildName: "合成行会", select: false } } });
  assert.equal(d2.parts.levelLabel.text,
    "战士 10级");
  assert.equal(d2.parts.guildLabel.text,
    "行会：合成行会");
  const nul = createRoleSkinData({
    skin: "SwitchPlayerItemSkin",
    event: "dataChanged",
    params: { data: null } });
  assert.equal(nul.threw, true);
});

test("ChangeName open/sure/closeView 怪癖", () => {
  let d = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "open",
    params: { itemID: 99, text: "" } });
  assert.equal(d.title, "修改名字");
  assert.equal(d.itemID, 99);
  assert.equal(d.maxChars, 7);
  assert.equal(d.unassigned, 0);
  // 传 0 不覆盖 itemID
  d = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "open",
    params: { itemID: 0 }, prev: d });
  assert.equal(d.itemID, 99);
  const empty = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "sure",
    params: { text: "", itemSeries: 7 },
    prev: d });
  assert.ok(empty.tip.includes("请先输入新名字"));
  const ok = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "sure",
    params: { text: "新名字", itemSeries: 7 },
    prev: d });
  assert.deepEqual(ok.lastSend,
    { cmd: "send_26_40", series: 7,
      name: "新名字" });
  const noItem = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "sure",
    params: { text: "新名字" } });
  assert.ok(noItem.effects.includes(
    "sureIgnoredItemID0"));
  const cv = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "closeView",
    params: { code: 1 }, prev: d });
  assert.ok(cv.effects.includes(
    "closeViewNonZeroNoop"));
  const cv0 = createRoleSkinData({
    skin: "ChangeNameViewSkin",
    event: "closeView",
    params: { code: 0 }, prev: d });
  assert.ok(cv0.pendingSegments.includes(
    "externalReporting"));
});

test("apply+签名+未知事件: Item 仿真实结构", () => {
  const skin = parseExmlSkin(
    `<e:Skin class="SwitchPlayerItemSkin"
      xmlns:e="http://ns.egret.com/eui"
      height="110">
      <e:Image source="chat_bg_bg1_png"
        width="347" height="110"/>
      <e:Image id="selectImg"
        source="common_liebiaoxuanzhong"
        visible="false"/>
      <e:Image id="hairImage"
        source="name_1_0"/>
      <e:Label id="nameLabel" text=""/>
      <e:Label id="levelLabel" text=""/>
      <e:Label id="guildLabel" text=""/>
    </e:Skin>`);
  const list = buildDrawList(skin, {});
  const d = createRoleSkinData({
    skin: "SwitchPlayerItemSkin",
    event: "dataChanged",
    params: { data: { name: "甲", job: 3,
      sex: 0, level: 60, zsLevel: 0,
      guildName: "", select: true } } });
  const stats = applyCreateRoleSkinData(
    list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(list.items.find(
    (i) => i.id === "nameLabel").label.text,
    "甲");
  assert.equal(list.items.find(
    (i) => i.id === "hairImage").source,
    "name_3_0");
  assert.equal(list.items.find(
    (i) => i.id === "selectImg").visible,
    true);
  assert.equal(createRoleListItemsFor(d)({}),
    null);
  assert.notEqual(createRoleSkinSignature(d),
    createRoleSkinSignature(
      createRoleSkinData({
        skin: "SwitchPlayerItemSkin" })));
  const unk = createRoleSkinData({
    event: "bogus" });
  assert.equal(unk.branch, "unknownHostEvent");
  assert.ok(unk.pendingSegments.includes(
    "unknownHostEvent"));
});
