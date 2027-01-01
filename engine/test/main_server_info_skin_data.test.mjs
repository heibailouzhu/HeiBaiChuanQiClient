// mainServerInfo 目录一皮肤 1:1 数据赋值测试:
// MainServerInfoWinSkin, check
// mainserverinfo=sample[0-2|-empty]。
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  MAIN_SERVER_INFO_SKINS,
  MAIN_SERVER_INFO_TITLE,
  composeMainServerInfo,
  mainServerInfoSkinData,
  mainServerInfoPlainText,
  applyMainServerInfoSkinData,
  mainServerInfoSkinSignature,
} from "../src/main_server_info_skin_data.mjs";
import { ConfigTables }
  from "../src/config_tables.mjs";

// 合成配置 (真实表五键 1/8/25/50/85 同形)
const CONF = {
  50: { openserverday: 50, ServerInfo: "版50" },
  8: { openserverday: 8, ServerInfo: "版8" },
  25: { openserverday: 25, ServerInfo: "版25" },
  1: { openserverday: 1, ServerInfo: "版1" },
  85: { openserverday: 85, ServerInfo: "版85" },
};
const open = (params) => mainServerInfoSkinData({
  event: "open",
  prev: mainServerInfoSkinData({ event: "initUI" }),
  params });

test("皮肤元数据: 660x677/宿主/引用数", () => {
  const m = MAIN_SERVER_INFO_SKINS.MainServerInfoWinSkin;
  assert.equal(Object.keys(MAIN_SERVER_INFO_SKINS).length, 1);
  assert.equal(m.width, 660);
  assert.equal(m.height, 677);
  assert.equal(m.host, "app.MainServerInfoWin");
  assert.equal(m.exmlRefs, 0);
  assert.equal(m.jsRefs, 1);
  const d = mainServerInfoSkinData({});
  assert.equal(d.branch, "empty");
  assert.equal(d.unassigned, 3);
  assert.equal(d.parts.title.text, "");
});

test("initUI: default7+标题区服信息, content 不赋", () => {
  const d = mainServerInfoSkinData({ event: "initUI" });
  assert.equal(d.branch, "MainServerInfoWin.initUI");
  assert.equal(d.currentState, "default7");
  assert.equal(d.title, MAIN_SERVER_INFO_TITLE);
  assert.equal(d.parts.title.text, "区服信息");
  assert.equal(d.parts.dragDropUI.state, "default7");
  assert.equal(d.unassigned, 1);
});

test("open 全字段: 服务器/天数绿字/合服/版本25", () => {
  const d = open({ serverID: 2, sectionOpenDay: 30,
    combineServerCount: 1, serverInfoConfig: CONF });
  assert.equal(d.textFlow,
    "当前服务器：S2\n\n"
    + "开服天数：第|C:0x28ee01&T:30|天\n\n"
    + "当前合服次数：1\n\n" + "版25");
  assert.equal(d.pickedKey, "25");
  assert.equal(d.parts.contentLabel.text,
    "当前服务器：S2\n\n开服天数：第30天\n\n"
    + "当前合服次数：1\n\n版25");
  assert.equal(d.unassigned, 0);
});

test("合服行门槛: 天数<8 不拼, =8 拼且版8", () => {
  const a = composeMainServerInfo({ serverID: 1,
    sectionOpenDay: 7, combineServerCount: 3,
    serverInfoConfig: CONF });
  assert.ok(!a.text.includes("合服"));
  assert.equal(a.pickedKey, "1");
  const b = composeMainServerInfo({ serverID: 1,
    sectionOpenDay: 8, combineServerCount: 3,
    serverInfoConfig: CONF });
  assert.ok(b.text.includes("当前合服次数：3"));
  assert.equal(b.pickedKey, "8");
});

test("三字段全 0: 只剩版本文, 天数 0 无版", () => {
  const d = open({ serverInfoConfig: CONF });
  assert.equal(d.textFlow, "");
  assert.equal(d.pickedKey, null);
  const e = open({ sectionOpenDay: 90,
    serverInfoConfig: CONF });
  assert.ok(e.textFlow.endsWith("版85"));
  assert.ok(!e.textFlow.includes("当前服务器"));
});

test("枚举序覆盖: 后合格者胜非最大阈值", () => {
  // 非整数键按插入序: b 阈值低但排后覆盖 a
  const conf = {
    a: { openserverday: 20, ServerInfo: "A" },
    b: { openserverday: 5, ServerInfo: "B" },
  };
  const r = composeMainServerInfo({
    sectionOpenDay: 30, serverInfoConfig: conf });
  assert.equal(r.pickedKey, "b");
  assert.ok(r.text.endsWith("B"));
});

test("缺表不抛记 missing, 行 null 抛错保旧值", () => {
  const d = open({ serverID: 1, sectionOpenDay: 3 });
  assert.equal(d.configMissing, true);
  assert.ok(d.pendingSegments
    .includes("serverInfoConfigMissing"));
  assert.ok(d.textFlow.includes("当前服务器：S1"));
  const bad = open({ sectionOpenDay: 3,
    serverInfoConfig: { 1: null } });
  assert.equal(bad.threw, true);
  assert.equal(bad.throwStage, "ServerInfoConfigRow");
  assert.equal(bad.parts.contentLabel.text, "");
});

test("ServerInfo 缺失拼 undefined 照录", () => {
  const r = composeMainServerInfo({
    sectionOpenDay: 3,
    serverInfoConfig: { 1: { openserverday: 1 } } });
  assert.ok(r.text.endsWith("undefined"));
});

test("close: arguments 数组+$onClose+destroy", () => {
  const d = mainServerInfoSkinData({ event: "close" });
  assert.equal(d.closed, true);
  assert.equal(d.dragDestroyed, true);
  assert.deepEqual(d.effects,
    ["closeArgsArray", "onClose", "dragDropUIDestroy"]);
});

test("config_tables: serverInfoConf 缺表 null/有表透出", () => {
  assert.equal(new ConfigTables({}).serverInfoConf, null);
  const t = new ConfigTables({ ServerInfoConfig: CONF });
  assert.equal(t.serverInfoConf, CONF);
  assert.equal(new ConfigTables(
    { ServerInfoConfig: {} }).serverInfoConf
    && Object.keys(new ConfigTables(
      { ServerInfoConfig: {} }).serverInfoConf).length, 0);
});

test("apply 落绘制清单 + 签名", () => {
  const d = open({ serverID: 2, sectionOpenDay: 30,
    combineServerCount: 1, serverInfoConfig: CONF });
  const list = { items: [
    { id: "dragDropUI", tag: "UIViewFrame",
      path: "dragDropUI", visible: true },
    { id: "title", tag: "Label", path: "title",
      visible: true, label: { text: "" } },
    { id: "contentLabel", tag: "Label",
      path: "g/contentLabel", visible: true,
      label: { text: "" } },
  ] };
  const stats = applyMainServerInfoSkinData(list, d, {});
  assert.equal(stats.unassigned, 0);
  assert.deepEqual(stats.hostMissing, []);
  assert.equal(list.items[1].label.text, "区服信息");
  assert.ok(list.items[2].label.text.includes("版25"));
  assert.equal(list.items[2].runtimeData.pickedKey, "25");
  assert.ok(mainServerInfoSkinSignature(d)
    .includes("MainServerInfoWin.open"));
  assert.equal(mainServerInfoPlainText(null), "");
});
