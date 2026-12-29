// 锻造父壳 ForgeWin 1:1 数据
// 赋值测试: 合成 open/close/
// reopen/未 open 喂赋值层,
// 仿真实 ForgeWinSkin +
// ForgeUpStarSkin 结构核
// apply 合并; 真实资源核对
// 走 tools/check_skin_view
// forgewin=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  forgeWinSkinData,
  forgeWinClickIntent,
  forgeWinListItemsFor,
  applyForgeWinSkinData,
  forgeWinSkinSignature,
  FORGE_WIN_TITLE,
  FORGE_WIN_RULE_ID,
} from "../src/forge_win_skin_data.mjs";

test("父壳: open 标题升星/ruleTips恒隐/子挂载", () => {
  const d = forgeWinSkinData({
    openArgs: [{ tab: 2 }, "x"],
    childInput: { equips: [] },
  });
  assert.equal(d.name, "ForgeWin");
  assert.equal(d.title, FORGE_WIN_TITLE);
  assert.equal(d.title, "升星");
  assert.equal(d.titleAssigned, true);
  assert.equal(d.titleLiteral, true);
  // 入参全忽略不透传子窗
  assert.equal(d.openArgCount, 2);
  assert.equal(d.openArgsIgnored, true);
  // ruleTips 死钮: 恒隐, label
  // "Button"/ruleId23 从不赋值
  assert.equal(d.ruleTipsVisible, false);
  assert.equal(d.ruleTipsLabel, "Button");
  assert.equal(d.ruleId, FORGE_WIN_RULE_ID);
  assert.equal(d.ruleId, 23);
  assert.equal(d.shellUnassigned, 1);
  // 无页签/无红点, 唯一子面板升星
  assert.deepEqual(d.tabs, []);
  assert.equal(d.redDots, 0);
  assert.equal(d.childMounted, true);
  assert.equal(d.childName, "升星");
  assert.equal(d.childSkin,
    "ForgeUpStarSkin");
  assert.deepEqual(d.childFill, {
    left: 0, right: 0, top: 0,
    bottom: 0, x: 0, y: 0 });
  assert.equal(d.child.opened, true);
  assert.equal(d.child.ruleId, 80);
  assert.equal(d.opened, true);
  assert.equal(d.closed, false);
  assert.equal(d.unassigned,
    d.shellUnassigned
    + d.childUnassigned);
});

test("父壳: 未open空态标题未赋/ruleTips可见", () => {
  const d = forgeWinSkinData({
    opened: false });
  assert.equal(d.opened, false);
  assert.equal(d.everOpened, false);
  assert.equal(d.title, null);
  assert.equal(d.titleAssigned, false);
  // 皮肤默认可见死钮 "Button"
  assert.equal(d.ruleTipsVisible, true);
  // initUI 已挂子面板但子未 open
  assert.equal(d.childMounted, true);
  assert.equal(d.child.opened, false);
  assert.equal(d.childUnassigned, 8);
  // 壳未赋值: ruleTips 死节点
  // + 标题未赋值
  assert.equal(d.shellUnassigned, 2);
  assert.equal(d.unassigned, 10);
  assert.equal(d.frameDestroyed, false);
});

test("父壳: close帧销毁置null/子引用残留", () => {
  const d = forgeWinSkinData({
    closed: true,
    childInput: { equips: [] },
  });
  assert.equal(d.opened, false);
  assert.equal(d.closed, true);
  assert.equal(d.title, "升星");
  assert.equal(d.frameDestroyed, true);
  assert.equal(d.frameNulled, true);
  assert.equal(d.ruleTipsNulled, true);
  assert.equal(d.childClosed, true);
  // forgeUpStar/viewStack 不置 null
  assert.equal(d.childRefRetained, true);
  assert.equal(d.viewStackRetained, true);
  assert.equal(d.reopenThrew, false);
});

test("父壳: 同实例close后重开首句抛错", () => {
  const d = forgeWinSkinData({
    reopen: true,
    childInput: { equips: [] },
  });
  // ruleTips 已 null, open 首句
  // ruleTips.visible=false 抛错,
  // 标题/子 open 都不跑
  assert.equal(d.reopenThrew, true);
  assert.equal(d.childReopened, false);
  assert.equal(d.closed, true);
  assert.equal(d.opened, false);
  assert.equal(d.title, "升星");
});

test("父壳: 关闭钮/规则钮意图只透出", () => {
  const d = forgeWinSkinData({
    childInput: { equips: [] } });
  assert.deepEqual(
    forgeWinClickIntent(d, "btn_close"),
    { kind: "closeForgeWin",
      childClose: true,
      frameDestroy: true,
      reproduced: false });
  assert.deepEqual(
    forgeWinClickIntent(d, "ruleTips"),
    { kind: "openRuleView",
      ruleId: 23, visible: false,
      reproduced: false });
  assert.equal(
    forgeWinClickIntent(d, "other").kind,
    "unknown");
  assert.notEqual(
    forgeWinSkinSignature(d), "none");
  assert.equal(
    forgeWinSkinSignature(null), "none");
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
const stars = Array.from(
  { length: 12 }, (_, i) =>
    `<e:Image id="imgStar${i + 1}" `
    + `source="forge_xxbg"/>`).join("");
const CHILD = `<?xml version="1.0"?>
<e:Skin class="ForgeUpStarSkin" width="875" height="558" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
<e:TabBar id="tabItem" visible="false"/>
<e:Scroller id="scroller"><e:TabBar id="tabEq"/></e:Scroller>
<e:List id="listCurAttr"/><e:List id="listNextAttr"/>
<e:List id="listMoney"/><e:List id="listGoods"/>
<app:ItemBase id="item"/>
<e:Label id="lbTitle" text="黄金裁决"/>
<e:Group id="group_star">${stars}</e:Group>
<e:Image id="iconNo" visible="false"/>
<e:Button id="btnReplace" label="替  换" visible="false"/>
<e:Button id="btnUpStar" label="升  星"/>
<e:Label id="lbFail" text="" visible="false"/>
<e:Label id="lbMax" text="已满星" visible="false"/>
<e:Label id="rateLabel" text=""/>
<e:Label id="txt_get0" text=""/><e:Label id="txt_get1" text=""/><e:Label id="txt_get2" text=""/>
<app:RuleTipsButton id="ruleTips" label="Button" ruleId="80"/>
</e:Skin>`;

const build = (d) => {
  const skinFor = (name) =>
    name === "ViewBgWin1Skin"
      ? parseExmlSkin(FRAME) : null;
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { skinFor,
      listItemsFor:
        forgeWinListItemsFor(d) });
  const subList = buildDrawList(
    parseExmlSkin(CHILD),
    { skinFor,
      listItemsFor:
        forgeWinListItemsFor(d) });
  return { list, subList };
};

test("父壳: apply标题/死钮隐/子清单合并", () => {
  const d = forgeWinSkinData({
    childInput: { equips: [] } });
  const { list, subList } = build(d);
  const before = list.items.length;
  const stats = applyForgeWinSkinData(
    list, d, { subList });
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.childMounted, true);
  assert.ok(stats.subNodes > 0);
  assert.equal(list.items.length,
    before + stats.subNodes);
  const shellRule = list.items.find(
    (i) => i.id === "ruleTips"
      && !i.path.includes("forgeUpStar"));
  assert.equal(shellRule.visible, false);
  assert.equal(
    shellRule.runtimeData.ruleId, 23);
  assert.equal(
    shellRule.runtimeData.deadNode, true);
  // 子 ruleTips 不与壳串话
  const childRule = list.items.find(
    (i) => i.id === "ruleTips"
      && i.path.includes("forgeUpStar"));
  assert.ok(childRule);
  const txt = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txt.runtimeData.text, "升星");
  const stack = list.items.find(
    (i) => i.id === "viewStack");
  assert.equal(
    stack.runtimeData.childSkin,
    "ForgeUpStarSkin");
  // 子节点坐标偏移 viewStack
  const childItem = list.items.find(
    (i) => i.id === "btnUpStar");
  assert.ok(childItem.rect.x >= 25);
});

test("父壳: apply空态ruleTips可见/缺subList显形", () => {
  const d = forgeWinSkinData({
    opened: false });
  const { list, subList } = build(d);
  const stats = applyForgeWinSkinData(
    list, d, { subList });
  assert.equal(stats.titleAssigned, false);
  assert.equal(stats.ruleTipsVisible, true);
  const shellRule = list.items.find(
    (i) => i.id === "ruleTips"
      && !i.path.includes("forgeUpStar"));
  assert.equal(shellRule.visible, true);
  assert.equal(shellRule.effectiveVisible,
    true);
  assert.equal(stats.unassigned, 10);
  // 缺 subList 宿主缺失显形不猜
  const again = build(d);
  const stats2 = applyForgeWinSkinData(
    again.list, d);
  assert.ok(stats2.hostMissing.includes(
    "forgeUpStar(subList)"));
  assert.equal(stats2.childMounted, false);
});
