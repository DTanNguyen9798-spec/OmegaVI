// Nghi thang qua may (datk.js) voi cuoc Casino Live theo muc rieng (cot lv_cuoc.tile): so voi muc cua chinh cuoc do, khong bao oan nguoi co muc cao hon muc chung. Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { blank } = require('../server.js'), { taoDev } = require('../dev.js'), { soiHet } = require('../datk.js'), run = require('../maychoi.js').nap();

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtklr-')), app = taoDev({ dir }), { q, db } = app;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  for (let id = 1; id <= 5; id++) q("INSERT INTO players(id, name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, 0, 'nguoi')").run(id, 'ng' + id, 'ng' + id, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()));
  const dau = Date.now() - 3 * 864e5;
  // n van dat 100, van le nhan he: ti le tra dung bang he / 2 phan tram
  const cuoc = (pid, ban, tile, n, he) => q(`WITH RECURSIVE s(i) AS (SELECT 0 UNION ALL SELECT i + 1 FROM s WHERE i < ${n - 1})
    INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan, tile) SELECT ${dau} + i * 1000, ?, ?, '{}', 100, CASE WHEN i % 2 THEN ? ELSE 0 END, 0, ? FROM s`).run(ban, pid, he, tile);
  const thang = () => soiHet(db, run).thang.map(x => x.id).sort();
  return { q, db, cuoc, thang };
}

test('cược Live ở mức riêng cao trả đúng mức đó thì không bị nghi, kể cả bàn VIP; trả vượt mức riêng, hay mức chung trả vượt, vẫn bị nêu', async t => {
  const { q, cuoc, thang } = await mo(t);
  cuoc(1, 'xocdia', 99, 40000, 198); cuoc(2, 'longho-vip', 99, 200000, 198);
  assert.deepEqual(thang(), [], 'trả đúng 99% ở mức riêng 99%');
  cuoc(3, 'xocdia', 99, 40000, 210); cuoc(4, 'xocdia', null, 40000, 198); cuoc(5, 'xocdia', 87, 40000, 198); // muc rieng thap: van so voi muc chung nhu cu
  assert.deepEqual(thang(), [3, 4, 5]);
  // Mot nguoi vua co van muc rieng vua co van muc chung: moi van so voi muc cua no
  q('DELETE FROM lv_cuoc').run(); cuoc(1, 'xocdia', 99, 40000, 198); cuoc(1, 'sicbo', null, 40000, 190); assert.deepEqual(thang(), []);
});

test('kho chưa có cột tile (bản cũ) vẫn soi được', async t => {
  const { q, db, cuoc, thang } = await mo(t); cuoc(1, 'xocdia', null, 40000, 188); cuoc(2, 'xocdia', null, 40000, 198);
  for (const x of q("SELECT name FROM sqlite_master WHERE type = 'trigger' AND tbl_name = 'lv_cuoc'").all()) db.exec(`DROP TRIGGER ${x.name}`);
  db.exec('ALTER TABLE lv_cuoc DROP COLUMN tile'); assert.deepEqual(thang(), [2]);
});
