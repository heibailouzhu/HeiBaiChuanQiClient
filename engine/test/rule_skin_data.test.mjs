// 规则面板 1:1 数据赋值测试: 合成
// RuleConf 行 (富文本/平文/缺字段) +
// desc 直给 + 皮肤镜像真实结构
// (RuleViewSkin 的 id 与 label 默认
// 与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// rule=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  ruleSkinData, ruleListItemsFor,
  applyRuleSkinData, ruleSkinSignature,
  ruleRichSegments,
} from "../src/rule_skin_data.mjs";

const tables = new ConfigTables({
  RuleConf: {
    1: { id: 1, ruleContent:
      "1.甲规则\n\n2.按|C:0xda1e00&T:1:1的比例|兑换" },
    2: { id: 2, ruleContent: "纯平文规则" },
    3: { id: 3 }, // ruleContent 缺失
    4: { id: 4, ruleContent: "" },
  },
});

test("规则数据: id 查 RuleConf 富文本", () => {
  const data = ruleSkinData({ tables, id: 1 });
  assert.equal(data.title, "规则说明");
  assert.equal(data.source, "id");
  assert.equal(data.ruleId, 1);
  assert.equal(data.assigned, true);
  assert.equal(data.contentText,
    "1.甲规则\n\n2.按1:1的比例兑换");
  assert.deepEqual(data.contentSegments, [
    { text: "1.甲规则\n\n2.按", color: null,
      size: null, underline: false },
    { text: "1:1的比例", color: 0xda1e00,
      size: null, underline: false },
    { text: "兑换", color: null,
      size: null, underline: false },
  ]);
  assert.equal(data.unassigned, 0);
  assert.deepEqual(tables.ruleIds(), [1, 2, 3, 4]);
  assert.equal(tables.ruleConfMissing(), false);
  const plain = ruleSkinData({ tables, id: 2 });
  assert.equal(plain.contentText, "纯平文规则");
  assert.equal(plain.contentSegments.length, 1);
  assert.notEqual(ruleSkinSignature(data),
    ruleSkinSignature(plain));
});

test("规则数据: desc 直给/id 独占/无参", () => {
  const byDesc = ruleSkinData({
    tables, desc: "直给|C:16711680&T:红字|尾" });
  assert.equal(byDesc.source, "desc");
  assert.equal(byDesc.contentText, "直给红字尾");
  assert.equal(byDesc.contentSegments[1].color,
    16711680);
  // id 与 desc 同给: id 分支独占
  const both = ruleSkinData({
    tables, id: 2, desc: "不应出现" });
  assert.equal(both.source, "id");
  assert.equal(both.contentText, "纯平文规则");
  // id=0 假值才看 desc (RuleTipsButton 同口径)
  const zeroId = ruleSkinData({
    tables, id: 0, desc: "零 id 走 desc" });
  assert.equal(zeroId.source, "desc");
  // 无参/空参: contentLabel 不赋值计数
  const none = ruleSkinData({ tables });
  assert.equal(none.source, "none");
  assert.equal(none.assigned, false);
  assert.equal(none.contentText, null);
  assert.equal(none.title, "规则说明");
  assert.equal(none.unassigned, 1);
});

test("规则数据: 缺行/缺表/空文案/缺字段", () => {
  const missingRow = ruleSkinData({
    tables, id: 999 });
  assert.equal(missingRow.missingRow, 1);
  assert.equal(missingRow.missingConf, 0);
  assert.equal(missingRow.assigned, false);
  assert.equal(missingRow.unassigned, 1);
  const noTables = ruleSkinData({ id: 1 });
  assert.equal(noTables.missingConf, 1);
  assert.equal(noTables.assigned, false);
  const noConf = ruleSkinData({
    tables: new ConfigTables({}), id: 1 });
  assert.equal(noConf.missingConf, 1);
  assert.equal(noConf.missingRow, 0);
  // ruleContent="" 旧 n="" 不赋值
  const empty = ruleSkinData({ tables, id: 4 });
  assert.equal(empty.assigned, false);
  assert.equal(empty.unassigned, 1);
  // ruleContent 缺失旧拼 "undefined" 照录
  const noField = ruleSkinData({ tables, id: 3 });
  assert.equal(noField.contentFieldMissing, 1);
  assert.equal(noField.contentText, "undefined");
  assert.equal(noField.assigned, true);
  assert.equal(noField.unassigned, 1);
});

test("规则富文本: qYVI 样式/转义/截断", () => {
  // S 字号 + U 下划线 + C 十进制色
  const styled = ruleRichSegments(
    "|S:24&C:255&U&T:大红下划|平");
  assert.deepEqual(styled.segments[0],
    { text: "大红下划", color: 255, size: 24,
      underline: true });
  assert.equal(styled.underline, true);
  // 无 <u> 时 < > 转义为字面保留
  const escaped = ruleRichSegments("a<b>c");
  assert.equal(escaped.text, "a<b>c");
  assert.equal(escaped.unparsedHtml, 0);
  // 含 <u> 不转义: u 段下划线,
  // 其它标签计数剥除
  const html = ruleRichSegments(
    "前<u>划线</u>后<font>字</font>");
  assert.equal(html.text, "前划线后字");
  assert.equal(html.segments[1].underline, true);
  assert.equal(html.unparsedHtml, 2);
  // 第二个 &T: 及其后被 split 限 2 丢弃
  const trunc = ruleRichSegments(
    "|C:255&T:甲&T:乙|");
  assert.equal(trunc.text, "甲");
  // E 事件键 qYVI 忽略, 色照常
  const ev = ruleRichSegments("|E:go&C:255&T:点|");
  assert.equal(ev.segments[0].color, 255);
  assert.equal(ev.text, "点");
  // 空串同旧返空
  assert.deepEqual(ruleRichSegments(""),
    { text: "", segments: [], underline: false,
      unparsedHtml: 0 });
});

// 皮肤镜像 (真实 id/label 默认)
const frameSkin = parseExmlSkin(
  `<e:Skin class="UIViewFrameSkin"
     states="default,default7"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="com_close" visible.default7="true"/>
  </e:Skin>`);
const ruleSkin = parseExmlSkin(
  `<e:Skin class="RuleViewSkin" width="660"
     height="677"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image width="660" height="677"
     source="rule_bg"/>
   <e:Image source="rule_biaotibg" x="137" y="9"/>
   <app:UIViewFrame id="dragDropUI"
     skinName="UIViewFrameSkin"
     currentState="default7"
     width="100%" height="100%"/>
   <e:Label id="title" text="" y="16"
     horizontalCenter="0" size="24"
     textColor="0xffb746" bold="true"/>
   <e:Scroller height="593" y="57" width="620" x="20">
     <e:Group>
       <e:Label id="contentLabel" text="" size="20"
         x="7" y="7" width="600" lineSpacing="6"
         textColor="0xf0c896"/>
     </e:Group>
   </e:Scroller>
  </e:Skin>`);
const skinFor = (name) =>
  name === "UIViewFrameSkin" ? frameSkin : null;

test("规则赋值: title/contentLabel 落清单", () => {
  const data = ruleSkinData({ tables, id: 1 });
  const list = buildDrawList(ruleSkin,
    { skinFor,
      listItemsFor: ruleListItemsFor(data) });
  const stats = applyRuleSkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.assigned, true);
  assert.equal(stats.segments, 3);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("title").runtimeData.text,
    "规则说明");
  assert.equal(byId("contentLabel")
    .runtimeData.text,
    "1.甲规则\n\n2.按1:1的比例兑换");
  assert.equal(byId("contentLabel")
    .runtimeData.segments[1].color, 0xda1e00);
  assert.equal(byId("contentLabel")
    .effectiveVisible, true);
});

test("规则赋值: 未赋值保皮肤默认", () => {
  const data = ruleSkinData({ tables, id: 999 });
  const list = buildDrawList(ruleSkin,
    { skinFor,
      listItemsFor: ruleListItemsFor(data) });
  const stats = applyRuleSkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.missingRow, 1);
  assert.equal(stats.unassigned, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  // title 恒赋值, contentLabel 不动默认 ""
  assert.equal(byId("title").runtimeData.text,
    "规则说明");
  assert.equal(byId("contentLabel").label.text, "");
  assert.equal(byId("contentLabel").runtimeData,
    undefined);
});
