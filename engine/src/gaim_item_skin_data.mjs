// 获得道具购买窗 GaimItemWin
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第一百零三步,
// tips/common 系统第二十二步):
// 把旧 GaimItemWin 赋值规则喂
// GaimItemWinSKin (317x364:
// dragDropUI 图 + itemBg/
// itemIcon/itemNu + itemName/
// itemDesc + viewList/
// GaimItemListItemSKin 70x70
// 单 btn + buyGrp 价格/数量/
// 购买)。
// 选件理由: 上一步 GetPropsView
// 留的同目录另一窗, onGetProps
// 实际打开它 (旧代码出现 73
// 处, 多为各系统 onGetProps
// 调用方); 与 VipGaimItemWin
// (vip 系统已做) 是两窗。
// 核旧 main.min.js 全类
// app.GaimItemWin (基类 gIRYTi)
// + GaimItemListItem
// (BaseItemRender):
// - 构造 _itemID=0/_shopCfg=
//   null/pos/size=null/
//   maxNum=999/_hashCode=0/
//   curNum=0 + skinName +
//   OPENVIEW_CENTER。
// - initUI: viewList.
//   itemRenderer=
//   GaimItemListItem。
// - open(...e): e[0] 真才
//   _itemID=e[0], e[0].itemId
//   真再覆盖, e[0].needNum 真
//   才 curNum=needNum>0?
//   needNum:0 (needNum=0 假
//   残留不清, 负数真归 0);
//   e[1]/e[2]/e[3] 真才 pos/
//   size/_hashCode (hashCode=0
//   残留); 绑四钮+输入焦点/
//   变更+post_gaimItemView
//   监听后恒 setData (无参
//   也跑, _itemID 残留照录)。
//   调用方多守未打开才 open,
//   传 itemid 数字或
//   {itemId,needNum}/cost 对象
//   + {x,y}+{height,width}
//   (+hashCode, 有写死 8888)。
// - closeView(e): e==_hashCode
//   宽松才关; close 后
//   _hashCode=-1。
// - setPos: pos&&size 才算,
//   formatView(0,...) 恒 0
//   (字符串 % 分支为死路),
//   x=pos.x+round((size.width
//   -width)/2), y 同理。
// - textFocusOn 清输入框;
//   textChange curNum=+text
//   (空串 0, 非数字 NaN 照录)。
// - setData: 0!=_itemID 宽松
//   才整段 (="0" 跳过残留,
//   对象 _itemID 查表 miss);
//   StdItems 行真才 itemBg=
//   "quality_"+showQuality
//   (缺拼 quality_undefined)/
//   itemIcon=icon+""/itemName=
//   name+""/itemNu=iseffect?
//   "yan_"+iseffect:"" 且
//   visible=!!iseffect, 行缺
//   残留不清。GetItemRoute
//   行真才 itemDesc.textFlow=
//   qYVI(itemdesc) + 逐
//   for-in Route 查
//   OpenWindowConfig: 行缺
//   跳过; 13==a.id 宽松为
//   首充行, 活动信息缺或
//   info.sum 真且 state>=7
//   跳过 (info 缺读 sum 抛错,
//   描述已赋/列表未赋残留);
//   openParam 真须
//   isCheckOpen 真才 push,
//   无 openParam 直 push,
//   push 的是 Route 值本身;
//   viewList.dataProvider=
//   新 ArrayCollection (行缺
//   时列表残留不清)。
// - shopid 真: inputNum.text=
//   curNum+"" + buyGrp 显;
//   shoptype/Tabshop/shopid
//   三者全真才查 ShopConfig
//   [o][l][h] (中间层缺抛错,
//   buyGrp/输入已赋价格残留);
//   _shopCfg 真才 Maxbatchbuy
//   真覆盖 maxNum (永不重置
//   999) + sztgR(price) 真才
//   priceLab="单价:|C:
//   0x28ee01&T:"+count+名+"|"
//   (price 缺读 type 抛错)。
//   shopid 假 buyGrp 隐但
//   _shopCfg 不清 (旧购买
//   配置残留可买照录);
//   shopid 真但三字段不全
//   同样不清 _shopCfg/价格。
// - onClick: btnClose 关;
//   addBtn curNum+1 超 maxNum
//   钳住; jianBtn -1 下限 0;
//   buyBtn _shopCfg 真且
//   0!=curNum 宽松 (NaN 也
//   发) sendBuyShop(shoptype,
//   Tabshop,shopid,0,curNum)
//   后关窗, curNum=0 弹
//   txt80 请选择购买数量,
//   无 _shopCfg 弹 txt81
//   配置表错误。
// - close: $onClose +
//   _hashCode=-1 + 解绑输入/
//   四钮; _itemID/curNum/
//   maxNum/_shopCfg/pos/size
//   与全部显示残留不清。
// - GaimItemListItem:
//   childrenCreated 绑 btn,
//   $onRemoveFromStage 只解绑
//   cfg 残留; dataChanged
//   data 真才 _openViewCfg=
//   OpenWindowConfig[data],
//   cfg 真才 btn.icon=icon+""
//   (cfg 缺 cfg 置 null 但
//   icon 残留; data 假全残留);
//   onTouch cfg 真才逐
//   view.split(";"): ShopView/
//   FlyShoesView 未打开才
//   open(s,a[0],a[1]) 其余
//   open(s,a) (a 缺时前者读
//   a[0] 抛错/后者传
//   undefined; view/WindowRoute
//   缺抛错), 每段迭代内都
//   关 GaimItemWin (已打开
//   跳过开窗也关照录)。
// 无第三方上报/外链 (只开
// 游戏内视图/发购买协议,
// 本层只出意图不真发)。
// 未接源显形 pending 不编造:
// stdItemFor/routeCfgFor/
// openWindowFor/shopCfgFor/
// itemInfoFor(sztgR)/
// checkOpen(isCheckOpen)/
// firstChargeFor 注入;
// 未核清: 三表真实行/
// isCheckOpen 与 getActivity
// Info 内部/qYVI 富文本解析
// (本层只透原文), 显形未赋值。
import { resolveSource }
  from "./exml.mjs";

export const GAIM_ITEM_W = 317;
export const GAIM_ITEM_H = 364;
export const GAIM_ITEM_LIST_W = 70;
export const GAIM_ITEM_LIST_H = 70;
export const GAIM_ITEM_DEFAULT_MAX
  = 999;
export const GAIM_ITEM_PRICE_LABEL
  = "单价";
export const GAIM_ITEM_TOAST_NO_NUM
  = "|C:0xff7700&T:请选择购买数量|";
export const GAIM_ITEM_TOAST_CFG_ERR
  = "|C:0xff7700&T:配置表错误|";
export const GAIM_ITEM_DEFAULT_PRICE
  = "价格:500元宝";

// setPos 派生: pos/size 任一
// 假不定位 (null); formatView
// 恒 0 照录。
export function gaimItemPos(
    pos, size,
    width = GAIM_ITEM_W,
    height = GAIM_ITEM_H) {
  if (!pos || !size) return null;
  return {
    x: pos.x + Math.round(
      (size.width - width) / 2),
    y: pos.y + Math.round(
      (size.height - height) / 2) };
}

// closeView 意图: 宽松 ==。
export function
    gaimItemCloseViewIntent(
      hashCode, eventHash) {
  return eventHash == hashCode
    ? { kind: "close",
        reproduced: false }
    : { kind: "none",
        reproduced: false };
}

// onClick 意图: add/jian 出
// 新 curNum+输入文本; buy 出
// sendBuyShop 参数或 toast;
// close 出关窗。state 需
// curNum/maxNum/shopCfg。
export function gaimItemClickIntent(
    state, which) {
  if (which === "btnClose")
    return { kind: "close",
      reproduced: false };
  if (which === "addBtn") {
    let curNum = state.curNum + 1;
    if (curNum > state.maxNum)
      curNum = state.maxNum;
    return { kind: "setNum", curNum,
      inputText: curNum + "",
      reproduced: false };
  }
  if (which === "jianBtn") {
    let curNum = state.curNum - 1;
    if (curNum < 0) curNum = 0;
    return { kind: "setNum", curNum,
      inputText: curNum + "",
      reproduced: false };
  }
  if (which === "buyBtn") {
    if (!state.shopCfg)
      return { kind: "toast",
        text: GAIM_ITEM_TOAST_CFG_ERR,
        reproduced: false };
    // 0!=curNum 宽松: NaN 也发
    if (0 != state.curNum)
      return { kind: "buy",
        shoptype: state.shopCfg.shoptype,
        Tabshop: state.shopCfg.Tabshop,
        shopid: state.shopCfg.shopid,
        num: state.curNum,
        closeAfter: true,
        reproduced: false };
    return { kind: "toast",
      text: GAIM_ITEM_TOAST_NO_NUM,
      reproduced: false };
  }
  return { kind: "none",
    reproduced: false };
}

// GaimItemListItem.dataChanged
// 派生: routeId 为 data;
// prev 为渲染器残留
// {icon,cfg}。
export function gaimItemListItemData(
    routeId, openWindowFor = null,
    prev = null) {
  const base = {
    routeId,
    icon: prev?.icon ?? "get_icon_3",
    iconAssigned:
      prev?.iconAssigned ?? false,
    cfg: prev?.cfg ?? null,
    assigned: false,
    pending: false };
  if (!routeId) return base;
  if (!openWindowFor)
    return { ...base, pending: true };
  const cfg = openWindowFor(routeId)
    ?? null;
  if (!cfg)
    return { ...base, cfg: null,
      assigned: true };
  return { ...base, cfg,
    icon: cfg.icon + "",
    iconAssigned: true,
    assigned: true };
}

// onTouch 逐段打开意图:
// isOpenFor(view) 真跳过开窗
// 但每段都关 GaimItemWin;
// 抛错显形并停在该段 (该段
// 关窗在抛错后不执行照录:
// 旧代码 open 参数求值先抛)。
export function
    gaimItemTouchIntents(
      cfg, isOpenFor = null) {
  if (!cfg) return [];
  const out = [];
  let parts;
  try {
    parts = cfg.view.split(";");
  } catch {
    return [{ kind: "throw",
      stage: "onTouchView" }];
  }
  for (let n = 0; n < parts.length;
      n++) {
    const s = parts[n];
    let a;
    try {
      a = cfg.WindowRoute[n];
    } catch {
      out.push({ kind: "throw",
        view: s, stage: "onTouchRoute" });
      break;
    }
    const split = "app.ShopView" == s
      || "app.FlyShoesView" == s;
    if (split && a == null) {
      out.push({ kind: "throw",
        view: s, stage: "onTouchArg" });
      break;
    }
    if (isOpenFor?.(s))
      out.push({ kind: "skip",
        view: s });
    else if (split)
      out.push({ kind: "open",
        view: s, args: [a[0], a[1]] });
    else
      out.push({ kind: "open",
        view: s, args: [a] });
    out.push({ kind: "closeGaimItem" });
  }
  return out;
}

// 主窗状态: openArgs 未给为
// 未打开空态/prev 残留; 数组
// 为 open(...args) (空数组也
// 跑 setData); closed 为
// close 后 (hashCode=-1,
// 其余残留)。
export function gaimItemSkinData({
  openArgs = undefined,
  stdItemFor = null,
  routeCfgFor = null,
  openWindowFor = null,
  shopCfgFor = null,
  itemInfoFor = null,
  checkOpen = null,
  firstChargeFor = null,
  closed = false,
  prev = null,
} = {}) {
  const pendingSegments = [];
  const pend = (s) => {
    if (!pendingSegments.includes(s))
      pendingSegments.push(s);
  };
  let itemID = prev?.itemID ?? 0;
  let curNum = prev?.curNum ?? 0;
  let maxNum = prev?.maxNum
    ?? GAIM_ITEM_DEFAULT_MAX;
  let hashCode = prev?.hashCode ?? 0;
  let pos = prev?.pos ?? null;
  let size = prev?.size ?? null;
  let shopCfg = prev?.shopCfg ?? null;
  let itemBgSource =
    prev?.itemBgSource ?? "quality_4";
  let itemIconSource =
    prev?.itemIconSource ?? "11001";
  let itemNuSource =
    prev?.itemNuSource ?? "";
  let itemNuVisible =
    prev?.itemNuVisible ?? true;
  let itemAssigned =
    prev?.itemAssigned ?? false;
  let itemNameText =
    prev?.itemNameText ?? "";
  let descText = prev?.descText ?? "";
  let descAssigned =
    prev?.descAssigned ?? false;
  let routeIds = prev?.routeIds ?? [];
  let listAssigned =
    prev?.listAssigned ?? false;
  let buyGrpVisible =
    prev?.buyGrpVisible ?? false;
  let buyGrpAssigned =
    prev?.buyGrpAssigned ?? false;
  let inputText = prev?.inputText
    ?? "0";
  let inputAssigned =
    prev?.inputAssigned ?? false;
  let priceText = prev?.priceText
    ?? GAIM_ITEM_DEFAULT_PRICE;
  let priceFlow = prev?.priceFlow
    ?? null;
  let priceAssigned =
    prev?.priceAssigned ?? false;
  let threw = false;
  let throwStage = null;
  let branch = prev ? "residual"
    : "empty";

  if (closed) {
    hashCode = -1;
    branch = "closed";
    return finish();
  }
  if (openArgs === undefined)
    return finish();
  branch = "open";
  const e = openArgs;
  if (e[0]) {
    itemID = e[0];
    if (e[0].itemId)
      itemID = e[0].itemId;
    if (e[0].needNum)
      curNum = e[0].needNum > 0
        ? e[0].needNum : 0;
  }
  if (e[1]) pos = e[1];
  if (e[2]) size = e[2];
  if (e[3]) hashCode = e[3];

  // setData
  if (0 != itemID) {
    let stage = "setDataItem";
    try {
      if (stdItemFor) {
        const row = stdItemFor(itemID);
        if (row) {
          itemBgSource = "quality_"
            + row.showQuality;
          itemIconSource = row.icon + "";
          itemNameText = row.name + "";
          itemNuSource = row.iseffect
            ? "yan_" + row.iseffect : "";
          itemNuVisible = row.iseffect
            ? true : false;
          itemAssigned = true;
        }
      } else pend("stdItems");
      stage = "setDataRoute";
      if (!routeCfgFor) {
        pend("routeCfg");
      } else {
        const cfg = routeCfgFor(itemID);
        if (cfg) {
          descText = cfg.itemdesc;
          descAssigned = true;
          const n = [];
          for (const s in cfg.Route) {
            const routeId = cfg.Route[s];
            if (!openWindowFor) {
              pend("openWindow");
              continue;
            }
            const a =
              openWindowFor(routeId);
            if (!a) continue;
            if (13 == a.id) {
              if (!firstChargeFor) {
                pend("firstCharge");
                continue;
              }
              const r = firstChargeFor();
              if (!r) continue;
              if (r.info.sum
                  && r.info.state >= 7)
                continue;
            }
            if (a.openParam) {
              if (!checkOpen) {
                pend("checkOpen");
                continue;
              }
              if (checkOpen(a.openParam))
                n.push(routeId);
            } else n.push(routeId);
          }
          routeIds = n;
          listAssigned = true;
          stage = "setDataShop";
          if (cfg.shopid) {
            inputText = curNum + "";
            inputAssigned = true;
            buyGrpVisible = true;
            buyGrpAssigned = true;
            const sh = cfg.shopid;
            if (sh.shoptype
                && sh.Tabshop
                && sh.shopid) {
              if (!shopCfgFor) {
                pend("shopCfg");
              } else {
                shopCfg = shopCfgFor(
                  sh.shoptype,
                  sh.Tabshop,
                  sh.shopid) ?? null;
                if (shopCfg) {
                  if (shopCfg.Maxbatchbuy)
                    maxNum =
                      shopCfg.Maxbatchbuy;
                  if (!itemInfoFor) {
                    pend("itemInfo");
                  } else {
                    const p = itemInfoFor(
                      shopCfg.price.type,
                      shopCfg.price.id);
                    if (p) {
                      priceFlow =
                        GAIM_ITEM_PRICE_LABEL
                        + ":|C:0x28ee01&T:"
                        + shopCfg.price.count
                        + p[0] + "|";
                      priceText = priceFlow;
                      priceAssigned = true;
                    }
                  }
                }
              }
            }
          } else {
            buyGrpVisible = false;
            buyGrpAssigned = true;
            // _shopCfg 不清照录
          }
        }
      }
    } catch {
      threw = true;
      throwStage = stage;
    }
  } else branch = "openZeroItem";
  return finish();

  function finish() {
    const items = routeIds.map(
      (id) => gaimItemListItemData(
        id, openWindowFor));
    if (items.some((i) => i.pending))
      pend("openWindow");
    const unassigned =
      (itemAssigned ? 0 : 1)
      + (descAssigned ? 0 : 1)
      + (listAssigned ? 0 : 1)
      + (buyGrpAssigned ? 0 : 1)
      + (priceAssigned ? 0 : 1);
    return {
      skinName: "GaimItemWinSKin",
      viewWidth: GAIM_ITEM_W,
      viewHeight: GAIM_ITEM_H,
      itemID, curNum, maxNum,
      hashCode, pos, size,
      viewPos: gaimItemPos(pos, size),
      shopCfg,
      itemBgSource, itemIconSource,
      itemNuSource, itemNuVisible,
      itemAssigned, itemNameText,
      descText, descAssigned,
      routeIds, items, listAssigned,
      buyGrpVisible, buyGrpAssigned,
      inputText, inputAssigned,
      priceText, priceFlow,
      priceAssigned,
      branch, threw, throwStage,
      pendingSegments,
      closed,
      redDots: 0,
      unassigned };
  }
}

export function gaimItemListItemsFor(
    data) {
  return (info) => info.id === "viewList"
      && data?.listAssigned
    ? data.items.map((d) => ({
        skinName: "GaimItemListItemSKin",
        data: d }))
    : null;
}

export function gaimItemSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// itemBg/itemIcon/itemNu 赋图,
// itemName/itemDesc 赋文本,
// buyGrp 显隐+priceLab/
// inputNum, 列表项 btn icon;
// 未赋字段只标注 runtimeData
// 残留 (皮肤默认)。
export function applyGaimItemSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    itemAssigned: data.itemAssigned,
    descAssigned: data.descAssigned,
    listItems: 0,
    buyGrpVisible: data.buyGrpVisible,
    priceAssigned: data.priceAssigned,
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

  for (const id of ["itemBg",
      "itemIcon", "itemNu",
      "itemName", "itemDesc",
      "buyGrp", "viewList",
      "btnClose"]) {
    if (!byId(id))
      stats.hostMissing.push(id);
  }
  if (data.itemAssigned) {
    setImage(byId("itemBg"),
      data.itemBgSource);
    setImage(byId("itemIcon"),
      data.itemIconSource);
    setImage(byId("itemNu"),
      data.itemNuSource);
    setVisible(byId("itemNu"),
      data.itemNuVisible);
    setLabel(byId("itemName"),
      data.itemNameText);
  }
  if (data.descAssigned)
    setLabel(byId("itemDesc"),
      data.descText);
  const buyGrp = byId("buyGrp");
  if (buyGrp) {
    if (data.buyGrpAssigned)
      setVisible(buyGrp,
        data.buyGrpVisible);
    if (data.priceAssigned)
      setLabel(childOf(buyGrp,
        "priceLab"), data.priceText,
        { priceFlow: data.priceFlow });
    if (data.inputAssigned)
      setLabel(childOf(buyGrp,
        "inputNum"), data.inputText);
    buyGrp.runtimeData = {
      ...(buyGrp.runtimeData ?? {}),
      curNum: data.curNum,
      maxNum: data.maxNum,
      shopCfg: data.shopCfg };
  }
  const viewList = byId("viewList");
  if (viewList)
    viewList.runtimeData = {
      ...(viewList.runtimeData ?? {}),
      routeIds: data.routeIds,
      listAssigned: data.listAssigned };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer")) {
    if (r.skinRef?.className
        !== "GaimItemListItemSKin"
        || !r.data) continue;
    const d = r.data;
    stats.listItems++;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      routeId: d.routeId,
      icon: d.icon,
      iconAssigned: d.iconAssigned };
    const btn = childOf(r, "btn");
    if (btn && d.iconAssigned) {
      if (btn.button)
        btn.button = { ...btn.button,
          icon: d.icon };
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        icon: d.icon };
    }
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
