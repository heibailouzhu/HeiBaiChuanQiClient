// 次元宝箱面板 1:1 数据赋值测试:
// 合成 StdItems (仿真实 1085-1087
// 行) + 背包数/钥匙数 + 皮肤镜像
// 真实结构 (UseBossBoxSkin 的 id
// 与默认与真实皮肤一致), 真实
// 资源核对走 tools/check_skin_view
// bossbox=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  bossBoxSkinData, bossBoxListItemsFor,
  applyBossBoxSkinData,
  bossBoxSkinSignature,
  bossBoxOverLength, BOSS_BOX_IDS,
} from "../src/boss_box_skin_data.mjs";

const row = (id, name, icon, itemEff) => ({
  id, name, icon, itemEff, iseffect: 120,
  cost: [{ type: 21, id: 21, count: 1 }],
});
const tables = new ConfigTables({
  StdItems: {
    1085: row(1085, "次元归属宝箱",
      13176, 4),
    1086: row(1086, "次元勇斗宝箱",
      13174, 3),
    1087: row(1087, "次元参与宝箱",
      13172, 2),
  },
});

test("宝箱自动选: 逆序归属优先/钥匙够", () => {
  const d = bossBoxSkinData({ tables,
    payer: true, keyNum: 3,
    counts: [2, 1, 1] });
  assert.deepEqual(BOSS_BOX_IDS,
    [1087, 1086, 1085]);
  assert.equal(d.keyText, ":3");
  // 三格都有时选 box2 归属
  assert.equal(d.autoSelected, 2);
  assert.equal(d.selectIndex, 2);
  assert.equal(d.selectImgX, 254);
  assert.equal(d.btnFlow,
    "|C:15064527&T:*1|开启");
  assert.equal(d.btnText, "*1开启");
  assert.equal(d.boxes[0].labelText,
    "次元\n参与宝箱");
  assert.equal(d.boxes[0].labelColor,
    15064527);
  assert.equal(d.boxes[0].countText, "2");
  // count=1 也显「1」(覆写 ItemBase)
  assert.equal(d.boxes[1].countText, "1");
  assert.equal(d.boxes[2].iconSource,
    "13176");
  assert.equal(d.click.action, "confirm");
  assert.equal(d.click.id, 1085);
  // 三格 itemEff 特效未渲染计数
  assert.equal(d.unassigned, 3);
});

test("宝箱钥匙不足: 按钮红字/手选零格提示", () => {
  const d = bossBoxSkinData({ tables,
    payer: true, keyNum: 0,
    counts: [0, 0, 2], select: 0 });
  assert.equal(d.autoSelected, 2);
  assert.equal(d.selectIndex, 0);
  assert.equal(d.selectImgX, 54);
  assert.equal(d.btnFlow,
    "|C:15007744&T:*1|开启");
  assert.equal(d.boxes[0].countText, "");
  assert.equal(d.click.action, "tip");
  assert.equal(d.click.tipFlow,
    "|C:0xff7700&T:次元参与宝箱数量不足|");
});

test("宝箱全零: 不自动选残留默认/点击抛错", () => {
  const d = bossBoxSkinData({ tables,
    payer: true, keyNum: 5,
    counts: [0, 0, 0] });
  assert.equal(d.autoSelected, null);
  assert.equal(d.selectIndex, -1);
  assert.equal(d.selectImgX, 54);
  assert.equal(d.btnFlow, null);
  assert.equal(d.btnDefault, "*2开启");
  assert.equal(d.click.action, "throw");
  assert.equal(d.unassigned, 4);
});

test("宝箱耗尽重选: playEff/选中格零重选", () => {
  const d = bossBoxSkinData({ tables,
    payer: true, keyNum: 2,
    counts: [1, 0, 0],
    prevSelectIndex: 2,
    prevBoxNumObj: { 0: 1, 1: 0, 2: 1 },
    prevBtnFlow: "|C:15064527&T:*1|开启",
    prevSelectImgX: 254 });
  assert.deepEqual(d.playEff, [2]);
  assert.equal(d.needReselect, true);
  assert.equal(d.autoSelected, 0);
  assert.equal(d.selectIndex, 0);
  // 选中格减少但未耗尽: 播特效不重选
  const d2 = bossBoxSkinData({ tables,
    payer: true, keyNum: 2,
    counts: [0, 0, 1],
    prevSelectIndex: 2,
    prevBoxNumObj: { 2: 3 },
    prevBtnFlow: "|C:15064527&T:*1|开启",
    prevSelectImgX: 254 });
  assert.deepEqual(d2.playEff, [2]);
  assert.equal(d2.autoSelected, null);
  assert.equal(d2.selectIndex, 2);
});

test("宝箱缺行: 逆序抛错截断已赋保留", () => {
  const partial = new ConfigTables({
    StdItems: {
      1085: row(1085, "次元归属宝箱",
        13176, 4),
      1086: row(1086, "次元勇斗宝箱",
        13174, 3),
    },
  });
  const d = bossBoxSkinData({
    tables: partial, payer: true,
    keyNum: 1, counts: [1, 1, 1] });
  // i=2/1 已赋, i=0 缺 1087 抛错
  assert.equal(d.threwAt, 0);
  assert.equal(d.boxes[2].name,
    "次元归属宝箱");
  assert.equal(d.boxes[0], null);
  assert.equal(d.autoSelected, null);
  assert.equal(d.stdItemsMissing, false);
  const empty = new ConfigTables({});
  assert.equal(empty.stdItemsMissing, true);
  assert.equal(empty.stdItemRow(1085),
    null);
  assert.equal(tables.stdItemRow(1085)
    .showQuality, 0);
});

test("宝箱空态: 无 payer/无背包数计数", () => {
  const d = bossBoxSkinData({ tables });
  assert.equal(d.keyAssigned, false);
  assert.equal(d.keyText, null);
  assert.equal(d.keyDefault, ":100");
  assert.equal(d.countsMissing, true);
  assert.deepEqual(d.boxes,
    [null, null, null]);
  assert.equal(d.unassigned, 5);
  assert.equal(bossBoxSkinSignature(null),
    "none");
  assert.equal(bossBoxListItemsFor({})({}),
    null);
});

test("宝箱 overLength: 万/亿边界照录", () => {
  assert.equal(bossBoxOverLength(99999),
    "99999");
  assert.equal(bossBoxOverLength(100000),
    "10万");
  assert.equal(bossBoxOverLength(123456),
    "12.3万");
  // 恰 1e8 不进亿分支
  assert.equal(bossBoxOverLength(1e8),
    "10000万");
  assert.equal(bossBoxOverLength(1.25e8),
    "1.2亿");
});

// 皮肤镜像: id/默认与真实
// UseBossBoxSkin 一致 (box 内
// ItemBaseSkin 子节点仿真实)
const itemBase = (id, x) =>
  `<e:Group id="${id}" x="${x}" y="110">`
  + `<e:Image id="itemBg"/>`
  + `<e:Image id="itemIcon"/>`
  + `<e:Label id="itemCount"/>`
  + `<e:Image id="imgNuBg"/>`
  + `<e:Image id="bestEquip"/>`
  + `<e:Label id="starLabel"/>`
  + `<e:Image id="compareImg"/>`
  + `</e:Group>`;
const SKIN = `<?xml version="1.0"?>
<e:Skin class="UseBossBoxSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="368" height="290">
  <e:Image id="dragDropUI"
    source="kf_cyjl_bg1_png"/>
  <e:Image id="selectImg"
    source="kf_cyjl_frame2" x="54" y="110"/>
  <e:Label id="LabYaoshiName"
    text="次元钥匙" x="30" y="70"/>
  <e:Label id="LabYaoshiNum" text=":100"
    x="135" y="70"/>
  ${itemBase("box0", 54)}
  ${itemBase("box1", 154)}
  ${itemBase("box2", 254)}
  <e:Label id="labBox0"
    text="次元\\n参与宝箱" y="178"/>
  <e:Label id="labBox1"
    text="次元\\n勇斗宝箱" y="178"/>
  <e:Label id="labBox2"
    text="次元\\n归属宝箱" y="178"/>
  <e:Group id="btnUse" y="223">
    <e:Label id="labelDisplay"
      text="*2开启"/>
  </e:Group>
  <e:Button id="closeBtn" x="327"/>
</e:Skin>`;

test("宝箱赋值: 绘制清单钥匙/格/按钮", () => {
  const list = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats = applyBossBoxSkinData(list,
    bossBoxSkinData({ tables,
      payer: true, keyNum: 3,
      counts: [2, 1, 1] }));
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.boxItems, 3);
  assert.equal(stats.unassigned, 3);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("LabYaoshiNum")
    .label.text, ":3");
  assert.equal(byId("selectImg").rect.x,
    254);
  assert.equal(byId("labBox2").label.text,
    "次元\n归属宝箱");
  assert.equal(byId("btnUse")
    .runtimeData.click.action, "confirm");
  // 空态钥匙数残留「:100」
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  const stats2 = applyBossBoxSkinData(
    list2, bossBoxSkinData({ tables }));
  assert.equal(stats2.boxItems, 0);
  assert.equal(stats2.unassigned, 5);
  assert.equal(list2.items.find(
    (i) => i.id === "LabYaoshiNum")
    .label.text, ":100");
});
