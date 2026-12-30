// 装备提示窗 TipsEquipView
// 1:1 界面赋值层拆步一+二+三+四
// (2026-12-30, 1:1 界面重写
// 第九十八/九十九/一百/
// 一百零一步, tips/common
// 第十七/十八/十九/二十步):
// 大窗拆步, 拆步一做构造/
// inItFunction/updateSurplus
// UseCount/updateStr 入口
// 分流与头部 (splitData/
// itemId/imgBg/itemMc/
// useCountLab+监听+send_8_13
// 意图)/close 清理与残留/
// split-use 意图; 拆步三做
// starGrp 星行+星下标签与
// 拆分/使用按钮创建; 拆步二做
// nameLab/bindLab 正文与
// getAllAttrs/setAttr/
// getOtherAttr (与正文不可
// 分: setAttr 内含 imgBg/
// itemMc/nameLab 二次赋值,
// 更正拆步一「StdItems 非
// package imgBg 全残留」--
// 实际 setAttr 会赋);
// 拆步四做 getEquipSuitAttr
// 套装与 getEquipResonance
// Attr 共鸣 (bodyPending
// 归 0; 表/穿戴源未接时
// pendingSegments 逐段
// 显形不编造)。
// 皮肤 TipsEquipSKin 宽 334:
// 9s_tipsbg 底 + imgBg
// bag_piliangbg_1 (scale9
// 13,89,2,0) + 9s_tipsk 框 +
// effGrp + nameLab「星王项链」
// + tipsScroller (maxHeight
// 500) 内 strGrp>useCountLab/
// bindLab。
// 核旧 main.min.js 全类
// app.TipsEquipView (基类
// TipsBase, 入 ObjectPool,
// 调用方 TipsView 按
// TIPS_EQUIP=2/TIPS_ROLE_
// EQUIP=5 pop 后 updateStr):
// - 构造 skinName=TipsEquip
//   SKin; iFbP 真 touch 双开,
//   假 touch 双关且构造期
//   tipsScroller.maxHeight=
//   1e4 (皮肤 500 被改);
//   inItFunction 空方法。
// - updateStr(i,n,s,a): i
//   falsy 直接返回 (连
//   onResizeUI 都不调);
//   userItem/TradeLineData
//   分支: s==TIPS_ROLE_EQUIP
//   时 r=getItemDataBySeries
//   (i.series,a), s==TIPS_
//   EQUIP 时 r=i, s 不匹配
//   两者 r 保持 undefined
//   静默无赋值 (仍调
//   onResizeUI+scrollV=0);
//   r.wItemId 真才进, 先
//   splitData=r 再查 StdItems
//   [r.wItemId], 查不到 l
//   静默 (splitData 已赋
//   残留照录)。
// - 头部 (两分支复制粘贴):
//   itemId=l.id; imgBg 先
//   visible=false, showQuality
//   >0 才 visible=true+
//   source=bag_piliangbg_+
//   showQuality (<=0 时 source
//   残留上一件); type<100 且
//   showQuality>1 才建/复用
//   itemMc (scale1/touch关/
//   ADD 混合/effGrp 子) 并
//   playFileEff(eff_kuang+
//   showQuality,-1), 条件不
//   满足时旧 itemMc 不停播
//   不移除残留 (close 才
//   destroy); useCountLab.
//   text="" 先清, UseLimit
//   真才 textFlow=绿色
//   「今日剩余次数：」+u
//   (u=surplusUseCount[id],
//   undefined 回退
//   CanUseCount) 并每次
//   addListener(post_8_13)
//   +send_8_13(id) (重复
//   注册是否去重未核清)。
// - StdItems 分支怪癖: 不设
//   splitData (残留旧值,
//   close 才清, split/use
//   意图可能拿残留/null);
//   packageType==1 头部处理
//   imgBg/itemMc, 非 package
//   走 setAttr 同样处理
//   imgBg/itemMc/nameLab
//   (拆步二更正); useCount
//   逻辑与另一分支复制粘贴
//   相同, 且在正文之前。
// - updateSurplusUseCount(e):
//   e==itemId 宽松相等才
//   更新 textFlow, 且不回退
//   CanUseCount -- surplus
//   缺失拼「undefined」
//   与 updateStr 不一致照录。
// - 正文 userItem bagType==1
//   (已穿戴): g=getBestAttrs
//   (r) 在分流前先算 (topLine
//   非空非 undefined 才按
//   |/, 拆 +Number 化, 空回
//   [] 恒真值; topLine 非字
//   符串真值读 .split 抛错,
//   头部已赋 name/bind 残留
//   定位未跑照录); nameLab=
//   |C:GOODS_COLOR[show
//   Quality]&T:name| (死变量
//   d=15774976 先赋后覆,
//   showQuality 越界色拼
//   undefined), staitcAttrs
//   &&topLine 非空非
//   undefined&&g 时名加
//   「 [极]」; o 同条件
//   getAllAttrs(getTotalAttrs
//   (h 副本,g)) (配对 splice
//   互删 value2=洗炼值),
//   否则 staitcAttrs 真
//   getAllAttrs(原数组),
//   假 o 停 ""。suitId>0
//   o+="\n"+getEquipSuitAttr
//   (suitId,a); resonanceId
//   真值才查共鸣 v, v 非空
//   才 o+="\n|C:0xf1ed02&T:
//   [内功共鸣]|\n"+v (v 空
//   连标题不显)。wStar>0:
//   o+="\n|C:0xf1ed02&T:
//   [锻造属性]|" 先赋
//   bindLab, 再星行 (下);
//   wStar<=0:
//   o+="\n", dup 假且
//   sourceStr!="" 才
//   o+=sourceStr+"\n" (dup
//   真短路; sourceStr
//   undefined 时 ""!=
//   undefined 真拼
//   "undefined\n" 照录),
//   o+=getOtherAttr(l,r),
//   bindLab=qYVI(o)。旧
//   starGrp 本分支不清残留。
// - 星行 (拆步三): !starGrp
//   才建 Group (x15 y=
//   bindLab.height+12 width
//   300 touch 双关 Vertical
//   Layout gap9, addChild
//   strGrp; 时装窗 +44 本窗
//   +12 照录), 已有则复用
//   不清子件不更新 y, 每次
//   新加行组 (width300 touch
//   双关 HorizontalLayout
//   gap0) + wStar 颗
//   TipsStarLevel (先 add
//   Child 再 starLvImg=
//   wStar<=6 forge_xx1 否则
//   common_xx, starLvVis=
//   M<=wStar 恒真死分支,
//   小数截尾) + Label
//   (size20 width300 stroke
//   2 strokeColor0 line
//   Spacing4) 赋 qYVI(I):
//   I=getStarlvAttr(l.id,
//   wStar) (UpstarConfig[id]
//   整表缺失读 [wStar] 抛错,
//   bindLab/星行/空标签已
//   上屏定位未跑; 行缺失或
//   attribute 缺失回 ""),
//   紫字 0xf133ff 逐行,
//   I 非空 +换行, dup 假且
//   sourceStr!="" 才拼
//   sourceStr+换行 (undefined
//   照拼), I+=getOtherAttr。
//   无 close 复用累积多行组
//   +多标签照录。
// - 正文 userItem bagType!=1:
//   openDaylimit 真且开服天数
//   <=limit 才 o+="|C:
//   0x28ee01&T:{limit-天数
//   +1}天后可以使用|\n"
//   (Common_214 %s 替换);
//   o+=setAttr(l); o 非空
//   o+="\n" (setAttr 恒非空
//   实际恒加); conds 条件
//   文非空 o+=文+"\n";
//   dup>1 时 iFbP 真先赋
//   bindLab 再建拆分钮
//   (下), iFbP 假
//   o+="按Ctrl+左键进行数量
//   拆分\n" (Tips7+换行)
//   再赋; dup<=1 直接赋。
//   末尾 iFbP&&isShowUseBtn
//   建使用钮 (下; bagType
//   ==1 分支无此段, 两分支
//   不对称照录)。
// - 按钮 (拆步三): 拆分钮
//   仅 bag 分支 dup>1+iFbP
//   +!splitBtn+splitData.
//   btCount>1 才建 (Btn9Skin
//   label「拆 分」name
//   tipsview x113 y=bindLab.
//   height+18 TOUCH_TAP
//   splitFun, addChild
//   strGrp; 时装窗 +300 本窗
//   +18); btCount<=1/缺失
//   不建, 已有复用不重定位
//   不改 label, 桌面/其它
//   分支旧钮残留不隐。使用
//   钮仅 bag 分支末尾 iFbP
//   &&!useItemBtn&&
//   isShowUseBtn 才建 (Btn9
//   Skin「使 用」tipsview
//   x=splitBtn?186:113 y=
//   bindLab.height+18,
//   splitBtn 在则其 x 改 39
//   含残留旧钮, useItemFun);
//   已有复用时 splitBtn.x
//   不再调整。
// - 正文 StdItems package
//   Type==1: nameLab 无
//   [极]; staitcAttrs 真
//   o=getAllAttrs(concat
//   副本); suitId>0 o+="\n"
//   +套装 (a 不传默认 0);
//   无共鸣段
//   (resonanceId 也不查,
//   与 userItem 不对称照录);
//   o 非空 o+="\n"; A=
//   conds 文+"\n" + desc+
//   "\n" + 蓝字 bagType 文
//   +bind 文 (死变量 x=""
//   拼接照录, 无双空格);
//   bindLab=qYVI(o+A)。
//   packageType!=1:
//   o=setAttr(i), dup>1
//   o+=Tips7+"\n", bindLab
//   赋; 本分支不建按钮、
//   不查 conds/openDaylimit。
// - setAttr(e): imgBg/itemMc
//   同头部; nameLab=|C:色
//   &T:name|; type127/131/
//   133: i="\n"+desc+"\n"
//   (desc 真才) + 蓝字
//   bagType+"  "+bind
//   (双空格照录); 128/129:
//   i=绿字 getSlowMedicine
//   (staitcAttrs) (type0 条
//   查 BuffConf[value]
//   hpMpArr[type]+value+
//   "\n", hpMpArr=["","HP
//   +","","MP +"]) +desc+
//   蓝字 bagType (无 bind);
//   130: 绿字 getShunHui
//   Medicine (玩家真才逐条
//   hpMpArr[type]+value,
//   速度药>0 加「(药品回复
//   率提升+floor(value*药
//   /1e4))」, 玩家缺失回
//   ""); 其余 i="\n"+desc+
//   蓝字 bagType+"  "+bind。
//   staitcAttrs 缺失时 128/
//   129/130 读 .length 抛错
//   (imgBg/nameLab 已赋值,
//   bindLab 残留定位未跑)。
// - getAllAttrs(e): for-in
//   遍历 (null/undefined 不
//   抛回 ""), type 宽松相等
//   属 5/9/11/13/15/17/19/
//   21/23/25/27 入基础组
//   其余特殊组; 基础组
//   "|C:0xf1ed02&T:[基础
//   属性]|\n"+逐行
//   getItemAttStrByType
//   (attr,组) 非空+"\n";
//   特殊组 "\n|C:0xf1ed02
//   &T:[特殊属性]|\n"+
//   "|C:0x78fff5&T:行|\n"
//   (复用 soulAttrLine 无色
//   变体=meridianAttrLine
//   口径, 与时装窗同)。
// - getEquipSuitAttr(e,i=0)
//   (拆步四): SuitItemCfg[e]
//   缺失回 "" (调用方已拼
//   "\n" 照录); NeedItemId
//   for-in 逐件 getAllEquip
//   (suitEquips.concat
//   (equips) wItemId 宽松
//   相等, i==0 自己否则
//   otherPlayerEquips, 负数
//   也走他人) 判定已穿,
//   StdItems 行在才拼名
//   (已穿 0x28ee01 绿 s++
//   行缺失也计数, 未穿
//   0x808080 灰); 属性行色
//   getSuitAttrColor(floor
//   (e/100),e%100,suitnum):
//   数穿戴中 suitId>0 且
//   floor(/100) 同组且
//   %100>=本件 %100 的件数
//   (含 NeedItemId 外/重复/
//   高阶件), ==suitnum 才
//   2682369 否则 8421504
//   (十进制原样拼接);
//   头 [套装属性](s/suitnum)
//   +件名+属性行 (attr
//   for-in, 空行不拼)。
// - getEquipResonanceAttr
//   (e,i) (拆步四): cfg 或
//   equips 假回 ""; i>0 才
//   他人 equips (负数走
//   自己, 与套装不对称
//   照录), 只查 equips 不含
//   suitEquips; cfg.attr
//   逐档找 wItemId 宽松
//   相等 itemid, 外层不
//   break 最后命中档胜出,
//   无命中回 "" 连标题不
//   显; 命中档 attr 青字
//   0x78fff5 逐行; cfg.attr
//   缺失读 .length 抛错
//   (名已赋 bind 残留),
//   equips 含 null 读
//   wItemId 抛错照录。
// - getOtherAttr(e,i): conds
//   文真 +"\n", desc 真
//   +"\n", 蓝字 (topLine
//   非空非 undefined 时
//   「【极品】」前缀) +
//   bagType 文+bind 文
//   (无双空格)。
// - close: removeAll(this)、
//   nameLab/bindLab text=""
//   (textFlow 是否残留未核
//   清)、starGrp/splitBtn/
//   useItemBtn 在才 Naoc 置
//   null (星行累积全清)、
//   splitData 恒置 null
//   (时装窗仅 splitBtn 在
//   才清, 本窗不同照录)、
//   itemMc destroy 置 null;
//   不清
//   itemId/imgBg/useCountLab
//   残留照录。
// - splitFun/useItemFun:
//   以 splitData 开拆分窗/
//   用物品后 closeTips,
//   本层只透意图不执行。
// 无第三方上报/外链 (全类
// 无 http), 无红点。
// 未核清: iFbP 精确语义/
// 构造期 tipsScroller 就绪
// 时序/addListener 去重/
// text 与 textFlow 残留/
// onResizeUI 基类行为/
// bindLab.height 布局量测/
// Btn9Skin 尺寸与 Naoc 精确
// 语义/Suit/Resonance 表
// 与穿戴源未接 ConfigTables
// (注入显形 pending)。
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
import {
  tipsEquipFashionBagType,
  tipsEquipFashionBindByType,
  tipsEquipFashionUseCond,
} from "./tips_equip_fashion_skin_data.mjs";

export {
  TIPS_USE_ITEM_GOODS_COLOR
    as EQUIP_GOODS_COLOR,
  tipsEquipFashionBagType
    as tipsEquipBagType,
  tipsEquipFashionBindByType
    as tipsEquipBindByType,
  tipsEquipFashionUseCond
    as tipsEquipUseCond,
};

export const EQUIP_VIEW_W = 334;
export const EQUIP_TIPS_EQUIP = 2;
export const EQUIP_TIPS_ROLE = 5;
export const EQUIP_BG_PREFIX =
  "bag_piliangbg_";
export const EQUIP_BG_DEFAULT =
  "bag_piliangbg_1";
export const EQUIP_EFF_PREFIX =
  "eff_kuang";
export const EQUIP_USE_COUNT_TEXT =
  "今日剩余次数：";
export const EQUIP_USE_COUNT_COLOR =
  "0x28ee01";
export const EQUIP_SCROLLER_MAX =
  500;
export const EQUIP_SCROLLER_MAX_OFF =
  10000;
export const EQUIP_NAME_DEFAULT =
  "星王项链";
// 正文未做项组: 套装共鸣
// 拆步四已做, 归 0。
export const EQUIP_BODY_PENDING = 0;
export const EQUIP_SUIT_COLOR_OFF =
  8421504;
export const EQUIP_SUIT_COLOR_ON =
  2682369;
export const EQUIP_STAR_GRP_X = 15;
export const EQUIP_STAR_GRP_DY = 12;
export const EQUIP_BTN_DY = 18;

const BASIC_TYPES =
  [5, 9, 11, 13, 15, 17, 19,
   21, 23, 25, 27];
const HP_MP_ARR =
  ["", "HP +", "", "MP +"];

// 旧 getAllAttrs 原样:
// for-in 分组 (type 宽松
// 相等), 基础无色行/特殊
// 青字行, 空行不拼。
export function
    tipsEquipAllAttrs(attrs) {
  const basic = [], special = [];
  for (const k in attrs) {
    const o = attrs[k];
    if (BASIC_TYPES.some(
        (t) => t == o.type))
      basic.push(o);
    else special.push(o);
  }
  let s = "";
  if (basic.length > 0) {
    s = "|C:0xf1ed02&T:[基础属性]|\n";
    for (const a of basic) {
      const line =
        soulAttrLine(a, basic);
      if (line !== "")
        s += line + "\n";
    }
  }
  if (special.length > 0) {
    s += "\n|C:0xf1ed02&T:[特殊属性]|\n";
    for (const a of special) {
      const line =
        soulAttrLine(a, special);
      if (line !== "")
        s += "|C:0x78fff5&T:"
          + line + "|\n";
    }
  }
  return s;
}

// 旧 getEquipSuitAttr 本体:
// cfg 缺失回 ""; equips/
// suitEquips 须数组 (含
// null 读 wItemId 抛错照录),
// stdItemFor(id) 查 StdItems
// 行 (缺省全缺失: 件名不拼、
// 色计数 0)。
export function
    tipsEquipSuitAttr(suitId, cfg, {
  equips = [], suitEquips = [],
  stdItemFor = null } = {}) {
  if (!cfg) return "";
  const worn =
    suitEquips.concat(equips);
  const getAllEquip = (id) => {
    for (const e of worn)
      if (e.wItemId == id)
        return true;
    return false;
  };
  let s = 0, a = "", f = "";
  for (const k in cfg.NeedItemId) {
    const needId = cfg.NeedItemId[k];
    const h = stdItemFor
      ? stdItemFor(needId) : null;
    if (getAllEquip(needId)) {
      if (h) a += "|C:0x28ee01&T:"
        + h.name + "|\n";
      s += 1;
    } else if (h)
      a += "|C:0x808080&T:" + h.name
        + "|\n";
  }
  const p = Math.floor(suitId / 100);
  const u = suitId % 100;
  let cnt = 0;
  for (const e of worn) {
    if (e.wItemId) {
      const l = stdItemFor
        ? stdItemFor(e.wItemId)
        : null;
      if (l && l.suitId > 0
          && Math.floor(l.suitId / 100)
            == p
          && l.suitId % 100 >= u)
        cnt += 1;
    }
  }
  const color = cnt == cfg.suitnum
    ? EQUIP_SUIT_COLOR_ON
    : EQUIP_SUIT_COLOR_OFF;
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
}

// 旧 getEquipResonanceAttr
// 本体: cfg/equips 假回 "";
// cfg.attr 缺失读 .length
// 抛错, 最后命中档胜出。
export function
    tipsEquipResonanceAttr(cfg,
      equips) {
  let n = "";
  if (cfg && equips) {
    let r = [];
    for (let o = 0;
        o < cfg.attr.length; o++)
      for (let l = 0;
          l < equips.length; l++)
        if (equips[l].wItemId
            == cfg.attr[o].itemid) {
          r = cfg.attr[o].attr;
          break;
        }
    for (let o = 0; o < r.length; o++) {
      const i = soulAttrLine(r[o], r);
      if ("" != i)
        n += "|C:0x78fff5&T:" + i
          + "|\n";
    }
  }
  return n;
}

// 旧 AttributeData.getBestAttrs:
// topLine 非空非 undefined
// 才拆, 坏段 NaN 保留;
// topLine 非字符串真值
// .split 抛错照录。
function bestAttrs(item) {
  const i = [];
  if ("" != item.topLine
      && undefined != item.topLine) {
    for (const seg of
        item.topLine.split("|")) {
      const a = seg.split(",");
      i.push({ type: +a[0],
        value: +a[1] });
    }
  }
  return i;
}

function useCountFlow(u) {
  return "|C:" + EQUIP_USE_COUNT_COLOR
    + "&T:" + EQUIP_USE_COUNT_TEXT
    + u + "|";
}

// updateSurplusUseCount 派生:
// 宽松相等才更新, 不回退
// CanUseCount (undefined 照拼)。
export function
    tipsEquipSurplusUpdate({
  eventId = undefined,
  itemId = undefined,
  surplus = undefined,
} = {}) {
  if (!(eventId == itemId))
    return null;
  return { textFlow: useCountFlow(surplus),
    text: EQUIP_USE_COUNT_TEXT + surplus };
}

// 单件状态: kind=null 表示
// updateStr 未调/i falsy 空态;
// kind=userItem|tradeLine 时
// tipsType 决定 r 来源
// (roleItem 为 ROLE_EQUIP 时
// getItemDataBySeries 结果,
// item 为 i 本身, 带 bagType/
// wStar/topLine/sourceStr/
// btCount), stdRow 为
// StdItems[wItemId] 查表结果
// (null=查不到); kind=
// stdItems 时 item 即配置行。
// player 见 UseCond (另带
// speedMedicine 速度药);
// sectionOpenDay 开服天数;
// buffConfFor(value) 慢回药
// BuffConf 行注入;
// upstarRowsFor(id) 返回
// UpstarConfig[id] 行组
// (null=整表缺失抛错照录),
// bindLabHeight 布局量测
// 注入 (星组/按钮 y 基准);
// otherType 为 updateStr
// 第四参 a; suitCfgFor/
// resonanceCfgFor/stdItemFor
// 查 Suit/Resonance/
// StdItems 表, equips/
// suitEquips 与 other* 为
// 自己/他人穿戴源, 任一
// 未接 (null) 命中段
// pending 显形不编造;
// closed 表示 close 后残留。
export function
    tipsEquipSkinData({
  kind = null,
  tipsType = null,
  item = null,
  roleItem = null,
  stdRow = null,
  surplus = undefined,
  isTouch = false,
  closed = false,
  prev = null,
  player = null,
  sectionOpenDay = 0,
  buffConfFor = null,
  upstarRowsFor = null,
  bindLabHeight = 0,
  otherType = 0,
  suitCfgFor = null,
  resonanceCfgFor = null,
  stdItemFor = null,
  equips = null,
  suitEquips = null,
  otherEquips = null,
  otherSuitEquips = null,
} = {}) {
  let imgBgVisible =
    prev?.imgBgVisible ?? true;
  let imgBgSource =
    prev?.imgBgSource
    ?? EQUIP_BG_DEFAULT;
  let imgBgAssigned =
    prev?.imgBgAssigned ?? false;
  let itemMcEff = prev?.itemMcEff
    ?? null;
  let itemMcAssigned =
    prev?.itemMcAssigned ?? false;
  let useCountText =
    prev?.useCountText ?? "";
  let useCountFlowText =
    prev?.useCountFlowText ?? null;
  let useCountAssigned =
    prev?.useCountAssigned ?? false;
  let itemId = prev?.itemId ?? null;
  let splitDataSet =
    prev?.splitDataSet ?? false;
  let nameText = prev?.nameText
    ?? EQUIP_NAME_DEFAULT;
  let nameRaw = prev?.nameRaw ?? null;
  let nameSegments =
    prev?.nameSegments ?? [];
  let nameAssigned =
    prev?.nameAssigned ?? false;
  let bindText = prev?.bindText ?? "";
  let bindRaw = prev?.bindRaw ?? null;
  let bindSegments =
    prev?.bindSegments ?? [];
  let bindAssigned =
    prev?.bindAssigned ?? false;
  let starRows =
    [...(prev?.starRows ?? [])];
  let starGrpY =
    prev?.starGrpY ?? null;
  let splitBtn =
    prev?.splitBtn ?? null;
  let useItemBtn =
    prev?.useItemBtn ?? null;
  let listenerAdded = false;
  let send813 = null;
  let branch = "empty";
  let entered = false;
  let threw = false;
  let throwStage = null;
  const pendingSegments = [];
  const setName = (raw) => {
    nameRaw = raw;
    const rich =
      ruleRichSegments(raw);
    nameText = rich.text;
    nameSegments = rich.segments;
    nameAssigned = true;
  };
  const setBind = (raw) => {
    bindRaw = raw;
    const rich =
      ruleRichSegments(raw);
    bindText = rich.text;
    bindSegments = rich.segments;
    bindAssigned = true;
  };
  const setImgBgMc = (row) => {
    imgBgVisible = false;
    imgBgAssigned = true;
    if (row.showQuality > 0) {
      imgBgVisible = true;
      imgBgSource = EQUIP_BG_PREFIX
        + row.showQuality;
    }
    if (row.type < 100
        && row.showQuality > 1) {
      itemMcEff = EQUIP_EFF_PREFIX
        + row.showQuality;
      itemMcAssigned = true;
    }
  };
  const head = (row, doImg) => {
    if (doImg) setImgBgMc(row);
    useCountText = "";
    useCountFlowText = null;
    useCountAssigned = true;
    if (row.UseLimit) {
      const u = surplus === undefined
        ? row.UseLimit.CanUseCount
        : surplus;
      useCountText =
        EQUIP_USE_COUNT_TEXT + u;
      useCountFlowText =
        useCountFlow(u);
      listenerAdded = true;
      send813 = row.id;
    }
  };
  const otherAttr = (row, it) => {
    let n = "";
    const cond =
      tipsEquipFashionUseCond(
        row.conds, player);
    if (cond) n += cond + "\n";
    if (row.desc)
      n += row.desc + "\n";
    let s = "";
    if ("" != it.topLine
        && undefined != it.topLine)
      s = "【极品】";
    s = "|C:0x0066ff&T:" + s
      + tipsEquipFashionBagType(row)
      + tipsEquipFashionBindByType(row)
      + "|\n";
    return n + s;
  };
  const suitSegment = (suitId,
      other) => {
    if (!suitCfgFor) {
      pendingSegments.push("suit");
      return "";
    }
    const cfg = suitCfgFor(suitId);
    if (!cfg) return "";
    const eq = other
      ? otherEquips : equips;
    const seq = other
      ? otherSuitEquips : suitEquips;
    if (!eq || !seq) {
      pendingSegments.push("suit");
      return "";
    }
    try {
      return tipsEquipSuitAttr(
        suitId, cfg, { equips: eq,
          suitEquips: seq,
          stdItemFor });
    } catch (err) {
      throwStage = "suit";
      throw err;
    }
  };
  const resonanceSegment = (id,
      other) => {
    if (!resonanceCfgFor) {
      pendingSegments
        .push("resonance");
      return "";
    }
    const cfg = resonanceCfgFor(id);
    const eq = other
      ? otherEquips : equips;
    if (cfg && !eq) {
      pendingSegments
        .push("resonance");
      return "";
    }
    try {
      return tipsEquipResonanceAttr(
        cfg, eq);
    } catch (err) {
      throwStage = "resonance";
      throw err;
    }
  };
  // 旧 setAttr: imgBg/itemMc/
  // nameLab 赋值 + 返回 bind
  // 段; 药品 staitcAttrs
  // 缺失读 .length 抛错。
  const setAttr = (e) => {
    let i = "";
    setImgBgMc(e);
    const color =
      TIPS_USE_ITEM_GOODS_COLOR[
        e.showQuality];
    setName("|C:" + color + "&T:"
      + e.name + "|");
    if (127 == e.type
        || 131 == e.type
        || 133 == e.type) {
      i += "\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "  "
        + tipsEquipFashionBindByType(e)
        + "|\n";
    } else if (128 == e.type
        || 129 == e.type) {
      let med = "";
      for (let k = 0;
          k < e.staitcAttrs.length;
          k++)
        if (0 == e.staitcAttrs[k].type) {
          const buff = buffConfFor
            ? buffConfFor(
                e.staitcAttrs[k].value)
            : null;
          if (buff)
            med += HP_MP_ARR[buff.type]
              + buff.value + "\n";
        }
      i = "|C:0x2eb52d&T:" + med
        + "|\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "|\n";
    } else if (130 == e.type) {
      let med = "";
      for (let k = 0;
          k < e.staitcAttrs.length;
          k++) {
        if (player) {
          const speed =
            player.speedMedicine ?? 0;
          const v =
            e.staitcAttrs[k].value;
          if (speed > 0)
            med += HP_MP_ARR[
                e.staitcAttrs[k].type]
              + v + "(药品回复率提升+"
              + Math.floor(
                  v * speed / 1e4)
              + ")\n";
          else
            med += HP_MP_ARR[
                e.staitcAttrs[k].type]
              + v + "\n";
        }
      }
      i = "|C:0x2eb52d&T:" + med
        + "|\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "|\n";
    } else {
      i += "\n";
      if (e.desc) i += e.desc + "\n";
      i += "|C:0x0066ff&T:"
        + tipsEquipFashionBagType(e)
        + "  "
        + tipsEquipFashionBindByType(e)
        + "|\n";
    }
    return i;
  };
  try {
    if (kind === "userItem"
        || kind === "tradeLine") {
      let r = null;
      if (tipsType
          && tipsType == EQUIP_TIPS_ROLE)
        r = roleItem;
      if (tipsType
          && tipsType == EQUIP_TIPS_EQUIP)
        r = item;
      if (r && r.wItemId) {
        splitDataSet = true;
        entered = true;
        if (stdRow) {
          const l = stdRow;
          itemId = l.id;
          head(l, true);
          const h = [];
          if (l.staitcAttrs)
            for (const a of
                l.staitcAttrs)
              h.push(a);
          let g;
          try {
            g = bestAttrs(r);
          } catch (err) {
            throwStage = "bestAttrs";
            throw err;
          }
          let o = "";
          if (1 == r.bagType) {
            branch = "equip";
            const color =
              TIPS_USE_ITEM_GOODS_COLOR[
                l.showQuality];
            const top = l.staitcAttrs
              && "" != r.topLine
              && undefined != r.topLine
              && g;
            setName("|C:" + color
              + "&T:" + l.name
              + (top ? " [极]" : "")
              + "|");
            if (top)
              o = tipsEquipAllAttrs(
                tipsSoulTotalAttrs(h, g));
            else if (l.staitcAttrs)
              o = tipsEquipAllAttrs(
                l.staitcAttrs);
            if (l.suitId > 0) {
              o += "\n";
              o += suitSegment(l.suitId,
                !(0 == otherType));
            }
            if (l.resonanceId) {
              const v =
                resonanceSegment(
                  l.resonanceId,
                  otherType > 0);
              if ("" != v) {
                o += "\n";
                o += "|C:0xf1ed02&T:"
                  + "[内功共鸣]|";
                o += "\n";
                o += v;
              }
            }
            if (r.wStar > 0) {
              o += "\n";
              o += "|C:0xf1ed02&T:"
                + "[锻造属性]|";
              setBind(o);
              if (starGrpY === null)
                starGrpY =
                  bindLabHeight
                  + EQUIP_STAR_GRP_DY;
              const stars = [];
              for (let m = 1;
                  m <= r.wStar; m++)
                stars.push({
                  img: r.wStar <= 6
                    ? "forge_xx1"
                    : "common_xx",
                  vis: m <= r.wStar });
              const srow = { stars,
                labelRaw: null,
                labelText: null,
                labelSegments: [] };
              starRows.push(srow);
              const upRows =
                upstarRowsFor
                ? upstarRowsFor(l.id)
                : null;
              if (!upRows) {
                throwStage =
                  "starConfig";
                throw new TypeError(
                  "UpstarConfig row"
                  + " missing");
              }
              let si = "";
              const upRow =
                upRows[r.wStar];
              if (upRow) {
                const arr = [];
                for (const k in
                    upRow.attribute)
                  arr.push(
                    upRow.attribute[k]);
                for (const attr
                    of arr) {
                  const line =
                    soulAttrLine(
                      attr, arr);
                  if (line !== "")
                    si += "|C:0xf133ff"
                      + "&T:" + line
                      + "|\n";
                }
              }
              if (si !== "")
                si += "\n";
              if (!l.dup
                  && "" != r.sourceStr)
                si += r.sourceStr
                  + "\n";
              si += otherAttr(l, r);
              srow.labelRaw = si;
              const srich =
                ruleRichSegments(si);
              srow.labelText =
                srich.text;
              srow.labelSegments =
                srich.segments;
            } else {
              o += "\n";
              if (!l.dup
                  && "" != r.sourceStr)
                o += r.sourceStr + "\n";
              o += otherAttr(l, r);
              setBind(o);
            }
          } else {
            branch = "bag";
            if (l.openDaylimit
                && sectionOpenDay
                  <= l.openDaylimit)
              o += "|C:0x28ee01&T:"
                + (l.openDaylimit
                  - sectionOpenDay + 1)
                + "天后可以使用|\n";
            try {
              o += setAttr(l);
            } catch (err) {
              throwStage = "setAttr";
              throw err;
            }
            if ("" != o) o += "\n";
            const cond =
              tipsEquipFashionUseCond(
                l.conds, player);
            if ("" != cond)
              o += cond + "\n";
            if (l.dup > 1) {
              if (isTouch) {
                setBind(o);
                if (!splitBtn
                    && r.btCount > 1)
                  splitBtn = {
                    skinName: "Btn9Skin",
                    label: "拆 分",
                    name: "tipsview",
                    x: 113,
                    y: bindLabHeight
                      + EQUIP_BTN_DY };
              } else {
                o += "按Ctrl+左键进行"
                  + "数量拆分\n";
                setBind(o);
              }
            } else setBind(o);
            if (isTouch && !useItemBtn
                && l.isShowUseBtn) {
              useItemBtn = {
                skinName: "Btn9Skin",
                label: "使 用",
                name: "tipsview",
                x: splitBtn ? 186 : 113,
                y: bindLabHeight
                  + EQUIP_BTN_DY };
              if (splitBtn)
                splitBtn = {
                  ...splitBtn, x: 39 };
            }
          }
        } else branch = "std-missing";
      } else branch = "no-match";
    } else if (kind === "stdItems"
        && item) {
      entered = true;
      itemId = item.id;
      // 不设 splitData 残留照录;
      // useCount 先于正文。
      head(item, false);
      let o = "";
      if (1 == item.packageType) {
        branch = "std-package";
        setImgBgMc(item);
        const color =
          TIPS_USE_ITEM_GOODS_COLOR[
            item.showQuality];
        setName("|C:" + color
          + "&T:" + item.name + "|");
        if (item.staitcAttrs)
          o = tipsEquipAllAttrs(
            item.staitcAttrs.concat());
        if (item.suitId > 0) {
          o += "\n";
          o += suitSegment(
            item.suitId, false);
        }
        if ("" != o) o += "\n";
        let extra = "";
        const cond =
          tipsEquipFashionUseCond(
            item.conds, player);
        if ("" != cond)
          extra += cond + "\n";
        if (item.desc)
          extra += item.desc + "\n";
        extra += "|C:0x0066ff&T:"
          + tipsEquipFashionBagType(item)
          + tipsEquipFashionBindByType(
              item)
          + "|\n";
        o += extra;
        setBind(o);
      } else {
        branch = "std-plain";
        try {
          o += setAttr(item);
        } catch (err) {
          throwStage = "setAttr";
          throw err;
        }
        if (item.dup > 1)
          o += "按Ctrl+左键进行"
            + "数量拆分\n";
        setBind(o);
      }
    }
  } catch {
    threw = true;
    if (!throwStage)
      throwStage = "body";
  }
  if (closed) {
    splitDataSet = false;
    itemMcEff = null;
    starRows = [];
    starGrpY = null;
    splitBtn = null;
    useItemBtn = null;
    nameText = "";
    nameRaw = "";
    nameSegments = [];
    nameAssigned = true;
    bindText = "";
    bindRaw = "";
    bindSegments = [];
    bindAssigned = true;
    branch = "closed";
  }
  const anyAssigned = imgBgAssigned
    || itemMcAssigned
    || useCountAssigned
    || nameAssigned || bindAssigned;
  return {
    skinName: "TipsEquipSKin",
    viewWidth: EQUIP_VIEW_W,
    branch, entered,
    touchEnabled: !!isTouch,
    touchChildren: !!isTouch,
    scrollerMaxHeight: isTouch
      ? EQUIP_SCROLLER_MAX
      : EQUIP_SCROLLER_MAX_OFF,
    itemId, splitDataSet,
    imgBgVisible, imgBgSource,
    imgBgAssigned,
    itemMcEff, itemMcAssigned,
    itemMcPlaying: itemMcEff != null,
    useCountText, useCountFlowText,
    useCountAssigned,
    listenerAdded, send813,
    nameText, nameRaw, nameSegments,
    nameAssigned,
    bindText, bindRaw, bindSegments,
    bindAssigned,
    threw, throwStage,
    starRows, starGrpY,
    starCount: starRows.reduce(
      (a, r) => a + r.stars.length,
      0),
    splitBtn, useItemBtn,
    pendingSegments,
    bodyPending: EQUIP_BODY_PENDING,
    closed,
    redDots: 0,
    unassigned:
      (imgBgAssigned ? 0 : 1)
      + (itemMcAssigned ? 0 : 1)
      + (useCountAssigned ? 0 : 1)
      + (nameAssigned ? 0 : 1)
      + (bindAssigned ? 0 : 1)
      + EQUIP_BODY_PENDING,
    anyAssigned,
  };
}

export function
    tipsEquipClickIntent(data, target) {
  if (target === "splitBtn")
    return { kind: "split",
      hasSplitData:
        !!data?.splitDataSet,
      reproduced: false };
  if (target === "useItemBtn")
    return { kind: "useItem",
      hasSplitData:
        !!data?.splitDataSet,
      reproduced: false };
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsEquipListItemsFor(data) {
  return () => null;
}

export function
    tipsEquipSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// imgBg 仅赋过时换 source/
// visible, useCountLab/nameLab/
// bindLab 仅赋过时换 text;
// effGrp/tipsScroller 记运行
// 时状态; 静态图按 resIndex
// 核命中。
export function
    applyTipsEquipSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    imgBgAssigned: data.imgBgAssigned,
    itemMcAssigned:
      data.itemMcAssigned,
    useCountAssigned:
      data.useCountAssigned,
    nameAssigned: data.nameAssigned,
    bindAssigned: data.bindAssigned,
    threw: data.threw ?? false,
    throwStage: data.throwStage ?? null,
    pendingSegments:
      data.pendingSegments ?? [],
    starRows: data.starRows ?? [],
    starGrpY: data.starGrpY ?? null,
    starCount: data.starCount ?? 0,
    splitBtn: data.splitBtn ?? null,
    useItemBtn:
      data.useItemBtn ?? null,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
    bodyPending: data.bodyPending,
  };
  const byId = (id) => list.items
    .find((i) => i.id === id) ?? null;
  const imgBg = byId("imgBg");
  if (!imgBg) stats.hostMissing
    .push("imgBg");
  else {
    if (data.imgBgAssigned
        && imgBg.image)
      imgBg.image = { ...imgBg.image,
        source: data.imgBgSource };
    imgBg.visible = data.imgBgVisible;
    imgBg.runtimeData = {
      ...(imgBg.runtimeData ?? {}),
      source: data.imgBgSource,
      visible: data.imgBgVisible,
      assigned: data.imgBgAssigned };
  }
  const use = byId("useCountLab");
  if (!use) stats.hostMissing
    .push("useCountLab");
  else {
    if (data.useCountAssigned
        && use.label)
      use.label = { ...use.label,
        text: data.useCountText };
    use.runtimeData = {
      ...(use.runtimeData ?? {}),
      text: data.useCountText,
      textFlow: data.useCountFlowText,
      assigned: data.useCountAssigned,
      listenerAdded: data.listenerAdded,
      send813: data.send813 };
  }
  for (const [id, text, raw,
      segments, assigned] of [
    ["nameLab", data.nameText,
     data.nameRaw, data.nameSegments,
     data.nameAssigned],
    ["bindLab", data.bindText,
     data.bindRaw, data.bindSegments,
     data.bindAssigned]]) {
    const item = byId(id);
    if (!item) {
      stats.hostMissing.push(id);
      continue;
    }
    if (assigned && item.label)
      item.label = { ...item.label,
        text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, raw, segments, assigned,
      branch: data.branch,
      bodyPending: data.bodyPending,
      pendingSegments:
        data.pendingSegments ?? [] };
  }
  for (const id of ["effGrp",
      "tipsScroller", "strGrp"]) {
    const item = byId(id);
    if (!item) {
      stats.hostMissing.push(id);
      continue;
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      branch: data.branch,
      itemMcEff: data.itemMcEff,
      scrollerMaxHeight:
        data.scrollerMaxHeight,
      starRows: data.starRows ?? [],
      starGrpY:
        data.starGrpY ?? null,
      splitBtn: data.splitBtn ?? null,
      useItemBtn:
        data.useItemBtn ?? null,
      bodyPending: data.bodyPending,
      pendingSegments:
        data.pendingSegments ?? [] };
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
