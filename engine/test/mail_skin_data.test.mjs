// 邮件面板 1:1 数据赋值测试: 合成配置/Store/皮肤镜像
// 真实结构 (MailSkin/MailItemSkin/ItemSlotSkin 的 id、
// name 与 visible 默认与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs mail=sample。
import { test } from "node:test";
import assert from "node:assert/strict";
import { MailStore } from "../src/mail.mjs";
import { ConfigTables } from "../src/config_tables.mjs";
import { parseExmlSkin, parseResIndex } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  mailSkinData, mailListItemsFor, applyMailSkinData,
  mailSkinSignature, mailItemDateText, mailDetailTimeText,
  mailCountText, MAIL_COLOR,
} from "../src/mail_skin_data.mjs";

const makeTables = () => new ConfigTables({
  StdItems: {
    217: { id: 217, name: "物品甲", icon: 12115,
           showQuality: 2, type: 1 },
    218: { id: 218, name: "物品乙", icon: 12116, type: 1 },
    // 数值附件 wItemId 与 StdItems 碰撞行 (旧 setItem 内
    // 再查 StdItems 定 bg, type11 不覆盖 bg)
    2: { id: 2, name: "碰撞行", icon: 999, showQuality: 5,
         type: 11 },
    3: { id: 3, name: "碰撞行二", icon: 998, showQuality: 3,
         type: 1 },
  },
  NumericalIcon: {
    2: { id: 2, name: "金币", icon: 13009 },
    3: { id: 3, name: "元宝", icon: 13010 },
  },
});

// 本地时区构造时间, 日期文案断言与时区无关
const T = (d, h = 12, mi = 0, s = 0) =>
  Math.floor(new Date(2026, 11, d, h, mi, s).getTime() / 1000);
const mail = (id, time, status, title, items = [],
              content = `正文${title}`) => ({
  id, resource: 0, title, content, time, status, items,
});
const att = (type, wItemId, btCount, extra = {}) => ({
  type, item: { wItemId, btCount, wStar: 0, topLine: "",
                ...extra },
});
const storeWith = (mails) => {
  const store = new MailStore();
  for (const m of mails) store.addDic(m);
  store.loaded = true;
  return store;
};
// 未读带附件 / 已读无附件 / 已领带附件 / 未读无附件
const sampleStore = () => storeWith([
  mail(3, T(24), 2, "已领邮件", [att(0, 218, 1)]),
  mail(1, T(26, 8, 5, 9), 0, "甲邮件", [
    att(0, 217, 3),
    att(1, 2, 150000, { wStar: 2, topLine: "极品" }),
  ]),
  mail(4, T(23), 0, "未读无附件"),
  mail(2, T(25), 1, "已读邮件"),
]);

test("列表项赋值: time降序/选中底图/红点/状态文案色/名称日期", () => {
  const data = mailSkinData({ store: sampleStore(),
    tables: makeTables() });
  assert.equal(data.title, "邮件");
  assert.equal(data.loaded, true);
  assert.equal(data.selectedId, 1); // 默认选中最新一封
  assert.deepEqual(data.items.map((i) => i.id), [1, 2, 3, 4]);
  assert.deepEqual(data.items.map((i) => i.bgSource),
    ["mail_tab_2", "mail_tab_1", "mail_tab_1", "mail_tab_1"]);
  assert.deepEqual(data.items.map((i) => i.redVisible),
    [true, false, false, true]);
  assert.deepEqual(data.items.map((i) => i.imgIconVisible),
    [true, false, true, false]);
  assert.deepEqual(data.items.map((i) => i.stateText),
    ["未领", "已读", "已领", "未读"]);
  assert.deepEqual(data.items.map((i) => i.stateColor),
    [MAIL_COLOR.statePending, MAIL_COLOR.stateDone,
     MAIL_COLOR.stateDone, MAIL_COLOR.statePending]);
  // txt_name=系统邮件+Y-M-D (无分隔符), txt_desc=title
  assert.equal(data.items[0].nameText, "系统邮件2026-12-26");
  assert.equal(data.items[0].descText, "甲邮件");
  // 底部计数 setBottom
  assert.deepEqual(data.bottom, {
    countText: "4/150", noReadText: "2",
    noGetText: "1", noComText: "2",
  });
  // 选中封可领附件才显 btn_get_attach; btn_delete 恒隐
  assert.equal(data.btnGetAttachVisible, true);
  assert.equal(data.btnDeleteVisible, false);
  assert.equal(data.btnOnekeyVisible, true);
  assert.equal(data.btnDeleteComVisible, true);
});

test("详情赋值: 主题/时间/正文/附件格 type0 与数值两分支", () => {
  const data = mailSkinData({ store: sampleStore(),
    tables: makeTables() });
  const d = data.detail;
  assert.equal(d.id, 1);
  assert.equal(d.nameText, "主题：甲邮件");
  assert.equal(d.timeText, "时间：2026年12月26日08:05:09");
  assert.equal(d.descText, "正文甲邮件");
  assert.equal(d.attachCount, 2);
  assert.equal(d.overflowAttach, 0);
  assert.equal(d.missingConf, 0);
  // type0: bg=quality_showQuality, icon=conf.icon
  assert.deepEqual(
    [d.slots[0].bgSource, d.slots[0].iconSource,
     d.slots[0].countText, d.slots[0].countVisible,
     d.slots[0].bestEquipVisible, d.slots[0].starVisible],
    ["quality_2", "12115", "3", true, false, false]);
  // 数值: icon=NumericalIcon[wItemId].icon, StdItems 碰撞
  // 行 type11 不覆盖 bg, count 折万, topLine/wStar 显
  assert.deepEqual(
    [d.slots[1].bgSource, d.slots[1].iconSource,
     d.slots[1].countText, d.slots[1].countVisible,
     d.slots[1].bestEquipVisible, d.slots[1].starVisible,
     d.slots[1].starText],
    ["quality_0", "13009", "15万", true, true, true, "+2"]);
  // 其余格 deleteItem 全清态
  for (const slot of d.slots.slice(2)) {
    assert.deepEqual(
      [slot.empty, slot.bgSource, slot.iconSource,
       slot.countText, slot.countVisible],
      [true, "quality_0", "", "", false]);
  }
  // 数值附件 StdItems 碰撞行 type 非 11-14 时 bg 覆盖
  const numeric = mailSkinData({
    store: storeWith([mail(9, T(26), 1, "数值邮件",
      [att(5, 3, 7)])]),
    tables: makeTables(),
  });
  assert.equal(numeric.detail.slots[0].bgSource, "quality_3");
  assert.equal(numeric.detail.slots[0].iconSource, "13010");
  assert.equal(numeric.detail.slots[0].starText, "+0");
  assert.equal(numeric.detail.slots[0].starVisible, false);
});

test("选中切换/空列表/未加载/指定 id 不存在显形", () => {
  const tables = makeTables();
  const picked = mailSkinData({ store: sampleStore(), tables,
    selectedId: 2 });
  assert.equal(picked.selectedId, 2);
  assert.deepEqual(picked.items.map((i) => i.selected),
    [false, true, false, false]);
  assert.equal(picked.btnGetAttachVisible, false); // 无附件
  assert.equal(picked.detail.nameText, "主题：已读邮件");
  assert.ok(picked.detail.slots.every((s) => s.empty));
  // 已领封选中同样不显领取钮
  const claimed = mailSkinData({ store: sampleStore(), tables,
    selectedId: 3 });
  assert.equal(claimed.btnGetAttachVisible, false);
  // 空列表 (已加载): 详情空态, 计数 0/150
  const empty = mailSkinData({ store: storeWith([]), tables });
  assert.equal(empty.loaded, true);
  assert.deepEqual(empty.items, []);
  assert.equal(empty.detail, null);
  assert.equal(empty.selectedId, null);
  assert.equal(empty.bottom.countText, "0/150");
  assert.equal(empty.btnGetAttachVisible, false);
  // 未加载 (无 store): 同空态赋值, loaded 显形区分
  const unloaded = mailSkinData({ store: null, tables });
  assert.equal(unloaded.loaded, false);
  assert.equal(unloaded.detail, null);
  assert.deepEqual(unloaded.bottom, empty.bottom);
  // 指定 id 不存在: 不回退最新封, selectedMissing 显形
  const missing = mailSkinData({ store: sampleStore(), tables,
    selectedId: 999 });
  assert.equal(missing.selectedMissing, true);
  assert.equal(missing.detail, null);
  assert.ok(missing.items.every((i) => !i.selected));
  assert.equal(missing.btnGetAttachVisible, false);
});

test("缺配置行/附件超 6 格/配置未到显形不冒充", () => {
  const many = mail(7, T(26), 0, "多附件", [
    att(0, 999, 1),           // StdItems 缺行
    att(9, 888, 1),           // NumericalIcon 缺行
    att(0, 217, 0),           // btCount=0 count 隐藏
    att(0, 218, 2), att(0, 218, 2), att(0, 218, 2),
    att(0, 217, 1), att(0, 217, 1), // 超 6 格溢出 2
  ]);
  const data = mailSkinData({ store: storeWith([many]),
    tables: makeTables() });
  assert.equal(data.detail.attachCount, 8);
  assert.equal(data.detail.overflowAttach, 2);
  assert.equal(data.detail.missingConf, 2);
  assert.deepEqual(data.detail.slots.slice(0, 2)
    .map((s) => [s.missingConf, s.bgSource, s.iconSource,
                 s.countVisible]),
    [[true, "quality_0", "", false],
     [true, "quality_0", "", false]]);
  assert.equal(data.detail.slots[2].countText, "0");
  assert.equal(data.detail.slots[2].countVisible, false);
  // 配置表未到: 附件格全缺行显形, 列表/计数照常
  const noTables = mailSkinData({ store: sampleStore(),
    tables: null });
  assert.equal(noTables.detail.missingConf, 2);
  assert.ok(noTables.detail.slots.slice(0, 2)
    .every((s) => s.iconSource === ""));
  assert.equal(noTables.bottom.countText, "4/150");
});

test("日期与数量文案: format_16/formatFullTime/overLength", () => {
  assert.equal(mailItemDateText(T(5)), "2026-12-5");
  assert.equal(mailDetailTimeText(T(5, 3, 4, 5)),
    "2026年12月5日03:04:05");
  assert.equal(mailCountText(0), "0");
  assert.equal(mailCountText(99999), "99999");
  assert.equal(mailCountText(100000), "10万");
  assert.equal(mailCountText(123456), "12.3万");
  assert.equal(mailCountText(100000000), "10000万");
  assert.equal(mailCountText(123456789), "1.2亿");
});

// 合成皮肤镜像真实 MailSkin 结构 (id/name/visible 默认)
const SKIN = `<?xml version="1.0" encoding="utf-8"?>
<e:Skin class="MailSkin" width="912" height="646" xmlns:e="http://ns.egret.com/eui" xmlns:app="app.*" xmlns:item="app.*">
 <e:Group>
  <app:UIViewFrame id="dragDropUI" skinName="ViewBgWin7Skin"/>
  <e:Group id="container" width="578" height="403" x="304" y="64">
   <e:Label name="txt_name" text="端午福利" size="20"/>
   <e:Label name="txt_time" text="时    间" size="20"/>
   <e:Label name="txt_desc" text="皮肤正文" size="20" width="536"/>
   <e:Label name="txt_sendName" text="发送者：系统邮件" size="20"/>
   <e:Group name="item_group" width="454" height="64">
    ${[0, 1, 2, 3, 4, 5].map((i) =>
      `<item:ItemSlot name="item_${i}" skinName="ItemSlotSkin"/>`)
      .join("")}
    <e:layout><e:HorizontalLayout gap="4"/></e:layout>
   </e:Group>
  </e:Group>
  <e:Group id="list" width="258" height="426" x="26" y="61">
   <e:Scroller name="scroller" height="426" width="258"/>
   <e:List name="list" itemRendererSkinName="MailItemSkin">
    <e:layout><e:VerticalLayout gap="-1"/></e:layout>
   </e:List>
  </e:Group>
  <e:Group width="873" height="62" x="14" y="549">
   <e:Button id="btn_delete" label="删除" skinName="Btn9Skin" visible="false"/>
   <e:Button id="btn_get_attach" label="领取附件" skinName="Btn9Skin"/>
   <e:Button id="btn_onekey_get" label="一键领取" skinName="Btn9Skin"/>
   <e:Button id="btn_delete_com" label="删除完成" skinName="Btn9Skin"/>
   <e:Label id="txt_count" text="30/50" size="22"/>
   <e:Label id="txt_no_read" text="0" size="22"/>
   <e:Label id="txt_no_get" text="0" size="22"/>
   <e:Label id="txt_no_com" text="" size="20" visible="false"/>
  </e:Group>
 </e:Group>
</e:Skin>`;
const ITEM_SKINS = {
  ViewBgWin7Skin: `<e:Skin class="ViewBgWin7Skin" width="912" height="646" xmlns:e="http://ns.egret.com/eui">
    <e:Group><e:Label id="txt_name" size="24" top="17" horizontalCenter="0"/></e:Group></e:Skin>`,
  MailItemSkin: `<e:Skin class="MailItemSkin" width="258" height="78" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="bg" source="mail_tab_2"/>
    <e:Image id="img_icon" source="mail_bx" visible="false"/>
    <e:Image id="img_com" source="mail_com" visible="false"/>
    <e:Label id="txt_name" text="系统邮件" size="18"/>
    <e:Label id="txt_desc" text="每日竞技场奖励" size="18"/>
    <e:Image id="redImage" source="common_hongdian" visible="false"/>
    <e:Label id="mailState" text="已读" size="20"/></e:Skin>`,
  ItemSlotSkin: `<e:Skin class="ItemSlotSkin" width="60" height="60" xmlns:e="http://ns.egret.com/eui">
    <e:Image id="bg" source="qh_icon_bg"/>
    <e:Image id="equipBg" source="equipd_1" visible="false"/>
    <e:Image id="icon" source=""/>
    <e:Label id="count" text="" size="16" width="60"/>
    <e:Image id="bestEquip" source="quality_jipin" visible="false"/>
    <e:BitmapLabel id="starLabel" font="num_8_fnt" text="" visible="false"/></e:Skin>`,
  Btn9Skin: `<e:Skin class="Btn9Skin" states="up,down" xmlns:e="http://ns.egret.com/eui">
    <e:Image source="tips_btn" source.down="tips_btn1"/>
    <e:Label id="labelDisplay" text="button" size="18"/></e:Skin>`,
};
const skinFor = (name) => ITEM_SKINS[name]
  ? parseExmlSkin(ITEM_SKINS[name]) : null;
const RES = parseResIndex({ resources: [
  "mail_tab_1", "mail_tab_2", "mail_bx", "mail_com",
  "common_hongdian", "quality_0", "quality_2", "12115",
  "13009", "qh_icon_bg", "quality_jipin", "tips_btn",
].map((name) => ({ name, type: "image", url: `${name}.png` })) });
const build = (data) => {
  const list = buildDrawList(parseExmlSkin(SKIN), {
    resIndex: RES, skinFor, listItemsFor: mailListItemsFor(data),
  });
  const stats = applyMailSkinData(list, data, { resIndex: RES });
  return { list, stats };
};
const find = (list, id, nth = 0) =>
  list.items.filter((i) => i.id === id)[nth];
const named = (list, name) =>
  list.items.find((i) => i.attrs?.name === name);

test("清单赋值: 标题/列表项/详情/附件格/底部/按钮label传播", () => {
  const data = mailSkinData({ store: sampleStore(),
    tables: makeTables() });
  const { list, stats } = build(data);
  assert.equal(stats.mailItems, 4);
  assert.equal(stats.redDots, 2);
  assert.equal(stats.attachSlots, 2);
  assert.equal(stats.titleAssigned, true);
  assert.equal(stats.detailVisible, true);
  assert.deepEqual(stats.hostMissing, []);
  // 标题经 dragDropUI 子树 txt_name, 不与详情 txt_name 混
  assert.equal(find(list, "txt_name").label.text, "邮件");
  assert.equal(named(list, "txt_name").label.text, "主题：甲邮件");
  assert.equal(named(list, "txt_time").label.text,
    "时间：2026年12月26日08:05:09");
  assert.equal(named(list, "txt_desc").label.text, "正文甲邮件");
  // txt_sendName 文案不赋值, 只切 visible
  assert.equal(named(list, "txt_sendName").label.text,
    "发送者：系统邮件");
  assert.equal(named(list, "txt_sendName").visible, true);
  assert.equal(named(list, "item_group").visible, true);
  // 列表项: bg 选中态/红点/img_icon/img_com 不碰/状态色
  const itemBgs = list.items.filter((i) => i.id === "bg"
    && i.path.includes("MailItemSkin"));
  assert.deepEqual(itemBgs.map((i) => i.image.source),
    ["mail_tab_2", "mail_tab_1", "mail_tab_1", "mail_tab_1"]);
  assert.deepEqual(list.items.filter((i) => i.id === "redImage")
    .map((i) => i.visible), [true, false, false, true]);
  assert.deepEqual(list.items.filter((i) => i.id === "img_icon")
    .map((i) => i.visible), [true, false, true, false]);
  assert.ok(list.items.filter((i) => i.id === "img_com")
    .every((i) => i.visible === false
      && i.image.source === "mail_com"));
  assert.deepEqual(list.items.filter((i) => i.id === "mailState")
    .map((i) => [i.label.text, i.label.textColor]),
    [["未领", "0xe0ae75"], ["已读", "0xe5ddcf"],
     ["已领", "0xe5ddcf"], ["未读", "0xe0ae75"]]);
  // 附件格 0/1 与清空格
  const slotBgs = list.items.filter((i) => i.id === "bg"
    && i.path.includes("ItemSlotSkin"));
  assert.deepEqual(slotBgs.map((i) => i.image.source),
    ["quality_2", "quality_0", "quality_0", "quality_0",
     "quality_0", "quality_0"]);
  assert.deepEqual(list.items.filter((i) => i.id === "icon")
    .map((i) => i.image.source),
    ["12115", "13009", "", "", "", ""]);
  assert.deepEqual(list.items.filter((i) => i.id === "count")
    .map((i) => [i.label.text, i.visible]),
    [["3", true], ["15万", true], ["", false], ["", false],
     ["", false], ["", false]]);
  assert.equal(find(list, "bestEquip", 1).visible, true);
  assert.equal(find(list, "starLabel", 1).visible, true);
  assert.equal(find(list, "starLabel", 1).runtimeData.text, "+2");
  // 底部计数 + txt_no_com 赋值但保持不可见
  assert.equal(find(list, "txt_count").label.text, "4/150");
  assert.equal(find(list, "txt_no_read").label.text, "2");
  assert.equal(find(list, "txt_no_get").label.text, "1");
  assert.equal(find(list, "txt_no_com").label.text, "2");
  assert.equal(find(list, "txt_no_com").effectiveVisible, false);
  // 四钮显隐 + label 传播 (皮肤默认 button 被覆盖)
  assert.equal(find(list, "btn_delete").visible, false);
  assert.equal(find(list, "btn_get_attach").visible, true);
  assert.deepEqual(list.items.filter((i) => i.id === "labelDisplay")
    .map((i) => i.label.text),
    ["删除", "领取附件", "一键领取", "删除完成"]);
  assert.ok(stats.sourceHit > 0);
  assert.equal(stats.sourceMissing, 0);
});

test("清单赋值: 空列表详情隐藏/item_group 仍显/格全清", () => {
  const data = mailSkinData({ store: storeWith([]),
    tables: makeTables() });
  const { list, stats } = build(data);
  assert.equal(stats.mailItems, 0);
  assert.equal(stats.detailVisible, false);
  assert.equal(stats.btnGetAttachVisible, false);
  for (const name of ["txt_name", "txt_time", "txt_desc",
                      "txt_sendName"]) {
    assert.equal(named(list, name).visible, false, name);
    assert.equal(named(list, name).effectiveVisible, false, name);
  }
  assert.equal(named(list, "item_group").visible, true);
  assert.ok(list.items.filter((i) => i.id === "count")
    .every((i) => i.label.text === "" && i.visible === false));
  assert.equal(find(list, "txt_count").label.text, "0/150");
  assert.equal(find(list, "btn_get_attach").visible, false);
  assert.equal(find(list, "txt_name").label.text, "邮件");
});

test("覆盖层重建签名: 同数据同签名, 状态/选中/配置变化必变", () => {
  const tables = makeTables();
  const base = mailSkinData({ store: sampleStore(), tables });
  const same = mailSkinData({ store: sampleStore(), tables });
  assert.equal(mailSkinSignature(base), mailSkinSignature(same));
  const picked = mailSkinData({ store: sampleStore(), tables,
    selectedId: 2 });
  assert.notEqual(mailSkinSignature(base),
    mailSkinSignature(picked));
  const read = sampleStore();
  read.markReadLocal(1);
  assert.notEqual(mailSkinSignature(base),
    mailSkinSignature(mailSkinData({ store: read, tables })));
  const noTables = mailSkinData({ store: sampleStore(),
    tables: null });
  assert.notEqual(mailSkinSignature(base),
    mailSkinSignature(noTables));
  assert.equal(mailSkinSignature(null), "none");
});
