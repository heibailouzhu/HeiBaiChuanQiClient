// VIP 客服二维码窗三宿主
// QQVipCodeSkin /
// VIP4366CodeSkin /
// FuliLuDaShiVipCodeSkin
// 1:1 界面赋值层 (2026-12-31,
// 1:1 界面重写第一百二十四步,
// tips/common 系统第四十三步):
// allPlatformFuli 其余主窗
// (QQ 蓝钻/37/Ku25 主窗/
// sogou 主窗) 偏大, 三个
// VIP 码子窗同构最小完整,
// 先拆子窗做本步。
// 旧 main.min.js 三 view 类
// app.QQVipCodeView /
// app.VIP4366CodeView /
// app.FuliLuDaShiVipCodeView
// (均 gIRYTi 子类,
// percentWidth/Height=100,
// 无 setPostData, 注册
// mAYZL.reg CtcxUT)。
// 无 PlayFun 入口/RuleIcon:
// 均由父窗 codeBtn 打开,
// 父窗门控 qqLabel.visible
// (QQ/4366) 或 wxLabel.visible
// (鲁大师) 假时只弹
// language_System98 不开窗
// (父窗逻辑, 本窗不复刻,
// 只记录 entryGate)。
// 皮肤差异照录:
// - QQ: Group 宽420, bg
//   bg_tipstc2_png, titleLabel
//   「vip客服微信二维码」,
//   二维码图 weixincode_qq_png
//   230x230 scale0.7,
//   dialogCloseBtn x405。
// - 4366: 同宽420/同 bg,
//   titleLabel「vip客服QQ
//   二维码」, qqcode_png
//   无宽高 scale0.7, 关闭 x405。
// - 鲁大师: Group 宽352, bg
//   bg_ldschaojivip2_png,
//   无 titleLabel 无二维码图
//   节点 (码疑在 bg 图内,
//   未核清), 关闭 x335。
// 三窗均 dialogMask
// alpha0.3 全屏 + 关闭钮内联
// btn_guanbi3/4 皮肤。
// 核旧怪癖:
// - initUI 只调 super.initUI,
//   无任何赋值; open 不调
//   super.open, 只绑
//   dialogCloseBtn 一钮
//   (部件缺在此抛)。
// - onClick 不看 target 无
//   switch: 任何点击都
//   mAYZL.close(this) 关窗
//   (与别窗 switch 分发不同
//   照录)。
// - close: super.close 传
//   arguments 数组当单参,
//   $onClose() 后解绑关闭钮;
//   鲁大师版 $onClose 与解绑
//   之间有游离表达式
//   t.FuLi4366MicroWin; (只
//   取值无调用, 疑拷贝残留
//   照录 strayExpr)。
// - 窗内无文本/图片赋值,
//   标题与二维码全皮肤静态;
//   无支付/外链/上报动作,
//   关窗只透出 pendingSegments。
// 未核清: gIRYTi 基类调用序/
// 无 setPostData 时默认打开
// 位置/$onClose 语义/鲁大师
// bg 图内是否含二维码/
// 二维码图真实指向 (不入仓
// 不外连)/父窗 codeBtn
// 门控细节 (属父窗步)。
import { resolveSource }
  from "./exml.mjs";

export const VIP_CODE_HOSTS = {
  qq: {
    className: "QQVipCodeView",
    skinName: "QQVipCodeSkin",
    groupWidth: 420, closeX: 405,
    bg: "bg_tipstc2_png",
    title: "vip客服微信二维码",
    codeImage: "weixincode_qq_png",
    entryGate: "qqLabel.visible",
    strayExpr: null },
  f4366: {
    className: "VIP4366CodeView",
    skinName: "VIP4366CodeSkin",
    groupWidth: 420, closeX: 405,
    bg: "bg_tipstc2_png",
    title: "vip客服QQ二维码",
    codeImage: "qqcode_png",
    entryGate: "qqLabel.visible",
    strayExpr: null },
  ludashi: {
    className: "FuliLuDaShiVipCodeView",
    skinName: "FuliLuDaShiVipCodeSkin",
    groupWidth: 352, closeX: 335,
    bg: "bg_ldschaojivip2_png",
    title: null, codeImage: null,
    entryGate: "wxLabel.visible",
    strayExpr: "FuLi4366MicroWin" },
};
export const VIP_CODE_ENTRY = null;

// 主状态机: host 选宿主
// (qq/f4366/ludashi, 未知
// 宿主按 qq 并 pending 显形),
// events 喂 initUI/open/
// clickClose/clickAny/close,
// hosts 覆盖部件存在性,
// prev 承接残留。
export function vipCodeSkinData({
  host = "qq", events = [],
  hosts = {}, prev = null,
} = {}) {
  const known = VIP_CODE_HOSTS[host];
  const H = known ?? VIP_CODE_HOSTS.qq;
  const part = { dialogCloseBtn: true,
    ...hosts };
  const st = prev ? { ...prev } : {
    host: known ? host : "qq",
    skinName: H.skinName,
    className: H.className,
    percentWidth: 100,
    percentHeight: 100,
    branch: "empty",
    open: false,
    boundClose: false,
    action: "none",
    assigned: [],
    threw: false,
    throwStage: null,
    pendingSegments: [] };
  st.assigned = [...(prev?.assigned ?? [])];
  st.pendingSegments
    = [...(prev?.pendingSegments ?? [])];
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id))
      st.assigned.push(id);
  };
  if (!known && events.length)
    pend("unknownHost");

  for (const ev of events) {
    if (ev.type === "initUI") {
      // 只调 super, 无赋值
      st.branch = "initUI";
    } else if (ev.type === "open") {
      if (!part.dialogCloseBtn) {
        st.threw = true;
        st.throwStage
          = "dialogCloseBtn.bind";
        st.branch = "openThrow";
        continue;
      }
      st.boundClose = true;
      mark("dialogCloseBtn");
      st.open = true;
      st.branch = "open";
    } else if (ev.type === "clickClose"
        || ev.type === "clickAny") {
      // onClick 不看 target:
      // 绑了关闭钮后任何点击
      // 都关窗; 未绑无 handler
      if (!st.boundClose) {
        st.action = "none";
        st.branch = "clickUnbound";
        continue;
      }
      st.open = false;
      st.action = "close";
      pend(`closeView:${H.className}`);
      st.branch = ev.type;
    } else if (ev.type === "close") {
      // super.close(arguments 数组)
      // + $onClose + [游离表达式]
      // + 解绑, 序照录
      if (H.strayExpr)
        pend(`stray:${H.strayExpr}`);
      st.boundClose = false;
      st.open = false;
      st.action = "close";
      st.branch = "close";
    } else {
      pend("unknownEvent");
      st.branch = "unknownEvent";
    }
  }

  const want = ["dialogCloseBtn"];
  st.unassigned = want
    .filter((id) => !st.assigned
      .includes(id)).length;
  return st;
}

export function vipCodeListItemsFor() {
  // 本窗无 List, 恒不展开
  return () => null;
}

export function vipCodeSkinSignature(data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单:
// 关闭钮绑钮/行动; 静态图
// 按 resIndex 核 source 命中
// (含内联关闭钮皮肤图)。
export function applyVipCodeSkinData(
    list, data,
    { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    subNodes: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments:
      data.pendingSegments ?? [],
  };
  const find = (id) => list.items
    .find((i) => i.id === id) ?? null;
  for (const id of ["dialogCloseBtn",
      "dialogMask", "bg"])
    if (!find(id))
      stats.hostMissing.push(id);
  const H = VIP_CODE_HOSTS[data.host]
    ?? VIP_CODE_HOSTS.qq;
  if (H.title && !find("titleLabel"))
    stats.hostMissing.push("titleLabel");
  const set = (item, patch) => {
    if (!item) return;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      ...patch };
  };
  set(find("dialogCloseBtn"), {
    bound: data.boundClose,
    action: data.action });
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source
        ?? item.source;
      if (item.tag !== "Image"
          || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const hostPath = p.slice(0, at);
        if (byPath.has(hostPath))
          return hostPath;
        p = hostPath;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath
      = parentPathOf(item.path);
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent
        ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
