// 聊天面板 1:1 数据赋值测试: 合成
// ChatStore 条目 + 皮肤镜像真实结构
// (ChatWinSkin/ChatSkin/chatListWinItem
// Skin/chatListItemSkin/TradeLineTabSkin/
// ChatBtnBigMenuSkin/ChatBtnMenuSkin/
// ChatSelectArrItem 的 id 与 visible 默认
// 与真实皮肤一致), 真实资源核对走
// tools/check_skin_view.mjs
// chat=sample[0-7|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import { ChatStore } from "../src/chat.mjs";
import { parseExmlSkin } from "../src/exml.mjs";
import { buildDrawList } from "../src/skin_view.mjs";
import {
  chatSkinData, chatListItemsFor,
  applyChatSkinData, chatSkinSignature,
  chatRowFor,
} from "../src/chat_skin_data.mjs";

const storeWith = (entries) => {
  const store = new ChatStore();
  for (const e of entries) store.addMessage(e);
  return store;
};
const base = {
  store: storeWith([
    { channel: 4, senderName: "甲", level: 80,
      message: "世界喊话", playerId: 1n, isGoods: 0 },
    { channel: 1, senderName: "乙", level: 70,
      message: "附近说话", playerId: 2n, isGoods: 0 },
    { channel: 2, senderName: "丙", level: 60,
      message: "行会集合", playerId: 3n, isGoods: 0 },
    { channel: 3, senderName: "丁", level: 50,
      message: "队伍出发", playerId: 4n, isGoods: 0 },
    { channel: 0, senderName: "戊", level: 90,
      message: "私聊你好", playerId: 5n, isGoods: 0 },
    { channel: 0, senderName: "/戊", level: 0,
      message: "回你", playerId: 0n, isGoods: 0,
      isMe: true },
    { channel: 5, senderName: "", level: 0,
      message: "系统提示", playerId: 0n, isGoods: 0 },
    { channel: 8, senderName: "", level: 0,
      message: "您获得了：金币", playerId: 0n,
      isGoods: 0 },
    { channel: 4, senderName: "甲", level: 80,
      message: "E:}{;chat_bqb_7", playerId: 1n,
      isGoods: 0 },
    { channel: 6, senderName: "", level: 0,
      message: "系统公告", playerId: 0n, isGoods: 0 },
  ]),
};

test("聊天数据: win 七页签/发送频道推导/勾选", () => {
  const data = chatSkinData(base);
  assert.equal(data.view, "win");
  assert.deepEqual(data.tabs.map((t) => t.name),
    ["全部", "世界", "行会", "组队", "私聊",
     "个人", "系统"]);
  // 全部页 open 复位发送频道世界
  assert.equal(data.channelIndex, 0);
  assert.equal(data.sendChannel, 4);
  assert.equal(data.channelLabel, "世 界");
  assert.equal(data.currentState, "all");
  assert.equal(data.rows.length, 10);
  assert.deepEqual(data.checks,
    { cbNear: true, cbGuild: true,
      cbPrivate: true });
  assert.equal(data.inputText, "点击输入聊天内容");
  assert.equal(data.inputX, 282);
  assert.equal(data.privateVisible, false);
  assert.equal(data.faceItems.length, 43);
  assert.equal(data.faceItems[42].source,
    "chat_bqb_43");
  // 切页签同步发送频道 (getChatMenuId)
  const guild = chatSkinData({ ...base, tabIndex: 2 });
  assert.equal(guild.channelIndex, 2);
  assert.equal(guild.rows.length, 1);
  assert.equal(guild.rows[0].text, "丙：行会集合");
  const priv = chatSkinData({ ...base, tabIndex: 4,
    privateName: "戊" });
  assert.equal(priv.channelIndex, 4);
  assert.equal(priv.privateVisible, true);
  assert.equal(priv.privateName, "戊");
  assert.equal(priv.inputShift,
    "showPlayerListBtn.x+width");
  assert.equal(priv.rows.length, 2);
  // 个人/系统页不改发送频道 (缺省世界),
  // 系统页 currentState 与个人同 personal
  const sys = chatSkinData({ ...base, tabIndex: 6 });
  assert.equal(sys.currentState, "personal");
  assert.equal(sys.channelIndex, 0);
  assert.equal(sys.rows.length, 1);
  assert.equal(sys.rows[0].systemVisible, true);
  // 显式 channelIndex 覆盖 + 关闭态勾选
  const closed = chatSkinData({ ...base,
    tabIndex: 6, channelIndex: 4,
    closeNear: true });
  assert.equal(closed.channelIndex, 4);
  assert.equal(closed.checks.cbNear, false);
  assert.equal(closed.closeFilterUnknown, 1);
});

test("聊天行: 频道色/底色/私聊式/表情/未知频道", () => {
  const rows = chatSkinData(base).rows;
  const byCh = (ch, i = 0) =>
    rows.filter((r) => r.channel === ch)[i];
  // 世界黄 15655172 + bg 197
  assert.equal(byCh(4).text, "甲：世界喊话");
  assert.equal(byCh(4).segments[0].color,
    "15655172");
  assert.equal(byCh(4).bgVisible, true);
  assert.equal(byCh(4).bgFill, 197);
  // 附近黑(实白)/行会绿无底, 队伍棕(实白)
  // bg 15035136
  assert.equal(byCh(1).segments[0].color,
    "16777215");
  assert.equal(byCh(1).bgVisible, false);
  assert.equal(byCh(2).segments[0].color,
    "2682369");
  assert.equal(byCh(3).bgFill, 15035136);
  // 私聊来信 [Lv90]=>, 自己 /戊 双空格
  assert.equal(byCh(0).text, "戊[Lv90]=>私聊你好");
  assert.equal(byCh(0, 1).text, "/戊  回你");
  assert.equal(byCh(0).bgFill, 6357187);
  // 系统提示白+红底+txtGrp 右移 66+14
  assert.equal(byCh(5).text, "系统提示");
  assert.equal(byCh(5).bgFill, 15937822);
  assert.equal(byCh(5).txtGrpX, 80);
  // 个人绿无发送者
  assert.equal(byCh(8).text, "您获得了：金币");
  assert.equal(byCh(8).segments[0].color,
    "2682369");
  // 表情行: bqLab 只剩前缀, ico 取 substr(5)
  const face = byCh(4, 1);
  assert.equal(face.isFace, true);
  assert.equal(face.faceSource, "chat_bqb_7");
  assert.equal(face.text, "甲：");
  // 系统6 无分支空白行照录
  assert.equal(byCh(6).unknownChannel, true);
  assert.equal(byCh(6).text, "");
  assert.equal(chatSkinData(base).unknownChannel, 1);
  // sender 空省冒号; 正文富文本段透出
  const rich = chatRowFor({ channel: 4,
    senderName: "", message:
      "看|E:1,10001,9&C:7232324&T:[青铜戒指]|好" });
  assert.equal(rich.text, "看[青铜戒指]好");
  assert.equal(rich.segments[1].event, "1,10001,9");
  // chaoWan logo 与 QQ 蓝钻位段
  const logo = chatRowFor({ channel: 1,
    senderName: "甲", message: "hi", chaoWan: 3 });
  assert.equal(logo.logoVisible, true);
  assert.equal(logo.chatLabX, 15);
  const qq = chatRowFor({ channel: 1,
    senderName: "甲", message: "hi",
    chaoWan: ((2 << 8 | 1) << 16) | 7 },
    { pfQQ: true });
  assert.equal(qq.logoVisible, false);
  assert.equal(qq.qq.blueSource, "name_lz_hh8");
  assert.equal(qq.qq.blueYearVisible, true);
  assert.equal(qq.txtGrpX, 46);
});

test("聊天数据: main 综合流/附近初值/下拉菜单", () => {
  const data = chatSkinData({ ...base, view: "main" });
  assert.equal(data.rows.length, 10);
  assert.equal(data.tabs.length, 0);
  // channelID 初值 1 附近
  assert.equal(data.channelIndex, 1);
  assert.equal(data.sendChannel, 1);
  assert.equal(data.channelImg, "m_chat_t_fujin");
  assert.equal(data.inputX, 76);
  assert.equal(data.inputWidth, 480);
  assert.deepEqual(data.menuItems.map((m) => m.img),
    ["chat_t_2_1", "chat_t_6_1", "chat_t_3_1",
     "chat_t_4_1", "chat_t_5_1"]);
  assert.deepEqual(data.chanItems.map((m) => m.img),
    ["m_chat_t_shijie", "m_chat_t_fujin",
     "m_chat_t_hanghui", "m_chat_t_zudui",
     "m_chat_t_siliao"]);
  // 系统行 main txtGrp 右移 54+14
  assert.equal(data.rows.find(
    (r) => r.channel === 5).txtGrpX, 68);
  // 空 store / 无 store
  const empty = chatSkinData({ view: "main" });
  assert.equal(empty.loaded, false);
  assert.equal(empty.rows.length, 0);
  assert.notEqual(chatSkinSignature(data),
    chatSkinSignature(empty));
});

// 皮肤镜像 (真实 id/visible 默认)
const itemSkin = (cls, w, sysW) => parseExmlSkin(
  `<e:Skin class="${cls}" width="${w}"
     xmlns:e="http://ns.egret.com/eui">
   <e:Group id="systemGrp" width="${sysW}">
     <e:Label id="chatChannelName" text="[系统] "/>
   </e:Group>
   <e:Group id="qqGrp" visible="false">
     <e:Image id="blueImg" source="name_lz_hh8"/>
     <e:Image id="blueYearImg" source="name_lz_nf"/>
   </e:Group>
   <e:Group id="txtGrp" x="80">
     <e:Rect id="bgColor" fillColor="0xff0c0c"/>
     <e:Label id="chatLab" text="哈哈"/>
     <e:Group id="bqGroup" visible="true">
       <e:Label id="bqLab"/>
       <e:Image id="icoImage"/>
     </e:Group>
   </e:Group>
   <e:Image id="logo" source="logo_chaowan"
     visible="false"/>
  </e:Skin>`);
const faceImgs = Array.from({ length: 49 },
  (_, i) => `<e:Image name="face_${i}"
    visible="false"/>`).join("");
const winSkin = parseExmlSkin(
  `<e:Skin class="ChatWinSkin" width="910"
     height="645" xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <app:UIViewFrame id="dragDropUI"/>
   <e:CheckBox id="cbNear"/><e:CheckBox id="cbGuild"/>
   <e:CheckBox id="cbPrivate"/>
   <e:Scroller id="barList"><e:viewport>
     <e:List id="chatList"
       itemRendererSkinName="chatListWinItemSkin"/>
   </e:viewport></e:Scroller>
   <e:TabBar id="tabBar"
     itemRendererSkinName="TradeLineTabSkin"/>
   <e:Button id="btnSend" label="发  送"/>
   <e:Button id="faceBtn" label=""/>
   <e:Button id="btnChannel" label="附  近"/>
   <e:EditableText id="chatInput" x="282" width="410"/>
   <e:Label id="showPlayerListBtn" text=""/>
   <app:ChatWinMenuView id="chatMenuView"
     skinName="ChatWinMenuSkin" visible="false"/>
   <e:Group id="faceGrpup" visible="false">
     <e:Group id="faceImgGrpup">${faceImgs}</e:Group>
   </e:Group>
   <e:Group id="phoneFaceGrpup" visible="false"/>
  </e:Skin>`);
const mainSkin = parseExmlSkin(
  `<e:Skin class="ChatSkin" width="660" height="134"
     xmlns:e="http://ns.egret.com/eui"
     xmlns:app="app.*">
   <e:Scroller id="barList"><e:viewport>
     <e:List id="chatList"
       itemRendererSkinName="chatListItemSkin"/>
   </e:viewport></e:Scroller>
   <app:ChatMenuBtnItem id="nearBy" label=""/>
   <e:EditableText id="chatInput" x="76" width="480"/>
   <e:Button id="sendBtn" label=""/>
   <e:Button id="faceBtn" label=""/>
   <e:Image id="bgInput" source="ltk_2+1"
     visible="false"/>
   <e:Label id="showPlayerListBtn" text="（点击设置）"/>
   <app:ChatMenuView id="chatMenuView"
     skinName="ChatMenuSkin" visible="false"/>
   <app:SelectInput id="chanSelect" skinName="SelectInputSkin" visible="false"/>
   <e:Group id="faceGrpup" visible="false">
     <e:Group id="faceImgGrpup">${faceImgs}</e:Group>
   </e:Group>
  </e:Skin>`);
const refSkins = {
  chatListWinItemSkin: itemSkin(
    "chatListWinItemSkin", 693, 66),
  chatListItemSkin: itemSkin("chatListItemSkin",
    694, 54),
  TradeLineTabSkin: parseExmlSkin(
    `<e:Skin class="TradeLineTabSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:Label id="label" text="基  础"/></e:Skin>`),
  ChatWinMenuSkin: parseExmlSkin(
    `<e:Skin class="ChatWinMenuSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:List id="gList"
       itemRendererSkinName="ChatBtnBigMenuSkin"/>
     </e:Skin>`),
  ChatMenuSkin: parseExmlSkin(
    `<e:Skin class="ChatMenuSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:List id="gList"
       itemRendererSkinName="ChatBtnMenuSkin"/>
     </e:Skin>`),
  ChatBtnBigMenuSkin: parseExmlSkin(
    `<e:Skin class="ChatBtnBigMenuSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:Label id="labelDisplay" text="button"/>
     </e:Skin>`),
  ChatBtnMenuSkin: parseExmlSkin(
    `<e:Skin class="ChatBtnMenuSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:Image id="btnIcon"/></e:Skin>`),
  SelectInputSkin: parseExmlSkin(
    `<e:Skin class="SelectInputSkin"
       xmlns:e="http://ns.egret.com/eui">
     <e:Group id="group"><e:List id="list"/></e:Group>
     </e:Skin>`),
  ChatSelectArrItem: parseExmlSkin(
    `<e:Skin class="ChatSelectArrItem"
       xmlns:e="http://ns.egret.com/eui">
     <e:Image id="selectImg" visible="false"/>
     <e:Image id="img" source="m_chat_t_fujin"/>
     <e:Group id="red" visible="false"/></e:Skin>`),
};
const skinFor = (name) => refSkins[name] ?? null;

test("聊天赋值: win 清单行/页签/菜单/表情/勾选", () => {
  const data = chatSkinData({ ...base,
    faceOpen: true, menuOpen: true });
  const list = buildDrawList(winSkin,
    { skinFor, listItemsFor: chatListItemsFor(data) });
  const stats = applyChatSkinData(list, data);
  assert.equal(stats.chatItems, 10);
  assert.equal(stats.tabItems, 7);
  assert.equal(stats.menuItems, 5);
  assert.equal(stats.faceItems, 43);
  assert.equal(stats.systemRows, 1);
  assert.equal(stats.faceRows, 1);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("btnChannel").runtimeData.label,
    "世 界");
  assert.equal(byId("tabBar").runtimeData
    .selectedIndex, 0);
  assert.equal(byId("cbNear").runtimeData.selected,
    true);
  assert.equal(byId("chatInput").runtimeData.text,
    "点击输入聊天内容");
  assert.equal(byId("showPlayerListBtn").visible,
    false);
  assert.equal(byId("faceGrpup").visible, true);
  assert.equal(byId("phoneFaceGrpup").visible,
    false);
  const face0 = list.items.find(
    (i) => i.attrs?.name === "face_0");
  assert.equal(face0.visible, true);
  assert.equal(face0.image.source, "chat_bqb_1");
  const face48 = list.items.find(
    (i) => i.attrs?.name === "face_48");
  assert.equal(face48.visible, false);
  const labs = list.items.filter(
    (i) => i.id === "chatLab")
    .map((i) => i.runtimeData?.text);
  assert.ok(labs.includes("甲：世界喊话"));
  assert.ok(labs.includes("戊[Lv90]=>私聊你好"));
  const bq = list.items.find(
    (i) => i.id === "icoImage"
      && i.runtimeData?.source);
  assert.equal(bq.runtimeData.source, "chat_bqb_7");
});

test("聊天赋值: main 清单综合流/下拉/频道图", () => {
  const data = chatSkinData({ ...base,
    view: "main", channelIndex: 4,
    privateName: "戊" });
  const list = buildDrawList(mainSkin,
    { skinFor, listItemsFor: chatListItemsFor(data) });
  const stats = applyChatSkinData(list, data);
  assert.equal(stats.chatItems, 10);
  assert.equal(stats.menuItems, 5);
  assert.equal(stats.chanItems, 5);
  assert.deepEqual(stats.hostMissing, []);
  const byId = (id) => list.items.find(
    (i) => i.id === id);
  assert.equal(byId("nearBy").runtimeData.channelImg,
    "m_chat_t_siliao");
  assert.equal(byId("showPlayerListBtn").visible,
    true);
  assert.equal(byId("showPlayerListBtn")
    .runtimeData.text, "戊");
  assert.equal(byId("bgInput").visible, false);
  assert.equal(byId("chanSelect").visible, false);
  const imgs = list.items.filter(
    (i) => i.id === "btnIcon")
    .map((i) => i.runtimeData?.source);
  assert.deepEqual(imgs,
    ["chat_t_2_1", "chat_t_6_1", "chat_t_3_1",
     "chat_t_4_1", "chat_t_5_1"]);
});
