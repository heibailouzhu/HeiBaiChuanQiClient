// 锻造回收窗 1:1 界面数据
// 赋值层 (2026-12-29, 1:1 界面
// 重写第七十五步, forge 子面板
// 第三步): 把旧 ForgeRecycleView
// 赋值规则喂 ForgeRecycleViewSkin
// (869x558: bgImg recovery_banner
// + recycleScroller 869x427 >
// recycleList TileLayout 横 gap3
// 纵 gap10 paddingLeft6,
// ForgeRecycleItemViewSkin
// 212x288: recovery_bg + title
// 「逆魔王布鞋」+ item ItemBase
// + txtGrp「回收可得」+moneyImg
// icon_yuanbao+recycleMoney
// 「*20」/cdTime「倒计时：
// 30小时」/recycleNum「剩余
// 次数：10」+ recycleBtn
// 「回 收」Btn9Skin + rect
// fillAlpha0.5 全覆遮罩 +
// angleImg recovery_zs_1)。
// 本窗无 dragDropUI (父
// ForgeWin 壳另步), 构造
// name=language_Omission_txt55
// 「金币回收」, 父 setOpenIndex
// (0) setTitle 同文案。
// 规则核旧 main.min.js
// app.ForgeRecycleView (构造/
// open/listItemUpdated/
// updateList/close) +
// app.ForgeRecycleItemView
// (childrenCreated/
// $onRemoveFromStage/mouseMove/
// dataChanged/updateTime/
// onTouch) + ForgeMgr
// getRecycleArr/post_19_6/7 +
// ItemBase.dataChanged +
// DateUtils TIME_FORMAT_20 +
// language_Omission_txt49/52、
// language_Common_62:
// - open: recycleList
//   .itemRenderer=
//   ForgeRecycleItemView (皮肤
//   经 EXML itemRendererSkinName),
//   _dataInfo=new
//   ArrayCollection 空喂
//   dataProvider, MouseScroller
//   .bind(recycleScroller),
//   send_19_7 拉回收状态,
//   观察 post_19_7 与
//   post_playerVIPChange ->
//   updateList, postItemUpdated
//   -> listItemUpdated(id)
//   (recycleInfo[id] 真才
//   _dataInfo.itemUpdated(id)
//   单行刷新)。close 只
//   MouseScroller.unbind+
//   $onClose, 不清 provider
//   (但重 open 新建空
//   ArrayCollection, 列表先空
//   后等 19/7)。
// - updateList=getRecycleArr:
//   YBrecoverConfig 逐行
//   displaylimit 过 isCheckOpen
//   且非 (recycleInfo[id] 存在
//   且 cd==0) 才入列 id 数组
//   (怪癖: cd 归零行反而消失,
//   无状态行保留; 真实行 9 条
//   id1-6,11-13)。本层
//   checkOpen 未注入/回 null
//   时整列未知不编造 (同
//   ForgeStore.recycleArr)。
// - 条目 dataChanged 怪癖:
//   首句 `"" == moneyImg.source`
//   是比较不是赋值 (无操作),
//   moneyImg 从不预清, 查不到
//   奖励图标时残留皮肤默认
//   icon_yuanbao/上一行旧图。
//   data (行 id) 假或
//   YBrecoverConfig[data] 缺行
//   时其余全不赋, 残留皮肤
//   默认 (title 逆魔王布鞋/
//   *20/倒计时30小时/剩余
//   次数10/rect 显/
//   recovery_zs_1)。
// - 行存在: angleImg.source=
//   privilegelimit==0 ? "" :
//   "recovery_zs_"+
//   privilegelimit (真实 0/1/2);
//   item.data=item[0]
//   (ItemBase: type0 查
//   StdItems 赋 quality_<
//   showQuality>/icon/count>1
//   overLength, type 非0 查
//   NumericalIcon[type] 赋
//   quality_0/icon/count 同,
//   真实行 item 全 type2
//   绑定金币 count 26万-520万);
//   title=sztgR(item[0].type,
//   item[0].id)[0] (type0
//   StdItems 名, 非0
//   NumericalIcon[type] 名,
//   真实全「绑定金币」; 查不到
//   或无玩家 sztgR 回 "" 时
//   title 残留不赋);
//   recycleInfo 字段=
//   displayaward (moneyImg
//   悬停 tips 用, 与
//   ForgeMgr.recycleInfo 同名
//   不同物照录); moneyImg:
//   displayaward.type==0 查
//   StdItems[id].icon, 非0
//   sztgR(type)[1]=
//   NumericalIcon[type].icon
//   (真实 type3 银两 13131 /
//   type0 小金块13014/金条
//   13011/金砖13012), 查不到
//   残留; recycleMoney="*"+
//   displayaward.count。
//   item/displayaward 缺失时
//   旧代码取 [0]/.type 抛错,
//   本层显形不抛 (偏离防崩)。
// - 状态行 recycleInfo[id]:
//   有: num==-1 时
//   recycleNum.text=
//   language_Omission_txt49
//   「任意回收」但 visible=
//   false (赋了又藏怪癖),
//   否则 visible=true text=
//   language_Common_62「剩余
//   次数：」+num; cdTime 先
//   visible=false, cd>0 才
//   txtGrp.addChildAt(cdTime,1)
//   +visible=true+1 秒定时
//   updateTime 立即刷 text=
//   language_Omission_txt52
//   「倒计时：」+
//   TIME_FORMAT_20 (剩余秒
//   floor/3600+「小时」, 不足
//   1 小时显 0小时), cd<=0
//   Naoc(cdTime) 移出父级;
//   无状态行: recycleNum/
//   cdTime visible=false 且
//   cdTime 移出 (文本残留)。
//   updateTime 到期 (剩余<=0):
//   停定时, cdTime text=""
//   visible=false 移出,
//   send_19_7 重拉 (本层只
//   透出到期意图)。
// - rect 遮罩: 先 visible=true,
//   isCheckOpen(recoverlimit)
//   且 (privilegelimit==0 或
//   VipData.getMyVipLv()>=
//   privilegelimit) 才隐藏;
//   checkOpen/vipLv 未知时
//   保持遮罩并计数显形。
//   rect 在皮肤中位于
//   recycleBtn 之上 (角标
//   angleImg 最上), 按钮
//   onTouch 无前置直发
//   send_19_6(data) (门槛只
//   靠遮罩, 本层只透出意图
//   不发包)。moneyImg 悬停
//   tips (type0 装备/时装
//   tips, 非0 货币描述 tips)
//   只透出意图不打开。
// - 安全: 旧 ForgeRecycle*
//   两类 grep 无 http/report/
//   navigate/window.open/
//   location/ExternalInterface,
//   无第三方上报/外链。
// 本层纯逻辑: 配置/资源不
// 入仓, 缺失/残留/未赋值
// 计数显形。

import { resolveSource }
  from "./exml.mjs";

export const FORGE_RECYCLE_TITLE =
  "金币回收";
export const FORGE_RECYCLE_BUTTONS =
  ["recycleBtn"];

// 旧 updateTime 文案:
// 「倒计时：」+ floor(剩余秒
// /3600) + 「小时」
// (TIME_FORMAT_20 format_20)。
export function forgeRecycleCdText(
    remainSec) {
  return "倒计时："
    + `${Math.floor(remainSec / 3600)}`
    + "小时";
}

// CommonUtils.overLength 照录
// (ItemBase count>1 折算)。
export function forgeRecycleOverLength(e) {
  if (e < 1e5) return `${Math.floor(e)}`;
  if (e > 1e8)
    return `${Math.floor(10 * (e / 1e8)) / 10}亿`;
  return `${Math.floor(10 * (e / 1e4)) / 10}万`;
}

// 皮肤默认 (data 假/缺行残留)
const itemDefaults = () => ({
  titleText: "逆魔王布鞋",
  titleAssigned: false,
  angleSource: "recovery_zs_1",
  moneySource: "icon_yuanbao",
  moneyAssigned: false,
  recycleMoneyText: "*20",
  cdText: "倒计时：30小时",
  cdVisible: true,
  cdInTree: true,
  numText: "剩余次数：10",
  numVisible: true,
  rectVisible: true,
  rectUnknown: false,
  itemBgSource: "quality_1",
  itemIconSource: "11000",
  itemCountText: "30",
  imgNuSource: null,
  imgNuVisible: false,
});

const recycleItemData = (ctx, id) => {
  const { tables, recycleInfo,
    checkOpen, vipLv, playerReady,
    prevById } = ctx;
  const prev = prevById?.get(id) ?? null;
  const base = {
    kind: "forgeRecycle",
    id: id ?? null,
    assigned: false,
    missingConf: false,
    threwStage: null,
    privilegelimit: null,
    itemData: null,
    displayaward: null,
    info: null,
    recoverOpen: null,
    vipOk: null,
    ...(prev ? {
      titleText: prev.titleText,
      angleSource: prev.angleSource,
      moneySource: prev.moneySource,
      recycleMoneyText:
        prev.recycleMoneyText,
      cdText: prev.cdText,
      cdVisible: prev.cdVisible,
      cdInTree: prev.cdInTree,
      numText: prev.numText,
      numVisible: prev.numVisible,
      rectVisible: prev.rectVisible,
      itemBgSource: prev.itemBgSource,
      itemIconSource: prev.itemIconSource,
      itemCountText: prev.itemCountText,
      imgNuSource: prev.imgNuSource,
      imgNuVisible: prev.imgNuVisible,
    } : itemDefaults()),
    titleAssigned: false,
    moneyAssigned: false,
    rectUnknown: false,
  };
  if (!id) return base; // data 假
  const row = tables?.ybRecoverRow
    ? tables.ybRecoverRow(id) : null;
  if (!row) {
    base.missingConf = true;
    return base;
  }
  base.assigned = true;
  base.privilegelimit =
    row.privilegelimit ?? null;
  // angleImg (== 松散比较照录)
  base.angleSource =
    row.privilegelimit == 0 ? ""
      : `recovery_zs_${row.privilegelimit}`;
  const item0 = Array.isArray(row.item)
    ? row.item[0] : undefined;
  if (!row.item) {
    // 旧 e.item[0] 抛错, 后续全不赋
    base.threwStage = "item";
    return base;
  }
  base.itemData = item0 ?? null;
  // ItemBase.dataChanged
  if (!item0) {
    base.itemBgSource = "quality_0";
    base.itemIconSource = "";
    base.itemCountText = "";
    base.imgNuSource = null;
    base.imgNuVisible = false;
  } else if (item0.type == 0) {
    const std = tables?.stdItemRow
      ? tables.stdItemRow(item0.id)
      : null;
    if (std) {
      base.itemBgSource =
        `quality_${std.showQuality}`;
      base.itemIconSource = `${std.icon}`;
      base.itemCountText = item0.count > 1
        ? forgeRecycleOverLength(
            item0.count) : "";
      base.imgNuSource = std.iseffect
        ? `yan_${std.iseffect}` : "";
      base.imgNuVisible = !!std.iseffect;
    }
  } else {
    const num = playerReady
      ? tables?.numericalIcon?.(item0.type)
      : null;
    if (num) {
      base.itemBgSource = "quality_0";
      base.itemIconSource = `${num.icon}`;
      base.itemCountText = item0.count > 1
        ? forgeRecycleOverLength(
            item0.count) : "";
    }
  }
  // title=sztgR(type,id)[0]
  const titleRow = !playerReady || !item0
    ? null
    : item0.type == 0
      ? (tables?.stdItemRow
          ? tables.stdItemRow(item0.id)
          : null)
      : tables?.numericalIcon?.(item0.type);
  if (titleRow) {
    base.titleText = `${titleRow.name}`;
    base.titleAssigned = true;
  }
  const award = row.displayaward;
  if (!award) {
    // 旧 displayaward.type 抛错:
    // angle/item/title 已赋,
    // money/状态/rect 不赋
    base.threwStage = "displayaward";
    return base;
  }
  base.displayaward = award;
  if (award.type == 0) {
    const std = tables?.stdItemRow
      ? tables.stdItemRow(award.id)
      : null;
    if (std) {
      base.moneySource = `${std.icon}`;
      base.moneyAssigned = true;
    }
  } else {
    const num = playerReady
      ? tables?.numericalIcon?.(award.type)
      : null;
    if (num) {
      base.moneySource = `${num.icon}`;
      base.moneyAssigned = true;
    }
  }
  base.recycleMoneyText =
    `*${award.count}`;
  const info = recycleInfo?.[id] ?? null;
  base.info = info
    ? { cd: info.cd ?? null,
        num: info.num ?? null } : null;
  if (info) {
    if (info.num == -1) {
      base.numText = "任意回收";
      base.numVisible = false;
    } else {
      base.numVisible = true;
      base.numText =
        `剩余次数：${info.num}`;
    }
    base.cdVisible = false;
    if (info.cd > 0) {
      base.cdInTree = true;
      base.cdVisible = true;
      base.cdText =
        forgeRecycleCdText(info.cd);
    } else {
      base.cdInTree = false;
    }
  } else {
    base.numVisible = false;
    base.cdVisible = false;
    base.cdInTree = false;
  }
  // rect 遮罩
  base.rectVisible = true;
  const open = checkOpen
    ? checkOpen(row.recoverlimit)
    : null;
  base.recoverOpen = open ?? null;
  const vipOk = row.privilegelimit == 0
    ? true
    : vipLv == null ? null
    : vipLv >= row.privilegelimit;
  base.vipOk = vipOk;
  if (open && vipOk)
    base.rectVisible = false;
  else if (open == null || vipOk == null)
    base.rectUnknown = true;
  return base;
};

// tables: ConfigTables 形
// (ybRecoverRows/ybRecoverRow/
// stdItemRow/numericalIcon);
// recycleInfo: ForgeStore
// .recycleInfo {id->{cd,num}},
// recycleLoaded=19/7 已到
// (updateList 已跑); ids 显式
// 注入时跳过 getRecycleArr
// (样本/缺行核对); checkOpen
// (cond)->bool|null,
// vipLv=getMyVipLv 未接线 null;
// opened=false 未 open 皮肤
// 默认态; prev=上一帧同窗
// 数据 (渲染器复用残留)。
export function forgeRecycleSkinData({
  tables = null, opened = true,
  recycleInfo = null,
  recycleLoaded = false,
  ids = null, checkOpen = null,
  vipLv = null, playerReady = true,
  prev = null,
} = {}) {
  const data = {
    opened,
    title: FORGE_RECYCLE_TITLE,
    titleAssigned: false,
    bgSource: "recovery_banner",
    providerAssigned: false,
    listUpdated: false,
    arrUnknown: false,
    ids: [],
    items: [],
    missingConf: 0,
    masked: 0,
    cdCount: 0,
    buttons: [...FORGE_RECYCLE_BUTTONS],
  };
  if (!opened) {
    data.unassigned = 2;
    return data;
  }
  // open: 空 ArrayCollection
  // 已喂 provider
  data.providerAssigned = true;
  let listIds = ids;
  if (listIds == null && recycleLoaded) {
    const rows = tables?.ybRecoverRows
      ? tables.ybRecoverRows() : null;
    if (!rows || !checkOpen) {
      data.arrUnknown = true;
    } else {
      listIds = [];
      for (const s of rows) {
        const open = checkOpen(
          s.displaylimit);
        if (open == null) {
          data.arrUnknown = true;
          listIds = null;
          break;
        }
        if (!open) continue;
        const info =
          recycleInfo?.[s.id];
        if (info && info.cd === 0)
          continue;
        listIds.push(s.id);
      }
    }
  }
  if (listIds != null) {
    data.listUpdated = true;
    data.ids = [...listIds];
    const prevById = new Map(
      (prev?.items ?? [])
        .map((i) => [i.id, i]));
    data.items = listIds.map((id) =>
      recycleItemData({
        tables, recycleInfo,
        checkOpen, vipLv,
        playerReady, prevById }, id));
  }
  data.missingConf = data.items
    .filter((i) => i.missingConf).length;
  data.masked = data.items
    .filter((i) => i.rectVisible).length;
  data.cdCount = data.items
    .filter((i) => i.cdVisible).length;
  data.unassigned =
    (data.listUpdated ? 0 : 1)
    + data.missingConf
    + data.items.filter(
        (i) => i.rectUnknown).length
    + data.items.filter(
        (i) => i.threwStage).length;
  return data;
}

// recycleBtn 点击透出:
// send_19_6(data) 无前置,
// 不发包。moneyImg 悬停
// tips 只透出种类。
export function forgeRecycleClickIntent(
    data, button, id = null) {
  if (!data?.opened) return null;
  if (button === "recycleBtn")
    return { kind: "forgeRecycle",
      id, reproduced: false };
  if (button === "moneyImg") {
    const item = data.items
      .find((i) => i.id === id);
    if (!item?.displayaward) return null;
    return { kind: "forgeRecycleTips",
      id,
      tips: item.displayaward.type == 0
        ? "equip" : "money",
      reproduced: false };
  }
  return null;
}

// cd 到期透出: 停定时/藏
// cdTime/send_19_7 重拉。
export function forgeRecycleCdExpiredIntent(
    data, id) {
  if (!data?.opened) return null;
  const item = data.items
    .find((i) => i.id === id);
  if (!item?.cdVisible) return null;
  return { kind: "forgeRecycleCdExpired",
    id, reload: "19/7",
    reproduced: false };
}

export function forgeRecycleListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "recycleList")
      return (data?.items ?? []).map(
        (d) => ({ data: d,
          skinName:
            "ForgeRecycleItemViewSkin" }));
    return null;
  };
}

export function forgeRecycleSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// bgImg/recycleScroller/
// recycleList 宿主透出 +
// 条目 title/item ItemBase
// 子件/moneyImg/recycleMoney/
// cdTime/recycleNum/
// recycleBtn/rect/angleImg;
// 最后按父链重算
// effectiveVisible。
export function applyForgeRecycleSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    recycleItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
        && (i.path.startsWith(
              `${host.path}@`)
            || i.path.startsWith(
              `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text,
      extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source,
        resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };
  const bg = need("bgImg");
  if (bg) bg.runtimeData = {
    ...(bg.runtimeData ?? {}),
    title: data.title,
    titleAssigned: data.titleAssigned };
  need("recycleScroller");
  const recycleList = need("recycleList");
  if (recycleList)
    recycleList.runtimeData = {
      ...(recycleList.runtimeData ?? {}),
      providerAssigned:
        data.providerAssigned,
      listUpdated: data.listUpdated,
      arrUnknown: data.arrUnknown,
      ids: data.ids };
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind !== "forgeRecycle")
      continue;
    stats.recycleItems++;
    setVisible(r, true);
    const d = r.data;
    setLabel(childOf(r, "title"),
      d.titleText,
      { assigned: d.titleAssigned });
    const itemHost = childOf(r, "item");
    if (!itemHost)
      stats.hostMissing.push("item");
    else {
      itemHost.runtimeData = {
        ...(itemHost.runtimeData ?? {}),
        itemData: d.itemData };
      setImage(childOf(itemHost, "itemBg"),
        d.itemBgSource);
      setImage(
        childOf(itemHost, "itemIcon"),
        d.itemIconSource);
      setLabel(
        childOf(itemHost, "itemCount"),
        d.itemCountText);
      setImage(
        childOf(itemHost, "imgNuBg"),
        d.imgNuSource);
      setVisible(
        childOf(itemHost, "imgNuBg"),
        d.imgNuVisible);
      setVisible(
        childOf(itemHost, "bestEquip"),
        false);
      setVisible(
        childOf(itemHost, "starLabel"),
        false);
      setVisible(
        childOf(itemHost, "compareImg"),
        false);
    }
    setImage(childOf(r, "moneyImg"),
      d.moneySource);
    const money = childOf(r, "moneyImg");
    if (money) money.runtimeData = {
      ...(money.runtimeData ?? {}),
      assigned: d.moneyAssigned,
      displayaward: d.displayaward };
    setLabel(childOf(r, "recycleMoney"),
      d.recycleMoneyText);
    const cd = childOf(r, "cdTime");
    setLabel(cd, d.cdText,
      { inTree: d.cdInTree });
    setVisible(cd, d.cdVisible);
    const num = childOf(r, "recycleNum");
    setLabel(num, d.numText);
    setVisible(num, d.numVisible);
    const btn = childOf(r, "recycleBtn");
    if (btn) btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      action: "recycleBtn",
      label: "回 收", id: d.id };
    setVisible(childOf(r, "rect"),
      d.rectVisible);
    setImage(childOf(r, "angleImg"),
      d.angleSource);
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      id: d.id,
      assigned: d.assigned,
      missingConf: d.missingConf,
      privilegelimit: d.privilegelimit,
      info: d.info,
      recoverOpen: d.recoverOpen,
      vipOk: d.vipOk,
      rectUnknown: d.rectUnknown,
      threwStage: d.threwStage };
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(
        p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item)
        return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible
        : true) && item.visible;
  }
  return stats;
}
