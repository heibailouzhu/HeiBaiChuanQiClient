// VIP 会员面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第五十
// 步, 系统面板): 把旧 VipView/
// VipItemView/VipData/VipGaimItemWin
// 赋值规则喂给 VipViewSkin
// (1027x690, itemList ItemBaseSkin
// + gList VipItemSkin) 与获取道具
// 子窗 VipGaimItemWinSKin (347x406)
// 绘制清单。规则核旧 main.min.js
// 原文件 VipData (getVipConfig/
// getMyVipLv/getVipLv/getMaxLv) +
// VipView (open/showCurViplevel/
// showTitleData/updateVipView1/2/
// showNextLevelData/showGoodsList/
// showVipList/showVipWel/showViptq/
// showVipadvertq/getMaxLv) +
// VipItemView.dataChanged/setShow +
// VipGaimItemWin (open/setData) +
// isCheckOpen/sztgR/MPDpiB + 语言串
// + 真实配置 MonthCardConfig/
// privilegeLevelConfig/
// GetItemRouteConfig/ShopConfig:
// - VIP 档位: MonthCardConfig 中
//   superRightLV 真值且 >-1 的行折
//   vipConfig[lv] (真实 13 行折
//   1-7 七档白/绿/蓝/紫/橙/橙星/
//   橙月, 皆 ViewType2, consume
//   特权令1242 count=Ybprice
//   2/10/20/70/220/250/350);
//   自己等级 getMyVipLv: AP_VIP_
//   TYPE 位图第 s+4 位 (s<档数)
//   最高置位 s+1, 无置位 0。
//   VipView.getMaxLv 另按每档
//   displaylimit 经 isCheckOpen
//   (level/openDay/zsLevel/vip/
//   office/smLevel/ngLevel, 字段
//   假值跳过; 真实仅 6/7 档
//   {openDay:1,vip:0}) 计数, 与
//   VipData.getMaxLv (只数档数)
//   口径不同照录。open 第一参
//   curentShowLv 被 showCurViplevel
//   无条件覆写为 myLv==max?myLv:
//   myLv+1, 开窗参数实际无效怪癖
//   照录计数 openArgIgnored; 本层
//   showLv 入参模拟 prev/next 浏览
//   态, 缺省同旧 open 结果。
// - 头部 showCurViplevel: myLv<=5
//   iconVip=tq_icon_<myLv> 显/
//   effVipGrp 隐; 6/7 icon 隐/
//   effVipGrp 显播 eff_cxhy1/
//   eff_cyhy1 MovieClip (不在皮肤
//   树计数)。showTitleData 恒按
//   下一档 min(myLv+1,max) 赋值
//   (与浏览档 showLv 无关照录):
//   ViewType2 (真实全档) lbNeed-
//   Money txt147「使用 <count>个
//   <consume物品名>激活永久<色>
//   <name>会员」, bar maximum=
//   consume.count/value=MPDpiB
//   (type,id) 已有数 (labelFunction
//   value/maximum), moneyLab
//   「已拥有:」, moneyImg/Img2=
//   sztgR(type,id)[1] 图标,
//   moneyLab2「*<已有>」, money-
//   Lab3「<已有>/<count>」不足红
//   0xe50000/够绿 0x28ee01,
//   moneyLab4 txt174「赞助<色>
//   <name>会员」, btncharge 隐/
//   btncharge2Grp 显/btnBuy 隐
//   (btnBuy2Grp 不动, 由浏览档
//   赋值补)。ViewType1/其它走
//   updateVipView1: Ylprice 有值
//   txt53 双价 (Ybprice 元宝或
//   Ylprice 银两), bar 取差额大者
//   价格为 maximum 而 value 取
//   另一余额 (p>u 时 maximum=
//   Ylprice/value=绑定元宝, 照录
//   怪癖 view1BarSwap), 无 Ylprice
//   txt48 单价 maximum=Ybprice/
//   value=非绑元宝; btncharge 显/
//   btncharge2Grp 与 btnBuy2Grp
//   隐 (btnBuy 不动)。档名色表
//   只到 6 档, 7 档色 undefined
//   富文本颜色缺失怪癖照录计数
//   colorMissing。真实无 ViewType1
//   档, 该路径靠合成行覆盖。
// - 浏览档 showNextLevelData
//   (showLv 钳 max): idx=row.idx
//   (购买发 26/61 用, 交互层),
//   myLv>=superRightLV 已拥有:
//   btnBuy/btnBuy2Grp 隐 imgGet
//   显; 未拥有 ViewType1 btnBuy
//   显/ViewType2 btnBuy2Grp 显,
//   imgGet 隐。buyAward 喂
//   itemList (ItemBase {type,id,
//   count} 赋值同 fuli 层: type0
//   StdItems quality/icon/count>1
//   才显数/iseffect yan_ 图, 其余
//   NumericalIcon[type] quality_0;
//   缺行整格不动皮肤默认计数,
//   itemEff 特效计数)。pictures
//   [0..2] 依次 icon_Vip<n>=
//   <pic>_png (真实每档 3 张且
//   顺序各异照录; 不足留皮肤空
//   串, 超 3 张旧无宿主计数)。
//   iconTitle: showLv<=5 tq_jlt
//   <showLv>, 6/7 隐播 eff_cxhy2/
//   eff_cyhy2 计数。btn_prev 档1
//   不动, btn_next 到 max 且
//   myLv>=5 进广告页 (交互层)。
// - 页签: 缺省会员福利 togBtnVip-
//   Wel 选中/groupWelfare 显/
//   groupTq 隐/groupWelfare2 隐;
//   特权详情 togBtnViptq 选中/
//   groupWelfare 隐/groupTq 显并
//   showVipList: privilegeLevel-
//   Config for..in 原序 (真实 23
//   行) 喂 gList, VipItemView:
//   lbVipName=tequan, 五卡值
//   [baika,lvka,lanka,zika,
//   chengka] 严格 ===1 显 flag
//   tq_sf_s/===2 显 tq_sf_f (标签
//   隐), 其余标签显文本=值/flag
//   隐 (字符串 "1" 不等数字 1 故
//   显字「1」照录; nameBg 悬停
//   tips 属 Tips 视图未接线计数;
//   皮肤 gList 内联 11 空 Object
//   默认行在切页签前存在, groupTq
//   隐, 本层不展开计数
//   skinDefaultRows)。广告页
//   showVipadvertq: max 档
//   heraldid 有值才 imgWelfare=
//   heraldid/两 tog 与 ImgTabBg
//   left/Rigth 隐/groupWelfare
//   隐/groupWelfare2 显 (真实
//   max7 heraldid tq_btnt14_3;
//   btnWelfare 恢复属交互层,
//   且不复位 groupTq/选中态)。
// - 获取道具子窗 VipGaimItemWin
//   (btncharge2/btnBuy2 不足时开,
//   入参 consume 的 GetItemRoute-
//   Config 行 itemid/needCount=
//   consume.count/isMax): consume-
//   Img/Img2=StdItems[id].icon,
//   consumeLab「已有：」+背包数,
//   consumeLab3「还差：」+buyNum
//   (isMax 时 buyNum 不算恒 0,
//   否则 max(need-cur,0)); itemBg
//   quality_<showQuality>/itemIcon
//   /itemName/itemNu yan_<iseffect>
//   随 iseffect 显隐; itemDesc=
//   route.itemdesc 以 needCount
//   顺序填 %s (真实 1242 行
//   itemdesc「特权令」无 %s 不变);
//   route.shopid 三字段齐才查
//   ShopConfig[shoptype][Tabshop]
//   [shopid] (真实 1/1/93 价
//   88 元宝), 有行 itemDesc2
//   txt258「消耗<buyNum*单价>元宝
//   补齐<buyNum>个<物品名>」,
//   priceLab txt122「单价:<绿>
//   <单价><货币名>」; 缺 route/
//   shop 行对应文案不动皮肤默认
//   计数。VipItemBigIconSkin
//   (284x199 单图 tq_p_1_1) 旧
//   代码从未引用死皮肤怪癖照录
//   计数 deadBigIconSkin。
// - 无数据源传 null 计数不猜:
//   vipState 未知 myLv/iconVip/
//   标题档未赋值; displaylimit
//   判定输入缺失 maxLv 未知不钳
//   档; 余额/balanceFor 未知 bar
//   value/money 文案未赋值。
// - 交互层不复刻: btnBuy/btnBuy2
//   发 26/61(idx) 购买、btncharge
//   RechargeMgr.onPay 开充值窗、
//   btncharge2/btnBuy2 开获取道具
//   窗、prev/next 浏览、btnViptq
//   showLv>5 开 VipPrivilegeView
//   (6/7 档专属特权窗, 未接线
//   计数) 否则切特权页签、页签
//   切换、广告页进出、悬停 Tips、
//   子窗 buyBtn 商店购买
//   sendBuyShop、关窗。第三方
//   审计: 本窗无上报/外链;
//   btncharge 只开游戏内充值窗,
//   onPay 内 pfID 分支 window.
//   recharge/官网充值文案在
//   return 之后为死代码 (充值窗
//   本身属另一面板未复刻), 只
//   透出计数 externalDeadBranch
//   绝不打开或连接。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource } from "./exml.mjs";
import { getValueAtBit } from "./global.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

// 档名色 (updateVipView1/2 同表,
// 只到 6 档, 7 档 undefined)
export const VIP_NAME_COLORS = {
  1: 16777215, 2: 3061037, 3: 26367,
  4: 16718530, 5: 16742144, 6: 16742144,
};
const TXT48 = "赞助|C:0xf1ed02&T: %s%s|"
  + "激活永久|C:%s&T:%s会员|";
const TXT53 = "赞助|C:0xf1ed02&T: %s%s|或"
  + "|C:0xf1ed02&T: %s%s|激活永久"
  + "|C:%s&T:%s会员|";
const TXT147 = "使用|C:0xf1ed02&T: %s%s|"
  + "激活永久|C:%s&T:%s会员|";
const TXT174 = "赞助|C:%s&T:%s会员|";
const TXT258 = "消耗%s元宝补齐%s个%s";

// zlkp.replace: %s 顺序替换
function replaceS(template, ...args) {
  let i = 0;
  return String(template).replace(
    /%s/g, () => i < args.length
      ? String(args[i++]) : "%s");
}
function rich(raw) {
  if (raw == null) return null;
  const r = ruleRichSegments(raw);
  return { raw, text: r.text,
    segments: r.segments };
}

// ItemBase {type,id,count} 赋值派生
// (同 fuli4366 rewardAssign 口径)
function awardAssign(row, tables) {
  const base = {
    type: row?.type ?? null,
    id: row?.id ?? null,
    count: row?.count ?? null,
    bgSource: null, iconSource: null,
    countText: null,
    imgNuSource: null, imgNuVisible: false,
    bestVisible: false, starVisible: false,
    missingConf: false, itemEff: false,
  };
  if (!row || typeof row !== "object")
    return { ...base, missingConf: true };
  const countText = row.count > 1
    ? mailCountText(row.count) : "";
  if (row.type == 0) { // 旧松比较
    const conf = tables?.itemView(row.id)
      ?? null;
    if (!conf)
      return { ...base, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon != null
        ? String(conf.icon) : "",
      countText,
      imgNuSource: conf.iseffect
        ? `yan_${conf.iseffect}` : "",
      imgNuVisible: !!conf.iseffect,
      itemEff: !!conf.itemEff };
  }
  const ni = tables?.costNameIcon(
    row.type, row.id) ?? null;
  if (!ni || ni.icon == null)
    return { ...base, missingConf: true };
  return { ...base, bgSource: "quality_0",
    iconSource: String(ni.icon), countText };
}

// isCheckOpen(displaylimit): 返回
// true/false, 判定输入缺失 null。
// limit 假值恒 true (有玩家时);
// myLv 未知按无玩家 false 由
// 调用方区分 (本层未知不猜)。
function checkOpen(limit, ctx) {
  if (!limit) return true;
  const need = [
    ["level", ctx.level],
    ["openDay", ctx.sectionOpenDay],
    ["zsLevel", ctx.circle],
    ["vip", ctx.myLv],
    ["office", ctx.office],
    ["smLevel", ctx.smLevel],
    ["ngLevel", ctx.ngLevel],
  ];
  for (const [key, value] of need) {
    if (!limit[key]) continue;
    if (value == null) return null;
    if (value < limit[key]) return false;
  }
  return true;
}

// 获取道具子窗赋值派生 (旧
// VipGaimItemWin.open/setData)。
function gaimData({ tables, itemId,
    needCount, isMax, balanceFor }) {
  if (itemId == null) return null;
  const conf = tables?.itemView(itemId)
    ?? null;
  const curNum = balanceFor
    ? balanceFor(0, itemId) : null;
  const buyNum = isMax ? 0
    : (curNum == null || needCount == null)
      ? null
      : Math.max(needCount - curNum, 0);
  const route = tables?.getItemRouteRow(
    itemId) ?? null;
  let shop = null;
  const sid = route?.shopid;
  if (sid?.shoptype && sid?.Tabshop
      && sid?.shopid)
    shop = tables?.shopRow(sid.shoptype,
      sid.Tabshop, sid.shopid) ?? null;
  const price = shop?.price ?? null;
  const priceName = price
    ? tables?.costNameIcon(
        price.type, price.id)?.name ?? null
    : null;
  const desc = route
    ? rich(replaceS(route.itemdesc ?? "",
        needCount)) : null;
  const desc2 = shop && buyNum != null
      && conf
    ? rich(replaceS(TXT258,
        buyNum * price.count, buyNum,
        conf.name)) : null;
  const priceLab = shop && priceName != null
    ? rich("单价:|C:0x28ee01&T:"
        + price.count + priceName + "|")
    : null;
  const unassigned = (conf ? 0 : 1)
    + (curNum == null ? 1 : 0)
    + (buyNum == null ? 1 : 0)
    + (route ? 0 : 1)
    + (route && !shop ? 1 : 0)
    + (desc2 ? 0 : 1)
    + (priceLab ? 0 : 1);
  return {
    itemId, needCount, isMax: !!isMax,
    curNum, buyNum,
    consumeSource: conf?.icon != null
      ? String(conf.icon) : null,
    consumeLab: "已有：",
    consumeLab2: curNum == null
      ? null : String(curNum),
    consumeLab3: "还差：",
    consumeLab4: buyNum == null
      ? null : String(buyNum),
    itemBg: conf
      ? `quality_${conf.quality ?? 0}` : null,
    itemIcon: conf?.icon != null
      ? String(conf.icon) : null,
    itemName: conf ? conf.name + "" : null,
    itemNuSource: conf
      ? (conf.iseffect
          ? `yan_${conf.iseffect}` : "")
      : null,
    itemNuVisible: conf
      ? !!conf.iseffect : null,
    itemDesc: desc, itemDesc2: desc2,
    priceLab,
    shopCfg: shop ? {
      shoptype: shop.shoptype ?? sid.shoptype,
      Tabshop: shop.Tabshop ?? sid.Tabshop,
      shopid: shop.shopid ?? sid.shopid,
      priceType: price.type ?? null,
      priceId: price.id ?? null,
      priceCount: price.count ?? null,
    } : null,
    routeMissing: route ? 0 : 1,
    shopMissing: route && !shop ? 1 : 0,
    itemMissing: conf ? 0 : 1,
    unassigned,
  };
}

// tables: ConfigTables 形
// (vipConfigRows/vipRowByLv/
// privilegeLevelRows/vipConfMissing/
// itemView/costNameIcon/
// getItemRouteRow/shopRow);
// vipState AP_VIP_TYPE 位图 (null
// 未知); showLv 浏览档 (null 同旧
// open 下一档); tab welfare|tq|
// advert; sectionOpenDay/level/
// circle/office/smLevel/ngLevel
// displaylimit 判定输入 (null 未
// 知); notBindYuanBao/bindYuanBao
// ViewType1 余额; balanceFor
// (type,id) MPDpiB 已有数 (null
// 未接线); gaimItemId/gaimNeed-
// Count 子窗入参覆盖 (缺省由标题
// 档 consume 派生)。
export function vipSkinData({
  tables = null, vipState = null,
  showLv = null, tab = "welfare",
  sectionOpenDay = null, level = null,
  circle = null, office = null,
  smLevel = null, ngLevel = null,
  notBindYuanBao = null,
  bindYuanBao = null, balanceFor = null,
  gaimItemId = null, gaimNeedCount = null,
} = {}) {
  const rows = tables?.vipConfigRows?.()
    ?? null;
  const configMaxLv = rows
    ? rows.length : null;
  let myLv = null;
  if (vipState != null && rows) {
    myLv = 0;
    for (let s = 0; s < rows.length; s++)
      if (getValueAtBit(vipState, s + 4))
        myLv = s + 1;
  }
  const ctx = { level, sectionOpenDay,
    circle, myLv, office, smLevel, ngLevel };
  let maxLv = null;
  let maxUnknown = 0;
  if (rows && myLv != null) {
    maxLv = 0;
    for (const r of rows) {
      const open = checkOpen(
        r.displaylimit, ctx);
      if (open == null) {
        maxUnknown = 1;
        maxLv = null;
        break;
      }
      if (open) maxLv++;
    }
  } else if (rows) maxUnknown = 1;
  const cap = (lv) => maxLv == null
    ? lv : Math.min(lv, maxLv);
  const defaultShow = myLv == null ? null
    : (maxLv != null && myLv === maxLv)
      ? myLv : myLv + 1;
  const show = showLv ?? defaultShow ?? 1;
  const showCapped = cap(show);
  const titleLv = myLv == null ? null
    : cap(myLv + 1);
  const titleRow = titleLv == null ? null
    : tables?.vipRowByLv(titleLv) ?? null;
  const showRow = tables?.vipRowByLv(
    showCapped) ?? null;

  // 头部自己档图标/特效
  const iconVipSource = myLv == null
    || myLv > 5 ? null : `tq_icon_${myLv}`;
  const effVip = myLv === 6 ? "eff_cxhy1"
    : myLv === 7 ? "eff_cyhy1" : null;

  // 标题档赋值 (updateVipView1/2)
  let needMoney = null;
  let barMaximum = null;
  let barValue = null;
  let moneyLab = null;
  let moneyImgSource = null;
  let moneyLab2 = null;
  let moneyLab3 = null;
  let moneyLab4 = null;
  let btnchargeVisible = true;
  let btncharge2GrpVisible = true;
  let btnBuyVisible = true;
  let btnBuy2GrpVisible = true;
  let consume = null;
  let consumeOwned = null;
  let consumeItemMissing = 0;
  let colorMissing = 0;
  let view1BarSwap = 0;
  if (titleRow) {
    const color = VIP_NAME_COLORS[
      titleRow.superRightLV];
    if (color == null) colorMissing = 1;
    if (titleRow.ViewType === 2) {
      consume = titleRow.consume;
      const itemName = consume
        ? tables?.itemView(consume.id)?.name
          ?? null : null;
      if (!itemName) consumeItemMissing = 1;
      else needMoney = rich(replaceS(TXT147,
        consume.count + "个", itemName,
        color, titleRow.name));
      consumeOwned = consume && balanceFor
        ? balanceFor(consume.type,
            consume.id) : null;
      barMaximum = consume?.count ?? null;
      barValue = consumeOwned;
      moneyLab = "已拥有:";
      const ni = consume
        ? tables?.costNameIcon(
            consume.type, consume.id) : null;
      moneyImgSource = ni?.icon != null
        ? String(ni.icon) : null;
      moneyLab2 = consumeOwned == null
        ? null : "*" + consumeOwned;
      moneyLab3 = consumeOwned == null
          || !consume ? null
        : rich((consumeOwned < consume.count
            ? "|C:0xe50000&T:" : "|C:0x28ee01&T:")
          + consumeOwned + "|/"
          + consume.count);
      moneyLab4 = rich(replaceS(TXT174,
        color, titleRow.name));
      btnchargeVisible = false;
      btncharge2GrpVisible = true;
      btnBuyVisible = false;
    } else {
      const i = notBindYuanBao;
      const n = bindYuanBao;
      if (titleRow.Ylprice) {
        needMoney = rich(replaceS(TXT53,
          titleRow.Ybprice, "元宝",
          titleRow.Ylprice, "银两",
          color, titleRow.name));
        if (i != null && n != null) {
          const p = titleRow.Ylprice - i;
          const u = titleRow.Ybprice - n;
          barMaximum = p > u
            ? titleRow.Ylprice
            : titleRow.Ybprice;
          barValue = p > u ? n : i;
          view1BarSwap = 1;
        } else barMaximum = null;
      } else {
        barMaximum = titleRow.Ybprice ?? null;
        barValue = i;
        needMoney = rich(replaceS(TXT48,
          barMaximum, "元宝", color,
          titleRow.name));
      }
      btnchargeVisible = true;
      btncharge2GrpVisible = false;
      btnBuy2GrpVisible = false;
    }
  }

  // 浏览档赋值 (showNextLevelData)
  let imgGetVisible = false;
  let goods = null;
  let pictures = [null, null, null];
  let picturesExtra = 0;
  let iconTitleSource = null;
  let effTitle = null;
  if (showRow) {
    const owned = myLv != null
      && myLv >= showRow.superRightLV;
    if (owned) {
      btnBuyVisible = false;
      btnBuy2GrpVisible = false;
      imgGetVisible = true;
    } else {
      if (showRow.ViewType === 1)
        btnBuyVisible = true;
      else if (showRow.ViewType === 2)
        btnBuy2GrpVisible = true;
      imgGetVisible = false;
    }
    goods = (showRow.buyAward ?? []).map(
      (a, index) => ({ kind: "vipAward",
        index, ...awardAssign(a, tables) }));
    const pics = showRow.pictures ?? [];
    pictures = [0, 1, 2].map((n) =>
      pics[n] != null ? pics[n] + "_png"
        : null);
    picturesExtra = Math.max(0,
      pics.length - 3);
    if (showCapped > 5) {
      effTitle = showCapped === 6
        ? "eff_cxhy2" : "eff_cyhy2";
    } else iconTitleSource =
      `tq_jlt${showCapped}`;
  }

  // 页签/广告页组显隐
  const maxRow = maxLv == null ? null
    : tables?.vipRowByLv(maxLv) ?? null;
  const advertOk = tab === "advert"
    && !!maxRow?.heraldid;
  const advertMissing = tab === "advert"
    && !advertOk ? 1 : 0;
  const groupWelfareVisible = advertOk
    ? false : tab !== "tq";
  const groupTqVisible = tab === "tq";
  const groupWelfare2Visible = advertOk;
  const togWelSelected = tab !== "tq";
  const togTqSelected = tab === "tq";
  const togVisible = !advertOk;
  const imgWelfareSource = advertOk
    ? maxRow.heraldid : null;

  // 特权详情行 (切页签才赋值)
  const privRows = tables
    ?.privilegeLevelRows?.() ?? null;
  const privilegeItems = tab === "tq"
    ? (privRows ?? []).map((r, index) => ({
        kind: "vipPrivilege", index,
        idx: r.idx, name: r.tequan,
        tips: r.tips,
        cells: [r.baika, r.lvka, r.lanka,
          r.zika, r.chengka].map((v) => ({
            value: v ?? null,
            flagVisible: v === 1 || v === 2,
            flagSource: v === 1 ? "tq_sf_s"
              : v === 2 ? "tq_sf_f" : null,
            labelVisible: !(v === 1
              || v === 2),
            labelText: v === 1 || v === 2
              ? null : String(v),
          })),
      }))
    : [];

  // 获取道具子窗 (标题档 consume
  // 的 route 行派生, 入参可覆盖)
  const routeForConsume = consume
    ? tables?.getItemRouteRow(consume.id)
      ?? null : null;
  const gaim = gaimData({
    tables,
    itemId: gaimItemId
      ?? routeForConsume?.itemid ?? null,
    needCount: gaimNeedCount
      ?? consume?.count ?? null,
    isMax: myLv != null && maxLv != null
      && myLv === maxLv,
    balanceFor,
  });

  const missing = tables?.vipConfMissing?.()
    ?? { monthCard: !tables,
         privilege: !tables };
  const awardMissing = (goods ?? [])
    .filter((g) => g.missingConf).length;
  const awardEff = (goods ?? [])
    .filter((g) => g.itemEff).length;
  const effUnassigned = (effVip ? 1 : 0)
    + (effTitle ? 1 : 0);
  const tipsUnassigned = 1;
  const privilegeViewUnassigned = 1;
  const deadBigIconSkin = 1;
  const openArgIgnored = 1;
  const skinDefaultRows = 11;
  const externalDeadBranch = 1;
  const unassigned = (missing.monthCard
      ? 1 : 0)
    + (missing.privilege ? 1 : 0)
    + (myLv == null ? 1 : 0)
    + maxUnknown
    + (titleRow ? 0 : 1)
    + (showRow ? 0 : 1)
    + (needMoney ? 0 : 1)
    + (barValue == null ? 1 : 0)
    + consumeItemMissing
    + awardMissing + awardEff
    + effUnassigned + tipsUnassigned
    + privilegeViewUnassigned
    + advertMissing;
  return {
    myLv, configMaxLv, maxLv, maxUnknown,
    showLv: showCapped, titleLv,
    titleName: titleRow?.name ?? null,
    showName: showRow?.name ?? null,
    showIdx: showRow?.idx ?? null,
    tab,
    iconVipSource,
    iconVipVisible: myLv == null
      ? null : myLv <= 5,
    effVip,
    effVipGrpVisible: myLv == null
      ? null : myLv > 5,
    needMoney, barMaximum, barValue,
    barLabel: barValue == null
        || barMaximum == null ? null
      : barValue + "/" + barMaximum,
    moneyLab, moneyImgSource, moneyLab2,
    moneyLab3, moneyLab4,
    consume, consumeOwned,
    btnchargeVisible, btncharge2GrpVisible,
    btnBuyVisible, btnBuy2GrpVisible,
    imgGetVisible,
    goods, pictures, picturesExtra,
    iconTitleSource,
    iconTitleVisible: showRow
      ? showCapped <= 5 : null,
    effTitle,
    effTitleGrpVisible: showRow
      ? showCapped > 5 : null,
    groupWelfareVisible, groupTqVisible,
    groupWelfare2Visible,
    togWelSelected, togTqSelected,
    togVisible, imgWelfareSource,
    privilegeItems,
    privilegeRowCount: privRows?.length
      ?? null,
    gaim,
    confMissing: missing,
    awardMissing, awardEff, effUnassigned,
    tipsUnassigned,
    privilegeViewUnassigned,
    deadBigIconSkin, openArgIgnored,
    skinDefaultRows, externalDeadBranch,
    colorMissing, view1BarSwap,
    advertMissing,
    unassigned,
  };
}

export function vipListItemsFor(data) {
  return (info) => {
    if (info.tag !== "List") return null;
    if (info.id === "itemList"
        || info.itemRendererSkinName
          === "ItemBaseSkin")
      return (data?.goods ?? [])
        .map((d) => ({ data: d }));
    if (info.id === "gList"
        || info.itemRendererSkinName
          === "VipItemSkin")
      return (data?.privilegeItems ?? [])
        .map((d) => ({ data: d }));
    return null;
  };
}

export function vipSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

function applyHelpers(list, stats,
    resIndex) {
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find(
        (i) => i.id === id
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
      const resolved = resolveSource(
        resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}), source };
  };
  const setRuntime = (item, extra) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}), ...extra };
  };
  const finish = () => {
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
  };
  return { byId, childOf, need, setLabel,
    setVisible, setImage, setRuntime,
    finish };
}

// 主窗赋值 (VipViewSkin)
export function applyVipSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    awardItems: 0, privilegeItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const h = applyHelpers(list, stats,
    resIndex);
  for (const id of ["dragDropUI",
      "btnClose", "iconVip", "effVipGrp",
      "btncharge", "btncharge2Grp",
      "moneyLab", "moneyImg", "moneyLab2",
      "ImgTabBgleft", "ImgTabBgRigth",
      "bar", "groupWelfare", "btn_prev",
      "btn_next", "iconTitle",
      "effTitleGrp", "itemList", "btnBuy",
      "btnBuy2Grp", "moneyLab4",
      "moneyImg2", "moneyLab3", "btnViptq",
      "icon_Vip0", "icon_Vip1",
      "icon_Vip2", "imgGet",
      "groupWelfare2", "imgWelfare",
      "btnWelfare", "lbNeedMoney",
      "togBtnVipWel", "togBtnViptq",
      "groupTq", "gList"])
    h.need(id);
  h.setImage(h.byId("iconVip"),
    data.iconVipSource);
  h.setVisible(h.byId("iconVip"),
    data.iconVipVisible);
  h.setVisible(h.byId("effVipGrp"),
    data.effVipGrpVisible,
    { eff: data.effVip });
  h.setLabel(h.byId("lbNeedMoney"),
    data.needMoney?.text ?? null,
    { segments: data.needMoney?.segments
        ?? null });
  const bar = h.byId("bar");
  if (bar) {
    h.setRuntime(bar, {
      value: data.barValue,
      maximum: data.barMaximum,
      label: data.barLabel });
    h.setLabel(h.childOf(bar,
      "labelDisplay"), data.barLabel);
    const thumb = h.childOf(bar, "thumb");
    if (thumb && data.barValue != null
        && data.barMaximum > 0) {
      const pct = Math.max(0, Math.min(1,
        data.barValue / data.barMaximum));
      thumb.rect = { ...thumb.rect,
        width: bar.rect.width * pct };
      h.setRuntime(thumb, { pct });
    }
  }
  h.setVisible(h.byId("btncharge"),
    data.btnchargeVisible);
  h.setVisible(h.byId("btncharge2Grp"),
    data.btncharge2GrpVisible);
  h.setLabel(h.byId("moneyLab"),
    data.moneyLab);
  h.setImage(h.byId("moneyImg"),
    data.moneyImgSource);
  h.setLabel(h.byId("moneyLab2"),
    data.moneyLab2);
  h.setVisible(h.byId("groupWelfare"),
    data.groupWelfareVisible);
  h.setVisible(h.byId("groupTq"),
    data.groupTqVisible);
  h.setVisible(h.byId("groupWelfare2"),
    data.groupWelfare2Visible);
  h.setImage(h.byId("imgWelfare"),
    data.imgWelfareSource);
  h.setVisible(h.byId("togBtnVipWel"),
    data.togVisible,
    { selected: data.togWelSelected });
  h.setVisible(h.byId("togBtnViptq"),
    data.togVisible,
    { selected: data.togTqSelected });
  h.setVisible(h.byId("ImgTabBgleft"),
    data.togVisible);
  h.setVisible(h.byId("ImgTabBgRigth"),
    data.togVisible);
  h.setImage(h.byId("iconTitle"),
    data.iconTitleSource);
  h.setVisible(h.byId("iconTitle"),
    data.iconTitleVisible);
  h.setVisible(h.byId("effTitleGrp"),
    data.effTitleGrpVisible,
    { eff: data.effTitle });
  data.pictures.forEach((source, n) =>
    h.setImage(h.byId(`icon_Vip${n}`),
      source));
  h.setVisible(h.byId("btnBuy"),
    data.btnBuyVisible,
    { idx: data.showIdx });
  h.setVisible(h.byId("btnBuy2Grp"),
    data.btnBuy2GrpVisible,
    { idx: data.showIdx });
  h.setLabel(h.byId("moneyLab4"),
    data.moneyLab4?.text ?? null,
    { segments: data.moneyLab4?.segments
        ?? null });
  h.setImage(h.byId("moneyImg2"),
    data.moneyImgSource);
  h.setLabel(h.byId("moneyLab3"),
    data.moneyLab3?.text ?? null,
    { segments: data.moneyLab3?.segments
        ?? null });
  h.setVisible(h.byId("imgGet"),
    data.imgGetVisible);
  h.setRuntime(h.byId("btnViptq"),
    { showLv: data.showLv,
      privilegeViewUnassigned:
        data.privilegeViewUnassigned });
  h.setRuntime(h.byId("btn_prev"),
    { showLv: data.showLv });
  h.setRuntime(h.byId("btn_next"),
    { showLv: data.showLv,
      maxLv: data.maxLv });

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    const d = r.data;
    if (d.kind === "vipAward") {
      stats.awardItems++;
      h.setRuntime(r, { index: d.index,
        type: d.type, id: d.id,
        count: d.count,
        missingConf: d.missingConf });
      if (d.missingConf) continue;
      h.setImage(h.childOf(r, "itemBg"),
        d.bgSource);
      h.setImage(h.childOf(r, "itemIcon"),
        d.iconSource);
      h.setLabel(h.childOf(r, "itemCount"),
        d.countText);
      h.setImage(h.childOf(r, "imgNuBg"),
        d.imgNuSource);
      h.setVisible(h.childOf(r, "imgNuBg"),
        d.imgNuVisible);
      h.setVisible(h.childOf(r, "bestEquip"),
        d.bestVisible);
      h.setVisible(h.childOf(r, "starLabel"),
        d.starVisible);
      h.setVisible(h.childOf(r, "compareImg"),
        false);
    } else if (d.kind === "vipPrivilege") {
      stats.privilegeItems++;
      h.setRuntime(r, { index: d.index,
        idx: d.idx, hasTips: !!d.tips });
      h.setLabel(h.childOf(r, "lbVipName"),
        d.name);
      d.cells.forEach((cell, n) => {
        h.setImage(
          h.childOf(r, `flagVip${n + 1}`),
          cell.flagSource);
        h.setVisible(
          h.childOf(r, `flagVip${n + 1}`),
          cell.flagVisible);
        h.setLabel(
          h.childOf(r, `lbVip${n + 1}`),
          cell.labelText);
        h.setVisible(
          h.childOf(r, `lbVip${n + 1}`),
          cell.labelVisible);
      });
    }
  }
  return h.finish();
}

// 获取道具子窗赋值
// (VipGaimItemWinSKin)
export function applyVipGaimSkinData(
    list, data, { resIndex = null } = {}) {
  const g = data.gaim;
  const stats = {
    awardItems: 0, privilegeItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    unassigned: g?.unassigned
      ?? data.unassigned ?? 0,
  };
  const h = applyHelpers(list, stats,
    resIndex);
  for (const id of ["dragDropUI",
      "consumeImg", "consumeImg2",
      "itemBg", "itemIcon", "itemNu",
      "itemName", "itemDesc", "itemDesc2",
      "priceLab", "consumeLab",
      "consumeLab2", "consumeLab3",
      "consumeLab4", "buyBtn", "btnClose"])
    h.need(id);
  if (g) {
    h.setImage(h.byId("consumeImg"),
      g.consumeSource);
    h.setImage(h.byId("consumeImg2"),
      g.consumeSource);
    h.setLabel(h.byId("consumeLab"),
      g.consumeLab);
    h.setLabel(h.byId("consumeLab2"),
      g.consumeLab2);
    h.setLabel(h.byId("consumeLab3"),
      g.consumeLab3);
    h.setLabel(h.byId("consumeLab4"),
      g.consumeLab4);
    h.setImage(h.byId("itemBg"), g.itemBg);
    h.setImage(h.byId("itemIcon"),
      g.itemIcon);
    h.setLabel(h.byId("itemName"),
      g.itemName);
    h.setImage(h.byId("itemNu"),
      g.itemNuSource);
    h.setVisible(h.byId("itemNu"),
      g.itemNuVisible);
    h.setLabel(h.byId("itemDesc"),
      g.itemDesc?.text ?? null,
      { segments: g.itemDesc?.segments
          ?? null });
    h.setLabel(h.byId("itemDesc2"),
      g.itemDesc2?.text ?? null,
      { segments: g.itemDesc2?.segments
          ?? null });
    h.setLabel(h.byId("priceLab"),
      g.priceLab?.text ?? null,
      { segments: g.priceLab?.segments
          ?? null });
    h.setRuntime(h.byId("buyBtn"),
      { shopCfg: g.shopCfg,
        buyNum: g.buyNum, isMax: g.isMax });
  }
  return h.finish();
}
