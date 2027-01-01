// Ti le rieng (dev/kmtile.js) cham vao chip: he so Mau Binh theo tile, muc rieng cua tung nguoi o Casino Live, so chip khong lech. Chi DEV
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { nap } = require('../maychoi.js'), { traTheo, LUAT } = require('../live.js');
const L = nap(), nghi = ms => new Promise(r => setTimeout(r, ms));

test('Mau Binh: chip tra dung bang he so hien cho nguoi choi o moi muc 85..99; khong co muc rieng thi theo bang goc', () => {
  const ra = JSON.parse(L(`JSON.stringify([undefined, ...Array.from({ length: 29 }, (_, i) => 85 + i / 2)].map(t => [1, 2, 3].map(n => [t ?? null, n, MB_TRA[n], mbSo(n, t), mbTra(100000, n, t), mbTra(137, n, t)])))`)).flat();
  for (const [t, n, goc, so, tra, le] of ra) {
    const he = t === null ? goc : Math.round(goc * t / 97);
    assert.equal(so, String(he / 100).replace('.', ','), `${t} ${n}`); assert.equal(tra, he * 1000, `${t} ${n}`); assert.equal(le, Math.floor(137 * he / 100), `${t} ${n}`);
  }
});

async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kmhs-')), app = taoDev({ dir, limits: { register: 1000 }, live: { mucBan: {}, nhip: { dat: 4000, khoa: 40, xem: 60, dien: .01, gom: 10 } } });
  t.after(async () => { app.server.closeAllConnections(); await app.close(); fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const o = `http://127.0.0.1:${app.server.address().port}`, { q } = app;
  q('UPDATE config SET json = ?').run(JSON.stringify({ ...JSON.parse(q('SELECT json FROM config').get().json), kmTile: { bat: true, diem: 7 } }));
  const goi = async (p, body, cookie = '') => { const r = await fetch(`${o}/api/${p}`, { method: body ? 'POST' : 'GET', headers: { origin: o, cookie, 'content-type': 'application/json' }, body: body && JSON.stringify(body) }); return { status: r.status, json: await r.json(), ck: r.headers.getSetCookie().at(-1)?.split(';')[0] }; };
  const nguoi = async (ten, coKm) => {
    const r = await goi('register', { name: ten, pass: 'mat-khau-thu-1' }), pid = r.json.user.id;
    q("UPDATE players SET w = json_set(w, '$.chip', 1000000), ver = ver + 1 WHERE id = ?").run(pid);
    if (coKm) {
      const km = Number(q("INSERT INTO nr_km_ct(ten, pt, tran, min, tu, den, tile, tinh, don, lan, suat, bat, at) VALUES('Thử', 100, 1000000, 1, '', '', 1, 'ca', 1, 10, 100, 1, 1)").run().lastInsertRowid);
      q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, 1000, 1000, 1e9, 0, 'dang', ?)").run(crypto.randomInt(1e9), pid, km, Date.now());
    }
    const dong = () => q('SELECT w, ver FROM players WHERE id = ?').get(pid), a = (p, b) => goi(p, b && { uid: pid, ...b }, r.ck);
    await a('ch/tuoi', { du18: true });
    return { pid, ck: r.ck, a, dong, chip: () => JSON.parse(dong().w).chip, choi: (tro, cuoc) => a('choi', { ver: dong().ver, ma: crypto.randomUUID(), tro, cuoc }) };
  };
  return { app, o, q, nguoi };
}

test('Mau Binh o may chu: van giu muc rieng luc mo, vi tru dung muc dat va cong dung mbTra cua muc do', async t => {
  const m = await mo(t), p = await m.nguoi('mb_rieng', true);
  const KT = require('../dev/kmtile.js'), tile = KT.mucNguoi({ q: m.app.q }, JSON.parse(m.q('SELECT json FROM config').get().json), p.pid, 'maubinh');
  assert.equal(tile, 90);
  let thang = 0;
  for (let i = 0; i < 12 || (!thang && i < 60); i++) {
    const truoc = p.chip(); let r = await p.choi('maubinh', { viec: 'mo', muc: 1000, tile, hu: null }); assert.equal(r.status, 200, r.json.error);
    const g = r.json.kq.live; assert.equal(g.tile, tile); assert.equal(p.chip(), truoc - 1000);
    const xep = JSON.parse(L(`JSON.stringify(mbGoiY(${JSON.stringify(g.me)}).flat().map(c => ${JSON.stringify(g.me)}.findIndex(x => x[0] === c[0] && x[1] === c[1])))`));
    r = await p.choi('maubinh', { viec: 'chot', xep, van: g.van, buoc: g.buoc }); assert.equal(r.status, 200, r.json.error);
    const xong = r.json.kq.live, n = xong.an.reduce((a, b) => a + b), tra = L(`mbTra(1000, ${n}, ${tile})`);
    assert.equal(xong.back, tra); assert.equal(p.chip(), truoc - 1000 + tra, `ăn ${n} chi`);
    if (n) { thang++; assert.ok(tra < L(`mbTra(1000, ${n})`), 'mức riêng trả ít hơn mức chung'); }
  }
  assert.ok(thang);
});

test('Casino Live: cung mot van, moi nguoi tra theo muc rieng cua minh; so vi Live khong lech', async t => {
  const m = await mo(t), a = await m.nguoi('live_rieng', true), b = await m.nguoi('live_chung', false);
  for (const p of [a, b]) {
    const r = await p.a('live/nap', { ver: p.dong().ver, so: 100000 }); assert.equal(r.status, 200, r.json.error);
    const s = await fetch(`${m.o}/api/live/nghe?ban=longho`, { headers: { cookie: p.ck } }); assert.equal(s.status, 200); s.body.pipeTo(new WritableStream()).catch(() => {});
  }
  const ban = m.app.casino.ban.longho;
  for (let i = 0; i < 600 && !(ban.pha === 'dat' && ban.den - Date.now() > 3000); i++) await nghi(25);
  const van = ban.van, cua = { d: 1000, t: 1000, h: 1000 };
  let r = await a.a('live/dat', { ban: 'longho', van, ma: crypto.randomUUID(), cua, tile: 89 }); assert.equal(r.status, 200, r.json.error);
  r = await b.a('live/dat', { ban: 'longho', van, ma: crypto.randomUUID(), cua }); assert.equal(r.status, 200, r.json.error);
  const cuoc = p => m.q('SELECT tile, tra, hu FROM lv_cuoc WHERE van = ? AND pid = ?').get(van, p.pid);
  for (let i = 0; i < 800 && cuoc(b).tra === null; i++) await nghi(25);
  const kq = JSON.parse(m.q('SELECT kq FROM lv_van WHERE van = ?').get(van).kq), ra = cuoc(a), rb = cuoc(b);
  assert.equal(ra.tile, 89); assert.equal(rb.tile, null);
  assert.equal(ra.tra - ra.hu, traTheo('longho', 89, cua, kq)); assert.equal(rb.tra - rb.hu, LUAT.longho.tra(cua, kq)); assert.ok(ra.tra - ra.hu < rb.tra - rb.hu);
  for (const [p, c] of [[a, ra], [b, rb]]) assert.equal(m.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.pid).chip, 100000 - 3000 + c.tra);
  assert.deepEqual(m.app.casino.kiem(), []);
});
