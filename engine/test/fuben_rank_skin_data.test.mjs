// web/fuben 排行/奖励五皮肤 1:1
// 数据赋值测试: FuBenRankView 父窗 +
// FubenRankPagView 排行页 +
// FubenRankItemView 排行行 +
// FubenScoreView 奖励页 +
// FubenScoreItemView 奖励行,
// check fubenrank=sample[0-4|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FUBEN_RANK_SKINS,
  FUBEN_RANK_SAMPLE_DATA,
  FUBEN_RANK_COLOR,
  fubenRankSkinData,
  fubenRankListItemsFor,
  applyFubenRankSkinData,
  fubenRankSkinSignature,
} from "../src/fuben_rank_skin_data.mjs";

const parent = (arg, params = {}, prev,
    event = "open") =>
  fubenRankSkinData({ event,
    params: { arg, ...params }, prev });
const pag = (params = {}, prev, event = "open") =>
  fubenRankSkinData({ skin: "FubenRankPagSkin",
    event, params, prev });
const rankItem = (data, params = {}, prev) =>
  fubenRankSkinData({ skin: "FubenRankItemSkin",
    event: "dataChanged",
    params: { data, ...params }, prev });
const score = (arg, params = {}, prev,
    event = "open") =>
  fubenRankSkinData({ skin: "FubenScoreSkin",
    event, params: { arg, ...params }, prev });
const scoreItem = (data, params = {}, prev,
    event = "dataChanged") =>
  fubenRankSkinData({ skin: "FubenScoreItemSkin",
    event, params: { data, ...params }, prev });

test("皮肤元数据: 五皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(Object.keys(FUBEN_RANK_SKINS).length, 5);
  const r = FUBEN_RANK_SKINS.FubenRankSkin;
  assert.equal(r.host, "app.FuBenRankView");
  assert.equal(r.width, 456);
  assert.equal(r.height, 580);
  assert.equal(r.exmlRefs, 0);
  assert.equal(r.jsRefs, 1);
  const p = FUBEN_RANK_SKINS.FubenRankPagSkin;
  assert.equal(p.host, "app.FubenRankPagView");
  assert.equal(p.width, 382);
  assert.equal(p.parts.label3.text, "角色名称");
  const ri = FUBEN_RANK_SKINS.FubenRankItemSkin;
  assert.equal(ri.host, "app.FubenRankItemView");
  assert.equal(ri.height, 39);
  assert.equal(ri.parts.bg.source, "bg_quyu_1");
  const s = FUBEN_RANK_SKINS.FubenScoreSkin;
  assert.equal(s.host, "app.FubenScoreView");
  assert.equal(s.parts.label1.text, "积分");
  const si = FUBEN_RANK_SKINS.FubenScoreItemSkin;
  assert.equal(si.host, "app.FubenScoreItemView");
  assert.equal(si.exmlRefs, 2);
  assert.equal(si.parts.numLabel.text, "60");
  assert.equal(si.parts.rankImage.visible, false);
});

test("父窗 open actId38: 两页签/标题积分排行/我的排名积分", () => {
  const d = parent([700, 4, 3, 38]);
  assert.equal(d.actId, 38);
  assert.deepEqual(d.pagAry,
    ["scoreRank", "rankReward"]);
  assert.deepEqual(d.tabData,
    ["actpm_tab_pm", "actpm_tab_jf"]);
  assert.equal(d.selectedIndex, 0);
  assert.equal(d.title, "积分排行");
  assert.equal(d.pages.scoreRank.visible, true);
  assert.equal(d.pages.scoreRank.label3, "角色名");
  assert.equal(d.parts.myRank.text, "我的排名：4");
  assert.equal(d.parts.myScore.text, "我的积分：700");
  assert.equal(d.parts.myShaBakScore.visible, false);
  assert.ok(d.effects.includes(
    "observe:post_MyRankData->updateMyRank"));
});

test("父窗 open actId11/24 两页签, 其他 actId 三页签", () => {
  for (const id of [11, 24])
    assert.equal(parent([0, 0, 3, id]).pagAry.length, 2);
  const d = parent([0, 0, 3, 4]);
  assert.deepEqual(d.pagAry,
    ["scoreRank", "rankReward", "rcorReward"]);
  assert.equal(d.tabData[2], "actpm_tab_jl");
});

test("父窗 open e[2] 非3: 只复位三标签, 其余残留", () => {
  const first = parent([700, 4, 3, 38]);
  const d = parent([1, 2, 8, 99], {}, first);
  assert.equal(d.actId, 38);
  assert.equal(d.title, "积分排行");
  assert.equal(d.parts.myRank.text, "我的排名：4");
  assert.equal(d.parts.myShaBakScore.text, "");
  assert.equal(d.parts.myRank.visible, true);
});

test("父窗切页签 rankReward: 38 参与奖行追加/标签", () => {
  let d = parent([700, 4, 3, 38]);
  d = parent(null, { selectedIndex: 1 }, d,
    "updatePag");
  assert.equal(d.title, "排名奖励");
  assert.equal(d.pages.scoreRank.visible, false);
  assert.equal(d.pages.rankReward.visible, true);
  assert.equal(d.pages.rankReward.label1, "排名");
  assert.equal(d.pages.rankReward.label2, "奖励");
  assert.equal(d.pages.rankReward.rows.length, 4);
  assert.equal(d.pages.rankReward.rows[3].rank,
    "参与奖");
  assert.equal(
    d.pages.rankReward.rows[3].awards.length, 1);
});

test("父窗切回已创建页不重开: open 效果只一次", () => {
  let d = parent([700, 4, 3, 38]);
  d = parent(null, { selectedIndex: 1 }, d,
    "updatePag");
  d = parent(null, { selectedIndex: 0 }, d,
    "updatePag");
  assert.equal(d.effects.filter((e) =>
    e.startsWith("FubenRankPagView.open")).length, 1);
  assert.equal(d.pages.scoreRank.visible, true);
});

test("父窗 rcorReward: phaseAward 行/积分奖励标题", () => {
  let d = parent([0, 0, 3, 4]);
  d = parent(null, { selectedIndex: 2 }, d,
    "updatePag");
  assert.equal(d.title, "积分奖励");
  assert.equal(d.pages.rcorReward.label1, "积分");
  assert.equal(d.pages.rcorReward.rows.length, 2);
  assert.equal(d.pages.rcorReward.rows[0].value, 50);
});

test("父窗配置缺失: 奖励页已创建但未 open", () => {
  let d = parent([0, 0, 3, 4],
    { detailConf: null });
  d = parent(null, { selectedIndex: 1 },
    { ...d }, "updatePag");
  // prev 克隆后 detailConf 不在状态, 缺省样本;
  // 直接 openPag 带 null 核对
  const d2 = parent(null,
    { actId: 4, page: "rankReward",
      detailConf: null }, null, "openPag");
  assert.equal(d2.pages.rankReward.opened, false);
  assert.equal(d2.pages.rankReward.rows, null);
  assert.equal(d.pages.rankReward.visible, true);
});

test("父窗 killReward 死分支: pagAry 不含, 直达可开", () => {
  const d0 = parent([0, 0, 3, 11]);
  assert.ok(!d0.pagAry.includes("killReward"));
  const d = parent(null, { actId: 11,
    page: "killReward",
    detailConf: { killaward: {
      1: { value: 1, awards: [] } } } },
    null, "openPag");
  assert.equal(d.pages.killReward.opened, true);
  assert.equal(d.pages.killReward.label1, "");
  assert.equal(d.pages.killReward.label2, "奖励");
});

test("父窗 actId26 沙巴克: 行会文案/三页签/setLabVis", () => {
  let d = parent([500, 2, 3, 26],
    { detailConf: null });
  assert.equal(d.pagAry.length, 3);
  assert.equal(d.pages.scoreRank.label3, "行会名");
  assert.equal(d.parts.myRank.text, "我的行会排名:2");
  assert.equal(d.parts.myScore.text, "我的行会积分:500");
  assert.ok(d.effects.some((e) =>
    e.includes("post_shaBakNextArard")));
  d = parent(null, { selectedIndex: 2,
    detailConf: null }, d, "updatePag");
  assert.equal(d.parts.myRank.visible, false);
  assert.equal(d.parts.myScore.visible, false);
  assert.equal(d.parts.myShaBakScore.visible, true);
  d = parent(null, { selectedIndex: 1,
    detailConf: null }, d, "updatePag");
  assert.equal(d.parts.myRank.visible, true);
  assert.equal(d.parts.myShaBakScore.visible, false);
});

test("父窗 updateShaBakBoxSorce 与 updateMyRank 抛错", () => {
  const d = parent([321], { actId: 26 }, null,
    "updateShaBakBoxSorce");
  assert.equal(d.parts.myShaBakScore.text,
    "我的积分：321");
  const bad = parent(null, {}, null, "updateMyRank");
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "updateMyRank:e[1]");
});

test("父窗 updatePag 越界全隐标题残留, pagAry 空抛", () => {
  let d = parent([700, 4, 3, 38]);
  d = parent(null, { selectedIndex: 9 }, d,
    "updatePag");
  assert.equal(d.pages.scoreRank.visible, false);
  assert.equal(d.title, "积分排行");
  const empty = parent(null,
    { selectedIndex: 0 }, null, "updatePag");
  assert.equal(empty.threw, true);
  assert.equal(empty.throwStage,
    "updatePag:pagAry.length");
});

test("父窗 close: 子页关闭/pagAry null, 再 close 抛", () => {
  let d = parent([700, 4, 3, 38]);
  d = parent(null, {}, d, "close");
  assert.equal(d.pagAry, null);
  assert.equal(d.tabData, null);
  assert.ok(d.effects.includes("close:scoreRank"));
  assert.equal(d.actId, 38);
  const again = parent(null, {}, d, "close");
  assert.equal(again.threw, true);
  assert.equal(again.throwStage, "close:pagAry.length");
});

test("排行页 open: 标签/覆盖皮肤/立即拉+5秒定时", () => {
  const d = pag({ arg: [38],
    currentActConf: { ActivityType: 26 } });
  assert.equal(d.pagActId, 38);
  assert.equal(d.parts.label1.text, "排名");
  assert.equal(d.parts.label3.text, "角色名");
  assert.equal(d.parts.label2.text, "积分");
  assert.deepEqual(d.rankRows, []);
  assert.ok(d.effects.some((e) =>
    e.includes("FubenRankItemSkin(覆盖")));
  assert.ok(d.effects.includes(
    "send_0_23:1008,50,null,0透出"));
  assert.ok(d.effects.includes(
    "timer:5000:sendRank(repeat)"));
});

test("排行页 open arg 假残留 _actID, 26 行会名", () => {
  const first = pag({ arg: [26] });
  assert.equal(first.parts.label3.text, "行会名");
  assert.ok(first.effects.includes(
    "send_26_72:CrossServerShabak,50透出"));
  const d = pag({ arg: [0] }, first);
  assert.equal(d.pagActId, 26);
});

test("排行页定时器已存在: 不立即拉不重设", () => {
  const d = pag({ arg: [38], timerExists: true,
    currentActConf: { ActivityType: 26 } });
  assert.ok(!d.effects.some((e) =>
    e.startsWith("send_0_23")));
  assert.equal(d.timerRunning, true);
});

test("sendRank 类型映射: Inspire/WorldBoss wboss 等", () => {
  const cases = [[8, 1002], [25, 1002], [11, 1003],
    [17, 1005], [19, 1006], [18, 1007],
    [26, 1008], [3, 1001]];
  for (const [type, want] of cases) {
    const d = pag({ actId: 4,
      currentActConf: { ActivityType: type } },
      null, "sendRank");
    assert.ok(d.effects.includes(
      `send_0_23:${want},50,null,0透出`),
      `type ${type}`);
  }
  const none = pag({ actId: 4,
    currentActConf: null }, null, "sendRank");
  assert.ok(none.effects.includes(
    "send_0_23:1001,50,null,0透出"));
});

test("setRankListData: 类型白名单/忽略残留/e[1] 缺失抛", () => {
  let d = pag({ arg: [38],
    currentActConf: { ActivityType: 26 } });
  d = pag({ arg: [1008,
    { list: FUBEN_RANK_SAMPLE_DATA.rankRows }] },
    d, "setRankListData");
  assert.equal(d.rankRows.length, 4);
  const keep = pag({ arg: [999, { list: [] }] },
    d, "setRankListData");
  assert.equal(keep.rankRows.length, 4);
  const bad = pag({ arg: [1001, null] },
    d, "setRankListData");
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage,
    "setRankListData:e[1].list");
});

test("updateShabakRankList 无条件替换, close 清列表定时", () => {
  let d = pag({ arg: [38],
    currentActConf: { ActivityType: 26 } });
  d = pag({ arg: [{ rank: 1 }] }, d,
    "updateShabakRankList");
  assert.equal(d.rankRows.length, 1);
  d = pag({}, d, "close");
  assert.equal(d.rankRows, null);
  assert.equal(d.timerRunning, false);
  assert.equal(d.parts.label1.text, "排名");
});

test("排行行前三名: 奖牌图/颜色/奇偶底图", () => {
  const d1 = rankItem(
    { rank: 1, name: "甲", level: 1000 },
    { itemIndex: 0 });
  assert.equal(d1.parts.bg.source, "bg_quyu_2");
  assert.equal(d1.parts.rankImage.visible, true);
  assert.equal(d1.parts.rankImage.source, "Act_pm_1");
  assert.equal(d1.parts.numLabel.visible, false);
  assert.equal(d1.parts.label1.textColor,
    FUBEN_RANK_COLOR[1]);
  assert.equal(d1.parts.label1.text, "甲");
  assert.equal(d1.parts.label2.text, 1000);
  const d2 = rankItem(
    { rank: "2", name: "乙", level: 900 },
    { itemIndex: 1 });
  assert.equal(d2.parts.bg.source, "bg_quyu_1");
  assert.equal(d2.parts.rankImage.source, "Act_pm_2");
  assert.equal(d2.parts.label2.textColor,
    FUBEN_RANK_COLOR[2]);
  const d3 = rankItem({ rank: 3, name: "丙",
    level: 800 }, { itemIndex: 2 });
  assert.equal(d3.parts.label1.textColor,
    0x28ee01);
});

test("排行行第四名起: numLabel 显/默认色", () => {
  const d = rankItem({ rank: 4, name: "丁",
    level: 700 }, { itemIndex: 3 });
  assert.equal(d.parts.numLabel.visible, true);
  assert.equal(d.parts.numLabel.text, "4");
  assert.equal(d.parts.rankImage.visible, false);
  assert.equal(d.parts.label1.textColor,
    FUBEN_RANK_COLOR.other);
});

test("排行行 rank 缺失 undefined 文本, data 缺失抛", () => {
  const d = rankItem({ name: "甲", level: 1 });
  assert.equal(d.parts.numLabel.text, "undefined");
  const bad = rankItem(null, { itemIndex: 1 });
  assert.equal(bad.threw, true);
  assert.equal(bad.parts.bg.source, "bg_quyu_1");
  assert.equal(bad.parts.numLabel.visible, false);
});

test("排行行逃脱: EscapeRoleInfo 含 playerId 改已逃脱", () => {
  const d = rankItem(
    { rank: 4, name: "丁", level: 700,
      playerId: 14 },
    { rankModelType: 1008,
      escapeRoleInfo: [14] });
  assert.equal(d.parts.label2.text, "已逃脱");
  const keep = rankItem(
    { rank: 4, name: "丁", level: 700,
      playerId: 15 },
    { rankModelType: 1008,
      escapeRoleInfo: [14] });
  assert.equal(keep.parts.label2.text, 700);
  const bad = rankItem(
    { rank: 4, name: "丁", level: 700,
      playerId: 14 },
    { rankModelType: 1008 });
  assert.equal(bad.threw, true);
  assert.equal(bad.parts.label1.text, "丁");
});

test("奖励页 open: 行/标签直赋, rankLabel 不赋值", () => {
  const rows = [{ rank: "1", awards: [] }];
  const d = score([rows, "排名", "奖励"]);
  assert.equal(d.scoreRows, rows);
  assert.equal(d.parts.label1.text, "排名");
  assert.equal(d.parts.label2.text, "奖励");
  assert.ok(!d.assigned.includes("rankLabel0"));
  assert.ok(!d.assigned.includes("rankLabel1"));
  assert.equal(d.unassigned, 2);
});

test("奖励页 open 缺参: label undefined/pending, close 清", () => {
  let d = score([]);
  assert.equal(d.parts.label1.text, undefined);
  assert.ok(d.pendingSegments.includes(
    "arrayCollectionUndefinedInner"));
  d = score(null, {}, d, "close");
  assert.equal(d.scoreRows, null);
});

test("奖励行 rank/value: rank 优先, 0 落 value", () => {
  const d = scoreItem({ rank: "1", value: 1,
    awards: [{ id: 1 }] }, { itemIndex: 0 });
  assert.equal(d.parts.numLabel.text, "1");
  assert.equal(d.parts.numLabel.visible, true);
  assert.equal(d.parts.bg.source, "bg_quyu_2");
  assert.equal(d.awardsData.length, 1);
  const d2 = scoreItem({ rank: 0, value: 50,
    awards: [] }, { itemIndex: 1 });
  assert.equal(d2.parts.numLabel.text, "50");
  assert.equal(d2.parts.bg.source, "bg_quyu_1");
  const d3 = scoreItem({ awards: [] });
  assert.equal(d3.parts.numLabel.text, "undefined");
});

test("奖励行 rankImage 从不赋值, awards 数组复用/移除重建", () => {
  let d = scoreItem({ rank: "1", awards: [] });
  assert.ok(!d.assigned.includes("rankImage"));
  assert.equal(d.parts.rankImage.visible, false);
  assert.equal(d.awardsArrayBuilt, true);
  d = scoreItem({ rank: "2", awards: [] }, {}, d);
  assert.ok(d.effects.includes(
    "awardsArray.replaceAll"));
  d = scoreItem(null, {}, d, "removeFromStage");
  assert.equal(d.awardsArrayBuilt, false);
  d = scoreItem({ rank: "3", awards: [] }, {}, d);
  assert.ok(d.effects.filter((e) =>
    e === "list.itemRenderer:ItemBase").length >= 2);
});

test("奖励行 data 缺失抛, awards 缺失 pending", () => {
  const bad = scoreItem(null, { itemIndex: 1 });
  assert.equal(bad.threw, true);
  assert.equal(bad.parts.numLabel.visible, true);
  const d = scoreItem({ rank: "参与奖" });
  assert.equal(d.parts.numLabel.text, "参与奖");
  assert.ok(d.pendingSegments.includes(
    "arrayCollectionUndefinedInner"));
});

test("listItemsFor: tabBar/排行/奖励/奖励物品四路", () => {
  const tab = fubenRankListItemsFor(
    parent([0, 0, 3, 4]));
  assert.deepEqual(
    tab({ tag: "TabBar", attrs: { id: "tabBar" } })
      .map((i) => i.data),
    ["actpm_tab_pm", "actpm_tab_jf", "actpm_tab_jl"]);
  assert.equal(tab({ tag: "List",
    attrs: { id: "list" } }), null);
  let p = pag({ arg: [38],
    currentActConf: { ActivityType: 26 } });
  p = pag({ arg: [1008,
    { list: FUBEN_RANK_SAMPLE_DATA.rankRows }] },
    p, "setRankListData");
  const rows = fubenRankListItemsFor(p)(
    { tag: "List", attrs: { id: "list" } });
  assert.equal(rows.length, 4);
  assert.equal(rows[0].skinName, "FubenRankItemSkin");
  const s = score([[{ rank: "1", awards: [] }],
    "排名", "奖励"]);
  assert.equal(fubenRankListItemsFor(s)(
    { tag: "List", attrs: { id: "list" } })[0]
    .skinName, "FubenScoreItemSkin");
  const si = scoreItem({ rank: "1",
    awards: [{ id: 1 }, { id: 2 }] });
  assert.equal(fubenRankListItemsFor(si)(
    { tag: "List", attrs: { id: "list" } }).length, 2);
});

test("apply: 排行页行子节点赋值/宿主缺失显形", () => {
  let p = pag({ arg: [38],
    currentActConf: { ActivityType: 26 } });
  p = pag({ arg: [1008,
    { list: FUBEN_RANK_SAMPLE_DATA.rankRows }] },
    p, "setRankListData");
  const mk = (id, path, tag = "Label") => ({
    id, path, tag, visible: true, rect: {},
    image: null, source: null, text: "" });
  const items = [
    mk("label1", "Label#label1"),
    mk("label2", "Label#label2"),
    mk("label3", "Label#label3"),
    mk("list", "Scroller[0]/List#list", "List"),
    mk("bg", "Scroller[0]/List#list/item[0]@FubenRankItemSkin/Image#bg", "Image"),
    mk("rankImage", "Scroller[0]/List#list/item[0]@FubenRankItemSkin/Image#rankImage", "Image"),
    mk("numLabel", "Scroller[0]/List#list/item[0]@FubenRankItemSkin/Label#numLabel"),
    mk("label1", "Scroller[0]/List#list/item[0]@FubenRankItemSkin/Label#label1"),
    mk("label2", "Scroller[0]/List#list/item[0]@FubenRankItemSkin/Label#label2"),
  ];
  const stats = applyFubenRankSkinData(
    { items }, p, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.rankCount, 4);
  assert.equal(items[0].text, "排名");
  assert.equal(items[5].visible, true);
  assert.equal(items[5].source, "Act_pm_1");
  assert.equal(items[7].text, "合成甲");
  assert.equal(items[7].runtimeData.rowIndex, 0);
});

test("apply: 父窗 tab 项 txtIcon 赋值", () => {
  const d = parent([700, 4, 3, 38]);
  const mk = (id, path, tag = "Label") => ({
    id, path, tag, visible: true, rect: {},
    image: null, source: null, text: "" });
  const items = [
    mk("dragDropUI", "UIViewFrame#dragDropUI", "Group"),
    mk("tabBar", "TabBar#tabBar", "TabBar"),
    mk("myRank", "Label#myRank"),
    mk("myScore", "Label#myScore"),
    mk("myShaBakScore", "Label#myShaBakScore"),
    mk("pagGroup", "Group#pagGroup", "Group"),
    mk("txtIcon1", "TabBar#tabBar/item[0]@CommonTarBtnWinSkin2/Image#txtIcon1", "Image"),
    mk("txtIcon2", "TabBar#tabBar/item[0]@CommonTarBtnWinSkin2/Image#txtIcon2", "Image"),
    mk("txtIcon1", "TabBar#tabBar/item[1]@CommonTarBtnWinSkin2/Image#txtIcon1", "Image"),
  ];
  const stats = applyFubenRankSkinData(
    { items }, d, {});
  assert.equal(stats.tabCount, 2);
  assert.equal(items[6].source, "actpm_tab_pm1");
  assert.equal(items[7].source, "actpm_tab_pm2");
  assert.equal(items[8].source, "actpm_tab_jf1");
});

test("空事件/未知事件/签名", () => {
  const d = fubenRankSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 6);
  const u = parent(null, {}, null, "nope");
  assert.equal(u.branch, "unknownHostEvent");
  assert.ok(fubenRankSkinSignature(d)
    .includes("FubenRankSkin"));
  assert.equal(fubenRankSkinSignature(null), "none");
});
