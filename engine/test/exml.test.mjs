// EXML 皮肤引擎测试: 合成皮肤镜像真实形状 (状态后缀/内联 skinName/
// app: 组件/layout 子元素/实体), 真实 615 皮肤全量核对走
// tools/check_exml.mjs 本地跑 (皮肤本体不入仓)。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseXml, parseExmlSkin, attrFor, findById, collectSources,
  collectSkinRefs, layoutNode, parseResIndex, resolveSource,
} from "../src/exml.mjs";

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="DemoSkin" width="1920" height="1076" currentState="nStand"
        states="nStand,nWalk" xmlns:e="http://ns.egret.com/eui"
        xmlns:app="app.*">
  <!-- 注释 &lt;不算节点&gt; -->
  <e:Group id="topGroup" horizontalCenter="0" top="13" width="313" height="66">
    <e:Image source="m_lock_bg" x="0" y="2"/>
    <e:ProgressBar id="hpBar" skinName="bloodBarSkin2" x="75" y="43" value="50"/>
  </e:Group>
  <e:Image id="stateImage" x="51" y="71" source=""
           source.nWalk="m_zou" visible.nStand="false"/>
  <e:Button id="petFollow" label="跟 随" x="3.6" y="39" width="100" height="33">
    <e:skinName>
      <e:Skin states="up,down,disabled">
        <e:Image horizontalCenter="0" verticalCenter="0"
                 scaleX.down="0.95" source="cwms_btn" source.down="cwms_btn"/>
        <e:Label id="labelDisplay" size="16" textColor="0xcdb988"/>
      </e:Skin>
    </e:skinName>
  </e:Button>
  <app:MainButton3 id="growWayBtn" configid="25" skinName="MainBtn7Skin" x="7" y="173"/>
  <e:List id="buffList" x="89" y="117" itemRendererSkinName="ImageBaseSkin">
    <e:layout><e:HorizontalLayout gap="1"/></e:layout>
  </e:List>
  <e:Label id="tip" text="a &lt; b &amp; c" right="10" bottom="20" width="200" height="30"/>
</e:Skin>`;

test("parseExmlSkin: 类名/设计尺寸/状态/顶层节点", () => {
  const skin = parseExmlSkin(SKIN);
  assert.equal(skin.className, "DemoSkin");
  assert.equal(skin.width, 1920);
  assert.equal(skin.height, 1076);
  assert.deepEqual(skin.states, ["nStand", "nWalk"]);
  assert.equal(skin.currentState, "nStand");
  assert.deepEqual(skin.root.children.map((c) => c.tag),
    ["Group", "Image", "Button", "MainButton3", "List", "Label"]);
  assert.equal(skin.root.children[3].ns, "app");
});

test("状态后缀属性: attrFor 状态优先, 基础回退", () => {
  const skin = parseExmlSkin(SKIN);
  const img = findById(skin.root, "stateImage");
  assert.equal(attrFor(img, "source", "nWalk"), "m_zou");
  assert.equal(attrFor(img, "source", "nStand"), "");
  assert.equal(attrFor(img, "visible", "nStand"), "false");
  assert.equal(attrFor(img, "visible", "nWalk"), undefined);
  const btnImg = findById(skin.root, "petFollow").children[0].children[0].children[0];
  assert.equal(attrFor(btnImg, "scaleX", "down"), "0.95");
  assert.equal(attrFor(btnImg, "scaleX", "up"), undefined);
});

test("实体解码与内联皮肤/布局子元素保留", () => {
  const skin = parseExmlSkin(SKIN);
  assert.equal(findById(skin.root, "tip").attrs.text, "a < b & c");
  const list = findById(skin.root, "buffList");
  assert.equal(list.children[0].tag, "layout");
  assert.equal(list.children[0].children[0].attrs.gap, "1");
});

test("collectSources 含状态变体去重, collectSkinRefs 只收引用", () => {
  const skin = parseExmlSkin(SKIN);
  assert.deepEqual(collectSources(skin.root),
    ["m_lock_bg", "m_zou", "cwms_btn"]);
  assert.deepEqual(collectSkinRefs(skin.root),
    ["bloodBarSkin2", "MainBtn7Skin", "ImageBaseSkin"]);
});

test("坏输入抛错不静默", () => {
  assert.throws(() => parseXml("<e:Skin><e:Group></e:Skin>"), /不配/);
  assert.throws(() => parseXml("<e:Skin"), /未闭合/);
  assert.throws(() => parseExmlSkin("<e:Group/>"), /根元素/);
});

test("layoutNode: x/y 与尺寸, 未知尺寸标 sizeKnown=false", () => {
  const skin = parseExmlSkin(SKIN);
  const bar = findById(skin.root, "hpBar");
  const r = layoutNode(bar, { width: 313, height: 66 });
  assert.deepEqual([r.x, r.y, r.width, r.height, r.visible, r.sizeKnown],
    [75, 43, 0, 0, true, false]);
  const withIntrinsic = layoutNode(bar, { width: 313, height: 66 },
    { intrinsic: { width: 200, height: 14 } });
  assert.deepEqual([withIntrinsic.width, withIntrinsic.height, withIntrinsic.sizeKnown],
    [200, 14, true]);
});

test("layoutNode: horizontalCenter/top 与 right/bottom 锚定", () => {
  const skin = parseExmlSkin(SKIN);
  const top = layoutNode(findById(skin.root, "topGroup"),
    { width: 1920, height: 1076 });
  assert.deepEqual([top.x, top.y, top.width, top.height],
    [(1920 - 313) / 2, 13, 313, 66]);
  const tip = layoutNode(findById(skin.root, "tip"),
    { width: 1920, height: 1076 });
  assert.deepEqual([tip.x, tip.y], [1920 - 10 - 200, 1076 - 20 - 30]);
});

test("layoutNode: left+right 拉伸, 百分比尺寸, anchorOffset, 状态 visible", () => {
  const node = parseXml(
    `<e:Image left="10" right="30" top="5" bottom="15" anchorOffsetX="2"/>`);
  const r = layoutNode(node, { width: 400, height: 300 });
  assert.deepEqual([r.x, r.y, r.width, r.height], [8, 5, 360, 280]);
  const pct = parseXml(`<e:Image width="100%" height="50%" x="0" y="0"/>`);
  const rp = layoutNode(pct, { width: 80, height: 40 });
  assert.deepEqual([rp.width, rp.height, rp.sizeKnown], [80, 20, true]);
  const skin = parseExmlSkin(SKIN);
  const img = findById(skin.root, "stateImage");
  assert.equal(layoutNode(img, { width: 321, height: 152 },
    { state: "nStand" }).visible, false);
  assert.equal(layoutNode(img, { width: 321, height: 152 },
    { state: "nWalk" }).visible, true);
});

test("parseResIndex/resolveSource: 裸名/图集限定名/直图/缺失", () => {
  const res = parseResIndex({ resources: [
    { name: "main_json", type: "sheet", url: "assets/main/main.json?v=1",
      subkeys: "m_lock_bg,name_bg" },
    { name: "boss_json", type: "sheet", url: "assets/boss/boss.json",
      subkeys: "boss_hp_1" },
    { name: "bg_jpg", type: "image", url: "assets/bg.jpg" },
  ] });
  assert.deepEqual(resolveSource(res, "m_lock_bg"),
    { kind: "sheet", sheet: "main_json", url: "assets/main/main.json?v=1", frame: "m_lock_bg" });
  assert.deepEqual(resolveSource(res, "boss_json.boss_hp_1"),
    { kind: "sheet", sheet: "boss_json", url: "assets/boss/boss.json", frame: "boss_hp_1" });
  assert.equal(resolveSource(res, "bg_jpg").kind, "image");
  assert.equal(resolveSource(res, "m_yaogan_bg"), null);
  assert.equal(resolveSource(res, ""), null);
  assert.throws(() => parseResIndex({}), /resources/);
});
