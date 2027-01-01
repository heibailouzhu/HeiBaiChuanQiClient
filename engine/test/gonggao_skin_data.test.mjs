// gonggao 目录两皮肤 1:1 数据赋值测试:
// 宿主 params 喂状态机, 仿真实皮肤结构核 apply;
// 真实资源核对走 tools/check_skin_view
// gonggao=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  GONGGAO_SKINS,
  GONGGAO_CURFEW_TEXT,
  gonggaoSkinData,
  gonggaoPlainText,
  applyGonggaoSkinData,
  gonggaoSkinSignature,
} from "../src/gonggao_skin_data.mjs";

const SHENG = { skin: "ShengQuNoticeWinSkin" };

test("空态未赋值: GongGao 四件/ShengQu 两件, refs 照录", () => {
  const d = gonggaoSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.host, "app.GongGaoWin");
  assert.equal(d.unassigned, 4);
  assert.equal(Object.keys(GONGGAO_SKINS).length, 2);
  assert.equal(GONGGAO_SKINS.GongGaoWinSkin.exmlRefs, 0);
  assert.equal(GONGGAO_SKINS.GongGaoWinSkin.jsRefs, 1);
  assert.equal(GONGGAO_SKINS.ShengQuNoticeWinSkin.exmlRefs, 0);
  assert.equal(GONGGAO_SKINS.GongGaoWinSkin.width, 418);
  assert.equal(GONGGAO_SKINS.GongGaoWinSkin.height, null);
  assert.equal(d.parts.dragDropUI.source, "bg_tipstc2_png");
  assert.equal(d.parts.sureBtn.text, "确 定");
  const s = gonggaoSkinData({ ...SHENG });
  assert.equal(s.unassigned, 2);
  assert.equal(s.parts.noticeLab.text, GONGGAO_CURFEW_TEXT);
});

test("GongGao initUI: 只挂 sure/close, drag/str 未赋值", () => {
  const d = gonggaoSkinData({ event: "initUI" });
  assert.equal(d.unassigned, 2);
  assert.ok(d.effects.includes("sureCloseTapListen"));
});

test("GongGao open: textFlow 原文+纯文本, 居中公式", () => {
  let d = gonggaoSkinData({ event: "initUI" });
  d = gonggaoSkinData({ event: "open", prev: d,
    params: { text: "|C:0x28ee01&T:维护公告|今晚停机",
      stageWidth: 1280, stageHeight: 720, strHeight: 174 } });
  assert.equal(d.parts.str.text, "维护公告今晚停机");
  assert.equal(d.textFlow, "|C:0x28ee01&T:维护公告|今晚停机");
  assert.equal(d.x, (1280 - 418) / 2);
  assert.equal(d.y, (720 - (174 + 113)) / 2 - 30);
  assert.equal(d.unassigned, 1); // dragDropUI 恒未赋
  assert.ok(d.pendingSegments.includes("qYVIParseDetail"));
});

test("GongGao open 无参: arguments 数组恒真, 空文本照赋", () => {
  const d = gonggaoSkinData({ event: "open", params: {} });
  assert.equal(d.parts.str.text, "");
  assert.equal(d.textFlow, null);
  assert.ok(d.assigned.includes("str"));
  assert.notEqual(d.x, null);
});

test("GongGao open str 缺失抛错显形", () => {
  const d = gonggaoSkinData({ event: "open",
    hosts: { str: false }, params: { text: "x" } });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "str.textFlow");
  assert.equal(d.x, null);
});

test("GongGao click: sure/close 关窗透出, 其余无事", () => {
  for (const target of ["sureBtn", "closeBtn"]) {
    const d = gonggaoSkinData({ event: "click",
      params: { target } });
    assert.equal(d.closed, true);
    assert.ok(d.effects.includes("closeThis透出"));
  }
  const d = gonggaoSkinData({ event: "click",
    params: { target: "str" } });
  assert.equal(d.closed, false);
  assert.ok(d.effects.includes("clickNoop"));
});

test("close: arguments 数组怪癖两窗同", () => {
  for (const skin of [{}, SHENG]) {
    const d = gonggaoSkinData({ ...skin, event: "close" });
    assert.ok(d.effects.includes("closeArgsArray"));
    assert.ok(d.effects.includes("onClose"));
    assert.equal(d.closed, true);
  }
});

test("ShengQu initUI: 标题公告+宵禁默认文案清空", () => {
  const d = gonggaoSkinData({ ...SHENG, event: "initUI" });
  assert.equal(d.title, "公告");
  assert.equal(d.parts.noticeLab.text, "");
  assert.equal(d.unassigned, 0);
});

test("ShengQu open 空体: 参数忽略, 空文案残留不清", () => {
  let d = gonggaoSkinData({ ...SHENG, event: "initUI" });
  d = gonggaoSkinData({ ...SHENG, event: "open", prev: d,
    params: { text: "不应显示" } });
  assert.equal(d.parts.noticeLab.text, "");
  assert.ok(d.effects.includes("openNoop"));
  // 未 initUI 直接 open: 默认宵禁文案残留
  const raw = gonggaoSkinData({ ...SHENG, event: "open",
    params: { text: "x" } });
  assert.equal(raw.parts.noticeLab.text, GONGGAO_CURFEW_TEXT);
});

test("gonggaoPlainText: 段头/标签去除, 假值空串", () => {
  assert.equal(gonggaoPlainText(null), "");
  assert.equal(gonggaoPlainText(undefined), "");
  assert.equal(gonggaoPlainText("<font color=\"#fff\">甲</font>乙"),
    "甲乙");
  assert.equal(gonggaoPlainText("|C:1&T:甲|"), "甲");
});

test("apply 仿皮肤: GongGao str 赋值, ShengQu noticeLab 清空", () => {
  const skin = parseExmlSkin(`<e:Skin class="GongGaoWinSkin"
    xmlns:e="http://ns.egret.com/eui" width="418">
    <e:Image id="dragDropUI" source="bg_tipstc2_png"/>
    <e:Button id="closeBtn" width="60" height="60"/>
    <e:Label id="str" text="" size="23"/>
    <e:Button id="sureBtn" label="确 定" width="109" height="44"/>
    </e:Skin>`);
  let d = gonggaoSkinData({ event: "initUI" });
  d = gonggaoSkinData({ event: "open", prev: d,
    params: { text: "样本公告" } });
  const list = buildDrawList(skin, {});
  const stats = applyGonggaoSkinData(list, d, {});
  assert.deepEqual(stats.hostMissing, []);
  const str = list.items.find((i) => i.id === "str");
  assert.equal(str.label.text, "样本公告");
  assert.ok(gonggaoSkinSignature(d).includes("GongGaoWin.open"));
});
