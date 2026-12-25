// 宠物设置面板纯逻辑 (离线,
// 不连服务器): PetSetting
// Store (petNum/圣宠条目) +
// lootPetConfig -> 宠物组行
// (攻/休状态+召回跟随) /
// 圣宠行 (激活剩余/展示
// 按钮)。切片页只负责 DOM
// 与点击发包 (攻/休切换发
// 34/1、召回发 34/2、拉
// 列表 35/1、展示切换发
// 35/2); 旧 RolePetView
// 打开拉 35/1, live 打开
// 同旧拉 35/1。行标签为
// 本层 gloss + 已核旧语言
// 文案 (休息中/攻击中/展
// 示/不展示/剩余时间：/
// 激活后属性加成), 配置未
// 注入时圣宠行透出未加载,
// attr 属性名未接入只透出
// type/value 原始对。

import { petGroupState,
         petStateLabel,
         PET_TITLE,
         PET_REMAIN_LABEL,
         PET_INACTIVE_LABEL }
  from "./pet_setting.mjs";

export function petSettingPanelStateFor({
    petSetting = null, tables = null,
    open = false, selectedType = null,
    propPetState = 0, pickUpPet = null,
    serverTimeMs = null,
    localPetState = 0,
  } = {}) {
  const store = petSetting;
  if (tables && store && !store._conf)
    store.setConfProviders({
      lootPetRows: () =>
        tables.lootPetRows(),
      lootPetRow: (id) =>
        tables.lootPetRow(id),
    });
  const petNum = store?.petNum ?? 0;
  const group = petGroupState({
    petNum, propPetState,
    localPetState });
  const rows = store
    ? store.petRows(serverTimeMs,
                    pickUpPet)
    : null;
  const petRows = (rows ?? []).map(
    (r) => ({
      type: r.cfg.type,
      id: r.cfg.id,
      name: r.cfg.PetName
        || `圣宠${r.cfg.type}`,
      icon: r.cfg.icon,
      nameIcon: r.cfg.nameIcon,
      petStr: r.cfg.PetStr,
      attr: r.cfg.attr,
      entryId: r.entry?.id ?? null,
      active: r.active,
      remainSec: r.remainSec,
      shown: r.shown,
      goOutLabel: r.goOutLabel,
      goOutSendId: r.goOutSendId,
      goOutVisible: r.goOutVisible,
      selected: selectedType != null
        && r.cfg.type === selectedType,
      display: `${r.cfg.PetName
            || `圣宠${r.cfg.type}`}`
        + ` ${r.cfg.PetStr}`
        + (r.active
            ? ` ${PET_REMAIN_LABEL}`
              + `${r.remainSec}s`
              + `${r.shown
                  ? " [展示中]" : ""}`
            : ` ${PET_INACTIVE_LABEL}`),
    }));
  const selected = petRows.find(
    (r) => r.selected)
    ?? petRows[0] ?? null;
  const pickUp = store && pickUpPet
    ? store.pickUpPetView(pickUpPet)
    : null;
  const summaryText = !store?.loaded
    ? "宠物未下发(34/1数量/"
      + "35/1圣宠列表)"
    : `宠物${petNum}只`
      + `${group.visible
          ? ` ${group.label
              ?? petStateLabel(
                   group.petState)
              ?? ""}`
          : " 宠物组隐藏"}`
      + ` 圣宠条目${store.entries()
          .length}类`
      + `${pickUp
          ? ` 展示:${pickUp.name
              ?? pickUp.id}`
          : ""}`;
  const detailText = !tables
    ? "宠物配置未加载"
    : rows
      ? `${PET_TITLE}配置${rows.length}类`
        + `${selected
            ? ` 选中:${selected.name}`
              + ` attr[${selected.attr
                  .map((a) =>
                    `${a.type}:${a.value}`)
                  .join(",")}]`
            : ""}`
      : "lootPetConfig 缺失";
  const signature = JSON.stringify([
    open, summaryText, detailText,
    group.visible, group.petState,
    group.label, group.autoSend,
    petRows.map((r) => r.display
      + "|" + r.goOutLabel
      + "|" + r.goOutVisible),
  ]);
  return { open, petNum,
           groupVisible: group.visible,
           petState: group.petState,
           petStateLabel: group.label,
           autoSend: group.autoSend,
           petRows, selected,
           pickUp,
           summaryText, detailText,
           loaded: !!store?.loaded,
           listLoaded:
             !!store?.listLoaded,
           configLoaded: !!rows,
           signature };
}
