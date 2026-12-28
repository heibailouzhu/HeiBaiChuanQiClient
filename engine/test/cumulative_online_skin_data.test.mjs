// 累计在线面板 1:1 数据赋值测试:
// 合成 OnlineTimeRewardConfig
// (type1 三档/type2 id10) + 26/85
// 状态 (已领/可领/未达/次日) +
// 进度段/箭头/滚动怪癖 + 皮肤
// 镜像真实结构 (CumulativeOnline-
// ViewSkin/ItemSkin/ItemSkin2/
// ItemBaseSkin/Btn9Skin 的 id 与
// 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs
// cumulativeonline=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  cumulativeOnlineSkinData,
  cumulativeOnlineListItemsFor,
  applyCumulativeOnlineSkinData,
  cumulativeOnlineSkinSignature,
  cumulBit, cumulFormat9, cumulFormat12,
  CUMUL_DESC_COLOR,
  CUMUL_DESC_CLAIM_COLOR,
} from "../src/cumulative_online_skin_data.mjs";

const tables = new ConfigTables({
  OnlineTimeRewardConfig: {
    1: {
      1: { type: 1, id: 1, onlineTimes: 600,
        LimitTxt: "在线10分钟",
        reward: [{ type: 0, id: 261,
          count: 1 }] },
      2: { type: 1, id: 2, onlineTimes: 1800,
        LimitTxt: "在线30分钟",
        reward: [{ type: 2, id: 2,
          count: 5000 }] },
      3: { type: 1, id: 3, onlineTimes: 3600,
        LimitTxt: "在线60分钟",
        reward: [{ type: 0, id: 269,
          count: 2 },
          { type: 0, id: 261, count: 1 }] },
    },
    2: {
      10: { type: 2, id: 10, onlineTimes: 2,
        LimitTxt: "次日登录",
        reward: [{ type: 0, id: 984,
          count: 1 }] },
    },
  },
  NumericalIcon: {
    2: { name: "绑定金币", icon: 13009 } },
  StdItems: {
    261: { id: 261, name: "初阶秘籍",
      icon: 13121, quality: 0 },
    269: { id: 269, name: "祝福油",
      icon: 13003, quality: 0 },
    984: { id: 984, name: "死神手套",
      icon: 13434, quality: 3, iseffect: 1 },
  },
});
// time=1900 day=1 received bit0 (id1 已领)
// time2=100000, now=100000 -> 累计 1900
const state = { time: 1900, day: 1,
  received: 1, time2: 100000 };
const mk = (over = {}) =>
  cumulativeOnlineSkinData({
    tables, state, nowMs: 100000, ...over });

test("位图/时间格式旧口径", () => {
  assert.equal(cumulBit(1, 1), 1);
  assert.equal(cumulBit(1, 2), 0);
  assert.equal(cumulBit(1 << 9, 10), 1);
  assert.equal(cumulFormat9(1900),
    "0小时31分钟40秒");
  assert.equal(cumulFormat9(3661),
    "1小时1分钟1秒");
  assert.equal(cumulFormat12(1700),
    "00:28:20");
  assert.equal(cumulFormat12(360000),
    "100:00:00");
});

test("三态赋值: 已领隐按钮/可领绿字/未达灰", () => {
  const d = mk();
  assert.equal(d.cumulTime, 1900);
  assert.equal(d.timeText,
    "累计在线时间：0小时31分钟40秒");
  const [a, b, c] = d.items1;
  assert.equal(a.state, "received");
  assert.equal(a.getBtnVisible, false);
  assert.equal(a.getBtnLabel, null); // 残留
  assert.equal(a.descGray, true);
  assert.equal(a.receiveImgVisible, true);
  assert.equal(a.imgBarVisible, false);
  assert.equal(a.txtTimerVisible, false);
  // 已领倒计时文本仍算 (隐藏怪癖)
  assert.equal(a.txtTimerText, "已达成");
  assert.equal(b.state, "claimable");
  assert.equal(b.getBtnLabel, "领取奖励");
  assert.equal(b.getBtnTouch, true);
  assert.equal(b.descColor,
    CUMUL_DESC_CLAIM_COLOR);
  assert.equal(b.imgBarSource, "lj_jdt3");
  assert.equal(b.redVisible, true);
  assert.equal(b.eff, "eff_ljjl");
  assert.equal(c.state, "locked");
  assert.equal(c.getBtnLabel, "未达成");
  assert.equal(c.getBtnGray, true);
  assert.equal(c.descColor, CUMUL_DESC_COLOR);
  assert.equal(c.imgBarSource, "lj_jdt4");
  assert.equal(c.txtTimerText,
    "剩余00:28:20");
  assert.equal(d.redTotal, 1);
  // 多奖励只显首个计数
  assert.equal(c.extraRewards, 1);
  assert.equal(d.extraRewards, 1);
  assert.equal(c.reward.iconSource, "13003");
  assert.equal(b.reward.iconSource, "13009");
});

test("type2 次日: day>=2 硬编码不读 onlineTimes", () => {
  const d1 = mk();
  assert.equal(d1.items2[0].state, "locked");
  assert.equal(d1.items2[0].getBtnLabel,
    "次日登录");
  assert.equal(d1.items2[0].getBtnVisible,
    true);
  const d2 = mk({ state: { ...state,
    day: 2 } });
  assert.equal(d2.items2[0].state,
    "claimable");
  assert.equal(d2.items2[0].eff, "eff_ljjl");
  // 已领: 按钮仍显「已领取」灰 (怪癖)
  const d3 = mk({ state: { ...state,
    day: 2, received: 1 | (1 << 9) } });
  assert.equal(d3.items2[0].state, "received");
  assert.equal(d3.items2[0].getBtnVisible,
    true);
  assert.equal(d3.items2[0].getBtnLabel,
    "已领取");
  assert.equal(d3.items2[0].getBtnGray, true);
  assert.equal(d3.items2[0].receiveImgVisible,
    true);
});

test("进度段/箭头/滚动目标", () => {
  const d = mk(); // 1900 在第2段 1800-3600? 三档表段2=600-1800 已过, 段3
  assert.equal(d.curr.id, 3);
  assert.equal(d.curr.startTime, 1800);
  assert.equal(d.curr.endTime, 3600);
  assert.equal(d.curr.barStart, 210);
  assert.equal(d.curr.barWidth, 140);
  assert.ok(Math.abs(d.curr.barMaskWidth
    - (210 + 100 / 1800 * 140)) < 1e-9);
  assert.equal(d.curr.arrowX, 280);
  assert.equal(d.listWidth, 420);
  assert.equal(d.barBgWidth, 420);
  assert.equal(d.barWidth, 416);
  // 首个未领 id2 -> (2-1)*140 clamp
  // [0,420-620<0] -> 0
  assert.equal(d.firstUnreceivedId, 2);
  assert.equal(d.scrollTarget, 0);
  // 首段半宽
  const d0 = mk({ state: { time: 300,
    day: 1, received: 0, time2: 0 },
    nowMs: 0 });
  assert.equal(d0.curr.id, 1);
  assert.equal(d0.curr.barStart, 0);
  assert.equal(d0.curr.barWidth, 70);
  assert.equal(d0.curr.barMaskWidth, 35);
  assert.equal(d0.curr.arrowX, 0);
});

test("恰达末档 mask 非满/超过满格怪癖", () => {
  const at = mk({ state: { time: 3600,
    day: 1, received: 0, time2: 0 },
    nowMs: 0 });
  assert.equal(at.curr.id, 3);
  assert.equal(at.curr.barMaskWidth, 350);
  const over = mk({ state: { time: 3601,
    day: 1, received: 0, time2: 0 },
    nowMs: 0 });
  assert.equal(over.curr.barStart, 420);
  assert.equal(over.curr.barWidth, 0);
  assert.equal(over.curr.barMaskWidth, 420);
  assert.equal(over.curr.arrowX, 280);
  // 全领不滚
  const all = mk({ state: { time: 3601,
    day: 2, received: 0b111, time2: 0 },
    nowMs: 0 });
  assert.equal(all.scrollTarget, null);
  assert.equal(all.firstUnreceivedId, null);
});

test("流逝秒推算与 store 直给", () => {
  const d = cumulativeOnlineSkinData({
    tables,
    store: { cumulativeOnlineData:
      { time: 100, day: 1, received: 0,
        time2: 5000 } },
    nowMs: 5000 + 61000 });
  assert.equal(d.cumulTime, 161);
  assert.equal(d.loaded, true);
});

test("状态未加载/无表计数显形不冒充", () => {
  const d = cumulativeOnlineSkinData(
    { tables });
  assert.equal(d.loaded, false);
  assert.equal(d.stateMissing, 1);
  assert.equal(d.cumulTime, null);
  assert.equal(d.timeText, null);
  assert.equal(d.curr, null);
  assert.equal(d.items1[0].state, "unknown");
  assert.equal(d.items1[0].getBtnLabel, null);
  assert.equal(d.redTotal, null);
  assert.ok(d.unassigned >= 3);
  const e = cumulativeOnlineSkinData({});
  assert.deepEqual(e.items1, []);
  assert.deepEqual(e.items2, []);
  assert.equal(e.confMissing.type1, true);
  assert.equal(e.confMissing.type2, true);
  assert.equal(tables
    .cumulativeOnlineConfMissing().type1,
    false);
  assert.equal(tables
    .cumulativeOnlineRows(1).length, 3);
  assert.equal(tables
    .cumulativeOnlineRows(2)[0].key, "10");
  assert.equal(tables
    .cumulativeOnlineRows(9), null);
});

test("配置键与 id 不一致: 段/箭头按键", () => {
  const t2 = new ConfigTables({
    OnlineTimeRewardConfig: { 1: {
      5: { type: 1, id: 1, onlineTimes: 600,
        LimitTxt: "在线10分钟",
        reward: [{ type: 0, id: 261,
          count: 1 }] },
    }, 2: {} },
    StdItems: { 261: { id: 261, icon: 13121,
      quality: 0 } },
  });
  const d = cumulativeOnlineSkinData({
    tables: t2,
    state: { time: 300, day: 1,
      received: 0, time2: 0 }, nowMs: 0 });
  assert.equal(d.curr.id, 5);
  assert.equal(d.curr.arrowX, 560);
  assert.equal(d.curr.barStart, 490);
  // 红点/领取位仍按行 id1
  assert.equal(d.items1[0].state, "locked");
});

const SKIN = `<?xml version="1.0"?>
<e:Skin class="CumulativeOnlineViewSkin"
  width="1027" height="690"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image id="dragDropUI" source="apay_bg2_png"/>
  <e:Image id="titleImg" source="lj_title"
    horizontalCenter="5" top="55"/>
  <e:Button id="closeBtn" width="61"
    height="57" x="931" y="56"/>
  <e:Label id="timeLab"
    text="累计在线时间：00:00:00" size="18"/>
  <e:Scroller id="itemScroller" width="620"
    height="300" x="45" y="0">
    <e:Group>
      <e:Image id="imgArrow" source="lj_arrow"
        y="60" x="280" anchorOffsetX="27"/>
      <e:Group y="200">
        <e:Rect id="barMask" width="1400"
          height="22"/>
        <e:Image id="barBg" source="lj_jdt1"
          width="1400"/>
        <e:Image id="bar" source="lj_jdt2"
          x="2" width="1396"/>
      </e:Group>
      <e:List id="list"
        itemRendererSkinName="CumulativeOnlineItemSkin">
        <e:layout><e:HorizontalLayout gap="0"/>
        </e:layout>
      </e:List>
    </e:Group>
  </e:Scroller>
  <e:List id="list2"
    itemRendererSkinName="CumulativeOnlineItemSkin2"
    y="-40" x="685">
    <e:layout><e:HorizontalLayout gap="0"/>
    </e:layout>
  </e:List>
  <e:Image id="leftBtn" source="lj_jt1"
    y="55" x="10"/>
  <e:Image id="rightBtn" source="lj_jt2"
    y="55" x="660"/>
</e:Skin>`;
const ITEM_BASE = `<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60"
  height="60" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="itemBg" source="quality_1"/>
  <e:Image id="itemIcon" source="11000"
    width="60" height="60"/>
  <e:Image id="compareImg"
    source="quality_sheng" visible="false"/>
  <e:Label id="itemCount" text="30"/>
  <e:Image id="imgNuBg" source="yan_1"
    visible="false"/>
  <e:Image id="bestEquip"
    source="quality_jipin" visible="false"/>
  <e:BitmapLabel id="starLabel" text=""
    visible="false"/>
</e:Skin>`;
const BTN9 = `<?xml version="1.0"?>
<e:Skin class="Btn9Skin"
  xmlns:e="http://ns.egret.com/eui"
  states="up,down,disabled">
  <e:Image source="btn_9"/>
  <e:Label id="labelDisplay" text="领取奖励"
    size="18"/>
</e:Skin>`;
const RED = `<?xml version="1.0"?>
<e:Skin class="RedDotControlSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image source="red_dot"/>
</e:Skin>`;
const ITEM = `<?xml version="1.0"?>
<e:Skin class="CumulativeOnlineItemSkin"
  width="140" height="300"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Group id="descGrp" horizontalCenter="0"
    y="12">
    <e:Image source="lj_tt1"/>
    <e:Label id="txtDesc" text="在线10小时"
      size="15" width="100"
      textColor="0xeee104"/>
  </e:Group>
  <app:ItemBase id="ItemData"
    skinName="ItemBaseSkin"
    horizontalCenter="0" y="50"/>
  <e:Group id="effGrp" y="80"
    horizontalCenter="0"/>
  <e:Image id="receiveImg"
    source="apay_yilingqu" y="45"/>
  <e:Label id="txtTimer" text="在线10小时"
    size="15" y="130" width="100"
    textColor="0x28ee01"/>
  <e:Image id="imgBar" y="195"
    source="lj_jdt3"/>
  <e:Button id="getBtn" label="领取奖励"
    y="255" skinName="Btn9Skin"/>
  <app:RedDotControl id="redPoint" width="20"
    height="20" y="248"/>
</e:Skin>`;
const ITEM2 = `<?xml version="1.0"?>
<e:Skin class="CumulativeOnlineItemSkin2"
  xmlns:e="http://ns.egret.com/eui"
  xmlns:app="app.*">
  <e:Image source="lj_frame"/>
  <app:ItemBase id="ItemData"
    skinName="ItemBaseSkin"
    horizontalCenter="0" y="90"/>
  <e:Group id="effGrp" y="120"
    horizontalCenter="0"/>
  <e:Image id="receiveImg"
    source="apay_yilingqu" y="86"/>
  <e:Button id="getBtn" label="领取奖励"
    y="170" skinName="Btn9Skin"/>
  <app:RedDotControl id="redPoint" width="20"
    height="20" y="163"/>
</e:Skin>`;
const skinFor = (name) => ({
  CumulativeOnlineItemSkin:
    parseExmlSkin(ITEM),
  CumulativeOnlineItemSkin2:
    parseExmlSkin(ITEM2),
  ItemBaseSkin: parseExmlSkin(ITEM_BASE),
  Btn9Skin: parseExmlSkin(BTN9),
  RedDotControlSkin: parseExmlSkin(RED),
}[name] ?? null);

test("皮肤赋值: 双列表/时间/进度条/箭头", () => {
  const data = mk();
  const list = buildDrawList(
    parseExmlSkin(SKIN), {
      skinFor,
      listItemsFor:
        cumulativeOnlineListItemsFor(data) });
  const stats = applyCumulativeOnlineSkinData(
    list, data);
  assert.equal(stats.item1Items, 3);
  assert.equal(stats.item2Items, 1);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.filter(
    (i) => i.id === id);
  assert.equal(byId("timeLab")[0].label.text,
    "累计在线时间：0小时31分钟40秒");
  assert.deepEqual(
    byId("txtDesc").map((i) => i.label.text),
    ["在线10分钟", "在线30分钟",
     "在线60分钟"]);
  assert.deepEqual(
    byId("receiveImg").map((i) => i.visible),
    [true, false, false, false]);
  assert.deepEqual(
    byId("redPoint").map((i) => i.visible),
    [false, true, false, false]);
  assert.deepEqual(
    byId("imgBar").map((i) => i.image.source),
    ["lj_jdt3", "lj_jdt3", "lj_jdt4"]);
  assert.equal(byId("barBg")[0].rect.width,
    420);
  assert.equal(byId("bar")[0].rect.width, 416);
  assert.ok(Math.abs(byId("barMask")[0]
    .rect.width - data.curr.barMaskWidth)
    < 1e-9);
  assert.equal(byId("imgArrow")[0]
    .runtimeData.arrowX, 280);
  assert.equal(byId("itemIcon")[1]
    .image.source, "13009");
});

test("签名随数据变化", () => {
  const a = mk();
  const b = mk({ state: { ...state,
    day: 2 } });
  assert.notEqual(
    cumulativeOnlineSkinSignature(a),
    cumulativeOnlineSkinSignature(b));
  assert.equal(
    cumulativeOnlineSkinSignature(null),
    "none");
});
