// 狂暴状态面板 1:1 数据赋值测试:
// 合成 RageconstConfig (仿真实形:
// RageCardLv2/RagePrice 元宝150/
// text1 规则/text2 收益) +
// NumericalIcon/MonthCardConfig +
// 皮肤镜像真实结构
// (ViolentStateWinSkin 的 id 与
// 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs
// violent=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin }
  from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  violentSkinData, violentListItemsFor,
  applyViolentSkinData,
  violentSkinSignature, violentVipLv,
} from "../src/violent_skin_data.mjs";

const tables = new ConfigTables({
  RageconstConfig: {
    title1: "标题一",
    title2: "开启狂暴",
    text1: ["|C:0xe5ddcf&T:规则甲|",
      "规则乙"],
    text2: ["|C:0x28ee01&T:收益甲|"],
    RageCardLv: 2,
    RagePrice: [{ type: 4, id: 4,
      count: 150 }],
  },
  NumericalIcon: {
    4: { id: 4, name: "元宝",
      icon: 13123 },
  },
  MonthCardConfig: {
    5: { idx: 5, superRightLV: 1 },
    6: { idx: 6, superRightLV: 2 },
    7: { idx: 7, superRightLV: 3 },
  },
  StdItems: {
    100: { id: 100, name: "样本剑",
      icon: 1, showQuality: 1 },
  },
});
const base = { tables, payer: true,
  violent: 0, balance: 200,
  vipState: 16 }; // 位图 lv2

test("狂暴页签0: 规则文/消耗/未开启", () => {
  const d = violentSkinData(base);
  assert.equal(d.title, "狂暴状态");
  assert.deepEqual(
    d.tabs.map((t) => t.name),
    ["开启狂暴", "狂暴介绍"]);
  assert.equal(d.tabs[0].selected, true);
  assert.equal(d.titleText, "标题一");
  assert.equal(d.rows.length, 2);
  assert.equal(d.rows[0].text, "规则甲");
  assert.equal(d.moneyGrpVisible, true);
  assert.equal(d.payBtnVisible, true);
  assert.equal(d.openBtnVisible, false);
  // 会员条件绿卡达标绿 + 消耗绿
  assert.equal(d.vipLv, 2);
  assert.equal(d.cardName, "绿卡");
  assert.equal(d.expendFlow,
    "会员条件: |C:0x28ee01&T:绿卡|   "
    + "消耗元宝: |C:2682369&T:200|/150");
  assert.equal(d.expendText,
    "会员条件: 绿卡   消耗元宝: 200/150");
  assert.equal(d.costMoney, 150);
  assert.equal(d.curMoney, 200);
  assert.equal(d.curStateText,
    "当前狂暴状态:未开启");
  assert.equal(d.openAction, "send_26_64");
  assert.deepEqual(d.openSend,
    { sys: 26, msg: 64 });
  assert.equal(d.payOpens,
    "ActvityFirstChargeView");
  assert.equal(d.unassigned, 0);
});

test("狂暴页签1: 收益文/openBtn/已开启", () => {
  const d = violentSkinData(
    { ...base, tab: 1, violent: 1 });
  assert.equal(d.titleText, "开启狂暴");
  assert.equal(d.rows.length, 1);
  assert.equal(d.rows[0].text, "收益甲");
  assert.equal(d.moneyGrpVisible, false);
  assert.equal(d.payBtnVisible, false);
  assert.equal(d.openBtnVisible, true);
  assert.equal(d.curStateText,
    "当前狂暴状态:已开启");
  assert.equal(d.openAction,
    "already_open_tip");
  assert.equal(d.openSend, null);
  // 松比较: tab "1"/violent "1"
  const d2 = violentSkinData(
    { ...base, tab: "1", violent: "1" });
  assert.equal(d2.openBtnVisible, true);
  assert.match(d2.curStateText, /已开启/);
  // violent=2 非 1 显未开启但点击
  // 走已开启提示
  const d3 = violentSkinData(
    { ...base, violent: 2 });
  assert.match(d3.curStateText, /未开启/);
  assert.equal(d3.openAction,
    "already_open_tip");
});

test("狂暴余额不足/VIP未达: 红字与元宝提示", () => {
  const d = violentSkinData(
    { ...base, balance: 100,
      vipState: 0 });
  assert.equal(d.vipLv, 0);
  assert.equal(d.expendFlow,
    "会员条件: |C:0xe50000&T:绿卡|   "
    + "消耗元宝: |C:15007744&T:100|/150");
  assert.equal(d.openAction,
    "insuff_yuanbao");
  assert.equal(d.insuffType, 4);
  assert.equal(violentVipLv(0, 7), 0);
  assert.equal(violentVipLv(8, 7), 1);
  assert.equal(violentVipLv(16, null),
    null);
});

test("狂暴无 payer/未知: 默认残留计数", () => {
  const d = violentSkinData(
    { tables, payer: false });
  assert.equal(d.expendFlow, null);
  assert.equal(d.expendDefault,
    "消耗元宝:3758/2000");
  assert.equal(d.costMoney, 0);
  assert.equal(d.openAction, "silent");
  assert.equal(d.curStateFlow, null);
  assert.equal(d.curStateDefault,
    "当前狂暴状态:已开启");
  assert.equal(d.titleText, "标题一");
  assert.equal(d.unassigned, 2);
  // prev 残留: costMoney 旧值判定
  const d2 = violentSkinData(
    { tables, payer: false,
      prev: { costMoney: 150,
        curMoney: 200, curstate: 0 } });
  assert.equal(d2.openAction,
    "send_26_64");
});

test("狂暴配置缺失: open 抛错全不赋值", () => {
  const empty = new ConfigTables({});
  assert.equal(empty.rageConfMissing(),
    true);
  const d = violentSkinData(
    { tables: empty, payer: true,
      violent: 0, balance: 200 });
  assert.equal(d.confMissing, true);
  assert.equal(d.openThrew, true);
  assert.equal(d.titleFlow, null);
  assert.equal(d.rows.length, 0);
  assert.equal(d.expendFlow, null);
  assert.equal(d.curStateFlow, null);
  assert.equal(d.tabs.length, 2);
  assert.equal(d.unassigned, 4);
  // RagePrice 空: 不抛错, 其余照赋
  const noPrice = new ConfigTables({
    RageconstConfig: { title1: "题",
      text1: [], RagePrice: [] },
  });
  const d2 = violentSkinData(
    { tables: noPrice, payer: true,
      violent: 0, balance: 1 });
  assert.equal(d2.openThrew, false);
  assert.equal(d2.expendUnassigned, 1);
  assert.equal(d2.titleText, "题");
  assert.equal(d2.openAction, "silent");
});

test("狂暴怪癖: 装备价松比较/卡名越界/行抛错", () => {
  const t2 = new ConfigTables({
    RageconstConfig: {
      title1: "题", title2: "题二",
      text1: ["甲", 42, null],
      text2: "非数组",
      RageCardLv: 6,
      RagePrice: [{ type: "0", id: 100,
        count: 3 },
        { type: 4, id: 4, count: 999 }],
    },
    StdItems: {
      100: { id: 100, name: "样本剑",
        icon: 1, showQuality: 1 },
    },
    MonthCardConfig: {
      5: { idx: 5, superRightLV: 1 },
    },
  });
  const d = violentSkinData(
    { tables: t2, payer: true,
      violent: 0, balance: 5,
      vipState: 0 });
  // type "0" 松比较走 StdItems,
  // 只用 RagePrice[0]
  assert.equal(d.priceName, "样本剑");
  assert.equal(d.costMoney, 3);
  // RageCardLv6 卡名表越界 undefined
  assert.equal(d.cardName, null);
  assert.match(d.expendFlow,
    /&T:undefined\|/);
  // 行 42 非字符串抛错计数,
  // null 行赋空
  assert.equal(d.rowThrew, 1);
  assert.equal(d.rows[1].text, null);
  assert.equal(d.rows[2].text, "");
  // text2 字符串按字拆行
  const d2 = violentSkinData(
    { tables: t2, tab: 1, payer: true,
      violent: 0, balance: 5 });
  assert.equal(d2.textNonArray, 1);
  assert.equal(d2.rows.length, 3);
  // 其余页签下标不赋值
  const d3 = violentSkinData(
    { ...base, tab: 5 });
  assert.equal(d3.tabKnown, false);
  assert.equal(d3.moneyGrpVisible, null);
  assert.equal(d3.titleFlow, null);
  assert.equal(violentSkinSignature(null),
    "none");
});

// 皮肤镜像: id/默认与真实
// ViolentStateWinSkin 一致
// (dragDropUI 内 txt_name 仿
// ViewBgWin7Skin, tabList/strList
// 项皮肤仿 TradeLineTabSkin/
// ResonateItem2Skin)
const SKIN = `<?xml version="1.0"?>
<e:Skin class="ViolentStateWinSkin"
  xmlns:e="http://ns.egret.com/eui"
  width="912" height="646">
  <e:Group id="dragDropUI" width="912"
    height="646">
    <e:Label id="txt_name" size="24"/>
  </e:Group>
  <e:List id="tabList" x="22" y="56"
    itemRendererSkinName="TradeLineTabSkin"/>
  <e:Group width="667" height="539"
    x="193" y="72">
    <e:Label id="titleLab"
      text="狂暴状态，气血倒流，激发潜能，带来一切毁灭"
      size="22"/>
    <e:List id="strList" width="644"
      height="288"
      itemRendererSkinName="ResonateItem2Skin"/>
    <e:Group id="moneyGrp" width="297"
      height="90" x="191" y="346">
      <e:Label id="expendMoney"
        text="消耗元宝:3758/2000" size="20"/>
      <e:Button id="openViolen"
        label="开启狂暴"/>
    </e:Group>
    <e:Label id="curState"
      text="当前狂暴状态:已开启" size="20"/>
    <e:Button id="payBtn" label="我要充值"/>
    <e:Button id="openBtn" label="我要开启"/>
  </e:Group>
</e:Skin>`;
const TAB_SKIN = `<?xml version="1.0"?>
<e:Skin class="TradeLineTabSkin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down">
  <e:Image source="tab_01_2"/>
  <e:Image source="tab_01_1"
    visible.up="false"/>
  <e:Label id="label" text="基  础"
    size="22"/>
</e:Skin>`;
const ROW_SKIN = `<?xml version="1.0"?>
<e:Skin class="ResonateItem2Skin"
  xmlns:e="http://ns.egret.com/eui"
  width="779" height="32">
  <e:Image source="sm_p1" y="5"/>
  <e:Label id="label" text="最小\\n最大"
    size="22"/>
</e:Skin>`;
const skinFor = (name) =>
  name === "TradeLineTabSkin"
    ? parseExmlSkin(TAB_SKIN)
    : name === "ResonateItem2Skin"
      ? parseExmlSkin(ROW_SKIN) : null;

test("狂暴赋值: 绘制清单页签/行/显隐", () => {
  const data = violentSkinData(base);
  const list = buildDrawList(
    parseExmlSkin(SKIN),
    { skinFor,
      listItemsFor:
        violentListItemsFor(data) });
  const stats = applyViolentSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.tabItems, 2);
  assert.equal(stats.rowItems, 2);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").label.text,
    "狂暴状态");
  assert.equal(byId("titleLab").label.text,
    "标题一");
  assert.equal(
    byId("expendMoney").label.text,
    "会员条件: 绿卡   消耗元宝: 200/150");
  assert.equal(byId("curState").label.text,
    "当前狂暴状态:未开启");
  assert.equal(byId("openBtn").visible,
    false);
  assert.equal(byId("payBtn").visible,
    true);
  assert.deepEqual(
    byId("openViolen").runtimeData.send,
    { sys: 26, msg: 64 });
  const labels = list.items
    .filter((i) => i.id === "label")
    .map((i) => i.label.text);
  assert.ok(labels.includes("开启狂暴"));
  assert.ok(labels.includes("规则甲"));
  // 空态: expend/curState 残留默认
  const empty = violentSkinData(
    { tables, payer: false });
  const list2 = buildDrawList(
    parseExmlSkin(SKIN),
    { skinFor,
      listItemsFor:
        violentListItemsFor(empty) });
  const stats2 = applyViolentSkinData(
    list2, empty);
  assert.equal(stats2.unassigned, 2);
  assert.equal(list2.items.find(
    (i) => i.id === "expendMoney")
    .label.text, "消耗元宝:3758/2000");
  assert.equal(list2.items.find(
    (i) => i.id === "curState")
    .label.text, "当前狂暴状态:已开启");
});
