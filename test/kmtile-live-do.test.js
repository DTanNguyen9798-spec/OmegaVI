// Cuoc Casino Live theo muc rieng (khuyen mai, ti le rieng) nam trong so do cua minhbach.js va cau dao dev/caudao.js: moi (tro, muc) mot nhom, so voi dung muc cua no. Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { blank } = require('../server.js'), { taoDev } = require('../dev.js'), MB = require('../minhbach.js'), CD = require('../dev/caudao.js'), LIVE = require('../live.js'), run = require('../maychoi.js').nap();
const { BAN } = require('../naprut.js'), NGAY = 864e5, VIP = Object.entries(BAN).find(([, tro]) => tro === 'longho')[0];

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmlvdo-')), app = taoDev({ dir }), { q, db } = app;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  for (let id = 1; id <= 5; id++) q("INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, ?)").run(id, 'bimat' + id, 'bimat' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), id === 5 ? 'may' : 'nguoi');
  let so = Date.now() - NGAY;
  // n van, moi van moi nguoi trong ai dat 100, van le thi moi nguoi nhan he
  const cuoc = (ban, tile, n, he, { ai = [1], tu, hoan = 0 } = {}) => {
    const dau = tu ?? so; if (tu === undefined) so += n;
    for (const pid of ai) q(`WITH RECURSIVE s(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM s WHERE i < ${n - 1})
      INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan, tile) SELECT ? + i, ?, ?, '{}', 100, CASE WHEN i % 2 THEN ? ELSE 0 END, ?, ? FROM s`).run(dau, ban, pid, he, hoan, tile);
    return dau;
  };
  const tinh = () => MB.tinh(q, run, { banThem: BAN });
  const soi = async () => { const bao = [], kq = tinh(), cd = CD.gan({ store: app, them: [{ soDo: async () => kq }], bao: (...x) => bao.push(x) }); await cd.soi(); cd.dong(); return [bao, cd.ngungTro()]; };
  const dot = () => q('SELECT tro FROM cau_dao ORDER BY tro').all().map(x => x.tro);
  return { app, q, db, cuoc, tinh, soi, dot };
}
const gon = l => l.map(x => [x.khoa, x.n, x.d, x.t]);

test('mỗi mức riêng một nhóm: cùng ván cùng mức là một quan sát, bàn VIP gộp vào trò gốc, chung khóa với ván chơi một mình; số công bố không đổi', async t => {
  const { q, cuoc, tinh } = await mo(t);
  const van = cuoc('longho', null, 2000, 194, { ai: [1, 2, 3] }), truoc = tinh();
  cuoc('longho', 94, 2000, 188, { ai: [4], tu: van }); // cung van voi nguoi o muc chung
  cuoc(VIP, 94, 300, 188, { ai: [1, 2] }); cuoc('longho', 90.5, 100, 180);
  cuoc('longho', 94, 50, 9999, { ai: [5] }); cuoc('longho', 94, 50, 100, { hoan: 1 }); // may, van hoan: khong tinh
  q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tile) VALUES(1, 'longho', 1, '{}', 100, 94)").run(); // chua chot
  q("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, cb, van) VALUES(1, 'motminh', 'longho', ?, '{}', 100, 188, 0, 1, '{}', ?, 'v1')").run(Date.now() - NGAY, JSON.stringify({ ap: { tile: 94, hu: null, rieng: true } }));
  const kq = tinh(), { rieng, ...chung } = kq.tho.longho;
  assert.deepEqual(gon(rieng).sort(), [['longho:90.5', 100, 1e4, 50 * 180], ['longho:94', 2301, 2000 * 100 + 300 * 200 + 100, 1000 * 188 + 150 * 376 + 188]]);
  assert.deepEqual(chung, truoc.tho.longho); assert.deepEqual(kq.tro, truoc.tro, 'trang công khai chỉ đo mức chung');
  // Doi ti le thi do lai tu dau, ca nhom muc rieng
  q("INSERT INTO tile_so(at, ai, tro, truoc, sau, lydo) VALUES(?, 'x', 'longho', NULL, 95, 'x')").run(Date.now()); assert.equal(tinh().tho.longho.rieng, undefined);
});

test('mức so của nhóm đúng bằng tỉ lệ máy chủ Live thật sự trả ở mức đó, cả năm trò', async t => {
  const { cuoc, tinh } = await mo(t), D = 1e6;
  const xx = Array.from({ length: 216 }, (_, i) => ({ d: [i % 6 + 1, Math.floor(i / 6) % 6 + 1, Math.floor(i / 36) + 1] }));
  const het = { roulette: Array.from({ length: 37 }, (_, n) => ({ n })), sicbo: xx, xocdia: Array.from({ length: 16 }, (_, i) => ({ d: [i & 1, i >> 1 & 1, i >> 2 & 1, i >> 3 & 1] })) };
  for (const tro of Object.keys(LIVE.LUAT)) cuoc(tro, 90, 10, 180);
  const { tho } = tinh();
  for (const tro of Object.keys(LIVE.LUAT)) {
    assert.equal(tho[tro].rieng?.[0].khoa, `${tro}:90`); const [thap, cao] = tho[tro].rieng[0].muc;
    assert.ok(thap > 80 && thap <= cao && cao < 95, `${tro}: ${thap}..${cao}`);
    if (!het[tro]) continue; // bai: mau so qua lon de dem het, muc lay tu cung bang tra
    const r = [...LIVE.LUAT[tro].cua].map(c => het[tro].reduce((s, k) => s + LIVE.traTheo(tro, 90, { [c]: D }, k), 0) / het[tro].length / D * 100);
    assert.ok(Math.abs(Math.min(...r) - thap) < .02 && Math.abs(Math.max(...r) - cao) < .02, `${tro}: trả ${Math.min(...r)}..${Math.max(...r)}, mức so ${thap}..${cao}`);
  }
});

test('cầu dao: đúng mức riêng thì yên; mức riêng trả lệch thì báo và tự ngừng dù mức chung trả đúng; mở lại chỉ xét ván mới', async t => {
  const { q, cuoc, soi, dot } = await mo(t), xoa = () => q('DELETE FROM lv_cuoc WHERE tile IS NOT NULL').run();
  cuoc('xocdia', null, 100000, 190); cuoc('xocdia', 87.5, 40000, 175);
  assert.equal(q('SELECT bat FROM ngung_tro_bat').get().bat, 0, 'mặc định tắt'); assert.deepEqual(await soi(), [[], []]);
  // Cong tac tat: chi bao
  xoa(); cuoc('xocdia', 87.5, 40000, 240); let [bao, ngung] = await soi();
  assert.deepEqual(ngung, []); assert.deepEqual(dot(), ['xocdia:87.5']); assert.equal(bao.length, 1); assert.match(bao[0][2], /các ván ở mức riêng 87,5%\) đang trả cao hơn mức riêng/); assert.doesNotMatch(JSON.stringify(bao), /bimat/);
  q('UPDATE ngung_tro_bat SET bat = 1').run(); [bao, ngung] = await soi(); assert.deepEqual(ngung, ['xocdia']); assert.match(bao[0][2], /Đã tự ngừng nhận cược/);
  await new Promise(r => setTimeout(r, 5)); q('UPDATE ngung_tro SET co = NULL, mo = ?').run(Date.now()); await new Promise(r => setTimeout(r, 5)); assert.deepEqual((await soi())[1], []);
  // Tra thap hon muc rieng cung bat; het cuoc rieng thi dot cu bo
  q('DELETE FROM ngung_tro').run(); xoa(); cuoc('xocdia', 87.5, 40000, 100); [bao, ngung] = await soi(); assert.deepEqual(ngung, ['xocdia']); assert.match(bao.at(-1)[2], /thấp hơn mức riêng/);
  xoa(); await soi(); assert.deepEqual(dot(), []);
  // Cuoc rieng tra dung muc thap khong che duoc muc chung tra lech
  q('DELETE FROM ngung_tro').run(); q('DELETE FROM lv_cuoc').run(); cuoc('xocdia', null, 40000, 240); cuoc('xocdia', 87.5, 100000, 175);
  assert.deepEqual((await soi())[1], ['xocdia']); assert.deepEqual(dot(), ['xocdia']);
});

test('kho chưa có cột tile (bản cũ): đo như trước', async t => {
  const { q, db, cuoc, tinh } = await mo(t); cuoc('longho', null, 1000, 194);
  for (const x of q("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'lv_cuoc'").all()) db.exec(`DROP TRIGGER ${x.name}`);
  db.exec('ALTER TABLE lv_cuoc DROP COLUMN tile'); const x = tinh().tho.longho; assert.equal(x.n, 1000); assert.equal(x.rieng, undefined);
});
