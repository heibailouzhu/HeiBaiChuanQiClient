// skinName 引用皮肤加载层测试: 合成 EXML 镜像 MainBottom 形状
// (嵌套引用/状态后缀/itemRenderer 不预加载/缺失/成环/class 不符),
// 真实 615 皮肤索引与闭包走 tools/make_skin_index.mjs 本地核对。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList, summarizeDrawList } from "../src/skin_view.mjs";
import {
  parseSkinIndex, skinRefsOf, loadSkinClosure,
} from "../src/skin_loader.mjs";

const skin = (cls, inner, w = 100, h = 50) => parseExmlSkin(
  `<e:Skin class="${cls}" width="${w}" height="${h}"`
  + ` xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">`
  + `${inner}</e:Skin>`);
const text = (cls, inner, w = 100, h = 50) =>
  `<e:Skin class="${cls}" width="${w}" height="${h}"`
  + ` xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">`
  + `${inner}</e:Skin>`;

const ROOT = skin("RootSkin",
  `<app:MainButton3 id="bag" skinName="BtnSkin" x="10" y="5"/>`
  + `<e:ProgressBar id="hp" skinName="BarSkin" skinName.down="BarDownSkin"/>`
  + `<e:List id="buff" itemRendererSkinName="ItemSkin"/>`
  + `<e:Button id="gone" skinName="NoSuchSkin"/>`);

test("parseSkinIndex 接受 skins 包裹与裸表, 拒绝坏路径", () => {
  assert.equal(parseSkinIndex({ skins: { A: "resource/a.exml" } })
    .get("A"), "resource/a.exml");
  assert.equal(parseSkinIndex({ B: "b.exml" }).get("B"), "b.exml");
  assert.throws(() => parseSkinIndex({ A: "../a.exml" }), /路径非法/);
  assert.throws(() => parseSkinIndex({ A: "/a.exml" }), /路径非法/);
  assert.throws(() => parseSkinIndex({ A: "a.json" }), /路径非法/);
  assert.throws(() => parseSkinIndex(null), /缺 skins/);
});

test("skinRefsOf 只收 skinName 含状态变体, 不收 itemRenderer", () => {
  assert.deepEqual(skinRefsOf(ROOT),
    ["BtnSkin", "BarSkin", "BarDownSkin", "NoSuchSkin"]);
});

test("loadSkinClosure 传递闭包+缺失+失败+成环去重", async () => {
  const files = {
    "s/Btn.exml": text("BtnSkin",
      `<e:Image id="icon" source="icon_bag"/>`
      + `<e:Button skinName="NestedSkin"/>`, 80, 80),
    "s/Nested.exml": text("NestedSkin",
      `<e:Button skinName="BtnSkin"/>`, 20, 20), // 回指成环
    "s/Bar.exml": text("BarSkin", `<e:Image source="bar_bg"/>`),
    "s/BarDown.exml": text("WrongClass", ``), // class 不符
  };
  const index = parseSkinIndex({ skins: {
    BtnSkin: "s/Btn.exml", NestedSkin: "s/Nested.exml",
    BarSkin: "s/Bar.exml", BarDownSkin: "s/BarDown.exml",
  } });
  const fetched = [];
  const { skins, missing, failed, skinFor } = await loadSkinClosure({
    rootSkin: ROOT, index,
    fetchText: async (rel) => {
      fetched.push(rel);
      if (!files[rel]) throw new Error(`HTTP 404 ${rel}`);
      return files[rel];
    },
  });
  assert.deepEqual([...skins.keys()].sort(),
    ["BarSkin", "BtnSkin", "NestedSkin"]);
  assert.deepEqual(missing, ["NoSuchSkin"]);
  assert.equal(failed.length, 1);
  assert.equal(failed[0].className, "BarDownSkin");
  assert.match(failed[0].error, /class 不符/);
  assert.equal(fetched.filter((f) => f === "s/Btn.exml").length, 1);
  assert.equal(skinFor("NoSuchSkin"), null);
  // skinFor 喂 buildDrawList: 引用展开, 缺失显形, 成环标记
  const list = buildDrawList(ROOT, { skinFor });
  const s = summarizeDrawList(list);
  assert.equal(s.skinExpanded, 3); // bag/hp + Btn 内 Nested
  assert.equal(s.skinMissing, 1); // NoSuchSkin
  assert.equal(s.skinCycle, 1); // Nested 回指 BtnSkin
  const bag = list.items.find((i) => i.id === "bag");
  assert.deepEqual([bag.rect.width, bag.rect.height], [80, 80]);
});

test("fetch 抛错记 failed 不中断其余加载", async () => {
  const index = parseSkinIndex({ BtnSkin: "s/Btn.exml",
    BarSkin: "s/Bar.exml" });
  const { skins, failed } = await loadSkinClosure({
    rootSkin: ROOT, index,
    fetchText: async (rel) => {
      if (rel === "s/Bar.exml") throw new Error("HTTP 500");
      return text("BtnSkin", ``);
    },
  });
  assert.ok(skins.has("BtnSkin"));
  assert.deepEqual(failed.map((f) => f.className), ["BarSkin"]);
});
