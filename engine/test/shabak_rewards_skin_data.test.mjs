// 沙巴克奖励面板 1:1 数据赋值测试:
// 合成 NoticeConfig/StdItems/
// NumericalIcon (仿真实 id4 三件
// 950/1031/1032 与 icon/quality/
// itemEff) + 皮肤镜像真实结构
// (ShabakRewardsWinSkin 的 id 与
// 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view
// shabakrewards=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  shabakRewardsSkinData,
  shabakRewardsListItemsFor,
  applyShabakRewardsSkinData,
  shabakRewardsSkinSignature,
  SHABAK_RECEIVE_RICH,
} from "../src/shabak_rewards_skin_data.mjs";

const tables = new ConfigTables({
  NoticeConfig: {
    4: { position: 4, ActivityID: 13,
      ActivityID2: 41,
      showreward: [
        { id: 950, type: 0, count: 1 },
        { id: 1031, type: 0, count: 1 },
        { id: 1032, type: 0, count: 1 },
      ] },
  },
  StdItems: {
    950: { id: 950, name: "称号",
      icon: 479, showQuality: 5,
      itemEff: 5 },
    1031: { id: 1031,
      name: "四象佩饰自选箱",
      icon: 13495, showQuality: 0 },
    1032: { id: 1032,
      name: "八卦佩饰自选箱",
      icon: 13496, showQuality: 0 },
  },
  NumericalIcon: {
    4: { id: 4, name: "元宝",
      icon: 13123 },
  },
});

test("沙巴克奖励: 真实 id4 三件+两名赋值", () => {
  const d = shabakRewardsSkinData({
    tables,
    pair26: { a: "城主甲", b: "行会乙" } });
  assert.equal(d.playerName, "城主甲");
  assert.equal(d.guildName, "行会乙");
  assert.equal(d.namesAssigned, true);
  assert.equal(d.receiveText, "领取奖励");
  // 畸形富文本串照录
  assert.equal(d.receiveRich,
    "<a><u>领取奖励<u></a>");
  assert.equal(SHABAK_RECEIVE_RICH,
    d.receiveRich);
  assert.deepEqual(d.querySend,
    { sys: 10, msg: 25 });
  assert.deepEqual(d.receiveSend,
    { sys: 10, msg: 24 });
  assert.equal(d.rewards.length, 3);
  assert.equal(d.rewards[0].bgSource,
    "quality_5");
  assert.equal(d.rewards[0].iconSource,
    "479");
  // count1 不显数量
  assert.equal(d.rewards[0].countText, "");
  assert.equal(d.rewards[0].itemEff, true);
  assert.equal(d.rewards[1].bgSource,
    "quality_0");
  assert.equal(d.rewards[1].iconSource,
    "13495");
  assert.equal(d.rewards[2].iconSource,
    "13496");
  assert.equal(d.noticeMissing, false);
  // 未赋值仅 950 的 itemEff 特效
  assert.equal(d.unassigned, 1);
});

test("沙巴克奖励空串: 两名显暂无", () => {
  const d = shabakRewardsSkinData({
    tables, pair26: ["", ""] });
  assert.equal(d.playerName, "暂无");
  assert.equal(d.guildName, "暂无");
  assert.equal(d.namesAssigned, true);
  assert.equal(d.unassigned, 1);
});

test("沙巴克奖励 10/26 未下发: 名单未赋值", () => {
  const d = shabakRewardsSkinData({
    tables });
  assert.equal(d.playerName, null);
  assert.equal(d.guildName, null);
  assert.equal(d.namesAssigned, false);
  // 奖励照常赋值, 未赋值=两名+特效
  assert.equal(d.rewards.length, 3);
  assert.equal(d.unassigned, 3);
});

test("沙巴克奖励松比较: 0 暂无/null 拼串", () => {
  const d = shabakRewardsSkinData({
    tables, pair26: { a: 0, b: null } });
  assert.equal(d.playerName, "暂无");
  assert.equal(d.guildName, "null");
  const u = shabakRewardsSkinData({
    tables,
    pair26: { a: undefined, b: "行会" } });
  assert.equal(u.playerName, "undefined");
  assert.equal(u.guildName, "行会");
});

test("沙巴克奖励缺 Notice 行: 列表残留", () => {
  const prev = shabakRewardsSkinData({
    tables,
    pair26: { a: "城主甲", b: "行会乙" } });
  const d = shabakRewardsSkinData({
    tables, noticeId: 99999,
    pair26: { a: "新城主", b: "新行会" },
    prev });
  assert.equal(d.noticeMissing, true);
  assert.equal(d.rewardsResidual, true);
  assert.equal(d.rewards.length, 3);
  assert.equal(d.playerName, "新城主");
  const fresh = shabakRewardsSkinData({
    tables, noticeId: 99999,
    pair26: { a: "新城主", b: "新行会" } });
  assert.equal(fresh.rewards.length, 0);
  assert.equal(fresh.rewardsResidual, false);
  // 名单残留: close 不清, 重开未下发
  const reopen = shabakRewardsSkinData({
    tables, prev });
  assert.equal(reopen.namesResidual, true);
  assert.equal(reopen.playerName, "城主甲");
  assert.equal(reopen.unassigned, 1);
});

test("沙巴克奖励 showreward 缺失清空/非数组", () => {
  const noShow = new ConfigTables({
    NoticeConfig: { 4: { position: 4 } },
    StdItems: {}, NumericalIcon: {},
  });
  const d = shabakRewardsSkinData({
    tables: noShow,
    pair26: { a: "甲", b: "乙" } });
  assert.equal(d.showrewardMissing, true);
  assert.equal(d.noticeMissing, false);
  assert.equal(d.rewards.length, 0);
  const bad = new ConfigTables({
    NoticeConfig: {
      4: { showreward: { id: 950 } } },
    StdItems: {}, NumericalIcon: {},
  });
  const b = shabakRewardsSkinData({
    tables: bad,
    pair26: { a: "甲", b: "乙" } });
  assert.equal(b.showrewardInvalid, true);
  assert.equal(b.rewards.length, 0);
  const noTable = shabakRewardsSkinData({
    tables: new ConfigTables({}),
    pair26: { a: "甲", b: "乙" } });
  assert.equal(noTable.noticeConfigMissing,
    true);
  assert.equal(noTable.noticeMissing, true);
});

test("沙巴克奖励格分支: 货币/缺行/count", () => {
  const t = new ConfigTables({
    NoticeConfig: { 4: { showreward: [
      { type: 4, id: 999, count: 100 },
      { type: 0, id: 99999, count: 2 },
      { type: "0", id: 950, count: 3 },
    ] } },
    StdItems: {
      950: { id: 950, name: "称号",
        icon: 479, showQuality: 5,
        iseffect: 2 },
    },
    NumericalIcon: {
      4: { id: 4, name: "元宝",
        icon: 13123 },
    },
  });
  const d = shabakRewardsSkinData({
    tables: t, pair26: { a: "甲", b: "乙" } });
  // type!=0 忽略 id 查 NumericalIcon[4]
  assert.equal(d.rewards[0].bgSource,
    "quality_0");
  assert.equal(d.rewards[0].iconSource,
    "13123");
  assert.equal(d.rewards[0].countText,
    "100");
  // 缺 StdItems 行整格未赋值
  assert.equal(d.rewards[1].missingConf,
    true);
  assert.equal(d.rewards[1].bgSource, null);
  // type "0" 松比较走物品分支
  assert.equal(d.rewards[2].bgSource,
    "quality_5");
  assert.equal(d.rewards[2].imgNuSource,
    "yan_2");
  assert.equal(d.rewards[2].imgNuVisible,
    true);
  assert.equal(d.missingConf, 1);
  assert.equal(d.unassigned, 1);
});

test("沙巴克奖励空态/赋值到绘制清单", () => {
  const empty = shabakRewardsSkinData({
    tables, opened: false });
  assert.equal(empty.playerName, null);
  assert.equal(empty.rewards.length, 0);
  assert.equal(empty.querySend, null);
  assert.equal(empty.receiveSend, null);
  // initUI 已跑: receiveLab 已赋
  assert.equal(empty.receiveText, "领取奖励");
  assert.equal(empty.unassigned, 2);
  assert.notEqual(
    shabakRewardsSkinSignature(empty),
    shabakRewardsSkinSignature(
      shabakRewardsSkinData({ tables })));

  const skin = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ShabakRewardsWinSkin" xmlns:e="http://ns.egret.com/eui" width="641" height="326">
  <e:Image id="dragDropUI" source="bg_newNpc_png"/>
  <e:Button id="btn_close" label="" y="-11" width="60" x="624"/>
  <e:Label id="guildName" text="暂无" x="187" y="75"/>
  <e:Label id="playerName" text="暂无" x="187" y="108"/>
  <e:List id="rewardsList" x="35" y="238" itemRendererSkinName="ItemBaseSkin">
    <e:layout><e:HorizontalLayout/></e:layout>
  </e:List>
  <e:Label id="receiveLab" text="领取奖励" x="43" y="11"/>
</e:Skin>`);
  const itemBase = parseExmlSkin(`<?xml version="1.0"?>
<e:Skin class="ItemBaseSkin" width="60" height="60" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="itemBg" source="quality_1"/>
  <e:Image id="itemIcon" source="11000" width="60" height="60"/>
  <e:Image id="compareImg" source="quality_sheng" visible="false"/>
  <e:Label id="itemCount" text="30"/>
  <e:Image id="imgNuBg" source="yan_1" visible="false"/>
  <e:Image id="bestEquip" source="quality_jipin" visible="false"/>
  <e:BitmapLabel id="starLabel" text="" visible="false"/>
</e:Skin>`);
  const d = shabakRewardsSkinData({
    tables,
    pair26: { a: "城主甲", b: "行会乙" } });
  const list = buildDrawList(skin, {
    skinFor: (name) =>
      name === "ItemBaseSkin"
        ? itemBase : null,
    listItemsFor:
      shabakRewardsListItemsFor(d),
  });
  const stats = applyShabakRewardsSkinData(
    list, d);
  assert.equal(stats.rewardItems, 3);
  assert.equal(stats.namesAssigned, true);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.unassigned, 1);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("playerName")
    .runtimeData.text, "城主甲");
  assert.equal(byId("guildName")
    .runtimeData.text, "行会乙");
  assert.equal(byId("receiveLab")
    .runtimeData.send.msg, 24);
  const icons = list.items.filter(
    (i) => i.id === "itemIcon")
    .map((i) => i.runtimeData?.source);
  assert.deepEqual(icons,
    ["479", "13495", "13496"]);
});
