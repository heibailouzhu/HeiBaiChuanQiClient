// 洗炼父壳 BaptismWin 1:1 界面
// 数据赋值层 (2026-12-29, 1:1
// 界面重写第八十步, forge
// 父壳第二步): 把旧 BaptismWin
// 赋值规则喂 ForgeWinSkin
// (919x644, 与 ForgeWin 同
// 皮肤: dragDropUI
// UIViewFrame ViewBgWin1Skin
// 912x646 width=921 + viewStack
// 869x558 居中 + ruleTips
// RuleTipsButton label="Button"
// ruleId=23)。
// 核旧 main.min.js 全类
// app.BaptismWin (构造/initUI/
// open/close 四方法, 无页签/
// 无红点/无其它子面板):
// - 构造: skinName=
//   ForgeWinSkin, name=
//   "ForgeWin" (字面量, 与
//   ForgeWin 构造逐字相同——
//   复制粘贴怪癖照录, 不是
//   "BaptismWin"), setPostData
//   OPENVIEW_CENTER 居中开,
//   注册 mAYZL + yCIt.CtcxUT。
//   入口 PlayFunConfig[72]
//   view=app.BaptismWin,
//   phoneIcon=icon_xilian,
//   4 转门槛 (第七十九步已核)。
// - initUI: 基类 initUI 后
//   dragDropUI.setParent(this)
//   (关闭钮点击关父窗, 同
//   ForgeWin), 新建唯一子面板
//   forgeRefining=
//   ForgeRefiningView,
//   skinName=ForgeRefiningSkin
//   (875x558), name=
//   language_System88「洗炼」
//   (语言表, 与 ForgeWin 子名
//   字面量「升星」不同),
//   left/right/top/bottom 全 0
//   + x/y=0 填满 viewStack,
//   addChild。即本壳无页签
//   切换, 只换子面板与标题。
// - open(...args): 入参全
//   忽略, 只三件事:
//   ruleTips.visible=false
//   (皮肤默认可见 label=
//   "Button" 的死钮恒隐,
//   ruleId=23 是锻造武器说明
//   与洗炼无关, 子面板自带
//   ruleId=78; label/ruleId
//   全类从不赋值计未赋值 1),
//   dragDropUI.setTitle(
//   language_System88「洗炼」)
//   (语言表非字面量, 与子
//   name 同源; setTitle 只赋
//   txt_name.text 存在才赋),
//   forgeRefining.open() 无参
//   转发 (子赋值见
//   forge_refining_skin_data)。
// - close(...args): 基类
//   close + $onClose 后
//   forgeRefining &&
//   forgeRefining.close(),
//   dragDropUI.destroy()
//   (解绑 btn_close 两监听,
//   _parent=null, 回收帧)
//   后 dragDropUI=null,
//   ruleTips=null; 但
//   forgeRefining/viewStack
//   引用不置 null (残留
//   怪癖), 标题 txt_name
//   文案不清空随帧销毁。
//   同实例 close 后再 open:
//   首句 ruleTips.visible
//   对 null 赋值抛错中断,
//   标题/子 open 都不跑
//   (reopenThrew 显形; 正常
//   重开靠 ViewManager 新建
//   实例重跑 initUI)。
// 本窗无红点/无第三方上报/
// 无外链; 关闭钮/规则钮
// 只透出意图不复刻点击。
// 子面板数据经 childData
// 直给 (真实 EquipStore
// 优先) 或 childInput 转
// forgeRefiningSkinData 建;
// 未 open 时子按 opened=
// false 空态 (initUI 已挂载
// 但子 open 未跑)。
import {
  forgeRefiningSkinData,
  forgeRefiningListItemsFor,
  applyForgeRefiningSkinData,
} from "./forge_refining_skin_data.mjs";

export const BAPTISM_WIN_TITLE = "洗炼";
export const BAPTISM_WIN_CHILD_NAME = "洗炼";
export const BAPTISM_WIN_RULE_ID = 23;
export const BAPTISM_WIN_CHILD_SKIN =
  "ForgeRefiningSkin";

// opened=false 未 open 空态
// (标题未赋值皮肤默认空,
// ruleTips 皮肤默认可见
// "Button"); closed=true
// open 后 close 残留态;
// reopen=true close 后同
// 实例再 open 抛错态
// (隐含先 open 后 close)。
// openArgs 只记录个数显形
// 入参被忽略, 不透传子窗。
export function baptismWinSkinData({
  tables = null,
  opened = true,
  closed = false,
  reopen = false,
  openArgs = [],
  childData = null,
  childInput = null,
} = {}) {
  const everOpened = opened || closed
    || reopen;
  const child = childData
    ?? forgeRefiningSkinData({
      tables,
      ...(childInput ?? {}),
      opened: everOpened
        && (childInput?.opened ?? true),
    });
  const reopenThrew = reopen;
  const isClosed = closed || reopen;
  // 标题: open 赋值, close 不清
  // (随帧销毁), 未 open 为 null
  const title = everOpened
    ? BAPTISM_WIN_TITLE : null;
  const shellUnassigned =
    1 // ruleTips label/ruleId 死节点
    + (everOpened ? 0 : 1); // 标题未赋值
  return {
    opened: everOpened && !isClosed,
    everOpened,
    closed: isClosed,
    reopenThrew,
    // reopen 首句抛错, 子未重开
    childReopened: everOpened
      && !reopenThrew,
    openArgCount: openArgs.length,
    openArgsIgnored: true,
    name: "ForgeWin",
    title,
    titleAssigned: everOpened,
    titleLiteral: false,
    // ruleTips: open 后恒隐,
    // close 后引用 null
    ruleTipsVisible: !everOpened,
    ruleTipsLabel: "Button",
    ruleId: BAPTISM_WIN_RULE_ID,
    ruleTipsNulled: isClosed,
    // dragDropUI: close 销毁置 null
    frameDestroyed: isClosed,
    frameNulled: isClosed,
    closeButton: "btn_close",
    // 子面板挂载 (initUI 即挂,
    // 未 open 也在 viewStack 内)
    childMounted: true,
    childName: BAPTISM_WIN_CHILD_NAME,
    childSkin: BAPTISM_WIN_CHILD_SKIN,
    viewSkinClass: BAPTISM_WIN_CHILD_SKIN,
    childFill: {
      left: 0, right: 0, top: 0,
      bottom: 0, x: 0, y: 0,
    },
    childClosed: isClosed,
    // close 不置 null 残留
    childRefRetained: true,
    viewStackRetained: true,
    // 无页签/无红点照录
    tabs: [],
    redDots: 0,
    child,
    shellUnassigned,
    childUnassigned:
      child.unassigned ?? 0,
    unassigned: shellUnassigned
      + (child.unassigned ?? 0),
  };
}

// 关闭钮/规则钮意图透出:
// btn_close 关父窗 (含子
// close+帧销毁), ruleTips
// 恒隐不可点 (若可见点击
// 开 RuleView id=23, 只透
// 出不复刻)。
export function baptismWinClickIntent(
    data, target) {
  if (target === "btn_close")
    return { kind: "closeBaptismWin",
      childClose: true,
      frameDestroy: true,
      reproduced: false };
  if (target === "ruleTips")
    return { kind: "openRuleView",
      ruleId: data?.ruleId
        ?? BAPTISM_WIN_RULE_ID,
      visible: data?.ruleTipsVisible
        ?? false,
      reproduced: false };
  return { kind: "unknown",
    reproduced: false };
}

export function baptismWinListItemsFor(data) {
  return forgeRefiningListItemsFor(
    data?.child ?? null);
}

export function baptismWinSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => k === "entry"
      ? undefined : v) : "none";
}

// 把数据赋值到绘制清单:
// 子清单 subList 先按洗炼
// 赋值层赋值再合并进
// viewStack (坐标偏移
// viewStack rect, 路径加
// /forgeRefining 前缀防与壳
// ruleTips 同 id 串话),
// 壳标题进 dragDropUI/
// txt_name, ruleTips 显隐;
// 最后按父链重算
// effectiveVisible。
export function applyBaptismWinSkinData(
    list, data, { resIndex = null,
    subList = null } = {}) {
  const stats = {
    title: data.title,
    titleAssigned: false,
    ruleTipsVisible:
      data.ruleTipsVisible,
    childMounted: false,
    subNodes: 0,
    equipItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    shellUnassigned:
      data.shellUnassigned ?? 0,
    childUnassigned:
      data.childUnassigned ?? 0,
    unassigned: data.unassigned ?? 0,
  };
  const shellItems = () => list.items
    .filter((i) => !i.path.includes(
      "/forgeRefining"));
  const byId = (id) => shellItems()
    .find((i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : shellItems().find(
        (i) => i.id === id
          && (i.path.startsWith(
                `${host.path}@`)
            || i.path.startsWith(
                `${host.path}/`)))
      ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };

  // 子面板清单合并进 viewStack
  const viewStack = need("viewStack");
  if (viewStack && subList) {
    const childStats =
      applyForgeRefiningSkinData(
        subList, data.child,
        { resIndex });
    stats.equipItems =
      childStats.equipItems;
    stats.sourceHit +=
      childStats.sourceHit;
    stats.sourceMissing +=
      childStats.sourceMissing;
    for (const h of childStats.hostMissing)
      stats.hostMissing.push(
        `forgeRefining/${h}`);
    const at = list.items
      .indexOf(viewStack) + 1;
    const merged = subList.items
      .map((item) => ({
        ...item,
        path: `${viewStack.path}`
          + "/forgeRefining"
          + (item.path
            ? `/${item.path}` : ""),
        depth: (item.depth ?? 0)
          + viewStack.depth + 1,
        rect: { ...item.rect,
          x: item.rect.x
            + viewStack.rect.x,
          y: item.rect.y
            + viewStack.rect.y },
        clip: item.clip
          ?? viewStack.clip ?? null,
        runtimeData: {
          ...(item.runtimeData ?? {}),
          subView: data.childSkin,
          childClosed:
            data.childClosed },
      }));
    stats.subNodes = merged.length;
    stats.childMounted = true;
    list.items.splice(at, 0, ...merged);
    viewStack.runtimeData = {
      ...(viewStack.runtimeData ?? {}),
      childName: data.childName,
      childSkin: data.childSkin,
      childFill: data.childFill,
      childClosed: data.childClosed,
      childRefRetained:
        data.childRefRetained };
  } else if (viewStack) {
    stats.hostMissing.push(
      "forgeRefining(subList)");
  }

  // 标题 dragDropUI.setTitle
  // (txt_name 存在才赋, 旧守卫)
  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      frameDestroyed:
        data.frameDestroyed,
      frameNulled: data.frameNulled,
      reopenThrew: data.reopenThrew,
      openArgCount: data.openArgCount };
    const txtName = childOf(
      frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else if (data.title != null) {
      if (txtName.label)
        txtName.label = {
          ...txtName.label,
          text: data.title };
      txtName.runtimeData = {
        ...(txtName.runtimeData ?? {}),
        text: data.title };
      stats.titleAssigned = true;
    }
    const btnClose = childOf(
      frame, "btn_close");
    if (!btnClose)
      stats.hostMissing.push(
        "dragDropUI/btn_close");
    else btnClose.runtimeData = {
      ...(btnClose.runtimeData ?? {}),
      action: "closeBaptismWin" };
  }

  // ruleTips 死钮显隐
  const rule = need("ruleTips");
  if (rule) {
    rule.visible = data.ruleTipsVisible;
    rule.runtimeData = {
      ...(rule.runtimeData ?? {}),
      visible: data.ruleTipsVisible,
      label: data.ruleTipsLabel,
      ruleId: data.ruleId,
      nulled: data.ruleTipsNulled,
      deadNode: true };
  }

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
