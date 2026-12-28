// 自动复活面板 1:1 数据赋值测试:
// 合成 ReliveConfig (仿真实
// idx1/2/4 行) + 0/72 下发形
// info + 皮肤镜像真实结构
// (AutoReviveWinSkin 的 id 与
// 默认与真实皮肤一致), 真实
// 资源核对走
// tools/check_skin_view.mjs
// autorevive=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  autoReviveSkinData,
  autoReviveListItemsFor,
  applyAutoReviveSkinData,
  autoReviveSkinSignature,
  autoReviveMoneyIcon,
} from "../src/auto_revive_skin_data.mjs";

const tables = new ConfigTables({
  ReliveConfig: {
    1: { idx: 1, autoType: 1, limit: -1,
      description: 1, VipRevive: 120,
      expire: 120,
      selectInfo: [
        { type: 4, hp: 10, mp: 10,
          limit: -1 },
        { type: 6, hp: 10, mp: 10,
          limit: -1 }] },
    2: { idx: 2, autoType: 3, limit: -1,
      description: 3, VipRevive: 5,
      expire: 10, selectInfo: [] },
    4: { idx: 4, autoType: 5, limit: -1,
      description: 3, VipRevive: 5,
      expire: 10,
      selectInfo: [{ type: 1,
        consume: { type: 4, id: 4,
          count: 10 },
        hp: 100, mp: 100, limit: -1 }] },
  },
});
const info4 = { id: 4, fubenReviveCount: 3,
  reviveArr: [1], name: "样本怪" };

test("自动复活数据: 消耗原地复活图标单字符", () => {
  const data = autoReviveSkinData({
    tables, info: info4, resurrection: 0 });
  assert.equal(data.killNameText,
    "你被 样本怪 击败了！");
  assert.equal(data.killNameFlow,
    "你被 |C:0xe50000&T:样本怪| 击败了！");
  assert.equal(data.reviveNumVisible, true);
  assert.equal(data.reviveNumText,
    "剩余复活次数:3");
  // expire10+1 后 open 立即 -1
  assert.equal(data.cdTimeText,
    "10秒后场景内复活");
  assert.equal(data.vipAccelerated, false);
  assert.deepEqual(data.buttons.map(
    (b) => [b.index, b.type, b.label]),
    [[0, 1, "原地复活"]]);
  assert.deepEqual(data.buttons[0].send,
    { sys: 0, msg: 22, reviveID: 4,
      index: 0 });
  assert.equal(data.moneyGrpVisible, true);
  assert.equal(data.moneyNumText, "10");
  // getMoneyIcon(4)="icon_yuanbao",
  // 旧取 [1] 得 "c"
  assert.equal(autoReviveMoneyIcon(4),
    "icon_yuanbao");
  assert.equal(data.moneyImgSource, "c");
  assert.deepEqual(data.reviveArrIgnored,
    [1]);
  assert.equal(data.unassigned, 0);
  assert.equal(
    tables.autoReviveConfMissing(4), false);
  assert.deepEqual(
    tables.autoReviveConfIds(), [1, 2, 4]);
});

test("自动复活数据: 特权加速与等值不加速", () => {
  const vip = autoReviveSkinData({
    tables, resurrection: 1,
    info: { id: 2, fubenReviveCount: 2,
      reviveArr: [], name: "甲" } });
  assert.equal(vip.vipAccelerated, true);
  assert.equal(vip.cdTimeText,
    "5秒后场景内复活(复活特权已加速)");
  assert.deepEqual(vip.buttons, []);
  assert.equal(vip.moneyGrpVisible, false);
  // propSet 不存在 (null) 不加速
  const noProp = autoReviveSkinData({
    tables, info: { id: 2,
      fubenReviveCount: -1, name: "甲" } });
  assert.equal(noProp.cdTimeText,
    "10秒后场景内复活");
  assert.equal(noProp.reviveNumVisible,
    false);
  assert.equal(noProp.reviveNumText, null);
  // VipRevive==expire 即使有特权不加速
  const equal = autoReviveSkinData({
    tables, resurrection: 1,
    info: { id: 1, fubenReviveCount: -1,
      name: "乙" } });
  assert.equal(equal.vipAccelerated, false);
  assert.equal(equal.cdTimeText,
    "120秒后自动回城");
  assert.deepEqual(equal.buttons.map(
    (b) => b.label), ["回城复活", "回城变强"]);
  assert.equal(
    equal.buttons[1].opensChangePowerful,
    true);
});

test("自动复活数据: 倒计时到零后关窗", () => {
  const atZero = autoReviveSkinData({
    tables, info: info4, elapsedTicks: 10 });
  assert.equal(atZero.cdTimeText,
    "0秒后场景内复活");
  assert.equal(atZero.closed, false);
  const closed = autoReviveSkinData({
    tables, info: info4, elapsedTicks: 11 });
  assert.equal(closed.cdTimeText, "");
  assert.equal(closed.closed, true);
  assert.equal(closed.cdTime, -1);
});

test("自动复活数据: 无 info 与关后重开残留", () => {
  // 首次无 info: 构造 _cdTime10 立即 -1
  const first = autoReviveSkinData({
    tables });
  assert.equal(first.infoSource, "none");
  assert.equal(first.cdTimeText, "9");
  assert.equal(first.killNameText, null);
  assert.equal(first.confMissing, 0);
  // close 置 _cdTime=null, 无 info
  // 重开 null-1=-1 立即清字关窗
  const reopen = autoReviveSkinData({
    tables, prevCdTime: null });
  assert.equal(reopen.cdTimeText, "");
  assert.equal(reopen.closed, true);
  // 无参重开复用旧 info 与旧串
  const reuse = autoReviveSkinData({
    tables, prevInfo: info4,
    prevCdTime: null,
    prevReceiveStr: "旧串" });
  assert.equal(reuse.infoSource, "prev");
  assert.equal(reuse.killNameText,
    "你被 样本怪 击败了！");
  assert.equal(reuse.cdTimeText,
    "10秒后场景内复活");
});

test("自动复活数据: 配置缺失残留不赋值", () => {
  const data = autoReviveSkinData({
    tables, prevCdTime: 7,
    prevReceiveStr: "秒后原地复活",
    info: { id: 99, fubenReviveCount: 1,
      name: "丙" } });
  assert.equal(data.confMissing, 1);
  assert.equal(data.conf, null);
  assert.deepEqual(data.buttons, []);
  // _cdTime/receiveStr 残留续走
  assert.equal(data.cdTimeText,
    "6秒后原地复活");
  assert.equal(data.unassigned, 1);
  assert.equal(
    tables.autoReviveConfMissing(99), true);
  const noTables = autoReviveSkinData({
    info: info4 });
  assert.equal(noTables.confMissing, 1);
});

test("自动复活数据: 未知按钮与消耗图标残留", () => {
  const odd = new ConfigTables({
    ReliveConfig: { 8: { idx: 8,
      description: 9, VipRevive: 5,
      expire: 10,
      selectInfo: [
        { type: 99,
          consume: { type: 99, id: 0,
            count: 3 } },
        { type: 4 },
        { type: 77 }] } },
  });
  const data = autoReviveSkinData({
    tables: odd, resurrection: 1,
    prevReceiveStr: "旧串",
    info: { id: 8, fubenReviveCount: 0,
      name: "丁" } });
  // description9 不赋值, 特权后缀
  // 累加到旧串
  assert.equal(data.receiveStr,
    "旧串(复活特权已加速)");
  assert.equal(data.cdTimeText,
    "5旧串(复活特权已加速)");
  // 未知 type 标签残留: 首项空串,
  // 末项残留「回城复活」
  assert.deepEqual(data.buttons.map(
    (b) => b.label),
    ["", "回城复活", "回城复活"]);
  // 图标串空不赋值, 皮肤默认残留
  assert.equal(data.moneyGrpVisible, true);
  assert.equal(data.moneyImgSource, null);
  assert.equal(data.moneyNumText, "3");
  assert.equal(data.moneyIconMissing, 1);
  assert.equal(data.unassigned, 1);
});

test("自动复活数据: selectInfo 空项截断", () => {
  const bad = new ConfigTables({
    ReliveConfig: { 3: { idx: 3,
      description: 2, VipRevive: 5,
      expire: 10,
      selectInfo: [{ type: 2 }, null,
        { type: 4 }] } },
  });
  const data = autoReviveSkinData({
    tables: bad,
    info: { id: 3, fubenReviveCount: 1,
      name: "戊" } });
  assert.equal(data.openThrew, true);
  assert.equal(data.selectTruncated, 1);
  assert.deepEqual(data.buttons.map(
    (b) => b.label), ["随机复活"]);
  // open 中断: updateTime 不启动
  assert.equal(data.cdTimeText, null);
  assert.equal(data.ticksRun, 0);
  assert.equal(data.unassigned, 2);
});

test("自动复活数据: 签名与无 List", () => {
  const data = autoReviveSkinData({
    tables, info: info4 });
  assert.equal(autoReviveSkinSignature(data),
    JSON.stringify(data));
  assert.equal(
    autoReviveSkinSignature(null), "none");
  assert.equal(
    autoReviveListItemsFor(data)({}), null);
  assert.equal(data.touchEnabled, false);
  assert.deepEqual(data.deadNodes,
    ["reviveCountLab", "btnGrp0",
     "btnGrp1", "btnGrp2", "powerFul"]);
});

// 皮肤镜像: id/默认与真实
// AutoReviveWinSkin 一致 (子皮肤
// 引用不展开, btnGrp 空组)
const SKIN = `<?xml version="1.0"?>
<e:Skin class="AutoReviveWinSkin"
  xmlns:e="http://ns.egret.com/eui">
  <e:Image id="bgImg" source="revive_zz"
    left="0" right="0" top="0" bottom="0"/>
  <e:Label id="reviveCountLab"
    text="剩余复活次数:3" visible="false"/>
  <e:Group id="btnGrp0" visible="false">
    <e:Button id="backCity0"
      label="立即复活      *10"
      skinName="BtnResurrectionSkin"/>
  </e:Group>
  <e:Group id="btnGrp1" visible="false"/>
  <e:Group id="btnGrp2" visible="false"/>
  <e:Button id="powerFul" label="Button"
    visible="false"/>
  <e:Group top="40" horizontalCenter="0">
    <e:Label id="killName"
      text="你被斩你娃儿击败了！"/>
    <e:Label id="cdTimeLab"
      text="10秒后场景内复活(复活特权已加速)"/>
    <e:Group id="btnGrp"/>
    <e:Label id="reviveNumLab"
      text="剩余复活次数：3" visible="false"/>
    <e:Group id="moneyGrp" visible="false">
      <e:Image id="moneyImg"
        source="icon_yuanbao"/>
      <e:Label id="moneyNum" text="10"/>
    </e:Group>
  </e:Group>
</e:Skin>`;

test("自动复活赋值: 绘制清单合成按钮", () => {
  const skin = parseExmlSkin(SKIN);
  const list = buildDrawList(skin, {});
  const data = autoReviveSkinData({
    tables, info: info4, resurrection: 0 });
  const stats = applyAutoReviveSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.buttons, 1);
  assert.equal(stats.synthImages, 1);
  assert.equal(stats.synthLabels, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("killName").label.text,
    "你被 样本怪 击败了！");
  assert.equal(byId("cdTimeLab").label.text,
    "10秒后场景内复活");
  assert.equal(byId("reviveNumLab").visible,
    true);
  assert.equal(byId("moneyGrp").visible,
    true);
  // 单字符 source 照录赋值
  assert.equal(byId("moneyImg").image.source,
    "c");
  assert.equal(byId("moneyNum").label.text,
    "10");
  assert.equal(
    byId("labelDisplay").label.text,
    "原地复活");
  assert.equal(
    byId("reviveBtnBg").image.source,
    "revive_btn");
  // 死节点保持皮肤默认隐
  assert.equal(byId("btnGrp0").visible,
    false);
  assert.equal(
    byId("btnGrp0").runtimeData.deadNode,
    true);
  assert.equal(byId("powerFul").visible,
    false);
});
