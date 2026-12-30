// 资源不足提示窗
// TipsInsuffResourcesView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第九十四步,
// tips/common 系统第十三步):
// 把旧 TipsInsuffResourcesView
// 赋值规则喂
// TipsInsuffResourcesSkin
// (331x145, dragDropUI
// revive_bg scale9Grid
// 37,18,227,109 width331 无高 +
// strLab 280x50 size20 居中
// textColor 0xe5ddcf 皮肤默认
// "还差点元宝，充点小钱玩玩！！" +
// btnGoto label 前往充值 y90
// sz_btn + btnClose 60x60
// x315 y-10 btn_guanbi3/4)。
// 选窗理由: 任务首选且核实
// 真实存在 (main.min.js
// TipsInsuffResources 计数 8,
// 皮肤 TipsInsuffResourcesSkin
// .exml), EquipContrast/
// StarLevel 亦存在留后续。
// 核旧 main.min.js 全类
// app.TipsInsuffResourcesView
// (构造/open/onClick/close
// 四方法, 基类 app.gIRYTi,
// 注册 mAYZL.reg(e,
// yCIt.CtcxUT)):
// - 构造: moneyType=0,
//   skinName=
//   TipsInsuffResourcesSkin,
//   name=TipsInsuffResourcesView,
//   setPostData(UIOpenViewMode.
//   OPENVIEW_CENTER) 居中;
//   无 initUI/inItFunction,
//   touch 不关 (与 tips 小窗
//   全关不同, 本窗是模态窗)。
// - open(...args): args[0]
//   真值才覆写 moneyType
//   (传 0/不传全残留上次值,
//   对象复用怪癖照录);
//   moneyType==ZnGy.qatYuanbao
//   (=4) 时 strLab.textFlow=
//   hETx.qYVI(CrmPU.
//   language_Tips136)
//   ="|C:0xe5ddcf&T:还差点元宝，
//   充点零花钱玩玩！|" (零花钱/
//   单叹号, 与皮肤默认小钱/
//   双叹号不一致照录), 否则
//   strLab.text="" (只清 text,
//   textFlow 字段本身是否连带
//   清属 Egret Label 语义
//   未核清); 末尾 vKruVZ
//   (TOUCH_TAP) 绑 btnGoto
//   后 btnClose, 每 open 重绑
//   (addEventListener 同函数
//   去重属 Egret 语义未核清)。
//   btnGoto/btnClose label 与
//   dragDropUI 永不赋值,
//   全靠皮肤默认。
// - 真实调用方 4 处全传
//   qatYuanbao: 通用不足分流
//   case20、抽奖校验 drawPrice
//   不足 return -4、商店购买
//   price.type==qatYuanbao
//   余额不足、狂暴开启
//   curMoney<costMoney;
//   非元宝分支 (text="")
//   当前无真实入参喂,
//   死分支照录。首开不传参
//   moneyType=0 落空文案,
//   开过元宝后再不传参
//   残留 4 仍显元宝文案。
// - onClick: btnGoto 先
//   RechargeMgr.ins().onPay("")
//   再 mAYZL.close(this);
//   onPay 首行 return void
//   close(RechargeView)+
//   open(RechargeView), 其后
//   支付代码全死代码照录
//   (intent 只透出不真开);
//   btnClose 只 close(this);
//   其余 target 无动作。
// - close(...args): 基类
//   close + $onClose 后 fEHj
//   解绑 btnClose 再 btnGoto
//   (与绑定序相反照录);
//   moneyType/strLab 全残留
//   不清, 入参全忽略。
// 无红点/第三方上报/外链
// (onPay 死代码里的支付
// 外链不可达, 不复刻)。
// 未核清: text="" 是否连带
// 清 textFlow、TOUCH_TAP
// 重复绑去重、OPENVIEW_CENTER
// 居中精确坐标 (舞台尺寸
// 来源)、dragDropUI 高度
// (皮肤无高靠图集帧),
// 显形未赋值不编造。
import { resolveSource }
  from "./exml.mjs";
import { ruleRichSegments }
  from "./rule_skin_data.mjs";

export const QAT_YUANBAO = 4;
export const TIPS136_RAW =
  "|C:0xe5ddcf&T:还差点元宝，"
  + "充点零花钱玩玩！|";
export const SKIN_DEFAULT_TEXT =
  "还差点元宝，充点小钱玩玩！！";

// opened=false 未 open 空态
// (strLab 皮肤默认文案未赋值
// 计 1); moneyTypeArg 为
// open 首参 (undefined/0
// 假值不覆写, prev 残留);
// closed=true open 后 close
// 残留态 (文案/moneyType
// 全残留, 监听已解绑)。
export function
    tipsInsuffResourcesSkinData({
  moneyTypeArg = undefined,
  opened = true,
  closed = false,
  prev = null,
} = {}) {
  let moneyType = prev?.moneyType ?? 0;
  let text = prev?.text
    ?? SKIN_DEFAULT_TEXT;
  let raw = prev?.raw ?? null;
  let segments = prev?.segments ?? [];
  let textAssigned =
    prev?.textAssigned ?? false;
  let branch = "unopened";
  let argApplied = false;
  const everOpened = opened || closed;
  if (everOpened) {
    if (moneyTypeArg) {
      moneyType = moneyTypeArg;
      argApplied = true;
    }
    if (moneyType == QAT_YUANBAO) {
      raw = TIPS136_RAW;
      const rich =
        ruleRichSegments(raw);
      text = rich.text;
      segments = rich.segments;
      branch = "yuanbao";
    } else {
      // 旧只赋 text="", raw/
      // segments 字段残留透出
      text = "";
      branch = "empty";
    }
    textAssigned = true;
  }
  const unassigned = textAssigned
    ? 0 : 1;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    skinName:
      "TipsInsuffResourcesSkin",
    name: "TipsInsuffResourcesView",
    postMode: "OPENVIEW_CENTER",
    layer: "CtcxUT",
    moneyType,
    argApplied,
    branch,
    text,
    raw,
    segments,
    textAssigned,
    gotoLabel: "前往充值",
    gotoLabelAssigned: false,
    closeLabel: "",
    closeLabelAssigned: false,
    listenersBound:
      everOpened && !closed
        ? ["btnGoto", "btnClose"]
        : [],
    closeUnbindOrder: closed
      ? ["btnClose", "btnGoto"]
      : [],
    redDots: 0,
    unassigned,
  };
}

// 点击意图只透出不真发:
// btnGoto=onPay("") (实为
// close+open RechargeView,
// 其后支付死代码) 后
// close(this); btnClose=
// close(this); 其余无动作。
export function
    tipsInsuffResourcesClickIntent(
      data, target) {
  if (target === "btnGoto")
    return { kind: "recharge",
      target,
      onPayArg: "",
      onPayEffect:
        "close+open RechargeView",
      thenClose: true,
      reproduced: false };
  if (target === "btnClose")
    return { kind: "close",
      target, thenClose: true,
      reproduced: false };
  return { kind: "none",
    target: target ?? null,
    reproduced: false };
}

export function
    tipsInsuffResourcesListItemsFor(
      data) {
  return () => null;
}

export function
    tipsInsuffResourcesSkinSignature(
      data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// strLab.text 赋富文本纯文本
// (逐段样式记 runtimeData),
// btnGoto/btnClose 记 label
// 永不赋与监听态, 静态图
// revive_bg/sz_btn/
// btn_guanbi3 按 resIndex
// 核 source 命中。
export function
    applyTipsInsuffResourcesSkinData(
      list, data,
      { resIndex = null } = {}) {
  const stats = {
    textAssigned: false,
    segmentCount: data.segments.length,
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
  const lab = need("strLab");
  if (lab && data.textAssigned) {
    if (lab.label)
      lab.label = { ...lab.label,
        text: data.text };
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      text: data.text,
      raw: data.raw,
      segments: data.segments,
      branch: data.branch,
      moneyType: data.moneyType };
    stats.textAssigned = true;
  }
  for (const id of ["btnGoto",
      "btnClose", "dragDropUI"]) {
    const item = need(id);
    if (item) item.runtimeData = {
      ...(item.runtimeData ?? {}),
      labelAssigned: false,
      listenersBound:
        data.listenersBound
          .includes(id),
      closed: data.closed };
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
