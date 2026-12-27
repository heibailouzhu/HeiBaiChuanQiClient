// 皮肤渲染层测试: 合成 EXML 镜像 MainBottomSkin 真实形状
// (嵌套 Group/内联按钮皮肤/状态后缀/空 source/skinName 引用),
// 真实皮肤核对走 tools/check_skin_view.mjs 本地跑 (本体不入仓)。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import {
  buildDrawList, fitScale, scaleRect, summarizeDrawList,
  estimateTextWidth, measureLabelText, clipCssFor,
  remeasureAssignedLabels, remeasureAssignedImages,
  imageSizeFromHeader,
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
  assert.equal(bottom.rect.width, 1200); // max(0+800, 1000+200, Label 500+33)
  assert.deepEqual(bottom.measured, { width: true, height: false });
  assert.equal(bottom.rect.x, (1920 - 1200) / 2);
  assert.equal(bottom.rect.y, 1076 - 252);
  assert.equal(bottom.sizeKnown, true);
  assert.equal(byId(list, "empty").sizeKnown, false);
  assert.equal(byId(list, "tip").sizeKnown, true); // Label 文本测量定尺寸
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
    { className: "MainBtn3Skin", status: "expanded", state: "up",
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

test("skinName 引用: 宿主 currentState 切展开状态与设计尺寸", () => {
  // 镜像 UIViewFrameSkin: 状态专属 width/height 与子节点
  // 状态后缀属性 (成就主面板 dragDropUI default5)
  const frameSkin = `<e:Skin class="FrameSkin" states="default,default5"
      width.default="417" height.default="611"
      width.default5="898" height.default5="617"
      xmlns:e="http://ns.egret.com/eui">
    <e:Group width="100%" height="100%">
     <e:Label id="txt_name" width="176" size="24" x="119" y="19"
       width.default5="156" size.default5="22" top.default5="11"
       horizontalCenter.default5="0" textAlign="center"/>
    </e:Group></e:Skin>`;
  const host = (state) => `<e:Skin width="941" height="618"
      xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
    <app:UIViewFrame id="dragDropUI" x="44" y="0"
      ${state ? `currentState="${state}"` : ""}
      skinName="FrameSkin"/></e:Skin>`;
  const forFrame = (n) => n === "FrameSkin"
    ? parseExmlSkin(frameSkin) : null;
  const list = buildDrawList(parseExmlSkin(host("default5")),
    { skinFor: forFrame });
  const frame = byId(list, "dragDropUI");
  assert.equal(frame.skinRef.state, "default5");
  assert.deepEqual(frame.skinRef.design, { width: 898, height: 617 });
  // 宿主无显式尺寸取 default5 设计尺寸
  assert.deepEqual([frame.rect.width, frame.rect.height], [898, 617]);
  const name = byId(list, "txt_name");
  assert.equal(name.label.size, 22);
  assert.deepEqual([name.rect.x, name.rect.y, name.rect.width],
    [44 + (898 - 156) / 2, 11, 156]);
  // 无 currentState 回退首状态 default
  const plain = buildDrawList(parseExmlSkin(host(null)),
    { skinFor: forFrame });
  assert.equal(byId(plain, "dragDropUI").skinRef.state, "default");
  assert.deepEqual(byId(plain, "dragDropUI").skinRef.design,
    { width: 417, height: 611 });
  assert.equal(byId(plain, "txt_name").label.size, 24);
  // currentState 不在引用皮肤 states 内同样回退, 不冒充
  const bad = buildDrawList(parseExmlSkin(host("nope")),
    { skinFor: forFrame });
  assert.equal(byId(bad, "dragDropUI").skinRef.state, "default");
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

import { parseScale9Grid, scale9Slices } from "../src/skin_view.mjs";

test("scale9Grid 解析: 合法/状态后缀/格式坏标 invalid/无属性 null", () => {
  assert.deepEqual(parseScale9Grid("9,9,1,1"),
    { raw: "9,9,1,1", x: 9, y: 9, width: 1, height: 1, valid: true });
  assert.equal(parseScale9Grid(undefined), null);
  assert.equal(parseScale9Grid("9,9,1").valid, false);
  assert.equal(parseScale9Grid("a,b,c,d").valid, false);
  assert.equal(parseScale9Grid("9,9,-1,1").valid, false);
  const list = buildDrawList(parseExmlSkin(
    `<e:Skin width="400" height="200" states="up,down"
       xmlns:e="http://ns.egret.com/eui">
       <e:Image id="bg" source="m_bg" width="293" height="40"
         scale9Grid="5,5,32,32" scale9Grid.down="9,9,1,1"/>
       <e:Image id="bad" source="m_bg" width="10" height="10"
         scale9Grid="1,2"/>
     </e:Skin>`), { resIndex: RES });
  assert.equal(byId(list, "bg").image.scale9Grid.raw, "5,5,32,32");
  const down = buildDrawList(parseExmlSkin(
    `<e:Skin width="400" height="200" states="up,down"
       xmlns:e="http://ns.egret.com/eui">
       <e:Image id="bg" source="m_bg" width="293" height="40"
         scale9Grid="5,5,32,32" scale9Grid.down="9,9,1,1"/>
     </e:Skin>`), { resIndex: RES, state: "down" });
  assert.equal(byId(down, "bg").image.scale9Grid.raw, "9,9,1,1");
  const s = summarizeDrawList(list);
  assert.equal(s.scale9, 1);
  assert.equal(s.scale9Invalid, 1);
});

test("scale9Slices: 四角不缩放/边单轴/中心双轴 (无裁剪帧)", () => {
  // 源 42x42, grid 5,5,32,32 -> 边距 5/5/5/5, 目标 293x40
  const cut = scale9Slices(parseScale9Grid("5,5,32,32"),
    { w: 42, h: 42, offX: 0, offY: 0, sourceW: 42, sourceH: 42 },
    { width: 293, height: 40 });
  assert.equal(cut.fallback, false);
  assert.equal(cut.slices.length, 9);
  const at = (dx, dy) => cut.slices.find((s) => s.dx === dx && s.dy === dy);
  assert.deepEqual(at(0, 0),
    { sx: 0, sy: 0, sw: 5, sh: 5, dx: 0, dy: 0, dw: 5, dh: 5 });
  // 中心: 源 32x32 拉到 (293-10)x(40-10)
  assert.deepEqual(at(5, 5),
    { sx: 5, sy: 5, sw: 32, sh: 32, dx: 5, dy: 5, dw: 283, dh: 30 });
  // 右下角不缩放, 贴目标右下
  assert.deepEqual(at(288, 35),
    { sx: 37, sy: 37, sw: 5, sh: 5, dx: 288, dy: 35, dw: 5, dh: 5 });
  // 切片无缝覆盖目标
  const area = cut.slices.reduce((a, s) => a + s.dw * s.dh, 0);
  assert.equal(area, 293 * 40);
});

test("scale9Slices: 裁剪帧偏移折算/grid 零宽补 1/目标过小整图回退", () => {
  // 原图 100x50, 裁剪后 80x40 offset 10,5; grid 在原图坐标
  const frame = { w: 80, h: 40, offX: 10, offY: 5, sourceW: 100, sourceH: 50 };
  const cut = scale9Slices(parseScale9Grid("20,15,10,10"), frame,
    { width: 200, height: 100 });
  assert.equal(cut.fallback, false);
  // left=20-10=10, top=15-5=10, right=80-10-10=60, bottom=40-10-10=20
  // 目标裁剪区 p=200-(100-80)=180, d=100-(50-40)=90
  const center = cut.slices.find((s) => s.sx === 10 && s.sy === 10);
  assert.deepEqual([center.dx, center.dy, center.dw, center.dh],
    [20, 15, 180 - 10 - 60, 90 - 10 - 20]);
  const corner = cut.slices.find((s) => s.sx === 0 && s.sy === 0);
  assert.deepEqual([corner.dx, corner.dy, corner.dw, corner.dh],
    [10, 5, 10, 10]);
  // grid 宽 0 -> 补 1px 中心列 (旧公式)
  const zero = scale9Slices(parseScale9Grid("9,9,0,1"),
    { w: 20, h: 20, offX: 0, offY: 0, sourceW: 20, sourceH: 20 },
    { width: 100, height: 100 });
  assert.equal(zero.slices.find((s) => s.sx === 9).sw, 1);
  // 目标宽 8 < 左右边距 5+5 -> 整图拉伸回退
  const small = scale9Slices(parseScale9Grid("5,5,32,32"),
    { w: 42, h: 42, offX: 0, offY: 0, sourceW: 42, sourceH: 42 },
    { width: 8, height: 40 });
  assert.equal(small.fallback, true);
  assert.deepEqual(small.slices,
    [{ sx: 0, sy: 0, sw: 42, sh: 42, dx: 0, dy: 0, dw: 8, dh: 40 }]);
  assert.equal(scale9Slices(parseScale9Grid("1,2"),
    { w: 10, h: 10 }, { width: 10, height: 10 }), null);
});

test("IconAtlas.cssScale9Layers: 九片 CSS 背景对准源区", () => {
  const atlas = new IconAtlas(
    { file: "a.png", frames: { bg: { x: 100, y: 50, w: 42, h: 42,
      offX: 0, offY: 0, sourceW: 42, sourceH: 42 } } },
    { imageUrl: "http://x/a.png", imageSize: { w: 512, h: 512 } });
  const cut = atlas.cssScale9Layers("bg", 293, 40,
    parseScale9Grid("5,5,32,32"));
  assert.equal(cut.fallback, false);
  assert.equal(cut.layers.length, 9);
  const corner = cut.layers.find((l) => l.dx === 0 && l.dy === 0);
  // 角片 1:1: 整图 512 不缩放, position 对准帧内 (100,50)
  assert.equal(corner.size, "512px 512px");
  assert.equal(corner.position, "-100px -50px");
  const center = cut.layers.find((l) => l.dx === 5 && l.dy === 5);
  assert.deepEqual([center.dw, center.dh], [283, 30]);
  // 中心片 x 缩放 283/32, position=-(100+5)*283/32
  assert.equal(center.position.split(" ")[0],
    `${Math.round(-105 * 283 / 32 * 100) / 100}px`);
  assert.equal(atlas.cssScale9Layers("nope", 10, 10,
    parseScale9Grid("5,5,32,32")), null);
  assert.equal(atlas.cssScale9Layers("bg", 10, 10,
    parseScale9Grid("bad")), null);
});

test("Label 测量: 全角=size/半角折算/默认 size30 雅黑/行高公式", () => {
  assert.equal(estimateTextWidth("黑白传奇", { size: 20 }), 80);
  assert.equal(estimateTextWidth("Lv.84", { size: 20 }),
    20 * (0.55 * 4 + 0.3));
  const one = measureLabelText("黑白", { size: 20 });
  assert.deepEqual([one.width, one.height, one.lineCount, one.estimated],
    [40, 20, 1, true]);
  // 显式换行 + lineSpacing: 高=2*20+5
  const two = measureLabelText("黑白\n传奇", { size: 20, lineSpacing: 5 });
  assert.deepEqual([two.width, two.height, two.lineCount], [40, 45, 2]);
  // 尾随换行多一行空行 (旧 split 语义)
  assert.equal(measureLabelText("黑\n", { size: 20 }).lineCount, 2);
  // 注入真 measureText 不标 estimated
  const real = measureLabelText("abc", { size: 10,
    measureText: (t) => t.length * 7 });
  assert.deepEqual([real.width, real.estimated], [21, false]);
});

test("Label 测量: 宽度约束逐字断行/wordWrap 逐词/首字超宽占行", () => {
  // 约束 45, 每字 20 -> 每行 2 字
  const wrap = measureLabelText("黑白传奇好", { size: 20,
    widthConstraint: 45 });
  assert.deepEqual(wrap.lines.map((l) => l.text), ["黑白", "传奇", "好"]);
  assert.equal(wrap.height, 60);
  // wordWrap: 英文按词断, 余段去前导空格
  const words = measureLabelText("aa bb cc", { size: 10, wordWrap: true,
    widthConstraint: 29, measureText: (t) => t.length * 6 });
  // 行尾空格留在本行 (旧 element 同), 余段前导空格被去掉
  assert.deepEqual(words.lines.map((l) => l.text), ["aa ", "bb ", "cc"]);
  // 首词超宽退回逐字
  const long = measureLabelText("abcdef", { size: 10, wordWrap: true,
    widthConstraint: 18, measureText: (t) => t.length * 6 });
  assert.deepEqual(long.lines.map((l) => l.text), ["abc", "def"]);
  // 首字超宽也占一行不死循环
  const over = measureLabelText("黑白", { size: 20, widthConstraint: 10 });
  assert.deepEqual(over.lines.map((l) => l.text), ["黑", "白"]);
  assert.equal(over.width, 20);
  // 约束 0: 旧逻辑一行 0x0
  assert.deepEqual(measureLabelText("黑", { size: 20, widthConstraint: 0 }),
    { width: 0, height: 0, lines: [{ text: "", width: 0 }],
      lineCount: 0, estimated: true });
});

test("Label 进绘制清单: 无尺寸按文本定矩形, 绑定/空文本不冒充", () => {
  const skin = parseExmlSkin(`<e:Skin class="L" width="400" height="200"
      xmlns:e="http://ns.egret.com/eui">
    <e:Label id="title" text="黑白传奇" size="20" x="10" y="10"/>
    <e:Label id="def" text="黑" x="10" y="40"/>
    <e:Label id="bind" text="{data.name}" size="20" x="10" y="80"/>
    <e:Label id="empty" size="16" x="10" y="110"/>
    <e:Label id="boxed" text="黑白传奇黑白" size="20" width="50"
             lineSpacing="4" x="100" y="10"/>
    <e:Label id="centered" text="黑白" size="20"
             horizontalCenter="0" y="150"/>
    <e:Group id="row" x="0" y="170">
      <e:layout><e:HorizontalLayout gap="6"/></e:layout>
      <e:Label id="r1" text="黑白" size="20"/>
      <e:Label id="r2" text="传奇好" size="20"/>
    </e:Group>
  </e:Skin>`);
  const list = buildDrawList(skin);
  const title = byId(list, "title");
  assert.deepEqual([title.rect.width, title.rect.height], [80, 20]);
  assert.equal(title.sizeKnown, true);
  assert.equal(title.label.measured.estimated, true);
  // 无 size: 默认 30
  assert.deepEqual([byId(list, "def").rect.width,
    byId(list, "def").rect.height, byId(list, "def").label.size],
    [30, 30, 30]);
  assert.equal(byId(list, "def").label.fontFamily, "微软雅黑");
  // 绑定文本: 宽高未知不冒充
  assert.equal(byId(list, "bind").label.measured, null);
  assert.equal(byId(list, "bind").sizeKnown, false);
  // 空文本: 高=size 已知, 宽未知
  const empty = byId(list, "empty");
  assert.equal(empty.label.measured.width, null);
  assert.equal(empty.rect.height, 16);
  assert.equal(empty.sizeKnown, false);
  // 显式 width 作约束断行: 50 宽每行 2 字, 3 行高 3*20+2*4
  const boxed = byId(list, "boxed");
  assert.deepEqual([boxed.rect.width, boxed.rect.height], [50, 68]);
  assert.equal(boxed.label.measured.lineCount, 3);
  // horizontalCenter 按测宽居中: (400-40)/2
  assert.equal(byId(list, "centered").rect.x, 180);
  // 布局容器里 Label 按测宽横排: r2 x=40+6
  assert.equal(byId(list, "r2").rect.x, 46);
  assert.deepEqual([byId(list, "row").rect.width,
    byId(list, "row").rect.height], [106, 20]);
  const s = summarizeDrawList(list);
  assert.deepEqual([s.labels, s.labelMeasured, s.labelEstimated,
    s.labelUnknown], [8, 6, 6, 2]);
  // measureText=null 禁测退回未知
  const off = buildDrawList(skin, { measureText: null });
  assert.equal(byId(off, "title").sizeKnown, false);
  // 注入真测: 宽按注入值
  const real = buildDrawList(skin, {
    measureText: (t, style) => [...t].length * style.size });
  assert.equal(byId(real, "title").label.measured.estimated, false);
});

test("List 运行时项: 按布局排布+项皮肤展开+内容测量定尺寸", () => {
  const skin = parseExmlSkin(`<e:Skin class="L" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:List id="rows" x="10" y="20" width="200"
            itemRendererSkinName="RowSkin">
      <e:layout><e:VerticalLayout gap="2"/></e:layout>
    </e:List>
    <e:TabBar id="tabs" x="10" y="200" itemRendererSkinName="TabSkin"/>
  </e:Skin>`);
  const skins = {
    RowSkin: parseExmlSkin(`<e:Skin class="RowSkin" width="200" height="30"
        xmlns:e="http://ns.egret.com/eui">
      <e:Label id="t" text="{data.name}" size="16"/></e:Skin>`),
    TabSkin: parseExmlSkin(`<e:Skin class="TabSkin" width="45" height="50"
        xmlns:e="http://ns.egret.com/eui">
      <e:Image id="bg" width="45" height="50"/></e:Skin>`),
  };
  const list = buildDrawList(skin, {
    skinFor: (n) => skins[n] ?? null,
    listItemsFor: ({ id }) => id === "rows"
      ? [{ data: { name: "甲" } }, { data: { name: "乙" } }, {}]
      : [{}, {}],
  });
  const rows = byId(list, "rows");
  // 无显式 height: 内容高 30*3+2*2=94, 宽显式 200
  assert.deepEqual([rows.rect.width, rows.rect.height], [200, 94]);
  assert.equal(rows.sizeKnown, true);
  assert.deepEqual([rows.list.itemCount, rows.list.contentWidth,
    rows.list.contentHeight, rows.list.virtual], [3, 200, 94, true]);
  const items = list.items.filter((i) => i.tag === "ItemRenderer"
    && i.path.startsWith("List#rows"));
  assert.deepEqual(items.map((i) => [i.rect.x, i.rect.y,
    i.rect.width, i.rect.height]),
    [[10, 20, 200, 30], [10, 52, 200, 30], [10, 84, 200, 30]]);
  assert.equal(items[0].data.name, "甲");
  assert.equal(items[0].skinRef.status, "expanded");
  // 项皮肤子节点展开且路径带 item[i]@类名
  const label = list.items.find((i) =>
    i.path === "List#rows/item[1]@RowSkin/Label#t");
  assert.deepEqual([label.rect.x, label.rect.y], [10, 52]);
  // TabBar 无 layout: 旧默认 HorizontalLayout gap0 justify,
  // 无显式尺寸按内容 90x50, 且非虚拟布局
  const tabs = byId(list, "tabs");
  assert.deepEqual([tabs.rect.width, tabs.rect.height], [90, 50]);
  assert.equal(tabs.layout.defaulted, true);
  assert.equal(tabs.layout.type, "HorizontalLayout");
  assert.equal(tabs.list.virtual, false);
  const s = summarizeDrawList(list);
  assert.deepEqual([s.lists, s.listItems, s.listsNoData], [2, 5, 0]);
  // 无回调: 不展开, itemCount=null 显形, 尺寸未知不冒充
  const bare = buildDrawList(skin, { skinFor: (n) => skins[n] ?? null });
  assert.equal(byId(bare, "rows").list.itemCount, null);
  assert.equal(bare.items.some((i) => i.tag === "ItemRenderer"), false);
  assert.equal(summarizeDrawList(bare).listsNoData, 2);
});

test("List 项无皮肤/皮肤缺失: 标记显形, 项显式尺寸仍排布", () => {
  const skin = parseExmlSkin(`<e:Skin class="L" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:List id="a" x="0" y="0" width="100" height="100">
      <e:layout><e:HorizontalLayout gap="5"/></e:layout>
    </e:List>
    <e:List id="b" x="0" y="120" width="100" height="100"
            itemRendererSkinName="NoSuchSkin">
      <e:layout><e:VerticalLayout gap="0"/></e:layout>
    </e:List>
  </e:Skin>`);
  const list = buildDrawList(skin, {
    skinFor: () => null,
    listItemsFor: ({ id }) => id === "a"
      ? [{ width: 30, height: 10 }, { width: 20, height: 10 }]
      : [{ height: 25 }],
  });
  const a = list.items.filter((i) => i.path.startsWith("List#a/item"));
  assert.deepEqual(a.map((i) => [i.rect.x, i.rect.width]),
    [[0, 30], [35, 20]]);
  assert.equal(a[0].skinRef, null); // 无 itemRendererSkinName
  const b = list.items.find((i) => i.path.startsWith("List#b/item"));
  assert.equal(b.skinRef.status, "missing");
  assert.equal(b.rect.height, 25);
  assert.equal(b.sizeKnown, false); // 宽未知 (皮肤缺失无设计尺寸)
});

test("Scroller: viewport 裁剪+滚动偏移+策略默认 auto", () => {
  const skin = parseExmlSkin(`<e:Skin class="S" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:Scroller id="sc" x="50" y="40" width="200" height="100"
                scrollPolicyH="off">
      <e:List id="rows" width="200" height="300"
              itemRendererSkinName="RowSkin">
        <e:layout><e:VerticalLayout gap="0"/></e:layout>
      </e:List>
    </e:Scroller>
  </e:Skin>`);
  const row = parseExmlSkin(`<e:Skin class="RowSkin" width="200"
      height="30" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="bg" width="200" height="30"/></e:Skin>`);
  const list = buildDrawList(skin, {
    skinFor: () => row,
    listItemsFor: () => [{}, {}, {}, {}, {}],
    scrollFor: ({ id }) => id === "sc" ? { scrollV: 45 } : null,
  });
  const sc = byId(list, "sc");
  assert.deepEqual([sc.scroller.scrollPolicyH, sc.scroller.scrollPolicyV,
    sc.scroller.viewportId, sc.scroller.scrollV],
    ["off", "auto", "rows", 45]);
  assert.equal(sc.clip, null);
  const rows = byId(list, "rows");
  // viewport 矩形强制=Scroller 矩形 (作者 height=300 被覆盖)
  // 再整体上移滚动偏移 45, clip=Scroller 矩形
  assert.deepEqual([rows.rect.x, rows.rect.y,
    rows.rect.width, rows.rect.height], [50, -5, 200, 100]);
  assert.deepEqual(rows.clip, { x: 50, y: 40, width: 200, height: 100 });
  const item2 = list.items.find((i) => i.path === "Scroller#sc/List#rows/item[2]");
  assert.equal(item2.rect.y, 55);
  assert.deepEqual(item2.clip, rows.clip);
  const s = summarizeDrawList(list);
  assert.equal(s.scrollers, 1);
  assert.ok(s.clipped >= 6); // List+5 项 (项子节点另计)
});

test("clipCssFor: Scroller clip 换 CSS inset, 完全裁掉跳过", () => {
  const item = (rect, clip) => ({ rect, clip });
  // 无 clip / clip 完整覆盖: 不裁剪
  assert.equal(clipCssFor(item({x:0,y:0,width:10,height:10}, null)), null);
  assert.equal(clipCssFor(item({x:10,y:10,width:10,height:10},
    {x:0,y:0,width:100,height:100})), null);
  // 部分交集: 四边 inset (上 右 下 左)
  const c = clipCssFor(item({x:40,y:30,width:100,height:80},
    {x:50,y:40,width:60,height:50}));
  assert.equal(c.fullyClipped, false);
  assert.deepEqual(c.inset, { top: 10, right: 30, bottom: 20, left: 10 });
  assert.equal(c.css, "inset(10px 30px 20px 10px)");
  // 完全在 viewport 外 (含贴边零交集): fullyClipped
  assert.equal(clipCssFor(item({x:0,y:0,width:50,height:50},
    {x:50,y:0,width:100,height:100})).fullyClipped, true);
  assert.equal(clipCssFor(item({x:0,y:200,width:50,height:50},
    {x:0,y:0,width:100,height:100})).fullyClipped, true);
  // 尺寸未知不裁剪不崩
  assert.equal(clipCssFor(item({x:0,y:0,width:0,height:10},
    {x:50,y:0,width:10,height:10})), null);
  assert.equal(clipCssFor(null), null);
});

test("clip 统计: summarize 分部分裁剪与完全裁掉", () => {
  const skin = parseExmlSkin(`<e:Skin class="S" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:Scroller id="sc" x="50" y="40" width="200" height="100">
      <e:Group id="vp" width="200" height="300">
        <e:Image id="in" x="0" y="0" width="50" height="50"/>
        <e:Image id="half" x="0" y="80" width="50" height="50"/>
        <e:Image id="out" x="0" y="200" width="50" height="50"/>
      </e:Group>
    </e:Scroller>
  </e:Skin>`);
  const list = buildDrawList(skin, {});
  const s = summarizeDrawList(list);
  assert.ok(s.clipped >= 4); // viewport+3 图
  assert.ok(s.clippedPartial >= 1); // half (及 viewport 本身)
  assert.ok(s.clippedFully >= 1); // out
  const half = list.items.find((i) => i.id === "half");
  assert.equal(clipCssFor(half).css, "inset(0px 0px 30px 0px)");
  const out = list.items.find((i) => i.id === "out");
  assert.equal(clipCssFor(out).fullyClipped, true);
  const inside = list.items.find((i) => i.id === "in");
  assert.equal(clipCssFor(inside), null);
});

test("赋值后 Label 重测: 空占位自动宽按新文本定尺寸", () => {
  const skin = parseExmlSkin(`<e:Skin class="S" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:Label id="auto" x="10" y="20" size="20"/>
    <e:Label id="rightAnchored" right="30" y="60" size="20"/>
    <e:Label id="centered" horizontalCenter="0" y="100" size="20"/>
    <e:Label id="boxed" x="10" y="140" width="50" height="24"
             size="20" text="旧"/>
    <e:Label id="plain" x="10" y="180" size="20" text="静态"/>
  </e:Skin>`);
  const list = buildDrawList(skin, {});
  const assign = (id, text) => {
    const it = byId(list, id);
    it.label = { ...it.label, text };
    it.runtimeData = { text };
    return it;
  };
  const auto = assign("auto", "成就标题");
  assert.equal(auto.rect.width, 0); // 空占位宽未知
  const right = assign("rightAnchored", "成就");
  const centered = assign("centered", "成就");
  const boxed = assign("boxed", "很长的成就标题文本");
  const stats = remeasureAssignedLabels(list, {});
  assert.deepEqual(stats, { assigned: 4, remeasured: 4,
    resized: 3, layoutSkipped: 0, explicitKept: 1 });
  // 全角 4 字 x size20 = 80, 高 20
  assert.deepEqual([auto.rect.x, auto.rect.width, auto.rect.height],
    [10, 80, 20]);
  assert.equal(auto.sizeKnown, true);
  assert.equal(auto.label.measured.assigned, true);
  // right 锚定: 右缘保持 400-30=370
  assert.equal(right.rect.x + right.rect.width, 370);
  assert.equal(right.rect.width, 40);
  // horizontalCenter: 中心保持 200
  assert.equal(centered.rect.x + centered.rect.width / 2, 200);
  // 显式宽高不动, 只更新 measured
  assert.deepEqual([boxed.rect.width, boxed.rect.height], [50, 24]);
  assert.ok(boxed.label.measured.lineCount > 1); // 按显式宽折行
  // 未赋值静态 Label 不碰
  assert.equal(byId(list, "plain").label.measured.assigned, undefined);
});

test("赋值后 Label 重测: 布局排布项只更新 measured 不改矩形", () => {
  const skin = parseExmlSkin(`<e:Skin class="S" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:Group id="row" x="0" y="0" width="200" height="40">
      <e:layout><e:HorizontalLayout gap="4"/></e:layout>
      <e:Label id="a" size="20"/>
      <e:Label id="b" size="20" text="乙"/>
    </e:Group>
  </e:Skin>`);
  const list = buildDrawList(skin, {});
  const a = byId(list, "a");
  assert.equal(a.layoutPlaced, true);
  const before = { ...a.rect };
  a.label = { ...a.label, text: "成就标题" };
  a.runtimeData = { text: "成就标题" };
  const stats = remeasureAssignedLabels(list, {});
  assert.equal(stats.layoutSkipped, 1);
  assert.equal(stats.resized, 0);
  assert.deepEqual(a.rect, before);
  assert.equal(a.label.measured.width, 80);
});

test("独立图片头解析: PNG/GIF/JPEG 自然尺寸, 坏头 null", () => {
  const png = new Uint8Array(24);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const dv = new DataView(png.buffer);
  dv.setUint32(16, 912); dv.setUint32(20, 646);
  assert.deepEqual(imageSizeFromHeader(png),
    { width: 912, height: 646 });
  const gif = new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61,
    60, 0, 40, 0]);
  assert.deepEqual(imageSizeFromHeader(gif), { width: 60, height: 40 });
  // JPEG: SOI + APP0 段 + SOF0 (高 200 宽 300)
  const jpg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 2,
    0xff, 0xc0, 0, 17, 8, 0, 200, 1, 44, 3]);
  assert.deepEqual(imageSizeFromHeader(jpg),
    { width: 300, height: 200 });
  assert.equal(imageSizeFromHeader(new Uint8Array([1, 2, 3])), null);
  assert.equal(imageSizeFromHeader(null), null);
  const zeroPng = new Uint8Array(png); zeroPng.fill(0, 16);
  assert.equal(imageSizeFromHeader(zeroPng), null);
});

test("赋值后 Image 重测: 空 source 占位按新图定尺寸居中", () => {
  const skin = parseExmlSkin(`<e:Skin class="S" width="400" height="300"
      xmlns:e="http://ns.egret.com/eui">
    <e:Group id="slot" x="100" y="50" width="60" height="60">
      <e:Image id="icon" horizontalCenter="0" verticalCenter="0"
               source=""/>
      <e:Image id="boxed" x="0" y="0" width="60" height="60"
               source=""/>
      <e:Image id="rightAnchored" right="0" y="0" source=""/>
      <e:Image id="unknown" x="0" y="0" source=""/>
      <e:Image id="plain" x="0" y="0" source="static"/>
    </e:Group>
  </e:Skin>`);
  const list = buildDrawList(skin, {});
  const assign = (id, source) => {
    const it = byId(list, id);
    it.image = { source, resolved: { kind: "sheet" },
      missing: false, sourceEmpty: source === "" };
    it.runtimeData = { source };
    return it;
  };
  const icon = assign("icon", "10039");
  assert.deepEqual([icon.rect.width, icon.rect.height], [0, 0]);
  const boxed = assign("boxed", "10039");
  const right = assign("rightAnchored", "10039");
  assign("unknown", "missing_frame");
  const stats = remeasureAssignedImages(list, {
    intrinsicFor: (source) => source === "10039"
      ? { width: 60, height: 60 } : null,
  });
  assert.deepEqual(stats, { assigned: 4, resized: 2,
    layoutSkipped: 0, explicitKept: 1, unknown: 1 });
  // 居中: 中心保持 slot 中心 (130,80)
  assert.deepEqual([icon.rect.x, icon.rect.y,
    icon.rect.width, icon.rect.height], [100, 50, 60, 60]);
  assert.equal(icon.sizeKnown, true);
  // right 锚定: 右缘保持 160
  assert.equal(right.rect.x + right.rect.width, 160);
  // 显式尺寸不动; 未赋值不碰; intrinsic 未知不改
  assert.deepEqual([boxed.rect.width, boxed.rect.height], [60, 60]);
  assert.equal(byId(list, "plain").runtimeData, undefined);
  assert.deepEqual([byId(list, "unknown").rect.width], [0]);
  // 赋值清图: 尺寸归 0 且中心保持
  icon.image = { source: "", resolved: null, missing: false,
    sourceEmpty: true };
  icon.runtimeData = { source: "" };
  const cleared = remeasureAssignedImages(list, {});
  assert.equal(cleared.resized, 1);
  assert.deepEqual([icon.rect.x + icon.rect.width / 2,
    icon.rect.width], [130, 0]);
});

test("List 项皮肤无设计尺寸: 按子内容 intrinsic 测量 (Btn3 形)", () => {
  const skin = parseExmlSkin(`<e:Skin class="B" width="582"
      height="570" xmlns:e="http://ns.egret.com/eui">
    <e:TabBar id="tab" horizontalCenter="-137" y="403"
        itemRendererSkinName="Btn3Skin">
      <e:layout><e:HorizontalLayout gap="5"/></e:layout>
    </e:TabBar>
  </e:Skin>`);
  const btn3 = parseExmlSkin(`<e:Skin class="Btn3Skin"
      currentState="up" states="up,down,disabled"
      xmlns:e="http://ns.egret.com/eui">
    <e:Image source="bagbtn_1"/>
    <e:Label id="labelDisplay" size="20" horizontalCenter="0"
        verticalCenter="0" text="{data}"/>
    <e:Image visible.up="false" source="bagbtn_2"/>
  </e:Skin>`);
  const list = buildDrawList(skin, {
    skinFor: () => btn3,
    listItemsFor: () => [{}, {}, {}],
    intrinsicFor: (node, resolved) =>
      node.attrs.source?.startsWith("bagbtn")
        ? { width: 85, height: 36 } : null,
  });
  const tab = byId(list, "tab");
  assert.deepEqual([tab.rect.width, tab.rect.height], [265, 36]);
  const items = list.items.filter((i) => i.tag === "ItemRenderer");
  assert.deepEqual(items.map((i) => [i.rect.x, i.rect.width]),
    [[21.5, 85], [111.5, 85], [201.5, 85]]);
});
