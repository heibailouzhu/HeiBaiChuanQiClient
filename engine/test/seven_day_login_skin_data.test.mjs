// SevenDayLogin 两皮肤 1:1 数据赋值测试:
// SevenDayLoginView 七日登录面板 +
// SevenDayItemView 天数格,
// check sevenday=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  SEVEN_DAY_LOGIN_SKINS,
  SEVEN_DAY_LOGIN_SAMPLE_DATA,
  sevenDayLoginSkinData,
  sevenDayLoginListItemsFor,
  applySevenDayLoginSkinData,
  sevenDayLoginSkinSignature,
} from "../src/seven_day_login_skin_data.mjs";

const NOW = 1700000000000;
const view = (params = {}, prev, event = "open") =>
  sevenDayLoginSkinData({
    event, params: { arg: [92004],
      serverTimeMs: NOW, ...params }, prev });
const item = (data, params = {}, prev,
    event = "dataChanged") =>
  sevenDayLoginSkinData({
    skin: "SevenDayItemViewSkin",
    event, params: { data, ...params }, prev });
const info = (over = {}, outer = {}) => ({
  activityInfo: { endTime: NOW / 1000 + 90061,
    redDot: 4,
    info: { dayInfo: 2, loginDay: 2, ...over },
    ...outer } });

test("皮肤元数据: 两皮肤/宿主/引用数/尺寸/残留默认", () => {
  assert.equal(
    Object.keys(SEVEN_DAY_LOGIN_SKINS).length, 2);
  const v = SEVEN_DAY_LOGIN_SKINS
    .SevenDayLoginViewSkin;
  assert.equal(v.host, "app.SevenDayLoginView");
  assert.equal(v.width, 707);
  assert.equal(v.height, 538);
  assert.equal(v.exmlRefs, 0);
  assert.equal(v.jsRefs, 1);
  // dayImg 皮肤默认第2天图
  assert.equal(v.parts.dayImg.source, "qr_t2_2");
  // actTime 皮肤静态假倒计时
  assert.equal(v.parts.actTime.text, "2天5时30分");
  assert.equal(v.parts.receiveBtn.label, "领取奖励");
  assert.equal(v.parts.receiveImg.visible, false);
  const i = SEVEN_DAY_LOGIN_SKINS
    .SevenDayItemViewSkin;
  assert.equal(i.host, "app.SevenDayItemView");
  assert.equal(i.width, 140);
  assert.equal(i.height, 161);
  assert.equal(i.exmlRefs, 1);
  assert.equal(i.jsRefs, 0);
  assert.equal(i.parts.dayImg.source, "qr_t1_1");
  assert.equal(i.parts.isSelect.visible, false);
  assert.equal(i.parts.receive.visible, false);
  assert.equal(i.parts.redPoint.visible, false);
});

test("空态: 两皮肤未赋值全件", () => {
  assert.equal(sevenDayLoginSkinData({})
    .unassigned, 13);
  assert.equal(sevenDayLoginSkinData({
    skin: "SevenDayItemViewSkin" }).unassigned, 4);
});

test("View open: send_25_2/天图/首个未领选中/红点单格", () => {
  const d = view();
  assert.equal(d.threw, false);
  assert.equal(d.actId, 92004);
  assert.ok(d.effects.includes(
    "send_25_2:92004透出(writeInt)"));
  assert.ok(d.effects.includes(
    "observe:post_25_3->updateInfo"));
  assert.ok(d.effects.includes(
    "observe:post_25_5->updateInfo"));
  // dayInfo=2: 第1天已领, 其余未领
  assert.deepEqual(d.dayInfo,
    [1, 0, 0, 0, 0, 0, 0]);
  // redDot=4 读第2位: 仅第2格红点
  assert.deepEqual(d.redPointInfo,
    [0, 1, 0, 0, 0, 0, 0]);
  // 首个未领=第2天选中
  assert.equal(d.curIndex, 2);
  assert.equal(d.lastIndex, 0);
  assert.equal(d.parts.dayImg.source, "qr_t2_2");
  assert.equal(d.dayItems[1].selected, true);
  assert.equal(d.dayItems[0].selected, false);
  assert.deepEqual(d.dayItems.map(
    (x) => x.dayImgSource),
    ["qr_t1_1", "qr_t1_2", "qr_t1_3", "qr_t1_4",
      "qr_t1_5", "qr_t1_6", "qr_t1_7"]);
  assert.deepEqual(d.dayItems.map(
    (x) => x.dayIndex), [1, 2, 3, 4, 5, 6, 7]);
  assert.equal(d.dayItems[0].receiveState, 1);
  assert.equal(d.dayItems[1].redInfo, 1);
  // 未领: 按钮显/已领图隐, 奖励取第2行
  assert.equal(d.parts.receiveBtn.visible, true);
  assert.equal(d.parts.receiveImg.visible, false);
  assert.equal(d.rewardsData.length, 2);
  assert.equal(d.parts.curLogin.textFlow,
    "|C:0xffffff&T:活动已登录|2"
    + "|C:0xffffff&T:天|");
  assert.equal(d.parts.actTime.text, "1天1时1分");
  assert.equal(d.timerRunning, true);
  assert.equal(d.unassigned, 0);
});

test("View open 全领: curIndex 落第7天/按钮隐已领图显", () => {
  const d = view(info({ dayInfo: 0xfe },
    { redDot: 0 }));
  assert.deepEqual(d.dayInfo,
    [1, 1, 1, 1, 1, 1, 1]);
  assert.equal(d.curIndex, 7);
  assert.equal(d.parts.dayImg.source, "qr_t2_7");
  assert.equal(d.parts.receiveBtn.visible, false);
  assert.equal(d.parts.receiveImg.visible, true);
  assert.equal(d.rewardsData.length, 1);
});

test("View open 无 info: dayInfo 空仍选第7天/静态残留", () => {
  const d = view({ activityInfo: null });
  assert.deepEqual(d.dayInfo, []);
  assert.equal(d.curIndex, 7);
  assert.equal(d.parts.dayImg.source, "qr_t2_7");
  // curLogin/actTime 残留皮肤默认
  assert.equal(d.parts.curLogin.textFlow, null);
  assert.equal(d.parts.actTime.text, "2天5时30分");
  assert.equal(d.timerRunning, false);
  // receiveState undefined, 按钮显
  assert.equal(d.dayItems[6].receiveState,
    undefined);
  assert.equal(d.parts.receiveBtn.visible, true);
  assert.deepEqual(d.redPointInfo,
    [0, 0, 0, 0, 0, 0, 0]);
});

test("View open arg 假: actId 残留0 仍 send_25_2:0", () => {
  const d = view({ arg: [0] });
  assert.equal(d.actId, 0);
  assert.ok(d.effects.includes(
    "send_25_2:0透出(writeInt)"));
  // 合成样本只认 92004, 无 info
  assert.equal(d.curIndex, 7);
  // 配置查无 rewardList 残留
  assert.equal(d.rewardsData, null);
});

test("redDot 多位: 只首个命中格红点后 break", () => {
  const d = view(info({}, { redDot: 0xfe }));
  assert.deepEqual(d.redPointInfo,
    [1, 0, 0, 0, 0, 0, 0]);
});

test("redDot bit0 不读: redDot=1 无红点", () => {
  const d = view(info({}, { redDot: 1 }));
  assert.deepEqual(d.redPointInfo,
    [0, 0, 0, 0, 0, 0, 0]);
});

test("dayInfo bit0 不读: dayInfo=1 全未领选第1天", () => {
  const d = view(info({ dayInfo: 1 }));
  assert.deepEqual(d.dayInfo,
    [0, 0, 0, 0, 0, 0, 0]);
  assert.equal(d.curIndex, 1);
  assert.equal(d.parts.dayImg.source, "qr_t2_1");
});

test("loginDay 缺失: curLogin 拼 undefined", () => {
  const d = view(info({ loginDay: undefined }));
  assert.ok(d.parts.curLogin.textFlow
    .includes("|undefined|"));
});

test("cdTime=0: 不启定时 actTime 残留静态文本", () => {
  const d = view({ activityInfo: {
    endTime: NOW / 1000, redDot: 0,
    info: { dayInfo: 2, loginDay: 2 } } });
  assert.equal(d.cdTime, 0);
  assert.equal(d.timerRunning, false);
  assert.equal(d.parts.actTime.text, "2天5时30分");
});

test("cdTime 负值: 照启立即清空", () => {
  const d = view({ activityInfo: {
    endTime: NOW / 1000 - 60, redDot: 0,
    info: { dayInfo: 2, loginDay: 2 } } });
  assert.equal(d.parts.actTime.text, "");
  assert.equal(d.timerRunning, false);
});

test("onClick 切天: 旧格取消选中/已领天按钮隐", () => {
  const prev = view();
  const d = view({ dayIndex: 1 }, prev, "onClick");
  assert.equal(d.lastIndex, 2);
  assert.equal(d.curIndex, 1);
  assert.equal(d.dayItems[1].selected, false);
  assert.equal(d.dayItems[0].selected, true);
  assert.equal(d.parts.dayImg.source, "qr_t2_1");
  assert.equal(d.parts.receiveBtn.visible, false);
  assert.equal(d.parts.receiveImg.visible, true);
  assert.equal(d.rewardsData.length, 1);
});

test("onClick dayIndex 缺失: refeshView 抛在选中前", () => {
  const prev = view();
  const d = view({}, prev, "onClick");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "refeshView:dayItem[e].setSelect");
  // 按钮显隐已重置, 旧格已取消选中
  assert.equal(d.parts.receiveBtn.visible, true);
  assert.equal(d.dayItems[1].selected, false);
});

test("refeshView lastIndex 越界: 抛且新格未选中", () => {
  const prev = view();
  const d = view({ index: 3, lastIndex: 9 },
    prev, "refeshView");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "refeshView:dayItem[lastIndex].setSelect");
  assert.equal(d.dayItems[2].selected, false);
});

test("refeshView 配置行缺失: rewardList 残留", () => {
  const prev = view();
  const d = view({ index: 3,
    rowsByAct: { 92004: {} } }, prev, "refeshView");
  assert.equal(d.threw, false);
  // 仍是 open 时第2行奖励
  assert.equal(d.rewardsData.length, 2);
  assert.equal(d.parts.dayImg.source, "qr_t2_3");
});

test("reveiveFun 背包足: send_25_1 cBuy writeByte 透出", () => {
  const prev = view();
  const d = view({}, prev, "reveiveFun");
  assert.ok(d.effects.some((e) =>
    e.startsWith("send_25_1:92004:cBuy(12):[2]")
    && e.includes("writeByte")));
});

test("reveiveFun 背包不足: IrCm 提示透出不发", () => {
  const prev = view();
  const d = view({ bagCapacity: false },
    prev, "reveiveFun");
  assert.ok(d.effects.some((e) =>
    e.startsWith("tips:IrCm:")));
  assert.equal(d.effects.some((e) =>
    e.startsWith("send_25_1:")), false);
});

test("reveiveFun BagRemain 缺失: 静默无-op", () => {
  const prev = view();
  const d = view({ bagRemain: null },
    prev, "reveiveFun");
  assert.equal(d.effects.some((e) =>
    e.startsWith("send_25_1:")
    || e.startsWith("tips:")), false);
});

test("reveiveFun curIndex=0: 全忽略", () => {
  const d = view({ curIndex: 0, actId: 92004 },
    null, "reveiveFun");
  assert.equal(d.effects.length, 0);
});

test("reveiveFun conf 缺失: send 内层不发", () => {
  const prev = view();
  const d = view({ confs: {} }, prev, "reveiveFun");
  assert.ok(d.effects.includes(
    "send_25_1:conf缺失不发"));
});

test("updateInfo 重刷: lastIndex=旧 curIndex 取消选中", () => {
  const prev = view();
  const d = view(info({ dayInfo: 0x06 }),
    prev, "updateInfo");
  // 第1/2天已领, 首个未领第3天
  assert.equal(d.curIndex, 3);
  assert.equal(d.lastIndex, 2);
  assert.equal(d.dayItems[1].selected, false);
  assert.equal(d.dayItems[2].selected, true);
});

test("close: 解绑全件/停定时/dayInfo=null 其余残留", () => {
  const prev = view();
  const d = view({}, prev, "close");
  assert.equal(d.dayInfo, null);
  assert.equal(d.actId, 92004);
  assert.equal(d.curIndex, 2);
  assert.equal(d.timerRunning, false);
  assert.ok(d.effects.includes(
    "unbind:receiveBtn:reveiveFun"));
  assert.ok(d.effects.includes(
    "unbind:dayItem7:onClick"));
});

test("Item dataChanged: 已领+红点同显", () => {
  const d = item({ receiveState: 1, redInfo: 1 });
  assert.equal(d.parts.receive.visible, true);
  assert.equal(d.parts.redPoint.visible, true);
  // isSelect/dayImg 不赋值残留
  assert.equal(d.unassigned, 2);
});

test("Item dataChanged: undefined 落双隐", () => {
  const d = item({});
  assert.equal(d.parts.receive.visible, false);
  assert.equal(d.parts.redPoint.visible, false);
});

test("Item dataChanged data 缺失: 无守卫抛", () => {
  const d = item(null);
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "dataChanged:data.receiveState");
});

test("Item setSelect/setCurDay: 原样直赋/拼图名", () => {
  let d = item(null, { value: true }, null,
    "setSelect");
  assert.equal(d.parts.isSelect.visible, true);
  d = item(null, { value: 5 }, d, "setCurDay");
  assert.equal(d.parts.dayImg.source, "qr_t1_5");
  d = item(null, {}, d, "setCurDay");
  assert.equal(d.parts.dayImg.source,
    "qr_t1_undefined");
});

test("listItemsFor: rewardList 展开 ItemBaseSkin", () => {
  const d = view();
  const fn = sevenDayLoginListItemsFor(d);
  const items = fn({ tag: "List",
    attrs: { id: "rewardList" } });
  assert.equal(items.length, 2);
  assert.equal(items[0].skinName, "ItemBaseSkin");
  assert.equal(fn({ tag: "List",
    attrs: { id: "other" } }), null);
  assert.equal(fn({ tag: "Group",
    attrs: { id: "rewardList" } }), null);
});

test("apply: 顶层 dayImg 与项内 dayImg 分开赋值", () => {
  const d = view();
  const mk = (id, path, tag = "Image") => ({
    id, path, tag, visible: true, source: null,
    rect: { x: 0, y: 0, width: 10, height: 10 } });
  const items = [
    mk("curLogin", "Label#curLogin", "Label"),
    mk("dayImg", "Image#dayImg"),
    mk("rewardList", "Scroller/List#rewardList",
      "List"),
    mk("receiveBtn", "Button#receiveBtn", "Button"),
    mk("receiveImg", "Image#receiveImg"),
    mk("actTime", "Label#actTime", "Label"),
  ];
  items[3].button = { label: null };
  for (let n = 1; n <= 7; n++) {
    items.push(mk(`dayItem${n}`,
      `Group[3]/SevenDayItemView#dayItem${n}`,
      "Group"));
    for (const sub of ["isSelect", "dayImg",
        "redPoint", "receive"])
      items.push(mk(sub,
        `Group[3]/SevenDayItemView#dayItem${n}`
        + `@SevenDayItemViewSkin/Image#${sub}`));
  }
  const stats = applySevenDayLoginSkinData(
    { items }, d, {});
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.rewardsCount, 2);
  assert.equal(stats.curIndex, 2);
  const top = items.find((i) => i.path
    === "Image#dayImg");
  assert.equal(top.source, "qr_t2_2");
  const item2Day = items.find((i) => i.path
    .includes("#dayItem2@") && i.id === "dayImg");
  assert.equal(item2Day.source, "qr_t1_2");
  const item2Sel = items.find((i) => i.path
    .includes("#dayItem2@") && i.id === "isSelect");
  assert.equal(item2Sel.visible, true);
  const item1Recv = items.find((i) => i.path
    .includes("#dayItem1@") && i.id === "receive");
  assert.equal(item1Recv.visible, true);
  const item2Red = items.find((i) => i.path
    .includes("#dayItem2@") && i.id === "redPoint");
  assert.equal(item2Red.visible, true);
});

test("签名: undefined 显形且稳定", () => {
  const d = view({ activityInfo: null });
  const sig = sevenDayLoginSkinSignature(d);
  assert.ok(sig.includes("__undef"));
  assert.equal(sig, sevenDayLoginSkinSignature(d));
  assert.equal(sevenDayLoginSkinSignature(null),
    "none");
  assert.equal(
    SEVEN_DAY_LOGIN_SAMPLE_DATA.info.redDot, 4);
});
