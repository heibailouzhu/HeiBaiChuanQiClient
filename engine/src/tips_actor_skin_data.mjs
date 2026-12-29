// 战力滚动数字窗 TipsActorView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十八步,
// tips/common 系统第七步):
// 把旧 TipsActorView 赋值规则
// 喂 TipsActorSkin (422x59:
// effGrp x181 y58 touch 全关;
// Group 224x58 x190 y14 内
// Scroller h29 x2 y3>
// attrStrGrp + Image sx_num_p
// x66 y7 + Scroller h24
// x86.5 y4.5 visible=false>
// tarNumGrp, HorizontalLayout
// verticalAlign=middle
// gap=-6; jobImg/fightnum_bg
// 在皮肤里注释掉, 运行时
// 代码新建)。
// 选窗理由: 上一步下一步首选
// 本窗; 无配置表依赖, 纯
// cur/tar/type 三入参 +
// Tween 时序。TipsEquipView
// 大窗仍留拆步。
// 核旧 main.min.js 全类
// app.TipsActorView (基类
// app.BaseView, 不是
// TipsBase, 无 updateStr/
// onResizeUI):
// - 构造: bitLabArr/tarPosArr/
//   addNumArr/addNumPos=[],
//   skinName=TipsActorSkin,
//   touchEnabled/touchChildren
//   全关。
// - setData(cur, tar, type):
//   fireMc 不存在才
//   ObjectPool.pop MovieClip
//   (scaleX=scaleY=1, touch
//   关, blendMode=ADD,
//   addChild 到 effGrp);
//   每次调用都新建 jobImg
//   (y=25, left=65,
//   addChildAt 0) 与 bg
//   (addChildAt 0,
//   source=fightnum_bg), 旧的
//   不移除累积 (怪癖照录,
//   Naoc 只摘最新一对);
//   s=cur.toString(),
//   a=tar.toString() (cur/tar
//   缺失在此抛错, 此时
//   fireMc/jobImg/bg 已建、
//   bg.source 已赋、
//   jobImg.source 未赋、
//   数组未重置、数字位未建);
//   (tar-cur).toString() 算完
//   丢弃死代码照录;
//   jobImg.source = type==1?
//   fightnum_z : type==2?
//   fightnum_m : fightnum_d
//   (松散比较, 其余含 3/缺失
//   全 fightnum_d);
//   bitLabArr/tarPosArr 重置
//   但 attrStrGrp 旧子件不清
//   (重复 setData 数字位
//   累积怪癖照录); 逐位
//   (r<a.length) BitmapLabel
//   width=22 font=num_5_fnt
//   lineSpacing=2
//   text="0123456789" x=20r,
//   y = a.length>s.length ?
//   (r==0?0:-28*+s[r-1]) :
//   -28*+s[r] (位数暴涨
//   s[r-1] 越界 undefined
//   得 NaN、负数/小数非数字
//   字符得 NaN、缩位时只建
//   a.length 位, 全照录),
//   tarPos=-28*+a[r]; 然后
//   playEffMc + playTween。
// - playEffMc: fireMc.
//   playFileEff(RES_DIR_EFF+
//   "eff_shuxing", 1, 回调
//   destroy 并置 null) ——
//   异步回调, 数据层只记
//   eff 名与待销毁, 不假装
//   已播完; 回调前重复
//   setData 复用同一 fireMc,
//   回调后下次新建。
// - playTween: 从 bitLabArr/
//   tarPosArr 末尾 pop
//   (最右位先滚), y==目标
//   直接递归下一位 (NaN 与
//   NaN 不等, NaN 位照滚),
//   否则 Tween 先 to{y:当前}
//   150ms 再 to{y:目标}
//   600ms 回调递归; 全部滚完
//   且 !addToEvent 时置 true
//   并 3000ms 定时 Naoc
//   (只排一次, addToEvent
//   已 true 不再排)。数据层
//   给 tweenPlan 数组核
//   顺序/跳过/时序, 不真跑
//   Tween; 滚完 bitLabArr/
//   tarPosArr 均 pop 空。
// - playAddTween 同构处理
//   addNumArr/addNumPos, 但
//   全仓 addNumArr 只在构造/
//   playAddTween 出现、无人
//   填充, playAddTween 无
//   调用方 (死代码核实);
//   tarNumGrp 全仓只在
//   Naoc removeChildren,
//   类内从不填充 (其
//   Scroller visible=false)。
// - Naoc: 摘定时器,
//   attrStrGrp/tarNumGrp
//   removeChildren,
//   addToEvent=false, 摘最新
//   jobImg/bg 并置 null
//   (累积的旧 jobImg/bg
//   残留上屏), 摘自身,
//   removeTweens(this),
//   ObjectPool.push; 不清
//   fireMc/数组残留/位置/
//   alpha/horizontalCenter/
//   bottom。
// - 调用方 showJobAttrTips:
//   jobAttr 已有先 pop 旧的
//   Naoc, ObjectPool.pop 本
//   窗, horizontalCenter=
//   -250, bottom=330 (iFbP)
//   或 430, alpha=1,
//   addChild, unshift 入
//   jobAttr, setData(curVal,
//   tarVal, type), 监听
//   REMOVED_FROM_STAGE;
//   全表 Tween bottom=
//   基底+59*下标 100ms 后
//   wait 3000 再 alpha->0
//   500ms (多条堆叠递增
//   59); removeTipsJobAttr
//   摘监听、left=y=NaN、
//   splice、再 push 一次池。
//   业务触发: 职业主攻属性
//   (战士物理/法师魔法/道士
//   道术) 增长 r>0 才
//   showJobAttrTips, type
//   1/2/3 对应三职业。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关。
// 未核清: BitmapLabel
// num_5_fnt 字形尺寸与
// Scroller 裁剪实测/
// RES_DIR_EFF 实际路径与
// eff_shuxing 时长/
// HorizontalLayout gap=-6
// 对 Scroller/Image 的实际
// 排布 (皮肤 x 与布局并存)/
// iFbP 判定来源, 显形未
// 赋值不编造。
import { resolveSource }
  from "./exml.mjs";

// opened=false 未 setData
// 空态; closed=true setData
// 后 Naoc 残留态; prev 为
// 对象池复用/重复 setData
// 残留 {digits, tarDigits,
// jobImgs, bgs, fireMc,
// addToEvent, bitLabArr,
// tarPosArr, horizontalCenter,
// bottom, alpha} (取上一次
// 返回的同名字段即可)。
// unassigned 口径: jobImg.
// source 未赋计 1 + 本次
// 数字位未建计 1 (空态 2,
// cur/tar 缺失抛错 2,
// 正常 0, Naoc 后 0——
// 清理已执行不计未赋值)。
export function tipsActorSkinData({
  cur = undefined,
  tar = undefined,
  type = undefined,
  opened = true,
  closed = false,
  prev = {},
  horizontalCenter = undefined,
  bottom = undefined,
  alpha = undefined,
} = {}) {
  const everOpened = opened || closed;
  let digits = [...(prev.digits ?? [])];
  let tarDigits =
    [...(prev.tarDigits ?? [])];
  let jobImgs = [...(prev.jobImgs ?? [])];
  let bgs = [...(prev.bgs ?? [])];
  let fireMc = prev.fireMc ?? null;
  let addToEvent = prev.addToEvent ?? false;
  let bitLabArr = [...(prev.bitLabArr ?? [])];
  let tarPosArr = [...(prev.tarPosArr ?? [])];
  const hc = horizontalCenter
    ?? prev.horizontalCenter ?? -250;
  const bt = bottom ?? prev.bottom ?? 430;
  const al = alpha ?? prev.alpha ?? 1;
  let curStr = null;
  let tarStr = null;
  let diffStr = null;
  let jobSource = null;
  let jobSourceAssigned = false;
  let digitsBuilt = false;
  let newDigits = [];
  let tweenPlan = [];
  let tweenTotalMs = 0;
  let closeTimerMs = null;
  let threw = false;
  let throwStage = null;
  let fireMcCreated = false;
  if (everOpened) {
    // fireMc 不存在才新建
    if (!fireMc) {
      fireMc = { scaleX: 1, scaleY: 1,
        touchEnabled: false,
        blendMode: "ADD",
        parent: "effGrp",
        eff: "eff_shuxing",
        destroyOnEffEnd: true };
      fireMcCreated = true;
    }
    // 每次新建 jobImg/bg 累积,
    // bg.source 先赋
    const jobImg = { source: null,
      y: 25, left: 65, addChildAt: 0,
      sourceAssigned: false };
    jobImgs.push(jobImg);
    bgs.push({ source: "fightnum_bg",
      addChildAt: 0,
      sourceAssigned: true });
    try {
      try {
        curStr = cur.toString();
      } catch (e) {
        throwStage = "curToString";
        throw e;
      }
      try {
        tarStr = tar.toString();
      } catch (e) {
        throwStage = "tarToString";
        throw e;
      }
      // 死代码: 算完丢弃照录
      diffStr = (tar - cur).toString();
      jobSource = type == 1
        ? "fightnum_z"
        : type == 2
          ? "fightnum_m" : "fightnum_d";
      jobImg.source = jobSource;
      jobImg.sourceAssigned = true;
      jobSourceAssigned = true;
      bitLabArr = [];
      tarPosArr = [];
      for (let r = 0;
          r < tarStr.length; r++) {
        const y = tarStr.length
            > curStr.length
          ? (r == 0 ? 0
            : -28 * +curStr[r - 1])
          : -28 * +curStr[r];
        const digit = { index: r,
          x: 20 * r, y,
          tarY: -28 * +tarStr[r],
          width: 22, font: "num_5_fnt",
          lineSpacing: 2,
          text: "0123456789" };
        digits.push(digit);
        newDigits.push(digit);
        bitLabArr.push(digit);
        tarPosArr.push(digit.tarY);
      }
      digitsBuilt = true;
      // playTween 计划: 末尾 pop
      // 最右先滚, 相等跳过,
      // 其余 150+600 串行
      let offset = 0;
      while (bitLabArr.length > 0) {
        const tarY = tarPosArr.pop();
        const digit = bitLabArr.pop();
        const skipped = digit.y == tarY;
        tweenPlan.push({
          index: digit.index,
          fromY: digit.y, toY: tarY,
          skipped,
          holdMs: skipped ? 0 : 150,
          rollMs: skipped ? 0 : 600,
          startOffsetMs: offset });
        if (!skipped) offset += 750;
      }
      tweenTotalMs = offset;
      if (!addToEvent) {
        addToEvent = true;
        closeTimerMs = 3000;
      }
    } catch {
      threw = true;
    }
  }
  let pooled = false;
  if (closed && everOpened) {
    // Naoc: 清数字组, 只摘最新
    // jobImg/bg, fireMc/旧件/
    // 位置 alpha 全残留
    digits = [];
    tarDigits = [];
    addToEvent = false;
    jobImgs = jobImgs.slice(0, -1);
    bgs = bgs.slice(0, -1);
    pooled = true;
  }
  const unassigned = closed
    && everOpened ? 0
    : (jobSourceAssigned ? 0 : 1)
      + (digitsBuilt ? 0 : 1);
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    pooled,
    threw,
    throwStage,
    skinName: "TipsActorSkin",
    touchEnabled: false,
    touchChildren: false,
    curStr,
    tarStr,
    diffStr,
    type: type ?? null,
    jobSource,
    jobSourceAssigned,
    digitsBuilt,
    digits,
    newDigits,
    digitCount: digits.length,
    tarDigits,
    jobImgs,
    bgs,
    jobImg: closed && everOpened
      ? null : (jobImgs.at(-1) ?? null),
    bg: closed && everOpened
      ? null : (bgs.at(-1) ?? null),
    fireMc,
    fireMcCreated,
    bitLabArr,
    tarPosArr,
    addNumArr: [],
    addNumPos: [],
    addTweenPlan: [],
    tweenPlan,
    tweenTotalMs,
    closeTimerMs,
    addToEvent,
    horizontalCenter: hc,
    bottom: bt,
    alpha: al,
    redDots: 0,
    unassigned,
  };
}

// touch 全关无按钮: 点击只
// 透出无意图, 不复刻。
export function tipsActorClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsActorListItemsFor(
    data) {
  return () => null;
}

export function tipsActorSkinSignature(
    data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// attrStrGrp 记数字位累积/
// tween 计划/jobImg/bg 累积,
// effGrp 记 fireMc, tarNumGrp
// 记恒空目标组, 静态
// sx_num_p 按 resIndex 核
// source 命中; 运行时新建件
// 不在皮肤清单内只计数透出。
export function applyTipsActorSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    digitCount: data.digitCount,
    newDigitCount: data.newDigits.length,
    jobImgCount: data.jobImgs.length,
    bgCount: data.bgs.length,
    jobSource: data.jobSource,
    jobSourceAssigned:
      data.jobSourceAssigned,
    fireMcPresent: !!data.fireMc,
    tweenTotalMs: data.tweenTotalMs,
    closeTimerMs: data.closeTimerMs,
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
  const grp = need("attrStrGrp");
  if (grp) grp.runtimeData = {
    ...(grp.runtimeData ?? {}),
    curStr: data.curStr,
    tarStr: data.tarStr,
    diffStr: data.diffStr,
    type: data.type,
    jobSource: data.jobSource,
    digits: data.digits,
    tweenPlan: data.tweenPlan,
    tweenTotalMs: data.tweenTotalMs,
    closeTimerMs: data.closeTimerMs,
    addToEvent: data.addToEvent,
    jobImgs: data.jobImgs,
    bgs: data.bgs,
    closed: data.closed,
    threw: data.threw,
    throwStage: data.throwStage,
    horizontalCenter:
      data.horizontalCenter,
    bottom: data.bottom,
    alpha: data.alpha,
    touchEnabled: false };
  const eff = need("effGrp");
  if (eff) eff.runtimeData = {
    ...(eff.runtimeData ?? {}),
    fireMc: data.fireMc,
    fireMcCreated: data.fireMcCreated };
  const tarGrp = need("tarNumGrp");
  if (tarGrp) tarGrp.runtimeData = {
    ...(tarGrp.runtimeData ?? {}),
    tarDigits: data.tarDigits,
    addTweenPlan: data.addTweenPlan };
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
