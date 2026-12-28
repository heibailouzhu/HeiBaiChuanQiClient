// 沙巴克奖励面板 1:1 界面数据赋值层
// (2026-12-29, 1:1 界面重写第六十四步,
// npc 子窗): 把旧 ShabakRewardsWin
// 赋值规则喂给 ShabakRewardsWinSkin
// (641x326, dragDropUI 只是背景图
// bg_newNpc_png 非标题框; 静态文案
// 介绍/所属行会/当前城主/城主奖励
// + guildName/playerName +
// rewardsList ItemBase 横排 +
// receiveLab 领取奖励) 绘制清单。
// 盘点选窗: npc 5 皮肤中列表项 2/
// NpcSkin 主窗/WashRedName 已做,
// 本步取 ShabakRewardsWin 完整单窗。
// 规则核旧 main.min.js
// ShabakRewardsWin (initUI/open/
// onClick/updateName/close) +
// Guild 系统 bfhrJ (sys10)
// send_10_24/send_10_25/post_10_26
// + ItemBase.dataChanged + 语言串
// Wlelfare_Text2「领取奖励」/
// Omission_txt89「暂无」:
// - 真实配置: NoticeConfig 仅 id4
//   一行, showreward 三件 type0
//   count1 (950 称号 icon479
//   quality5 itemEff5/1031 四象佩饰
//   自选箱 icon13495/1032 八卦佩饰
//   自选箱 icon13496); 行内
//   noticetips 与皮肤静态介绍文案
//   同文但 view 从不读, 改配置
//   不会同步皮肤文案 (照录)。
// - initUI: rewardsList.
//   itemRenderer=ItemBase,
//   receiveLab.textFlow=qYVI
//   ("<a><u>领取奖励<u></a>")——
//   第二个标签是 <u> 非 </u>
//   畸形串照录, <a> 无 href 非外链。
// - open (入参全忽略): 订阅
//   post_10_26->updateName, 绑
//   receiveLab/btn_close, 发
//   send_10_25 空包查询, 随后
//   n=NoticeConfig[4], n 真值才
//   rewardsList.dataProvider=
//   ArrayCollection(n.showreward)。
// - updateName(e): 先 playerName
//   后 guildName (皮肤行序相反),
//   ""==e[0] ? 「暂无」: e[0]+"",
//   e[1] 同理。松比较怪癖: 0 显
//   「暂无」, null/undefined 不等
//   "" 拼成 "null"/"undefined"
//   (线缆 readString 恒字符串,
//   合成入参才现形)。10/26 未到
//   前两名停皮肤默认「暂无」
//   与无城主不可区分。
// - 怪癖照录: NoticeConfig[4]
//   缺行/假值时守卫跳过, 列表不
//   动残留上次 dataProvider
//   (close 不清名单/列表, prev
//   入参); 行在但 showreward
//   缺失时 ArrayCollection 无源
//   列表清空 (与缺行残留不同);
//   showreward 非数组旧
//   ArrayCollection 长度异常,
//   本层按空表+showrewardInvalid
//   显形; 奖励格 ItemBase
//   {type,id,count}: bestEquip/
//   starLabel/imgNuBg 先恒隐,
//   type==0 (松比较) 查 StdItems
//   有行才 quality_<showQuality>/
//   icon/count>1 overLength 否则
//   ""/iseffect yan_ 图, itemEff
//   特效 MovieClip 不在皮肤树
//   计数; type!=0 sztgR(type)
//   有行才 quality_0/货币图标
//   (忽略 id); 缺行整格不动
//   皮肤默认计数。
// - onClick: receiveLab 发
//   send_10_24 空包 (领取),
//   btn_close 关窗, 其余 target
//   无 default 分支什么都不做。
//   close 解绑+$onClose, 不清
//   任何赋值。
// 交互层不复刻: 点击发 10/24、
// open 发 10/25、10/26 订阅重赋
// 只透出参数。
// 第三方外报审计: 本窗无上报/外链
// (仅行会 sys10 游戏包)。
// 本层纯逻辑: 配置/资源不入仓,
// 缺行/未赋值计数显形。
import { resolveSource }
  from "./exml.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";

export const SHABAK_NOTICE_ID = 4;
export const SHABAK_RECEIVE_TEXT =
  "领取奖励";
// 旧畸形富文本串照录 (<u> 非 </u>)
export const SHABAK_RECEIVE_RICH =
  "<a><u>领取奖励<u></a>";
export const SHABAK_NONE_TEXT = "暂无";

// 单奖励格赋值派生 (旧 ItemBase.
// dataChanged {type,id,count} 分支,
// 同 fuli4366 rewardAssign 口径)。
function rewardAssign(row, tables, index) {
  const base = {
    kind: "shabakReward", index,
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
  return { ...base,
    bgSource: "quality_0",
    iconSource: String(ni.icon),
    countText };
}

// tables: ConfigTables 形
// (noticeRow/itemView/costNameIcon);
// opened=false 为未 open 空态
// (initUI 已跑 receiveLab 已赋,
// 名单/列表未赋); pair26=10/26
// 两串 {a:城主,b:行会} 或 [a,b],
// null=未下发名单停默认/残留;
// prev=close 残留 {playerName,
// guildName,rewards}。
export function shabakRewardsSkinData({
  tables = null, opened = true,
  pair26 = null, prev = null,
  noticeId = SHABAK_NOTICE_ID,
} = {}) {
  const pair = Array.isArray(pair26)
    ? { a: pair26[0], b: pair26[1] }
    : pair26;
  let playerName = null;
  let guildName = null;
  let namesAssigned = false;
  let namesResidual = false;
  if (opened && pair) {
    // 旧顺序先 playerName 后 guildName
    playerName = "" == pair.a
      ? SHABAK_NONE_TEXT : pair.a + "";
    guildName = "" == pair.b
      ? SHABAK_NONE_TEXT : pair.b + "";
    namesAssigned = true;
  } else if (prev
      && (prev.playerName != null
        || prev.guildName != null)) {
    playerName = prev.playerName ?? null;
    guildName = prev.guildName ?? null;
    namesResidual = true;
  }
  let rewards = [];
  let rewardsResidual = false;
  let noticeMissing = false;
  let showrewardMissing = false;
  let showrewardInvalid = false;
  if (opened) {
    const n = tables?.noticeRow?.(noticeId)
      ?? null;
    if (!n) {
      // 守卫跳过: 列表残留上次
      noticeMissing = true;
      if (prev?.rewards?.length) {
        rewards = prev.rewards;
        rewardsResidual = true;
      }
    } else if (n.showreward == null) {
      // ArrayCollection 无源: 清空
      showrewardMissing = true;
    } else if (!Array.isArray(n.showreward)) {
      showrewardInvalid = true;
    } else {
      rewards = n.showreward.map(
        (row, i) => rewardAssign(
          row, tables, i));
    }
  } else if (prev?.rewards?.length) {
    rewards = prev.rewards;
    rewardsResidual = true;
  }
  const missingConf = rewards.filter(
    (r) => r.missingConf).length;
  const itemEffCount = rewards.filter(
    (r) => r.itemEff).length;
  const unassigned =
    (namesAssigned || namesResidual ? 0 : 2)
    + missingConf + itemEffCount;
  return {
    opened, noticeId,
    receiveText: SHABAK_RECEIVE_TEXT,
    receiveRich: SHABAK_RECEIVE_RICH,
    playerName, guildName,
    namesAssigned, namesResidual,
    rewards, rewardsResidual,
    noticeMissing, showrewardMissing,
    showrewardInvalid,
    noticeConfigMissing: tables
      ? !!(tables.noticeConfigMissing)
      : true,
    missingConf, itemEffCount,
    querySend: opened
      ? { sys: 10, msg: 25 } : null,
    receiveSend: opened
      ? { sys: 10, msg: 24 } : null,
    unassigned,
  };
}

export function shabakRewardsListItemsFor(
    data) {
  return (info) => {
    const id = info.attrs?.id
      ?? info.attrs?.name;
    if (info.tag !== "List"
        || id !== "rewardsList")
      return null;
    return (data?.rewards ?? []).map(
      (d) => ({ data: d,
        skinName: "ItemBaseSkin" }));
  };
}

export function shabakRewardsSkinSignature(
    data) {
  return data ? JSON.stringify(data)
    : "none";
}

// 把数据赋值到绘制清单: 两名/
// receiveLab 标签, rewardsList
// ItemBase 格子; 最后按父链重算
// effectiveVisible。
export function applyShabakRewardsSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    rewardItems: 0,
    namesAssigned: data.namesAssigned,
    sourceHit: 0, sourceMissing: 0,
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
  const setVisible = (item, visible) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      visible };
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
  const applyItemBase = (host, assign) => {
    if (!host || !assign) return;
    setImage(childOf(host, "itemBg"),
      assign.bgSource);
    setImage(childOf(host, "itemIcon"),
      assign.iconSource);
    setLabel(childOf(host, "itemCount"),
      assign.countText);
    setImage(childOf(host, "imgNuBg"),
      assign.imgNuSource);
    setVisible(childOf(host, "imgNuBg"),
      assign.imgNuVisible);
    setVisible(childOf(host, "bestEquip"),
      assign.bestVisible);
    setVisible(childOf(host, "starLabel"),
      assign.starVisible);
    // compareImg 旧不碰恒隐
    setVisible(childOf(host, "compareImg"),
      false);
    host.runtimeData = {
      ...(host.runtimeData ?? {}),
      type: assign.type, id: assign.id,
      count: assign.count,
      missingConf: assign.missingConf,
      itemEff: assign.itemEff };
  };

  need("dragDropUI");
  need("rewardsList");
  setLabel(need("playerName"),
    data.playerName,
    { residual: data.namesResidual });
  setLabel(need("guildName"),
    data.guildName,
    { residual: data.namesResidual });
  setLabel(need("receiveLab"),
    data.receiveText,
    { richText: data.receiveRich,
      send: data.receiveSend });
  const closeBtn = need("btn_close");
  if (closeBtn) {
    closeBtn.runtimeData = {
      ...(closeBtn.runtimeData ?? {}),
      action: "close" };
  }
  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer"
        && i.data)) {
    if (r.data.kind !== "shabakReward")
      continue;
    stats.rewardItems++;
    setVisible(r, true);
    applyItemBase(r, r.data);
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
