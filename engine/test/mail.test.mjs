// 邮件 sys50: 合成包 + 零区 fixture 真实 50/1 回放验证
// (布局核 main.min MailMgr/MailData/MailView)。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { Writer, Reader, decodeClientPacket, decodeServerPacket,
         encodeMailRead, encodeMailDelete, encodeMailClaimAttach,
         encodeMailDeleteCompleted, encodeMailClaimAll,
         encodeMailDeleteBatch } from "../src/codec.mjs";
import { MailStore, mailStateLabel, filterMail } from "../src/mail.mjs";
import { mailPanelStateFor } from "../src/mail_panel.mjs";
import { GameSession } from "../src/session.mjs";

const readerOf = (w) => new Reader(w.bytes());
// userItem 最小写包 (字段序同 bag.test writeItem)
function writeItem(w, o = {}) {
  const it = { series: 1.5, wItemId: 394, btCount: 3, ...o };
  w.f64(it.series).u16(it.wItemId).u8(0).u8(0).u32(it.btCount)
   .u8(0).u8(0).u16(0).u16(0).u32(0);
  for (let i = 0; i < 5; i++) w.u32(0);
  w.u32(0).u8(0).i8(0).u16(0).u8(0).i8(0).u8(0).u16(0)
   .string("").string("").string("");
  return it;
}
const mailW = (w, m) => {
  w.f64(m.id).u32(m.resource ?? 0).string(m.title)
   .string(m.content ?? "").u32(m.time).i8(m.status)
   .i8(m.items?.length ?? 0);
  for (const it of m.items ?? []) {
    w.i8(it.type ?? 0);
    writeItem(w, it);
  }
  return w;
};
const M = (id, extra = {}) => ({
  id, title: `邮件${id}`, content: "正文", time: 1700000000 + id,
  status: 0, items: [], ...extra,
});
const listW = (flag, mails) => {
  const w = new Writer().i8(flag).i8(mails.length);
  for (const m of mails) mailW(w, m);
  return readerOf(w);
};

test("50/1 列表 flag0 清表/非0 追加, 附件 userItem, 计数器不清", () => {
  const store = new MailStore();
  const ev = store.apply(50, 1, listW(0, [
    M(1, { items: [{ wItemId: 394, btCount: 2 }] }),
    M(2, { status: 1 }),
    M(3, { status: 2, items: [{ type: 1, wItemId: 4, btCount: 100 }] }),
  ]));
  assert.equal(ev.type, "mail-list");
  assert.equal(ev.cleared, true);
  assert.equal(store.size, 3);
  assert.equal(store.get(1).items[0].item.wItemId, 394);
  assert.equal(store.get(3).items[0].type, 1);
  assert.equal(store.getNoReadNum(), 1);
  assert.equal(store.getCanGetNum(), 1);
  assert.equal(store.getComNum(), 1);
  assert.equal(store.getCompleteNum(), 2); // 已读无附件+已领有附件
  assert.equal(store.isHaveRed(), 1);
  assert.equal(store.isHaveRed2(1), 1);
  assert.equal(store.isHaveRed2(2), 0);
  assert.deepEqual(store.sorted().map((m) => m.id), [3, 2, 1]);
  // flag 非 0 追加合并, 同 id 覆盖但计数器重复 ++ (旧怪癖)
  const noReadBefore = store.noRead;
  store.apply(50, 1, listW(1, [M(1), M(4)]));
  assert.equal(store.size, 4);
  assert.equal(store.noRead, noReadBefore + 2);
  // flag0 清表不清计数器
  store.apply(50, 1, listW(0, []));
  assert.equal(store.size, 0);
  assert.equal(store.noRead, noReadBefore + 2);
  assert.equal(store.getNoReadNum(), 0);
});

test("50/2 新邮件推送 + 状态文案 + filterMail", () => {
  const store = new MailStore();
  const ev = store.apply(50, 2, readerOf(mailW(new Writer(),
    M(9, { items: [{}] }))));
  assert.equal(ev.type, "mail-new");
  assert.equal(store.newMail.id, 9);
  assert.equal(store.loaded, true);
  assert.equal(mailStateLabel(M(1)), "未读");
  assert.equal(mailStateLabel(M(1, { status: 1 })), "已读");
  assert.equal(mailStateLabel(M(1, { items: [{}] })), "未领");
  assert.equal(mailStateLabel(M(1, { status: 1, items: [{}] })), "未领");
  assert.equal(mailStateLabel(M(1, { status: 2, items: [{}] })), "已领");
  const old = M(1, { status: 1, time: 1000 });
  assert.equal(filterMail(old, 1000 + 604800), 0);
  assert.equal(filterMail(old, 1000 + 604799), 1);
  assert.equal(filterMail(M(1, { time: 1000 }), 1000 + 604800), 1);
});

test("50/4 领取回包置已领/未读透出 markReadIds/清 deleteIds", () => {
  const store = new MailStore();
  store.apply(50, 1, listW(0, [
    M(1, { items: [{}] }),               // 未读带附件
    M(2, { status: 1, items: [{}] }),    // 已读带附件
  ]));
  store.deleteIds = [99];
  const w = new Writer().u16(3).f64(1).f64(2).f64(404);
  const ev = store.apply(50, 4, readerOf(w));
  assert.equal(ev.type, "mail-attach-claimed");
  assert.deepEqual(ev.claimedIds, [1, 2]);
  assert.deepEqual(ev.markReadIds, [1]);
  assert.equal(store.get(1).status, 2);
  assert.equal(store.get(2).status, 2);
  assert.deepEqual(store.deleteIds, []);       // setter 怪癖
  assert.deepEqual(store.getAttachIds, [1, 2, 404]);
  assert.equal(store.canGet, 0);               // 按回包个数减到底
  // 空回包不更新 getAttachIds
  store.apply(50, 4, readerOf(new Writer().u16(0)));
  assert.deepEqual(store.getAttachIds, [1, 2, 404]);
});

test("50/3 u16 与 50/6 i8 删除回包折叠, 未知 msg 透出 null", () => {
  const store = new MailStore();
  store.apply(50, 1, listW(0, [M(1), M(2, { status: 1 }), M(3)]));
  const ev = store.apply(50, 3,
    readerOf(new Writer().u16(2).f64(1).f64(404)));
  assert.deepEqual(ev.removedIds, [1]);
  assert.equal(store.size, 2);
  const ev6 = store.apply(50, 6,
    readerOf(new Writer().i8(1).f64(3)));
  assert.equal(ev6.source, 6);
  assert.deepEqual(ev6.removedIds, [3]);
  assert.equal(store.size, 1);
  assert.equal(store.apply(50, 5, readerOf(new Writer())), null);
  assert.equal(store.apply(49, 1, readerOf(new Writer())), null);
});

test("邮件发送编码 6 条布局 (50/1 先 state 后 id, 50/6 count u8)", () => {
  const dec = (bytes) => decodeClientPacket(bytes);
  let d = dec(encodeMailRead(1, 0, 123.5));
  assert.deepEqual([d.sys, d.msg, d.payload.u8(), d.payload.f64()],
    [50, 1, 1, 123.5]);
  d = dec(encodeMailDelete(1, 0, 7));
  assert.deepEqual([d.msg, d.payload.f64()], [2, 7]);
  d = dec(encodeMailClaimAttach(1, 0, 8));
  assert.deepEqual([d.msg, d.payload.f64()], [3, 8]);
  assert.equal(dec(encodeMailDeleteCompleted(1, 0)).msg, 4);
  assert.equal(dec(encodeMailClaimAll(1, 0)).msg, 5);
  d = dec(encodeMailDeleteBatch(1, 0, [11, 22]));
  assert.deepEqual([d.msg, d.payload.u8(), d.payload.f64(),
    d.payload.f64()], [6, 2, 11, 22]);
});

test("会话邮件 API 校验/门槛/50/4 自动补发标已读", () => {
  const sent = [], events = [];
  const ses = new GameSession({ send: (b) => sent.push(b),
    onEvent: (e) => events.push(e) });
  assert.throws(() => ses.readMail(1), /state/);
  ses.state = "in-game"; ses.salt = 1;
  assert.throws(() => ses.readMail(0), RangeError);
  assert.throws(() => ses.deleteMails(new Array(256).fill(1)),
    RangeError);
  assert.equal(ses.claimAllMailAttach(), false);   // 列表空不发
  assert.equal(ses.deleteCompletedMails(), false);
  assert.equal(ses.deleteMails([]), false);
  ses.mail.apply(50, 1, listW(0, [
    M(1, { items: [{}] }), M(2, { status: 1 }),
  ]));
  assert.equal(ses.readMail(2), false);            // 已读不发包
  assert.equal(ses.readMail(1), true);
  assert.equal(ses.mail.get(1).status, 1);         // 本地同步
  assert.equal(ses.claimAllMailAttach(), true);    // 可领>0
  assert.equal(ses.deleteCompletedMails(), true);  // 已读无附件
  ses.deleteMail(2);
  ses.claimMailAttach(1);
  // 50/4 回包: 未读邮件被领自动补发 50/1
  ses.mail.apply(50, 2, readerOf(mailW(new Writer(),
    M(5, { items: [{}] }))));
  const ev = ses._dispatch(50, 4,
    readerOf(new Writer().u16(1).f64(5)));
  assert.equal(ev.type, "mail-attach-claimed");
  assert.equal(ses.mail.get(5).status, 2);
  const msgs = sent.map((b) => decodeClientPacket(b).msg);
  assert.deepEqual(msgs, [1, 5, 4, 2, 3, 1]);
});

test("邮件面板行/选中详情/摘要/未加载态 + >120 清理挑选", () => {
  const empty = mailPanelStateFor({ mail: new MailStore(),
                                    open: true });
  assert.equal(empty.loaded, false);
  assert.equal(empty.summaryText, "邮件未加载");
  const store = new MailStore();
  store.apply(50, 1, listW(0, [
    M(1, { title: "旧邮件", items: [{ wItemId: 394, btCount: 2 }] }),
    M(2, { title: "新邮件", status: 1 }),
  ]));
  const panel = mailPanelStateFor({ mail: store, open: true });
  assert.equal(panel.loaded, true);
  assert.match(panel.rows[0].display, /新邮件/);
  assert.equal(panel.selected.id, 2);              // 默认最新
  assert.equal(panel.canClaimAll, true);
  assert.equal(panel.canDeleteCompleted, true);
  assert.match(panel.summaryText, /邮件 2\/150 未读 1 可领 1/);
  const sel = mailPanelStateFor({ mail: store, open: true,
                                  selectedId: 1 });
  assert.equal(sel.selected.items[0].display, "物品394 x2");
  // >120: 从最旧挑已读无附件, 未读/带附件不动
  const big = new MailStore();
  const mails = [];
  for (let i = 1; i <= 125; i++)
    mails.push(M(i, { status: i <= 3 ? 0 : 1,
                      items: i === 4 ? [{}] : [] }));
  big.apply(50, 1, listW(0, mails.slice(0, 100)));
  big.apply(50, 1, listW(1, mails.slice(100)));
  assert.equal(big.size, 125);
  assert.deepEqual(big.overflowCleanupIds(), [5, 6, 7, 8, 9]);
});

test("零区 fixture 真实 50/1 一条恰好读完 (GM 邮件带附件)", () => {
  const r = JSON.parse(fs.readFileSync(
    new URL("../fixtures/capture-zero-20261222.json", import.meta.url),
    "utf8"));
  const frames = r.fixtureA.filter((f) => f.dir === "S" && f.sys === 50);
  assert.equal(frames.length, 1);
  const store = new MailStore();
  const d = decodeServerPacket(Buffer.from(frames[0].hex, "hex"),
    r.groups.A.salt);
  const ev = store.apply(d.sys, d.msg, d.payload);
  assert.equal(ev.type, "mail-list");
  assert.equal(ev.flag, 0);
  assert.equal(ev.count, 1);
  assert.equal(d.payload.remaining, 0);
  const mail = ev.mails[0];
  assert.equal(mail.title, "GM邮件");
  assert.equal(mail.status, 2);                    // 已领
  assert.equal(mail.items.length, 1);
  assert.equal(mail.items[0].type, 0);
  assert.equal(mail.items[0].item.wItemId, 301);
  assert.equal(mail.items[0].item.btCount, 999);
  assert.equal(store.getNoReadNum(), 0);
  assert.equal(store.getCanGetNum(), 0);
});
