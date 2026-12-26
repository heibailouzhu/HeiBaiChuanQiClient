// MainBottom 运行时列表数据 (2026-12-26, 1:1 界面重写):
// buffList/buffList1/attackList/saviorBuff 的数据来源与项渲染
// 赋值, 核旧 main.min.js:
// - CharRole.updateBuffEff: 按 BuffConf[id].iconshow 分流 --
//   id=244 进 saviorBuff (BuffMgr.isAddSavior 时), iconshow
//   1/2/3/5 进 buffTypeAry (getter 按 iconshow 升序), 4 只进
//   buffType4Ary; 无 iconshow/其它值不进任何列表 (真实表
//   355 行中 209 行无 iconshow, 本就不显示)。项数据即
//   BuffConf 行本身。
// - MainBottomView.updateBuff (网页版): buffList1.dataProvider
//   = buffType4Ary, buffList = buffTypeAry; buffList2/3/4 在
//   皮肤里存在但网页版从不喂数据 (手机版喂 buffList4)。
// - updateSavior: saviorBuff 非空时 buffList.left=70 且
//   saviorBuff 可见并赋 data[0], 否则 left=29 且隐藏。
// - ImageBase.dataChanged (buff 项): image.source="buff_"+icon,
//   typeImg.source=iconshow==2?"buff_zz2":"buff_zz1" 且仅
//   iconshow<2 可见; BuffMgr.buffCDInfo[id] (4/6 与 read2
//   endTime2 写入的到期时刻) 未到期时 rect 可见高 40 起、
//   剩余 <=10s 时高=40*剩余/10000, cdLab=剩余整秒,
//   typeImg 隐藏, iconshow!=4 时 image 灰滤镜。
// - AttackCharItem.dataChanged: lbPlayerName=name,
//   playerLevel=lv, guildLevel=guild, lbJob.source=
//   "m_task_zy"+job, bg.visible=isSelect (selectImg 是
//   hover 态, 数据赋值不碰)。ackArr 由 updateAckList 维护:
//   counterAtk 设置关时清空; 已在表只刷新 time; 新攻击者
//   push {recog,time,name,lv:转生? "X转Y":"LvY",guild,job,
//   isSelect:false}; updateAllAckList: 自己 recog 清空、
//   指定 recog 移除、无参清 20s 未刷新项; attackGroup
//   visible=ackArr 非空。
// 本层纯逻辑: 配置/资源不入仓, 调用方给 buffs (实体 buff
// 列表) + buffConf(id) 查表 + 绘制清单; 缺行/未显示计数
// 显形, 不冒充。
import { resolveSource } from "./exml.mjs";
import { PROP } from "./entity.mjs";
import { formatMiniDateTime } from "./global.mjs";

export const SAVIOR_BUFF_ID = 244;

// buffs: [{id,...}] (实体 buff 列表); buffConf(id)->行|null;
// opts: buffCDInfo {id:到期ms}, now ms, isAddSavior (旧
// BuffMgr 标志, 默认 true)。返回各列表项数据 (含渲染赋值)
// 与计数。项: {id,icon,iconshow,name,imageSource,typeSource,
// typeVisible,cd:{remainMs,lab,rectHeight,gray}|null}
export function mainBottomBuffData(buffs, buffConf, {
  buffCDInfo = {}, now = 0, isAddSavior = true,
} = {}) {
  const out = {
    buffList: [], buffList1: [], savior: null,
    missingConf: [], notShown: 0, saviorDropped: 0,
  };
  const itemOf = (row) => {
    const cdEnd = buffCDInfo[row.id];
    let cd = null;
    if (cdEnd && cdEnd - now > 0) {
      const remainMs = cdEnd - now;
      cd = {
        remainMs,
        lab: String(Math.floor(remainMs / 1000)),
        rectHeight: remainMs <= 10000
          ? Math.min(40, 40 * (remainMs / 10000)) : 40,
        gray: row.iconshow !== 4,
      };
    }
    return {
      id: row.id, icon: row.icon ?? null,
      iconshow: row.iconshow ?? null, name: row.name ?? "",
      imageSource: `buff_${row.icon}`,
      typeSource: row.iconshow === 2 ? "buff_zz2" : "buff_zz1",
      typeVisible: row.iconshow < 2 && !cd,
      cd,
    };
  };
  for (const b of buffs ?? []) {
    const row = buffConf?.(b.id) ?? null;
    if (!row) { out.missingConf.push(b.id); continue; }
    if (row.id === SAVIOR_BUFF_ID) {
      if (isAddSavior && !out.savior) out.savior = itemOf(row);
      else out.saviorDropped++;
      continue;
    }
    if (row.iconshow === 4) out.buffList1.push(itemOf(row));
    else if ([1, 2, 3, 5].includes(row.iconshow)) {
      out.buffList.push(itemOf(row));
    } else out.notShown++;
  }
  out.buffList.sort((a, b) => a.iconshow - b.iconshow);
  return out;
}

// 攻击者列表 (旧 ackArr) 纯状态: counterAtk 关时一切更新
// 清空; now 由调用方给 (旧 egret.getTimer)。
export class AckList {
  constructor() { this.arr = []; }
  get visible() { return this.arr.length > 0; }
  // attacker: {recog,name,lv,guild,job,isMy} | null
  update(attacker, { counterAtk = true, now = 0 } = {}) {
    if (!counterAtk) { this.arr.length = 0; return; }
    if (!attacker || attacker.isMy) return;
    const hit = this.arr.find((a) => a.recog === attacker.recog);
    if (hit) { hit.time = now; return; }
    this.arr.push({
      recog: attacker.recog, time: now, name: attacker.name ?? "",
      lv: attacker.lv ?? "", guild: attacker.guild ?? "",
      job: attacker.job ?? 0, isSelect: false,
    });
  }
  // recog: 自己 recog 清空 / 指定移除 / null 清 20s 过期
  prune(recog, selfRecog, { counterAtk = true, now = 0 } = {}) {
    if (!counterAtk || recog === selfRecog) {
      this.arr.length = 0; return;
    }
    this.arr = recog != null
      ? this.arr.filter((a) => a.recog !== recog)
      : this.arr.filter((a) => now - a.time <= 20000);
  }
  select(recog) {
    for (const a of this.arr) a.isSelect = a.recog === recog;
  }
  items() {
    return this.arr.map((a) => ({
      ...a, jobSource: `m_task_zy${a.job}`, bgVisible: a.isSelect,
    }));
  }
}

// 给 buildDrawList 的 listItemsFor: 按列表 id 返回项数据
// (buffList/buffList1/attackList; 其余列表无数据 null 不展开,
// 同旧网页版不喂 buffList2/3/4)。
export function mainBottomListItemsFor({ buffData, ackItems }) {
  const byId = {
    buffList: buffData?.buffList ?? [],
    buffList1: buffData?.buffList1 ?? [],
    attackList: ackItems ?? [],
  };
  return (info) => (info.id in byId
    ? byId[info.id].map((data) => ({ data })) : null);
}

const resolveOrMark = (resIndex, source) => {
  if (!resIndex) {
    return { source, resolved: null, missing: null, sourceEmpty: false };
  }
  const resolved = resolveSource(resIndex, source);
  return { source, resolved, missing: !resolved, sourceEmpty: false };
};

// 把项数据赋值到绘制清单的展开项子树 (原地改 image/label/
// visible/rect 并加 runtimeData 标注), 返回统计。项子树靠
// 路径 List#<id>/item[i]@<皮肤>/...<tag>#<子id> 定位, 数据
// 取 ItemRenderer 项的 data。saviorBuff 是皮肤内单个
// ImageBase 引用 (未展开时只有宿主项): 有 savior 数据时
// 宿主可见并标注, 无则隐藏 (旧 updateSavior); buffList
// 的 left 70/29 偏移在此按差值平移整棵 buffList 子树
// (皮肤 x=89 为设计值, 运行时 left 锚定覆盖 x -- 清单
// 矩形已按 x 算, 平移量 = (savior?70:29)-29=41)。
export function applyMainBottomListData(list, {
  buffData, ackItems, resIndex = null,
} = {}) {
  const stats = {
    buffItems: 0, attackItems: 0, sourceHit: 0, sourceMissing: 0,
    saviorVisible: false, attackGroupVisible: (ackItems?.length ?? 0) > 0,
    hostMissing: [],
  };
  const setImage = (item, source, visible) => {
    item.image = resolveOrMark(resIndex, source);
    item.runtimeData = { source };
    if (item.image.resolved) stats.sourceHit++;
    else if (item.image.missing) stats.sourceMissing++;
    if (visible !== undefined) {
      item.visible = visible;
      item.effectiveVisible = item.effectiveVisible && visible;
    }
  };
  const setLabel = (item, text) => {
    if (item.label) item.label = { ...item.label, text };
    item.runtimeData = { text };
  };
  const setVisible = (item, visible) => {
    item.visible = visible;
    item.effectiveVisible = item.effectiveVisible && visible;
    item.runtimeData = { visible };
  };

  // ItemRenderer 项 -> 数据 (路径含所属 List id)
  const renderers = list.items.filter((i) => i.tag === "ItemRenderer");
  for (const r of renderers) {
    const m = r.path.match(/List#(buffList1?|attackList)\/item\[\d+\]$/);
    if (!m || !r.data) continue;
    const d = r.data;
    const child = (id) => list.items.find(
      (i) => i.id === id && i.path.startsWith(`${r.path}@`)) ?? null;
    if (m[1] === "attackList") {
      stats.attackItems++;
      const name = child("lbPlayerName");
      const lv = child("playerLevel");
      const guild = child("guildLevel");
      const job = child("lbJob");
      const bg = child("bg");
      if (name) setLabel(name, d.name ?? "");
      if (lv) setLabel(lv, String(d.lv ?? ""));
      if (guild) setLabel(guild, d.guild ?? "");
      if (job) setImage(job, d.jobSource ?? `m_task_zy${d.job}`);
      if (bg) setVisible(bg, !!d.bgVisible);
    } else {
      stats.buffItems++;
      const image = child("image");
      const typeImg = child("typeImg");
      const cdLab = child("cdLab");
      const rect = child("rect");
      if (image) {
        setImage(image, d.imageSource);
        if (d.cd?.gray) image.runtimeData.gray = true;
      }
      if (typeImg) setImage(typeImg, d.typeSource, d.typeVisible);
      if (cdLab) setLabel(cdLab, d.cd ? d.cd.lab : "");
      if (rect) {
        setVisible(rect, !!d.cd);
        if (d.cd) { // bottom=0 锚定: 高变小则顶边下移
          rect.rect = { ...rect.rect,
            y: rect.rect.y + (rect.rect.height - d.cd.rectHeight),
            height: d.cd.rectHeight };
        }
      }
    }
  }

  // saviorBuff 宿主 + buffList 平移 (旧 updateSavior)
  const saviorHost = list.items.find((i) => i.id === "saviorBuff");
  if (!saviorHost) stats.hostMissing.push("saviorBuff");
  else if (buffData?.savior) {
    stats.saviorVisible = true;
    saviorHost.visible = true;
    saviorHost.effectiveVisible = true;
    saviorHost.runtimeData = { savior: buffData.savior.id };
    // 展开子树内 image/typeImg 同 ImageBase.dataChanged 赋值
    const d = buffData.savior;
    const image = list.items.find((i) => i.id === "image"
      && i.path.startsWith(`${saviorHost.path}@`));
    const typeImg = list.items.find((i) => i.id === "typeImg"
      && i.path.startsWith(`${saviorHost.path}@`));
    if (image) { setImage(image, d.imageSource); image.effectiveVisible = true; }
    if (typeImg) {
      setImage(typeImg, d.typeSource, d.typeVisible);
      typeImg.effectiveVisible = d.typeVisible;
    }
    const cdLab = list.items.find((i) => i.id === "cdLab"
      && i.path.startsWith(`${saviorHost.path}@`));
    const rect = list.items.find((i) => i.id === "rect"
      && i.path.startsWith(`${saviorHost.path}@`));
    if (cdLab) { setLabel(cdLab, d.cd ? d.cd.lab : ""); cdLab.effectiveVisible = true; }
    if (rect) { setVisible(rect, !!d.cd); rect.effectiveVisible = !!d.cd; }
    const buffList = list.items.find(
      (i) => i.tag === "List" && i.id === "buffList");
    if (buffList) {
      for (const i of list.items) {
        if (i.path === buffList.path
            || i.path.startsWith(`${buffList.path}/`)) {
          i.rect = { ...i.rect, x: i.rect.x + 41 };
        }
      }
    }
  } else {
    saviorHost.visible = false;
    saviorHost.effectiveVisible = false;
  }

  // attackGroup visible=ackArr 非空 (皮肤默认可见, 运行时改)
  const group = list.items.find((i) => i.id === "attackGroup");
  if (!group) stats.hostMissing.push("attackGroup");
  else if (!stats.attackGroupVisible) {
    for (const i of list.items) {
      if (i.path === group.path || i.path.startsWith(`${group.path}/`)) {
        i.effectiveVisible = false;
      }
    }
    group.visible = false;
  }
  return stats;
}

// ---- live/replay 实体状态 -> 列表数据 (覆盖层重建用) ----
// buff CD 到期时刻 (本地计时 ms, 同旧 egret.getTimer 口径):
// - read2 endTime2 (4/1、4/4): 旧 CharStatus.read2 --
//   endTime2>0 时转 formatMiniDateTime, 大于 serverTime
//   才写 buffCDInfo[id]=end-serverTime+getTimer。
// - 4/6: 旧 BuffMgr.post_4_6 写 buffCDInfo[id]=
//   1000*cdSec+getTimer (见 MainBottomLiveState.noteEvent)。
// serverTimeMs 未知 (26/8 未到) 时 endTime2 不写, 不猜。
export function buffCDInfoFromBuffs(buffs, {
  now = 0, serverTimeMs = null,
} = {}) {
  const out = {};
  if (serverTimeMs == null) return out;
  for (const b of buffs ?? []) {
    if (!(b.endTime2 > 0)) continue;
    const end = formatMiniDateTime(b.endTime2);
    if (end > serverTimeMs) out[b.id] = end - serverTimeMs + now;
  }
  return out;
}

// 旧 updateAckList 的攻击者条目: 实体须存在且非自己;
// lv=转生? "X转Y" : "LvY" (MzYki=AP_ACTOR_CIRCLE,
// mBjV=AP_LEVEL), guild=getGuildName, job=AP_JOB。
export function attackerFromEntity(entity, selfRecog) {
  if (!entity) return null;
  if (selfRecog != null
      && String(entity.recog) === String(selfRecog)) return null;
  const circle = entity.props?.get(PROP.AP_ACTOR_CIRCLE) ?? 0;
  const level = entity.props?.get(PROP.AP_LEVEL) ?? 0;
  return {
    recog: entity.recog,
    name: entity.name ?? "",
    lv: circle ? `${circle}转${level}` : `Lv${level}`,
    guild: entity.guildName ?? "",
    job: entity.props?.get(PROP.AP_JOB) ?? 0,
  };
}

// 覆盖层 live 状态: AckList + 4/6 CD 表, 事件折叠核旧
// MainBottomView 订阅 -- post_g_5_6 (skill-notice msg6,
// recog=攻击者) 进 ackArr; post_g_0_5 消失 / post_g_0_35
// 死亡 / ClearAllAckList 走 updateAllAckList (自己 recog
// 清空、指定移除); 10s 定时器无参清 20s 过期 (prune)。
// counterAtk 设置关时一切更新清空 (旧两函数 else 分支)。
export class MainBottomLiveState {
  constructor() {
    this.ack = new AckList();
    this.cdInfo = {}; // 4/6 写入的到期时刻 (本地 ms)
  }
  noteEvent(ev, { store = null, now = 0, counterAtk = true } = {}) {
    if (!ev) return;
    if (ev.type === "buff-cd") {
      this.cdInfo[ev.buffId] = 1000 * ev.cdSec + now;
      return;
    }
    if (ev.type === "skill-notice" && ev.msg === 6) {
      this.ack.update(
        attackerFromEntity(store?.get(ev.recog), store?.selfRecog),
        { counterAtk, now });
    } else if (ev.type === "remove" || ev.type === "death") {
      this.ack.prune(ev.recog, store?.selfRecog,
        { counterAtk, now });
    }
  }
  prune({ now = 0, counterAtk = true } = {}) {
    this.ack.prune(null, null, { counterAtk, now });
  }
  // 当前列表数据 + 重建签名 (buff id/CD 整秒/ack 条目变化
  // 才重建覆盖层; CD 标签逐秒变, 签名含剩余整秒)。
  listData({ store = null, buffConf = null, now = 0,
             serverTimeMs = null } = {}) {
    const buffs = store?.self?.buffs ?? [];
    const cdInfo = {
      ...buffCDInfoFromBuffs(buffs, { now, serverTimeMs }),
      ...this.cdInfo,
    };
    const buffData = mainBottomBuffData(buffs, buffConf,
      { buffCDInfo: cdInfo, now });
    const ackItems = this.ack.items();
    const sigOf = (items) => items.map((i) =>
      `${i.id}:${i.cd ? Math.floor(i.cd.remainMs / 1000) : "-"}`);
    const signature = JSON.stringify({
      b: sigOf(buffData.buffList), b1: sigOf(buffData.buffList1),
      s: buffData.savior ? sigOf([buffData.savior]) : null,
      a: ackItems.map((a) => `${a.recog}:${a.isSelect ? 1 : 0}`),
    });
    return { buffData, ackItems, signature };
  }
}
