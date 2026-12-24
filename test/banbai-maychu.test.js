// Ban bai DEV noi voi van do MAY CHU giu: ep bai, la sap ra, ghe quan tri tu danh, va van bi ep khong vao bao cao ti le tra.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { taoDev } = require('../dev.js'), { setAdmin } = require('../server.js'), { hopLuat } = require('../choi.js');
async function mo(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-banmc-')), app = taoDev({ dir, limits: { register: 1000 } });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`;
  t.after(async () => { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); });
  const goi = (method, p, body, cookie = '') => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: '/api/' + p, headers: { origin, cookie, 'content-type': 'application/json' }, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ status: s.statusCode, json: JSON.parse(d), ck: s.headers['set-cookie']?.at(-1).split(';')[0] })); });
    r.on('error', no); r.end(method === 'GET' ? undefined : JSON.stringify(body));
  });
  await setAdmin(app, 'quan_tri', 'mat-khau-quan-tri-1');
  const qtCk = (await goi('POST', 'admin/login', { name: 'quan_tri', pass: 'mat-khau-quan-tri-1' })).ck;
  const d = (await goi('POST', 'register', { name: 'nguoi_1', pass: 'mat-khau-thu-1' })), id = d.json.user.id;
  await goi('POST', 'dev/chip', { viec: 'credit', pid: id, loai: 'chip', so: 100000, key: 'cap-chip-01' });
  const w = () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(id).w), ver = () => app.q('SELECT ver FROM players WHERE id = ?').get(id).ver;
  const o = { app, qtCk, goi, id, w,
    choi: async (tro, cuoc) => { const r = await goi('POST', 'choi', { uid: id, ver: ver(), ma: crypto.randomUUID(), tro, cuoc }, d.ck); return { status: r.status, ...r.json }; },
    nhip: async tro => (await goi('POST', 'dev/ban/nhip', { ban: 'may00001-' + tro, tro, tt: {}, may: true, nguoi: 'nguoi_1' }, d.ck)).json,
    qt: (viec, tro, body = {}) => goi('POST', 'admin/ban/' + viec, { ban: 'may00001-' + tro, ...body }, qtCk),
    xem: async tro => (await goi('GET', 'admin/ban/xem?ban=may00001-' + tro, null, qtCk)).json,
    async vao(tro) { await o.nhip(tro); assert.equal((await o.qt('vao', tro)).status, 200); },
    buoc: (tro, viec, them) => { const g = w().live[tro]; return o.choi(tro, { viec, van: g.van, buoc: g.buoc, ...them }); },
  };
  return o;
}
const khop = async m => { const t = (await m.goi('GET', 'admin/qt/baocao', null, m.qtCk)).json.tong.nguoi; assert.deepEqual([t.lech, t.lechDiem, t.lechSo], [0, 0, 0]); };

test('tro mot lenh: ep bai va la thu ba ap o may chu, van ep khong vao bao cao, gioi thieu', async t => {
  const m = await mo(t);
  await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } });
  assert.equal((await m.nhip('baicao')).ep, true);
  let r = await m.choi('baicao', { muc: 100 });
  assert.equal(r.kb, 'epbai'); assert.ok(r.kq.cai.every(c => c[0] >= 11 && c[0] <= 13)); assert.equal((await m.xem('baicao')).tt.bai[1].length, 3);
  assert.equal(m.w().played, 0); assert.equal(m.w().so?.baicao, undefined);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM tro_ngay WHERE tro = 'baicao'").get().n, 0);
  r = await m.choi('baicao', { muc: 100 }); assert.equal(r.kb, null); assert.equal(m.app.q("SELECT van FROM tro_ngay WHERE tro = 'baicao'").get().van, 1);
  await m.vao('longho'); await m.qt('dat', 'longho', { ghe: { 1: { mau: 'hok' } } }); r = await m.choi('longho', { cua: { t: 100 } }); assert.equal(r.kq.t[0], 13);
  await m.vao('baccarat'); await m.qt('dat', 'baccarat', { ghe: { 1: { mau: 'cai9' } } }); r = await m.choi('baccarat', { cua: { b: 100 } }); assert.equal(r.kq.bs, 9);
  await m.qt('dat', 'baccarat', { ghe: { 0: { la: [[10, 0], [11, 0]] }, 1: { la: [[10, 1], [11, 1]] } } }); await m.qt('rut', 'baccarat', { la: [[3, 2], [4, 2]] });
  r = await m.choi('baccarat', { cua: { b: 100 } }); assert.deepEqual([r.kq.p[2], r.kq.b[2]], [[3, 2], [4, 2]]);
  await m.vao('poker'); const nam = [[10, 3], [11, 3], [12, 3], [13, 3], [14, 3]]; await m.qt('dat', 'poker', { ghe: { 0: { la: nam } } }); r = await m.choi('poker', { muc: 10 }); assert.deepEqual(r.kq, nam);
  await khop(m);
});

test('lieng: ep bai o may chu, quan tri xem du bon tay, nguoi choi khong thay bai may; van ep dung ngoai so lieu, van thuong van vao', async t => {
  const m = await mo(t), mo1 = () => m.choi('lieng', { viec: 'mo', muc: 100 }), dem = () => m.app.q("SELECT COALESCE(SUM(van), 0) n FROM tro_ngay WHERE tro = 'lieng'").get().n;
  const A = [[14, 0], [14, 1], [14, 2]], thap = [[2, 0], [3, 1], [5, 2]];
  await m.vao('lieng'); assert.equal((await m.qt('che', 'lieng', { tu: true })).status, 400); assert.match((await m.qt('nuoc', 'lieng', { viec: 'theo' })).json.error, /Liêng/);
  let r, ep = 0;
  for (const [nuoc, muc] of [['up'], ['theo', 100], ['to', 100]]) {
    await m.qt('dat', 'lieng', { ghe: { 0: { la: A }, 1: { mau: 'lieng' }, 2: { la: thap }, 3: { mau: 'anh' } } }); assert.equal((await m.nhip('lieng')).ep, true);
    if (!ep) assert.equal((await m.choi('lieng', { viec: 'mo', muc: 100, camKet: 'a'.repeat(64) })).status, 400); // lenh bi tu choi: bai da xep con nguyen
    r = await mo1(); assert.equal(r.kb, 'epbai'); assert.deepEqual(r.kq.live.me, A); assert.ok(r.kq.live.tay.flat().every(c => c === null)); assert.equal(r.kq.live.sap, undefined);
    let x = await m.xem('lieng'); assert.equal(x.ep, true); assert.equal(x.dat, null); assert.deepEqual([x.tt.xong, x.tt.bai[0], x.tt.bai[2]], [false, A, thap]); assert.ok(x.tt.bai.flat().every(Boolean)); assert.equal(x.tt.bai.flat().length, 12);
    r = await m.buoc('lieng', nuoc, muc && { muc }); assert.equal(r.status, 200); assert.equal(r.kb, 'epbai'); assert.equal(r.kq.live.ep, 1); assert.deepEqual(r.kq.live.tay, x.tt.bai.slice(1));
    assert.equal((await m.nhip('lieng')).ep, true); x = await m.xem('lieng'); assert.equal(x.tt.xong, true); assert.match(x.nk.at(-1), nuoc === 'up' ? /^Người chơi úp$/ : /Người chơi thắng$/); ep++;
  }
  assert.equal(m.w().played, 0); assert.equal(m.w().log.length, 0); assert.equal(m.w().so?.lieng, undefined); assert.equal(dem(), 0);
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'lieng' AND kb IS NULL").get().n, 0);
  // Khong dat gi: quan tri ngoi xem thi van la van thuong, vao so lieu
  r = await mo1(); assert.equal(r.kb, null); assert.equal((await m.xem('lieng')).ep, false); r = await m.buoc('lieng', 'theo', { muc: 100 }); assert.equal(r.kb, null); assert.equal(r.kq.live.ep, undefined);
  assert.equal(dem(), 1); assert.equal(m.w().played, 1); assert.equal(m.w().so.lieng[2], 1); await khop(m);
});

test('xi dach, cao thap, poker doi bai: la da chon ra dung thu tu; ep giua van cung bo ca van khoi so cuoc', async t => {
  const m = await mo(t);
  await m.vao('xidach'); await m.qt('dat', 'xidach', { ghe: { 0: { la: [[7, 0], [5, 0]] }, 1: { la: [[10, 0], [6, 0]] } } });
  let r = await m.choi('xidach', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.me, [[7, 0], [5, 0]]); assert.equal(r.kq.live.b[1], null);
  const x = await m.xem('xidach'); assert.deepEqual(x.tt.bai[1], [[10, 0], [6, 0]]); assert.equal(x.ep, true); assert.equal(x.tt.ke.length, 6);
  await m.qt('rut', 'xidach', { la: [[4, 0], [5, 3]] });
  r = await m.buoc('xidach', 'rut'); assert.deepEqual(r.kq.live.me.at(-1), [4, 0]);
  r = await m.buoc('xidach', 'dung'); assert.deepEqual(r.kq.live.b, [[10, 0], [6, 0], [5, 3]]); assert.equal(r.kb, 'epbai');
  // Van chia that, quan tri chi chen la luc doi bai
  await m.vao('pokerdoi'); r = await m.choi('pokerdoi', { viec: 'mo', muc: 100 }); assert.equal(r.kb, null);
  const c = r.kq.live.c, la = [[14, 0], [14, 1], [14, 2], [14, 3], [13, 0], [13, 1], [13, 2]].filter(x => !c.some(y => y[0] === x[0] && y[1] === x[1])).slice(0, 2);
  await m.qt('rut', 'pokerdoi', { la }); r = await m.buoc('pokerdoi', 'doi', { giu: [1, 0, 1, 0, 1] });
  assert.deepEqual([r.kq.live.c[1], r.kq.live.c[3]], la); assert.deepEqual(r.kq.live.c[0], c[0]); assert.equal(r.kb, 'epbai');
  assert.equal(m.app.q("SELECT COUNT(*) n FROM choi_van WHERE tro = 'pokerdoi' AND kb IS NULL").get().n, 0);
  await m.vao('caothap'); await m.qt('rut', 'caothap', { la: [[2, 0]] }); r = await m.choi('caothap', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.c, [2, 0]);
  await m.qt('rut', 'caothap', { la: [[14, 3]] }); r = await m.buoc('caothap', 'cao'); assert.deepEqual(r.kq.live.c, [14, 3]); r = await m.buoc('caothap', 'lay');
  assert.ok(r.tra > 0); assert.equal(m.w().played, 0); assert.equal(m.app.q('SELECT COUNT(*) n FROM tro_ngay').get().n, 0); await khop(m);
});

test('tien len: ghe quan tri tu danh thi van dung lai cho, het gio may danh ho, nguoi choi khong thay bai up', async t => {
  const m = await mo(t); let r, x;
  await m.vao('tienlen');
  do { // hiem khi chia ra toi trang
    m.app.q('DELETE FROM choi_do').run(); await m.qt('dat', 'tienlen', { ghe: { 0: { la: [[9, 0]] }, 1: { la: [[3, 0], [2, 0], [2, 1]] } } }); await m.nhip('tienlen');
    r = await m.choi('tienlen', { viec: 'mo', muc: 100 });
  } while (r.kq.live.done);
  assert.equal(r.kb, 'epbai'); assert.equal(r.kq.live.turn, 1, 'dung o ghe quan tri'); assert.equal(r.kq.live.table, null); assert.ok(r.kq.live.hands[1].every(c => c === null)); assert.equal(r.kq.live.sap, undefined);
  assert.equal((await m.nhip('tienlen')).tiep, false);
  assert.equal((await m.buoc('tienlen', 'danh', { la: [24] })).status, 400, 'chua toi luot nguoi choi'); assert.equal((await m.buoc('tienlen', 'may')).status, 400, 'con dang cho');
  x = await m.xem('tienlen'); assert.ok(x.tt.han > 15000); assert.equal(x.tt.bai[3].length, 13);
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: x.tt.ma, viec: 'danh', la: [[2, 0]] })).status, 400, 'phai co 3 bich');
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: 'cu', viec: 'danh', la: [[3, 0]] })).status, 409);
  assert.equal((await m.qt('nuoc', 'tienlen', { ma: x.tt.ma, viec: 'danh', la: [[3, 0]] })).status, 200);
  assert.equal((await m.nhip('tienlen')).tiep, true);
  r = await m.buoc('tienlen', 'may'); assert.deepEqual(r.kq.di[0][0].cards, [0]); assert.ok(r.kq.live.turn === 0 || r.kq.live.turn === 1);
  // Danh toi khi quay lai ghe 1, roi chuyen sang may tu choi: di tiep ngay
  for (let i = 0; i < 40 && !m.w().live.tienlen.done && m.w().live.tienlen.turn !== 1; i++) { const g = m.w().live.tienlen; r = g.table ? await m.buoc('tienlen', 'bo') : await m.buoc('tienlen', 'danh', { la: [g.hands[0][0]] }); assert.equal(r.status, 200); }
  if (!m.w().live.tienlen.done) {
    assert.equal((await m.nhip('tienlen')).tiep, false); await m.qt('che', 'tienlen', { tu: false }); assert.equal((await m.nhip('tienlen')).tiep, true);
    assert.equal((await m.buoc('tienlen', 'may')).status, 200);
  }
  for (let i = 0; i < 80 && !m.w().live.tienlen.done; i++) { const g = m.w().live.tienlen; r = g.table ? await m.buoc('tienlen', 'bo') : await m.buoc('tienlen', 'danh', { la: [g.hands[0][0]] }); }
  assert.equal(m.w().live.tienlen.done, true); assert.equal(m.app.q('SELECT COUNT(*) n FROM tro_ngay').get().n, 0); await khop(m);
});

test('ghe tu danh: qua 20 giay thi may di ho; quan tri roi man xem thi ghe tra ve may', () => {
  let gio = 1e9; const { taoBan } = require('../dev/ban-may-chu.js'), g = { van: 'v', buoc: 0, turn: 1, done: false, hands: [[], [], [], []], passed: [] };
  const b = taoBan({ audit() {}, Err: Error, pub: (max, fn) => ({ fn }), nay: () => gio, playerOf: () => ({ id: 7 }), vanDo: () => g });
  const nhip = () => b.routes['POST /api/dev/ban/nhip'].fn({ body: { ban: 'may00001-tienlen', tro: 'tienlen', tt: {}, may: true } }), c = { admin: { name: 'a' }, body: { ban: 'may00001-tienlen' }, query: new URLSearchParams({ ban: 'may00001-tienlen' }) };
  nhip(); b.routes['POST /api/admin/ban/vao'].fn(c);
  assert.equal(b.may(7, 'tienlen', g), 'cho'); assert.equal(b.may(8, 'tienlen', g), null); assert.equal(nhip().tiep, false);
  for (let i = 0; i < 2; i++) { gio += 9000; nhip(); b.routes['GET /api/admin/ban/xem'].fn(c); assert.equal(b.may(7, 'tienlen', g), 'cho'); }
  gio += 2500; assert.equal(nhip().tiep, true); assert.equal(b.may(7, 'tienlen', g), null);
  assert.equal(b.may(7, 'tienlen', g), 'cho', 'luot sau lai cho'); for (let i = 0; i < 2; i++) { gio += 8000; nhip(); } assert.equal(b.may(7, 'tienlen', g), null, 'ghe da tra');
});

test('phom: quan tri boc dung la da chon va danh thay may', async t => {
  const m = await mo(t); await m.vao('phom'); let r;
  do r = await m.choi('phom', { viec: 'mo', muc: 100 }); while (r.kq.live.done);
  const { pmDiscards, pmKey } = hopLuat('({ pmDiscards, pmKey })'), g = r.kq.live;
  r = await m.buoc('phom', 'danh', { la: pmKey(g.hands[0][pmDiscards(g.hands[0], [])[0]]) }); assert.equal(r.kq.live.turn, 1); assert.equal(r.kq.live.phase, 'take');
  let x = await m.xem('phom'); const muon = x.tt.ke[4]; assert.equal(x.tt.noc, 15); await m.qt('rut', 'phom', { la: [muon] });
  assert.equal((await m.qt('nuoc', 'phom', { ma: x.tt.ma, viec: 'boc', la: null })).status, 200); r = await m.buoc('phom', 'may');
  assert.equal(r.kb, 'epbai'); assert.ok(!r.kq.di[0][0].got && !r.kq.di[0][0].c, 'la may boc khong lo cho nguoi choi');
  x = await m.xem('phom'); if (x.tt.xong) return;
  assert.deepEqual(x.tt.bai[1].at(-1), muon); assert.equal(x.tt.buoc, 'discard');
  assert.equal((await m.qt('nuoc', 'phom', { ma: x.tt.ma, viec: 'danh', la: [x.tt.duocDanh[0]] })).status, 200); r = await m.buoc('phom', 'may'); assert.deepEqual(r.kq.di[0][0].c, x.tt.duocDanh[0]);
});

test('nguoi khac khong lay duoc lenh ep; khach khong gan duoc ban vao van may chu', async t => {
  const m = await mo(t); await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } });
  const b = await m.goi('POST', 'register', { name: 'nguoi_2', pass: 'mat-khau-thu-1' });
  const r = await m.goi('POST', 'choi', { uid: b.json.user.id, ver: b.json.ver, ma: crypto.randomUUID(), tro: 'baicao', cuoc: { muc: 10 } }, b.ck);
  assert.notEqual(r.json.kb, 'epbai'); assert.equal((await m.nhip('baicao')).ep, true, 'lenh van con cho dung nguoi');
  assert.deepEqual((await m.goi('POST', 'dev/ban/lay', { ban: 'may00001-baicao', loai: 'chia' })).json, {});
});

test('lenh cua nguoi choi bi tu choi thi la quan tri da chon va bo bai da xep con nguyen, lan sau van ra dung', async t => {
  const m = await mo(t), sai = async r => { const x = await r; assert.equal(x.status, 400, JSON.stringify(x)); };
  await m.vao('xidach'); await m.qt('dat', 'xidach', { ghe: { 0: { la: [[7, 0], [5, 0]] }, 1: { la: [[10, 0], [6, 0]] } } });
  await sai(m.choi('xidach', { viec: 'mo', muc: 100, camKet: 'a'.repeat(64) })); // cam ket sai: van khong mo, bo da xep con do
  let r = await m.choi('xidach', { viec: 'mo', muc: 100 }); assert.deepEqual(r.kq.live.me, [[7, 0], [5, 0]]);
  await m.qt('rut', 'xidach', { la: [[4, 0]] }); await sai(m.buoc('xidach', 'dung')); // 12 diem, chua duoc dan
  r = await m.buoc('xidach', 'rut'); assert.deepEqual(r.kq.live.me.at(-1), [4, 0]);
  await m.vao('caothap'); await m.qt('rut', 'caothap', { la: [[2, 0]] }); await m.choi('caothap', { viec: 'mo', muc: 100 });
  await m.qt('rut', 'caothap', { la: [[9, 3]] }); await sai(m.buoc('caothap', 'thap')); r = await m.buoc('caothap', 'cao'); assert.deepEqual(r.kq.live.c, [9, 3]);
  await m.vao('pokerdoi'); r = await m.choi('pokerdoi', { viec: 'mo', muc: 100 }); const co = new Set(r.kq.live.c.map(String)), la = [[2, 0], [3, 1], [4, 2], [5, 3], [6, 0], [7, 1]].find(c => !co.has(String(c)));
  await m.qt('rut', 'pokerdoi', { la: [la] }); await sai(m.buoc('pokerdoi', 'doi', { giu: [0, 2, 1, 1, 1] })); r = await m.buoc('pokerdoi', 'doi', { giu: [0, 1, 1, 1, 1] }); assert.deepEqual(r.kq.live.c[0], la);
  await m.vao('baicao'); await m.qt('dat', 'baicao', { ghe: { 1: { mau: 'batay' } } }); await sai(m.choi('baicao', { muc: 100, camKet: 'a'.repeat(64) })); r = await m.choi('baicao', { muc: 100 }); assert.equal(r.kb, 'epbai');
});
