// zhuanzhi 目录一皮肤 1:1 界面赋值层
// (2027-01-01, 1:1 界面重写第一百四十一步):
// ZhuanZhiSkin (web/zhuanzhi 目录全部皮肤,
// 此前无独立赋值层; 本体转职/转性窗)。
// 盘点: EXML 共 615, 类名未在现有 src/tools/
// slice/test/README 提及者 235 (含
// allPlatformFuli 渠道只登记不推进, 提及法
// 高估剩余); 本目录一皮肤为剩余最小完整
// 本体目录之一 (char/otherplayer 空壳 JS
// 无引用, multiVersion 疑三端互通留后,
// microterms 微端下载不推进)。
// 皮肤与宿主核旧 EXML + main.min.js (引用数=
// EXML skinName 精确引用, 不含自身 class):
// - ZhuanZhiSkin (1021x650, 宿主
//   app.ZhuanZhiView extends gIRYTi, EXML
//   引用 0/JS skinName 1, reg 层
//   yCIt.CtcxUT, 构造 _selectJob=1/
//   _selectSex=0/skinName 本体):
//   dragDropUI Image jobchange_bg (非
//   UIViewFrame, 纯底图), btn_operation
//   「确认转换」内联 tips_btn 底图 scale
//   1.26, title_image biaoti_zhuanzhi,
//   title_label「性别转换」默认隐,
//   title_bg1-3 jobchange_bg3, title_bg4
//   jobchange_bg2 scale9, 无 id 消耗行
//   (itemIcon_json.13477 图+「消耗：」+
//   「转职卡*1或拥有永久转职卡」静态),
//   closeBtn 内联 btn_guanbi3/down+
//   disabled btn_guanbi4, roleGrp 空组,
//   title_job「选择职业」/title_sex
//   「选男女」/job_desc「职业说明」,
//   cdTime「转职CD：」默认显, jobIntroduce
//   空文, label1「转换成功后：」, label2
//   皮肤旧文「职业转换成功将重新登陆游戏
//   转职不可逆转，请慎重选择转职后三内不可
//   再次转置」(initUI 被 tips2 覆写),
//   strList itemRendererSkinName=
//   ResonateItem2Skin, job_list 内 job1
//   「战士」icon login_zs_2/job2「法师」
//   login_fs_2/job3「道士」login_ds_2,
//   boy「男」login_nan_2/girl「女」
//   login_nv_2, 五钮 skinName=Btn23Skin
//   (root 步已核 selected 部件)。
//   initUI: super 后五钮 selected.source=
//   login_zs_1/fs_1/ds_1/nan_1/nv_1,
//   label2.text=TransferConfig.tips2
//   [gameMode] (只 initUI 赋, 模式后变
//   残留), strList.itemRenderer=
//   ResonateItem2Render (ghost 步已核:
//   dataChanged 字符串原样)。
//   open(...args 全忽略, 不调 super.open):
//   七钮 TOUCH_TAP 挂 onClick,
//   strList.dataProvider=tips1[gameMode]
//   .split(",") (模式越界 undefined 旧
//   .split 抛错), _selectJob=getAP_JOB/
//   _selectSex=getSex, gameMode==1 建
//   roleMc (scale1.4) + selectMc (ADD
//   混合) 入 roleGrp (重开不摘旧累积
//   照录), updateRole(), CD=zhuanZhiCD
//   (0/3 自己创建尾 u32, entity 步已核)
//   -floor(serverTime/1000): >0 cdTime.
//   textFlow=qYVI(replace(language_
//   Common_190「转职CD：|C:0xe50000&T:
//   %s|」, format_5 两段)) + visible,
//   否则只 visible=false (textFlow 残留)。
//   updateRole: job1-3 currentState=up,
//   gameMode==1 另 job2/job3 visible=
//   false 且 job1.x=job2.x (回模式0 不
//   恢复显隐/x 残留照录), 选中钮
//   currentState=selected (selectJob
//   越界 this[jobN] undefined 旧抛错),
//   jobIntroduce=language_Common_55
//   [job-1] 三职业介绍, sex0 boy
//   selected/girl up 否则反之 (非0 全
//   按女), title_image/title_job/
//   title_sex/job_desc/jobIntroduce/
//   job_list/title_bg1-4 visible=
//   (gameMode==0), title_label visible=
//   (gameMode==1), 模式1 roleMc.
//   playFileEff(create_<job>_<sex>,-1)+
//   selectMc xuanzhong 播完自隐 (只
//   透出)。selectJob/selectSex setter
//   直调 updateRole。
//   onClick: boy/girl/job1-3 播效+设
//   select (触发 updateRole), closeBtn
//   关窗透出, btn_operation: 选择与
//   当前职业性别全同弹 Tips language_
//   Common_187「您没有任何修改，请确认」
//   只透出; 否则 CautionView.show(
//   replace(language_Common_189, 男性/
//   女性, AttributeData.job[job]) +
//   tips3[gameMode], 回调 send_0_28
//   (job:byte, sex:byte) 只透出; 客户
//   端不查 CD/转职卡, 服务端判定)。
//   close: super.close(arguments 数组)+
//   $onClose+摘七钮监听, gameMode==1
//   才 destroy roleMc/selectMc 置 null
//   (模式已变则不销毁/未建过则旧抛错
//   照录计数), 其余全残留。
// 真实 TransferConfig (config.xml):
// tips1/tips2/tips3 各双模式文案, CD=
// 86400, ChangeVocation id1010/
// ChangeVocationforever id1011 各 count1
// (消耗行静态文不读此表)。
// qYVI 同 gonggao 步: 原文透出 + 纯文本
// 粗提取, 解析细节记 pending 不冒充。
// 发包/关窗/特效/模型只透出不真执行。
// 未核清: qYVI 分段语法/gameMode 取值
// 来源 (Main.vZzwB, 现行 0/1 两值)/
// Btn23Skin selected 部件内部 (root 步)/
// create 模型资源落点。
import { resolveSource } from "./exml.mjs";

const S = (width, height, host, exmlRefs, jsRefs, parts) =>
  ({ width, height, host, refs: exmlRefs, exmlRefs, jsRefs, parts });
const P = (source = null, text = null, visible = null) =>
  ({ source, text, visible });

export const ZHUANZHI_JOB_INTRO = [
  "近战物理攻击，是团队中最坚强的中流砥柱",
  "远程魔法攻击，是团队中输出伤害的佼佼者",
  "远程道术攻击，是团队中的优秀指挥官",
];
export const ZHUANZHI_JOB_NAMES =
  [null, "战士", "法师", "道士"];
export const ZHUANZHI_NO_CHANGE_TIP =
  "|C:0xff7700&T:您没有任何修改，请确认|";
export const ZHUANZHI_CONFIRM_TPL =
  "|C:0xe5ddcf&T:你当前的选择为：|"
  + "|C:0xe50000&T:%s  %s| \n";
export const ZHUANZHI_CD_TPL =
  "转职CD：|C:0xe50000&T:%s|";
// 真实 TransferConfig 兜底 (config_tables
// transferConfig() 有则优先, 切片未加载
// 配置时用此真实值, 非合成)
export const ZHUANZHI_TRANSFER_FALLBACK = {
  CD: 86400,
  ChangeVocation: [{ id: 1010, type: 0, count: 1 }],
  ChangeVocationforever:
    [{ id: 1011, type: 0, count: 1 }],
  tips1: [
    "职业技能PK(再转原职业保留),通用技能保留,"
    + "技能快捷键清空,排行榜类型重置,挂机设置重置,"
    + "职业相关的任务,性别改变后装备外显以及头像改变",
    "排行榜类型重置,性别改变后装备外显以及头像改变",
  ],
  tips2: [
    "职业和性别转换成功后将立刻自动重新登录,"
    + "转职后24小时内不可再次转换，请慎重选择",
    "性别转换成功后将立刻自动重新登录,"
    + "转性后24小时内不可再次转换，请慎重选择",
  ],
  tips3: [
    "请确认您的最终选择，转职成功后会自动重登，"
    + "修改后您的原职业技能消失(转回会保留)，"
    + "提前准备足够的初阶秘籍提升新职业技能",
    "请确认您的最终选择，转性成功后会自动重登",
  ],
};

export const ZHUANZHI_SKINS = {
  ZhuanZhiSkin: S(1021, 650,
    "app.ZhuanZhiView", 0, 1, {
      dragDropUI: P("jobchange_bg"),
      btn_operation: P(null, "确认转换"),
      title_image: P("biaoti_zhuanzhi"),
      title_label: P(null, "性别转换", false),
      title_bg1: P("jobchange_bg3"),
      title_bg2: P("jobchange_bg3"),
      title_bg3: P("jobchange_bg3"),
      title_bg4: P("jobchange_bg2"),
      closeBtn: P(null, ""),
      roleGrp: P(),
      title_job: P(null, "选择职业"),
      title_sex: P(null, "选男女"),
      job_desc: P(null, "职业说明"),
      cdTime: P(null, "转职CD："),
      jobIntroduce: P(null, ""),
      label1: P(null, "转换成功后："),
      label2: P(null,
        "职业转换成功将重新登陆游戏转职不可逆转，"
        + "请慎重选择转职后三内不可再次转置"),
      strList: P(),
      job_list: P(),
      job1: P("login_zs_2", "战士"),
      job2: P("login_fs_2", "法师"),
      job3: P("login_ds_2", "道士"),
      boy: P("login_nan_2", "男"),
      girl: P("login_nv_2", "女"),
    }),
};

export function zhuanzhiPlainText(raw) {
  if (!raw) return "";
  if (Array.isArray(raw))
    return raw.map((seg) =>
      typeof seg === "string" ? seg
        : (seg?.text ?? "")).join("");
  return String(raw)
    .replace(/\|[^|]*?&T:/g, "")
    .replace(/\|/g, "")
    .replace(/<[^>]*>/g, "");
}

// DateUtils.format_5(sec*1000, 2): 天/时/分/秒
// 取前两个非零段, formatTimeNum 补零口径
// 未核清段记 pending, 此处按旧 format_5
// 主干 (数值+单位) 落
export function zhuanzhiCdText(sec) {
  const units = ["天", "小时", "分钟", "秒"];
  const vals = [
    Math.floor(sec / 86400),
    Math.floor(sec % 86400 / 3600),
    Math.floor(sec % 3600 / 60),
    Math.floor(sec % 60),
  ];
  let out = "", left = 2;
  for (let i = 0; i < 4; i++) {
    if (vals[i] > 0) {
      out += vals[i] + units[i];
      if (--left <= 0) break;
    }
  }
  return out;
}

const WANT = {};
for (const [name, meta]
    of Object.entries(ZHUANZHI_SKINS))
  WANT[name] = Object.keys(meta.parts);

export function zhuanzhiSkinData({
  skin = "ZhuanZhiSkin",
  host = null,
  event = null,
  params = {},
  hosts = {},
  prev = null,
} = {}) {
  const meta = ZHUANZHI_SKINS[skin]
    ?? ZHUANZHI_SKINS.ZhuanZhiSkin;
  const st = prev ? structuredClone(prev) : {
    skinName: skin,
    host: host ?? meta.host,
    parts: {}, assigned: [],
    branch: "empty", threw: false, throwStage: null,
    effects: [], pendingSegments: [],
    hostVisible: true,
    gameMode: null, selectJob: 1, selectSex: 0,
    curJob: null, curSex: null,
    strItems: [], cdRemain: null, cdFlow: null,
    roleMcCount: 0, selectMcVisible: null,
    confirmText: null, closed: false,
  };
  if (!prev) {
    for (const [id, d] of Object.entries(meta.parts))
      st.parts[id] = {
        source: d.source ?? null,
        text: d.text ?? null,
        visible: d.visible ?? true,
        state: null, textFlow: null,
        selectedSource: null, x: null };
  }
  st.skinName = skin;
  st.host = host ?? meta.host;
  const pend = (s) => {
    if (!st.pendingSegments.includes(s))
      st.pendingSegments.push(s);
  };
  const mark = (id) => {
    if (!st.assigned.includes(id)) st.assigned.push(id);
  };
  const eff = (s) => st.effects.push(s);
  const part = (id) =>
    (hosts[id] ?? true) && st.parts[id]
      ? st.parts[id] : null;
  const setPart = (id, patch) => {
    const p = part(id);
    if (p) { Object.assign(p, patch); mark(id); }
    return p;
  };
  const transfer = () =>
    params.tables?.transferConfig?.()
    ?? params.transfer
    ?? ZHUANZHI_TRANSFER_FALLBACK;
  const mode = () =>
    params.gameMode ?? st.gameMode ?? 0;

  const doUpdateRole = () => {
    const e = st.selectJob, i = st.selectSex;
    const m = mode();
    st.gameMode = m;
    for (let n = 1; n <= 3; n++) {
      if (m === 1) {
        if (n !== 1)
          setPart(`job${n}`, { visible: false });
        else
          // job1.x=job2.x, 回模式0 不恢复
          setPart("job1", { x: 135 });
      }
      setPart(`job${n}`, { state: "up" });
    }
    if (![1, 2, 3].includes(e)) {
      // this["job"+e] undefined 旧抛错中断
      st.threw = true;
      st.throwStage = `job${e}.currentState`;
      return;
    }
    setPart(`job${e}`, { state: "selected" });
    setPart("jobIntroduce",
      { text: ZHUANZHI_JOB_INTRO[e - 1] });
    if (i === 0) {
      setPart("boy", { state: "selected" });
      setPart("girl", { state: "up" });
    } else {
      setPart("girl", { state: "selected" });
      setPart("boy", { state: "up" });
    }
    const mode0 = m === 0;
    for (const id of ["title_image", "title_job",
        "title_sex", "job_desc", "jobIntroduce",
        "job_list", "title_bg1", "title_bg2",
        "title_bg3", "title_bg4"])
      setPart(id, { visible: mode0 });
    setPart("title_label", { visible: m === 1 });
    if (m === 1) {
      st.selectMcVisible = true;
      eff(`roleMcPlay:create_${e}_${i}`);
      eff("selectMcPlay:xuanzhong");
      pend("createModelResource");
    }
  };

  if (!event) {
    st.branch = prev ? prev.branch : "empty";
  } else if (event === "initUI") {
    st.branch = "ZhuanZhiView.initUI";
    st.gameMode = mode();
    const sel = { job1: "login_zs_1",
      job2: "login_fs_1", job3: "login_ds_1",
      boy: "login_nan_1", girl: "login_nv_1" };
    for (const [id, src] of Object.entries(sel))
      setPart(id, { selectedSource: src });
    const tips2 = transfer().tips2?.[st.gameMode];
    // 模式越界 tips2 undefined 旧赋 undefined
    setPart("label2", { text: tips2 ?? null });
    if (tips2 == null) pend("tips2ModeMissing");
    setPart("strList", {});
    eff("strListRenderer:ResonateItem2Render");
  } else if (event === "open") {
    st.branch = "ZhuanZhiView.open";
    st.gameMode = mode();
    for (const id of ["job1", "job2", "job3",
        "boy", "girl", "closeBtn", "btn_operation"])
      setPart(id, {});
    eff("tapListen");
    const tips1 = transfer().tips1?.[st.gameMode];
    if (typeof tips1 !== "string") {
      // tips1[mode] undefined 旧 .split 抛错,
      // 后续 select/updateRole/CD 不到达
      st.threw = true;
      st.throwStage = "tips1.split";
    } else {
      st.strItems = tips1.split(",");
      setPart("strList", {});
      st.curJob = params.curJob ?? st.curJob;
      st.curSex = params.curSex ?? st.curSex;
      st.selectJob = st.curJob ?? st.selectJob;
      st.selectSex = st.curSex ?? st.selectSex;
      if (st.gameMode === 1) {
        // 重开不摘旧, roleGrp 子件累积照录
        st.roleMcCount += 1;
        setPart("roleGrp", {});
        eff("roleMcCreate");
      }
      doUpdateRole();
      const cdEnd = params.zhuanZhiCD ?? null;
      const nowSec = params.serverTimeSec ?? null;
      if (cdEnd == null || nowSec == null) {
        pend("zhuanZhiCDUnknown");
        st.cdRemain = null;
      } else {
        st.cdRemain = cdEnd - Math.floor(nowSec);
        if (st.cdRemain > 0) {
          const flow = ZHUANZHI_CD_TPL.replace(
            "%s", zhuanzhiCdText(st.cdRemain));
          st.cdFlow = flow;
          setPart("cdTime", {
            text: zhuanzhiPlainText(flow),
            textFlow: flow, visible: true });
          pend("qYVIParseDetail");
          pend("formatTimeNumPadding");
        } else {
          // textFlow 残留不清照录
          setPart("cdTime", { visible: false });
        }
      }
    }
  } else if (event === "selectJob"
      || event === "selectSex") {
    st.branch = `ZhuanZhiView.${event}`;
    if (event === "selectJob")
      st.selectJob = params.job;
    else st.selectSex = params.sex;
    doUpdateRole();
  } else if (event === "tap") {
    st.branch = "ZhuanZhiView.onClick";
    const target = params.target;
    if (target === "boy" || target === "girl"
        || ["job1", "job2", "job3"]
          .includes(target)) {
      eff("playEffect:VIEW_LEVEL");
      if (target === "boy") st.selectSex = 0;
      else if (target === "girl") st.selectSex = 1;
      else st.selectJob = Number(target.slice(3));
      doUpdateRole();
    } else if (target === "closeBtn") {
      st.closed = true;
      eff("closeThis透出");
    } else if (target === "btn_operation") {
      const curJob = params.curJob ?? st.curJob;
      const curSex = params.curSex ?? st.curSex;
      if (st.selectJob === curJob
          && st.selectSex === curSex) {
        eff(`tips:${ZHUANZHI_NO_CHANGE_TIP}`);
        pend("qYVIParseDetail");
      } else {
        const sexName = st.selectSex ? "女性" : "男性";
        const jobName =
          ZHUANZHI_JOB_NAMES[st.selectJob] ?? null;
        const tips3 =
          transfer().tips3?.[mode()] ?? null;
        if (tips3 == null) pend("tips3ModeMissing");
        st.confirmText = ZHUANZHI_CONFIRM_TPL
          .replace("%s", sexName)
          .replace("%s", jobName ?? "undefined")
          + (tips3 ?? "undefined");
        eff("cautionShow透出");
        eff(`send_0_28:${st.selectJob},`
          + `${st.selectSex}透出`);
        pend("qYVIParseDetail");
      }
    } else {
      eff("tapNoop");
    }
  } else if (event === "close") {
    st.branch = "ZhuanZhiView.close";
    st.closed = true;
    eff("unbindSevenBtns");
    eff("onClose");
    if (mode() === 1) {
      if (st.roleMcCount > 0) {
        st.roleMcCount = 0;
        eff("roleMcDestroy");
      } else {
        // 未建过 roleMc 旧 .destroy 抛错
        st.threw = true;
        st.throwStage = "roleMc.destroy";
      }
    }
    // 其余全残留不清
  } else {
    pend("unknownHostEvent");
    st.branch = "unknownHostEvent";
  }

  const want = WANT[skin] ?? [];
  st.unassigned = want.filter(
    (id) => !st.assigned.includes(id)).length;
  st.redDots = 0;
  return st;
}

export function zhuanzhiListItemsFor(data) {
  return (info) => {
    const id = info.attrs?.id ?? info.attrs?.name;
    if (info.tag !== "List") return null;
    if (id === "strList")
      return (data?.strItems ?? []).map((d) => ({
        data: d, skinName: "ResonateItem2Skin" }));
    return null;
  };
}

export function zhuanzhiSkinSignature(data) {
  return data ? JSON.stringify(data,
    (k, v) => v === undefined ? "__undef" : v) : "none";
}

export function applyZhuanzhiSkinData(
    list, data, { resIndex = null } = {}) {
  const stats = {
    sourceHit: 0, sourceMissing: 0,
    hostMissing: [], strItems: data.strItems?.length ?? 0,
    redDots: 0,
    unassigned: data.unassigned ?? 0,
    pendingSegments: data.pendingSegments ?? [],
  };
  const byId = (id) =>
    list.items.find((i) => i.id === id) ?? null;
  const want = WANT[data.skinName] ?? [];
  for (const id of want)
    if (!byId(id)) stats.hostMissing.push(id);
  for (const [id, p] of Object.entries(data.parts)) {
    const item = byId(id);
    if (!item || !p) continue;
    if (p.source != null && item.tag === "Image") {
      const resolved = resIndex
        ? resolveSource(resIndex, p.source) : null;
      item.image = { source: p.source, resolved,
        missing: resIndex
          ? p.source !== "" && !resolved : null,
        sourceEmpty: p.source === "" };
      item.source = p.source;
    }
    if (p.text != null && item.label)
      item.label = { ...item.label, text: p.text };
    if (p.visible != null) item.visible = p.visible;
    item.runtimeData = {
      ...(item.runtimeData ?? {}),
      source: p.source ?? null, text: p.text ?? null,
      visible: item.visible, state: p.state ?? null,
      textFlow: p.textFlow ?? null,
      selectedSource: p.selectedSource ?? null,
      localX: p.x ?? null,
      gameMode: data.gameMode,
      selectJob: data.selectJob,
      selectSex: data.selectSex,
      cdRemain: data.cdRemain,
      roleMcCount: data.roleMcCount,
      closed: data.closed };
  }
  if (resIndex) {
    for (const item of list.items) {
      const source = item.image?.source ?? item.source;
      if (item.tag !== "Image" || !source) continue;
      if (resolveSource(resIndex, source))
        stats.sourceHit++;
      else stats.sourceMissing++;
    }
  }
  const byPath = new Map(
    list.items.map((i) => [i.path, i]));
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
    const parent = parentPath
      ? byPath.get(parentPath) : null;
    item.effectiveVisible =
      (parent ? parent.effectiveVisible : true)
      && item.visible;
  }
  return stats;
}
