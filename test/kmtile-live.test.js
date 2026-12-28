// Khuyen mai nap tang ti le thua (dev/kmtile.js) tren Casino Live (live.js): phi tinh tren tong cuoc cua van, mua them tru them phan phi, huy van tra lai ca phi.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js');
const cho = ms => new Promise(r => setTimeout(r, ms));

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmlive-')), app = taoDev({ dir, limits: { register: 1000 }, live: { nhip: { dat: 500, khoa: 40, xem: 60, dien: .01, gom: 10 }, mucBan: {} } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d) || {}, ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(body && JSON.stringify(body));
  });
  // Ngoi vao ban: giu mot ket noi nghe thi ban moi chay van (khong co ai thi ban nghi)
  const nghe = ck => new Promise((ok, no) => {
    const r = http.get({ host: '127.0.0.1', port, path: '/api/live/nghe?ban=roulette', agent: false, headers: { cookie: ck } }, s => { s.on('data', () => {}); s.on('error', () => {}); ok({ dong: () => r.destroy() }); });
    r.on('error', no);
  });
  const nguoi = async (name, chip) => {
    const r = await goi('POST', 'register', { name, pass: 'mat-khau-thu-1' }), uid = r.json.user.id;
    app.q("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = ?").run(chip, uid);
    const p = { uid, ck: r.ck, ver: r.json.ver, chipO: () => app.q('SELECT chip FROM lv_vi WHERE pid = ?').get(uid)?.chip ?? 0, lc: () => app.q('SELECT dat, km, phi, tra FROM lv_cuoc WHERE pid = ?').get(uid) };
    p.nap = async so => { const x = await goi('POST', 'live/nap', { uid, ver: p.ver, so }, r.ck); assert.equal(x.status, 200, JSON.stringify(x.json)); p.ver = x.json.ver ?? p.ver; };
    p.dat = (van, cua) => goi('POST', 'live/dat', { uid, ban: 'roulette', van, cua, ma: crypto.randomUUID() }, r.ck);
    p.xoa = van => goi('POST', 'live/xoa', { uid, ban: 'roulette', van }, r.ck);
    return p;
  };
  // Doi ban mo cua dat cuoc; tra ve ma van
  const vanDat = async () => { for (let i = 0; i < 400; i++) { const b = app.casino.ban.roulette; if (b?.pha === 'dat') return b.van; await cho(10); } throw new Error('khong co van dat cuoc'); };
  // Doi van xong (khong con cuoc chua tra)
  const chotXong = async uid => { for (let i = 0; i < 400; i++) { if (!app.q('SELECT 1 FROM lv_cuoc WHERE pid = ? AND tra IS NULL').get(uid)) return; await cho(10); } throw new Error('van khong xong'); };
  // Cau hinh kmTile (ghi thang vao config, nhu quan tri luu)
  const cau = kmTile => app.q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(app.q('SELECT json FROM config').get().json), kmTile }));
  // Cap mot khuyen mai nap dang chay cho nguoi choi (cung dieu kien dangCua trong khuyennap.js)
  const congKm = pid => {
    const km = Number(app.q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, ?)").run(Date.now()).lastInsertRowid);
    app.q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1000, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
  };
  return { app, port, nghe, nguoi, vanDat, chotXong, cau, congKm };
}

test('kmTile bat, Casino Live: phi tren tong cuoc van; mua them tru them phan phi; het van tra tien sau phi; huy van tra lai ca phi', async t => {
  const { app, nghe, nguoi, vanDat, chotXong, cau, congKm } = await mo(t);
  const a = await nguoi('kt_live_a', 1000), b = await nguoi('kt_live_b', 1000);
  congKm(a.uid); cau({ bat: true, diem: 10 });
  await a.nap(1000); await b.nap(1000);
  const ta = await nghe(a.ck), tb = await nghe(b.ck);
  try {
    // Van 1: nguoi co khuyen mai dat 55 roi them 45 (toi da 100 moi van). Phi tinh tren TONG cuoc: round(55 x 10%) = 6, roi tong 100 thi phi 10, them 4
    const van1 = await vanDat();
    const r1 = await a.dat(van1, { red: 55 }); assert.equal(r1.status, 200, JSON.stringify(r1.json));
    assert.deepEqual(a.lc(), { dat: 55, km: 10, phi: 6, tra: null }, 'phi 6 luc dat dau');
    assert.equal(a.chipO(), 939);
    const r2 = await a.dat(van1, { black: 45 }); assert.equal(r2.status, 200, JSON.stringify(r2.json));
    assert.equal(a.lc().phi, 10, 'phi tich luy tinh tren tong cuoc van');
    assert.equal(a.chipO(), 890, 'them 45 tru 45 + 4 phi');
    await chotXong(a.uid);
    const tra = a.lc().tra; assert.ok(Number.isSafeInteger(tra) && tra >= 0);
    assert.equal(a.chipO(), 890 + tra, 'tien tra cong vao vi, phi khong cong lai');
    assert.deepEqual(app.casino.kiem(), [], 'vi ban va so cuoc khop');
    // Van 2: nguoi co khuyen mai dat roi huy: tra lai ca cuoc va phi
    const van2 = await vanDat(), truoc = a.chipO();
    assert.equal((await a.dat(van2, { red: 100 })).status, 200);
    assert.equal(a.chipO(), truoc - 110);
    assert.equal((await a.xoa(van2)).status, 200);
    assert.equal(a.chipO(), truoc, 'huy tra lai ca phi');
    assert.deepEqual(app.casino.kiem(), []);
    // Nguoi khong co khuyen mai: khong phi, so chip nhu cu
    const van3 = await vanDat();
    assert.equal((await b.dat(van3, { red: 100 })).status, 200);
    assert.equal(b.lc().phi, 0, 'khong co khuyen mai thi khong phi'); assert.equal(b.chipO(), 900);
  } finally { ta.dong(); tb.dong(); }
});
