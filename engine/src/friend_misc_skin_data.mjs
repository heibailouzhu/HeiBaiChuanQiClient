// web/friend 余下九皮肤 1:1 界面赋值层
// (2027-01-02, 1:1 界面重写第一百六十七步):
// FriendAddViewSkin + FriendBlackListItemSkin +
// FriendColorBtnSkin + FriendColorMenuViewSkin +
// FriendFunMenuBtnSkin + FriendFunMenuViewSkin +
// FriendHederSkin + FriendQQItemSkin +
// FriendViewPageSkin (添加好友/关注/黑名单窗、
// 死黑名单项、关注颜色菜单、功能菜单、表头、
// QQ 平台项变体、好友页; 好友本体, 非外部渠道
// 福利)。同目录 FriendViewSkin +
// FriendCommonItemSkin 已于第十九步做完
// (friend_skin_data.mjs); 其中 ViewPage 的
// updateData 赋值 (表头显隐/数量组/空提示/列表
// 项 gp 字段)、Heder 的 setHeadTxt 文案、
// CommonItem 项赋值已覆盖, 本步复用其
// FRIEND_TEXT/颜色/等级/仇人文案并补齐三皮肤
// 的宿主事件面 (init/点击/双击/选中/销毁等),
// 不重复造轮子; QQItem 第十九步明确不复刻,
// 本步核清后只做本体 gp 赋值, 蓝钻渠道图
// 只登记不赋值 (见下)。
// 不连服务器, sendAddFriend/sendAddConcern/
// sendAddBlackList/sendSetConcernColor/
// sendDeleteFirends/组队邀请/查询装备等只透出
// effect 不真发; 私人交易/查看信息只透出打开
// 意图不打开; 无第三方上报/外链。
// 盘点: EXML 共 615; 上步后口径类名未提及
// 167, 本步按 README+docs30+engine 全文复算
// 本步前 167 (含 allPlatformFuli 渠道 64
// 只登记不推进; 九皮肤中 Heder/ViewPage/
// QQItem 已被第十九步提及, 其余六未提及,
// 提及法高估剩余), 本步后 161。
// 入口核旧 main.min.js (偏移以原文件为准):
// - AddView: FriendView addBtn open(Friend=1)/
//   addConcernBtn open(Concern=3)/addBlackBtn
//   open(BlackList=2)。
// - ColorMenu: FriendView setColorBtn
//   open(setColorBtn.localToGlobal(0,0));
//   选中发 FriendEvent.COLOR_SET [idx+2],
//   FriendView.onSetColor 收: itemData 空提示
//   「请选择玩家」, 否则 sendSetConcernColor
//   (id=roleId,color) 后 itemData=null
//   (接收端属 FriendView, 本层只透出事件)。
// - FunMenuViewSkin 五宿主共用:
//   FriendFunMenuView 本身无人 open、
//   MENU_ONCLICK 无监听 (死宿主照录);
//   实际在用 CommonFunMenuView (FriendView
//   operationBtn/0/5 与 ViewPage 双击 open
//   (pos,itemData))、BagFunMenuView/
//   ForgeFunMenuView (open(pos,iconList),
//   发 BAG/FORGE_MENU_ONCLICK)、
//   GuildFunMenuView (open(pos,itemData))。
// - ViewPage: FriendViewSkin 内嵌 page
//   (skinName=FriendViewPageSkin), FriendView
//   open/切页签/回包调 page.updateData(tab);
//   Heder 由 ViewPageSkin 内嵌 header
//   (app:FriendHeaderView skinName=
//   FriendHederSkin), init 时 setHeadTxt,
//   updateData 时 setHead(tab)。
// - QQItem: FriendCommonItemView ctor 按
//   Main.vZzwB.pfID==PlatFormID.QQGame 选
//   FriendQQItemSkin 否则 FriendCommonItemSkin;
//   不是申请列表项, 是 QQGame 平台的通用好友
//   项变体 (gp_1..5 与 CommonItem 同构, 仅
//   三处 playerName horizontalCenter -290
//   (Common -309) + blueImg/blueYearImg 蓝钻
//   图)。本服非 QQGame 永不选中; 蓝钻为 QQ
//   渠道特权图, 按楼主 2026-12-31 定只登记
//   不推进: blueImg/blueYearImg 不赋值保持
//   皮肤默认隐, superLv 解码不复刻, 本体
//   gp 赋值与 CommonItem 同规则照做。
// - BlackListItem: JS 0 引用、EXML 0 引用
//   (skin-index 除外), 无宿主死皮肤; 黑名单
//   实际走 CommonItem gp_2。静态 state_1/
//   state_2 双底图同显重叠、selected 隐,
//   playerName x186 与表头 txt3 对齐,
//   selected source friend_json.liebiaoxuanzhong
//   (Common/QQ 为 liebiaoxuanzhong)。
// 皮肤与宿主核旧 EXML + main.min.js
// (引用数=EXML 精确引用不含自身 class 与
// skin-index; JS=skinName 出现):
// - FriendAddViewSkin (478x345, EXML 0/JS 1):
//   dragDropUI ViewBgWin5Skin/隐 bg_bg2/
//   ltk_4/playerNameText TextInput 空/
//   typeLb 空/ConfirmBtn 内联皮肤 label 空。
//   宿主 app.FriendAddGoodFriendView ctor
//   isTopLevel+居中+skinName; initUI 只调
//   super。open(type): ConfirmBtn.label=
//   language_Common_59「确 定」, type=e[0],
//   1 标题「添加好友」提示「请输入想要添加
//   好友的玩家名字」, 3「添加关注」/「请输入
//   想要关注的玩家名字」, 2「添加黑名单」/
//   「请输入想要添加黑名单的玩家名字」;
//   其他 type 标题/提示变量 undefined 照赋
//   (typeLb.text=undefined, setTitle(undefined));
//   dragDropUI setParent+setTitle, 绑
//   ConfirmBtn 点击 (每次 open 重绑)。
//   onClick: playerNameText.text.trim() 非空
//   才发: 1 CSFriend_Add_Data{id:0,nickName:
//   原文未 trim} sendAddFriend; 3
//   CSFriend_Add_Concern_Data sendAddConcern;
//   2 误用 CSFriend_Add_Concern_Data 类
//   sendAddBlackList (照录); 未知 type 不发
//   但仍关闭; 空/纯空格不发不关闭。close:
//   super+$onClose+dragDropUI.destroy 置 null
//   +解绑 (type/文本/label 残留)。
// - FriendBlackListItemSkin (867x48, 0/0):
//   无宿主, 任何事件不动, 全静态残留。
// - FriendColorBtnSkin (92x32, EXML 1/JS 0):
//   colorBtn szys_1。宿主
//   app.FriendColorMenuItem dataChanged:
//   colorBtn.source=data (字符串直赋,
//   data 缺失 source=undefined)。
// - FriendColorMenuViewSkin (98x134, 0/1):
//   bg 9s_bg_2/gList itemRendererSkinName=
//   FriendColorBtnSkin。宿主
//   app.FriendColorMenuView initUI:
//   gList.itemRenderer=FriendColorMenuItem,
//   dataProvider=[szys_2,szys_3,szys_4]
//   (szys_4 资源缺失, 旧菜单选它图缺失,
//   第十九步已记), 绑 ITEM_TAP; open(pos):
//   x=pos.x+4,y=pos.y, getHeight() 调用
//   结果丢弃, x+width>舞台宽则 x=舞台宽-
//   width, height=96, bg.height=101
//   (皮肤高 134 被改), y=pos.y-height-5。
//   onChange: COLOR_SET [selectedIndex+2]
//   (不关闭菜单, 靠 FriendView 舞台
//   TOUCH_END/MOVE onCloseMenu 关)。
//   close: super+$onClose+解绑 ITEM_TAP
//   (gList/bg 不置 null)。
// - FriendFunMenuBtnSkin (109x44, EXML 1/JS 0):
//   menuBtn Btn9Skin label「设置颜色」静态。
//   宿主 app.FriendFunMenuItem dataChanged:
//   menuBtn.name=data.name, label=data.txt
//   (data 缺失读 name 抛; txt 缺失 label=
//   undefined)。
// - FriendFunMenuViewSkin (根无尺寸, 0/5):
//   bg 9s_bg_2 left/right/top/bottom 负边距/
//   gList itemRendererSkinName=
//   FriendFunMenuBtnSkin VerticalLayout gap3。
//   五宿主 initUI 同: itemRenderer=
//   FriendFunMenuItem+绑 ITEM_TAP。
//   FriendFunMenuView (死): open(pos,iconList)
//   x=pos.x, 高=41*len, y=pos.y-高, bg 高
//   不赋值; onChange MENU_ONCLICK [name];
//   无 close 覆写。Bag: x=pos.x-12, 高=
//   48*len, bg 高=47*len+5, y=pos.y-高,
//   BAG_MENU_ONCLICK, close 置 null gList/bg。
//   Forge: x=pos.x-4, 高=41*len, bg 高=
//   41*len+5, y=pos.y-高-5, FORGE_MENU_
//   ONCLICK, close 置 null。Common:
//   open(pos,itemData) itemData 非空才按
//   findIsFriend 选 language_Friend_Menu_List
//   (好友 8 项含删除好友)/List1 (非好友
//   8 项含添加好友), 高=48*len, bg 高=
//   47*len+5, y=pos.y-高-5; itemData 空
//   iconList/高/y 全残留不赋 dataProvider。
//   onChange 按 menuBtn.name 分发: chatBtn
//   ChatEvent.PLAY_NAME_SLECT{indexText:
//   nickName}/showInfoBtn OtherPlayerView
//   已开则返回否则 sendQueryOthersEquips
//   (roleId)/addFriendBtn sendAddFriend
//   {id:roleId,nickName:""}/delFriendBtn
//   CautionView「是否删除好友:昵称」确认
//   sendDeleteFirends{type:Friend}/
//   inviteTeamBtn/applyTeamBtn CautionView
//   确认后发邀请/申请 (itemData 空守卫
//   返回)/addConBtn sendAddConcern/
//   addBlackBtn 误用 Concern 数据类
//   sendAddBlackList/privateTradeLineBtn
//   specialId==srvid 提示「该区不可交易」
//   否则 open PrivateDealsWin{sendName:
//   nickName} (已开不重开); 未知 name 不动;
//   itemData 空时 chat/showInfo/addFriend/
//   del/addCon/addBlack 读 nickName/roleId
//   抛 (invite/apply 有守卫照录)。
//   Guild: open(pos,itemData) 非空才组
//   iconList: 按自己 guildJob (4 会长:
//   目标 post=3 撤副会长否则设副会长, +踢出
//   行会+禅让会长; 3 副会长: 目标 post=4
//   且离线天数>=protectDay 且不在线才弹劾,
//   否则踢出行会; 2 堂主: 目标 post 0/1
//   踢出行会, post=4 且天数够弹劾; 其他
//   无行会项) 再 concat 好友/非好友菜单;
//   iconList open 前不清空 (close 才置 []),
//   未 close 重开累积照录; 高/bg/y 同
//   Common。onChange 同 Common 另加
//   kickBuildBtn/GiveLeaderBuildBtn/
//   setViceBtn/delViceBtn CautionView 确认
//   发行会操作, setThBtn 文案含
//   GuildConfig.impeachcost 确认
//   sendImpeachmentLeader。close 不调
//   super, 只 $onClose+解绑+iconList=[]+
//   itemData=null (照录)。
// - FriendHederSkin (862x42, EXML 1/JS 0,
//   类名 Heder 拼写照录): gHeader0..5 六组
//   默认全显重叠, 每组 fd_top_bg+分隔图+
//   txt 标签空。宿主 app.FriendHeaderView
//   initUI 只调 super; setHeadTxt: e=0..5
//   txt{e}PlayerName=「角色名」无守卫直赋
//   (节点缺失抛), Lv/Job/Guild/Sex/
//   ShowColor/Date 有守卫存在才赋 (文案
//   等级/职业/所属行会/性别/显示颜色/日期,
//   注意 Txt4=显示颜色 Txt5=性别 顺序)。
//   组显隐由 FriendViewPage.setHead(tab)
//   控制: 全隐后只显 gHeader<tab>, tab
//   越界全隐。
// - FriendQQItemSkin (858x48, 0/1): gp_1..5
//   + blueImg lz_hh1 隐/blueYearImg lz_nf 隐。
//   宿主 app.FriendCommonItemView (QQGame
//   分支才选此皮肤) dataChanged 本体规则
//   与第十九步 CommonItem 相同: setShowGp
//   (type6->gp_1, 未知 type 全隐 curState
//   残留), selected=false 先行, 各 gp
//   字段/斑马底/在线色/关注 szys_<color>
//   (color0 空串), 申请 playerGuild 填性别,
//   仇人 textFlow 富文本+timer 取当前时间
//   (format_2 忽略入参怪癖)。selected
//   setter: 选中底显+文案色 0xeee104;
//   取消选中 common 按在线色, concern/
//   black/near/report/other 恒在线色
//   (离线关注/黑名单取消选中变在线色照录),
//   near 取消选中 near_playerSex 写两遍、
//   near_playerGuild 不重置残留选中色
//   (照录)。setColor(t): concern_colorBg=
//   szys_<t> (t=0 拼 szys_0, 与 dataChanged
//   空串不一致照录)。蓝钻 blueImg/
//   blueYearImg 只登记不赋值。
// - FriendViewPageSkin (862x565, EXML 1/JS 0):
//   gHeader>header FriendHederSkin/gp>
//   scroller>gList itemRendererSkinName=
//   FriendCommonItemSkin (运行时 itemRenderer
//   类 FriendCommonItemView, 其 ctor 按 pfID
//   选皮肤)/noListTipsLb 静态「当前未添加
//   玩家成为好友\n快去添加吧」(与语言包
//   「您现在还没有好友\n快去添加吧」不一致
//   照录)/friendNumGrp friendNumLab 静态
//   「好友数量:30/50」onLineFriendLab
//   「在线好友:5」。宿主 app.FriendViewPage
//   ctor list/lastIndex=-1/crrentType=-1
//   (拼写照录), 无 skinName (EXML 内嵌给)。
//   init: MouseScroller.bind(scroller),
//   gList.itemRenderer/dataProvider=list,
//   绑 ITEM_TAP+MOUSE_DOUBLECLICK, 订阅
//   ITEM_ONCHANGE, header.setHeadTxt()。
//   updateData(tab): friendNumGrp 先隐,
//   lastIndex=-1, crrentType=tab, gList.
//   dataProvider 先置空集合, setHead(tab),
//   tab0 数量组显+「好友数量:n/99」+
//   「在线好友:在线数」list=friendsList,
//   tab1 附近, tab2 关注 (数量文案仍
//   「好友数量」), tab3 黑名单, tab4 申请,
//   tab5 仇人; tab 越界 list.source 残留
//   上一页; gList.dataProvider=list+
//   validateNow; 空列表 noListTipsLb 显+
//   六页签文案 (越界 tab 文案残留), 非空隐。
//   onChange: refreshList 旧选中取消,
//   selected=itemIndex, selectedItem.
//   currentState 按 crrentType 映射
//   common/near/concern/black/other/report
//   (越界不赋), selected=true, 发
//   ITEM_SELECTED [itemData]。双击:
//   selectedItem 在才 open CommonFunMenuView
//   (gp.localToGlobal(w,h-100) 后 x+5 y+3,
//   itemData)。onListChange: selected/
//   selectedItem 更新+setColor(color)。
//   setScroller: stopAnimation+scrollV=0。
//   destroy: MouseScroller.unbind+解绑两
//   监听+退订 ITEM_ONCHANGE。
// 真实配置 (check 注入不入仓): 本组无专属
// 配置表; 仇人场景名走 Scenes 表, check
// 注入真实 Scenes 行数与首行场景名核对。
// 未核清: setTitle 在 ViewBgWin5Skin 落点、
// TextInputSkin 内层、ArrayCollection/
// validateNow 内层、MouseScroller 绑定、
// findIsFriend/getNearPlayerListData 内层、
// getSecondByDay/protectDay 实值、
// CautionView 确认回调、OtherPlayerView/
// PrivateDealsWin 已开判定、舞台宽高来源、
// FunMenu 根 width 实测值、qYVI textFlow
// 内层、蓝钻渠道 (只登记不核)。
import { resolveSource } from "./exml.mjs";
import {
  FRIEND_TEXT, FRIEND_COLOR,
  friendLevelText, friendReportText,
  friendReportTimerText,
} from "./friend_skin_data.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null,
    extra = {}) =>
  ({ source, text, visible, ...extra });

export const FRIEND_MISC_TEXT = {
  confirm: "确 定", // language_Common_59
  addTitle: { 1: "添加好友", 3: "添加关注",
    2: "添加黑名单" }, // language_System12/14/15
  addTips: {
    1: "请输入想要添加好友的玩家名字",
    3: "请输入想要关注的玩家名字",
    2: "请输入想要添加黑名单的玩家名字" },
  selectedTips: "请选择玩家",
  cannotTrade: "该区不可交易", // language_Tips163
  menuFriend: [ // language_Friend_Menu_List
    { txt: "私聊", name: "chatBtn" },
    { txt: "查看信息", name: "showInfoBtn" },
    { txt: "私人交易", name: "privateTradeLineBtn" },
    { txt: "删除好友", name: "delFriendBtn" },
    { txt: "邀请组队", name: "inviteTeamBtn" },
    { txt: "申请入队", name: "applyTeamBtn" },
    { txt: "添加关注", name: "addConBtn" },
    { txt: "加黑名单", name: "addBlackBtn" }],
  menuStranger: [ // language_Friend_Menu_List1
    { txt: "私聊", name: "chatBtn" },
    { txt: "查看信息", name: "showInfoBtn" },
    { txt: "私人交易", name: "privateTradeLineBtn" },
    { txt: "添加好友", name: "addFriendBtn" },
    { txt: "邀请组队", name: "inviteTeamBtn" },
    { txt: "申请入队", name: "applyTeamBtn" },
    { txt: "添加关注", name: "addConBtn" },
    { txt: "加黑名单", name: "addBlackBtn" }],
  guildBtns: {
    delVice: { txt: "撤副会长", name: "delViceBtn" },
    setVice: { txt: "设副会长", name: "setViceBtn" },
    kick: { txt: "踢出行会", name: "kickBuildBtn" },
    giveLeader: { txt: "禅让会长",
      name: "GiveLeaderBuildBtn" },
    impeach: { txt: "弹劾", name: "setThBtn" } },
};
export const FRIEND_MISC_COLOR_ROWS =
  ["szys_2", "szys_3", "szys_4"];

// 合成样本 (结构仿好友条目形状, 非真实数据;
// 真实 Scenes 行 check 时注入)。
export const FRIEND_MISC_SAMPLE_DATA = {
  friend: { roleId: 101, nickName: "合成好友甲",
    type: 1, profession: 1, level: 80, turn: 2,
    sex: 0, online: 1, guild: "合成行会",
    color: 0, superLv: 0 },
  concern: { roleId: 201, nickName: "合成关注甲",
    type: 3, profession: 2, level: 70, turn: 0,
    sex: 1, online: 0, guild: "", color: 3,
    superLv: 0 },
  report: { roleId: 501, nickName: "合成仇人甲",
    type: 5, killType: 0, sceneID: 1, time: 0,
    superLv: 0 },
  lists: {
    friends: [
      { roleId: 101, nickName: "合成好友甲",
        type: 1, profession: 1, level: 80,
        turn: 2, sex: 0, online: 1,
        guild: "合成行会", color: 0 },
      { roleId: 102, nickName: "合成好友乙",
        type: 1, profession: 2, level: 75,
        turn: 0, sex: 1, online: 0,
        guild: "", color: 0 }],
    near: [], concern: [], black: [],
    apply: [], report: [] },
};

const headerParts = () => {
  const parts = {};
  const suffixes = [
    ["PlayerName", "Lv", "Job", "Guild"],
    ["PlayerName", "Lv", "Job", "Sex", "Guild"],
    ["PlayerName", "Lv", "Job", "ShowColor"],
    ["PlayerName", "Lv"],
    ["PlayerName", "Lv", "Job", "Sex"],
    ["PlayerName", "Date"]];
  suffixes.forEach((list, e) => {
    parts[`gHeader${e}`] = P();
    for (const suf of list)
      parts[`txt${e}${suf}`] = P(null, "");
  });
  return parts;
};
const qqParts = () => {
  const parts = {};
  const gps = {
    1: [["state_1", "bg_quyu_1"],
      ["state_2", "bg_quyu_2"],
      ["selectedBg", "liebiaoxuanzhong", false],
      ["playerName"], ["playerLevel"],
      ["playerProfession"], ["playerGuild"]],
    2: [["black_state_1", "bg_quyu_1"],
      ["black_state_2", "bg_quyu_2"],
      ["selectedBg2", "liebiaoxuanzhong", false],
      ["black_playerName"], ["black_playerLevel"]],
    3: [["concern_state_1", "bg_quyu_1"],
      ["concern_state_2", "bg_quyu_2"],
      ["selectedBg1", "liebiaoxuanzhong", false],
      ["concern_playerName"], ["concern_playerLevel"],
      ["concern_playerProfession"],
      ["concern_colorBg", "szys_1"]],
    4: [["near_state_1", "bg_quyu_1"],
      ["near_state_2", "bg_quyu_2"],
      ["selectedBg3", "liebiaoxuanzhong", false],
      ["near_playerName"], ["near_playerLevel"],
      ["near_playerProfession"], ["near_playerSex"],
      ["near_playerGuild"]],
    5: [["report_state_1", "bg_quyu_1"],
      ["report_state_2", "bg_quyu_2"],
      ["selectedBg0", "liebiaoxuanzhong", false],
      ["report_playerName"], ["report_timer"]] };
  for (const [gp, list] of Object.entries(gps)) {
    parts[`gp_${gp}`] = P();
    for (const [id, source, visible] of list)
      parts[id] = source
        ? P(source, null, visible ?? null)
        : P(null, "");
  }
  parts.blueImg = P("lz_hh1", null, false);
  parts.blueYearImg = P("lz_nf", null, false);
  return parts;
};

export const FRIEND_MISC_SKINS = {
  FriendAddViewSkin: S(478, 345,
    "app.FriendAddGoodFriendView", 0, 1, {
      dragDropUI: P(),
      playerNameText: P(null, ""),
      typeLb: P(null, ""),
      ConfirmBtn: P(null, null, null,
        { label: "" }),
    }),
  FriendBlackListItemSkin: S(867, 48,
    null, 0, 0, {
      state_1: P("bg_quyu_1"),
      state_2: P("bg_quyu_2"),
      selected: P("friend_json.liebiaoxuanzhong",
        null, false),
      playerName: P(null, ""),
      playerLevel: P(null, ""),
    }),
  FriendColorBtnSkin: S(92, 32,
    "app.FriendColorMenuItem", 1, 0, {
      colorBtn: P("szys_1"),
    }),
  FriendColorMenuViewSkin: S(98, 134,
    "app.FriendColorMenuView", 0, 1, {
      bg: P("9s_bg_2"),
      gList: P(),
    }),
  FriendFunMenuBtnSkin: S(109, 44,
    "app.FriendFunMenuItem", 1, 0, {
      menuBtn: P(null, null, null,
        { label: "设置颜色" }),
    }),
  FriendFunMenuViewSkin: S(0, 0,
    "app.FriendFunMenuView", 0, 5, {
      bg: P("9s_bg_2"),
      gList: P(),
    }),
  FriendHederSkin: S(862, 42,
    "app.FriendHeaderView", 1, 0, headerParts()),
  FriendQQItemSkin: S(858, 48,
    "app.FriendCommonItemView", 0, 1, qqParts()),
  FriendViewPageSkin: S(862, 565,
    "app.FriendViewPage", 1, 0, {
      gHeader: P(), header: P(),
      ...headerParts(),
      gp: P(), scroller: P(), gList: P(),
      noListTipsLb: P(null,
        "当前未添加玩家成为好友\\n快去添加吧"),
      friendNumGrp: P(),
      friendNumLab: P(null, "好友数量:30/50"),
      onLineFriendLab: P(null, "在线好友:5"),
    }),
};

const WANT = {};
for (const [name, meta]
    of Object.entries(FRIEND_MISC_SKINS))
  WANT[name] = Object.keys(meta.parts);

const ROLE_NAME = { 0: "通用", 1: "战士",
  2: "法师", 3: "道士" };
const ROLE_SEX = { 0: "男", 1: "女" };
const STATE_BY_TYPE = { 1: "common", 4: "near",
  3: "concern", 2: "black", 5: "report",
  6: "other" };
const GP_LAYOUT = {
  1: { zebra: ["state_1", "state_2"],
    selectedBg: "selectedBg" },
  2: { zebra: ["black_state_1", "black_state_2"],
    selectedBg: "selectedBg2" },
  3: { zebra: ["concern_state_1",
      "concern_state_2"],
    selectedBg: "selectedBg1" },
  4: { zebra: ["near_state_1", "near_state_2"],
    selectedBg: "selectedBg3" },
  5: { zebra: ["report_state_1",
      "report_state_2"],
    selectedBg: "selectedBg0" },
};
// selected setter 文案色字段 (near 取消选中
// sex 写两遍、guild 不重置照录)
const SELECTED_LABELS = {
  common: ["playerName", "playerLevel",
    "playerProfession", "playerGuild"],
  near: ["near_playerName", "near_playerLevel",
    "near_playerProfession", "near_playerSex",
    "near_playerGuild"],
  concern: ["concern_playerName",
    "concern_playerLevel",
    "concern_playerProfession"],
  black: ["black_playerName", "black_playerLevel"],
  report: ["report_playerName", "report_timer"],
  other: ["playerName", "playerLevel",
    "playerProfession", "playerGuild"],
};

// 项赋值 (与第十九步 CommonItem 同规则):
// 返回 gp/curState/labels/斑马/选中底/颜色底。
export function friendMiscItemAssignment(
    entry, index, { sceneName = null,
    now = 0, selected = false } = {}) {
  const type = entry?.type;
  const gp = type === 6 ? 1 : type;
  const curState = STATE_BY_TYPE[type] ?? null;
  const online = entry?.online === 1;
  const byOnline = [1, 3, 2].includes(type);
  const color = selected ? FRIEND_COLOR.selected
    : byOnline && !online
      ? FRIEND_COLOR.offline : FRIEND_COLOR.online;
  const level = entry ? friendLevelText(entry) : null;
  const profession = ROLE_NAME[entry?.profession]
    ?? null;
  const sex = ROLE_SEX[entry?.sex] ?? null;
  let labels = [], colorBgSource = null;
  let reportTextFlow = null;
  if (gp === 1 && curState) {
    labels = [["playerName", entry.nickName],
      ["playerLevel", level],
      ["playerProfession", profession],
      ["playerGuild", type === 6
        ? sex : entry.guild ?? null]];
  } else if (gp === 2) {
    labels = [["black_playerName", entry.nickName],
      ["black_playerLevel", level]];
  } else if (gp === 3) {
    labels = [["concern_playerName",
        entry.nickName],
      ["concern_playerLevel", level],
      ["concern_playerProfession", profession]];
    colorBgSource = !entry.color
      ? "" : `szys_${entry.color}`;
  } else if (gp === 4) {
    labels = [["near_playerName", entry.nickName],
      ["near_playerLevel", level],
      ["near_playerProfession", profession],
      ["near_playerSex", sex],
      ["near_playerGuild", entry.guild ?? null]];
  } else if (gp === 5) {
    let a = "";
    if (sceneName) {
      if (entry.killType === 0) {
        const who = entry.roleId === 0
          ? "【BOSS】" : "【玩家】";
        a = `你被|C:0xe50000&T:${who}`
          + `${entry.nickName}|在|C:0x0066ff&T:`
          + `【${sceneName}】|击败了！`;
      } else if (entry.killType === 1) {
        a = `你在|C:0x0066ff&T:${sceneName}|`
          + `击败了|C:0x28ee01&T:`
          + `${entry.nickName}|！`;
      }
    }
    reportTextFlow = a;
    labels = [["report_playerName",
        friendReportText(entry, sceneName)],
      ["report_timer", friendReportTimerText(now)]];
  }
  const layout = GP_LAYOUT[gp] ?? null;
  return {
    kind: "friendMiscItem",
    roleId: entry?.roleId ?? null,
    index, type: type ?? null,
    gp: layout ? gp : null, curState,
    selected, online,
    labels: labels.map(([id, text]) =>
      ({ id, text, color })),
    zebra: layout ? {
      oddId: layout.zebra[0],
      evenId: layout.zebra[1],
      oddVisible: index % 2 === 1 } : null,
    selectedBgId: layout?.selectedBg ?? null,
    colorBgSource, reportTextFlow,
    missingScene: gp === 5 && !sceneName,
  };
}

export function friendMiscSkinData({
  skin = "FriendAddViewSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = FRIEND_MISC_SKINS[skin]
    ?? FRIEND_MISC_SKINS.FriendAddViewSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    title: null, configCounts: null,
    // AddView
    type: null, sentNickName: null,
    // ColorMenu / FunMenu
    colorRows: null, iconList: [],
    menuRows: null, itemData: null,
    selectedIndex: null,
    viewX: null, viewY: null,
    viewWidth: null, viewHeight: null,
    bgHeight: null,
    // QQItem
    gp: null, curState: null, itemSelected: false,
    blueRegistered: true,
    // ViewPage
    crrentType: -1, lastIndex: -1,
    selected: null, hasSelectedItem: false,
    listRows: null, listItems: null,
    headerVisible: null,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        label: d.label ?? null,
        name: null,
        enabled: d.enabled ?? null,
        textColor: d.textColor ?? null,
        state: null, textFlow: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const throwAt = (stage) => {
    st.threw = true;
    st.throwStage = stage;
  };
  if (params.configCounts)
    st.configCounts = params.configCounts;

  const setHeadTxt = () => {
    for (let e = 0; e < 6; e++) {
      if (!part(`txt${e}PlayerName`)) {
        throwAt(`setHeadTxt:txt${e}PlayerName`);
        return false;
      }
      setPart(`txt${e}PlayerName`,
        { text: FRIEND_TEXT.header.PlayerName });
      for (const suf of ["Lv", "Job", "Guild",
          "Sex", "ShowColor", "Date"]) {
        if (part(`txt${e}${suf}`))
          setPart(`txt${e}${suf}`,
            { text: FRIEND_TEXT.header[suf] });
      }
    }
    return true;
  };
  const setHead = (tab) => {
    st.headerVisible = tab;
    for (let e = 0; e < 6; e++)
      setPart(`gHeader${e}`, { visible: e === tab });
  };

  // ---- FriendAddGoodFriendView ----
  const addOpen = () => {
    setPart("ConfirmBtn",
      { label: FRIEND_MISC_TEXT.confirm });
    st.type = params.arg?.[0] ?? null;
    const n = FRIEND_MISC_TEXT.addTitle[st.type];
    const s = FRIEND_MISC_TEXT.addTips[st.type];
    setPart("typeLb", { text: s });
    st.title = n;
    mark("dragDropUI");
    pend("setTitleInner");
    eff("bind:ConfirmBtn:click");
  };
  const addClick = () => {
    const text = params.text
      ?? st.parts.playerNameText?.text ?? "";
    if (params.text !== undefined)
      setPart("playerNameText", { text });
    if (text.trim() === "") return;
    st.sentNickName = text;
    if (st.type === 1)
      eff("sendAddFriend:CSFriend_Add_Data"
        + "{id:0,nickName:原文透出}");
    else if (st.type === 3)
      eff("sendAddConcern:"
        + "CSFriend_Add_Concern_Data"
        + "{id:0,nickName:原文透出}");
    else if (st.type === 2)
      eff("sendAddBlackList:"
        + "CSFriend_Add_Concern_Data(误用类)"
        + "{id:0,nickName:原文透出}");
    eff("close:FriendAddGoodFriendView");
  };

  // ---- FriendColorMenuView ----
  const colorMenuOpen = () => {
    const pos = params.arg?.[0] ?? { x: 0, y: 0 };
    const stageW = params.stageWidth ?? 1920;
    pend("stageSizeInner");
    st.viewWidth = meta.width;
    st.viewX = pos.x + 4;
    st.viewY = pos.y;
    if (st.viewX + st.viewWidth > stageW)
      st.viewX = stageW - st.viewWidth;
    st.viewHeight = 96;
    st.bgHeight = 101;
    mark("bg");
    st.viewY = pos.y - st.viewHeight - 5;
  };

  // ---- FunMenu 五宿主 ----
  const funHost = () => (st.host ?? "")
    .replace("app.", "");
  const funOpen = () => {
    const pos = params.arg?.[0] ?? { x: 0, y: 0 };
    const stageW = params.stageWidth ?? 1920;
    pend("stageSizeInner");
    pend("funMenuWidthInner");
    st.viewWidth = params.viewWidth ?? 109;
    const h = funHost();
    const clamp = () => {
      if (st.viewX + st.viewWidth > stageW)
        st.viewX = stageW - st.viewWidth;
    };
    const setRows = () => {
      st.menuRows = st.iconList;
      mark("gList");
    };
    if (h === "BagFunMenuView"
        || h === "ForgeFunMenuView"
        || h === "FriendFunMenuView") {
      st.iconList = params.arg?.[1] ?? [];
      st.viewX = pos.x
        + (h === "BagFunMenuView" ? -12
          : h === "ForgeFunMenuView" ? -4 : 0);
      st.viewY = pos.y;
      clamp();
      const per = h === "BagFunMenuView" ? 48 : 41;
      st.viewHeight = per * st.iconList.length;
      if (h !== "FriendFunMenuView") {
        st.bgHeight = (h === "BagFunMenuView"
          ? 47 : 41) * st.iconList.length + 5;
        mark("bg");
      }
      st.viewY = pos.y - st.viewHeight
        - (h === "ForgeFunMenuView" ? 5 : 0);
      setRows();
      return;
    }
    // Common / Guild
    st.viewX = pos.x;
    st.viewY = pos.y;
    clamp();
    const itemData = params.arg?.[1] ?? null;
    if (itemData == null) return;
    st.itemData = itemData;
    pend("findIsFriendInner");
    const menu = params.isFriend
      ? FRIEND_MISC_TEXT.menuFriend
      : FRIEND_MISC_TEXT.menuStranger;
    if (h === "GuildFunMenuView") {
      pend("guildInfoInner");
      const job = params.myGuildJob ?? 0;
      const post = itemData.post ?? 0;
      const days = params.offlineDays ?? 0;
      const protect = params.protectDay ?? 0;
      const b = FRIEND_MISC_TEXT.guildBtns;
      if (job === 4) {
        st.iconList.push(post === 3
          ? b.delVice : b.setVice, b.kick,
          b.giveLeader);
      } else if (job === 3) {
        if (post === 4 && days >= protect
            && !itemData.online)
          st.iconList.push(b.impeach);
        else st.iconList.push(b.kick);
      } else if (job === 2) {
        if (post === 1 || post === 0)
          st.iconList.push(b.kick);
        else if (post === 4 && days >= protect)
          st.iconList.push(b.impeach);
      }
      st.iconList = st.iconList.concat(menu);
    } else {
      st.iconList = menu;
    }
    st.viewHeight = 48 * st.iconList.length;
    st.bgHeight = 47 * st.iconList.length + 5;
    mark("bg");
    st.viewY = pos.y - st.viewHeight - 5;
    setRows();
  };
  const funChange = () => {
    const h = funHost();
    const idx = params.selectedIndex
      ?? st.selectedIndex ?? 0;
    st.selectedIndex = idx;
    const row = (st.menuRows ?? st.iconList)[idx];
    if (!row) {
      throwAt("onChange:getChildAt.menuBtn");
      return;
    }
    const name = row.name;
    if (h === "FriendFunMenuView") {
      eff(`event:MENU_ONCLICK[${name}](无监听)`);
      return;
    }
    if (h === "BagFunMenuView") {
      eff(`event:BAG_MENU_ONCLICK[${name}]`);
      return;
    }
    if (h === "ForgeFunMenuView") {
      eff(`event:FORGE_MENU_ONCLICK[${name}]`);
      return;
    }
    // Common / Guild 分发
    const d = st.itemData;
    const needData = () => {
      if (d == null) {
        throwAt(`onChange:${name}.itemData`);
        return false;
      }
      return true;
    };
    const caution = (text, send) => {
      eff(`caution:${text}`);
      pend("cautionConfirmInner");
      if (params.cautionConfirm) eff(send);
    };
    switch (name) {
      case "chatBtn":
        if (needData())
          eff("event:ChatEvent.PLAY_NAME_SLECT"
            + "{indexText:nickName透出}");
        break;
      case "showInfoBtn":
        if (params.otherPlayerViewOpen) {
          eff("return:OtherPlayerView已开");
        } else if (needData()) {
          eff("sendQueryOthersEquips:roleId透出");
        }
        break;
      case "addFriendBtn":
        if (needData())
          eff("sendAddFriend:CSFriend_Add_Data"
            + "{id:roleId,nickName:\"\"}");
        break;
      case "delFriendBtn":
        if (needData())
          caution("是否删除好友:|C:0x3073D2&T:"
            + "nickName透出",
            "sendDeleteFirends:{id:roleId,"
            + "nickName:\"\",type:1}");
        break;
      case "inviteTeamBtn":
        if (d == null) return;
        caution("您确定邀请 nickName透出"
          + " 加入队伍吗？",
          "onSendInviteJoinTeam:roleId透出");
        break;
      case "applyTeamBtn":
        if (d == null) return;
        caution("您确定申请加入 nickName透出"
          + " 的队伍吗？",
          "onSendApplyJoinTeam:roleId透出");
        break;
      case "addConBtn":
        if (needData())
          eff("sendAddConcern:"
            + "CSFriend_Add_Concern_Data"
            + "{id:roleId,nickName:\"\"}");
        break;
      case "addBlackBtn":
        if (needData())
          eff("sendAddBlackList:"
            + "CSFriend_Add_Concern_Data(误用类)"
            + "{id:roleId,nickName:\"\"}");
        break;
      case "kickBuildBtn":
        if (needData())
          caution("是否确定删除此玩家？",
            "sendDelMember:roleId透出");
        break;
      case "GiveLeaderBuildBtn":
        if (needData())
          caution("是否确定将会长禅让给玩家？",
            "sendLeaderChange:roleId透出");
        break;
      case "setViceBtn":
        if (needData())
          caution("是否确定将此玩家设置为副会长？",
            "sendSetChangeGuildPos:roleId,3透出");
        break;
      case "delViceBtn":
        if (needData())
          caution("是否确定撤销此玩家副会长职务？",
            "sendSetChangeGuildPos:roleId,0透出");
        break;
      case "setThBtn":
        if (needData())
          caution("弹劾需要消耗|C:0xf1ed02&T:"
            + `${params.impeachCost ?? "impeachcost"}`
            + "元宝|，请确认是否对nickName透出"
            + "进行弹劾？",
            "sendImpeachmentLeader:roleId透出");
        break;
      case "privateTradeLineBtn":
        if (params.sameSpecialServer) {
          eff(`tip:${FRIEND_MISC_TEXT.cannotTrade}`);
        } else if (needData()) {
          eff(params.privateDealsOpen
            ? "return:PrivateDealsWin已开"
            : "open:PrivateDealsWin"
              + "{sendName:nickName透出}");
        }
        break;
      default:
        break;
    }
  };

  // ---- FriendCommonItemView (QQ 皮肤本体) ----
  const qqDataChanged = () => {
    const entry = params.arg
      ?? FRIEND_MISC_SAMPLE_DATA.friend;
    const index = params.itemIndex ?? 0;
    pend("qqBlueChannelRegistered");
    if (!params.pfIDQQ)
      pend("pfIDNonQQSkinNotSelected");
    const a = friendMiscItemAssignment(
      entry, index, {
        sceneName: params.sceneName ?? null,
        now: params.now ?? 0 });
    st.itemData = entry;
    st.gp = a.gp;
    st.curState = a.curState;
    st.itemSelected = false;
    for (let i = 1; i < 6; i++)
      setPart(`gp_${i}`, { visible: i === a.gp });
    if (a.zebra) {
      setPart(a.zebra.oddId,
        { visible: a.zebra.oddVisible });
      setPart(a.zebra.evenId,
        { visible: !a.zebra.oddVisible });
    }
    if (a.selectedBgId)
      setPart(a.selectedBgId, { visible: false });
    for (const { id, text, color } of a.labels)
      setPart(id, { text, textColor: color });
    if (a.colorBgSource != null)
      setPart("concern_colorBg",
        { source: a.colorBgSource });
    if (a.reportTextFlow != null)
      setPart("report_playerName",
        { textFlow: a.reportTextFlow });
    // blueImg/blueYearImg 只登记不赋值
  };
  const qqSetSelected = (value) => {
    st.itemSelected = value;
    const labels = SELECTED_LABELS[st.curState];
    if (!labels) return;
    const layout = GP_LAYOUT[st.gp];
    if (layout)
      setPart(layout.selectedBg, { visible: value });
    let color;
    if (value) color = FRIEND_COLOR.selected;
    else if (st.curState === "common")
      // 旧 0==online: undefined 落在线色
      color = st.itemData?.online == 0 // eslint-disable-line eqeqeq
        ? FRIEND_COLOR.offline
        : FRIEND_COLOR.online;
    else color = FRIEND_COLOR.online;
    for (const id of labels) {
      // near 取消选中 guild 不重置照录
      if (!value && st.curState === "near"
          && id === "near_playerGuild") continue;
      setPart(id, { textColor: color });
    }
  };

  // ---- FriendViewPage ----
  const pageUpdateData = () => {
    const tab = params.arg?.[0] ?? 0;
    const lists = params.lists
      ?? FRIEND_MISC_SAMPLE_DATA.lists;
    pend("nearListInner");
    setPart("friendNumGrp", { visible: false });
    st.lastIndex = -1;
    st.crrentType = tab;
    mark("gList");
    setHead(tab);
    const byTab = [lists.friends, lists.near,
      lists.concern, lists.black, lists.apply,
      lists.report];
    if (tab === 0 || tab === 2) {
      const rows = byTab[tab] ?? [];
      const online = rows.filter(
        (e) => e.online === 1).length;
      setPart("friendNumGrp", { visible: true });
      setPart("friendNumLab", { text:
        `${FRIEND_TEXT.friendNum}:`
        + `${rows.length}/99` });
      setPart("onLineFriendLab", { text:
        `${FRIEND_TEXT.onlineNum}:${online}` });
    }
    if (tab >= 0 && tab < 6) {
      st.listRows = byTab[tab] ?? [];
      const typeByTab = [1, 4, 3, 2, 6, 5];
      st.listItems = st.listRows.map((entry, i) =>
        friendMiscItemAssignment(
          { type: typeByTab[tab], ...entry }, i, {
            sceneName: params.sceneName ?? null,
            now: params.now ?? 0 }));
    }
    // tab 越界 listRows/listItems 残留
    const len = st.listRows?.length ?? 0;
    if (len < 1) {
      setPart("noListTipsLb", { visible: true });
      if (tab >= 0 && tab < 6)
        setPart("noListTipsLb",
          { text: FRIEND_TEXT.emptyTips[tab] });
    } else {
      setPart("noListTipsLb", { visible: false });
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (skin === "FriendAddViewSkin") {
    if (event === "initUI") {
      st.branch = "FriendAddGoodFriendView.initUI";
    } else if (event === "open") {
      st.branch = "FriendAddGoodFriendView.open";
      addOpen();
    } else if (event === "click") {
      st.branch = "FriendAddGoodFriendView.onClick";
      addClick();
    } else if (event === "close") {
      st.branch = "FriendAddGoodFriendView.close";
      eff("dragDropUI.destroy+置null");
      eff("unbind:ConfirmBtn:click");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendBlackListItemSkin") {
    st.branch = "deadSkinNoHost";
    pend("noHostDeadSkin");
  } else if (skin === "FriendColorBtnSkin") {
    if (event === "dataChanged") {
      st.branch = "FriendColorMenuItem.dataChanged";
      setPart("colorBtn", { source: params.arg });
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendColorMenuViewSkin") {
    if (event === "initUI") {
      st.branch = "FriendColorMenuView.initUI";
      st.colorRows = [...FRIEND_MISC_COLOR_ROWS];
      mark("gList");
      eff("gList.itemRenderer=FriendColorMenuItem");
      eff("bind:gList:ITEM_TAP");
    } else if (event === "open") {
      st.branch = "FriendColorMenuView.open";
      colorMenuOpen();
    } else if (event === "onChange") {
      st.branch = "FriendColorMenuView.onChange";
      const idx = params.selectedIndex ?? 0;
      st.selectedIndex = idx;
      eff(`event:COLOR_SET[${idx + 2}]`);
    } else if (event === "close") {
      st.branch = "FriendColorMenuView.close";
      eff("unbind:gList:ITEM_TAP");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendFunMenuBtnSkin") {
    if (event === "dataChanged") {
      st.branch = "FriendFunMenuItem.dataChanged";
      const d = params.arg;
      if (d == null) {
        throwAt("dataChanged:data.name");
      } else {
        setPart("menuBtn",
          { name: d.name, label: d.txt });
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendFunMenuViewSkin") {
    const h = funHost();
    if (event === "initUI") {
      st.branch = `${h}.initUI`;
      mark("gList");
      eff("gList.itemRenderer=FriendFunMenuItem");
      eff("bind:gList:ITEM_TAP");
    } else if (event === "open") {
      st.branch = `${h}.open`;
      funOpen();
    } else if (event === "onChange") {
      st.branch = `${h}.onChange`;
      funChange();
    } else if (event === "close") {
      st.branch = `${h}.close`;
      if (h === "FriendFunMenuView") {
        pend("noCloseOverride");
      } else if (h === "GuildFunMenuView") {
        eff("unbind:gList:ITEM_TAP(不调super)");
        st.iconList = [];
        st.menuRows = null;
        st.itemData = null;
      } else {
        eff("unbind:gList:ITEM_TAP");
        if (h === "BagFunMenuView"
            || h === "ForgeFunMenuView")
          eff("gList=null,bg=null");
      }
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendHederSkin") {
    if (event === "initUI") {
      st.branch = "FriendHeaderView.initUI";
    } else if (event === "setHeadTxt") {
      st.branch = "FriendHeaderView.setHeadTxt";
      setHeadTxt();
    } else if (event === "setHead") {
      st.branch = "FriendViewPage.setHead";
      setHead(params.arg?.[0] ?? 0);
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendQQItemSkin") {
    if (event === "dataChanged") {
      st.branch = "FriendCommonItemView.dataChanged";
      qqDataChanged();
    } else if (event === "setSelected") {
      st.branch = "FriendCommonItemView.selected";
      qqSetSelected(!!params.arg);
    } else if (event === "setColor") {
      st.branch = "FriendCommonItemView.setColor";
      setPart("concern_colorBg",
        { source: `szys_${params.arg}` });
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else if (skin === "FriendViewPageSkin") {
    if (event === "init") {
      st.branch = "FriendViewPage.init";
      eff("MouseScroller.bind:scroller");
      pend("mouseScrollerInner");
      mark("scroller");
      mark("gList");
      eff("gList.itemRenderer"
        + "=FriendCommonItemView");
      eff("bind:gList:ITEM_TAP+DOUBLECLICK");
      eff("subscribe:ITEM_ONCHANGE");
      mark("header");
      setHeadTxt();
    } else if (event === "updateData") {
      st.branch = "FriendViewPage.updateData";
      pageUpdateData();
    } else if (event === "onChange") {
      st.branch = "FriendViewPage.onChange";
      const idx = params.itemIndex ?? 0;
      eff("refreshList:旧选中selected=false");
      st.selected = idx;
      st.hasSelectedItem = true;
      const states = ["common", "near",
        "concern", "black", "other", "report"];
      st.curState = states[st.crrentType] ?? null;
      eff(`selectedItem.currentState=${st.curState}`
        + "+selected=true");
      eff("event:ITEM_SELECTED[itemData透出]");
    } else if (event === "onTouchDouble") {
      st.branch = "FriendViewPage.onTouchDouble";
      if (st.hasSelectedItem)
        eff("open:CommonFunMenuView"
          + "(gp右下-100后+5/+3,itemData透出)");
    } else if (event === "onListChange") {
      st.branch = "FriendViewPage.onListChange";
      st.selected = params.itemIndex ?? null;
      st.hasSelectedItem = true;
      eff(`selectedItem.setColor(${params.color})`);
    } else if (event === "setScroller") {
      st.branch = "FriendViewPage.setScroller";
      eff("scroller.stopAnimation+scrollV=0");
    } else if (event === "destroy") {
      st.branch = "FriendViewPage.destroy";
      eff("MouseScroller.unbind:scroller");
      eff("unbind:gList:ITEM_TAP+DOUBLECLICK");
      eff("unsubscribe:ITEM_ONCHANGE");
    } else {
      pend("unknownHostEvent");
      st.branch = "unknownHostEvent";
    }
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  return st;
}

export function friendMiscListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List" && info.tag !== "TabBar")
      return null;
    if (id !== "gList") return null;
    if (data?.skinName === "FriendColorMenuViewSkin")
      return (data.colorRows ?? []).map((d) => ({
        data: { kind: "colorRow", source: d },
        skinName: "FriendColorBtnSkin" }));
    if (data?.skinName === "FriendFunMenuViewSkin")
      return (data.menuRows ?? []).map((d) => ({
        data: { kind: "menuRow", ...d },
        skinName: "FriendFunMenuBtnSkin" }));
    if (data?.skinName === "FriendViewPageSkin")
      return (data.listItems ?? []).map((d) => ({
        data: d, skinName: "FriendCommonItemSkin" }));
    return null;
  };
}

export function friendMiscSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyFriendMiscSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    title: data.title ?? null,
    listCount: data.listItems?.length
      ?? data.menuRows?.length
      ?? data.colorRows?.length ?? 0,
    configCounts: data.configCounts ?? null,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  const setImage = (item, source) => {
    if (!item || source == null) return;
    const resolved = resIndex
      ? resolveSource(resIndex, source) : null;
    item.image = { source, resolved,
      missing: resIndex
        ? source !== "" && !resolved : null,
      sourceEmpty: source === "" };
    item.source = source;
  };
  const stamp = (item, p) => {
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      label: p.label ?? null, name: p.name ?? null,
      enabled: p.enabled ?? null,
      textColor: p.textColor ?? null,
      branch: data.branch, host: data.host,
      title: data.title ?? null };
  };
  const applyPart = (item, p) => {
    if (!item || !p) return;
    if (p.source != null && item.tag === "Image")
      setImage(item, p.source);
    if (p.text != null
        && (item.tag === "Label"
          || item.tag === "BitmapLabel"
          || item.tag === "EditableText"
          || item.tag === "TextInput"))
      item.text = `${p.text}`;
    if (p.textColor != null)
      item.textColor = p.textColor;
    if (p.label != null && item.button)
      item.button.label = p.label;
    if (p.visible != null) item.visible = p.visible;
    stamp(item, p);
  };
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`)))
    ?? null;

  for (const [id, p] of Object.entries(data.parts))
    applyPart(byId(id), p);

  // 展开项: 颜色行/菜单行/好友页列表项
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "colorRow") {
      const node = childOf(r, "colorBtn");
      if (node) applyPart(node, {
        source: d.source, text: null,
        visible: true, label: null, name: null,
        enabled: null, textColor: null,
        state: null, textFlow: null });
      continue;
    }
    if (d.kind === "menuRow") {
      const node = childOf(r, "menuBtn");
      if (node) {
        if (node.button) node.button.label = d.txt;
        node.runtimeData = {
          ...(node.runtimeData ?? {}),
          label: d.txt, name: d.name,
          branch: data.branch, host: data.host };
      }
      continue;
    }
    if (d.kind !== "friendMiscItem") continue;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      roleId: d.roleId, type: d.type, gp: d.gp,
      curState: d.curState, selected: d.selected,
      online: d.online };
    for (let i = 1; i < 6; i++) {
      const node = childOf(r, `gp_${i}`);
      if (node) node.visible = i === d.gp;
    }
    if (d.zebra) {
      const odd = childOf(r, d.zebra.oddId);
      const even = childOf(r, d.zebra.evenId);
      if (odd) odd.visible = d.zebra.oddVisible;
      if (even) even.visible = !d.zebra.oddVisible;
    }
    if (d.selectedBgId) {
      const node = childOf(r, d.selectedBgId);
      if (node) node.visible = d.selected;
    }
    if (d.colorBgSource != null)
      setImage(childOf(r, "concern_colorBg"),
        d.colorBgSource);
    for (const { id, text, color } of d.labels) {
      const node = childOf(r, id);
      if (!node) {
        stats.hostMissing.push(`item/${id}`);
        continue;
      }
      if (text != null) node.text = `${text}`;
      node.textColor = color;
      node.runtimeData = {
        ...(node.runtimeData ?? {}),
        text, textColor: color,
        branch: data.branch, host: data.host };
    }
  }

  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath)) return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
