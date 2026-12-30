// 装备对比提示窗
// TipsEquipContrastView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十五步,
// tips/common 系统第十四步):
// 把旧 TipsEquipContrastView
// 赋值规则喂
// TipsEquipContrastSkin
// (双栏各 334 宽, Horizontal
// Layout gap4, 左栏 x0 右栏
// x342/left350; 每栏 9s_tipsbg
// + imgBg bag_piliangbg_1
// scale9 + 9s_tipsk 三层底 +
// effGrp + nameLab y10 left15
// size22 0xf0b500 stroke2 +
// Scroller y32 width334
// maxHeight500 内 strGrp>bindLab
// y8 left15 width300 size20
// lineSpacing4 stroke2; 右栏
// 多 com_yizhuangbei「已装备」
// top13 right4)。
// 选窗理由: 上一步下一步首选
// EquipContrast/StarLevel,
// 本窗为双栏对比大窗, 星星
// 子件 TipsStarLevel 随本窗
// createStar 一并核 (25x23,
// forge_xx1/common_xx 两图,
// starLvVis 恒 true)。
// 核旧 main.min.js 全类
// app.TipsEquipContrastView
// (构造/inItFunction 空/
// updateStr/getAttrs/
// getAllAttrs/getEquipSuitAttr/
// getEquipResonanceAttr/
// getStarlvAttr/getOtherAttr/
// createStar/close, 基类
// app.TipsBase; 管理器
// TIPS_EQUIPCONTRAST 分支
// ObjectPool.pop 后
// updateStr(s, a, r), r 为
// 已装备件):
// - 构造: skinName=
//   TipsEquipContrastSkin;
//   iFbP 真 touchEnabled/
//   touchChildren=true (手机),
//   假全关且两 Scroller
//   maxHeight=10000 (桌面,
//   皮肤默认 500 照录)。
// - updateStr(i, n, s): i 与
//   s 任一假值整窗不动 (不
//   定位不赋值全残留); 否则
//   先基类 onResizeUI(i, n),
//   xy=n, data=i; 两件
//   StdItems 任一缺失则止于此
//   (已定位, 文案/底图/星组
//   全残留)。齐全才赋值,
//   末尾 onResizeUI(null, n)
//   再定位一次 (双定位照录),
//   两 Scroller scrollV=0,
//   垂直滚动条 autoVisibility
//   与 visible 全关。
// - imgBg1/2 先 visible=false,
//   showQuality>0 才 visible
//   并 source=bag_piliangbg_
//   {q} (q<=0 source 残留
//   皮肤 _1)。品质框特效
//   itemMc1 条件左件 type<100
//   且左 q>1; itemMc2 条件
//   误用左件 type<100 且右
//   q>1 (右件 type 不查,
//   怪癖照录): 不存在才
//   ObjectPool.pop MovieClip
//   scale1 touch 关 blendMode
//   ADD 挂 effGrp, 每次
//   playFileEff(eff_kuang{q},
//   -1 无限); 条件不满足旧
//   itemMc 不销毁继续播残留。
// - nameLab/2.textFlow=
//   generateTextFlow1("|C:"+
//   GOODS_COLOR[q]+"&T:"+name
//   + (topLine 松散非空
//   (""!=v && undefined!=v,
//   null/0/"" 走 else) ?
//   " [极]" : "")+"|")
//   (language_Omission_txt133
//   =极; q 越界 GOODS_COLOR
//   undefined 拼进文案照录)。
// - 属性: staitcAttrs 逐条
//   副本 + AttributeData.
//   getBestAttrs(item) (topLine
//   松散非空才按 | 再 , 拆
//   +Number 化, 坏段 NaN 不丢)
//   喂 getAttrs(静态, 洗炼,
//   item, 栏号): topLine 非空
//   getTotalAttrs 合并 (同
//   type 配对相加 value2=
//   洗炼值, 复用 tipsSoul-
//   TotalAttrs), 否则静态
//   concat 副本; getAllAttrs
//   分基础 (type 5/9/11/13/
//   15/17/19/21/23/25/27,
//   标题 [基础属性] 0xf1ed02,
//   行不带色) 与特殊 (其余,
//   标题 [特殊属性], 行
//   0x78fff5 包裹), 行文复用
//   soulAttrLine (getItemAtt-
//   StrByType 无色口径), 空行
//   不入。基础段空则无标题,
//   特殊段标题前带 \n。
// - 套装 suitId>0: a+="\n"+
//   getEquipSuitAttr (SuitItem-
//   Cfg 缺失回 ""; NeedItemId
//   逐件 getAllEquip 真值绿
//   0x28ee01 计数, 假值灰
//   0x808080, StdItems 缺失
//   不出名但真值仍计数;
//   标题 [套装属性](n/suitnum)
//   0xf1ed02, 属性行色
//   getSuitAttrColor 注入,
//   缺省 8421504 显形);
//   resonanceId 真值独立查
//   (逗号表达式, 与套装无关):
//   ResonanceItemCfg 缺失或
//   equips 缺失回 "", 按当前
//   equips wItemId 命中首个
//   attr 组 (后命中覆盖 r,
//   循环不 break 外层照录),
//   非空才 a+="\n[内功共鸣]\n"
//   +行 (0x78fff5)。
// - a+="\n" 后 wStar>0:
//   a+="[锻造属性]|" (无尾
//   换行) 赋 bindLab 后
//   createStar; 否则 dup 真值
//   短路不拼 sourceStr, dup
//   假且 ""!=sourceStr 才拼
//   sourceStr+"\n" (sourceStr
//   undefined 时 ""!=undefined
//   真, 拼 "undefined\n" 照录),
//   再 getOtherAttr 赋 bindLab。
// - getOtherAttr: getItemUse-
//   Cond(conds) 非空 +"\n"
//   (复用 tipsEquipFashion-
//   UseCond), desc 真值
//   +desc+"\n", 蓝行 0x318aff
//   = (topLine 非空 ?
//   【极品】(language_Common_2)
//   : "") + getItemBagType +
//   getItemBindByType + "\n"
//   (复用 fashion 两助手)。
// - createStar(栏, item, cfg):
//   starGrp{栏} 不存在才建
//   (x15, y=bindLab.height+12
//   只创建时定, width300,
//   VerticalLayout gap9, 挂
//   strGrp); 每次新加一行
//   (width300 HorizontalLayout
//   gap0) + wStar 个
//   TipsStarLevel (wStar<=6
//   图 forge_xx1, >6 图
//   common_xx; 循环 o<=wStar
//   使 vis 恒 true) + Label
//   (size20 width300 stroke2
//   lineSpacing4) 赋
//   getStarlvAttr(cfg.id,wStar)
//   (UpstarConfig[id] 缺失读
//   [wStar] 抛错, bindLab 与
//   星行已上屏, 标签未赋值,
//   二次定位未跑; 行缺失回
//   "", 属性行 0xf133ff 包裹)
//   + 非空补 "\n" + dup/
//   sourceStr 同上 + otherAttr。
//   不 close 重复 updateStr
//   星行只增不减累积照录。
// - close(...args): 入参忽略,
//   nameLab/nameLab2/bindLab1/
//   bindLab2 text="", starGrp1/2
//   存在才 Naoc 移除置 null,
//   itemMc1/2 存在才 destroy
//   置 null; imgBg visible/
//   source、xy、data 全残留。
// 无按钮/红点/第三方上报/外链。
// 未核清: bindLab 自动高度
// (starGrp y 依赖)/onResizeUI
// 定位精确坐标 (舞台尺寸
// 来源)/getSuitAttrColor 与
// getAllEquip 判定 (注入)/
// SuitItemCfg/ResonanceItemCfg
// 未接 ConfigTables (注入)/
// generateTextFlow1 与 qYVI
// 段样式 (复用 ruleRich-
// Segments)/text="" 是否连带
// 清 textFlow, 显形未赋值
// 不编造。
import { resolveSource }
  from "./exml.mjs";
import {
  TIPS_USE_ITEM_GOODS_COLOR,
} from "./tips_use_item_skin_data.mjs";
import { soulAttrLine }
  from "./soldier_soul_skin_data.mjs";
import { tipsSoulTotalAttrs,
  tipsSoulBestAttrs }
  from "./tips_soldier_soul_skin_data.mjs";
import {
  tipsEquipFashionUseCond,
  tipsEquipFashionBagType,
  tipsEquipFashionBindByType,
} from "./tips_equip_fashion_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

export {
  TIPS_USE_ITEM_GOODS_COLOR
    as TIPS_EQUIP_CONTRAST_GOODS_COLOR,
};

const BASIC_TYPES = new Set(
  [5, 9, 11, 13, 15, 17, 19,
   21, 23, 25, 27]);

// 旧松散非空: ""!=v &&
// undefined!=v (null/0/""
// 均假)
const looseNonEmpty = (v) =>
  "" != v && undefined != v;

function allAttrs(attrs) {
  const basic = [], special = [];
  for (const o of attrs)
    (BASIC_TYPES.has(o.type)
      ? basic : special).push(o);
  let s = "";
  if (basic.length > 0) {
    s = "|C:0xf1ed02&T:[基础属性]|\n";
    for (const o of basic) {
      const a = soulAttrLine(o, basic);
      if (a !== "") s += a + "\n";
    }
  }
  if (special.length > 0) {
    s += "\n|C:0xf1ed02&T:[特殊属性]|\n";
    for (const o of special) {
      const a = soulAttrLine(o, special);
      if (a !== "")
        s += "|C:0x78fff5&T:" + a + "|\n";
    }
  }
  return s;
}

function suitAttr(side) {
  const cfg = side.suitCfg;
  if (!cfg) return "";
  let n = 0, s = "";
  for (const k in cfg.NeedItemId) {
    const needId = cfg.NeedItemId[k];
    const owned =
      (side.ownedIds ?? [])
        .includes(needId);
    const name =
      side.needNames?.[needId];
    if (owned) {
      if (name)
        s += "|C:0x28ee01&T:" + name + "|\n";
      n += 1;
    } else if (name)
      s += "|C:0x808080&T:" + name + "|\n";
  }
  const color = side.suitColor ?? 8421504;
  const c = [];
  for (const k in cfg.attr)
    c.push(cfg.attr[k]);
  let m = "";
  for (const o of c) {
    const d = soulAttrLine(o, c);
    if (d !== "")
      m += "|C:" + color + "&T:" + d + "|\n";
  }
  return "|C:0xf1ed02&T:[套装属性]("
    + n + "/" + cfg.suitnum + ")|\n"
    + s + m;
}

function resonanceAttr(side) {
  const cfg = side.resonanceCfg;
  const equips = side.equips;
  if (!cfg || !equips) return "";
  let r = [];
  for (const o of cfg.attr)
    for (const e of equips)
      if (e.wItemId == o.itemid) {
        r = o.attr;
        break;
      }
  let n = "";
  for (const o of r) {
    const i = soulAttrLine(o, r);
    if (i !== "")
      n += "|C:0x78fff5&T:" + i + "|\n";
  }
  return n;
}

function otherAttr(side) {
  const { item, cfg } = side;
  let n = "";
  const cond = tipsEquipFashionUseCond(
    cfg.conds, side.player ?? null);
  if (cond !== "") n += cond + "\n";
  if (cfg.desc) n += cfg.desc + "\n";
  const s = looseNonEmpty(item.topLine)
    ? "【极品】" : "";
  n += "|C:0x318aff&T:" + s
    + tipsEquipFashionBagType(cfg)
    + tipsEquipFashionBindByType(cfg)
    + "|\n";
  return n;
}


// imgBg/itemMc/name 头部:
// 旧顺序两栏头部全赋完才
// getAttrs, 左栏抛错右栏
// 头部已上屏照录。
function headOf(side, prevSide,
    leftType) {
  const { item, cfg } = side;
  const q = cfg.showQuality;
  const imgBgVisible = q > 0;
  const imgBgSource = imgBgVisible
    ? "bag_piliangbg_" + q
    : prevSide?.imgBgSource
      ?? "bag_piliangbg_1";
  const mcCond = leftType < 100
    && q > 1;
  const itemMc = mcCond
    ? { eff: "eff_kuang" + q,
        loop: -1, scale: 1,
        blendMode: "ADD",
        touchEnabled: false,
        reused: !!prevSide?.itemMc }
    : prevSide?.itemMc ?? null;
  const color =
    TIPS_USE_ITEM_GOODS_COLOR[q];
  const nameRaw = "|C:" + color
    + "&T:" + cfg.name
    + (looseNonEmpty(item.topLine)
      ? " [极]" : "") + "|";
  const nameRich =
    ruleRichSegments(nameRaw);
  return { imgBgVisible, imgBgSource,
    itemMc, nameRaw,
    nameText: nameRich.text,
    nameSegments: nameRich.segments };
}

// side: {item:{wItemId,topLine,
// wStar,sourceStr}, cfg:
// StdItems 行或 null, suitCfg,
// resonanceCfg, upstarRows
// (UpstarConfig[id] 或 null),
// ownedIds, needNames,
// suitColor, equips, player,
// bindLabHeight}
function sideData(side, prevSide,
    leftType, isRight, state,
    head) {
  const { item, cfg } = side;
  const q = cfg.showQuality;
  const { imgBgVisible, imgBgSource,
    itemMc, nameRaw, nameText,
    nameSegments } = head;
  // getAttrs
  const statics = [];
  if (cfg.staitcAttrs)
    for (const a of cfg.staitcAttrs)
      statics.push(a);
  const best = looseNonEmpty(item.topLine)
    ? tipsSoulBestAttrs(
        String(item.topLine))
    : [];
  let a;
  if (looseNonEmpty(item.topLine))
    a = allAttrs(tipsSoulTotalAttrs(
      statics.slice(), best.slice()));
  else
    a = allAttrs(statics.concat());
  if (cfg.suitId > 0)
    a += "\n" + suitAttr(side);
  if (cfg.resonanceId) {
    const h = resonanceAttr(side);
    if (h !== "")
      a += "\n|C:0xf1ed02&T:[内功共鸣]|\n"
        + h;
  }
  a += "\n";
  const starRows =
    prevSide?.starRows
      ? prevSide.starRows.slice() : [];
  let starGrpY = prevSide?.starGrpY
    ?? null;
  if (item.wStar > 0) {
    a += "|C:0xf1ed02&T:[锻造属性]|";
    if (starGrpY === null)
      starGrpY =
        (side.bindLabHeight ?? 0) + 12;
    const stars = [];
    for (let o = 1; o <= item.wStar; o++)
      stars.push({
        img: item.wStar <= 6
          ? "forge_xx1" : "common_xx",
        vis: true });
    const row = { stars,
      labelRaw: null, labelText: null,
      labelSegments: [] };
    starRows.push(row);
    if (!side.upstarRows) {
      state.throwStage = isRight
        ? "starConfig2" : "starConfig1";
      state.partial = { nameRaw,
        bindRaw: a, starRows,
        starGrpY, imgBgVisible,
        imgBgSource, itemMc };
      throw new TypeError(
        "UpstarConfig row missing");
    }
    const starRow =
      side.upstarRows[item.wStar];
    let p = "";
    if (starRow) {
      const arr = [];
      for (const k in starRow.attribute)
        arr.push(starRow.attribute[k]);
      for (const o of arr) {
        const line = soulAttrLine(o, arr);
        if (line !== "")
          p += "|C:0xf133ff&T:" + line
            + "|\n";
      }
    }
    if (p !== "") p += "\n";
    if (!cfg.dup
        && "" != item.sourceStr)
      p += item.sourceStr + "\n";
    p += otherAttr(side);
    row.labelRaw = p;
    const rich = ruleRichSegments(p);
    row.labelText = rich.text;
    row.labelSegments = rich.segments;
  } else {
    if (!cfg.dup
        && "" != item.sourceStr)
      a += item.sourceStr + "\n";
    a += otherAttr(side);
  }
  const bindRich = ruleRichSegments(a);
  return {
    wItemId: item.wItemId,
    showQuality: q,
    type: cfg.type,
    imgBgVisible, imgBgSource,
    itemMc,
    nameRaw, nameText,
    nameSegments,
    bindRaw: a, bindText: bindRich.text,
    bindSegments: bindRich.segments,
    starRows, starGrpY,
    textAssigned: true,
  };
}

const emptySide = () => ({
  wItemId: null, showQuality: null,
  type: null, imgBgVisible: true,
  imgBgSource: "bag_piliangbg_1",
  itemMc: null, nameRaw: null,
  nameText: "", nameSegments: [],
  bindRaw: null, bindText: "",
  bindSegments: [], starRows: [],
  starGrpY: null, textAssigned: false,
});

// opened=false 未 updateStr
// 空态; left/right 任一 item
// 假值整窗不动残留 prev;
// cfg 任一缺失只定位残留;
// closed=true updateStr 后
// close 残留态 (文案清/
// 星组与 itemMc 销毁,
// imgBg 残留)。
export function
    tipsEquipContrastSkinData({
  left = null, right = null,
  xy = null, iFbP = false,
  opened = true, closed = false,
  prev = null,
} = {}) {
  const base = {
    skinName: "TipsEquipContrastSkin",
    touchEnabled: !!iFbP,
    touchChildren: !!iFbP,
    scrollerMaxHeight: iFbP ? 500 : 10000,
    redDots: 0,
  };
  if (!opened && !closed) {
    const l = emptySide(), r = emptySide();
    return { ...base, opened: false,
      everOpened: false, closed: false,
      branch: "unopened", left: l,
      right: r, xy: null, dataId: null,
      resizeCalls: 0, threw: false,
      throwStage: null, unassigned: 4 };
  }
  let l = prev?.left ?? emptySide();
  let r = prev?.right ?? emptySide();
  let curXy = prev?.xy ?? null;
  let dataId = prev?.dataId ?? null;
  let branch = prev?.branch ?? "unopened";
  let resizeCalls = 0;
  let threw = false, throwStage = null;
  if (left?.item && right?.item) {
    resizeCalls = 1;
    curXy = xy;
    dataId = left.item.wItemId;
    if (left.cfg && right.cfg) {
      const state = {};
      try {
        const headL = headOf(left, l,
          left.cfg.type);
        const headR = headOf(right, r,
          left.cfg.type);
        state.headL = headL;
        state.headR = headR;
        l = sideData(left, l,
          left.cfg.type, false, state,
          headL);
        r = sideData(right, r,
          left.cfg.type, true, state,
          headR);
        branch = "contrast";
        resizeCalls = 2;
      } catch {
        threw = true;
        throwStage = state.throwStage;
        branch = "threw:" + throwStage;
        // 抛错前已上屏部分照录:
        // 左栏完成则左新右残留,
        // 右栏抛则右部分上屏
        if (throwStage === "starConfig1")
          r = { ...r, ...state.headR,
            textAssigned: true };
        if (throwStage === "starConfig2")
          r = { ...r, ...state.partial,
            nameText: ruleRichSegments(
              state.partial.nameRaw).text,
            bindText: ruleRichSegments(
              state.partial.bindRaw).text,
            textAssigned: true };
        else
          l = { ...l, ...state.partial,
            nameText: ruleRichSegments(
              state.partial.nameRaw).text,
            bindText: ruleRichSegments(
              state.partial.bindRaw).text,
            textAssigned: true };
      }
    } else branch = "cfgMissing";
  } else branch = "itemMissing";
  if (closed) {
    const clear = (s) => ({ ...s,
      nameText: "", bindText: "",
      starRows: [], starGrpY: null,
      itemMc: null });
    l = clear(l); r = clear(r);
    branch = "closed";
  }
  const unassigned =
    (l.textAssigned ? 0 : 2)
    + (r.textAssigned ? 0 : 2);
  return { ...base,
    opened: !closed, everOpened: true,
    closed, branch, left: l, right: r,
    xy: curXy, dataId, resizeCalls,
    scrollVReset: resizeCalls === 2,
    scrollBarHidden: resizeCalls === 2,
    threw, throwStage, unassigned };
}

export function
    tipsEquipContrastListItemsFor(data) {
  return () => null;
}

export function
    tipsEquipContrastSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// nameLab/bindLab 两栏赋
// 富文本纯文本, imgBg 显隐/
// source, effGrp 记 itemMc,
// Scroller 记 maxHeight/
// scrollV/滚动条; 静态图按
// resIndex 核 source 命中。
export function
    applyTipsEquipContrastSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    nameAssigned: 0, bindAssigned: 0,
    starRowCount:
      data.left.starRows.length
      + data.right.starRows.length,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const sides = [
    ["nameLab", "bindLab1", "imgBg1",
     "effGrp1", "tips1Scroller",
     data.left],
    ["nameLab2", "bindLab2", "imgBg2",
     "effGrp2", "tips2Scroller",
     data.right],
  ];
  for (const [nameId, bindId, bgId,
      effId, scrollerId, side]
      of sides) {
    const name = need(nameId);
    if (name && side.textAssigned) {
      if (name.label)
        name.label = { ...name.label,
          text: side.nameText };
      name.runtimeData = {
        ...(name.runtimeData ?? {}),
        text: side.nameText,
        raw: side.nameRaw,
        segments: side.nameSegments };
      stats.nameAssigned++;
    }
    const bind = need(bindId);
    if (bind && side.textAssigned) {
      if (bind.label)
        bind.label = { ...bind.label,
          text: side.bindText };
      bind.runtimeData = {
        ...(bind.runtimeData ?? {}),
        text: side.bindText,
        raw: side.bindRaw,
        segments: side.bindSegments,
        starRows: side.starRows,
        starGrpY: side.starGrpY };
      stats.bindAssigned++;
    }
    const bg = need(bgId);
    if (bg) {
      bg.visible = side.imgBgVisible;
      if (bg.image)
        bg.image = { ...bg.image,
          source: side.imgBgSource };
      bg.runtimeData = {
        ...(bg.runtimeData ?? {}),
        source: side.imgBgSource,
        visible: side.imgBgVisible };
    }
    const eff = need(effId);
    if (eff) eff.runtimeData = {
      ...(eff.runtimeData ?? {}),
      itemMc: side.itemMc };
    const scroller = need(scrollerId);
    if (scroller)
      scroller.runtimeData = {
        ...(scroller.runtimeData ?? {}),
        maxHeight:
          data.scrollerMaxHeight,
        scrollVReset: data.scrollVReset,
        scrollBarHidden:
          data.scrollBarHidden };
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
  return stats;
}
