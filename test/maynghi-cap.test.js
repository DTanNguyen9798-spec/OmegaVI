// Cap nghi cua may bai (DEV): mac dinh khong doi gi, chot luc chia, tu ha khi dong, chi Chu chinh, ghi nhat ky, khong nhin bai nguoi khac, do hang cho
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js'), { MAY_BAI, hopLuat: L } = require('../choi.js'), { taoMayNghi } = require('../maynghi.js');
const { MUC, MAC_DINH, chonMuc, khuyenNghi, taoSoNghi, taoMayNghiQt } = require('../dev/maynghi-cap.js');
const J = x => JSON.parse(JSON.stringify(x));

test('chọn mức: cố định; tự hạ theo hàng chờ hoặc p95, không bao giờ nâng quá mức cố định', () => {
  assert.equal(MAC_DINH.che, 'codinh'); assert.equal(MAC_DINH.muc, 'day');
  assert.equal(chonMuc(MAC_DINH, { hang: 99, p95: 99999 }).ma, 'day');
  const tu = { ...MAC_DINH, che: 'tu' };
  assert.equal(chonMuc(tu, { hang: 0, p95: 0 }).ma, 'day');
  assert.equal(chonMuc(tu, { hang: 6, p95: 0 }).ma, 'tu');
  assert.equal(chonMuc(tu, { hang: 0, p95: 3000 }).ma, 'tam');
  assert.equal(chonMuc({ ...tu, muc: 'it' }, { hang: 50, p95: 0 }).ma, 'it');
});

test('số đo một giờ và khuyến nghị', () => {
  let t = 1e9; const so = taoSoNghi({ gio: () => t });
  for (let i = 1; i <= 100; i++) so.ghi({ tong: i * 10, chay: i });
  so.ghi({ tuChoi: true });
  const s = so.tom(6e4);
  assert.deepEqual([s.n, s.p50, s.p95, s.tuChoi], [100, 510, 960, 1]);
  assert.equal(so.phut().length, 60); assert.equal(so.phut().at(-1).n, 100);
  t += 2 * 36e5; so.ghi({ tong: 1, chay: 1 });
  assert.equal(so.tom(36e5).n, 1, 'số cũ quá một giờ bị bỏ');
  const do_ = { cpu: Object.fromEntries(MUC.map((m, i) => [m.ma, { lenh: { tienlen: { tb: 64 / 2 ** i }, demla: { tb: 64 / 2 ** i } } }])) };
  assert.equal(khuyenNghi(do_, { n: 0, tuChoi: 0, p95: null, giay: 300 }, 3).muc, 'day');
  assert.equal(khuyenNghi(do_, { n: 600, tuChoi: 0, p95: 200, giay: 300 }, 3).muc, 'day'); // 2 lệnh/giây: bận 4%
  assert.equal(khuyenNghi(do_, { n: 18000, tuChoi: 0, p95: 4000, giay: 300 }, 3).muc, 'nua'); // 60 lệnh/giây: đầy đủ bận 128%, một nửa 64%
  assert.equal(khuyenNghi(null, { n: 0, tuChoi: 0, giay: 300 }, 3).muc, null);
});

test('maynghi báo thời gian chờ và lần từ chối; không truyền ghi thì như cũ', async () => {
  const su = [], m = taoMayNghi({ Err: class extends Error {}, luong: 1, hangDai: 1, ghi: e => su.push(e) });
  const g = L('tlNew')(100, 1, Array.from({ length: 52 }, (_, i) => i * 37 % 52));
  const p = m.hoi(7, { tro: 'tienlen', g: J(g) });
  assert.throws(() => m.xem(7));
  const r = await p; await m.dong();
  assert.ok(r.di.length);
  assert.equal(su.filter(e => e.tuChoi).length, 1);
  const x = su.find(e => !e.tuChoi); assert.ok(x.tong >= x.chay && x.chay > 0 && !x.loi);
});

test('một người gửi dồn quá phần của mình không bị ghi là máy chủ báo bận', async () => {
  const su = [], m = taoMayNghi({ Err: class extends Error {}, luong: 1, moiNguoi: 1, ghi: e => su.push(e) });
  const p = m.hoi(7, { tro: 'tienlen', g: J(L('tlNew')(100, 1, Array.from({ length: 52 }, (_, i) => i * 37 % 52))) });
  assert.throws(() => m.xem(7)); m.xem(8);
  await p; await m.dong();
  assert.equal(su.filter(e => e.tuChoi).length, 0);
});

test('tự hạ: vài lệnh chậm lẻ loi không hạ cấp cả trang, đủ lệnh chậm hay hàng dài mới hạ', () => {
  const db = new (require('node:sqlite').DatabaseSync)(':memory:'), so = taoSoNghi(); let doi = 0;
  db.exec('CREATE TABLE players(id, loai); CREATE TABLE choi_van(pid, tro, dat, tra, kb, luc)'); // bảng trang quản trị đọc tổng cược
  const m = taoMayNghiQt({ store: { db, q: s => db.prepare(s), audit() {} }, Err: Error, admin: f => f, nghi: { tinhTrang: () => ({ doi, viec: doi, toiDa: 3 }) }, so });
  const muc = () => m.routes['GET /api/admin/maynghi']().dangDung;
  for (let i = 0; i < 30; i++) so.ghi({ tong: 9000, chay: 9000 });
  assert.equal(m.mau('tienlen'), undefined, 'mặc định cố định: tải cao cũng không đổi máy');
  db.prepare('INSERT INTO dev_maynghi VALUES(1, ?)').run(JSON.stringify({ ...MAC_DINH, che: 'tu' }));
  assert.equal(m.mau('tienlen'), 30); assert.equal(m.mau('phom'), undefined);
  const so2 = taoSoNghi(), m2 = taoMayNghiQt({ store: { db, q: s => db.prepare(s), audit() {} }, Err: Error, admin: f => f, nghi: { tinhTrang: () => ({ doi }) }, so: so2 });
  so2.ghi({ tong: 9000, chay: 9000 });
  assert.equal(m2.mau('tienlen'), undefined, 'một lệnh chậm'); assert.equal(m2.routes['GET /api/admin/maynghi']().dangDung, 'day');
  doi = 6; assert.equal(m2.mau('tienlen'), 60, 'hàng dài'); assert.equal(muc(), 'tam');
});

test('mức nghĩ thấp vẫn đi đúng luật và không nhìn bài người khác; mức đầy đủ y bản chơi', () => {
  require('../dev/maycap-phu.js'); // gắn máy chia cấp như luồng phụ
  for (const tro of ['tienlen', 'demla', 'samloc']) for (let v = 0; v < 2; v++) {
    const xao = Array.from({ length: 52 }, (_, i) => i).sort((a, b) => ((a * 37 + v * 11) % 53) - ((b * 37 + v * 11) % 53));
    const g = tro === 'samloc' ? L('smNew')(100, v, xao, v + 1) : L('tlNew')(100, v, xao);
    if (tro === 'demla') g.gia = 100;
    g.mau = MUC.at(-1)[tro];
    for (let n = 0; !g.done && n < 200; n++) {
      if (!g.turn) g.turn = g.turn ?? 0;
      const p = g.turn, khac = J(g), an = [0, 1, 2, 3].filter(q => q !== p).flatMap(q => khac.hands[q]).reverse();
      for (const q of [0, 1, 2, 3]) if (q !== p) khac.hands[q] = an.splice(0, khac.hands[q].length).sort((a, b) => a - b);
      const a = MAY_BAI[tro](g), b = MAY_BAI[tro](khac);
      assert.ok(a, `${tro}: nước sai`);
      assert.equal(String(a.cards ?? a.bao), String(b?.cards ?? b?.bao), `${tro}: đổi bài người khác thì nước đổi`);
    }
    assert.ok(g.done);
  }
  const goc = L('tlNew')(100, 1, [...Array(52).keys()].reverse()), day = J(goc); day.mau = MUC[0].tienlen;
  assert.deepEqual(MAY_BAI.tienlen(goc), MAY_BAI.tienlen(day));
});

test('chỉ Chủ đổi mức, ghi nhật ký, có hiệu lực từ ván sau; doanh thu lấy từ sổ', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-mncap-')), app = taoDev({ dir, hanNghi: 60000, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goc = `http://127.0.0.1:${app.server.address().port}`;
  const goi = async (m, p, b, ck = '') => { const r = await fetch(`${goc}/api/${p}`, { method: m, headers: { cookie: ck, origin: goc, 'content-type': 'application/json' }, body: m === 'GET' ? undefined : JSON.stringify(b ?? {}) }); return { st: r.status, ck: r.headers.getSetCookie().at(-1)?.split(';')[0], ...await r.json() }; };
  await setAdmin(app, 'quan_tri', 'mat-khau-quan-tri-1');
  const vao = async (name, pass) => (await goi('POST', 'admin/login', { name, pass })).ck;
  const chu = await vao('quan_tri', 'mat-khau-quan-tri-1');
  const d = await goi('POST', 'register', { name: 'nguoi_1', pass: 'mat-khau-thu-1' }), id = d.user.id;
  assert.notEqual((await goi('GET', 'admin/maynghi', null, d.ck)).st, 200, 'người chơi không vào được');
  const tao = await goi('POST', 'admin/pt/tao', { ten: 'quan_ly_1', pass: 'mat-khau-quan-ly-1', vai: 'quanly', cua: 'mat-khau-quan-tri-1' }, chu);
  assert.equal(tao.st, 200, tao.error);
  const ql = await vao('quan_ly_1', 'mat-khau-quan-ly-1');
  assert.ok(ql);
  for (const [m, p] of [['GET', 'admin/maynghi'], ['POST', 'admin/maynghi/dat']]) assert.equal((await goi(m, p, { che: 'codinh', muc: 'it' }, ql)).st, 403, `${p}: Quản lý không được`);

  await goi('POST', 'dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: 100000, key: 'mncap-chip' });
  const choi = (tro, cuoc) => goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc }, d.ck);
  const vanDo = () => { const h = app.q("SELECT g FROM choi_do WHERE pid = ? AND tro = 'tienlen'").get(id); return h && JSON.parse(h.g); };
  const moVan = async () => { let r; do { r = await choi('tienlen', { viec: 'mo', muc: 100 }); assert.equal(r.st, 200, r.error); } while (r.kq.live.done); return r; };
  const het = async r => {
    for (let i = 0; !r.kq.live.done && i < 60; i++) {
      const g = r.kq.live, l = L('tlLegal')(g.hands[0], g.table, g.must);
      r = await choi('tienlen', l.length ? { viec: 'danh', van: g.van, buoc: g.buoc, la: [...l[0]] } : { viec: 'bo', van: g.van, buoc: g.buoc });
    }
    assert.ok(r.kq.live.done);
  };
  let r = await moVan();
  assert.equal(vanDo().mau, undefined, 'mặc định không ghi gì vào ván');
  const dat = await goi('POST', 'admin/maynghi/dat', { che: 'codinh', muc: 'it' }, chu);
  assert.equal(dat.st, 200, dat.error); assert.equal(dat.dangDung, 'it');
  assert.equal((await goi('POST', 'admin/maynghi/dat', { che: 'codinh', muc: 'bua' }, chu)).st, 400);
  assert.equal((await goi('POST', 'admin/maynghi/dat', { che: 'tu', muc: 'day', nhe: { hang: 0, p95: 1, muc: 'tu' } }, chu)).st, 400);
  assert.equal(vanDo().mau, undefined, 'ván đang dở giữ mức cũ');
  await het(r);
  r = await moVan();
  assert.equal(vanDo().mau, 12, 'ván sau theo mức mới'); assert.equal(r.kq.live.mau, undefined);
  await het(r);
  const nk = app.q("SELECT admin, detail FROM audit WHERE action = 'Đổi cấp nghĩ của máy (DEV)'").all();
  assert.equal(nk.length, 1); assert.equal(nk[0].admin, 'quan_tri'); assert.match(nk[0].detail, /mức day.*mức it/);
  const b = await goi('GET', 'admin/maynghi', null, chu);
  const so = app.q("SELECT TOTAL(dat) dat, TOTAL(tra) tra FROM choi_van WHERE tro = 'tienlen' AND kb IS NULL").get();
  assert.ok(so.dat >= 200); assert.deepEqual([b.cuoc.tienlen.dat, b.cuoc.tienlen.tra], [so.dat, so.tra]); assert.equal(b.cuoc.demla.dat, 0);
  assert.ok(b.song.phut5.n > 0, 'đo được lệnh thật');
});
