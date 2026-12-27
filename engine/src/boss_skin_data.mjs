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
// PersonalBossSkin) 两个子窗赋值同轮
// (第三十九步) 一并落地, 见下子窗规则。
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
// 子窗规则核 MagicBossView (initData/
// creatItem/sort2/bindGoodsList/onItemTap) /
// MagicBossItemView.dataChanged/transShow /
// BossData.getMagicBossCfgList /
// PersonalBossView (initUI/setData/
// sortByOpenDay/callfunc/refreshContent,
// 复用 BossListView/BossDropView):
// - magic 行 creatItem: id/levellimit/
//   berebornlimit (缺字段 0)/icon=Monster.
//   modelid/monsterName=Monster.name (与
//   common mold1 行取 Scenes 名+配置
//   monsterName 不同照录)/hpMaxCount/
//   hpCurrent/refreshTime/deliveryTime;
//   Scenes[endmap] 只读入死变量不影响行。
//   sort2: 先算 bereborn 比较又被覆盖
//   (死赋值), 实际 ready=(refreshTime==0
//   && berebornlimit<=自己转生 &&
//   levellimit<=自己等级)?1:-1, 按
//   berebornlimit*ready 降序、再
//   levellimit*ready 降序 (未就绪行
//   门槛越低越靠前照录); 自己等级/转生
//   未知按 0 参与排序并计数。排序后首行
//   isSelected=1, initData 选中首行,
//   txt_trans=「神装BOSS次数：」+首行
//   deliveryTime (language_FuBen_Text17),
//   点行换选中/三组列表但 txt_trans 不
//   更新 (怪癖照录: bossId 选行时文案
//   仍首行)。btn_go 旧不设 visible
//   (皮肤默认显)。
// - magic 行赋值: bg 选中 boss_yeqian_
//   bg4/未选 bg5, txt_name=monsterName,
//   icon=monhead+modelid; refreshTime>
//   serverTime 时 txt_dead/txt_refresh
//   显, 文案 format_17 含「天」拼
//   「|C:0xF0C896&T:{n}后刷新」否则
//   「刷新时间:{n}」无色码前缀 (与
//   common 行不同照录); 已刷新两标隐,
//   txt_refresh 旧赋 textFlow(undefined)
//   本层不赋值 (隐藏无呈现)。txtNeeds:
//   levellimit 真值「{n}级」否则
//   「{berebornlimit}转」(双 0 拼「0转」)。
//   hpBar maximum=hpMaxCount/value=
//   hpCurrent (thumb 按比例缩放)。
//   txt_taget (transShow): levellimit>0
//   时超自己等级显「{n}级开放」, 否则
//   berebornlimit 超自己转生显「{n}转
//   开放」, 其余隐且 text 旧赋 undefined
//   本层不动文案; 自己等级/转生未知
//   且门槛>0 时不赋值计数。
// - magic 三组列表 list0/1/2 =
//   getMagicBossCfgList(选中 serial,0/1/2)
//   = 配置 showascription/showbrave/
//   showpartake 原数组喂 BossDropItemView
//   (同 common 掉落格规则); 真实 mold1
//   六行三字段全缺, 旧返回 undefined
//   喂 ArrayCollection.source, 本层空
//   列表+缺字段计数显形不冒充有掉落。
// - personal 行: setData 先按 openday
//   降序 sortByOpenDay (比较器永不返 0
//   照录, 配置缺行旧抛错本层计数),
//   BossListView.setData(排序后数组,
//   null) 行同 common (mold6 血量文案)
//   +去重, 首行选中; bossId 选行同
//   callfunc 详情。详情 refreshContent:
//   btn_go=delivery>0, btn_go2=
//   delivery==0&&flytab, txt_trans.
//   visible=delivery>0 (与 common 按
//   次数 -1 隐不同), text=「今日快捷
//   挑战次数：」+deliveryTime, red.
//   visible=deliveryTime>0, txt_trans2
//   flydesc 真值显并赋值, txt_infos=
//   describe||""; 空态按钮/red 全隐、
//   三文案清空 (txt_trans2 也清, 与
//   common 假时不动不同照录)。
//   drop_list=dropId、award_list=
//   firstprize 两组 BossDropItemView。
// - personal 进度: txt_skill_desc=
//   language_Omission_txt38 富文本
//   「击杀{number}只开启下一档BOSS」
//   (number=ShenZhuangBossConfig.
//   number, 缺失计数不赋值); slider
//   按选中 serial+1 的配置行 (不是列表
//   下一行照录): 有行 d=floor(100/
//   (next.openday-cur.openday)/24*
//   (24*(sectionOpenDay-cur.openday)+
//   serverTime 当地小时)), d>=100 截
//   100 无下限, maximum=100/value=d/
//   labelFunction「{d}%」, txt_slider.
//   text=「{d}%」但 visible 旧从不置真
//   (皮肤默认隐照录); 无下一行 value=
//   100 且 txt_slider 不赋值。开服天数
//   未知时 value 不赋值计数 (皮肤默认
//   50)。真实首行 serial39 (openday91)
//   的 +1 行 serial40 是 mold4 openday0,
//   公式分母为负 d 为负照录不修正。
// 未赋值计数: txt_get 文案、滚动条
// thumb 位置 (+vipName 未接线时)。
// 缺数据另计数显形。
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
// (vip)->name|null 未接线传 null; reborn
// 自己转生 (AP_ACTOR_CIRCLE, magic sort2/
// transShow 用, 未知传 null 计数)
export function bossSkinData({
  store = null, tables = null, tabIndex = 0,
  bossId = null, level = null, nowMs = null,
  sectionOpenDay = null, vipNameFor = null,
  reborn = null,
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
  let entries = curMold != null && store
    ? Object.values(store.listByMold(curMold)) : [];
  // personal setData 先 sortByOpenDay 降序
  // (比较器永不返 0 照录; 配置缺行旧解
  // 引用抛错, 本层 openday 按 null 比较
  // 并在行 missingConf 计数)
  if (group === "personal") {
    const opendayOf = (entry) =>
      tables?.bossRow(entry.bossVo.serial)?.openday
      ?? null;
    entries = [...entries].sort((a, b) =>
      opendayOf(a) > opendayOf(b) ? -1 : 1);
  }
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
  const mapDrops = (list) => (list ?? []).map((c) => {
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
  const drops = mapDrops(detailCfg?.dropId);
  // personal award_list = firstprize
  const awardDrops = group === "personal"
    ? mapDrops(detailCfg?.firstprize) : [];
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
  // ---- magic 子窗 (mold1) ----
  let magic = null;
  if (group === "magic") {
    let magicMissingConf = 0;
    let tagetUnknown = 0;
    const sortUnknown = (level == null
      || reborn == null) ? 1 : 0;
    const readyOf = (r) => (r.refreshTime === 0
      && r.berebornlimit <= (reborn ?? 0)
      && r.levellimit <= (level ?? 0)) ? 1 : -1;
    const magicRows = entries.map((entry) => {
      const vo = entry.bossVo;
      const cfg = tables?.bossRow(vo.serial) ?? null;
      const view = tables?.bossView(vo.serial) ?? null;
      // monsterName/icon 取 Monster (bossView
      // monsterName 回退怪名, name 是场景名
      // 不采用); Monster 缺行 view.icon/
      // monsterName 为 null 计数
      const missing = !cfg || !view
        || view.icon == null
        || view.monsterName == null;
      if (missing) magicMissingConf++;
      const levellimit = cfg?.levellimit ?? 0;
      const berebornlimit = cfg?.berebornlimit ?? 0;
      let tagetVisible = false, tagetText = null;
      if (levellimit > 0) {
        if (level == null) {
          tagetVisible = null; tagetUnknown++;
        } else if (levellimit > level) {
          tagetVisible = true;
          tagetText = `${levellimit}级开放`;
        }
      } else if (berebornlimit > 0) {
        if (reborn == null) {
          tagetVisible = null; tagetUnknown++;
        } else if (berebornlimit > reborn) {
          tagetVisible = true;
          tagetText = `${berebornlimit}转开放`;
        }
      }
      const future = vo.refreshTime - (nowMs ?? 0) > 0;
      let refreshRaw = null;
      if (future) {
        const n = bossFormat17(vo.refreshTime,
          nowMs ?? 0);
        refreshRaw = n.includes("天")
          ? `|C:0xF0C896&T:${n}后刷新`
          : `刷新时间:${n}`;
      }
      const rich = refreshRaw != null
        ? taskRichSegments(refreshRaw) : null;
      return {
        kind: "magicBossItem",
        serial: vo.serial, id: vo.serial,
        levellimit, berebornlimit,
        icon: view?.icon ?? null,
        iconSource: view?.icon != null
          ? `monhead${view.icon}` : null,
        monsterName: view?.monsterName ?? null,
        hpMaxCount: vo.hpMaxCount,
        hpCurrent: vo.hpCurrent,
        refreshTime: vo.refreshTime,
        deliveryTime: vo.deliveryTime,
        isSelected: 0, missingConf: missing,
        needsText: levellimit
          ? `${levellimit}级`
          : `${berebornlimit}转`,
        tagetVisible, tagetText,
        deadVisible: future,
        refreshVisible: future,
        refreshRaw,
        refreshText: rich?.text ?? null,
        refreshSegments: rich?.segments ?? [],
      };
    }).sort((a, b) => {
      const ra = readyOf(a), rb = readyOf(b);
      const la = a.berebornlimit * ra;
      const lb = b.berebornlimit * rb;
      if (la !== lb) return la > lb ? -1 : 1;
      const pa = a.levellimit * ra;
      const pb = b.levellimit * rb;
      return pa > pb ? -1 : pb > pa ? 1 : 0;
    });
    // 选中: bossId 在行内用之 (点行态),
    // 否则排序首行 (initData 态)
    const sel = magicRows.find(
      (r) => r.serial === bossId)
      ?? magicRows[0] ?? null;
    if (sel) sel.isSelected = 1;
    for (const r of magicRows) {
      r.bgSource = r.isSelected === 1
        ? "boss_yeqian_bg4" : "boss_yeqian_bg5";
      r.selectVisible = r.isSelected === 1;
    }
    const selCfg = sel
      ? tables?.bossRow(sel.serial) ?? null : null;
    let showMissing = 0;
    const showList = (field) => {
      if (!selCfg || selCfg[field] == null) {
        showMissing++;
        return [];
      }
      return mapDrops(selCfg[field]);
    };
    magic = {
      rows: magicRows,
      selectedSerial: sel?.serial ?? null,
      // txt_trans 只 initData 赋首行次数,
      // 点行不更新 (怪癖照录)
      txtTrans: magicRows[0]
        ? `神装BOSS次数：${magicRows[0].deliveryTime}`
        : null,
      btnGoVisible: true, // 旧不设, 皮肤默认显
      ascription: showList("showascription"),
      brave: showList("showbrave"),
      partake: showList("showpartake"),
      missingConf: magicMissingConf,
      showMissing, tagetUnknown, sortUnknown,
    };
  }
  // ---- personal 子窗 (mold6) ----
  let personal = null;
  if (group === "personal") {
    const number = tables?.shenZhuangConfig?.()
      ?.number ?? store?.shenZhuang?.()?.number
      ?? null;
    const skillRaw = number != null
      ? `|C:0xEDE6D3&T:击杀${number}只开启下一档BOSS|`
      : null;
    const skillRich = skillRaw != null
      ? taskRichSegments(skillRaw) : null;
    // slider 按选中 serial+1 配置行
    const nextCfg = detailSerial != null
      ? tables?.bossRow(detailSerial + 1) ?? null
      : null;
    let sliderValue = null, txtSlider = null;
    let sliderUnknown = 0;
    if (!nextCfg || !detailCfg) {
      sliderValue = 100; // 无下一行旧置 100
    } else if (sectionOpenDay == null) {
      sliderUnknown++;
    } else {
      const hour = new Date(nowMs ?? 0).getHours();
      let d = Math.floor(100
        / (nextCfg.openday - detailCfg.openday) / 24
        * (24 * (sectionOpenDay - detailCfg.openday)
          + hour));
      if (d >= 100) d = 100;
      sliderValue = d;
      txtSlider = `${d}%`;
    }
    let pDetail;
    if (detailSerial == null || !detailCfg) {
      pDetail = {
        btnGoVisible: false, btnGo2Visible: false,
        txtTrans: "", txtTransVisible: false,
        txtTrans2: "", txtTrans2Visible: false,
        txtInfos: "", redVisible: false,
      };
      if (detailSerial != null && !detailCfg)
        detailEntryMissing++;
    } else {
      const s = detailEntry?.bossVo.deliveryTime
        ?? null;
      if (s == null) detailEntryMissing++;
      pDetail = {
        btnGoVisible: detailCfg.delivery > 0,
        btnGo2Visible: detailCfg.delivery === 0
          && !!detailCfg.flytab,
        flytab: detailCfg.flytab ?? null,
        txtTrans: s != null
          ? `今日快捷挑战次数：${s}` : null,
        txtTransVisible: detailCfg.delivery > 0,
        txtTrans2: detailCfg.flydesc
          ? detailCfg.flydesc : null,
        txtTrans2Visible: !!detailCfg.flydesc,
        txtInfos: detailCfg.describe || "",
        redVisible: s > 0,
      };
    }
    personal = {
      rows, drops, awardDrops,
      detailSerial, detail: pDetail,
      skillDescRaw: skillRaw,
      skillDescText: skillRich?.text ?? null,
      skillDescSegments: skillRich?.segments ?? [],
      skillDescMissing: number == null ? 1 : 0,
      sliderValue, sliderMaximum: 100,
      sliderLabel: sliderValue != null
        ? `${sliderValue}%` : null,
      txtSlider, txtSliderVisible: false,
      sliderUnknown,
      nextSerial: nextCfg ? detailSerial + 1 : null,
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
    rows: group === "magic" ? [] : rows,
    drops: group === "magic" ? [] : drops,
    awardDrops, magic, personal,
    detailSerial, detail,
    missingConf, dropMissingConf,
    vipNameMissing, detailEntryMissing,
    openDayUnknown: rows.filter(
      (r) => r.openDayUnknown).length,
    // txt_get 文案/滚动条 thumb
    // (+vipName 未接线)
    unassigned: 2 + vipNameMissing,
  };
}

// 给 buildDrawList 的 listItemsFor: tabBar
// 喂页签 (CommonTarBtnWinSkin2), common
// item_list/drop_list 喂 BossItemSkin 行/
// BossDropItemSkin 掉落格, magic list_item
// 喂 MagicBossItemSkin 行、list0/1/2 喂
// 三组 BossDropItemSkin, personal
// item_list/drop_list/award_list 喂行/
// 掉落/首奖格。多个 List id 同为 "list"
// 或同名组, 按 path 祖先组区分
// (commonGp/magicBossGp/personalGp);
// 非当前组子窗 List 喂空数组 (新开窗
// 皮肤默认, 旧保留上一页签残留不复刻)。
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
    const feed = (list, skinName) =>
      (list ?? []).map((d) => ({ data: d, skinName }));
    if (path.includes("magicBossGp")) {
      if (id === "list_item")
        return feed(data?.magic?.rows,
          "MagicBossItemSkin");
      if (id === "list0")
        return feed(data?.magic?.ascription,
          "BossDropItemSkin");
      if (id === "list1")
        return feed(data?.magic?.brave,
          "BossDropItemSkin");
      if (id === "list2")
        return feed(data?.magic?.partake,
          "BossDropItemSkin");
      return [];
    }
    if (path.includes("personalGp")) {
      if (path.includes("item_list"))
        return feed(data?.personal?.rows,
          "BossItemSkin");
      if (path.includes("award_list"))
        return feed(data?.personal?.awardDrops,
          "BossDropItemSkin");
      if (path.includes("drop_list"))
        return feed(data?.personal?.drops,
          "BossDropItemSkin");
      return [];
    }
    if (path.includes("commonGp")
        && path.includes("item_list"))
      return feed(data?.group === "common"
        ? data.rows : [], "BossItemSkin");
    if (path.includes("commonGp")
        && path.includes("drop_list"))
      return feed(data?.group === "common"
        ? data.drops : [], "BossDropItemSkin");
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
    magicItems: 0, magicDropItems: 0,
    personalItems: 0, awardItems: 0,
    magicMissingConf: data.magic?.missingConf ?? 0,
    magicShowMissing: data.magic?.showMissing ?? 0,
    magicTagetUnknown:
      data.magic?.tagetUnknown ?? 0,
    magicSortUnknown: data.magic?.sortUnknown ?? 0,
    skillDescMissing:
      data.personal?.skillDescMissing ?? 0,
    sliderUnknown: data.personal?.sliderUnknown ?? 0,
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

  // 同名节点 (txt_trans/btn_go 等三组都有)
  // 按祖先组 id 作用域查找
  const scoped = (groupId, id) => list.items.find(
    (i) => i.id === id
      && i.path.includes(groupId)) ?? null;
  const setBar = (bar, value, maximum, label) => {
    if (!bar || value == null) return;
    bar.runtimeData = { ...(bar.runtimeData ?? {}),
      value, maximum, labelText: label };
    const thumb = childOf(bar, "thumb");
    if (thumb && maximum) {
      const pct = Math.max(0, Math.min(1,
        value / maximum));
      thumb.rect = { ...thumb.rect,
        width: bar.rect.width * pct };
      thumb.runtimeData = {
        ...(thumb.runtimeData ?? {}),
        value, maximum, pct };
    }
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
    } else if (d.kind === "magicBossItem") {
      stats.magicItems++;
      r.runtimeData = { ...(r.runtimeData ?? {}),
        serial: d.serial, isSelected: d.isSelected,
        missingConf: d.missingConf,
        hpMaxCount: d.hpMaxCount,
        hpCurrent: d.hpCurrent };
      setVisible(r, true);
      setImage(childOf(r, "bg"), d.bgSource);
      setVisible(childOf(r, "select"),
        d.selectVisible);
      setImage(childOf(r, "icon"), d.iconSource);
      setLabel(childOf(r, "txt_name"), d.monsterName);
      setLabel(childOf(r, "txtNeeds"), d.needsText);
      setVisible(childOf(r, "txt_dead"),
        d.deadVisible);
      const refresh = childOf(r, "txt_refresh");
      setVisible(refresh, d.refreshVisible);
      if (d.refreshText != null)
        setLabel(refresh, d.refreshText,
          { segments: d.refreshSegments,
            raw: d.refreshRaw });
      const taget = childOf(r, "txt_taget");
      if (d.tagetVisible != null)
        setVisible(taget, d.tagetVisible,
          { tagetText: d.tagetText });
      if (d.tagetText != null)
        setLabel(taget, d.tagetText);
      setBar(childOf(r, "hpBar"), d.hpCurrent,
        d.hpMaxCount,
        `${d.hpCurrent}/${d.hpMaxCount}`);
    } else if (d.kind === "bossItem") {
      if (r.path.includes("personalGp"))
        stats.personalItems++;
      else stats.bossItems++;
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
      if (r.path.includes("magicBossGp"))
        stats.magicDropItems++;
      else if (r.path.includes("award_list"))
        stats.awardItems++;
      else stats.dropItems++;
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
  // 宿主赋值 (同名节点按组作用域)
  const hosts = ["dragDropUI", "tabBar",
    "commonGp", "magicBossGp", "personalGp",
    "helpBtn"];
  for (const id of hosts)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const id of ["txt_infos", "txt_trans",
      "txt_trans2", "txt_get", "btn_go", "btn_go2"])
    if (!scoped("commonGp", id))
      stats.hostMissing.push(`commonGp/${id}`);
  if (data.magic)
    for (const id of ["txt_trans", "btn_go",
        "list_item", "list0", "list1", "list2"])
      if (!scoped("magicBossGp", id))
        stats.hostMissing.push(`magicBossGp/${id}`);
  if (data.personal)
    for (const id of ["txt_skill_desc", "txt_infos",
        "txt_trans", "txt_trans2", "btn_go",
        "btn_go2", "red", "slider", "txt_slider"])
      if (!scoped("personalGp", id))
        stats.hostMissing.push(`personalGp/${id}`);
  const drag = byId("dragDropUI");
  if (drag) drag.runtimeData = {
    ...(drag.runtimeData ?? {}), title: data.title };
  const tabBar = byId("tabBar");
  if (tabBar) tabBar.runtimeData = {
    ...(tabBar.runtimeData ?? {}),
    selectedIndex: data.tabIndex,
    curMold: data.curMold };
  setVisible(byId("commonGp"), data.commonVisible);
  setVisible(byId("magicBossGp"), data.magicVisible);
  setVisible(byId("personalGp"),
    data.personalVisible);
  const help = byId("helpBtn");
  if (help) {
    help.rect = { ...help.rect,
      x: data.helpBtn.x, y: data.helpBtn.y };
    help.runtimeData = { ...(help.runtimeData ?? {}),
      ruleId: data.helpBtn.ruleId,
      x: data.helpBtn.x, y: data.helpBtn.y };
  }
  const det = data.detail;
  setLabel(scoped("commonGp", "txt_infos"),
    det.txtInfos);
  setLabel(scoped("commonGp", "txt_trans"),
    det.txtTrans);
  setVisible(scoped("commonGp", "txt_trans"),
    det.txtTransVisible);
  if (det.txtTrans2 != null)
    setLabel(scoped("commonGp", "txt_trans2"),
      det.txtTrans2);
  setVisible(scoped("commonGp", "txt_trans2"),
    det.txtTrans2Visible);
  setVisible(scoped("commonGp", "txt_get"),
    data.txtGetVisible, { unassignedText: true });
  setVisible(scoped("commonGp", "btn_go"),
    det.btnGoVisible);
  setVisible(scoped("commonGp", "btn_go2"),
    det.btnGo2Visible, { flytab: det.flytab ?? null });
  // magic 子窗宿主
  if (data.magic) {
    setLabel(scoped("magicBossGp", "txt_trans"),
      data.magic.txtTrans,
      { selectedSerial: data.magic.selectedSerial });
    setVisible(scoped("magicBossGp", "btn_go"),
      data.magic.btnGoVisible,
      { selectedSerial: data.magic.selectedSerial });
  }
  // personal 子窗宿主
  if (data.personal) {
    const pd = data.personal.detail;
    setLabel(scoped("personalGp", "txt_skill_desc"),
      data.personal.skillDescText,
      { segments: data.personal.skillDescSegments,
        raw: data.personal.skillDescRaw });
    setLabel(scoped("personalGp", "txt_infos"),
      pd.txtInfos);
    setLabel(scoped("personalGp", "txt_trans"),
      pd.txtTrans);
    setVisible(scoped("personalGp", "txt_trans"),
      pd.txtTransVisible);
    if (pd.txtTrans2 != null)
      setLabel(scoped("personalGp", "txt_trans2"),
        pd.txtTrans2);
    setVisible(scoped("personalGp", "txt_trans2"),
      pd.txtTrans2Visible);
    setVisible(scoped("personalGp", "btn_go"),
      pd.btnGoVisible);
    setVisible(scoped("personalGp", "btn_go2"),
      pd.btnGo2Visible, { flytab: pd.flytab ?? null });
    setVisible(scoped("personalGp", "red"),
      pd.redVisible);
    setBar(scoped("personalGp", "slider"),
      data.personal.sliderValue,
      data.personal.sliderMaximum,
      data.personal.sliderLabel);
    const txtSlider = scoped("personalGp",
      "txt_slider");
    if (data.personal.txtSlider != null)
      setLabel(txtSlider, data.personal.txtSlider);
    // visible 旧从不置真 (皮肤默认隐照录)
    setVisible(txtSlider,
      data.personal.txtSliderVisible);
  }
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
