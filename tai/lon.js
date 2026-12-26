// Do tai voi du lieu lon tren may chu DEV va LIVE tam (chi 127.0.0.1, thu muc tam, xoa khi xong; khong dung toi data/).
//   node tai/lon.js [so nguoi=5000] [--sql]   --sql: in them cac cau SQL ton nhieu thoi gian nhat
// In: mo may chu, chot hoa hong, tung duong GET (ms: lan goi dau, trung vi 3 lan) va tai dong thoi. Ket qua: docs/hieu-nang.md
const http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { performance } = require('node:perf_hooks'), sqlite = require('node:sqlite');
const N = +(process.argv.slice(2).find(x => /^\d+$/.test(x)) ?? 5000), SQL = new Map();
const goc = sqlite.DatabaseSync.prototype.prepare;
sqlite.DatabaseSync.prototype.prepare = function (sql) {
  const s = goc.call(this, sql), k = sql.replace(/\s+/g, ' ').slice(0, 200);
  return new Proxy({}, { get: (_, p) => ['get', 'all', 'run'].includes(p) ? (...a) => { const t = performance.now(), r = s[p](...a), o = SQL.get(k) ?? SQL.set(k, [0, 0]).get(k); o[0] += performance.now() - t; o[1]++; return r; } : s[p].bind(s) });
};
const { create, setAdmin, blank } = require('../server.js'), { taoDev } = require('../dev.js');
const NGAY = 864e5, sha = s => crypto.createHash('sha256').update(s).digest('hex'), ngay = i => new Date(Date.now() - i * NGAY).toLocaleDateString('sv');
let hat = 7; const rnd = n => (hat = (Math.imul(hat, 1664525) + 1013904223) >>> 0) % n; // co dinh de so truoc/sau
const lam = async fn => { const t = performance.now(); const r = await fn(); return [performance.now() - t, r]; };
const ms = n => n < 10 ? n.toFixed(1) : String(Math.round(n));

function nap(app, dev) {
  const db = app.db, ins = (sql) => { const s = goc.call(db, sql); return (...a) => s.run(...a); };
  const co = t => !!db.exec && !!goc.call(db, 'SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
  db.exec('BEGIN');
  const nguoi = ins('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)'), w = JSON.stringify({ ...blank(), chip: 100000 }), salt = Buffer.alloc(16), hash = Buffer.alloc(32), phien = ins("INSERT INTO sessions(token, kind, uid, expires, seen) VALUES(?, 'p', ?, ?, ?)");
  for (let i = 1; i <= N; i++) { nguoi(`tai_${i}`, `tai_${i}`, salt, hash, w, Date.now() - rnd(90) * NGAY, Date.now() - rnd(5 * NGAY / 1000) * 1000); phien(sha('phien' + i), i, Date.now() + NGAY, Date.now()); }
  const claim = ins('INSERT OR IGNORE INTO claims VALUES(?, ?, ?, ?)');
  for (let i = 0; i < N * 10; i++) claim(1 + rnd(N), 'mau-diemdanh', String(rnd(60)), ngay(rnd(60)));
  const au = ins("INSERT INTO audit(at, admin, action, detail) VALUES(?, 'quantri', 'Thử', ?)");
  for (let i = 0; i < 20000; i++) au(Date.now() - rnd(30) * NGAY, 'dong ' + i);
  if (!dev) { db.exec('COMMIT'); return; }
  db.exec('DELETE FROM so_cai_cho');
  // So cai: moi nguoi 200 dong, tong khop vi
  const so = ins("INSERT INTO so_cai(at, pid, dv, so, lydo, sau) VALUES(?, ?, 'chip', ?, ?, ?)");
  for (let i = 1; i <= N; i++) { so(Date.now(), i, 100000, 'dau', 100000); for (let k = 0; k < 199; k++) so(Date.now(), i, k % 2 ? 100 : -100, 'van:taixiu', k % 2 ? 100000 : 99900); so(Date.now(), i, 100, 'van:taixiu', 100000); }
  // Cay: nguoi 1 la goc; 2..201 la F1 cua goc; moi nguoi sau gan vao mot nguoi truoc trong 2 tang dau, thinh thoang tao chuoi sau
  const tv = ins('INSERT INTO gt_tv(pid, ma, cha, luc) VALUES(?, ?, ?, 0)'), F1 = Math.min(200, N >> 3);
  for (let i = 1; i <= N; i++) tv(i, 'M' + i, i === 1 ? null : i <= F1 + 1 ? 1 : i % 50 === 0 ? i - 50 : 2 + rnd(i <= F1 * 8 ? F1 : F1 * 8));
  const ds = ins('INSERT INTO gt_ds VALUES(?, ?, ?, ?)'), hh = ins("INSERT INTO gt_so(at, ngay, pid, loai, tu, tang, khoa, goc, so) VALUES(?, ?, ?, 'cuoc', ?, 1, '', 1000, 3)");
  const tro = ins('INSERT OR IGNORE INTO tro_nguoi VALUES(?, ?, ?, 1000, 950, 10)'), troNgay = ins("INSERT OR IGNORE INTO tro_ngay VALUES(?, 'nguoi', ?, 100000, 95000, 1000)");
  const ng = ins("INSERT OR IGNORE INTO nguon_nguoi VALUES(?, ?, 'qua', 'chip', 100, 0)"), sk = ins("INSERT INTO sk_nhan(at, pid, promo, slot, reward, amount) VALUES(?, ?, ?, ?, 'chip', 100)");
  const cv = ins("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq) VALUES(?, ?, 'taixiu', ?, '{}', 100, 0, 100000, 1, '{}')");
  const lv = ins("INSERT OR IGNORE INTO lv_cuoc(van, ban, pid, cua, dat, tra) VALUES(?, 'longho', ?, '{}', 100, 0)");
  const TRO = ['taixiu', 'baucua', 'xocdia', 'poker'];
  for (let d = 0; d < 30; d++) {
    for (const t of TRO) troNgay(ngay(d), t);
    for (let i = 1; i <= N; i++) { ds(ngay(d), i, 1000 + rnd(5000), 0); tro(i, ngay(d), TRO[rnd(4)]); if (i % 4 === d % 4) ng(i, ngay(d)); if (i > 1) { if (d) hh(Date.now() - d * NGAY, ngay(d), 1 + rnd(F1 * 8), i); } }
  }
  for (let i = 0; i < N * 20; i++) { sk(Date.now() - rnd(60) * NGAY, 1 + rnd(N), 'mau-diemdanh', String(i)); const t = Date.now() - rnd(30 * 86400) * 1000; cv(1 + rnd(N), 'v' + i, t); if (co('lv_cuoc')) lv(t - i % 1000, 1 + rnd(N)); }
  db.exec('COMMIT');
}

const GOI = (port, method, p, cookie, body) => new Promise(ok => {
  const t = performance.now(), r = http.request({ host: '127.0.0.1', port, method, path: p, agent: false, headers: { cookie, ...(body && { origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' }) } }, s => { let d = ''; s.setEncoding('utf8'); s.on('data', x => d += x); s.on('end', () => ok({ ms: performance.now() - t, status: s.statusCode, d })); });
  r.on('error', e => ok({ ms: performance.now() - t, status: e.code })); r.end(body && JSON.stringify(body));
});

async function do1(dev) {
  const ten = dev ? 'DEV' : 'LIVE', dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-lon-')), mo = () => dev ? taoDev({ dir }) : create({ dir, limits: { ip: Infinity, nguoi: Infinity } });
  try {
    let app = mo(); await setAdmin(app, 'quantri', 'mat-khau-do-tai-0000');
    app.q("INSERT INTO sessions(token, kind, uid, expires, seen) VALUES(?, 'a', 1, ?, ?)").run(sha('qt'), Date.now() + NGAY, Date.now());
    const [tNap] = await lam(() => nap(app, dev));
    await app.close();
    console.log(`\n== ${ten}: ${N} người (nạp ${ms(tNap / 1000)} s, tệp ${Math.round(fs.statSync(path.join(dir, 'omegavi.db')).size / 1048576)} MB)`);
    SQL.clear();
    let tMo; [tMo, app] = await lam(mo); console.log(`mở máy chủ (gồm chốt bù 7 ngày): ${ms(tMo)} ms`);
    await new Promise(r => app.server.listen(0, '127.0.0.1', r));
    const port = app.server.address().port, D = dev ? '_dev' : '', qt = `ov_quantri${D}=qt`, ng = i => `ov_choi${D}=phien${i}`;
    const duong = ['/api/state', '/api/bxh', '/api/admin/overview', '/api/admin/players?q=tai_12', '/api/admin/audit', '/api/admin/plays', '/api/admin/player?id=2'];
    if (dev) duong.push('/api/gt/toi', '/api/gt/toi#2', '/api/dl', '/api/dt', '/api/admin/gt', '/api/admin/gt/cay', '/api/admin/gt/cay?q=tai_1', '/api/admin/gt/so', '/api/admin/gt/so?q=tai_2', '/api/admin/km',
      '/api/admin/qt/nguoi', '/api/admin/qt/nguoi?xep=chip&tt=lech', '/api/admin/qt/chitiet?id=2', '/api/admin/qt/baocao', '/api/admin/qt/baocao/nguoi', '/api/admin/qt/bc', '/api/admin/qt/bc/kytinh', '/api/admin/qt/sukien', '/api/admin/qt/sukien/nhan?id=mau-diemdanh', '/api/admin/qt/may', '/api/admin/qt/baocao/csv?bang=nguoi');
    // cac duong can tham so (goi tran thi 404)
    if (dev) {
      duong.push('/api/congbang/live?ban=longho', '/api/congbang/camket?tro=taixiu', '/api/tinhlai?tep=nen', '/api/admin/socai/nguoi?id=2');
      const van = app.q('SELECT ban, van FROM lv_cuoc WHERE pid = 1 LIMIT 1').get(); duong.push(`/api/bienlai/mot?van=live:${van.ban}:${van.van}`);
      // Xem ban can quan tri dang ngoi: mo mot ban thu roi vao ghe (ghe tu nha sau 15 giay, ban/xem duoc goi ngay dau danh sach)
      await GOI(port, 'POST', '/api/dev/ban/nhip', ng(1), { ban: 'tai-ban-01', tro: 'tienlen', tt: { xong: false, luot: 1, ma: 'x1', bai: [[], [], [], []] } });
      await GOI(port, 'POST', '/api/admin/ban/vao', qt, { ban: 'tai-ban-01' }); duong.unshift('/api/admin/ban/xem?ban=tai-ban-01');
    }
    // cac GET con lai (tu dong), de duong moi khong bi sot; bo duong can tham so hoac giu ket noi
    for (const k of Object.keys(app.routes)) { const [m, p] = k.split(' '); if (m === 'GET' && !duong.some(x => x.split(/[?#]/)[0] === p) && !/nghe|hinh|chitiet|player$|phieu|csv/.test(p)) duong.push(p); }
    for (const p of duong) {
      const [u, ai] = p.split('#'), l = []; let st;
      for (let i = 0; i < 3; i++) { const r = await GOI(port, 'GET', u, u.startsWith('/api/admin') ? qt : ng(+(ai ?? 1))); l.push(r.ms); st = r.status; if (r.ms > 5000) break; }
      const dau = l[0]; l.sort((a, b) => a - b); console.log(`GET ${p.padEnd(52)} đầu ${ms(dau).padStart(6)} ms, giữa ${ms(l[l.length >> 1]).padStart(6)} ms${st === 200 ? '' : '  [' + st + ']'}`);
    }
    if (dev) { const r = await GOI(port, 'POST', '/api/admin/gt/chot', qt, {}); console.log(`POST /api/admin/gt/chot: ${ms(r.ms)} ms${r.status === 200 ? '' : ' [' + r.status + ']'}`); }
    // Tai dong thoi: 200 nguoi hoi trang thai va luu vi trong 10 giay
    const lat = { state: [], save: [] }; let loi = 0; const het = Date.now() + 10000;
    await Promise.all(Array.from({ length: Math.min(200, N - 1) }, async (_, k) => {
      const i = k + 2, a = await GOI(port, 'GET', '/api/state', ng(i)); if (a.status !== 200) return loi++;
      let { w, ver, user } = JSON.parse(a.d);
      while (Date.now() < het) {
        w.played++; const r = await GOI(port, 'PUT', '/api/save', ng(i), { uid: user.id, ver, w }); lat.save.push(r.ms); if (r.status === 200) ver = JSON.parse(r.d).ver; else loi++;
        const s = await GOI(port, 'GET', `/api/state?ver=${ver}`, ng(i)); lat.state.push(s.ms); if (s.status !== 200) loi++;
      }
    }));
    for (const [k, l] of Object.entries(lat)) { l.sort((a, b) => a - b); const p = x => ms(l[Math.min(l.length - 1, Math.floor(l.length * x))] ?? 0); console.log(`tải đồng thời ${k}: ${l.length} lệnh (${Math.round(l.length / 10)}/s), p50 ${p(.5)} p95 ${p(.95)} p99 ${p(.99)} max ${p(1)} ms`); }
    console.log(`lỗi: ${loi}`);
    if (process.argv.includes('--sql')) for (const [k, [t, n]] of [...SQL].sort((a, b) => b[1][0] - a[1][0]).slice(0, 25)) console.log(`${ms(t).padStart(8)} ms ${String(n).padStart(7)} lần  ${k.slice(0, 160)}`);
    await app.close();
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
}
(async () => { await do1(true); await do1(false); process.exit(0); })();
