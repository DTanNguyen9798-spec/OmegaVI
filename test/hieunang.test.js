// Cac duong da toi uu (25/12) phai ra dung so nhu cach tinh cu: /api/dl (gop truy van), qt/bc (luong phu, mot lan cong), do ti le ban Live (ep thu tu noi bang)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js'), { doVan } = require('../minhbach.js'), { tinh } = require('../quantri.js');
const NGAY = 864e5, ngay = n => new Date(Date.now() - n * NGAY).toLocaleDateString('sv'), sha = s => crypto.createHash('sha256').update(s).digest('hex'), thuong = x => JSON.parse(JSON.stringify(x));

async function may(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hn-')), app = taoDev({ dir });
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`, { q, tx } = app;
  await setAdmin(app, 'quan_ly', 'mat-khau-thu-1');
  tx(() => {
    for (let i = 1; i <= 40; i++) {
      q('INSERT INTO players(name, key, salt, hash, w, created, seen, loai) VALUES(?, ?, ?, ?, ?, ?, 0, ?)').run('n' + i, 'n' + i, Buffer.alloc(16), Buffer.alloc(32), JSON.stringify(blank()), Date.now() - i * NGAY, i % 9 ? 'nguoi' : 'may');
      // Nguoi 1 la goc, 2..11 la F1, con lai nam sau F1
      q('INSERT INTO gt_tv(pid, ma, cha, cap, luc) VALUES(?, ?, ?, ?, 0)').run(i, 'M' + i, i === 1 ? null : i <= 11 ? 1 : 2 + i % 10, i === 1 || i % 7 === 0 ? 1 : 0);
    }
    // Co nguoi hoa nhau ve chip thang thua, co nguoi khong choi, co nguoi chi choi ky truoc
    for (let i = 1; i <= 40; i++) if (i % 8) for (let d = i % 11 ? 0 : 35; d < 50; d += 3) q('INSERT INTO tro_nguoi VALUES(?, ?, ?, ?, ?, ?)').run(i, ngay(d), i % 2 ? 'taixiu' : 'baucua', 100, [0, 100, 200][i % 3], 1);
    for (let i = 0; i < 600; i++) q("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan) VALUES(?, ?, ?, '{}', ?, ?, ?)").run(Date.now() - (i % 30) * NGAY - i, i % 3 ? 'longho' : 'rongho', 1 + i % 40, 50 + i % 7, i % 5 ? (i % 3) * 60 : null, i % 41 ? 0 : 1);
    q("INSERT INTO sessions(token, kind, uid, expires, seen) VALUES(?, 'a', 1, ?, ?)").run(sha('qt'), Date.now() + NGAY, Date.now());
    q("INSERT INTO sessions(token, kind, uid, expires, seen) VALUES(?, 'p', 1, ?, ?)").run(sha('choi'), Date.now() + NGAY, Date.now());
  });
  const lay = async (p, cookie) => { const r = await fetch(o + p, { headers: { cookie } }); assert.equal(r.status, 200, p); return r.json(); };
  return { app, q, lay };
}

test('báo cáo đại lý: gộp truy vấn ra đúng số hỏi từng người', async t => {
  const { q, lay } = await may(t), [tu, den] = [ngay(20), ngay(0)], { baoCao } = await lay(`/api/dl?tu=${tu}&den=${den}`, 'ov_choi_dev=choi');
  const mot = pid => q('SELECT TOTAL(dat) dat, TOTAL(dat - tra) thu, TOTAL(van) van FROM tro_nguoi WHERE pid = ? AND day BETWEEN ? AND ?').get(pid, tu, den);
  const cong = ids => ids.reduce((s, i) => { const v = mot(i); return { nguoi: s.nguoi + 1, dat: s.dat + v.dat, thu: s.thu + v.thu, van: s.van + v.van }; }, { nguoi: 0, dat: 0, thu: 0, van: 0 });
  const duoi = id => [id, ...q('SELECT pid FROM gt_tv WHERE cha = ? ORDER BY pid').all(id).flatMap(x => duoi(x.pid))], tat = duoi(1).slice(1);
  assert.equal(tat.length, 39); assert.deepEqual(baoCao.tong, cong(tat)); assert.equal(baoCao.f1.length, 10);
  for (const x of baoCao.f1) { assert.deepEqual(x.rieng, cong([x.id])); assert.deepEqual(x.nhanh, cong(duoi(x.id))); }
  assert.deepEqual(baoCao.theoKy, q(`SELECT day ky, TOTAL(dat) dat, TOTAL(dat - tra) thu FROM tro_nguoi WHERE pid <> 1 AND day BETWEEN ? AND ? GROUP BY day ORDER BY day`).all(tu, den).map(x => ({ ...x })));
});

test('trang Báo cáo: luồng phụ và tính tại chỗ như nhau; top thắng thua đúng thứ tự khi hòa', async t => {
  const { q, lay } = await may(t);
  for (const loai of ['nguoi', 'may']) {
    const j = await lay(`/api/admin/qt/bc?loai=${loai}`, 'ov_quantri_dev=qt'), { tu, den, tu2, den2 } = j;
    const { muc: _, macdinh: __, mayChu: ___, ...so } = j; assert.deepEqual(so, thuong({ tu, den, loai, ...tinh(q, { tu, den, loai }) }));
    const dau = xep => q(`SELECT p.id, p.name, TOTAL(t.dat) dat, TOTAL(t.tra) tra, TOTAL(t.van) van FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ? GROUP BY p.id HAVING ${xep} > 0 ORDER BY ${xep} DESC, p.id LIMIT 10`).all(loai, tu, den);
    assert.deepEqual(j.thang, thuong(dau('TOTAL(t.tra) - TOTAL(t.dat)'))); assert.deepEqual(j.thua, thuong(dau('TOTAL(t.dat) - TOTAL(t.tra)')));
    assert.deepEqual(j.choi, [[tu, den], [tu2, den2]].map(([a, b]) => q('SELECT COUNT(DISTINCT t.pid) n FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE p.loai = ? AND t.day BETWEEN ? AND ?').get(loai, a, b).n));
    if (loai === 'nguoi') assert.ok(j.thang.length > 3 && j.thua.length > 3);
  }
});

test('tỉ lệ đo bàn Live: đúng từng ván khi mỗi trò một mốc', async t => {
  const { q } = await may(t), moc = { longho: Date.now() - 10 * NGAY, rongho: Date.now() - 20 * NGAY, taixiu: 0 }, ra = doVan(q, moc, {});
  for (const ban of ['longho', 'rongho']) {
    const van = new Map(); for (const x of q("SELECT l.van, l.dat, l.tra FROM lv_cuoc l JOIN players p ON p.id = l.pid WHERE p.loai = 'nguoi' AND l.ban = ? AND l.van >= ? AND l.tra IS NOT NULL AND l.hoan = 0").all(ban, moc[ban])) { const v = van.get(x.van) ?? van.set(x.van, [0, 0]).get(x.van); v[0] += x.dat; v[1] += x.tra; }
    const l = [...van.values()]; assert.ok(l.length > 50);
    assert.deepEqual([ra[ban].n, ra[ban].d, ra[ban].t], [l.length, l.reduce((s, v) => s + v[0], 0), l.reduce((s, v) => s + v[1], 0)]);
  }
});
