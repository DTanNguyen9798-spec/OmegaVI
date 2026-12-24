// Xi Dach luat Viet: ma that cua tro (games.js, choi.js, soi.js) phai chia tien dung nhu mo hinh da do o tai/do-xidach.js,
// nen ti le tra cua nguoi danh toi uu la 96,298%. Van chia truoc khi doi luat choi not theo luat cu.
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { NHIEU, hopLuat: L } = require('../choi.js'), { soi } = require('../soi.js'), { blank } = require('../server.js'), { cachA, DE_XUAT, diemA, nhomHai, traA } = require('../tai/do-xidach.js');
const X = NHIEU.xidach, LUAT = DE_XUAT[1][1], NGU = 23;
const { xdKet, xdHet, xdDiem } = L('({ xdKet, xdHet, xdDiem })');
// Bac cua mo hinh (0 = A, 1..8 = 2..9, 9 = 10/J/Q/K) -> la that. Muoi doi chat va bac nen du 16 la
const BO = [4, 4, 4, 4, 4, 4, 4, 4, 4, 16];
const la = (i, n) => i ? i < 9 ? [i + 1, n] : [10 + (n >> 2), n & 3] : [14, n];
const bai = (...tay) => { const dem = BO.map(() => 0); return tay.map(h => h.map(i => la(i, dem[i]++))); };
const duBo = tay => { const n = BO.map(() => 0); return tay.flat().every(i => ++n[i] <= BO[i]); };
// Mo hinh: nhom bai 0 quac, 1..21, 23 ngu linh, 24 xi dach, 25 xi bang; diem theo dung thu tu la
const sum = h => h.reduce((s, i) => s + i + 1, 0), diem = h => diemA(LUAT, sum(h), h.includes(0), h.length);
const nhom = h => sum(h) > 21 ? 0 : h.length === 2 && nhomHai(LUAT, h[0], h[1]) || (h.length === 5 ? NGU : diem(h));
// Moi day la mot ben co the di toi: dung(h) la het luot
const day = (dung, ra = []) => { const di = h => { if (h.length > 1 && (nhom(h) > 23 || !nhom(h) || h.length === 5 || dung(h) === 1)) return ra.push(h); if (h.length > 1 && dung(h)) ra.push(h); for (let i = 0; i < 10; i++) if (duBo([[...h, i]])) di([...h, i]); }; di([]); return ra; };
const CAI = day(h => diem(h) >= 17 ? 1 : 0), CON = day(h => diem(h) === 21 ? 1 : diem(h) >= 16 ? 2 : 0); // 1: phai dung, 2: dung hay rut deu duoc
// Thu tu cac la truoc la cuoi khong doi diem, chi giu mot thu tu cho moi bo
const gon = ds => [...new Map(ds.map(h => [[h.length > 2 ? h.slice(0, -1).sort() : h.slice().sort(), h.at(-1) * (h.length > 2)].join('|'), h])).values()];
const dai = (ds, n = 1) => [...new Map(ds.map(h => [nhom(h), h])).values()]; // moi nhom mot tay

test('từng tay bài: máy chủ trả đúng như mô hình 96,298%', () => {
  assert.deepEqual([LUAT.con, LUAT.cai, LUAT.hoa, LUAT.an], [16, 17, 1, { thuong: 1.9, ngu: 3, xd: 2.5, xb: 4 }]);
  const cons = gon(CON), cais = gon(CAI); let so = 0;
  // Danh het van bang dung cac ham may chu goi: mo xong thi xem da het chua, rut tung la, dan
  const danh = (con, cai) => {
    const [me, b] = bai(con, cai), ket = nhom(con.slice(0, 2)) > 23 || nhom(cai.slice(0, 2)) > 23;
    const g = { bet: 1000, luat: 2, me: me.slice(0, 2), b: b.slice(0, 2), d: [...me.slice(2), ...b.slice(2)].reverse() };
    let back = X.xong(g);
    assert.equal(back !== undefined, ket || diem(con.slice(0, 2)) === 21, 'xong ngay luc chia');
    if (ket && con.length + cai.length > 4) return; // van nay khong toi duoc
    for (let i = 2; back === undefined && i < con.length; i++) back = X.viec.rut(g);
    if (back === undefined) { assert.ok(nhom(con) >= 16); back = X.viec.dung(g); }
    const dung = nhom(con) ? traA(LUAT, nhom(con), nhom(cai)) * 1000 : 0;
    assert.equal(back, dung, `${JSON.stringify(g.me)} ${JSON.stringify(g.b)}`);
    if (nhom(con) && !ket) assert.equal(g.d.length, 0, 'nha cai rut dung so la');
    so++;
    // Bo soi tinh lai cung ra dung so do va khong bao gi
    if (so % 7 === 0) assert.deepEqual(soi({ ...blank(), chip: 1e6 }, { ...blank(), chip: 1e6 + back - 1000, played: 1, log: [['xidach', back - 1000]], live: { xidach: { ...g, done: true, back } } }), []);
  };
  for (const c of cons) for (const b of dai(CAI)) if (duBo([c, b])) danh(c, b);
  for (const b of cais) for (const c of dai(CON)) if (duBo([c, b])) danh(c, b);
  assert.ok(so > 40000, String(so));
  assert.equal(Math.round(cachA({ ...LUAT, nho: new Map() }).tra * 1e6), 962982);
});

test('dưới 16 không dằn được, đủ 16 thì được; điểm tính A 1, 10 hoặc 11', () => {
  for (const c of day(h => 2)) { const [me] = bai(c); if (nhom(c) > 22 || !nhom(c)) continue; assert.equal(xdDiem(me), diem(c)); const g = { bet: 100, luat: 2, me, b: [[10, 0], [7, 0]], d: [] }; if (diem(c) < 16) { assert.equal(X.viec.dung(g), null); assert.equal(xdHet(g), false); } else assert.notEqual(X.viec.dung(g), null); }
  const d = (...h) => xdDiem(h.map(r => [r, 0])); assert.deepEqual([d(14, 14), d(14, 2, 9), d(14, 5, 6), d(14, 10, 10), d(14, 14, 9), d(14, 5, 7)], [12, 21, 21, 21, 21, 13]);
});

test('ván thật, đánh theo nước tối ưu của mô hình: tỉ lệ trong sai số', () => {
  const { bang } = cachA({ ...LUAT, nho: new Map() }), i = c => c[0] === 14 ? 0 : Math.min(c[0] - 1, 9), VAN = 250000; let s = 0, s2 = 0, h = 20261224;
  const r = n => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };
  for (let v = 0; v < VAN; v++) {
    const g = X.mo.lam({ muc: 100 }, r); let back = X.xong(g);
    while (back === undefined) { const k = g.me.reduce((a, c) => a + 6 ** i(c) * 11, 0) + i(g.b[0]) + 1; back = xdDiem(g.me) < 16 || bang.get(k) ? X.viec.rut(g) : X.viec.dung(g); }
    s += back / 100; s2 += (back / 100) ** 2;
  }
  const tb = s / VAN, sai = Math.sqrt((s2 / VAN - tb * tb) / VAN); assert.ok(Math.abs(tb - .962982) < 4 * sai, `${tb} +- ${sai}`);
});

test('mức lẻ: chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số', () => {
  const van = () => xdKet({ bet: 13, luat: 2, me: [[10, 0], [10, 1]], b: [[10, 2], [8, 0]], d: [] }); let s = 0; const N = 20000;
  for (let i = 0; i < N; i++) { const x = van(); assert.ok(x === 24 || x === 25); s += x; } assert.ok(Math.abs(s / N - 24.7) < .03);
});

test('không lộ: ván còn dở thì trình duyệt không thấy lá úp, bộ bài hay dấu hiệu nào khác', () => {
  let thay = 0;
  for (let i = 0; i < 3000; i++) {
    const g = X.mo.lam({ muc: 100 }, n => crypto.randomInt(n)), back = X.xong(g);
    if (back !== undefined) continue;
    const x = X.xem(g); assert.deepEqual(Object.keys(x).sort(), ['b', 'bet', 'luat', 'me']); assert.equal(x.b[1], null); thay++;
  }
  assert.ok(thay > 2000);
});

const w = x => ({ ...blank(), chip: 1000, ...x }), ma = l => l.map(x => x.ma);
const CU = { bet: 100, d: [[2, 0], [3, 0]], me: [[10, 0], [5, 0]], b: [[9, 0], [8, 0]] };
test('ván chia trước khi đổi luật: chơi nốt theo luật cũ', () => {
  const mo = me => structuredClone({ ...CU, me });
  assert.equal(X.viec.dung(mo([[10, 0], [5, 0]])), 0, 'dung duoi 16 van duoc'); assert.equal(X.viec.dung(mo([[10, 0], [10, 1]])), 200, 'thang thuong x2');
  assert.equal(X.viec.dung(mo([[14, 0], [14, 1]])), 0, 'A A la 12 diem'); assert.equal(X.viec.dung({ ...CU, bet: 13, me: [[14, 0], [13, 1]] }), 32, 'an 3:2 lam tron xuong');
  const nam = mo([[2, 0], [2, 1], [3, 1], [4, 1]]); nam.d.push([5, 1]); assert.equal(X.viec.rut(nam), undefined, 'nam la chua het luot');
  assert.equal(X.xem(mo(CU.me)).luat, undefined);
});
test('bộ soi hiểu cả hai luật: không ghi oan ván dở cũ, không mở lối chơi luật cũ mãi', () => {
  const cu = w({ chip: 900, live: { xidach: CU } }), xong = (g, net) => w({ chip: 1000 + net, played: 1, log: [['xidach', net]], live: { xidach: { ...g, done: true } } });
  const T = { ...CU, d: CU.d.slice(0, 1), me: [...CU.me, [3, 0]] };
  assert.deepEqual(soi(cu, xong(CU, -100)), []); // 15 thua 17, dung duoi 16
  assert.deepEqual(soi(cu, w({ chip: 900, live: { xidach: T } })), []); // rut them mot la, van dang do
  assert.deepEqual(soi(w({ chip: 900, live: { xidach: T } }), xong(T, 100)), []); // 18 thang 17, luat cu an 1:1
  assert.deepEqual(soi(w({ chip: 900, live: { xidach: T } }), xong(T, 100), { sanh: { xidach: [100] } }), []);
  // Choi not van cu roi mo ngay van moi trong cung mot lan luu
  const moi = { bet: 100, luat: 2, me: [[10, 0], [2, 0]], b: [[9, 0], [8, 0]], d: [[2, 1]] };
  assert.deepEqual(soi(w({ chip: 900, live: { xidach: T } }), w({ chip: 1000, played: 1, log: [['xidach', 100]], live: { xidach: moi } }), { sanh: { xidach: [100] } }), []);
  // Lo: van moi mang luat cu, bo hay them dau luat giua van, khai x2 cho van luat moi
  assert.ok(ma(soi(w(), w({ chip: 900, live: { xidach: CU } }))).includes('van_do')); assert.ok(ma(soi(w(), xong(T, 100))).includes('van_do'));
  assert.ok(ma(soi(cu, w({ chip: 1000, played: 2, log: [['xidach', 100], ['xidach', -100]], live: { xidach: { ...T, done: true } } }))).includes('van_do'));
  const { luat, ...bo } = moi, giua = w({ chip: 900, live: { xidach: moi } });
  assert.ok(ma(soi(giua, w({ chip: 900, live: { xidach: bo } }))).includes('van_do')); assert.ok(ma(soi(cu, w({ chip: 900, live: { xidach: { ...CU, luat: 2 } } }))).includes('van_do'));
  const thang = { ...moi, me: [[10, 0], [10, 1]] }; assert.deepEqual(soi(w(), xong({ ...thang, back: 190 }, 90)), []); assert.ok(ma(soi(w(), xong({ ...thang, back: 200 }, 100))).includes('sai_ket_qua'));
  assert.ok(ma(soi(w(), xong({ ...thang, back: 200 }, 100), { sanh: { xidach: [100] } })).includes('so_la'));
  // Dan duoi 16, rut khi da het luot, nha cai dung som hay rut lo
  for (const g of [{ ...moi, back: 0 }, { ...thang, me: [[10, 0], [6, 0], [5, 0], [14, 0]], back: 0 }, { ...thang, b: [[9, 0], [2, 0]], back: 190 }, { ...thang, b: [[9, 0], [8, 0], [9, 1]], back: 190 }, { ...thang, me: [[14, 0], [13, 0], [2, 0]], back: 0 }, { ...thang, luat: 3, back: 190 }]) assert.ok(ma(soi(w(), xong(g, g.back - 100))).includes('van_do'), JSON.stringify(g));
});

test('máy chủ: ván dở từ trước khi đổi luật chơi nốt được, ván kế theo luật mới', async t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-xd-')), app = require('../dev.js').taoDev({ dir }); t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const goc = `http://127.0.0.1:${app.server.address().port}`; let ck = '';
  const goi = async (p, b) => { const r = await fetch(`${goc}/api/${p}`, { method: 'POST', headers: { origin: goc, 'content-type': 'application/json', cookie: ck }, body: JSON.stringify(b) }); return { st: r.status, ck: r.headers.getSetCookie?.().at(-1)?.split(';')[0], j: await r.json().catch(() => ({})) }; };
  const pid = Number(app.q("INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES('cu_1', 'cu_1', x'00', x'00', ?, 1, ?)").run(JSON.stringify({ ...blank(), chip: 900, live: { xidach: { bet: 100, me: CU.me, b: [CU.b[0], null], van: 'v-cu', buoc: 0, may: 1 } } }), Date.now()).lastInsertRowid);
  app.q('INSERT INTO choi_do VALUES(?, ?, 1, ?)').run(pid, 'xidach', JSON.stringify({ ...CU, van: 'v-cu', buoc: 0 }));
  ck = (await goi('dev/login', { pid })).ck; assert.ok(ck);
  const choi = cuoc => goi('choi', { uid: pid, ver: app.q('SELECT ver FROM players WHERE id = ?').get(pid).ver, ma: crypto.randomUUID(), tro: 'xidach', cuoc });
  let r = await choi({ viec: 'rut', van: 'v-cu', buoc: 0 }); assert.equal(r.st, 200, JSON.stringify(r.j)); assert.equal(r.j.kq.live.luat, undefined); assert.deepEqual(r.j.kq.live.me.at(-1), [3, 0]);
  r = await choi({ viec: 'dung', van: 'v-cu', buoc: 1 }); assert.equal(r.j.tra, 200, 'x2 theo luat cu');
  r = await choi({ viec: 'mo', muc: 100 }); assert.equal(r.j.kq.live.luat, 2);
});
