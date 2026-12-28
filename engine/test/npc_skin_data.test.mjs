// NPC 主窗 1:1 数据赋值测试:
// 合成 Npc/NpcFunctions/商店/功能/
// 活动/传送/任务显示 (仿真实
// 101 安家布衣/185 lookReward 空名/
// 227 寻宝秘境传送) + 皮肤镜像真实
// 结构, 真实资源核对走
// tools/check_skin_view
// npc=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  npcSkinData, npcListItemsFor,
  applyNpcSkinData, npcSkinSignature,
  NPC_TRANSMIT_TEXT,
} from "../src/npc_skin_data.mjs";

const tables = new ConfigTables({
  Npc: {
    101: { id: 101, name: "安家布衣",
      talk: "欢迎光临，有什么需要我帮忙吗？",
      funcGroup: [2, 49, 113] },
    185: { id: 185, name: "",
      talk: "|C:0xfc21ed&T:秦始皇陵|",
      lookRewardStr:
        "|E:1,&U:&C:0x28ee01&T:查看掉落|",
      lookRewardDesc: "祖玛级装备",
      funcGroup: [100] },
    227: { id: 227, name: "寻宝秘境",
      talk: "难度逐层提升",
      funcGroup: [143] },
    300: { id: 300, name: "无话NPC",
      funcGroup: [114] },
  },
  NpcFunctions: {
    2: { id: 2, funcType: 1, param1: 6,
      param2: 1 },
    49: { id: 49, funcType: 4,
      param1: 10007, param2: 702 },
    100: { id: 100, funcType: 3,
      param1: [1] },
    113: { id: 113, funcType: 3,
      param1: [174] },
    114: { id: 114, funcType: 6,
      param1: "装备洗炼",
      param2: "app.BaptismWin" },
    143: { id: 143, funcType: 3,
      param1: [236, 237, 999] },
  },
  ShopnameConfig: {
    6: { shoptype: 6, shopname: "战令商店" },
  },
  FunExhibitionConfig: {
    16: { id: 16, funName: "洗红名" },
  },
  ShowActivityidConfig: {
    5: { actID: 5, btnName: "领取礼包",
      actIDArr: [12] },
  },
  NpcTransConf: {
    1: { id: 1, sName: "前往比奇城",
      displayLevel: 0, displayZsLevel: 0,
      displayDay: 0 },
    174: { id: 174, sName: "前往天空之城",
      displayLevel: 0, displayZsLevel: 0,
      displayDay: 0, zsLevel: 1 },
    236: { id: 236, sName: "寻宝一层",
      displayLevel: 0, displayZsLevel: 0,
      displayDay: 0, random: 1 },
    237: { id: 237, sName: "寻宝二层",
      displayLevel: 99,
      displayZsLevel: 0, displayDay: 0 },
  },
  TaskDisplayConfig: {
    1: { 101: { id: 1, state: 101,
      NpcName: "[主线]初来乍到" } },
  },
});

test("NPC主窗: 101 商店+传送, 任务未命中跳过", () => {
  const d = npcSkinData({
    tables, npcId: 101, level: 30 });
  assert.equal(d.npcName, "安家布衣");
  assert.equal(d.descText,
    "欢迎光临，有什么需要我帮忙吗？");
  assert.equal(d.lookVisible, false);
  assert.deepEqual(
    d.items.map((i) => i.sName),
    ["战令商店", NPC_TRANSMIT_TEXT]);
  assert.equal(d.listVisible, true);
  assert.equal(d.transVisible, false);
  // effGrp 每项未赋值计数
  assert.equal(d.unassigned, 2);
});

test("NPC主窗: 185 空名+lookReward 富文本剥离", () => {
  const d = npcSkinData({
    tables, npcId: 185, level: 30 });
  assert.equal(d.npcName, "");
  assert.equal(d.descText, "秦始皇陵");
  assert.equal(d.lookText, "查看掉落");
  assert.equal(d.lookVisible, true);
  assert.equal(d.lookDesc, "祖玛级装备");
  assert.deepEqual(
    d.items.map((i) => i.sName),
    [NPC_TRANSMIT_TEXT]);
});

test("NPC主窗: 无 talk 摘除 descLabel 且不加回", () => {
  const d = npcSkinData({
    tables, npcId: 300, level: 30 });
  assert.equal(d.descRemoved, true);
  assert.equal(d.descText, null);
  assert.deepEqual(
    d.items.map((i) => i.sName),
    ["装备洗炼"]);
  // 摘除后重刷有 talk: 赋值脱离树
  const again = npcSkinData({
    tables, npcId: 101, level: 30,
    prev: { descRemoved: true } });
  assert.equal(again.descDetached, true);
  assert.equal(again.descText,
    "欢迎光临，有什么需要我帮忙吗？");
});

test("NPC主窗: 缺 NPC 行整窗残留", () => {
  const d = npcSkinData({
    tables, npcId: 99999, level: 30,
    prev: { npcName: "旧名",
      descText: "旧话",
      items: [{ kind: "npcFunc",
        sName: "旧项" }] } });
  assert.equal(d.npcMissing, true);
  assert.equal(d.npcName, "旧名");
  assert.equal(d.itemsResidual, true);
  assert.equal(d.items.length, 1);
  const noTable = npcSkinData({
    tables: new ConfigTables({}),
    npcId: 101 });
  assert.equal(noTable.npcConfigMissing,
    true);
  assert.equal(noTable.npcMissing, true);
});

test("NPC主窗: <25 级任务态只列任务项", () => {
  const t = new ConfigTables({
    Npc: { 90: { id: 90, name: "老兵",
      talk: "去吧", funcGroup: [2, 36] } },
    NpcFunctions: {
      2: { id: 2, funcType: 1, param1: 6 },
      36: { id: 36, funcType: 4,
        param1: 1, param2: 101 },
    },
    ShopnameConfig: {
      6: { shoptype: 6, shopname: "战令商店" },
    },
    TaskDisplayConfig: {
      1: { 101: { id: 1, state: 101,
        NpcName: "[主线]初来乍到" } },
    },
  });
  const taskInfo = { 1: { taskID: 1,
    taskState: 101 } };
  const low = npcSkinData({
    tables: t, npcId: 90, level: 10,
    taskInfo });
  assert.equal(low.taskOnly, true);
  assert.deepEqual(
    low.items.map((i) => i.sName),
    ["[主线]初来乍到"]);
  const high = npcSkinData({
    tables: t, npcId: 90, level: 30,
    taskInfo });
  assert.equal(high.taskOnly, false);
  assert.equal(high.items.length, 2);
});

test("NPC主窗: 任务显示缺行抛错截断整表", () => {
  const d = npcSkinData({
    tables, npcId: 101, level: 30,
    taskInfo: { 10007: { taskID: 10007,
      taskState: 702 } },
    prev: { items: [{ kind: "npcFunc",
      sName: "旧项" }] } });
  assert.equal(d.threwStage, "taskDisplay");
  assert.equal(d.itemsResidual, true);
  assert.equal(d.items[0].sName, "旧项");
});

test("NPC主窗: 传送态过滤/缺行/random 显形", () => {
  const d = npcSkinData({
    tables, npcId: 227, level: 30,
    transFuncId: 143 });
  assert.equal(d.transMode, true);
  assert.equal(d.listVisible, false);
  assert.equal(d.transVisible, true);
  assert.deepEqual(
    d.transItems.map((i) => i.sName),
    ["寻宝一层"]);
  assert.equal(d.transFiltered, 1);
  assert.equal(d.transMissing, 1);
  assert.equal(d.randomMutate, 1);
  assert.equal(d.unassigned, 0);
});

test("NPC主窗: funcType2/5/未知/缺行分支", () => {
  const t = new ConfigTables({
    Npc: { 1: { id: 1, name: "甲",
      talk: "话",
      funcGroup: [15, 72, 999, 98] } },
    NpcFunctions: {
      15: { id: 15, funcType: 2,
        param1: 16 },
      72: { id: 72, funcType: 5,
        param1: 5 },
      98: { id: 98, funcType: 9,
        param1: 1 },
    },
    FunExhibitionConfig: {
      16: { id: 16, funName: "洗红名" },
    },
    ShowActivityidConfig: {
      5: { actID: 5, btnName: "领取礼包",
        actIDArr: [12] },
    },
  });
  const d = npcSkinData({
    tables: t, npcId: 1, level: 30 });
  assert.deepEqual(
    d.items.map((i) => i.sName),
    ["洗红名", "领取礼包"]);
  assert.equal(d.skippedMissing, 1);
  assert.equal(d.skippedUnknown, 1);
  assert.deepEqual(d.bonusQuery,
    { sys: 25, msg: 1, actId: 12 });
});

test("NPC主窗空态/赋值到绘制清单", () => {
  const empty = npcSkinData({
    tables, opened: false });
  assert.equal(empty.npcName, null);
  assert.equal(empty.items.length, 0);
  assert.equal(empty.listVisible, false);
  // 皮肤默认 transList 可见照录
  assert.equal(empty.transVisible, true);
  assert.notEqual(npcSkinSignature(empty),
    npcSkinSignature(npcSkinData({
      tables, npcId: 101, level: 30 })));

  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="NpcSkin" width="642" xmlns:e="http://ns.egret.com/eui">
  <e:Group width="642" minHeight="300">
    <e:Image id="dragDropUI" source="bg_newNpc_png"/>
    <e:Label id="npcName" text="" x="29" y="31"/>
    <e:Label id="descLabel" text="" x="30" y="67" width="582"/>
    <e:List id="transList" itemRendererSkinName="NpcLabelRendererSkin" x="5" y="40">
      <e:layout><e:TileLayout columnWidth="288" requestedColumnCount="2"/></e:layout>
    </e:List>
    <e:List id="list" y="35" itemRendererSkinName="NpcRendererSkin" visible="false">
      <e:layout><e:VerticalLayout gap="16"/></e:layout>
    </e:List>
    <e:Label id="lookRewardLab" text="" right="42" top="36"/>
  </e:Group>
</e:Skin>`);
  const renderer = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="NpcRendererSkin" height="40" xmlns:e="http://ns.egret.com/eui">
  <e:Image width="20" height="20" source="npc_lingxing"/>
  <e:Label id="mfLabel" text="" x="29" height="40"/>
  <e:Group id="effGrp" visible="false"/>
</e:Skin>`);
  const d = npcSkinData({
    tables, npcId: 185, level: 30 });
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "NpcRendererSkin"
        ? renderer : null,
    listItemsFor: npcListItemsFor(d),
  });
  const stats = applyNpcSkinData(list, d);
  assert.equal(stats.funcItems, 1);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("npcName")
    .runtimeData.text, "");
  assert.equal(byId("descLabel")
    .runtimeData.text, "秦始皇陵");
  assert.equal(byId("lookRewardLab")
    .visible, true);
  assert.equal(byId("list").visible, true);
  assert.equal(byId("transList").visible,
    false);
  const mf = list.items.find(
    (i) => i.id === "mfLabel");
  assert.equal(mf.runtimeData.text,
    NPC_TRANSMIT_TEXT);
  assert.equal(mf.runtimeData.richText,
    `<u>${NPC_TRANSMIT_TEXT}</u>`);
});
