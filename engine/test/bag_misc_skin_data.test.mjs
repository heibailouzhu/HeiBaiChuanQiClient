// web/bag 余下四皮肤 1:1 数据赋值测试:
// BagBatchUseWin + BagGoldChangeView +
// BagItemSplitView + BagRecycleView,
// check bagmisc=sample[0-4|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BAG_MISC_SKINS,
  BAG_MISC_SAMPLE_DATA,
  overLengthChange,
  getItemBindByType,
  bagMiscSkinData,
  bagMiscListItemsFor,
  applyBagMiscSkinData,
  bagMiscSkinSignature,
} from "../src/bag_misc_skin_data.mjs";

const batch = (params = {}, prev, event = "open") =>
  bagMiscSkinData({ event, params, prev });
const gold = (params = {}, prev, event = "open") =>
  bagMiscSkinData({ skin: "BagGoldChangeSkin",
    event, params, prev });
const split = (params = {}, prev, event = "open") =>
  bagMiscSkinData({ skin: "BagItemSplitSkin",
    event, params, prev });
const recycle = (params = {}, prev, event = "open") =>
  bagMiscSkinData({ skin: "BagRecycleSkin",
    event, params, prev });

test("皮肤元数据: 四皮肤/宿主/引用数/尺寸/静态残留", () => {
  assert.equal(Object.keys(BAG_MISC_SKINS).length, 4);
  const b = BAG_MISC_SKINS.BagBatchUseSkin;
  assert.equal(b.host, "app.BagBatchUseWin");
  assert.equal(b.width, 315);
  assert.equal(b.exmlRefs, 0);
  assert.equal(b.jsRefs, 1);
  const g = BAG_MISC_SKINS.BagGoldChangeSkin;
  assert.equal(g.host, "app.BagGoldChangeView");
  assert.equal(g.width, 473);
  assert.equal(g.parts.curYinLiang.text, "拥有:500");
  assert.equal(g.parts.addYiWan.visible, false);
  assert.equal(g.parts.payAccountInput.text, "Label");
  const s = BAG_MISC_SKINS.BagItemSplitSkin;
  assert.equal(s.host, "app.BagItemSplitView");
  assert.equal(s.parts.itemName.text, "金砖");
  assert.equal(s.parts.curItem.source, "10001");
  const r = BAG_MISC_SKINS.BagRecycleSkin;
  assert.equal(r.host, "app.BagRecycleView");
  assert.equal(r.height, 478);
  assert.equal(r.parts.itemQua.source, "quality_1");
});

test("overLengthChange: 万/亿折算与 1e8 边界", () => {
  assert.equal(overLengthChange(9999), "9999");
  assert.equal(overLengthChange(123456), "12.3万");
  assert.equal(overLengthChange(100000000), "10000万");
  assert.equal(overLengthChange(123456789), "1.2亿");
  assert.equal(overLengthChange(0), "0");
});

test("getItemBindByType: denyDeal/denySell 组合", () => {
  assert.equal(getItemBindByType({}), "【可交易】");
  assert.equal(getItemBindByType({ denySell: 1 }),
    "【可交易】【不可寄售】");
  assert.equal(getItemBindByType({ denyDeal: 1 }), "");
  assert.equal(getItemBindByType(
    { denyDeal: 1, denySell: 1 }), "");
});

test("BatchUse open 金条样本: 无 showQuality 颜色 undefined/底隐", () => {
  const d = batch({ arg: [249,
    { btCount: 20, series: {} }] });
  assert.equal(d.itemID, 249);
  assert.equal(d.parts.imgBg.visible, false);
  assert.equal(d.parts.itemName.textFlow,
    "|C:undefined&T:合成金条|");
  assert.equal(d.parts.itemDesc.textFlow, "合成描述");
  assert.equal(d.parts.itemAttr.text, "【可交易】");
  assert.equal(d.parts.itemNum.text, "数量:20");
  assert.equal(d.parts.enterNum.text, "20");
  assert.equal(d.curSelectNum, 20);
  assert.deepEqual(d.itemDataValue,
    { type: 0, id: 249, count: 1 });
});

test("BatchUse open 有品质: imgBg bag_piliangbg_q 显", () => {
  const d = batch({ arg: [40, { btCount: 3 }],
    stdItem: { ...BAG_MISC_SAMPLE_DATA.splitItem } });
  assert.equal(d.parts.imgBg.visible, true);
  assert.equal(d.parts.imgBg.source, "bag_piliangbg_5");
  assert.equal(d.parts.itemName.textFlow,
    "|C:15007744&T:合成时装|");
  assert.equal(d.parts.itemAttr.text,
    "【可交易】【不可寄售】");
});

test("BatchUse 配置缺失: 名称残留但数量仍赋值", () => {
  const d = batch({ arg: [999, { btCount: 7 }],
    stdItem: null });
  assert.equal(d.parts.itemName.textFlow, null);
  assert.equal(d.parts.itemNum.text, "数量:7");
  assert.equal(d.curSelectNum, 7);
});

test("BatchUse open 假参残留/itemID0 不赋值", () => {
  const first = batch({ arg: [249,
    { btCount: 20 }] });
  const d = batch({ arg: [0, null] }, first);
  assert.equal(d.itemID, 249);
  assert.equal(d.curItemNum, 20);
  const empty = batch({ arg: [] });
  assert.equal(empty.itemID, 0);
  assert.equal(empty.parts.itemNum.text, "");
});

test("BatchUse 加减按钮钳制与 sure 透出", () => {
  let d = batch({ arg: [249,
    { btCount: 20, series: {} }] });
  d = batch({ target: "lessLessBtn" }, d, "click");
  assert.equal(d.curSelectNum, 1);
  d = batch({ target: "lessBtn" }, d, "click");
  assert.equal(d.curSelectNum, 1);
  d = batch({ target: "addBtn" }, d, "click");
  assert.equal(d.curSelectNum, 2);
  d = batch({ target: "addaddBtn" }, d, "click");
  assert.equal(d.curSelectNum, 20);
  d = batch({ target: "addBtn" }, d, "click");
  assert.equal(d.curSelectNum, 20);
  d = batch({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes(
    "send_8_11:249,20,series透出"));
});

test("BatchUse addBtn curItemNum0 钳到 0/focusOut 钳 1", () => {
  let d = batch({ arg: [249, { btCount: 0 }] });
  d = batch({ target: "addBtn" }, d, "click");
  assert.equal(d.curSelectNum, 0);
  d = batch({ text: "99" }, d, "focusOut");
  assert.equal(d.curSelectNum, 1);
  assert.equal(d.parts.enterNum.text, "1");
});

test("BatchUse closeView/close: 成功才关, curItem 清", () => {
  let d = batch({ arg: [249, { btCount: 2 }] });
  d = batch({ arg: { isSuccess: 0 } }, d, "closeView");
  assert.ok(!d.effects.includes("close:BagBatchUseWin"));
  d = batch({ arg: { isSuccess: 1 } }, d, "closeView");
  assert.ok(d.effects.includes("close:BagBatchUseWin"));
  d = batch({}, d, "close");
  assert.equal(d.curItem, null);
  assert.equal(d.itemID, 249);
});

test("GoldChange initUI/open type1: 金币转换赋值", () => {
  let d = gold({}, null, "initUI");
  assert.equal(d.parts.dragDropUI.state, "default5");
  assert.equal(d.title, "金币转换绑定金币");
  d = gold({ arg: [1, { x: 0, y: 0 },
    { width: 582, height: 570 }, 777] }, d);
  assert.equal(d.moneyType, 1);
  assert.equal(d.hashCode, 777);
  assert.equal(d.parts.leftMoney.source, "icon_jinbi");
  assert.equal(d.parts.rightMoney.source, "icon_bangding");
  assert.equal(d.parts.curYuanBao.text, "拥有:12.3万");
  assert.equal(d.parts.curYinLiang.text, "拥有:500");
  assert.equal(d.parts.inputNum.text, "0");
  assert.equal(d.curMoney, 123456);
  assert.equal(d.parts.payAccount.visible, false);
  assert.equal(d.parts.rightMoney.visible, true);
  assert.equal(d.parts.curImg.visible, false);
});

test("GoldChange open type2: 元宝转换银两", () => {
  const d = gold({ arg: [2] });
  assert.equal(d.title, "元宝转换银两");
  assert.equal(d.parts.leftMoney.source, "icon_yuanbao");
  assert.equal(d.parts.rightMoney.source, "icon_yinliang");
  assert.equal(d.parts.curYuanBao.text, "拥有:88");
  assert.equal(d.parts.curYinLiang.text, "拥有:66");
  assert.equal(d.curMoney, 88);
});

test("GoldChange 提现 open type3: moneyType 变4/max 对齐", () => {
  const d = gold({ arg: [3],
    withdraw: { ratio: 100, type: 1 },
    withdrawPayAccount: "acct" });
  assert.equal(d.withdrawOpen, true);
  assert.equal(d.moneyType, 4);
  assert.equal(d.currencyName, "金币");
  assert.equal(d.parts.ratio.text, "提现比例 100:1");
  assert.equal(d.parts.sure.label, "提 现");
  assert.equal(d.parts.addYiBai.label, "+");
  assert.equal(d.textNumber, 123400);
  assert.equal(d.parts.inputNum.text, "123400");
  assert.equal(d.parts.curYinLiang.text,
    "收益人民币:1234元");
  assert.equal(d.title, "金币转换人民币");
  assert.equal(d.parts.payAccount.visible, true);
  assert.equal(d.parts.rightMoney.visible, false);
  assert.equal(d.parts.payAccountInput.text, "acct");
});

test("GoldChange 提现再 updateCurGold 不重进分支", () => {
  let d = gold({ arg: [3],
    withdraw: { ratio: 100, type: 1 } });
  d = gold({ withdraw: { ratio: 100, type: 1 } },
    d, "updateCurGold");
  assert.equal(d.moneyType, 4);
  assert.equal(d.parts.ratio.text, "提现比例 100:1");
  assert.equal(d.curMoney, 123456);
});

test("GoldChange 无 withdraw type3: else 分支抛", () => {
  const d = gold({ arg: [3], withdraw: null });
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "updateCurGold:withdraw.type");
  assert.equal(d.parts.payAccount.visible, true);
});

test("GoldChange 无 propSet 全不赋值", () => {
  const d = gold({ arg: [1], propSetExists: false });
  assert.equal(d.curMoney, -1);
  assert.equal(d.parts.curYuanBao.text, "拥有:0");
});

test("GoldChange sure 非提现: 0 提示/超额提示/send_8_9", () => {
  let d = gold({ arg: [1] });
  d = gold({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes("tip:请设置转换数量"));
  d = gold({ text: "999999" }, d, "textChange");
  d = gold({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes("tip:设置的数量无效"));
  d = gold({ text: "500" }, d, "textChange");
  d = gold({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes("send_8_9:1,500透出"));
});

test("GoldChange 加减/全额/清零按钮", () => {
  let d = gold({ arg: [1] });
  d = gold({ target: "addYiBai" }, d, "click");
  assert.equal(d.textNumber, 100);
  d = gold({ target: "jianYiBai" }, d, "click");
  assert.equal(d.textNumber, 0);
  d = gold({ target: "jianYiBai" }, d, "click");
  assert.equal(d.textNumber, 0);
  d = gold({ target: "addBtn" }, d, "click");
  assert.equal(d.textNumber, 123456);
  d = gold({ target: "addYiBai" }, d, "click");
  assert.equal(d.textNumber, 123456);
  d = gold({ target: "jianBtn" }, d, "click");
  assert.equal(d.textNumber, 0);
});

test("GoldChange curMoney-1 按钮不动", () => {
  let d = gold({ arg: [1], propSetExists: false });
  d = gold({ target: "addBtn" }, d, "click");
  assert.equal(d.textNumber, 0);
});

test("GoldChange 提现 sure: 账号空/低于比例/冷却/确认透出", () => {
  const wd = { ratio: 100, type: 1 };
  let d = gold({ arg: [3], withdraw: wd });
  d = gold({ target: "sure", withdraw: wd,
    now: 100000, withdrawTime: 0 }, d, "click");
  assert.ok(d.effects.includes("tip:请输入提现账号"));
  d = gold({ text: "acct" }, d, "payAccountFocusOut");
  d = gold({ text: "50" }, d, "textChange");
  d = gold({ target: "sure", withdraw: wd,
    now: 100000, withdrawTime: 0 }, d, "click");
  assert.ok(d.effects.includes("tip:最低提现金币:100"));
  d = gold({ text: "123450" }, d, "textChange");
  d = gold({ target: "sure", withdraw: wd,
    now: 100000, withdrawTime: 105000 }, d, "click");
  assert.ok(d.effects.includes(
    "tip:操作频繁，请等待5秒"));
  d = gold({ target: "sure", withdraw: wd,
    now: 100000, withdrawTime: 0,
    cautionConfirm: true }, d, "click");
  assert.ok(d.effects.some((e) =>
    e.startsWith("caution:提现确认:123400金币")));
  assert.ok(d.effects.includes(
    "submitWithdraw:123400外部HTTP只透出不请求"));
  assert.ok(!JSON.stringify(d.effects).includes("acct"));
});

test("GoldChange closeView hash/close 字段置 null", () => {
  let d = gold({ arg: [1, null, null, 777] });
  d = gold({ arg: 778 }, d, "closeView");
  assert.ok(!d.effects.includes(
    "close:BagGoldChangeView"));
  d = gold({ arg: 777 }, d, "closeView");
  assert.ok(d.effects.includes("close:BagGoldChangeView"));
  d = gold({}, d, "close");
  assert.equal(d.moneyType, null);
  assert.equal(d.textNumber, null);
  assert.equal(d.curMoney, 123456);
});

test("GoldChange setPos 居中/formatView 死分支", () => {
  let d = gold({ arg: [1, { x: 100, y: 50 },
    { width: 582, height: 570 }, 1] });
  d = gold({}, d, "setPos");
  assert.equal(d.viewX, 100 + Math.round((582 - 473) / 2));
  assert.equal(d.viewY, 50 + Math.round((570 - 346) / 2));
});

test("ItemSplit open: 半数/showNum/品质底/颜色", () => {
  const d = split({ arg: [{ wItemId: 40,
    btCount: 21, series: {} }] });
  assert.equal(d.parts.itemBg.source, "quality_5");
  assert.equal(d.parts.imgBg.visible, true);
  assert.equal(d.parts.imgBg.source, "bag_piliangbg_5");
  assert.equal(d.parts.itemName.text, "合成时装");
  assert.equal(d.parts.itemName.textColor, 15007744);
  assert.equal(d.parts.curItem.source, "10039");
  assert.equal(d.parts.curItemNum.text, "数量:21");
  assert.equal(d.showNum, 10);
  assert.equal(d.parts.inputNum.text, "10");
});

test("ItemSplit 无 showQuality: quality_undefined/颜色回退", () => {
  const d = split({ arg: [{ btCount: 2 }],
    stdItem: { ...BAG_MISC_SAMPLE_DATA.batchItem } });
  assert.equal(d.parts.itemBg.source,
    "quality_undefined");
  assert.equal(d.parts.imgBg.visible, false);
  assert.equal(d.parts.itemName.textColor, 15064527);
  assert.equal(d.showNum, 1);
});

test("ItemSplit 配置缺失静态残留/非 userItem 不开", () => {
  const d = split({ arg: [{ btCount: 9 }],
    stdItem: null });
  assert.equal(d.parts.imgBg.visible, false);
  assert.equal(d.parts.itemName.text, "金砖");
  assert.equal(d.parts.curItemNum.text, "数量:20");
  const d2 = split({ arg: [{ btCount: 9 }],
    isUserItem: false });
  assert.equal(d2.articlesData, null);
  assert.equal(d2.parts.itemName.text, "金砖");
});

test("ItemSplit setShowTxt 上限 btCount-1/±10", () => {
  let d = split({ arg: [{ btCount: 21,
    series: {} }] });
  d = split({ target: "biggestBtn" }, d, "click");
  assert.equal(d.showNum, 20);
  d = split({ target: "maxBtn" }, d, "click");
  assert.equal(d.showNum, 20);
  d = split({ target: "minimumBtn" }, d, "click");
  assert.equal(d.showNum, 10);
  d = split({ target: "minBtn" }, d, "click");
  assert.equal(d.showNum, 9);
});

test("ItemSplit focusOut 上限全量与按钮不一致", () => {
  let d = split({ arg: [{ btCount: 21,
    series: {} }] });
  d = split({ text: "21" }, d, "focusOut");
  assert.equal(d.showNum, 21);
  d = split({ text: "0" }, d, "focusOut");
  assert.equal(d.showNum, 1);
});

test("ItemSplit sure 无 series 不发/有 series 透出", () => {
  let d = split({ arg: [{ btCount: 4 }] });
  d = split({ target: "sure" }, d, "click");
  assert.ok(!d.effects.some((e) =>
    e.startsWith("send_8_5")));
  d = split({ arg: [{ btCount: 4, series: {} }] });
  d = split({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes("send_8_5:series,2透出"));
});

test("ItemSplit setShowTxt 无 articlesData 抛且 showNum 已改", () => {
  const d = split({ arg: 1 }, null, "setShowTxt");
  assert.equal(d.threw, true);
  assert.equal(d.showNum, 2);
});

test("Recycle initUI/open: 标题/itemGrp 隐/观察", () => {
  let d = recycle({}, null, "initUI");
  assert.equal(d.title, "物品回收");
  assert.equal(d.parts.dragDropUI.state, "default4");
  assert.equal(d.parts.itemGrp.visible, false);
  d = recycle({}, d);
  assert.ok(d.effects.includes(
    "observe:postItemRecycle->updateItem"));
  assert.ok(d.effects.includes(
    "observe:post_8_11->updateView"));
});

test("Recycle updateItem 可回收: 图标/品质/行/textFlow 空", () => {
  let d = recycle({}, null, "initUI");
  d = recycle({ arg: { wItemId: 1, btCount: 3,
    series: {} } }, d, "updateItem");
  assert.equal(d.parts.itemGrp.visible, true);
  assert.equal(d.parts.itemIcon.source, "10000");
  assert.equal(d.parts.itemQua.source,
    "quality_undefined");
  assert.equal(d.parts.itemNum.text, "3");
  assert.equal(d.recoverRows.length, 1);
  assert.equal(d.isData.wItemId, 1);
  assert.equal(d.parts.itemTxt.textFlow, "");
  const items = bagMiscListItemsFor(d)(
    { tag: "List", attrs: { id: "itemList" } });
  assert.equal(items.length, 1);
  assert.equal(items[0].skinName, "ItemBaseSkin");
});

test("Recycle updateItem 不可回收: isData null/红提示", () => {
  const d = recycle({ arg: { wItemId: 249,
    btCount: 1 },
    stdItem: { ...BAG_MISC_SAMPLE_DATA.batchItem } },
    null, "updateItem");
  assert.equal(d.isData, null);
  assert.equal(d.parts.itemTxt.textFlow,
    "|C:0xEC613A&T:这个东西我用不上还是你自己留着吧|");
  assert.equal(d.recoverRows.length, 0);
});

test("Recycle updateItem 配置缺失残留/e 假不动", () => {
  const d = recycle({ arg: { wItemId: 999,
    btCount: 5 }, stdItem: null }, null, "updateItem");
  assert.equal(d.parts.itemGrp.visible, true);
  assert.equal(d.parts.itemIcon.source, "");
  assert.equal(d.isData, null);
  const d2 = recycle({ arg: null }, d, "updateItem");
  assert.equal(d2.parts.itemGrp.visible, true);
});

test("Recycle sure: 配置缺失静默/容量不足/无 isData", () => {
  let d = recycle({ target: "sure",
    bagRemain5: null }, null, "click");
  assert.equal(d.effects.length, 0);
  d = recycle({ target: "sure",
    bagCapacity: false }, null, "click");
  assert.ok(d.effects[0].startsWith("tip:|C:0xf56f00"));
  d = recycle({ target: "sure" }, null, "click");
  assert.ok(d.effects.includes(
    "tip:|C:0xff7700&T:该道具无法回收|"));
});

test("Recycle sure 直发/topLine 确认后发", () => {
  let d = recycle({ arg: { wItemId: 1,
    btCount: 1, series: {}, topLine: "" } },
    null, "updateItem");
  d = recycle({ target: "sure" }, d, "click");
  assert.ok(d.effects.includes("send_8_10:-1,series透出"));
  d = recycle({ arg: { wItemId: 1, btCount: 1,
    series: {}, topLine: "极品" } },
    null, "updateItem");
  d = recycle({ target: "sure" }, d, "click");
  assert.ok(d.effects.some((e) =>
    e.includes("你确认要回收合成木剑吗")));
  assert.ok(!d.effects.includes(
    "send_8_10:-1,series透出"));
  d = recycle({ target: "sure",
    cautionConfirm: true }, d, "click");
  assert.ok(d.effects.includes("send_8_10:-1,series透出"));
});

test("Recycle updateView 成功清/失败提示/其他不动", () => {
  let d = recycle({ arg: { wItemId: 1,
    btCount: 1, series: {} } }, null, "updateItem");
  d = recycle({ arg: { isSuccess: 1, type: -1 } },
    d, "updateView");
  assert.equal(d.parts.itemGrp.visible, false);
  assert.equal(d.recoverRows.length, 0);
  assert.equal(d.parts.itemTxt.text,
    "从背包拖入物品可查看回收奖励");
  assert.equal(d.mcVisible, true);
  d = recycle({ arg: { isSuccess: 0, type: -1 } },
    d, "updateView");
  assert.ok(d.effects.includes(
    "tip:|C:0xff7700&T:回收失败|"));
  const n = d.effects.length;
  d = recycle({ arg: { isSuccess: 1, type: 0 } },
    d, "updateView");
  assert.equal(d.effects.length, n);
});

test("Recycle closeView 匹配重刷/close 清 isData", () => {
  let d = recycle({ arg: { wItemId: 1,
    btCount: 2, series: {} } }, null, "updateItem");
  d = recycle({ arg: { isSuccess: 1, itemID: 2 } },
    d, "closeView");
  assert.equal(d.parts.itemNum.text, "2");
  d = recycle({ arg: { isSuccess: 1, itemID: 1 } },
    d, "closeView");
  assert.equal(d.recoverRows.length, 1);
  d = recycle({}, d, "close");
  assert.equal(d.isData, null);
});

test("apply: parts 赋值/hostMissing/签名", () => {
  const d = gold({ arg: [1] });
  const list = { items: [
    { id: "leftMoney", tag: "Image",
      path: "root/leftMoney", visible: true,
      rect: { x: 0, y: 0, width: 60, height: 60 } },
    { id: "curYuanBao", tag: "Label",
      path: "root/curYuanBao", visible: true,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
    { id: "inputNum", tag: "EditableText",
      path: "root/inputNum", visible: true,
      rect: { x: 0, y: 0, width: 10, height: 10 } },
    { id: "sure", tag: "Button",
      path: "root/sure", visible: true,
      button: { label: "转  换" },
      rect: { x: 0, y: 0, width: 10, height: 10 } },
  ] };
  const stats = applyBagMiscSkinData(list, d);
  assert.equal(list.items[0].source, "icon_jinbi");
  assert.equal(list.items[1].text, "拥有:12.3万");
  assert.equal(list.items[2].text, "0");
  assert.ok(stats.hostMissing.includes("dragDropUI"));
  assert.equal(stats.moneyType, 1);
  assert.ok(bagMiscSkinSignature(d).includes("moneyType"));
  assert.equal(bagMiscSkinSignature(null), "none");
});

test("空事件/未知事件显形", () => {
  const d = bagMiscSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned,
    Object.keys(BAG_MISC_SKINS.BagBatchUseSkin.parts)
      .length);
  const u = batch({}, null, "nope");
  assert.equal(u.branch, "unknownHostEvent");
  assert.ok(u.pendingSegments.includes(
    "unknownHostEvent"));
});
