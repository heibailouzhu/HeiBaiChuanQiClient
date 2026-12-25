// PK/跨服合并面板纯逻辑
// (离线, 不连服务器):
// PK 模式行 (1-5 可选发
// 24/3, 6 阵营仅展示,
// 当前模式读 AP_PK_MODE
// 属性注入) + 跨服行
// (申请发 33/1, 结果/
// 连接计划透出不自动连
// 跨服; 旧打开 PK 下拉/
// 跨服入口均不拉包,
// live 打开同样不拉包)。
// 行标签为本层 gloss +
// 已核旧文案 (和平/前往
// 跨服.../回到本服.../
// 跨服服务器连接失败！)。

import { PK_MODES, pkModeState,
         nextPkModeCycle }
  from "./pk.mjs";
import { KUAFU_GO_LABEL,
         KUAFU_BACK_LABEL,
         KUAFU_FAIL_TIP }
  from "./kuafu.mjs";

export function pkKuafuPanelStateFor({
    pk = null, kuafu = null,
    open = false, propPkMode = null,
    crossServerActID = 0,
    inCross = false,
  } = {}) {
  const cur = pkModeState(propPkMode);
  const modeRows = PK_MODES.map((m) => ({
    index: m.index, label: m.label,
    img: m.img, selectable: m.selectable,
    current: m.index === propPkMode,
    display: `${m.index} ${m.label}模式`
      + (m.index === propPkMode
          ? " [当前]" : "")
      + (m.selectable ? "" : " (不可选)"),
  }));
  const plan = kuafu?.plan ?? null;
  const summaryText =
    `PK模式 ${cur.known
        ? `${cur.mode} ${cur.label}`
        : "未知(属性未下发)"}`
    + (cur.peaceBlock ? " 和平拦截" : "")
    + ` 下行24/3×${pk?.downlinkCount ?? 0}`
    + (pk?.downlinkValue != null
        ? ` 末值${pk.downlinkValue}` : "");
  const kuafuText = !kuafu?.loaded
    ? `跨服未申请`
      + (crossServerActID
          ? ` 活动${crossServerActID}` : "")
      + (inCross ? " [跨服中]" : "")
    : kuafu.result
      ? `${KUAFU_FAIL_TIP}`
        + ` result=${kuafu.result}`
      : `${KUAFU_GO_LABEL} 区`
        + `${plan?.kfServerId} 角色`
        + `${plan?.kfRoleId} `
        + `${plan?.host}:`
        + `${plan?.effectivePort}`
        + " (待批准连接)";
  const signature = JSON.stringify([
    open, summaryText, kuafuText,
    modeRows.map((r) => r.display),
    inCross, crossServerActID,
  ]);
  return { open, modeRows,
           currentMode: cur.mode,
           currentLabel: cur.label,
           peaceBlock: cur.peaceBlock,
           cycleNext:
             nextPkModeCycle(propPkMode),
           downlinkCount:
             pk?.downlinkCount ?? 0,
           downlinkValue:
             pk?.downlinkValue ?? null,
           kuafuLoaded: !!kuafu?.loaded,
           kuafuResult: kuafu?.result
             ?? null,
           kuafuPlan: plan,
           inCross, crossServerActID,
           goLabel: KUAFU_GO_LABEL,
           backLabel: KUAFU_BACK_LABEL,
           summaryText, kuafuText,
           signature };
}
