// Khuyen mai nap tang ti le thua (dev/kmtile.js) tren trang /toi: van co phi phai khop bien lai, bien lai thieu phi thi lo.
// Dung luong tinh lai that (dev/tinhlai-tho.js) trong hop vm, nhu test/tukiem.test.js.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), vm = require('node:vm');
const { taoDev } = require('../dev.js'), { taoBienLai } = require('../dev/bienlai.js'), { GOI } = require('../tinhlai.js'), KT = require('../dev/kmtile.js');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');

// Mot hop vm dung chung: nap tep luat nhu may chu DEV dua ra, roi chay tinhlai-tho.js
function luongTinh() {
  let ra; const ctx = vm.createContext({ console, crypto: crypto.webcrypto, performance, structuredClone }); ctx.self = ctx;
  ctx.importScripts = (...ds) => ds.forEach(u => vm.runInContext(u.startsWith('/api/tinhlai?tep=') ? GOI[u.slice(17)] : doc(u), ctx, { filename: u }));
  ctx.postMessage = x => { ra = JSON.parse(JSON.stringify(x)); };
  vm.runInContext(doc('dev/tinhlai-tho.js'), ctx, { filename: 'tinhlai-tho' });
  return b => { ctx.onmessage({ data: JSON.parse(JSON.stringify(b)) }); return ra; };
}
const tinhLai = luongTinh();

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmtoi-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  const { mot } = taoBienLai({ store: app, Err: Error, player: (_, f) => f });
  const nguoi = async (name, chip = 1000000) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), id = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, id);
    const p = {
      id, chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w).chip,
      // Mot lenh choi; tra ve ket qua may chu (ma van la choi_van.van cua dong cuoi)
      choi: async (tro, cuoc, them = {}) => { const x = await goi('POST', 'choi', { uid: id, ver: app.q('SELECT ver FROM players WHERE id = ?').get(id).ver, ma: crypto.randomUUID(), tro, cuoc, ...them }, r.ck); assert.equal(x.status, 200, `${tro}: ${x.json.error}`); return x.json; },
      van: () => app.q('SELECT van FROM choi_van WHERE pid = ? AND van IS NOT NULL ORDER BY ver DESC LIMIT 1').get(id).van,
      bienLai: van => JSON.parse(JSON.stringify(mot(id, van))),
      tongSo: () => app.q('SELECT COALESCE(SUM(tra - dat), 0) s FROM choi_van WHERE pid = ?').get(id).s,
    };
    return p;
  };
  // Cau hinh kmTile (ghi thang vao config, nhu quan tri luu)
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  // Cap mot khuyen mai nap dang chay cho nguoi choi (cung dieu kien dangCua trong khuyennap.js)
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  return { app, nguoi, cau, congKm };
}

// Cach choi nhieu buoc (dong bo voi test/tukiem.test.js)
const NHIEU_MO = { leothap: { lv: 'vua' }, khobau: { n: 3 } };
const BUOC = { leothap: (g, i) => g.n >= 2 && i % 2 ? { viec: 'lay' } : { viec: 'chon', o: 0 }, khobau: (g, i) => g.open.length >= 3 && i % 2 ? { viec: 'lay' } : { viec: 'lat', i: g.open.length } };

test('kmTile bat: van mot buoc cua nguoi co khuyen mai khop bien lai; bien lai thieu phi thi lo', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('kt_toi_a'), b = await nguoi('kt_toi_b');
  congKm(a.id); cau({ bat: true, diem: 10 });
  const phi = KT.phiCuoc(100, 10); assert.equal(phi, 10);
  for (let i = 0; i < 8; i++) {
    const cu = a.chip(), r = await a.choi('taixiu', { cua: i % 2 ? 'tai' : 'xiu', muc: 100 });
    assert.equal(a.chip(), cu + r.tra - 100, 'chip = tien sau phi tru cuoc (phi da nam trong tien sau phi)');
    const van = a.van(), bl = a.bienLai(van), k = tinhLai(bl);
    assert.equal(k.tt, 'khop', JSON.stringify(k));
    assert.equal(bl.congBang.ap.km, 10, 'diem khuyen mai duoc cam ket luc mo van');
    assert.equal(bl.tra - bl.hu, r.tra, 'bien lai luu tien sau phi');
    // Bien lai ma khong tru phi (kieu cu) hoac tra ve tien gross: ledger phai bao lech
    const khongPhi = structuredClone(bl); khongPhi.tra += phi;
    assert.equal(tinhLai(khongPhi).tt, 'lech', 'tra gross khong khop tien sau phi');
    const khongKm = structuredClone(bl); khongKm.congBang.ap.km = 0;
    assert.equal(tinhLai(khongKm).tt, 'lech', 'mat diem khuyen mai trong cam ket thi lech');
  }
  assert.equal(a.tongSo(), a.chip() - 1000000, 'so van khop so chip');
  // Nguoi khong co khuyen mai: khong co phi, khong co km trong cam ket
  const rb = await b.choi('taixiu', { cua: 'tai', muc: 100 }), blb = b.bienLai(b.van());
  assert.equal(tinhLai(blb).tt, 'khop'); assert.equal('km' in blb.congBang.ap, false); assert.equal(b.chip(), 1000000 + rb.tra - 100);
});

test('kmTile bat: van nhieu buoc cua nguoi co khuyen mai khop bien lai; phi tinh tren tung buoc dat cuoc', async t => {
  const { app, nguoi, cau, congKm } = await mo(t), a = await nguoi('kt_toi_nhieu');
  congKm(a.id); cau({ bat: true, diem: 10 });
  for (const tro of Object.keys(BUOC)) for (let i = 0; i < 6; i++) {
    const cu = a.chip();
    let r = await a.choi(tro, { viec: 'mo', muc: 100, ...NHIEU_MO[tro] }), dat = r.dat; const van = r.kq.live.van;
    while (!r.kq.live.done) { const g = r.kq.live; r = await a.choi(tro, { van, buoc: g.buoc, ...BUOC[tro](g, i) }); dat += r.dat; }
    assert.equal(dat, 100, `${tro}: tong cuoc`);
    const bl = a.bienLai(van), k = tinhLai(bl);
    assert.equal(k.tt, 'khop', `${tro}: ${JSON.stringify(k)}`); assert.equal(k.dat, 100);
    // Chip thay doi bang dung so van: tien sau phi trong bien lai (ca cac buoc) tru tong cuoc
    assert.equal(a.chip() - cu, bl.tra - bl.dat, `${tro}: chip khop bien lai`);
  }
});
