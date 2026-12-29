// 充值 F1 渠道窗 1:1 数据赋值测试:
// 合成 ProdItemMapConf 组喂赋值层,
// 仿真实 RechargeF1Skin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// rechargef1=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeF1SkinData,
  rechargeF1PayIntent,
  rechargeF1ListItemsFor,
  applyRechargeF1SkinData,
  rechargeF1SkinSignature,
} from "../src/recharge_f1_skin_data.mjs";

const prices10 = [10000, 3000, 1000,
  5000, 500, 50, 2500, 300, 250, 100];
const rows10 = prices10.map((price) => ({
  price, ItemName: `档${price}`,
  ProdId: `p${price}` }));
const tables = {
  prodItemRows: (pf) => pf === 10007
    || pf === 10008
    ? rows10
    : pf === 10006
      ? rows10.slice(0, 8)
      : pf === 10010
        ? [...rows10,
           { price: 20000,
             ItemName: "档20000",
             ProdId: "p20000" }]
        : [],
  prodItemPfMissing: (pf) => pf !== 10007
    && pf !== 10008 && pf !== 10006
    && pf !== 10010,
};

test("F1: 十档升序/label=price元/grp全显", () => {
  const d = rechargeF1SkinData({ tables });
  assert.equal(d.rowCount, 10);
  assert.equal(d.assignedCount, 10);
  assert.equal(d.visibleCount, 10);
  assert.deepEqual(d.slots.map(
    (s) => s.buttonLabel),
    ["50元", "100元", "250元", "300元",
     "500元", "1000元", "2500元",
     "3000元", "5000元", "10000元"]);
  assert.equal(d.slots[0].labText, "档50");
  assert.ok(d.slots.every(
    (s) => s.grpVisible));
  // 9/10 格赋值显形但按钮未绑定
  assert.equal(d.deadButtonCount, 2);
  assert.equal(d.slots[8].bound, false);
  assert.equal(d.slots[9].bound, false);
  assert.equal(d.unassigned, 0);
  assert.equal(d.iconStatic, 10);
});

test("F1: 八行组尾部两格隐藏残留默认", () => {
  const d = rechargeF1SkinData(
    { tables, pfID: 10006 });
  assert.equal(d.assignedCount, 8);
  assert.equal(d.visibleCount, 8);
  assert.equal(d.deadButtonCount, 0);
  assert.equal(d.slots[8].grpVisible,
    false);
  assert.equal(d.slots[9].labText, "");
  assert.equal(d.slots[9].buttonLabel,
    "10 元");
  assert.equal(d.unassigned, 2);
});

test("F1: 十一行组 grp11 溢出抛错截断", () => {
  const d = rechargeF1SkinData(
    { tables, pfID: 10010 });
  assert.equal(d.rowCount, 11);
  assert.equal(d.assignedCount, 10);
  assert.equal(d.threwStage,
    "slotOverflow");
  assert.equal(d.overflowCount, 1);
  assert.equal(d.slots[9].buttonLabel,
    "10000元");
});

test("F1: 缺组全格隐藏残留皮肤默认", () => {
  const d = rechargeF1SkinData(
    { tables, pfID: 99999 });
  assert.equal(d.pfMissing, true);
  assert.equal(d.assignedCount, 0);
  assert.equal(d.visibleCount, 0);
  assert.equal(d.threwStage, null);
  assert.ok(d.slots.every(
    (s) => !s.grpVisible
      && s.labText === ""
      && s.buttonLabel === "10 元"));
  assert.equal(d.unassigned, 10);
});

test("F1: 少档重开尾部 grp 显隐不复位", () => {
  const prev = rechargeF1SkinData(
    { tables });
  const few = { prodItemRows: () => [
      { price: 100, ItemName: "新档",
        ProdId: "pn" }],
    prodItemPfMissing: () => false };
  const d = rechargeF1SkinData(
    { tables: few, prev });
  assert.equal(d.assignedCount, 1);
  assert.equal(d.slots[0].labText, "新档");
  assert.equal(d.slots[1].residual, true);
  // 旧 open 从不写 visible=false
  assert.equal(d.visibleCount, 10);
  assert.equal(d.slots[9].labText,
    prev.slots[9].labText);
  assert.equal(d.slots[9].buttonLabel,
    "10000元");
});

test("F1: 未 open 空态皮肤默认全隐藏", () => {
  const d = rechargeF1SkinData(
    { tables, opened: false });
  assert.equal(d.assignedCount, 0);
  assert.equal(d.rowCount, 0);
  assert.equal(d.visibleCount, 0);
  assert.ok(d.slots.every(
    (s) => !s.assigned && !s.residual));
});

test("F1: payIntent 死按钮 null/Comi 区分", () => {
  const d = rechargeF1SkinData({ tables });
  assert.deepEqual(rechargeF1PayIntent(d, 0),
    { kind: "rechargeF1Pay", index: 0,
      itemName: "档50", price: 50,
      prodId: "p50", pfID: 10007,
      reproduced: false });
  // 9/10 格已赋值但无绑定恒死按钮
  assert.equal(rechargeF1PayIntent(d, 8),
    null);
  assert.equal(rechargeF1PayIntent(d, 9),
    null);
  const comi = rechargeF1SkinData(
    { tables, pfID: 10008, view: "comi" });
  assert.equal(
    rechargeF1PayIntent(comi, 0).kind,
    "rechargeComiPay");
  assert.deepEqual(comi.slots, d.slots);
  const empty = rechargeF1SkinData(
    { tables, pfID: 99999 });
  assert.equal(rechargeF1PayIntent(empty, 0),
    null);
  assert.equal(
    rechargeF1ListItemsFor(d)(), null);
  assert.notEqual(
    rechargeF1SkinSignature(d), "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="RechargeF1Skin" width="1027" height="696" xmlns:e="http://ns.egret.com/eui">
<e:Image id="dragDropUI" source="apay_bg2_png" x="0" y="-1" width="1027" height="696"/>
<e:Scroller width="865" height="540" x="81" y="118">
<e:Group width="204" height="205.33">
${[1,2,3,4,5,6,7,8,9,10].map((i) =>
`<e:Group id="grp${i}" width="213" height="266" x="${i*10}" y="3" visible="false">
<e:Label id="lab${i}" text="" x="0" y="25" width="160"/>
<e:Image id="icon${i}" source="cz_icon${Math.min(i, 8)}" x="0" y="93"/>
<e:Button id="buyButton${i}" label="10 元" x="0" y="200" skinName="Btn32Skin"/>
</e:Group>`).join("\n")}
</e:Group>
</e:Scroller>
<e:Button id="closeBtn" label="" x="931" y="56" width="61" height="57">
<e:skinName><e:Skin states="up,down,disabled">
<e:Image source="apay_x2" horizontalCenter="0" verticalCenter="0"/>
<e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0"/>
</e:Skin></e:skinName></e:Button>
</e:Skin>`;

test("F1: apply grp显隐/lab/button/死按钮", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = rechargeF1SkinData({ tables });
  const stats = applyRechargeF1SkinData(
    list, d, {});
  assert.equal(stats.slotsAssigned, 10);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("grp1").visible, true);
  assert.equal(byId("grp10")
    .effectiveVisible, true);
  assert.equal(byId("lab1").label.text,
    "档50");
  assert.equal(byId("buyButton10")
    .runtimeData.label, "10000元");
  assert.equal(byId("buyButton9")
    .runtimeData.dead, true);
  assert.equal(byId("buyButton9")
    .runtimeData.payIntent, null);
  assert.equal(byId("buyButton1")
    .runtimeData.dead, false);
  assert.equal(byId("icon10")
    .runtimeData.static, true);
  assert.equal(byId("closeBtn")
    .runtimeData.action, "close");
  // 缺组 apply: grp 全隐藏
  const list2 = buildDrawList(
    parseExmlSkin(SKIN), {});
  applyRechargeF1SkinData(list2,
    rechargeF1SkinData(
      { tables, pfID: 99999 }), {});
  const grp1 = list2.items.find(
    (i) => i.id === "grp1");
  assert.equal(grp1.visible, false);
  assert.equal(grp1.effectiveVisible,
    false);
});
