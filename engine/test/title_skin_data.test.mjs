// 称号面板 1:1 数据赋值测试: 合成 TitleStore/
// 配置/皮肤镜像真实结构 (TitleViewSkin 的 id
// 与 visible 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs
// title=sample[-empty|2]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { TitleStore } from "../src/title.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  titleSkinData, titleListItemsFor,
  applyTitleSkinData, titleSkinSignature,
  titleFormatSecond, titleAttrLine,
} from "../src/title_skin_data.mjs";

// 真实表形: 普通永久非特效/限时特效/双属性
// 与倍率吞行/百分比/未知 type; 个性全特效
const tables = new ConfigTables({
  TitleConfig: {
    4: { id: 4, titleName: "样本甲", titleDesc: "描述甲",
      icon: "ch_show_004", titleTime: 0,
      attr: [{ type: 9, value: 10 },
        { type: 11, value: 25 },
        { type: 10, value: 500 },
        { type: 70, value: 1500 },
        { type: 5, value: 100 }] },
    14: { id: 14, titleName: "样本乙", titleDesc: "描述乙",
      icon: "chenghao013", titleTime: 604800,
      effect: 1,
      attr: [{ type: 77, value: 30 },
        { type: 999, value: -5 }] },
    23: { id: 23, titleName: "样本丙", titleDesc: "描述丙",
      icon: "ch_show_023", titleTime: 0, attr: [] },
  },
  CustomisedTitleConfig: {
    1: { id: 1, titleName: "个性甲", titleDesc: "个性描述",
      icon: "chenghao023", titleTime: 0, effect: 1,
      attr: [{ type: 6, value: 250 }] },
  },
});
function storeFor(entries, track = "title") {
  const store = new TitleStore();
  store[track] = entries;
  store.loaded[track] = true;
  return store;
}
const ENTRIES = [
  { titleId: 4, timer: 0 },
  { titleId: 14, timer: 90061 },
  { titleId: 23, timer: 0 },
];

test("称号数据: 展开佩戴同佩戴项/有效期/属性行", () => {
  const data = titleSkinData({
    store: storeFor(ENTRIES), tables, wornId: 14 });
  assert.equal(data.loaded, true);
  assert.equal(data.itemCount, 3);
  assert.equal(data.noTitleVisible, false);
  assert.equal(data.expandedCount, 1);
  assert.equal(data.revealedCount, 1);
  assert.equal(data.effectCount, 1);
  const [a, b, c] = data.items;
  assert.equal(a.expanded, false);
  assert.equal(a.height, 80);
  assert.equal(a.iconVisible, true);
  assert.equal(a.mcVisible, false);
  assert.equal(a.validityText, "有效期：永久");
  // 双属性只上限行/倍率 type10 被吞
  assert.deepEqual(a.attrLines.map((l) => l.text),
    ["物攻：10 - 25", "切割：+15%", "体力上限：+100"]);
  assert.equal(b.expanded, true);
  assert.equal(b.height, 300);
  assert.equal(b.revealed, true);
  assert.equal(b.iconVisible, false);
  assert.equal(b.mcVisible, true);
  assert.equal(b.validityText, "有效期：1天01时");
  assert.equal(b.validitySegments[1].color, "0x0066ff");
  // 76 缺失记 0/未知 type 字面 null/负数 +-
  assert.deepEqual(b.attrLines.map((l) => l.text),
    ["攻魔道：0 - 30", "null：+-5"]);
  assert.equal(c.attrLines.length, 0);
});

test("称号数据: shorten/reveal 显式覆盖与个性轨", () => {
  const data = titleSkinData({
    store: storeFor(ENTRIES), tables, wornId: 14,
    shortenId: 4, revealId: 4 });
  assert.equal(data.items[0].expanded, true);
  assert.equal(data.items[1].expanded, false);
  assert.equal(data.items[1].revealed, false);
  const custom = titleSkinData({
    store: storeFor([{ titleId: 1, timer: 0 }], "custom"),
    tables, track: "custom", wornId: 1 });
  assert.equal(custom.ruleId, 109);
  assert.equal(custom.items[0].effect, true);
  assert.deepEqual(
    custom.items[0].attrLines.map((l) => l.text),
    ["体力加成：+2.5%"]);
});

test("称号数据: 缺配置截断/未加载/空列表", () => {
  const trunc = titleSkinData({
    store: storeFor([{ titleId: 4, timer: 0 },
      { titleId: 999, timer: 0 },
      { titleId: 23, timer: 0 }]),
    tables, wornId: 0 });
  assert.equal(trunc.itemCount, 1);
  assert.equal(trunc.missingConf, 1);
  assert.equal(trunc.truncated, 2);
  assert.equal(trunc.noTitleVisible, false);
  assert.equal(trunc.noTitleUpdated, false);
  const unloaded = titleSkinData({
    store: new TitleStore(), tables });
  assert.equal(unloaded.loaded, false);
  assert.equal(unloaded.itemCount, 0);
  assert.equal(unloaded.noTitleVisible, false);
  const empty = titleSkinData({
    store: storeFor([]), tables });
  assert.equal(empty.noTitleVisible, true);
  assert.equal(empty.noTitleUpdated, true);
});

test("称号纯函数: format_5 与属性分支", () => {
  assert.equal(titleFormatSecond(90061), "1天01时");
  assert.equal(titleFormatSecond(3661), "01时01分");
  assert.equal(titleFormatSecond(61), "01分01秒");
  assert.equal(titleFormatSecond(5), "05秒");
  assert.equal(titleFormatSecond(0), "");
  assert.equal(titleFormatSecond(-3), "");
  assert.equal(titleAttrLine({ type: 9, value: 1 }, []),
    null);
  assert.equal(titleAttrLine({ type: 76, value: 1 }, []),
    null);
  assert.equal(
    titleAttrLine({ type: 67, value: 0 }, []).text,
    "麻痹时长：未激活");
  const v2 = titleAttrLine(
    { type: 5, value: 10, value2: 3 }, []);
  assert.equal(v2.color, "0x2eb52d");
  assert.match(v2.text, /\+10\(3\)$/);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="TitleViewSkin" width="384" height="446"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image source="Act_dld_pmbt" width="384"/>
  <e:Label id="lbNoTitle" text="暂无称号" y="214"
    horizontalCenter="-3.5" size="25"/>
  <e:Scroller id="scroller" width="380" height="401"
    x="2" y="42.65">
    <e:Group id="listTitle" height="401.67">
      <e:layout><e:VerticalLayout/></e:layout>
    </e:Group>
  </e:Scroller>
</e:Skin>`;

test("称号 apply: 合成子树/堆叠/显隐/签名", () => {
  const data = titleSkinData({
    store: storeFor(ENTRIES), tables, wornId: 14 });
  const list = buildDrawList(parseExmlSkin(SKIN), {
    listItemsFor: titleListItemsFor(data) });
  const stats = applyTitleSkinData(list, data);
  assert.equal(stats.titleItems, 3);
  assert.equal(stats.effectItems, 1);
  assert.equal(stats.attrItems, 5);
  assert.deepEqual(stats.hostMissing, []);
  const find = (suffix) => list.items.find(
    (i) => i.path.endsWith(suffix));
  // 展开项 titleItem[1] 高 300, 首项 80+gap6 堆叠
  assert.equal(find("titleItem[0]").rect.height, 80);
  assert.equal(find("titleItem[1]").rect.y
    - find("titleItem[0]").rect.y, 86);
  assert.equal(find("titleItem[1]").rect.height, 300);
  assert.equal(find("titleItem[2]").rect.y
    - find("titleItem[1]").rect.y, 306);
  assert.equal(
    find("titleItem[1]/iconShow").visible, true);
  assert.equal(
    find("titleItem[0]/iconShow").visible, false);
  assert.equal(find("titleItem[1]/cbSeletTitle")
    .runtimeData.selected, true);
  assert.equal(
    find("titleItem[1]/iconTitle").visible, false);
  assert.equal(
    find("titleItem[1]/group_mc/titleMc")
      .runtimeData.effectIcon, "chenghao013");
  // 收起项详情祖先隐 -> effectiveVisible 假
  const desc0 = find("titleItem[0]/groupDetailed/lbDesc");
  assert.equal(desc0.visible, true);
  assert.equal(desc0.effectiveVisible, false);
  const desc1 = find("titleItem[1]/groupDetailed/lbDesc");
  assert.equal(desc1.effectiveVisible, true);
  assert.equal(desc1.label.text, "描述乙");
  assert.equal(find("lbNoTitle").visible, false);
  assert.equal(titleSkinSignature(data),
    titleSkinSignature(titleSkinData({
      store: storeFor(ENTRIES), tables, wornId: 14 })));
  assert.notEqual(titleSkinSignature(data),
    titleSkinSignature(titleSkinData({
      store: storeFor(ENTRIES), tables, wornId: 4 })));
  assert.equal(titleSkinSignature(null), "none");
});
