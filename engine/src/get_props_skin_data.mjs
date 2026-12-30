// 获得道具窗 GetPropsView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第一百零二步,
// tips/common 系统第二十一步):
// 把旧 GetPropsView 赋值规则喂
// GetPropsViewSkin (372x391:
// dragDropUI UIViewFrameSkin2 +
// itemSlot ItemSlotSkin3 +
// txtDesc + list/GetPropsItemSkin
// 359.33x60.58)。
// 选件理由: tips 皮肤已全部做完
// (TipsSkin 孤儿), 本窗旧代码
// GetPropsView 出现 28 处真实
// 在用 (多为静态 getPropsTxt);
// 同目录 GaimItemWinSKin 是另一
// 窗 (317x364, onGetProps 实际
// 打开的是 GaimItemWin), 不是
// 本窗子件, 留后续单独做。
// 核旧 main.min.js 全类
// app.GetPropsView (基类 gIRYTi)
// + GetPropsItemRender
// (BaseItemRender) +
// ItemSlot.setGetProps:
// - 构造 listArr=[] +
//   viewFrames=[default,default1,
//   default2,default3,default5]
//   (跳过 default4) + skinName/
//   name + OPENVIEW_CENTER。
// - initUI: 两 Scroller 横关竖
//   AUTO、竖滚动条隐藏,
//   MouseScroller 双绑,
//   itemArrayCollection 新建。
// - open(...args): args[0] 假
//   整段不执行 (残留不清照录);
//   真才设 list.itemRenderer=
//   GetPropsItemRender +
//   dataProvider + consume/route
//   =args[0] 两字段, setItem()
//   后 setData(), 最后
//   dragDropUI.setParent(this)+
//   setTitle(language_System71
//   ="获得道具") -- setData
//   抛错则标题不赋照录。本类在
//   JS 内无直接 open 调用方
//   (28 处多为 getPropsTxt),
//   打开入口疑走配置 Route
//   字符串, 未核清不编造。
// - setItem: consume 假则 e
//   未定义; consume[0] 真取
//   首项 type/id 查
//   ZAJw.sztgR, 否则按 consume
//   本体 type/id 查 (空数组也
//   走本体分支查 undefined);
//   e 真才 itemSlot.setGetProps
//   (同一对象); txtDesc.text=
//   e&&e[2] ? e[2] : "" (查不
//   到/无描述都赋空串, 槽位
//   残留不清)。
// - setGetProps(e): 重查
//   sztgR(e.type,e.id)=i,
//   icon.source=i[1]?i[1]+"":"",
//   frame 先 quality_0, 名色
//   默认 14606562 (0xdee0e2);
//   i[3]>=0 才 frame=
//   "quality_"+i[3] 且色=
//   GOODS_COLOR[i[3]] (越界
//   拼 undefined 照录); i[0]
//   真 txtName.textFlow=
//   "|C:"+色+"&T:"+名+"|",
//   假 txtName.text="";
//   txtName.visible 恒 true。
//   i 为 null 时读 i[1] 抛错
//   (调用方已守 e 真, 重查同
//   结果正常不触发)。
// - setData: listArr 真只清
//   length 假新建; 逐 route[i]
//   查 OpenWindowConfig[s],
//   行缺失读 openParam 抛错
//   (已 push 项残留、replaceAll
//   与帧状态不执行); openParam
//   真则 level/openDay/zsLevel/
//   needGuild 假值就地补 0
//   (直接改配置对象照录),
//   check=isCheckAllOpen?1:0,
//   无 openParam check=1; push
//   {view,route:WindowRoute,
//   moudleName(旧拼写),target,
//   backFunc,check,tips};
//   replaceAll 后帧状态=
//   viewFrames[项数-1] (0 项或
//   >=6 项为 undefined 照录;
//   帧高 default385/default1
//   450/default2 515/default3
//   579.93/default5 640)。
// - backFunc(viewStr,routeArr):
//   viewStr 假不做; 按 ";" 拆,
//   逐段已打开 (ZbzdY) 跳过,
//   "app.ShopView" 特殊
//   open(a,r[0],r[1]) 其余
//   open(a,r); r 缺失且
//   ShopView 读 r[0] 抛错照录。
// - 静态 getPropsTxt(label,id):
//   label 假不做; 路由行缺失
//   只 visible=false (textFlow
//   残留不清); 有行先
//   visible=true 再 textFlow=
//   null; openParam 且开服天数
//   <openDay 隐藏; 否则 Route
//   与 itemstr 都真才 textFlow=
//   "<a><u>"+itemstr+"<u></a>"
//   (第二个 <u> 非 </u> 照录)
//   并显示, 否则隐藏。
// - close: $onClose + 双解绑
//   MouseScroller +
//   dragDropUI.destroy() 后置
//   null + list.removeChildren
//   + listArr 清空置 null;
//   txtDesc/槽位残留不清。
//   重开时 dragDropUI 是否由
//   框架重建未核清。
// - GetPropsItemRender: 皮肤
//   GetPropsItemSkin,
//   touchEnabled=false/
//   touchChildren=true,
//   childrenCreated 绑整项点击;
//   dataChanged: visible=
//   data!=null, 有 data 才赋
//   windowRoute/txtName.text=
//   moudleName/target/backFunc/
//   view/tips, groupCheck.
//   visible="挂机"!=moudleName
//   (宽松不等); checkBtn 皮肤
//   visible=false 且代码从不
//   碰 (死件照录)。onCheck:
//   1==data.check (宽松) 走
//   backFunc.call(target,view,
//   windowRoute) (backFunc 假
//   不做), 否则 tips 真弹
//   IrCm(tips); data 为 null
//   时读 check 抛错照录。
//   $onRemoveFromStage 解绑 +
//   backFunc=null, 其余残留。
// 无第三方上报/外链 (backFunc
// 只开游戏内视图)。
// 未接源显形 pending 不编造:
// itemInfoFor (sztgR) /
// openWindowFor
// (OpenWindowConfig) /
// checkAllOpen (isCheckAllOpen)
// 注入; 未核清: 打开入口/
// GetItemRouteConfig 与
// OpenWindowConfig 真实行/
// dragDropUI 重建/帧状态切换
// 后布局量测, 显形未赋值。
import { resolveSource }
  from "./exml.mjs";

export const GET_PROPS_W = 372;
export const GET_PROPS_H = 391;
export const GET_PROPS_TITLE =
  "获得道具";
export const GET_PROPS_FRAMES = [
  "default", "default1",
  "default2", "default3",
  "default5"];
export const GET_PROPS_GOODS_COLOR =
  [15064527, 2682369, 26367,
   16718530, 16742144, 15007744];
export const GET_PROPS_DEFAULT_COLOR
  = 14606562;
export const GET_PROPS_DEFAULT_DESC =
  "提升宝物四象系统的必备材料"
  + "四象系统的必备材料象系统的"
  + "必备材料四象系统的必备材料"
  + "材料象系统的必备材料四象"
  + "系统的必备材料";
export const GET_PROPS_ITEM_W = 359.33;
export const GET_PROPS_ITEM_H = 60.58;

// ItemSlot.setGetProps 派生:
// info=[名,图标,描述,品质]。
export function getPropsSlotData(
    info, prev = null) {
  if (!info) return prev?.slot ?? {
    iconSource: "11000",
    frameSource: "quality_1",
    nameText: "物品名称",
    nameFlow: null,
    nameColor: GET_PROPS_DEFAULT_COLOR,
    nameVisible: true,
    assigned: false };
  let frameSource = "quality_0";
  let nameColor =
    GET_PROPS_DEFAULT_COLOR;
  if (info[3] >= 0) {
    nameColor =
      GET_PROPS_GOODS_COLOR[info[3]];
    frameSource = "quality_" + info[3];
  }
  const name = info[0];
  return {
    iconSource: info[1]
      ? info[1] + "" : "",
    frameSource,
    nameText: name ? name : "",
    nameFlow: name
      ? "|C:" + nameColor
        + "&T:" + name + "|"
      : null,
    nameColor,
    nameVisible: true,
    assigned: true };
}

// GetPropsItemRender.dataChanged
// 派生: entry 为 setData push
// 的行; null 时只隐项残留。
export function getPropsItemData(
    entry, prev = null) {
  if (entry == null) return {
    visible: false,
    txtNameText:
      prev?.txtNameText ?? "",
    groupCheckVisible:
      prev?.groupCheckVisible ?? true,
    checkBtnVisible: false,
    view: prev?.view ?? null,
    route: prev?.route ?? null,
    moudleName:
      prev?.moudleName ?? null,
    check: prev?.check ?? null,
    tips: prev?.tips ?? null,
    assigned: false };
  return {
    visible: true,
    txtNameText: entry.moudleName,
    // 宽松不等照录
    groupCheckVisible:
      "挂机" != entry.moudleName,
    checkBtnVisible: false,
    view: entry.view,
    route: entry.route,
    moudleName: entry.moudleName,
    check: entry.check,
    tips: entry.tips,
    assigned: true };
}

// onCheck 意图: 1==check 宽松;
// data 缺失旧代码抛错显形。
export function getPropsClickIntent(
    item) {
  if (item == null
      || item.check === undefined
        && !item.assigned)
    return { kind: "throw",
      stage: "onCheck",
      reproduced: false };
  if (1 == item.check)
    return { kind: "backFunc",
      view: item.view,
      route: item.route,
      reproduced: false };
  if (item.tips)
    return { kind: "toast",
      tips: item.tips,
      reproduced: false };
  return { kind: "none",
    reproduced: false };
}

// backFunc 逐段打开意图:
// isOpenFor(view) 真跳过;
// ShopView 拆 r[0]/r[1],
// r 缺失抛错显形并停在该段。
export function
    getPropsBackFuncIntents(
      viewStr, routeArr,
      isOpenFor = null) {
  if (!viewStr) return [];
  const out = [];
  const parts = viewStr.split(";");
  for (let s = 0; s < parts.length;
      s++) {
    const a = parts[s];
    const r = routeArr?.[s];
    if (isOpenFor?.(a)) {
      out.push({ kind: "skip",
        view: a });
      continue;
    }
    if ("app.ShopView" == a) {
      if (r == null) {
        out.push({ kind: "throw",
          view: a,
          stage: "backFunc" });
        break;
      }
      out.push({ kind: "open",
        view: a,
        args: [r[0], r[1]] });
    } else {
      out.push({ kind: "open",
        view: a, args: [r] });
    }
  }
  return out;
}

// 静态 getPropsTxt 派生:
// routeCfg 为 GetItemRouteConfig
// 行 (null=缺失); prev 为 label
// 残留 {visible,textFlow}。
export function getPropsTxtData({
  routeCfg = null,
  sectionOpenDay = 0,
  prev = null,
} = {}) {
  if (!routeCfg) return {
    visible: false,
    textFlow: prev?.textFlow ?? null,
    branch: "noRoute" };
  let visible = true;
  let textFlow = null;
  let branch;
  if (routeCfg.openParam
      && sectionOpenDay
        < routeCfg.openParam.openDay) {
    visible = false;
    branch = "notOpenDay";
  } else if (routeCfg.Route
      && routeCfg.itemstr) {
    textFlow = "<a><u>"
      + routeCfg.itemstr + "<u></a>";
    visible = true;
    branch = "link";
  } else {
    visible = false;
    branch = "noRouteText";
  }
  return { visible, textFlow, branch };
}

// 主窗状态: openArg 未给为未
// 打开空态/prev 残留; 假值为
// open 假参整段不执行; 真值
// 走 setItem+setData+标题,
// 抛错显形 threw/throwStage
// 且已赋残留照录; closed 为
// close 后 (列表清空、
// dragDropUI/listArr 置 null)。
export function getPropsSkinData({
  openArg = undefined,
  itemInfoFor = null,
  openWindowFor = null,
  checkAllOpen = null,
  closed = false,
  prev = null,
} = {}) {
  const pendingSegments = [];
  let title = prev?.title ?? "";
  let titleAssigned =
    prev?.titleAssigned ?? false;
  let descText = prev?.descText
    ?? GET_PROPS_DEFAULT_DESC;
  let descAssigned =
    prev?.descAssigned ?? false;
  let slot = prev?.slot
    ?? getPropsSlotData(null);
  let items = prev?.items ?? [];
  let listAssigned =
    prev?.listAssigned ?? false;
  let frameState =
    prev?.frameState ?? null;
  let frameStateAssigned =
    prev?.frameStateAssigned ?? false;
  let threw = false;
  let throwStage = null;
  let branch = prev ? "residual"
    : "empty";

  if (closed) {
    items = [];
    branch = "closed";
    return finish();
  }
  if (openArg === undefined)
    return finish();
  if (!openArg) {
    branch = "openFalsy";
    return finish();
  }
  branch = "open";
  const consume = openArg.consume;
  const route = openArg.route;
  // setItem
  let info;
  let infoKnown = true;
  if (consume) {
    const target = consume[0]
      ? consume[0] : consume;
    if (itemInfoFor) {
      info = itemInfoFor(
        target.type, target.id);
    } else {
      infoKnown = false;
      pendingSegments.push("itemInfo");
    }
  }
  if (infoKnown) {
    if (info)
      slot = getPropsSlotData(info);
    descText = info && info[2]
      ? info[2] : "";
    descAssigned = true;
  }
  // setData
  const pushed = [];
  if (!openWindowFor && route) {
    pendingSegments.push("openWindow");
    items = prev?.items ?? [];
  } else {
    try {
      const n = route.length;
      for (let i = 0; i < n; i++) {
        const a = openWindowFor(route[i]);
        let check;
        if (a.openParam) {
          // 就地补 0 改配置对象照录
          a.openParam.level
            || (a.openParam.level = 0);
          a.openParam.openDay
            || (a.openParam.openDay = 0);
          a.openParam.zsLevel
            || (a.openParam.zsLevel = 0);
          a.openParam.needGuild
            || (a.openParam.needGuild = 0);
          if (checkAllOpen) {
            check = checkAllOpen(
              a.openParam) ? 1 : 0;
          } else {
            check = null;
            if (!pendingSegments
                .includes("checkAllOpen"))
              pendingSegments
                .push("checkAllOpen");
          }
        } else check = 1;
        pushed.push(getPropsItemData({
          view: a.view,
          route: a.WindowRoute,
          moudleName: a.moudleName,
          check, tips: a.tips }));
      }
      items = pushed;
      listAssigned = true;
      frameState = GET_PROPS_FRAMES[
        items.length - 1] ?? null;
      frameStateAssigned = true;
    } catch {
      threw = true;
      throwStage = "setData";
      items = pushed;
      listAssigned = false;
    }
  }
  // setTitle 在 setData 之后:
  // 抛错则不赋照录
  if (!threw) {
    title = GET_PROPS_TITLE;
    titleAssigned = true;
  }
  return finish();

  function finish() {
    const unassigned =
      (titleAssigned ? 0 : 1)
      + (descAssigned ? 0 : 1)
      + (slot.assigned ? 0 : 1)
      + (listAssigned ? 0 : 1)
      + (frameStateAssigned ? 0 : 1);
    return {
      skinName: "GetPropsViewSkin",
      viewWidth: GET_PROPS_W,
      viewHeight: GET_PROPS_H,
      title, titleAssigned,
      descText, descAssigned,
      slot, items, listAssigned,
      frameState, frameStateAssigned,
      branch, threw, throwStage,
      pendingSegments,
      closed,
      dragDropUINull: closed,
      listArrNull: closed,
      redDots: 0,
      unassigned };
  }
}

export function getPropsListItemsFor(
    data) {
  return (info) => info.id === "list"
      && data?.listAssigned
    ? data.items.map((d) => ({
        skinName: "GetPropsItemSkin",
        data: d }))
    : null;
}

export function getPropsSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// 标题进 dragDropUI 子 txt_name,
// txtDesc 赋文本, itemSlot 子
// icon/frame/txtName 赋图/名,
// 列表项子树赋 txtName/
// groupCheck/checkBtn 显隐;
// 帧状态只标注 runtimeData
// (绘制清单按皮肤默认态展开,
// 状态切换后布局未核清)。
export function applyGetPropsSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    titleAssigned: data.titleAssigned,
    descAssigned: data.descAssigned,
    slotAssigned: data.slot.assigned,
    listItems: 0,
    frameState: data.frameState,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const childOf = (host, id) =>
    list.items.find((i) => i.id === id
      && (i.path.startsWith(
            `${host.path}@`)
        || i.path.startsWith(
            `${host.path}/`))) ?? null;
  const setLabel = (item, text,
      extra = {}) => {
    if (!item) return;
    if (item.label)
      item.label = { ...item.label,
        text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
      extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item) return;
    if (item.image)
      item.image = { ...item.image,
        source };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };

  const frame = byId("dragDropUI");
  if (!frame)
    stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      titleAssigned: data.titleAssigned,
      frameState: data.frameState,
      frameStateAssigned:
        data.frameStateAssigned };
    const txtName = childOf(frame,
      "txt_name");
    if (!txtName)
      stats.hostMissing
        .push("dragDropUI/txt_name");
    else if (data.titleAssigned)
      setLabel(txtName, data.title);
  }

  const desc = byId("txtDesc");
  if (!desc)
    stats.hostMissing.push("txtDesc");
  else if (data.descAssigned)
    setLabel(desc, data.descText);
  else desc.runtimeData = {
    ...(desc.runtimeData ?? {}),
    text: data.descText,
    assigned: false };

  const slotHost = byId("itemSlot");
  if (!slotHost)
    stats.hostMissing.push("itemSlot");
  else {
    slotHost.runtimeData = {
      ...(slotHost.runtimeData ?? {}),
      slot: data.slot };
    if (data.slot.assigned) {
      setImage(childOf(slotHost, "icon"),
        data.slot.iconSource);
      setImage(childOf(slotHost, "frame"),
        data.slot.frameSource);
      const name = childOf(slotHost,
        "txtName");
      setLabel(name, data.slot.nameText,
        { nameFlow: data.slot.nameFlow,
          nameColor: data.slot.nameColor });
      setVisible(name,
        data.slot.nameVisible);
    }
  }

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer")) {
    if (r.skinRef?.className
        !== "GetPropsItemSkin"
        || !r.data) continue;
    const d = r.data;
    stats.listItems++;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      check: d.check, view: d.view,
      moudleName: d.moudleName };
    setVisible(r, d.visible);
    setLabel(childOf(r, "txtName"),
      d.txtNameText);
    setVisible(childOf(r, "groupCheck"),
      d.groupCheckVisible);
    setVisible(childOf(r, "checkBtn"),
      d.checkBtnVisible);
  }

  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
      const resolved = resolveSource(
        resIndex, source);
      if (resolved) stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  // 按父链重算 effectiveVisible
  // (清单为 DFS 序, 父在前)
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath =
      parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
