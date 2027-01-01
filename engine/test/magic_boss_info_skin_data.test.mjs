// boss 目录剩余三皮肤 1:1 数据赋值测试:
// MagicBossInfoShowView/View2 归属 Boss 血条,
// check magicbossinfo=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAGIC_BOSS_INFO_SKINS,
  MAGIC_BOSS_INFO_COLORS,
  magicBossInfoSkinData,
  magicBossInfoListItemsFor,
  applyMagicBossInfoSkinData,
  magicBossInfoSkinSignature,
} from "../src/magic_boss_info_skin_data.mjs";

const skin1 = (event = "initUI", params = {}) =>
  magicBossInfoSkinData({
    skin: "MagicBossInfoShowSkin", event, params });
const skin2 = (event = "initUI", params = {}) =>
  magicBossInfoSkinData({ event, params });
const skin3 = (event = "initUI", params = {}) =>
  magicBossInfoSkinData({
    skin: "MagicBossInfoShowSkin3", event, params });
const ev = (d, event, params = {}) =>
  magicBossInfoSkinData({
    skin: d.skinName, event, prev: d, params });

test("皮肤元数据: 三皮肤/宿主/引用数/尺寸/缺部件", () => {
  assert.equal(
    Object.keys(MAGIC_BOSS_INFO_SKINS).length, 3);
  const a = MAGIC_BOSS_INFO_SKINS.MagicBossInfoShowSkin;
  assert.equal(a.host, "app.MagicBossInfoShowView");
  assert.equal(a.width, 605);
  assert.equal(a.height, 216);
  assert.equal(a.exmlRefs, 0);
  assert.equal(a.jsRefs, 1);
  assert.equal(a.parts.bossName.text, "白野猪");
  assert.equal(a.parts.playerHpLabel, undefined);
  assert.equal(a.parts.btnBOSS, undefined);
  assert.equal(a.parts.btnPlayer, undefined);
  const b = MAGIC_BOSS_INFO_SKINS.MagicBossInfoShowSkin2;
  assert.equal(b.width, 645);
  assert.equal(b.height, 600);
  assert.ok(b.parts.btnBOSS);
  assert.ok(b.parts.playerHpLabel);
  const c = MAGIC_BOSS_INFO_SKINS.MagicBossInfoShowSkin3;
  assert.equal(c.host, "app.MagicBossInfoShowView2");
  assert.equal(c.width, 605);
  assert.equal(c.height, 180);
  assert.equal(c.parts.bossAvatar.source, "m_m_lock_2");
  assert.equal(c.parts.bossHpLabel.text, "58/199");
  assert.equal(c.parts.btnBOSS, undefined);
});

test("initUI 两组隐藏, 旧占位文残留", () => {
  const d = skin2();
  assert.equal(d.parts.gpBoss.visible, false);
  assert.equal(d.parts.gpPlayer.visible, false);
  assert.equal(d.parts.bossHpBar.value, 0);
  assert.equal(d.unassigned, 10);
});

test("Skin open 首行 btnPlayer 缺失抛错, 绑定全不执行", () => {
  const d = ev(skin1(), "open");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage, "open.btnPlayer.filters");
  assert.equal(d.btnBossMc, false);
  assert.ok(!d.effects.some(
    (e) => e.includes("post_49_3")));
});

test("Skin2 open 置灰+播 bossMc+四路绑定", () => {
  const d = ev(skin2(), "open");
  assert.equal(d.threw, false);
  assert.equal(d.btnPlayerGray, true);
  assert.equal(d.btnBossMc, true);
  assert.ok(d.effects.some(
    (e) => e.includes("post_49_3")));
  assert.ok(d.effects.some(
    (e) => e.includes("PLAYER_PK_MODE")));
});

test("updateBossInfo 最后命中非宠物胜, 头像/品质色", () => {
  const d = ev(skin2(), "updateBossInfo");
  // 样本: 教主(9001)后小怪(9002)覆盖, 宠物跳过
  assert.equal(d.bossRecog, 102);
  assert.equal(d.parts.bossName.text, "合成小怪");
  assert.equal(d.parts.bossAvatar.source, "monhead30001");
  assert.equal(d.parts.bossName.textColor,
    MAGIC_BOSS_INFO_COLORS.NAME_WHITE);
  assert.equal(d.parts.gpBoss.visible, true);
});

test("updateBossInfo 品质5取 GOODS_COLOR[4], 血取 min", () => {
  const d = ev(skin2(), "updateBossInfo", {
    entities: [{ recog: 101, charName: "合成教主",
      actorId: 9001, hp: 250000, maxHp: 200000 }],
  });
  assert.equal(d.parts.bossHpBar.value, 200000);
  assert.equal(d.parts.bossHpBar.maximum, 200000);
  assert.equal(d.parts.bossHpBar.labelFunction,
    "overLength");
  assert.equal(d.parts.bossName.textColor,
    MAGIC_BOSS_INFO_COLORS.GOODS_COLOR[4]);
});

test("updateBossInfo 无命中整段残留; Dead 无怪才隐藏", () => {
  let d = ev(skin2(), "updateBossInfo", { entities: [] });
  assert.equal(d.parts.gpBoss.visible, false);
  assert.equal(d.bossRecog, undefined);
  d = ev(d, "updateBossDead", { entities: [] });
  assert.equal(d.parts.gpBoss.visible, false);
  const d2 = ev(skin2(), "updateBossInfo");
  const d3 = ev(d2, "updateBossDead");
  assert.equal(d3.parts.gpBoss.visible, true);
});

test("updatePlayerData 他人归属: 去灰播Mc/沙巴克行会", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "updatePlayerData");
  assert.equal(d.recog, 201);
  assert.equal(d.btnPlayerGray, false);
  assert.equal(d.btnPlayerMc, true);
  assert.equal(d.isPlayMc, true);
  assert.equal(d.parts.gpPlayer.visible, true);
  assert.equal(d.parts.playerName.text, "合成归属者");
  assert.equal(d.parts.playerAvatar.source, "name_1_0");
  assert.equal(d.parts.playerGuild.text,
    "<合成行会>(沙巴克)");
  assert.equal(d.parts.playerHpLabel.text, "8888/9999");
  // 异 ZY 且无宣战上下文 -> pkTextColor 白
  assert.equal(d.parts.playerName.textColor,
    MAGIC_BOSS_INFO_COLORS.NAME_WHITE);
});

test("updatePlayerData 血不取 min, labelFunction 原样形", () => {
  const d = ev(skin2(), "updatePlayerData", {
    belong: { isBelong: 1, recog: 201,
      playerName: "甲", guildName: "", isSbk: 0,
      job: 2, sex: 1, currentHp: 12000, maxHp: 9999 },
  });
  assert.equal(d.parts.playerHpBar.value, 12000);
  assert.equal(d.parts.playerHpBar.maximum, 9999);
  assert.equal(d.parts.playerHpBar.labelFunction, "plain");
  assert.equal(d.parts.playerGuild.text, "");
});

test("updatePlayerData isBelong=0 隐藏清 recog 旧文残留", () => {
  let d = ev(skin2(), "updatePlayerData");
  d = ev(d, "updatePlayerData", {
    belong: { isBelong: 0, recog: 0 } });
  assert.equal(d.recog, 0);
  assert.equal(d.parts.gpPlayer.visible, false);
  assert.equal(d.parts.playerName.text, "合成归属者");
});

test("updatePlayerData 本人归属保持灰不播Mc, PK色", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "updatePlayerData", {
    belong: { isBelong: 1, recog: 999,
      playerName: "本人", guildName: "会", isSbk: 0,
      job: 0, sex: 0, currentHp: 1, maxHp: 2 },
    self: { recog: 999, propSet: { actorId: 999,
      zyId: 1, guildId: 7, pkState: 0, pkValue: 80 } },
  });
  assert.equal(d.btnPlayerGray, true);
  assert.equal(d.btnPlayerMc, false);
  assert.equal(d.parts.playerName.textColor,
    MAGIC_BOSS_INFO_COLORS.NAME_YELLOW);
  assert.equal(d.parts.playerGuild.text, "<会>");
});

test("updatePlayerData 本人无 propSet 早退 visible 不动", () => {
  const d = ev(skin2(), "updatePlayerData", {
    belong: { isBelong: 1, recog: 999,
      playerName: "本人", guildName: "", isSbk: 0,
      job: 0, sex: 0, currentHp: 1, maxHp: 2 },
    self: { recog: 999, propSet: null },
  });
  assert.equal(d.parts.gpPlayer.visible, false);
  assert.equal(d.parts.playerName.text, "");
});

test("Skin updatePlayerData 首行 btnPlayer 缺失整段抛", () => {
  const d = ev(skin1(), "updatePlayerData");
  assert.equal(d.threw, true);
  assert.equal(d.throwStage,
    "updatePlayerData.btnPlayer.filters");
  assert.equal(d.parts.gpPlayer.visible, false);
});

test("stopPlayerMc 误置 isPlayMc 永不重播", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "updatePlayerData");
  assert.equal(d.btnPlayerMc, true);
  d = ev(d, "onClick", { which: "btnBOSS" });
  assert.equal(d.btnPlayerMc, false);
  assert.equal(d.isPlayMc, true);
  assert.ok(d.effects.some((e) => e.includes("edcwsp")));
  d = ev(d, "updatePlayerData");
  assert.equal(d.btnPlayerMc, false);
  assert.equal(d.btnPlayerGray, false);
});

test("onClickPK 无归属提示147, snatch 保持待 PK 模式", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "onClick", { which: "btnPlayer" });
  assert.equal(d.snatchPlayer, true);
  assert.ok(d.effects.some(
    (e) => e.includes("暂时没有归属者")));
  d = ev(d, "updatePkMode", { mode: 1 });
  assert.equal(d.snatchPlayer, false);
});

test("onClickPK 他人发包透出停两Mc; 本人提示146", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "updatePlayerData");
  d = ev(d, "onClick", { which: "btnPlayer" });
  assert.equal(d.lockTarget, 201);
  assert.ok(d.effects.some((e) => e.includes("post_pk")));
  assert.equal(d.btnBossMc, false);
  let s = ev(skin2(), "updatePlayerData", {
    belong: { isBelong: 1, recog: 999,
      playerName: "本人", guildName: "", isSbk: 0,
      job: 0, sex: 0, currentHp: 1, maxHp: 2 } });
  s = ev(s, "onClickPK");
  assert.ok(s.effects.some(
    (e) => e.includes("本人是归属者无法攻击")));
  assert.equal(s.lockTarget, null);
});

test("setNameTxtColor 阵营同蓝异橙/关注好友色", () => {
  const camp = ev(skin2(), "updatePlayerData", {
    context: { getAACamp: true } });
  assert.equal(camp.parts.playerName.textColor,
    MAGIC_BOSS_INFO_COLORS.NAME_ORANGE);
  const friend = ev(skin2(), "updatePlayerData", {
    context: { concernFriend: { color: 12345 } } });
  assert.equal(friend.parts.playerName.textColor, 12345);
  assert.equal(friend.parts.playerGuild.textColor, 12345);
});

test("close 重绑非解绑, isPlayMc/旧文不重置", () => {
  let d = ev(skin2(), "open");
  d = ev(d, "updatePlayerData");
  d = ev(d, "close");
  assert.equal(d.btnBossMc, false);
  assert.equal(d.btnPlayerMc, false);
  assert.equal(d.isPlayMc, true);
  assert.equal(d.parts.playerName.text, "合成归属者");
  assert.ok(d.effects.some((e) => e.includes("重绑")));
  const s = ev(skin1(), "close");
  assert.ok(s.pendingSegments.includes(
    "closeRebindMissingPart"));
});

test("View2 open 六路绑定+立即 seek, 头像色不赋值", () => {
  const d = ev(skin3(), "open", {
    entities: [{ recog: 101, charName: "合成教主",
      actorId: 9001, hp: 123456, maxHp: 200000,
      monsterAscriptionId: 55 }],
  });
  assert.equal(d.currBossRecog, 101);
  assert.equal(d.currBossId, 9001);
  assert.equal(d.currBelongId, 55);
  assert.equal(d.parts.gpBoss.visible, true);
  assert.equal(d.parts.bossAvatar.source, "m_m_lock_2");
  assert.equal(d.parts.bossName.textColor, null);
  assert.equal(d.parts.bossHpLabel.text, "12.3万/20万");
  assert.ok(d.effects.some(
    (e) => e.includes("send_7_15(55,9001)")));
});

test("View2 seek 无怪两组隐藏; 归属 id 相同不重发", () => {
  let d = ev(skin3(), "open", { entities: [] });
  assert.equal(d.parts.gpBoss.visible, false);
  assert.equal(d.parts.gpPlayer.visible, false);
  const ent = [{ recog: 101, charName: "合成教主",
    actorId: 9001, hp: 1, maxHp: 2,
    monsterAscriptionId: 55 }];
  d = ev(skin3(), "open", { entities: ent });
  const before = d.effects.filter(
    (e) => e.includes("send_7_15")).length;
  d = ev(d, "updateBossInfo", { entities: ent });
  assert.equal(d.effects.filter(
    (e) => e.includes("send_7_15")).length, before);
});

test("View2 updatePlayerData 守卫: 错 bossid/isBelong0 忽略", () => {
  const ent = [{ recog: 101, charName: "合成教主",
    actorId: 9001, hp: 1, maxHp: 2,
    monsterAscriptionId: 55 }];
  let d = ev(skin3(), "open", { entities: ent });
  d = ev(d, "updatePlayerData", {
    belong: { isBelong: 1, recog: 201, nBossid: 9002,
      playerName: "甲", guildName: "", isSbk: 0,
      job: 1, sex: 0, currentHp: 1, maxHp: 2 } });
  assert.equal(d.parts.gpPlayer.visible, false);
  d = ev(d, "updatePlayerData");
  assert.equal(d.parts.gpPlayer.visible, true);
  assert.equal(d.currBelongRecog, 201);
  assert.equal(d.parts.playerName.textColor, null);
  d = ev(d, "updatePlayerData", {
    belong: { isBelong: 0, recog: 0, nBossid: 9001 } });
  assert.equal(d.parts.gpPlayer.visible, true);
});

test("View2 onMonsterShow 已认领跳过, 消失重 seek", () => {
  const ent = [
    { recog: 101, charName: "合成教主", actorId: 9001,
      hp: 1, maxHp: 2, monsterAscriptionId: 0 },
    { recog: 104, charName: "合成教主二", actorId: 9001,
      hp: 3, maxHp: 4, monsterAscriptionId: 0 }];
  let d = ev(skin3(), "open", { entities: ent });
  d = ev(d, "onMonsterShow",
    { recog: 104, entities: ent });
  assert.equal(d.currBossRecog, 101);
  d = ev(d, "onMonsterDisappear",
    { recog: 101, entities: [ent[1]] });
  assert.equal(d.currBossRecog, 104);
});

test("View2 updatePlayerHp 在场刷不在场残留", () => {
  const ent = [{ recog: 101, charName: "合成教主",
    actorId: 9001, hp: 1, maxHp: 2,
    monsterAscriptionId: 55 }];
  let d = ev(skin3(), "open", { entities: ent });
  d = ev(d, "updatePlayerData");
  d = ev(d, "updatePlayerHp", {
    charRoles: { 201: { recog: 201, propSet: {
      hp: 100, maxHp: 9999 } } } });
  assert.equal(d.parts.playerHpBar.value, 100);
  assert.equal(d.parts.playerHpLabel.text, "100/9999");
  d = ev(d, "updatePlayerHp", { charRoles: {} });
  assert.equal(d.parts.playerHpBar.value, 100);
});

test("apply 落绘制清单: 血条 thumb/宿主缺失/签名", () => {
  const d = ev(ev(skin2(), "open"), "updatePlayerData");
  const item = (id, tag, path, extra = {}) => ({
    id, tag, path, visible: true,
    rect: { x: 0, y: 0, width: 200, height: 20 },
    ...extra });
  const list = { items: [
    item("gpPlayer", "Group", "gpPlayer"),
    item("playerHpBar", "ProgressBar",
      "gpPlayer/playerHpBar"),
    item("thumb", "Image", "gpPlayer/playerHpBar@thumb"),
    item("playerName", "Label", "gpPlayer/playerName",
      { label: { text: "" } }),
    item("playerAvatar", "Image", "gpPlayer/playerAvatar"),
  ] };
  const stats = applyMagicBossInfoSkinData(list, d);
  assert.ok(stats.hostMissing.includes("gpBoss"));
  const thumb = list.items.find((i) => i.id === "thumb");
  assert.ok(thumb.rect.width > 0
    && thumb.rect.width < 200);
  assert.equal(list.items.find(
    (i) => i.id === "playerName").label.text, "合成归属者");
  assert.equal(magicBossInfoListItemsFor()({}), null);
  assert.notEqual(magicBossInfoSkinSignature(d), "none");
  assert.equal(magicBossInfoSkinSignature(null), "none");
});
