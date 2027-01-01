// Tron ngau nhien MOI duong lam doi chip o ban DEV qua HTTP that, sau moi dot kiem bat bien: khong vi nao am, vi bang tong so cai,
// tong phat tru thu khop, don khong bao gio ap hai lan. Hong thi in hat va day lenh ngan nhat con gay hong.
//   TRON_GIAY=300 node --test test/trontien.test.js   chay hat moi lien tuc 300 giay (TRON_HAT=<so>: hat dau, mac dinh ngau nhien)
//   TRON_HAT=7 TRON_LENH=600 TRON_CHI=3,17,20         choi lai dung hat 7; TRON_CHI: chi cac lenh thu 3, 17, 20 (dong "Chay lai" luc hong in san)
//   TRON_NK=<tep>: ghi them moi lenh da gui va so lan duoc, bi tu choi cua tung duong vao tep
// Ket qua van, ma van deu lay tu hat nen choi lai ra nhu cu (ma so van Casino Live la gio that nen khac). Rieng may tu choi chay o luong phu nen khong lap lai duoc tung van.
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto');
const { setAdmin } = require('../server.js'), { taoDev, KICHBAN } = require('../dev.js'), { LUAT, NHIEU, CA_TRO, theoCa, hopLuat } = require('../choi.js'), LIVE = require('../live.js').LUAT, NR = require('../naprut.js');

const NGAY = 864e5, MAX = Number.MAX_SAFE_INTEGER, MK = 'mat-khau-thu-1', DOT = 40; // DOT: so lenh giua hai lan kiem ca so
const hat = s => n => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return Math.floor(((t ^ t >>> 14) >>> 0) / 2 ** 32 * n); };
const chon = (r, l) => l[r(l.length)], cho = ms => new Promise(ok => gocHen(ok, ms)), J = x => JSON.parse(JSON.stringify(x));

// ===== Thay so ngau nhien, gio va hen gio cua ca tien trinh trong luc tron =====
// Ban Casino Live hen tung pha bang so mili giay rieng duoi day: bat lai, khong cho that, lenh live.toi moi cho pha chay tiep
const NHIP = { dat: 777001, khoa: 777002, xem: 777003, dien: 0, gom: 5 }, PHA = new Set([777001, 777002, 777003]);
const goc = { randomInt: crypto.randomInt, randomBytes: crypto.randomBytes, randomUUID: crypto.randomUUID, Date, setTimeout, clearTimeout, error: console.error, log: console.log }, gocHen = setTimeout;
let rng = hat(1), lech = 0, giuHen = new Map(), loiMay = [];
const byte = b => { for (let i = 0; i < b.length; i++) b[i] = rng(256); return b; };
class DateGia extends goc.Date { constructor(...a) { if (a.length) super(...a); else super(goc.Date.now() + lech); } static now() { return goc.Date.now() + lech; } }
function thay() {
  lech = 0; giuHen = new Map(); loiMay = [];
  crypto.randomInt = (a, b) => typeof b === 'number' ? a + rng(b - a) : rng(a);
  crypto.randomBytes = n => byte(Buffer.alloc(n));
  crypto.randomUUID = () => { const h = byte(Buffer.alloc(16)).toString('hex'); return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`; };
  crypto.webcrypto.getRandomValues = a => { for (let i = 0; i < a.length; i++) a[i] = rng(2 ** 32); return a; };
  hopLuat('o = kho.length'); // bo cac so da lay san trong hop luat
  globalThis.Date = DateGia;
  globalThis.setTimeout = (f, ms, ...a) => { if (!PHA.has(ms)) return goc.setTimeout(f, ms, ...a); const k = { pha: ms }; giuHen.set(k, f); return k; };
  globalThis.clearTimeout = k => { if (!giuHen.delete(k)) goc.clearTimeout(k?.pha ? undefined : k); };
  console.log = () => {}; // tin hoan cuoc luc khoi dong lai
  console.error = (...a) => loiMay.push(a.map(x => x?.stack ?? String(x)).join(' ').slice(0, 600));
}
function tra() {
  Object.assign(crypto, { randomInt: goc.randomInt, randomBytes: goc.randomBytes, randomUUID: goc.randomUUID }); delete crypto.webcrypto.getRandomValues;
  globalThis.Date = goc.Date; globalThis.setTimeout = goc.setTimeout; globalThis.clearTimeout = goc.clearTimeout; console.error = goc.error; console.log = goc.log; lech = 0;
}

// ===== May chu tam =====
async function moMay(h) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tron-')), m = { dir, nghe: new Set(), nguoi: [], qt: [], daNap: new Map(), diem: new Map(), chinh: new Map(), daGui: [], nk: [], thongKe: {}, ngayDaQua: 0 };
  const mo = async () => {
    m.agent = new http.Agent({ keepAlive: true, maxSockets: 32 });
    m.app = taoDev({ dir, canSoi: true, live: { nhip: NHIP }, limits: { register: 1e6, trung: 1e6, trungNgay: 1e6, code: 1e6, codeIp: 1e6, canDuyet: 200000, diemChip: 1, hanMuc: 1e9, nghiQt: 1e9, phienChoi: 1e6 } });
    await new Promise(r => m.app.server.listen(0, '127.0.0.1', r)); m.port = m.app.server.address().port;
  };
  m.goi = (ck, method, duong, body) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port: m.port, method, path: '/api/' + duong, agent: m.agent, headers: { cookie: ck, origin: `http://127.0.0.1:${m.port}`, 'content-type': 'application/json' } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => { let j = null; try { j = JSON.parse(d); } catch {} ok({ st: s.statusCode, j, ck: s.headers['set-cookie']?.at(-1).split(';')[0] }); }); });
    r.on('error', no); r.end(method === 'GET' ? undefined : JSON.stringify(body));
  });
  m.moNghe = (p, ban) => new Promise(ok => { // giu mot ket noi ban Live
    const r = http.request({ host: '127.0.0.1', port: m.port, path: '/api/live/nghe?ban=' + ban, headers: { cookie: p.ck } }, s => { if (s.statusCode !== 200) { s.resume(); return ok(false); } const k = { p, ban, r }; m.nghe.add(k); s.on('data', () => {}); s.on('error', () => {}); s.on('close', () => m.nghe.delete(k)); ok(true); });
    r.on('error', () => ok(false)); r.end();
  });
  m.tat = async () => { for (const k of m.nghe) k.r.destroy(); m.nghe.clear(); await m.app.close(); m.agent.destroy(); };
  m.moLai = async () => { await m.tat(); giuHen.clear(); await mo(); };
  m.xoa = async () => { try { await m.tat(); } finally { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } };
  m.q = s => m.app.q(s);
  m.hang = pid => m.q('SELECT * FROM players WHERE id = ?').get(pid);
  m.w = pid => JSON.parse(m.hang(pid).w);
  m.cfg = () => JSON.parse(m.q('SELECT json FROM config').get().json);

  rng = hat(h); await mo();
  const ok = async x => { const r = await x; if (r.st !== 200) throw new Error(`Dựng máy thử hỏng: ${r.st} ${JSON.stringify(r.j)}`); return r; };
  for (const [ten, vai] of [['sep', 'chu'], ['pho', 'chu'], ['quan', 'quanly']]) {
    await setAdmin(m.app, ten, 'mat-khau-quan-tri-1'); m.q('UPDATE admins SET vai = ? WHERE key = ?').run(vai, ten);
    m.qt.push({ ten, ck: (await ok(m.goi('', 'POST', 'admin/login', { name: ten, pass: 'mat-khau-quan-tri-1' }))).ck });
  }
  const sep = (d, b) => ok(m.goi(m.qt[0].ck, 'POST', 'admin/' + d, { reason: 'dựng máy thử', key: crypto.randomUUID(), ...b }));
  await ok(m.goi('', 'POST', 'dev/seed', { n: 6 }));
  for (const { pid } of m.q('SELECT pid FROM dev_tk ORDER BY so').all()) m.nguoi.push({ id: pid, ten: m.hang(pid).name, ck: (await ok(m.goi('', 'POST', 'dev/login', { pid }))).ck });
  const [a, ...con] = m.nguoi;
  for (const p of m.nguoi.slice(0, 5)) await ok(m.goi(p.ck, 'POST', 'ch/tuoi', { du18: true })); // nguoi thu sau chua xac nhan 18+
  for (const [i, p] of con.entries()) await sep('gt/gan', { id: p.id, cha: i < 3 ? a.ten : con[0].ten });
  await sep('km/daily', { id: a.id, chon: true });
  for (const reward of ['chip', 'point', 'spin']) await sep('km/bo', { bo: { ten: 'Bộ ' + reward, reward, amount: reward === 'spin' ? 2 : 70, luot: 3, moiDaiLy: 60, tong: 80, moiNguoi: 8, chiNhanh: false, bat: true, caps: [], dl: [a.ten] } });
  await sep('qt/mon', { mon: { ten: 'Túi chip', loai: 'chip', gia: 10, giatri: 500, bat: true, tran: 20000 } }); await sep('qt/mon', { mon: { ten: 'Khung sen', loai: 'khung', gia: 5, giatri: 'sen', bat: true } });
  await sep('nr/cau', { ...J(NR.CAU), vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } });
  // No hu day de nhanh tra hu chay that: ghi thang vao cau hinh, khoi mo luong phu cua trang quan tri
  const k = m.cfg(); k.tile = {}; for (const t of ['taixiu', 'baucua', 'longho', 'luoi', 'caothap', 'khobau', 'dieu', 'caoboi']) Object.assign(k.tile, { [t]: 85, ['hu:' + t]: { n: 10, x: 1, bat: true } });
  m.q('UPDATE config SET json = ?').run(JSON.stringify(k));
  m.daGui = []; return m;
}

// ===== Cac duong. Moi ham dung mot lenh: { ai, d (duong), b (than), so: cac cho ghi so luong, khoa: false neu gui lai thi ap lan nua dung theo thiet ke } =====
const muc = (r, chip) => Math.max(10, Math.min(1e7, chon(r, [10, 10, 50, 100, 100, 500, 999, 5000, 20000, Math.floor(chip / 3), chip, chip + 1])));
const cuaNao = (r, ds, v) => Object.fromEntries(Array.from({ length: 1 + r(3) }, () => [chon(r, ds), v()]));
const KHOA = Object.fromEntries(Object.entries({ baucua: 'BC', xocdia: 'XD', sicbo: 'SB', thabi: 'TB', leothap: 'LT', thuyen: 'TV' }).map(([k, x]) => [k, [...hopLuat(`Object.keys(${x})`)]]));
Object.assign(KHOA, { longho: ['d', 't', 'h'], baccarat: ['p', 'b', 't'], roulette: [...LIVE.roulette.cua], duathu: [...hopLuat('DT.map(x => x[0])')] });
const NHIEU_CUA = ['baucua', 'xocdia', 'longho', 'baccarat', 'sicbo', 'roulette', 'duathu'], MOT = Object.keys(LUAT), NB = Object.keys(NHIEU);
const so15 = r => { const l = Array.from({ length: 90 }, (_, i) => i + 1); for (let i = 0; i < 15; i++) { const j = i + r(90 - i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const van = (m, p, tro, cuoc, so = []) => ({ ai: p, d: 'choi', b: { uid: p.id, ver: m.hang(p.id).ver, ma: crypto.randomUUID(), tro, cuoc }, so: so.map(k => ['cuoc', ...k]) });
const cuaTro = (r, tro, v) => tro === 'taixiu' || tro === 'hainhip' ? { cua: chon(r, ['tai', 'xiu']), muc: v } : tro === 'keno' ? { so: so15(r).filter(n => n <= 40).slice(0, 1 + r(4)), muc: v } : tro === 'loto' ? { to: [0, 5, 10].map((i, _, l) => (l.t ??= so15(r)).slice(i, i + 5)), muc: v }
  : KHOA[tro] ? { lv: chon(r, KHOA[tro]), muc: v } : tro === 'khobau' ? { n: chon(r, [...hopLuat('KB_TRAPS')]), muc: v } : tro === 'dieu' ? { auto: chon(r, [0, 150, 300]), muc: v } : { muc: v };
function buocKe(r, tro, g) { // mot nuoc di cho van dang do, van may chu giu
  const c = JSON.stringify(g), hai = l => chon(r, l);
  if (tro === 'tienlen' || tro === 'demla') { if (g.turn) return { viec: 'may' }; const la = r(12) ? hopLuat(`tlBot(tlView(${c}, 0))`) : null; return la ? { viec: 'danh', la: [...la] } : { viec: 'bo' }; }
  if (tro === 'samloc') { if (g.turn) return { viec: 'may' }; if (g.hoi) return { viec: r(4) ? 'khong' : 'bao' }; const la = r(12) ? hopLuat(`{ const g = ${c}; smMayDi(g, 0, 4); }`) : null; return la ? { viec: 'danh', la: [...la] } : { viec: 'bo' }; }
  if (tro === 'phom') return g.turn ? { viec: 'may' } : g.phase === 'take' ? { viec: hopLuat(`pmEatable(${c})`) && r(2) ? 'an' : 'boc' } : { viec: 'danh', la: hopLuat(`{ const g = ${c}; pmKey(g.hands[0][pmDiscards(g.hands[0], g.eaten[0])[0] ?? 0]) }`) };
  return { xidach: () => ({ viec: hai(['rut', 'dung']) }), caothap: () => ({ viec: hai(['cao', 'thap', 'lay']) }), hainhip: () => r(2) ? { viec: 'xem' } : { viec: 'them', cua: hai(['tai', 'xiu']), muc: hai([10, 100, 5000]) },
    thuyen: () => ({ viec: hai(['song', 'song', 'ben']) }), khobau: () => r(3) ? { viec: 'lat', i: r(25) } : { viec: 'lay' }, pokerdoi: () => ({ viec: 'doi', giu: g.c.map(() => r(2)) }), leothap: () => r(3) ? { viec: 'chon', o: r(3) } : { viec: 'lay' },
    dieu: () => ({ viec: hai(['xem', 'lay']) }), lieng: () => ({ viec: hai(['up', 'theo', 'to']), muc: g.muc }), maubinh: () => ({ viec: 'chot', xep: (me => hopLuat(`mbGoiY(${JSON.stringify(me)})`).flat().map(c => me.findIndex(x => x[0] === c[0] && x[1] === c[1])))(g.me) }) }[tro]();
}
const caHien = (cfg, tro) => J(theoCa(tro, cfg, () => ({ ti: hopLuat('luLoai().map(luChet)'), hu: hopLuat(`(h => h ? { n: h.n, x: h.x } : null)(TILE.hu.${tro})`) })));
const ng = (p, d, b, them) => (m => ({ ai: p, d, b: { uid: p.id, ver: m.hang(p.id).ver, ...b }, ...them })), khoa = () => crypto.randomUUID();
const quan = (m, r, d, b, them) => ({ ai: them?.sep ? m.qt[r(2)] : chon(r, m.qt), d: 'admin/' + d, b: { reason: 'trộn thử', ...b }, ...them });
const lay = (m, r, sql, ...a) => { const l = m.q(sql).all(...a); return l.length ? chon(r, l) : null; };
// Bon lan thi ba lan chon don con cho xu ly (sql phai co WHERE), con lai chon ca don da xong
const uuTien = (m, r, sql, dk) => (r(4) && lay(m, r, `${sql} AND ${dk}`)) || lay(m, r, sql), CHO_RUT = 'NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = d.id)', CHO_NAP = 'NOT EXISTS (SELECT 1 FROM nr_xl x WHERE x.gd = g.id)';
const cheo = (r, o) => r(8) ? o : 999; // thinh thoang tro vao thu khong co

const TAO = {
  // ----- tro mot buoc, nhieu buoc, ban ca -----
  mot: [22, (m, r, p) => { const tro = chon(r, MOT), chip = m.w(p.id).chip, v = () => muc(r, chip); if (NHIEU_CUA.includes(tro)) { const cua = cuaNao(r, KHOA[tro], v); return van(m, p, tro, { cua }, Object.keys(cua).map(k => ['cua', k])); } return van(m, p, tro, cuaTro(r, tro, v()), [['muc']]); }],
  nhieu: [30, (m, r, p) => {
    const dang = m.q("SELECT tro, g FROM choi_do WHERE pid = ? AND json_extract(g, '$.van') IS NOT NULL").all(p.id).filter(x => NHIEU[x.tro]);
    if (dang.length && r(5)) { const x = chon(r, dang), g = JSON.parse(x.g), b = buocKe(r, x.tro, g); return van(m, p, x.tro, { ...b, van: g.van, buoc: g.buoc - (r(15) ? 0 : 1) }, b.viec === 'them' ? [['muc']] : []); }
    const tro = chon(r, NB); return van(m, p, tro, { viec: 'mo', ...cuaTro(r, tro, muc(r, tro === 'demla' ? 100 : m.w(p.id).chip)) }, [['muc']]);
  }],
  ca: [12, (m, r, p) => {
    const tro = chon(r, CA_TRO), cfg = m.cfg(); if (!r(4)) return van(m, p, tro, { viec: 'keo', ...(!r(3) && { roi: 1 }) });
    const h = caHien({ tile: cfg.tile }, tro); if (!r(6)) return van(m, p, tro, { viec: 'phao', ...h, lan: khoa(), phao: { gia: 2, bat: 2, phi: 5000 } });
    const g = m.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(p.id, tro), ph = g && JSON.parse(g.g).phao, loai = theoCa(tro, { tile: cfg.tile }, () => [...hopLuat('luLoai().map(f => f.id)')]);
    return van(m, p, tro, { viec: 'ban', ...h, dan: Array.from({ length: 1 + r(12) }, () => [chon(r, [100, 100, 500, 1000, 5000]), chon(r, loai), ph && r(2) ? 1 : 0]) }, [['dan', 0, 0]]);
  }],
  sapsan: [3, (m, r) => { const tro = chon(r, Object.keys(KICHBAN)); return { ai: null, d: 'dev/next', b: { tro, kb: chon(r, Object.keys(KICHBAN[tro])) } }; }],
  // ----- Casino Live, ban VIP -----
  'live.vao': [5, async (m, r, p) => { const ban = chon(r, Object.keys(m.app.casino.ban)); return { rieng: `nghe ${ban} #${p.id}`, lam: () => m.nghe.size < 14 && m.moNghe(p, ban) }; }],
  'live.roi': [2, (m, r) => { const k = m.nghe.size && chon(r, [...m.nghe]); return k && { rieng: `rời ${k.ban} #${k.p.id}`, lam: () => k.r.destroy() }; }],
  'live.nap': [6, (m, r, p) => ng(p, 'live/nap', { so: muc(r, m.w(p.id).chip) }, { so: [['so']] })(m)],
  'live.dat': [16, async (m, r, p) => {
    const tat = m.app.casino.ban, mo = () => Object.values(tat).filter(b => b.pha === 'dat' && b.den > Date.now()), co = m.q('SELECT chip FROM lv_vi WHERE pid = ?').get(p.id)?.chip ?? 0;
    if (!mo().length) { await m.moNghe(p, chon(r, Object.keys(LIVE))); await cho(2); } if (co < 10 && r(6)) return TAO['live.nap'][1](m, r, p); // chua co ban dang mo thi ngoi vao mot ban, chua co chip o ban thi mang vao truoc
    const ds = r(9) ? mo() : Object.values(tat), b = ds.length ? chon(r, ds) : tat.longho;
    let cua = cuaNao(r, b.luat.may?.() ?? [...b.luat.cua], () => muc(r, r(3) ? Math.floor(co / 4) : co)); if (b.luat.mot && r(5)) { const k = Object.keys(b.cuoc.get(p.id)?.cua ?? cua)[0]; cua = { [k]: Object.values(cua)[0] }; } // may(): cua cua vong chung (Lo To: mot to do); tro moi van mot cua thi thinh thoang moi thu cua thu hai return { ai: p, d: 'live/dat', b: { uid: p.id, ma: khoa(), ban: b.id, van: b.van, cua }, so: Object.keys(cua).map(k => ['cua', k]) };
  }],
  'live.xoa': [4, (m, r) => { const l = Object.values(m.app.casino.ban).flatMap(b => [...b.cuoc.keys()].map(id => [b, m.nguoi.find(x => x.id === id)])).filter(x => x[1]), [b, p] = l.length ? chon(r, l) : [m.app.casino.ban.sicbo, m.nguoi[0]]; return { ai: p, d: 'live/xoa', b: { uid: p.id, ban: b.id, van: b.van } }; }],
  'live.rut': [4, (m, r, p) => ng(p, 'live/rut', {})(m)],
  'live.toi': [16, (m, r) => { const k = giuHen.size && chon(r, [...giuHen.keys()]); return k && { rieng: 'bàn Live sang pha kế ' + k.pha, lam: () => { const f = giuHen.get(k); giuHen.delete(k); f?.(); } }; }],
  // ----- phat chip, diem -----
  diemdanh: [4, (m, r, p) => ng(p, 'checkin', {})(m)], quay: [5, (m, r, p) => ng(p, 'quay', {})(m)], doidiem: [6, (m, r, p) => ng(p, 'doidiem', {})(m)],
  sukien: [6, (m, r, p) => { const k = chon(r, m.cfg().promos); return ng(p, 'claim', { id: k.id, ...(k.moc && { moc: `${k.id}-m${r(5)}` }) })(m); }],
  ma: [8, (m, r, p) => ng(p, 'code', { code: r(6) ? lay(m, r, 'SELECT ma FROM km_ma')?.ma ?? 'KHONGCO1' : m.cfg().promos.find(x => x.type === 'code')?.code ?? 'KHONGCO1' })(m)],
  'daily.ma': [3, (m, r) => ({ ai: m.nguoi[0], d: 'dl/tao', b: { bo: 1 + r(3), so: 1 + r(3), luot: 1 + r(4) }, so: [['so'], ['luot']] })],
  'qt.ma': [2, (m, r) => quan(m, r, 'km/tao', { bo: 1 + r(3), so: 1 + r(3), luot: 1 + r(3) }, { sep: 1, so: [['so'], ['luot']] })],
  doithuong: [5, (m, r, p) => ng(p, 'doithuong', { id: 1 + r(2), key: khoa() })(m)],
  'gt.chot': [3, (m, r) => quan(m, r, 'gt/chot', {}, { sep: 1 })], 'gt.nhan': [5, (m, r) => ng(m.nguoi[r(4) ? 0 : 1], 'gt/nhan', {})(m)],
  // ----- dau tu, cua hang, nap rut gia lap -----
  'dt.mua': [5, (m, r, p) => { const goi = chon(r, ['mam', 'mam', 'choi', 'cay', 'la']), D = require('../dautu.js'), g = D.MAC_DINH.goi.find(x => x.id === goi); return ng(p, 'dt/mua', { goi, dau: g ? D.dauGoi(g) : 'la', key: khoa() })(m); }], 'dt.nhan': [5, (m, r, p) => ng(p, 'dt/nhan', {})(m)],
  'ch.mua': [6, (m, r, p) => ng(p, 'ch/mua', { goi: chon(r, ['nho', 'nho', 'vua', 'lon', 'lonnhat']), kichban: chon(r, ['ok', 'ok', 'cho', 'cho', 'huy', 'loi']), lan2: !!r(5), key: khoa() })(m)],
  'ch.cho': [5, (m, r) => quan(m, r, 'ch/cho', { don: cheo(r, uuTien(m, r, "SELECT id FROM ch_don d WHERE dau = 'cho'", 'NOT EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = d.id)')?.id ?? 1), duyet: !!r(4) })],
  'ch.hoan': [4, (m, r) => quan(m, r, 'ch/hoan', { don: cheo(r, uuTien(m, r, 'SELECT id FROM ch_don d WHERE 1', "dau = 'ok' AND NOT EXISTS (SELECT 1 FROM ch_hoan x WHERE x.don = d.id)")?.id ?? 1), ly: chon(r, ['nham', 'trung', 'khac']) })],
  'nr.chuyen': [7, (m, r, p) => ({ ai: p, d: 'nr/chuyen', b: { uid: p.id, key: khoa(), tk: 1, tien: chon(r, [2000000, 2000000, 1370000, 3330000, 500000, 5000]), nd: r(5) ? chon(r, m.nguoi).ten : chon(r, ['ai do', '', 'THU 001']) }, so: [['tien']] })],
  // Lenh nap co ma roi chuyen theo ma: duong tu cong. Thinh thoang sai tien, sai tai khoan hay nguoi khac gui (vao hang xem tay, cong tay theo tien thuc ve)
  'nr.lenh': [6, (m, r, p) => ({ ai: p, d: 'nr/nap', b: { uid: p.id, key: khoa(), ngan: chon(r, ['Ngân hàng Sao Biển (giả lập)', 'Ngân hàng Núi Ngọc (giả lập)']), tien: chon(r, [10000, 50000, 137000, 333333]) }, so: [['tien']] })],
  'nr.lenhhuy': [1, (m, r, p) => ({ ai: p, d: 'nr/lenh/huy', b: { uid: p.id, id: lay(m, r, `SELECT id FROM nr_lenh WHERE pid = ${p.id}`)?.id ?? 999 } })],
  'nr.chuyenma': [9, (m, r, p) => { const moi = `SELECT * FROM nr_lenh l WHERE NOT EXISTS (SELECT 1 FROM nr_gd g WHERE g.nd = l.ma)`, l = (r(8) && lay(m, r, `${moi} AND l.pid = ${p.id}`)) || lay(m, r, 'SELECT * FROM nr_lenh'), ai = l && (r(10) && m.nguoi.find(x => x.id === l.pid) || p);
    return l && { ai, d: 'nr/chuyen', b: { uid: ai.id, key: khoa(), tk: r(8) ? l.tk : 1, tien: r(6) ? l.tien : chon(r, [1500, l.tien + 500]), nd: l.ma }, so: [['tien']] }; }],
  'nr.taothe': [2, (m, r) => quan(m, r, 'nr/the', { tien: chon(r, [1000000, 1010000, 5000000]), n: 1 + r(3), dongNap: m.q('SELECT json FROM nr_cau').all().map(x => JSON.parse(x.json).dongNap ?? 1000)[0] }, { sep: 1, so: [['tien'], ['n']] })],
  'nr.the': [5, (m, r, p) => ({ ai: p, d: 'nr/the', b: { uid: p.id, ma: lay(m, r, 'SELECT ma FROM nr_the')?.ma ?? 'GIA-AAAA-BBBB-CCCC' } })],
  'nr.rut': [6, (m, r, p) => ng(p, 'nr/rut', { key: khoa(), chip: chon(r, [100, 100, 101, 2500, m.w(p.id).chip]), nh: r(3) }, { so: [['chip']] })(m)],
  'nr.huy': [4, (m, r, p) => ({ ai: p, d: 'nr/rut/huy', b: { uid: p.id, id: uuTien(m, r, `SELECT id FROM nr_rut d WHERE pid ${r(4) ? '=' : '<>'} ${p.id}`, CHO_RUT)?.id ?? 999 } })],
  'nr.cong': [5, (m, r) => { const g = uuTien(m, r, 'SELECT id, COALESCE((SELECT pid FROM nr_gan y WHERE y.gd = g.id ORDER BY y.id DESC LIMIT 1), pid) pid FROM nr_gd g WHERE 1', CHO_NAP); return quan(m, r, 'nr/cong', { gd: g?.id ?? 1, pid: cheo(r, g?.pid ?? 1), ...(!r(3) && { them: true }) }, { sep: 1 }); }],
  'nr.gan': [3, (m, r) => quan(m, r, 'nr/gan', { gd: uuTien(m, r, 'SELECT id FROM nr_gd g WHERE 1', CHO_NAP)?.id ?? 1, ten: chon(r, m.nguoi).ten }, { sep: 1 })], 'nr.tuchoi': [2, (m, r) => quan(m, r, 'nr/tuchoi', { gd: lay(m, r, 'SELECT id FROM nr_gd')?.id ?? 1 }, { sep: 1 })],
  'nr.xuly': [6, (m, r) => quan(m, r, 'nr/rut', { id: uuTien(m, r, 'SELECT id FROM nr_rut d WHERE 1', CHO_RUT)?.id ?? 1, duyet: !!r(2) }, { sep: 1 })],
  'nr.cau': [3, (m, r) => quan(m, r, 'nr/cau', { ...J(NR.CAU), tuDong: !!r(3), dongNap: chon(r, [1000, 999, 1234, 1500]), dongRut: chon(r, [1000, 1000, 1000, 1001, 800.5]), vip: { dong: 100000, bac: 200000, vang: 300000, kimcuong: 400000 } }, { sep: 1, so: [['dongNap'], ['dongRut']] })],
  // ----- quan tri, cong cu Dev -----
  'qt.chinh': [7, (m, r, p) => { const viec = chon(r, ['cong', 'tru', 'dat']); return quan(m, r, 'qt/chinh', { id: p.id, viec, dv: chon(r, ['chip', 'chip', 'diem']), so: chon(r, [1, 7, 100, 5000, 150000, 250000]), key: khoa() }, { so: [['so']] }); }],
  'qt.chuyen': [5, (m, r, p) => quan(m, r, 'qt/chuyen', { tu: p.id, den: chon(r, m.nguoi).id, dv: chon(r, ['chip', 'chip', 'diem']), so: chon(r, [1, 500, 30000, 210000, 1e9]), key: khoa() }, { so: [['so']] })],
  'qt.cu': [4, (m, r, p) => quan(m, r, 'player/adjust', { id: p.id, field: chon(r, ['chip', 'point']), amount: chon(r, [1, 50, 3000, -1, -3000, -1e6, 250000]), key: khoa() }, { so: [['amount']], am: true })],
  'qt.duyet': [9, (m, r) => ({ ai: chon(r, m.qt), d: 'admin/pt/duyet', b: { id: cheo(r, lay(m, r, r(4) ? "SELECT id FROM pt_duyet WHERE tt = 'cho'" : 'SELECT id FROM pt_duyet')?.id ?? 1), ok: !!r(5) } })],
  'qt.lech': [1, (m, r, p) => quan(m, r, 'qt/lech', { id: p.id, key: khoa() }, { sep: 1, cam: true })],
  'may.tao': [2, (m, r) => quan(m, r, 'qt/may/tao', { n: 1 + r(3), chip: chon(r, [0, 5, 2000, 90000]), key: khoa() }, { sep: 1, so: [['n'], ['chip']] })], 'may.cap': [2, (m, r) => quan(m, r, 'qt/may/cap', { chip: chon(r, [500, 30000]), key: khoa() }, { so: [['chip']] })],
  'may.choi': [3, m => m.q('SELECT 1 FROM may').get() && { rieng: 'máy tự chơi một nhịp', lam: async () => { m.q("UPDATE config SET json = json_set(json, '$.may', json('{\"bat\":true,\"giay\":3600,\"van\":3,\"moi\":10}'))").run(); await m.app.qt.nhipMay(); } }],
  'dev.chip': [11, (m, r, p) => ({ ai: null, d: 'dev/chip', b: { viec: chon(r, ['credit', 'credit', 'credit', 'set', 'burn']), pid: p.id, loai: chon(r, ['chip', 'chip', 'diem']), so: chon(r, [15, 1000, 40000, 100000, 100000, 700000]), key: khoa() }, so: [['so']] })],
  'dev.nap': [1, (m, r, p) => ng(p, 'dev/nap', { kieu: chon(r, ['cong', 'bu', 'x']) })(m)],
  // ----- vi gia, tai khoan, gio, khoi dong lai -----
  viGia: [4, (m, r, p) => { const w = m.w(p.id), n = chon(r, [1e9, -1, .5, MAX]); return { ...ng(p, 'save', { w: { ...w, chip: n, free: n, spins: 99, spun: '', doi: n, devCong: 1e6, devBu: 1e6, so: { taixiu: [1, 1e6, 1] }, live: { khobau: { bet: 1e6, done: false }, xidach: { bet: 1e6, done: true, back: 1e6 } } } })(m), put: true, dung: true }; }],
  gioihan: [1, (m, r, p) => ({ ai: p, d: 'gioihan', b: { uid: p.id, muc: { moiVan: chon(r, [20000, 1e6]), thuaNgay: 1e6 } } })],
  dangky: [1, (m, r) => ({ ai: null, d: 'register', b: { name: 'moi_' + r(1e9).toString(36), pass: MK, w: { chip: 1e9, free: 1e6 }, gt: m.q('SELECT ma FROM gt_tv WHERE pid = ?').get(m.nguoi[0].id)?.ma }, sau: x => m.nguoi.length < 12 && m.nguoi.push({ id: x.j.user.id, ten: x.j.user.name, ck: x.ck, moi: true }) })],
  xoatk: [3, (m, r) => { const p = m.nguoi.find(x => x.moi); return p && (r(2) ? { ai: p, d: 'xoataikhoan', b: { uid: p.id, pass: MK } } : { ai: null, d: 'dev/delete', b: { pid: p.id } }); }],
  gio: [5, (m, r) => { const g = chon(r, [1, 1, 6, 25, 25, 73]); return { rieng: `trôi ${g} giờ`, lam: () => { if (m.ngayDaQua + g / 24 > 20) return; m.ngayDaQua += g / 24; lech += g * 36e5; m.q('UPDATE sessions SET expires = expires + ?, seen = seen + ?').run(g * 36e5, g * 36e5); } }; }], // 20 ngay: so van bi don sau 30 ngay, ma phan kiem can du so van
  khoidong: [1, m => ({ rieng: 'khởi động lại máy chủ', lam: m.moLai })],
  // ----- gui lai mot lenh cu da thanh cong -----
  guilai: [8, (m, r) => m.daGui.length && { ...chon(r, m.daGui), dung: true, laLai: true }],
};
const VONG = Object.entries(TAO).flatMap(([k, [n]]) => Array(n).fill(k));
const taoLenh = (h, n) => { const r = hat(h); return Array.from({ length: n }, (_, i) => ({ i, t: chon(r, VONG), h: r(2 ** 31) })); };

// ===== Chay mot lenh. Tra ve danh sach cho sai =====
const VI = "SELECT id, json_array(json_extract(w, '$.chip'), json_extract(w, '$.free'), json_extract(w, '$.paid'), json_extract(w, '$.locked'), json_extract(w, '$.spins')) v FROM players ORDER BY id";
const chup = m => JSON.stringify([m.q(VI).all(), m.q('SELECT * FROM lv_vi ORDER BY pid').all()]);
const SO_HONG = [v => -v, () => -1, () => .5, v => v + .5, () => MAX + 1, () => 1e300, v => String(v), () => null];
async function gui(m, x, nhan = '') {
  const t = await m.goi(x.ai?.ck ?? '', x.put ? 'PUT' : 'POST', x.d, x.b), ok = t.st === 200;
  m.nk.push(`${nhan}${x.d} ${JSON.stringify(x.b).slice(0, 260)} -> ${t.st} ${ok ? '' : t.j?.error?.slice(0, 90) ?? ''}`);
  const o = m.thongKe[x.ten] ??= [0, 0]; o[ok ? 0 : 1]++;
  if (ok) {
    const cong = (k, id, n) => k.set(id, (k.get(id) ?? 0) + n);
    if (x.d === 'dev/nap') cong(m.daNap, x.ai.id, t.j.chip);
    if (x.d === 'checkin') cong(m.diem, x.ai.id + 'diemdanh', t.j.amount); if (x.d === 'quay') cong(m.diem, x.ai.id + 'vongquay', t.j.diem);
    if (x.d === 'admin/player/adjust' && !t.j.trung) cong(m.chinh, `${x.b.id}${x.b.field === 'chip' ? 'chip' : 'diem'}`, x.b.amount);
    if (x.sau) x.sau(t);
    if (x.d === 'xoataikhoan' || x.d === 'dev/delete') m.nguoi = m.nguoi.filter(p => p.id !== (x.b.pid ?? x.b.uid));
    if (!t.j.trung && !t.j.lap && x.khoa !== false && !x.laLai && !['register', 'dev/next', 'live/xoa'].includes(x.d) && m.daGui.length < 4000) m.daGui.push(x); // live/xoa: xoa cuoc dang dat, da dat them cung van thi gui lai xoa ca cuoc moi, dung thiet ke
  }
  return t;
}
async function lam(m, l) {
  const r = hat(l.h), sai = []; rng = hat(l.h ^ 0x5bd1e995); m.nk.push(`[${l.i}] ${l.t}`);
  const dung = async t => { const p = chon(r, m.nguoi), x = await TAO[t][1](m, r, p); return x && { ...x, ten: t }; };
  const x = await dung(l.t); if (!x) return sai;
  const kiemMa = (t, y) => { if (t.st >= 500 && !(t.st === 503)) sai.push(`Máy chủ trả ${t.st} ở ${y.d}`); if (t.st === 200 && y.cam) sai.push(`${y.d}: phải bị từ chối vì sổ không lệch`); return t; };
  if (x.rieng) { m.nk.push(x.rieng); await x.lam(); (m.thongKe[l.t] ??= [0, 0])[0]++; await cho(0); return sai; }
  const kieu = r(100), truoc = chup(m), khongDoi = nd => { if (chup(m) !== truoc) sai.push(nd); };
  if (x.dung) { kiemMa(await gui(m, x), x); khongDoi(x.laLai ? `Gửi lại lệnh cũ ${x.d} làm đổi ví` : `${x.d} làm đổi ví`); }
  else if (kieu < 10 && x.so?.length) { // so hong: am, le, qua lon, chu, trong
    const y = { ...x, b: J(x.b), khoa: false }, cho1 = chon(r, x.so); let o = y.b; for (const k of cho1.slice(0, -1)) o = o[k];
    const cu = o[cho1.at(-1)], moi = chon(r, SO_HONG)(cu); if (x.am && Number.isInteger(moi) && Math.abs(moi) <= 1e6) return sai; if (JSON.stringify(moi) === JSON.stringify(cu)) return sai; o[cho1.at(-1)] = moi; // -0 cua 0 gui len van la 0: goi hop le, khong phai so hong
    const t = kiemMa(await gui(m, y, 'số hỏng: '), y); khongDoi(`Số hỏng ${cho1.join('.')} = ${moi} ở ${x.d} làm đổi ví`); if (t.st === 200 && !t.j.kq?.lai) sai.push(`Số hỏng ${cho1.join('.')} = ${moi} được nhận ở ${x.d}`); // lai: van da mo tu truoc, may chu chi gui lai man hinh, khong doc so dat
  } else if (kieu < 22 && x.khoa !== false) for (const t of await Promise.all(Array.from({ length: 2 + r(4) }, () => gui(m, x, 'song song: ')))) kiemMa(t, x); // cung mot goi, cung luc
  else if (kieu < 34) { // vai lenh khac nhau cung luc, co the cung ver, xen luc ban Live doi pha
    const ds = [x]; for (let i = 0, n = 1 + r(4); i < n; i++) { const y = await dung(chon(r, ['mot', 'nhieu', 'live.nap', 'live.dat', 'live.rut', 'qt.chinh', 'qt.duyet', 'nr.rut', 'nr.huy', 'nr.xuly', 'ch.mua', 'ch.cho', 'doidiem', 'dt.mua', 'dt.nhan', 'ma', l.t])); if (y && !y.rieng) ds.push(y); }
    const cung = Promise.all(ds.map(y => gui(m, y, 'cùng lúc: '))); if (r(2) && giuHen.size) { const [k, f] = [...giuHen][r(giuHen.size)]; giuHen.delete(k); setImmediate(f); }
    (await cung).forEach((t, i) => kiemMa(t, ds[i]));
  } else {
    const t = kiemMa(await gui(m, x), x);
    if (t.st === 200 && kieu < 60 && x.khoa !== false) { const nay = chup(m); kiemMa(await gui(m, { ...x, laLai: true }, 'gửi lại: '), x); if (chup(m) !== nay) sai.push(`Gửi lại ngay ${x.d} làm đổi ví`); }
    else if (t.st >= 400) khongDoi(`${x.d} bị từ chối ${t.st} mà ví vẫn đổi`);
  }
  if (x.d === 'xoataikhoan') await cho(0);
  return sai;
}

// ===== Bat bien. Tinh thang tu cac bang, khong nho ham doi chieu cua may chu (ham do chay kem de so) =====
function kiem(m) {
  const sai = [], q = m.q, them = s => sai.length < 12 && sai.push(s);
  if (loiMay.length) them('Máy chủ ghi lỗi: ' + loiMay.splice(0).slice(0, 2).join(' | '));
  m.app.tx(() => {}); // ghi not vi vua doi vao so
  const so = new Map(), dong = new Map(), ps = q('SELECT id, name, w FROM players').all(), con = new Set(ps.map(p => p.id)), cong = (k, id, n) => k.set(id, (k.get(id) ?? 0) + n);
  // 1. So cai lien mach, moi dong co ly do, ma van khong lap
  const maVan = new Map();
  for (const x of q('SELECT id, pid, dv, so, lydo, ma, sau FROM so_cai ORDER BY id').all()) {
    const k = x.pid + x.dv, du = (so.get(k) ?? 0) + x.so; if (!Number.isSafeInteger(x.so) || du !== x.sau) them(`Sổ đứt ở dòng ${x.id} (#${x.pid} ${x.dv}): ${du} khác ${x.sau}`); so.set(k, x.sau);
    if (x.sau < 0) them(`Sổ âm ở dòng ${x.id} (#${x.pid} ${x.dv}): ${x.sau}`); if (x.lydo === 'khong_ro') them(`Chip không rõ nguồn: #${x.pid} ${x.dv} ${x.so}`);
    const van = /^(van|epbai):/.test(x.lydo); cong(dong, `${x.pid}|${x.dv}|${van && x.ma ? 'van' : x.lydo}`, x.so);
    if (van && x.ma) { const v = `${x.pid}|${x.ma}`; if (maVan.has(v)) them(`Ván ${x.ma} của #${x.pid} vào sổ hai lần`); maVan.set(v, x.so); }
  }
  // 2. Vi khong am, dung so nguyen, bang tong so cai
  for (const p of ps) {
    const w = JSON.parse(p.w); for (const k of ['chip', 'free', 'paid', 'locked', 'spins']) if (!Number.isSafeInteger(w[k]) || w[k] < 0) them(`Ví #${p.id} ${k} = ${w[k]}`);
    for (const [dv, v] of [['chip', w.chip], ['diem', w.free + w.paid + w.locked]]) if ((so.get(p.id + dv) ?? 0) !== v) them(`Ví #${p.id} ${dv} ${v}, tổng sổ cái ${so.get(p.id + dv) ?? 0}`);
  }
  for (const v of q('SELECT * FROM lv_vi').all()) if (v.chip < 0 || v.chip !== v.nap - v.rut - v.dat + v.tra) them(`Ví Live #${v.pid} sai: ${JSON.stringify(v)}`);
  // 3. Moi don (bang goc cua tung duong) vao so dung mot lan, dung so: tong theo nguoi cua bang goc = tong so cai cung ly do
  const phai = new Map(), dat = (dv, ly, sql) => { for (const x of q(sql).all()) cong(phai, `${x.pid}|${dv}|${ly}`, x.n); };
  for (const x of q('SELECT pid, ma, tra - dat n FROM choi_van').all()) { cong(phai, `${x.pid}|chip|van`, x.n); if ((maVan.get(`${x.pid}|${x.ma}`) ?? 0) !== x.n) them(`Ván ${x.ma} của #${x.pid}: sổ ván ${x.n}, sổ cái ${maVan.get(`${x.pid}|${x.ma}`)}`); }
  dat('chip', 'live', 'SELECT pid, rut - nap n FROM lv_vi');
  for (const dv of ['chip', 'diem']) {
    dat(dv, 'dev', `SELECT pid, sau - truoc n FROM dev_so WHERE viec IN ('credit', 'burn', 'set') AND json_extract(nd, '$[2]') = '${dv}'`);
    dat(dv, 'quantri', `SELECT pid, so n FROM so_chinh WHERE viec IN ('cong', 'tru', 'dat') AND dv = '${dv}'`);
    dat(dv, 'quantri', `SELECT json_extract(body, '$.id') pid, json_extract(body, '$.amount') n FROM pt_duyet WHERE tt = 'duyet' AND duong LIKE '%/player/adjust' AND json_extract(body, '$.field') = '${dv === 'chip' ? dv : 'point'}'`);
    dat(dv, 'chuyen', `SELECT pid, so n FROM so_chinh WHERE viec IN ('chuyendi', 'chuyenden') AND dv = '${dv}'`);
    for (const [ly, dk] of [['khuyenmai', "promo LIKE 'km-%'"], ['ma', "promo = 'ma1'"], ['qua', "promo NOT LIKE 'km-%' AND promo <> 'ma1'"]]) dat(dv, ly, `SELECT pid, amount n FROM sk_nhan WHERE reward = '${dv === 'chip' ? dv : 'point'}' AND ${dk}`);
  }
  for (const [k, n] of m.daNap) cong(phai, `${k}|chip|dev`, n); for (const [k, n] of m.diem) { const [, id, ly] = /^(\d+)(\w+)$/.exec(k); cong(phai, `${id}|diem|${ly}`, n); } for (const [k, n] of m.chinh) { const [, id, dv] = /^(\d+)(\w+)$/.exec(k); cong(phai, `${id}|${dv}|quantri`, n); }
  dat('chip', 'capmay', "SELECT pid, so n FROM so_chinh WHERE viec = 'capmay'"); dat('chip', 'doithuong', "SELECT pid, CAST(giatri AS INTEGER) n FROM mon_doi WHERE loai = 'chip'"); dat('diem', 'doithuong', 'SELECT pid, -gia n FROM mon_doi');
  dat('chip', 'cuahang', "SELECT pid, chip n FROM ch_don d WHERE dau = 'ok' OR (dau = 'cho' AND EXISTS (SELECT 1 FROM ch_xl x WHERE x.don = d.id AND kq = 'ok'))"); dat('chip', 'cuahang', 'SELECT d.pid, -h.thu n FROM ch_hoan h JOIN ch_don d ON d.id = h.don');
  dat('chip', 'napgia', "SELECT pid, chip n FROM nr_xl WHERE kq = 'cong'"); dat('chip', 'rutgia', "SELECT pid, -chip n FROM nr_rut r WHERE NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id AND kq <> 'duyet')");
  dat('chip', 'dautu', 'SELECT pid, -gia n FROM dt_mua'); dat('chip', 'dautu', 'SELECT pid, so n FROM dt_tra'); dat('chip', 'gioithieu', 'SELECT pid, so n FROM gt_nhan');
  const KHONG_CO_DON = new Set(['dau', 'xoa', 'van:may', 'doidiem']); // khong co bang don rieng: van do muc 2, 4 kiem
  for (const k of new Set([...phai.keys(), ...dong.keys()])) if (!KHONG_CO_DON.has(k.split('|')[2]) && (phai.get(k) ?? 0) !== (dong.get(k) ?? 0)) them(`Đơn và sổ lệch ở ${k}: đơn ${phai.get(k) ?? 0}, sổ cái ${dong.get(k) ?? 0}`);
  for (const id of new Set([...dong.keys()].map(k => k.split('|')[0]))) if ((dong.get(`${id}|chip|doidiem`) ?? 0) !== -10 * (dong.get(`${id}|diem|doidiem`) ?? 0)) them(`Đổi điểm của #${id} không đúng 10 điểm lấy 100 chip`);
  // Tran cua don: khong phat qua so luot, muc da cho
  const khong = (ten, sql) => { const x = q(sql).get(); if (x) them(`${ten}: ${JSON.stringify(x)}`); };
  khong('Mã dùng quá lượt', 'SELECT m.ma, m.luot, COUNT(*) n FROM km_dung d JOIN km_ma m ON m.ma = d.ma GROUP BY m.ma HAVING n > m.luot'); khong('Dùng một mã hai lần', 'SELECT pid, ma FROM km_dung GROUP BY pid, ma HAVING COUNT(*) > 1');
  khong('Món phát quá mức', 'SELECT id, da, tran FROM mon WHERE da > tran'); khong('Hoa hồng nhận quá sổ', 'SELECT n.pid FROM (SELECT pid, SUM(so) a FROM gt_nhan GROUP BY pid) n WHERE a > (SELECT TOTAL(so) FROM gt_so s WHERE s.pid = n.pid)');
  khong('Hợp đồng trả quá', 'SELECT m.id FROM dt_mua m JOIN dt_tra t ON t.mua = m.id GROUP BY m.id HAVING SUM(t.so) > m.ky * m.moiKy + m.cuoi'); khong('Hoàn quá đơn', 'SELECT h.don FROM ch_hoan h JOIN ch_don d ON d.id = h.don WHERE h.thu + h.thieu <> d.chip OR h.thu < 0 OR h.thieu < 0');
  khong('Cộng nạp quá số tiền đã về', "SELECT gd, tien, chip FROM nr_xl WHERE kq = 'cong' AND dv = 'dong' AND chip * 1000 > tien"); // 1.000: dong cho 1 chip thap nhat (naprut.js TI_GIA)
  khong('Một mã lệnh tự cộng hai lần', "SELECT g.nd FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE x.kq = 'cong' AND x.ai = '(tự động)' AND g.nguon <> 'the' GROUP BY g.nd HAVING COUNT(*) > 1");
  khong('Một thẻ nạp hai lần', "SELECT ma FROM nr_gd WHERE nguon = 'the' GROUP BY ma HAVING COUNT(*) > 1"); khong('Lệnh duyệt hai lần', "SELECT detail FROM audit WHERE action = 'Duyệt lệnh lớn' GROUP BY substr(detail, 1, instr(detail, ' ')) HAVING COUNT(*) > 1");
  // 4. Tong phat tru thu: chip dang co (vi, van do, ban Live) = nguon vao tru nguon ra + tien tra tru tien dat
  // Tru ngay trong SQL bang so nguyen 64 bit: tong ca may co the vuot 2^53
  const mot = s => q(s).get().n, S = (cot, bang) => `(SELECT COALESCE(SUM(${cot}), 0) FROM ${bang})`;
  const lechChip = mot(`SELECT ${S('chip + cho + live', 'so_du')} - ${S('vao - ra', "nguon_ngay WHERE dv = 'chip'")} - ${S('tra - dat', 'tro_ngay')} n`), lechDiem = mot(`SELECT ${S('diem', 'so_du')} - ${S('vao - ra', "nguon_ngay WHERE dv = 'diem'")} n`);
  if (lechChip) them(`Tổng chip lệch phát trừ thu ${lechChip}`); if (lechDiem) them(`Tổng điểm lệch phát trừ thu ${lechDiem}`);
  khong('Sổ dư từng người lệch', 'SELECT * FROM so_du WHERE chip <> so_chip - cho - live OR diem <> so_diem'); khong('Sổ dư khác ví', "SELECT p.id, s.chip FROM players p LEFT JOIN so_du s ON s.pid = p.id WHERE s.chip IS NOT json_extract(p.w, '$.chip')");
  const live = mot('SELECT TOTAL(chip) n FROM lv_vi') + mot('SELECT TOTAL(dat) n FROM lv_cuoc WHERE tra IS NULL'); if (live !== mot('SELECT TOTAL(live) n FROM so_du')) them(`Chip ở bàn Live ${live} khác sổ dư`);
  // Chip nam trong van do: dat tru tra cua cac buoc da ghi cua dung van may chu dang giu
  khong('Chip trong ván dở lệch', `SELECT * FROM (SELECT p.id, s.cho, (SELECT TOTAL(v.dat - v.tra) FROM choi_do d JOIN choi_van v ON v.pid = d.pid AND v.van = json_extract(d.g, '$.van') WHERE d.pid = p.id AND d.tao = p.created) giu
    FROM players p JOIN so_du s ON s.pid = p.id WHERE p.name NOT LIKE 'da_xoa_%') WHERE cho <> giu`);
  const l = m.app.casino.kiem(); if (l.length) them('Casino Live tự báo lệch: ' + JSON.stringify(l.slice(0, 3)));
  const d = m.app.soCai.doiChieu(); if (d.lech.length || d.dut.length || d.khongRo.length) them('Máy chủ tự báo lệch: ' + JSON.stringify([d.lech, d.dut, d.khongRo]).slice(0, 300));
  const c = q('SELECT co FROM dung_cuoc').get().co; if (c !== null) them('Đã tự ngừng nhận cược: ' + c);
  return sai;
}

// ===== Choi mot day lenh. Tung: kiem ca so sau moi lenh (luc rut gon) =====
async function choi(h, lenh, { tung = false, het = Infinity } = {}) {
  thay(); let m, xong = 0;
  try {
    m = await moMay(h);
    for (const l of lenh) {
      if (goc.Date.now() > het) break;
      let sai; try { sai = await lam(m, l); } catch (e) { sai = [`Bộ thử vấp: ${e.stack}`]; }
      if (loiMay.length) sai.push('Máy chủ ghi lỗi: ' + loiMay.splice(0).slice(0, 2).join(' | '));
      xong++;
      if (tung || sai.length || xong % DOT === 0 || xong === lenh.length || l.t === 'khoidong') sai.push(...kiem(m));
      if (sai.length) return { sai, xong, nk: m.nk, thongKe: m.thongKe };
    }
    const sai = kiem(m); return { sai: sai.length ? sai : null, xong, nk: m.nk, thongKe: m.thongKe, tuCong: m.q("SELECT COUNT(*) n FROM nr_xl x JOIN nr_gd g ON g.id = x.gd WHERE x.kq = 'cong' AND x.ai = '(tự động)' AND g.nguon <> 'the'").get().n, tiGia: m.q("SELECT COUNT(*) n FROM audit WHERE action LIKE 'Đổi cấu hình nạp%' AND detail LIKE '%dongNap:%'").get().n, lydo: new Set(m.q('SELECT DISTINCT lydo FROM so_cai').all().map(x => x.lydo)), dong: m.q('SELECT COUNT(*) n FROM so_cai').get().n };
  } finally { if (m) await m.xoa(); tra(); }
}
// Rut gon day lenh: bo tung khuc, khuc nao bo di ma van hong thi bo han
async function rutGon(h, lenh, ms = 60000) {
  const het = Date.now() + ms, hong = async l => { const x = await choi(h, l, { tung: l.length < 80 }); return x.sai && { ...x, lenh: l.slice(0, x.xong) }; };
  let tot = await hong(lenh); if (!tot) return null; // khong lap lai duoc
  for (let khuc = Math.ceil(tot.lenh.length / 2); ; khuc = Math.ceil(khuc / 2)) {
    const dau = tot.lenh.length;
    for (let i = 0; i < tot.lenh.length && Date.now() < het;) { const thu = tot.lenh.toSpliced(i, khuc), x = thu.length && await hong(thu); if (x) tot = x; else i += khuc; }
    if ((khuc === 1 && tot.lenh.length === dau) || Date.now() > het) return tot;
  }
}
async function baoHong(h, lenh, x) {
  const g = await rutGon(h, lenh.slice(0, x.xong)), y = g ?? x, chi = (g?.lenh ?? []).map(l => l.i).join(',');
  return `HỎNG ở hạt ${h}, sau ${x.xong} lệnh:\n  ${x.sai.join('\n  ')}\n${g ? `Dãy ngắn nhất còn hỏng (${g.lenh.length} lệnh):\n  ${g.sai.join('\n  ')}` : 'Chơi lại không hỏng nữa; các lệnh cuối của lần hỏng:'}\n${y.nk.slice(g ? 0 : -40).join('\n')}\nChạy lại: TRON_HAT=${h} TRON_LENH=${lenh.length}${chi && ` TRON_CHI=${chi}`} node --test test/trontien.test.js`;
}
async function thu(t, h, lenh, het) {
  const x = await choi(h, lenh, { het, tung: !!process.env.TRON_CHI });
  if (process.env.TRON_NK) fs.appendFileSync(process.env.TRON_NK, `# hạt ${h} ${JSON.stringify(x.thongKe)}\n${x.nk.join('\n')}\n`);
  if (x.sai) assert.fail(await baoHong(h, lenh, x));
  t.diagnostic(`hạt ${h}: ${x.xong} lệnh, ${x.dong} dòng sổ cái`); return x;
}

const { TRON_GIAY, TRON_HAT, TRON_LENH, TRON_CHI } = process.env;
test('trộn mọi đường đổi chip: sổ luôn khớp', async t => {
  if (TRON_GIAY) { // chay lau: het hat nay sang hat ke
    const het = Date.now() + TRON_GIAY * 1000; let h = TRON_HAT ? +TRON_HAT : crypto.randomInt(1e9), n = 0, tong = 0;
    for (; Date.now() < het; h++, n++) tong += (await thu(t, h, taoLenh(h, +TRON_LENH || 1500), het)).xong;
    return t.diagnostic(`${n} hạt, ${tong} lệnh, không lệch`);
  }
  if (TRON_HAT) { const l = taoLenh(+TRON_HAT, +TRON_LENH || 1500), chi = TRON_CHI && new Set(TRON_CHI.split(',').map(Number)); await thu(t, +TRON_HAT, chi ? l.filter(x => chi.has(x.i)) : l, Infinity); return; }
  const het = Date.now() + 20000, co = new Set(), duoc = {}; let du = true, tuCong = 0, tiGia = 0;
  for (const h of [1, 2, 3, 8]) { const x = await thu(t, h, taoLenh(h, 500), het); du &&= x.xong === 500; tuCong += x.tuCong; tiGia += x.tiGia; x.lydo.forEach(l => co.add(l)); for (const [k, [n]] of Object.entries(x.thongKe)) duoc[k] = (duoc[k] || 0) + n; if (Date.now() > het) { du &&= h === 8; break; } }
  // Hạt 8: thêm để live.xoa có lúc trúng bàn đang nhận cược (hạt 1-3 chỉ gặp bàn đã khóa từ khi có thêm bàn longhoni)
  if (!du) return t.diagnostic('Máy chậm: dừng sớm theo giờ, bỏ qua phần kiểm độ phủ');
  // Bo thu phai that su cham toi moi nguon chip: duong nao toan bi tu choi thi la bo thu hong
  for (const l of ['dau', 'dev', 'quantri', 'chuyen', 'capmay', 'doithuong', 'doidiem', 'diemdanh', 'vongquay', 'qua', 'ma', 'khuyenmai', 'gioithieu', 'dautu', 'cuahang', 'napgia', 'rutgia', 'live', 'van:may', 'xoa']) assert.ok(co.has(l), `chưa chạm nguồn ${l}`);
  assert.ok(tuCong > 0, 'chưa lần nào tự cộng theo mã lệnh'); assert.ok(tiGia > 0, 'chưa lần nào đổi tỉ giá nạp');
  assert.deepEqual(Object.keys(TAO).filter(k => !duoc[k] && k !== 'qt.lech'), [], 'đường không lần nào chạy được');
});

test('bộ thử bắt được lỗi: áp đơn hai lần, sửa ví, mất dòng trả; rút gọn còn đúng lệnh gây lỗi', { skip: !!(TRON_GIAY || TRON_HAT) && 'chỉ chạy ở chế độ mặc định' }, async () => {
  const pha = {
    haiLan: m => m.app.tx(() => { const p = m.nguoi[1], w = m.w(p.id); w.chip += 10000; m.app.qt.nguon(p.id, 'napgia', 'chip', 10000); m.q('UPDATE players SET w = ? WHERE id = ?').run(JSON.stringify(w), p.id); }), // vi va so cai van khop, chi don la khong co
    suaVi: m => m.q("UPDATE players SET w = json_set(w, '$.chip', 5) WHERE id = ?").run(m.nguoi[2].id),
    matTra: m => m.app.tx(() => { m.q('INSERT INTO lv_vi(pid, chip, nap) VALUES(?, 700, 700) ON CONFLICT(pid) DO UPDATE SET chip = chip + 700').run(m.nguoi[3].id); }),
  };
  const mong = { haiLan: /Đơn và sổ lệch/, suaVi: /không rõ nguồn/, matTra: /live|Live/ };
  try {
    for (const [k, f] of Object.entries(pha)) {
      TAO.pha = [0, m => ({ rieng: 'phá ' + k, lam: () => f(m) })]; const lenh = taoLenh(9, 14); lenh.splice(9, 0, { i: 99, t: 'pha', h: 1 });
      const x = await choi(9, lenh); assert.ok(x.sai, k + ': không bắt được'); assert.match(x.sai.join(), mong[k]);
      if (k === 'haiLan') assert.deepEqual((await rutGon(9, lenh)).lenh.map(l => l.t), ['pha']);
    }
  } finally { delete TAO.pha; }
});

// Vi sat 2^53: tu choi ro rang, khong mat luot hay chip
async function satTran(loai, them) {
  thay(); let m; try { m = await moMay(4); const p = m.nguoi[1], f = loai === 'chip' ? 'chip' : 'free', dat = (viec, so) => m.goi('', 'POST', 'dev/chip', { viec, pid: p.id, loai, so, key: crypto.randomUUID() });
    await dat('set', 1e15); while (m.w(p.id)[f] < MAX - 2) assert.equal((await dat('credit', Math.min(1e15, MAX - 2 - m.w(p.id)[f]))).st, 200);
    await them(m, p); assert.deepEqual(kiem(m), []);
  } finally { if (m) await m.xoa(); tra(); }
}
test('điểm sát trần: vòng quay phải từ chối, không đẩy điểm quá số nguyên an toàn', () => satTran('diem', async (m, p) => {
  const t = await m.goi(p.ck, 'POST', 'quay', { uid: p.id, ver: m.hang(p.id).ver }); assert.equal(t.st, 400); assert.equal(t.j.error, 'Ví đã quá lớn.'); assert.equal(m.w(p.id).spun, '', 'lượt quay còn nguyên');
}));
test('chip sát trần: ván thắng phải bị từ chối rõ ràng, không trả 500', () => satTran('chip', async (m, p) => {
  let chan = 0, thua = 0;
  for (let i = 0; i < 60; i++) { const truoc = m.w(p.id).chip; assert.ok(truoc >= MAX - 700); const t = await m.goi(p.ck, 'POST', 'choi', { uid: p.id, ver: m.hang(p.id).ver, ma: crypto.randomUUID(), tro: 'taixiu', cuoc: { cua: i % 2 ? 'tai' : 'xiu', muc: 10 } }); if (t.st === 400) { chan++; assert.equal(t.j.error, 'Ví đã quá lớn.'); assert.equal(m.w(p.id).chip, truoc); } else { assert.equal(t.st, 200); thua++; } }
  assert.ok(chan && thua, `bị chặn ${chan}, chơi được ${thua}: hạt đã lộ vì bị chặn phải bỏ, không kẹt mãi ở một kết quả`);
}));
