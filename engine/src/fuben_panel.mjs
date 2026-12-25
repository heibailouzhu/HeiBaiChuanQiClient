// 副本面板纯逻辑 (离线, 不连服务器):
// FubenStore (fubenID/timeRemaining
// 截止时刻/波次残留) + StaticFubens
// 配置行 (tables.fubenView: fbname/
// fbConfType/scenes/onHook/warType/
// FubenType*Conf 原样透出) -> 当前
// 副本汇总 (倒计时秒数/波次/剩余怪,
// 旧 language_Common_65/101/102
// 文案未核只透出键名) + 全副本行
// (当前所在标记) + 选中详情。
// 切片页只负责 DOM 与点击发包
// (退出 20/2/胜利结算+退出
// 20/3+20/2/选中行发 20/1 未定性);
// 旧 FuBenView 打开不发 sys20,
// 数据靠服务端推送 20/4/20/5,
// 本面板 live 打开同样不拉包。
// 配置未注入时行表为空透出未加载,
// aaCamp/onHook 透出 null 不冒充。

export function fubenPanelStateFor({
    fuben = null, tables = null,
    open = false, selectedFbid = null,
    nowMs = Date.now() } = {}) {
  const store = fuben;
  const fubenID = store?.fubenID ?? null;
  const inFuben = !!store?.inFuben;
  const countdown = store?.countdown(nowMs)
    ?? { visible: false, remainingMs: 0,
         remainingSec: null };
  const wave = store?.wave ?? null;
  const viewOf = (fbid) =>
    tables?.fubenView?.(fbid)
    ?? store?.fubenView?.(fbid) ?? null;
  const confRows = tables?.staticFubenRows?.()
    ?? store?.staticFubenRows?.() ?? null;
  const rows = (confRows ?? []).map((row) => {
    const view = viewOf(row.fbid);
    const current = row.fbid === fubenID;
    return {
      fbid: row.fbid,
      fbname: view?.fbname ?? row.fbname ?? "",
      fbConfType: view?.fbConfType
        ?? row.fbConfType ?? null,
      current,
      onHook: !!view?.onHook,
      warType: view?.warType ?? null,
      display: `${row.fbid} `
        + `${view?.fbname ?? row.fbname ?? ""}`
        + ` type${view?.fbConfType
            ?? row.fbConfType ?? "?"}`
        + `${current ? " 当前" : ""}`
        + `${view?.onHook ? " 挂机" : ""}`
        + `${view?.warType === 1
            ? " 阵营战" : ""}`,
    };
  });
  const selected = selectedFbid != null
    ? rows.find((r) => r.fbid === selectedFbid)
      ?? null
    : rows.find((r) => r.current)
      ?? rows[0] ?? null;
  const selectedView = selected
    ? viewOf(selected.fbid) : null;
  const currentView = fubenID != null
    ? viewOf(fubenID) : null;
  const detailText = !confRows
    ? "副本配置未加载(StaticFubens)"
    : selected
      ? `${selected.display}`
        + ` destoryTime${
            selectedView?.destoryTime ?? "?"}`
        + ` enterType${
            selectedView?.enterType ?? "-"}`
        + ` scenes${
            selectedView?.scenes?.join(",")
            ?? "-"}`
        + `${selectedView?.typeConf
            ? ` 类型表fbId${
                selectedView.typeConf.fbId}`
            : " 无类型表"}`
      : "无副本配置行";
  const aaCamp = store?.aaCamp() ?? null;
  const onHookInfo = store?.onHookInfo()
    ?? null;
  const waveText = wave
    ? `波次${wave.curWave}/${wave.allWave}`
      + ` 剩余怪${wave.surplusMonNum}`
    : "波次未下发(20/5)";
  const timeText = countdown.visible
    ? `剩余${countdown.remainingSec}秒`
    : store?.timeLoaded
      ? "倒计时未显示(fubenID/剩余不满足旧条件)"
      : "剩余时间未下发(20/4)";
  const summaryText = fubenID == null
    ? "未进图 fubenID未知"
      + ` ${waveText}`
    : inFuben
      ? `副本${fubenID} `
        + `${currentView?.fbname ?? ""}`
        + ` ${timeText} ${waveText}`
        + `${aaCamp ? " 阵营战" : ""}`
        + `${onHookInfo?.onHook
            ? " 自动挂机" : ""}`
      : `主场景 fubenID${fubenID}`
        + ` ${waveText}`
        + `${wave ? "(离开副本波次残留同旧)"
                  : ""}`;
  const signature = JSON.stringify(
    [open, fubenID, countdown, wave, rows,
     detailText, summaryText, aaCamp,
     onHookInfo, store?.timeLoaded ?? false,
     store?.waveLoaded ?? false]);
  return { open, fubenID, inFuben,
           countdown, wave, waveText,
           timeText, rows, selected,
           selectedView, currentView,
           detailText, aaCamp, onHookInfo,
           loaded: !!confRows,
           timeLoaded: !!store?.timeLoaded,
           waveLoaded: !!store?.waveLoaded,
           summaryText, signature };
}
