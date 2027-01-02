// Ban may bay (khongchien) va xe tang (thietgiap): chung bo may, chung toan voi Me Luoi Day; anh va so lieu khop nguon/xe.py
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), { load } = require('./load.js');
const A = path.join(__dirname, '../assets/generated'), fresh = () => load('g/luoi.js'), plain = v => JSON.parse(JSON.stringify(v));
const XE = ['khongchien', 'thietgiap'];
const X30 = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync(path.join(A, 'nguon/xe30.json'), 'utf8'))).map(([id, { len, tro, cao, ...v }]) => [id, Object.fromEntries(Object.entries(v).filter(([, z]) => !Array.isArray(z) || z.length))])); // lop roi (nguon/xe30.py) thay so lieu cu

test('mười hai loại đầu mỗi trò, cùng hệ số, tốc độ, mật độ, độ hay ra với Mẻ Lưới Đầy; loài thứ mười ba trở đi là boss (test/luoi-boss.test.js)', () => {
  const g = fresh(), goc = plain(g.run("luLoai('luoi').map(f => [f.m, f.spd, f.n, f.max, f.wt])"));
  assert.equal(goc.length, 12);
  for (const id of XE) assert.deepEqual(plain(g.run(`luLoai('${id}').slice(0, 12).map(f => [f.m, f.spd, f.n, f.max, f.wt])`)), goc, id);
  const ten = plain(g.run('Object.keys(LU_VUNG).flatMap(id => luLoai(id).map(f => [f.id, f.name]))'));
  assert.equal(new Set(ten.map(t => t[0])).size, ten.length); assert.equal(new Set(ten.map(t => t[1])).size, ten.length);
});
test('tỉ lệ trả bằng trò cá: quét hết số rút, mỗi loại đúng 955/1000, cả súng thường lẫn pháo', () => {
  const g = fresh(), dem = (id, bat) => plain(g.run(`(luVg = '${id}', luLoai().map(f => { let n = 0; for (let i = 0; i < 1000 * f.m; i++) n += luRoll(f.m, () => i, f.id, ${bat}); return [f.m, luChet(f), n]; }))`));
  for (const bat of [1, 2]) {
    const goc = dem('luoi', bat);
    for (const id of XE) { const d = dem(id, bat); assert.deepEqual(d.slice(0, 12), goc, `${id} ${bat}`); if (bat === 1) assert.ok(d.every(x => x[2] === 955), `${id} boss`); }
  }
  assert.ok(dem('luoi', 1).every(x => x[2] === 955));
});
test('cùng một chuỗi viên bắn, cùng số rút: chip của trò xe và trò cá đi y như nhau', () => {
  const choi = id => plain(fresh().run(`luVg = '${id}'; let k = 0; const r = n => (k += 7919) % n, ds = luLoai().slice(0, 12);
    const ra = []; for (let i = 0; i < 600; i++) { const b = LU_BETS[i % 8]; luShoot(b); ra.push(i % 11 ? luHit(b, ds[i % ds.length], r) : (luRefund(b), -1), w.chip); }
    ra.push(luCur().bet, luCur().back, w.live.luoi === undefined || '${id}' === 'luoi'); ra;`));
  const goc = choi('luoi');
  for (const id of XE) assert.deepEqual(choi(id), goc, id);
});

const co = f => { const b = fs.readFileSync(path.join(A, f)), k = b.toString('latin1', 12, 16); return k === 'VP8X' ? [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1] : k === 'VP8L' ? [(b.readUInt32LE(21) & 0x3fff) + 1, (b.readUInt32LE(21) >> 14 & 0x3fff) + 1] : [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff]; };
test('số liệu trong g/luoi.js khớp nguon/xe.json; đủ ảnh, đủ khung, đủ điểm ảnh cho màn máy tính', () => {
  const g = fresh(), J = { ...JSON.parse(fs.readFileSync(path.join(A, 'nguon/xe.json'), 'utf8')), ...X30 };
  let nang = 0;
  for (const id of XE) for (const f of plain(g.run(`luLoai('${id}')`)).filter(f => !f.id.startsWith('ld'))) {
    const j = J[f.id], m = plain(g.run(`LU_ANH.${f.id}`)), x = plain(g.run(`LU_XE.${f.id}`));
    assert.deepEqual(m, j.anh, f.id);
    for (const k of ['q', 'l', 's', 'bui', 't', 'tr', 'xi']) assert.deepEqual(x[k], j[k], `${f.id} ${k}`);
    for (const u of ['', 'b', ...(x.tr ? ['t'] : []), ...(x.xi ? ['x'] : []), ...(x.mon ? ['m'] : [])]) nang += fs.statSync(path.join(A, id, 'lop', f.id + u + '.webp')).size;
    const [w, h] = co(`${id}/lop/${f.id}.webp`), cot = m[1], hang = Math.ceil(m[0] / cot);
    assert.equal(w % cot + h % hang, 0, f.id); assert.equal(m[0], id === 'thietgiap' && !x.xi && !x.gai ? 8 : 1, f.id); // xi: dai xich cuon luc ve (nguon/chuga.py)
    assert.ok(w / cot >= m[4] / 100 * f.len * 1.85, `${f.id} mờ`);
  }
  assert.ok(nang < 3e6, `ảnh mục tiêu ${nang} byte`);
  for (const id of XE) for (const t of ['nenngang', 'nendoc', 'nen', 'o_canh', 'o_chu']) assert.ok(fs.existsSync(path.join(A, id, 'lop', t + '.webp')), `${id} ${t}`);
});
test('loài mới (biến thể hình): mỗi trò ít nhất năm, đủ ảnh, giữ nguyên id, hệ số, tỉ lệ và số con của loài gốc', () => {
  const g = fresh(), J = { ...JSON.parse(fs.readFileSync(path.join(A, 'nguon/bienthe.json'), 'utf8')), ...X30 }, bt = plain(g.run('LU_BIENTHE')), ten = [];
  const CA = ['luoi', 'vucsau', 'sanquai', 'bangcuc'];
  assert.deepEqual(Object.keys(bt).sort(), [...CA, 'longcung', ...XE].sort()); // longcung: chi co rong Kim Long bay
  // Than long lam ve lai tu anh net chu du an (nguon/boss_net.py): dai boi 48 khung <id>v, dai trung don moi
  J.crongthan = { anh: [48, 8, -143.23, -102.43, 282.56, 167.57] }; J.crongthanh = { anh: [24, 6, -156.97, -117.36, 310.94, 185.79] };
  const tep = (h, u) => h === 'crongthan' && !u ? h + 'v' : h + u;
  for (const [vung, m] of Object.entries(bt)) {
    const goc = plain(g.run(`luLoai('${vung}').map(f => f.id)`)), ds = Object.values(m).flat();
    assert.ok(ds.length >= (vung === 'longcung' ? 1 : 5), vung);
    for (const k of Object.keys(m)) assert.ok(goc.includes(k), `${vung} ${k}`);
    for (const [h, name, len] of ds) {
      if (!(vung === 'longcung' && h === 'ckimlongbay')) ten.push(h, name); assert.ok(len > 0 && !goc.includes(h), h); // Kim Long co o hai tro cung chu de
      const ca = CA.includes(vung) || vung === 'longcung', tr = ca ? false : g.run(`!!LU_XE.${h}.tr`), xi = ca ? false : g.run(`!!LU_XE.${h}.xi`), thu = ca ? 'cadev' : vung, a = plain(g.run(`LU_ANH.${h}`));
      assert.deepEqual(a, J[h].anh, h); if (ca) assert.ok(a[0] >= 30, h);
      if (ca) for (const u of ['n', 'h']) if (J[h + u]) { assert.deepEqual(plain(g.run(`LU_ANH.${h + u}`)), J[h + u].anh, h + u); assert.ok(fs.existsSync(path.join(A, thu, 'lop', h + u + '.webp')), h + u); const [, , x, y, w, c] = J[h + u].anh; assert.ok(x < 0 && y < 0 && x + w > 0 && y + c > 0, h + u + ' goc toa do nam trong hop'); }
      for (const u of ['', 'b', ...(tr ? ['t'] : []), ...(xi ? ['x'] : [])]) assert.ok(fs.existsSync(path.join(A, thu, 'lop', tep(h, u) + '.webp')), h + u);
      const [w, cao] = co(`${thu}/lop/${tep(h, '')}.webp`); assert.equal(w % a[1] + cao % Math.ceil(a[0] / a[1]), 0, h);
    }
  }
  assert.equal(new Set(ten).size, ten.length);
  const ra = plain(g.run(`luVg = 'luoi'; const s = luLoai().find(f => f.id === 'map'); LU_CA.cmapmay = LU_CA.cnhatang = { naturalWidth: 9 };
    const r = Array.from({ length: 300 }, () => luBienThe(s)); [r.every(f => f.id === s.id && f.m === s.m && f.max === s.max && f.wt === s.wt && (f.goc || f) === s), new Set(r.map(f => f.hinh || f.id)).size]`));
  assert.deepEqual(ra, [true, 3]);
});
test('mở trò: tải đúng ảnh trong thư mục của trò, không đòi bản canho hay canhd', () => {
  for (const [rong, cao] of [[360, 800], [1920, 1080]]) for (const id of XE) {
    const g = fresh(), tao = [];
    g.ctx.Image = class { constructor() { tao.push(this); this.naturalWidth = 0; } };
    Object.assign(g.ctx, { innerWidth: rong, innerHeight: cao, devicePixelRatio: 3, navigator: {}, DH: { cfg: () => ({ tiet: 0 }), dpr: () => 1 } });
    g.run(`lu = {}; luVg = '${id}'; luTai()`);
    for (const i of tao) { i.naturalWidth = i.naturalHeight = 800; i.onload?.(); }
    assert.ok(!tao.some(i => /canh[od]/.test(i.src || '')), id);
    for (const i of tao) if (i.src) assert.ok(fs.existsSync(path.join(A, '../..', i.src)), i.src);
  }
});
test('chỉ có ở DEV: máy chủ LIVE và gói LIVE không có hai trò; DEV từ chối mức ngoài sảnh', async t => {
  const os = require('node:os'), { create, blank, openDb } = require('../server.js'), { chuyen } = require('../chuyenvi.js'), { taoDev } = require('../dev.js'), { dongGoi } = require('../dong-goi.js'), { hopLuat: L, theoCa } = require('../choi.js');
  const tam = () => { const d = fs.mkdtempSync(path.join(os.tmpdir(), 'xb-')); t.after(() => fs.rmSync(d, { recursive: true, force: true, maxRetries: 5 })); return d; };
  const ra = path.join(tam(), 'goi'); dongGoi(ra);
  for (const f of fs.readdirSync(ra, { recursive: true })) {
    assert.doesNotMatch(f, /khongchien|thietgiap|xeban/);
    if (/\.(js|css|html)$/.test(f)) assert.doesNotMatch(fs.readFileSync(path.join(ra, f), 'utf8'), /khongchien|thietgiap|Vùng Trời Thép|Bầu Trời Lửa|Chiến Trường Thép/, f);
  }
  const mo = async (app, dev) => {
    t.after(async () => { app.server.closeAllConnections(); await app.close(); });
    await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
    for (const f of ['config.js', 'g/luoi.js', 'g/luoi.css', 'g/choi.js', 'g/anh.js', 'g/sanhsong.js']) { const r = await fetch(`${g}/${f}`); assert.equal(r.status, 200, f); if (!dev) assert.doesNotMatch(await r.text(), /khongchien|thietgiap/, f); }
    const goi = async (p, b, ck = '') => { const r = await fetch(`${g}/api/${p}`, { method: 'POST', headers: { origin: g, cookie: ck, 'content-type': 'application/json' }, body: JSON.stringify(b) }); return { st: r.status, j: await r.json(), ck: r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') }; };
    const dk = await goi('register', { name: 'nguoi_xe', pass: 'mat-khau-thu-1', w: blank() }), uid = dk.j.user.id; let so = 0;
    app.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify({ ...blank(), chip: 1e8 }), uid);
    const chip = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(uid).w).chip;
    const ban = (tro, muc) => { const c = plain(theoCa(tro, {}, () => ({ ti: L('luLoai().map(luChet)'), hu: L(`TILE.hu.${tro} ?? null`) }))); return goi('choi', { uid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(uid).ver, ma: `van-xe-${++so}-0000000000`, tro, cuoc: { viec: 'ban', ...c, dan: [[muc, L(`luVg = '${tro}'; luLoai()[0].id`), 0]] } }, dk.ck); };
    return { ban, chip };
  };
  const dirLive = tam(); await create({ dir: dirLive }).close(); await chuyen({ dir: dirLive, bat: true, create, openDb, Err: Error, ghiNghi() {}, saoLuu: require('../saoluu.js').saoLuu });
  const live = await mo(create({ dir: dirLive, giuChip: true }), false); for (const id of XE) assert.equal((await live.ban(id, 100)).st, 404, id);
  const dev = await mo(taoDev({ dir: tam() }), true);
  for (const id of XE) {
    const muc = plain(L(`SANH.${id}.flatMap(s => s.muc)`)), c = dev.chip(), ngoai = Math.max(...muc) * 10;
    for (const m of [ngoai, 3, 0, -10]) { const r = await dev.ban(id, m); assert.equal(r.st, 400, `${id} ${m}`); assert.ok(!r.j.thieu, 'từ chối vì mức, không phải vì thiếu chip'); }
    assert.equal(dev.chip(), c); const r = await dev.ban(id, muc[0]); assert.equal(r.st, 200, JSON.stringify(r.j));
  }
});

// Luat khung hinh: may bay, xe la lop roi ve theo dong ho. Ghi lai moi lenh ve qua mot vong 2,4 giay: dem so trang thai khac nhau
test('khung hình: mỗi máy bay, xe đổi ít nhất 30 trạng thái một vòng, trùm 48; trúng đòn 20, bị hạ 30', () => {
  const g = fresh();
  g.run(`var GHI = [];
    var luGhi = () => { const q = { o: 1 }; return new Proxy(q, { get: (t, k) => k in t ? t[k] : (...a) => { GHI.push(k + a.map(v => typeof v === 'number' ? Math.round(v * 1000) : '').join()); return { addColorStop() {} }; }, set: (t, k, v) => { t[k] = v; GHI.push(k + '=' + (typeof v === 'number' ? Math.round(v * 100) : '')); return true; } }); };
    luDom = (c, x, y, r) => c.dom(x, y, r); luKhoi = (c, x, y, r) => c.khoi(x, y, r); luAnhVe = () => ({}); luDo = () => ({ naturalWidth: 100, naturalHeight: 100 }); luNen = () => ({ naturalWidth: 3200, naturalHeight: 100 });
    var VE = (() => { const still = () => false; return eval('(' + String(luXeVe) + ')'); })(); // load.js de still() luon true
    `);
  const dem = (vung, ten, m, len, n, f) => g.run(`(() => { luVg = '${vung}'; lu = { s: 1, W: 800, H: 600, nets: [], fish: [] };
    for (const h of ['${ten}', '${ten}b', '${ten}x', '${ten}m', '${ten}t', '${ten}h']) LU_CA[h] = { naturalWidth: 1000, naturalHeight: 800 };
    const ds = new Set(); for (let i = 0; i < ${n}; i++) { const u = i / ${n}; GHI.length = 0; VE(luGhi(), { sp: { id: '${ten}', m: ${m}, len: ${len} }, x: 0, y: 0, a: 0, ph: .3, pha: u * 3, hz: 1, t: u * 2.4, ${f} }, LU_CA['${ten}']); ds.add(GHI.join('|')); } return ds.size; })()`);
  const bang = [];
  for (const vung of XE) for (const sp of plain(g.run(`[...luLoai('${vung}'), ...Object.values(LU_BIENTHE.${vung}).flat().map(([h, name, len]) => ({ id: h, len, m: 50 }))]`))) {
    const trum = sp.m >= 100, di = trum ? 48 : 30, a = dem(vung, sp.id, sp.m, sp.len, di, 'dead: 0, hit: 0'), h = dem(vung, sp.id, sp.m, sp.len, 20, 'dead: 0, hit: .3, trung: 3'), d = dem(vung, sp.id, sp.m, sp.len, 30, 'dead: .01 + u * .78, hit: 0');
    assert.ok(a >= di - 2, `${sp.id} di chuyển ${a}/${di}`); assert.equal(h, 20, `${sp.id} trúng đòn ${h}`); assert.equal(d, 30, `${sp.id} bị hạ ${d}`); bang.push([sp.id, a, h, d]);
  }
  assert.ok(bang.length >= 60, String(bang.length));
});
test('dải nổ đủ ít nhất 30 khung khác nhau', () => {
  for (const id of XE) for (const n of ['no', 'noto', 'nodien', 'nocam']) { const [w, h] = co(`${id}/lop/${n}.webp`); assert.ok(w / h >= 30, `${id} ${n} ${w / h}`); }
});
test('xe trúng đòn rồi không tự lành lại', () => {
  const g = fresh();
  assert.ok(g.run('String(luXeVe)').includes('luXeHong'));
  assert.equal(g.run(`let so = 0; luKhoi = () => so++; luDom = () => {}; const c = { save() {}, restore() {} }; luXeHong(c, { trung: 3, ph: 1 }, [1, 1, -50, -30, 100, 60], 1, 0, 0); so > 0`), true);
});
