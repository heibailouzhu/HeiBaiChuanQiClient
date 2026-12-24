// 称号面板纯逻辑 (离线, 不连服务器): TitleStore 双轨 ->
// 面板行 (titleId 升序同旧 sort) + 佩戴标记 + 选中详情,
// 切片页只负责 DOM 与点击发包。称号名/描述/图标/属性依赖
// TitleConfig/CustomisedTitleConfig 配置表 (config_tables
// titleView), 无表时占位称号<id>, 不猜名字。佩戴 id 来自
// 自己属性 AP_ACTOR_HEAD_TITLE/PROP_ACTOR_CURCUSTOMTITLE,
// 由调用方传入 (回放取回放实体, live 取会话自己)。
import { titleValidityText } from "./title.mjs";

const TRACK_LABEL = { title: "称号", custom: "自定义称号" };

// titles: TitleStore|null; tables: ConfigTables|null;
// worn: {title: id, custom: id}; selected: {track, titleId}|null
export function titlePanelStateFor({ titles = null, tables = null,
                                     open = false, worn = {},
                                     selected = null } = {}) {
  const sections = ["title", "custom"].map((track) => {
    const list = titles ? titles.list(track) : [];
    const wornId = worn?.[track] ?? 0;
    const rows = list.map((e) => {
      const view = tables?.titleView(e.titleId, track) ?? null;
      const validity = titleValidityText(e, view);
      const isWorn = wornId !== 0 && e.titleId === wornId;
      return {
        track, titleId: e.titleId, timer: e.timer,
        name: view?.name || `${TRACK_LABEL[track]}${e.titleId}`,
        icon: view?.icon ?? null,
        effect: !!view?.effect,
        validity, worn: isWorn, unknown: !view,
        display: [
          view?.name || `${TRACK_LABEL[track]}${e.titleId}`,
          validity,
          isWorn ? "佩戴中" : "",
        ].filter(Boolean).join(" "),
      };
    });
    return {
      track, label: TRACK_LABEL[track], rows,
      loaded: !!titles?.loaded?.[track], wornId,
    };
  });
  const selEntry = selected
    ? titles?.getById(selected.track, selected.titleId) : null;
  const selView = selEntry
    ? tables?.titleView(selEntry.titleId, selected.track) : null;
  const selectedDetail = selEntry ? {
    track: selected.track, titleId: selEntry.titleId,
    name: selView?.name
      || `${TRACK_LABEL[selected.track]}${selEntry.titleId}`,
    desc: selView?.desc ?? "",
    icon: selView?.icon ?? null,
    validity: titleValidityText(selEntry, selView),
    worn: (worn?.[selected.track] ?? 0) === selEntry.titleId
      && selEntry.titleId !== 0,
    attr: selView?.attr ?? [],
  } : null;
  const total = sections.reduce((n, s) => n + s.rows.length, 0);
  const anyLoaded = sections.some((s) => s.loaded);
  const summaryText = anyLoaded
    ? `称号 ${sections[0].rows.length}`
      + ` 自定义 ${sections[1].rows.length}`
    : "称号未加载";
  const signature = JSON.stringify([
    open, sections, selectedDetail, worn,
  ]);
  return {
    open, loaded: anyLoaded, sections, total,
    selected: selectedDetail, summaryText, signature,
  };
}
