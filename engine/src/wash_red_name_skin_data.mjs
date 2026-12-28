// 洗红名面板 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十三步,
// npc 子窗): 把旧 WashRedNameView
// 赋值规则喂给 WashRedNameViewSkin
// (ViewBgWin4Skin 框 + 上下两组:
// 货币名洗红名/清除PK值/费用+数量/
// 今日次数或无限/洗红名钮) 绘制清单。
// 盘点选窗: npc 5 皮肤中
// NpcLabelRenderer/NpcRenderer 为
// 列表项、NpcSkin 为 NPC 主窗、
// ShabakRewardsWin 另窗, 本步取完整
// 单窗 WashRedNameViewSkin。
// 规则核旧 main.min.js
// WashRedNameView (initUI/setText/
// open/initConfData/updateData/
// onClick/close) + post_26_78 +
// s_0_5_1 + 语言串 System49
// 「洗红名」/Wash_txt0「费用」/
// WashRedName_text2「清除」_text3
// 「PK值」_text4「无限」/
// Guild_DayNum_txt「今日次数」:
// - 真实配置: NpcFunctions 139 行中
//   仅 id15 带 pkval param3 两档
//   [{pkval30,consume{type2,count
//   100000},limitday2},{pkval100,
//   consume{type4,count20},
//   limitday-1}]; NumericalIcon[2]
//   绑定金币 icon13009、[4] 元宝
//   icon13123 (皮肤 money1Icon
//   默认 13010)。
// - initUI->setText: txt0/txt1 恒
//   「费用」、goldWashBtn0/1 label
//   恒「洗红名」, 与 param3 档数
//   无关 (0 档也显两组费用+按钮)。
// - open 入参 [recog,npcId]:
//   dragDropUI 标题「洗红名」, 绑
//   两钮, 订阅 post_26_78
//   (washRedNameCount=readByte)
//   ->updateData->initConfData
//   重跑整表赋值, 随后 initConfData。
// - initConfData: e=NpcFunctions
//   [npcId], i=e.param3, 顺序
//   n=0..i.length-1: a=
//   NumericalIcon[s.consume.type];
//   goldLb{n}=a.name+「洗红名」,
//   goldAddCionLb{n}=s.consume.count
//   (数字直赋 text, 字段名 Cion
//   拼写照录), goldPkvalLb{n}=
//   「清除」+s.pkval+「PK值」,
//   money1Icon{n}.source=
//   a.icon.toString(),
//   s.limitday>-1 ? goldDayNum{n}=
//   「今日次数」+washRedNameCount
//   +"/"+s.limitday : 「无限」。
//   今日次数两档共用同一计数;
//   26/78 未下发时 undefined 拼进
//   文案「今日次数undefined/2」。
// - 怪癖照录: 缺 NpcFunctions 行
//   读 e.param3 抛错、缺 param3
//   读 i.length 抛错 (标题/setText
//   已赋、两组未赋); 缺 consume
//   读 .type 抛错、缺 NumericalIcon
//   行读 a.name 抛错 (该档未赋、
//   前档保留); a.icon 缺失
//   toString 抛错 (该档前三项已赋、
//   图标/次数未赋); param3 超 2
//   档第三档读 goldLb2.text 抛错
//   截断 (皮肤只有两组); param3
//   不足 2 档余组残留皮肤默认/
//   上次值 (close 不清标签/recog/
//   npcId, prevRows 入参); limitday
//   缺失 undefined>-1 为假显
//   「无限」; bg0/bg1 皮肤
//   visible=false 旧从不打开;
//   goldAddCionLb 两组字色皮肤
//   静态不同 (0x28ee01/0x00EF00)。
// - onClick: goldWashBtn0 发
//   s_0_5_1(recog,npcId,0), 其余
//   一切 target (含 btn1) 发
//   index1; s_0_5_1=0/5
//   writeNumber(recog)+writeShort
//   (npcId)+writeByte(index)。
//   close 解绑+dragDropUI.destroy,
//   不清任何赋值。
// 交互层不复刻: 点击发包/26/78
// 订阅重赋只透出参数。
// 第三方外报审计: 本窗无上报/外链。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";

export const WASH_RED_TITLE = "洗红名";
export const WASH_RED_TXT = "费用";
export const WASH_RED_DEFAULT_ICON =
  "13010";
export const WASH_RED_NPC_ID = 15;

const emptyRow = (index) => ({
  index, assigned: false,
  residual: false, partial: false,
  goldLb: null, goldAddCionLb: null,
  goldAddCionRaw: null,
  goldPkvalLb: null,
  moneyIconSource: null,
  goldDayNum: null,
  consumeType: null, pkval: null,
  limitday: null,
});

// tables: ConfigTables 形
// (npcFunctionRow/numericalIcon);
// opened=false 为未 open 空态
// (initUI setText 已跑、标题与
// 两组未赋); washCount=26/78
// 计数, undefined=未下发照录
// 拼文案; prevRows=close 残留。
export function washRedNameSkinData({
  tables = null, opened = true,
  recog = null, npcId = null,
  washCount = undefined,
  prevRows = [null, null],
} = {}) {
  const title = opened
    ? WASH_RED_TITLE : null;
  const rows = [0, 1].map((i) =>
    prevRows[i]
      ? { ...prevRows[i], index: i,
          residual: true }
      : emptyRow(i));
  let threwAt = null;
  let threwStage = null;
  let param3Length = null;
  if (opened) {
    const conf = tables
      ?.npcFunctionRow?.(npcId) ?? null;
    if (!conf) {
      threwStage = "npcRow";
    } else if (conf.param3 == null) {
      threwStage = "param3";
    } else {
      // 非数组 param3 length 为
      // undefined, 旧循环不跑不抛
      param3Length =
        conf.param3.length ?? null;
      for (let n = 0;
           n < conf.param3.length; n++) {
        const s = conf.param3[n];
        if (n >= 2) {
          // 皮肤无 goldLb2, 读 .text 抛错
          threwAt = n;
          threwStage = "host";
          break;
        }
        if (!s || !s.consume) {
          threwAt = n;
          threwStage = "consume";
          break;
        }
        const a = tables
          ?.numericalIcon?.(s.consume.type)
          ?? null;
        if (!a) {
          threwAt = n;
          threwStage = "numericalIcon";
          break;
        }
        const row = {
          index: n, assigned: false,
          residual: false, partial: false,
          goldLb: "" + a.name
            + WASH_RED_TITLE,
          goldAddCionRaw: s.consume.count,
          goldAddCionLb:
            s.consume.count == null
              ? null
              : String(s.consume.count),
          goldPkvalLb: "清除" + s.pkval
            + "PK值",
          moneyIconSource: null,
          goldDayNum: null,
          consumeType: s.consume.type,
          pkval: s.pkval ?? null,
          limitday: s.limitday ?? null,
        };
        rows[n] = row;
        if (a.icon == null) {
          // a.icon.toString() 抛错:
          // 前三项已赋, 图标/次数未赋
          row.partial = true;
          threwAt = n;
          threwStage = "icon";
          break;
        }
        row.moneyIconSource =
          a.icon.toString();
        row.goldDayNum = s.limitday > -1
          ? "今日次数" + washCount
            + "/" + s.limitday
          : "无限";
        row.assigned = true;
      }
    }
  }
  const clicks = [0, 1].map((i) => ({
    btn: `goldWashBtn${i}`,
    label: WASH_RED_TITLE,
    send: opened
      ? { sys: 0, msg: 5, recog,
          npcId, index: i }
      : null,
  }));
  const unassigned =
    (title == null ? 1 : 0)
    + rows.filter((r) => !r.assigned)
        .length;
  return {
    opened, recog, npcId,
    title,
    txt: [WASH_RED_TXT, WASH_RED_TXT],
    rows, clicks,
    washCount: washCount ?? null,
    washCountLoaded:
      washCount !== undefined,
    param3Length,
    threwAt, threwStage,
    npcFunctionsMissing: tables
      ? !!(tables.npcFunctionsMissing)
      : true,
    unassigned,
  };
}

// 本窗无 List, 同形导出供接线
export function washRedNameListItemsFor() {
  return () => null;
}

export function washRedNameSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 标题进
// dragDropUI/txt_name, txt/两组
// 标签+货币图标/两钮 labelDisplay;
// 最后按父链重算 effectiveVisible。
export function applyWashRedNameSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    rowItems: 0,
    sourceHit: 0, sourceMissing: 0,
    titleAssigned: false,
    hostMissing: [],
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => !host
    ? null
    : list.items.find((i) => i.id === id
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
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved =
        resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "")
        stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== ""
          && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source,
        resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source };
  };

  const frame = need("dragDropUI");
  if (frame) {
    frame.runtimeData = {
      ...(frame.runtimeData ?? {}),
      title: data.title,
      threwStage: data.threwStage,
      threwAt: data.threwAt };
    const txtName =
      childOf(frame, "txt_name");
    if (!txtName)
      stats.hostMissing.push(
        "dragDropUI/txt_name");
    else if (data.title != null) {
      setLabel(txtName, data.title);
      stats.titleAssigned = true;
    }
  }
  for (let i = 0; i < 2; i++) {
    setLabel(need(`txt${i}`), data.txt[i]);
    const r = data.rows[i];
    setLabel(need(`goldLb${i}`),
      r.goldLb);
    setLabel(need(`goldPkvalLb${i}`),
      r.goldPkvalLb);
    setLabel(need(`goldAddCionLb${i}`),
      r.goldAddCionLb,
      { raw: r.goldAddCionRaw });
    setLabel(need(`goldDayNum${i}`),
      r.goldDayNum,
      { limitday: r.limitday });
    setImage(need(`money1Icon${i}`),
      r.moneyIconSource);
    if (r.assigned || r.partial)
      stats.rowItems++;
    const btn = need(`goldWashBtn${i}`);
    if (btn) {
      btn.runtimeData = {
        ...(btn.runtimeData ?? {}),
        action: "wash",
        send: data.clicks[i].send,
        label: data.clicks[i].label };
      setLabel(childOf(btn, "labelDisplay"),
        data.clicks[i].label);
      if (btn.button) {
        btn.button = { ...btn.button,
          label: data.clicks[i].label };
      }
    }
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
