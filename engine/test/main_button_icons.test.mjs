// MainBottom 主按钮 iconDisplay 运行时换图测试: 合成皮肤镜像
// MainBtn3/5/7Skin 形状 (iconDisplay 默认图 + imageLabel),
// 真实 MainBottom 核对走 tools/check_skin_view.mjs 本地跑。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList, summarizeDrawList } from "../src/skin_view.mjs";
import {
  MAIN_BOTTOM_BUTTON_ICONS, applyMainBottomButtonIcons,
} from "../src/main_button_icons.mjs";

const skin = (cls, w, h, inner) => parseExmlSkin(
  `<e:Skin class="${cls}" width="${w}" height="${h}" states="up,down,disabled"`
  + ` xmlns:e="http://ns.egret.com/eui">${inner}</e:Skin>`);

// MainBtn3Skin 形状: iconDisplay + imageLabel; MainBtn5/7 形状:
// 只有 iconDisplay 且默认图不在图集 (m_btn_map/icon_haoyou)
const REF_SKINS = {
  MainBtn3Skin: skin("MainBtn3Skin", 47, 47,
    `<e:Image id="iconDisplay" horizontalCenter="0" verticalCenter="0"`
    + ` source="m_icon_juese"/>`
    + `<e:Image id="imageLabel" horizontalCenter="0" verticalCenter="20"`
    + ` source="icont_juese"/>`),
  MainBtn5Skin: skin("MainBtn5Skin", 49, 22,
    `<e:Image id="iconDisplay" horizontalCenter="0" verticalCenter="0"`
    + ` source="m_btn_map"/>`),
  MainBtn7Skin: skin("MainBtn7Skin", 72, 72,
    `<e:Image id="iconDisplay" horizontalCenter="0" verticalCenter="0"`
    + ` source="icon_haoyou"/>`),
};
const ROOT = parseExmlSkin(
  `<e:Skin class="MainBottomSkin" width="1920" height="1076"`
  + ` xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">`
  + `<app:MainButton3 id="bagButton" configid="2" skinName="MainBtn3Skin"`
  + ` x="100" y="50"/>`
  + `<app:MainButton3 id="friendsButton" configid="42"`
  + ` skinName="MainBtn5Skin" x="200" y="50"/>`
  + `<app:MainButton3 id="returnServerButton" configid="66"`
  + ` skinName="MainBtn7Skin" x="300" y="50"/>`
  + `<app:MainButton3 id="shopButton" configid="1" skinName="MainBtn3Skin"`
  + ` x="400" y="50"/>`
  + `</e:Skin>`);
const RES = parseResIndex({ resources: [
  { name: "main_json", type: "sheet", url: "assets/main/main.json",
    subkeys: "m_icon_juese,icont_juese,m_icon_beibao,icont_beibao,"
      + "btn_haoyou,icon_huidaoyuanfu,m_icon_shangcheng" },
] });
const SIZES = {
  m_icon_beibao: { width: 40, height: 38 },
  icont_beibao: { width: 30, height: 14 },
  btn_haoyou: { width: 44, height: 20 },
};
const build = (opts = {}) => buildDrawList(ROOT, {
  resIndex: RES, skinFor: (n) => REF_SKINS[n] ?? null, ...opts,
});
const iconOf = (list, hostId) => list.items.find(
  (i) => i.id === "iconDisplay" && i.path.includes(`#${hostId}@`));

test("图标表与旧 btns 数组一致: 20 项/条件 4 项/lab 6 项", () => {
  assert.equal(MAIN_BOTTOM_BUTTON_ICONS.length, 20);
  assert.deepEqual(
    MAIN_BOTTOM_BUTTON_ICONS.filter((e) => e.conditional).map((e) => e.id),
    ["CrossServerButton", "returnServerButton",
      "privateDealsButton", "tradeLineWinButton"]);
  assert.deepEqual(
    MAIN_BOTTOM_BUTTON_ICONS.filter((e) => e.lab).map((e) => e.id),
    ["roleButton", "bagButton", "setupButton", "skillButton",
      "guildButton", "composeButton"]);
  // flyButton 是 btn_feixiei, 不是 PlayFunConfig[18].icon 的 icon_feixie
  assert.equal(MAIN_BOTTOM_BUTTON_ICONS
    .find((e) => e.id === "flyButton").icon, "btn_feixiei");
});

test("换图补齐默认缺失图并按帧尺寸居中, lab 同步替换", () => {
  const list = build();
  assert.equal(summarizeDrawList(list).sourceMissing, 2);
  const stats = applyMainBottomButtonIcons(list, {
    resIndex: RES,
    intrinsicFor: (source) => SIZES[source] ?? null,
    playFunConfig: { 2: {}, 42: {}, 66: {} },
  });
  assert.equal(stats.applied, 4);
  assert.equal(stats.sourceHit, 4);
  assert.equal(stats.sourceMissing, 0);
  assert.deepEqual(stats.configMissing, ["shopButton"]);
  assert.equal(stats.hostMissing.length, 16);
  assert.equal(summarizeDrawList(list).sourceMissing, 0);

  const friends = iconOf(list, "friendsButton");
  assert.equal(friends.image.source, "btn_haoyou");
  assert.equal(friends.runtimeSource.from, "m_btn_map");
  assert.equal(friends.image.resolved.sheet, "main_json");
  // 宿主 49x22 在 (200,50), 帧 44x20 居中
  assert.deepEqual(friends.rect,
    { x: 202.5, y: 51, width: 44, height: 20 });
  assert.equal(friends.sizeKnown, true);

  const bag = iconOf(list, "bagButton");
  assert.equal(bag.image.source, "m_icon_beibao");
  const bagLab = list.items.find(
    (i) => i.id === "imageLabel" && i.path.includes("#bagButton@"));
  assert.equal(bagLab.image.source, "icont_beibao");
  assert.equal(bagLab.visible, true);
  assert.equal(stats.labApplied, 1);
  // shopButton 无 lab: imageLabel 按旧 setButtonInfo 隐藏
  const shopLab = list.items.find(
    (i) => i.id === "imageLabel" && i.path.includes("#shopButton@"));
  assert.equal(shopLab.visible, false);
  assert.equal(stats.labHidden, 1);
});

test("条件项跳过保留默认缺失, 未展开/无 resIndex 不冒充", () => {
  const list = build();
  const stats = applyMainBottomButtonIcons(list, {
    resIndex: RES, includeConditional: false,
  });
  assert.equal(stats.conditionalSkipped, 1);
  assert.equal(stats.applied, 3);
  const ret = iconOf(list, "returnServerButton");
  assert.equal(ret.image.source, "icon_haoyou");
  assert.equal(ret.image.missing, true);
  assert.equal(ret.runtimeSource, undefined);

  // 引用皮肤未展开: iconDisplay 不存在, 计数显形不硬造
  const bare = buildDrawList(ROOT, { resIndex: RES });
  const bareStats = applyMainBottomButtonIcons(bare, { resIndex: RES });
  assert.equal(bareStats.applied, 0);
  assert.deepEqual(bareStats.iconDisplayMissing.sort(),
    ["bagButton", "friendsButton", "returnServerButton", "shopButton"]);

  // 无 resIndex: 换名但 missing=null 表示未核对
  const unchecked = build();
  const unStats = applyMainBottomButtonIcons(unchecked, {});
  assert.equal(unStats.applied, 4);
  assert.equal(unStats.sourceHit, 0);
  assert.equal(iconOf(unchecked, "friendsButton").image.missing, null);
});
