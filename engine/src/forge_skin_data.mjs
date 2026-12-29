// 锻造主窗 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写
// 第七十三步, forge 子面板第一步):
// 把旧 ForgeView 赋值规则喂
// ForgeViewSkin (869x558, 2098B:
// 右侧 kbg 底+forgeList 三列
// TileLayout (ItemBaseSkin) +
// forge_bg/obtain(forge_huode) +
// oneGrp(forge_equip1+itemQua
// quality_0+itemIcon 11000) +
// rewardList 五列 TileLayout
// (ForgeRewardItemSkin, 皮肤默认
// 隐藏) + txt_get + 底部六钮
// recycle/bulkRecycle/
// historyRecord/forge/forgeTen/
// rule Btn9Skin)。本窗无
// dragDropUI (父 ForgeWin/
// BaptismWin 壳另步), name=
// language_System33「锻造」。
// 规则核旧 main.min.js
// app.ForgeView (构造/
// childrenCreated/onGetProps/
// initMaterial/open/updaView/
// refeshReward/onTouch/
// onMenuClick/close) +
// app.ItemBase.dataChanged +
// app.ForgeRewardItem.dataChanged
// + GetPropsView.getPropsTxt +
// language_Common_35/36、
// language_Tips21/22:
// - childrenCreated: forgeList
//   渲染器 ItemBase、rewardList
//   渲染器 ForgeRewardItem; 动态
//   建 useMaterial/curHave 两
//   QuickLabel (皮肤外, x187
//   y369/399 size18 textWidth271
//   色 16758867 描边1 居中);
//   obtain/itemQua/itemIcon/
//   rewardList/txt_get 全隐藏,
//   getPropsTxt(txt_get,
//   ForgeBaseConfig.itemID),
//   initMaterial()。真实
//   ForgeBaseConfig itemID=263
//   金刚石/one=10/ten=100/
//   forgeonelevel=forgetenlevel
//   =999 (照实, 非笔误);
//   GetItemRouteConfig[263] 无行
//   -> txt_get 恒隐藏。
// - initMaterial: itemID 真才走:
//   StdItems 行 && one 才赋
//   useMaterial=「锻造一次消耗
//   %s个%s」(10个金刚石),
//   itemCount=背包拥有量 (注入),
//   curHave=「您当前拥有%s颗」
//   (单位恒「颗」不随材料);
//   行缺/one 假时 useMaterial
//   残留不清空, curHave 照赋;
//   itemID 假两签全不赋。
//   ForgeBaseConfig 整表缺失时
//   childrenCreated 在
//   getPropsTxt 入参处抛错,
//   initMaterial 不跑
//   (threwStage 显形)。
// - open 只绑六钮+发 19/3 拉
//   概率档, 本层以 probabilityID
//   注入 refeshReward(e):
//   ForgeConfig[e].showRewards
//   喂 forgeList (真实 1/2/3 档
//   19/22/25 件), 行缺/无
//   showRewards 赋空数组;
//   probabilityID 存原值
//   (19/3 回 <=0 时旧写 undefined,
//   本层以 null 表 undefined,
//   ruleArr[probabilityID-1]
//   取不到 ruleId=null)。
//   ruleArr=[24,25,26] 写死。
// - updaView(e) 19/2 奖励:
//   空数组什么都不做 (显隐
//   残留); 恰 1 件: rewardList
//   隐、oneGrp/obtain/itemQua/
//   itemIcon 显, id 真且
//   StdItems 行存在才赋
//   itemQua=quality_<showQuality>
//   (getter 缺省 0)、itemIcon
//   .itemID=id、source=icon+"" ,
//   否则来源残留; >1 件:
//   oneGrp 隐、rewardList/
//   obtain 显、rewardList 喂
//   全数组 (itemQua/itemIcon
//   显隐不碰残留)。close 不清
//   任何赋值 (残留 prev)。
// - ItemBase (showRewards 项
//   {id,type,count}): type=0 查
//   StdItems 赋 itemBg=quality_
//   <showQuality>、itemIcon=
//   icon+""、itemCount=count>1
//   才 overLength 折算否则空、
//   imgNuBg=iseffect?yan_<n>:""
//   显隐随之、itemEff 特效只
//   透出不播; 行缺全残留皮肤
//   默认 (quality_1/11000/30);
//   type!=0 走货币图标分支
//   (真实 showRewards 全 type0,
//   本层只透出 currency 分支
//   不编造图标)。bestEquip/
//   starLabel/compareImg 恒隐。
// - ForgeRewardItem (奖励项):
//   StdItems 行存在才赋 itemBg/
//   itemIcon, count 从不显示;
//   行缺残留皮肤默认。
// - 六钮只透出意图不复刻:
//   recycle 开 BagView+
//   BagRecycleView、bulkRecycle
//   开 ForgeFunMenuView
//   (language_System30 菜单)、
//   historyRecord 开
//   ForgeRecordView、rule 按
//   ruleArr 开 RuleView、
//   forge/forgeTen 门槛链
//   (BagRemainConfig[8|9] 缺行
//   静默、背包余量不过弹
//   bagtips、等级<999 弹
//   Tips22「%s级开启锻造功能」、
//   材料<one/ten 弹 Tips21
//   「材料不足」且单锻额外
//   onGetProps、齐了发 19/2
//   times 1|10) 见
//   forgeClickIntent。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/残留/未赋值计数显形。

import { resolveSource }
  from "./exml.mjs";

export const FORGE_RULE_ARR = [24, 25, 26];
export const FORGE_BUTTONS = [
  "recycle", "bulkRecycle",
  "historyRecord", "forge",
  "forgeTen", "rule"];
export const FORGE_QUICK_LABELS = {
  useMaterial: { x: 187, y: 369 },
  curHave: { x: 187, y: 399 },
  size: 18, textWidth: 271,
  textColor: 16758867, textStroke: 1,
  textAlign: "center",
};

const itemBaseData = (tables, item) => {
  const base = {
    kind: "forgeShow",
    id: item?.id ?? null,
    type: item?.type ?? null,
    count: item?.count ?? null,
    assigned: false,
    bgSource: "quality_1",
    iconSource: "11000",
    countText: "30",
    imgNuSource: null,
    imgNuVisible: false,
    itemEff: null,
    currency: false,
  };
  if (!item) return base;
  if (item.type !== 0) {
    // 货币分支图标查表未核,
    // 只透出不编造
    return { ...base, currency: true,
      countText: item.count > 1
        ? String(item.count) : "" };
  }
  const row = tables?.stdItemRow
    ? tables.stdItemRow(item.id) : null;
  if (!row) return base;
  return {
    ...base, assigned: true,
    bgSource: `quality_${row.showQuality}`,
    iconSource: `${row.icon}`,
    countText: item.count > 1
      ? String(item.count) : "",
    imgNuSource: row.iseffect
      ? `yan_${row.iseffect}` : "",
    imgNuVisible: !!row.iseffect,
    itemEff: row.itemEff ?? null,
  };
};

const rewardItemData = (tables, item) => {
  const row = item?.id != null
    && tables?.stdItemRow
    ? tables.stdItemRow(item.id) : null;
  return {
    kind: "forgeReward",
    id: item?.id ?? null,
    type: item?.type ?? null,
    count: item?.count ?? null,
    assigned: !!row,
    bgSource: row
      ? `quality_${row.showQuality}`
      : "quality_1",
    iconSource: row ? `${row.icon}` : "11000",
  };
};

// tables: ConfigTables 形
// (forgeBaseConfig/forgeConfigRow/
// stdItemRow/getItemRouteRow/
// bagRemainRow); opened=false
// 未 childrenCreated 皮肤默认态;
// probabilityID=null 表 19/3
// 回 <=0 写成 undefined;
// rewards=null 未收到 19/2,
// 数组为 updaView 入参;
// itemCount 背包材料拥有量注入;
// prev=close 后重开残留。
export function forgeSkinData({
  tables = null, opened = true,
  probabilityID = 1, rewards = null,
  itemCount = 0, sectionOpenDay = 0,
  prev = null,
} = {}) {
  const data = {
    opened,
    probabilityID,
    ruleId: FORGE_RULE_ARR[
      probabilityID - 1] ?? null,
    base: null, baseMissing: false,
    threwStage: null,
    materialId: null, materialName: null,
    one: null, ten: null,
    itemCount: prev?.itemCount ?? 0,
    useMaterialText:
      prev?.useMaterialText ?? null,
    useMaterialAssigned: false,
    curHaveText: prev?.curHaveText ?? null,
    curHaveAssigned: false,
    txtGetVisible: true, txtGetText: "",
    txtGetAssigned: false,
    obtainVisible: true,
    oneGrpVisible: true,
    itemQuaVisible: true,
    itemIconVisible: true,
    rewardListVisible: false,
    itemQuaSource:
      prev?.itemQuaSource ?? "quality_0",
    itemIconSource:
      prev?.itemIconSource ?? "11000",
    itemIconItemID:
      prev?.itemIconItemID ?? null,
    singleAssigned: false,
    showItems: prev?.showItems ?? [],
    showAssigned: false,
    rewardItems: prev?.rewardItems ?? [],
    rewardState: "none",
    buttons: [...FORGE_BUTTONS],
  };
  if (!opened) {
    data.unassigned = 5;
    return data;
  }
  // childrenCreated 隐藏五处
  data.obtainVisible = false;
  data.itemQuaVisible = false;
  data.itemIconVisible = false;
  data.rewardListVisible = false;
  data.txtGetVisible = false;
  const base = tables?.forgeBaseConfig
    ? tables.forgeBaseConfig() : null;
  if (!base) {
    data.baseMissing = true;
    data.threwStage = "forgeBaseConfig";
    data.unassigned = 5;
    return data;
  }
  data.base = base;
  data.materialId = base.itemID ?? null;
  data.one = base.one ?? null;
  data.ten = base.ten ?? null;
  // getPropsTxt(txt_get, itemID)
  const route = tables?.getItemRouteRow
    ? tables.getItemRouteRow(base.itemID)
    : null;
  if (route && !(route.openParam
        && sectionOpenDay
          < route.openParam.openDay)
      && route.Route && route.itemstr) {
    data.txtGetVisible = true;
    data.txtGetText = route.itemstr;
    data.txtGetAssigned = true;
  }
  // initMaterial
  if (base.itemID) {
    const row = tables?.stdItemRow
      ? tables.stdItemRow(base.itemID)
      : null;
    data.materialName = row?.name ?? null;
    if (row && base.one) {
      data.useMaterialText =
        `锻造一次消耗${base.one}个`
        + `${row.name}`;
      data.useMaterialAssigned = true;
    }
    data.itemCount = itemCount;
    data.curHaveText =
      `您当前拥有${itemCount}颗`;
    data.curHaveAssigned = true;
  }
  // refeshReward(probabilityID)
  const cfg = probabilityID != null
    && tables?.forgeConfigRow
    ? tables.forgeConfigRow(probabilityID)
    : null;
  data.showItems = (cfg?.showRewards ?? [])
    .map((it) => itemBaseData(tables, it));
  data.showAssigned = true;
  data.showRowMissing = !cfg;
  // updaView(rewards)
  if (Array.isArray(rewards)
      && rewards.length > 0) {
    if (rewards.length === 1) {
      data.rewardState = "single";
      data.rewardListVisible = false;
      data.oneGrpVisible = true;
      data.obtainVisible = true;
      data.itemQuaVisible = true;
      data.itemIconVisible = true;
      const id = rewards[0]?.id;
      const row = id && tables?.stdItemRow
        ? tables.stdItemRow(id) : null;
      if (row) {
        data.itemQuaSource =
          `quality_${row.showQuality}`;
        data.itemIconItemID = row.id;
        data.itemIconSource = `${row.icon}`;
        data.singleAssigned = true;
      }
    } else {
      data.rewardState = "multi";
      data.oneGrpVisible = false;
      data.rewardListVisible = true;
      data.obtainVisible = true;
      data.rewardItems = rewards.map(
        (it) => rewardItemData(tables, it));
    }
  } else if (Array.isArray(rewards)) {
    data.rewardState = "empty";
  }
  data.unassigned =
    (data.useMaterialAssigned ? 0 : 1)
    + (data.curHaveAssigned ? 0 : 1)
    + (data.txtGetAssigned ? 0 : 1);
  return data;
}

// 六钮点击透出: 不开窗不发包,
// 门槛链照旧 onTouch 顺序。
export function forgeClickIntent(
    data, button, {
      tables = null, level = 0,
      bagCapacityOk = true,
    } = {}) {
  if (!data?.opened) return null;
  const base = data.base ?? {};
  switch (button) {
  case "recycle":
    return { kind: "openBagRecycle",
      reproduced: false };
  case "bulkRecycle":
    return { kind: "openForgeFunMenu",
      reproduced: false };
  case "historyRecord":
    return { kind: "openForgeRecord",
      reproduced: false };
  case "rule":
    return data.ruleId != null
      ? { kind: "openRule",
          ruleId: data.ruleId,
          reproduced: false }
      : null;
  case "forge":
  case "forgeTen": {
    const ten = button === "forgeTen";
    const remain = tables?.bagRemainRow
      ? tables.bagRemainRow(ten ? 9 : 8)
      : null;
    if (!remain) return null;
    if (!bagCapacityOk)
      return { kind: "bagTips",
        text: remain.bagtips ?? null,
        reproduced: false };
    const needLevel = ten
      ? base.forgetenlevel
      : base.forgeonelevel;
    const needCount = ten
      ? base.ten : base.one;
    if (!needCount || !needLevel)
      return null;
    if (level < needLevel)
      return { kind: "levelTips",
        text: "|C:0xff7700&T:"
          + `${needLevel}级开启锻造功能|`,
        reproduced: false };
    if (data.itemCount < needCount)
      return { kind: "materialTips",
        text: "|C:0xff7700&T:材料不足|",
        // 单锻材料不足额外
        // onGetProps, 十锻没有
        getProps: !ten,
        reproduced: false };
    return { kind: "sendForge",
      times: ten ? 10 : 1,
      reproduced: false };
  }
  default:
    return null;
  }
}

export function forgeListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "forgeList")
      return (data?.showItems ?? []).map(
        (d) => ({ data: d,
          skinName: "ItemBaseSkin" }));
    if (id === "rewardList")
      return (data?.rewardItems ?? []).map(
        (d) => ({ data: d,
          skinName: "ForgeRewardItemSkin" }));
    return null;
  };
}

export function forgeSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// obtain/oneGrp/itemQua/itemIcon/
// rewardList/txt_get 显隐与来源 +
// 六钮 action + 双列表项子节点;
// useMaterial/curHave 是皮肤外
// QuickLabel, 只在 oneGrp 上
// runtimeData 透出文案与坐标;
// 最后按父链重算
// effectiveVisible。
export function applyForgeSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    showItems: 0, rewardItems: 0,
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
  setVisible(need("obtain"),
    data.obtainVisible);
  const oneGrp = need("oneGrp");
  setVisible(oneGrp, data.oneGrpVisible);
  if (oneGrp) oneGrp.runtimeData = {
    ...(oneGrp.runtimeData ?? {}),
    useMaterialText: data.useMaterialText,
    curHaveText: data.curHaveText,
    quickLabels: FORGE_QUICK_LABELS };
  const qua = need("itemQua");
  setVisible(qua, data.itemQuaVisible);
  setImage(qua, data.itemQuaSource);
  const icon = need("itemIcon");
  setVisible(icon, data.itemIconVisible);
  setImage(icon, data.itemIconSource);
  if (icon) icon.runtimeData = {
    ...(icon.runtimeData ?? {}),
    itemID: data.itemIconItemID,
    singleAssigned: data.singleAssigned };
  setVisible(need("rewardList"),
    data.rewardListVisible);
  const txtGet = need("txt_get");
  setVisible(txtGet, data.txtGetVisible);
  setLabel(txtGet, data.txtGetText, {
    assigned: data.txtGetAssigned });
  need("forgeList");
  need("scroller");
  for (const b of FORGE_BUTTONS) {
    const btn = need(b);
    if (btn) btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      action: b,
      ruleId: b === "rule"
        ? data.ruleId : undefined };
  }
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind === "forgeShow") {
      stats.showItems++;
      setVisible(r, true);
      setImage(childOf(r, "itemBg"),
        r.data.bgSource);
      setImage(childOf(r, "itemIcon"),
        r.data.iconSource);
      setLabel(childOf(r, "itemCount"),
        r.data.countText);
      setImage(childOf(r, "imgNuBg"),
        r.data.imgNuSource);
      setVisible(childOf(r, "imgNuBg"),
        r.data.imgNuVisible);
      setVisible(childOf(r, "bestEquip"),
        false);
      setVisible(childOf(r, "starLabel"),
        false);
      setVisible(childOf(r, "compareImg"),
        false);
    } else if (r.data.kind
        === "forgeReward") {
      stats.rewardItems++;
      setVisible(r, true);
      setImage(childOf(r, "itemBg"),
        r.data.bgSource);
      setImage(childOf(r, "itemIcon"),
        r.data.iconSource);
    } else continue;
    r.runtimeData = {
      ...(r.runtimeData ?? {}),
      id: r.data.id, type: r.data.type,
      count: r.data.count,
      assigned: r.data.assigned };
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
