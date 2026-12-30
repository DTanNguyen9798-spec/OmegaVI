// Ban toan may o phong chung va kho biet danh (dev/phong.js, dev/biet-danh.js). Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { create } = require('../server.js'), { dongGoi } = require('../dong-goi.js'), { mo } = require('./phong-do.js'), BD = require('../dev/biet-danh.js');
const J = x => JSON.parse(JSON.stringify(x)), thap = t => t.toLowerCase();
const ghiDb = app => ['pb_coc', 'pb_van', 'pb_van_ng', 'tro_nguoi', 'gh_ngay', 'choi_van', 'so_cai'].filter(b => app.q("SELECT 1 FROM sqlite_master WHERE name = ?").get(b)).map(b => `${b}:${app.q(`SELECT COUNT(*) n FROM ${b}`).get().n}`).join(' ');

test('kho biệt danh: vài trăm tên, không trùng, đúng khuôn tên tài khoản; tránh tên đã có và hạn chế trùng giữa các bàn', () => {
  assert.ok(BD.KHO.length >= 300); assert.equal(new Set(BD.KHO.map(thap)).size, BD.KHO.length);
  for (const t of BD.KHO) assert.match(t.normalize('NFKC'), /^[\p{Script=Latin}0-9_]{3,20}$/u, t);
  const dung = BD.KHO.slice(2), bo = BD.dangKy(() => dung);
  for (let i = 0; i < 40; i++) assert.ok(BD.KHO.slice(0, 2).includes(BD.lay()), 'chọn tên chưa bàn nào dùng');
  assert.equal(BD.lay([BD.KHO[0].toUpperCase()]), BD.KHO[1]); bo();
  assert.equal(BD.gioi(BD.lay([], 'nu')), 'nu');
  const c = BD.chanDung([null, BD.NU[0], BD.NAM[0], BD.NU[1]], [['lan', 'nu'], ['nghia', 'nam'], ['thanh', 'nam']]);
  assert.deepEqual([c[0], c[1], c[3]], [null, 'lan', null]); assert.ok(['nghia', 'thanh'].includes(c[2]));
});

for (const tro of ['tienlen', 'demla', 'samloc', 'phom', 'lieng', 'texas']) test(`${tro}: bàn toàn máy chạy khi có người xem, không ghi gì; người vào chờ hết ván rồi máy nhường ghế`, async t => {
  const m = await mo(t, undefined, undefined, tro, { ao: 2, doi: .5 }), a = await m.nguoi('lan_1'), muc = tro === 'texas' ? 10 : 100;
  const ds = () => [...m.app.phong.ao.values()];
  await m.buoc(); assert.equal(ds().length, 0, 'chưa ai xem thì không mở bàn');
  await a.xem(); // de so cai ghi xong phan chip test nap thang vao vi
  const truoc = ghiDb(m.app), chip = a.chip(); let van = 0, cu = new Set();
  for (let i = 0; i < 1200 && (van < 3 || i < 40); i++) {
    const d = await a.xem(); assert.equal(d.ngoai, true); await m.buoc(1000);
    for (const P of ds()) if (P.van && !cu.has(P.van.id)) { cu.add(P.van.id); van++; }
    const ten = ds().flatMap(P => P.van?.ai.map(x => x.ten) ?? []); assert.equal(new Set(ten.map(thap)).size, ten.length, 'không trùng trong bàn và giữa các bàn');
  }
  assert.ok(van >= 3, String(van)); assert.equal(ds().length, 2); assert.equal(m.phong().length, 0, 'không chiếm chỗ phòng thật');
  const d = await a.xem(); assert.equal(d.ban.length, 2); assert.ok(d.ban.every(b => b.ten.length === 4 && d.muc.includes(b.muc))); assert.doesNotMatch(JSON.stringify(d.ban), /Máy|Tự động/);
  assert.equal(ghiDb(m.app), truoc); assert.equal(a.chip(), chip);

  // Vao dung muc cua mot ban dang choi: ngoi cho, chua mat chip; het van moi duoc chia
  const P = ds()[0]; await m.chay(async () => (await a.xem(), P.pha === 'choi'));
  const mucBan = P.muc, ghiTruoc = ghiDb(m.app); ds().forEach(x => { if (x !== P && x.muc === mucBan) m.app.phong.ao.delete(x.id); });
  assert.equal((await a.vao(mucBan)).st, 200); assert.equal(m.phong()[0], P); assert.equal(m.app.phong.ao.has(P.id), false);
  const cho = await a.xem(), tenVan = J(P.van.ai.map(x => x.ten));
  assert.equal(cho.pha, 'choi'); assert.equal(cho.choi, false); assert.ok(cho.ghe.some(g => g.vao === 'lan_1')); assert.equal(a.chip(), chip);
  await m.chay(() => P.pha !== 'choi'); assert.equal(ghiDb(m.app), ghiTruoc, 'ván toàn máy kết thúc cũng không ghi'); assert.equal(a.chip(), chip);
  assert.equal(P.thang, null, 'người mới vào chơi ván đầu như ở bàn mới'); assert.deepEqual(J(P.van.ai.map(x => x.ten)), tenVan);
  await m.chay(() => P.pha === 'cho'); assert.equal((await a.san()).st, 200); await m.chay(() => P.pha === 'choi' || P.pha === 'ket');
  const e = await a.xem(); assert.equal(e.choi, true); assert.equal(e.ghe.filter(g => g.may).length, 3); assert.equal(new Set(e.ghe.map(g => thap(g.ten))).size, 4);
  if (tro !== 'texas') assert.ok(m.app.q('SELECT COUNT(*) n FROM pb_van').get().n === 1);
});

test('ghế tự động giữ tên qua các ván khi còn ngồi; roi hết người thì bàn đóng; trần số bàn và số nước mỗi nhịp', async t => {
  const m = await mo(t, undefined, undefined, 'tienlen', { ao: 4, aoTran: 5, aoNuoc: 1, doi: 0 }), a = await m.nguoi('lan_1');
  for (const tro of ['tienlen', 'phom']) await a.c('GET', 'phong/xem?tro=' + tro);
  for (let i = 0; i < 12; i++) { await m.buoc(); }
  assert.equal(m.app.phong.ao.size, 5);
  const nuoc = () => [...m.app.phong.ao.values()].reduce((s, P) => s + (P.van?.buoc ?? 0), 0), truoc = nuoc(); await m.buoc(5000); assert.ok(nuoc() - truoc <= 1);
  const P = [...m.app.phong.ao.values()][0], ten = J(P.may);
  for (let i = 0; i < 400 && P.pha !== 'ket'; i++) { await a.c('GET', 'phong/xem?tro=' + P.tro); await m.buoc(1000); }
  assert.deepEqual(J(P.may), ten);
  const x = nuoc(); for (let i = 0; i < 5; i++) await m.buoc(60000); assert.equal(nuoc(), x, 'không ai xem thì đứng yên'); await m.buoc(11 * 60000); assert.equal(m.app.phong.ao.size, 0);
  await a.vao(); await a.roi(); await m.buoc(); assert.equal(m.phong().length, 0);
});

test('LIVE: không có kho biệt danh, máy chủ không phát tệp này', async t => {
  const goi = fs.mkdtempSync(path.join(os.tmpdir(), 'bd-goi-')); t.after(() => fs.rmSync(goi, { recursive: true, force: true }));
  const { ds } = dongGoi(path.join(goi, 'live'));
  assert.deepEqual(ds.filter(f => /biet-danh|^dev\//.test(f)), []);
  for (const f of ds.filter(f => /\.(js|html|css)$/.test(f))) assert.doesNotMatch(fs.readFileSync(path.join(goi, 'live', f), 'utf8'), /biet-danh|BIETDANH/, f);
  for (const f of ['g/tienlen.js', 'g/phom.js', 'g/lieng.js']) assert.match(fs.readFileSync(path.join(goi, 'live', f), 'utf8'), /class="nhan-may">Máy</, `gói LIVE giữ nhãn: ${f}`);
  assert.doesNotMatch(fs.readFileSync(path.join(__dirname, '../dev/phong-texas-web.js'), 'utf8'), /tx-may|>Tự động</, 'DEV không gắn nhãn máy');
  const m = await mo(t, undefined, create); assert.equal((await fetch(`http://127.0.0.1:${m.app.server.address().port}/dev/biet-danh.js`)).status, 404);
});
