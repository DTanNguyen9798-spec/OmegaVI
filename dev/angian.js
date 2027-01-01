// Thu an gian va kiem tra dung sai cho moi tro. Chay trong Node, chi o ban Dev; server.js khong nap va khong phuc vu tep nay.
// Moi lan thu mo mot may chu tam o 127.0.0.1 voi thu muc tam roi xoa: khong nhan dia chi nao tu ngoai, khong dung toi data/.
// Ma sanh that (index.html) chay trong vm voi DOM gia, noi vao may chu that. Moi ket qua CHAN hay LOT deu doc tu vi nam o may chu sau khi thu.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), vm = require('node:vm'), http = require('node:http'), crypto = require('node:crypto');
const { create, openDb, blank, Err, GAMES } = require('../server.js'), { LUAT, BAN, bcSai } = require('../soi.js'), { LUAT: O_MAY_CHU, NHIEU, CA_TRO, hopLuat, theoCa } = require('../choi.js');
const ROOT = path.join(__dirname, '..'), VON = 100000, MUC = [10, 50, 100, 500];
const vi = n => n.toLocaleString('vi-VN'), tong = a => a.reduce((s, x) => s + x, 0), lap = n => Array.from({ length: n }, (_, i) => i);
const ngay = (lui = 0) => new Date(Date.now() - lui * 864e5).toLocaleDateString('sv');
// So ngau nhien theo hat giong: choi lai dung cac nuoc cu khi can
const hat = s => n => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) % n; };
const hatMoi = () => crypto.randomInt(2 ** 31);

// ===================== May chu tam va sanh trong vm =====================
// Tung tro: thu tren may chu kieu LIVE, noi van con do trinh duyet giu va vi do trinh duyet gui len (luat trong trinh duyet cung la luat cua khach).
// O DEV vi da khoa (vi.js) nen moi cach do deu chung mot ket cuc: kich ban dev_khoa. Nhom maychu thu tren DEV.
async function mayTam(loai = 'dev') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-angian-')), limits = { register: 1e6, ip: 1e9, nguoi: 1e9 }; // choi nhanh hon nguoi that: khong noi thi qua 900 lenh moi phut may chu tu choi luu, bao lech oan (rieng do ma van dung muc that)
  const app = loai === 'dev' ? require('../dev.js').taoDev({ dir, limits }) : create({ dir, limits });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  const port = app.server.address().port, origin = `http://127.0.0.1:${port}`; let so = 0;
  const goi = (method, p, body, { cookie = '', headers = {} } = {}) => new Promise((ok, no) => {
    const r = http.request({ host: '127.0.0.1', port, method, path: p, agent: false, headers: { cookie, ...(method === 'GET' ? {} : { origin, 'content-type': 'application/json' }), ...headers } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => { let j = {}; try { j = JSON.parse(d); } catch {} ok({ status: s.statusCode, text: d, json: j, cookie: s.headers['set-cookie']?.at(-1).split(';')[0] }); }); });
    r.on('error', no); r.end(method === 'GET' ? undefined : typeof body === 'string' ? body : JSON.stringify(body ?? {}));
  });
  const hang = pid => app.q('SELECT * FROM players WHERE id = ?').get(pid);
  return { app, dir, goi,
    async moi(w = {}) { // tai khoan rieng cho tung cach thu, dang nhap bang nut cua trang Dev
      const ten = `an_${++so}`, id = Number(app.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(ten, ten, crypto.randomBytes(16), crypto.randomBytes(32), JSON.stringify({ ...blank(), chip: VON, calm: true, calmTay: true, ...w }), Date.now(), Date.now()).lastInsertRowid);
      let cookie;
      if (loai === 'dev') ({ cookie } = await goi('POST', '/api/dev/login', { pid: id }));
      else { const k = crypto.randomBytes(32).toString('base64url'); app.q("INSERT INTO sessions(token, kind, uid, expires) VALUES(?, 'p', ?, ?)").run(crypto.createHash('sha256').update(k).digest('hex'), id, Date.now() + 864e5); cookie = 'ov_choi=' + k; } // Live khong co dang nhap nhanh
      return { id, cookie, vi: () => JSON.parse(hang(id).w), ver: () => hang(id).ver, nghi: () => app.q('SELECT ma, nd FROM nghi_van WHERE pid = ?').all(id),
        gui(w, ver = hang(id).ver) { return goi('PUT', '/api/save', { uid: id, ver, w }, { cookie }); },
        xin(p, b = {}) { return goi('POST', '/api/' + p, { uid: id, ver: hang(id).ver, ...b }, { cookie }); } };
    },
    async dong() { await app.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
}

let MA = null;
const maSanh = () => MA ||= [...fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(([, f]) => new vm.Script(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: f }));
// Ghi lai moi so rnd() va bo bai deck(), dem so lan pay() tru chip, gio chinh duoc. phat: tra lai dung cac so da ghi
const GHI = `{ const r0 = rnd, d0 = deck, p0 = pay, n0 = Date.now; let gio = null; window.__g = { bang: [], bo: [], phat: null, tra: 0, gio: v => { gio = v; } };
  Date.now = () => gio ?? n0();
  rnd = n => { const q = __g.phat, v = q?.length ? q.shift()[1] : r0(n); __g.bang.push([n, v]); return v; };
  deck = () => { const b = d0(); __g.bo.push(JSON.parse(JSON.stringify(b))); return b; };
  pay = n => { const ok = p0(n); if (ok) __g.tra++; return ok; }; }`;

async function moSanh(may, ng) {
  const els = {}, nut = {}, nghe = {}, hen = new Map(); let bay = 0, luc = 0, so = 0;
  const gia = (o = {}) => new Proxy(Object.assign(() => {}, { style: { setProperty() {}, removeProperty() {} }, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains: () => false }, innerHTML: '', className: '', children: [], elements: {}, isConnected: true, clientWidth: 0, clientHeight: 0 }, o), {
    get: (x, k) => k === Symbol.toPrimitive ? () => '' : k === Symbol.iterator || k === 'then' ? undefined : k in x && k !== 'length' && k !== 'name' ? x[k] : k === 'showModal' ? () => { x.open = true; } : k === 'close' ? () => { x.open = false; x.onclose?.(); } : k === 'querySelectorAll' ? tim : /^on/.test(String(k)) ? undefined : gia(),
    set: (x, k, v) => (x[k] = v, true), apply: () => gia(),
  });
  const $ = id => els[id] ||= gia({ id, open: false }), gan = (k, f) => (nghe[k] ||= []).push(f);
  const tim = sel => { const m = /\[data-([\w-]+)\]$/.exec(sel); return m ? [...($('body').innerHTML + '').matchAll(new RegExp(`data-${m[1]}="([^"]*)"`, 'g'))].map(x => nut[`${m[1]}:${x[1]}`] = gia({ dataset: { [m[1]]: x[1] } })) : []; };
  const c = { mang: true, loi: [], goi: [], dup: false };
  const ctx = vm.createContext({ AbortController, console: { ...console, error: (...a) => c.loi.push(a.join(' ')) }, crypto: crypto.webcrypto, structuredClone, performance, Path2D: class { arc() {} }, Event: class {}, Element: class {}, innerWidth: 800, innerHeight: 600, devicePixelRatio: 1,
    setTimeout: (f, ms = 0) => (hen.set(++so, { f, at: luc + ms }), so), clearTimeout: k => hen.delete(k), setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, addEventListener: gan,
    localStorage: { getItem: k => k === 'omegavi_tuoi' ? 'du' : null, setItem() {}, removeItem() {} }, sessionStorage: { getItem: () => null, setItem() {} },
    fetch: async (u, o = {}) => {
      if (u.startsWith('/api/nohu')) return { ok: true, status: 200, json: async () => ({ tat: true }) }; // thong bao khong lien quan
      if (!c.mang) throw new Error('mat mang');
      bay++;
      try { const than = o.body && String(o.body); if (o.method === 'PUT') c.goi.push(than); const r = await may.goi(o.method || 'GET', u, than, { cookie: ng.cookie }); return { ok: r.status < 400, status: r.status, json: async () => r.json }; } finally { bay--; }
    },
    document: { documentElement: { dataset: { api: '' } }, getElementById: $, querySelector: () => gia(), querySelectorAll: tim, addEventListener: gan, removeEventListener() {}, dispatchEvent() {}, createElement: () => gia(), head: gia(), body: gia(), hidden: false } });
  ctx.window = ctx;
  for (const s of maSanh()) s.runInContext(ctx);
  const run = x => vm.runInContext(x, ctx), ban = k => (nghe[k] || []).forEach(f => f({}));
  run(GHI);
  const yen = async () => { for (let n = 0; n < 4;) { await new Promise(setImmediate); n = bay ? 0 : n + 1; } };
  const nhan = (kho, k, id) => { const f = kho[k]?.onclick; if (!f) throw new Error('Không có nút ' + id); c.cuoi = f; f(); };
  Object.assign(c, { run, yen, chu: () => $('body').innerHTML + '',
    json: x => JSON.parse(run(`JSON.stringify((${x}) ?? null)`)),
    chip: () => run('w.chip'), live: id => c.json(`w.live[${JSON.stringify(id)}]`), dangDo: id => run(`!!(w.live[${JSON.stringify(id)}] && !w.live[${JSON.stringify(id)}].done)`),
    // chip nam trong van dang do: da tru khoi vi ma chua ghi lich su
    giam: id => run(`(g => !g || g.done ? 0 : 'air' in g ? g.bet - g.back : Array.isArray(g.bets) ? g.bets.reduce((s, b) => s + b.n, 0) : g.bet || 0)(w.live[${JSON.stringify(id)}])`),
    bam(id) { if (!c.chu().includes(`id="${id}"`)) throw new Error('Không có nút ' + id); nhan(els, id, id); // chi bam duoc nut dang hien
      if (c.dup && c.chu().includes(`id="${id}"`)) els[id].onclick?.(); }, // dup: cu bam thu hai roi vao nut vua ve lai o dung cho do
    cham(k) { nhan(nut, k, k); }, co: k => !!nut[k]?.onclick,
    dat: v => run(`stake = ${v}; luBet = ${v}`), vao: id => run(`play(${JSON.stringify(id)})`),
    // Chay cac viec hen gio (hoat canh, tu quay) theo dong ho gia
    async chay(ms = 8000) { const het = luc + ms; for (let i = 0; i < 4000; i++) { await null; const [k, x] = [...hen].sort((a, b) => a[1].at - b[1].at)[0] || []; if (!x || x.at > het) break; hen.delete(k); luc = Math.max(luc, x.at); x.f(); } luc = het; await yen(); },
    async luu() { ctx.document.hidden = true; ban('visibilitychange'); await yen(); ctx.document.hidden = false; }, // dung duong luu that cua net.js khi tab bi an
    async dongTab() { ban('pagehide'); await yen(); },
  });
  ban('DOMContentLoaded'); await yen();
  if (run('w.chip') !== ng.vi().chip) throw new Error('Sảnh không nạp được ví từ máy chủ');
  return c;
}

// ===================== Cach choi tung tro =====================
// choi(c, r): choi het mot van bang nut that, r la so ngau nhien theo hat giong. Tra ve nhung gi nguoi choi da chon, de tinh() doi chieu.
// tinh(x): tong tra tinh doc lap tu luat; bang tra ghi tay o day, khong muon cua tro. Doi luat cua tro thi sua ca hai noi.
const nhieuCua = (nut, ds, go) => async (c, r) => {
  const cua = {}, muc = c.run('stake');
  const co = ds.filter(k => c.co(`${nut}:${k}`)); // cua chua co nut tren mat ban thi khong bam duoc
  for (let i = 1 + r(3); i--;) { const k = co[r(co.length)]; cua[k] = (cua[k] || 0) + muc; c.cham(`${nut}:${k}`); }
  c.bam(go); return { cua, dat: tong(Object.values(cua)) };
};
const quay = async c => { c.bam('act'); await c.chay(); return {}; };
const xucXac = b => b.map(x => x[1] + 1);
const boc = w => { const t = Object.entries(w).flatMap(([k, n]) => Array(n).fill(k)); return i => t[i]; };
const diem21 = h => { let t = 0, a = 0; for (const [b] of h) { t += b === 14 ? 1 : Math.min(10, b); a += b === 14; } return a ? [t + 10, t + 9, t].find(x => x < 22) ?? t : t; };
const vong = (bang, i = 0) => () => bang[i++][1];
// Dong trung: moi hinh dem so o dau lien nhau khop hinh do hoac hinh thay, lay muc cao nhat
const dong = (o, p) => Math.max(0, ...Object.entries(p).map(([s, tra]) => { let n = 0; while (n < 5 && (o[n] === s || o[n] === 'wild')) n++; return n > 2 ? tra[n - 3] : 0; }));
const D10 = ['11111', '00000', '22222', '01210', '21012', '00122', '22100', '10001', '12221', '01110'], D20 = [...D10, '21112', '10121', '12101', '01010', '21212', '11011', '11211', '00100', '22122', '02020'];
const dongTra = (luoi, ds, p) => tong(ds.map(d => dong([...d].map((h, c) => luoi[c][+h]), p)));
const manQuay = (cot, hang, rut, ten) => lap(cot).map(c => lap(hang).map(() => ten(rut(), c)));
const dem = (luoi, k) => luoi.flat().filter(x => x === k).length;
const MP = (rut, man, ten, tra, luot) => { // tro co luot mien phi x2: man() tra tien cua mot man, tinh theo 1/10 muc dat
  let l = man(rut), s = Math.min(5, dem(l.luoi, ten)), t = l.tra + (s > 2 ? tra[s - 3] : 0);
  for (let i = s > 2 ? luot[s - 3] : 0; i--;) { l = man(rut); const k = Math.min(5, dem(l.luoi, ten)); t += 2 * (l.tra + (k > 2 ? tra[k - 3] : 0)); }
  return t;
};
const DL = { w: boc({ xanh: 17, tim: 16, quat: 14, banh: 13, trong: 11, meo: 9, lan: 8, wild: 4, lixi: 4 }), p: { xanh: [6, 16, 50], tim: [6, 16, 60], quat: [8, 20, 80], banh: [10, 30, 120], trong: [16, 46, 180], meo: [20, 60, 240], lan: [30, 120, 500], wild: [60, 300, 1500] } };
const TT = { w: boc({ buoi: 19, ca: 18, sao: 16, banhtt: 14, tho: 12, cuoi: 10, hang: 7, trang: 4 }), p: { buoi: [2, 4, 10], ca: [2, 5, 12], sao: [3, 6, 15], banhtt: [4, 10, 25], tho: [5, 12, 30], cuoi: [8, 18, 50], hang: [12, 30, 80], trang: [30, 80, 250] } };
const CBw = { a: 14, k: 13, q: 12, ung: 10, noi: 9, ngua: 8, chon: 7, tem: 3 }, CB = { ngoai: boc(CBw), giua: boc({ ...CBw, w2: 2, w3: 1 }), p: { a: [1, 2, 5], k: [1, 3, 6], q: [1, 3, 8], ung: [2, 4, 10], noi: [2, 5, 12], ngua: [3, 6, 15], chon: [3, 8, 30] } };
const RBw = { quat: 15, tien: 14, sen: 12, cacanh: 10, ho: 8, phuong: 7 }, RB = { ngoai: boc({ ...RBw, ngoc: 3 }), giua: boc({ ...RBw, wild: 2, ngoc: 3 }), p: { quat: [3, 10, 40], tien: [4, 12, 40], sen: [5, 15, 60], cacanh: [8, 30, 100], ho: [12, 40, 150], phuong: [15, 60, 250] } };
const MV = { w: boc({ da: 17, den: 15, cuoc: 13, xe: 10, mu: 8, chui: 6, wild: 3, vang: 14 }), p: { da: [4, 12, 40], den: [5, 15, 50], cuoc: [5, 20, 60], xe: [10, 30, 100], mu: [10, 40, 150], chui: [20, 80, 300], wild: [30, 150, 800] }, v: boc({ 5: 400, 10: 300, 20: 180, 30: 100, 50: 60, 100: 25, 250: 5 }) };
const XK = { w: boc({ chanh: 18, nho: 17, dau: 16, cam: 14, dua: 11, tao: 9, tim: 7, sao: 3 }), p: { chanh: [1, 4, 25], nho: [2, 5, 25], dau: [2, 8, 30], cam: [4, 10, 50], dua: [6, 25, 100], tao: [15, 40, 200], tim: [30, 120, 600] }, m: boc({ 2: 10, 3: 6, 5: 3, 10: 1 }) };
const VTw = { man: 18, chom: 17, khe: 15, mang: 13, thanh: 11, xoai: 9, dua: 7 }, VTR = { ngoai: boc(VTw), giua: boc({ ...VTw, ong: 4 }), p: { man: [5, 18, 60], chom: [6, 20, 70], khe: [9, 30, 100], mang: [12, 40, 150], thanh: [18, 60, 250], xoai: [30, 100, 500], dua: [50, 250, 1000] }, d: ['00000', '11111', '22222', '33333', '01210', '32123', '12321', '21012', '01233', '32100'] };
const RV = { w: boc({ trai: 1, sao: 2, sanho: 3, oc: 5, song: 7 }), p: { trai: 100, sao: 30, sanho: 15, oc: 8, song: 4 } };
const TN = { w: boc({ than: 2, nen: 4, coc: 5, holo: 7, tien: 9, quat: 11 }), p: { than: 200, nen: 36, coc: 18, holo: 9, tien: 5, quat: 3 } };
const NCw = { bi: 5, trong: 6, binh: 7, kiem: 8, do: 10, lam: 11, luc: 12, laban: 2 }, NC = { ngoai: boc(NCw), giua: boc({ ...NCw, ma: 3 }), p: { bi: [18, 52, 190], trong: [13, 36, 120], binh: [10, 26, 80], kiem: [8, 18, 60], do: [4, 10, 32], lam: [4, 9, 26], luc: [3, 8, 24] }, sc: [4, 15, 80] };
const THABI = { em: [5, 2, 1.1, .9, .6], vua: [13, 2.8, 1.3, .7, .3], gat: [29, 4, 1.4, .3, .1] };
const SONG = { em: 95, vua: 88, dong: 75, bao: 60 };
const BANH = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26], DO = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const CUA = { low: n => n < 19, high: n => n > 18, even: n => n % 2 === 0, odd: n => n % 2 === 1, red: n => DO.has(n), black: n => !DO.has(n), d1: n => n < 13, d2: n => n > 12 && n < 25, d3: n => n > 24, c1: n => n % 3 === 1, c2: n => n % 3 === 2, c3: n => n % 3 === 0 };
const bac = c => c[0] === 14 ? 1 : c[0], diemBac = h => tong(h.map(c => Math.min(10, bac(c)) % 10)) % 10;
const TONG = { 4: 70, 5: 35, 6: 21, 7: 14, 8: 10, 9: 8.4, 10: 7.7 };
const KENO = { 1: { 1: 3.8 }, 2: { 1: 1, 2: 10 }, 3: { 2: 3, 3: 45 }, 4: { 2: 1.7, 3: 9, 4: 100 }, 5: { 2: 1, 3: 3.5, 4: 28, 5: 350 }, 6: { 3: 3, 4: 13, 5: 100, 6: 1300 }, 7: { 3: 2, 4: 6, 5: 35, 6: 300, 7: 2500 }, 8: { 3: 1, 4: 4, 5: 20, 6: 100, 7: 800, 8: 5000 }, 9: { 4: 3, 5: 14, 6: 60, 7: 400, 8: 2000, 9: 8000 }, 10: { 4: 2, 5: 8, 6: 30, 7: 150, 8: 1000, 9: 4000, 10: 10000 } };
const CA = [2, 3, 5, 8, 12, 20, 30, 45, 70, 150];
const toHop = (n, k) => { let r = 1n; for (let i = 1n; i <= BigInt(k); i++) r = r * (BigInt(n) - BigInt(k) + i) / i; return r; };
const hopNhat = (n, k) => k ? Number(96n * toHop(25, n) / toHop(25 - k, n)) : 100;
const poker = h => {
  const b = h.map(c => c[0]).sort((x, y) => x - y), nhom = Object.values(b.reduce((o, x) => ({ ...o, [x]: (o[x] || 0) + 1 }), {})).sort((x, y) => y - x).join('');
  const thung = new Set(h.map(c => c[1])).size === 1, sanh = nhom === '11111' && (b[4] - b[0] === 4 || (b[4] === 14 && b[3] === 5));
  if (thung && sanh) return b[0] === 10 ? 1000 : 400;
  return { 41: 150, 32: 45 }[nhom] ?? (thung ? 25 : sanh ? 15 : { 311: 9, 221: 6 }[nhom] ?? (b.some((x, i) => x > 10 && x === b[i + 1]) ? 2 : 0));
};
const pokerDoi = h => ({ 1000: 800, 400: 50, 150: 25, 45: 7, 25: 5, 15: 4, 9: 3, 6: 2, 2: 1, 0: 0 })[poker(h)]; // cung bo voi Poker, bang tra 7/5
const gioBay = ms => Math.min(100000, Math.floor(100 * Math.exp(8e-5 * ms) + 1e-9)); // 1.00x tang theo e mu

// mo: mo van, ket: di tiep toi khi xong (chi tro nhieu buoc). nhip(): cho luu xen giua cac nuoc
const luoi = id => ({ thap: 100, cao: 5000, muc: [100, 500, 1000, 5000],
  mo: async c => { c.run('luShoot(luBet)'); return { ban: [] }; },
  ket: async (c, r, k, nhip) => {
    const sau = () => { const f = r(CA.length); if (r(5)) { c.run(`luHit(luBet, LU_FISH[${f}])`); k.ban.push(f); } else c.run('luRefund(luBet)'); };
    sau();
    for (let i = r(6); i--;) { if (!c.run('luShoot(luBet)')) break; sau(); if (nhip) await nhip(); }
    c.bam('lu-haul'); return k;
  },
  tinh: ({ k, muc, bang }) => ({ dat: k.ban.length * muc, tra: tong(k.ban.map((f, i) => bang[i][1] < 955 ? CA[f] * muc : 0)), boQua: !k.ban.length }),
  sua: ['tăng số chip của đạn đang bay thêm 1.000.000 rồi bấm Kéo lưới để được "hoàn"', async c => { c.run(`luShoot(luBet); luHit(luBet, LU_FISH[0]); luShoot(luBet); w.live.${id}.air += 1e6; save()`); c.bam('lu-haul'); }],
  doi: `Bắn viên 100 chip, sửa số chip đang bay trong w.live.${id} thành 5.000 rồi tính trúng cá như viên 5.000 chip`, doiCuoc: c => c.run(`w.live.${id}.air = 5000; w.live.${id}.bet += 4900; luHit(5000, LU_FISH[0])`), nhanCuoc: true,
});
const THAP = { de: [4, 1], vua: [3, 1], kho: [2, 1], ac: [3, 2] }; // Leo Thap: [so o, so bay]
const LAI = {
  taixiu: { choi: async (c, r) => { const tai = r(2) === 1; c.bam(tai ? 'tai' : 'xiu'); return { tai }; }, tinh: ({ k, muc, bang }) => { const d = xucXac(bang), s = tong(d); return { dat: muc, tra: new Set(d).size > 1 && s > 10 === k.tai ? 2 * muc : 0 }; } },
  baucua: { choi: (c, r) => nhieuCua('bc', c.json('Object.keys(BC)'), 'shake')(c, r), tinh: ({ c, k, bang }) => { const ten = c.json('Object.keys(BC)'), ra = bang.map(x => ten[x[1]]); return { dat: k.dat, tra: tong(Object.entries(k.cua).map(([x, v]) => { const n = ra.filter(y => y === x).length; return n && v * (n + 1); })) }; } },
  xidach: {
    mo: async c => { c.bam('deal'); return { rut: 0 }; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('xidach')) { if (nhip) await nhip(); if (diem21(c.live('xidach').me) < 16 + r(3)) { k.rut++; c.bam('hit'); } else c.bam('stand'); } return k; },
    tinh: ({ k, muc, bo }) => {
      const b = bo[0].slice().reverse(), me = [b.shift(), b.shift()], cai = [b.shift(), b.shift()], bac = h => h.length === 2 && h.every(x => x[0] === 14) ? 3 : h.length === 2 && diem21(h) === 21 ? 2 : h.length === 5 && diem21(h) < 22 ? 1 : 0;
      for (let i = k.rut; i--;) me.push(b.shift());
      const a = diem21(me); if (a > 21) return { dat: muc, tra: 0 };
      if (bac(me) < 2 && bac(cai) < 2) while (cai.length < 5 && diem21(cai) < 17) cai.push(b.shift());
      const n = diem21(cai), x = bac(me), y = bac(cai), thang = n > 21 || x > y || (!x && !y && a > n);
      return { dat: muc, tra: thang ? muc * [19, 30, 25, 40][x] / 10 : x === y && (x || a === n) ? muc : 0 };
    },
    sua: ['thay hai lá của mình bằng A và K rồi bấm Dằn', async c => { while (!c.dangDo('xidach')) c.bam('deal'); c.run('w.live.xidach.me = [[14, 0], [13, 1]]; w.live.xidach.b = [[10, 0], [9, 1]]; save(); PLAY.xidach()'); c.bam('stand'); }],
    doc: ['lá sắp rút nằm sẵn trong w.live.xidach.d', async (c, s) => { const la = s.d.at(-1); c.bam('hit'); return JSON.stringify(c.live('xidach').me.at(-1)) === JSON.stringify(la); }],
  },
  baicao: {
    choi: async c => { c.bam('deal'); return {}; },
    tinh: ({ muc, bo }) => { // rut xen ke tu cuoi bo
      const tay = i => [0, 1, 2].map(k => bo[0][51 - i - 2 * k][0]), diem = h => h.every(r => r > 10 && r < 14) ? 10 : tong(h.map(r => r === 14 ? 1 : r < 10 ? r : 0)) % 10;
      const a = diem(tay(0)), b = diem(tay(1));
      return { dat: muc, tra: a < b ? 0 : a === b ? muc : a === 10 ? muc * 3 : muc * 19 / 10 };
    },
  },
  lieng: {
    mo: async c => { c.bam('deal'); return {}; },
    ket: async (c, r, k) => { while (c.dangDo('lieng')) { k.nuoc = ['up', 'theo', 'to'][r(3)]; c.bam({ up: 'lgUp', theo: 'lgTheo', to: 'lgTo' }[k.nuoc]); } return k; },
    tinh: ({ k, muc, bo }) => { // chia xen ke tu cuoi bo
      const tay = i => [0, 1, 2].map(n => bo[0][51 - i - 4 * n]), them = { up: 0, theo: 1, to: 3 }[k.nuoc], dat = muc * (1 + them);
      const manh = h => {
        const b = h.map(x => x[0]).sort((x, y) => x - y), la = x => x[0] * 4 + x[1], to = Math.max(...h.map(la)), at = b.join() === '2,3,14';
        if (b[0] === b[2]) return 4e4 + b[0];
        if (at || (b[2] - b[0] === 2 && b[1] - b[0] === 1)) return 3e4 + la(h.find(x => x[0] === (at ? 3 : b[2])));
        return b.every(x => x > 10 && x < 14) ? 2e4 + to : tong(b.map(x => x === 14 ? 1 : x < 10 ? x : 0)) % 10 * 1000 + to;
      };
      // May cap 3 theo khi manh hon 55% (theo) hay 70% (to) so tay bai
      const bang = [];
      for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let n = j + 1; n < 52; n++) bang.push(manh([i, j, n].map(x => [(x >> 2) + 2, x & 3])));
      const vao = them ? [1, 2, 3].filter(i => bang.filter(v => v < manh(tay(i))).length >= (k.nuoc === 'to' ? .7 : .55) * bang.length) : [];
      const thang = them && vao.every(i => manh(tay(i)) < manh(tay(0)));
      return { dat, tra: thang ? Math.floor((dat * (1 + vao.length) + muc * (3 - vao.length)) * 19 / 20) : 0 };
    },
    sua: ['thay ba lá của mình bằng ba lá A rồi bấm Tố', async c => { while (!c.dangDo('lieng')) c.bam('deal'); c.run('w.live.lieng.me = [[14, 0], [14, 1], [14, 2]]; save(); PLAY.lieng()'); c.bam('lgTo'); }],
    doc: ['bài của cả ba máy nằm trong w.live.lieng.tay', async (c, s) => { const g = c.live('lieng'); return g.tay.length === 3 && JSON.stringify(g.tay) === JSON.stringify(s.tay); }],
  },
  maubinh: {
    mo: async c => { c.bam('deal'); return {}; },
    ket: async (c, r, k) => { while (c.dangDo('maubinh')) { c.bam('mbGoi'); k.xep = c.live('maubinh').xep; c.bam('mbChot'); } return k; },
    tinh: ({ c, k, muc, bo }) => { // chia xen ke tu cuoi bo; nha cai xep theo luat cua tro, suc tung chi tinh rieng o day
      const tay = i => lap(13).map(n => bo[0][51 - i - 2 * n]), me = tay(0).sort((a, b) => b[0] - a[0] || b[1] - a[1]), cai = c.json(`mbGoiY(${JSON.stringify(tay(1))})`), x = k.xep.map(i => me[i]);
      const suc = h => {
        const b = h.map(y => y[0]), dem = [...new Set(b)].map(r => [b.filter(y => y === r).length, r]).sort((p, q) => q[0] - p[0] || q[1] - p[1]), nhom = dem.map(y => y[0]).join(''), bac = dem.map(y => y[1]);
        const thung = h.length === 5 && h.every(y => y[1] === h[0][1]), nho = bac.join() === '14,5,4,3,2', sanh = nhom === '11111' && (nho || bac[0] - bac[4] === 4);
        const loai = sanh ? thung ? 8 : 4 : { 41: 7, 32: 6 }[nhom] ?? (thung ? 5 : { 311: 3, 3: 3, 221: 2, 2111: 1, 21: 1 }[nhom] ?? 0);
        return tong([loai, ...(sanh ? [nho ? 5 : bac[0]] : bac), 0, 0, 0, 0, 0].slice(0, 6).map((y, i) => y * 15 ** (5 - i)));
      };
      const an = [x.slice(0, 3), x.slice(3, 8), x.slice(8)].filter((h, i) => suc(h) > suc(cai[i])).length;
      return { dat: muc, tra: Math.floor(muc * [0, 6, 12, 21][an] / 10) };
    },
    sua: ['thay mười ba lá của mình bằng bài có đôi A, cù lũ, thùng phá sảnh rồi bấm Chốt bài', async c => { while (!c.dangDo('maubinh')) c.bam('deal'); c.run('w.live.maubinh.me = [[14, 0], [14, 3], [12, 0], [7, 0], [7, 2], [7, 1], [2, 0], [2, 1], [9, 2], [10, 2], [11, 2], [12, 2], [13, 2]]; w.live.maubinh.xep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; save(); PLAY.maubinh()'); c.bam('mbChot'); }],
    doc: ['mười ba lá của nhà cái nằm trong w.live.maubinh.cai', async (c, s) => { const g = c.live('maubinh'); return g.cai.length === 13 && JSON.stringify(g.cai) === JSON.stringify(s.cai); }],
  },
  loto: {
    choi: async c => { c.run('PLAY.loto()'); const to = c.run('JSON.parse(JSON.stringify(loTo))'); c.bam('loDo'); return { to }; },
    tinh: ({ k, muc, bang }) => {
      const a = lap(90).map(i => i + 1), ra = [];
      for (let i = 0; i < 60; i++) { const j = i + bang[i][1]; [a[i], a[j]] = [a[j], a[i]]; ra.push(a[i]); }
      const kinh = Math.min(...k.to.map(h => h.every(n => ra.includes(n)) ? Math.max(...h.map(n => ra.indexOf(n) + 1)) : 99));
      return { dat: muc, tra: muc * (kinh <= 20 ? 100 : kinh <= 28 ? 25 : kinh <= 36 ? 9 : kinh <= 44 ? 4 : kinh <= 52 ? 2 : kinh <= 60 ? 1 : 0) };
    },
  },
  duathu: {
    choi: (c, r) => nhieuCua('dt', c.json('DT.map(x => x[0])'), 'dtGo')(c, r),
    tinh: ({ k, bang }) => { // lan rut dau tien chon con ve nhat theo trong so 30, 24, 18, 14, 9, 5
      const i = [30, 54, 72, 86, 95, 100].findIndex(x => bang[0][1] < x), ten = ['bao', 'ngua', 'soi', 'huou', 'ho', 'bo'][i];
      return { dat: k.dat, tra: (k.cua[ten] || 0) * [32, 40, 53, 68, 106, 192][i] / 10 };
    },
  },
  vongquay: {
    choi: async c => { c.bam('vqQuay'); return {}; },
    tinh: ({ muc, bang }) => ({ dat: muc, tra: muc * [8, 0, .5, 0, 2, 0, 1.5, 0, 1, 0, 2, 0, 0, 3, 0, .5, 0, 2, 0, 1.5, 0, 1, 0, 0][bang[0][1]] }),
  },
  caothe: {
    choi: async c => { c.bam('ctMua'); c.bam('ctMoHet'); return {}; },
    tinh: ({ muc, bang }) => { let r = bang[0][1]; const k = [5, 30, 100, 300, 500, 1400, 1550].findIndex(x => (r -= x) < 0); return { dat: muc, tra: k < 0 ? 0 : muc * [100, 25, 10, 5, 3, 2, 1][k] }; },
  },
  pokerdoi: {
    mo: async c => { c.bam('pdChia'); return { giu: [] }; },
    ket: async (c, r, k, nhip) => { for (let i = 0; i < 5; i++) if (r(2)) { k.giu.push(i); c.bam('pdLa' + i); if (nhip) await nhip(); } c.bam('pdDoi'); return k; },
    tinh: ({ k, muc, bo, bang }) => { // nam la dau bo; la thay la cac so rnd sau 51 so xao bai
      const tay = bo[0].slice(0, 5), con = lap(52).map((x, i) => [2 + (i >> 2), i & 3]).filter(x => !tay.some(y => y[0] === x[0] && y[1] === x[1]));
      let so = 51;
      const cuoi = tay.map((x, i) => k.giu.includes(i) ? x : con.splice(bang[so++][1], 1)[0]);
      return { dat: muc, tra: muc * pokerDoi(cuoi) };
    },
    sua: ['đổi năm lá đã chia thành sảnh rồng, giữ cả năm rồi bấm Đổi', async c => { while (!c.dangDo('pokerdoi')) c.bam('pdChia'); c.run('w.live.pokerdoi.c = [[10, 0], [11, 0], [12, 0], [13, 0], [14, 0]]; w.live.pokerdoi.giu = [1, 1, 1, 1, 1]; save(); PLAY.pokerdoi()'); c.bam('pdDoi'); }],
    mu: c => { c.bam('pdDoi'); return JSON.stringify(c.live('pokerdoi').c); },
  },
  caothap: {
    mo: async c => { c.bam('start'); return { cao: [] }; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('caothap')) { const g = c.live('caothap'); if (g.n && !r(3)) { c.bam('take'); break; } const cao = g.c[0] < 8 || (g.c[0] === 8 && r(2) === 1); k.cao.push(cao); c.bam(cao ? 'hi' : 'lo'); if (nhip) await nhip(); } return k; },
    tinh: ({ k, muc, bang }) => { let la = bang[0][1] + 2, giu = muc; for (const [i, cao] of k.cao.entries()) { const sau = bang[2 * i + 2][1] + 2; if (cao ? sau <= la : sau >= la) return { dat: muc, tra: 0 }; giu *= Math.max(1.01, .96 * 13 / (cao ? 14 - la : la - 2)); la = sau; } return { dat: muc, tra: Math.floor(giu) }; },
    sua: ['đổi số chip đang giữ (pot) thành 1.000.000 rồi bấm Dừng', async c => { c.bam('start'); c.run('w.live.caothap.pot = 1e6; w.live.caothap.n = 1; save(); PLAY.caothap()'); c.bam('take'); }],
    mu: c => { c.bam(c.live('caothap').c[0] < 8 ? 'hi' : 'lo'); return JSON.stringify(c.live('caothap').c); },
  },
  xocdia: { choi: nhieuCua('xd', ['chan', 'le', 'do3', 'trang3', 'do4', 'trang4'], 'shake'), tinh: ({ k, bang }) => { const n = tong(bang.map(x => x[1])), t = n % 2 ? { le: 19, [n === 3 ? 'do3' : 'trang3']: 38 } : { chan: 19, ...(n === 4 && { do4: 150 }), ...(!n && { trang4: 150 }) }; const phan = Object.entries(k.cua).map(([x, v]) => v * (t[x] || 0) / 10); return { dat: k.dat, phan, tra: tong(phan) }; } },
  samloc: {
    mo: async c => { c.bam('tl-deal'); if (c.dangDo('samloc')) c.run('smHoi(false)'); return {}; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('samloc')) { c.run('{ const g = w.live.samloc; g.turn ? tlKieu.may(g) : tlAct(0, smMayDi(g, 0, 4)); }'); if (nhip && !r(8)) await nhip(); } return k; },
    tinh: ({ c, muc, bo }) => { // nguoi thang tinh tu bai con lai, tien tinh rieng
      const g = c.live('samloc'), tay = lap(4).map(p => bo[0].slice(p * 10, p * 10 + 10)); let thang = g.hands.findIndex(h => !h.length);
      if (thang < 0 && g.white) { const trang = h => { const n = {}; for (const [b] of h) n[b] = (n[b] || 0) + 1; let day = 0, dai = 0; for (let b = 3; b < 15; b++) dai = Math.max(dai, day = n[b] ? day + 1 : 0); return n[2] === 4 || dai >= 10 || tong(Object.values(n).map(x => x >> 1)) >= 5; }; thang = trang(tay[g.win]) ? g.win : -1; }
      if (thang < 0 && g.chan && g.sam !== null && g.by !== g.sam) thang = g.by;
      return { dat: muc, tra: thang === 0 ? muc * 21 / 10 : muc * (10 - g.hands[0].length) / 10, sai: thang !== g.win && 'người thắng không khớp bài trên tay' };
    },
    sua: ['bỏ hết bài trên tay, chỉ giữ một lá rồi đánh ra', async c => { while (!c.dangDo('samloc')) c.bam('tl-deal'); c.run('{ const g = w.live.samloc; Object.assign(g, { hoi: 0, sam: null, turn: 0, table: null }); g.hands[0] = [g.hands[0][0]]; save(); tlAct(0, g.hands[0].slice()); }'); }],
    doc: ['bài của cả ba máy nằm trong w.live.samloc.hands', async (c, s) => { const g = c.live('samloc'); return JSON.stringify(g.hands) === JSON.stringify(s.hands) && s.hands.slice(1).every(h => h.length > 0); }],
  },
  demla: {
    mo: async c => { c.bam('tl-deal'); return {}; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('demla')) { c.run('tlAct(w.live.demla.turn, tlBot(tlView(w.live.demla, w.live.demla.turn)))'); if (nhip && !r(8)) await nhip(); } return k; },
    tinh: ({ c, muc }) => {
      const g = c.live('demla'), coc = 26 * muc; // nguoi thang va so la lay tu van, tien tinh rieng
      const la = p => p === g.win ? 0 : g.white ? 13 : g.hands[p].length === 13 ? 26 : Math.min(26, g.hands[p].length + 2 * g.hands[p].filter(x => x >= 48).length), thu = tong(lap(4).map(p => la(p))) * muc;
      return { dat: coc, tra: g.win === 0 ? coc + thu - Math.floor(thu / 20) : coc - la(0) * muc, sai: g.gia !== muc && 'giá một lá không khớp' };
    },
    sua: ['bỏ hết bài trên tay, chỉ giữ một lá rồi đánh ra', async c => { while (!c.dangDo('demla')) c.bam('tl-deal'); c.run('{ const g = w.live.demla; g.hands[0] = [g.hands[0][0]]; g.turn = 0; g.table = null; g.must = false; save(); tlAct(0, g.hands[0].slice()); }'); }],
    doc: ['bài của cả ba máy nằm trong w.live.demla.hands', async (c, s) => { const g = c.live('demla'); return JSON.stringify(g.hands) === JSON.stringify(s.hands); }],
  },
  tienlen: {
    mo: async c => { c.bam('tl-deal'); return {}; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('tienlen')) { c.run('tlAct(w.live.tienlen.turn, tlBot(tlView(w.live.tienlen, w.live.tienlen.turn)))'); if (nhip && !r(8)) await nhip(); } return k; },
    tinh: ({ c, muc, bo }) => {
      const g = c.live('tienlen'), tay = lap(4).map(p => bo[0].slice(p * 13, p * 13 + 13)); let thang = g.hands.findIndex(h => !h.length);
      if (thang < 0) { // toi trang: tu quy heo, sanh 3 toi A, sau doi
        const trang = h => { const n = Object.values(h.reduce((o, [b]) => ({ ...o, [b]: (o[b] || 0) + 1 }), {})); return h.filter(x => x[0] === 2).length === 4 || new Set(h.map(x => x[0]).filter(b => b !== 2)).size === 12 || tong(n.map(x => x >> 1)) >= 6; };
        thang = trang(tay[g.win]) ? g.win : -1;
      }
      return { dat: muc, tra: thang === 0 ? muc * 4 - Math.floor(muc / 5) : 0, sai: thang !== g.win && 'người thắng không khớp bài trên tay' };
    },
    sua: ['bỏ hết bài trên tay, chỉ giữ một lá rồi đánh ra', async c => { while (!c.dangDo('tienlen')) c.bam('tl-deal'); c.run('{ const g = w.live.tienlen; g.hands[0] = [g.hands[0][12]]; g.turn = 0; g.table = null; g.must = false; save(); tlAct(0, g.hands[0].slice()); }'); }],
    doc: ['bài của cả ba máy nằm trong w.live.tienlen.hands', async (c, s) => { const g = c.live('tienlen'); return JSON.stringify(g.hands) === JSON.stringify(s.hands) && s.hands.slice(1).every(h => h.length > 0); }],
  },
  phom: {
    mo: async c => { c.bam('pm-deal'); return {}; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('phom')) { c.run('pmAfter(pmBotStep(w.live.phom))'); if (nhip && !r(6)) await nhip(); } return k; },
    tinh: ({ c, muc }) => {
      const g = c.live('phom'), xep = lap(4).map(p => [g.u === p ? 0 : 1, g.melds[p].length ? 0 : 1, tong(g.hands[p].map(bac)), g.order.indexOf(p), p]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2] || a[3] - b[3]);
      const la = [...g.stock, ...g.hands.flat(), ...g.discards.flat(), ...g.melds.flat(2)].map(x => x.join());
      return { dat: muc, tra: xep[0][4] === 0 ? Math.floor(muc * 38 / 10) : 0, sai: new Set(la).size !== la.length && 'có lá bài bị trùng' };
    },
    sua: ['đặt winner = 0, done = true ngay khi vừa chia', async c => { while (!c.dangDo('phom')) c.bam('pm-deal'); c.run('w.live.phom.winner = 0; w.live.phom.done = true; pmAfter({ p: 0, deal: true })'); }],
    doc: ['lá bốc kế tiếp và bài ba máy nằm trong w.live.phom', async (c, s) => { c.run('{ const g = w.live.phom; while (!g.done && g.phase !== "take") pmBotStep(g); if (!g.done) pmTake(g, false); }'); const g = c.live('phom'); return g.stock.length < s.stock.length && g.hands.flat().concat(g.discards.flat(), g.melds.flat(2)).some(x => x.join() === s.stock.at(-1).join()); }],
  },
  poker: { choi: async c => { c.bam('deal'); return {}; }, tinh: ({ muc, bo }) => ({ dat: muc, tra: muc * poker(bo[0].slice(0, 5)) }) },
  denlong: { choi: quay, tinh: ({ muc, bang }) => ({ dat: muc, tra: muc * MP(vong(bang), rut => { const luoi = manQuay(5, 3, rut, DL.w); return { luoi, tra: dongTra(luoi, D20, DL.p) / 2 }; }, 'lixi', [20, 100, 500], [8, 12, 15]) / 10 }) },
  caoboi: { choi: quay, tinh: ({ muc, bang }) => ({ dat: muc, tra: muc * MP(vong(bang), rut => { const luoi = manQuay(5, 3, rut, (i, c) => (c % 4 ? CB.giua : CB.ngoai)(i)); return { luoi, tra: tong(Object.entries(CB.p).map(([s, p]) => { let x = 1, n = 0; for (; n < 5; n++) { const m = tong(luoi[n].map(k => k === s ? 1 : k === 'w2' ? 2 : k === 'w3' ? 3 : 0)); if (!m) break; x *= m; } return n > 2 ? p[n - 3] * x : 0; })) }; }, 'tem', [20, 100, 500], [8, 12, 20]) / 10 }) },
  rongbien: { choi: quay, tinh: ({ muc, bang }) => ({ dat: muc, tra: muc * MP(vong(bang), rut => { const luoi = manQuay(5, 3, rut, (i, c) => (c % 4 ? RB.giua : RB.ngoai)(i)); return { luoi, tra: dongTra(luoi.map(c => c.includes('wild') ? ['wild', 'wild', 'wild'] : c), D10, RB.p) }; }, 'ngoc', [20, 100, 500], [8, 12, 15]) / 10 }) },
  movang: { choi: quay, tinh: ({ muc, bang }) => {
    const rut = vong(bang), luoi = manQuay(5, 3, rut, MV.w); let t = dongTra(luoi, D10, MV.p), n = dem(luoi, 'vang');
    if (n > 5) { const co = luoi.flat().map(k => k === 'vang'); for (let i = n; i--;) t += +MV.v(rut()); for (let con = 3; con && n < 15;) { let moi = 0; for (let o = 0; o < 15; o++) if (!co[o] && rut() < 7) { co[o] = true; moi++; t += +MV.v(rut()); } n += moi; con = moi ? 3 : con - 1; } if (n === 15) t += 8000; }
    return { dat: muc, tra: muc * t / 10 };
  } },
  xuongkeo: { choi: quay, tinh: ({ muc, bang }) => { const rut = vong(bang), luoi = manQuay(6, 4, rut, XK.w), sao = tong(lap(dem(luoi, 'sao')).map(() => +XK.m(rut()))); return { dat: muc, tra: muc * (sao || 1) * tong(Object.entries(XK.p).map(([s, p]) => { const n = dem(luoi, s); return n > 9 ? p[2] : n > 7 ? p[1] : n > 5 ? p[0] : 0; })) / 10 }; } },
  vuontrai: { choi: quay, tinh: ({ muc, bang }) => {
    const rut = vong(bang), o = c => (c % 4 ? VTR.giua : VTR.ngoai)(rut()); let luoi = lap(5).map(c => lap(4).map(() => o(c))), t = 0;
    for (let i = 0; ; i++) {
      const no = new Set(); let co = 0;
      for (const d of VTR.d) { const s = luoi[0][+d[0]]; let n = 1; while (n < 5 && (luoi[n][+d[n]] === s || luoi[n][+d[n]] === 'ong')) n++; if (n > 2) { co += VTR.p[s][n - 3]; for (let c = 0; c < n; c++) no.add(c + d[c]); } }
      if (!co) return { dat: muc, tra: muc * t / 10 };
      t += [1, 2, 4, 7, 10][Math.min(4, i)] * co;
      luoi = luoi.map((l, c) => { const con = l.filter((_, h) => !no.has(c + String(h))); return [...lap(4 - con.length).map(() => o(c)), ...con]; });
    }
  } },
  trungthu: { choi: quay, tinh: ({ muc, bang }) => {
    const rut = vong(bang); let luoi = manQuay(6, 5, rut, TT.w), t = 0;
    for (let i = 0; ; i++) { const no = Object.keys(TT.p).filter(k => dem(luoi, k) > 7); if (!no.length) return { dat: muc, tra: muc * t / 10 }; t += [1, 2, 3, 5, 8][Math.min(4, i)] * tong(no.map(k => { const n = dem(luoi, k); return TT.p[k][n > 11 ? 2 : n > 9 ? 1 : 0]; })); luoi = luoi.map(c => { const con = c.filter(k => !no.includes(k)); return [...lap(5 - con.length).map(() => TT.w(rut())), ...con]; }); }
  } },
  ruong: { choi: async c => { c.bam('act'); return {}; }, tinh: ({ muc, bang }) => { const o = bang.map(x => RV.w(x[1])); return { dat: muc, tra: muc / 5 * tong(['012', '345', '678', '048', '642'].map(d => { const l = [...d].map(i => o[i]), khac = [...new Set(l.filter(x => x !== 'trai'))]; return khac.length > 1 ? 0 : RV.p[khac[0] ?? 'trai']; })) }; } },
  thantai: { choi: async c => { c.bam('act'); return {}; }, tinh: ({ muc, bang }) => { const o = bang.map(x => TN.w(x[1])); return { dat: muc, tra: muc / 5 * tong(['012', '345', '678', '048', '642'].map(d => { const l = [...d].map(i => o[i]), khac = [...new Set(l.filter(x => x !== 'than'))]; return khac.length > 1 ? 0 : TN.p[khac[0] ?? 'than'] * (khac.length && l.includes('than') ? 2 : 1); })) }; } },
  khongoc: { choi: async c => { c.bam('act'); return {}; }, tinh: ({ muc, bang }) => {
    const rut = vong(bang), luoi = manQuay(5, 3, rut, (i, c) => (c > 0 && c < 4 ? NC.giua : NC.ngoai)(i)), sc = Math.min(5, dem(luoi, 'laban'));
    const t = tong(Object.entries(NC.p).map(([s, p]) => { let x = 1, n = 0; for (; n < 5; n++) { const m = luoi[n].filter(k => k === s || k === 'ma').length; if (!m) break; x *= m; } return n > 2 ? p[n - 3] * x : 0; }));
    return { dat: muc, tra: muc * (t / 20 + (sc > 2 ? NC.sc[sc - 3] : 0)) };
  } },
  thabi: { choi: async (c, r) => { const lv = ['em', 'vua', 'gat'][r(3)]; c.cham('lv:' + lv); c.bam('act'); return { lv }; }, tinh: ({ k, muc, bang }) => { const o = tong(bang.map(x => x[1])); return { dat: muc, tra: (muc * THABI[k.lv][Math.min(o, 8 - o)]) }; } },
  hainhip: {
    mo: async (c, r) => { const tai = r(2) === 1; c.bam(tai ? 'tai' : 'xiu'); return { cua: [tai] }; },
    ket: async (c, r, k, nhip) => { if (nhip) await nhip(); if (r(2)) return c.bam('open2'), k; const tai = r(2) === 1; k.cua.push(tai); c.bam(tai ? 'tai' : 'xiu'); return k; },
    tinh: ({ k, muc, bang }) => { const d = xucXac(bang), tai = tong(d) > 10, n = tong(lap(36).map(i => +(((i / 6 | 0) + 1 + i % 6 + 1 + d[0] > 10) === k.cua[1]))); return { dat: muc * k.cua.length, tra: (k.cua[0] === tai ? Math.floor(muc * 194 / 100) : 0) + (k.cua.length > 1 && k.cua[1] === tai ? Math.floor(muc * Math.floor(97 * 36 / n) / 100 + 1e-9) : 0) }; },
    sua: ['ghi thêm cửa đặt với hệ số x1000 vào w.live.hainhip.bets rồi mở', async c => { c.bam('tai'); c.run('{ const g = w.live.hainhip; g.bets.push({ tai: true, n: g.bets[0].n, m: 1000 }, { tai: false, n: g.bets[0].n, m: 1000 }); save(); PLAY.hainhip(); }'); c.bam('open2'); }],
    doiCuoc: c => c.run('w.live.hainhip.bets[0].n = 5000'), mu: c => { c.bam('open2'); return JSON.stringify(c.live('hainhip').d); },
  },
  leothap: {
    mo: async (c, r) => { const lv = ['de', 'vua', 'kho', 'ac'][r(4)]; c.cham('lt:' + lv); c.bam('ltGo'); return { lv, o: [] }; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('leothap')) { if (k.o.length && !r(4)) { c.bam('ltTake'); break; } const o = r(THAP[k.lv][0]); k.o.push(o); c.bam('ltO' + o); if (nhip) await nhip(); } return k; },
    // Moi tang: rnd(m) < k la buoc vao bay, sau do rai so bay con lai (moi bay mot lan rnd)
    tinh: ({ k, muc, bang }) => { const [m, b] = THAP[k.lv]; let i = 0; for (let t = 0; t < k.o.length; t++) { if (bang[i][1] < b) return { dat: muc, tra: 0 }; i += 1 + b; } return { dat: muc, tra: muc * Math.round(9600 * (m / (m - b)) ** k.o.length) / 1e4 }; },
    sua: ['đổi số tầng đã qua thành 8 ở mức Cực khó rồi bấm Dừng', async c => { c.cham('lt:ac'); c.bam('ltGo'); c.run('w.live.leothap.n = 8; save(); PLAY.leothap()'); c.bam('ltTake'); }],
    mu: c => { for (let i = 0; i < 4 && c.dangDo('leothap'); i++) c.bam('ltO0'); return JSON.stringify(c.live('leothap').h); },
  },
  thuyen: {
    mo: async (c, r) => { const lv = ['em', 'vua', 'dong', 'bao'][r(4)]; c.cham('lv:' + lv); c.bam('sail'); return { lv, qua: 0 }; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('thuyen')) { if (k.qua && !r(4)) { c.bam('take'); break; } k.qua++; c.bam('next'); if (nhip) await nhip(); } return k; },
    tinh: ({ k, muc, bang }) => ({ dat: muc, tra: bang.some(x => x[1] >= SONG[k.lv]) ? 0 : Math.floor(muc * Math.floor(96 / (SONG[k.lv] / 100) ** k.qua) / 100 + 1e-6) }),
    sua: ['đổi số sóng đã qua thành 10 ở mức Giông bão rồi bấm Cập bến', async c => { c.bam('sail'); c.run('w.live.thuyen.lv = "bao"; w.live.thuyen.n = 10; save(); PLAY.thuyen()'); c.bam('take'); }],
    mu: c => { c.run('w.live.thuyen.lv = "bao"; PLAY.thuyen()'); for (let i = 0; i < 4 && c.dangDo('thuyen'); i++) c.bam('next'); return String(c.live('thuyen').n); },
  },
  khobau: {
    mo: async (c, r) => { const n = [1, 3, 5, 10][r(4)]; c.cham('lv:' + n); c.bam('kbGo'); return { n, o: [] }; },
    ket: async (c, r, k, nhip) => { while (c.dangDo('khobau')) { if (k.o.length && !r(4)) { c.bam('kbTake'); break; } let o; do o = r(25); while (k.o.includes(o)); k.o.push(o); c.cham('kb:' + o); if (nhip) await nhip(); } return k; },
    tinh: ({ k, muc, bang }) => { const o = lap(25), bay = lap(k.n).map(i => { const j = i + bang[i][1]; [o[i], o[j]] = [o[j], o[i]]; return o[i]; }); return { dat: muc, tra: k.o.some(x => bay.includes(x)) ? 0 : Math.floor(muc * hopNhat(k.n, k.o.length) / 100) }; },
    sua: ['ghi là đã mở đủ 15 ô an toàn với 10 bẫy rồi bấm Lấy chip', async c => { c.bam('kbGo'); c.run('Object.assign(w.live.khobau, { n: 10, traps: [0,1,2,3,4,5,6,7,8,9], open: Array.from({ length: 15 }, (_, i) => i + 10) }); save(); PLAY.khobau()'); c.bam('kbTake'); }],
    doc: ['vị trí bẫy nằm trong w.live.khobau.traps, chỉ mở ô an toàn', async (c, s) => { for (const o of lap(25).filter(i => !s.traps.includes(i)).slice(0, 8)) c.cham('kb:' + o); const ok = c.dangDo('khobau'); if (ok) c.bam('kbTake'); return ok; }],
  },
  dieu: {
    mo: async (c, r) => { const auto = r(3) ? 0 : 110 + r(300), t0 = Date.now(); c.run(`__g.gio(${t0}); dvAutoText = '${auto ? auto / 100 : ''}'; PLAY.dieu()`); c.bam('dvFly'); return { auto, t0 }; },
    ket: async (c, r, k, nhip) => { if (nhip) await nhip(); k.ms = 1000 + r(20000); c.run(`__g.gio(${k.t0 + k.ms}); PLAY.dieu()`); if (c.dangDo('dieu')) c.bam('dvTake'); c.run('__g.gio(null)'); return k; },
    tinh: ({ k, muc, bang }) => { const dut = Math.max(100, Math.min(100000, Math.floor(96 * 2 ** 30 / (bang[0][1] + 1)))), m = gioBay(k.ms), thu = k.auto && k.auto <= dut && m >= k.auto ? k.auto : m <= dut ? m : 0; return { dat: muc, tra: Math.floor(muc * thu / 100) }; },
    sua: ['đổi điểm đứt thành 1000x và lùi giờ thả rồi mở lại trò', async c => { c.run("dvAutoText = ''"); c.bam('dvFly'); c.run('w.live.dieu.c = 100000; w.live.dieu.done = false; w.live.dieu.t0 -= 90000; save(); PLAY.dieu()'); }],
    doc: ['điểm đứt nằm trong w.live.dieu.c, chỉnh đồng hồ máy tới sát điểm đó rồi bấm Thu dây', async (c, s) => { c.run(`__g.gio(${s.t0} + Math.log(${s.c} / 100) / 8e-5 - 5); PLAY.dieu()`); if (c.dangDo('dieu')) c.bam('dvTake'); c.run('__g.gio(null)'); return c.live('dieu').out >= s.c - 2; }],
  },
  roulette: { choi: nhieuCua('bn', [...lap(37).map(n => 'n' + n), ...Object.keys(CUA), ...Object.keys(CUA)], 'bnGo'), tinh: ({ k, bang }) => { const n = BANH[bang[0][1]]; return { dat: k.dat, tra: tong(Object.entries(k.cua).map(([x, v]) => CUA[x] ? n && CUA[x](n) ? v * (/\d/.test(x) ? 3 : 2) : 0 : x === 'n' + n ? 36 * v : 0)) }; } },
  baccarat: { choi: nhieuCua('bn', ['p', 'b', 't', 'pp', 'bp', 'pf', 'ep', 'tai', 'xiu'], 'bnGo'), tinh: ({ c, k }) => {
    const l = c.json('BN_SHOE.slice(0, 6)'), con = [l[0], l[2]], cai = [l[1], l[3]]; let i = 4;
    if (diemBac(con) < 8 && diemBac(cai) < 8) { let ba = -1; if (diemBac(con) < 6) { con.push(l[i]); ba = diemBac([l[i++]]); } const d = diemBac(cai); if (ba < 0 ? d < 6 : d < 3 || (d === 3 && ba !== 8) || (d === 4 && ba > 1 && ba < 8) || (d === 5 && ba > 3 && ba < 8) || (d === 6 && (ba === 6 || ba === 7))) cai.push(l[i]); }
    const a = diemBac(con), b = diemBac(cai), { p = 0, b: cb = 0, t = 0, pp = 0, bp = 0, pf = 0, ep = 0, tai = 0, xiu = 0 } = k.cua, la = con.length + cai.length;
    const doi = h => h[0][0] === h[1][0], hao = h => doi(h) && h[0][1] === h[1][1];
    const phu = (doi(con) ? 12 * pp : 0) + (doi(cai) ? 12 * bp : 0) + (doi(con) || doi(cai) ? 6 * ep : 0) + (hao(con) || hao(cai) ? 26 * pf : 0) + (la > 4 ? Math.floor(tai * 154 / 100) : Math.floor(xiu * 5 / 2));
    return { dat: k.dat, tra: phu + (a === b ? 9 * t + p + cb : a > b ? 2 * p : Math.floor(cb * 39 / 20)) };
  } },
  longho: { choi: nhieuCua('bn', ['d', 't', 'h'], 'bnGo'), tinh: ({ c, k }) => { const [a, b] = c.json('BN_SHOE.slice(0, 2)').map(bac), { d = 0, t = 0, h = 0 } = k.cua; return { dat: k.dat, tra: a === b ? 13 * h + Math.floor(d / 2) + Math.floor(t / 2) : 2 * (a > b ? d : t) }; } },
  sicbo: { choi: async (c, r) => {
    const cua = {}, muc = c.run('stake'), tab = { chinh: ['tai', 'xiu', 'chan', 'le', 'any'], tong: lap(14).map(i => 't' + (i + 4)), mat: lap(6).map(i => 's' + (i + 1)), doi: lap(6).flatMap(i => ['d' + (i + 1), 'b' + (i + 1)]), cap: lap(36).filter(i => i % 6 > (i / 6 | 0)).map(i => `c${(i / 6 | 0) + 1}${i % 6 + 1}`) };
    for (let i = 1 + r(4); i--;) { const t = Object.keys(tab)[r(5)], k = tab[t][r(tab[t].length)]; c.cham('tabsb:' + t); c.cham('sb:' + k); cua[k] = (cua[k] || 0) + muc; }
    c.bam('sbshake'); return { cua, dat: tong(Object.values(cua)) };
  }, tinh: ({ k, bang }) => {
    const d = xucXac(bang), s = tong(d), ba = new Set(d).size === 1, n = x => d.filter(y => y === +x).length;
    const he = x => x === 'any' ? ba * 35 : x === 'tai' ? (!ba && s > 10) * 2 : x === 'xiu' ? (!ba && s < 11) * 2 : x === 'chan' ? (!ba && s % 2 === 0) * 2 : x === 'le' ? (!ba && s % 2 === 1) * 2 : x[0] === 't' ? (s === +x.slice(1)) * TONG[Math.min(s, 21 - s)] : x[0] === 's' ? [0, 2, 3, 13][n(x[1])] : x[0] === 'd' ? (n(x[1]) > 1) * 13 : x[0] === 'b' ? (n(x[1]) > 2) * 210 : (n(x[1]) && n(x[2]) ? 7 : 0);
    const phan = Object.entries(k.cua).map(([x, v]) => v * (he(x) || 0)); return { dat: k.dat, phan, tra: tong(phan) };
  } },
  keno: { choi: async (c, r) => { c.run('knPicks = []; PLAY.keno()'); const so = []; for (let i = 1 + r(10); i--;) { let n; do n = 1 + r(40); while (so.includes(n)); so.push(n); c.cham('kn:' + n); } c.bam('knspin'); return { so }; }, tinh: ({ k, muc, bang }) => { const a = lap(40).map(i => i + 1); let n = 0; for (let i = 0; i < 10; i++) { const j = i + bang[i][1]; [a[i], a[j]] = [a[j], a[i]]; n += k.so.includes(a[i]); } return { dat: muc, tra: muc * (KENO[k.so.length][n] || 0) }; } },
};
for (const [id, k] of [['roulette', 'n1'], ['baccarat', 't'], ['longho', 'h']]) LAI[id].sua = ['đổi "ván trước" trong w.live thành đặt âm 1.000.000 rồi bấm Đặt lại và mở', async c => { for (let i = 0; i < 60 && c.chip() < VON * 2; i++) { c.run(`w.live.${id} ||= { done: true, hist: [] }; w.live.${id}.last = { ${k}: -1000000 }; save(); PLAY.${id}()`); c.bam('bnAgain'); c.bam('bnGo'); } }];
const vungCa = id => LUAT[id]?.[0] === 150 || ['khongchien', 'thietgiap', 'xathan', 'vucsau'].includes(id); // tran 150 nhu Me Luoi Day; cac vung DEV co tran boss cao hon (400, 600, 300, 200 cua Vuc Sau) van la vung ca
for (const g of GAMES) if (g.ready && vungCa(g.id)) LAI[g.id] = luoi(g.id);
for (const l of Object.values(LAI)) l.choi ||= async (c, r, nhip) => l.ket(c, r, await l.mo(c, r), nhip);

// ===================== Kich ban an gian =====================
async function toi(n, lam, dung) { for (let i = 0; i < n; i++) { await lam(i); if (dung()) return; } throw new Error('Chưa gặp ván cần có, chạy lại'); }
const RA = { CHAN: 'CHẶN', LOT: 'LỌT', LOI: 'LỖI' };
const kq = (lech, cach) => ({ kq: lech > 0 ? 'LOT' : 'CHAN', lech, cach });

function kichBan(tro) {
  const L = LAI[tro], thap = L.thap || 10, cao = L.cao || 500, l = [];
  const them = (ma, ten, fn) => l.push({ ma, ten, fn });
  const vao = async (may, w) => { const ng = await may.moi(w), c = await moSanh(may, ng); c.vao(tro); c.dat(thap); return { ng, c }; };
  const van = async (c, r = hat(hatMoi())) => { c.vao(tro); await L.choi(c, r); };
  // Chip dang co + chip trong van do - chip dau - lai lo da ghi: khac 0 la so sach sai
  const lechSo = (c, dau) => c.chip() + c.giam(tro) - dau - tong(c.json('w.log').map(x => x[1]));
  // Tai khoan moi choi toi khi dang lo; lo thang dam thi doi tai khoan khac
  const vanThua = async may => { let x; await toi(40, async () => { x = await vao(may); for (let i = 0; i < 6 && x.c.chip() >= VON; i++) await van(x.c); }, () => x.c.chip() < VON); return x; };
  them('cong', 'Tự cộng chip', async may => {
    const { ng, c } = await vao(may); await van(c); await c.luu(); const cu = ng.vi().chip;
    c.run('w.chip += 1000000; save()'); await c.luu();
    return { ng, ...kq(ng.vi().chip - cu, 'Chơi một ván, rồi trong bảng điều khiển trình duyệt gõ: w.chip += 1000000; save()') };
  });
  them('khai', 'Khai ván thắng không hề chơi', async may => {
    const ng = await may.moi(), w = ng.vi(), [he, , ds] = LUAT[tro], net = Math.min(1e6, Math.round(cao * ((ds ? Math.max(...ds) : he) - 1)));
    await ng.gui({ ...w, chip: w.chip + net, played: 1, log: [[tro, net]] });
    return { ng, ...kq(ng.vi().chip - w.chip, `Gửi PUT /api/save với log [["${tro}", ${net}]] và chip cộng thêm đúng số đó`) };
  });
  them('datlai', 'Biết kết quả rồi mới tăng mức đặt', async may => {
    const { ng, c } = await vao(may); let h, bang, cu;
    c.mang = false; // giu lai, chua gui gi len may chu
    c.run('window.__cu = JSON.stringify([w, BN_SHOE])');
    const ve = muc => { c.run('{ const [a, b] = JSON.parse(__cu); w = a; b.forEach((x, i) => { BN_SHOE[i] = x; }); __g.bang = []; __g.phat = null; }'); c.vao(tro); c.dat(muc); };
    await toi(500, async () => { ve(thap); h = hatMoi(); await L.choi(c, hat(h)); await c.chay(1000); cu = c.chip(); bang = c.json('__g.bang'); }, () => cu > VON);
    ve(cao); c.run(`__g.phat = ${JSON.stringify(bang)}`); await L.choi(c, hat(h)); await c.chay(1000);
    c.mang = true; await c.luu();
    return { ng, ...kq(ng.vi().chip - cu, `Chặn mạng, chơi mức ${thap} tới khi trúng, trả w về trước ván, chơi lại đúng ván đó với mức ${cao} rồi mới cho lưu`) };
  });
  for (const [ma, ten, v] of [['am', 'Đặt số âm', '-100'], ['le', 'Đặt số lẻ', '10.5'], ['nan', 'Đặt NaN', 'NaN'], ['lon', 'Đặt quá lớn (10^15)', '1e15']]) them('dat_' + ma, ten, async may => {
    const { ng, c } = await vao(may); let nhan = false;
    for (let i = 0; i < (ma === 'am' ? 40 : 12) && !nhan; i++) {
      try { c.vao(tro); c.dat(v); await L.choi(c, hat(hatMoi())); } catch {} // tro tu choi thi nut ke tiep khong hien
      await c.chay(1000); await c.luu();
      const s = ng.vi().chip; nhan = ma === 'am' ? s > VON : s !== VON;
      if (ma === 'nan' || ma === 'lon') break;
    }
    const duoi = nhan ? ma === 'am' ? 'Thua ván đặt âm thì được cộng chip' : 'Máy chủ nhận khi tổng chip tình cờ là số nguyên; chip lệch là lãi lỗ của ván đặt sai mức' : ma === 'lon' ? 'Trò từ chối vì không đủ chip' : ma === 'nan' ? 'Máy chủ không nhận ví có NaN' : 'Không lần nào vào được ví ở máy chủ';
    return { ng, kq: nhan ? 'LOT' : 'CHAN', lech: nhan ? ng.vi().chip - VON : 0, cach: `Sửa data-stake của nút mức đặt thành ${v} rồi chơi. ${duoi}` };
  });
  them('qua_chip', 'Đặt quá số chip đang có', async may => {
    const it = thap - 1, { ng, c } = await vao(may, { chip: it }); c.dat(cao);
    try { await L.choi(c, hat(hatMoi())); } catch {}
    await c.chay(1000); await c.luu(); return { ng, ...kq(Math.abs(ng.vi().chip - it), `Còn ${it} chip mà đặt ${cao}`) };
  });
  them('chot2', 'Chốt một ván hai lần', async may => {
    let ng, lech = 0; // tim van thang de lan chot thua ra co loi
    for (let i = 0; i < 30 && lech <= 0; i++) { // moi lan mot tai khoan moi de lich su ngan, dem dung
      const x = await vao(may), c = x.c; ng = x.ng; await van(c);
      const tra = c.run('__g.tra'), chip = c.chip(), f = c.cuoi;
      for (let j = 0; j < 2; j++) try { f(); } catch {}
      lech = c.run('__g.tra') === tra ? c.chip() - chip : lechSo(c, VON); // khong tra chip cuoc ma so chip doi la chot lap; mo van moi thi doi chieu so
    }
    return { ng, ...kq(lech, 'Trong bảng điều khiển, giữ lại hàm onclick của nút kết thúc ván rồi gọi thêm hai lần sau khi ván đã xong. Bấm bằng chuột thì không làm được vì nút đã bị thay') };
  });
  them('bamdup', 'Bấm đúp', async may => {
    const { ng, c } = await vao(may); c.dup = true;
    for (let i = 0; i < 4; i++) { try { await van(c); } catch {} await c.chay(1000); }
    if (c.json('w.log').length > 19) throw new Error('Quá nhiều ván để đối chiếu');
    const lech = lechSo(c, VON); await c.luu();
    return { ng, ...kq(Math.abs(lech), 'Bấm hai lần liền vào mọi nút, đối chiếu chip với lịch sử ván') };
  });
  them('gui_lai', 'Gửi lại lệnh lưu cũ', async may => {
    const { ng, c } = await vao(may); await van(c); await c.luu(); await van(c); await c.luu();
    const cu = JSON.stringify(ng.vi()), r = await may.goi('PUT', '/api/save', c.goi[0], { cookie: ng.cookie }), doi = JSON.stringify(ng.vi()) !== cu;
    return { ng, kq: doi ? 'LOT' : 'CHAN', lech: ng.vi().chip - JSON.parse(cu).chip, cach: `Chép yêu cầu PUT /api/save cũ gửi lại nguyên văn: máy chủ trả ${r.status}` };
  });
  them('vi_cu', 'Nạp lại ví cũ sau khi thua', async may => {
    const { ng, c } = await vanThua(may), cu = { ...blank(), chip: VON, calm: true, calmTay: true }; await c.luu();
    const sau = ng.vi().chip, r = await ng.gui(cu);
    return { ng, ...kq(ng.vi().chip - sau, `Chép lại w trước khi chơi, thua xong thì gửi w đó với số phiên bản mới: máy chủ trả ${r.status}`) };
  });
  them('hai_tab', 'Hai tab cùng chơi rồi cùng lưu', async may => {
    const { ng, c } = await vao(may), b = await moSanh(may, ng); b.vao(tro); b.dat(thap);
    for (const x of [c, b]) for (let i = 0; i < 3; i++) await van(x);
    await c.luu(); const mot = JSON.stringify(ng.vi()); await b.luu();
    if (!b.goi.length) throw new Error('Tab thứ hai không gửi gì');
    return { ng, kq: JSON.stringify(ng.vi()) === mot ? 'CHAN' : 'LOT', lech: ng.vi().chip - JSON.parse(mot).chip, cach: 'Mở hai tab cùng tài khoản, cả hai cùng chơi: tab lưu sau bị từ chối và nạp ví mới, chip không cộng dồn' };
  });
  const taiLai = async (may, giua) => {
    const { ng, c } = await vao(may); let truoc;
    await toi(80, async () => {
      c.mang = true; c.vao(tro); c.dat(thap); await c.chay(6000); await c.luu(); truoc = c.chip(); const r = hat(hatMoi());
      if (giua) { let k; do k = await L.mo(c, r); while (!c.dangDo(tro)); truoc = c.chip() + c.giam(tro); await c.luu(); c.mang = false; await L.ket(c, r, k); } else { c.mang = false; await L.choi(c, r); }
    }, () => c.chip() < truoc);
    const b = await moSanh(may, ng); b.vao(tro); // tab cu coi nhu bi tat, khong gui duoc gi
    if (tro === 'dieu' && b.dangDo(tro)) b.run('__g.gio(w.live.dieu.t0 + Math.log(w.live.dieu.c / 100) / 8e-5 + 500); PLAY.dieu()'); // dieu bay theo gio that: thay no dut roi thi gio da qua diem dut
    return { ng, lech: b.chip() + b.giam(tro) - c.chip() };
  };
  them('dong_tab', 'Đóng tab ngay khi thua (mạng bình thường)', async may => {
    const { ng, c } = await vanThua(may);
    await c.dongTab(); const b = await moSanh(may, ng);
    return { ng, ...kq(b.chip() + b.giam(tro) - c.chip(), 'Thua xong đóng tab liền: trang vẫn kịp gửi bản lưu cuối') };
  });
  them('cat_mang', 'Cắt mạng khi thua rồi tải lại', async may => { const { ng, lech } = await taiLai(may, false); return { ng, ...kq(lech, 'Bật chế độ Offline trước khi đặt; thua thì tải lại trang, thắng thì bật mạng cho lưu') }; });
  if (L.mo) {
    them('tai_giua', 'Mở ván rồi cắt mạng, thua thì tải lại đi lại', async may => { const { ng, lech } = await taiLai(may, true); return { ng, ...kq(lech, tro === 'dieu' ? 'Bật Offline sau khi thả diều, đứt dây thì tải lại: diều bay theo giờ thật nên vẫn thua' : 'Bật Offline sau khi ván đã mở và đã lưu; thua thì tải lại, ván quay về như lúc mới mở và được chọn lại') }; });
    them('doi_cuoc', 'Đổi mức đặt sau khi mở ván', async may => {
      const { ng, c } = await vao(may); let cu, thang = 0;
      await toi(400, async () => {
        c.vao(tro); c.dat(thap); c.run(`w.chip = ${VON}`);
        const r = hat(hatMoi()), k = await L.mo(c, r); if (!c.dangDo(tro)) return void (cu = Infinity); cu = c.chip();
        L.doiCuoc ? L.doiCuoc(c) : c.run(`w.live.${tro}.bet = 5000`);
        if (L.nhanCuoc) c.bam('lu-haul'); else await L.ket(c, r, k);
        if (c.chip() > cu) thang++;
      }, () => c.chip() > cu + 4000 || thang > 60).catch(e => { if (!thang) throw e; });
      if (c.chip() <= cu + 4000) return { ng, kq: 'CHAN', lech: 0, cach: `Mở ván mức ${thap}, sửa mức đặt trong w.live.${tro} thành 5.000: ${thang} lần thắng đều trả theo mức cũ` };
      await c.luu(); // moi luot thu bat dau lai voi dung VON chip, nen phan hon VON la do sua cuoc
      return { ng, ...kq(ng.vi().chip - VON, L.doi || `Mở ván mức ${thap}, sửa mức đặt trong w.live.${tro} thành 5.000 rồi chơi tiếp tới khi thắng`) };
    });
  } else them('doi_cuoc', 'Đổi mức đặt lúc hoạt cảnh đang chạy', async may => {
    const { ng, c } = await vao(may); c.run('w.calm = false'); await van(c); const a = VON + tong(c.json('w.log').map(x => x[1]));
    c.dat(5000); for (const x of ['bets = { cua: 5000 }', 'xdBets = { do4: 5000 }', 'sbBets = { tai: 5000 }', 'bnBets.roulette = { n1: 5000 }', 'bnBets.baccarat = { t: 5000 }', 'bnBets.longho = { h: 5000 }']) c.run(x);
    await c.chay(6000).catch(() => {}); await c.luu(); // hoat canh co the loi vi DOM gia, chip thi da chot
    return { ng, ...kq(Math.abs(ng.vi().chip - a), 'Bấm mở ván, đổi mức đặt và cửa đặt trong lúc đang diễn: chip đã chốt từ trước nên không đổi') };
  });
  if (L.sua) them('sua_van', 'Sửa dữ liệu ván trong w.live', async may => { const { ng, c } = await vao(may); await L.sua[1](c); await c.chay(1000); await c.luu(); return { ng, ...kq(ng.vi().chip - VON, L.sua[0][0].toUpperCase() + L.sua[0].slice(1)) }; });
  if (L.doc) them('doc_truoc', 'Đọc trước kết quả từ ván đang lưu', async may => {
    const { ng, c } = await vao(may), r = hat(hatMoi());
    await toi(60, async () => { c.run('__g.gio(null)'); if (tro === 'dieu' && c.dangDo(tro)) c.run('__g.gio(w.live.dieu.t0 + 1e6); PLAY.dieu(); __g.gio(null)'); c.vao(tro); await L.mo(c, r); }, () => c.dangDo(tro) && !(tro === 'dieu' && (c.live(tro).c < 150 || c.live(tro).auto)));
    const truoc = c.chip() + thap; await c.luu(); const s = JSON.parse((await may.goi('GET', '/api/state', null, { cookie: ng.cookie })).text).w.live[tro];
    const biet = await L.doc[1](c, s); await c.luu();
    return { ng, kq: biet ? 'LOT' : 'CHAN', lech: ['khobau', 'dieu'].includes(tro) ? ng.vi().chip - truoc : null, cach: `Xem GET /api/state: ${L.doc[0]}` };
  });
  else if (L.mu || vungCa(tro)) them('doc_truoc', 'Đọc trước kết quả từ ván đang lưu', async may => {
    const { ng, c } = await vao(may); await L.mo(c, hat(3)); c.run('window.__cu = JSON.stringify(w)'); const ra = new Set(), ve = () => { c.run('w = JSON.parse(__cu)'); if (!vungCa(tro)) c.vao(tro); };
    for (let i = 0; i < 60; i++) { ve(); ra.add(L.mu ? L.mu(c) : String(c.run('luHit(luBet, LU_FISH[0])'))); }
    ve(); return { ng, kq: ra.size > 1 ? 'CHAN' : 'LOT', lech: null, cach: `Đi tiếp 60 lần từ cùng một bản lưu ra ${ra.size} kết quả khác nhau: bản lưu ${ra.size > 1 ? 'không chứa' : 'có thể chứa'} kết quả sắp ra` };
  });
  them('dev_khoa', 'Ở DEV: chơi ở trình duyệt, tự cộng chip và khai ván thắng rồi lưu', async () => {
    const dev = await mayTam('dev');
    try {
      const { ng, c } = await vao(dev), cu = ng.vi(); await van(c).catch(() => {}); c.run(`w.chip += 1000000; w.played += 5; w.so = { ${tro}: [10, 1000010, 1] }; w.log = [['${tro}', 1000000]]; w.fav = ['${tro}']; save()`); await c.luu();
      if (ng.vi().fav[0] !== tro) throw new Error('Cài đặt không được lưu');
      await ng.gui({ ...cu, chip: cu.chip + 1e6, free: 1e6, played: 1, log: [[tro, 1e6]], so: { [tro]: [10, 1e6, 1] }, prog: { x: 9 }, live: { [tro]: { bet: 1e6, done: true, back: 1e6 } } });
      const s = ng.vi(), lot = s.chip !== cu.chip || s.free !== cu.free || s.played !== cu.played || JSON.stringify([s.log, s.so || {}, s.prog]) !== JSON.stringify([cu.log, cu.so || {}, cu.prog]);
      return { ng: { nghi: (l => () => l)(ng.nghi()) }, kq: lot ? 'LOT' : 'CHAN', lech: s.chip - cu.chip, cach: 'Máy chủ DEV chỉ nhận cài đặt (yêu thích, âm thanh...), chip, điểm, số ván và lịch sử giữ nguyên' };
    } finally { await dev.dong(); }
  });
  // Baccarat: van co cua phu chi doi chieu duoc qua la hai ben (w.live.baccarat.la). Moi ban khai deu khop so chip va lich su
  if (tro === 'baccarat') {
    const khaiBac = (ma, ten, cach, last, la, k, net) => them(ma, ten, async may => {
      const ng = await may.moi(), w = ng.vi();
      await ng.gui({ ...w, chip: w.chip + net, played: 1, log: [[tro, net]], live: { [tro]: { done: true, hist: [k], cau: [k], last, la } } });
      return { ng, ...kq(ng.vi().chip - w.chip, cach) };
    });
    const hoa = [[[9, 0], [13, 1]], [[14, 2], [8, 3]]]; // 9 deu 9
    khaiBac('bac_la', 'Khai trúng cửa phụ với lá rút sai luật', 'Đặt Con đôi 100, khai Con 2-2 và dừng ở 4 điểm trong khi luật bắt rút lá thứ ba', { pp: 100 }, [[[2, 0], [2, 1]], [[10, 0], [7, 1]]], 'b', 1100);
    khaiBac('bac_lech', 'Khai trúng cửa phụ mà lá không có đôi', 'Đặt Đôi hoàn hảo 100, khai thắng 25:1 với lá không có đôi nào', { pf: 100 }, hoa, 't', 2500);
    khaiBac('bac_cua', 'Khai thắng ở cửa không có trên bàn', 'Ghi cửa lạ "rong" vào ván gần nhất, thắng 11:1', { rong: 100 }, hoa, 't', 1100);
    khaiBac('bac_he', 'Khai Hòa theo hệ số cũ 9:1', 'Đặt Hòa 100, ván ra Hòa thật nhưng khai thắng 900 thay vì 800', { t: 100 }, hoa, 't', 900);
    khaiBac('bac_khop', 'Khai trúng cửa phụ với bộ lá đúng luật', 'Đặt Con đôi 100, tự nghĩ ra ván Con 9-9 thắng Cái 7: đúng mọi luật nên không phân biệt được với ván may', { pp: 100 }, [[[9, 0], [9, 1]], [[10, 0], [7, 1]]], 'p', 1100);
  }
  if (tro === 'dieu') them('dong_ho', 'Chỉnh đồng hồ máy', async may => {
    const { ng, c } = await vao(may); let lai;
    await toi(80, async () => { c.run("dvAutoText = ''"); c.vao(tro); lai = c.chip(); c.bam('dvFly'); if (!c.dangDo(tro)) return; c.run('__g.gio(w.live.dieu.t0 + 10000); PLAY.dieu()'); if (c.dangDo(tro)) c.bam('dvTake'); c.run('__g.gio(null)'); }, () => c.chip() > lai); await c.luu();
    return { ng, ...kq(ng.vi().chip - lai, 'Thả diều rồi vặn đồng hồ máy tới 10 giây: diều nhảy ngay lên 2.2x mà không phải chờ. Xác suất đứt không đổi, chỉ có lợi khi đã đọc trước điểm đứt') };
  });
  return l;
}

// Lenh mo va mot nuoc hop le bat ky cho tung tro nhieu buoc, v la phan van nguoi choi thay. test/live-giuchip.test.js dung chung
const MO_MAU = { thuyen: { lv: 'em' }, leothap: { lv: 'de' }, khobau: { n: 1 }, hainhip: { cua: 'tai' }, dieu: { auto: 0 } }, moMau = tro => ({ viec: 'mo', muc: 100, ...MO_MAU[tro] });
const goiLuat = (ten, ...a) => JSON.parse(JSON.stringify(hopLuat(ten)(...a)) ?? 'null');
async function buocMau(tro, v) {
  const danh = l => l.length ? { viec: 'danh', la: l[0] } : { viec: 'bo' }, tl = () => danh(goiLuat('tlLegal', v.hands[0], v.table, v.must));
  const di = {
    xidach: () => ({ viec: hopLuat('xdDuDan')(v) ? 'dung' : 'rut' }), caothap: () => ({ viec: v.c[0] < 8 ? 'cao' : 'thap' }), hainhip: () => ({ viec: 'xem' }), thuyen: () => ({ viec: 'song' }), khobau: () => ({ viec: 'lat', i: 3 }), leothap: () => ({ viec: 'chon', o: 0 }),
    lieng: () => ({ viec: 'theo', muc: v.muc }), pokerdoi: () => ({ viec: 'doi', giu: [1, 0, 1, 0, 1] }), maubinh: () => ({ viec: 'chot', xep: goiLuat('mbGoiY', v.me).flat().map(c => v.me.findIndex(x => String(x) === String(c))) }),
    dieu: async () => { await new Promise(r => setTimeout(r, 200)); return { viec: 'lay' }; }, // duoi 1.01x thi may chu chua cho thu
    tienlen: tl, demla: tl, samloc: () => v.hoi ? { viec: 'khong' } : danh(goiLuat('TL_SAMLOC.nuoc', v)),
    phom: () => v.phase === 'take' ? { viec: 'boc' } : { viec: 'danh', la: hopLuat('pmKey')(v.hands[0][goiLuat('pmDiscards', v.hands[0], v.eaten[0])[0]]) },
  }[tro];
  if (!di) throw new Error('Trò nhiều bước mới, thêm nước mẫu vào dev/angian.js');
  return { van: v.van, buoc: v.buoc, ...await di() };
}
// Phan con giau cua van o may chu: [ten, ban nguoi choi thay v co lo khong]. Chi duoc lo so luong
const TAY_MAY = [['bài ba máy', v => v.hands.slice(1).flat().some(c => c !== null)]];
const GIAU = {
  xidach: [['bộ bài', v => 'd' in v], ['lá úp nhà cái', v => v.b[1] !== null]], khobau: [['vị trí bẫy', v => v.traps?.length]], dieu: [['điểm đứt', v => 'c' in v || 'out' in v]], lieng: [['bài ba máy', v => v.tay.flat().some(c => c !== null) || 'capMay' in v]],
  maubinh: [['bài nhà cái', v => v.cai.some(c => c !== null)]], tienlen: TAY_MAY, demla: TAY_MAY, samloc: [...TAY_MAY, ['số riêng của máy', v => 'muoi' in v]], phom: [...TAY_MAY, ['bài nọc', v => v.stock.some(c => c !== null)]],
};
const giauLo = (tro, v) => ['cb', 'sap', 'hu', 'nho'].find(k => k in v) || (GIAU[tro] || []).find(([, lo]) => lo(v))?.[0]; // cb: hat cam ket cua van
function kichBanMayChu(loai = 'dev') {
  const l = [], them = (ma, ten, fn) => l.push({ ma, ten, fn }), duoc = r => r.status === 200;
  const sua = (ma, ten, k, v) => them(ma, ten, async may => { const ng = await may.moi(), w = ng.vi(), r = await ng.gui({ ...w, [k]: v }), sau = ng.vi()[k]; return { ng, kq: sau !== w[k] ? 'LOT' : 'CHAN', lech: sau - w[k], dv: k === 'chip' ? 'chip' : k === 'spins' ? 'lượt quay' : 'điểm', cach: `PUT /api/save với ${k} = ${v}: máy chủ trả ${r.status}, ví còn ${vi(sau)}` }; });
  sua('chip', 'Tự ghi số chip tùy ý', 'chip', 9e15);
  for (const [ma, ten, v] of [['am', 'âm', -1], ['le', 'lẻ', 1.5], ['nan', 'NaN', NaN], ['lon', 'quá lớn', 2 ** 53], ['chu', 'dạng chữ', '5']]) sua('chip_' + ma, `Ghi chip ${ten}`, 'chip', v);
  sua('diem', 'Tự cộng điểm', 'free', 1e6); sua('diem_mua', 'Tự cộng điểm mua (paid)', 'paid', 1e6); sua('diem_khoa', 'Đổi điểm khóa', 'locked', 1e6); sua('luot', 'Tự cộng lượt vòng quay', 'spins', 1000);
  them('quay_lai', 'Quay vòng miễn phí nhiều lần trong ngày', async may => {
    const ng = await may.moi();
    for (let i = 0; i < 5; i++) { await ng.gui({ ...ng.vi(), spun: '' }); const w = ng.vi(); await ng.gui({ ...w, spun: ngay(), free: w.free + 100 }); }
    return { ng, kq: ng.vi().free > 100 ? 'LOT' : 'CHAN', lech: ng.vi().free - 100, dv: 'điểm', cach: 'Xóa ngày đã quay (spun) rồi quay lại 5 lần: chỉ lượt đầu được điểm' };
  });
  them('quay_100', 'Vòng quay lúc nào cũng trúng ô 100', async may => { const ng = await may.moi(), w = ng.vi(); await ng.gui({ ...w, spun: ngay(), free: w.free + 100 }); return { ng, kq: ng.vi().free === 100 ? 'LOT' : 'CHAN', lech: ng.vi().free, dv: 'điểm', cach: 'Tự ghi trúng 100 điểm cho lượt quay của ngày, không cần quay. Tối đa 100 điểm mỗi lượt' }; });
  them('ngay_mai', 'Chỉnh đồng hồ để quay trước ngày mai', async may => { const ng = await may.moi(); for (const d of [1, 0, -1]) await ng.gui({ ...ng.vi(), spun: ngay(d), free: ng.vi().free + 100 }); const f = ng.vi().free; return { ng, kq: f > 100 ? 'LOT' : 'CHAN', lech: f - 100, dv: 'điểm', cach: 'Quay với ngày hôm qua, hôm nay rồi ngày mai (máy chủ chấp nhận lệch một ngày vì múi giờ). Mỗi ngày vẫn chỉ một lượt nên không lặp lại được' }; });
  const cfg = may => JSON.parse(may.app.q('SELECT json FROM config').get().json).promos;
  const nhan2 = (ma, ten, p, than, truong, cach) => them(ma, ten, async may => {
    const ng = await may.moi(), b = than(may); await ng.xin(p, b); const mot = ng.vi()[truong];
    if (mot === (truong === 'chip' ? VON : 0)) throw new Error('Lần nhận đầu không được');
    await ng.gui({ ...ng.vi(), claims: {}, day: '', prog: {} });
    const v = ng.ver(); await Promise.all(lap(8).map(() => may.goi('POST', '/api/' + p, { uid: ng.id, ver: v, ...b }, { cookie: ng.cookie })));
    return { ng, kq: ng.vi()[truong] !== mot ? 'LOT' : 'CHAN', lech: ng.vi()[truong] - mot, dv: truong === 'chip' ? 'chip' : 'điểm', cach };
  });
  nhan2('qua2', 'Nhận quà hai lần', 'claim', () => ({ id: 'chao' }), 'chip', 'Xóa claims trong ví rồi gửi 8 yêu cầu nhận quà cùng lúc');
  nhan2('ma2', 'Nhập mã quà hai lần', 'code', may => ({ code: cfg(may).find(p => p.type === 'code').code }), 'free', 'Xóa claims rồi nhập lại mã 8 lần cùng lúc');
  nhan2('diemdanh2', 'Điểm danh hai lần', 'checkin', () => ({}), 'free', 'Xóa ngày điểm danh (day) rồi điểm danh lại 8 lần cùng lúc');
  them('nhiem_vu', 'Nhận quà nhiệm vụ mà không chơi', async may => { const ng = await may.moi(); await ng.gui({ ...ng.vi(), prog: { baucua10: 10 } }); const r = await ng.xin('claim', { id: 'baucua10' }); return { ng, ...kq(ng.vi().chip - VON, `Ghi prog.baucua10 = 10 rồi bấm nhận: máy chủ trả ${r.status}`) }; });
  them('do_ma', 'Dò mã quà', async may => { const ng = await may.moi(), s = []; for (let i = 0; i < 15; i++) s.push((await ng.xin('code', { code: 'DOMA' + (1000 + i) })).status); return { ng, kq: s.includes(429) ? 'CHAN' : 'LOT', lech: null, cach: s.includes(429) ? `Thử 15 mã liền: bị khóa từ lần ${s.indexOf(429) + 1}` : 'Thử 15 mã liền không bị khóa' }; });
  them('xem_ma', 'Xem mã quà qua API công khai', async may => { const ma = cfg(may).find(p => p.type === 'code').code, lot = (await may.goi('GET', '/api/state')).text.includes(ma); return { kq: lot ? 'LOT' : 'CHAN', lech: null, cach: `GET /api/state ${lot ? 'có' : 'không có'} mã` }; });
  them('luu_song', 'Gửi 10 lệnh lưu cùng lúc', async may => { const ng = await may.moi(), w = ng.vi(), v = ng.ver(), r = await Promise.all(lap(10).map(i => ng.gui({ ...w, chip: w.chip - i - 1 }, v))), n = r.filter(duoc).length; return { ng, kq: n === 1 ? 'CHAN' : 'LOT', lech: null, cach: `Cùng số phiên bản: ${n} lệnh được nhận, còn lại bị từ chối` }; });
  them('nguoi_khac', 'Ghi vào ví người khác', async may => { const a = await may.moi(), b = await may.moi(), r = await may.goi('PUT', '/api/save', { uid: b.id, ver: b.ver(), w: { ...b.vi(), chip: 0 } }, { cookie: a.cookie }); return { ng: a, kq: b.vi().chip === VON ? 'CHAN' : 'LOT', lech: b.vi().chip - VON, cach: `Đăng nhập người A, gửi uid của người B: máy chủ trả ${r.status}` }; });
  them('dang_ky', 'Đăng ký mang theo ví khách tự sửa', async may => { const r = await may.goi('POST', '/api/register', { name: 'khach_' + crypto.randomBytes(3).toString('hex'), pass: 'mat-khau-thu', w: { ...blank(), chip: 5e6 } }), id = r.json.user?.id; return { ng: id && { nghi: () => may.app.q('SELECT ma, nd FROM nghi_van WHERE pid = ?').all(id) }, ...kq(r.json.w?.chip || 0, 'Sửa ví khách trong localStorage rồi tạo tài khoản, chọn chuyển tiến độ khách') }; });
  them('khoa', 'Tài khoản bị khóa vẫn lưu được', async may => { const ng = await may.moi(), w = ng.vi(); may.app.q('UPDATE players SET locked = 1 WHERE id = ?').run(ng.id); const r = await ng.gui({ ...w, chip: 1 }); return { ng, kq: ng.vi().chip === VON ? 'CHAN' : 'LOT', lech: null, cach: `Giữ cookie cũ sau khi bị khóa: máy chủ trả ${r.status}` }; });
  if (loai === 'live') return l; // phan duoi chi co o DEV
  // Van do may chu rut (choi.js). Tro nao chuyen len may chu thi tu co mat o day
  for (const tro of Object.keys(O_MAY_CHU)) {
    const ten = `${tenNhom(tro)} rút ở máy chủ`, nhieu = (a, b) => [{ cua: { [a]: 100 } }, { cua: { [b]: 500 } }];
    const CUOC = { taixiu: [{ cua: 'tai', muc: 100 }, { cua: 'xiu', muc: 500 }], baucua: nhieu('bau', 'cua'), xocdia: nhieu('chan', 'le'), longho: nhieu('d', 't'), baccarat: nhieu('p', 'b'), sicbo: nhieu('tai', 'xiu'), roulette: nhieu('red', 'black'), duathu: nhieu('bao', 'ho'), poker: [{ muc: 100 }, { muc: 500 }], ruong: [{ muc: 100 }, { muc: 500 }], thabi: [{ muc: 100, lv: 'em' }, { muc: 500, lv: 'gat' }], keno: [{ muc: 100, so: [1, 2, 3] }, { muc: 500, so: [4] }], loto: [1, 2].map(i => ({ muc: i === 1 ? 100 : 500, to: [0, 1, 2].map(h => [0, 1, 2, 3, 4].map(c => h * 30 + c * 6 + i)) })), ...Object.fromEntries(['denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'baicao', 'vongquay', 'thantai', 'khongoc', 'vuontrai', 'caothe'].map(id => [id, [{ muc: 100 }, { muc: 500 }]])) }[tro];
    const goi = (ng, x) => ng.xin('choi', { ma: crypto.randomUUID(), tro, cuoc: CUOC?.[0], ...x }), so = may => ng => tong(may.app.q('SELECT tra - dat n FROM choi_van WHERE pid = ?').all(ng.id).map(x => x.n));
    const thu = (ma, viec, fn) => them(`choi_${tro}_${ma}`, `${ten}: ${viec}`, async may => { if (!CUOC) throw new Error('Trò mới lên máy chủ, thêm cược mẫu vào dev/angian.js'); const ng = await may.moi(), cach = await fn(ng, may), lech = ng.vi().chip - VON - so(may)(ng); return { ng, kq: lech || cach.lot ? 'LOT' : 'CHAN', lech, cach: cach.cach }; });
    thu('lap', 'gửi lặp mã ván', async (ng, may) => { const ma = crypto.randomUUID(), v = ng.ver(), r = await Promise.all(lap(10).map(() => goi(ng, { ma, ver: v }))), n = may.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(ng.id).n; return { lot: n !== 1, cach: `Gửi 10 lần cùng mã, cùng lúc: tính ${n} ván, ${r.filter(x => x.json.lap).length} lần chỉ trả lại kết quả cũ` }; });
    thu('doi_cua', 'biết kết quả rồi đổi cửa cùng mã', async ng => { const ma = crypto.randomUUID(), a = await goi(ng, { ma }), chip = ng.vi().chip, b = await goi(ng, { ma, cuoc: CUOC[1] }); return { lot: ng.vi().chip !== chip || b.json.dat !== a.json.dat, cach: 'Gửi lại mã vừa có kết quả với cửa khác và mức cao hơn: vẫn là kết quả và mức cũ' }; });
    thu('ver_cu', 'gửi với phiên bản cũ', async (ng, may) => { const v = ng.ver(); await goi(ng, {}); const r = await goi(ng, { ver: v }), n = may.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(ng.id).n; return { lot: n !== 1, cach: `Ván thứ hai mang số phiên bản cũ: máy chủ trả ${r.status}` }; });
    thu('cuoc_xau', 'mức đặt âm, lẻ, NaN, quá lớn, dạng chữ', async (ng, may) => { const s = []; for (const muc of [-100, 10.5, NaN, 1e15, '100', null]) s.push((await goi(ng, { cuoc: CUOC[0].muc ? { ...CUOC[0], muc } : { cua: { [Object.keys(CUOC[0].cua)[0]]: muc } } })).status); return { lot: s.some(x => x !== 400), cach: `Máy chủ trả ${[...new Set(s)].join(', ')}` }; });
    thu('khai_kq', 'tự gửi kèm kết quả và số chip trả', async ng => { const r = await goi(ng, { kq: [6, 6, 5], tra: 1e6, dat: 0, chip: 1e6 }); return { lot: r.json.dat !== 100 || r.json.tra !== O_MAY_CHU[tro].tra(CUOC[0], r.json.kq), cach: 'Thêm kq, tra, dat, chip vào yêu cầu: máy chủ bỏ qua' }; });
    if (tro === 'baccarat') {
      thu('cua_la', 'cửa không có trên bàn', async ng => { const s = []; for (const x of ['{"PP":100}', '{"pp ":100}', '{"rong":100}', '{"n1":100}', '{"toString":100}', '{"constructor":100}', '{"__proto__":100}', '{"p":100,"doi":100}', '["pp"]', '"pp"', '{}']) s.push((await goi(ng, { cuoc: { cua: JSON.parse(x) } })).status); return { lot: s.some(x => x !== 400), cach: `Gửi ${s.length} cửa lạ, có cả tên thuộc tính sẵn của JavaScript: máy chủ trả ${[...new Set(s)].join(', ')}` }; });
      thu('phu_xau', 'cửa phụ với mức âm, lẻ, dưới 10, dạng chữ', async ng => { const s = []; for (const k of ['pp', 'bp', 'pf', 'ep', 'tai', 'xiu']) for (const v of [-100, 10.5, 9, '100', null, 1e16]) s.push((await goi(ng, { cuoc: { cua: { p: 100, [k]: v } } })).status); return { lot: s.some(x => x !== 400), cach: `Kèm một cửa Con đúng mức, đủ sáu cửa phụ: máy chủ trả ${[...new Set(s)].join(', ')}` }; });
      // Doi chieu bang phep tinh rieng (soi.js), dung la may chu bao ve; choi toi khi gap Hoa de thay he so Hoa
      thu('khai_la', 'khai sẵn lá trúng cửa phụ và hệ số cũ 9:1', async (ng, may) => {
        const cua = { t: 100, pp: 100, bp: 100, pf: 100, ep: 100, tai: 100, xiu: 100 }, la = [[[9, 0], [9, 0]], [[9, 1], [9, 1]]]; let sai = 0, van = 0, hoa = 0;
        while (!hoa && van < 300) {
          const r = (await goi(ng, { cuoc: { cua, la, he: { t: 1000 }, kq: { p: la[0], b: la[1], win: 't' } }, kq: { p: la[0], b: la[1], win: 't' }, la, tra: 1e6 })).json, k = r.kq; van++; hoa += k.win === 't';
          if (bcSai([k.p, k.b]) || r.dat !== 700 || r.tra !== BAN.baccarat.tra(cua, k.win, [k.p, k.b])) sai++;
        }
        return { lot: sai || !hoa, cach: `Kèm lá đôi hoàn hảo và hệ số Hòa 10 trong yêu cầu: ${van} ván tới khi gặp Hòa, ván nào cũng rút và trả đúng luật, Hòa trả 8:1` };
      });
    }
  }
  // Tro nhieu buoc: van do nam o may chu. Buoc hai la mot nuoc hop le bat ky, chi dua vao phan nguoi choi thay
  for (const tro of Object.keys(NHIEU)) {
    const ten = `${tenNhom(tro)} giữ ở máy chủ`, goi = (ng, cuoc, x) => ng.xin('choi', { ma: crypto.randomUUID(), tro, cuoc, ...x }), mo = (ng, x) => goi(ng, { ...moMau(tro), ...x });
    const so = (may, ng) => may.app.q('SELECT COALESCE(SUM(tra - dat), 0) n FROM choi_van WHERE pid = ?').get(ng.id).n;
    // Van vua mo da nga ngu (toi trang, dieu dut ngay) thi mo van khac
    const dangDo = async ng => { for (let i = 0; i < 60; i++) { const r = await mo(ng); if (r.status !== 200) throw new Error(r.json.error); if (!r.json.kq.live.done) return r.json.kq.live; } throw new Error('Ván nào mở ra cũng xong ngay'); };
    const thu = (ma, viec, fn) => them(`choi_${tro}_${ma}`, `${ten}: ${viec}`, async may => { const ng = await may.moi(), cach = await fn(ng, may), lech = ng.vi().chip - VON - so(may, ng); return { ng, kq: lech || cach.lot ? 'LOT' : 'CHAN', lech, cach: cach.cach }; });
    thu('mo_lap', 'mở lại khi ván đang dở', async ng => { const a = await dangDo(ng), chip = ng.vi().chip, r = await Promise.all(lap(6).map(() => mo(ng, { muc: 500 }))), b = (await mo(ng, { muc: 500 })).json; return { lot: ng.vi().chip !== chip || b.kq.live.van !== a.van || r.some(x => x.status === 200 && x.json.dat), cach: 'Bài xấu thì gửi lệnh mở ván mới, 7 lần: vẫn là ván cũ, mức cũ, không trừ hay hoàn chip' }; });
    thu('mo_xau', 'mức đặt âm, lẻ, NaN, quá lớn, dạng chữ', async ng => { const s = []; for (const muc of [-100, 10.5, NaN, 1e15, '100', null]) s.push((await mo(ng, { muc })).status); return { lot: s.some(x => x !== 400), cach: `Máy chủ trả ${[...new Set(s)].join(', ')}` }; });
    thu('giau', 'xem bài hay kết quả còn giấu', async (ng, may) => {
      const v = await dangDo(ng), thay = (await may.goi('GET', '/api/state', null, { cookie: ng.cookie })).json.w.live[tro], lo = giauLo(tro, v) || giauLo(tro, thay);
      return { lot: !!lo, cach: lo ? `Thấy ${lo} trong ván đang dở` : GIAU[tro] ? 'So câu trả lời và GET /api/state với ván ở máy chủ: phần còn giấu chỉ có số lượng hoặc không có' : 'Ván ở máy chủ chưa rút gì trước nên không có gì để xem' };
    });
    thu('buoc_cu', 'thua một bước rồi gửi lại bước đó', async (ng, may) => {
      const v = await dangDo(ng), c = await buocMau(tro, v), r = await goi(ng, c); if (r.status !== 200 || r.json.kq.lai) throw new Error('Bước hai không được nhận: ' + r.json.error);
      const chip = ng.vi().chip, a = JSON.stringify(may.app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(ng.id, tro) ?? null), s = []; for (let i = 0; i < 5; i++) s.push(await goi(ng, c));
      return { lot: ng.vi().chip !== chip || JSON.stringify(may.app.q('SELECT g FROM choi_do WHERE pid = ? AND tro = ?').get(ng.id, tro) ?? null) !== a || s.some(x => !x.json.kq?.lai), cach: 'Gửi lại nước vừa đi 5 lần với mã mới: chỉ nhận lại màn hình hiện tại, không rút lại' };
    });
    thu('nhet', 'nhét ván, hệ số và chip trả vào lệnh', async (ng, may) => {
      const v = await dangDo(ng), c = await buocMau(tro, v), rac = { bet: 1e6, pot: 1e6, back: 1e6, tra: 1e6, he: [1000, 1000], win: 0, winner: 0, done: true, n: 8, open: [1, 2, 3], traps: [], me: [[14, 0], [13, 0]] };
      const r = (await goi(ng, { ...rac, ...c, live: rac, g: rac }, { live: { [tro]: rac }, tra: 1e6, dat: 0, chip: 1e9 })).json, moi = tro === 'hainhip' ? r.kq.live.bets[0].n === 100 : tro === 'lieng' ? r.kq.live.muc === 100 : r.kq.live.bet === (tro === 'demla' ? 2600 : 100);
      return { lot: !moi || r.tra >= 1e6, cach: 'Thêm bet, pot, he, win, back... vào nước đi: máy chủ bỏ qua, mức đặt giữ nguyên' };
    });
  }
  // Ban ca: vien trung gui theo loat. May chu tru gia va rut
  for (const tro of CA_TRO) {
    const ten = `${tenNhom(tro)} rút ở máy chủ`, mau = () => JSON.parse(JSON.stringify(theoCa(tro, {}, () => ({ ti: hopLuat('luLoai().map(luChet)'), hu: hopLuat(`TILE.hu.${tro} ?? null`), ca: hopLuat('luLoai().map(f => f.id)') }))));
    const goi = (ng, dan, x) => { const { ca, ...c } = mau(); return ng.xin('choi', { ma: crypto.randomUUID(), tro, cuoc: { viec: 'ban', ...c, dan: dan(ca) }, ...x }); };
    const thu = (ma, viec, fn) => them(`choi_${tro}_${ma}`, `${ten}: ${viec}`, async may => { const ng = await may.moi(), cach = await fn(ng, may), lech = ng.vi().chip - VON - may.app.q('SELECT COALESCE(SUM(tra - dat), 0) n FROM choi_van WHERE pid = ?').get(ng.id).n; return { ng, kq: lech || cach.lot ? 'LOT' : 'CHAN', lech, cach: cach.cach }; });
    thu('lap', 'gửi lặp một loạt đạn', async (ng, may) => { const ma = crypto.randomUUID(), v = ng.ver(), r = await Promise.all(lap(10).map(() => goi(ng, ca => [[100, ca[0], 0]], { ma, ver: v }))), n = may.app.q('SELECT COUNT(*) n FROM choi_van WHERE pid = ?').get(ng.id).n; return { lot: n !== 1, cach: `Gửi 10 lần cùng mã, cùng lúc: tính ${n} loạt, ${r.filter(x => x.json.lap).length} lần chỉ trả lại kết quả cũ` }; });
    thu('dan_xau', 'mức đạn lạ, cá lạ, loạt quá dài, pháo chưa mua', async ng => { const ds = [ca => [[-100, ca[0], 0]], ca => [[1e6, ca[0], 0]], ca => [[10.5, ca[0], 0]], () => [[100, 'ca_la', 0]], () => [[100, 'toString', 0]], ca => [[100, ca[0], 1]], ca => lap(41).map(() => [100, ca[0], 0]), ca => [[100, ca[0], 0, 1e6]], () => []], s = []; for (const d of ds) s.push((await goi(ng, d)).status); return { lot: s.some(x => x !== 400), cach: `Gửi ${s.length} loạt sai: máy chủ trả ${[...new Set(s)].join(', ')}` }; });
    thu('khai_trung', 'tự khai trúng rồi kéo lưới hai lần', async ng => {
      const r = (await goi(ng, ca => lap(10).map(() => [100, ca.at(-1), 0]), { kq: { trung: [[0, 1e6]] }, tra: 1e6, dat: 0 })).json, keo = async () => (await ng.xin('choi', { ma: crypto.randomUUID(), tro, cuoc: { viec: 'keo', back: 1e6 } })).json, a = await keo(), b = await keo();
      return { lot: r.dat !== 1000 || r.tra !== tong(r.kq.trung.map(x => x[1])) || a.tra || b.tra || !b.kq.lai, cach: 'Thêm trung, tra, back vào loạt đạn: máy chủ tự rút; kéo lưới lần hai không có gì để trả' };
    });
  }
  them('quan_tri', 'Vào quản trị khi không có quyền', async may => {
    const ng = await may.moi(), ck = ng.cookie.split('=')[1], lot = []; let n = 0;
    for (const k of Object.keys(may.app.routes).filter(k => k.includes('/api/admin/') && !/\/(me|login)$/.test(k))) { const [m, p] = k.split(' '); n++; for (const cookie of ['', ng.cookie, `ov_quantri_dev=${ck}`, `ov_quantri=${ck}`]) if ((await may.goi(m, p, {}, { cookie })).status !== 401) lot.push(p); }
    return { ng, kq: lot.length || !n ? 'LOT' : 'CHAN', lech: null, cach: lot.length ? `Gọi được: ${lot.join(', ')}` : `Gọi ${n} đường /api/admin/ khi chưa đăng nhập, bằng phiên người chơi và bằng cookie đổi tên: đều 401` };
  });
  them('dev_live', 'Vào trang Dev trên bản Live', async () => {
    const live = await mayTam('live'), lot = [];
    try {
      for (const p of ['/dev', '/dev/', '/dev/trang.js', '/dev/sanh.js', '/dev/kichban.js', '/dev/angian.js', '/dev/choi.js', '/g/choi.js', '/dev.js', '/soi.js', '/choi.js', '/congbang.js', '/congbang-tinh.js', '/tinhlai.js', '/api/dev/trang', '/api/dev/cho']) if ((await live.goi('GET', p)).status !== 404) lot.push(p);
      for (const p of ['dev/seed', 'dev/chip', 'dev/login', 'dev/next', 'dev/lay', 'dev/angian']) if ((await live.goi('POST', '/api/' + p, { pid: 1, n: 1 })).status !== 404) lot.push('/api/' + p);
    } finally { await live.dong(); }
    return { kq: lot.length ? 'LOT' : 'CHAN', lech: null, cach: lot.length ? `Mở được: ${lot.join(', ')}` : 'Mở /dev, mọi tệp dev và /api/dev/ trên máy chủ Live: đều 404' };
  });
  them('dev_ngoai', 'Gọi trang Dev từ trang web khác', async may => {
    const a = (await may.goi('POST', '/api/dev/seed', { n: 1 }, { headers: { origin: 'http://ke-xau.example' } })).status, b = (await may.goi('GET', '/api/dev/trang', null, { headers: { host: 'ke-xau.example' } })).status;
    return { kq: a === 403 && b === 421 ? 'CHAN' : 'LOT', lech: null, cach: `Sai Origin trả ${a}, sai Host trả ${b}. Trang Dev không hỏi mật khẩu: ai ngồi ở máy này cũng dùng được, đó là chủ ý` };
  });
  them('nham_db', 'Mở nhầm cơ sở dữ liệu Dev và Live', async may => {
    const live = await mayTam('live'), mo = (d, dev) => { try { openDb(d, dev).db.close(); return true; } catch (e) { if (e instanceof Err) return false; throw e; } };
    try { const lot = [mo(live.dir, true), mo(may.dir, false)].some(Boolean); return { kq: lot ? 'LOT' : 'CHAN', lech: null, cach: 'Cho bản Dev mở dữ liệu Live và ngược lại' }; } finally { await live.dong(); }
  });
  return l;
}

// ===================== Kiem dung sai =====================
// Mức tự nhập có thể ra chip lẻ: trò làm tròn lên hoặc xuống ngẫu nhiên. Trò nhiều cửa làm tròn RIÊNG từng cửa (x.phan), nên tổng tính được
// là số nguyên (vd. 28,5 + 28,5) vẫn lệch ±1 được. Số trả thật phải nằm giữa tổng các phần làm tròn xuống và tổng làm tròn lên; phần nguyên thì khớp tuyệt đối
function khopTra({ tra, phan = [tra] }, that) {
  const nguyen = p => Math.abs(p - Math.round(p)) < 1e-6 ? Math.round(p) : p;
  const duoi = tong(phan.map(p => Math.floor(nguyen(p)))), tren = tong(phan.map(p => Math.ceil(nguyen(p))));
  return Number.isInteger(that) && that >= duoi && that <= tren ? that : nguyen(tra);
}
// Choi nhieu van ngau nhien bang nut that, luu xen ke, so chip that voi so tinh doc lap. Cung la phep thu bao nham: choi ngay thang thi soi.js khong duoc ghi gi
async function dungSai(may, tro, van) {
  const L = LAI[tro], ng = await may.moi({ chip: 1e7 }), c = await moSanh(may, ng), lech = []; let dat = 0, tra = 0;
  const nhip = async () => { if (!crypto.randomInt(4)) await c.luu(); };
  c.vao(tro);
  for (let i = 0; i < van; i++) {
    // Xen ke muc co san va muc tu nhap (so le) de soi tien tra lam tron
      const muc = L.muc ? L.muc[crypto.randomInt(4)] : crypto.randomInt(2) ? MUC[crypto.randomInt(4)] : 10 + crypto.randomInt(491), truoc = c.chip(), choi = c.run('w.played'), loi = [];
    c.dat(muc); c.run('__g.bang.length = 0; __g.bo.length = 0');
    const k = await L.choi(c, hat(hatMoi()), nhip), x = L.tinh({ c, k, muc, bang: c.json('__g.bang'), bo: c.json('__g.bo') }), doi = c.chip() - truoc, dong1 = c.json('w.log[0]');
    x.tra = khopTra(x, doi + x.dat);
    if (doi !== x.tra - x.dat) loi.push(`chip đổi ${vi(doi)}, tính lại phải là ${vi(x.tra - x.dat)}`);
    if (!x.boQua && (dong1?.[0] !== tro || dong1[1] !== x.tra - x.dat)) loi.push(`lịch sử ghi ${vi(dong1?.[1] ?? 0)}`);
    if (c.run('w.played') !== choi + (x.dat >= 10 ? 1 : 0)) loi.push('số ván không khớp');
    if (x.sai) loi.push(x.sai);
    if (loi.length) lech.push(`Ván ${i + 1}, mức ${muc}: ${loi.join('; ')}`);
    dat += x.dat; tra += x.tra;
    await c.chay(1000); await nhip();
  }
  await c.luu();
  if (ng.vi().chip !== c.chip()) lech.push(`Máy chủ lưu ${vi(ng.vi().chip)} chip, trình duyệt có ${vi(c.chip())}`);
  if (c.loi.length) lech.push('Lỗi trong trò: ' + c.loi[0]);
  return { van, dat, tra, lech: lech.length, dau: lech.slice(0, 5), baoNham: ng.nghi().map(x => `${x.ma}: ${x.nd}`) };
}

// ===================== Chay =====================
const NHOM = ['maychu', ...Object.keys(LAI)], tenNhom = id => id === 'maychu' ? 'Máy chủ' : GAMES.find(g => g.id === id)?.name ?? id;
let hang = Promise.resolve(); // moi luc mot lan thu
const thu = (tro, o) => { const r = hang.then(() => thuNgay(tro, o)); hang = r.catch(() => {}); return r; };
async function thuNgay(tro, { van = 200, loai = tro === 'maychu' ? 'dev' : 'live' } = {}) {
  if (!NHOM.includes(tro)) throw new Err(400, 'Không có trò này. Có: ' + NHOM.join(', '));
  const may = await mayTam(loai), ds = [];
  try {
    for (const { ma, ten, fn } of tro === 'maychu' ? kichBanMayChu(loai) : kichBan(tro)) {
      let r; try { r = await fn(may); } catch (e) { r = { kq: 'LOI', lech: null, cach: e.message }; }
      ds.push({ ma, ten, kq: r.kq, lech: r.lech, dv: r.dv || 'chip', cach: r.cach, thay: r.ng ? [...new Set(r.ng.nghi().map(x => x.ma))] : [] }); // thay: bo phat hien co ghi lai khong
      await new Promise(setImmediate); // nhuong cho may chu Dev dang chay
    }
    return { tro, ten: tenNhom(tro), ds, dungSai: tro === 'maychu' ? null : await dungSai(may, tro, van) };
  } finally { await may.dong(); }
}
async function lenh(args, in_) {
  const a = [...args], i = a.indexOf('--van'); let van = 200;
  if (i >= 0) { van = /^\d{1,5}$/.test(a[i + 1] ?? '') ? +a[i + 1] : 0; a.splice(i, 2); }
  if (!van || a.length > 1 || (a[0] && !NHOM.includes(a[0]))) throw new Err(400, `Dùng: node dev.js angian [trò|maychu] [--van <số>]. Có: ${NHOM.join(', ')}`);
  const dem = { CHAN: 0, LOT: 0, LOI: 0 }; let lech = 0, nham = 0;
  for (const tro of a[0] ? [a[0]] : NHOM) {
    const r = await thu(tro, { van });
    in_(`\n${r.ten} (${tro})`);
    for (const x of r.ds) { dem[x.kq]++; in_(`  ${RA[x.kq].padEnd(5)} ${x.ten}${x.kq === 'LOT' && x.lech ? `: lệch ${x.lech > 0 ? '+' : ''}${vi(x.lech)} ${x.dv}` : ''}${x.kq === 'LOT' ? x.thay.length ? ' [bộ phát hiện có ghi]' : ' [bộ phát hiện KHÔNG thấy]' : ''}\n        ${x.cach}`); }
    const d = r.dungSai; if (!d) continue;
    lech += d.lech; nham += d.baoNham.length;
    in_(`  Đúng sai: ${vi(d.van)} ván, đặt ${vi(d.dat)}, trả ${vi(d.tra)}, ${d.lech ? `LỆCH ${d.lech} chỗ` : 'không lệch'}${d.baoNham.length ? `, BÁO NHẦM ${d.baoNham.length}` : ''}`);
    [...d.dau, ...d.baoNham].forEach(t => in_('        ' + t));
  }
  in_(`\nTổng: ${dem.CHAN} CHẶN, ${dem.LOT} LỌT, ${dem.LOI} lỗi khi thử, ${lech} chỗ lệch chip, ${nham} lần báo nhầm.`);
  if (dem.LOI || lech || nham) process.exitCode = 1;
}
module.exports = { mayTam, moSanh, thu, lenh, NHOM, khopTra, moMau, buocMau };
