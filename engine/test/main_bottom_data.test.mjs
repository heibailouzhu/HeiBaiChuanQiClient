// MainBottom 列表数据测试: 合成 BuffConf 行镜像真实表形状
// (iconshow 1-5/无 iconshow/id244), 真实表核对走
// tools/check_skin_view.mjs buffs=sample 本地跑。
import { test } from "node:test";
import assert from "node:assert/strict";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import {
  mainBottomBuffData, AckList, mainBottomListItemsFor,
  applyMainBottomListData, buffCDInfoFromBuffs,
  attackerFromEntity, MainBottomLiveState,
} from "../src/main_bottom_data.mjs";
import { PROP } from "../src/entity.mjs";
import { formatMiniDateTime } from "../src/global.mjs";

const CONF = {
  10: { id: 10, icon: 3, iconshow: 5, name: "五" },
  11: { id: 11, icon: 4, iconshow: 1, name: "一" },
  12: { id: 12, icon: 5, iconshow: 2, name: "二" },
  13: { id: 13, icon: 6, iconshow: 4, name: "四" },
  14: { id: 14, icon: 7, name: "无show" },
  244: { id: 244, icon: 61, iconshow: 1, name: "救主" },
};
const confFor = (id) => CONF[id] ?? null;

test("buff 分流: 1/2/3/5 进 buffList 按 iconshow 排序, 4 进 buffList1, 244 savior, 无 iconshow 不显示", () => {
  const d = mainBottomBuffData(
    [{ id: 10 }, { id: 11 }, { id: 12 }, { id: 13 },
     { id: 14 }, { id: 244 }, { id: 999 }], confFor);
  assert.deepEqual(d.buffList.map((b) => b.id), [11, 12, 10]);
  assert.deepEqual(d.buffList1.map((b) => b.id), [13]);
  assert.equal(d.savior.id, 244);
  assert.equal(d.notShown, 1);
  assert.deepEqual(d.missingConf, [999]);
  // ImageBase.dataChanged 赋值口径
  assert.equal(d.buffList[0].imageSource, "buff_4");
  assert.equal(d.buffList[0].typeSource, "buff_zz1");
  assert.equal(d.buffList[0].typeVisible, true); // iconshow<2
  assert.equal(d.buffList[1].typeSource, "buff_zz2");
  assert.equal(d.buffList[1].typeVisible, false);
  assert.equal(d.buffList1[0].typeVisible, false);
});

test("buff CD: 未到期 rect/cdLab/灰滤镜, iconshow4 不灰, 到期无 CD", () => {
  const d = mainBottomBuffData([{ id: 11 }, { id: 13 }, { id: 12 }],
    confFor, { now: 1000, buffCDInfo: { 11: 6000, 13: 21000, 12: 500 } });
  const cd = d.buffList.find((b) => b.id === 11).cd;
  assert.equal(cd.lab, "5");
  assert.equal(cd.rectHeight, 20); // 40*5000/10000
  assert.equal(cd.gray, true);
  assert.equal(d.buffList.find((b) => b.id === 11).typeVisible, false);
  const cd4 = d.buffList1[0].cd;
  assert.equal(cd4.rectHeight, 40); // >10s 满高
  assert.equal(cd4.gray, false);
  assert.equal(d.buffList.find((b) => b.id === 12).cd, null);
});

test("AckList: 去重刷新/设置关清空/20s 过期/自己清空/选中", () => {
  const ack = new AckList();
  ack.update({ recog: 7, name: "甲", lv: "5转84", guild: "会", job: 1 },
    { now: 0 });
  ack.update({ recog: 7, name: "甲", lv: "5转84", guild: "会", job: 1 },
    { now: 15000 });
  assert.equal(ack.arr.length, 1);
  assert.equal(ack.arr[0].time, 15000);
  ack.update({ recog: 8, name: "乙", lv: "Lv80", guild: "", job: 2 },
    { now: 16000 });
  ack.prune(null, 1, { now: 36001 }); // 甲 21001ms 过期, 乙 20001 过期
  assert.equal(ack.arr.length, 0);
  ack.update({ recog: 9, name: "丙", lv: "Lv1", guild: "", job: 3 },
    { now: 0 });
  ack.select(9);
  assert.deepEqual(ack.items().map((a) => [a.jobSource, a.bgVisible]),
    [["m_task_zy3", true]]);
  ack.update({ recog: 10, name: "丁" }, { counterAtk: false, now: 1 });
  assert.equal(ack.visible, false);
});

const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="DemoBottomSkin" width="1920" height="1076"
        xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*">
  <app:ImageBase id="saviorBuff" x="89" y="117" skinName="ImageBaseSkin" visible="false"/>
  <e:List id="buffList" x="89" y="117" itemRendererSkinName="ImageBaseSkin">
    <e:layout><e:HorizontalLayout gap="1"/></e:layout>
  </e:List>
  <e:List id="buffList1" x="3" y="44" itemRendererSkinName="ImageBaseSkin">
    <e:layout><e:HorizontalLayout gap="3"/></e:layout>
  </e:List>
  <e:Group id="attackGroup" x="1600" y="100" width="247">
    <e:List id="attackList" width="247" y="29" itemRendererSkinName="AttackCharItemSkin">
      <e:layout><e:VerticalLayout gap="3"/></e:layout>
    </e:List>
  </e:Group>
</e:Skin>`;
const IMAGE_BASE = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="ImageBaseSkin" width="40" height="40" xmlns:e="http://ns.egret.com/eui">
  <e:Image id="image" top="0" bottom="0" left="0" right="0" source="buff_1"/>
  <e:Image id="typeImg" source="buff_zz1"/>
  <e:Label id="cdLab" text="60" size="20" horizontalCenter="0" verticalCenter="0"/>
  <e:Rect id="rect" width="40" height="40" fillAlpha="0.4" bottom="0"/>
</e:Skin>`;
const ATTACK_ITEM = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="AttackCharItemSkin" width="247" height="43" xmlns:e="http://ns.egret.com/eui">
  <e:Rect id="bg" top="0" right="0" left="0" bottom="0" fillAlpha="0.3" fillColor="0xff0000" visible="false"/>
  <e:Image id="lbJob" x="0" y="0" source="m_task_zy1"/>
  <e:Label id="lbPlayerName" text="" size="16" y="4" x="46"/>
  <e:Label id="playerLevel" text="" size="16" y="4" x="180"/>
  <e:Label id="guildLevel" text="" size="16" x="46" y="23"/>
</e:Skin>`;
const RES = parseResIndex({ resources: [
  { name: "main_json", type: "sheet", url: "assets/main/main.json",
    subkeys: "buff_4,buff_6,buff_61,buff_zz1,buff_zz2,m_task_zy1" },
] });
const skinFor = (name) => parseExmlSkin(
  name === "ImageBaseSkin" ? IMAGE_BASE : ATTACK_ITEM);

test("清单赋值: buff/attack 项子树 source/文本/可见, savior 显示与 buffList 平移", () => {
  const buffData = mainBottomBuffData(
    [{ id: 11 }, { id: 13 }, { id: 244 }], confFor,
    { now: 0, buffCDInfo: { 11: 5000 } });
  const ack = new AckList();
  ack.update({ recog: 7, name: "甲", lv: "5转84", guild: "会", job: 1 },
    { now: 0 });
  ack.select(7);
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: mainBottomListItemsFor(
      { buffData, ackItems: ack.items() }),
  });
  const beforeX = list.items.find((i) => i.id === "buffList").rect.x;
  const stats = applyMainBottomListData(list,
    { buffData, ackItems: ack.items(), resIndex: RES });
  assert.equal(stats.buffItems, 2);
  assert.equal(stats.attackItems, 1);
  assert.equal(stats.saviorVisible, true);
  assert.equal(stats.attackGroupVisible, true);
  assert.equal(stats.sourceMissing, 0);
  const byPath = (frag, id) => list.items.find(
    (i) => i.id === id && i.path.includes(frag));
  assert.equal(byPath("buffList/item[0]", "image").image.source, "buff_4");
  assert.equal(byPath("buffList/item[0]", "cdLab").label.text, "5");
  assert.equal(byPath("buffList/item[0]", "rect").visible, true);
  assert.equal(byPath("buffList/item[0]", "rect").rect.height, 20);
  assert.equal(byPath("buffList1/item[0]", "image").image.source, "buff_6");
  assert.equal(byPath("buffList1/item[0]", "rect").visible, false);
  assert.equal(byPath("attackList/item[0]", "lbPlayerName").label.text, "甲");
  assert.equal(byPath("attackList/item[0]", "playerLevel").label.text, "5转84");
  assert.equal(byPath("attackList/item[0]", "bg").visible, true);
  assert.equal(list.items.find((i) => i.id === "saviorBuff")
    .effectiveVisible, true);
  assert.equal(list.items.find((i) => i.id === "buffList").rect.x,
    beforeX + 41);
});

test("无攻击者 attackGroup 隐藏; ConfigTables BuffConf 查表", () => {
  const buffData = mainBottomBuffData([], confFor);
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor,
    listItemsFor: mainBottomListItemsFor({ buffData, ackItems: [] }),
  });
  const stats = applyMainBottomListData(list,
    { buffData, ackItems: [], resIndex: RES });
  assert.equal(stats.attackGroupVisible, false);
  assert.equal(list.items.find((i) => i.id === "attackGroup")
    .effectiveVisible, false);
  assert.equal(list.items.find((i) => i.id === "saviorBuff")
    .effectiveVisible, false);
  const tables = new ConfigTables({ BuffConf: CONF });
  assert.equal(tables.buff(244).icon, 61);
  assert.equal(tables.buff(999), null);
});

test("buffCDInfoFromBuffs: endTime2 mini 转本地到期, 过期/未知不写", () => {
  const serverTimeMs = formatMiniDateTime(1000000);
  const buffs = [
    { id: 11, endTime2: 1000005 },
    { id: 12, endTime2: 999999 },
    { id: 13, endTime2: 0 },
    { id: 14 },
  ];
  assert.deepEqual(
    buffCDInfoFromBuffs(buffs, { now: 2000, serverTimeMs }),
    { 11: 7000 });
  assert.deepEqual(
    buffCDInfoFromBuffs(buffs, { now: 2000 }), {});
});

test("attackerFromEntity: 转生/等级/行会/职业, 自己与缺失为 null", () => {
  const e = { recog: 7, name: "甲", guildName: "会",
    props: new Map([[PROP.AP_ACTOR_CIRCLE, 5],
      [PROP.AP_LEVEL, 84], [PROP.AP_JOB, 1]]) };
  assert.deepEqual(attackerFromEntity(e, 9),
    { recog: 7, name: "甲", lv: "5转84", guild: "会", job: 1 });
  assert.equal(attackerFromEntity(e, 7), null);
  assert.equal(attackerFromEntity(null, 9), null);
  const e2 = { recog: 8, name: "乙", guildName: "",
    props: new Map([[PROP.AP_LEVEL, 80], [PROP.AP_JOB, 2]]) };
  assert.equal(attackerFromEntity(e2, 9).lv, "Lv80");
});

test("MainBottomLiveState: 5/6 进 ack, 消失/死亡移除, 4/6 写 CD, 签名随秒变", () => {
  const atk = { recog: 7, name: "甲", guildName: "会",
    props: new Map([[PROP.AP_LEVEL, 84], [PROP.AP_JOB, 1]]) };
  const store = {
    selfRecog: 9,
    self: { buffs: [{ id: 11, endTime2: 1000005 }] },
    get: (r) => (String(r) === "7" ? atk : null),
  };
  const st = new MainBottomLiveState();
  st.noteEvent({ type: "skill-notice", msg: 6, recog: 7 },
    { store, now: 1000 });
  st.noteEvent({ type: "skill-notice", msg: 18, recog: 7 },
    { store, now: 1000 });
  assert.equal(st.ack.items().length, 1);
  st.noteEvent({ type: "buff-cd", buffId: 11, cdSec: 3 },
    { store, now: 1000 });
  const conf = (id) => CONF[id] ?? null;
  const serverTimeMs = formatMiniDateTime(1000000);
  const d1 = st.listData({ store, buffConf: conf, now: 1000,
    serverTimeMs });
  // 4/6 覆盖 endTime2: 到期 1000+3000, 剩余 3s
  assert.equal(d1.buffData.buffList[0].cd.lab, "3");
  assert.equal(d1.ackItems[0].name, "甲");
  const d2 = st.listData({ store, buffConf: conf, now: 2000,
    serverTimeMs });
  assert.notEqual(d1.signature, d2.signature);
  const d3 = st.listData({ store, buffConf: conf, now: 1000,
    serverTimeMs });
  assert.equal(d1.signature, d3.signature);
  st.noteEvent({ type: "remove", recog: 7 }, { store, now: 2000 });
  assert.equal(st.ack.items().length, 0);
  st.noteEvent({ type: "skill-notice", msg: 6, recog: 7 },
    { store, now: 2000, counterAtk: false });
  assert.equal(st.ack.items().length, 0);
});
