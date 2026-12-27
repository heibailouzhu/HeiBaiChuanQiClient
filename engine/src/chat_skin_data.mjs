// 聊天面板 1:1 界面数据赋值层 (2026-12-28,
// 1:1 界面重写第三十七步, 系统面板): 把
// ChatStore (9/1 分频道+综合流) 按旧 view
// 赋值规则喂给两套皮肤绘制清单——
// ChatWinView (皮肤 ChatWinSkin, 独立聊天
// 窗, 七页签) 为 view="win" 缺省视图,
// ChatView (皮肤 ChatSkin, 主界面左下聊天
// 栏, 只综合流) 为 view="main"; 消息行
// chatList (win 用 chatListWinItemSkin /
// main 用 chatListItemSkin, 渲染器同为
// chatListItem)、页签 tabBar
// (TradeLineTabSkin, 渲染器 TradeLineTab
// View)、频道菜单 gList (win 用 ChatBtn
// BigMenuSkin/ChatWinMenuItem, main 用
// ChatBtnMenuSkin/ChatMenuItem)、main
// 频道下拉 chanSelect (ChatSelectArrItem,
// 渲染器 MainSelectRender) 本层
// listItemsFor 展开。
// 规则核旧 main.min.js 原文件 ChatWinView
// (initUI/open/initData/bindChannel/
// selectIndexChange/updateList/getChatMenuId/
// getChannelId/onShowChatMenu/showChatMenu/
// onTouchDouble/sendMsg/keyDown/stageBegin/
// onClickFace) / ChatView (open/updateList/
// chanArr/_pkClickFunction/onShowChatMenu/
// showChatMenu/sendFunction/keyDown/
// stageBegin/onClickFace/textFocusOn) /
// chatListItem.dataChanged / ChatMessage /
// ChatModel (各频道上限 200, system 无上限)
// / ChatMgr.insertChatMsg / ChatMenuView·
// ChatWinMenuView.createChildren /
// TradeLineTabView·ChatWinMenuItem·
// ChatMenuItem·ChatChanSelectRender
// .dataChanged / ChannelID 枚举 (0私聊
// 1附近 2行会 3队伍 4世界 5系统提示
// 6系统 7活动 8个人) / ClwSVR 颜色常量 /
// CrmPU 语言串:
// - win 页签 language_Chat_WinTabar_List
//   全部/世界/行会/组队/私聊/个人/系统
//   (无附近页签照录), updateList 按
//   cruIndex 取 ChatModel 数组: 0全部
//   getAllChatData /1世界 /2行会 /3队伍
//   /4私聊 /5个人 getPersonalData /6系统
//   getSystemData (频道5系统提示), 并设
//   currentState all/world/guild/team/
//   private/personal/personal (6 与 5 同
//   personal 照录; ChatWinSkin 无 states,
//   本层 runtimeData 透出)。selectIndex
//   Change 切页签时 getChatMenuId 把发送
//   频道同步为 1->0世界/2->2行会/3->3
//   组队/4->4私聊, 0/5/6 返回 -1 不动
//   发送频道; open 时 tabBar.selectedIndex
//   =0 并广播 MENUITEM_SLECT indexItem0
//   (发送频道复位世界)。本层 channelIndex
//   缺省按此推导 (tab 0/5/6 取 0), 显式
//   注入可覆盖 (旧手动改菜单后切 0/5/6
//   页保留原发送频道)。
// - main ChatView 无页签: updateList 只
//   case0 取 getAllMsgData 综合流 (与 win
//   全部同源不同数组), channelID 初值 1
//   附近; chanArr 五项 img m_chat_t_
//   shijie/fujin/hanghui/zudui/siliao
//   index0-4 喂 chanSelect 下拉, nearBy
//   按钮 ImageDisplay.source 随选中换图
//   (open 不赋, 皮肤 Btn2Skin 默认图;
//   本层 channelIndex 缺省 1 并赋图,
//   与旧 open 后未点选时图标未换的差异
//   显形: nearByAssigned 标记)。
// - 发送频道菜单五项 (index->ChannelID):
//   0世界/1附近/2行会/3队伍/4私聊
//   (getChannelId, 5个人无菜单项死映射);
//   win btnChannel.label=language_Chat_
//   Menu_List[index] (世 界/附 近/行 会/
//   组 队/私 聊, 皮肤默认「附 近」与
//   open 复位世界不一致照录, 本层赋
//   世界), main nearBy 图同上五图。
//   选私聊 (index4) 时 showPlayerListBtn
//   显 (文案 privateName 注入, 缺省
//   language_Chat_Set_Text「（点击设置）」)
//   且 chatInput 右移: win x=按钮x+按钮宽
//   (皮肤 x285 宽未知, 本层 runtimeData
//   透出公式不改矩形), main x=按钮宽+85
//   且 width=width-x+70 (连点私聊宽度
//   逐次缩水照录, 本层只透出公式);
//   非私聊 win chatInput.x=282, main
//   _pkClickFunction 宽480/x76 而
//   onShowChatMenu 宽507/x76 两处不一致
//   照录 (本层取下拉路径 480)。
// - 输入框 chatInput.text/prompt=
//   language_Chat_ShowInput_Tips「点击
//   输入聊天内容」 (win initData 只赋
//   text, main open text+prompt 都赋;
//   inputText 注入可覆盖 text), maxChars
//   皮肤写死 win120/main40 (发送校验
//   win>120 拦截, main sendFunction>40
//   只提示不拦截照录, 交互层不复刻)。
//   main bgInput 焦点显隐 (open 隐),
//   win 无此节点。发送/表情按钮皮肤
//   写死 (win btnSend「发  送」/faceBtn,
//   main sendBtn/faceBtn) 不赋值。
// - 表情 faceGrpup 默认隐, stageBegin 点
//   faceBtn 翻转; faceImgGrpup 子项
//   face_0..42 open 时 visible=true、
//   source=chat_bqb_{i+1} (共 43 个,
//   皮肤 face_43..48 恒隐无 source 照录;
//   win 另有 phoneFaceGrpup 手机版旧
//   代码从不赋值恒隐)。点表情直接以
//   "E:}{;chat_bqb_N" 整条发送 (交互层)。
// - win 三勾选 cbNear/cbGuild/cbPrivate
//   selected=!ChatView.isClose{...}Channel
//   (initData/chatChannelChange), 本层
//   closeNear/closeGuild/closePrivate
//   注入缺省全开; 旧 insertChatMsg 在
//   入流时按关闭态过滤附近/行会/私聊
//   (含综合流), ChatStore 不记关闭态、
//   本层只赋勾选不回溯过滤 (差异显形
//   closeFilterUnknown 计数)。lbNear/
//   lbGuild/lbPrivate 文案皮肤写死。
//   chatMenuView/faceGrpup 默认隐
//   (menuOpen/faceOpen 注入)。
// - 消息行 chatListItem.dataChanged:
//   先复位 systemGrp/qqGrp/bgColor/logo
//   隐、txtGrp.x=0、chatLab.x=0、
//   icoImage.x=0。message 含 "E:}{;"
//   (任意位置) 为表情行: 正文清空、
//   chatLab 隐摘除、bqGroup 显挂入,
//   bqLab=频道前缀富文本, icoImage.
//   source=message.substr(5) (假定前缀
//   在串首, 中段出现时截错照录);
//   否则 chatLab 显、bqGroup 隐摘除。
//   频道分支拼富文本 i (色为 ClwSVR
//   十进制常量): 系统提示5 systemGrp 显
//   (chatChannelName 文案皮肤「[系统]」
//   不赋值)、txtGrp.x=systemGrp.width+14
//   (win 皮肤宽66->80, main 宽54->68)、
//   白 15064527 无发送者、bgColor 显
//   fillColor 红 15937822; 私聊0 蓝
//   16777215 (实为白照录), isMe 时
//   「senderName  正文」(双空格, sender
//   为「/对方名」), 否则「senderName
//   [Lv{level}]=>正文」, bgColor 显
//   6357187; 世界4 黄 15655172「sender
//   ：正文」(sender 空省冒号), bgColor
//   显 197; 附近1 黑 16777215 (实为白)
//   同式无 bg; 行会2 绿 2682369 同式
//   无 bg; 队伍3 棕 16777215 (实为白)
//   同式 bgColor 显 15035136; 个人8
//   绿 2682369 无发送者无 bg; 系统6/
//   活动7/未知频道无分支 i="" 整行
//   空白照录 (unknownChannel 计数)。
//   正文内 |C:..&T:..| 等富文本段经
//   generateTextFlow1 解析 (taskRich
//   Segments 同规则), 物品链接 |E:..
//   段 event 透出。chaoWan>0 且非 QQ
//   平台 logo 显、chatLab/icoImage
//   x=15 (ChatMessage 构造 chaoWan 恒
//   0, 本层 entry.chaoWan 注入才显);
//   QQ 平台 (pfQQ 注入缺省假) qqGrp
//   蓝钻图按 chaoWan 位段赋值、txtGrp
//   x 偏移 46/62 照录透出。
// 副作用不复刻 (交互层): 发送 9/1 与
// 私聊本地回显、双击行切私聊、点物品
// 链接查 9/6、勾选开关频道、菜单/表情
// 开合与点表情发送、滚动条同步、选人
// 列表 ChatShowFriendOrNearListView、
// 旧第三方聊天上报 (永不复刻)。覆盖层
// 只读赋值不发包。
// 未赋值计数: phoneFaceGrpup 手机表情
// 组、chatMenuView 菜单开合动画、滚动
// 条 thumb 位置、nearBy 皮肤默认图
// (main 未点选时)、chatInput 右移后
// 实际矩形 (按钮宽运行时测量)。
// 本层纯逻辑: 资源不入仓, 缺数据计数。
import { resolveSource } from "./exml.mjs";
import { taskRichSegments }
  from "./task_skin_data.mjs";

export const CHAT_WIN_TABS = [
  { name: "全部", channel: null, state: "all" },
  { name: "世界", channel: 4, state: "world" },
  { name: "行会", channel: 2, state: "guild" },
  { name: "组队", channel: 3, state: "team" },
  { name: "私聊", channel: 0, state: "private" },
  { name: "个人", channel: 8, state: "personal" },
  { name: "系统", channel: 5, state: "personal" },
];
// 发送菜单 index -> ChannelID/文案/图
export const CHAT_MENU = [
  { index: 0, channel: 4, label: "世 界",
    img: "m_chat_t_shijie" },
  { index: 1, channel: 1, label: "附 近",
    img: "m_chat_t_fujin" },
  { index: 2, channel: 2, label: "行 会",
    img: "m_chat_t_hanghui" },
  { index: 3, channel: 3, label: "组 队",
    img: "m_chat_t_zudui" },
  { index: 4, channel: 0, label: "私 聊",
    img: "m_chat_t_siliao" },
];
// main chanSelect 下拉图 (ChatMenuView
// gList 图与 chanArr 图是两套照录)
export const CHAT_MENU_IMGS = [
  "chat_t_2_1", "chat_t_6_1", "chat_t_3_1",
  "chat_t_4_1", "chat_t_5_1",
];
const INPUT_TIPS = "点击输入聊天内容";
const SET_TEXT = "（点击设置）";
// ClwSVR 颜色 (十进制照录)
const COLOR = {
  white: 15064527, blue: 16777215,
  yellow: 15655172, black: 16777215,
  green: 2682369, brown: 16777215,
  red: 15937822,
};
const BG_FILL = { 5: COLOR.red, 0: 6357187,
  4: 197, 3: 15035136 };

// 单条消息行赋值 (chatListItem.dataChanged)
export function chatRowFor(entry, {
  pfQQ = false, systemGrpWidth = 66,
} = {}) {
  const channel = entry.channel
    ?? entry.showChannelID ?? null;
  const sender = entry.senderName ?? "";
  const message = String(entry.message ?? "");
  const isFace = message.includes("E:}{;");
  const body = isFace ? "" : message;
  const named = sender === "" ? "" : `${sender}：`;
  let raw = null, systemVisible = false;
  let txtGrpX = 0;
  switch (channel) {
    case 5:
      systemVisible = true;
      txtGrpX = systemGrpWidth + 14;
      raw = `|C:${COLOR.white}&T:${body}`;
      break;
    case 0:
      raw = `|C:${COLOR.blue}&T:${entry.isMe
        ? `${sender}  ${body}`
        : `${sender}[Lv${entry.level ?? ""}]=>${body}`}`;
      break;
    case 4:
      raw = `|C:${COLOR.yellow}&T:${named}${body}`;
      break;
    case 1:
      raw = `|C:${COLOR.black}&T:${named}${body}`;
      break;
    case 2:
      raw = `|C:${COLOR.green}&T:${named}${body}`;
      break;
    case 3:
      raw = `|C:${COLOR.brown}&T:${named}${body}`;
      break;
    case 8:
      raw = `|C:${COLOR.green}&T:${body}`;
      break;
    default:
      raw = ""; // 系统6/活动7/未知: 空白行
  }
  const chaoWan = entry.chaoWan ?? 0;
  const logoVisible = chaoWan > 0 && !pfQQ;
  // QQ 蓝钻 (pfQQ 时): chaoWan 高16位拆
  // s=类型/a=年费, 低16位 r=等级
  let qq = null;
  if (pfQQ) {
    const n = chaoWan >> 16, s = n >> 8;
    const a = 255 & n, r = 65535 & chaoWan;
    qq = {
      visible: !!(s && r > 0),
      blueSource: s && r > 0
        ? (s === 1 ? `name_lz_pt${r + 1}`
          : `name_lz_hh${r + 1}`) : "",
      blueYearVisible: a === 1,
      // 系统提示 qqGrp.x=62/0, 其余 1 且
      // txtGrp.x=46/0 (visible 真时)
      qqGrpX: channel === 5
        ? (s && r > 0 ? 62 : 0) : 1,
    };
    if (channel !== 5 && qq.visible) txtGrpX = 46;
  }
  const rich = taskRichSegments(raw);
  return {
    kind: "chatItem",
    seq: entry.seq ?? null, channel,
    senderName: sender, level: entry.level ?? null,
    isMe: !!entry.isMe, isGoods: entry.isGoods ?? 0,
    unknownChannel: raw === "",
    isFace,
    faceSource: isFace ? message.substr(5) : null,
    raw, text: rich.text, segments: rich.segments,
    systemVisible, txtGrpX,
    bgVisible: channel in BG_FILL,
    bgFill: BG_FILL[channel] ?? null,
    logoVisible,
    chatLabX: logoVisible ? 15 : 0,
    icoX: logoVisible ? 15 : 0,
    qq,
  };
}

// store: ChatStore 形 (all/channel(id));
// view "win"(ChatWinView 七页签) /
// "main"(ChatView 综合流); tabIndex win
// 页签 0-6; channelIndex 发送菜单 0-4
// (缺省 win 按 getChatMenuId 推导、
// main 初值 1); privateName 私聊对象名;
// inputText 输入框文案; closeNear/Guild/
// Private 频道关闭态; faceOpen/menuOpen
// 表情/菜单开合; pfQQ QQ 平台标记
export function chatSkinData({
  store = null, view = "win", tabIndex = 0,
  channelIndex = null, privateName = null,
  inputText = null, closeNear = false,
  closeGuild = false, closePrivate = false,
  faceOpen = false, menuOpen = false,
  pfQQ = false,
} = {}) {
  const isWin = view !== "main";
  const tab = isWin && tabIndex >= 0
    && tabIndex <= 6 ? tabIndex : 0;
  // getChatMenuId: 1->0/2->2/3->3/4->4,
  // 0/5/6 不动 (open 复位 0)
  const derived = { 1: 0, 2: 2, 3: 3, 4: 4 }[tab];
  const chan = channelIndex != null
    && channelIndex >= 0 && channelIndex <= 4
    ? channelIndex
    : isWin ? (derived ?? 0) : 1;
  const menu = CHAT_MENU[chan];
  const isPrivate = chan === 4;
  const tabDef = CHAT_WIN_TABS[tab];
  const source = !store ? []
    : !isWin || tabDef.channel == null
      ? (store.all ?? [])
      : (store.channel?.(tabDef.channel) ?? []);
  const rows = source.map((e) => chatRowFor(e, {
    pfQQ, systemGrpWidth: isWin ? 66 : 54,
  }));
  return {
    loaded: !!store, view: isWin ? "win" : "main",
    tabIndex: tab, tabName: tabDef.name,
    currentState: isWin ? tabDef.state : null,
    tabs: isWin ? CHAT_WIN_TABS.map(
      (t) => ({ kind: "chatTab", name: t.name }))
      : [],
    channelIndex: chan, sendChannel: menu.channel,
    channelLabel: menu.label, channelImg: menu.img,
    nearByAssigned: !isWin,
    menuItems: isWin
      ? CHAT_MENU.map((m) => ({
          kind: "chatMenuItem", label: m.label }))
      : CHAT_MENU_IMGS.map((img) => ({
          kind: "chatMenuItem", img })),
    chanItems: isWin ? [] : CHAT_MENU.map((m) => ({
      kind: "chatChanItem", img: m.img,
      index: m.index })),
    rows,
    unknownChannel: rows.filter(
      (r) => r.unknownChannel).length,
    faceItems: Array.from({ length: 43 },
      (_, i) => ({ name: `face_${i}`,
        source: `chat_bqb_${i + 1}` })),
    faceOpen: !!faceOpen, menuOpen: !!menuOpen,
    privateVisible: isPrivate,
    privateName: privateName ?? SET_TEXT,
    inputText: inputText ?? INPUT_TIPS,
    inputPrompt: INPUT_TIPS,
    // chatInput 右移公式 (按钮宽运行时量)
    inputShift: isPrivate
      ? (isWin ? "showPlayerListBtn.x+width"
        : "showPlayerListBtn.width+85")
      : null,
    inputX: isPrivate ? null : (isWin ? 282 : 76),
    inputWidth: isWin ? null
      : isPrivate ? null : 480,
    bgInputVisible: false,
    checks: isWin ? {
      cbNear: !closeNear, cbGuild: !closeGuild,
      cbPrivate: !closePrivate,
    } : null,
    // 关闭态入流过滤 ChatStore 未记, 只赋
    // 勾选不回溯 (任一关闭时计数显形)
    closeFilterUnknown:
      (closeNear || closeGuild || closePrivate)
        ? 1 : 0,
    // phoneFaceGrpup/菜单动画/滚动条
    // thumb/nearBy 默认图/input 右移矩形
    unassigned: 5,
  };
}

// 给 buildDrawList 的 listItemsFor:
// chatList 喂消息行 (皮肤 itemRenderer
// SkinName 写死 win/main 两版), tabBar
// 喂页签 (TradeLineTabSkin), gList 喂
// 频道菜单 (win ChatBtnBigMenuSkin /
// main ChatBtnMenuSkin), chanSelect 喂
// 下拉 (ChatSelectArrItem)
export function chatListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List"
        && info.tag !== "TabBar") return null;
    if (id === "chatList")
      return (data?.rows ?? []).map((d) => ({
        data: d,
        skinName: data?.view === "main"
          ? "chatListItemSkin"
          : "chatListWinItemSkin" }));
    if (id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d, skinName: "TradeLineTabSkin" }));
    if (id === "gList")
      return (data?.menuItems ?? []).map((d) => ({
        data: d,
        skinName: data?.view === "main"
          ? "ChatBtnMenuSkin"
          : "ChatBtnBigMenuSkin" }));
    // chanSelect 本体 SelectInput, 项在
    // 其皮肤内层 List id="list"
    if (id === "chanSelect" || id === "list")
      return (data?.chanItems ?? []).map((d) => ({
        data: d, skinName: "ChatSelectArrItem" }));
    return null;
  };
}

export function chatSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 消息行/页签/
// 菜单/下拉项、勾选、频道按钮、输入框、
// 私聊名、表情组与 43 表情图、菜单组,
// 最后按父链重算 effectiveVisible。
export function applyChatSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    chatItems: 0, tabItems: 0, menuItems: 0,
    chanItems: 0, faceItems: 0, systemRows: 0,
    faceRows: 0, logoRows: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unknownChannel: data.unknownChannel ?? 0,
    closeFilterUnknown:
      data.closeFilterUnknown ?? 0,
    loaded: data.loaded, view: data.view,
    tabIndex: data.tabIndex,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };
  const setButton = (item, label) => {
    if (!item || label == null) return;
    setLabel(childOf(item, "labelDisplay"), label);
    if (item.button)
      item.button = { ...item.button, label };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      label };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "chatItem") {
      stats.chatItems++;
      if (d.systemVisible) stats.systemRows++;
      if (d.isFace) stats.faceRows++;
      if (d.logoVisible) stats.logoRows++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        channel: d.channel, seq: d.seq,
        unknownChannel: d.unknownChannel,
        isFace: d.isFace };
      setVisible(r, true);
      setVisible(childOf(r, "systemGrp"),
        d.systemVisible);
      const txtGrp = childOf(r, "txtGrp");
      if (txtGrp) {
        txtGrp.rect = { ...txtGrp.rect, x: d.txtGrpX };
        txtGrp.runtimeData = {
          ...(txtGrp.runtimeData ?? {}), x: d.txtGrpX };
      }
      const bg = childOf(r, "bgColor");
      setVisible(bg, d.bgVisible,
        { fillColor: d.bgFill });
      if (bg && d.bgFill != null)
        bg.attrs = { ...bg.attrs,
          fillColor: `0x${d.bgFill.toString(16)}` };
      const chatLab = childOf(r, "chatLab");
      setVisible(chatLab, !d.isFace);
      if (chatLab) {
        chatLab.rect = { ...chatLab.rect, x: d.chatLabX };
        if (!d.isFace)
          setLabel(chatLab, d.text,
            { segments: d.segments, raw: d.raw });
      }
      const bq = childOf(r, "bqGroup");
      setVisible(bq, d.isFace);
      if (d.isFace) {
        setLabel(childOf(r, "bqLab"), d.text,
          { segments: d.segments, raw: d.raw });
        const ico = childOf(r, "icoImage");
        setImage(ico, d.faceSource);
        if (ico) ico.rect = { ...ico.rect, x: d.icoX };
      }
      setVisible(childOf(r, "logo"), d.logoVisible);
      const qqGrp = childOf(r, "qqGrp");
      if (d.qq) {
        setVisible(qqGrp, d.qq.visible,
          { x: d.qq.qqGrpX });
        setImage(childOf(r, "blueImg"),
          d.qq.blueSource);
        setVisible(childOf(r, "blueYearImg"),
          d.qq.blueYearVisible);
      } else setVisible(qqGrp, false);
    } else if (d.kind === "chatTab") {
      stats.tabItems++;
      setVisible(r, true);
      setLabel(childOf(r, "label"), d.name);
    } else if (d.kind === "chatMenuItem") {
      stats.menuItems++;
      setVisible(r, true);
      if (d.label != null)
        setLabel(childOf(r, "labelDisplay"), d.label);
      if (d.img != null)
        setImage(childOf(r, "btnIcon"), d.img);
    } else if (d.kind === "chatChanItem") {
      stats.chanItems++;
      setVisible(r, true);
      setImage(childOf(r, "img"), d.img);
      setVisible(childOf(r, "selectImg"), false);
      setVisible(childOf(r, "red"), false,
        { unassignedRed: true });
    }
  }
  // 宿主赋值 (win/main 共用 id 按 view 分流)
  const isWin = data.view === "win";
  const hosts = isWin
    ? ["dragDropUI", "tabBar", "btnChannel",
       "btnSend", "faceBtn", "chatInput",
       "showPlayerListBtn", "chatMenuView",
       "faceGrpup", "cbNear", "cbGuild",
       "cbPrivate"]
    : ["nearBy", "sendBtn", "faceBtn",
       "chatInput", "showPlayerListBtn",
       "chatMenuView", "chanSelect", "faceGrpup",
       "bgInput"];
  for (const id of hosts)
    if (!byId(id)) stats.hostMissing.push(id);
  if (isWin) {
    const drag = byId("dragDropUI");
    if (drag) drag.runtimeData = {
      ...(drag.runtimeData ?? {}), title: "聊 天" };
    const tabBar = byId("tabBar");
    if (tabBar) tabBar.runtimeData = {
      ...(tabBar.runtimeData ?? {}),
      selectedIndex: data.tabIndex,
      currentState: data.currentState };
    setButton(byId("btnChannel"), data.channelLabel);
    for (const [id, selected]
        of Object.entries(data.checks ?? {})) {
      const cb = byId(id);
      if (cb) cb.runtimeData = {
        ...(cb.runtimeData ?? {}), selected };
    }
    setVisible(byId("phoneFaceGrpup"), false,
      { unassignedPhoneFace: true });
  } else {
    const nearBy = byId("nearBy");
    if (nearBy) {
      // ImageDisplay 子图换频道图
      const img = list.items.find((i) =>
        i.path.startsWith(`${nearBy.path}@`)
        && i.tag === "Image"
        && i.id === "ImageDisplay")
        ?? childOf(nearBy, "ImageDisplay");
      if (img) setImage(img, data.channelImg);
      nearBy.runtimeData = {
        ...(nearBy.runtimeData ?? {}),
        channelImg: data.channelImg,
        nearByAssigned: data.nearByAssigned };
    }
    setVisible(byId("bgInput"), data.bgInputVisible);
    setVisible(byId("chanSelect"), false);
  }
  const input = byId("chatInput");
  if (input) {
    setLabel(input, data.inputText,
      { prompt: data.inputPrompt,
        inputShift: data.inputShift });
    if (data.inputX != null)
      input.rect = { ...input.rect, x: data.inputX };
    if (data.inputWidth != null)
      input.rect = { ...input.rect,
        width: data.inputWidth };
  }
  const priv = byId("showPlayerListBtn");
  setVisible(priv, data.privateVisible);
  setLabel(priv, data.privateName);
  setVisible(byId("chatMenuView"), data.menuOpen);
  setVisible(byId("faceGrpup"), data.faceOpen);
  // 表情图 face_0..42 显+source (43..48 恒隐)
  for (const f of data.faceItems) {
    const item = list.items.find(
      (i) => i.attrs?.name === f.name);
    if (!item) { stats.hostMissing.push(f.name); continue; }
    stats.faceItems++;
    setVisible(item, true);
    setImage(item, f.source);
  }
  // effectiveVisible 按父链重算 (同 task 层)
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item) return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
