// Boss 面板 1:1 界面数据赋值层 (2026-12-28,
// 1:1 界面重写第三十八步, 系统面板): 把
// BossStore (49/1 bossList) + BossConfig/
// Monster/Scenes/Props/StdItems/NumericalIcon
// 配置按旧 view 赋值规则喂给 BossSkin 绘制
// 清单——主面板 BossView (标题 language_
// System51「首领」) + tabBar 页签
// (CommonTabBarWin/CommonTarBtnWinSkin2) +
// commonGp 通用组 (mold2/3/4/5: item_list
// BossItemSkin 行 + drop_list BossDropItem
// Skin 掉落格 + txt_infos/txt_trans/
// txt_trans2/txt_get/btn_go/btn_go2 详情)。
// magicBossGp (mold1 神装, 内嵌 MagicBoss
// View/MagicBossSkin) 与 personalGp
// (mold6 个人, 内嵌 PersonalBossView/
// PersonalBossSkin) 是两个子窗, 本轮只做
// 主面板组显隐切换 + 页签/helpBtn, 子窗
// 赋值留待后续 (unassigned 计数显形,
// 皮肤展开节点只读不赋值)。
// 规则核旧 main.min.js 原文件 BossView
// (initUI/open/onTabTouch/onRefreshData/
// setId/callfunc/onGoto/refreshContent) /
// BossListView (setData/creatItem/
// getNoRepeat/onItemTap) / BossItemView.
// dataChanged / BossDropView.setData /
// BossDropItemView.dataChanged / BossData
// (tabBarDic/getRankTab/getListByTab) /
// CommonTabBarWin.dataChanged /
// GetPropsView.getPropsTxt / DateUtils
// format_5/format_17 / CrmPU 语言串:
// - 页签 tabBarDic 键序 1神装(language_
//   System3)/2"boss_tab_classic"/3"boss_
//   tab_reinstall"/4"boss_tab_Lord"/5禁地
//   (System79)/6个人(System80), bossList
//   中有该 mold 才出页签, mold6 还需等级
//   >=ShenZhuangBossConfig.pidlevel (真实
//   999 恒不出, BossStore.rankTabs 同口径,
//   等级未知透出 gated)。页签数据是字符串
//   本身, CommonTabBarWin 赋 txtIcon1=
//   data+"1"/txtIcon2=data+"2": mold2/3/4
//   是资源键拼图, mold1/5/6 中文拼
//   「神装1/禁地1/个人1」照录 (资源缺失
//   由 check 显形, 不改键)。
// - onRefreshData 按当前页签首条目 mold
//   切组: 1->magicBossGp 显+mboss.
//   initData, 6->personalGp 显+personal
//   Boss.setData(a), 其余 (含空列表 r=
//   undefined) commonGp 显。magic/personal
//   分支不刷 common 列表/掉落/详情 (旧
//   保留上一页签残留, 本层无状态按新开窗
//   皮肤默认不赋值)。setId 按 mold
//   设 txt_get.visible=(mold==5)、helpBtn
//   先复位 x477/y573 再按 mold 设 ruleId
//   (1:58 且 x589/y560, 2:44, 3:45, 4:46,
//   5:47, 6:79; 皮肤默认 ruleId19/x477/
//   y573, 无页签时 setId 无操作保持默认)。
//   txt_get 文案 GetPropsView.getPropsTxt
//   (itemId463 的 GetItemRouteConfig 行
//   本层未接线, 只赋 visible, 文案计数
//   未赋值; 且 setId 在 getPropsTxt 之后
//   覆盖 visible, 路由不存在也照显怪癖)。
// - 列表 creatItem: 条目序为 bossList
//   对象键序 (serial 升序), mold!=1 行
//   {type0,id:serial,entityid,name:
//   Monster.name,icon:modelid,hp:Props.
//   nMaxHpAdd (Props 缺行 hp=false),vip,
//   refreshTime,reborn,desc}, mold1 行
//   {type1,name:Scenes.scencename,icon:
//   Monster.modelid,monsterName:配置
//   monsterName (真实行无此字段为
//   undefined),vip} 无 entityid 字段。
//   isSelected 在去重前按下标定: setData
//   找 bossId 下标, 找不到 curIndex=0
//   (首行选中), r==curIndex 行 isSelected
//   =1。getNoRepeat 同 entityid 保留
//   refreshTime 较大者 (相等删前者,
//   BossStore dedupeBossRows 同口径);
//   mold1 行无 entityid, 删除判 null==
//   undefined 恒真, 单行也被删全删
//   (旧 mold1 不走 common 列表, 本层
//   rows 仍按 creatItem+getNoRepeat 复刻
//   供核对, 组显隐已切 magic)。配置/
//   Monster/Scenes 缺行旧解引用抛错中断
//   creatItem (replaceAll 不执行), 本层
//   标 missingConf 计数不冒充 (偏离标注)。
// - 行 BossItemView.dataChanged: bg=
//   isSelected?boss_yeqian_bg1:boss_
//   yeqian_bg2 (选中 bg1 照录), select.
//   visible=isSelected, txt_name=name,
//   icon.source="monhead"+modelid,
//   imgVip vip>0 时 source="bs_tq_"+vip
//   显否则隐 (皮肤默认 bs_tq_1 显)。
//   txt_refresh 富文本: type0 且 mold2/3
//   刷新倒计时——n=refreshTime-serverTime
//   >0: s=format_17(refreshTime) (>=1天
//   「N天」否则本地 HH:MM), a=format_5
//   (n) 前两个非零单位; a 含「天」拼
//   「|C:0xF0C896&T:{s}后刷新」否则
//   「|C:0xF0C896&T:刷新时间:{s}」, 再
//   若 !openday 或 sectionOpenDay>=
//   openday 追加「  |C:0x28ee01&T:剩余
//   {a}」 (openday 门只管追加段照录,
//   sectionOpenDay 未知时按旧 section
//   OpenDay 数值比较无法判定, 本层只在
//   已知且不满足时省略并计数); n<=0
//   「|C:0x28ee01&T:已刷新」。type0 且
//   mold4/5/6: 「怪物血量:|C:0xF0C896&T:
//   {hp}」 (hp=false 时拼字面 false)。
//   type0 其他 mold (如 7) 无分支,
//   txt_refresh 保持皮肤默认「怪物血量：
//   25000」不赋值照录。type1:
//   「|C:0xF0C896&T:{monsterName}」
//   (undefined 拼字面照录)。
// - 详情选中 serial: open 参数 bossId>0
//   用 bossId (不在列表也照用, 列表选中
//   下标另按 setData 找), 否则取当前页
//   签首个 serial; 空列表旧 bossModel.
//   bossId=Number(undefined)=NaN 后
//   refreshContent 走空态 (按钮全隐、
//   txt_trans/txt_trans2/txt_infos 清空),
//   本层 detailSerial=null 同呈现。
//   callfunc 点行后 bossId=行 id 同规则。
// - refreshContent: btn_go.visible=
//   delivery>0, btn_go2.visible=
//   delivery==0 && flytab (真实配置
//   delivery 恒 1, 飞鞋钮恒隐);
//   txt_infos=describe||""; txt_trans2.
//   visible=flydesc 真值, 真时 text=
//   flydesc, 假时 text 不动 (皮肤默认
//   「使用飞鞋传送」照录); txt_trans:
//   vip>0 时 visible=true, text=VipData.
//   getVipDataByLv(vip).name+"专属快捷
//   传送" (language_Common_202, vipName
//   未接线时 text 不动保持皮肤默认
//   「挑战次数：5」计数显形, 旧 s 为空
//   同样不动); vip 不大于 0 时 text=
//   「今日快捷挑战次数：」+deliveryTime,
//   visible=delivery>0 && deliveryTime
//   !=-1 (deliveryTime 取 bossList[
//   serial], 条目缺失旧抛错, 本层计数)。
// - 掉落 drop_list: BossConfig[serial].
//   dropId 逐项 BossDropItemView: type0
//   StdItems[id] setItem(null,showQuality,
//   icon,2,行,count) -> bg=quality_<
//   showQuality>、icon、count=overLength
//   (count) 且 count>0 显; type!=0
//   NumericalIcon[type] setItem(null,0,
//   icon,3,null,count,id) -> bg=quality_0
//   (userItem 为 null, 与邮件层 type!=0
//   再查 StdItems 定 bg 不同照录)。
//   bestEquip/starLabel 恒隐。缺配置行
//   旧解引用抛错, 本层 cleared 格计数。
// 副作用不复刻 (交互层): open 发 49/1、
// 点页签/点行、btn_go 发 49/2 (旧 onGoto
// 先算 s=entityid?entityid:0 死变量仍发
// n.entityid)、btn_go2 开 FlyShoesView、
// txt_get 开 GaimItemWin、helpBtn 规则
// 弹窗。覆盖层只读赋值不发包。
// 未赋值计数: magicBossGp 子窗赋值、
// personalGp 子窗赋值、txt_get 文案、
// vipName 文案 (未接线时)、滚动条
// thumb 位置。缺数据另计数显形。
// 本层纯逻辑: 配置/资源不入仓。
import { resolveSource } from "./exml.mjs";
import { dedupeBossRows } from "./boss.mjs";
import { taskRichSegments }
  from "./task_skin_data.mjs";
import { mailCountText }
  from "./mail_skin_data.mjs";

export const BOSS_TITLE = "首领"; // language_System51
const HELP_BY_MOLD = {
  1: { ruleId: 58, x: 589, y: 560 },
  2: { ruleId: 44, x: 477, y: 573 },
  3: { ruleId: 45, x: 477, y: 573 },
  4: { ruleId: 46, x: 477, y: 573 },
  5: { ruleId: 47, x: 477, y: 573 },
  6: { ruleId: 79, x: 477, y: 573 },
};

// DateUtils.format_5(ms): 前两个非零单位,
// 天不补零其余补零 (同 titleFormatSecond
// 口径, 入参为毫秒差)
export function bossFormat5(ms) {
  let s = Math.floor((ms ?? 0) / 1000);
  if (!(s > 0)) return "";
  const d = Math.floor(s / 86400);
  s -= d * 86400;
  const h = Math.floor(s / 3600);
  s -= h * 3600;
  const m = Math.floor(s / 60);
  const ss = s - m * 60;
  const pad = (n) => n < 10 ? `0${n}` : `${n}`;
  const parts = [];
  if (d) parts.push(`${d}天`);
  if (h) parts.push(`${pad(h)}时`);
  if (m) parts.push(`${pad(m)}分`);
  if (ss) parts.push(`${pad(ss)}秒`);
  return parts.slice(0, 2).join("");
}

// DateUtils.format_17(ms): 与 serverTime
// 差 >=1 天「N天」, 否则目标本地 HH:MM,
// 差 <=0 空串
export function bossFormat17(ms, serverTimeMs) {
  const diff = ms - serverTimeMs;
  if (!(diff > 0)) return "";
  if (diff >= 86400000)
    return `${Math.floor(diff / 86400000)}天`;
  const d = new Date(ms);
  const pad = (n) => n < 10 ? `0${n}` : `${n}`;
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

// 单行 txt_refresh 富文本 (BossItemView
// type/mold 分支); 返回 {raw,text,segments,
// assigned} assigned=false 为旧无分支
// 保持皮肤默认
export function bossRefreshText(row, {
  nowMs = null, sectionOpenDay = null,
} = {}) {
  let raw = null;
  let openDayUnknown = false;
  if (row.type === 0) {
    if (row.mold === 2 || row.mold === 3) {
      const n = row.refreshTime - (nowMs ?? 0);
      if (n > 0) {
        const s = bossFormat17(row.refreshTime,
          nowMs ?? 0);
        const a = bossFormat5(n);
        raw = a.includes("天")
          ? `|C:0xF0C896&T:${s}后刷新`
          : `|C:0xF0C896&T:刷新时间:${s}`;
        if (!row.openday) {
          raw += `  |C:0x28ee01&T:剩余${a}`;
        } else if (sectionOpenDay == null) {
          openDayUnknown = true;
          raw += `  |C:0x28ee01&T:剩余${a}`;
        } else if (sectionOpenDay >= row.openday) {
          raw += `  |C:0x28ee01&T:剩余${a}`;
        }
      } else {
        raw = "|C:0x28ee01&T:已刷新";
      }
    } else if (row.mold === 4 || row.mold === 5
        || row.mold === 6) {
      raw = `怪物血量:|C:0xF0C896&T:${row.hp}`;
    }
  } else {
    raw = `|C:0xF0C896&T:${row.monsterName}`;
  }
  if (raw == null)
    return { raw: null, text: null, segments: [],
             assigned: false, openDayUnknown };
  const rich = taskRichSegments(raw);
  return { raw, text: rich.text,
           segments: rich.segments,
           assigned: true, openDayUnknown };
}

// store: BossStore 形 (rankTabs/listByMold/
// bossList); tables: ConfigTables 形
// (bossRow/bossView/itemView/numericalIcon);
// tabIndex 页签下标 (旧 curIndex); bossId
// open 参数/点行选中 serial (<=0/null 取
// 页签首行); level 自己等级 (mold6 页签
// 门槛); nowMs serverTime 近似;
// sectionOpenDay 开服天数; vipNameFor
// (vip)->name|null 未接线传 null
export function bossSkinData({
  store = null, tables = null, tabIndex = 0,
  bossId = null, level = null, nowMs = null,
  sectionOpenDay = null, vipNameFor = null,
} = {}) {
  const tabsRaw = store?.rankTabs(level) ?? [];
  const tab = tabIndex >= 0
    && tabIndex < tabsRaw.length ? tabIndex : 0;
  const tabs = tabsRaw.map((t, i) => ({
    kind: "bossTab", mold: t.mold, label: t.label,
    gated: "gated" in t ? t.gated : false, selected: i === tab,
    icon1: `${t.label}1`, icon2: `${t.label}2`,
  }));
  const curMold = tabs[tab]?.mold ?? null;
  const group = curMold === 1 ? "magic"
    : curMold === 6 ? "personal" : "common";
  const entries = curMold != null && store
    ? Object.values(store.listByMold(curMold)) : [];
  // setData 找 bossId 下标, 找不到 0
  let curIndex = 0;
  entries.forEach((entry, i) => {
    if (entry.bossVo.serial === bossId)
      curIndex = i;
  });
  let missingConf = 0;
  const rawRows = entries.map((entry, r) => {
    const vo = entry.bossVo;
    const cfg = tables?.bossRow(vo.serial) ?? null;
    const view = tables?.bossView(vo.serial) ?? null;
    const isMagic = entry.mold === 1;
    const missing = !cfg || !view
      || view.name == null || view.icon == null;
    if (missing) missingConf++;
    const row = {
      kind: "bossItem",
      type: isMagic ? 1 : 0,
      id: vo.serial, serial: vo.serial,
      mold: cfg?.mold ?? entry.mold,
      name: view?.name ?? null,
      icon: view?.icon ?? null,
      iconSource: view?.icon != null
        ? `monhead${view.icon}` : null,
      // mold1 monsterName 取配置原字段
      // (bossView 的怪名回退不采用)
      monsterName: cfg?.monsterName,
      hp: view?.hp ?? false,
      vip: cfg?.vip ?? null,
      openday: cfg?.openday ?? null,
      refreshTime: vo.refreshTime,
      deliveryTime: vo.deliveryTime,
      isSelected: r === curIndex ? 1 : 0,
      missingConf: missing,
    };
    if (!isMagic)
      row.entityid = cfg?.entityid ?? null;
    return row;
  });
  const rows = dedupeBossRows(rawRows).map((row) => {
    const refresh = bossRefreshText(row,
      { nowMs, sectionOpenDay });
    return { ...row,
      bgSource: row.isSelected === 1
        ? "boss_yeqian_bg1" : "boss_yeqian_bg2",
      selectVisible: row.isSelected === 1,
      vipVisible: row.vip > 0,
      vipSource: row.vip > 0
        ? `bs_tq_${row.vip}` : null,
      refreshRaw: refresh.raw,
      refreshText: refresh.text,
      refreshSegments: refresh.segments,
      refreshAssigned: refresh.assigned,
      openDayUnknown: refresh.openDayUnknown,
    };
  });
  // 详情 serial: bossId>0 照用, 否则首行;
  // 空页签 null (旧 NaN 空态)
  const firstSerial = entries[0]?.bossVo.serial
    ?? null;
  const detailSerial = bossId > 0 ? bossId
    : firstSerial;
  const detailCfg = detailSerial != null
    ? tables?.bossRow(detailSerial) ?? null : null;
  const detailEntry = detailSerial != null
    ? store?.bossList?.[detailSerial] ?? null : null;
  let dropMissingConf = 0;
  const drops = (detailCfg?.dropId ?? []).map((c) => {
    const base = {
      kind: "bossDrop", type: c.type, id: c.id,
      count: c.count,
      countText: mailCountText(c.count ?? 0),
      countVisible: (c.count ?? 0) > 0,
      missingConf: false,
    };
    if (c.type === 0) {
      const conf = tables?.itemView(c.id) ?? null;
      if (!conf) {
        dropMissingConf++;
        return { ...base, missingConf: true,
          bgSource: "quality_0", iconSource: "" };
      }
      return { ...base,
        bgSource: `quality_${conf.quality ?? 0}`,
        iconSource: conf.icon ? String(conf.icon) : "" };
    }
    const row = tables?.numericalIcon(c.type) ?? null;
    if (!row) {
      dropMissingConf++;
      return { ...base, missingConf: true,
        bgSource: "quality_0", iconSource: "" };
    }
    return { ...base, bgSource: "quality_0",
      iconSource: row.icon ? String(row.icon) : "" };
  });
  const help = HELP_BY_MOLD[curMold]
    ?? { ruleId: 19, x: 477, y: 573 };
  // refreshContent 详情文案
  let detail = null;
  let vipNameMissing = 0;
  let detailEntryMissing = 0;
  const emptyDetail = {
    btnGoVisible: false, btnGo2Visible: false,
    txtInfos: "", txtTrans: "",
    txtTransVisible: false,
    txtTrans2: null, txtTrans2Visible: false,
  };
  if (group !== "common") {
    // magic/personal 分支不刷 common 详情
    detail = { ...emptyDetail, txtInfos: null,
               txtTrans: null };
  } else if (detailSerial == null || !detailCfg) {
    detail = emptyDetail;
    if (detailSerial != null && !detailCfg)
      detailEntryMissing++;
  } else {
    const vip = detailCfg.vip ?? null;
    let txtTrans = null, txtTransVisible;
    if (vip > 0) {
      const name = vipNameFor?.(vip) ?? null;
      if (name != null)
        txtTrans = `${name}专属快捷传送`;
      else vipNameMissing++;
      txtTransVisible = true;
    } else if (!detailEntry) {
      detailEntryMissing++;
      txtTransVisible = false;
    } else {
      const a = detailEntry.bossVo.deliveryTime;
      txtTrans = `今日快捷挑战次数：${a}`;
      txtTransVisible = detailCfg.delivery > 0
        && a !== -1;
    }
    detail = {
      btnGoVisible: detailCfg.delivery > 0,
      btnGo2Visible: detailCfg.delivery === 0
        && !!detailCfg.flytab,
      flytab: detailCfg.flytab ?? null,
      txtInfos: detailCfg.describe || "",
      txtTrans, txtTransVisible,
      txtTrans2: detailCfg.flydesc
        ? detailCfg.flydesc : null,
      txtTrans2Visible: !!detailCfg.flydesc,
    };
  }
  return {
    loaded: !!store
      && Object.keys(store.bossList ?? {}).length > 0,
    title: BOSS_TITLE,
    tabs, tabIndex: tab, curMold, group,
    commonVisible: group === "common",
    magicVisible: group === "magic",
    personalVisible: group === "personal",
    helpBtn: help,
    txtGetVisible: curMold === 5,
    rows: group === "common" ? rows : [],
    drops: group === "common" ? drops : [],
    detailSerial, detail,
    missingConf, dropMissingConf,
    vipNameMissing, detailEntryMissing,
    openDayUnknown: rows.filter(
      (r) => r.openDayUnknown).length,
    // magic 子窗/personal 子窗/txt_get
    // 文案/滚动条 thumb (+vipName 未接线)
    unassigned: 4 + vipNameMissing,
  };
}

// 给 buildDrawList 的 listItemsFor: tabBar
// 喂页签 (CommonTarBtnWinSkin2), item_list
// 内 List 喂 BossItemSkin 行, drop_list 内
// List 喂 BossDropItemSkin 掉落格。两个
// List 的 id 都是 "list" (皮肤 name=list),
// 按祖先组 id 区分: info.path 含 commonGp
// + item_list/drop_list (personal 子窗
// 有同名 item_list/drop_list, 须排除)。
// magic/personal 子窗内 List 不喂
// (子窗赋值后续)。
export function bossListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List"
        && info.tag !== "TabBar") return null;
    if (id === "tabBar")
      return (data?.tabs ?? []).map((d) => ({
        data: d,
        skinName: "CommonTarBtnWinSkin2" }));
    const path = info.path ?? "";
    if (path.includes("commonGp")
        && path.includes("item_list"))
      return (data?.rows ?? []).map((d) => ({
        data: d, skinName: "BossItemSkin" }));
    if (path.includes("commonGp")
        && path.includes("drop_list"))
      return (data?.drops ?? []).map((d) => ({
        data: d, skinName: "BossDropItemSkin" }));
    return null;
  };
}

export function bossSkinSignature(data) {
  return data ? JSON.stringify(data) : "none";
}

// 把数据赋值到绘制清单: 页签/行/掉落格、
// 三组显隐、helpBtn、详情文案与按钮,
// 最后按父链重算 effectiveVisible。
export function applyBossSkinData(list, data, {
  resIndex = null,
} = {}) {
  const stats = {
    tabItems: 0, bossItems: 0, dropItems: 0,
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [],
    missingConf: data.missingConf ?? 0,
    dropMissingConf: data.dropMissingConf ?? 0,
    vipNameMissing: data.vipNameMissing ?? 0,
    detailEntryMissing:
      data.detailEntryMissing ?? 0,
    openDayUnknown: data.openDayUnknown ?? 0,
    loaded: data.loaded, curMold: data.curMold,
    group: data.group,
    unassigned: data.unassigned ?? 0,
  };
  const byId = (id) => list.items.find(
    (i) => i.id === id) ?? null;
  const childOf = (host, id) => list.items.find(
    (i) => i.id === id
      && (i.path.startsWith(`${host.path}@`)
        || i.path.startsWith(`${host.path}/`))) ?? null;
  const setLabel = (item, text, extra = {}) => {
    if (!item || text == null) return;
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { ...(item.runtimeData ?? {}),
      text, ...extra };
  };
  const setVisible = (item, visible, extra = {}) => {
    if (!item || visible == null) return;
    item.visible = visible;
    item.runtimeData = { ...(item.runtimeData ?? {}),
      visible, ...extra };
  };
  const setImage = (item, source) => {
    if (!item || source == null) return;
    if (resIndex) {
      const resolved = resolveSource(resIndex, source);
      if (resolved) stats.sourceHit++;
      else if (source !== "") stats.sourceMissing++;
      item.image = { source, resolved,
        missing: source !== "" && !resolved,
        sourceEmpty: source === "" };
    } else {
      item.image = { source, resolved: null,
        missing: null, sourceEmpty: source === "" };
    }
    item.runtimeData = { ...(item.runtimeData ?? {}),
      source };
  };

  for (const r of list.items.filter(
      (i) => i.tag === "ItemRenderer" && i.data)) {
    const d = r.data;
    if (d.kind === "bossTab") {
      stats.tabItems++;
      setVisible(r, true, { selected: d.selected,
        mold: d.mold, label: d.label });
      setImage(childOf(r, "txtIcon1"), d.icon1);
      setImage(childOf(r, "txtIcon2"), d.icon2);
    } else if (d.kind === "bossItem") {
      stats.bossItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        serial: d.serial, mold: d.mold,
        isSelected: d.isSelected,
        missingConf: d.missingConf };
      setVisible(r, true);
      setImage(childOf(r, "bg"), d.bgSource);
      setVisible(childOf(r, "select"),
        d.selectVisible);
      setImage(childOf(r, "icon"), d.iconSource);
      setLabel(childOf(r, "txt_name"), d.name);
      if (d.refreshAssigned)
        setLabel(childOf(r, "txt_refresh"),
          d.refreshText,
          { segments: d.refreshSegments,
            raw: d.refreshRaw });
      const vip = childOf(r, "imgVip");
      setVisible(vip, d.vipVisible);
      if (d.vipVisible) setImage(vip, d.vipSource);
    } else if (d.kind === "bossDrop") {
      stats.dropItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        type: d.type, id: d.id, count: d.count,
        missingConf: d.missingConf };
      setVisible(r, true);
      const slot = childOf(r, "itemSlot");
      if (!slot) {
        stats.hostMissing.push("drop/itemSlot");
        continue;
      }
      setImage(childOf(slot, "bg"), d.bgSource);
      setImage(childOf(slot, "icon"), d.iconSource);
      const count = childOf(slot, "count");
      setLabel(count, d.countText);
      setVisible(count, d.countVisible);
      setVisible(childOf(slot, "bestEquip"), false);
      setVisible(childOf(slot, "starLabel"), false);
    }
  }
  // 宿主赋值
  const hosts = ["dragDropUI", "tabBar",
    "commonGp", "magicBossGp", "personalGp",
    "helpBtn", "txt_infos", "txt_trans",
    "txt_trans2", "txt_get", "btn_go",
    "btn_go2"];
  for (const id of hosts)
    if (!byId(id)) stats.hostMissing.push(id);
  const drag = byId("dragDropUI");
  if (drag) drag.runtimeData = {
    ...(drag.runtimeData ?? {}), title: data.title };
  const tabBar = byId("tabBar");
  if (tabBar) tabBar.runtimeData = {
    ...(tabBar.runtimeData ?? {}),
    selectedIndex: data.tabIndex,
    curMold: data.curMold };
  setVisible(byId("commonGp"), data.commonVisible);
  setVisible(byId("magicBossGp"), data.magicVisible,
    { unassignedSubView: data.magicVisible });
  setVisible(byId("personalGp"),
    data.personalVisible,
    { unassignedSubView: data.personalVisible });
  const help = byId("helpBtn");
  if (help) {
    help.rect = { ...help.rect,
      x: data.helpBtn.x, y: data.helpBtn.y };
    help.runtimeData = { ...(help.runtimeData ?? {}),
      ruleId: data.helpBtn.ruleId,
      x: data.helpBtn.x, y: data.helpBtn.y };
  }
  const det = data.detail;
  setLabel(byId("txt_infos"), det.txtInfos);
  setLabel(byId("txt_trans"), det.txtTrans);
  setVisible(byId("txt_trans"), det.txtTransVisible);
  if (det.txtTrans2 != null)
    setLabel(byId("txt_trans2"), det.txtTrans2);
  setVisible(byId("txt_trans2"),
    det.txtTrans2Visible);
  setVisible(byId("txt_get"), data.txtGetVisible,
    { unassignedText: true });
  setVisible(byId("btn_go"), det.btnGoVisible);
  setVisible(byId("btn_go2"), det.btnGo2Visible,
    { flytab: det.flytab ?? null });
  // effectiveVisible 按父链重算 (同 chat 层)
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
  const parentOf = (item) => {
    let p = item.path;
    while (true) {
      const idx = Math.max(p.lastIndexOf("/"),
        p.lastIndexOf("@"));
      if (idx <= 0) return null;
      p = p.slice(0, idx);
      const parent = byPath.get(p);
      if (parent && parent !== item) return parent;
    }
  };
  for (const item of list.items) {
    const parent = parentOf(item);
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
