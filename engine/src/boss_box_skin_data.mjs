// 次元宝箱面板 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十二步,
// useItem 目录收官): 把旧
// UseBossBoxView 赋值规则喂给
// UseBossBoxSkin (368x290, 三个
// ItemBaseSkin 宝箱格 + 次元钥匙数 +
// btnUse「*N开启」) 绘制清单。
// 盘点选窗: 剩余目录里 useItem 仅
// 1 皮肤且为完整系统窗 (recycle 是
// 空壳页组、kuafu 加载屏、
// mainServerInfo/caution/gonggao
// 静态文案、microterms 微端不做,
// npc 5/recharge 8/forge 23 更大)。
// 规则核旧 main.min.js
// UseBossBoxView (构造/open/
// updateInfo/updateItem/onSelect/
// playUseEff/onClick/close) +
// getDimensionKey (属性 89
// AP_DIMENSION_KEY) + GOODS_COLOR +
// CommonUtils.overLength + 语言串
// Common_43「开启」/War_Text20
// 「|C:0xff7700&T:%s数量不足|」:
// - 入口: type140 三宝箱物品
//   openUi.view=app.UseBossBoxView
//   (真实 StdItems 1085 次元归属/
//   1086 次元勇斗/1087 次元参与,
//   cost 均 [{type21,id21,count1}]
//   次元钥匙x1, icon 13176/13174/
//   13172, iseffect 120, itemEff
//   4/3/2, 无 showQuality 字段走
//   getter 缺省 0)。
// - 构造: selectIndex=-1, keyNum=0,
//   boxIdList=[1087,1086,1085]
//   (参与/勇斗/归属), boxNumObj={}。
//   open 绑五钮 + 订阅
//   postPlayerChange->updateInfo、
//   背包 8/1·8/3·8/4->updateItem,
//   依次 updateInfo/updateItem,
//   不读 open 入参。
// - updateInfo: getPayer 与 propSet
//   均真值才 keyNum=属性89、
//   LabYaoshiNum=":"+keyNum; 无
//   payer 时皮肤默认「:100」与旧
//   keyNum 残留 (LabYaoshiName
//   「次元钥匙」皮肤静态不赋值)。
// - updateItem 逆序 i=2..0:
//   n=StdItems[boxIdList[i]] 后
//   s=n.name —— 缺行读 name 抛错
//   截断 (已赋的靠后下标保留、
//   自动选不跑); a=背包数
//   getItemCountById(n.id) (用行
//   id 非列表 id); a<boxNumObj[i]
//   (首次 undefined 比较恒假) 播
//   playUseEff (eff_bx 特效), 且
//   选中格 a<=0 置重选标记;
//   boxNumObj[i]=a; box{i}.data=
//   {type0,id:n.id,count:a}
//   (ItemBase 赋 quality_底/icon/
//   yan_iseffect/itemEff 特效),
//   随后 itemCount 覆写 a>0 ?
//   overLength(a) : "" (与
//   ItemBase 自身 count>1 才显
//   不同, 1 个也显「1」);
//   labBox{i}=name.slice(0,2)+
//   "\n"+slice(2), 色
//   GOODS_COLOR[showQuality]
//   (越界 undefined 照录计数)。
// - 自动选: selectIndex==-1 或选中
//   格耗尽需重选时, 再逆序扫
//   i=2..0 首个 a>0 者 onSelect
//   (归属>勇斗>参与优先); 全零
//   不选, selectIndex/btnUse 文案
//   残留旧值 (首次皮肤默认
//   「*2开启」+selectImg 在 box0)。
// - onSelect(e): selectIndex=e,
//   selectImg.x=box{e}.x (皮肤
//   54/154/254; e 越界读 x 抛错,
//   selectIndex 已改、按钮未赋);
//   行 cost[0] 真值才 s=cost.count
//   且 keyNum<s 色 RED 15007744,
//   否则 s=0 色 15064527;
//   btnUse.labelDisplay 富文本
//   "|C:色&T:*s|开启" (只 *s
//   着色, 「开启」在标记外)。
// - onClick: box0/1/2 手选 (零个
//   也可选); btnUse 取
//   boxIdList[selectIndex], 背包
//   有该物品开 UseItemConfirmView
//   (id), 否则提示 War_Text20 填
//   物品名; selectIndex=-1 时
//   StdItems[undefined].name 抛错。
//   closeBtn 关窗; close 销毁
//   useMc/解绑/Naoc, 但
//   selectIndex/boxNumObj/keyNum
//   不清, 重开残留照录 (prev 入参)。
// 交互层不复刻: 点击/确认窗/提示/
// 特效播放/订阅重赋只透出参数。
// 第三方外报审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";

export const BOSS_BOX_IDS =
  [1087, 1086, 1085];
export const BOSS_BOX_X = [54, 154, 254];
export const BOSS_BOX_KEY_PROP = 89;
export const BOSS_BOX_GOODS_COLOR =
  [15064527, 2682369, 26367,
   16718530, 16742144, 15007744];
export const BOSS_BOX_BTN_COLOR =
  15064527;
export const BOSS_BOX_BTN_RED =
  15007744;
export const BOSS_BOX_KEY_NAME =
  "次元钥匙";
export const BOSS_BOX_KEY_DEFAULT =
  ":100";
export const BOSS_BOX_BTN_DEFAULT =
  "*2开启";

// 旧 CommonUtils.overLength:
// <1e5 取整; >1e8 亿 (恰 1e8
// 走万); 其余万, 均截一位小数
export function bossBoxOverLength(e) {
  if (1e5 > e) return Math.floor(e) + "";
  if (e > 1e8)
    return Math.floor(10 * (e / 1e8))
      / 10 + "亿";
  return Math.floor(10 * (e / 1e4))
    / 10 + "万";
}
export function bossBoxFlowText(flow) {
  return flow == null ? null
    : flow.replace(
        /\|C:[^&|]*&T:([^|]*)\|/g, "$1");
}
const hex = (n) => n == null ? null
  : "#" + n.toString(16).padStart(6, "0");

// tables: ConfigTables 形
// (stdItemRow/stdItemsMissing);
// payer: getPayer&&propSet 真值;
// keyNum: 属性 89 直给 (payer 时);
// counts: 背包数 (数组按下标/
// 对象按物品 id/函数 (id,i)),
// null=无数据源计数显形;
// prev*: 上次残留 (close 不清);
// select: open 后手选下标。
export function bossBoxSkinData({
  tables = null, payer = false,
  keyNum = undefined, counts = null,
  prevSelectIndex = -1,
  prevBoxNumObj = {}, prevKeyNum = 0,
  prevBtnFlow = null,
  prevSelectImgX = BOSS_BOX_X[0],
  select = null,
} = {}) {
  const keyAssigned = !!payer;
  const curKeyNum = keyAssigned
    ? (keyNum ?? 0) : prevKeyNum;
  const countFor = (id, i) => {
    if (counts == null) return null;
    if (typeof counts === "function")
      return counts(id, i) ?? 0;
    if (Array.isArray(counts))
      return counts[i] ?? null;
    return counts[id] ?? 0;
  };
  let selectIndex = prevSelectIndex;
  let selectImgX = prevSelectImgX;
  let btnFlow = prevBtnFlow;
  let btnCost = null;
  let btnColor = null;
  let selectThrew = false;
  const onSelect = (e) => {
    selectIndex = e;
    if (BOSS_BOX_X[e] == null) {
      selectThrew = true;
      return false;
    }
    selectImgX = BOSS_BOX_X[e];
    const row = tables?.stdItemRow?.(
      BOSS_BOX_IDS[e]) ?? null;
    let s = 0;
    let n = BOSS_BOX_BTN_COLOR;
    if (row && row.cost && row.cost[0]) {
      s = row.cost[0].count;
      if (curKeyNum < s)
        n = BOSS_BOX_BTN_RED;
    }
    btnCost = s;
    btnColor = n;
    btnFlow = "|C:" + n + "&T:*" + s
      + "|开启";
    return true;
  };

  const boxes = [null, null, null];
  const boxNumObj = { ...prevBoxNumObj };
  const playEff = [];
  let threwAt = null;
  let missingRows = 0;
  let needReselect =
    selectIndex == -1;
  if (counts != null) {
    for (let i = 2; i >= 0; i--) {
      const row = tables?.stdItemRow?.(
        BOSS_BOX_IDS[i]) ?? null;
      if (!row
          || typeof row.name !== "string") {
        // 旧 n.name / s.slice 抛错截断
        threwAt = i;
        missingRows = 1;
        break;
      }
      const a = countFor(row.id, i);
      if (a == null) {
        threwAt = i;
        missingRows = 1;
        break;
      }
      if (a < boxNumObj[i]) {
        playEff.push(i);
        if (selectIndex == i && 0 >= a)
          needReselect = true;
      }
      boxNumObj[i] = a;
      const quality = row.showQuality
        ? row.showQuality : 0;
      const labelColor =
        BOSS_BOX_GOODS_COLOR[quality]
        ?? null;
      boxes[i] = {
        index: i, id: row.id,
        listId: BOSS_BOX_IDS[i],
        name: row.name, count: a,
        countText: a > 0
          ? bossBoxOverLength(a) : "",
        labelText: row.name.slice(0, 2)
          + "\n" + row.name.slice(2),
        labelColor,
        quality,
        bgSource: `quality_${quality}`,
        iconSource: row.icon != null
          ? String(row.icon) : "",
        imgNuSource: row.iseffect
          ? `yan_${row.iseffect}` : "",
        imgNuVisible: !!row.iseffect,
        itemEff: row.itemEff ?? null,
        cost: row.cost ?? null,
      };
    }
  }
  let autoSelected = null;
  if (counts != null && threwAt == null
      && needReselect) {
    for (let i = 2; i >= 0; i--) {
      const a = countFor(
        BOSS_BOX_IDS[i], i);
      if (a > 0) {
        autoSelected = i;
        onSelect(i);
        break;
      }
    }
  }
  if (select != null) onSelect(select);

  const selId = BOSS_BOX_IDS[selectIndex]
    ?? null;
  const selCount = selId != null
    ? countFor(selId, selectIndex)
    : null;
  let click;
  if (selId == null) {
    click = { action: "throw",
      id: null, tipFlow: null };
  } else if (selCount == null) {
    click = { action: null,
      id: selId, tipFlow: null };
  } else if (selCount > 0) {
    click = { action: "confirm",
      view: "UseItemConfirmView",
      id: selId, tipFlow: null };
  } else {
    const row = tables?.stdItemRow?.(selId)
      ?? null;
    click = row
      ? { action: "tip", id: selId,
          tipFlow: "|C:0xff7700&T:"
            + row.name + "数量不足|" }
      : { action: "throw", id: selId,
          tipFlow: null };
  }
  const boxUnassigned =
    boxes.filter((b) => !b).length;
  const itemEffCount = boxes.filter(
    (b) => b?.itemEff).length;
  const labelColorMissing = boxes.filter(
    (b) => b && b.labelColor == null)
    .length;
  const unassigned =
    (keyAssigned ? 0 : 1)
    + boxUnassigned
    + (btnFlow == null ? 1 : 0)
    + itemEffCount + labelColorMissing;
  return {
    keyName: BOSS_BOX_KEY_NAME,
    keyNum: curKeyNum,
    keyAssigned,
    keyText: keyAssigned
      ? ":" + curKeyNum : null,
    keyDefault: BOSS_BOX_KEY_DEFAULT,
    boxes, boxNumObj, playEff,
    threwAt, missingRows,
    stdItemsMissing: tables
      ? !!(tables.stdItemsMissing)
      : true,
    countsMissing: counts == null,
    needReselect, autoSelected,
    selectIndex, selectImgX,
    selectThrew,
    btnFlow,
    btnText: bossBoxFlowText(btnFlow),
    btnDefault: BOSS_BOX_BTN_DEFAULT,
    btnCost, btnColor, click,
    boxUnassigned, itemEffCount,
    labelColorMissing, unassigned,
  };
}

// 本窗无 List, 同形导出供接线
export function bossBoxListItemsFor() {
  return () => null;
}

export function bossBoxSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 钥匙数/
// selectImg.x/三格 ItemBase 子节点/
// labBox 文案色/btnUse labelDisplay;
// 最后按父链重算 effectiveVisible。
export function applyBossBoxSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    boxItems: 0,
    sourceHit: 0, sourceMissing: 0,
    titleAssigned: false,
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
    if (item.label) {
      item.label = { ...item.label, text,
        ...(extra.textColor != null
          ? { textColor: extra.textColor }
          : {}) };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible,
      extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible, ...extra };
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

  for (const id of ["dragDropUI",
      "LabYaoshiName", "LabYaoshiNum",
      "selectImg", "box0", "box1",
      "box2", "labBox0", "labBox1",
      "labBox2", "btnUse", "closeBtn"])
    need(id);
  setLabel(byId("LabYaoshiNum"),
    data.keyText,
    { keyNum: data.keyNum,
      keyAssigned: data.keyAssigned });
  const sel = byId("selectImg");
  if (sel) {
    sel.rect = { ...sel.rect,
      x: data.selectImgX };
    sel.runtimeData = {
      ...(sel.runtimeData ?? {}),
      selectIndex: data.selectIndex,
      x: data.selectImgX };
  }
  for (let i = 0; i < 3; i++) {
    const b = data.boxes[i];
    setLabel(byId(`labBox${i}`),
      b?.labelText ?? null,
      { textColor: hex(b?.labelColor),
        count: b?.count ?? null });
    const host = byId(`box${i}`);
    if (!host || !b) continue;
    stats.boxItems++;
    setImage(childOf(host, "itemBg"),
      b.bgSource);
    setImage(childOf(host, "itemIcon"),
      b.iconSource);
    setLabel(childOf(host, "itemCount"),
      b.countText);
    setImage(childOf(host, "imgNuBg"),
      b.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      b.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      false);
    setVisible(childOf(host, "starLabel"),
      false);
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      type: 0, id: b.id, count: b.count,
      itemEff: b.itemEff,
      playEff: data.playEff.includes(i) };
  }
  const btn = byId("btnUse");
  if (btn) {
    btn.runtimeData = {
      ...(btn.runtimeData ?? {}),
      action: data.click.action,
      click: data.click,
      btnFlow: data.btnFlow,
      btnCost: data.btnCost,
      btnColor: data.btnColor };
    const labelDisplay =
      childOf(btn, "labelDisplay");
    setLabel(labelDisplay, data.btnText,
      { flow: data.btnFlow,
        textColor: hex(data.btnColor) });
    if (data.btnText != null
        && btn.button) {
      btn.button = { ...btn.button,
        label: data.btnText };
    }
  }
  const close = byId("closeBtn");
  if (close) close.runtimeData = {
    ...(close.runtimeData ?? {}),
    action: "close" };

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
