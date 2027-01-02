// web/activityWar 八皮肤 1:1 数据赋值测试:
// 主窗/页签钮/奖励项/任务项/黄金窗/买等级窗/
// 至尊死窗/商店死皮肤项,
// check activitywar=sample[0-7|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVITY_WAR_SKINS,
  ACTIVITY_WAR_TEXT,
  ACTIVITY_WAR_OPERATE,
  ACTIVITY_WAR_SAMPLE_DATA,
  activityWarTimerText,
  activityWarConfigList,
  activityWarTaskList,
  activityWarMaxLv,
  activityWarLvAward,
  activityWarLvMoney,
  activityWarFindAwardPage,
  activityWarRedState,
  activityWarOpenCheck,
  activityWarRuleIconState,
  activityWarItemAssignment,
  activityWarTaskAssignment,
  activityWarShopAssignment,
  activityWarSkinData,
  activityWarListItemsFor,
  applyActivityWarSkinData,
  activityWarSkinSignature,
} from "../src/activity_war_skin_data.mjs";

const S = ACTIVITY_WAR_SAMPLE_DATA;
const skin = (name, params = {}, prev,
    event = "open", extra = {}) =>
  activityWarSkinData({ skin: name, event,
    params, prev, ...extra });
const mainParams = (extra = {}) => ({
  warActId: 50, actInfo: S.actInfo,
  configRows: S.configRows, setConf: S.setConf,
  tabList: S.tabList, taskRows: S.taskRows,
  serverTimeSec: S.serverTimeSec,
  warCurrency: S.warCurrency, ...extra });

test("皮肤元数据: 八皮肤/宿主/引用数/尺寸/静态残留", () => {
  assert.equal(
    Object.keys(ACTIVITY_WAR_SKINS).length, 8);
  const v = ACTIVITY_WAR_SKINS.ActivityWarViewSkin;
  assert.equal(v.host, "app.ActivityWarView");
  assert.equal(v.width, 1027);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  assert.equal(v.parts.lbTimer.text,
    "剩余时间：12天12时12分");
  assert.equal(v.parts.warNum.text, "56565");
  assert.equal(v.parts.tabBarMenu.visible, false);
  const b = ACTIVITY_WAR_SKINS.ActivityWarButtonSkin;
  assert.equal(b.exmlRefs, 1);
  assert.equal(b.jsRefs, 0);
  const g = ACTIVITY_WAR_SKINS
    .ActivityWarGiftGoodsViewSkin;
  assert.equal(g.parts.btnBuy.visible, false);
  assert.equal(g.parts.btnCannel.visible, false);
  const w = ACTIVITY_WAR_SKINS.WarShopItemViewSkin;
  assert.equal(w.exmlRefs, 0);
  assert.equal(w.jsRefs, 0);
  assert.equal(w.width, 271);
  assert.equal(w.parts.goodsItem.source, "11027");
  assert.equal(ACTIVITY_WAR_OPERATE.cWarBuyLv, 19);
  assert.equal(ACTIVITY_WAR_TEXT.warName, "玛法战令");
});

test("format_18_1: 天/时分/负数照算", () => {
  assert.equal(activityWarTimerText(90061),
    "1天1时1分");
  assert.equal(activityWarTimerText(3661), "1时1分");
  assert.equal(activityWarTimerText(0), "0时0分");
  assert.equal(activityWarTimerText(-3600), "23时0分");
});

test("数据层 configList: state 推导/查不到抛", () => {
  const rows = activityWarConfigList(
    S.configRows, S.actInfo);
  assert.equal(rows.length, 14);
  assert.equal(rows[2].state, 2);
  assert.equal(rows[0].state, 1);
  assert.equal(activityWarMaxLv(rows), 14);
  assert.throws(() => activityWarConfigList(
    S.configRows, { info: { warArr: [],
      goldState: 0 } }));
});

test("数据层 taskList: 无信息空表/查不到抛", () => {
  assert.deepEqual(activityWarTaskList(
    S.taskRows, null), []);
  const rows = activityWarTaskList(
    S.taskRows, S.actInfo);
  assert.equal(rows[0].state, 1);
  assert.throws(() => activityWarTaskList(
    S.taskRows, { info: { taskArr: [] } }));
});

test("数据层 LvAward/LvMoney: 区间/goldState/向上取整", () => {
  const rows = activityWarConfigList(
    S.configRows, S.actInfo);
  assert.equal(activityWarLvAward(rows, 3, 5, 0)
    .length, 2);
  assert.equal(activityWarLvAward(rows, 3, 5, 1)
    .length, 4);
  // accumulate(4)=800, score350, proportion6
  assert.equal(activityWarLvMoney(rows, 4, 350, 6), 75);
  assert.throws(() =>
    activityWarLvMoney(rows, 99, 0, 6));
});

test("findAwardPage: 可领优先取小/goldState 门控/兜底0", () => {
  const pages = {
    0: [{ state: 1, state1: 2,
      data: { rewardA: [1] } }],
    1: [{ state: 2, state1: 0,
      data: { rewardA: [1] } }] };
  assert.equal(activityWarFindAwardPage(pages, 1), 0);
  assert.equal(activityWarFindAwardPage(pages, 0), 1);
  assert.equal(activityWarFindAwardPage(
    { 0: [{ state: 1, state1: 1, data: {} }] }, 1), 0);
});

test("红点/openCheck/RuleIcon 入口判定", () => {
  assert.equal(activityWarRedState([51, 53],
    { 53: { redDot: 1 } }), 1);
  assert.equal(activityWarRedState("51",
    { 51: { redDot: 0 } }), 0);
  assert.equal(activityWarOpenCheck(0, {}), false);
  assert.equal(activityWarOpenCheck(50, null), false);
  assert.equal(activityWarOpenCheck(50, {}), true);
  assert.deepEqual(activityWarRuleIconState(50, null, true),
    { show: false, closeWarView: true });
  assert.deepEqual(activityWarRuleIconState(0, {}, true),
    { show: false, closeWarView: false });
});

test("主窗 open 页0: 计时/等级/进度/分页/发包透出", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [0] }));
  assert.equal(d.branch, "ActivityWarView.open");
  assert.match(d.parts.lbTimer.text, /^剩余时间：/);
  assert.equal(d.parts.lbVoucherLv.text, "3");
  assert.equal(d.parts.pbTaskInt.maximum, 800);
  assert.equal(d.parts.pbTaskInt.value, 350);
  assert.equal(d.parts.imageRed.source, "zl_hd_4");
  assert.equal(d.parts.imgGold.filters,
    "ARRAY_GRAY_FILTER");
  assert.equal(d.pageNums, 2);
  assert.equal(d.crrentPage, 0);
  assert.equal(d.warItems.length, 7);
  assert.equal(d.parts.btnLeft.visible, false);
  assert.equal(d.parts.btnRight.visible, true);
  assert.equal(d.parts.warNum.text, "战令币:12,345");
  assert.ok(d.effects.includes("send_25_2(50)"));
  assert.equal(d.parts.rewardButton.state, "down");
  assert.equal(d.tabItems.length, 3);
});

test("主窗 open 页1: tabBar 高/任务表/进度求和", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [1] }));
  assert.equal(d.parts.tabBarMenu.visible, true);
  assert.equal(d.parts.tabBarMenu.height, 120);
  assert.equal(d.parts.group_task.visible, true);
  assert.equal(d.taskItems.length, 2);
  assert.equal(d.parts.pbTask.maximum, 400);
  assert.equal(d.parts.lbTaskDesc.text, "今日任务积分");
  assert.ok(d.effects.includes("send_25_2(51)"));
  assert.ok(d.effects.includes(
    "close:ActivityWarGiftAdvView"));
});

test("主窗 open 页2 商店: sendShopList/组显隐", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [2] }));
  assert.equal(d.parts.group_shop.visible, true);
  assert.ok(d.effects.includes("sendShopList(6,1)"));
  // updateData 非页0 仍走 initWarTaskData
  assert.equal(d.taskItems.length, 2);
});

test("主窗越界页签: 三组残留/钮全 up", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [9] }));
  assert.equal(d.selectIdx, 9);
  assert.equal(d.parts.rewardButton.state, "up");
  assert.equal(d.parts.taskButton.state, "up");
  assert.equal(d.parts.shopButton.state, "up");
});

test("主窗无 actInfo: 计时静态残留/奖励页跳过", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [0], actInfo: null,
      configRows: [] }));
  assert.equal(d.parts.lbTimer.text,
    "剩余时间：12天12时12分");
  assert.equal(d.warItems, null);
});

test("主窗翻页无夹取: 左翻负页列表清空", () => {
  const open = skin("ActivityWarViewSkin",
    mainParams({ arg: [0] }));
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnLeft" }), open, "click");
  assert.equal(d.crrentPage, -1);
  assert.equal(d.warItems.length, 0);
  const r = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnRight" }), open, "click");
  assert.equal(r.crrentPage, 1);
  assert.equal(r.warItems.length, 7);
  assert.equal(r.parts.btnRight.visible, false);
});

test("主窗按钮: 激活/获取积分/一键领取/快捷购买/btnHelp 死钮", () => {
  const open = skin("ActivityWarViewSkin",
    mainParams({ arg: [0] }));
  const a = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnActVoucher" }), open, "click");
  assert.ok(a.effects.includes(
    "open:ActivityWarGiftAdvView"));
  const c = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnGetCredit" }), open, "click");
  assert.equal(c.selectIdx, 1);
  const one = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnOnekeyGet", bagOk: true,
      bagRemainConf: { bagtips: "满" } }), open, "click");
  assert.ok(one.effects.some((e) =>
    e.includes("cWarOneKeyGetAward=21")));
  const full = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnOnekeyGet", bagOk: false,
      bagRemainConf: { bagtips: "背包不足" } }),
    open, "click");
  assert.ok(full.effects.includes("tip:背包不足"));
  const fast = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnFastBuy" }), open, "click");
  assert.ok(fast.effects.includes(
    "open:ActivityWarGiftAdvGoodsView"));
  const help = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnHelp" }), open, "click");
  assert.ok(help.effects.includes("noop:btnHelp无case"));
});

test("主窗快捷购买满级提示/actInfo 空抛", () => {
  const maxInfo = structuredClone(S.actInfo);
  maxInfo.info.tokenLv = 14;
  const open = skin("ActivityWarViewSkin",
    mainParams({ arg: [0], actInfo: maxInfo }));
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnFastBuy",
      actInfo: maxInfo }), open, "click");
  assert.ok(d.effects.includes("tip:当前已满级！"));
  const noInfo = skin("ActivityWarViewSkin",
    mainParams({ arg: "btnFastBuy", actInfo: null }),
    open, "click");
  assert.equal(noInfo.threw, true);
});

test("主窗商店回包: type6 才换表/buyGoods 改行关批量窗", () => {
  const open = skin("ActivityWarViewSkin",
    mainParams({ arg: [2], shopList: [S.shopRow],
      shopConf: S.shopConf,
      shopItemIcon: S.shopItemIcon,
      priceIcon: { id: 20, icon: 13546, name: "战令币" } }));
  const d = skin("ActivityWarViewSkin",
    mainParams({ shopType: 6,
      shopConf: S.shopConf,
      shopItemIcon: S.shopItemIcon,
      priceIcon: { id: 20, icon: 13546, name: "战令币" } }),
    open, "updateShopList");
  assert.equal(d.shopItems.length, 1);
  const other = skin("ActivityWarViewSkin",
    mainParams({ shopType: 1 }), open, "updateShopList");
  assert.equal(other.shopItems, null);
  const buy = skin("ActivityWarViewSkin",
    mainParams({ arg: [76, 5, 5, 3],
      batchBuyOpen: true }), open, "updateBuyGoods");
  assert.equal(buy.shopList[0].buyCountNum, 3);
  assert.ok(buy.effects.includes(
    "close:ShopBatchBuyView"));
});

test("主窗 close: 解绑/removeConfig/关子窗", () => {
  const open = skin("ActivityWarViewSkin",
    mainParams({ arg: [0] }));
  const d = skin("ActivityWarViewSkin",
    mainParams({ advGoodsOpen: true }), open, "close");
  assert.equal(d.closed, true);
  assert.equal(d.configList, null);
  assert.ok(d.effects.includes(
    "close:ActivityWarGiftAdvGoodsView"));
});

test("页签钮 dataChanged: tabname/红点参数", () => {
  const d = skin("ActivityWarButtonSkin",
    { data: S.tabList[1] }, null, "dataChanged");
  assert.equal(d.parts.labelDisplay.text, "活动达人");
  assert.ok(d.effects[0].includes("redDot.param=53"));
});

test("奖励项赋值: 锁/特效/已领图/灰滤镜", () => {
  const row = { data: { Id: 50, tokenlevel: 3,
      rewardA: [{ id: 1 }], rewardB: undefined },
    state: 2, state1: 1, goldState: 0 };
  const a = activityWarItemAssignment(row);
  assert.equal(a.title, "3级");
  assert.equal(a.commonLock, false);
  assert.equal(a.goldLock, true);
  assert.equal(a.commonEff, true);
  assert.equal(a.imgGoldVisible, true);
  assert.equal(a.goldGray, true);
  const d = skin("ActivityWarItemViewSkin",
    { data: row }, null, "dataChanged");
  assert.equal(d.parts.lbTitle.text, "3级");
  assert.equal(d.parts.iconGoldLock.visible, true);
});

test("奖励项点击: state 门控/背包/发包档位", () => {
  const row = { data: { Id: 50, tokenlevel: 3,
      rewardA: [{ id: 1 }], rewardB: [{ id: 2 }] },
    state: 2, state1: 0, goldState: 1 };
  const changed = skin("ActivityWarItemViewSkin",
    { data: row }, null, "dataChanged");
  const gold = skin("ActivityWarItemViewSkin",
    { arg: "itemGold", bagOk: true,
      bagRemainConf: { bagtips: "满" } },
    changed, "click");
  assert.equal(gold.effects.filter((e) =>
    e.includes("cWarGetAward")).length, 0);
  const common = skin("ActivityWarItemViewSkin",
    { arg: "itemCommon", bagOk: true,
      bagRemainConf: { bagtips: "满" } },
    changed, "click");
  assert.ok(common.effects.some((e) =>
    e.includes("cWarGetAward=22,[1,3]")));
});

test("任务项赋值: 颜色夹取/三态钮/积分", () => {
  const base = S.taskRows[0];
  const a0 = activityWarTaskAssignment(
    { data: base, rate: 0, state: 0 });
  assert.equal(a0.color, 15007744);
  assert.equal(a0.buttonLabel, "前往");
  const a1 = activityWarTaskAssignment(
    { data: base, rate: 5, state: 1 });
  assert.equal(a1.color, 2682369);
  assert.equal(a1.rate, 1);
  assert.equal(a1.buttonLabel, "领取");
  assert.equal(a1.redDotVisible, true);
  assert.equal(a1.titleFlow, "膜拜：|C:2682369&T:1/1|");
  const a2 = activityWarTaskAssignment(
    { data: base, rate: 1, state: 2 });
  assert.equal(a2.buttonLabel, "已完成");
  assert.equal(a2.buttonEnabled, false);
  assert.equal(a2.receiveImgVisible, false);
});

test("任务项 touch: 开服天数/buttonUI 各 type", () => {
  const row = { data: S.taskRows[0], rate: 0, state: 0 };
  const changed = skin("ActivityWarTaskItemViewSkin",
    { data: row }, null, "dataChanged");
  const early = skin("ActivityWarTaskItemViewSkin",
    { sectionOpenDay: 0 }, changed, "touch");
  assert.ok(early.effects.includes(
    "open:ActivityWarTipsView(1)"));
  const go = skin("ActivityWarTaskItemViewSkin",
    { sectionOpenDay: 5 }, changed, "touch");
  assert.ok(go.effects.some((e) =>
    e.startsWith("open:app.ActivityCopiesWin")));
  const guildRow = { data: { ...S.taskRows[0],
      buttonUI: { type: 4 } }, rate: 0, state: 0 };
  const g = skin("ActivityWarTaskItemViewSkin",
    { data: guildRow, sectionOpenDay: 5 },
    skin("ActivityWarTaskItemViewSkin",
      { data: guildRow }, null, "dataChanged"),
    "touch");
  assert.ok(g.effects.includes("sendGuildInfo(true)"));
});

test("任务项提交道具: 不足提示/足确认发包/领取直发", () => {
  const row = { data: S.taskRows[1], rate: 0, state: 0 };
  const changed = skin("ActivityWarTaskItemViewSkin",
    { data: row }, null, "dataChanged");
  const lack = skin("ActivityWarTaskItemViewSkin",
    { itemName: "炎战神凭证", ownedCount: 10 },
    changed, "touch");
  assert.ok(lack.effects[0].includes("数量不足"));
  const ok = skin("ActivityWarTaskItemViewSkin",
    { itemName: "炎战神凭证", ownedCount: 999 },
    changed, "touch");
  assert.match(ok.cautionText, /是否提交/);
  const confirm = skin("ActivityWarTaskItemViewSkin",
    {}, ok, "cautionConfirm");
  assert.ok(confirm.effects.some((e) =>
    e.includes("cWarTask=20,[2]")));
  const claimRow = { data: S.taskRows[0],
    rate: 1, state: 1 };
  const claim = skin("ActivityWarTaskItemViewSkin",
    {}, skin("ActivityWarTaskItemViewSkin",
      { data: claimRow }, null, "dataChanged"),
    "touch");
  assert.ok(claim.effects.some((e) =>
    e.includes("cWarGetTaskScore=23,[1]")));
});

test("黄金窗 initData: 未购/已购/价格/丢弃计算", () => {
  const d = skin("ActivityWarGiftAdvViewSkin",
    { actInfo: S.actInfo, setConf: S.setConf },
    null, "initData");
  assert.equal(d.parts.btnBuy1.label, "购买");
  assert.equal(d.parts.btnBuy1.enabled, true);
  assert.equal(d.parts.lbGoldCost.text, "180元宝");
  const boughtInfo = structuredClone(S.actInfo);
  boughtInfo.info.goldState = 1;
  const b = skin("ActivityWarGiftAdvViewSkin",
    { actInfo: boughtInfo, setConf: S.setConf },
    null, "initData");
  assert.equal(b.parts.btnBuy1.label, "已购买");
  assert.equal(b.parts.btnBuy1.enabled, false);
  const none = skin("ActivityWarGiftAdvViewSkin",
    { actInfo: null, setConf: S.setConf },
    null, "initData");
  assert.equal(none.parts.lbGoldCost.text, "6660元宝");
});

test("黄金窗购买确认文案+发包 [2]", () => {
  const init = skin("ActivityWarGiftAdvViewSkin",
    { actInfo: S.actInfo, setConf: S.setConf },
    null, "initData");
  const click = skin("ActivityWarGiftAdvViewSkin",
    { arg: "btnBuy1" }, init, "click");
  assert.match(click.cautionText, /180元宝/);
  assert.match(click.cautionText, /黄金凭证奖励/);
  const confirm = skin("ActivityWarGiftAdvViewSkin",
    {}, click, "cautionConfirm");
  assert.ok(confirm.effects.some((e) =>
    e.includes("send_25_1(50,cWarBuy=18,[2])")));
});

test("买等级窗 initData/showDesc/add/sub 边界", () => {
  const params = { warActId: 50, actInfo: S.actInfo,
    configRows: S.configRows, setConf: S.setConf };
  const d = skin("ActivityWarGiftAdvGoodsViewSkin",
    params, null, "initData");
  assert.equal(d.title, null);
  assert.equal(d.parts.lbCount.text, "1");
  assert.equal(d.parts.lbTitle.text,
    "购买1级可以获得以下奖励！");
  assert.equal(d.parts.lbBuyDesc.text,
    "购买1级可提升至4级！");
  assert.equal(d.parts.lbCost.text, "75元宝");
  assert.equal(d.listItems.length, 1);
  const add = skin("ActivityWarGiftAdvGoodsViewSkin",
    params, d, "addLv");
  assert.equal(add.parts.lbCount.text, "2");
  const sub = skin("ActivityWarGiftAdvGoodsViewSkin",
    params, add, "subLv");
  assert.equal(sub.parts.lbCount.text, "1");
  const sub0 = skin("ActivityWarGiftAdvGoodsViewSkin",
    params, sub, "subLv");
  assert.equal(sub0.parts.lbCount.text, "1");
});

test("买等级窗满级 initData 直接关/购买确认发包", () => {
  const maxInfo = structuredClone(S.actInfo);
  maxInfo.info.tokenLv = 14;
  const d = skin("ActivityWarGiftAdvGoodsViewSkin",
    { warActId: 50, actInfo: maxInfo,
      configRows: S.configRows, setConf: S.setConf },
    null, "initData");
  assert.equal(d.closed, true);
  const params = { warActId: 50, actInfo: S.actInfo,
    configRows: S.configRows, setConf: S.setConf };
  const init = skin("ActivityWarGiftAdvGoodsViewSkin",
    params, null, "initData");
  const click = skin("ActivityWarGiftAdvGoodsViewSkin",
    { arg: "btnBuy" }, init, "click");
  assert.match(click.cautionText, /1级玛法战令/);
  const confirm = skin("ActivityWarGiftAdvGoodsViewSkin",
    {}, click, "cautionConfirm");
  assert.ok(confirm.effects.some((e) =>
    e.includes("cWarBuyLv=19,[1]")));
});

test("至尊死窗: open 不调 initData/rewardC 空/actId 未赋值", () => {
  const params = { actInfo: S.actInfo,
    configRows: S.configRows, setConf: S.setConf,
    bagOk: true, bagRemainConf: { bagtips: "满" } };
  const open = skin("ActivityWarGiftGoodsViewSkin",
    params, null, "open");
  assert.equal(open.listItems, null);
  const init = skin("ActivityWarGiftGoodsViewSkin",
    params, open, "initData");
  assert.equal(init.listItems.length, 0);
  assert.ok(init.effects.some((e) =>
    e.includes("ArrayCollection(undefined)")));
  const click = skin("ActivityWarGiftGoodsViewSkin",
    { ...params, arg: "btnBuy" }, init, "click");
  assert.match(click.cautionText, /180元宝/);
  const confirm = skin("ActivityWarGiftGoodsViewSkin",
    params, click, "cautionConfirm");
  assert.ok(confirm.effects.some((e) =>
    e.includes("send_25_1(null,cWarBuy=18,[3])")));
});

test("商店项赋值: 剩余/hot 改写/配置错误原文", () => {
  const a = activityWarShopAssignment(S.shopRow,
    S.shopConf, S.shopItemIcon,
    { id: 20, icon: 13546, name: "战令币" });
  assert.equal(a.numLb, "3");
  assert.equal(a.buyLabel, "90");
  assert.equal(a.hotState, true);
  assert.equal(a.hotNum, 30);
  const dual = activityWarShopAssignment(
    { ...S.shopRow, buySell: 7 }, S.shopConf,
    S.shopItemIcon, { id: 20, icon: 1, name: "战令币" });
  assert.equal(dual.buySell, 10);
  const dual2 = activityWarShopAssignment(
    { ...S.shopRow, buySell: 25 }, S.shopConf,
    S.shopItemIcon, { id: 20, icon: 1, name: "战令币" });
  assert.deepEqual(dual2.hotNum, ["2", "5"]);
  const err = activityWarShopAssignment(S.shopRow,
    S.shopConf, null,
    { id: 20, icon: 1, name: "战令币" });
  assert.equal(err.name, "|C:0xff7700&T:配置错误|");
  assert.throws(() => activityWarShopAssignment(
    S.shopRow, null, null, null));
});

test("商店项点击: 非批量直发/批量开窗/上限提示", () => {
  const changed = skin("WarShopItemViewSkin",
    {}, null, "dataChanged");
  assert.equal(changed.parts.shopItemNameLb.text,
    "合成战令商品");
  const click = skin("WarShopItemViewSkin",
    {}, changed, "click");
  assert.ok(click.effects.includes(
    "sendBuyShop(6,1,76,0)"));
  const batchConf = { ...S.shopConf, batchbuy: 1 };
  const batch = skin("WarShopItemViewSkin",
    { shopConf: batchConf }, null, "dataChanged");
  const openBatch = skin("WarShopItemViewSkin",
    {}, batch, "click");
  assert.ok(openBatch.effects.includes(
    "open:ShopBatchBuyView(76,6,1,3)"));
});

test("商店项 mouseMove: type>0 不出 tips/装备 tips", () => {
  const typedConf = { ...S.shopConf,
    shop: { id: 42, type: 1, count: 1 } };
  const changed = skin("WarShopItemViewSkin",
    { shopConf: typedConf }, null, "dataChanged");
  const over = skin("WarShopItemViewSkin",
    { arg: "over", stdItem: {} }, changed, "mouseMove");
  assert.ok(over.effects.includes("noop:item.type>0"));
  const equip = skin("WarShopItemViewSkin",
    { arg: "over", stdItem: {} },
    skin("WarShopItemViewSkin", {}, null,
      "dataChanged"), "mouseMove");
  assert.ok(equip.effects.some((e) =>
    e.startsWith("openTips:TIPS_EQUIP")));
  const out = skin("WarShopItemViewSkin",
    { arg: "out" }, changed, "mouseMove");
  assert.ok(out.effects.includes("closeTips"));
});

test("listItemsFor: 主窗四表/买等级 list/其余 null", () => {
  const d = skin("ActivityWarViewSkin",
    mainParams({ arg: [0] }));
  const fn = activityWarListItemsFor(d);
  assert.equal(fn({ tag: "List",
    attrs: { id: "listWar" } }).length, 7);
  assert.equal(fn({ tag: "TabBar",
    attrs: { id: "tabBarMenu" } })[0].skinName,
    "ActivityWarButtonSkin");
  assert.equal(fn({ tag: "List",
    attrs: { id: "gList" } }).length, 0);
  assert.equal(fn({ tag: "Group",
    attrs: { id: "listWar" } }), null);
});

test("apply: 部件赋值/展开项/宿主缺失/签名", () => {
  const d = skin("ActivityWarTaskItemViewSkin",
    { data: { data: S.taskRows[0], rate: 1,
      state: 1 } }, null, "dataChanged");
  const items = [
    { id: "goButton", tag: "Button",
      path: "root/goButton", visible: true,
      rect: { x: 0, y: 0, width: 1, height: 1 },
      button: { label: "" } },
    { id: "lbTitle", tag: "Label",
      path: "root/lbTitle", visible: true,
      rect: { x: 0, y: 0, width: 1, height: 1 } },
    { id: "redDot", tag: "Group",
      path: "root/redDot", visible: false,
      rect: { x: 0, y: 0, width: 1, height: 1 } },
  ];
  const stats = applyActivityWarSkinData(
    { items }, d, {});
  assert.equal(items[0].button.label, "领取");
  assert.equal(items[2].visible, true);
  assert.ok(stats.hostMissing.includes("receiveImg"));
  assert.match(activityWarSkinSignature(d),
    /ActivityWarTaskItemView/);
});
