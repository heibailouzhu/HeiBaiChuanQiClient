// 时装装备提示窗
// TipsEquipFashionView 1:1
// 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十三步,
// tips/common 系统第十二步):
// 把旧 TipsEquipFashionView
// 赋值规则喂
// TipsEquipFashionSKin
// (根无宽高, strGrp width334
// touchEnabled=false +
// 9s_tipsbg/imgBg
// bag_piliangbg_1
// scale9 13,89,2,0/9s_tipsk
// scale9 8,8,12,12 三图
// 四边全铺 bottom-4 +
// nameLab "" y10 left15
// size22 0xf0b500 stroke2 +
// 无 id 组 hc0 top-84
// VerticalLayout gap-29
// (fashionImg 默认
// sz_show_005_0_png +
// bindLab "" size20 width300
// 0xffffff lineSpacing4
// stroke2) + effGrp x1)。
// 选窗理由: 上一步下一步
// 其余 tips 首选
// EquipFashion; 核旧
// main.min.js 确有全类
// app.TipsEquipFashionView
// (计数4: 管理器分流/
// 类定义/reflect) 与皮肤
// TipsEquipFashionSKin.exml,
// 未做过, 故做本窗;
// InsuffResources/
// EquipContrast/StarLevel
// 亦存在留后续。
// 核旧 main.min.js 全类
// (基类 app.TipsBase):
// - 构造: skinName=
//   TipsEquipFashionSKin,
//   iFbP 真 touchEnabled=
//   touchChildren=true,
//   假全 false (覆写基类
//   全关); inItFunction
//   空。构造不改任何文案/
//   图 (皮肤默认空名/空
//   bind/sz_show_005_0_png
//   空态残留)。
// - 上游分流: TipsType
//   TIPS_FASHION=12, 管理器
//   LJzNt 先 closeTips,
//   pop 本窗 updateStr(s,a,
//   TIPS_EQUIP=2) (第三参
//   恒 2 非 12, 第四参不传
//   a=0), addChild; 物品
//   图标侧 StdItems 行
//   fashionTips 真才选
//   TIPS_FASHION 否则
//   TIPS_EQUIP, data 为
//   userItem/TradeLineData
//   传 data 本体, 否则传
//   StdItems 行。closeTips:
//   close()+Naoc 摘除+
//   ObjectPool.push 复用。
// - updateStr(i,n,s,a):
//   s 默认 null, a 默认 0;
//   i 假整窗不动且不跑
//   onResizeUI (全残留)。
//   i 为 userItem/
//   TradeLineData: s==
//   TIPS_ROLE_EQUIP(5) 才
//   r=getItemDataBySeries
//   (i.series,a), s==
//   TIPS_EQUIP(2) 才 r=i
//   (两 if 非 else; s 其余
//   r undefined 全残留只
//   定位); r&&r.wItemId
//   才 splitData=r 并查
//   StdItems[wItemId]=l,
//   l 假除 splitData 外
//   全残留。l 真:
//   imgBg.visible=false,
//   showQuality>0 才
//   visible=true 且 source=
//   bag_piliangbg_+quality;
//   type<100&&quality>1 才
//   itemMc (不存在才 pop
//   MovieClip scale1
//   touch 关 blend ADD
//   addChild effGrp) 并
//   playFileEff(eff_kuang+
//   quality,-1); 条件不中
//   旧 itemMc 不销毁残留。
//   h=staitcAttrs 副本,
//   u=getBestAttrs(r)
//   (topLine 非空才按
//   |/, 拆 +Number 化,
//   空回 [] 恒真值)。
//   bagType==1 (已穿戴):
//   nameLab=|C:GOODS_COLOR
//   [quality]&T:name
//   (staitcAttrs&&topLine
//   非空&&u 时加 " [极]")|
//   (死变量 c=15774976
//   先赋后覆); o 同条件
//   getAllAttrs(getTotal
//   Attrs(h,u)) (配对
//   splice 互删 value2=
//   洗炼值, 复用兵魂步
//   tipsSoulTotalAttrs),
//   否则 staitcAttrs 真
//   getAllAttrs(原数组),
//   假 o 停 ""。suitId>0
//   o+="\n"+getEquipSuit
//   Attr(suitId,a)。
//   wStar>0: o+="\n|C:
//   0xf1ed02&T:[锻造属性]|",
//   先赋 bindLab=qYVI(o),
//   starGrp 不存在才建
//   (x15 y=bindLab.height
//   +44 width300
//   VerticalLayout gap9
//   addChild strGrp; 本窗
//   gap9 与兵魂 gap-2 行
//   内不同), 每次新加行
//   f (width300
//   HorizontalLayout gap0)
//   + wStar 个 TipsStar
//   Level (wStar<=6 图
//   forge_xx1 否则
//   common_xx, vis 恒
//   true else 死分支) +
//   Label (size20 width300
//   stroke2 lineSpacing4)
//   赋 qYVI(M): M=
//   getStarlvAttr(l.id,
//   wStar) (UpstarConfig
//   [id] 整表缺失读
//   [wStar] 抛错, bindLab
//   与星行已上屏标签未
//   赋值定位未跑; 行在
//   attribute 缺失 for-in
//   不抛回 ""), M 非空
//   +"\n", dup 假且
//   sourceStr 非空才
//   M+=sourceStr+"\n"
//   (dup 真短路; sourceStr
//   undefined 时 ""!=
//   undefined 真拼
//   "undefined\n" 照录),
//   M+=getOtherAttr。
//   wStar<=0: o+="\n",
//   同 dup/sourceStr,
//   o+=getOtherAttr,
//   bindLab=qYVI(o);
//   旧 starGrp 不清残留。
//   bagType!=1: openDay
//   limit 真且开服天数
//   <=limit 才 o+=
//   "|C:0x28ee01&T:{limit-
//   天数+1}天后可以使用|\n"
//   (Common_214 %s 替换),
//   o+=setAttr(l) (见下,
//   内含 imgBg/itemMc/
//   nameLab/fashionImg
//   二次赋值), dup>1 时
//   iFbP 真: bindLab 先赋,
//   !splitBtn&&splitData
//   .btCount>1 才建
//   splitBtn (Btn9Skin
//   label"拆 分" name
//   "tipsview" x113
//   y=bindLab.height+300
//   TOUCH_TAP splitFun);
//   iFbP 假 o+="按Ctrl+
//   左键进行数量拆分"
//   (language_Tips7 无
//   换行) 再赋 bindLab;
//   dup<=1 直接赋。
//   末尾 iFbP&&!useItemBtn
//   &&l.isShowUseBtn 才建
//   useItemBtn (Btn9Skin
//   label"使 用" name
//   "tipsview" x=splitBtn
//   ?186:113 y=bindLab
//   .height+300, splitBtn
//   在则其 x 改 39,
//   useItemFun); bagType
//   两分支都走此段。
// - i 为 StdItems 行:
//   packageType==1:
//   imgBg/itemMc 同上,
//   nameLab=|C:色&T:name|
//   (无 [极]), staitcAttrs
//   真 o=getAllAttrs(副本),
//   suitId>0 o+="\n"+套装
//   (a 恒默认 0), o 非空
//   +"\n", I=getItemUseCond
//   (conds) 非空+"\n" +
//   desc+"\n" + "|C:
//   0x0066ff&T:"+bagType
//   文案+bind 文案+"|\n"
//   (S 初值 "" 拼接照录),
//   bindLab=qYVI(o+I)。
//   packageType!=1:
//   o=setAttr(i), dup>1
//   o+=Tips7, bindLab 赋;
//   本分支不建 split/use
//   按钮 (与 userItem
//   分支不同照录)。
//   i 为其它类型: 除定位
//   外全残留。
// - setAttr(e): imgBg/
//   itemMc/nameLab 同上;
//   fashionTips 真: 含
//   "sz" 才玩家/propSet
//   真时 fashionImg=
//   fashionTips+"_"+sex+
//   "_png" (玩家缺失不赋
//   残留), 不含 sz 直接
//   fashionTips+"_png";
//   type127/131/133:
//   desc+"\n" + 蓝字
//   bagType+"  "+bind
//   (双空格照录); 128/
//   129: 绿字 getSlow
//   Medicine(staitcAttrs)
//   (type0 条查 BuffConf
//   [value] hpMpArr[type]
//   +value+"\n", hpMpArr=
//   ["","HP +","","MP +"])
//   +desc+蓝字 bagType;
//   130: 绿字 getShunHui
//   Medicine (玩家真才
//   逐条 hpMpArr[type]+
//   value, 速度药>0 加
//   "(药品回复率提升+
//   floor(value*药/1e4))",
//   玩家缺失回 ""); 其余
//   desc+蓝字 bagType。
//   staitcAttrs 缺失时
//   128/129/130 读 .length
//   抛错 (nameLab/
//   fashionImg 已赋值,
//   bindLab 残留定位未跑)。
// - getAllAttrs: type 属
//   5/9/11/13/15/17/19/
//   21/23/25/27 入基础组
//   其余特殊组; 基础组
//   "|C:0xf1ed02&T:[基础
//   属性]|\n"+逐行
//   getItemAttStrByType
//   (attr,组) 非空+"\n";
//   特殊组 "\n|C:0xf1ed02
//   &T:[特殊属性]|\n"+
//   "|C:0x78fff5&T:行|\n"
//   (复用 soulAttrLine
//   无色变体=meridian
//   AttrLine 口径)。
// - getEquipSuitAttr:
//   SuitItemCfg[suitId]
//   缺失回 ""; NeedItemId
//   逐件 getAllEquip
//   (a=0 自己/a!=0 他人)
//   判定已穿, StdItems
//   行在才拼名 (已穿
//   0x28ee01 绿计数 s++,
//   未穿 0x808080 灰);
//   套装属性行色
//   getSuitAttrColor
//   (floor(id/100),id%100,
//   suitnum) (初值
//   8421504 被覆);
//   头 "|C:0xf1ed02&T:
//   [套装属性](s/suitnum)|
//   \n"+件名+属性行。
// - getOtherAttr: useCond
//   非空+"\n" + desc+"\n"
//   + 蓝字 (topLine 非空
//   【极品】+bagType+bind)。
// - getItemUseCond: conds
//   假回 ""; 逐条 cond
//   1等级/2性别/3职业/
//   4沙巴克城主专属/5战力/
//   6转生/7转生之下/8VIP
//   (空分支只留分隔换行)/
//   9内功/10加入行会才可
//   使用, 不满足 0xe50000
//   红否则 0xffffff, 玩家
//   缺失恒白; 非末条后
//   +"\n" (含未知 cond)。
// - getItemBagType:
//   packageType1【装备】/
//   type127,131【材料】/
//   128,129【慢回药品】/
//   130【瞬回药品】/132
//   【传送卷轴】/133
//   【多倍经验】/其余
//   【材料】。bindByType:
//   denyDeal/denySell
//   皆假【可交易】, 仅
//   denySell【可交易】
//   【不可寄售】, 其余 ""。
// - splitFun: open
//   BagItemSplitView
//   (splitData)+closeTips;
//   useItemFun: onUseItem
//   (splitData) (无数量
//   参)+closeTips; intent
//   只透出不真发/不开窗。
// - close(...args) 入参
//   全忽略: nameLab.text=
//   "", bindLab.text="",
//   starGrp 在才 Naoc 并
//   置 null, splitBtn 在
//   才 Naoc+置 null 且
//   splitData=null (无
//   splitBtn 时 splitData
//   不清残留照录),
//   useItemBtn 在才 Naoc
//   置 null, itemMc 在才
//   destroy 置 null;
//   imgBg 可见/source、
//   fashionImg、xy/位置
//   全残留。
// - 基类 onResizeUI(i,n):
//   i 真才在 updateStr
//   末尾跑, xy={x,y}
//   定位并按舞台宽高
//   钳制 (x+width>舞台宽
//   则 x=舞台宽-width,
//   y 同理); xy 缺失读
//   .x 抛错在赋值后。
// 本窗无红点/无第三方上报/
// 无外链 (全类+调用方核)。
// 未核清: bindLab 自动高度
// (starGrp/按钮 y 依赖它)/
// strGrp 高度与根宽高来源/
// iFbP 判定来源/getAllEquip
// 与 getSuitAttrColor 判定
// (回调注入, 缺省套装色
// 8421504 显形)/SuitItemCfg
// 未接 ConfigTables
// (suitCfgFor 注入, 缺省
// 回 "" 显形)/generateText
// Flow1 与 qYVI 段样式
// (复用 ruleRichSegments)/
// text="" 是否连带清
// textFlow/Naoc 入池残留,
// 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";
import {
  TIPS_USE_ITEM_GOODS_COLOR,
} from "./tips_use_item_skin_data.mjs";
import { soulAttrLine }
  from "./soldier_soul_skin_data.mjs";
import { tipsSoulTotalAttrs }
  from "./tips_soldier_soul_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

export {
  TIPS_USE_ITEM_GOODS_COLOR
    as TIPS_EQUIP_FASHION_GOODS_COLOR,
};

const BASIC_TYPES = new Set(
  [5, 9, 11, 13, 15, 17, 19,
   21, 23, 25, 27]);
const HP_MP_ARR =
  ["", "HP +", "", "MP +"];

export function
    tipsEquipFashionBagType(row) {
  return 1 == row.packageType
    ? "【装备】"
    : 127 == +row.type
      || 131 == +row.type
      ? "【材料】"
    : 128 == +row.type
      || 129 == +row.type
      ? "【慢回药品】"
    : 130 == +row.type
      ? "【瞬回药品】"
    : 132 == +row.type
      ? "【传送卷轴】"
    : 133 == +row.type
      ? "【多倍经验】"
    : "【材料】";
}

export function
    tipsEquipFashionBindByType(row) {
  let i = "";
  if (!row.denyDeal && !row.denySell)
    i = "【可交易】";
  else if (!row.denyDeal && row.denySell)
    i = "【可交易】【不可寄售】";
  return i;
}

// player: {level,sex,job,power,
// circle,meridians,guildLevel}
// 全缺省 null=玩家/propSet
// 缺失恒白。
export function
    tipsEquipFashionUseCond(
    conds, player = null) {
  let i = "";
  if (conds) for (let s = 0;
      s < conds.length; s++) {
    const c = conds[s];
    const red = (bad) => player
      && bad ? "0xe50000" : "0xffffff";
    switch (c.cond) {
    case 1:
      i += "|C:" + red(player
        && player.level < c.value)
        + "&T:穿戴等级：" + c.value
        + "级|";
      break;
    case 2:
      i += "|C:" + red(player
        && player.sex != c.value)
        + "&T:穿戴性别：" + c.value
        + "|";
      break;
    case 3:
      i += "|C:" + red(player
        && player.job != c.value)
        + "&T:职业要求：" + c.value
        + "|";
      break;
    case 4:
      i += "沙巴克城主专属";
      break;
    case 5:
      i += "|C:" + red(player
        && player.power < c.value)
        + "&T:玩家战力：" + c.value
        + "|";
      break;
    case 6:
      i += "|C:" + red(player
        && player.circle < c.value)
        + "&T:转生要求：" + c.value
        + "转|";
      break;
    case 7:
      i += "|C:" + red(player
        && player.circle > c.value)
        + "&T:转生要求：" + c.value
        + "转之下|";
      break;
    case 8:
      break;
    case 9:
      i += "|C:" + red(player
        && player.meridians < c.value)
        + "&T:内功要求：" + c.value
        + "级|";
      break;
    case 10:
      i += "|C:" + red(player
        && player.guildLevel < c.value)
        + "&T:加入行会才可使用|";
      break;
    }
    if (s != conds.length - 1)
      i += "\n";
  }
  return i;
}

function allAttrs(attrs) {
  const basic = [], special = [];
  for (const k in attrs) {
    const o = attrs[k];
    if (BASIC_TYPES.has(o.type))
      basic.push(o);
    else special.push(o);
  }
  let s = "";
  if (basic.length > 0) {
    s = "|C:0xf1ed02&T:[基础属性]|\n";
    for (const a of basic) {
      const line = soulAttrLine(a, basic);
      if (line !== "") s += line + "\n";
    }
  }
  if (special.length > 0) {
    s += "\n|C:0xf1ed02&T:[特殊属性]|\n";
    for (const a of special) {
      const line = soulAttrLine(a, special);
      if (line !== "")
        s += "|C:0x78fff5&T:" + line
          + "|\n";
    }
  }
  return s;
}

function bestAttrs(item) {
  const i = [];
  if ("" != item.topLine
      && undefined != item.topLine) {
    for (const seg of
        String(item.topLine).split("|")) {
      const a = seg.split(",");
      i.push({ type: +a[0],
        value: +a[1] });
    }
  }
  return i;
}

// opened=false 未 updateStr
// 空态; closed=true
// updateStr 后 close 残留态;
// input: {kind:"userItem"|
// "tradeLine"|"stdItems"|其它,
// ...} userItem/tradeLine 带
// wItemId/series/btCount/
// bagType/wStar/topLine/
// sourceStr, stdItems 即
// StdItems 行本体;
// tipsType 为 updateStr 第三参
// (上游恒 2), otherType 第四
// 参 (上游不传 0); tables 须
// 有 items Map (整行) 或传
// stdItemFor(id) 整行;
// suitCfgFor/upstarRowsFor/
// buffConfFor 缺省走 tables
// 对应口径或显形缺失;
// roleEquipFor(series,other)
// 为 s==5 查他人/自己装备;
// equipOwned(id,other)/
// suitColorFor(p,u,suitnum,
// other) 套装判定注入;
// sex 为玩家性别 (null=玩家/
// propSet 缺失 sz 图不赋);
// player 见 UseCond;
// sectionOpenDay 开服天数;
// bindLabHeight 布局量测注入;
// prev 为对象池复用残留
// (取上一次返回同名字段)。
// unassigned 口径: nameLab/
// bindLab/imgBg/fashionImg
// 本次未赋各计 1 (空态 4,
// close 在 updateStr 后跑
// 清名/bind 计已赋, 本次
// 已赋 imgBg/fashionImg
// 残留值另字段透出)。
export function
    tipsEquipFashionSkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 334, height: 0 },
  opened = true,
  closed = false,
  prev = {},
  tables = null,
  stdItemFor = null,
  suitCfgFor = null,
  upstarRowsFor = null,
  buffConfFor = null,
  roleEquipFor = null,
  equipOwned = null,
  suitColorFor = null,
  tipsType = 2,
  otherType = 0,
  iFbP = false,
  sex = null,
  player = null,
  sectionOpenDay = 0,
  bindLabHeight = 0,
} = {}) {
  const everOpened = opened || closed;
  const stdItem = (id) => stdItemFor
    ? stdItemFor(id)
    : tables?.items?.get?.(id)
      ?? tables?.stdItemRow?.(id)
      ?? null;
  let nameText = prev.nameText ?? "";
  let nameRaw = prev.nameRaw ?? null;
  let bindText = prev.bindText ?? "";
  let bindRaw = prev.bindRaw ?? null;
  let nameSegments =
    prev.nameSegments ?? [];
  let bindSegments =
    prev.bindSegments ?? [];
  let nameAssigned = false;
  let bindAssigned = false;
  let imgBgVisible =
    prev.imgBgVisible ?? true;
  let imgBgSource = prev.imgBgSource
    ?? "bag_piliangbg_1";
  let imgBgAssigned = false;
  let fashionImgSource =
    prev.fashionImgSource
    ?? "sz_show_005_0_png";
  let fashionAssigned = false;
  let itemMc = prev.itemMc ?? null;
  let starRows = [...(prev.starRows ?? [])];
  let starGrpY = prev.starGrpY ?? null;
  let splitBtn = prev.splitBtn ?? null;
  let useItemBtn = prev.useItemBtn ?? null;
  let splitData = prev.splitData ?? null;
  let curXy = prev.xy ?? null;
  let x = prev.x ?? null;
  let y = prev.y ?? null;
  let threw = false;
  let throwStage = null;
  let branch = null;
  const setName = (raw) => {
    nameRaw = raw;
    const rich = ruleRichSegments(raw);
    nameText = rich.text;
    nameSegments = rich.segments;
    nameAssigned = true;
  };
  const setBind = (raw) => {
    bindRaw = raw;
    const rich = ruleRichSegments(raw);
    bindText = rich.text;
    bindSegments = rich.segments;
    bindAssigned = true;
  };
  const setImgBgMc = (row) => {
    imgBgVisible = false;
    if (row.showQuality > 0) {
      imgBgVisible = true;
      imgBgSource = "bag_piliangbg_"
        + row.showQuality;
    }
    imgBgAssigned = true;
    if (row.type < 100
        && row.showQuality > 1) {
      if (!itemMc)
        itemMc = { scale: 1,
          touchEnabled: false,
          blendMode: "add" };
      itemMc = { ...itemMc,
        eff: "eff_kuang"
          + row.showQuality,
        loop: -1 };
    }
  };
  const suitAttr = (suitId, other) => {
    const cfg = suitCfgFor
      ? suitCfgFor(suitId)
      : tables?.suitItemCfg?.[suitId]
        ?? null;
    if (!cfg) return "";
    let s = 0, a = "", f = "";
    for (const k in cfg.NeedItemId) {
      const needId = cfg.NeedItemId[k];
      const owned = equipOwned
        ? equipOwned(needId, other)
        : null;
      const h = stdItem(needId);
      if (owned) {
        if (h) a += "|C:0x28ee01&T:"
          + h.name + "|\n";
        s += 1;
      } else if (h)
        a += "|C:0x808080&T:" + h.name
          + "|\n";
    }
    const color = suitColorFor
      ? suitColorFor(
          Math.floor(suitId / 100),
          suitId % 100, cfg.suitnum,
          other)
      : 8421504;
    const g = [];
    for (const k in cfg.attr)
      g.push(cfg.attr[k]);
    for (const attr of g) {
      const line = soulAttrLine(attr, g);
      if (line !== "")
        f += "|C:" + color + "&T:"
          + line + "|\n";
    }
    return "|C:0xf1ed02&T:[套装属性]("
      + s + "/" + cfg.suitnum + ")|\n"
      + a + f;
  };
  const otherAttr = (row, item) => {
    let n = "";
    const cond = tipsEquipFashionUseCond(
      row.conds, player);
    if (cond) n += cond + "\n";
    if (row.desc) n += row.desc + "\n";
    let s = "";
    if ("" != item.topLine
        && undefined != item.topLine)
      s = "【极品】";
    s = "|C:0x0066ff&T:" + s
      + tipsEquipFashionBagType(row)
      + tipsEquipFashionBindByType(row)
      + "|\n";
    return n + s;
  };
  const setAttr = (e) => {
    let i = "";
    setImgBgMc(e);
    const color =
      TIPS_USE_ITEM_GOODS_COLOR[
        e.showQuality];
    setName("|C:" + color + "&T:"
      + e.name + "|");
    if (e.fashionTips) {
      if (e.fashionTips.indexOf("sz")
          != -1) {
        if (sex != null) {
          fashionImgSource =
            e.fashionTips + "_" + sex
            + "_png";
          fashionAssigned = true;
        }
      } else {
        fashionImgSource =
          e.fashionTips + "_png";
        fashionAssigned = true;
      }
    }
    if (127 == e.type || 131 == e.type
        || 133 == e.type) {
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "  "
        + tipsEquipFashionBindByType(e)
        + "|\n";
    } else if (128 == e.type
        || 129 == e.type) {
      // staitcAttrs 缺失读
      // .length 抛错照录
      let med = "";
      for (let k = 0;
          k < e.staitcAttrs.length; k++)
        if (0 == e.staitcAttrs[k].type) {
          const buff = buffConfFor
            ? buffConfFor(
                e.staitcAttrs[k].value)
            : tables?.buff?.(
                e.staitcAttrs[k].value)
              ?? null;
          if (buff)
            med += HP_MP_ARR[buff.type]
              + buff.value + "\n";
        }
      i = "|C:0x2eb52d&T:" + med + "|\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "|\n";
    } else if (130 == e.type) {
      let med = "";
      for (let k = 0;
          k < e.staitcAttrs.length; k++) {
        if (player) {
          const speed =
            player.speedMedicine ?? 0;
          if (speed > 0)
            med += HP_MP_ARR[
                e.staitcAttrs[k].type]
              + e.staitcAttrs[k].value
              + "(药品回复率提升+"
              + Math.floor(
                  e.staitcAttrs[k].value
                  * speed / 1e4)
              + ")\n";
          else
            med += HP_MP_ARR[
                e.staitcAttrs[k].type]
              + e.staitcAttrs[k].value
              + "\n";
        }
      }
      i = "|C:0x2eb52d&T:" + med + "|\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "|\n";
    } else {
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "|\n";
    }
    return i;
  };
  if (everOpened && input) {
    try {
      const kind = input.kind;
      if (kind === "userItem"
          || kind === "tradeLine") {
        branch = kind;
        let r = null;
        if (tipsType
            && tipsType == 5)
          r = roleEquipFor
            ? roleEquipFor(input.series,
                otherType) : null;
        if (tipsType
            && tipsType == 2)
          r = input;
        if (r && r.wItemId) {
          splitData = r;
          const l = stdItem(r.wItemId);
          if (l) {
            branch = kind + ":"
              + (1 == r.bagType
                ? "worn" : "bag");
            setImgBgMc(l);
            const h = [];
            if (l.staitcAttrs)
              for (const a of
                  l.staitcAttrs) h.push(a);
            const u = bestAttrs(r);
            let o = "";
            if (1 == r.bagType) {
              const color =
                TIPS_USE_ITEM_GOODS_COLOR[
                  l.showQuality];
              const top = l.staitcAttrs
                && "" != r.topLine
                && undefined != r.topLine
                && u;
              setName("|C:" + color
                + "&T:" + l.name
                + (top ? " [极]" : "")
                + "|");
              if (top)
                o = allAttrs(
                  tipsSoulTotalAttrs(h, u));
              else if (l.staitcAttrs)
                o = allAttrs(l.staitcAttrs);
              if (l.suitId > 0) {
                o += "\n";
                o += suitAttr(l.suitId,
                  otherType);
              }
              if (r.wStar > 0) {
                o += "\n";
                o += "|C:0xf1ed02&T:"
                  + "[锻造属性]|";
                setBind(o);
                if (starGrpY === null)
                  starGrpY =
                    bindLabHeight + 44;
                const stars = [];
                for (let k = 1;
                    k <= r.wStar; k++)
                  stars.push({
                    img: r.wStar <= 6
                      ? "forge_xx1"
                      : "common_xx",
                    vis: true });
                const row = { stars,
                  labelRaw: null,
                  labelText: null,
                  labelSegments: [] };
                starRows.push(row);
                const rows = upstarRowsFor
                  ? upstarRowsFor(l.id)
                  : tables?.upstarRows?.(
                      l.id) ?? null;
                if (!rows) {
                  throwStage = "starConfig";
                  throw new TypeError(
                    "UpstarConfig row"
                    + " missing");
                }
                const starRow = rows[r.wStar];
                let m = "";
                if (starRow) {
                  const arr = [];
                  for (const k in
                      starRow.attribute)
                    arr.push(
                      starRow.attribute[k]);
                  for (const attr of arr) {
                    const line =
                      soulAttrLine(attr, arr);
                    if (line !== "")
                      m += "|C:0xf133ff&T:"
                        + line + "|\n";
                  }
                }
                if (m !== "") m += "\n";
                if (!l.dup
                    && "" != r.sourceStr)
                  m += r.sourceStr + "\n";
                m += otherAttr(l, r);
                row.labelRaw = m;
                const rich =
                  ruleRichSegments(m);
                row.labelText = rich.text;
                row.labelSegments =
                  rich.segments;
              } else {
                o += "\n";
                if (!l.dup
                    && "" != r.sourceStr)
                  o += r.sourceStr + "\n";
                o += otherAttr(l, r);
                setBind(o);
              }
            } else {
              if (l.openDaylimit
                  && sectionOpenDay
                    <= l.openDaylimit)
                o += "|C:0x28ee01&T:"
                  + (l.openDaylimit
                    - sectionOpenDay + 1)
                  + "天后可以使用|\n";
              o += setAttr(l);
              if (l.dup > 1) {
                if (iFbP) {
                  setBind(o);
                  if (!splitBtn
                      && splitData.btCount
                        > 1)
                    splitBtn = {
                      skinName: "Btn9Skin",
                      label: "拆 分",
                      name: "tipsview",
                      x: 113,
                      y: bindLabHeight + 300 };
                } else {
                  o += "按Ctrl+左键进行"
                    + "数量拆分";
                  setBind(o);
                }
              } else setBind(o);
            }
            if (iFbP && !useItemBtn
                && l.isShowUseBtn) {
              useItemBtn = {
                skinName: "Btn9Skin",
                label: "使 用",
                name: "tipsview",
                x: splitBtn ? 186 : 113,
                y: bindLabHeight + 300 };
              if (splitBtn)
                splitBtn = { ...splitBtn,
                  x: 39 };
            }
          }
        }
      } else if (kind === "stdItems") {
        branch = "stdItems:"
          + (1 == input.packageType
            ? "equip" : "item");
        let o = "";
        if (1 == input.packageType) {
          setImgBgMc(input);
          const color =
            TIPS_USE_ITEM_GOODS_COLOR[
              input.showQuality];
          setName("|C:" + color + "&T:"
            + input.name + "|");
          if (input.staitcAttrs)
            o = allAttrs(
              input.staitcAttrs.concat());
          if (input.suitId > 0) {
            o += "\n";
            o += suitAttr(input.suitId, 0);
          }
          if (o !== "") o += "\n";
          let extra = "";
          const cond =
            tipsEquipFashionUseCond(
              input.conds, player);
          if (cond !== "")
            extra += cond + "\n";
          if (input.desc)
            extra += input.desc + "\n";
          extra += "|C:0x0066ff&T:"
            + tipsEquipFashionBagType(
                input)
            + tipsEquipFashionBindByType(
                input)
            + "|\n";
          o += extra;
          setBind(o);
        } else {
          o += setAttr(input);
          if (input.dup > 1)
            o += "按Ctrl+左键进行"
              + "数量拆分";
          setBind(o);
        }
      } else branch = "other";
      // 基类 onResizeUI: xy 缺失
      // 读 .x 抛错在赋值后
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
          || bindAssigned
          ? "xyOrMedicine" : "input";
      curXy = prev.xy ?? null;
      x = prev.x ?? null;
      y = prev.y ?? null;
    }
  }
  if (closed && everOpened) {
    nameText = "";
    nameRaw = "";
    nameSegments = [];
    nameAssigned = true;
    bindText = "";
    bindRaw = "";
    bindSegments = [];
    bindAssigned = true;
    starRows = [];
    starGrpY = null;
    if (splitBtn) {
      splitBtn = null;
      splitData = null;
    }
    useItemBtn = null;
    itemMc = null;
  }
  const unassigned =
    (nameAssigned ? 0 : 1)
    + (bindAssigned ? 0 : 1)
    + (imgBgAssigned ? 0 : 1)
    + (fashionAssigned ? 0 : 1);
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    threw,
    throwStage,
    branch,
    skinName: "TipsEquipFashionSKin",
    touchEnabled: !!iFbP,
    touchChildren: !!iFbP,
    tipsType,
    otherType,
    nameText,
    nameRaw,
    nameSegments,
    nameAssigned,
    bindText,
    bindRaw,
    bindSegments,
    bindAssigned,
    imgBgVisible,
    imgBgSource,
    imgBgAssigned,
    fashionImgSource,
    fashionAssigned,
    itemMc,
    starRows,
    starGrpY,
    starCount: starRows.reduce(
      (a, r) => a + r.stars.length, 0),
    splitBtn,
    useItemBtn,
    splitData,
    xy: curXy,
    x,
    y,
    size,
    stage,
    redDots: 0,
    unassigned,
  };
}

// splitBtn/useItemBtn 意图:
// 只透出不真开窗/不真发包;
// 两按钮 name 同为 tipsview
// 靠各自监听区分照录。
export function
    tipsEquipFashionClickIntent(
    data, target) {
  if (target === "splitBtn")
    return { kind: "split",
      open: "BagItemSplitView",
      splitData: data?.splitData
        ?? null,
      closeTips: true,
      reproduced: false };
  if (target === "useItemBtn")
    return { kind: "useItem",
      onUseItem: data?.splitData
        ?? null,
      closeTips: true,
      reproduced: false };
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsEquipFashionListItemsFor(data) {
  return () => null;
}

export function
    tipsEquipFashionSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "input"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// nameLab/bindLab text 赋富
// 文本纯文本 (段记
// runtimeData), imgBg
// visible/source、
// fashionImg source 按当前值
// 赋 (未赋残留皮肤默认/上次
// 亦透出), strGrp 记定位/
// 星行/按钮/itemMc; 清单
// Image source 与 fashionImg/
// imgBg 当前 source 按
// resIndex 核命中。
export function
    applyTipsEquipFashionSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    nameAssigned: data.nameAssigned,
    bindAssigned: data.bindAssigned,
    imgBgAssigned: data.imgBgAssigned,
    fashionAssigned:
      data.fashionAssigned,
    nameText: data.nameText,
    bindText: data.bindText,
    imgBgVisible: data.imgBgVisible,
    imgBgSource: data.imgBgSource,
    fashionImgSource:
      data.fashionImgSource,
    starRowCount: data.starRows.length,
    starCount: data.starCount,
    splitBtn: data.splitBtn,
    useItemBtn: data.useItemBtn,
    branch: data.branch,
    sourceHit: 0, sourceMissing: 0,
    fashionHit: null,
    imgBgHit: null,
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
    branch: data.branch,
    closed: data.closed,
    threw: data.threw,
    throwStage: data.throwStage,
    starGrpY: data.starGrpY,
    starRows: data.starRows,
    splitBtn: data.splitBtn,
    useItemBtn: data.useItemBtn,
    splitData: data.splitData,
    touchEnabled: data.touchEnabled };
  const eff = need("effGrp");
  if (eff) eff.runtimeData = {
    ...(eff.runtimeData ?? {}),
    itemMc: data.itemMc };
  const nameLab = need("nameLab");
  if (nameLab) {
    if (nameLab.label)
      nameLab.label = {
        ...nameLab.label,
        text: data.nameText };
    nameLab.runtimeData = {
      ...(nameLab.runtimeData ?? {}),
      text: data.nameText,
      raw: data.nameRaw,
      segments: data.nameSegments,
      assigned: data.nameAssigned };
  }
  const bindLab = need("bindLab");
  if (bindLab) {
    if (bindLab.label)
      bindLab.label = {
        ...bindLab.label,
        text: data.bindText };
    bindLab.runtimeData = {
      ...(bindLab.runtimeData ?? {}),
      text: data.bindText,
      raw: data.bindRaw,
      segments: data.bindSegments,
      assigned: data.bindAssigned };
  }
  const imgBg = need("imgBg");
  if (imgBg) {
    imgBg.visible = data.imgBgVisible;
    if (imgBg.image)
      imgBg.image = { ...imgBg.image,
        source: data.imgBgSource };
    imgBg.source = data.imgBgSource;
    imgBg.runtimeData = {
      ...(imgBg.runtimeData ?? {}),
      visible: data.imgBgVisible,
      source: data.imgBgSource,
      assigned: data.imgBgAssigned };
  }
  const fashion = need("fashionImg");
  if (fashion) {
    if (fashion.image)
      fashion.image = {
        ...fashion.image,
        source: data.fashionImgSource };
    fashion.source =
      data.fashionImgSource;
    fashion.runtimeData = {
      ...(fashion.runtimeData ?? {}),
      source: data.fashionImgSource,
      assigned: data.fashionAssigned };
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
    stats.fashionHit = !!resolveSource(
      resIndex, data.fashionImgSource);
    stats.imgBgHit = !!resolveSource(
      resIndex, data.imgBgSource);
  }
  return stats;
}
