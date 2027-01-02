// Boss lon gan vao 4 tro ban ca (Vuc Sau: bach tuoc; Vung Troi Thep: tau xanh; Chien Truong Thep: xe tang; Xa Than: phuong hoang).
// Chi DEV: khong vao goi LIVE, khong co trong bang loai LIVE. He so, RTP 95,5% nhu Me Luoi Day. Cac so lieu boss lay tu bang boss trong dev (chi doc, khong sua).
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), os = require('node:os'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated'), plain = v => JSON.parse(JSON.stringify(v));
const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
// Bon boss: tro, id, he so m (theo bang boss trong dev), chieu dai len, trong so wt, so con max, tep chinh/hong (h), ty le khung
const BOSS = [
  { tro: 'vucsau', id: 'ldbachtuoc', m: 200, len: 200, wt: 3, max: 1, anh: ['ldbachtuoc'] },
  { tro: 'khongchien', id: 'ldtauxanh', m: 400, len: 290, wt: 2, max: 1, anh: ['ldtauxanh', 'ldtauxanhh'] },
  { tro: 'thietgiap', id: 'ldxetang', m: 600, len: 260, wt: 2, max: 1, anh: ['ldxetang', 'ldxetangh'] },
];
const BASE_MAX = 150; // loai thuong cao nhat cua moi tro la 150 (rong / ran / Rong bien): boss phai cao hon

test('moi tro co boss o cuoi bang: id, he so, chieu dai, trong so, so con dung nhu bang boss trong dev; boss cao hon moi loai thuong', () => {
  const g = load('g/luoi.js');
  for (const b of BOSS) {
    const ds = plain(g.run(`luLoai('${b.tro}')`)), f = ds.find(x => x.id === b.id);
    assert.ok(f, b.tro); assert.equal(f.m, b.m, b.id); assert.equal(f.len, b.len, b.id); assert.equal(f.wt, b.wt, b.id); assert.equal(f.max, b.max, b.id);
    assert.equal(f.boss, 1, b.id);
    assert.ok(ds.filter(x => !x.boss).every(x => x.m <= BASE_MAX), `${b.tro} loai thuong vuot ${BASE_MAX}`);
    assert.ok(f.m > BASE_MAX, b.id);
    assert.equal(ds.filter(x => x.boss).length, 1, `${b.tro} chi co mot boss`);
  }
});

test('boss khong lam doi loai thuong: 10 loai cua Vuc Sau va 12 loai xe van dung dung bang goc, boss dung sau', () => {
  const g = load('g/luoi.js');
  const vs = plain(g.run(`luLoai('vucsau').map(f => [f.id, f.m, f.len, f.wt, f.max])`));
  assert.deepEqual(vs.slice(0, 10).map(x => x[0]), ['denlong', 'dailua', 'mamlua', 'suaden', 'canden', 'ruapha', 'muclua', 'kiemvang', 'taungam', 'thuyquai']);
  assert.equal(vs.length, 11);
  for (const tro of ['khongchien', 'thietgiap']) {
    const ds = plain(g.run(`luLoai('${tro}')`));
    assert.equal(ds.length, 13, tro); assert.equal(ds.filter(x => x.boss).length, 1, tro);
    assert.equal(ds.filter(x => !x.boss).at(-1).id, tro === 'khongchien' ? 'bphaodai' : 'bphaoxich', tro); // loai cuoi la trum cu, khong doi
  }
});

test('khong gioi han so loai: tro co 15 loai van chay; luLoai khong cat, loai thu 13 tro di dung sau bang goc', () => {
  const g = load('g/luoi.js');
  const dm = Array.from({ length: 15 }, (_, i) => `['t${i}', 'Loai ${i}', 100]`).join(', ');
  g.run(`LU_VUNG.dem15 = { ten: 'Dem', thu: 'vucsau', xe: 'dat', loai: [${dm}] }`);
  const ds = plain(g.run(`luLoai('dem15')`));
  assert.equal(ds.length, 15); assert.equal(ds[14].id, 't14'); assert.ok(ds.every(f => f.m > 0 && f.wt >= 0), 'moi loai co he so');
});

test('ti le bat: moi boss dung 955/1000 (RTP 95,5%) cho noi tuong, quet het so rut 1000*m', () => {
  for (const b of BOSS) {
    const g = load('g/luoi.js');
    const n = plain(g.run(`(luVg = '${b.tro}', (() => { const f = luLoai().find(x => x.id === '${b.id}'); let k = 0; for (let i = 0; i < 1000 * f.m; i++) k += luRoll(f.m, () => i, f.id); return k; })())`));
    assert.equal(n, 955, b.id);
    assert.equal(n / (1000 * b.m) * b.m, 0.955, b.id);
  }
});

test('hinh boss: tep ton tai o cadev (DEV) voi ban bong, ban hong khi co; khung LU_ANH khop so cot, so khung', () => {
  const g = load('g/luoi.js');
  for (const b of BOSS) {
    const a = plain(g.run(`LU_ANH.${b.id}`));
    assert.equal(a.length, 6, b.id);
    const [w, h] = co(`cadev/lop/${b.id}.webp`), [cot, so] = [a[1], a[0]];
    assert.equal(w % cot, 0, `${b.id} cot`); assert.equal(h % Math.ceil(so / cot), 0, `${b.id} hang`);
    assert.ok(fs.existsSync(path.join(A, 'cadev/lop', b.id + 'b.webp')), b.id + ' ban bong');
    for (const x of b.anh) assert.ok(fs.existsSync(path.join(A, 'cadev/lop', x + '.webp')), x);
    if (b.anh.length > 1) assert.ok(fs.existsSync(path.join(A, 'cadev/lop', b.anh[1] + '.webp')), 'ban hong');
  }
  const ph = co('xathan/ldphuong.webp'); assert.equal(ph[0] % 9, 0); assert.equal(ph[1] % 8, 0); // 72 khung, 9 cot 8 hang
});

test('tro Xa Than: phuong hoang la boss, he so 300, mot con, tach khoi cac loai chim thuong', () => {
  const ma = fs.readFileSync(path.join(__dirname, '../dev/xathan.js'), 'utf8');
  assert.match(ma, /ldphuong: V\(/); assert.match(ma, /ldphuong: \{ m: 300, max: 1, wt: 2 \}/);
  assert.match(fs.readFileSync(path.join(__dirname, '../dev/xathan-anh.js'), 'utf8'), /"ldphuong":\[9,72,45,386,435,/); // 72 khung bay (nguon/xathan_ld.py)
});

// ----- Goi LIVE: khong co boss o bat ky dau, tru khi la tep chung -----
test('goi LIVE khong co boss: khong ten tep, khong chuoi boss trong js/css/html; mot tro LIVE van dung nguyen', async t => {
  const { dongGoi } = require('../dong-goi.js');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-')); t.after(() => fs.rmSync(tam, { recursive: true, force: true, maxRetries: 5 }));
  const ra = path.join(tam, 'goi'); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true })) {
    assert.doesNotMatch(String(f), /boss(bachtuoc|tauxanh|xetang|phuong)/, f);
    if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, String(f)), 'utf8'), /boss(bachtuoc|tauxanh|xetang|phuong)|Bạch tuộc khổng lồ|Tàu xanh chiến hạm|Xe tăng hạng nặng|Phượng hoàng lửa/, f);
  }
  const luoi = fs.readFileSync(path.join(ra, 'g/luoi.js'), 'utf8');
  assert.match(luoi, /function luLoai\(id = luVg\) \{\n  const \{ loai: l, day \} = LU_VUNG\[id\];/, 'luLoai LIVE nguyen ban');
  assert.doesNotMatch(luoi, /muoiHai|\.boss\b/);
});

// Goi LIVE: khong ld*, cadev, bosslon, boss-lon, dev/boss o ten tep, noi dung, ke ca bien nap o g/luoi.js (review: test chi tim boss(...) truoc day)
test('goi LIVE khong co hinh boss ld*, thu muc cadev, Boss Lon hay bien moi cua ban DEV', async t => {
  const { dongGoi } = require('../dong-goi.js');
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lb-ld-')); t.after(() => fs.rmSync(tam, { recursive: true, force: true, maxRetries: 5 }));
  const ra = path.join(tam, 'goi'); dongGoi(ra);
  const cam = /\bld(bachtuoc|tauxanh|xetang|phuong)|cadev|bosslon|boss-lon|dev\/boss|BOSS_LOAI|bossphuong|bossxetang/;
  for (const f of fs.readdirSync(ra, { recursive: true })) {
    assert.doesNotMatch(String(f), cam, String(f));
    const duong = path.join(ra, String(f));
    if (fs.statSync(duong).isFile() && /\.(js|css|html|json|svg|txt)$/.test(f)) assert.doesNotMatch(fs.readFileSync(duong, 'utf8'), cam, String(f));
  }
});

// ----- May chu: DEV nhan boss voi ti le dung, tu choi ti le sai; LIVE khong nhan -----
test('may chu DEV: nhan boss o ti le dung, tu choi ti le sai', async t => {
  const os2 = require('node:os'), { create } = require('../server.js'), { taoDev } = require('../dev.js'), { hopLuat: L, theoCa } = require('../choi.js');
  const tam = () => { const d = fs.mkdtempSync(path.join(os2.tmpdir(), 'lb-m-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 })); return d; };
  const mo = async (app, dev) => {
    t.after(async () => { app.server.closeAllConnections(); await app.close(); });
    await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
    const goi = async (p, b, ck = '') => { const r = await fetch(`${g}/api/${p}`, { method: 'POST', headers: { origin: g, cookie: ck, 'content-type': 'application/json' }, body: JSON.stringify(b) }); return { st: r.status, j: await r.json(), ck: r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') }; };
    const dk = await goi('register', { name: 'nguoi_boss', pass: 'mat-khau-boss-1', w: require('../server.js').blank() }), uid = dk.j.user.id; let so = 0;
    app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...require('../server.js').blank(), chip: 1e8 }), uid);
    const ban = (tro, muc, boss, sai) => {
      const c = plain(theoCa(tro, {}, () => ({ ti: L(`luVg = '${tro}'; luLoai().map(luChet)`), hu: L(`TILE.hu.${tro} ?? null`) })));
      if (sai) c.ti = c.ti.map(x => x * 2); // ti le sai: gap doi ti le ma may chu dang tra (choi.js, banCa)
      return goi('choi', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, ma: `van-boss-${++so}-0000000000`, tro, cuoc: { viec: 'ban', ...c, dan: [[muc, boss, 0]] } }, dk.ck);
    };
    return { ban };
  };
  // May chu LIVE that khong co boss: kiem o goi dong-goi (test 7). Ban thu tren may chu thu nghiem (ma DEV) chi kiem duoc tren DEV.
  const dev = await mo(taoDev({ dir: tam() }), true);
  for (const b of BOSS) {
    const ok = await dev.ban(b.tro, 100, b.id);
    assert.equal(ok.st, 200, `${b.id} ${JSON.stringify(ok.j)}`);
    const sai = await dev.ban(b.tro, 100, b.id, true);
    assert.equal(sai.st, 400, `${b.id} tile sai`);
  }
});
