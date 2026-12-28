// 洗红名面板 1:1 数据赋值测试:
// 合成 NpcFunctions/NumericalIcon
// (仿真实 id15 两档与 type2/4 行)
// + 皮肤镜像真实结构
// (WashRedNameViewSkin 的 id 与
// 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view
// washredname=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  washRedNameSkinData,
  washRedNameListItemsFor,
  applyWashRedNameSkinData,
  washRedNameSkinSignature,
  WASH_RED_NPC_ID,
} from "../src/wash_red_name_skin_data.mjs";

const tables = new ConfigTables({
  NpcFunctions: {
    15: { id: 15, funcType: 2,
      param1: 16, param2: 1,
      param3: [
        { pkval: 30, limitday: 2,
          consume: { type: 2,
            count: 100000 } },
        { pkval: 100, limitday: -1,
          consume: { type: 4,
            count: 20 } },
      ] },
  },
  NumericalIcon: {
    2: { id: 2, name: "绑定金币",
      icon: 13009 },
    4: { id: 4, name: "元宝",
      icon: 13123 },
  },
});

test("洗红名两档: 真实 id15 赋值", () => {
  const d = washRedNameSkinData({
    tables, recog: 123,
    npcId: WASH_RED_NPC_ID,
    washCount: 1 });
  assert.equal(d.title, "洗红名");
  assert.deepEqual(d.txt,
    ["费用", "费用"]);
  assert.equal(d.rows[0].goldLb,
    "绑定金币洗红名");
  assert.equal(d.rows[0].goldPkvalLb,
    "清除30PK值");
  // count 数字直赋, raw 保留数字
  assert.equal(d.rows[0].goldAddCionRaw,
    100000);
  assert.equal(d.rows[0].goldAddCionLb,
    "100000");
  assert.equal(d.rows[0].moneyIconSource,
    "13009");
  assert.equal(d.rows[0].goldDayNum,
    "今日次数1/2");
  assert.equal(d.rows[1].goldLb,
    "元宝洗红名");
  assert.equal(d.rows[1].goldPkvalLb,
    "清除100PK值");
  assert.equal(d.rows[1].goldAddCionLb,
    "20");
  assert.equal(d.rows[1].moneyIconSource,
    "13123");
  // limitday=-1 显无限
  assert.equal(d.rows[1].goldDayNum,
    "无限");
  assert.equal(d.threwStage, null);
  assert.equal(d.unassigned, 0);
  assert.deepEqual(d.clicks[0].send,
    { sys: 0, msg: 5, recog: 123,
      npcId: 15, index: 0 });
  assert.deepEqual(d.clicks[1].send,
    { sys: 0, msg: 5, recog: 123,
      npcId: 15, index: 1 });
});

test("洗红名 26/78 未下发: undefined 拼文案", () => {
  const d = washRedNameSkinData({
    tables, npcId: 15 });
  assert.equal(d.washCountLoaded, false);
  assert.equal(d.rows[0].goldDayNum,
    "今日次数undefined/2");
  assert.equal(d.rows[1].goldDayNum,
    "无限");
  assert.equal(d.unassigned, 0);
});

test("洗红名缺 NPC 行: param3 抛错截断", () => {
  const d = washRedNameSkinData({
    tables, npcId: 99999,
    washCount: 0 });
  assert.equal(d.title, "洗红名");
  assert.deepEqual(d.txt,
    ["费用", "费用"]);
  assert.equal(d.threwStage, "npcRow");
  assert.equal(d.rows[0].assigned, false);
  assert.equal(d.rows[1].assigned, false);
  assert.equal(d.unassigned, 2);
  const noParam = washRedNameSkinData({
    tables: new ConfigTables({
      NpcFunctions: { 15: { id: 15 } },
      NumericalIcon: {},
    }), npcId: 15 });
  assert.equal(noParam.threwStage,
    "param3");
  assert.equal(noParam.unassigned, 2);
});

test("洗红名一档: 余组残留上次值", () => {
  const prev = washRedNameSkinData({
    tables, npcId: 15, washCount: 1 });
  const one = new ConfigTables({
    NpcFunctions: { 15: { id: 15,
      param3: [{ pkval: 30, limitday: 2,
        consume: { type: 2,
          count: 100000 } }] } },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币",
        icon: 13009 } },
  });
  const d = washRedNameSkinData({
    tables: one, npcId: 15,
    washCount: 2, prevRows: prev.rows });
  assert.equal(d.rows[0].goldDayNum,
    "今日次数2/2");
  assert.equal(d.rows[0].residual, false);
  // close 不清, 第二组残留旧赋值
  assert.equal(d.rows[1].residual, true);
  assert.equal(d.rows[1].goldLb,
    "元宝洗红名");
  assert.equal(d.unassigned, 0);
  const fresh = washRedNameSkinData({
    tables: one, npcId: 15,
    washCount: 2 });
  assert.equal(fresh.rows[1].goldLb, null);
  assert.equal(fresh.unassigned, 1);
});

test("洗红名三档: 第三档无宿主抛错", () => {
  const three = new ConfigTables({
    NpcFunctions: { 15: { id: 15,
      param3: [
        { pkval: 30, limitday: 2,
          consume: { type: 2, count: 1 } },
        { pkval: 100, limitday: -1,
          consume: { type: 4, count: 2 } },
        { pkval: 200, limitday: -1,
          consume: { type: 4, count: 3 } },
      ] } },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币",
        icon: 13009 },
      4: { id: 4, name: "元宝",
        icon: 13123 } },
  });
  const d = washRedNameSkinData({
    tables: three, npcId: 15,
    washCount: 0 });
  assert.equal(d.param3Length, 3);
  assert.equal(d.threwAt, 2);
  assert.equal(d.threwStage, "host");
  assert.equal(d.rows[0].assigned, true);
  assert.equal(d.rows[1].assigned, true);
  assert.equal(d.unassigned, 0);
});

test("洗红名缺货币行/icon: 分段抛错", () => {
  const missingRow = new ConfigTables({
    NpcFunctions: { 15: { id: 15,
      param3: [
        { pkval: 30, limitday: 2,
          consume: { type: 2, count: 1 } },
        { pkval: 100, limitday: -1,
          consume: { type: 99, count: 2 } },
      ] } },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币",
        icon: 13009 } },
  });
  const d = washRedNameSkinData({
    tables: missingRow, npcId: 15,
    washCount: 0 });
  assert.equal(d.threwAt, 1);
  assert.equal(d.threwStage,
    "numericalIcon");
  assert.equal(d.rows[0].assigned, true);
  assert.equal(d.rows[1].goldLb, null);
  assert.equal(d.unassigned, 1);

  const missingIcon = new ConfigTables({
    NpcFunctions: { 15: { id: 15,
      param3: [{ pkval: 30, limitday: 2,
        consume: { type: 2, count: 1 } }] } },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币" } },
  });
  const p = washRedNameSkinData({
    tables: missingIcon, npcId: 15,
    washCount: 0 });
  assert.equal(p.threwStage, "icon");
  // 前三项已赋, 图标/次数未赋
  assert.equal(p.rows[0].partial, true);
  assert.equal(p.rows[0].goldLb,
    "绑定金币洗红名");
  assert.equal(p.rows[0].moneyIconSource,
    null);
  assert.equal(p.rows[0].goldDayNum,
    null);
  assert.equal(p.unassigned, 2);
});

test("洗红名 limitday 缺失显无限/空态", () => {
  const noLimit = new ConfigTables({
    NpcFunctions: { 15: { id: 15,
      param3: [{ pkval: 30,
        consume: { type: 2, count: 1 } }] } },
    NumericalIcon: {
      2: { id: 2, name: "绑定金币",
        icon: 13009 } },
  });
  const d = washRedNameSkinData({
    tables: noLimit, npcId: 15,
    washCount: 5 });
  assert.equal(d.rows[0].goldDayNum,
    "无限");
  const empty = washRedNameSkinData({
    tables, opened: false });
  assert.equal(empty.title, null);
  assert.deepEqual(empty.txt,
    ["费用", "费用"]);
  assert.equal(empty.clicks[0].send, null);
  assert.equal(empty.unassigned, 3);
  assert.equal(
    washRedNameListItemsFor(empty)(),
    null);
  assert.notEqual(
    washRedNameSkinSignature(d),
    washRedNameSkinSignature(empty));
});

test("洗红名赋值到绘制清单", () => {
  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="WashRedNameViewSkin" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
  <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin4Skin"/>
  <e:Group width="370" height="382" x="30" y="56">
    <e:Label id="goldLb0" text="" x="148" y="20"/>
    <e:Label id="goldPkvalLb0" text="" x="148" y="54"/>
    <e:Label id="goldDayNum0" text="" y="149" right="11"/>
    <e:Label id="txt0" text="" x="148" y="87"/>
    <e:Label id="goldAddCionLb0" text="" x="189" y="87"/>
    <e:Button id="goldWashBtn0" label="" x="125" y="129" skinName="Btn9Skin"/>
    <e:Image id="money1Icon0" source="13010" x="56" y="54"/>
    <e:Label id="goldLb1" text="" x="148" y="220"/>
    <e:Label id="goldPkvalLb1" text="" x="148" y="254"/>
    <e:Label id="goldDayNum1" text="" y="349" right="11"/>
    <e:Label id="txt1" text="" x="148" y="287"/>
    <e:Label id="goldAddCionLb1" text="" x="189" y="287"/>
    <e:Button id="goldWashBtn1" label="" x="125" y="329" skinName="Btn9Skin"/>
    <e:Image id="money1Icon1" source="13010" x="56" y="254"/>
  </e:Group>
</e:Skin>`);
  const frame = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ViewBgWin4Skin" xmlns:e="http://ns.egret.com/eui" width="430" height="494">
  <e:Label id="txt_name" text="" x="100" y="10"/>
</e:Skin>`);
  const btn = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="Btn9Skin" xmlns:e="http://ns.egret.com/eui" width="120" height="40">
  <e:Label id="labelDisplay" text="" x="10" y="10"/>
</e:Skin>`);
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "ViewBgWin4Skin" ? frame
      : name === "Btn9Skin" ? btn : null,
    listItemsFor: () => null,
  });
  const d = washRedNameSkinData({
    tables, recog: 7, npcId: 15,
    washCount: 1 });
  const stats = applyWashRedNameSkinData(
    list, d);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.rowItems, 2);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 0);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("goldLb0")
    .runtimeData.text, "绑定金币洗红名");
  assert.equal(byId("goldDayNum1")
    .runtimeData.text, "无限");
  assert.equal(byId("money1Icon1")
    .runtimeData.source, "13123");
  assert.equal(byId("goldWashBtn1")
    .runtimeData.send.index, 1);
});
