// 称号消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min app.TitleMgr (sys54, 注册 8 条) + TitleView/
//   TitleView2/TitleItemView/TitleData(2)/PropertySet。
// 双轨同构: 普通称号走 TitleConfig (54/1 列表/2 新增/3 删除/
//   4 期限更新; 发送 54/1 拉列表/54/2 佩戴), 自定义称号走
//   CustomisedTitleConfig (54/5-8; 发送 54/3 拉列表/54/4 佩戴)。
// 条目: titleId:i16, timer:u32 (剩余秒; TitleItemView 用
//   getFormatBySecond(timer) 显示有效期, 配置 titleTime=0 为
//   永久)。佩戴状态不在 sys54 里, 在自己属性: 普通
//   AP_ACTOR_HEAD_TITLE(88)/自定义 PROP_ACTOR_CURCUSTOMTITLE(68)
//   (PropertySet.getTITLE/getCurCustomTitle), 佩戴发 titleId,
//   卸下发 0 (TitleView.onRevealItem)。
// 真实字节: 零区 fixture 含 54/2 两条 (进图洪峰服务端主动
//   下发 titleId 14/23 timer=0, 配置核为第一战神/物攻三甲,
//   titleTime=0 永久), 本层回放恰好读完; 其余消息合成包
//   验证, 真实字节待楼主批准零区实测核对。
// 安全: 旧称号代码无第三方上报/跳转, 本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 列表 (54/1,54/5) count:i32; 条目先读完再过滤: 配置表
//   无此 id 直接丢弃, displayType 非 0 且 ubnV.ihUJ 时也丢弃
//   (ihUJ 语义未定性, 疑跨服标记: 同标记在跨服入口做
//   KFBanViewConfig 禁开判定)。本层配置查询经 setConfProviders
//   注入: 注入后复刻过滤并透出 dropped; 未注入 (配置包未到)
//   时全保留并标 unfiltered, 不冒充已过滤。
// - 新增 (54/2,54/6) 不查配置不去重, 直接 push 后按 titleId
//   升序 sort (比较器等值返回 undefined, 复刻升序语义)。
// - 删除 (54/3,54/7) 正向遍历 splice 不回退下标: 相邻重复
//   条目只删隔一个, 复刻并透出 removed 数。
// - 期限更新 (54/4,54/8) 更新所有同 id 条目, 无匹配静默。
// - 列表整表替换 (先清数组再填), 与新增 push 不同。

export const TITLE_TRACKS = ["title", "custom"];
// msg -> {track, kind}
const MSG_MAP = {
  1: ["title", "list"], 2: ["title", "added"],
  3: ["title", "removed"], 4: ["title", "timer"],
  5: ["custom", "list"], 6: ["custom", "added"],
  7: ["custom", "removed"], 8: ["custom", "timer"],
};

const sortById = (list) =>
  list.sort((a, b) => a.titleId < b.titleId ? -1
    : a.titleId > b.titleId ? 1 : undefined);

// 剩余秒 -> 有效期文案 (配置 titleTime=0 永久同旧
// TitleItemView; 其余按 timer 剩余秒格式化, 旧
// DateUtils.TIME_FORMAT_5 具体格式未核, 本层自有格式标注)。
export function titleValidityText(entry, conf = null) {
  if (conf && conf.titleTime === 0) return "永久";
  const sec = entry?.timer ?? 0;
  if (sec <= 0) return conf ? "已到期" : "永久或已到期";
  const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600);
  const m = Math.floor(sec % 3600 / 60), s = sec % 60;
  if (d) return `剩余${d}天${h}小时`;
  if (h) return `剩余${h}小时${m}分`;
  if (m) return `剩余${m}分${s}秒`;
  return `剩余${s}秒`;
}

// 称号状态: 双轨数组 (旧 _titleDataArr/_titleDataArr2)。
export class TitleStore {
  constructor() {
    this.title = [];        // 旧 _titleDataArr
    this.custom = [];       // 旧 _titleDataArr2
    this.loaded = { title: false, custom: false };
    this._confFor = null;   // (track, id) -> 配置行|null
    this._hideDisplayType = false; // 旧 ubnV.ihUJ
  }
  // 注入配置查询后列表过滤才生效 (见文件头)。
  setConfProviders({ confFor = null, hideDisplayType = false } = {}) {
    this._confFor = confFor;
    this._hideDisplayType = !!hideDisplayType;
  }
  list(track) { return this[track]; }
  getById(track, id) {
    return this[track].find((e) => e.titleId === id) ?? null;
  }
  clear() {
    this.title = [];
    this.custom = [];
    this.loaded = { title: false, custom: false };
  }
  // 派发 sys54; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 54) return null;
    const mapped = MSG_MAP[msg];
    if (!mapped) return null;
    const [track, kind] = mapped;
    if (kind === "list") {
      const count = r.i32(), kept = [], dropped = [];
      for (let i = 0; i < count; i++) {
        const entry = { titleId: r.i16(), timer: r.u32() };
        if (this._confFor) {
          const conf = this._confFor(track, entry.titleId);
          if (!conf) {
            dropped.push({ ...entry, reason: "no-config" });
            continue;
          }
          if (conf.displayType && this._hideDisplayType) {
            dropped.push({ ...entry, reason: "display-type" });
            continue;
          }
        }
        kept.push(entry);
      }
      this[track] = sortById(kept);
      this.loaded[track] = true;
      return { type: "title-list", track, count,
               titles: this[track], dropped,
               unfiltered: !this._confFor };
    }
    if (kind === "added") {
      const entry = { titleId: r.i16(), timer: r.u32() };
      this[track].push(entry);
      sortById(this[track]);
      this.loaded[track] = true;
      return { type: "title-added", track, entry,
               total: this[track].length };
    }
    if (kind === "removed") {
      const titleId = r.i16();
      let removed = 0;
      // 旧正向 splice 不回退: 相邻重复只删隔一个 (复刻)
      for (let i = 0; i < this[track].length; i++) {
        if (this[track][i].titleId === titleId) {
          this[track].splice(i, 1);
          removed++;
        }
      }
      sortById(this[track]);
      return { type: "title-removed", track, titleId, removed,
               total: this[track].length };
    }
    // timer
    const titleId = r.i16(), timer = r.u32();
    let updated = 0;
    for (const e of this[track]) {
      if (e.titleId === titleId) { e.timer = timer; updated++; }
    }
    return { type: "title-timer", track, titleId, timer, updated };
  }
}
