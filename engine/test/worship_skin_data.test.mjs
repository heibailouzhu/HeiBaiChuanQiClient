// 膜拜面板 1:1 数据赋值测试: 合成
// WorshipMainConfig 6 行 + 膜拜榜
// (26/65 形) + 活动 times + 单职业
// 移位/隐藏 + 皮肤镜像真实结构
// (WorshipWinSkin/WorshipItemSkin 的
// id 与默认与真实皮肤一致), 真实
// 资源核对走 tools/check_skin_view.mjs
// worship=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  worshipSkinData, worshipListItemsFor,
  applyWorshipSkinData, worshipSkinSignature,
  worshipIndexForSexjob,
} from "../src/worship_skin_data.mjs";

const NAMES = ["玛法战神", "玛法魔君",
  "玛法天尊", "玛法战姬", "玛法魔灵",
  "玛法仙姬"];
const tables = new ConfigTables({
  WorshipMainConfig: Object.fromEntries(
    NAMES.map((name, i) => [i + 1, {
      id: i + 1, name,
      background: `Worship_${i % 3 + 1}_`
        + `${i < 3 ? 0 : 1}`,
      Reward: [{ id: 13, type: 13,
        count: 100000 }],
    }])),
});
const activity = (times) => ({
  getActivityInfo: (id) => id === 5
    ? { id, info: { times } } : null,
});
const rankList = {
  type: 4,
  list: [
    { sexjob: "1", name: "甲",
      otherInfo: { equips: [] } },
    { sexjob: "1003", name: "乙" },
    { sexjob: "2", name: "丙" },
  ],
};

test("膜拜数据: 六项配置名/标题图/次数", () => {
  const data = worshipSkinData({
    tables, activity: activity(2),
    rankList, gameMode: 0 });
  assert.equal(data.title, "膜拜");
  assert.equal(data.actID, 5);
  assert.equal(data.singleJob, false);
  assert.deepEqual(data.items.map(
    (i) => i.titleSource),
    ["kf_mb_dynz", "kf_mb_dynf",
     "kf_mb_dynd", "kf_mb_dyvz",
     "kf_mb_dyvf", "kf_mb_dyvd"]);
  assert.equal(data.items[0].playName,
    "玛法战神:甲");
  assert.equal(data.items[0].hasOtherInfo,
    true);
  assert.equal(data.items[5].playName,
    "玛法仙姬:乙");
  assert.equal(data.items[1].playName,
    "玛法魔君:丙");
  assert.equal(data.items[2].playName,
    "玛法天尊"); // 无榜行保持配置名
  assert.deepEqual(data.items.map(
    (i) => i.countText),
    Array(6).fill("次数:2"));
  assert.equal(data.rankAssigned, 3);
  assert.equal(data.countAssigned, 6);
  assert.equal(data.modelUnassigned, 1);
  assert.equal(data.effectUnassigned, 5);
  assert.equal(data.unassigned, 6);
});

test("膜拜下标公式: sexjob 字符串强制", () => {
  assert.equal(worshipIndexForSexjob("1"), 0);
  assert.equal(worshipIndexForSexjob("3"), 2);
  assert.equal(worshipIndexForSexjob("1001"), 3);
  assert.equal(worshipIndexForSexjob("1003"), 5);
  assert.equal(worshipIndexForSexjob("1000"), 999);
  assert.equal(worshipIndexForSexjob("0"), -1);
});

test("膜拜榜: type 不符忽略/越界计数不中断", () => {
  const wrong = worshipSkinData({
    tables, gameMode: 0,
    rankList: { type: 9, list: rankList.list } });
  assert.equal(wrong.rankTypeIgnored, 1);
  assert.equal(wrong.rankAssigned, 0);
  const bad = worshipSkinData({
    tables, gameMode: 0,
    rankList: { type: 4, list: [
      { sexjob: "1000", name: "越界" },
      { sexjob: "1", name: "甲" },
      { sexjob: "1", name: "后覆盖" },
    ] } });
  assert.equal(bad.invalidRank, 1);
  assert.equal(bad.rankAssigned, 2);
  assert.equal(bad.items[0].playName,
    "玛法战神:后覆盖");
});

test("膜拜次数: info 缺失/times<0 不赋值", () => {
  for (const act of [null, activity(-1),
      { getActivityInfo: () => null },
      { getActivityInfo: () =>
        ({ id: 5, info: null }) }]) {
    const data = worshipSkinData({
      tables, activity: act, gameMode: 0 });
    assert.equal(data.countAssigned, 0);
    assert.equal(data.countUnassigned, 6);
    assert.ok(data.items.every(
      (i) => i.countText === null));
  }
  const zero = worshipSkinData({
    tables, activity: activity(0),
    gameMode: 0 });
  assert.equal(zero.items[0].countText, "次数:0");
});

test("膜拜单职业: 战士移位/其余隐藏未初始化", () => {
  const data = worshipSkinData({
    tables, activity: activity(1),
    rankList, gameMode: 1 });
  assert.equal(data.singleJob, true);
  assert.deepEqual(data.items.map(
    (i) => i.visible),
    [true, false, false, true, false, false]);
  assert.deepEqual([data.items[0].x,
    data.items[0].y], [135, 150]);
  assert.deepEqual([data.items[3].x,
    data.items[3].y], [445, 150]);
  assert.equal(data.items[1].initialized, false);
  assert.equal(data.items[1].playName, null);
  assert.equal(data.items[1].titleSource, null);
  // 榜行丙 (sexjob2) 单职业跳过
  assert.equal(data.rankSkippedSingleJob, 2);
  assert.equal(data.rankAssigned, 1);
  assert.equal(data.countAssigned, 2);
});

test("膜拜缺配置/gameMode 未知计数显形", () => {
  const empty = worshipSkinData({});
  assert.equal(empty.actID, 5);
  assert.equal(empty.gameModeUnknown, 1);
  assert.equal(empty.missingConf, 6);
  assert.equal(empty.nameUnassigned, 6);
  const partial = worshipSkinData({
    tables: new ConfigTables({
      WorshipMainConfig: { 1: {
        id: 1, name: "玛法战神",
        background: "Worship_1_0" } } }),
    gameMode: 0 });
  assert.equal(partial.missingRow, 5);
  assert.equal(partial.missingConf, 0);
  // open 入参真值覆盖 actID
  assert.equal(worshipSkinData({
    tables, actID: 36, gameMode: 0 }).actID, 36);
  assert.equal(worshipSkinData({
    tables, actID: 0, gameMode: 0 }).actID, 5);
});

test("膜拜签名/List 无展开项", () => {
  const data = worshipSkinData({
    tables, gameMode: 0 });
  assert.equal(worshipListItemsFor(data)(), null);
  assert.equal(worshipSkinSignature(null), "none");
  assert.ok(worshipSkinSignature(data)
    .includes("玛法战神"));
});

// 皮肤镜像: 结构/id/默认同真实
// WorshipWinSkin + WorshipItemSkin
const ITEM_SKIN = `<e:Skin class="WorshipItemSkin" width="282" height="270" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
  <e:Group width="282" height="270">
    <e:Image source="Act_mobai_jsbg_png" left="0" right="0" top="0" bottom="0"/>
    <e:Group id="modelGroup" width="450" height="525">
      <e:Image name="bg" source=""/>
      <e:Image name="cloth" source=""/>
      <e:Image name="arm" source=""/>
      <e:Image name="helmet" source=""/>
    </e:Group>
    <e:Image id="imgTitle" source="kf_mb_dynd" y="55" x="15"/>
    <e:Group id="playEff" x="145" y="219"/>
    <e:Label id="playName" text="我的的 " size="18" x="61" y="20"/>
    <e:Button id="worship" label="膜  拜" x="98" y="218"/>
    <e:Label id="count" text="" size="15" x="212" y="232"/>
    <e:Button id="check" label="" x="22" y="217"/>
  </e:Group>
</e:Skin>`;
const WIN_SKIN = `<e:Skin class="WorshipWinSkin" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*" width="912" height="646">
  <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin1Skin"/>
  <e:Group width="858" x="27" y="61">
    <e:Image source="worship_bg_jpg" width="860" height="555"/>
    ${[0, 1, 2, 3, 4, 5].map((s) =>
      `<app:WorshipItem id="item${s}" skinName="WorshipItemSkin" width="282" height="270" x="${[2, 289, 576][s % 3]}" y="${s < 3 ? 5 : 280}"/>`).join("\n")}
  </e:Group>
</e:Skin>`;
const FRAME_SKIN = `<e:Skin class="ViewBgWin1Skin" xmlns:e="http://ns.egret.com/eui" width="912" height="646">
  <e:Label id="txt_name" text="" size="24" x="400" y="10"/>
</e:Skin>`;

test("膜拜赋值到绘制清单: 标题/名字/次数/显隐", () => {
  const skins = {
    WorshipItemSkin: parseExmlSkin(ITEM_SKIN),
    ViewBgWin1Skin: parseExmlSkin(FRAME_SKIN),
  };
  const list = buildDrawList(
    parseExmlSkin(WIN_SKIN),
    { skinFor: (n) => skins[n] ?? null });
  const data = worshipSkinData({
    tables, activity: activity(2),
    rankList, gameMode: 0 });
  const stats = applyWorshipSkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.visibleItems, 6);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("txt_name").label.text, "膜拜");
  const names = list.items.filter(
    (i) => i.id === "playName")
    .map((i) => i.label.text);
  assert.deepEqual(names, [
    "玛法战神:甲", "玛法魔君:丙", "玛法天尊",
    "玛法战姬", "玛法魔灵", "玛法仙姬:乙"]);
  const counts = list.items.filter(
    (i) => i.id === "count")
    .map((i) => i.label.text);
  assert.deepEqual(counts, Array(6).fill("次数:2"));
  const titles = list.items.filter(
    (i) => i.id === "imgTitle")
    .map((i) => i.image.source);
  assert.deepEqual(titles, [
    "kf_mb_dynz", "kf_mb_dynf", "kf_mb_dynd",
    "kf_mb_dyvz", "kf_mb_dyvf", "kf_mb_dyvd"]);
});

test("膜拜单职业绘制: 隐藏项 effectiveVisible", () => {
  const skins = {
    WorshipItemSkin: parseExmlSkin(ITEM_SKIN),
    ViewBgWin1Skin: parseExmlSkin(FRAME_SKIN),
  };
  const list = buildDrawList(
    parseExmlSkin(WIN_SKIN),
    { skinFor: (n) => skins[n] ?? null });
  const data = worshipSkinData({
    tables, activity: activity(1),
    gameMode: 1 });
  const stats = applyWorshipSkinData(list, data);
  assert.equal(stats.visibleItems, 2);
  const item1 = list.items.find(
    (i) => i.id === "item1");
  assert.equal(item1.visible, false);
  assert.equal(item1.effectiveVisible, false);
  const item0 = list.items.find(
    (i) => i.id === "item0");
  assert.equal(item0.effectiveVisible, true);
  // 移位增量 x+133 y+145
  assert.equal(item0.runtimeData.x, 135);
  assert.equal(item0.runtimeData.y, 150);
});
