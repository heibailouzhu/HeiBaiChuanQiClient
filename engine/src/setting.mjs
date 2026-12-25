// 设置 (Setting) 消息解码与状态
// 折叠 (离线, 不连服务器)
// 证据: 旧客户端 app.XwoNAr
//   (sysId=Setting=17, 注册
//   post_17_1,2,3,4,5,7,11,12;
//   发送 send_17_1..7,11,12,13)
//   + app.BRMgl 分组枚举
//   (Basics=1,Items=2,Drugs=3,
//   Protection=4,AI=5,System=6,
//   Recycle=7) + app.Kdae 各组
//   key 枚举 + app.KeyUiData
//   (type:i8,pos:i32,id:i32)
//   + app.MathUtils 位运算
//   (getValueAtBit(v,k)=
//   v>>(k-1)&1; getValueBitByArr
//   (arr,e)=Boolean(arr[e>>5]>>>
//   (e&31)&1); getValueSAtBit
//   (arr,e,cb1,cb2): e-=1 后
//   (1&e && e>1) ? cb2(bit)
//   : cb1(bit), 返回 bit)
//   + 调用方 NWRFmB 进图初始化
//   isMobile(iFbP)?send_17_11()
//   :send_17_1(); BagView/
//   MainBottomView/
//   ShortcutKeySetView 快捷键
//   send_17_2(pos,type,id,
//   oldPos)/send_17_3(pos) 清除,
//   手机版 PhoneMainView
//   send_17_12 同参/send_17_13
//   (pos) 清除; SetUp* 视图
//   send_17_4(group,key:i16,
//   value:i8) 开关/send_17_5
//   (group,key,value:i32) 数值;
//   SetUpView.onReset
//   send_17_6(tabIndex+1) 恢复
//   本页默认 (页签序 基础/系统/
//   物品/药品/保护/挂机/回收,
//   与 BRMgl 分组号不一致,
//   回收页重置按钮隐藏, 无
//   下行 handler 6); SetUpItem
//   .isSelected send_17_7(kind,
//   value) 全选/全不选 (kind0=
//   拾取 isSelected1, kind1=
//   标记 isSelected2)。
// 配置: ItemSettingConfig /
//   RecyclingSettingConfig /
//   StdItems 经 config_tables
//   注入。本地真实 config 核
//   (只读, 本体不入仓): 242 表,
//   ItemSettingConfig 724 行
//   idx1-724 (idx3 亦在, type
//   分布 1:231/3:196/4:158/
//   2:90/5:14/135:14/127:9/
//   6:8/9999:4, openday 358
//   行有, idx1=itemid65534/
//   idx2=65533 哨兵),
//   RecyclingSettingConfig
//   4 组共 60 行 optionid1-61
//   (缺 21)。
// 消息布局 (逐 handler 核):
// - 17/1 与 17/11 快捷键全量:
//   count:i32 + count×
//   KeyUiData; 17/1 先清
//   keyInfo, 17/11 直接调
//   post_17_1 (也清)。keyInfo
//   以 pos 为键, 同 pos 后到
//   覆盖。
// - 17/2 快捷键合并 (桌面):
//   !iFbP 才读 count+
//   KeyUiData 并合并; 新技能
//   落空位 (旧格 id=0/type=0
//   且新 type=1) 且未学该技能
//   时旧播技能推送动画
//   (PLAY_EFF_JIJN_END +
//   post_skillPushImage), 本层
//   只透出 skillPush 候选不
//   复刻动画。手机版整包不读
//   (remaining 原样透出)。
// - 17/12 同 17/2 反之仅手机
//   版读合并; 旧空位条件表达
//   式求值后丢弃 (逗号表达式),
//   无技能推送, 照实标注。
// - 17/5 下行快捷键合并:
//   count+KeyUiData, 无平台门
//   (与上行 17/5 数值设置同号
//   不同布局)。
// - 17/3 全量设置: 先清
//   setUpInfo, 顺序 getBasic
//   (i32 位图 13 key: 1显示
//   人物/2显示怪物/3 Bit3/
//   4 Network/5 Recommend/
//   6 Chase/8 Skill1/9 Skill2/
//   10 Skill3/11 autoRecycle/
//   7 autoTask/12 counterAtk/
//   13 shieldPet) -> getSystem
//   (i16 位图 11 key: 1 Sound/
//   2 BgSound/3 HighQuality/
//   4 LowQuality/5 SwimShow/
//   6 scale1/7 scale2/8 scale3/
//   9 closeEff/12 closeMap/
//   11 Rocker; 副作用只透出
//   派生值: frameRate=High?
//   60:Low?30:Swim?10:60,
//   scale 初值手机1.25/桌面1
//   后 scale1->1/scale2->1.25/
//   scale3->1.5 顺序覆盖,
//   rocker 视图名, 音效开关;
//   低转生 (<2) 自动改 scale
//   分支见下) -> getDrugs
//   (i16 位图 bit1-7 映射
//   key100 Per/101 Blood/102
//   COM_Red/103 COM_BLUE/104
//   MOMENT_RED/105 MOMENT_
//   BLUE/106 Select_LiaoShang
//   Yao, Per/Blood 皆 0 时
//   Per 置1; 随后 5×i8 Red1/
//   Blue2/WinkRed3/WinkBlue4/
//   LiaoShangYao21, 10×i32
//   HP5/HP_TIME6/MP7/MP_TIME8/
//   MOMENT_HP9/MOMENT_HP_
//   TIME10/MOMENT_MP11/
//   MOMENT_MP_TIME12/
//   LiaoShangYaoHp22/
//   LiaoShangYaoTime23, 其中
//   各 TIME 小于 300 钳到
//   300) -> getProtection
//   (4×i32 Hp1Val13/Hp1Item14/
//   Hp2Val15/Hp2Item16 + i16
//   位图 bit1=Hp1State1/
//   bit2=Hp2State2) -> getAi
//   (i16 位图 bit1-14 同 key
//   1-14 + 4×i8 skillID17/pet
//   18/hpLess19/hpLessSkill
//   20) -> getRecycle (4×i32
//   位数组, 按 Recycling
//   SettingConfig 每行
//   optionid-1 取位存布尔;
//   配置缺失旧 for-in 空转
//   存空对象, 照实) ->
//   getItems (count:i8 +
//   count×i32 位数组; bit1=
//   All_Pick key1, bit2=
//   All_Mark key2; 配置每行
//   idx 对应位 2*(idx-1)+3=
//   isSelected1, +4=
//   isSelected2, pos 数组与
//   setUpInfo 双键同对象;
//   Pick key1000/Mark key1001
//   汇总 d/m 经 getValueSAtBit
//   回调: 奇数位 (sel1) 走
//   cb1 置 d, 偶数位 (sel2,
//   e-1 为奇且>1) 走 cb2 置 m,
//   任一为 0 汇总即 0, 照原文
//   复刻; itemName 走
//   StdItems, 哨兵 65533/65534/
//   65535 为货币名语言键
//   (CURRENCY_NAME_18/_1/_2)
//   只透出键名不编造文案;
//   配置缺失时旧整组不写
//   setUpInfo 且 itemList 不
//   更新, 照实) -> initSeting
//   (updateMonsterName +
//   音效/背景音开关, 只透出
//   派生值不真改渲染/音频)。
// - 17/4 单组重读: group:i8
//   后按组 delete 该组再重读
//   (Basics/System/Drugs/
//   Protection/AI/Items 有
//   分支; Recycle=7 无分支
//   不读余下, 未知组同, 怪癖
//   标注, remaining 透出)。
// - 17/7: 空 handler, 只透出
//   (语义未命名不编造)。
// 发送怪癖: send_17_5 只写
//   writeByte(key)+writeInt
//   (value), group 参数被
//   丢弃不发 (数值 key 跨组
//   本就不重叠: 药品1-12/21-
//   23, 保护13-16, AI17-20);
//   codec 编码与旧字节一致。
//   send_17_4 的 key 口径各组
//   不同: 基础/系统/AI/保护
//   用 Kdae key, 药品用位号
//   1-7 (本地 key100-106),
//   物品用位 pos (All 1/2,
//   每行 pos[0]/pos[1]), 回收
//   用 optionid (本地键
//   optionid-1)。本地乐观
//   更新 applyLocalSwitch 按
//   此映射 ywzle (组不存在旧
//   ywzle 空转, 照实)。
// getSystem 低转生自动改
//   scale: 转生<2 且桌面
//   scale1 未置位 (或手机
//   scale2 未置位) 时旧本地
//   ywzle 三 scale 键并连发
//   3×send_17_4。本层须注入
//   转生/isMobile 上下文才
//   判定: 有上下文且需改时
//   本地先写并透出
//   autoScaleFix=[{group,key,
//   value}×3] 由会话层补发
//   (仿 achievement
//   autoRequestRedDot 先例);
//   缺转生上下文不改不发,
//   autoScaleFix=null 标注
//   未知; 无需改为空数组。
// 配置异步到达恢复: 切片
//   配置包异步加载, 17/3 可能
//   先于配置到达; 本层保留
//   最近 Items/Recycle 位数组,
//   setConfProviders 注入后
//   重建该两组 (旧配置先于
//   登录加载无此情形, 属本层
//   恢复标注, 不改字节语义)。
// 安全: XwoNAr/SetUp* 类
//   grep http/report/navigate/
//   window.open/External
//   Interface/XMLHttpRequest
//   无命中, 无第三方上报/
//   跳转; 本层只发游戏包。
//
// 未定性/怪癖汇总见上:
//   17/7 语义、17/4 Recycle
//   无分支、send_17_5 丢
//   group、重置页签号与分组
//   号不一致、17/12 空位条件
//   丢弃、System 位图 bit10
//   无 key (真实帧曾置位)、
//   Bit3/Network 等 key 语义
//   只透出名、哨兵货币名文案
//   未核。

export const SETTING_GROUP = {
  Basics: 1, Items: 2, Drugs: 3,
  Protection: 4, AI: 5, System: 6,
  Recycle: 7,
};
export const SETTING_GROUP_NAME = {
  1: "Basics", 2: "Items", 3: "Drugs",
  4: "Protection", 5: "AI",
  6: "System", 7: "Recycle",
};
// Kdae key 枚举 (各组重叠, 按组读)
export const SETTING_KEY = {
  ShowHuman: 1, ShowMonster: 2, Bit3: 3,
  Network: 4, Recommend: 5, Chase: 6,
  autoTask: 7, Skill1: 8, Skill2: 9,
  Skill3: 10, autoRecycle: 11,
  counterAtk: 12, shieldPet: 13,
  Sound: 1, BgSound: 2, HighQuality: 3,
  LowQuality: 4, SwimShow: 5, scale1: 6,
  scale2: 7, scale3: 8, closeEff: 9,
  Rocker: 11, closeMap: 12,
  DrugsRed: 1, DrugsBlue: 2,
  DrugsWinkRed: 3, DrugsWinkBlue: 4,
  DrugsHP: 5, DrugsHPTime: 6,
  DrugsMP: 7, DrugsMPTime: 8,
  DrugsMomentHP: 9, DrugsMomentHPTime: 10,
  DrugsMomentMP: 11,
  DrugsMomentMPTime: 12,
  DrugsPer: 100, DrugsBlood: 101,
  DrugsComRed: 102, DrugsComBlue: 103,
  DrugsMomentRed: 104,
  DrugsMomentBlue: 105,
  DrugsSelectLiaoShangYao: 106,
  DrugsLiaoShangYao: 21,
  DrugsLiaoShangYaoHp: 22,
  DrugsLiaoShangYaoTime: 23,
  ItemPick: 1000, ItemMark: 1001,
  ItemAllPick: 1, ItemAllMark: 2,
  Hp1Val: 13, Hp1Item: 14, Hp2Val: 15,
  Hp2Item: 16, Hp1State: 1, Hp2State: 2,
  AiSkillID: 17, AiPet: 18,
  AiHpLess: 19, AiHpLessSkill: 20,
};
// 哨兵 itemid -> 货币名语言键
// (旧 CrmPU.language_*; 文案未核)
export const SETTING_ITEM_SENTINEL = {
  65533: "language_CURRENCY_NAME_18",
  65534: "language_CURRENCY_NAME_1",
  65535: "language_CURRENCY_NAME_2",
};

// MathUtils 原文复刻
export const valueAtBit = (v, k) =>
  v >> (k - 1) & 1;
export const valueBitByArr = (arr, e) =>
  Boolean(arr[e >> 5] >>> (e & 31) & 1);
export function valueSAtBit(arr, e,
                            cb1 = null,
                            cb2 = null) {
  e -= 1;
  const s = e >> 5, a = 31 & e;
  if (1 & e && e > 1) cb2?.(arr[s] >>> a & 1);
  else cb1?.(arr[s] >>> a & 1);
  return arr[s] >>> a & 1;
}

const BASIC_KEYS = [1, 2, 3, 4, 5, 6,
  8, 9, 10, 11, 7, 12, 13];
const SYSTEM_KEYS = [1, 2, 3, 4, 5, 6,
  7, 8, 9, 12, 11];
const AI_KEYS = [1, 2, 3, 4, 5, 6, 7,
  8, 9, 10, 11, 12, 13, 14];

export class SettingStore {
  constructor({ isMobile = false } = {}) {
    this.isMobile = !!isMobile;
    this._conf = null;
    this.clear();
  }
  // 注入配置查询: itemSettingRows(),
  // recyclingSettingRows(), itemView(id),
  // 见 config_tables。注入后用保留位
  // 数组重建 Items/Recycle (见头注)。
  setConfProviders(conf) {
    this._conf = conf;
    if (this._lastRecycleBits)
      this._buildRecycle(
        this._lastRecycleBits);
    if (this._lastItemBits)
      this._buildItems(this._lastItemBits);
  }
  itemSettingRows() {
    return this._conf?.itemSettingRows?.()
      ?? null;
  }
  recyclingSettingRows() {
    return this._conf
      ?.recyclingSettingRows?.() ?? null;
  }
  itemView(id) {
    return this._conf?.itemView?.(id)
      ?? null;
  }
  clear() {
    this.keyInfo = {}; // pos->{type,pos,id}
    this.setUpInfo = {}; // group->{key:value}
    this.itemList = []; // 旧 setUpModel.setItemData
    this.cautionObj = {};
    this.derived = null; // getSystem 派生值
    this.loaded = false; // 收到过 sys17
    this.keysLoaded = false;
    this.settingsLoaded = false;
    this._lastItemBits = null;
    this._lastRecycleBits = null;
  }
  // 旧 ZSGIua: 组缺失返回 0
  getValue(group, key) {
    if (!this.setUpInfo[group]) return 0;
    return this.setUpInfo[group][key];
  }
  // 旧 ywzle: 组存在才写
  setLocalValue(group, key, value) {
    if (!this.setUpInfo[group]) return false;
    this.setUpInfo[group][key] = value;
    return true;
  }
  getCautionValue(key) {
    return this.cautionObj[key];
  }
  setCautionValue(key, value) {
    this.cautionObj[key] = value;
  }
  // 旧 getSkillKey: id 所在 pos, 无 -1
  getSkillKey(id) {
    for (const pos in this.keyInfo)
      if (this.keyInfo[pos].id == id)
        return +pos;
    return -1;
  }
  // 旧 getSkillPosByID: 只查 pos0-11
  // 且 type=1/id 非 0
  getSkillPosByID(id) {
    for (let e = 0; 12 > e; e++)
      if (this.keyInfo[e]
          && 0 != this.keyInfo[e].id
          && 1 == this.keyInfo[e].type
          && this.keyInfo[e].id == id)
        return this.keyInfo[e].pos;
    return -1;
  }
  // 旧 getDataById: Items 组内按
  // itemId 找 SetUpListData
  getDataById(itemId) {
    const items =
      this.setUpInfo[SETTING_GROUP.Items];
    if (items)
      for (const s in items) {
        const n = items[s];
        if (n && typeof n === "object"
            && itemId == n.itemId)
          return n;
      }
    return null;
  }
  // 本地乐观开关写 (send_17_4 前
  // setCheckBox/ywzle 同旧视图):
  // key 为发送口径, 映射见头注。
  applyLocalSwitch(group, key, value) {
    const G = SETTING_GROUP;
    if (!this.setUpInfo[group]) return false;
    if (group === G.Drugs && key >= 1
        && key <= 7)
      return this.setLocalValue(
        group, 99 + key, value);
    if (group === G.Recycle)
      return this.setLocalValue(
        group, key - 1, !!value);
    if (group === G.Items && key >= 3) {
      const item = this.setUpInfo[group][key];
      if (!item || typeof item !== "object")
        return false;
      // 奇数位 sel1/偶数位 sel2;
      // 双键同对象, Pick/Mark 汇总
      // 旧不本地重算, 等 17/4 重读
      if (key % 2 === 1)
        item.isSelected1 = value;
      else item.isSelected2 = value;
      return true;
    }
    return this.setLocalValue(
      group, key, value);
  }
  // 本地乐观数值写 (send_17_5 前/
  // 后 setCheckBox 同旧视图, key
  // 与本地键一致)
  applyLocalValue(group, key, value) {
    return this.setLocalValue(
      group, key, value);
  }
  // 旧 SetUpItem.isSelected 本地部:
  // kind0 拾取/kind1 标记, 全行
  // 置位 + Pick/Mark 汇总键先写,
  // 再由会话层发 17/7。返回改动
  // 行数; Items 组缺失返回 -1。
  applyLocalSelectAll(kind, value) {
    const G = SETTING_GROUP;
    if (!this.setUpInfo[G.Items]) return -1;
    this.setLocalValue(G.Items,
      kind === 0 ? SETTING_KEY.ItemPick
                 : SETTING_KEY.ItemMark,
      value);
    let changed = 0;
    for (const item of this.itemList) {
      const field = kind === 0
        ? "isSelected1" : "isSelected2";
      if (item[field] != value) {
        item[field] = value;
        changed++;
      }
    }
    return changed;
  }
  _readKeyUiData(r) {
    return { type: r.i8(), pos: r.i32(),
             id: r.i32() };
  }
  _mergeKeys(r, { skillPushCheck = false,
                   hasSkill = null } = {}) {
    const count = r.i32();
    const keys = [], skillPush = [];
    for (let n = 0; count > n; n++) {
      const s = this._readKeyUiData(r);
      if (skillPushCheck && this.keyInfo
          && this.keyInfo[s.pos]
          && 0 == this.keyInfo[s.pos].id
          && 0 == this.keyInfo[s.pos].type
          && 1 == s.type) {
        const known = hasSkill
          ? !!hasSkill(s.id) : null;
        if (!known)
          skillPush.push({ pos: s.pos,
            id: s.id, known });
      }
      this.keyInfo[s.pos] = s;
      keys.push(s);
    }
    return { count, keys, skillPush };
  }
  _getBasic(r) {
    const bits = r.i32(), info = {};
    for (const k of BASIC_KEYS)
      info[k] = valueAtBit(bits, k);
    this.setUpInfo[SETTING_GROUP.Basics]
      = info;
    return { bits, info,
             updateTitle: true };
  }
  _getSystem(r, { isMobile, circle }) {
    const bits = r.i16(), info = {};
    for (const k of SYSTEM_KEYS)
      info[k] = valueAtBit(bits, k);
    this.setUpInfo[SETTING_GROUP.System]
      = info;
    const K = SETTING_KEY;
    const frameRate = info[K.HighQuality]
      ? 60 : info[K.LowQuality] ? 30
      : info[K.SwimShow] ? 10 : 60;
    // 低转生自动改 scale (见头注)
    let autoScaleFix = null;
    if (circle != null) {
      autoScaleFix = [];
      if (circle < 2) {
        const target = isMobile
          ? K.scale2 : K.scale1;
        if (!info[target]) {
          const vals = isMobile
            ? [0, 1, 0] : [1, 0, 0];
          [K.scale1, K.scale2, K.scale3]
            .forEach((k, i) => {
              this.setLocalValue(
                SETTING_GROUP.System, k,
                !!vals[i]);
              autoScaleFix.push({
                group: SETTING_GROUP.System,
                key: k, value: vals[i] });
            });
        }
      }
    }
    let scale = isMobile ? 1.25 : 1;
    if (this.getValue(
          SETTING_GROUP.System, K.scale1))
      scale = 1;
    if (this.getValue(
          SETTING_GROUP.System, K.scale2))
      scale = 1.25;
    if (this.getValue(
          SETTING_GROUP.System, K.scale3))
      scale = 1.5;
    const derived = {
      frameRate, scale,
      sound: info[K.Sound],
      bgSound: info[K.BgSound],
      closeEff: info[K.closeEff],
      closeMap: info[K.closeMap],
      rocker: isMobile
        ? (info[K.Rocker] ? "Rocker2View"
                          : "RockerView")
        : null,
      autoScaleFix,
      autoScaleUnknown: circle == null,
    };
    this.derived = derived;
    return { bits, info, derived,
             autoScaleFix };
  }
  _getDrugs(r) {
    const bits = r.i16(), info = {};
    const K = SETTING_KEY;
    const bitKeys = [K.DrugsPer,
      K.DrugsBlood, K.DrugsComRed,
      K.DrugsComBlue, K.DrugsMomentRed,
      K.DrugsMomentBlue,
      K.DrugsSelectLiaoShangYao];
    bitKeys.forEach((k, i) =>
      info[k] = valueAtBit(bits, i + 1));
    if (0 == info[K.DrugsPer]
        && 0 == info[K.DrugsBlood])
      info[K.DrugsPer] = 1;
    info[K.DrugsRed] = r.i8();
    info[K.DrugsBlue] = r.i8();
    info[K.DrugsWinkRed] = r.i8();
    info[K.DrugsWinkBlue] = r.i8();
    info[K.DrugsLiaoShangYao] = r.i8();
    const clampTime = (v) => 300 > v ? 300 : v;
    info[K.DrugsHP] = r.i32();
    info[K.DrugsHPTime] = clampTime(r.i32());
    info[K.DrugsMP] = r.i32();
    info[K.DrugsMPTime] = clampTime(r.i32());
    info[K.DrugsMomentHP] = r.i32();
    info[K.DrugsMomentHPTime]
      = clampTime(r.i32());
    info[K.DrugsMomentMP] = r.i32();
    info[K.DrugsMomentMPTime]
      = clampTime(r.i32());
    info[K.DrugsLiaoShangYaoHp] = r.i32();
    info[K.DrugsLiaoShangYaoTime]
      = clampTime(r.i32());
    this.setUpInfo[SETTING_GROUP.Drugs]
      = info;
    return { bits, info };
  }
  _getProtection(r) {
    const K = SETTING_KEY, info = {};
    info[K.Hp1Val] = r.i32();
    info[K.Hp1Item] = r.i32();
    info[K.Hp2Val] = r.i32();
    info[K.Hp2Item] = r.i32();
    const bits = r.i16();
    info[K.Hp1State] = valueAtBit(bits, 1);
    info[K.Hp2State] = valueAtBit(bits, 2);
    this.setUpInfo[SETTING_GROUP.Protection]
      = info;
    return { bits, info };
  }
  _getAi(r) {
    const bits = r.i16(), info = {};
    for (const k of AI_KEYS)
      info[k] = valueAtBit(bits, k);
    const K = SETTING_KEY;
    info[K.AiSkillID] = r.i8();
    info[K.AiPet] = r.i8();
    info[K.AiHpLess] = r.i8();
    info[K.AiHpLessSkill] = r.i8();
    this.setUpInfo[SETTING_GROUP.AI] = info;
    return { bits, info };
  }
  _buildRecycle(bitsArr) {
    const rows = this.recyclingSettingRows();
    const info = {};
    if (rows)
      for (const row of rows)
        info[row.optionid - 1]
          = valueBitByArr(bitsArr,
                          row.optionid - 1);
    this.setUpInfo[SETTING_GROUP.Recycle]
      = info;
    return { info, configMissing: !rows,
             rowCount: rows?.length ?? 0 };
  }
  _getRecycle(r) {
    const bitsArr = [r.i32(), r.i32(),
                     r.i32(), r.i32()];
    this._lastRecycleBits = bitsArr;
    return { bitsArr,
             ...this._buildRecycle(bitsArr) };
  }
  _buildItems(bitsArr) {
    const K = SETTING_KEY;
    const info = {};
    info[K.ItemAllPick]
      = valueSAtBit(bitsArr, 1);
    info[K.ItemAllMark]
      = valueSAtBit(bitsArr, 2);
    const rows = this.itemSettingRows();
    if (!rows)
      // 旧配置缺失整组不写 setUpInfo,
      // itemList 不更新 (照实)
      return { info: null,
               configMissing: true,
               allPick: info[K.ItemAllPick],
               allMark: info[K.ItemAllMark],
               itemCount: 0 };
    const list = [];
    for (const p of rows) {
      const view = this.itemView(p.itemid);
      const item = {
        itemName: view?.name ?? null,
        itemNameKey: !view
          ? SETTING_ITEM_SENTINEL[p.itemid]
            ?? null
          : null,
        itemId: p.itemid,
        idx: p.idx,
        openDay: p.openday ?? null,
        type: p.type ?? null,
        isSelected1: 1 == p.value1 ? 1 : 0,
        isSelected2: 1 == p.value2 ? 1 : 0,
        pos: null,
      };
      list.push(item);
    }
    let d = 1, m = 1;
    for (const item of list) {
      const f = item.idx;
      item.isSelected1 = valueSAtBit(
        bitsArr, 2 * (f - 1) + 3,
        (t) => { 0 == t && 1 == d && (d = t); },
        (t) => { 0 == t && 1 == m && (m = t); });
      item.isSelected2 = valueSAtBit(
        bitsArr, 2 * (f - 1) + 4,
        (t) => { 0 == t && 1 == d && (d = t); },
        (t) => { 0 == t && 1 == m && (m = t); });
      item.pos = [2 * (f - 1) + 3,
                  2 * (f - 1) + 4];
      info[2 * (f - 1) + 3] = item;
      info[2 * (f - 1) + 4] = item;
    }
    info[K.ItemPick] = d;
    info[K.ItemMark] = m;
    this.setUpInfo[SETTING_GROUP.Items]
      = info;
    this.itemList = list;
    return { info, configMissing: false,
             allPick: info[K.ItemAllPick],
             allMark: info[K.ItemAllMark],
             pick: d, mark: m,
             itemCount: list.length };
  }
  _getItems(r) {
    const count = r.i8(), bitsArr = [];
    for (let a = 0; count > a; a++)
      bitsArr.push(r.i32());
    this._lastItemBits = bitsArr;
    return { count, bitsArr,
             ...this._buildItems(bitsArr) };
  }
  _getGroup(group, r, ctx) {
    const G = SETTING_GROUP;
    switch (group) {
      case G.Basics: return this._getBasic(r);
      case G.System:
        return this._getSystem(r, ctx);
      case G.Drugs: return this._getDrugs(r);
      case G.Protection:
        return this._getProtection(r);
      case G.AI: return this._getAi(r);
      case G.Items: return this._getItems(r);
      default: return null; // Recycle/未知无分支
    }
  }
  // 派发 sys17; 未注册 msg 返回
  // null。ctx: isMobile (平台门/
  // 缩放), circle (转生, 低转生
  // 自动 scale 判定), hasSkill(id)
  // (17/2 技能推送判定)。
  apply(sys, msg, r, ctx = {}) {
    if (sys !== 17) return null;
    const isMobile = ctx.isMobile
      ?? this.isMobile;
    const circle = ctx.circle ?? null;
    const hasSkill = ctx.hasSkill ?? null;
    this.loaded = true;
    if (msg === 1 || msg === 11) {
      this.keyInfo = {};
      const res = this._mergeKeys(r);
      this.keysLoaded = true;
      return { type: "setting-keys", msg,
               ...res,
               remaining: r.remaining };
    }
    if (msg === 2 || msg === 12) {
      const platformOk = msg === 2
        ? !isMobile : !!isMobile;
      if (!platformOk)
        return { type: "setting-keys-merge",
                 msg, applied: false,
                 platformSkipped: true,
                 count: null, keys: [],
                 skillPush: [],
                 remaining: r.remaining };
      const res = this._mergeKeys(r, {
        skillPushCheck: msg === 2,
        hasSkill });
      this.keysLoaded = true;
      return { type: "setting-keys-merge",
               msg, applied: true,
               platformSkipped: false,
               ...res,
               remaining: r.remaining };
    }
    if (msg === 5) {
      const res = this._mergeKeys(r);
      this.keysLoaded = true;
      return { type: "setting-keys-merge",
               msg, applied: true,
               platformSkipped: false,
               ...res,
               remaining: r.remaining };
    }
    if (msg === 3) {
      this.setUpInfo = {};
      const gctx = { isMobile, circle };
      const basic = this._getBasic(r);
      const system = this._getSystem(r, gctx);
      const drugs = this._getDrugs(r);
      const protection
        = this._getProtection(r);
      const ai = this._getAi(r);
      const recycle = this._getRecycle(r);
      const items = this._getItems(r);
      this.settingsLoaded = true;
      const K = SETTING_KEY;
      return { type: "setting-all", msg,
        basic, system, drugs, protection,
        ai, recycle, items,
        derived: system.derived,
        autoScaleFix: system.autoScaleFix,
        // initSeting 副作用透出
        initSetting: {
          updateMonsterName: true,
          effectOn: this.getValue(
            SETTING_GROUP.System, K.Sound),
          bgOn: this.getValue(
            SETTING_GROUP.System,
            K.BgSound),
        },
        remaining: r.remaining };
    }
    if (msg === 4) {
      const group = r.i8();
      const res = this._getGroup(group, r,
        { isMobile, circle });
      if (!res)
        // Recycle=7/未知组旧无分支
        // 不读余下 (怪癖)
        return { type: "setting-group",
                 msg, group, applied: false,
                 groupName: SETTING_GROUP_NAME
                   [group] ?? null,
                 remaining: r.remaining };
      // 旧 post_17_4 先 delete 该组
      // 再重读; 本层 reader 直接覆盖
      // 等价 (Items 配置缺失时旧组
      // 被删后不写, 此处补删对齐)
      if (group === SETTING_GROUP.Items
          && res.configMissing)
        delete this.setUpInfo[group];
      this.settingsLoaded = true;
      return { type: "setting-group", msg,
               group, applied: true,
               groupName: SETTING_GROUP_NAME
                 [group] ?? null,
               ...res,
               autoScaleFix:
                 res.autoScaleFix ?? null,
               remaining: r.remaining };
    }
    if (msg === 7) {
      return { type: "setting-7-empty", msg,
               remaining: r.remaining };
    }
    return null;
  }
}
