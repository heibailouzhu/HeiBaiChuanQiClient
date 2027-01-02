// web/friend 余下九皮肤 1:1 数据赋值测试:
// AddView/BlackListItem/ColorBtn/ColorMenu/
// FunMenuBtn/FunMenuView/Heder/QQItem/ViewPage,
// check friendmisc=sample[0-8|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FRIEND_MISC_SKINS,
  FRIEND_MISC_TEXT,
  FRIEND_MISC_SAMPLE_DATA,
  friendMiscItemAssignment,
  friendMiscSkinData,
  friendMiscListItemsFor,
  applyFriendMiscSkinData,
  friendMiscSkinSignature,
} from "../src/friend_misc_skin_data.mjs";

const add = (params = {}, prev, event = "open") =>
  friendMiscSkinData({ event, params, prev });
const skin = (name, params = {}, prev,
    event = "open", extra = {}) =>
  friendMiscSkinData({ skin: name, event,
    params, prev, ...extra });

test("皮肤元数据: 九皮肤/宿主/引用数/尺寸/静态残留", () => {
  assert.equal(
    Object.keys(FRIEND_MISC_SKINS).length, 9);
  const a = FRIEND_MISC_SKINS.FriendAddViewSkin;
  assert.equal(a.host, "app.FriendAddGoodFriendView");
  assert.equal(a.width, 478);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  const b = FRIEND_MISC_SKINS.FriendBlackListItemSkin;
  assert.equal(b.host, null);
  assert.equal(b.jsRefs, 0);
  assert.equal(b.parts.selected.source,
    "friend_json.liebiaoxuanzhong");
  assert.equal(b.parts.selected.visible, false);
  const c = FRIEND_MISC_SKINS.FriendColorBtnSkin;
  assert.equal(c.exmlRefs, 1);
  assert.equal(c.parts.colorBtn.source, "szys_1");
  const f = FRIEND_MISC_SKINS.FriendFunMenuViewSkin;
  assert.equal(f.width, 0);
  assert.equal(f.jsRefs, 5);
  assert.equal(FRIEND_MISC_SKINS
    .FriendFunMenuBtnSkin.parts.menuBtn.label,
    "设置颜色");
  const q = FRIEND_MISC_SKINS.FriendQQItemSkin;
  assert.equal(q.host, "app.FriendCommonItemView");
  assert.equal(q.parts.blueImg.source, "lz_hh1");
  assert.equal(q.parts.blueImg.visible, false);
  const v = FRIEND_MISC_SKINS.FriendViewPageSkin;
  assert.equal(v.parts.friendNumLab.text,
    "好友数量:30/50");
  assert.match(v.parts.noListTipsLb.text,
    /当前未添加玩家成为好友/);
});

test("AddView open 三 type: 标题/提示/确定 label", () => {
  for (const [type, title] of [[1, "添加好友"],
      [3, "添加关注"], [2, "添加黑名单"]]) {
    const d = add({ arg: [type] });
    assert.equal(d.title, title);
    assert.equal(d.type, type);
    assert.equal(d.parts.ConfirmBtn.label, "确 定");
    assert.match(d.parts.typeLb.text, /请输入/);
    assert.equal(d.unassigned, 1); // playerNameText
  }
});

test("AddView open 未知 type: 标题/提示 undefined 照赋", () => {
  const d = add({ arg: [9] });
  assert.equal(d.title, undefined);
  assert.equal(d.parts.typeLb.text, undefined);
  assert.equal(d.parts.ConfirmBtn.label, "确 定");
});

test("AddView click 好友: 原文未 trim 发送+关闭透出", () => {
  const open = add({ arg: [1] });
  const d = add({ text: "  合成甲 " }, open, "click");
  assert.equal(d.sentNickName, "  合成甲 ");
  assert.ok(d.effects.some((e) =>
    e.startsWith("sendAddFriend:CSFriend_Add_Data")));
  assert.ok(d.effects.includes(
    "close:FriendAddGoodFriendView"));
});

test("AddView click 黑名单: 误用 Concern 数据类照录", () => {
  const open = add({ arg: [2] });
  const d = add({ text: "合成乙" }, open, "click");
  assert.ok(d.effects.some((e) =>
    e.includes("sendAddBlackList")
    && e.includes("误用类")));
});

test("AddView click 关注/未知/空: 关注发包, 未知只关闭, 空不动", () => {
  const concern = add({ text: "合成丙" },
    add({ arg: [3] }), "click");
  assert.ok(concern.effects.some((e) =>
    e.startsWith("sendAddConcern:")));
  const unknown = add({ text: "合成丁" },
    add({ arg: [9] }), "click");
  assert.equal(unknown.effects.filter((e) =>
    e.startsWith("send")).length, 0);
  assert.ok(unknown.effects.includes(
    "close:FriendAddGoodFriendView"));
  const empty = add({ text: "   " },
    add({ arg: [1] }), "click");
  assert.equal(empty.sentNickName, null);
  assert.ok(!empty.effects.includes(
    "close:FriendAddGoodFriendView"));
});

test("AddView close: dragDropUI 销毁, type/提示残留", () => {
  const open = add({ arg: [1] });
  const d = add({}, open, "close");
  assert.ok(d.effects.some((e) =>
    e.includes("dragDropUI.destroy")));
  assert.equal(d.type, 1);
  assert.equal(d.title, "添加好友");
});

test("BlackListItem 死皮肤: 任何事件不动全静态", () => {
  const d = skin("FriendBlackListItemSkin",
    { arg: [{ nickName: "合成甲" }] }, null,
    "dataChanged");
  assert.equal(d.branch, "deadSkinNoHost");
  assert.equal(d.parts.playerName.text, "");
  assert.equal(d.parts.state_1.visible, true);
  assert.equal(d.parts.state_2.visible, true);
  assert.equal(d.unassigned, 5);
  assert.ok(d.pendingSegments
    .includes("noHostDeadSkin"));
});

test("ColorBtn dataChanged: source 直赋/缺失 undefined", () => {
  const d = skin("FriendColorBtnSkin",
    { arg: "szys_3" }, null, "dataChanged");
  assert.equal(d.parts.colorBtn.source, "szys_3");
  assert.equal(d.unassigned, 0);
  const empty = skin("FriendColorBtnSkin",
    {}, null, "dataChanged");
  assert.equal(empty.parts.colorBtn.source, undefined);
});

test("ColorMenu initUI: 三色行含 szys_4/绑 ITEM_TAP", () => {
  const d = skin("FriendColorMenuViewSkin",
    {}, null, "initUI");
  assert.deepEqual(d.colorRows,
    ["szys_2", "szys_3", "szys_4"]);
  const rows = friendMiscListItemsFor(d)(
    { tag: "List", attrs: { id: "gList" } });
  assert.equal(rows.length, 3);
  assert.equal(rows[2].skinName, "FriendColorBtnSkin");
  assert.equal(rows[2].data.source, "szys_4");
});

test("ColorMenu open: x+4/高96/bg101/y 上移, 右界钳制", () => {
  const d = skin("FriendColorMenuViewSkin",
    { arg: [{ x: 100, y: 500 }],
      stageWidth: 1920 });
  assert.equal(d.viewX, 104);
  assert.equal(d.viewHeight, 96);
  assert.equal(d.bgHeight, 101);
  assert.equal(d.viewY, 399);
  const clamped = skin("FriendColorMenuViewSkin",
    { arg: [{ x: 1900, y: 500 }],
      stageWidth: 1920 });
  assert.equal(clamped.viewX, 1920 - 98);
});

test("ColorMenu onChange: COLOR_SET idx+2 不关闭", () => {
  const init = skin("FriendColorMenuViewSkin",
    {}, null, "initUI");
  const d = skin("FriendColorMenuViewSkin",
    { selectedIndex: 2 }, init, "onChange");
  assert.ok(d.effects.includes("event:COLOR_SET[4]"));
  assert.ok(!d.effects.some((e) =>
    e.startsWith("close")));
});

test("FunMenuBtn dataChanged: name/label, data 缺失抛", () => {
  const d = skin("FriendFunMenuBtnSkin",
    { arg: { txt: "私聊", name: "chatBtn" } },
    null, "dataChanged");
  assert.equal(d.parts.menuBtn.label, "私聊");
  assert.equal(d.parts.menuBtn.name, "chatBtn");
  const bad = skin("FriendFunMenuBtnSkin",
    {}, null, "dataChanged");
  assert.equal(bad.threw, true);
  assert.equal(bad.parts.menuBtn.label, "设置颜色");
});

const funOpen = (host, params = {}, prev) =>
  skin("FriendFunMenuViewSkin", params, prev,
    "open", { host: `app.${host}` });

test("FunMenu Friend 死宿主: 41*len/bg 不赋/MENU_ONCLICK", () => {
  const rows = FRIEND_MISC_TEXT.menuFriend.slice(0, 3);
  const open = funOpen("FriendFunMenuView",
    { arg: [{ x: 10, y: 500 }, rows] });
  assert.equal(open.viewHeight, 123);
  assert.equal(open.bgHeight, null);
  assert.equal(open.viewY, 377);
  const d = skin("FriendFunMenuViewSkin",
    { selectedIndex: 0 }, open, "onChange",
    { host: "app.FriendFunMenuView" });
  assert.ok(d.effects.some((e) =>
    e.includes("MENU_ONCLICK[chatBtn]")));
});

test("FunMenu Bag/Forge: x 偏移/行高/bg 高差异", () => {
  const rows = FRIEND_MISC_TEXT.menuFriend.slice(0, 2);
  const bag = funOpen("BagFunMenuView",
    { arg: [{ x: 100, y: 500 }, rows] });
  assert.equal(bag.viewX, 88);
  assert.equal(bag.viewHeight, 96);
  assert.equal(bag.bgHeight, 99);
  assert.equal(bag.viewY, 404);
  const forge = funOpen("ForgeFunMenuView",
    { arg: [{ x: 100, y: 500 }, rows] });
  assert.equal(forge.viewX, 96);
  assert.equal(forge.viewHeight, 82);
  assert.equal(forge.bgHeight, 87);
  assert.equal(forge.viewY, 413);
});

test("FunMenu Common 好友/非好友菜单 8 项与删除/添加差异", () => {
  const item = { roleId: 101, nickName: "合成甲" };
  const friend = funOpen("CommonFunMenuView",
    { arg: [{ x: 0, y: 600 }, item],
      isFriend: true });
  assert.equal(friend.menuRows.length, 8);
  assert.equal(friend.menuRows[3].name, "delFriendBtn");
  assert.equal(friend.viewHeight, 384);
  assert.equal(friend.bgHeight, 381);
  const stranger = funOpen("CommonFunMenuView",
    { arg: [{ x: 0, y: 600 }, item],
      isFriend: false });
  assert.equal(stranger.menuRows[3].name,
    "addFriendBtn");
});

test("FunMenu Common itemData 空: iconList/高残留", () => {
  const d = funOpen("CommonFunMenuView",
    { arg: [{ x: 5, y: 600 }, null] });
  assert.deepEqual(d.iconList, []);
  assert.equal(d.menuRows, null);
  assert.equal(d.viewHeight, null);
  assert.equal(d.viewY, 600);
});

test("FunMenu Common onChange 分发: 私聊/查看/加黑误用类", () => {
  const item = { roleId: 101, nickName: "合成甲" };
  const open = funOpen("CommonFunMenuView",
    { arg: [{ x: 0, y: 600 }, item],
      isFriend: false });
  const chat = skin("FriendFunMenuViewSkin",
    { selectedIndex: 0 }, open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(chat.effects.some((e) =>
    e.includes("PLAY_NAME_SLECT")));
  const black = skin("FriendFunMenuViewSkin",
    { selectedIndex: 7 }, open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(black.effects.some((e) =>
    e.includes("sendAddBlackList")
    && e.includes("误用类")));
});

test("FunMenu Common 删除好友: Caution 确认后才发", () => {
  const item = { roleId: 101, nickName: "合成甲" };
  const open = funOpen("CommonFunMenuView",
    { arg: [{ x: 0, y: 600 }, item],
      isFriend: true });
  const no = skin("FriendFunMenuViewSkin",
    { selectedIndex: 3 }, open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(no.effects.some((e) =>
    e.startsWith("caution:是否删除好友")));
  assert.ok(!no.effects.some((e) =>
    e.startsWith("sendDeleteFirends")));
  const yes = skin("FriendFunMenuViewSkin",
    { selectedIndex: 3, cautionConfirm: true },
    open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(yes.effects.some((e) =>
    e.startsWith("sendDeleteFirends")));
});

test("FunMenu Common 私人交易: 同区提示/异区打开透出", () => {
  const item = { roleId: 101, nickName: "合成甲" };
  const open = funOpen("CommonFunMenuView",
    { arg: [{ x: 0, y: 600 }, item],
      isFriend: true });
  const same = skin("FriendFunMenuViewSkin",
    { selectedIndex: 2, sameSpecialServer: true },
    open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(same.effects.includes("tip:该区不可交易"));
  const diff = skin("FriendFunMenuViewSkin",
    { selectedIndex: 2 }, open, "onChange",
    { host: "app.CommonFunMenuView" });
  assert.ok(diff.effects.some((e) =>
    e.startsWith("open:PrivateDealsWin")));
});

test("FunMenu Guild 会长菜单: 撤副/踢出/禅让+好友菜单", () => {
  const item = { roleId: 101, nickName: "合成甲",
    post: 3, online: 1 };
  const d = funOpen("GuildFunMenuView",
    { arg: [{ x: 0, y: 700 }, item],
      isFriend: true, myGuildJob: 4 });
  assert.deepEqual(d.menuRows.slice(0, 3)
    .map((r) => r.name),
    ["delViceBtn", "kickBuildBtn",
      "GiveLeaderBuildBtn"]);
  assert.equal(d.menuRows.length, 11);
});

test("FunMenu Guild 弹劾条件与 iconList 未 close 累积", () => {
  const leader = { roleId: 101, nickName: "合成甲",
    post: 4, online: 0 };
  const d = funOpen("GuildFunMenuView",
    { arg: [{ x: 0, y: 700 }, leader],
      isFriend: false, myGuildJob: 3,
      offlineDays: 10, protectDay: 7 });
  assert.equal(d.menuRows[0].name, "setThBtn");
  const again = funOpen("GuildFunMenuView",
    { arg: [{ x: 0, y: 700 }, leader],
      isFriend: false, myGuildJob: 3,
      offlineDays: 10, protectDay: 7 }, d);
  assert.ok(again.menuRows.length
    > d.menuRows.length);
  const closed = skin("FriendFunMenuViewSkin",
    {}, again, "close",
    { host: "app.GuildFunMenuView" });
  assert.deepEqual(closed.iconList, []);
  assert.equal(closed.itemData, null);
});

test("Heder setHeadTxt: 六组文案/守卫字段", () => {
  const d = skin("FriendHederSkin", {}, null,
    "setHeadTxt");
  assert.equal(d.parts.txt0PlayerName.text, "角色名");
  assert.equal(d.parts.txt0Guild.text, "所属行会");
  assert.equal(d.parts.txt2ShowColor.text, "显示颜色");
  assert.equal(d.parts.txt1Sex.text, "性别");
  assert.equal(d.parts.txt5Date.text, "日期");
  assert.equal(d.unassigned, 6); // 六组 gHeader
});

test("Heder setHeadTxt PlayerName 缺失抛, setHead 越界全隐", () => {
  const bad = friendMiscSkinData({
    skin: "FriendHederSkin", event: "setHeadTxt",
    hosts: { txt3PlayerName: false } });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "setHeadTxt:txt3PlayerName");
  const head = skin("FriendHederSkin",
    { arg: [2] }, null, "setHead");
  assert.equal(head.parts.gHeader2.visible, true);
  assert.equal(head.parts.gHeader0.visible, false);
  const out = skin("FriendHederSkin",
    { arg: [9] }, head, "setHead");
  for (let e = 0; e < 6; e++)
    assert.equal(out.parts[`gHeader${e}`].visible,
      false);
});

test("QQItem 本体好友项: gp_1/字段/斑马/蓝钻不赋值", () => {
  const d = skin("FriendQQItemSkin",
    { arg: FRIEND_MISC_SAMPLE_DATA.friend,
      itemIndex: 1 }, null, "dataChanged");
  assert.equal(d.gp, 1);
  assert.equal(d.curState, "common");
  assert.equal(d.parts.gp_1.visible, true);
  assert.equal(d.parts.gp_2.visible, false);
  assert.equal(d.parts.playerName.text, "合成好友甲");
  assert.equal(d.parts.playerLevel.text, "2转80级");
  assert.equal(d.parts.state_1.visible, true);
  assert.equal(d.parts.state_2.visible, false);
  assert.equal(d.parts.blueImg.visible, false);
  assert.equal(d.parts.blueImg.source, "lz_hh1");
  assert.ok(d.pendingSegments
    .includes("qqBlueChannelRegistered"));
  assert.ok(d.pendingSegments
    .includes("pfIDNonQQSkinNotSelected"));
});

test("QQItem 关注离线色/颜色底, 申请 guild 填性别", () => {
  const concern = skin("FriendQQItemSkin",
    { arg: FRIEND_MISC_SAMPLE_DATA.concern },
    null, "dataChanged");
  assert.equal(concern.parts.concern_colorBg.source,
    "szys_3");
  assert.equal(concern.parts.concern_playerName
    .textColor, 0x807b73);
  const apply = skin("FriendQQItemSkin",
    { arg: { roleId: 401, nickName: "合成申请甲",
      type: 6, profession: 2, level: 72,
      turn: 0, sex: 1 } }, null, "dataChanged");
  assert.equal(apply.gp, 1);
  assert.equal(apply.curState, "other");
  assert.equal(apply.parts.playerGuild.text, "女");
});

test("QQItem 仇人 textFlow/timer 当前时间, 未知 type 全隐", () => {
  const now = new Date(2027, 0, 2, 18, 0, 0)
    .getTime();
  const d = skin("FriendQQItemSkin",
    { arg: FRIEND_MISC_SAMPLE_DATA.report,
      sceneName: "合成场景", now },
    null, "dataChanged");
  assert.match(d.parts.report_playerName.text,
    /你被【玩家】合成仇人甲在【合成场景】击败了/);
  assert.match(d.parts.report_playerName.textFlow,
    /\|C:0xe50000&T:【玩家】合成仇人甲\|/);
  assert.equal(d.parts.report_timer.text,
    "2027-01-02 18:00:00");
  const unknown = skin("FriendQQItemSkin",
    { arg: { roleId: 1, nickName: "合成甲",
      type: 9 } }, null, "dataChanged");
  assert.equal(unknown.gp, null);
  for (let i = 1; i < 6; i++)
    assert.equal(unknown.parts[`gp_${i}`].visible,
      false);
});

test("QQItem selected setter: 选中色/离线关注取消变在线色", () => {
  const open = skin("FriendQQItemSkin",
    { arg: FRIEND_MISC_SAMPLE_DATA.concern },
    null, "dataChanged");
  const sel = skin("FriendQQItemSkin",
    { arg: true }, open, "setSelected");
  assert.equal(sel.parts.selectedBg1.visible, true);
  assert.equal(sel.parts.concern_playerName
    .textColor, 0xeee104);
  const desel = skin("FriendQQItemSkin",
    { arg: false }, sel, "setSelected");
  assert.equal(desel.parts.selectedBg1.visible,
    false);
  assert.equal(desel.parts.concern_playerName
    .textColor, 0xe5ddcf); // 离线亦在线色照录
});

test("QQItem near 取消选中 guild 残留选中色, setColor 拼 szys_0", () => {
  const open = skin("FriendQQItemSkin",
    { arg: { roleId: 1, nickName: "合成甲",
      type: 4, profession: 1, level: 60,
      turn: 0, sex: 0, guild: "合成行会" } },
    null, "dataChanged");
  const sel = skin("FriendQQItemSkin",
    { arg: true }, open, "setSelected");
  const desel = skin("FriendQQItemSkin",
    { arg: false }, sel, "setSelected");
  assert.equal(desel.parts.near_playerGuild
    .textColor, 0xeee104);
  assert.equal(desel.parts.near_playerName
    .textColor, 0xe5ddcf);
  const colored = skin("FriendQQItemSkin",
    { arg: 0 }, open, "setColor");
  assert.equal(colored.parts.concern_colorBg.source,
    "szys_0");
});

test("itemAssignment 仇人缺场景空文案, 关注 color0 空串", () => {
  const report = friendMiscItemAssignment(
    FRIEND_MISC_SAMPLE_DATA.report, 0, {});
  assert.equal(report.missingScene, true);
  assert.equal(report.labels[0].text, "");
  const concern = friendMiscItemAssignment(
    { ...FRIEND_MISC_SAMPLE_DATA.concern,
      color: 0 }, 0, {});
  assert.equal(concern.colorBgSource, "");
});

test("ViewPage init: 绑定透出+表头文案", () => {
  const d = skin("FriendViewPageSkin", {}, null,
    "init");
  assert.ok(d.effects.some((e) =>
    e.includes("MouseScroller.bind")));
  assert.equal(d.parts.txt0PlayerName.text, "角色名");
  assert.equal(d.parts.noListTipsLb.text,
    "当前未添加玩家成为好友\\n快去添加吧");
});

test("ViewPage updateData 好友页: 数量/在线/表头/列表项", () => {
  const init = skin("FriendViewPageSkin", {}, null,
    "init");
  const d = skin("FriendViewPageSkin",
    { arg: [0] }, init, "updateData");
  assert.equal(d.crrentType, 0);
  assert.equal(d.parts.gHeader0.visible, true);
  assert.equal(d.parts.gHeader1.visible, false);
  assert.equal(d.parts.friendNumGrp.visible, true);
  assert.equal(d.parts.friendNumLab.text,
    "好友数量:2/99");
  assert.equal(d.parts.onLineFriendLab.text,
    "在线好友:1");
  assert.equal(d.parts.noListTipsLb.visible, false);
  assert.equal(d.listItems.length, 2);
  const rows = friendMiscListItemsFor(d)(
    { tag: "List", attrs: { id: "gList" } });
  assert.equal(rows[0].skinName,
    "FriendCommonItemSkin");
});

test("ViewPage updateData 空页/关注页文案/越界残留", () => {
  const empty = skin("FriendViewPageSkin",
    { arg: [3] }, null, "updateData");
  assert.equal(empty.parts.noListTipsLb.visible,
    true);
  assert.equal(empty.parts.noListTipsLb.text,
    "当前未添加玩家进入黑名单");
  assert.equal(empty.parts.friendNumGrp.visible,
    false);
  const lists = structuredClone(
    FRIEND_MISC_SAMPLE_DATA.lists);
  lists.concern = [FRIEND_MISC_SAMPLE_DATA.concern];
  const concern = skin("FriendViewPageSkin",
    { arg: [2], lists }, null, "updateData");
  assert.equal(concern.parts.friendNumLab.text,
    "好友数量:1/99"); // 关注页仍好友数量照录
  const out = skin("FriendViewPageSkin",
    { arg: [9], lists }, concern, "updateData");
  assert.equal(out.listRows.length, 1); // 残留
  assert.equal(out.parts.noListTipsLb.visible,
    false);
});

test("ViewPage onChange/双击/onListChange/destroy", () => {
  const page = skin("FriendViewPageSkin",
    { arg: [0] }, null, "updateData");
  const noDouble = skin("FriendViewPageSkin",
    {}, page, "onTouchDouble");
  assert.ok(!noDouble.effects.some((e) =>
    e.includes("CommonFunMenuView")));
  const sel = skin("FriendViewPageSkin",
    { itemIndex: 1 }, page, "onChange");
  assert.equal(sel.selected, 1);
  assert.equal(sel.curState, "common");
  assert.ok(sel.effects.some((e) =>
    e.includes("ITEM_SELECTED")));
  const dbl = skin("FriendViewPageSkin",
    {}, sel, "onTouchDouble");
  assert.ok(dbl.effects.some((e) =>
    e.includes("open:CommonFunMenuView")));
  const changed = skin("FriendViewPageSkin",
    { itemIndex: 0, color: 3 }, sel,
    "onListChange");
  assert.ok(changed.effects.some((e) =>
    e.includes("setColor(3)")));
  const destroyed = skin("FriendViewPageSkin",
    {}, changed, "destroy");
  assert.ok(destroyed.effects.some((e) =>
    e.includes("MouseScroller.unbind")));
});

test("空态与签名: 无事件 empty, undefined 签名显形", () => {
  const d = friendMiscSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.skinName, "FriendAddViewSkin");
  assert.ok(d.unassigned > 0);
  const unknown = add({ arg: [9] });
  assert.match(friendMiscSkinSignature(unknown),
    /__undef/);
  assert.equal(friendMiscSkinSignature(null), "none");
});

test("apply: 宿主缺失/source 命中缺失/父链显隐", () => {
  const d = skin("FriendColorMenuViewSkin",
    {}, null, "initUI");
  const item = (id, path, extra = {}) => ({
    id, path, tag: "Image", visible: true,
    image: null, source: null, ...extra });
  const list = { items: [
    item("bg", "bg", { source: "9s_bg_2" }),
    { id: "gList", path: "gList", tag: "List",
      visible: true },
    { id: null, path: "gList@0",
      tag: "ItemRenderer", visible: true,
      data: { kind: "colorRow",
        source: "szys_4" } },
    item("colorBtn", "gList@0/colorBtn",
      { source: "szys_1" }),
  ] };
  const resIndex = { byName: new Map([
    ["9s_bg_2", { kind: "image" }]]) };
  // resolveSource 形状以 exml.mjs 为准, 无索引时
  // 只验宿主/父链; 有索引验命中计数不抛
  const stats = applyFriendMiscSkinData(list, d);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(list.items[3].image.source, "szys_4");
  assert.equal(list.items[3].effectiveVisible, true);
  assert.ok(applyFriendMiscSkinData(
    { items: [] }, d, { resIndex })
    .hostMissing.includes("bg"));
});
