// 设置 sys17: 合成包验证 (布局
// 核旧 XwoNAr/BRMgl/Kdae/
// KeyUiData/MathUtils/SetUp*)。
// 零区 fixture 有真实 17/3 全量
// 一帧 (capture-zero), 其余
// 消息合成验证; combat fixture
// 无 sys17。真实字节其余消息
// 待楼主批准零区实测。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader,
         decodeClientPacket,
         decodeServerPacket,
         encodeSettingKeysRequest,
         encodeSettingKeysRequestMobile,
         encodeSettingSetKey,
         encodeSettingSetKeyMobile,
         encodeSettingClearKey,
         encodeSettingClearKeyMobile,
         encodeSettingSwitch,
         encodeSettingValue,
         encodeSettingResetPage,
         encodeSettingSelectAll }
  from "../src/codec.mjs";
import { SettingStore, SETTING_GROUP,
         SETTING_KEY, valueAtBit,
         valueBitByArr, valueSAtBit }
  from "../src/setting.mjs";
import { settingPanelStateFor }
  from "../src/setting_panel.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { GameSession }
  from "../src/session.mjs";
import { PROP } from "../src/entity.mjs";

const G = SETTING_GROUP, K = SETTING_KEY;
const readerOf = (w) => new Reader(w.bytes());
const bitsOf = (keys) => keys.reduce(
  (a, k) => a | (1 << (k - 1)), 0);
// 合成配置仿真实结构 (量级取真实
// 哨兵 idx1/2, 非本体)
const makeTables = () => new ConfigTables({
  StdItems: {
    301: { id: 301, name: "裁决之杖",
           icon: 1234 },
  },
  ItemSettingConfig: {
    2: { idx: 2, type: 1, itemid: 65533,
         value1: true, value2: false },
    1: { idx: 1, type: 1, itemid: 65534,
         value1: true, value2: false },
    3: { idx: 3, type: 3, itemid: 301,
         openday: 3, value1: true,
         value2: true },
    4: { idx: 4, type: 2, itemid: 999,
         value1: false, value2: false },
  },
  RecyclingSettingConfig: {
    1: { 1: { id: 1, idx: 1, optionid: 1,
               name: "回收甲", title: "装备",
               tips: "t", showQuality: 1,
               itemlevel: 10, value: 0 },
         2: { id: 1, idx: 2, optionid: 2,
              name: "回收乙", title: "装备",
              tips: "t", showQuality: 2,
              itemlevel: 20, value: 0,
              ShowLimit: { zsLevel: 7 } } },
    2: { 1: { id: 2, idx: 1, optionid: 33,
               name: "回收丙", title: "材料",
               tips: "t", showQuality: 0,
               itemlevel: 30, value: 0,
               VipLV: 2 } },
  },
});
const mkStore = (opts) => {
  const store = new SettingStore(opts);
  const tables = makeTables();
  store.setConfProviders({
    itemSettingRows: () =>
      tables.itemSettingRows(),
    recyclingSettingRows: () =>
      tables.recyclingSettingRows(),
    itemView: (id) => tables.itemView(id),
  });
  return store;
};
// 物品位数组: pos 为 1 起位号
function itemBits(posList, words = 1) {
  const arr = Array(words).fill(0);
  for (const pos of posList) {
    const e = pos - 1;
    arr[e >> 5] |= (1 << (e & 31));
  }
  return arr;
}
function writeItems(w, arr) {
  w.i8(arr.length);
  for (const v of arr) w.i32(v);
  return w;
}
// 全量 17/3 合成包 (各组可覆盖)
function writeAll(w, o = {}) {
  w.i32(o.basic ?? bitsOf([1, 2, 7, 13]));
  w.i16(o.system ?? bitsOf([1, 3, 6]));
  w.i16(o.drugsBits ?? bitsOf([3, 7]));
  for (const v of o.drugsBytes
       ?? [75, 70, 65, 60, 5]) w.i8(v);
  for (const v of o.drugsInts
       ?? [50, 100, 40, 299, 30, 300,
           20, 10000, 10, 0]) w.i32(v);
  for (const v of o.protectVals
       ?? [300, 55, 200, 58]) w.i32(v);
  w.i16(o.protectBits ?? bitsOf([1]));
  w.i16(o.aiBits ?? bitsOf([1, 3, 14]));
  for (const v of o.aiBytes
       ?? [22, 1, 60, 7]) w.i8(v);
  for (const v of o.recycleBits
       ?? [0b101, 1, 0, 0]) w.i32(v);
  writeItems(w, o.itemArr ?? itemBits(
    [1, 3, 4, 5, 6, 7, 8, 9, 10]));
  return w;
}
const keyData = (w, type, pos, id) =>
  w.i8(type).i32(pos).i32(id);

test("位运算原文复刻 (含回调分发)", () => {
  assert.equal(valueAtBit(0b101, 1), 1);
  assert.equal(valueAtBit(0b101, 2), 0);
  assert.equal(valueAtBit(-1, 13), 1);
  assert.equal(valueBitByArr([0, 1], 32),
               true);
  assert.equal(valueBitByArr([0], 100),
               false);
  const seen = [];
  const arr = itemBits([1, 2, 3, 4]);
  // e=1,2 走 cb1; e=3 奇位走 cb1;
  // e=4 (e-1 奇>1) 走 cb2
  for (let e = 1; e <= 4; e++)
    valueSAtBit(arr, e,
      (t) => seen.push(["cb1", e, t]),
      (t) => seen.push(["cb2", e, t]));
  assert.deepEqual(seen, [
    ["cb1", 1, 1], ["cb1", 2, 1],
    ["cb1", 3, 1], ["cb2", 4, 1]]);
});

test("17/1/11 快捷键全量先清后填", () => {
  const store = mkStore();
  let w = new Writer().i32(2);
  keyData(w, 1, 0, 100);
  keyData(w, 0, 1, 301);
  let ev = store.apply(17, 1, readerOf(w));
  assert.deepEqual([ev.type, ev.msg,
    ev.count, ev.remaining],
    ["setting-keys", 1, 2, 0]);
  assert.deepEqual(store.keyInfo[0],
    { type: 1, pos: 0, id: 100 });
  assert.equal(store.getSkillKey(301), 1);
  assert.equal(store.getSkillPosByID(100), 0);
  assert.equal(store.getSkillPosByID(301),
               -1); // type0 非技能
  // 17/11 同 post_17_1 先清
  w = new Writer().i32(1);
  keyData(w, 1, 5, 200);
  ev = store.apply(17, 11, readerOf(w));
  assert.equal(ev.remaining, 0);
  assert.deepEqual(Object.keys(store.keyInfo),
                   ["5"]);
});

test("17/2/12 平台门与技能推送候选, 17/5 合并", () => {
  const store = mkStore();
  let w = new Writer().i32(1);
  keyData(w, 0, 0, 0); // 空位
  store.apply(17, 1, readerOf(w));
  // 桌面 17/2: 新技能落空位未学 -> 候选
  w = new Writer().i32(1);
  keyData(w, 1, 0, 100);
  let ev = store.apply(17, 2, readerOf(w),
    { isMobile: false,
      hasSkill: () => false });
  assert.deepEqual([ev.applied,
    ev.skillPush, ev.remaining],
    [true, [{ pos: 0, id: 100,
              known: false }], 0]);
  // 已学不推; 非空位不推
  w = new Writer().i32(1);
  keyData(w, 1, 0, 101);
  ev = store.apply(17, 2, readerOf(w),
    { isMobile: false,
      hasSkill: () => true });
  assert.deepEqual(ev.skillPush, []);
  // 手机版收到 17/2 整包不读
  w = new Writer().i32(1);
  keyData(w, 1, 9, 999);
  const len = w.bytes().length;
  ev = store.apply(17, 2, readerOf(w),
    { isMobile: true });
  assert.deepEqual([ev.applied,
    ev.platformSkipped, ev.remaining],
    [false, true, len]);
  assert.equal(store.keyInfo[9], undefined);
  // 17/12 桌面不读, 手机读合并无推送
  ev = store.apply(17, 12, readerOf(w),
    { isMobile: false });
  assert.equal(ev.platformSkipped, true);
  ev = store.apply(17, 12, readerOf(w),
    { isMobile: true,
      hasSkill: () => false });
  assert.deepEqual([ev.applied,
    ev.skillPush, ev.remaining],
    [true, [], 0]);
  assert.equal(store.keyInfo[9].id, 999);
  // 17/5 下行合并无平台门
  w = new Writer().i32(1);
  keyData(w, 0, 3, 301);
  ev = store.apply(17, 5, readerOf(w),
    { isMobile: true });
  assert.deepEqual([ev.applied,
    ev.remaining], [true, 0]);
  assert.equal(store.keyInfo[3].id, 301);
});

test("17/3 全量七组恰好读完/位图/钳制/双键", () => {
  const store = mkStore();
  const ev = store.apply(17, 3,
    readerOf(writeAll(new Writer())),
    { isMobile: false, circle: 5 });
  assert.deepEqual([ev.type, ev.remaining],
                   ["setting-all", 0]);
  const info = store.setUpInfo;
  assert.deepEqual(
    [info[G.Basics][K.ShowHuman],
     info[G.Basics][K.ShowMonster],
     info[G.Basics][K.Bit3],
     info[G.Basics][K.autoTask],
     info[G.Basics][K.shieldPet]],
    [1, 1, 0, 1, 1]);
  assert.deepEqual(
    [ev.derived.frameRate, ev.derived.scale,
     ev.derived.sound, ev.derived.bgSound],
    [60, 1, 1, 0]);
  assert.deepEqual(ev.autoScaleFix, []);
  assert.deepEqual(ev.initSetting, {
    updateMonsterName: true,
    effectOn: 1, bgOn: 0 });
  // 药品: bit3/7 -> key102/106,
  // Per/Blood 皆0 -> Per 置1
  const drugs = info[G.Drugs];
  assert.deepEqual(
    [drugs[K.DrugsPer], drugs[K.DrugsBlood],
     drugs[K.DrugsComRed],
     drugs[K.DrugsSelectLiaoShangYao],
     drugs[K.DrugsRed], drugs[K.DrugsHP],
     drugs[K.DrugsHPTime],
     drugs[K.DrugsMPTime],
     drugs[K.DrugsMomentHPTime],
     drugs[K.DrugsLiaoShangYaoTime]],
    [1, 0, 1, 1, 75, 50, 300, 300, 300,
     300]);
  assert.deepEqual(
    [info[G.Protection][K.Hp1Val],
     info[G.Protection][K.Hp1Item],
     info[G.Protection][K.Hp1State],
     info[G.Protection][K.Hp2State]],
    [300, 55, 1, 0]);
  assert.deepEqual(
    [info[G.AI][1], info[G.AI][3],
     info[G.AI][14], info[G.AI][K.AiSkillID],
     info[G.AI][K.AiHpLess]],
    [1, 1, 1, 22, 60]);
  // 回收: optionid1/3/33 置位布尔
  assert.deepEqual(
    [info[G.Recycle][0], info[G.Recycle][1],
     info[G.Recycle][32]],
    [true, false, true]);
  // 物品: All_Pick1/All_Mark0,
  // 四行 sel 全1 -> Pick/Mark 汇总1
  const items = info[G.Items];
  assert.deepEqual(
    [items[K.ItemAllPick], items[K.ItemAllMark],
     items[K.ItemPick], items[K.ItemMark],
     ev.items.itemCount],
    [1, 0, 1, 1, 4]);
  assert.equal(items[3], items[4]);
  assert.equal(items[3], store.itemList[0]);
  assert.deepEqual(store.itemList[0].pos,
                   [3, 4]);
  assert.equal(store.itemList[0].itemName,
               null);
  assert.equal(store.itemList[0].itemNameKey,
    "language_CURRENCY_NAME_1");
  assert.equal(store.itemList[1].itemNameKey,
    "language_CURRENCY_NAME_18");
  assert.equal(store.itemList[2].itemName,
               "裁决之杖");
  assert.equal(store.itemList[2].openDay, 3);
  assert.equal(store.itemList[3].itemName,
               null);
  assert.equal(store.itemList[3].itemNameKey,
               null);
  assert.equal(store.getDataById(301),
               store.itemList[2]);
  assert.equal(store.settingsLoaded, true);
});

test("物品汇总回调怪癖: sel1零只压Pick, sel2零只压Mark", () => {
  const store = mkStore();
  // idx1 sel1=0 sel2=1, 其余全1
  let ev = store.apply(17, 3, readerOf(
    writeAll(new Writer(), { itemArr:
      itemBits([4, 5, 6, 7, 8, 9, 10]) })),
    { circle: 5 });
  assert.deepEqual([ev.items.pick,
    ev.items.mark], [0, 1]);
  // idx2 sel2=0, 其余全1
  ev = store.apply(17, 3, readerOf(
    writeAll(new Writer(), { itemArr:
      itemBits([3, 4, 5, 7, 8, 9, 10]) })),
    { circle: 5 });
  assert.deepEqual([ev.items.pick,
    ev.items.mark], [1, 0]);
});

test("getSystem 派生帧率/缩放/摇杆与低转生自动scale", () => {
  const store = mkStore();
  const sys4 = (keys, ctx) => store.apply(
    17, 4, readerOf(new Writer().i8(G.System)
      .i16(bitsOf(keys))), ctx);
  let ev = sys4([K.HighQuality, K.LowQuality],
                { circle: 5 });
  assert.equal(ev.derived.frameRate, 60);
  ev = sys4([K.LowQuality, K.SwimShow],
            { circle: 5 });
  assert.equal(ev.derived.frameRate, 30);
  ev = sys4([K.SwimShow], { circle: 5 });
  assert.equal(ev.derived.frameRate, 10);
  ev = sys4([], { circle: 5 });
  assert.deepEqual([ev.derived.frameRate,
    ev.derived.scale], [60, 1]);
  // 多 scale 同置顺序覆盖 scale3 胜
  ev = sys4([K.scale1, K.scale3],
            { circle: 5 });
  assert.equal(ev.derived.scale, 1.5);
  // 缺转生上下文不改不发
  ev = sys4([], {});
  assert.deepEqual([ev.autoScaleFix,
    ev.derived.autoScaleUnknown],
    [null, true]);
  // 低转生桌面 scale1 未置位 -> 补发三包
  ev = sys4([], { circle: 1,
                  isMobile: false });
  assert.deepEqual(ev.autoScaleFix, [
    { group: G.System, key: K.scale1,
      value: 1 },
    { group: G.System, key: K.scale2,
      value: 0 },
    { group: G.System, key: K.scale3,
      value: 0 }]);
  assert.equal(store.getValue(G.System,
                              K.scale1), true);
  assert.equal(ev.derived.scale, 1);
  // 低转生手机 scale2 未置位
  ev = sys4([K.Rocker], { circle: 0,
                          isMobile: true });
  assert.deepEqual(
    ev.autoScaleFix.map((f) => f.value),
    [0, 1, 0]);
  assert.deepEqual([ev.derived.scale,
    ev.derived.rocker], [1.25, "Rocker2View"]);
  ev = sys4([], { circle: 5,
                  isMobile: true });
  assert.deepEqual([ev.derived.scale,
    ev.derived.rocker], [1.25, "RockerView"]);
});

test("17/4 单组重读与Recycle无分支怪癖, 17/7空", () => {
  const store = mkStore();
  store.apply(17, 3,
    readerOf(writeAll(new Writer())),
    { circle: 5 });
  let ev = store.apply(17, 4, readerOf(
    new Writer().i8(G.Basics)
      .i32(bitsOf([2]))));
  assert.deepEqual([ev.groupName,
    ev.remaining,
    store.getValue(G.Basics, K.ShowHuman),
    store.getValue(G.Basics,
                   K.ShowMonster)],
    ["Basics", 0, 0, 1]);
  ev = store.apply(17, 4, readerOf(
    writeItems(new Writer().i8(G.Items),
               itemBits([2, 3]))));
  assert.deepEqual([ev.applied,
    ev.remaining, ev.allMark], [true, 0, 1]);
  // Recycle=7 无分支不读余下
  const w = new Writer().i8(G.Recycle)
    .i32(1).i32(2);
  ev = store.apply(17, 4, readerOf(w));
  assert.deepEqual([ev.applied,
    ev.groupName, ev.remaining],
    [false, "Recycle", 8]);
  ev = store.apply(17, 4, readerOf(
    new Writer().i8(99).i8(1)));
  assert.deepEqual([ev.applied,
    ev.groupName, ev.remaining],
    [false, null, 1]);
  ev = store.apply(17, 7,
                   readerOf(new Writer()));
  assert.deepEqual([ev.type, ev.remaining],
                   ["setting-7-empty", 0]);
  assert.equal(store.apply(17, 6,
    readerOf(new Writer())), null);
  assert.equal(store.apply(13, 1,
    readerOf(new Writer())), null);
});

test("配置缺失整组不写/注入后位数组重建", () => {
  const store = new SettingStore();
  const ev = store.apply(17, 3,
    readerOf(writeAll(new Writer())),
    { circle: 5 });
  assert.equal(ev.remaining, 0);
  assert.equal(ev.items.configMissing, true);
  assert.equal(store.setUpInfo[G.Items],
               undefined);
  assert.deepEqual(store.setUpInfo[G.Recycle],
                   {});
  assert.equal(store.itemList.length, 0);
  const tables = makeTables();
  store.setConfProviders({
    itemSettingRows: () =>
      tables.itemSettingRows(),
    recyclingSettingRows: () =>
      tables.recyclingSettingRows(),
    itemView: (id) => tables.itemView(id),
  });
  assert.equal(store.itemList.length, 4);
  assert.equal(store.getValue(G.Items,
                              K.ItemPick), 1);
  assert.equal(store.setUpInfo[G.Recycle][0],
               true);
});

test("codec 发送字节全覆盖 (17/5丢group)", () => {
  const dec = (b) => decodeClientPacket(b);
  let d = dec(encodeSettingKeysRequest(
    0x1234, 7));
  assert.deepEqual([d.sys, d.msg,
    d.payload.remaining], [17, 1, 0]);
  d = dec(encodeSettingKeysRequestMobile(
    0x1234, 7));
  assert.deepEqual([d.sys, d.msg], [17, 11]);
  d = dec(encodeSettingSetKey(
    0x1234, 7, 2, 1, 100, -1));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i32(), d.payload.i32(),
    d.payload.i32(), d.payload.i32(),
    d.payload.remaining],
    [17, 2, 2, 1, 100, -1, 0]);
  d = dec(encodeSettingSetKeyMobile(
    0x1234, 7, 2, 0, 301, 0));
  assert.deepEqual([d.sys, d.msg], [17, 12]);
  d = dec(encodeSettingClearKey(
    0x1234, 7, 3));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i32()], [17, 3, 3]);
  d = dec(encodeSettingClearKeyMobile(
    0x1234, 7, 3));
  assert.deepEqual([d.sys, d.msg], [17, 13]);
  d = dec(encodeSettingSwitch(
    0x1234, 7, G.Items, 1449, 1));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8(), d.payload.i16(),
    d.payload.i8(), d.payload.remaining],
    [17, 4, G.Items, 1449, 1, 0]);
  // 17/5 载荷只有 key+value 5 字节
  const bytes = encodeSettingValue(
    0x1234, 7, K.DrugsHP, 88);
  d = dec(bytes);
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8(), d.payload.i32(),
    d.payload.remaining],
    [17, 5, K.DrugsHP, 88, 0]);
  assert.equal(bytes.length, 8 + 5);
  d = dec(encodeSettingResetPage(
    0x1234, 7, 1));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8()], [17, 6, 1]);
  d = dec(encodeSettingSelectAll(
    0x1234, 7, 1, 0));
  assert.deepEqual([d.sys, d.msg,
    d.payload.i8(), d.payload.i8()],
    [17, 7, 1, 0]);
});

test("会话 API 桌面序列/乐观更新/校验", () => {
  const sent = [], events = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  ses.state = "in-game"; ses.salt = 0x1234;
  ses.setSettingTables(makeTables());
  const frame = (msg, fill) => {
    const w = new Writer().u16(0x1234)
      .u8(17).u8(msg);
    fill?.(w);
    return w.bytes();
  };
  ses.handleFrame(frame(3,
    (w) => writeAll(w)));
  assert.equal(events.at(-1).type,
               "setting-all");
  assert.equal(sent.length, 0);
  assert.equal(ses.requestShortcutKeys(),
               true);
  assert.equal(ses.setShortcutKey(
    0, 1, 100, -1), true);
  assert.equal(ses.clearShortcutKey(0),
               true);
  // 开关乐观写: 基础显示人物关
  assert.equal(ses.setting.getValue(
    G.Basics, K.ShowHuman), 1);
  assert.equal(ses.setSettingSwitch(
    G.Basics, K.ShowHuman, 0), true);
  assert.equal(ses.setting.getValue(
    G.Basics, K.ShowHuman), 0);
  // 药品发送 key1 映射本地100
  assert.equal(ses.setSettingSwitch(
    G.Drugs, 1, 0), true);
  assert.equal(ses.setting.getValue(
    G.Drugs, K.DrugsPer), 0);
  // 物品位 pos3 映射 sel1, 双键同对象
  assert.equal(ses.setSettingSwitch(
    G.Items, 3, 0), true);
  assert.equal(ses.setting.itemList[0]
    .isSelected1, 0);
  // 回收 optionid2 映射本地键1
  assert.equal(ses.setSettingSwitch(
    G.Recycle, 2, 1), true);
  assert.equal(ses.setting
    .setUpInfo[G.Recycle][1], true);
  assert.equal(ses.setSettingValue(
    G.Drugs, K.DrugsHP, 88), true);
  assert.equal(ses.setting.getValue(
    G.Drugs, K.DrugsHP), 88);
  assert.equal(ses.resetSettingPage(0),
               true);
  // 全选标记本地全行置1再发
  ses.setting.itemList[1].isSelected2 = 0;
  assert.equal(ses.setItemSelectAll(1, 1),
               true);
  assert.equal(ses.setting.itemList[1]
    .isSelected2, 1);
  assert.equal(ses.setting.getValue(
    G.Items, K.ItemMark), 1);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[17, 1], [17, 2], [17, 3], [17, 4],
       [17, 4], [17, 4], [17, 4], [17, 5],
       [17, 6], [17, 7]]);
  // 17/5 载荷无 group
  const d5 = decodeClientPacket(sent[7]);
  assert.deepEqual([d5.payload.i8(),
    d5.payload.i32(), d5.payload.remaining],
    [K.DrugsHP, 88, 0]);
  // 参数域校验
  assert.throws(() => ses.setSettingSwitch(
    8, 1, 1), RangeError);
  assert.throws(() => ses.setSettingSwitch(
    1, 1, 2), RangeError);
  assert.throws(() => ses.setSettingValue(
    G.Drugs, 128, 1), RangeError);
  assert.throws(() => ses.setShortcutKey(
    0, 1, 1.5), RangeError);
  assert.throws(() => ses.resetSettingPage(7),
                RangeError);
  assert.throws(() => ses.setItemSelectAll(
    2, 1), RangeError);
  // 未注册 msg 计数忽略
  const unk = ses.store.unknownCount;
  ses.handleFrame(frame(6));
  assert.equal(ses.store.unknownCount,
               unk + 1);
});

test("会话手机分包与低转生autoScale补发", () => {
  const sent = [];
  const ses = new GameSession({
    send: (b) => sent.push(b),
    isMobile: true });
  ses.state = "in-game"; ses.salt = 0x1234;
  assert.equal(ses.requestShortcutKeys(),
               true);
  assert.equal(ses.setShortcutKey(
    1, 0, 301, 0), true);
  assert.equal(ses.clearShortcutKey(1),
               true);
  assert.deepEqual(sent.map((b) => {
    const d = decodeClientPacket(b);
    return [d.sys, d.msg];
  }), [[17, 11], [17, 12], [17, 13]]);
  // 无 self 转生上下文: 17/4 System
  // 不补发
  const frame = (msg, fill) => {
    const w = new Writer().u16(0x1234)
      .u8(17).u8(msg);
    fill?.(w);
    return w.bytes();
  };
  ses.handleFrame(frame(4, (w) =>
    w.i8(G.System).i16(0)));
  assert.equal(sent.length, 3);
  // 注入 self 转生1: 手机 scale2
  // 未置位补发 3×17/4
  ses.store.entities.set("1", {
    props: new Map(
      [[PROP.AP_ACTOR_CIRCLE, 1]]) });
  ses.store.selfRecog = 1n;
  ses.handleFrame(frame(4, (w) =>
    w.i8(G.System).i16(0)));
  assert.equal(sent.length, 6);
  const fixes = sent.slice(3).map((b) => {
    const d = decodeClientPacket(b);
    return [d.msg, d.payload.i8(),
            d.payload.i16(),
            d.payload.i8()];
  });
  assert.deepEqual(fixes, [
    [4, G.System, K.scale1, 0],
    [4, G.System, K.scale2, 1],
    [4, G.System, K.scale3, 0]]);
});

test("config_tables 设置两表视图/缺表区分", () => {
  const tables = makeTables();
  const rows = tables.itemSettingRows();
  assert.deepEqual(rows.map((r) => r.idx),
                   [1, 2, 3, 4]);
  assert.deepEqual(
    [rows[0].itemid, rows[0].value1,
     rows[2].openday],
    [65534, true, 3]);
  assert.equal(tables.itemSettingRow(3)
    .itemid, 301);
  assert.equal(tables.itemSettingRow(99),
               null);
  const recycle = tables
    .recyclingSettingRows();
  assert.deepEqual(
    recycle.map((r) => r.optionid),
    [1, 2, 33]);
  assert.deepEqual(recycle[1].ShowLimit,
                   { zsLevel: 7 });
  assert.equal(recycle[2].VipLV, 2);
  const empty = new ConfigTables({});
  assert.equal(empty.itemSettingRows(), null);
  assert.equal(empty.recyclingSettingRows(),
               null);
  const blank = new ConfigTables({
    ItemSettingConfig: {},
    RecyclingSettingConfig: {} });
  assert.deepEqual(blank.itemSettingRows(),
                   []);
  assert.deepEqual(
    blank.recyclingSettingRows(), []);
});

test("设置面板分组/快捷键/物品汇总/未下发", () => {
  const store = mkStore();
  let panel = settingPanelStateFor({
    setting: store, open: true });
  assert.match(panel.summaryText, /未下发/);
  assert.match(panel.detailText, /未下发/);
  const w = new Writer().i32(1);
  keyData(w, 1, 0, 100);
  store.apply(17, 1, readerOf(w));
  store.apply(17, 3,
    readerOf(writeAll(new Writer())),
    { circle: 5 });
  panel = settingPanelStateFor({
    setting: store, tables: makeTables(),
    open: true });
  assert.match(panel.summaryText,
    /设置已下发 帧率60 缩放1 快捷键1位/);
  assert.match(panel.summaryText,
    /物品拾取4\/4 标记4\/4/);
  assert.match(panel.detailText,
    /音效1 背景音0/);
  assert.deepEqual(panel.groups.map(
    (g) => g.name),
    ["基础", "系统", "物品", "药品",
     "保护", "挂机", "回收"]);
  assert.equal(panel.keyRows[0].display,
    "快捷键位0: type1 id100");
  assert.deepEqual(
    [panel.itemSummary.allPick,
     panel.itemSummary.pick,
     panel.itemSummary.total],
    [1, 1, 4]);
  const basics = panel.groups[0];
  assert.equal(basics.switchRows[0].display,
               "显示人物: 开");
  const drugs = panel.groups[3];
  assert.deepEqual(
    [drugs.switchRows[0].sendKey,
     drugs.switchRows[0].localKey],
    [1, K.DrugsPer]);
  const recycle = panel.groups[6];
  assert.equal(recycle.switchRows.length, 3);
  assert.equal(recycle.switchRows[0].sendKey,
               1);
  assert.ok(panel.signature.length > 0);
});

test("fixture 真实17/3恰好读完, combat无sys17", () => {
  const zero = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json",
            import.meta.url), "utf8"));
  const frames = zero.fixtureA
    .filter((f) => f.sys === 17);
  assert.equal(frames.length, 1);
  assert.equal(frames[0].msg, 3);
  const buf = Uint8Array.from(
    Buffer.from(frames[0].hex, "hex"));
  const d = decodeServerPacket(
    buf, buf[0] | (buf[1] << 8));
  const store = new SettingStore();
  const ev = store.apply(d.sys, d.msg,
                         d.payload, {});
  assert.deepEqual([ev.type, ev.remaining],
                   ["setting-all", 0]);
  // 真实值核: 基础位图0x1fd7,
  // 系统0x224 高画质+scale1,
  // 药品位图0 Per强制1/时间钳300,
  // 物品63个i32位数组
  assert.deepEqual(
    [store.getValue(G.Basics, K.ShowHuman),
     store.getValue(G.Basics, K.Network),
     ev.derived.frameRate, ev.derived.scale,
     store.getValue(G.Drugs, K.DrugsPer),
     store.getValue(G.Drugs, K.DrugsRed),
     store.getValue(G.Drugs, K.DrugsHPTime),
     ev.items.count],
    [1, 0, 60, 1, 1, 75, 300, 63]);
  assert.equal(ev.items.configMissing, true);
  const combat = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-combat-zero-20261223.json",
            import.meta.url), "utf8"));
  assert.equal(combat.frames
    .filter((f) => f.sys === 17).length, 0);
});
