// 召集确认面板 1:1 界面数据赋值层
// (2026-12-28, 1:1 界面重写第六十步,
// map 目录收官): 把旧 CallView 赋值
// 规则喂给 CallSkin (426x300,
// ViewBgWin6Skin 框 + descLabel +
// okButton「立即前往」/cancelButton
// 「不   去」Btn9Skin) 绘制清单。
// 规则核旧 main.min.js CallView
// (构造/initUI/open/onClick/close)
// + Nzfh post_0_74/getCallIShow/
// post_deleteType/s_0_27:
// - 下发 0/74: type:u8,
//   scenesId:u32, x:u32, y:u32,
//   name:string, 存 callObject[type]
//   ={type,scenesId,x,y,name,
//   time:getTimer()+3e6} (50 分钟
//   过期, 图标/新消息提示到期
//   post_deleteType 删除; 同 type
//   后到覆盖先到)。引擎 session
//   尚未解码 0/74, 本层 obj 由
//   调用方直给 (合成样本), 不冒充
//   真实状态。
// - 入口三处同形: 队伍图标
//   getCallIShow(1)/行会图标 (2)/
//   新消息 teamCall/guildCall,
//   均先 post_deleteType 再
//   open(CallView, obj); open 内
//   又 post_deleteType(obj.type)
//   一遍 (重复删无害照录)。
// - open: obj=this.obj=入参[0],
//   先绑 ok/cancel onClick;
//   obj 真值才赋值, 假值立即
//   close(this) (标题/descLabel
//   皮肤默认「是否消耗」残留,
//   本层 closedImmediately 显形)。
//   真值: post_deleteType 后取
//   Scenes[obj.scenesId], 读
//   n.scencename —— 缺行读属性
//   抛错中断 open (删除已发生、
//   标题/描述均未赋值, 本层
//   openThrew+unassigned 显形)。
//   1 == obj.type (松比较, "1"
//   亦队伍) 走队伍: 标题
//   language_Common_168「召唤
//   队友」+ desc 166; 其余一切
//   type (含 0/3/undefined) 走
//   行会: 标题 169「行会召唤」+
//   desc 167。desc 经 zlkp.replace
//   逐个 String.replace("%s",
//   v+"") 填 name/scencename/x/y
//   (名字含 $&/$$ 等会被 replace
//   特殊展开照录), 再 hETx.qYVI
//   富文本 |C:色&T:文| 解析为
//   textFlow; 本层透出 flow 原文
//   与剥标记纯文本。
// - onClick: okButton 发 s_0_27
//   (sys0 msg27, writeByte(type))
//   后关窗; cancelButton 只关窗。
//   close 解绑两钮、obj=null
//   (标题/desc 不清, 重开无参
//   立即关但残留照录)。
// - initUI 只 dragDropUI.
//   setParent(this), 无 setTitle
//   初始值 (txt_name 皮肤默认空)。
// 交互层不复刻: 发包/关窗/图标
// 倒计时删除只透出参数。第三方
// 外报审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
export const CALL_EXPIRE_MS = 3000000;
export const CALL_TEAM_TITLE = "召唤队友";
export const CALL_GUILD_TITLE = "行会召唤";
export const CALL_TEAM_DESC =
  "%s使用|C:0xe50000&T:队伍召集令|召唤你\n"
  + "位置：|C:0xff7700&T:%s（%s：%s）|\n"
  + "该地图可能存在危险，是否前往？";
export const CALL_GUILD_DESC =
  "%s使用|C:0xe50000&T:行会召集令|召唤你\n"
  + "位置：|C:0xff7700&T:%s（%s：%s）|\n"
  + "该地图可能存在危险，是否前往？";
export const CALL_DESC_DEFAULT = "是否消耗";

// 旧 zlkp.replace: 逐个
// t.replace("%s", v+"")
export function callReplace(tpl, ...vals) {
  let t = tpl;
  for (const v of vals) t = t.replace("%s", v + "");
  return t;
}
// 富文本剥标记纯文本
// (|C:色&T:文| -> 文)
export function callFlowText(flow) {
  return flow == null ? null
    : flow.replace(/\|C:[^&|]*&T:([^|]*)\|/g, "$1");
}

// tables: ConfigTables 形
// (sceneRow); obj: open 入参
// {type,scenesId,x,y,name,time}
// 或 null; prevTitle/prevDescFlow:
// 上次残留 (首次 null/皮肤默认)。
export function callSkinData({
  tables = null, obj = null,
  prevTitle = null, prevDescFlow = null,
} = {}) {
  let title = prevTitle;
  let descFlow = prevDescFlow;
  let closedImmediately = false;
  let openThrew = false;
  let sceneMissing = 0;
  let scene = null;
  let isTeam = null;
  if (!obj) {
    closedImmediately = true;
  } else {
    // 旧 open 先 post_deleteType,
    // 再读 Scenes[scenesId].scencename
    scene = tables?.sceneRow?.(obj.scenesId)
      ?? null;
    if (!scene) {
      sceneMissing = 1;
      openThrew = true;
    } else {
      // 旧松比较 1 == type
      isTeam = obj.type == 1;
      title = isTeam ? CALL_TEAM_TITLE
        : CALL_GUILD_TITLE;
      descFlow = callReplace(
        isTeam ? CALL_TEAM_DESC
          : CALL_GUILD_DESC,
        obj.name, scene.scencename,
        obj.x, obj.y);
    }
  }
  const unassigned = sceneMissing
    + (closedImmediately ? 1 : 0);
  return {
    obj: obj ? {
      type: obj.type ?? null,
      scenesId: obj.scenesId ?? null,
      x: obj.x ?? null, y: obj.y ?? null,
      name: obj.name ?? null,
      time: obj.time ?? null,
    } : null,
    // open 内重复删 (入口已删一遍)
    deleteType: obj ? (obj.type ?? null)
      : null,
    isTeam, title, descFlow,
    descText: callFlowText(descFlow),
    descDefault: CALL_DESC_DEFAULT,
    scene: scene ? {
      sceneid: scene.sceneid ?? null,
      scencename: scene.scencename ?? null,
    } : null,
    sceneMissing, openThrew,
    closedImmediately,
    expireMs: CALL_EXPIRE_MS,
    okSend: obj && !openThrew
      ? { sys: 0, msg: 27,
          type: obj.type ?? null }
      : null,
    okLabel: "立即前往",
    cancelLabel: "不   去",
    unassigned,
  };
}

// 本窗无 List, 同形导出供接线
export function callListItemsFor() {
  return () => null;
}

export function callSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 标题进
// dragDropUI/txt_name, descLabel
// 赋纯文本+flow, 两钮透出动作;
// 最后按父链重算 effectiveVisible。
export function applyCallSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    synthImages: 0, synthLabels: 0,
    titleAssigned: false,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) =>
    list.items.find((i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(
          `${host.path}/`))) ?? null;
  const need = (id) => {
    const item = byId(id);
    if (!item) stats.hostMissing.push(id);
    return item;
  };
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label)
      item.label = { ...item.label, text };
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      text, ...extra };
  };

  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      closedImmediately:
        data.closedImmediately,
      openThrew: data.openThrew };
    const txtName = childOf(frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else if (data.title != null) {
      setLabel(txtName, data.title);
      stats.titleAssigned = true;
    }
  }
  setLabel(need("descLabel"), data.descText,
    { flow: data.descFlow,
      isTeam: data.isTeam,
      sceneMissing: data.sceneMissing });
  const ok = need("okButton");
  if (ok) ok.runtimeData = {
    ...(ok.runtimeData ?? {}),
    action: "ok", send: data.okSend,
    label: data.okLabel };
  const cancel = need("cancelButton");
  if (cancel) cancel.runtimeData = {
    ...(cancel.runtimeData ?? {}),
    action: "cancel", send: null,
    label: data.cancelLabel };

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
