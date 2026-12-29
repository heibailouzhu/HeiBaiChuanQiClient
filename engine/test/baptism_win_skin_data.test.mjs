// 洗炼父壳 BaptismWin 1:1 数据
// 赋值测试: 合成 open/close/
// reopen/未 open 喂赋值层,
// 仿真实 ForgeWinSkin +
// ForgeRefiningSkin 结构核
// apply 合并; 真实资源核对
// 走 tools/check_skin_view
// baptismwin=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  baptismWinSkinData,
  baptismWinClickIntent,
  baptismWinListItemsFor,
  applyBaptismWinSkinData,
  baptismWinSkinSignature,
  BAPTISM_WIN_TITLE,
  BAPTISM_WIN_RULE_ID,
} from "../src/baptism_win_skin_data.mjs";

test("洗炼壳: open标题洗炼/ruleTips恒隐/子挂载", () => {
  const d = baptismWinSkinData({
    openArgs: [{ tab: 2 }, "x"],
    childInput: { equips: [] },
  });
  // 构造 name 复制粘贴怪癖:
  // 字面量 "ForgeWin" 非类名
  assert.equal(d.name, "ForgeWin");
  assert.equal(d.title, BAPTISM_WIN_TITLE);
  assert.equal(d.title, "洗炼");
  assert.equal(d.titleAssigned, true);
  // 标题/子名走 language_System88
  assert.equal(d.titleLiteral, false);
  assert.equal(d.openArgCount, 2);
  assert.equal(d.openArgsIgnored, true);
  assert.equal(d.ruleTipsVisible, false);
  assert.equal(d.ruleTipsLabel, "Button");
  assert.equal(d.ruleId, BAPTISM_WIN_RULE_ID);
  assert.equal(d.ruleId, 23);
  assert.equal(d.shellUnassigned, 1);
  assert.deepEqual(d.tabs, []);
  assert.equal(d.redDots, 0);
  assert.equal(d.childMounted, true);
  assert.equal(d.childName, "洗炼");
  assert.equal(d.childSkin,
    "ForgeRefiningSkin");
  assert.deepEqual(d.childFill, {
    left: 0, right: 0, top: 0,
    bottom: 0, x: 0, y: 0 });
  assert.equal(d.child.opened, true);
  assert.equal(d.child.ruleId, 78);
  assert.equal(d.opened, true);
  assert.equal(d.closed, false);
  assert.equal(d.unassigned,
    d.shellUnassigned
    + d.childUnassigned);
});

test("洗炼壳: 未open空态标题未赋/ruleTips可见", () => {
  const d = baptismWinSkinData({
    opened: false });
  assert.equal(d.opened, false);
  assert.equal(d.everOpened, false);
  assert.equal(d.title, null);
  assert.equal(d.titleAssigned, false);
  assert.equal(d.ruleTipsVisible, true);
  assert.equal(d.childMounted, true);
  assert.equal(d.child.opened, false);
  assert.equal(d.childUnassigned, 5);
  assert.equal(d.shellUnassigned, 2);
  assert.equal(d.unassigned, 7);
  assert.equal(d.frameDestroyed, false);
});

test("洗炼壳: close帧销毁置null/子引用残留", () => {
  const d = baptismWinSkinData({
    closed: true,
    childInput: { equips: [] },
  });
  assert.equal(d.opened, false);
  assert.equal(d.closed, true);
  assert.equal(d.title, "洗炼");
  assert.equal(d.frameDestroyed, true);
  assert.equal(d.frameNulled, true);
  assert.equal(d.ruleTipsNulled, true);
  assert.equal(d.childClosed, true);
  assert.equal(d.childRefRetained, true);
  assert.equal(d.viewStackRetained, true);
  assert.equal(d.reopenThrew, false);
});

test("洗炼壳: 同实例close后重开首句抛错", () => {
  const d = baptismWinSkinData({
    reopen: true,
    childInput: { equips: [] },
  });
  assert.equal(d.reopenThrew, true);
  assert.equal(d.childReopened, false);
  assert.equal(d.closed, true);
  assert.equal(d.opened, false);
  assert.equal(d.title, "洗炼");
});

test("洗炼壳: 关闭钮/规则钮意图只透出", () => {
  const d = baptismWinSkinData({
    childInput: { equips: [] } });
  assert.deepEqual(
    baptismWinClickIntent(d, "btn_close"),
    { kind: "closeBaptismWin",
      childClose: true,
      frameDestroy: true,
      reproduced: false });
  assert.deepEqual(
    baptismWinClickIntent(d, "ruleTips"),
    { kind: "openRuleView",
      ruleId: 23, visible: false,
      reproduced: false });
  assert.equal(
    baptismWinClickIntent(d, "other").kind,
    "unknown");
  assert.notEqual(
    baptismWinSkinSignature(d), "none");
  assert.equal(
    baptismWinSkinSignature(null), "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="ForgeWinSkin" width="919" height="644" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<app:UIViewFrame id="dragDropUI" y="0" skinName="ViewBgWin1Skin" width="921"/>
<e:Group id="viewStack" width="869" height="558" x="25" y="57"/>
<app:RuleTipsButton id="ruleTips" label="Button" ruleId="23" height="32"/>
</e:Skin>`;
const FRAME = `<?xml version="1.0"?>
<e:Skin class="ViewBgWin1Skin" width="912" height="646" xmlns:e="http://ns.egret.com/eui">
<e:Group width="100%" height="100%">
<e:Image source="com_bg_kuang_3_png" width="100%" height="100%"/>
<e:Label id="txt_name" size="24" top="17"/>
<e:Button id="btn_close" label="" width="60" height="60"/>
</e:Group>
</e:Skin>`;
const CHILD = `<?xml version="1.0"?>
<e:Skin class="ForgeRefiningSkin" width="875" height="558" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:TabBar id="tabItem" visible="false"/>
<e:Scroller id="scroller"><e:TabBar id="tabEq"/></e:Scroller>
<e:List id="listCurAttr"/><e:List id="listNewAttr"/>
<e:List id="listMoney"/><e:List id="listGoods"/>
<app:ItemBase id="item"/>
<e:Image id="iconNo" visible="false"/>
<e:Button id="btnRefining" label="洗  炼"/>
<e:Button id="btnReplace" label="替  换" visible="false"/>
<e:Label id="lbShowDesc" text=""/>
<e:Label id="lbFail" text="" visible="false"/>
<e:Label id="lbReplaceState" text="" visible="false"/>
<e:Label id="txt_get0" text="" visible="false"/>
<e:Label id="txt_get1" text="" visible="false"/>
<app:RuleTipsButton id="ruleTips" label="Button" ruleId="78"/>
</e:Skin>`;

const build = (d) => {
  const skinFor = (name) =>
    name === "ViewBgWin1Skin"
      ? parseExmlSkin(FRAME) : null;
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { skinFor,
      listItemsFor:
        baptismWinListItemsFor(d) });
  const subList = buildDrawList(
    parseExmlSkin(CHILD),
    { skinFor,
      listItemsFor:
        baptismWinListItemsFor(d) });
  return { list, subList };
};

test("洗炼壳: apply标题/死钮隐/子清单合并", () => {
  const d = baptismWinSkinData({
    childInput: { equips: [] } });
  const { list, subList } = build(d);
  const before = list.items.length;
  const stats = applyBaptismWinSkinData(
    list, d, { subList });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.childMounted, true);
  assert.ok(stats.subNodes > 0);
  assert.equal(list.items.length,
    before + stats.subNodes);
  const shellRule = list.items.find(
    (i) => i.id === "ruleTips"
      && !i.path.includes("forgeRefining"));
  assert.equal(shellRule.visible, false);
  assert.equal(
    shellRule.runtimeData.ruleId, 23);
  assert.equal(
    shellRule.runtimeData.deadNode, true);
  const childRule = list.items.find(
    (i) => i.id === "ruleTips"
      && i.path.includes("forgeRefining"));
  assert.ok(childRule);
  const txt = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txt.runtimeData.text, "洗炼");
  const stack = list.items.find(
    (i) => i.id === "viewStack");
  assert.equal(
    stack.runtimeData.childSkin,
    "ForgeRefiningSkin");
  const childItem = list.items.find(
    (i) => i.id === "btnRefining");
  assert.ok(childItem.rect.x >= 25);
});

test("洗炼壳: apply空态ruleTips可见/缺subList显形", () => {
  const d = baptismWinSkinData({
    opened: false });
  const { list, subList } = build(d);
  const stats = applyBaptismWinSkinData(
    list, d, { subList });
  assert.equal(stats.titleAssigned, false);
  assert.equal(stats.ruleTipsVisible, true);
  const shellRule = list.items.find(
    (i) => i.id === "ruleTips"
      && !i.path.includes("forgeRefining"));
  assert.equal(shellRule.visible, true);
  assert.equal(shellRule.effectiveVisible,
    true);
  assert.equal(stats.unassigned, 7);
  const again = build(d);
  const stats2 = applyBaptismWinSkinData(
    again.list, d);
  assert.ok(stats2.hostMissing.includes(
    "forgeRefining(subList)"));
  assert.equal(stats2.childMounted, false);
});
