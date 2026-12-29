// 兵魂 tip TipsSoldierSoulView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十七步,
// tips/common 系统第六步):
// 把旧 TipsSoldierSoulView
// 赋值规则喂
// TipsSoldierSoulSkin (根无
// 宽高 + strGrp width=311 无高
// + 底图 9s_bg_2 scale9Grid
// 3,3,24,24 四边全铺 +
// nameLab y=10 left=15 size=22
// textColor=0xF0B500 stroke=2
// 默认文案「霜只哀伤 [9阶]」
// 只/之错字照录 + bindLab
// y=43 left=15 width=281
// size=20 textColor=0xFFFFFF
// lineSpacing=4 stroke=2)。
// 选窗理由: 上一步下一步首选
// 本窗; 依赖兵魂三表
// (soulWeaponLorderConfig/
// soulWeaponLvConfig/
// soulWeaponstarConfig) 与
// getItemAttStrByType 带色变体
// 均已在 soldier_soul 层核过
// (soulAttrLine), 星星子件
// TipsStarLevel 皮肤三节点
// (25x23, common_xx_bg 底 +
// starLv common_xx 25x23
// 默认 visible=false, 两
// setter 直赋 visible/source)。
// TipsEquipView 大窗仍留拆步。
// 核旧 main.min.js 全类
// app.TipsSoldierSoulView
// (基类 app.TipsBase):
// - 构造: weaponID=0, type=0,
//   skinName=TipsSoldierSoul-
//   Skin, 再关 touchEnabled/
//   touchChildren (基类已关
//   重复照录); xy=null 来自
//   基类。
// - 无 inItFunction。
// - updateStr(input, xy):
//   weaponID=input.ID,
//   type=input.TYPE (input
//   缺失读 .ID 抛错在任何赋值
//   前, 全残留)。type==1 取
//   SoldierSoulMgr.weaponInfo
//   [weaponID] (自己, sys58
//   折叠), type==2 取
//   otherPlayerEquips.
//   weaponSoulInfo[weaponID]
//   (查看他人), 其余 type
//   s 恒 undefined。s 真值才
//   赋值, 但末尾基类
//   onResizeUI(weaponID, xy)
//   无条件跑: s 缺失也定位、
//   旧文案/starGrp 全残留
//   (怪癖照录)。
// - nameLab.textFlow=
//   generateTextFlow1(
//   language_SoldierSoul_Text
//   {weaponID}+" ["+soulOrder
//   +"阶]") (1救主灵刃/2剧毒
//   裁决/3霜之哀伤/4血饮狂刀,
//   表外 id 拼 "undefined
//   [x阶]" 照录)。
// - 阶属性: h=soulWeapon-
//   LorderConfig[weaponID]
//   [soulOrder], h&&h.attr
//   才逐条入 l (行缺失 l 空;
//   weaponID 整表缺失读
//   [soulOrder] 抛错在
//   nameLab 已赋值后, bindLab
//   残留)。soulTopLine 满足
//   ""!=v && undefined!=v
//   (松散比较: null/0/"" 走
//   else, 其余走合并) 时
//   getBestAttrs 按 "|" 再
//   "," 拆 +Number 化 (坏段
//   NaN 不丢), getTotalAttrs
//   (l, u): 同 type 配对
//   value 相加、value2=洗炼
//   值, 两数组 splice 互删
//   (l/u 均为本窗副本, 外部
//   不可见), 未配对洗炼条
//   value=value2=原值, 剩余
//   l 拼前 + 配对/未配对拼
//   后再按 type 升序 sort
//   (同 type 序靠 sort 稳定)。
//   o=getAllAttrs(合并后)。
// - soulLv>0: o+="\n|C:
//   0xeee104&T:[升级属性]：
//   {soulLv}级|\n", g=
//   soulWeaponLvConfig
//   [weaponID][soulLv],
//   g&&g.attr 才追加
//   getAllAttrs(attr,1,
//   "0x1affff","0x1affff")。
// - soulStar>0: o+="\n|C:
//   0xeee104&T:[升星属性]|"
//   (无尾换行), 先赋
//   bindLab.textFlow=qYVI(o),
//   后建星组: starGrp 不存在
//   才建 (x=15, y=bindLab.
//   height+44 只在创建时定,
//   width=300, VerticalLayout
//   gap=9, addChild 到
//   strGrp); 每次 updateStr
//   都新加一行 f (width=300,
//   HorizontalLayout gap=-2)
//   + soulStar 个
//   TipsStarLevel (star<=6
//   图 forge_xx1, >6 图
//   common_xx; 循环 _<=
//   soulStar 使 starLvVis
//   恒 true, else 死分支
//   照录) + 一个 Label
//   (size20 width300 stroke2
//   strokeColor0 lineSpacing4)
//   赋 qYVI(getStarlvAttr):
//   soulWeaponstarConfig
//   [weaponID][soulStar] 行
//   缺失回 "", 行在但
//   attribute 缺失读 .length
//   抛错 (bindLab 与星行已
//   上屏, 标签未赋值, 定位
//   未跑)。不 close 重复
//   updateStr 星行只增不减
//   累积 (怪癖照录)。
//   soulStar<=0 只赋
//   bindLab.textFlow=qYVI(o),
//   旧 starGrp 不清残留。
// - getAllAttrs(attrs,i,n,s):
//   逐条 getItemAttStrByType
//   (attr, attrs, i, false,
//   true, n, s) (复用
//   soulAttrLine), 非空才
//   +=行+"\n"。
// - close(...args): 入参全
//   忽略, nameLab.text="",
//   bindLab.text="", starGrp
//   存在才 Naoc 移除并置
//   null; 不清 xy/位置/
//   weaponID/type。管理器
//   TIPS_SOLDIERSOUL=13
//   对象池 pop 后 updateStr,
//   closeTips 后 push 复用;
//   唯一业务调用兵魂图标
//   MOUSE_OVER 传 {ID:
//   weaponID, TYPE: type}
//   + 图标全局坐标, MOUSE_OUT
//   closeTips。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关。
// 未核清: bindLab 自动高度
// (starGrp y 依赖它)/strGrp
// 高度/舞台尺寸来源/
// generateTextFlow1 与 qYVI
// 段样式细节 (复用
// ruleRichSegments 口径)/
// text="" 是否连带清
// textFlow, 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";
import { SOUL_WEAPON_NAMES,
  soulAttrLine }
  from "./soldier_soul_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

// 旧 getTotalAttrs(l, u) 原样:
// 配对 splice 互删, value2=
// 洗炼值, 剩余 l 在前 sort
// type 升序。入参须副本。
export function tipsSoulTotalAttrs(l, u) {
  const n = [];
  for (let s = 0; s < u.length; s++) {
    for (let a = 0; a < l.length; a++) {
      if (u[s].type == l[a].type) {
        n.push({ type: u[s].type,
          value: l[a].value + u[s].value,
          value2: u[s].value });
        l.splice(a, 1);
        u.splice(s, 1);
        s -= 1;
        break;
      }
    }
  }
  for (const x of u)
    n.push({ type: x.type,
      value: x.value, value2: x.value });
  const p = l.concat(n);
  p.sort((a, b) => a.type < b.type ? -1
    : a.type > b.type ? 1 : 0);
  return p;
}

// 旧 getBestAttrs: "|" 再 ","
// 拆, +Number 化, 坏段 NaN
// 保留不丢。
export function tipsSoulBestAttrs(str) {
  return String(str).split("|").map((seg) => {
    const a = seg.split(",");
    return { type: +a[0], value: +a[1] };
  });
}

function allAttrs(attrs, i = 0, n = null,
    s = null) {
  let out = "";
  for (const attr of attrs) {
    const r = soulAttrLine(attr, attrs,
      { n: i, r: n, o: s });
    if (r !== "") out += r + "\n";
  }
  return out;
}

// opened=false 未 updateStr
// 空态 (皮肤默认文案未赋值
// 计 2); closed=true
// updateStr 后 close 残留态;
// prev 为对象池复用残留
// {nameText, bindText, xy,
// starRows, starGrpY};
// ownWeaponInfo/otherWeapon-
// SoulInfo 按 weaponID 索引
// (type1/2 来源); tables 为
// ConfigTables 形 (三行查询
// 缺一即整表缺失抛错口径);
// bindLabHeight 布局量测注入。
export function tipsSoldierSoulSkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 311, height: 0 },
  opened = true,
  closed = false,
  prev = {},
  ownWeaponInfo = {},
  otherWeaponSoulInfo = {},
  tables = null,
  nameFor = null,
  bindLabHeight = 0,
} = {}) {
  let nameText = prev.nameText ?? null;
  let bindText = prev.bindText ?? null;
  let nameRaw = null;
  let bindRaw = null;
  let nameSegments = [];
  let bindSegments = [];
  let nameAssigned = false;
  let bindAssigned = false;
  let threw = false;
  let throwStage = null;
  let weaponID = prev.weaponID ?? 0;
  let type = prev.type ?? 0;
  let infoFound = false;
  let starRows = [...(prev.starRows ?? [])];
  let starGrpY = prev.starGrpY ?? null;
  let curXy = prev.xy ?? null;
  let x = prev.xy?.x ?? null;
  let y = prev.xy?.y ?? null;
  const everOpened = opened || closed;
  if (everOpened) {
    try {
      // input 缺失读 .ID 抛错
      weaponID = input.ID;
      type = input.TYPE;
      let s;
      if (type == 1)
        s = ownWeaponInfo[weaponID];
      else if (type == 2)
        s = otherWeaponSoulInfo[weaponID];
      infoFound = !!s;
      if (s) {
        const name = nameFor
          ? nameFor(weaponID)
          : SOUL_WEAPON_NAMES[weaponID];
        nameRaw = `${name} [${s.soulOrder}阶]`;
        const rich = ruleRichSegments(nameRaw);
        nameText = rich.text;
        nameSegments = rich.segments;
        nameAssigned = true;
        // 整表缺失旧读 [order]
        // 抛错在 nameLab 赋值后
        if (!tables?.soulOrderRow
            || !tables?.soulLevelRow
            || !tables?.soulStarRow) {
          throwStage = "config";
          throw new TypeError(
            "soul config table missing");
        }
        const l = [];
        const h = tables.soulOrderRow(
          weaponID, s.soulOrder);
        if (h && h.attr)
          for (const a of h.attr) l.push(a);
        let o;
        if ("" != s.soulTopLine
            && undefined != s.soulTopLine) {
          const u = tipsSoulBestAttrs(
            s.soulTopLine);
          o = allAttrs(
            tipsSoulTotalAttrs(l, u));
        } else o = allAttrs(l);
        if (s.soulLv > 0) {
          o += "\n";
          o += "|C:0xeee104&T:[升级属性]："
            + `${s.soulLv}级|\n`;
          const g = tables.soulLevelRow(
            weaponID, s.soulLv);
          if (g && g.attr) {
            const d = [];
            for (const a of g.attr) d.push(a);
            o += allAttrs(d, 1,
              "0x1affff", "0x1affff");
          }
        }
        if (s.soulStar > 0) {
          o += "\n";
          o += "|C:0xeee104&T:[升星属性]|";
          bindRaw = o;
          const rich2 = ruleRichSegments(o);
          bindText = rich2.text;
          bindSegments = rich2.segments;
          bindAssigned = true;
          if (starGrpY === null)
            starGrpY = bindLabHeight + 44;
          const stars = [];
          for (let k = 1; k <= s.soulStar; k++)
            stars.push({
              img: s.soulStar <= 6
                ? "forge_xx1" : "common_xx",
              vis: k <= s.soulStar,
            });
          const row = { stars,
            labelRaw: null, labelText: null,
            labelSegments: [] };
          starRows.push(row);
          const nRow = tables.soulStarRow(
            weaponID, s.soulStar);
          let m = "";
          if (nRow) {
            // attribute 缺失读
            // .length 抛错, 星行
            // 已上屏标签未赋值
            if (!nRow.attribute) {
              throwStage = "starConfig";
              throw new TypeError(
                "star attribute missing");
            }
            const arr = [];
            for (const a of nRow.attribute)
              arr.push(a);
            m = allAttrs(arr, 1,
              "0xff1ac2", "0xff1ac2");
          }
          row.labelRaw = m;
          const rich3 = ruleRichSegments(m);
          row.labelText = rich3.text;
          row.labelSegments = rich3.segments;
        } else {
          bindRaw = o;
          const rich2 = ruleRichSegments(o);
          bindText = rich2.text;
          bindSegments = rich2.segments;
          bindAssigned = true;
        }
      }
      // 基类 onResizeUI 无条件
      // 定位 (s 缺失也跑); xy
      // 缺失读 .x 抛错在赋值后
      curXy = { x: xy.x, y: xy.y };
      x = xy.x;
      y = xy.y;
      if (x + size.width > stage.width)
        x = stage.width - size.width;
      if (y + size.height > stage.height)
        y = stage.height - size.height;
    } catch {
      threw = true;
      if (!throwStage)
        throwStage = nameAssigned
          || bindAssigned ? "xy" : "input";
      curXy = prev.xy ?? null;
      x = prev.xy?.x ?? null;
      y = prev.xy?.y ?? null;
    }
  }
  if (closed) {
    nameText = "";
    bindText = "";
    nameSegments = [];
    bindSegments = [];
    nameAssigned = true;
    bindAssigned = true;
    starRows = [];
    starGrpY = null;
  }
  const unassigned = everOpened
    ? (nameAssigned ? 0 : 1)
      + (bindAssigned ? 0 : 1)
    : 2;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    threw,
    throwStage,
    skinName: "TipsSoldierSoulSkin",
    touchEnabled: false,
    touchChildren: false,
    weaponID,
    type,
    infoFound,
    nameText,
    nameRaw,
    nameSegments,
    nameAssigned,
    bindText,
    bindRaw,
    bindSegments,
    bindAssigned,
    starRows,
    starGrpY,
    starCount: starRows.reduce(
      (a, r) => a + r.stars.length, 0),
    xy: curXy,
    x,
    y,
    size,
    stage,
    redDots: 0,
    unassigned,
  };
}

// touch 全关无按钮: 点击只
// 透出无意图, 不复刻。
export function tipsSoldierSoulClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsSoldierSoulListItemsFor(
    data) {
  return () => null;
}

export function tipsSoldierSoulSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// nameLab/bindLab.text 赋富
// 文本纯文本 (段样式与星行
// 记 runtimeData), strGrp 记
// 定位/xy/星组, 静态底图
// 9s_bg_2 按 resIndex 核
// source 命中; 星星子件不在
// 皮肤清单内只计数透出。
export function applyTipsSoldierSoulSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    nameAssigned: false,
    bindAssigned: false,
    segmentCount: data.nameSegments.length
      + data.bindSegments.length,
    starRowCount: data.starRows.length,
    starCount: data.starCount,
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
  const grp = need("strGrp");
  if (grp) grp.runtimeData = {
    ...(grp.runtimeData ?? {}),
    x: data.x, y: data.y,
    xy: data.xy,
    weaponID: data.weaponID,
    type: data.type,
    infoFound: data.infoFound,
    closed: data.closed,
    threw: data.threw,
    throwStage: data.throwStage,
    starGrpY: data.starGrpY,
    starRows: data.starRows,
    touchEnabled: false };
  const nameLab = need("nameLab");
  if (nameLab && data.nameAssigned) {
    if (nameLab.label)
      nameLab.label = { ...nameLab.label,
        text: data.nameText };
    nameLab.runtimeData = {
      ...(nameLab.runtimeData ?? {}),
      text: data.nameText,
      raw: data.nameRaw,
      segments: data.nameSegments };
    stats.nameAssigned = true;
  }
  const bindLab = need("bindLab");
  if (bindLab && data.bindAssigned) {
    if (bindLab.label)
      bindLab.label = { ...bindLab.label,
        text: data.bindText };
    bindLab.runtimeData = {
      ...(bindLab.runtimeData ?? {}),
      text: data.bindText,
      raw: data.bindRaw,
      segments: data.bindSegments };
    stats.bindAssigned = true;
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
