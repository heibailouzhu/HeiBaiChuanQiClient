// Buff/通用文本 tip TipsBuffView
// 1:1 界面赋值层 (2026-12-30,
// 1:1 界面重写第八十四步,
// tips/common 系统第三步):
// 把旧 TipsBuffView 赋值规则
// 喂 TipsBuffSkin (底图
// 9s_bg_2 scale9Grid 3,3,24,24
// 四边全铺 + txt 四边各 6
// size=20 textColor=0xe5ddcf
// stroke=2 lineSpacing=3;
// 皮肤无宽高, 尺寸靠 txt
// 自动度量, 未核清显形)。
// 核旧 main.min.js 全类
// app.TipsBuffView (构造/
// inItFunction/onResizeUI/close
// 四方法, 基类 app.TipsBase):
// - 构造: 只设 skinName=
//   TipsBuffSkin; touch 全关
//   与 xy=null 来自基类构造。
// - inItFunction: 再关一遍
//   touchEnabled/touchChildren
//   (与基类重复, 与
//   TipsMoneyView 空实现、
//   TipsSkillDescView 构造重设
//   均不同)。
// - onResizeUI(input, xy) 覆写
//   基类 (本窗无 updateStr,
//   管理器直调 onResizeUI):
//   先无条件 super.onResizeUI
//   定位 (读 xy.x, xy 缺失抛错
//   在赋值之前, 旧文案/data/
//   位置全残留), 再守卫
//   input && xy 才赋
//   data=input、xy=xy (原引用
//   覆盖基类存的副本, 后续外部
//   改 xy 对象会连带改本窗
//   xy, 照录)、txt.text=
//   input+"" (纯 text 非
//   textFlow, 不 trim 不补尾
//   换行, 非字符串真值拼串)。
//   input 假值但 xy 有效:
//   位置/xy 已被基类更新,
//   data/txt 旧值残留 (与
//   TipsMoneyView 假值整段空跑
//   不同, 照录)。
//   定位仅右/下钳制无左/上,
//   用赋值前旧尺寸钳制。
//   舞台 RESIZE 时基类 onResize
//   以 (null, xy) 调本覆写:
//   只重定位, data/txt 不变。
// - 真实调用方: TipsType.
//   TIPS_BUFF=1, 管理器 uMEZy
//   对象池 pop 后 onResizeUI
//   (data, xy); 入参多为
//   i.str / data.tips /
//   data.name / 语言表串,
//   调用方全以真值守卫
//   (i.str && / data.tips &&
//   等), 假值入参实际到不了
//   本窗; xy 多为目标中心或
//   右上角全局坐标。
// - close(): 无入参, 清
//   data=null、txt.text="",
//   不清 xy/位置 (靠移出舞台
//   xy=null), 对象池复用。
// 本窗无按钮/无红点/无第三方
// 上报/无外链, touch 全关,
// 点击只透出无意图。未核清:
// 皮肤无宽高时 Egret 度量
// (txt 自动宽高+四边 6)、
// 舞台尺寸真实来源, 显形
// 未赋值不编造。
import { resolveSource }
  from "./exml.mjs";

// opened=false 未 onResizeUI
// 空态 (txt 皮肤默认 ""
// 未赋值计 1); closed=true
// onResizeUI 后 close 残留态
// (data/txt 清空, xy/位置
// 残留); input 假值 xy 有效
// 时只定位 (prevData/prevText
// 残留); xy 缺失抛错全残留。
export function tipsBuffSkinData({
  input = null,
  xy = null,
  stage = { width: 1280, height: 720 },
  size = { width: 0, height: 0 },
  opened = true,
  closed = false,
  prevData = null,
  prevText = "",
  prevXy = null,
} = {}) {
  let data = prevData;
  let text = prevText;
  let textAssigned = false;
  let threw = false;
  let curXy = prevXy;
  let x = prevXy?.x ?? null;
  let y = prevXy?.y ?? null;
  const everOpened = opened || closed;
  if (everOpened) {
    try {
      // 旧序: super 定位无条件
      // (xy 缺失读 .x 抛错全
      // 残留) -> input&&xy 守卫
      // 赋 data/xy原引用/txt
      x = xy.x;
      y = xy.y;
      if (x + size.width > stage.width)
        x = stage.width - size.width;
      if (y + size.height > stage.height)
        y = stage.height - size.height;
      curXy = { x: xy.x, y: xy.y };
      if (input && xy) {
        data = input;
        curXy = xy;
        text = input + "";
        textAssigned = true;
      }
    } catch {
      threw = true;
      data = prevData;
      text = prevText;
      curXy = prevXy;
      x = prevXy?.x ?? null;
      y = prevXy?.y ?? null;
    }
  }
  if (closed) {
    data = null;
    text = "";
    textAssigned = true;
  }
  const unassigned = everOpened
    && (textAssigned || threw) ? 0 : 1;
  return {
    opened: everOpened && !closed,
    everOpened,
    closed,
    threw,
    skinName: "TipsBuffSkin",
    touchEnabled: false,
    touchChildren: false,
    data,
    text,
    textAssigned,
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
export function tipsBuffClickIntent(
    data, target) {
  return { kind: "none",
    target: target ?? null,
    touchEnabled: false,
    reproduced: false };
}

export function tipsBuffListItemsFor(
    data) {
  return () => null;
}

export function tipsBuffSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// txt.text 赋纯文本, 根节点
// 记定位/xy/关闭残留, 静态
// 底图 9s_bg_2 按 resIndex
// 核 source 命中。
export function applyTipsBuffSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    textAssigned: false,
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
  const lab = need("txt");
  if (lab) {
    lab.runtimeData = {
      ...(lab.runtimeData ?? {}),
      x: data.x, y: data.y,
      xy: data.xy,
      closed: data.closed,
      threw: data.threw,
      touchEnabled: false };
    if (data.textAssigned) {
      if (lab.label)
        lab.label = { ...lab.label,
          text: data.text };
      lab.runtimeData.text = data.text;
      stats.textAssigned = true;
    }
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
