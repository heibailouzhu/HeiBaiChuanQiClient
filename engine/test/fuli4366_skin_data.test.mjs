// 4366 福利窗 1:1 数据赋值测试:
// 合成 Platform4366Config/
// Login4366Config 行 (真实 config
// 两表为空对象) + 合成 gift4366
// 状态 + 皮肤镜像真实结构
// (FuLi4366WinSkin 及项皮肤 id/
// 默认与真实皮肤一致), 真实资源
// 核对走 tools/check_skin_view.mjs
// fuli4366=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ConfigTables }
  from "../src/config_tables.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList }
  from "../src/skin_view.mjs";
import {
  fuli4366SkinData, fuli4366ListItemsFor,
  applyFuli4366SkinData,
  fuli4366SkinSignature,
} from "../src/fuli4366_skin_data.mjs";

const tables = new ConfigTables({
  StdItems: {
    100: { id: 100, name: "甲道具", icon: 11000,
      showQuality: 2, iseffect: 3 },
    101: { id: 101, name: "乙道具", icon: 11001,
      showQuality: 0 },
  },
  NumericalIcon: {
    4: { id: 4, name: "元宝", icon: "icon_yb" },
  },
  Platform4366Config: {
    reward1: [{ type: 0, id: 100, count: 5 }],
    reward2: [{ type: 0, id: 101, count: 1 },
              { type: 4, id: 0, count: 100 }],
    reward3: [{ type: 0, id: 999, count: 2 }],
    reward4: [{ type: 0, id: 100, count: 1 }],
  },
  Login4366Config: {
    1: { day: 1, reward:
      [{ type: 0, id: 101, count: 3 }] },
    2: { day: 3, reward:
      [{ type: 4, id: 0, count: 50 }] },
    3: { day: 7, reward: [] },
  },
});
const giftAll = { isWxGift: 0, isPhoneGift: 0,
  isCardGift: 0, loginDayNum: 3,
  isLoginGift: 0, isMicro: 0 };

test("4366 数据: 全未领五页签/红点/组显隐", () => {
  const data = fuli4366SkinData({
    gift: giftAll, tables, curIndex: 0,
    userInfo: { isBingPhone: 1,
      isBingcard: 0 } });
  assert.deepEqual(data.tabs.map((t) => t.index),
    [0, 1, 2, 3, 4]);
  assert.deepEqual(data.tabs.map((t) => t.txt),
    ["微信礼包", "手机礼包", "认证礼包",
     "登录礼包", "加群福利"]);
  // 手机已绑未领红, 认证未绑未看过红
  // (phoneSelect/cardSelect 皆假),
  // 登录须手机+认证已领才红
  assert.deepEqual(data.tabs.map((t) => t.red),
    [false, true, true, false, false]);
  assert.equal(data.selectedIndex, 0);
  assert.equal(data.selectedTabIndex, 0);
  assert.deepEqual(data.grpVisible,
    [true, false, false, false, false]);
  assert.equal(data.redPoint1Visible, true);
  assert.equal(data.redPoint2Visible, false);
  assert.equal(data.red2Stale, 1);
  // wx 奖励行 ItemBase 派生
  assert.equal(data.wxItem.bgSource, "quality_2");
  assert.equal(data.wxItem.iconSource, "11000");
  assert.equal(data.wxItem.countText, "5");
  assert.equal(data.wxItem.imgNuSource, "yan_3");
  assert.equal(data.wxItem.imgNuVisible, true);
  // 手机项: 道具名 + 货币名 (sztgR)
  assert.equal(data.phoneItems[0].itemName,
    "乙道具");
  assert.equal(data.phoneItems[0].countText, "");
  assert.equal(data.phoneItems[1].itemName,
    "元宝");
  assert.equal(data.phoneItems[1].bgSource,
    "quality_0");
  assert.equal(data.phoneItems[1].iconSource,
    "icon_yb");
  // 认证项缺 StdItems 行: 名/bg/icon
  // 全不赋值计数
  assert.equal(data.cardItems[0].missingConf,
    true);
  assert.equal(data.cardItems[0].itemName, null);
  assert.equal(data.cardItems[0].bgSource, null);
  assert.equal(data.itemMissing, 1);
  // 登录项: 手机未领全 disabled
  assert.equal(data.loginItems.length, 3);
  assert.equal(data.loginItems[0].curDayText,
    "累计登录第1天领取");
  assert.deepEqual(
    data.loginItems[0].curDaySegments
      .map((s) => s.color),
    [0xdcb789, 0x1ec605, 0xdcb789]);
  assert.equal(data.loginItems[0]
    .receiveBtnState, "disabled");
  assert.equal(data.loginItems[0].redVisible,
    false);
  assert.equal(data.loginItems[0]
    .rewards[0].countText, "3");
  // unassigned: red2Stale1+缺行1
  assert.equal(data.unassigned, 2);
  assert.deepEqual(
    tables.fuli4366ConfMissing(),
    { platform: false, login: false });
  assert.equal(tables.login4366Rows().length, 3);
});

test("4366 数据: 已领手机认证/登录位图/页签收缩", () => {
  const gift = { isWxGift: 1, isPhoneGift: 1,
    isCardGift: 1, loginDayNum: 3,
    isLoginGift: 0b001, isMicro: 1 };
  const data = fuli4366SkinData({
    gift, tables, curIndex: 1,
    userInfo: { isBingPhone: 1,
      isBingcard: 1 } });
  // 手机/认证页签消失, 登录未满 127 位
  assert.deepEqual(data.tabs.map((t) => t.index),
    [0, 3, 4]);
  // 登录红: day1 已领位, day3 到期未领
  assert.deepEqual(data.tabs.map((t) => t.red),
    [false, true, false]);
  assert.equal(data.selectedTabIndex, 3);
  assert.deepEqual(data.grpVisible,
    [false, false, false, true, false]);
  // day1 已领: receiveImg 显按钮隐;
  // day3 可领红点; day7 未到期 disabled
  assert.equal(data.loginItems[0].claimed, true);
  assert.equal(data.loginItems[0]
    .receiveImgVisible, true);
  assert.equal(data.loginItems[0]
    .receiveBtnVisible, false);
  assert.equal(data.loginItems[1].redVisible,
    true);
  assert.equal(data.loginItems[1]
    .receiveBtnState, "");
  assert.equal(data.loginItems[2]
    .receiveBtnState, "disabled");
  assert.equal(data.redPoint1Visible, false);
  assert.equal(data.redPoint2Visible, false);
  // curIndex 越界回 0 (公式照录)
  const over = fuli4366SkinData({
    gift, tables, curIndex: 9 });
  assert.equal(over.selectedIndex, 0);
  assert.equal(over.selectedTabIndex, 0);
  // 登录位满 127 页签消失
  const full = fuli4366SkinData({
    gift: { ...gift, isLoginGift: 127 },
    tables });
  assert.deepEqual(full.tabs.map((t) => t.index),
    [0, 4]);
  assert.notEqual(fuli4366SkinSignature(data),
    fuli4366SkinSignature(full));
});

test("4366 数据: 无 gift/空配置/userInfo 缺失", () => {
  const none = fuli4366SkinData({ tables });
  assert.equal(none.loaded, false);
  assert.deepEqual(none.tabs, []);
  // 空页签 selectedIndex 公式给 0,
  // 无选中项组显隐不动计数
  assert.equal(none.selectedIndex, 0);
  assert.equal(none.selectedTabIndex, null);
  assert.equal(none.grpVisible, null);
  assert.equal(none.wxItem, null);
  assert.equal(none.phoneItems, null);
  assert.deepEqual(none.loginItems, []);
  // unassigned: wx/phone/card 各1+组1
  assert.equal(none.unassigned, 4);
  // 真实 config 形态: 两表空对象
  const emptyConf = new ConfigTables({
    Platform4366Config: {},
    Login4366Config: {} });
  const data = fuli4366SkinData({
    gift: giftAll, tables: emptyConf,
    userInfo: { isBingPhone: 1,
      isBingcard: 1 } });
  assert.equal(data.platformConfMissing, 0);
  assert.equal(data.loginConfMissing, 0);
  assert.equal(data.wxItem, null);
  assert.equal(data.phoneItems, null);
  assert.deepEqual(data.loginItems, []);
  assert.equal(data.tabs.length, 5);
  // 缺表区分
  const noConf = fuli4366SkinData({
    gift: giftAll, tables: new ConfigTables({}) });
  assert.equal(noConf.platformConfMissing, 1);
  assert.equal(noConf.loginConfMissing, 1);
  // userInfo 未注入: 页签 1/2 红恒 0,
  // 组内红点恒隐 (getRedPoint 门)
  const noUser = fuli4366SkinData({
    gift: giftAll, tables });
  assert.deepEqual(noUser.tabs.map((t) => t.red),
    [false, false, false, false, false]);
  assert.equal(noUser.redPoint1Visible, false);
  assert.equal(noUser.userInfoKnown, false);
  // 已看过页签免红 (phoneSelect)
  const seen = fuli4366SkinData({
    gift: giftAll, tables,
    userInfo: { isBingPhone: 0,
      isBingcard: 0 },
    phoneSelect: true, cardSelect: true });
  assert.deepEqual(seen.tabs.map((t) => t.red),
    [false, false, false, false, false]);
});

// 皮肤镜像 (真实 id/默认)
const itemBaseSkin = parseExmlSkin(
  `<e:Skin class="ItemBaseSkin" width="60"
     height="60"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image id="itemBg" source="quality_1"/>
   <e:Image id="itemIcon" source="11000"
     width="60" height="60"/>
   <e:Image id="compareImg"
     source="quality_sheng" visible="false"/>
   <e:Label id="itemCount" text="30"/>
   <e:Image id="imgNuBg" source="yan_1"
     visible="false"/>
   <e:Image id="bestEquip"
     source="quality_jipin" visible="false"/>
   <e:BitmapLabel id="starLabel" text=""
     visible="false"/>
  </e:Skin>`);
const tabSkin = parseExmlSkin(
  `<e:Skin class="YYLobbyPrivilegesTabSkin"
     states="up,down" width="185" height="59"
     xmlns:e="http://ns.egret.com/eui">
   <e:Image source="YY_yq_1"
     source.down="YY_yq_2"/>
   <e:Label id="labelDisplay" text=""
     textColor.up="0xbf9f77"
     textColor.down="0xdcd2be"/>
   <e:Image id="redPoint" source="YY_yq_jiang"
     visible="false"/>
  </e:Skin>`);
const fuliItemSkin = parseExmlSkin(
  `<e:Skin class="FuLi4366ItemSkin" height="78"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:ItemBase id="ItemData"
     skinName="ItemBaseSkin"/>
   <e:Label id="itemName" text="道具名称"/>
  </e:Skin>`);
const giftItemSkin = parseExmlSkin(
  `<e:Skin class="YYLobbyPrivilegesGiftItemSkin"
     width="657" height="115"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image source="apay_liebiao_bg_png"/>
   <e:Label id="curDay" text="默认文案"/>
   <e:List id="rewards"
     itemRendererSkinName="ItemBaseSkin">
     <e:layout><e:HorizontalLayout/></e:layout>
   </e:List>
   <e:Button id="receiveBtn" label="领取奖励"
     width="113" height="46">
     <e:skinName>
      <e:Skin states="up,down,disabled">
       <e:Image source="btn_apay"
         source.disabled="btn_apay2"/>
       <e:Label id="labelDisplay"
         textColor="0xf0c896"
         textColor.disabled="0xb9b9b9"/>
      </e:Skin>
     </e:skinName>
   </e:Button>
   <e:Image id="receiveImg"
     source="apay_yilingqu"/>
   <app:RedDotControl id="redPoint"
     visible="false"/>
  </e:Skin>`);
const winSkin = parseExmlSkin(
  `<e:Skin class="FuLi4366WinSkin" width="1027"
     height="690"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Image id="dragDropUI" source="apay_bg2_png"/>
   <e:Group id="infoGroup">
    <e:Group id="grp0">
     <e:EditableText id="InputCode" text=""
       prompt="&lt;请输入激活码>"/>
     <app:ItemBase id="wxItemData"
       skinName="ItemBaseSkin"/>
    </e:Group>
    <e:Group id="grp1" visible="false">
     <e:List id="phoneItemList"
       itemRendererSkinName="FuLi4366ItemSkin">
       <e:layout>
         <e:HorizontalLayout gap="20"/>
       </e:layout>
     </e:List>
     <app:RedDotControl id="redPoint1"
       visible="false"/>
    </e:Group>
    <e:Group id="grp2" visible="false">
     <e:List id="cardItemList"
       itemRendererSkinName="FuLi4366ItemSkin">
       <e:layout>
         <e:HorizontalLayout gap="20"/>
       </e:layout>
     </e:List>
     <app:RedDotControl id="redPoint2"
       visible="false"/>
    </e:Group>
    <e:Group id="grp3" visible="false">
     <e:Scroller id="loginItemScroller">
      <e:List id="loginItemList"
        itemRendererSkinName="YYLobbyPrivilegesGiftItemSkin"/>
     </e:Scroller>
    </e:Group>
    <e:Group id="grp4" visible="false">
     <e:Button id="addGroupBtn"
       label="点击复制QQ群号码"/>
    </e:Group>
   </e:Group>
   <e:Scroller id="btnScroller">
    <e:TabBar id="tabBar"
      itemRendererSkinName="YYLobbyPrivilegesTabSkin">
      <e:layout>
        <e:VerticalLayout gap="8"/>
      </e:layout>
    </e:TabBar>
   </e:Scroller>
  </e:Skin>`);
const skinFor = (name) => ({
  ItemBaseSkin: itemBaseSkin,
  YYLobbyPrivilegesTabSkin: tabSkin,
  FuLi4366ItemSkin: fuliItemSkin,
  YYLobbyPrivilegesGiftItemSkin: giftItemSkin,
}[name] ?? null);

test("4366 赋值: 页签/组/物品/登录项落清单", () => {
  const data = fuli4366SkinData({
    gift: giftAll, tables, curIndex: 3,
    userInfo: { isBingPhone: 1,
      isBingcard: 0 } });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor: fuli4366ListItemsFor(data) });
  const stats = applyFuli4366SkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.tabItems, 5);
  assert.equal(stats.phoneItems, 2);
  assert.equal(stats.cardItems, 1);
  assert.equal(stats.loginItems, 3);
  assert.equal(stats.rewardItems, 2);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  // 选中登录页签: grp3 显其余隐
  assert.equal(byId("grp3").visible, true);
  assert.equal(byId("grp0").visible, false);
  assert.equal(byId("grp3").effectiveVisible,
    true);
  // 页签项文案/红点/选中 down 底图
  const tabItems = list.items.filter(
    (i) => i.data?.kind === "fuliTab");
  const tabLab = (r) => list.items.find(
    (i) => i.id === "labelDisplay"
      && i.path.startsWith(`${r.path}@`));
  assert.equal(tabLab(tabItems[3])
    .runtimeData.text, "登录礼包");
  assert.equal(tabLab(tabItems[3])
    .label.textColor, 0xdcd2be);
  const downImg = list.items.find(
    (i) => i.path.startsWith(
        `${tabItems[3].path}@`)
      && i.image?.source === "YY_yq_2");
  assert.ok(downImg);
  const tabRed = (r) => list.items.find(
    (i) => i.id === "redPoint"
      && i.path.startsWith(`${r.path}@`));
  assert.equal(tabRed(tabItems[1]).visible, true);
  assert.equal(tabRed(tabItems[0]).visible, false);
  // wxItemData 子件
  const wxIcon = list.items.find(
    (i) => i.id === "itemIcon"
      && i.path.startsWith(
        `${byId("wxItemData").path}@`));
  assert.equal(wxIcon.image.source, "11000");
  // 登录项 curDay/按钮 disabled 换图
  const login0 = list.items.find(
    (i) => i.data?.kind === "fuliLogin"
      && i.data.index === 0);
  const curDay = list.items.find(
    (i) => i.id === "curDay"
      && i.path.startsWith(`${login0.path}@`));
  assert.equal(curDay.runtimeData.text,
    "累计登录第1天领取");
  const btn = list.items.find(
    (i) => i.id === "receiveBtn"
      && i.path.startsWith(`${login0.path}@`));
  assert.equal(btn.button.currentState,
    "disabled");
  assert.equal(btn.button.inline
    .byState.disabled.source, "btn_apay2");
  assert.equal(btn.runtimeData.currentState,
    "disabled");
  assert.equal(byId("redPoint1").visible, true);
  assert.equal(byId("redPoint2").visible, false);
});

test("4366 赋值: 无 gift 保皮肤默认", () => {
  const data = fuli4366SkinData({ tables });
  const list = buildDrawList(winSkin,
    { skinFor,
      listItemsFor: fuli4366ListItemsFor(data) });
  const stats = applyFuli4366SkinData(list, data);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(stats.tabItems, 0);
  assert.equal(stats.unassigned, 4);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  // grp 显隐不动皮肤默认
  assert.equal(byId("grp0").visible, true);
  assert.equal(byId("grp1").visible, false);
  // wxItemData 子件不动默认 quality_1/30
  const wxBg = list.items.find(
    (i) => i.id === "itemBg"
      && i.path.startsWith(
        `${byId("wxItemData").path}@`));
  assert.equal(wxBg.image.source, "quality_1");
  assert.equal(wxBg.runtimeData, undefined);
});
