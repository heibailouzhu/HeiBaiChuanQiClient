// 私人交易面板 1:1 数据赋值测试: 合成
// PrivateDealsStore 条目 + 皮肤镜像真实
// 结构 (PrivateDealsWinSkin/
// IsAgreeTransPanel/ItemBaseSkin/
// moneyPanelSkin 的 id 与 visible/label
// 默认与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// privatedeals=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { PrivateDealsStore }
  from "../src/private_deals.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  privateDealsSkinData,
  privateDealsListItemsFor,
  applyPrivateDealsSkinData,
  privateDealsSkinSignature,
  dealsZhuanhuan, dealsMoneyColor,
} from "../src/private_deals_skin_data.mjs";

const tables = {
  itemView: (id) => ({
    101: { id: 101, quality: 3, icon: 11001,
      iseffect: 2, itemEff: 5 },
    102: { id: 102, quality: 0, icon: 11002 },
  }[id] ?? null),
  numericalIcon: (type) => ({
    1: { id: 1 }, 4: { id: 4 },
  }[type] ?? null),
  taxConfig: () => ({ rule2: "规则文本" }),
};
const dealingStore = () => {
  const s = new PrivateDealsStore();
  s.loaded = true;
  s.isDeals = true;
  s.otherInfo = { playerInitiateID: 7,
    playerName: "乙", playerLevel: 80,
    playerZsLevel: 3 };
  s.myItems[0] = { wItemId: 101, btCount: 1,
    wStar: 2, topLine: "极品" };
  s.myItems[1] = { wItemId: 999, btCount: 3,
    wStar: 0, topLine: "" };
  s.otherItems[0] = { wItemId: 102,
    btCount: 150000, wStar: 0 };
  s.otherItems[1] = { wItemId: 0, btCount: 1 };
  s.myMoney = { 1: 1234567, 4: 600 };
  s.otherMoney = { 1: -5, 4: 0 };
  s.isLock = true;
  s.isOtherLock = true;
  return s;
};

test("交易数据: 交易中双方格/货币/锁定", () => {
  const data = privateDealsSkinData({
    store: dealingStore(), tables,
    selfInfo: { name: "甲", circle: 2,
      level: 75 } });
  assert.equal(data.playerNameText, "乙 3转80级");
  assert.equal(data.myNameText, "甲  2转75级");
  const mine = data.mySlots[0];
  assert.equal(mine.bgSource, "quality_3");
  assert.equal(mine.iconSource, "11001");
  assert.equal(mine.countText, ""); // btCount=1
  assert.equal(mine.bestVisible, true);
  assert.equal(mine.starVisible, true);
  assert.equal(mine.starText, "+2");
  assert.equal(mine.imgNuSource, "yan_2");
  assert.equal(mine.imgNuVisible, true);
  // 缺 StdItems 行: bg/icon/count 不赋值
  const missing = data.mySlots[1];
  assert.equal(missing.missingConf, true);
  assert.equal(missing.bgSource, null);
  assert.equal(missing.iconSource, null);
  assert.equal(missing.countText, null);
  assert.equal(missing.starText, "+0");
  // 堆叠 overLength 折万; 空格全清
  assert.equal(data.otherSlots[0].countText,
    "15万");
  assert.equal(data.mySlots[2].empty, true);
  assert.equal(data.mySlots[2].bgSource,
    "quality_0");
  // wItemId=0 旧守卫不赋值计数
  assert.equal(data.otherSlots[1].zeroItemId,
    true);
  const byId = Object.fromEntries(
    data.money.map((m) => [m.id, m]));
  assert.equal(byId.myGold.countText,
    "1,234,567");
  assert.equal(byId.myGold.countColor,
    "0xe50000"); // >99999 红档
  assert.equal(byId.myWing.iconSource,
    "icon_yuanbao");
  assert.equal(byId.myWing.countColor,
    "0x28ee01"); // 600 绿档
  assert.equal(byId.otherGold.countText, "-5");
  assert.equal(byId.otherGold.countColor,
    "0xe50000"); // 负数落红档照录
  assert.equal(byId.otherGold.iconSource,
    "icon_jinbi");
  assert.equal(data.myLockVisible, false);
  assert.equal(data.tradingVisible, true);
  assert.equal(data.myLockTouchEnabled, false);
  assert.equal(data.otherLockLabel, "已锁定");
  assert.equal(data.ruleDesc, "规则文本");
  assert.equal(data.missingConf, 1);
  // 未赋值: 缺行格+zeroItemId+itemEff
  assert.equal(data.unassigned, 3);
});

test("交易数据: 未交易三态/残留不呈现", () => {
  const s = dealingStore();
  s.isDeals = false; // 关窗后格子货币残留
  const choose = privateDealsSkinData({
    store: s, tables });
  assert.equal(choose.playerNameText,
    "请点击右侧按钮选择交易对象");
  assert.equal(choose.myNameText, "");
  assert.equal(choose.selfMissing, true);
  assert.ok(choose.mySlots.every(
    (x) => x.empty));
  assert.ok(choose.money.every(
    (m) => m.num === 0
      && m.countColor === "0xe5ddcf"));
  assert.equal(choose.staleSlots, 4);
  assert.equal(choose.staleMoney, true);
  assert.equal(choose.myLockVisible, true);
  assert.equal(choose.tradingVisible, false);
  assert.equal(choose.otherLockLabel, "未锁定");
  const waiting = privateDealsSkinData({
    store: s, tables, sendName: "乙" });
  assert.equal(waiting.playerNameText,
    "交易请求已发出，请等待对方同意");
  const empty = privateDealsSkinData({});
  assert.equal(empty.loaded, false);
  assert.equal(empty.ruleDesc, null);
  assert.notEqual(
    privateDealsSkinSignature(choose),
    privateDealsSkinSignature(waiting));
});

test("交易数据: 同意窗首条邀请/无邀请", () => {
  const s = new PrivateDealsStore();
  s.invites.set(7, { InitiateId: 7,
    InitiateName: "乙", time: 9999999999999 });
  s.invites.set(8, { InitiateId: 8,
    InitiateName: "丙", time: 9999999999999 });
  const data = privateDealsSkinData({
    store: s, tables, view: "agree" });
  assert.equal(data.agreeTitle, "邀请交易");
  assert.equal(data.tradingLabText,
    "乙邀请与您交易，是否同意");
  assert.equal(data.inviteCount, 2);
  assert.equal(s.invites.size, 2); // 只读不删
  const none = privateDealsSkinData({
    view: "agree" });
  assert.equal(none.tradingLabText, null);
  assert.ok(none.unassigned >= 1);
});

test("交易货币: zhuanhuan/颜色分档边界", () => {
  assert.equal(dealsZhuanhuan(0), "0");
  assert.equal(dealsZhuanhuan(1000), "1,000");
  assert.equal(dealsZhuanhuan(-12345),
    "-12,345");
  assert.equal(dealsMoneyColor(500),
    "0xe5ddcf");
  assert.equal(dealsMoneyColor(501),
    "0x28ee01");
  assert.equal(dealsMoneyColor(2000),
    "0x28ee01");
  assert.equal(dealsMoneyColor(5000),
    "0x0066ff");
  assert.equal(dealsMoneyColor(20000),
    "0xff1ac2");
  assert.equal(dealsMoneyColor(99999),
    "0xff7700");
  assert.equal(dealsMoneyColor(100000),
    "0xe50000");
});

// 皮肤镜像 (真实 id/visible/label 默认)
const itemBaseSkin = parseExmlSkin(
  `<e:Skin class="ItemBaseSkin" width="60"
     height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="itemBg" source="quality_1"/>
   <e:Image id="itemIcon" source="11000"/>
   <e:Image id="compareImg"
     source="quality_sheng" visible="false"/>
   <e:Label id="itemCount" text="30"/>
   <e:Group id="effGrp"/>
   <e:Image id="imgNuBg" source="yan_1"
     visible="false"/>
   <e:Image id="bestEquip"
     source="quality_jipin" visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const moneySkin = parseExmlSkin(
  `<e:Skin class="moneyPanelSkin" width="119"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="9s_bg_2"/>
   <e:Group>
     <e:Image id="icon" source="icon_jinbi"/>
     <e:Label id="count" text="0"/>
   </e:Group>
  </e:Skin>`);
const slots = (side) => Array.from(
  { length: 5 }, (_, i) =>
    `<app:ItemBase id="${side}Item${i}"
       skinName="ItemBaseSkin"/>`).join("");
const winSkin = parseExmlSkin(
  `<e:Skin class="PrivateDealsWinSkin"
     width="431" height="581"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image id="dragDropUI" source="task_k1_png"/>
   <e:Label id="title" text="私人交易"/>
   <e:Group>
     ${slots("other")}
     <app:moneyPanel id="otherWing"
       skinName="moneyPanelSkin"/>
     <app:moneyPanel id="otherGold"
       skinName="moneyPanelSkin"/>
     <e:Button id="otherLockBtn" label="未锁定"
       touchEnabled="false"/>
     <e:Group id="search">
       <e:Image source="trade_chakan"/>
     </e:Group>
     <e:Label id="playerName" text=""/>
     <e:Image id="otherIsLock"
       source="trade_mengban"/>
   </e:Group>
   <app:RuleTipsButton id="ruleTips"
     label="Button"/>
   <e:Group>
     ${slots("my")}
     <app:moneyPanel id="myWing"
       skinName="moneyPanelSkin"/>
     <app:moneyPanel id="myGold"
       skinName="moneyPanelSkin"/>
     <e:EditableText id="wingInput" text="0"/>
     <e:EditableText id="goldInput" text="0"/>
     <e:Label id="myName" text="我的事还"/>
     <e:Image id="myIsLock"
       source="trade_mengban"/>
     <e:Button id="myLock" label="锁  定"/>
     <e:Button id="trading" label="交  易"
       visible="false"/>
   </e:Group>
   <e:Button id="closeBtn" label=""/>
  </e:Skin>`);
const agreeSkin = parseExmlSkin(
  `<e:Skin class="IsAgreeTransPanel"
     width="426" height="301"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:UIViewFrame id="dragDropUI"
     skinName="ViewBgWin6Skin"/>
   <e:Label id="tradingLab" text=""/>
   <e:Button id="sureBtn" label="确 定"/>
   <e:Button id="closeBtn" label="取 消"/>
  </e:Skin>`);
const frameSkin = parseExmlSkin(
  `<e:Skin class="ViewBgWin6Skin"
     xmlns:e="http://ns.egret.com/eui">
   <e:Label id="txt_name" text=""/>
  </e:Skin>`);
const refSkins = { ItemBaseSkin: itemBaseSkin,
  moneyPanelSkin: moneySkin,
  ViewBgWin6Skin: frameSkin };
const skinFor = (name) => refSkins[name] ?? null;

test("交易赋值: 主窗清单格/货币/锁定", () => {
  const data = privateDealsSkinData({
    store: dealingStore(), tables,
    selfInfo: { name: "甲", circle: 2,
      level: 75 } });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor: privateDealsListItemsFor(
        data) });
  const stats = applyPrivateDealsSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.myItems, 2);
  assert.equal(stats.otherItems, 1);
  assert.equal(stats.moneyPanels, 4);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("playerName")
    .runtimeData.text, "乙 3转80级");
  assert.equal(byId("myName").runtimeData.text,
    "甲  2转75级");
  assert.equal(byId("wingInput")
    .runtimeData.text, "");
  assert.equal(byId("myLock").visible, false);
  assert.equal(byId("trading").visible, true);
  assert.equal(byId("otherIsLock").visible,
    true);
  assert.equal(byId("otherLockBtn")
    .runtimeData.label, "已锁定");
  assert.equal(byId("ruleTips")
    .runtimeData.ruleDesc, "规则文本");
  const child = (hostId, id) => {
    const host = byId(hostId);
    return list.items.find((i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(
          `${host.path}/`)));
  };
  assert.equal(child("myItem0", "itemBg")
    .image.source, "quality_3");
  assert.equal(child("myItem0", "bestEquip")
    .visible, true);
  assert.equal(child("myItem0", "starLabel")
    .runtimeData.text, "+2");
  // 缺行格保持皮肤默认 quality_1/11000/30
  assert.equal(child("myItem1", "itemBg")
    .image.source, "quality_1");
  assert.equal(child("myItem1", "itemIcon")
    .image.source, "11000");
  assert.equal(child("myItem2", "itemBg")
    .image.source, "quality_0");
  assert.equal(child("myWing", "icon")
    .image.source, "icon_yuanbao");
  assert.equal(child("myGold", "count")
    .runtimeData.text, "1,234,567");
  assert.equal(child("myGold", "count")
    .runtimeData.richText,
    "|C:0xe50000&T:1,234,567|");
});

test("交易赋值: 同意窗清单标题/邀请文案", () => {
  const s = new PrivateDealsStore();
  s.invites.set(7, { InitiateId: 7,
    InitiateName: "乙", time: 9999999999999 });
  const data = privateDealsSkinData({
    store: s, tables, view: "agree" });
  const list = buildDrawList(agreeSkin,
    { skinFor,
      listItemsFor: privateDealsListItemsFor(
        data) });
  const stats = applyPrivateDealsSkinData(
    list, data);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("tradingLab")
    .runtimeData.text,
    "乙邀请与您交易，是否同意");
  assert.equal(byId("dragDropUI")
    .runtimeData.title, "邀请交易");
  const txtName = list.items.find(
    (i) => i.id === "txt_name");
  assert.equal(txtName.runtimeData.text,
    "邀请交易");
});
