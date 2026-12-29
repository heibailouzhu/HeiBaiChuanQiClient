// 充值 QQ 渠道窗 1:1 数据赋值测试:
// 合成 ProdItemMapConf 组喂赋值层,
// 仿真实 RechargeQQSkin 结构核
// apply; 真实资源核对走
// tools/check_skin_view
// rechargeqq=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  rechargeQqSkinData,
  rechargeQqPayIntent,
  rechargeQqOpenBlueIntent,
  rechargeQqListItemsFor,
  applyRechargeQqSkinData,
  rechargeQqSkinSignature,
  RECHARGE_QQ_LABEL_COLOR,
} from "../src/recharge_qq_skin_data.mjs";

const rows8 = [3000, 300, 1000, 5000,
  100, 10000, 50000, 500].map((price) => ({
  price, ItemName: `档${price}` }));
const tables = {
  prodItemRows: (pf) => pf === 10006
    ? rows8
    : pf === 10007
      ? [...rows8,
         { price: 50, ItemName: "档50" },
         { price: 250, ItemName: "档250" }]
      : [],
  prodItemPfMissing: (pf) => pf !== 10006
    && pf !== 10007,
};

test("QQ: 八档按 price 升序/label=￥price/10", () => {
  const d = rechargeQqSkinData({ tables });
  assert.equal(d.rowCount, 8);
  assert.equal(d.assignedCount, 8);
  assert.deepEqual(d.slots.map(
    (s) => s.buttonLabel),
    ["￥10", "￥30", "￥50", "￥100",
     "￥300", "￥500", "￥1000", "￥5000"]);
  assert.equal(d.slots[0].labText, "档100");
  assert.equal(d.slots[0].labelColor,
    RECHARGE_QQ_LABEL_COLOR);
  assert.equal(RECHARGE_QQ_LABEL_COLOR,
    0xeee104);
  // discountGrp/Lab 16 恒未赋值
  assert.equal(d.unassigned, 16);
  assert.equal(d.iconStatic, 8);
  assert.equal(d.blueFlag, 0);
});

test("QQ: blueVip 死变量只透出不改赋值", () => {
  const a = rechargeQqSkinData({ tables });
  const b = rechargeQqSkinData(
    { tables, blueVip: true });
  assert.equal(b.blueFlag, 1);
  assert.deepEqual(b.slots, a.slots);
});

test("QQ: 十行组 lab9 溢出抛错截断前八档", () => {
  const d = rechargeQqSkinData(
    { tables, pfID: 10007 });
  assert.equal(d.rowCount, 10);
  assert.equal(d.assignedCount, 8);
  assert.equal(d.threwStage, "slotOverflow");
  assert.equal(d.overflowCount, 2);
  assert.equal(d.slots[0].buttonLabel, "￥5");
});

test("QQ: 缺组全槽残留皮肤默认不抛错", () => {
  const d = rechargeQqSkinData(
    { tables, pfID: 99999 });
  assert.equal(d.pfMissing, true);
  assert.equal(d.assignedCount, 0);
  assert.equal(d.threwStage, null);
  assert.ok(d.slots.every(
    (s) => s.labText === ""
      && s.buttonLabel === "10 元"
      && s.labelColor === null));
  assert.equal(d.unassigned, 24);
});

test("QQ: 少于八行尾部残留 prev 不清空", () => {
  const prev = rechargeQqSkinData({ tables });
  const few = { prodItemRows: () => [
      { price: 100, ItemName: "新档" }],
    prodItemPfMissing: () => false };
  const d = rechargeQqSkinData(
    { tables: few, prev });
  assert.equal(d.assignedCount, 1);
  assert.equal(d.slots[0].labText, "新档");
  assert.equal(d.slots[1].residual, true);
  assert.equal(d.slots[1].labText,
    prev.slots[1].labText);
  assert.equal(d.slots[7].buttonLabel,
    "￥5000");
});

test("QQ: 未 open 空态皮肤默认", () => {
  const d = rechargeQqSkinData(
    { tables, opened: false });
  assert.equal(d.assignedCount, 0);
  assert.equal(d.rowCount, 0);
  assert.ok(d.slots.every(
    (s) => !s.assigned && !s.residual));
  assert.equal(rechargeQqOpenBlueIntent(d),
    null);
});

test("QQ: payIntent 仅 QQ 渠道透出不复刻", () => {
  const d = rechargeQqSkinData({ tables });
  assert.deepEqual(rechargeQqPayIntent(d, 0),
    { kind: "rechargeQqPay", index: 0,
      itemName: "档100", price: 100,
      reproduced: false });
  const other = rechargeQqSkinData(
    { tables, pfID: 10007 });
  assert.equal(
    rechargeQqPayIntent(other, 0), null);
  const empty = rechargeQqSkinData(
    { tables, pfID: 99999 });
  assert.equal(
    rechargeQqPayIntent(empty, 0), null);
  assert.deepEqual(
    rechargeQqOpenBlueIntent(d),
    { kind: "rechargeQqOpenBlue",
      reproduced: false });
  assert.equal(
    rechargeQqListItemsFor(d)(), null);
  assert.notEqual(
    rechargeQqSkinSignature(d), "none");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="RechargeQQSkin" width="1027" height="696" xmlns:e="http://ns.egret.com/eui">
<e:Image id="dragDropUI" source="apay_bg2_png" x="0" y="-1" width="1027" height="696"/>
${[1,2,3,4,5,6,7,8].map((i) =>
`<e:Image id="icon${i}" source="cz_icon${i}" x="${i*10}" y="10"/>`).join("\n")}
${[1,2,3,4,5,6,7,8].map((i) =>
`<e:Button id="buyButton${i}" label="10 元" x="${i*10}" y="50" skinName="Btn32Skin"/>`).join("\n")}
${[1,2,3,4,5,6,7,8].map((i) =>
`<e:Label id="lab${i}" text="" x="${i*10}" y="90" width="160"/>`).join("\n")}
<e:Button id="closeBtn" label="" x="931" y="56" width="61" height="57">
<e:skinName><e:Skin states="up,down,disabled">
<e:Image source="apay_x2" horizontalCenter="0" verticalCenter="0"/>
<e:Label id="labelDisplay" horizontalCenter="0" verticalCenter="0"/>
</e:Skin></e:skinName></e:Button>
${[1,2,3,4,5,6,7,8].map((i) =>
`<e:Group id="discountGrp${i}" visible="false"><e:Label id="discountLab${i}" text=""/></e:Group>`).join("\n")}
<e:Button id="openBlue" label="" x="771" y="130" skinName="Btn0Skin" icon="lz_ktlzbt"/>
</e:Skin>`;

test("QQ: apply 赋值 lab/button/discount 恒隐藏", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const d = rechargeQqSkinData({ tables });
  const stats = applyRechargeQqSkinData(
    list, d, {});
  assert.equal(stats.slotsAssigned, 8);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 16);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("lab1").label.text,
    "档100");
  assert.equal(byId("buyButton8")
    .runtimeData.label, "￥5000");
  assert.equal(byId("buyButton8")
    .runtimeData.labelColor, 0xeee104);
  assert.equal(byId("discountGrp1")
    .visible, false);
  assert.equal(byId("discountGrp1")
    .effectiveVisible, false);
  assert.equal(byId("discountLab1")
    .effectiveVisible, false);
  assert.equal(byId("icon1")
    .runtimeData.static, true);
  assert.equal(byId("openBlue")
    .runtimeData.action, "openBlue");
  assert.equal(byId("closeBtn")
    .runtimeData.action, "close");
});
