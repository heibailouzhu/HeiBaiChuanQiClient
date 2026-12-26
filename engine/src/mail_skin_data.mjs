// 邮件面板 1:1 界面数据赋值层 (2026-12-27,
// 1:1 界面重写第十七步, 仿 achievement_skin_data.mjs
// 范式): 把 MailStore + 配置表按旧 view 赋值规则喂给
// buildDrawList 的 listItemsFor, 并对展开项/详情子树做
// 字段赋值。规则核旧 main.min.js:
// - MailView.open: dragDropUI.setTitle(language_System37
//   「邮件」; UIViewFrame.setTitle 为 txt_name 存在才
//   赋值, 皮肤 ViewBgWin7Skin), 随后 onRefreshMail(1):
//   列表 = dicMail 全部按 mysort (time 降序), 选中最新
//   一封 (getDataByIdx(0)), MailListView.setData 首项
//   isSelected=1 其余 0; btn_get_attach.visible =
//   列表非空 && 首封 status<2 && items.length>0;
//   onSelected 同规则按选中封 (status<2 && 有附件才显),
//   updateGetBtn 只在已完成时隐藏从不显示。btn_delete
//   皮肤 visible=false 且旧代码从不改 visible (只有
//   点击处理), btn_onekey_get/btn_delete_com 皮肤默认
//   可见、旧代码从不改 visible/enabled, 四钮 label 为
//   皮肤值 (删除/领取附件/一键领取/删除完成) 经 eui
//   Button label setter 同步 labelDisplay。
// - setBottom: txt_count=封数+"/150", txt_no_read=
//   getNoReadNum(), txt_no_get=getCanGetNum(),
//   txt_no_com=getComNum() (无附件封数); txt_no_com 与
//   其「完成」标签皮肤 visible=false 且旧代码从不打开,
//   赋值照做、保持不可见。
// - MailItemView.dataChanged (data 非空): bg.source =
//   isSelected==1 ? "mail_tab_2" : "mail_tab_1";
//   img_icon.visible = items.length>0 (source 皮肤
//   mail_bx 不动); redImage.visible = status==0
//   (source 皮肤 common_hongdian 不动); mailState.text
//   = 未/已+读/领 (同 mail.mjs mailStateLabel),
//   textColor 待处理 0xe0ae75 / 已处理 0xe5ddcf;
//   txt_name = language_Omission_txt25「系统邮件」+
//   DateUtils.getFormatBySecond(time, TIME_FORMAT_16)
//   即本地时区 "Y-M-D" (月日不补零, 与「系统邮件」
//   无分隔符); txt_desc = title。img_com 旧
//   dataChanged 从不碰 (皮肤 mail_com + visible=false
//   保持)。列表宿主: Group#list 内 Scroller
//   name=scroller / List name=list (ScrollViewContainer
//   getChildByName 取, itemRenderer=MailItemView 其
//   skinName=MailItemSkin, 与 EXML itemRendererSkinName
//   一致)。
// - MailContent (container 子节点 getChildByName:
//   txt_name/txt_time/txt_desc/txt_sendName/item_group/
//   item_0..5): setData(id) 取 dicMail[id], 无 id 取
//   最新一封; 有邮件时 txt_name=language_Omission_
//   txt105「主题」+"："+title, txt_time=language_
//   Tips115「时间：」+formatFullTime(time*1000,1) 即
//   本地时区 "Y年M月D日HH:MM:SS" (时分秒补零),
//   txt_desc=content, 四字段 + item_group visible=true
//   (txt_sendName 文案旧代码从不赋值, 保持皮肤
//   「发送者：系统邮件」只切 visible); 无邮件 (空
//   列表/指定 id 不存在) 时四字段 visible=false、
//   item_group 仍 visible=true 且附件格全清。
//   txt_time/txt_desc/txt_name(项) 旧走 textFlow 富
//   文本解析 (hETx.qYVI), 本层按纯文本赋值, content
//   内富文本标记不解析 (显形标注, 未核 qYVI 语法)。
// - 附件格 item_0..5 (ItemSlotSkin: bg/icon/count/
//   bestEquip/starLabel, equipBg/txtName/txtAdd/
//   effect 旧 setItem 不碰): 先 deleteItem 全清
//   setItem() -> bg=quality_0、icon=""、count=""
//   且 count.visible=false、bestEquip/starLabel 隐;
//   逐附件 type=0: conf=StdItems[wItemId], 有行才
//   setItem(null, conf.showQuality, conf.icon, 2, conf,
//   btCount) -> bg=quality_<showQuality> (showQuality
//   为 0 时旧 i 真值判断不覆盖, 结果同 quality_0)、
//   icon=conf.icon (假值保持 ""), count=overLength
//   (btCount) 且 btCount>0 才 visible, bestEquip/
//   starLabel 隐; 缺行格保持全清。type!=0:
//   l=NumericalIcon[wItemId] (键是 wItemId 不是 type),
//   有行才 setItem(userItem, 0, l.icon, 3, null,
//   btCount) -> bestEquip.visible=topLine 非空,
//   starLabel.visible=wStar>0 且 text="+"+wStar;
//   userItem.wItemId 再查 StdItems: 有行且 type 非
//   11/12/13/14 时 bg=quality_<showQuality> 否则
//   quality_0 (icon 先被该行 icon 覆盖、随后被
//   l.icon 覆盖, 净值 l.icon), count 同上; 缺行格
//   保持全清。overLength: <10万取整, >1亿折亿、
//   其余折万 (一位小数截断, language_Chine_Yi/Wan)。
//   附件 >6 件时旧代码 _itemArr[6] 为 undefined,
//   配置命中即崩; 本层只赋前 6 格, overflowAttach
//   计数显形不冒充。
// 副作用不复刻 (交互层): 旧 open/选中会把选中封未读
// 置已读并发 send_50_1(1,id)、>120 自动清理发包、
// 四钮点击发包; 本层纯赋值按 Store 现状呈现 (选中封
// 未读时红点/未领照显), 不改 Store 不发包。
// 未核/不赋值: dragDropUI 关闭钮、ItemSlot 特效
// (iseffect/itemEff 的 MovieClip 不在皮肤树)、
// textFlow 富文本解析、Scroller 滚动偏移。
// 本层纯逻辑: 配置/资源不入仓, 缺行/未加载计数显形。
import { resolveSource } from "./exml.mjs";
import { MAIL_CAPACITY, mailStateLabel } from "./mail.mjs";

export const MAIL_TEXT = {
  title: "邮件", // language_System37
  sender: "系统邮件", // language_Omission_txt25
  subject: "主题", // language_Omission_txt105
  time: "时间：", // language_Tips115
};
export const MAIL_COLOR = {
  statePending: 0xe0ae75, stateDone: 0xe5ddcf,
};
export const MAIL_ATTACH_SLOTS = 6;
const hex = (n) => `0x${n.toString(16)}`;

// DateUtils.format_16: 本地时区 Y-M-D (月日不补零)
export function mailItemDateText(timeSec) {
  const d = new Date((timeSec ?? 0) * 1000);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}
// DateUtils.formatFullTime(ms, 1): Y年M月D日HH:MM:SS
export function mailDetailTimeText(timeSec) {
  const d = new Date((timeSec ?? 0) * 1000);
  const pad = (n) => (n < 10 ? `0${n}` : `${n}`);
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
    + `${pad(d.getHours())}:${pad(d.getMinutes())}:`
    + `${pad(d.getSeconds())}`;
}
// CommonUtils.overLength: <10万取整 / 折万 / 折亿
export function mailCountText(count) {
  const n = count ?? 0;
  if (n < 1e5) return `${Math.floor(n)}`;
  if (n > 1e8) return `${Math.floor((n / 1e8) * 10) / 10}亿`;
  return `${Math.floor((n / 1e4) * 10) / 10}万`;
}

const clearedSlot = (index) => ({
  index, empty: true, type: null, wItemId: null, btCount: null,
  bgSource: "quality_0", iconSource: "", countText: "",
  countVisible: false, bestEquipVisible: false,
  starVisible: false, starText: null, missingConf: false,
});

// 单附件格赋值派生 (旧 MailContent.setData + ItemSlot
// .setItem 两分支; 缺配置行保持 deleteItem 全清态)。
function attachSlotFor(index, entry, tables) {
  const { type, item } = entry;
  const btCount = item?.btCount ?? 0;
  const base = {
    index, empty: false, type, wItemId: item?.wItemId ?? null,
    btCount, countText: mailCountText(btCount),
    countVisible: btCount > 0, missingConf: false,
  };
  if (type === 0) {
    const conf = tables?.itemView(item?.wItemId) ?? null;
    if (!conf) return { ...clearedSlot(index), type,
      wItemId: base.wItemId, btCount, missingConf: true };
    return { ...base,
      bgSource: `quality_${conf.quality ?? 0}`,
      iconSource: conf.icon ? String(conf.icon) : "",
      bestEquipVisible: false, starVisible: false,
      starText: null };
  }
  const row = tables?.numericalIcon(item?.wItemId) ?? null;
  if (!row) return { ...clearedSlot(index), type,
    wItemId: base.wItemId, btCount, missingConf: true };
  // setItem(userItem,...) 内再查 StdItems[wItemId] 定 bg
  const std = item?.wItemId
    ? tables?.itemView(item.wItemId) ?? null : null;
  const bgSource = std && ![11, 12, 13, 14].includes(std.type)
    ? `quality_${std.quality ?? 0}` : "quality_0";
  return { ...base, bgSource,
    iconSource: row.icon ? String(row.icon) : "",
    bestEquipVisible: !!(item?.topLine),
    starVisible: (item?.wStar ?? 0) > 0,
    starText: `+${item?.wStar ?? 0}` };
}

// store: MailStore 形; tables: ConfigTables 形
// (itemView/numericalIcon)。selectedId 缺省选中最新
// 一封 (旧 onRefreshMail); 指定 id 不存在时详情按旧
// MailContent 空态呈现并标 selectedMissing 显形。
export function mailSkinData({
  store = null, tables = null, selectedId = null,
} = {}) {
  const mails = store ? store.sorted() : [];
  const loaded = !!store?.loaded;
  const selected = selectedId != null
    ? mails.find((m) => m.id === selectedId) ?? null
    : mails[0] ?? null;
  const selectedMissing = selectedId != null && !selected;

  const items = mails.map((m, index) => {
    const attachCount = m.items?.length ?? 0;
    const pending = (m.status === 0 && attachCount === 0)
      || (m.status < 2 && attachCount > 0);
    return {
      id: m.id, index, status: m.status,
      selected: !!selected && m.id === selected.id,
      title: m.title ?? null, time: m.time ?? null,
      attachCount,
      bgSource: selected && m.id === selected.id
        ? "mail_tab_2" : "mail_tab_1",
      imgIconVisible: attachCount > 0,
      redVisible: m.status === 0,
      stateText: mailStateLabel(m),
      stateColor: pending
        ? MAIL_COLOR.statePending : MAIL_COLOR.stateDone,
      nameText: MAIL_TEXT.sender + mailItemDateText(m.time),
      descText: m.title ?? null,
    };
  });

  let detail = null;
  if (selected) {
    const entries = selected.items ?? [];
    const slots = Array.from({ length: MAIL_ATTACH_SLOTS },
      (_, i) => i < entries.length
        ? attachSlotFor(i, entries[i], tables)
        : clearedSlot(i));
    detail = {
      id: selected.id, status: selected.status,
      nameText: `${MAIL_TEXT.subject}：${selected.title ?? ""}`,
      timeText: MAIL_TEXT.time + mailDetailTimeText(selected.time),
      descText: selected.content ?? null,
      attachCount: entries.length,
      overflowAttach: Math.max(0, entries.length - MAIL_ATTACH_SLOTS),
      missingConf: slots.filter((s) => s.missingConf).length,
      slots,
    };
  }

  const bottom = {
    countText: `${mails.length}/${MAIL_CAPACITY}`,
    noReadText: `${store ? store.getNoReadNum() : 0}`,
    noGetText: `${store ? store.getCanGetNum() : 0}`,
    noComText: `${store ? store.getComNum() : 0}`,
  };
  return {
    title: MAIL_TEXT.title,
    loaded, selectedId: selected?.id ?? null, selectedMissing,
    items, detail, bottom,
    btnDeleteVisible: false, // 皮肤 false, 旧代码从不打开
    btnGetAttachVisible: !!selected && selected.status < 2
      && (selected.items?.length ?? 0) > 0,
    btnOnekeyVisible: true, btnDeleteComVisible: true,
  };
}

// 给 buildDrawList 的 listItemsFor: 只喂 name=list 的
// List (MailItemSkin 项皮肤在 EXML 内声明)。
export function mailListItemsFor(data) {
  return (info) => info.tag === "List"
    && (info.attrs?.name === "list"
      || info.itemRendererSkinName === "MailItemSkin")
    ? (data?.items ?? []).map((d) => ({ data: d })) : null;
}

// 把数据赋值到绘制清单 (原地改 label/image/visible 并
// 加 runtimeData 标注), 最后按父链重算
// effectiveVisible。返回统计。
export function applyMailSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    mailItems: 0, redDots: 0, attachSlots: 0,
    slotMissingConf: data.detail?.missingConf ?? 0,
    overflowAttach: data.detail?.overflowAttach ?? 0,
    sourceHit: 0, sourceMissing: 0, hostMissing: [],
    titleAssigned: false,
    detailVisible: !!data.detail,
    btnGetAttachVisible: data.btnGetAttachVisible,
  };
  const byPath = new Map(list.items.map((i) => [i.path, i]));
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}), text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}), visible, ...extra };
  };
  const setImage = (item, source, visible) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
    } else {
      item.image = { source, resolved: null, missing: null,
        sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}), source };
    if (visible !== undefined) setVisible(item, visible);
  };
  const byId = (id) => list.items.find((i) => i.id === id) ?? null;
  // 子节点: skinName 展开 host@类名/..., 内联/普通子
  // 节点 host/...; container 详情字段以 name 标识。
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id && (i.path.startsWith(`${host.path}@`)
      || i.path.startsWith(`${host.path}/`))) ?? null;
  const namedChildOf = (host, name) => list.items.find(
    (i) => i.attrs?.name === name
      && i.path.startsWith(`${host.path}/`)) ?? null;

  // 标题 dragDropUI.setTitle(language_System37):
  // txt_name 存在才赋值 (旧守卫), 缺宿主/缺节点显形。
  // 注意 container 内也有 name=txt_name, 这里取
  // dragDropUI 展开子树内 id=txt_name, 不混。
  const frame = byId("dragDropUI");
  if (!frame) stats.hostMissing.push("dragDropUI");
  else {
    frame.runtimeData = { ...(frame.runtimeData ?? {}),
      title: data.title ?? MAIL_TEXT.title };
    const txtName = childOf(frame, "txt_name");
    if (!txtName) stats.hostMissing.push("dragDropUI/txt_name");
    else {
      setLabel(txtName, data.title ?? MAIL_TEXT.title);
      stats.titleAssigned = true;
    }
  }

  // 底部计数 (setBottom; txt_no_com 赋值但皮肤不可见)
  for (const [id, text] of [["txt_count", data.bottom.countText],
      ["txt_no_read", data.bottom.noReadText],
      ["txt_no_get", data.bottom.noGetText],
      ["txt_no_com", data.bottom.noComText]]) {
    const node = byId(id);
    if (!node) stats.hostMissing.push(id);
    else setLabel(node, text);
  }

  // 四钮显隐 (label 传播见清单尾)
  for (const [id, visible] of [["btn_delete", data.btnDeleteVisible],
      ["btn_get_attach", data.btnGetAttachVisible],
      ["btn_onekey_get", data.btnOnekeyVisible],
      ["btn_delete_com", data.btnDeleteComVisible]]) {
    const node = byId(id);
    if (!node) stats.hostMissing.push(id);
    else setVisible(node, visible);
  }

  // 详情 container (MailContent): 无选中四字段隐藏、
  // item_group 仍显且附件格全清
  const container = byId("container");
  if (!container) stats.hostMissing.push("container");
  else {
    const d = data.detail;
    const nameTf = namedChildOf(container, "txt_name");
    const timeTf = namedChildOf(container, "txt_time");
    const descTf = namedChildOf(container, "txt_desc");
    const sendTf = namedChildOf(container, "txt_sendName");
    const itemGroup = namedChildOf(container, "item_group");
    for (const [name, node] of [["txt_name", nameTf],
        ["txt_time", timeTf], ["txt_desc", descTf],
        ["txt_sendName", sendTf], ["item_group", itemGroup]]) {
      if (!node) stats.hostMissing.push(`container/${name}`);
    }
    if (d) {
      setLabel(nameTf, d.nameText);
      setLabel(timeTf, d.timeText);
      setLabel(descTf, d.descText);
    }
    for (const node of [nameTf, timeTf, sendTf, descTf]) {
      setVisible(node, !!d);
    }
    setVisible(itemGroup, true); // 旧两种情形都显
    const slots = d ? d.slots
      : Array.from({ length: MAIL_ATTACH_SLOTS },
        (_, i) => clearedSlot(i));
    if (itemGroup) {
      for (const slot of slots) {
        const host = namedChildOf(itemGroup, `item_${slot.index}`);
        if (!host) {
          stats.hostMissing.push(`item_${slot.index}`);
          continue;
        }
        if (!slot.empty) stats.attachSlots++;
        host.runtimeData = { ...(host.runtimeData ?? {}),
          slot: { type: slot.type, wItemId: slot.wItemId,
            btCount: slot.btCount, empty: slot.empty,
            missingConf: slot.missingConf } };
        setImage(childOf(host, "bg"), slot.bgSource);
        setImage(childOf(host, "icon"), slot.iconSource);
        const count = childOf(host, "count");
        setLabel(count, slot.countText);
        setVisible(count, slot.countVisible);
        setVisible(childOf(host, "bestEquip"),
          slot.bestEquipVisible);
        const star = childOf(host, "starLabel");
        if (slot.starText != null) setLabel(star, slot.starText);
        setVisible(star, slot.starVisible);
      }
    }
  }

  // 列表项子树 (MailItemView.dataChanged; img_com 不碰)
  for (const r of list.items.filter((i) => i.tag === "ItemRenderer")) {
    if (r.skinRef?.className !== "MailItemSkin" || !r.data) continue;
    const d = r.data;
    stats.mailItems++;
    if (d.redVisible) stats.redDots++;
    r.runtimeData = { ...(r.runtimeData ?? {}),
      selected: d.selected, mailId: d.id };
    setImage(childOf(r, "bg"), d.bgSource);
    setVisible(childOf(r, "img_icon"), d.imgIconVisible);
    setVisible(childOf(r, "redImage"), d.redVisible);
    setLabel(childOf(r, "txt_name"), d.nameText);
    setLabel(childOf(r, "txt_desc"), d.descText);
    const state = childOf(r, "mailState");
    if (state) {
      setLabel(state, d.stateText, { textColor: hex(d.stateColor) });
      if (state.label) {
        state.label = { ...state.label, textColor: hex(d.stateColor) };
      }
    }
  }

  // Button label -> labelDisplay (eui Button label setter;
  // 只碰本视图四钮, 不动 UIViewFrame 关闭钮等)
  const BUTTON_IDS = new Set(["btn_delete", "btn_get_attach",
    "btn_onekey_get", "btn_delete_com"]);
  for (const item of list.items) {
    if (item.tag !== "Button" || !BUTTON_IDS.has(item.id)
        || item.button?.label == null) continue;
    const display = childOf(item, "labelDisplay");
    if (display) setLabel(display, item.button.label);
  }

  // 按父链重算 effectiveVisible (清单为 DFS 序, 父在前)
  const parentPathOf = (path) => {
    let p = path;
    while (p.includes("/")) {
      p = p.slice(0, p.lastIndexOf("/"));
      if (byPath.has(p)) return p;
      const at = p.lastIndexOf("@");
      if (at > p.lastIndexOf("/")) {
        const host = p.slice(0, at);
        if (byPath.has(host)) return host;
        p = host;
      }
    }
    return null;
  };
  for (const item of list.items) {
    const parentPath = parentPathOf(item.path);
    const parent = parentPath ? byPath.get(parentPath) : null;
    item.effectiveVisible = (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}

// 覆盖层重建签名 (切片 500ms 比对, 变了才重建): 只含
// 影响绘制的数据面 (列表状态/选中/详情/底部/按钮),
// 配置未到时附件格 missingConf 进签名, 配置包到达后
// 自动重建补赋值。
export function mailSkinSignature(data) {
  if (!data) return "none";
  return JSON.stringify({
    title: data.title ?? null,
    loaded: data.loaded, selectedId: data.selectedId,
    selectedMissing: data.selectedMissing,
    items: data.items.map((i) => [i.id, i.status, i.selected,
      i.title, i.time, i.attachCount]),
    detail: data.detail ? [data.detail.nameText,
      data.detail.timeText, data.detail.descText,
      data.detail.slots.map((s) => [s.bgSource, s.iconSource,
        s.countText, s.countVisible, s.missingConf])]
      : null,
    bottom: data.bottom,
    btnGetAttachVisible: data.btnGetAttachVisible,
  });
}
