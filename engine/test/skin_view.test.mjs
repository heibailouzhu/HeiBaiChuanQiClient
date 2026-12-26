// 皮肤渲染层测试: 合成 EXML 镜像 MainBottomSkin 真实形状
// (嵌套 Group/内联按钮皮肤/状态后缀/空 source/skinName 引用),
// 真实皮肤核对走 tools/check_skin_view.mjs 本地跑 (本体不入仓)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import {
  buildDrawList, fitScale, scaleRect, summarizeDrawList,
} from "../src/skin_view.mjs";
import { IconAtlas } from "../src/icon_atlas.mjs";

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="DemoBottomSkin" width="1920" height="1076"
        states="nStand,nWalk" xmlns:e="http://ns.egret.com/eui"
        xmlns:w="http://ns.egret.com/wing" xmlns:app="app.*">
  <w:Config id="cfg1"/>
  <e:Group id="outer" x="100" y="50" width="400" height="300">
    <e:Group id="inner" x="10" y="20" width="200" height="100">
      <e:Image id="bg" source="m_bg" x="5" y="6"/>
      <e:Image id="gone" source="no_such_frame" x="0" y="0" width="10" height="10"/>
      <e:Image id="runtime" source="" x="0" y="30" width="60" height="60"/>
      <e:Label id="name" text="{data.playerName}" x="40" y="15"
               size="20" textColor="0xe5ddcf" stroke="2"/>
    </e:Group>
    <e:Image id="stateImg" x="0" y="200" width="30" height="30"
             source="m_stand" source.nWalk="m_walk"
             visible.nStand="false"/>
  </e:Group>
  <e:Button id="recharge" label="" x="301" y="3" width="78" height="37">
    <e:skinName>
      <e:Skin states="up,down,disabled">
        <e:Image horizontalCenter="0" verticalCenter="0"
                 scaleX.down="0.95" source="btn_up"
                 source.down="btn_down"/>
        <e:Label id="labelDisplay" size="16" textColor="0xcdb988"/>
      </e:Skin>
    </e:skinName>
  </e:Button>
  <app:MainButton3 id="bagButton" configid="2" skinName="MainBtn3Skin"
                   x="1073" y="20"/>
  <e:ProgressBar id="hpBar" skinName="bloodBarSkin2" x="75" y="43" value="50"/>
  <e:List id="buffList" x="89" y="117" itemRendererSkinName="ImageBaseSkin">
    <e:layout><e:HorizontalLayout gap="1"/></e:layout>
  </e:List>
</e:Skin>`;

const RES = parseResIndex({ resources: [
  { name: "main_json", type: "sheet", url: "assets/main/main.json?v=1",
    subkeys: "m_bg,m_stand,m_walk,btn_up,btn_down" },
] });
const byId = (list, id) => list.items.find((i) => i.id === id);

test("嵌套 Group 偏移累加与路径/深度", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  assert.deepEqual(list.design, { width: 1920, height: 1076 });
  const bg = byId(list, "bg");
  assert.deepEqual([bg.rect.x, bg.rect.y], [115, 76]);
  assert.equal(bg.path, "Group#outer/Group#inner/Image#bg");
  assert.equal(bg.depth, 2);
  assert.equal(byId(list, "cfg1").renderable, false);
});

test("visible/source 状态后缀: 默认首状态, 显式状态覆盖", () => {
  const skin = parseExmlSkin(SKIN);
  const stand = buildDrawList(skin, { resIndex: RES });
  assert.equal(stand.state, "nStand");
  assert.equal(byId(stand, "stateImg").visible, false);
  assert.equal(byId(stand, "stateImg").effectiveVisible, false);
  assert.equal(byId(stand, "stateImg").image.source, "m_stand");
  const walk = buildDrawList(skin, { resIndex: RES, state: "nWalk" });
  assert.equal(byId(walk, "stateImg").visible, true);
  assert.equal(byId(walk, "stateImg").image.source, "m_walk");
});

test("source 解析: 命中图集/缺失标 missing/空串占位/无索引未核对", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  assert.deepEqual(byId(list, "bg").image.resolved,
    { kind: "sheet", sheet: "main_json", url: "assets/main/main.json?v=1", frame: "m_bg" });
  assert.equal(byId(list, "bg").image.missing, false);
  assert.equal(byId(list, "gone").image.missing, true);
  assert.equal(byId(list, "gone").image.resolved, null);
  assert.equal(byId(list, "runtime").image.sourceEmpty, true);
  assert.equal(byId(list, "runtime").image.missing, false);
  const unchecked = buildDrawList(parseExmlSkin(SKIN));
  assert.equal(byId(unchecked, "bg").image.missing, null);
});

test("未知尺寸标 sizeKnown=false, intrinsic 补帧尺寸", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, { resIndex: RES });
  assert.equal(byId(list, "bg").sizeKnown, false);
  assert.deepEqual([byId(list, "bg").rect.width, byId(list, "bg").rect.height], [0, 0]);
  const withFrames = buildDrawList(skin, {
    resIndex: RES,
    intrinsicFor: (node, resolved) =>
      resolved?.frame === "m_bg" ? { width: 313, height: 66 } : null,
  });
  assert.equal(byId(withFrames, "bg").sizeKnown, true);
  assert.deepEqual(
    [byId(withFrames, "bg").rect.width, byId(withFrames, "bg").rect.height],
    [313, 66]);
});

test("Label 透出与绑定表达式原样标记不求值", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  const name = byId(list, "name");
  assert.equal(name.label.text, "{data.playerName}");
  assert.equal(name.label.size, 20);
  assert.equal(name.label.textColor, "0xe5ddcf");
  assert.equal(name.label.stroke, 2);
  assert.deepEqual(name.bindings, [{ attr: "text", expr: "{data.playerName}" }]);
});

test("Button 内联皮肤: up/down/disabled 状态 source 与子节点展开", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  const btn = byId(list, "recharge");
  assert.equal(btn.button.skinName, null);
  assert.deepEqual(btn.button.inline.states, ["up", "down", "disabled"]);
  assert.equal(btn.button.inline.byState.up.source, "btn_up");
  assert.equal(btn.button.inline.byState.down.source, "btn_down");
  assert.equal(btn.button.inline.byState.disabled.source, "btn_up");
  assert.equal(btn.button.inline.byState.down.resolved.frame, "btn_down");
  // 内联 Image 展开进清单, 以按钮矩形为父居中 (尺寸未知时居中点即按钮中心)
  const inner = list.items.find((i) => i.path.includes("skinName") && i.tag === "Image");
  assert.equal(inner.image.source, "btn_up");
  assert.deepEqual([inner.rect.x, inner.rect.y], [301 + 39, 3 + 18.5]);
  assert.equal(inner.transform.scaleX, null); // up 状态不吃 scaleX.down
});

test("skinName 引用与容器透出不猜数据绑定", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  assert.equal(byId(list, "bagButton").button.skinName, "MainBtn3Skin");
  assert.equal(byId(list, "bagButton").button.inline, null);
  assert.equal(byId(list, "hpBar").button.skinName, "bloodBarSkin2");
  assert.equal(byId(list, "hpBar").attrs.value, "50");
  const buff = byId(list, "buffList");
  assert.equal(buff.attrs.itemRendererSkinName, "ImageBaseSkin");
  const layout = list.items.find((i) => i.tag === "HorizontalLayout");
  assert.equal(layout.renderable, false);
  assert.equal(layout.attrs.gap, "1");
});

test("Group 自动测量: 无宽靠子内容测宽并 horizontalCenter 居中", () => {
  const skin = parseExmlSkin(`<e:Skin width="1920" height="1076"
      xmlns:e="http://ns.egret.com/eui">
    <e:Group id="bottom" horizontalCenter="0" bottom="0" height="252">
      <e:Image source="m_bg" x="0" y="0"/>
      <e:Image source="m_bg" x="1000" y="10" width="200" height="50"/>
      <e:Label id="tip" text="hi" x="500" y="0"/>
    </e:Group>
    <e:Group id="empty" x="0" y="0"/>
  </e:Skin>`);
  const list = buildDrawList(skin, {
    resIndex: RES,
    intrinsicFor: (node, resolved) =>
      resolved?.frame === "m_bg" ? { width: 800, height: 252 } : null,
  });
  const bottom = byId(list, "bottom");
  assert.equal(bottom.rect.width, 1200); // max(0+800, 1000+200), Label 不估
  assert.deepEqual(bottom.measured, { width: true, height: false });
  assert.equal(bottom.rect.x, (1920 - 1200) / 2);
  assert.equal(bottom.rect.y, 1076 - 252);
  assert.equal(bottom.sizeKnown, true);
  assert.equal(byId(list, "empty").sizeKnown, false);
  assert.equal(byId(list, "tip").sizeKnown, false);
});

// 引用皮肤合成件: 镜像 MainBtn3Skin (47x47, iconDisplay 居中,
// redImage visible=false) 与血条皮肤 (嵌套再引用一层)
const REF_SKINS = {
  MainBtn3Skin: `<e:Skin class="MainBtn3Skin" states="up,down,disabled"
      width="47" height="47" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="iconDisplay" source="m_bg" width="40" height="40"
             horizontalCenter="0" verticalCenter="0"
             x.down="0" scaleX.down="0.95"/>
    <e:Image id="redImage" source="m_bg" width="20" height="20"
             horizontalCenter="14.5" verticalCenter="-19.5" visible="false"/>
  </e:Skin>`,
  bloodBarSkin2: `<e:Skin class="bloodBarSkin2" width="200" height="20"
      xmlns:e="http://ns.egret.com/eui">
    <e:Image id="barBg" source="m_bg" width="100%" height="100%"/>
    <e:Button id="innerBtn" skinName="MainBtn3Skin" x="150" y="0"/>
  </e:Skin>`,
  LoopSkin: `<e:Skin class="LoopSkin" width="10" height="10"
      xmlns:e="http://ns.egret.com/eui">
    <e:Button id="again" skinName="LoopSkin" x="0" y="0"/>
  </e:Skin>`,
};
const skinFor = (name) => REF_SKINS[name]
  ? parseExmlSkin(REF_SKINS[name]) : null;

test("skinName 引用展开: 宿主取设计尺寸, 子节点以宿主矩形为父", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES, skinFor });
  const bag = byId(list, "bagButton");
  assert.deepEqual(bag.skinRef,
    { className: "MainBtn3Skin", status: "expanded",
      design: { width: 47, height: 47 } });
  assert.equal(bag.sizeKnown, true);
  assert.deepEqual([bag.rect.width, bag.rect.height], [47, 47]);
  const icon = list.items.find((i) => i.path ===
    "MainButton3#bagButton@MainBtn3Skin/Image#iconDisplay");
  assert.deepEqual([icon.rect.x, icon.rect.y], [1073 + 3.5, 20 + 3.5]);
  assert.equal(icon.transform.scaleX, null); // up 状态不吃 scaleX.down
  const red = list.items.find((i) => i.id === "redImage"
    && i.path.includes("bagButton"));
  assert.equal(red.effectiveVisible, false);
  // 嵌套引用: hpBar -> bloodBarSkin2 -> MainBtn3Skin
  const hp = byId(list, "hpBar");
  assert.deepEqual([hp.rect.width, hp.rect.height], [200, 20]);
  const innerIcon = list.items.find((i) => i.path ===
    "ProgressBar#hpBar@bloodBarSkin2/Button#innerBtn@MainBtn3Skin/Image#iconDisplay");
  assert.deepEqual([innerIcon.rect.x, innerIcon.rect.y],
    [75 + 150 + 3.5, 43 + 3.5]);
  const s = summarizeDrawList(list);
  assert.equal(s.skinExpanded, 3); // bag + hp + innerBtn
  assert.equal(s.skinMissing, 0);
  // itemRendererSkinName 模板不展开
  assert.equal(byId(list, "buffList").skinRef, undefined);
});

test("skinName 引用: 无 skinFor 未解析/查不到缺失/成环不展开", () => {
  const noResolver = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  assert.equal(byId(noResolver, "bagButton").skinRef.status, "unresolved");
  assert.equal(byId(noResolver, "bagButton").sizeKnown, false);
  assert.equal(summarizeDrawList(noResolver).skinUnresolved, 2);

  const missing = buildDrawList(parseExmlSkin(SKIN),
    { resIndex: RES, skinFor: () => null });
  assert.equal(byId(missing, "bagButton").skinRef.status, "missing");
  assert.equal(summarizeDrawList(missing).skinMissing, 2);

  const loopSkin = parseExmlSkin(`<e:Skin width="100" height="100"
      xmlns:e="http://ns.egret.com/eui">
    <e:Button id="host" skinName="LoopSkin" x="0" y="0"/>
  </e:Skin>`);
  const loop = buildDrawList(loopSkin, { skinFor });
  assert.equal(byId(loop, "host").skinRef.status, "expanded");
  assert.equal(byId(loop, "again").skinRef.status, "cycle");
  assert.equal(summarizeDrawList(loop).skinCycle, 1);
});

test("fitScale/scaleRect 等比缩放居中换算", () => {
  const fit = fitScale({ width: 1920, height: 1076 },
    { width: 960, height: 1076 });
  assert.equal(fit.scale, 0.5);
  assert.deepEqual([fit.width, fit.height, fit.offsetX, fit.offsetY],
    [960, 538, 0, 269]);
  assert.deepEqual(scaleRect({ x: 100, y: 50, width: 200, height: 100 }, fit),
    { x: 50, y: 294, width: 100, height: 50 });
  assert.equal(fitScale({ width: 0, height: 0 }, { width: 10, height: 10 }).scale, 0);
});

test("summarizeDrawList 统计口径", () => {
  const list = buildDrawList(parseExmlSkin(SKIN), { resIndex: RES });
  const s = summarizeDrawList(list);
  assert.equal(s.nodes, list.items.length);
  assert.equal(s.images, 5); // bg/gone/runtime/stateImg + 内联按钮图
  assert.equal(s.sourceHit, 3);
  assert.equal(s.sourceMissing, 1);
  assert.equal(s.sourceEmpty, 1);
  assert.equal(s.bindings, 1);
  assert.equal(s.buttons, 1);
  assert.equal(s.inlineButtons, 1);
  assert.equal(s.skinRefs, 2); // MainBtn3Skin + bloodBarSkin2
  assert.ok(s.sizeUnknown > 0);
  assert.ok(s.invisible >= 1);
});

test("IconAtlas.cssLayerRect 矩形分轴折算, cssLayer 等价方格", () => {
  const atlas = new IconAtlas(
    { file: "main.png", frames: { btn_up: { x: 10, y: 20, w: 70, h: 30, offX: 4, offY: 3, sourceW: 78, sourceH: 37 } } },
    { imageUrl: "http://x/main.png", imageSize: { w: 1024, h: 512 } });
  const rect = atlas.cssLayerRect("btn_up", 156, 74); // 2 倍
  assert.equal(rect.size, "2048px 1024px");
  assert.equal(rect.position, "-12px -34px");
  assert.deepEqual(atlas.cssLayer("btn_up", 78), atlas.cssLayerRect("btn_up", 78, 78));
  assert.equal(atlas.cssLayerRect("nope", 10, 10), null);
  assert.equal(atlas.cssLayerRect("btn_up", 0, 10), null);
});

// ---- 容器排布 (镜像 MainBottom 底部按钮组等真实形状) ----
const layoutSkin = (inner, w = 800, h = 600) => parseExmlSkin(
  `<e:Skin width="${w}" height="${h}" xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">${inner}</e:Skin>`);

test("HorizontalLayout: 按钮组按 gap 排布, 容器自动测量, x 属性被覆盖", () => {
  const list = buildDrawList(layoutSkin(`
    <e:Group id="btnGrp" x="25" y="84">
      <app:MainButton3 id="b1" skinName="MainBtn3Skin" x="999"/>
      <app:MainButton3 id="b2" skinName="MainBtn3Skin"/>
      <app:MainButton3 id="b3" skinName="MainBtn3Skin"/>
      <e:layout><e:HorizontalLayout gap="6"/></e:layout>
    </e:Group>`), { resIndex: RES, skinFor });
  const grp = byId(list, "btnGrp");
  assert.equal(grp.layout.type, "HorizontalLayout");
  assert.equal(grp.layout.placed, 3);
  assert.deepEqual([grp.rect.width, grp.rect.height], [47 * 3 + 12, 47]);
  assert.deepEqual(grp.measured, { width: true, height: true });
  assert.deepEqual(["b1", "b2", "b3"].map((id) => byId(list, id).rect.x),
    [25, 25 + 53, 25 + 106]);
  assert.ok(["b1", "b2", "b3"].every((id) => byId(list, id).layoutPlaced));
  const s = summarizeDrawList(list);
  assert.equal(s.layoutContainers, 1);
  assert.equal(s.layoutPlaced, 3);
});

test("VerticalLayout: padding+gap+horizontalAlign center/middle 交叉轴", () => {
  const list = buildDrawList(layoutSkin(`
    <e:Group id="col" x="0" y="0" width="200" height="300">
      <e:Image id="a" source="m_bg" width="50" height="40"/>
      <e:Image id="b" source="m_bg" width="100" height="60"/>
      <e:layout><e:VerticalLayout gap="10" paddingTop="5"
        paddingLeft="10" paddingRight="10" horizontalAlign="center"/></e:layout>
    </e:Group>
    <e:Group id="row" x="300" y="0" width="300" height="100">
      <e:Image id="c" source="m_bg" width="40" height="40"/>
      <e:Image id="d" source="m_bg" width="40" height="20"/>
      <e:layout><e:HorizontalLayout gap="0" verticalAlign="middle"/></e:layout>
    </e:Group>`), { resIndex: RES });
  assert.deepEqual([byId(list, "a").rect.x, byId(list, "a").rect.y],
    [10 + (180 - 50) / 2, 5]);
  assert.deepEqual([byId(list, "b").rect.x, byId(list, "b").rect.y],
    [10 + (180 - 100) / 2, 55]);
  assert.deepEqual([byId(list, "c").rect.y, byId(list, "d").rect.y], [30, 40]);
});

test("justify 主轴按比例拉伸, contentJustify 交叉轴拉满最大子高", () => {
  const list = buildDrawList(layoutSkin(`
    <e:Group id="j" x="0" y="0" width="220" height="50">
      <e:Image id="a" source="m_bg" width="50" height="30"/>
      <e:Image id="b" source="m_bg" width="50" height="50"/>
      <e:layout><e:HorizontalLayout gap="20" horizontalAlign="justify"
        verticalAlign="contentJustify"/></e:layout>
    </e:Group>`), { resIndex: RES });
  // 内容宽 220-gap20=200, 两子等比各 100; 高拉满 max(50,50)=50
  assert.deepEqual([byId(list, "a").rect.width, byId(list, "a").rect.height],
    [100, 50]);
  assert.deepEqual([byId(list, "b").rect.x, byId(list, "b").rect.width],
    [120, 100]);
});

test("百分比宽度 flex 分剩余, 固定宽先扣", () => {
  const list = buildDrawList(layoutSkin(`
    <e:Group id="f" x="0" y="0" width="400" height="50">
      <e:Image id="fixed" source="m_bg" width="100" height="50"/>
      <e:Image id="p1" source="m_bg" width="25%" height="50"/>
      <e:Image id="p2" source="m_bg" width="75%" height="50"/>
      <e:layout><e:HorizontalLayout gap="0"/></e:layout>
    </e:Group>`), { resIndex: RES });
  assert.deepEqual(["fixed", "p1", "p2"].map((id) => byId(list, id).rect.width),
    [100, 75, 225]);
  assert.deepEqual(["fixed", "p1", "p2"].map((id) => byId(list, id).rect.x),
    [0, 100, 175]);
});

test("TileLayout: requestedColumnCount 分行, 默认 justify 填格; columns 向", () => {
  const cells = Array.from({ length: 6 }, (_, i) =>
    `<e:Image id="c${i}" source="m_bg" width="20" height="20"/>`).join("");
  const list = buildDrawList(layoutSkin(`
    <e:Group id="tile" x="0" y="0" width="200" height="200">
      ${cells}
      <e:layout><e:TileLayout requestedColumnCount="4"
        columnWidth="24" rowHeight="24" horizontalGap="4" verticalGap="5"
        paddingLeft="1" paddingTop="10"/></e:layout>
    </e:Group>
    <e:Group id="tileCol" x="300" y="0" width="200" height="200">
      ${cells.replaceAll('id="c', 'id="d')}
      <e:layout><e:TileLayout requestedRowCount="2" orientation="columns"
        columnWidth="24" rowHeight="24" horizontalGap="4" verticalGap="5"/></e:layout>
    </e:Group>`), { resIndex: RES });
  assert.deepEqual([byId(list, "c0").rect.x, byId(list, "c0").rect.y], [1, 10]);
  assert.deepEqual([byId(list, "c3").rect.x, byId(list, "c3").rect.y],
    [1 + 3 * 28, 10]);
  assert.deepEqual([byId(list, "c4").rect.x, byId(list, "c4").rect.y],
    [1, 10 + 29]);
  assert.deepEqual([byId(list, "c0").rect.width, byId(list, "c0").rect.height],
    [24, 24]); // justify 填格, 不是 preferred 20
  // columns: 先填满一列 2 行再下一列
  assert.deepEqual([byId(list, "d1").rect.x, byId(list, "d1").rect.y],
    [300, 29]);
  assert.deepEqual([byId(list, "d2").rect.x, byId(list, "d2").rect.y],
    [328, 0]);
});

test("includeInLayout=false 不占位, visible=false 仍占位; gap 默认 6", () => {
  const list = buildDrawList(layoutSkin(`
    <e:Group id="g" x="0" y="0" width="300" height="50">
      <e:Image id="a" source="m_bg" width="40" height="40"/>
      <e:Image id="skip" source="m_bg" width="40" height="40"
               includeInLayout="false" x="200"/>
      <e:Image id="hidden" source="m_bg" width="40" height="40"
               visible="false"/>
      <e:Image id="b" source="m_bg" width="40" height="40"/>
      <e:layout><e:HorizontalLayout/></e:layout>
    </e:Group>`), { resIndex: RES });
  assert.equal(byId(list, "g").layout.gap, 6);
  assert.equal(byId(list, "g").layout.placed, 3);
  assert.equal(byId(list, "skip").layoutPlaced, false);
  assert.equal(byId(list, "skip").rect.x, 200);
  assert.deepEqual(["a", "hidden", "b"].map((id) => byId(list, id).rect.x),
    [0, 46, 92]);
});
