// Nghi thang qua may (datk.js) voi ban ca o muc rieng (khuyen mai, dev/kmtile.js): me so voi muc cua chinh no, gom ca loai chinh rieng (cb.ap.ca). Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { blank } = require('../server.js'), { taoDev } = require('../dev.js'), { soiHet } = require('../datk.js'), run = require('../maychoi.js').nap();
const [c1] = JSON.parse(run("JSON.stringify(luLoai('luoi').map(f => ({ id: f.id, m: f.m })))")), K = `ca:luoi:${c1.id}`, V = r => Math.round(r * 1e4 / c1.m);
const PHAO = { luoi: { gia: 3, bat: 2, nhip: 3, phi: 0 } }; // phao kem hon sung thuong: khong che muc vien thuong

async function mo(t, tile, phao = PHAO) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtkca-')), app = taoDev({ dir }), { q, db } = app;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), tile, phao }));
  let id = 0;
  // Mot nguoi moi, n me dat 100, me le nhan 2 lan r: ti le tra dung r%. ap: muc ghi trong bien lai (khong co: me o muc chung)
  const nguoi = (r, ap, n = 100000) => {
    id++; q("INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, 'nguoi')").run(id, 'ng' + id, 'ng' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()));
    q(`WITH RECURSIVE s(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM s WHERE i < ${n - 1})
      INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, cb, van) SELECT ?, 'm' || i, 'luoi', ? + i, '{}', 100, CASE WHEN i % 2 THEN ? ELSE 0 END, 0, 0, '{}', NULL, 0, ?, 'v' || i FROM s`).run(id, Date.now() - 3 * 864e5, 2 * r, ap ? JSON.stringify({ ap: { ...ap, rieng: true } }) : null);
    return id;
  };
  return { nguoi, thang: () => soiHet(db, run).thang.map(x => x.id).sort((a, b) => a - b) };
}

test('điểm âm: loài chỉnh riêng 92 lên 97, trả đúng 97 thì không bị nghi; trả vượt, hay mẻ mức chung và mẻ mức thấp trả 99, vẫn bị nêu', async t => {
  const m = await mo(t, { luoi: 85, [K]: V(92) }), ap = { tile: 90, ca: { [c1.id]: V(97) } };
  m.nguoi(97, ap); assert.deepEqual(m.thang(), []);
  const vuot = m.nguoi(103, ap), chung = m.nguoi(99), thap = m.nguoi(99, { tile: 85, ca: { [c1.id]: V(87) } }); assert.deepEqual(m.thang(), [vuot, chung, thap]);
});

test('điểm âm: mức chung chạm trần nên mẻ chỉ ghi loài chỉnh riêng, hay không có loài chỉnh riêng: cũng so với mức của mẻ', async t => {
  const a = await mo(t, { [K]: V(90) }); a.nguoi(99, { ca: { [c1.id]: V(99) } }); assert.deepEqual(a.thang(), []); const x = a.nguoi(99); assert.deepEqual(a.thang(), [x]);
  const b = await mo(t, { luoi: 90 }); b.nguoi(95, { tile: 95 }); assert.deepEqual(b.thang(), []); const y = b.nguoi(99, { tile: 95 }); assert.deepEqual(b.thang(), [y]);
});

test('viên pháo tính theo mức của mẻ', async t => {
  const m = await mo(t, { luoi: 85 }, { luoi: { gia: 2, bat: 2.2, nhip: 3, phi: 0 } }); // phao tra gap 1,1 lan sung thuong
  m.nguoi(107.5, { tile: 98 }); assert.deepEqual(m.thang(), []); const x = m.nguoi(112, { tile: 98 }); assert.deepEqual(m.thang(), [x]);
});

test('mẻ ghi trước khi có cb.ap.ca: loài đang chỉnh riêng tính 99%, trả vượt nữa vẫn bị nêu', async t => {
  const m = await mo(t, { luoi: 85, [K]: V(92) }); m.nguoi(97, { tile: 90 }); assert.deepEqual(m.thang(), []); const x = m.nguoi(106, { tile: 90 }); assert.deepEqual(m.thang(), [x]);
});
