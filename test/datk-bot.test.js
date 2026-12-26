// Nghi may choi ho va thang qua may (datk.js). Chi ban DEV.
// Do day du: DATK_DO=2000 [DATK_HAT=so] node --test test/datk-bot.test.js (in bang so do; mac dinh chay it nguoi hon cho nhanh)
// Van that rut bang chinh ma cua tro (maychoi.js). GIO BAM cua nguoi that la MO HINH tu dat, chua co du lieu nguoi that de so.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { soiNguoi, chinhMay, luatSoi } = require('../datk.js'), { create, setAdmin } = require('../server.js'), { taoDev } = require('../dev.js'), { nap } = require('../maychoi.js');
const SO = +(process.env.DATK_DO || 300), G = 1000, P = 60 * G, H = 60 * P, NGAY = 24 * H, MK = 'mat-khau-thu-1';

// So ngau nhien co hat de gio bam lap lai duoc
let hat = +(process.env.DATK_HAT || 20261224); const u = () => { hat = hat + 0x6D2B79F5 | 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 2 ** 32; };
const chuan = () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()), mu = tb => -tb * Math.log(1 - u()), loga = (giua, s) => giua * Math.exp(s * chuan()), chon = a => a[Math.floor(u() * a.length)];
const run = nap(), LUAT = (() => { const q = sql => ({ get: () => ({ json: '{}' }), all: () => [] }); return luatSoi(q, run, 0); })();
const TAY = ['taixiu', 'baucua', 'xocdia', 'caothap', 'hainhip', 'dieu', 'khobau', 'roulette', 'baccarat', 'longho', 'sicbo', 'keno'], MAYQUAY = ['denlong', 'caoboi', 'movang', 'xuongkeo', 'vuontrai', 'luoi', 'longcung'];

// ---- Gio bam ----
// nghi(): mili giay tu luc xong van toi luc dat van sau; phien: [luc bat dau, dai]; giai: cach nhau bao lau thi nghi mot quang, nghi bao lau
function gioChoi(phien, nghi, giai, tro) {
  const ra = []; let ma = 0;
  for (const [dau, dai] of phien) for (let t = dau, ke = dau + giai[0](); t < dau + dai;) { ra.push({ van: 'v' + ma++, tro, luc: Math.round(t), dat: 0, tra: 0, kb: null }); t += nghi(); if (t > ke) { t += giai[1](); ke = t + giai[0](); } }
  return ra;
}
const mang = () => 15 + mu(12); // do tre mang
function nguoiThat() {
  const cay = u() < .04, go = u() < .08, canh = 1200 + u() * 3500, tay = 300 + u() * 900, lan = 60 + u() * 40; // cay: choi rat lau; go: bam lien tuc cho nut mo lai
  const phien = Array.from({ length: 1 + Math.floor(mu(cay ? 14 : 5)) }, () => [Math.floor(u() * 28) * NGAY + (8 + u() * 15) * H, loga(cay ? 4 * H : 35 * P, .8)]).sort((a, b) => a[0] - b[0]);
  const nghi = go ? () => canh + u() * 2 * lan + mang() + (u() < .02 ? mu(20 * G) : 0) : () => canh + loga(tay, .55) + mang() + (u() < .04 ? mu(15 * G) : 0);
  return gioChoi(phien, nghi, [() => mu(70 * P), () => 3 * P + mu(12 * P)], chon(TAY));
}
const LUON = [[8 * H, 26 * NGAY]], moiNgay = (n, h) => Array.from({ length: n }, (_, i) => [i * NGAY + 9 * H, h * H]), KHONG = [() => Infinity, () => 0];
const MAY = {
  'chạy suốt, nhịp cố định 3 giây': () => gioChoi([[8 * H, 30 * H]], () => 3000 + mang(), KHONG, 'taixiu'),
  'mỗi ngày 2 giờ, nhịp cố định 4 giây': () => gioChoi(moiNgay(5, 2), () => 4000 + mang(), KHONG, 'longho'),
  'mỗi ngày 3 giờ, chờ ngẫu nhiên 2 đến 6 giây': () => gioChoi(moiNgay(5, 3), () => 2000 + u() * 4000, KHONG, 'taixiu'),
  'cả ngày đêm, cứ 1 giờ nghỉ 12 phút, nhịp như người': () => gioChoi([[8 * H, 4 * NGAY]], () => 2500 + loga(700, .55) + (u() < .04 ? mu(15 * G) : 0), [() => H, () => 12 * P], 'baucua'),
  'mỗi ngày 4 giờ, giả nhịp và quãng nghỉ của người': () => gioChoi(moiNgay(10, 4), () => 2500 + loga(700, .55) + (u() < .04 ? mu(15 * G) : 0), [() => mu(70 * P), () => 5 * P], 'taixiu'),
};
const dauMay = l => soiNguoi(l, [], LUAT).may, tiLe = (n, m) => `${n}/${m} (${(100 * n / m).toLocaleString('vi-VN', { maximumFractionDigits: 2 })}%)`;

test('máy chơi hộ: người thật hầu như không bị nêu, máy chạy suốt hoặc nhịp đều thì lộ', t => {
  let sai = 0, van = 0; const loai = {};
  for (let i = 0; i < SO; i++) { const l = nguoiThat(), d = dauMay(l); van += l.length; if (d.length) sai++; for (const x of d) loai[x.ma] = (loai[x.ma] || 0) + 1; }
  t.diagnostic(`Người thật (mô hình), ${SO} người, ${van} ván: báo nhầm ${tiLe(sai, SO)} ${JSON.stringify(loai)}`);
  const n = Math.max(20, SO / 20 | 0), bat = {};
  for (const [ten, tao] of Object.entries(MAY)) { bat[ten] = 0; for (let i = 0; i < n; i++) if (dauMay(tao()).length) bat[ten]++; t.diagnostic(`Máy ${ten}: bắt ${tiLe(bat[ten], n)}`); }
  assert.ok(sai <= Math.max(1, SO * .005), `báo nhầm ${sai}`);
  const [a, b, c, d] = Object.values(bat); for (const x of [a, b, c, d]) assert.ok(x >= n * .95, JSON.stringify(bat));
});

test('tự quay, tự bắn không phải máy chơi hộ, và lúc máy tự quay được tính là quãng nghỉ', () => {
  for (const tro of [...MAYQUAY, 'trungthu', 'rongbien', 'mientay', 'vucsau', 'sanquai', 'bangcuc']) assert.deepEqual(dauMay(gioChoi(LUON.map(([a]) => [a, 20 * H]), () => 3000, KHONG, tro)), [], tro);
  // Moi 6 gio: bam tay 5 gio, roi de may tu quay 1 gio
  const tay = [0, 1, 2].flatMap(k => gioChoi([[k * 6 * H, 5 * H]], () => 3000 + loga(700, .6) + (u() < .05 ? mu(15 * G) : 0), KHONG, 'taixiu').map(x => ({ ...x, van: `t${k}${x.van}` })));
  const quay = [0, 1, 2].flatMap(k => gioChoi([[k * 6 * H + 5 * H, H]], () => 3000, KHONG, 'denlong').map(x => ({ ...x, van: `q${k}${x.van}` })));
  assert.deepEqual(dauMay([...tay, ...quay]), []);
  assert.deepEqual(dauMay([...tay, ...quay.map(x => ({ ...x, tro: 'baucua' }))]).map(x => x.ma).includes('lien'), true, 'cùng giờ đó mà bấm tay thì là chơi liền');
});

// ---- May rui ----
// Moi nguoi mot kieu dat: deu tay, ngau nhien, gap thep (thua thi gap doi), tang khi thang
run(`globalThis.DO = (id, muc) => { stake = muc; w = { chip: 1e14, live: {}, log: [], prog: {}, played: 0, calm: true }; MAY.CHOI[id](); const s = w.so[id]; return s[0] + ',' + s[1]; }`);
const DO = run('DO'), van1 = (tro, muc) => DO(tro, muc).split(',').map(Number);
function vanThat(n, dsTro, sua = (d, t) => [d, t]) {
  const kieu = chon(['deu', 'loan', 'gap', 'tang']), goc = chon([10, 50, 100, 500]), l = []; let muc = goc, tro = chon(dsTro);
  for (let i = 0; i < n; i++) {
    if (u() < .02) tro = chon(dsTro);
    if (kieu === 'loan') muc = chon([10, 50, 100, 500, 1000, 5000]);
    const [d, t] = sua(...van1(tro, muc), tro); l.push({ van: 'v' + i, tro, luc: i, dat: d, tra: t, kb: null });
    if (kieu === 'gap') muc = t >= d ? goc : Math.min(muc * 2, goc * 64); else if (kieu === 'tang') muc = t > d ? Math.min(muc * 2, goc * 8) : goc;
  }
  return l;
}
const GIAN = {
  'thắng mọi ván, 60 ván': () => vanThat(60, ['taixiu'], d => [d, 2 * d]),
  'thắng mọi ván, 100 ván': () => vanThat(100, ['taixiu'], d => [d, 2 * d]),
  'đổi 20% ván thua thành thắng, 500 ván': () => vanThat(500, ['taixiu'], (d, t) => [d, t || (u() < .2 ? 2 * d : 0)]),
  'đổi 20% ván thua thành thắng, 2.000 ván': () => vanThat(2000, ['taixiu'], (d, t) => [d, t || (u() < .2 ? 2 * d : 0)]),
  'đổi 5% ván thua thành thắng, 2.000 ván': () => vanThat(2000, ['taixiu'], (d, t) => [d, t || (u() < .05 ? 2 * d : 0)]),
  'biết trước kết quả, ván thắng mới đặt gấp 10, 300 ván': () => vanThat(300, ['baccarat', 'longho'], (d, t) => t > d ? [1000, t / d * 1000] : [100, t / d * 100]),
  'máy quay nổ thêm giải x20 ở 5% ván, 500 ván': () => vanThat(500, ['denlong', 'caoboi'], (d, t) => [d, t + (u() < .05 ? 20 * d : 0)]),
  'máy quay nổ thêm giải x20 ở 5% ván, 2.000 ván': () => vanThat(2000, ['denlong', 'caoboi'], (d, t) => [d, t + (u() < .05 ? 20 * d : 0)]),
};
test('thắng quá may: người thật không bị nêu dù đặt kiểu nào, người thắng quá may thì lộ', t => {
  let soThu = 0, van = 0; const that = [];
  for (let i = 0; i < SO; i++) { const l = vanThat(Math.min(5000, Math.round(loga(SO > 1000 ? 300 : 150, .9))), Array.from({ length: 1 + Math.floor(u() * 4) }, () => chon([...TAY, ...MAYQUAY]))), r = soiNguoi(l, [], LUAT); van += l.length; soThu += r.thu.length; that.push(r.thu); }
  const sai = that.filter(th => th.some(g => chinhMay(g, soThu))).length, tho = that.filter(th => th.some(g => g.ln > Math.log(20))).length;
  t.diagnostic(`Người thật, ${SO} người, ${van} ván rút bằng mã trò, ${soThu} nhóm: báo nhầm ${tiLe(sai, SO)}; nếu không chỉnh theo số người (ngưỡng 5% mỗi nhóm) thì nêu ${tiLe(tho, SO)}`);
  const n = Math.max(20, SO / 20 | 0), bat = {};
  for (const [ten, tao] of Object.entries(GIAN)) { bat[ten] = 0; for (let i = 0; i < n; i++) if (soiNguoi(tao(), [], LUAT).thu.some(g => chinhMay(g, Math.max(soThu, 6000)))) bat[ten]++; t.diagnostic(`Gian ${ten}: bắt ${tiLe(bat[ten], n)}`); }
  assert.equal(sai, 0); // can tren ly thuyet: 1% moi lan soi
  for (const k of ['thắng mọi ván, 100 ván', 'đổi 20% ván thua thành thắng, 2.000 ván']) assert.ok(bat[k] >= n * .95, `${k}: ${bat[k]}/${n}`);
});

test('một giải rất lớn không bị nêu; ván ép và trò đấu trí không tính', () => {
  const l = Array.from({ length: 300 }, (_, i) => ({ van: 'v' + i, tro: 'movang', luc: i, dat: 100, tra: i === 7 ? 500000 : 60, kb: null }));
  assert.ok(soiNguoi(l, [], LUAT).thu.every(g => !chinhMay(g, 1)));
  const an = (tro, kb) => Array.from({ length: 300 }, (_, i) => ({ van: 'v' + i, tro, luc: i, dat: 100, tra: 200, kb }));
  assert.equal(soiNguoi(an('taixiu', null), [], LUAT).thu.length, 1); assert.equal(chinhMay(soiNguoi(an('taixiu', null), [], LUAT).thu[0], 1e6).muc, 'cao');
  for (const [tro, kb] of [['taixiu', 'epbai'], ['tienlen', null], ['xidach', null], ['phom', null], ['lieng', null], ['demla', null]]) assert.equal(soiNguoi(an(tro, kb), [], LUAT).thu.length, 0, tro);
  assert.equal(soiNguoi(an('taixiu', null), [], LUAT, new Set(an('taixiu').map(x => x.van))).thu.length, 0, 'ván quản trị can thiệp');
});

test('quản trị từng đặt tỉ lệ trả cao hơn thì lấy mức cao nhất trong cửa sổ', () => {
  const q = sql => ({ get: () => ({ json: JSON.stringify({ tile: { 'hu:baucua': { n: 1000, x: 20, bat: true } } }) }), all: () => sql.includes('FROM tile_so') ? [{ tro: 'taixiu', truoc: 99, sau: null }] : [] });
  const r = luatSoi(q, run, 0).R;
  assert.ok(r.taixiu > .985 && LUAT.R.taixiu < .975); assert.ok(Math.abs(r.baucua - LUAT.R.baucua - .02) < 1e-9); assert.ok(r.luoi < 1 && r.luoi >= LUAT.R.luoi);
  for (const [id, v] of Object.entries(LUAT.R)) assert.ok(v > .9 && v < 1, `${id} ${v}`);
});

// ---- Chay that qua may chu DEV ----
async function mo(t, dev = true) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dtkb-')), app = (dev ? taoDev : create)({ dir, limits: { register: 1e5 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const o = `http://127.0.0.1:${app.server.address().port}`, khach = () => { const hop = new Map(); return async (m, p, b) => { const r = await fetch(`${o}/${p}`, { method: m, headers: { cookie: [...hop].map(x => x.join('=')).join('; '), origin: o, 'content-type': 'application/json' }, body: b && JSON.stringify(b) }); for (const s of r.headers.getSetCookie()) { const [k, v] = s.split(';')[0].split('='); hop.set(k, v); } const chu = await r.text(); let j = null; try { j = JSON.parse(chu); } catch {} return { status: r.status, j, chu }; }; };
  return { app, khach, nguoi: async ten => { const c = khach(), r = await c('POST', 'api/register', { name: ten, pass: MK }); assert.equal(r.status, 200, r.chu); return { id: r.j.user.id, c }; } };
}
test('trang quản trị: nêu đúng người kèm số liệu, chỉ Chủ xem, không khóa, không đổi chip, không lưu thêm gì', async t => {
  const m = await mo(t), a = await m.nguoi('may_choi'), b = await m.nguoi('qua_may'), c = await m.nguoi('binh_thuong'), d = await m.nguoi('tu_quay'), e = await m.nguoi('live_may'), dau = Date.now() - 3 * NGAY;
  const ghi = m.app.db.prepare("INSERT INTO choi_van(pid, ma, tro, luc, cuoc, dat, tra, chip, ver, kq, kb, hu, van) VALUES(?, ?, ?, ?, '{}', ?, ?, 0, 0, '{}', NULL, 0, ?)"), them = (p, l) => l.forEach(x => ghi.run(p.id, x.van, x.tro, dau + x.luc, x.dat, x.tra, x.van));
  m.app.db.exec('BEGIN');
  them(a, gioChoi([[0, 13 * H]], () => 4000, KHONG, 'baucua')); them(d, gioChoi([[0, 12 * H]], () => 4000, KHONG, 'denlong'));
  them(b, Array.from({ length: 150 }, (_, i) => ({ van: 'b' + i, tro: 'taixiu', luc: i * 7000 + Math.round(u() * 4000), dat: 100, tra: 200 }))); them(c, vanThat(200, ['taixiu', 'baucua']).map((x, i) => ({ ...x, luc: i * 9000 + Math.round(u() * 8000) })));
  const lv = m.app.db.prepare("INSERT INTO lv_cuoc(van, ban, pid, cua, dat, tra, hoan) VALUES(?, 'longho-vip', ?, '{}', 100, 200, ?)"); for (let i = 0; i < 120; i++) lv.run(dau + i * 25000, e.id, 0); for (let i = 0; i < 120; i++) lv.run(dau + 9 * H + i * 25000, c.id, 1); // hoan: khong tinh
  m.app.db.exec('COMMIT');
  await setAdmin(m.app, 'chu_nha', MK); const q = m.khach(); assert.equal((await q('POST', 'api/admin/login', { name: 'chu_nha', pass: MK })).status, 200);
  const anh = () => JSON.stringify([m.app.q('SELECT id, w, ver, locked FROM players').all(), m.app.q('SELECT * FROM dtk_khoa').all(), m.app.q('SELECT COUNT(*) n FROM canh_bao').get(), m.app.q('SELECT name FROM sqlite_master ORDER BY name').all()]), truoc = anh();
  const [r, r2] = await Promise.all([q('GET', 'api/admin/datk/nghi'), q('GET', 'api/admin/datk/nghi')]); assert.equal(r.status, 200, r.chu); assert.deepEqual(r.j, r2.j);
  assert.deepEqual(r.j.may.map(x => x.ten), ['may_choi']); assert.deepEqual(r.j.may[0].dau.map(x => x.ma), ['lien', 'deu']);
  assert.deepEqual(r.j.thang.map(x => x.ten).sort(), ['live_may', 'qua_may']); const x = r.j.thang.find(x => x.id === b.id).dau[0]; assert.equal(x.n, 150); assert.equal(x.dat, 15000); assert.equal(x.nhan, 30000); assert.equal(x.muc, 'cao'); assert.equal(r.j.thang.find(x => x.id === e.id).dau[0].tro, 'longho');
  assert.equal(anh(), truoc);
  // Dang giu ket qua ma tai khoan bi xoa thi khong con ten
  m.app.q("UPDATE players SET name = 'da_xoa_1' WHERE id = ?").run(b.id); assert.ok(!(await q('GET', 'api/admin/datk/nghi')).chu.includes('qua_may'));
  for (const vai of ['quanly', 'ketoan', 'hotro']) { m.app.q('UPDATE admins SET vai = ?').run(vai); assert.equal((await q('GET', 'api/admin/datk/nghi')).status, 403, vai); }
  assert.equal((await c.c('GET', 'api/admin/datk/nghi')).status, 401); assert.equal((await m.khach()('GET', 'api/admin/datk/nghi')).status, 401);
  // Chi doc tren chi muc: khong mo dong choi_van nang
  assert.match(m.app.q('EXPLAIN QUERY PLAN SELECT van, tro, luc, dat, tra, kb FROM choi_van INDEXED BY choi_van_mb WHERE pid = ? AND van IS NOT NULL AND luc >= ? ORDER BY van').all(1, 0)[0].detail, /SEARCH .* COVERING INDEX choi_van_mb/);
});

test('LIVE không có đường này', async t => {
  const m = await mo(t, false); assert.equal((await m.khach()('GET', 'api/admin/datk/nghi')).status, 404); assert.ok(!Object.keys(m.app.routes).some(k => k.includes('datk')));
});

test('trò có loạt ván tự động đều được bỏ qua khi soi máy chơi hộ', () => {
  const fs = require('node:fs'), path = require('node:path'), g = path.join(__dirname, '..'), doc = f => fs.readFileSync(path.join(g, f), 'utf8');
  const tro = new Set(['mini.js', ...fs.readdirSync(path.join(g, 'g')).filter(f => f.endsWith('.js')).map(f => 'g/' + f)].flatMap(f => [...doc(f).matchAll(/loatGan\('(\w+)'/g)].map(x => x[1])));
  const ds = /tuDong: new Set\(J\("(.*?)"\)\)/.exec(doc('datk.js'))[1]; assert.ok(tro.size >= 2); for (const t of tro) assert.ok(ds.includes(`'${t}'`), t);
});

test('luồng soi lỗi hay tự thoát: trang báo chưa soi được, máy chủ không sập', () => {
  const { spawnSync } = require('node:child_process'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'datkl-'));
  try {
    for (const [ten, ma] of [['nem', "throw new Error('luong hong')"], ['thoat', 'process.exit(0)']]) {
      const f = path.join(dir, ten + '.js'); fs.writeFileSync(f, ma);
      const chay = `const wt = require('node:worker_threads'), G = wt.Worker; wt.Worker = class extends G { constructor(t, o) { super(o?.workerData?.datkSoi ? ${JSON.stringify(f)} : t, o); } };
        const { setAdmin } = require('./server.js'), { taoDev } = require('./dev.js');
        (async () => { const app = taoDev({ dir: ${JSON.stringify(path.join(dir, 'd-' + ten))} }); await new Promise(r => app.server.listen(0, '127.0.0.1', r)); await setAdmin(app, 'chu_nha', '${MK}');
          const goc = 'http://localhost:' + app.server.address().port, h = { 'Content-Type': 'application/json', Origin: goc }, l = await fetch(goc + '/api/admin/login', { method: 'POST', headers: h, body: JSON.stringify({ name: 'chu_nha', pass: '${MK}' }) });
          const r = await fetch(goc + '/api/admin/datk/nghi', { headers: { Cookie: l.headers.getSetCookie()[0].split(';')[0] } }), s = await fetch(goc + '/api/suckhoe'); console.log('KQ', l.status, r.status, s.status); await app.close(); process.exit(0); })();`;
      const r = spawnSync(process.execPath, ['-e', chay], { cwd: path.join(__dirname, '..'), encoding: 'utf8', timeout: 30000 });
      assert.match(r.stdout, /KQ 200 503 200/, `${ten}: ${r.status} ${r.stderr.slice(-400)}`);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('Bầu Cua lắc theo đồng hồ nhà cái: nhịp đều không bị coi là máy chơi hộ, trò khác vẫn bị', () => {
  const l = tro => gioChoi([[9 * H, 2 * H]], () => 11700 + u() * 60 + mang(), KHONG, tro), ma = tro => dauMay(l(tro)).map(x => x.ma);
  assert.ok(!ma('baucua').includes('deu')); assert.ok(ma('taixiu').includes('deu'));
});
