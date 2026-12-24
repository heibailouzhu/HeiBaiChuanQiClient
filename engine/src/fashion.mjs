// 时装消息解码与状态折叠 (离线, 不连服务器)
// 证据: main.min 时装 Mgr (混淆名 app.rTRv, sysId=Fashion=51,
//   注册 4 条 post_51_1..4 / 发送 send_51_1..4) + FashionData
//   {id,state,lv,red} + FashionNewView/FashionView (两份近同构
//   视图, 打开 init 发 send_51_1, 按钮激活/佩戴切换/升级) +
//   FashionNewItemRender/FashionAtrrView。配置三表:
//   FashionattributeConfig[type][id] 行 {type,tabImg,id,con,
//   name,Routeid?,display,wear,consume[{type,id,count}],itemId};
//   FashionupgradeConfig[id][lv] 行 {id,lv,consume?,attribute
//   [{type,value}]}; FashionsetConfig {cover:[[type..]..],
//   openlv,serveropenday}。本地真实 config 核: attribute
//   3 类共 17 行 (type1:7/type2:2/type3:8), upgrade 17 个 id
//   (lv 0-10 或 0-20 连续), cover=[[1,3],[2,3],[1,2,3]],
//   openlv=25/serveropenday=1 (配置本体不入仓)。
// 消息布局 (readByte 有符号 i8 / readInt i32, 同邮件先例):
// - 51/1 列表: count:i8, 条目 {id:i32, state:i8, lv:i32}[count],
//   整表替换 _fashionDic (先清再填, 同 id 后写覆盖)。
// - 51/2 佩戴回包: id:i32, state:i8, coverIdx:i8。state==1 时
//   先把已拥有中配置 type 属于 cover[coverIdx-1] 的全部
//   state 置 0 (含自身随后置 1), 再置本条 state=1; state!=1
//   只置本条 state=0 (不看 coverIdx)。发送 send_51_2(id,
//   state?0:1) 切换。
// - 51/3 激活回包: result:i8; result==0 才继续读 id:i32,
//   state:i8, coverIdx:i8, state==1 时同 51/2 清覆盖类,
//   新条目 lv 硬编码 1 (包内无 lv); result 1/2 旧客户端弹
//   language_Tips99/Tips89 (文案表未核, 只透出 result)。
//   发送 send_51_3(id)。
// - 51/4 升级回包: result:i8; result==0 才读 id:i32, lv:i32
//   并更新已拥有条目 lv; result 1/2/3 弹 Tips99/97/98。
//   发送 send_51_4(id)。
// - 51/1 发送 send_51_1 空载荷 (进图初始化与打开面板都发)。
// 真实字节: 零区两份 fixture 均无 sys51 帧, 本层合成包
//   验证, 真实字节待楼主批准零区实测核对。
// 安全: 旧时装 Mgr/两视图代码无第三方上报/跳转 (http/URL/
//   navigate/report 均 0 命中), 本层只发游戏包。
//
// 未定性/旧客户端怪癖 (原样复刻或透出, 不编造):
// - 51/1 count 为 i8: >127 件时 count 变负, 循环不执行但
//   表已清空 (复刻: 清表后空表, 事件透出原始 count)。
// - 51/3 激活已拥有 id: 旧代码 `dic[id] || (d=新条目)` 后
//   无条件 `dic[id]=d`, 已存在时 d 为 undefined, 条目被
//   覆盖成 undefined (复刻: Map 存 undefined, list/getById
//   过滤, 事件透出 overwrittenExisting)。
// - 51/2 对未拥有/已被覆盖为 undefined 的 id 置 state, 旧
//   代码直接抛 TypeError; 本层不崩会话, 透出 unknown:true
//   且不建条目 (与旧行为的偏离, 标注)。
// - cover 清除依赖配置 (typeFor + cover 经 setConfProviders
//   注入, 同称号先例): 未注入时不清除并透出
//   coverApplied:false, 不冒充已清除; coverIdx 越界旧代码
//   读 undefined.length 抛错, 本层透出 coverInvalid:true
//   并跳过清除 (偏离标注)。配置无此 id 的已拥有条目旧代码
//   跳过清除, 复刻。
// - state 只认 ==1 为佩戴中, 其余值原样保留 (51/2 回包
//   state!=1 时旧代码写死 0, 复刻; 51/1/51/3 的 state
//   原样存)。
// - lv 语义: 激活置 1, 升级回包给新 lv; upgrade 配置含
//   lv0 行, 旧红点查 [lv+1] 行 consume, 满级判定用
//   Object.keys(...).length-1 (假设 lv 从 0 连续, 真实
//   配置确为连续)。

export const FASHION_RESULT_TIPS = {
  activate: { 1: "language_Tips99", 2: "language_Tips89" },
  upgrade: { 1: "language_Tips99", 2: "language_Tips97",
             3: "language_Tips98" },
};

// 时装状态: id -> {id,state,lv} (旧 _fashionDic, 值可为
// undefined 见文件头怪癖)。
export class FashionStore {
  constructor() {
    this.dic = new Map();
    this.loaded = false;
    this._typeFor = null; // (id) -> 配置 type|null
    this._cover = null;   // FashionsetConfig.cover
  }
  // 注入配置查询后 cover 清除才生效 (见文件头)。
  setConfProviders({ typeFor = null, cover = null } = {}) {
    this._typeFor = typeFor;
    this._cover = cover;
  }
  // 已拥有条目 (过滤 undefined 怪癖值), id 升序 (旧 JS 对象
  // 整数键迭代即升序)。
  list() {
    return [...this.dic.values()]
      .filter((e) => e != null)
      .sort((a, b) => a.id - b.id);
  }
  getById(id) { return this.dic.get(id) ?? null; }
  get size() { return this.list().length; }
  worn() { return this.list().filter((e) => e.state === 1); }
  clear() {
    this.dic = new Map();
    this.loaded = false;
  }
  // 旧 cover 清除: 已拥有中配置 type 在 cover[coverIdx-1]
  // 内的 state 置 0。返回 {applied, invalid, cleared:[id]}。
  _applyCover(coverIdx) {
    if (!this._typeFor || !this._cover)
      return { applied: false, invalid: false, cleared: [] };
    const types = this._cover[coverIdx - 1];
    if (!Array.isArray(types))
      return { applied: false, invalid: true, cleared: [] };
    const cleared = [];
    for (const e of this.dic.values()) {
      if (e == null) continue;
      const type = this._typeFor(e.id);
      if (type != null && types.includes(type) && e.state !== 0) {
        e.state = 0;
        cleared.push(e.id);
      }
    }
    return { applied: true, invalid: false, cleared };
  }
  // 派发 sys51; 未知 msg 返回 null。
  apply(sys, msg, r) {
    if (sys !== 51) return null;
    if (msg === 1) {
      const count = r.i8();
      this.dic = new Map(); // 旧先清表 (count 负数也清)
      let duplicates = 0;
      for (let i = 0; i < count; i++) {
        const entry = { id: r.i32(), state: r.i8(), lv: r.i32() };
        if (this.dic.has(entry.id)) duplicates++;
        this.dic.set(entry.id, entry);
      }
      this.loaded = true;
      return { type: "fashion-list", count, duplicates,
               fashions: this.list(), total: this.size };
    }
    if (msg === 2) {
      const id = r.i32(), state = r.i8(), coverIdx = r.i8();
      const entry = this.dic.get(id) ?? null;
      let cover = { applied: false, invalid: false, cleared: [] };
      if (state === 1) cover = this._applyCover(coverIdx);
      if (entry) entry.state = state === 1 ? 1 : 0;
      return { type: "fashion-wear", id, state, coverIdx,
               worn: state === 1, unknown: !entry,
               coverApplied: cover.applied,
               coverInvalid: cover.invalid,
               cleared: cover.cleared };
    }
    if (msg === 3) {
      const result = r.i8();
      if (result !== 0)
        return { type: "fashion-activate", result, ok: false,
                 tip: FASHION_RESULT_TIPS.activate[result] ?? null };
      const id = r.i32(), state = r.i8(), coverIdx = r.i8();
      let cover = { applied: false, invalid: false, cleared: [] };
      if (state === 1) cover = this._applyCover(coverIdx);
      const existed = !!this.dic.get(id);
      // 旧怪癖: 已存在时 d 为 undefined 并覆盖 (复刻)
      this.dic.set(id, existed ? undefined : { id, state, lv: 1 });
      this.loaded = true;
      return { type: "fashion-activate", result, ok: true,
               id, state, coverIdx, lv: existed ? null : 1,
               overwrittenExisting: existed,
               coverApplied: cover.applied,
               coverInvalid: cover.invalid,
               cleared: cover.cleared,
               total: this.size };
    }
    if (msg === 4) {
      const result = r.i8();
      if (result !== 0)
        return { type: "fashion-upgrade", result, ok: false,
                 tip: FASHION_RESULT_TIPS.upgrade[result] ?? null };
      const id = r.i32(), lv = r.i32();
      const entry = this.dic.get(id) ?? null;
      if (entry) entry.lv = lv;
      return { type: "fashion-upgrade", result, ok: true,
               id, lv, updated: !!entry };
    }
    return null;
  }
}
