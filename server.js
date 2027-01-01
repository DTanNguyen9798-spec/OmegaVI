// May chu OmegaVI: trang tinh + API, chi dung thu vien co san cua Node.
//   node server.js                    chay tai http://localhost:8123 (doi cong bang bien PORT)
//   node server.js --tao-admin <ten>  tao hoac dat lai mat khau quan tri (hoi mat khau qua stdin)
//   node server.js --sao-luu          chep co so du lieu vao data/sao-luu/ (tu chay theo lich khi dat SAO_LUU_GIO, xem saoluu.js)
//   node server.js --thu-khoi-phuc <tep>, --kiem-nhat-ky, --vai-tro <ten> <vai>, --tat-2lop <ten>   xem docs/phong-thu.md
// GIOI HAN: ket qua van choi tinh o trinh duyet, may chu chi luu lai. No kiem hinh dang du lieu, giu cho
// hai thiet bi khong ghi de nhau va khong phat trung qua, nhung KHONG chung thuc duoc so chip: ai sua
// yeu cau gui len van tu cho minh chip duoc. Dung coi so du o day la chong gian lan. soi.js chi ghi lai dau hieu la.
// Ban nay la LIVE. Ban DEV chay bang dev.js, khac co so du lieu; moi ben giu dau rieng trong tep de khong mo nham.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), net = require('node:net'), zlib = require('node:zlib');
const crypto = require('node:crypto'), { promisify } = require('node:util'), { DatabaseSync } = require('node:sqlite');
const { soi, giu } = require('./soi.js');
const { taoLive } = require('./live.js'); // ban choi chung do may chu dieu khien
const PT = require('./phongthu.js'), PQ = require('./phanquyen.js'), { TRANG, G, GIU_CHIP } = require('./tep-live.js'), SL = require('./saoluu.js'), CB = require('./canhbao.js'), { taoCaptcha, canhDangKy } = require('./captcha.js'), { taoMayChu } = require('./cauhinh-may.js');
const ROOT = __dirname, scrypt = promisify(crypto.scrypt);
const DAY = 864e5, MAX = Number.MAX_SAFE_INTEGER; // co tro tra ca ty chip mot van

const { GAMES, PROMO_TYPES, REWARDS, DEFAULT_CFG, DIEM_NGAY } = JSON.parse(vm.runInNewContext(
  fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8') + ';JSON.stringify({ GAMES, PROMO_TYPES, REWARDS, DEFAULT_CFG, DIEM_NGAY })', { structuredClone }));
/*{DEV*/const TRO_DU = GAMES; // GAMES kem tro chi co o DEV (chiDev)
/*LIVE:}*/const { promoLive: live, skMoc, skTien, skDuDk, SK_NOI, SK_KIEU, SK_DK } = vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'config.js'), 'utf8') + ';({ promoLive, skMoc, skTien, skDuDk, SK_NOI, SK_KIEU, SK_DK })', { structuredClone, localStorage: { getItem: () => null } });

// LIVE chi phuc vu tep co ten trong tep-live.js; so khop nguyen van, khong giai ma duong dan. DEV them moi tep trong g/ de thu nhanh
const HOP_LE = new Set([...TRANG, ...G.map(f => 'g/' + f)]);
const staticFile = (p, laDev) => { const f = p === '/' ? 'index.html' : p.slice(1); return HOP_LE.has(f) || (laDev && /^g\/[a-z0-9]+\.(js|css)$/.test(f)) || /^assets\/generated\/[a-z0-9]+\/lop\/[a-z0-9_]+\.webp$/.test(f) ? f : null; };
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json'/*{DEV*/, '.json': 'application/json; charset=utf-8'/*LIVE:}*/ };
// Chay LIVE thang tu ma nguon: bo khoi rieng cua ban DEV trong tep trinh duyet, giong dong-goi.js (goi da dong khong con khoi nao nen khong doi gi)
const boDevTep = (f, d) => /\.(js|html)$/.test(f) ? d.toString().replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, thay) => thay) : d;
// ---- Nen va bo nho dem cho tep tinh (ban Live) ----
// Ma ban: bam noi dung moi tep chu ma trang goi duoc, tinh mot lan luc mo may. Trang giu ma nay tu luc tai (data-ban), /api/state tra ma hien tai; khac nhau la co ban moi (g/net.js)
const banDaTinh = new Map();
function maBan(ten, ds, dung) {
  if (!banDaTinh.has(ten)) {
    const h = crypto.createHash('sha256');
    for (const f of [...ds].sort()) try { const d = dung(f, fs.readFileSync(path.join(ROOT, f))); h.update(`${f}\0${d.length}\0`).update(d); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    banDaTinh.set(ten, h.digest('hex').slice(0, 16));
  }
  return banDaTinh.get(ten);
}
const br = promisify(zlib.brotliCompress), gz = promisify(zlib.gzip);
// Kieu nen trinh duyet nhan: uu tien br, roi gzip; q=0 la tu choi
function kieuNen(h = '') {
  const co = Object.fromEntries(h.toLowerCase().split(',').map(x => { const [k, ...t] = x.split(';').map(v => v.trim()); return [k, !t.some(v => /^q=0(\.0*)?$/.test(v))]; }));
  return co.br ? 'br' : co.gzip ? 'gzip' : '';
}
const khop = (h, tag) => !!h && (h.trim() === '*' || h.split(',').some(x => x.trim().replace(/^W\//, '') === tag.slice(2)));
const PHONG_CACHE = 'public, max-age=31536000, immutable'; // so ban nam trong ten tep phong (assets/phong), doi phong la doi ten
const HEADERS = {
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  'Cross-Origin-Resource-Policy': 'same-origin', 'Cross-Origin-Opener-Policy': 'same-origin', 'X-Permitted-Cross-Domain-Policies': 'none',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(), midi=()',
};

class Err extends Error { constructor(status, msg, extra) { super(msg); this.status = status; this.extra = extra; } }
const bad = (msg = 'Dữ liệu không hợp lệ') => { throw new Err(400, msg); };
const day = (back = 0) => new Date(Date.now() - back * DAY).toLocaleDateString('sv'); // theo gio cua may chu
const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
const nat = v => Number.isSafeInteger(v) && v >= 0 && v <= MAX;
const isDay = v => v === '' || (typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)));
const KEY = /^[A-Za-z0-9][\w-]{0,39}$/;

// ---- Ban luu cua nguoi choi (bien w cua app.js) ----
const NUMS = ['free', 'paid', 'locked', 'chip', 'streak', 'played', 'spins'];
const blank = () => ({ free: 0, paid: 0, locked: 0, chip: 0, day: '', spun: '', streak: 0, fav: [], sound: true, calm: false, played: 0, log: [], live: {}, spins: 0, claims: {}, prog: {} });
const tooDeep = (v, n) => v !== null && typeof v === 'object' && (n === 0 || Object.values(v).some(i => tooDeep(i, n - 1)));
function cleanW(x) {
  const o = blank(), no = k => bad(`Bản lưu sai ở mục ${k}`);
  if (!isObj(x)) no('gốc');
  const map = (k, ok, max) => { if (!isObj(x[k]) || Object.keys(x[k]).length > max || !Object.entries(x[k]).every(([a, v]) => KEY.test(a) && ok(v))) no(k); return x[k]; };
  for (const k of Object.keys(x)) {
    const v = x[k];
    if (NUMS.includes(k)) { if (!nat(v)) no(k); o[k] = v; }
    else if (k === 'day' || k === 'spun') { if (!isDay(v)) no(k); o[k] = v; }
    else if (k === 'sound' || k === 'calm') { if (typeof v !== 'boolean') no(k); o[k] = v; }
    else if (k === 'fav') { if (!Array.isArray(v) || v.length > 100 || !v.every(i => typeof i === 'string' && KEY.test(i))) no(k); o[k] = v; }
    else if (k === 'log') {
      if (!Array.isArray(v) || v.length > 20 || !v.every(l => Array.isArray(l) && typeof l[0] === 'string' && KEY.test(l[0]) && Number.isSafeInteger(l[1]) && Math.abs(l[1]) <= MAX)) no(k);
      o[k] = v.map(l => [l[0], l[1]]);
    }
    else if (k === 'claims') o[k] = map(k, i => i !== '' && isDay(i), 1000);
    else if (k === 'prog') o[k] = map(k, nat, 1000);
    else if (k === 'live') o[k] = map(k, () => true, 200);
    // Khoa rieng cua tung tro hay am thanh (dvHist, music, vol...): giu nguyen, chi chan bang kich thuoc chung cua body
    else if (k !== '__proto__' && k !== 'tui') o[k] = v; // tui: do da doi, chi may chu ghi (quantri.js)
  }
  if (tooDeep(o, 40)) no('gốc'); // json_extract cua SQLite hong khi long qua sau
  return o;
}

function cleanPromo(x, promos) {
  if (!isObj(x)) bad();
  const s = (k, max) => { const v = x[k] ?? ''; if (typeof v !== 'string' || v.length > max) bad(); return v.trim(); };
  const old = x.id ? promos.find(p => p.id === x.id) : null;
  if (x.id && !old) throw new Err(404, 'Khuyến mãi này không còn nữa');
  const p = { id: old?.id ?? crypto.randomUUID(), on: x.on === true, type: s('type', 20), title: s('title', 60), desc: s('desc', 200), reward: s('reward', 20), amount: x.amount, start: s('start', 10), end: s('end', 10), code: '', game: '', goal: 1 };
  if (!p.title) bad('Nhập tên khuyến mãi.');
  if (!Object.hasOwn(PROMO_TYPES, p.type) || !Object.hasOwn(REWARDS, p.reward)) bad();
  if (!Number.isInteger(p.amount) || p.amount < 1 || p.amount > 100000) bad('Số lượng từ 1 đến 100.000.');
  if (!isDay(p.start) || !isDay(p.end)) bad('Ngày không hợp lệ.');
  if (p.start && p.end && p.end < p.start) bad('Ngày kết thúc phải sau ngày bắt đầu.');
  if (p.type === 'code') {
    p.code = s('code', 20).toUpperCase();
    if (!/^[A-Z0-9]{4,20}$/.test(p.code)) bad('Mã quà gồm 4 đến 20 chữ cái không dấu hoặc số.');
    if (promos.some(q => q.code === p.code && q.id !== p.id)) bad('Mã này đã dùng cho khuyến mãi khác.');
  }
  // Phan trinh bay va dieu kien cua su kien
  const chon = (k, o) => { const v = s(k, 10); if (!Object.hasOwn(o, v)) bad(); return v; }, so = (k, min, max, ten) => { const v = x[k] ?? 0; if (!Number.isInteger(v) || (v !== 0 && v < min) || v > max) bad(`${ten} từ ${min} đến ${max.toLocaleString('vi-VN')}.`); return v; };
  const gio = k => { const v = s(k, 5); if (v && !/^([01]\d|2[0-3]):[0-5]\d$/.test(v)) bad('Giờ không hợp lệ.'); return v; };
  Object.assign(p, { noi: chon('noi', SK_NOI), kieu: x.kieu ? chon('kieu', SK_KIEU) : 'anh', noidung: s('noidung', 1000), hinh: s('hinh', 64), toi: s('toi', 20), nut: s('nut', 30), dk: chon('dk', SK_DK), dkn: so('dkn', 1, 365, 'Số ngày'), gioihan: so('gioihan', 1, 1000, 'Số lần mỗi người'), suat: so('suat', 1, 1e6, 'Tổng số suất'), gioTu: gio('gioTu'), gioDen: gio('gioDen') });
  if (p.start && p.start === p.end && (p.gioDen || '23:59') < (p.gioTu || '00:00')) bad('Giờ kết thúc phải sau giờ bắt đầu.');
  if (p.hinh && !/^[0-9a-f]{40}$/.test(p.hinh)) bad('Hình không hợp lệ.');
  if (p.toi && !['checkin', 'spin', 'shop'].includes(p.toi) && !GAMES.some(g => g.id === p.toi)) bad();
  if (p.dk && !p.dkn) bad('Nhập số ngày của điều kiện.'); if (!p.dk) p.dkn = 0;
  if (p.type === 'code' && p.noi) bad('Mã quà không hiện ở cửa sổ hay bảng quảng cáo.');
  if (p.kieu !== 'anh') {
    if (p.type !== 'mission') bad('Bảng mức thưởng và danh sách nhiệm vụ chỉ dùng cho loại Nhiệm vụ chơi.');
    if (!Array.isArray(x.moc) || x.moc.length < 1 || x.moc.length > 9) bad('Cần từ 1 đến 9 mức hoặc nhiệm vụ.');
    p.moc = x.moc.map(m => {
      const o = { ten: typeof m?.ten === 'string' ? m.ten.trim() : '', game: p.kieu === 'nv' ? m?.game ?? '' : '', goal: m?.goal, reward: m?.reward, amount: m?.amount };
      if (o.ten.length > 60 || (o.game !== '' && !GAMES.some(g => g.id === o.game)) || typeof o.reward !== 'string' || !Object.hasOwn(REWARDS, o.reward)) bad();
      if (!Number.isInteger(o.goal) || o.goal < 1 || o.goal > 1e5) bad('Số ván mỗi mức từ 1 đến 100.000.'); if (!Number.isInteger(o.amount) || o.amount < 1 || o.amount > 100000) bad('Thưởng mỗi mức từ 1 đến 100.000.');
      return o;
    });
    if (p.kieu === 'muc' && p.moc.some((m, i) => i && m.goal <= p.moc[i - 1].goal)) bad('Các mức phải xếp số ván tăng dần.');
  }
  // Ma muc co dinh (config.js skMoc): muc cu giu so du bi chen, bo, doi cho; muc moi lay so chua tung dung, nen khong nhan lai duoc. mocCu giu so cua muc da bo
  const cu = [...(old?.moc ?? []).map((m, i) => ({ so: m.so ?? i + 1, game: m.game, goal: m.goal })), ...(old?.mocCu ?? [])], dung = new Set();
  if (p.moc) {
    const lay = (m, hop) => { const c = m.so === undefined && cu.find(y => !dung.has(y.so) && hop(y)); if (c) dung.add(m.so = c.so); };
    // Trang chi them hang o cuoi: chen muc thap thi nguoi ta go lai noi dung cac hang, so di theo hang chu khong theo muc. Nen tro va so van tin truoc so gui len
    const gui = (m, i) => y => y.so === x.moc[i]?.so, cung = m => y => y.game === m.game && y.goal === m.goal;
    p.moc.forEach((m, i) => lay(m, y => gui(m, i)(y) && cung(m)(y)));
    p.moc.forEach(m => lay(m, cung(m)));
    p.moc.forEach((m, i) => lay(m, gui(m, i))); // doi tro hay so van cua muc dang co
    let so = Math.max(0, ...cu.map(y => y.so));
    for (const m of p.moc) m.so ??= ++so;
  }
  const bo = cu.filter(y => !dung.has(y.so)); if (bo.length) p.mocCu = bo;
  if (p.type === 'mission') {
    p.game = s('game', 20); p.goal = x.goal;
    if (p.game && !GAMES.some(g => g.id === p.game)) bad();
    if (!Number.isInteger(p.goal) || p.goal < 1 || p.goal > 1000) bad('Số ván từ 1 đến 1.000.');
  }
  if (!old && promos.length >= 200) bad('Đã có quá nhiều khuyến mãi, hãy xóa bớt.');
  return p;
}

// ---- Mat khau, ten ----
// Bam mat khau ton 32 MB va chiem luong phu moi lan: chi chay vai viec cung luc, con lai xep hang, de do mat khau don dap khong lam nghen ca trang.
// Bon lan: 'quen' quan tri tu mang da tung vao (luon di truoc), 'qt' quan tri tu mang la, 'dn' dang nhap va doi mat khau, 'dk' dang ky. Dang ky chi duoc 1 trong 5 luot khi hai lan kia con nguoi, nen dang ky ao don dap khong chan nguoi dang nhap.
// Moi lan co cho rieng: tran lan nay khong lam lan kia bi tu choi.
// Trong mot lan moi mang mot luot (mang nao dong thi chi cham mang do), cung mang thi ai truoc duoc truoc. Uoc phai cho qua choToiDa thi tu choi ngay kem so giay nen thu lai
const LUOT_BAM = [['qt', 'dn', 'dk'], ['dn', 'qt', 'dk'], ['qt', 'dn', 'dk'], ['dn', 'qt', 'dk'], ['dk', 'dn', 'qt']];
const MOT_MINH = 100;
function taoHang(chay, { dongThoi, choToiDa = 25000 }) {
  const lan = { quen: new Map(), qt: new Map(), dn: new Map(), dk: new Map() }, so = { quen: 0, qt: 0, dn: 0, dk: 0 }; let dang = 0, nhip = 0, tb = 100; // tb: mot lan bam mat bao nhieu ms, do theo may dang chay
  // Cho bao lau: khi lan khac cung dong thi lan nay chi duoc PHAN luot, khong lau hon ca hang cong lai
  const PHAN = { quen: 1, qt: .4, dn: .4, dk: .2 }, uoc = l => (dang + Math.min(so.quen + so.qt + so.dn + so.dk, so.quen + so[l] / PHAN[l])) * tb / dongThoi;
  function xem(l, mang = '', toiDa = Infinity) { // goi truoc khi tru luot thu, captcha...: bi tu choi vi dong thi khong mat gi
    // toiDa: so lenh cho cua mot mang khi co mang khac cung cho, hay hang gan day. Mot minh thi duoc toi MOT_MINH, vi mang 4G hay quan chung mot dia chi co rat nhieu nguoi
    const u = uoc(l), dong = u > choToiDa * .8 || Object.values(lan).some(m => m.size > (m.has(mang) ? 1 : 0));
    if (u <= choToiDa && (lan[l].get(mang)?.length ?? 0) < (dong ? toiDa : Math.max(toiDa, MOT_MINH))) return;
    throw new Err(503, 'Đang có nhiều người cùng vào. Đợi vài giây rồi thử lại.', { cho: Math.min(15, Math.max(2, Math.ceil(u / 2000))) });
  }
  function lay() {
    const l = so.quen ? 'quen' : LUOT_BAM[nhip++ % 5].find(x => so[x]); if (!l) return null;
    const [mang, ds] = lan[l].entries().next().value, v = ds.shift(); so[l]--; lan[l].delete(mang); if (ds.length) lan[l].set(mang, ds); // xep mang nay xuong cuoi
    return v;
  }
  function tiep() {
    for (let v; dang < dongThoi && (v = lay());) {
      v.res?.off('close', v.bo); dang++; const t = performance.now();
      chay(...v.a).then(v.ok, v.no).finally(() => { dang--; tb += (performance.now() - t - tb) / 10; tiep(); });
    }
  }
  return {
    xem,
    them(l, mang, a, { toiDa, res } = {}) { // res: khach dong trang trong luc cho thi bo khoi hang, khong bam uong
      xem(l, mang, toiDa);
      return new Promise((ok, no) => {
        const v = { a: [].concat(a), ok, no, res, bo: () => { const ds = lan[l].get(mang), i = ds?.indexOf(v) ?? -1; if (i < 0) return; ds.splice(i, 1); so[l]--; if (!ds.length) lan[l].delete(mang); no(new Err(499, 'Khách đã đóng kết nối.')); } };
        if (!lan[l].has(mang)) lan[l].set(mang, []); lan[l].get(mang).push(v); so[l]++; res?.once('close', v.bo); tiep();
      });
    },
  };
}
// Chua lai it nhat mot luong phu (libuv co 4) cho doc tep va nen, va mot nhan cho vong lap chinh
const BAM = taoHang((pass, salt) => scrypt(pass, salt, 32, { N: 32768, r: 8, p: 1, maxmem: 128 * 1024 * 1024 }), { dongThoi: Math.min(3, Math.max(2, require('node:os').availableParallelism() - 1)) });
const hashPass = async (pass, salt, { lan = 'dn', mang = '', ...o } = {}) => BAM.them(lan, mang, [pass.normalize('NFKC'), salt], o);
const DUMMY = crypto.randomBytes(16);
async function checkPass(pass, row, o) { // ten khong ton tai van bam mot lan de thoi gian tra loi nhu nhau
  const h = await hashPass(pass, row?.salt ?? DUMMY, o);
  return !!row && crypto.timingSafeEqual(h, row.hash);
}
function cleanName(v) {
  const n = typeof v === 'string' ? v.normalize('NFKC').trim() : '';
  if (!/^[\p{Script=Latin}0-9_]{3,20}$/u.test(n)) bad('Tên gồm 3 đến 20 chữ cái, số hoặc dấu gạch dưới.');
  return n;
}
function cleanPass(v, min = 8) {
  if (typeof v !== 'string' || v.length < min || v.length > 128) bad(`Mật khẩu từ ${min} đến 128 ký tự.`);
  return v;
}
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

// ---- Co so du lieu ----
// Dau cua tung co so du lieu (PRAGMA application_id). Du lieu Live co tu truoc khi co dau thi mang so 0, mo lan dau se duoc dong dau
const DAU_DEV = 0x4f564456, DAU_LIVE = 0x4f564c56;
// tuy: { laDev, soCai, noiLai }, hay true/false la laDev nhu truoc. soCai: ham moSoCai (socai.js); DEV mac dinh lay openDb.soCai do dev.js gan vao, LIVE khong truyen thi khong co so cai.
// noiLai: so cai vua bi tat mot thoi gian, vi doi trong luc do ghi la 'luc_tat'
// giuChip: true/false thi trang thai ghi trong du lieu phai dung nhu vay (chuyenvi.js), khong thi tu choi mo; khong truyen thi khong xet (lenh go tay khong dong toi vi)
const giuChipLuc = q => q("SELECT 1 FROM sqlite_master WHERE name = 'giu_chip'").get() ? !!q('SELECT bat FROM giu_chip').get()?.bat : null; // null: chua bat lan nao
function openDb(dir, tuy = false) {
  const { laDev = false, soCai = laDev ? openDb.soCai : null, noiLai = false, giuChip } = tuy !== null && typeof tuy === 'object' ? tuy : { laDev: !!tuy };
  // Khoi phuc bang cong cu dieu khien (may-chu/kho.js) bi ngat luc dang doi tep: mo ngay thi SQLite tao tep rong va xoa nhat ky -wal con lai cua du lieu cu
  const doDang = path.join(dir, 'dang-khoi-phuc.json');
  if (fs.existsSync(doDang)) throw new Err(409, `Lần khôi phục dữ liệu trước bị ngắt giữa chừng nên chưa mở được, để không mất dữ liệu cũ. Mở công cụ điều khiển (node may-chu/dieu-khien.js) rồi bấm Bật ở máy này: công cụ tự xếp lại dữ liệu rồi mở máy chủ. Đừng tự xóa tệp ${doDang}`);
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(path.join(dir, 'omegavi.db'));
  // Ban Live khong mo co so du lieu Dev, ban Dev khong mo co so du lieu Live
  db.exec('PRAGMA busy_timeout=5000');
  const dau = db.prepare('PRAGMA application_id').get().application_id, can = laDev ? DAU_DEV : DAU_LIVE;
  if (dau !== can) {
    if (dau || (laDev && db.prepare('SELECT 1 FROM sqlite_master').get())) {
      db.close();
      throw new Err(400, dau === DAU_DEV ? 'Đây là cơ sở dữ liệu Dev, máy chủ thường không mở. Dùng: node dev.js' : laDev ? 'Cơ sở dữ liệu này không có dấu Dev, công cụ Dev không mở.' : 'Tệp này không phải cơ sở dữ liệu của OmegaVI.');
    }
    db.exec(`PRAGMA application_id = ${can}`);
  }
  db.exec(`PRAGMA busy_timeout=5000; PRAGMA journal_mode=WAL; PRAGMA synchronous=NORMAL; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt BLOB NOT NULL, hash BLOB NOT NULL, locked INTEGER NOT NULL DEFAULT 0, w TEXT NOT NULL, ver INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL, seen INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS admins(id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, key TEXT NOT NULL UNIQUE, salt BLOB NOT NULL, hash BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, kind TEXT NOT NULL, uid INTEGER NOT NULL, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS sessions_uid ON sessions(kind, uid);
    CREATE TABLE IF NOT EXISTS claims(pid INTEGER NOT NULL REFERENCES players(id), promo TEXT NOT NULL, slot TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY(pid, promo, slot));
    CREATE INDEX IF NOT EXISTS claims_promo ON claims(promo);
    CREATE TABLE IF NOT EXISTS plays(game TEXT PRIMARY KEY, n INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS audit(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, admin TEXT NOT NULL, action TEXT NOT NULL, detail TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS nghi_van(pid INTEGER NOT NULL, ma TEXT NOT NULL, ngay TEXT NOT NULL, n INTEGER NOT NULL, dau INTEGER NOT NULL, cuoi INTEGER NOT NULL, nd TEXT NOT NULL, chip INTEGER NOT NULL, PRIMARY KEY(pid, ma, ngay));
    CREATE TRIGGER IF NOT EXISTS audit_upd BEFORE UPDATE ON audit BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END;
    CREATE TRIGGER IF NOT EXISTS audit_del BEFORE DELETE ON audit BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END;`);
  const cache = new Map();
  // So tong co the vuot 2^53 (vi do nguoi choi khai): doc kieu BigInt roi doi ve Number (lam tron) thay vi nem loi lam sap trang quan tri
  const doi = r => { if (r) for (const k in r) if (typeof r[k] === 'bigint') r[k] = Number(r[k]); return r; };
  const q = sql => { let s = cache.get(sql); if (!s) { const g = db.prepare(sql); g.setReadBigInts(true); cache.set(sql, s = { get: (...a) => doi(g.get(...a)), all: (...a) => g.all(...a).map(doi), run: (...a) => doi(g.run(...a)) }); } return s; };
  // Hai may chu khac co tren cung du lieu (may kia mo dung luc dang chuyen, chuyenvi.js): moi giao dich cua LIVE doc lai dong giu_chip, khac luc mo thi tu choi. luc: bat roi tat tron mot vong cung lo ra.
  // Chua co bang thi chi doc so hieu cau truc (schema_version), doi moi tim bang
  let hieu = null, dong = '', luc; const cheDo = { khiLech: null, bao: 0 };
  const docCheDo = () => {
    if (!dong) { const h = q('PRAGMA schema_version').get().schema_version; if (h === hieu) return ''; hieu = h; if (giuChipLuc(q) === null) return ''; }
    const x = q('SELECT bat, luc FROM giu_chip').get(); return dong = `${x?.bat}|${x?.luc}`;
  };
  const tx = fn => {
    let lech = false; db.exec('BEGIN IMMEDIATE');
    try { if (luc !== undefined && docCheDo() !== luc) { lech = true; throw new Err(503, 'Máy chủ gặp lỗi, thử lại sau'); } const r = fn(); db.exec('COMMIT'); return r; }
    catch (e) { db.exec('ROLLBACK'); if (lech && Date.now() - cheDo.bao > 60000) { cheDo.bao = Date.now(); try { cheDo.khiLech?.(); } catch (x) { console.error(x); } } throw e; }
  };
  if (giuChip !== undefined && !!giuChipLuc(q) !== giuChip) {
    db.close(); throw new Err(409, `Dữ liệu đang ở chế độ ${giuChip ? 'trình duyệt giữ chip nhưng MAY_CHU_GIU_CHIP đang bật' : 'máy chủ giữ chip nhưng MAY_CHU_GIU_CHIP đang tắt'}. Chạy node server.js (không kèm lệnh) để chuyển, hoặc đặt lại cờ như cũ.`);
  }
  cheDo.nhan = () => { luc = docCheDo(); }; // chuyenvi.js goi sau khi chinh no vua doi
  if (giuChip !== undefined) cheDo.nhan();
  if (!q('SELECT 1 FROM config').get()) {
    // Ma trong config.js ai cung doc duoc, nen may chu tu sinh ma khac; xem ma trong trang quan tri
    const promos = DEFAULT_CFG.promos.map(p => p.type === 'code' ? { ...p, code: crypto.randomBytes(4).toString('hex').toUpperCase() } : p);
    q('INSERT OR IGNORE INTO config VALUES(1, ?)').run(JSON.stringify({ off: [], promos }));
  }
  // Phien: may nao, lan cuoi dung luc nao (de quan tri bo quen thi tu het phien)
  const cot = new Set(q("SELECT name FROM pragma_table_info('sessions')").all().map(x => x.name));
  for (const [k, kieu] of [['seen', 'INTEGER'], ['ip', 'TEXT']]) if (!cot.has(k)) db.exec(`ALTER TABLE sessions ADD COLUMN ${k} ${kieu}`);
  const so = soCai ? soCai({ db, q, tx, noiLai }) : { tx };
  return { db, q, cheDo, ...so, ...PT.noiNhatKy({ db, q, tx: so.tx, dir }) };
}
// Danh sach nghi van: moi nguoi, moi loai, moi ngay mot dong va dem so lan, nen gui don dap cung khong lam day o dia
function ghiNghi({ q }, pid, ds) {
  for (const { ma, nd, chip } of ds) q(`INSERT INTO nghi_van VALUES(?, ?, ?, 1, ?, ?, ?, ?) ON CONFLICT(pid, ma, ngay) DO UPDATE SET n = n + 1, cuoi = excluded.cuoi, nd = excluded.nd, chip = MAX(-9e15, MIN(9e15, chip + excluded.chip))`).run(pid, ma, day(), Date.now(), Date.now(), nd.slice(0, 300), chip);
}
const docNghi = ({ q }, n = 100) => q('SELECT v.*, p.name FROM nghi_van v LEFT JOIN players p ON p.id = v.pid ORDER BY v.cuoi DESC, v.rowid DESC LIMIT ?').all(n).map(({ pid, name, ...v }) => ({ pid, ten: name ?? `#${pid}`, ...v }));
async function setAdmin({ q, tx, audit }, name, pass) {
  name = cleanName(name); cleanPass(pass, 10);
  const salt = crypto.randomBytes(16), hash = await hashPass(pass, salt), key = name.toLowerCase();
  return tx(() => {
    const old = q('SELECT id FROM admins WHERE key = ?').get(key);
    if (old) { q('UPDATE admins SET salt = ?, hash = ? WHERE id = ?').run(salt, hash, old.id); q("DELETE FROM sessions WHERE kind = 'a' AND uid = ?").run(old.id); }
    else q('INSERT INTO admins(name, key, salt, hash) VALUES(?, ?, ?, ?)').run(name, key, salt, hash);
    audit('(dòng lệnh)', old ? 'Đặt lại mật khẩu quản trị' : 'Tạo quản trị', name);
    return !old;
  });
}

// ---- Gioi han so lan thu (trong bo nho, tinh theo cua so thoi gian) ----
// Moi loai khoa (phan truoc dau ':') mot ngan rieng: loai ai cung tao duoc hang loat bang nhieu mang (ip, sk, r...) co day cung khong day bo dem dang nhap sai, hai lop ra
function limiter() {
  const ngan = new Map(), lay = key => { const i = key.indexOf(':'), k = i < 0 ? '' : key.slice(0, i); let m = ngan.get(k); if (!m) ngan.set(k, m = new Map()); return m; };
  return {
    take(key, max, ms) {
      const m = lay(key), now = Date.now(); let e = m.get(key);
      if (!e || e.until < now) {
        if (m.size > 20000) for (const [k, v] of m) if (v.until < now || m.size > 20000) m.delete(k);
        m.set(key, e = { n: 0, until: now + ms });
      }
      if (e.n >= max) throw new Err(429, `Thử quá nhiều lần. Đợi ${Math.ceil((e.until - now) / 60000)} phút rồi thử lại.`);
      e.n++;
    },
    dem: key => { const e = lay(key).get(key); return e && e.until >= Date.now() ? e.n : 0; },
    refund(key) { const e = lay(key).get(key); if (e?.n) e.n--; },
  };
}

function create({ dir = path.join(ROOT, 'data'), https = false, hosts = [], limits = {}, dev = null, noHu = false, live: caiLive = {}, proxy = false, bat2Lop = https, inRa = false, guiNgoai = null, saoLuuGio = 0, giuChip = false, captcha = false, mayChu = taoMayChu({ dir, laDev: !!dev }) } = {}) { // mayChu: may-chu.json trong thu muc du lieu (cauhinh-may.js).
/*{DEV*/  const GAMES = dev ? TRO_DU : TRO_DU.filter(g => !g.chiDev); // chay thang tu kho ma khong co dev: an tro chi co o DEV
/*LIVE:}*/  // dev: chi dev.js truyen vao. captcha: LIVE hoi captcha luc dang ky khi can (CAPTCHA_DANG_KY); ban DEV co cong tac rieng o dev.js. giuChip: LIVE may chu giu chip (MAY_CHU_GIU_CHIP), mac dinh tat
  if (giuChip && dev) throw new Err(400, 'giuChip chỉ dành cho bản LIVE: bản DEV đã giữ chip ở máy chủ.');
  const store = openDb(dir, dev ? { laDev: true } : { giuChip: !!giuChip, ...(giuChip && { soCai: require('./socai.js').moSoCai }) }), { q, tx, audit } = store, lim = limiter();
  const LIM = { register: mayChu.mo.dangKyMoiGio, login: 5, loginIp: 30, loginName: 50, code: 10, codeIp: 40, hai: 8, ip: dev ? Infinity : 6000, nguoi: dev ? Infinity : 900, bamMang: dev ? Infinity : 30, phienChoi: 10, nghiQt: 60, hanMuc: 2e6, canDuyet: 1e7, sucKhoe: 30, baoChinh: 1e7, baoThang: 1e7, baoSai: 200, baoDangKy: 8, trung: 5, trungNgay: 15, loi: 20, loiChung: 300, loiDong: 500, ...limits }; // loi, loiChung: so loi trang nhan moi phut cua mot mang, cua ca may chu; loiDong: tran so dong (nhatloi.js); ip, nguoi: so lenh API moi phut; nghiQt: phut; sucKhoe: so lan goi /api/suckhoe moi phut cua mot mang; bamMang: so lan bam mat khau cung cho cua mot mang khi co mang khac cung cho (taoHang)
  const MOI = dev ? 'DEV' : 'LIVE'; // co moi truong, hien o trang quan tri, trang Dev va API trang thai
  // Trinh duyet dung chung cookie cho moi cong cua localhost: ban Dev dat ten rieng de khong da phien cua ban Live
  const DUOI = dev ? '_dev' : '', COOKIE = { p: ['ov_choi' + DUOI, '/api', 30 * DAY], a: ['ov_quantri' + DUOI, '/api/admin', DAY / 2] };
  const moLuc = Date.now(), baoTri = () => { const chu = mayChu.baoTri(); if (chu) throw new Err(403, chu, { baoTri: true }); }; // goi truoc khi nhan cuoc, nap moi. 403 nhu tro tam dong: trinh duyet khong tu gui lai
  let khoaVi = dev?.khoaVi; // cac muc trinh duyet duoc luu khi vi khoa
  const tungGiu = !dev && giuChipLuc(q) === false; // da bat roi tat: con tab mo tu luc bat, chi gui cai dat
  const cfg = () => JSON.parse(q('SELECT json FROM config').get().json);
  // DEV: dau cua tung su kien de biet nguoi khac vua sua tu luc mo trang. Khong luu vao cau hinh: cleanPromo bo truong la
  const cheSk = p => JSON.stringify(p.code ? { ...p, code: '(đã che)' } : p); // nhat ky: ai doc duoc nhat ky cung khong lay duoc ma qua
  const coSo = p => p.moc ? { ...p, moc: p.moc.map((m, i) => ({ ...m, so: m.so ?? i + 1 })) } : p; // muc luu tu truoc: dua so cho trang de gui lai dung
  const voiDau = k => ({ ...k, promos: k.promos.map(p => ({ ...coSo(p), ...(dev && { cu: PT.dauSk(p) }) })) });
  const setCfg = c => q('UPDATE config SET json = ?').run(JSON.stringify(c));
  // Su kien het suat: dem lai nhieu nhat 5 giay mot lan, vi moi nguoi hoi cau hinh moi phut
  let hetSk = { luc: 0, ds: {} };
  const het = p => { if (!p.suat) return false; if (Date.now() - hetSk.luc > 5000) hetSk = { luc: Date.now(), ds: {} }; return hetSk.ds[p.id] ??= q('SELECT COUNT(*) n FROM claims WHERE promo = ?').get(p.id).n >= p.suat; };
  const dongTro = (c = cfg()) => dev ? [...new Set([...c.off, ...them.flatMap(x => x.ngungTro?.() ?? [])])] : c.off; // DEV: ca tro tu ngung vi tra lech (dev/caudao.js)
  const publicCfg = () => {
    const c = cfg();
    const ra = { off: dongTro(c), feat: c.feat || [], promos: c.promos.filter(p => live(p) && p.type !== 'code').map(p => het(p) ? { ...p, het: true } : p), ...qt.cong() };
    return qt.phat.cong ? qt.phat.cong(ra) : ra; // DEV: muc phat do quan tri dat (phat-dev.js)
  };

  // --- phien ---
  const token = (c, kind) => (c.req.headers.cookie || '').split(/;\s*/).find(x => x.startsWith(COOKIE[kind][0] + '='))?.slice(COOKIE[kind][0].length + 1);
  const setCookie = (c, kind, val, age) => c.res.setHeader('Set-Cookie', `${COOKIE[kind][0]}=${val}; Path=${COOKIE[kind][1]}; Max-Age=${age}; HttpOnly; SameSite=Strict${https ? '; Secure' : ''}`);
  function endSession(c, kind) { const t = token(c, kind); if (t) q('DELETE FROM sessions WHERE token = ?').run(sha(t)); setCookie(c, kind, '', 0); }
  function startSession(c, kind, uid) {
    endSession(c, kind);
    q('DELETE FROM sessions WHERE expires < ?').run(Date.now());
    const t = crypto.randomBytes(32).toString('base64url'), ms = COOKIE[kind][2];
    q('INSERT INTO sessions(token, kind, uid, expires, seen, ip) VALUES(?, ?, ?, ?, ?, ?)').run(sha(t), kind, uid, Date.now() + ms, Date.now(), c.ip);
    if (kind === 'p') q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?1 AND rowid NOT IN (SELECT rowid FROM sessions WHERE kind = 'p' AND uid = ?1 ORDER BY rowid DESC LIMIT ?2)").run(uid, LIM.phienChoi);
    if (kind === 'p') nhoMang(uid, PT.mang(c.ip));
    setCookie(c, kind, t, ms / 1000);
  }
  // Phien quan tri khong dung qua nghiQt phut thi het, du chua toi 12 gio
  const uidOf = (c, kind) => {
    const t = token(c, kind), now = Date.now(), s = t && q('SELECT uid, seen FROM sessions WHERE token = ? AND kind = ? AND expires > ?').get(sha(t), kind, now); if (!s) return undefined;
    if (kind === 'p') { const m = PT.mang(c.ip); if (now - lucQuen(s.uid, m) > DAY) nhoMang(s.uid, m); } // con dung thi con quen, khong doi toi lan dang nhap sau
    if (kind === 'a') { if (s.seen && now - s.seen > LIM.nghiQt * 60000) { q('DELETE FROM sessions WHERE token = ?').run(sha(t)); return undefined; } if (!s.seen || now - s.seen > 30000) q('UPDATE sessions SET seen = ? WHERE token = ?').run(now, sha(t)); }
    return s.uid;
  };
  const playerOf = c => { const id = uidOf(c, 'p'); return id && q('SELECT * FROM players WHERE id = ? AND locked = 0').get(id); };
  const adminOf = c => { const id = uidOf(c, 'a'); return id && q('SELECT id, name, vai FROM admins WHERE id = ?').get(id); };

  // Mang ma quan tri dang nhap thanh cong trong 30 ngay qua: co lan bam rieng, va khong dinh tran chung theo ten, de nguoi co nhieu mang khong khoa duoc quan tri o ngoai. Khong tra ra dau ca
  const QUEN = 30 * DAY, quenQt = new Map(); // mang -> lan vao gan nhat; xet han luc dung, vi may co the chay nhieu thang khong mo lai
  for (const x of q("SELECT at, detail FROM audit WHERE action = 'Đăng nhập' AND at > ? ORDER BY id DESC LIMIT 2000").all(Date.now() - QUEN)) { const k = x.detail.startsWith('Từ ') && PT.mang(x.detail.slice(3)); if (k && !quenQt.has(k)) quenQt.set(k, x.at); }
  // Goi truoc khi tru luot thu, captcha: hang dong thi 503 ngay, khong mat gi. Tra ve cac thu checkPass, hashPass can de xep dung lan, dung mang
  function xepBam(c, kind) { const mang = PT.mang(c.ip), lan = kind === 'dk' ? 'dk' : kind !== 'a' ? 'dn' : Date.now() - (quenQt.get(mang) ?? -Infinity) < QUEN ? 'quen' : 'qt'; BAM.xem(lan, mang, LIM.bamMang); return { lan, mang, toiDa: LIM.bamMang, res: c.res }; }

  // --- dang nhap: dem truoc khi bam de gui song song khong lach duoc ---
  // Luot cua mang (loginIp) gom ca lenh dang cho bam. Ca quan ca phe vao dung cung luc thi het luot vi dang cho chu khong vi sai: bao 503 kem so giay, trang tu thu lai.
  // Khong nhan them lenh nao nen tong so lan bam chua biet dung sai van khong qua loginIp. Mang da sai tu nua muc tro len thi van 429
  const dangVao = new Map(), CHO_VAO = 3;
  // Mang nguoi choi da vao trong 30 ngay: khong dinh tran sai chung theo ten, de nguoi la go sai lien tuc khong khoa duoc cho dang nhap cua ho. Van con tran theo mang va theo cap mang + ten.
  // Gan voi muoi cua mat khau: doi hay dat lai mat khau thi quen het. Chi o bo nho, moi nguoi 10 mang; mo lai may thi lay tu cac phien con han (da dang xuat thi khong con dau)
  const quenNg = new Map(), muoiCua = pid => { const r = q('SELECT salt FROM players WHERE id = ?').get(pid); return r && Buffer.from(r.salt).toString('base64'); };
  function nhoMang(pid, mang) {
    const muoi = muoiCua(pid); if (!muoi) return; /* phien khong con chu: du lieu sua tay, khoi phuc lech */ let x = quenNg.get(pid); if (x?.muoi !== muoi) x = { muoi, ds: new Map() };
    x.ds.delete(mang); x.ds.set(mang, Date.now()); if (x.ds.size > 10) x.ds.delete(x.ds.keys().next().value);
    quenNg.delete(pid); quenNg.set(pid, x); if (quenNg.size > 20000) quenNg.delete(quenNg.keys().next().value);
  }
  const lucQuen = (pid, mang) => quenNg.get(pid)?.ds.get(mang) ?? -Infinity;
  const mangQuen = (row, mang) => Date.now() - lucQuen(row.id, mang) < QUEN && quenNg.get(row.id).muoi === Buffer.from(row.salt).toString('base64');
  for (const s of q("SELECT uid, ip FROM sessions WHERE kind = 'p' AND ip IS NOT NULL AND expires > ? ORDER BY expires DESC LIMIT 20000").all(Date.now()).reverse()) nhoMang(s.uid, PT.mang(s.ip));
  async function login(c, kind) {
    const { name, pass } = c.body;
    if (typeof name !== 'string' || typeof pass !== 'string' || name.length > 60 || pass.length > 128) bad('Sai tên hoặc mật khẩu.');
    const key = name.normalize('NFKC').trim().toLowerCase();
    const bam = xepBam(c, kind), table = kind === 'p' ? 'players' : 'admins', row = q(`SELECT * FROM ${table} WHERE key = ?`).get(key);
    const quen = bam.lan === 'quen' || kind === 'p' && !!row && mangQuen(row, bam.mang);
    const keys = [[`${kind}ip:${PT.mang(c.ip)}`, LIM.loginIp], [`${kind}ni:${PT.mang(c.ip)}:${key}`, LIM.login], ...(quen ? [] : [[`${kind}n:${key}`, LIM.loginName]])];
    const kIp = keys[0][0], cho = dangVao.get(kIp) ?? 0, daDung = lim.dem(kIp);
    if (daDung >= LIM.loginIp && (daDung - cho) * 2 < LIM.loginIp) throw new Err(503, 'Đang có nhiều người cùng vào. Đợi vài giây rồi thử lại.', { cho: CHO_VAO });
    keys.forEach(([k, n]) => lim.take(k, n, 15 * 60000));
    dangVao.set(kIp, cho + 1); let dung;
    try { dung = await checkPass(pass, row, bam); } catch (e) { if (e instanceof Err) keys.forEach(([k]) => lim.refund(k)); throw e; } // chua bam (hang day, khach dong trang) thi chua doan duoc gi
    finally { const n = dangVao.get(kIp) - 1; if (n) dangVao.set(kIp, n); else dangVao.delete(kIp); }
    if (!dung) {
      pt.nguoiSai(); if (kind === 'a' && row) { audit(row.name, 'Đăng nhập sai', `Từ ${c.ip}`); pt.saiQuanTri(c, row.name); }
      throw new Err(401, 'Sai tên hoặc mật khẩu.');
    }
    keys.forEach(([k]) => lim.refund(k));
    const now = q(`SELECT * FROM ${table} WHERE id = ?`).get(row.id); // doc lai: co the vua bi khoa hay doi mat khau
    if (!now || Buffer.compare(now.hash, row.hash)) throw new Err(401, 'Sai tên hoặc mật khẩu.');
    if (now.locked) throw new Err(403, 'Tài khoản này đang bị khóa.');
    if (kind === 'p') them.forEach(x => x.chanVao?.(now)); // DEV: tai khoan bao bi chiem (khoiphuc.js)
    if (kind === 'a') { pt.kiem2(now, c.body.ma); pt.sauDangNhap(c, now); }
    startSession(c, kind, row.id);
    return now;
  }

  // --- thong bao no hu ---
  // Giu trong bo nho, moi tin 60 giay. Ban Live mac dinh TAT vi ket qua van con do trinh duyet khai: chi bat (noHu: true)
  // cho van ma chinh may chu rut ket qua, va chi may chu goi phatNoHu(). Khong co duong API nao de trinh duyet phat tin.
  const coTin = !!dev || noHu === true, tin = [];
  let mocTin = Date.now();
  function phatNoHu({ ten, tro, chip }) {
    if (!coTin || typeof ten !== 'string' || !ten || !GAMES.some(g => g.id === tro) || !Number.isSafeInteger(chip) || chip <= 0) return false;
    mocTin = Math.max(mocTin + 1, Date.now());
    tin.push({ id: mocTin, ten: ten.slice(0, 40), tro, chip });
    if (tin.length > 20) tin.shift();
    return true;
  }

  // --- ban luu ---
  const soNhan = pid => { const l = cfg().promos.filter(p => p.gioihan && live(p)); return l.length ? Object.fromEntries(l.map(p => [p.id, q('SELECT COUNT(*) n FROM claims WHERE pid = ? AND promo = ?').get(pid, p.id).n])) : undefined; };
  const full = p => ({ user: { id: p.id, name: p.name, tao: new Date(p.created).toLocaleDateString('sv'), nhan: soNhan(p.id) }, ver: p.ver, w: JSON.parse(p.w), ...(giuChip && { khoaVi, ban: BAN }) }); // khoaVi, ban: tab mo tu truoc khi bat biet ngay luc dang nhap hay gap 409
  // uid di kem de tab con giu nguoi cu khong ghi sang nguoi vua dang nhap o tab khac
  function mine(c) {
    if (c.body.uid !== c.player.id) throw new Err(409, 'Bạn vừa đổi tài khoản ở tab khác.', { other: true });
    if (c.body.ver !== c.player.ver) throw new Err(409, 'Tiến độ vừa được cập nhật ở nơi khác.', full(c.player));
    return JSON.parse(c.player.w);
  }
  // seen la lan cuoi chinh nguoi do thao tac (khoiphuc.js va soi.js dua vao). Quan tri hay nguoi khac dong toi vi thi khong doi seen, chi tang ver de trinh duyet dong bo
  const chinhChu = new WeakSet(); // c.player cua yeu cau dang chay
  function putW(p, w) {
    q('UPDATE players SET w = ?, ver = ver + 1, seen = COALESCE(?, seen) WHERE id = ?').run(JSON.stringify(w), chinhChu.has(p) || p.loai === 'may' ? Date.now() : null, p.id);
    return p.ver + 1;
  }
  function countPlays(was, w) { // log xep moi truoc, nen dem dung so van tang them
    const n = Math.min(Math.max(0, w.played - was), w.log.length);
    for (const [g] of w.log.slice(0, n)) if (GAMES.some(x => x.id === g)) q('INSERT INTO plays VALUES(?, 1) ON CONFLICT(game) DO UPDATE SET n = n + 1').run(g);
  }
  // Qua tran thi tu choi ca lenh (giao dich huy, qua van con de nhan sau): cat bot thi mat qua ma so cai van ghi du. Diem: tong ba loai nam chung mot dong so
  function give(w, reward, amount) { const k = { chip: 'chip', point: 'free', spin: 'spins' }[reward]; if (!nat((reward === 'point' ? w.free + w.paid + w.locked : w[k]) + amount)) bad('Ví đã quá lớn.'); w[k] += amount; }
  // Phat thuong: chay trong mot giao dich, moi (nguoi, qua, ngay hay muc) chi co mot dong trong claims nen gui song song khong nhan hai lan
  function claim(c, promo, moc) {
    const p = c.player, ds = skMoc(promo), m = ds.length > 1 || promo.moc?.length ? ds.find(x => x.ma === moc) : ds[0]; if (!m) bad();
    const slot = `${promo.type === 'daily' ? day() : ''}${m.ma === promo.id ? '' : m.ma.slice(promo.id.length)}`;
    if (q('SELECT 1 FROM claims WHERE pid = ? AND promo = ? AND slot = ?').get(p.id, promo.id, slot)) throw new Err(400, promo.type === 'code' ? 'Bạn đã dùng mã này' : 'Bạn đã nhận quà này rồi');
    if (promo.gioihan && q('SELECT COUNT(*) n FROM claims WHERE pid = ? AND promo = ?').get(p.id, promo.id).n >= promo.gioihan) throw new Err(400, 'Bạn đã nhận đủ số lần của sự kiện này');
    if (promo.suat && q('SELECT COUNT(*) n FROM claims WHERE promo = ?').get(promo.id).n >= promo.suat) throw new Err(400, 'Sự kiện này đã hết suất');
    const w = mine(c);
    if (m.goal && (w.prog[m.tien] || 0) < m.goal) throw new Err(400, 'Bạn chưa chơi đủ số ván');
    if (!skDuDk(promo, { tao: new Date(p.created).toLocaleDateString('sv'), day: w.day, streak: w.streak })) throw new Err(400, 'Bạn chưa đủ điều kiện nhận');
    qt.phat.sk?.(p.id, promo, m); // DEV: muc va tran phat (phat-dev.js)
    q('INSERT INTO claims VALUES(?, ?, ?, ?)').run(p.id, promo.id, slot, day());
    w.claims[m.ma] = day(); give(w, m.reward, m.amount); qt.nhanQua(p.id, promo, slot, m);
    return { ver: putW(p, w), km: promo.id, nhan: promo.gioihan ? q('SELECT COUNT(*) n FROM claims WHERE pid = ? AND promo = ?').get(p.id, promo.id).n : undefined, id: m.ma, day: day(), reward: m.reward, amount: m.amount };
  }

  // --- den xanh, vang, do o trang tong quan: chi doc so da co, moi den chi gui cho vai mo duoc muc chi tiet cua no. xam: ban nay khong co hoac chua du so, KHONG phai la on ---
  let nhoLive = { luc: 0, n: 0 }; // casino.kiem() doc ca 30 ngay cuoc: nhieu nhat 5 phut mot lan
  const coBang = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
  function banSao() { // luc cua ban sao luu moi nhat, tinh theo ten tep nhu saoluu.js; 0 la chua co ban nao
    let ds = []; try { ds = fs.readdirSync(path.join(dir, 'sao-luu')); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    return ds.reduce((m, f) => { const x = /^(?:tu-dong|omegavi)-(\d{4}-\d\d-\d\d)T(\d\d)-(\d\d)-(\d\d)-(\d{3})Z\.db$/.exec(f), t = x ? Date.parse(`${x[1]}T${x[2]}:${x[3]}:${x[4]}.${x[5]}Z`) : 0; return t > m && t <= Date.now() ? t : m; }, 0);
  }
  const DEN = [ // ma, duong ma vai phai co, ham tra ve { muc, chu }
    ['so', 'GET overview', now => {
      if (now - nhoLive.luc > 5 * 60000) nhoLive = { luc: now, n: casino.kiem().length };
      const n = Object.fromEntries(['nguoi', 'may'].map(l => [l, q('SELECT TOTAL(chip <> so_chip - cho - live OR diem <> so_diem) n FROM so_du WHERE loai = ?').get(l).n]));
      if (coBang('dung_cuoc') && q('SELECT co FROM dung_cuoc').get()?.co) return { muc: 'do', chu: 'Sổ chip lệch, máy chủ đang ngừng nhận cược.' };
      if (nhoLive.n) return { muc: 'do', chu: `Sổ Casino Live lệch ${nhoLive.n} chỗ.` };
      if (n.may) return { muc: 'do', chu: `${n.may} tài khoản máy có ví khác sổ.` };
      return n.nguoi ? { muc: 'vang', chu: `${n.nguoi} người chơi có ví khác sổ. Lọc "Lệch sổ" ở mục Người chơi.` } : { muc: 'xanh', chu: 'Ví của mọi tài khoản khớp sổ.' };
    }],
    ['saoluu', 'POST pt/xem', now => {
      if (dev && !saoLuuGio) return { muc: 'xam', chu: 'Bản DEV không sao lưu, chỉ có dữ liệu thử.' };
      const t = banSao(), gio = (now - t) / 36e5, lau = gio < 1 ? 'chưa tới 1 giờ' : gio < 48 ? `${Math.floor(gio)} giờ` : `${Math.floor(gio / 24)} ngày`, tat = saoLuuGio ? '' : ' Sao lưu tự động đang tắt.';
      if (!t) return { muc: 'do', chu: `Chưa có bản sao lưu nào.${tat}` };
      if (gio > (saoLuuGio ? 3 * saoLuuGio : 7 * 24)) return { muc: 'do', chu: `Bản mới nhất đã ${lau} trước.${tat}` };
      if (q("SELECT 1 FROM canh_bao WHERE (khoa LIKE '%|sao_luu' OR khoa LIKE '%|sao_luu:2') AND luc >= ?").get(t)) return { muc: 'vang', chu: `Bản mới nhất ${lau} trước, nhưng sau đó có cảnh báo sao lưu.` };
      return { muc: tat || gio > 1.5 * saoLuuGio + 1 ? 'vang' : 'xanh', chu: `Bản mới nhất ${lau} trước.${tat}` }; // 1.5 nhip va mot gio: loi mot lan thi mot gio sau moi thu lai
    }],
    ['loi', 'GET loi', now => {
      const x = q('SELECT COUNT(*) n, TOTAL(CASE WHEN luc > ?1 THEN n ELSE 0 END) moi FROM loi_js WHERE cuoi > ?1').get(now - DAY);
      return !x.n ? { muc: 'xanh', chu: 'Không có lỗi nào trong 24 giờ qua.' } : { muc: x.moi >= 100 ? 'do' : 'vang', chu: `${x.n} loại lỗi trong 24 giờ qua${x.moi ? `, lỗi mới gặp ${x.moi.toLocaleString('vi-VN')} lần` : ', đều là lỗi cũ'}.` };
    }],
    ['canhbao', 'POST pt/xem', (now, a) => {
      const ds = pt.chuaXem(a.vai), x = { n: ds.length, nang: ds.filter(y => y.nang).length };
      return !x.n ? { muc: 'xanh', chu: 'Đã xem hết cảnh báo.' } : { muc: x.nang ? 'do' : 'vang', chu: `${x.n} cảnh báo chưa xem${x.nang ? `, trong đó ${x.nang} nặng` : ''}.` };
    }],
    ['tra', 'GET qt/tile', () => them.map(x => x.denTra?.()).find(Boolean) ?? { muc: 'xam', chu: giuChip ? 'Bản này chưa tự đo tỉ lệ trả.' : 'Bản này chưa tự đo: ván chơi ở trình duyệt nên số gửi về không đủ tin.' }],
    ['live', 'GET overview', now => {
      const l = Object.values(casino.ban), dung = l.filter(b => b.pha !== 'nghi' && now - b.den > 15000).length, dong = dongTro(), tam = l.filter(b => dong.includes(b.goc)).length; // tre hen 15 giay la van khong tu chay tiep
      const treo = q('SELECT COUNT(*) n FROM lv_cuoc WHERE tra IS NULL AND van < ?').get(now - 10 * 60000).n; // van la luc mo van
      if (dung || treo) return { muc: 'do', chu: [dung && `${dung} bàn đang đứng`, treo && `${treo} cược quá 10 phút chưa trả`].filter(Boolean).join(', ') + '.' };
      return { muc: tam ? 'vang' : 'xanh', chu: tam ? `${tam}/${l.length} bàn đang tạm đóng.` : `${l.length} bàn chạy bình thường, ${l.reduce((s, b) => s + b.ngoi.size, 0)} chỗ đang ngồi.` };
    }],
  ];
  // Mot den hong thi chi den do bao, trang tong quan van mo duoc
  const den = a => DEN.filter(([, duong]) => pt.duocLam(a.vai, duong)).map(([ma, , xem]) => { try { return { ma, ...xem(Date.now(), a) }; } catch (e) { console.error(e); return { ma, muc: 'vang', chu: 'Không đọc được số liệu này.' }; } });

  const pub = (max, fn) => ({ role: 'public', max, fn }), player = (max, fn) => ({ role: 'player', max, fn }), admin = fn => ({ role: 'admin', max: 8192, fn });
  const getPlayer = id => { const p = Number.isSafeInteger(id) && q('SELECT * FROM players WHERE id = ?').get(id); if (!p) throw new Err(404, 'Không có người chơi này'); return p; };
  const reason = c => { const r = typeof c.body.reason === 'string' ? c.body.reason.trim() : ''; if (r.length < 3 || r.length > 200) bad('Ghi lý do từ 3 đến 200 ký tự.'); return r; };
  // Vai tro ghi ngay tung duong; ham dieu phoi ben duoi kiem truoc khi goi fn
  const routes = {
    'GET /api/state': pub(0, c => {
      const p = playerOf(c), out = { moiTruong: MOI, ban: BAN, ...(khoaVi && { khoaVi }), ...(mayChu.baoTri() && { baoTri: mayChu.baoTri() }), cfg: publicCfg(), user: null };
/*{DEV*/      const kmTile = p && dev?.kmCho ? dev.kmCho(store, p.id) : null; // ti le rieng va khuyen mai giam ti le tra (chi ban DEV): chi tro khac muc chung
      if (kmTile) out.cfg = { ...out.cfg, kmTile };
/*LIVE:}*/      if (!p) return out;
      return { ...out, ...full(p), ...(c.query.get('ver') === String(p.ver) ? { w: undefined } : {}) };
    }),
    // Cho dich vu theo doi goi thu: chi noi on hay hong, khong noi gi ve ban, cau hinh hay loi
    'GET /api/suckhoe': pub(0, c => {
      lim.take(`sk:${PT.mang(c.ip)}`, LIM.sucKhoe, 60000);
      try { q('SELECT json FROM config').get().json; q('SELECT id FROM players LIMIT 1').get(); } catch (e) { console.error(e); return send(c.res, 503, { trangThai: 'hong' }); }
      return { trangThai: 'on' };
    }),
    // Chi doc, cho cong cu quan ly may chu chay cung may (may-chu/): phai co ma cua thu muc du lieu, nguoi ngoai nhan 404. Theo doi tu xa dung /api/suckhoe
    'GET /api/may-chu/trang-thai': pub(0, c => { if (!PT.cungMay(c.req) || c.req.headers['x-omegavi-tai-cho'] !== PT.maTaiCho(dir)) throw new Err(404, 'Không tìm thấy'); const chu = mayChu.baoTri(); return { moiTruong: MOI, ban: BAN, chayGiay: Math.floor((Date.now() - moLuc) / 1000), baoTri: !!chu, ...(chu && { thongBao: chu }) }; }),
    'GET /api/nohu': pub(0, c => {
      if (!coTin) return { tat: true };
      const tu = Number(c.query.get('tu')) || mocTin, han = Date.now() - 60000; // lan hoi dau chi lay moc, khong hien tin cu
      return { moc: mocTin, ds: tin.filter(x => x.id > tu && x.id > han) };
    }),
    'POST /api/register': pub(65536, async c => {
      const name = cleanName(c.body.name), pass = cleanPass(c.body.pass), w = c.body.w == null || khoaVi ? blank() : cleanW(c.body.w); // Dev: khach choi vi rieng, khong mang chip vao tai khoan
      if (PT.tenGia(name)) bad('Tên này dễ nhầm với nhân viên của trang. Chọn tên khác.'); if (PT.matKhauYeu(pass, name)) bad('Mật khẩu này quá dễ đoán. Chọn câu dài hơn.');
      const bam = xepBam(c, 'dk');
      lim.take(`r:${PT.mang(c.ip)}`, LIM.register, 3600000);
      const key = name.toLowerCase(), taken = () => { if (q('SELECT 1 FROM players WHERE key = ?').get(key)) throw new Err(409, 'Tên này đã có người dùng.'); };
      // Kiem captcha TRUOC khi noi ten con hay het (neu sau thi ten con trong duoc hoan luot, do ten khong ton gi).
      // DEV: moi mang chi duoc nghe "da co nguoi dung" vai lan; het luot thi ten nao cung bi tu choi nhu nhau
      let nha; try { nha = hoiMa(c); } catch (e) { lim.refund(`r:${PT.mang(c.ip)}`); throw e; }
      try {
        const dem = dev ? [[`rt:${PT.mang(c.ip)}`, LIM.trung, 3600000], [`rtn:${PT.mang(c.ip)}`, LIM.trungNgay, DAY]] : [];
        dem.forEach(a => lim.take(...a)); taken(); dem.forEach(([k]) => lim.refund(k));
        them.forEach(x => x.kiemMa?.(c));
        const salt = crypto.randomBytes(16), hash = await hashPass(pass, salt, bam);
        return tx(() => {
          taken();
          // Qua khach da nhan thi khong nhan lai lan nua sau khi dang ky
          const promos = cfg().promos, now = Date.now(); delete w.deo;
          // Chuoi diem danh cua khach nam o trinh duyet, khai bao nhieu cung duoc: chi tinh toi da 1 ngay. Giu ngay da nhan de khong diem danh hai lan trong ngay
          w.streak = w.day === day() || w.day === day(1) ? Math.min(w.streak, 1) : 0;
          w.claims = Object.fromEntries(Object.entries(w.claims).filter(([id]) => promos.some(p => p.type !== 'code' && skMoc(p).some(m => m.ma === id))));
          const id = Number(q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(name, key, salt, hash, JSON.stringify(w), now, now).lastInsertRowid);
          for (const [pr, d] of Object.entries(w.claims)) q('INSERT INTO claims VALUES(?, ?, ?, ?)').run(id, ...(() => { const p = promos.find(x => skMoc(x).some(m => m.ma === pr)); return [p.id, p.type === 'daily' ? d : pr.slice(p.id.length)]; })(), d);
          // Vi cua khach nam o trinh duyet nen khong kiem duoc; mang theo nhieu thi ghi lai de quan tri xem
          if (w.chip >= 100000 || w.paid || w.locked) ghiNghi(store, id, [{ ma: 'dang_ky', nd: `Đăng ký mang theo ${w.chip.toLocaleString('vi-VN')} chip, ${w.paid + w.locked} điểm mua hoặc khóa, ${w.played} ván`, chip: w.chip }]);
          countPlays(0, w); startSession(c, 'p', id); qt.moSo(id, w); pt.nguoiMoi(c); const kem = them.map(x => x.dangKy?.(c, id)); // them co the gui kem vai muc (ma khoi phuc, hien mot lan)
          return Object.assign(full(getPlayer(id)), ...kem);
        });
      } catch (e) { nha(); throw e; } // khong tao duoc tai khoan thi khong tinh vao so dem cua captcha
    }),
    'POST /api/login': pub(4096, async c => { const p = await login(c, 'p'); q('UPDATE players SET seen = ? WHERE id = ?').run(Date.now(), p.id); them.forEach(x => x.thay?.(c, p.id)); return full(p); }),
    'POST /api/logout': pub(1024, c => { endSession(c, 'p'); return {}; }),
    'PUT /api/save': player(65536, c => {
      if (tungGiu && isObj(c.body.w) && !Object.hasOwn(c.body.w, 'chip')) throw new Err(409, 'Tiến độ vừa được cập nhật ở nơi khác.', full(c.player)); // thieu chip ma nhan thi vi ve 0
      const old = mine(c), w = cleanW(c.body.w);
      // Nhung muc may chu tu giu: diem danh va qua da nhan
      w.day = old.day; w.streak = old.streak; w.claims = old.claims;
      const now = Date.now(), nghi = [...giu(old, w, { now, thay: c.player.seen }), ...soi(old, w, { now, bu: dev ? dev.bu(old, w) : 0, chinh: qt.daChinh(), ...qt.mucHop(), dev: !!dev })];
      if (nghi.length) ghiNghi(store, c.player.id, nghi); // chi ghi nhan: van luu nhu thuong
      countPlays(old.played, w); qt.luu(c.player, old, w);
      return { ver: putW(c.player, w) };
    }),
    'POST /api/claim': player(4096, c => {
      const p = cfg().promos.find(x => x.id === c.body.id && x.type !== 'code' && live(x));
      if (!p) throw new Err(400, 'Sự kiện này không còn nhận được');
      const r = claim(c, p, c.body.moc); them.forEach(x => x.thay?.(c, c.player.id)); return r;
    }),
    'POST /api/code': player(4096, c => {
      const code = typeof c.body.code === 'string' ? c.body.code.trim().toUpperCase() : '';
      lim.take(`c:${c.player.id}`, LIM.code, 600000); lim.take(`ci:${PT.mang(c.ip)}`, LIM.codeIp, 600000);
      const p = code && (cfg().promos.find(x => x.type === 'code' && x.code === code && live(x)) || them.map(x => x.timMa?.(code, c)).find(Boolean)); // them: ma cua dai ly, chi DEV
      if (!p) throw new Err(400, 'Mã không đúng hoặc đã hết hạn');
      const r = claim(c, p); them.forEach(x => { x.daDung?.(p, c); x.thay?.(c, c.player.id); }); return r;
    }),
    'POST /api/checkin': player(4096, c => {
      if (JSON.parse(c.player.w).day === day()) throw new Err(400, 'Hôm nay bạn đã điểm danh rồi');
      const w = mine(c);
      w.streak = w.day === day(1) ? w.streak + 1 : 1; w.day = day(); const so = qt.phat.diemDanh?.(c.player.id, w.streak) ?? DIEM_NGAY; give(w, 'point', so); qt.nguon(c.player.id, 'diemdanh', 'diem', so);
      return { ver: putW(c.player, w), day: w.day, streak: w.streak, reward: 'point', amount: so };
    }),

    'GET /api/admin/me': pub(0, c => { const a = adminOf(c); return { admin: a?.name ?? null, moiTruong: MOI, ...(a && { ...pt.choTrang(a.vai), cai2: pt.thieu2(a) || undefined }) }; }),
    'POST /api/admin/login': pub(4096, async c => { const a = await login(c, 'a'); audit(a.name, 'Đăng nhập', `Từ ${c.ip}`); quenQt.set(PT.mang(c.ip), Date.now()); return { admin: a.name, ...pt.choTrang(a.vai), cai2: pt.thieu2(a) || undefined }; }),
    'POST /api/admin/logout': admin(c => { endSession(c, 'a'); audit(c.admin.name, 'Đăng xuất', ''); return {}; }),
    'GET /api/admin/config': admin(() => ({ ...voiDau(cfg()), ...(dev && { tuNgung: them.flatMap(x => x.ngungTro?.() ?? []) }) })), // tuNgung: tro tu ngung, trang Tro choi ghi nhan
    'POST /api/admin/promo': admin(c => {
      const k = cfg(), p = cleanPromo(c.body.promo, k.promos); if (p.hinh && !q('SELECT 1 FROM qc_hinh WHERE ma = ?').get(p.hinh)) bad('Hình chưa được tải lên.');
      const old = k.promos.find(x => x.id === p.id);
      if (dev && old && c.body.promo.cu != null && c.body.promo.cu !== PT.dauSk(old)) throw new Err(409, 'Sự kiện này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      const con = (cu, tinh = PT.phatThem) => tinh(p, cu, q('SELECT COUNT(*) n FROM claims WHERE promo = ?').get(p.id).n, qt.phat.quayToiDa?.() ?? 100, qt.phat.apCao), chu = c.admin.vai === 'chu'; let them = con(old);
      if (Number.isNaN(them)) { if (dev) bad('Nhập Tổng số suất (từ 1 trở lên) để máy chủ tính được sự kiện phát tối đa bao nhiêu.'); if (!chu) throw new Err(403, 'Nhập Tổng số suất (từ 1 trở lên) để tính vào hạn mức của bạn. Sự kiện không giới hạn suất thì chỉ Chủ lưu được.'); them = 0; } // LIVE: Chu duoc de trong
      k.promos = old ? k.promos.map(x => x.id === p.id ? p : x) : [p, ...k.promos];
      setCfg(k);
      const diff = old && Object.keys(p).filter(i => p[i] !== old[i]).map(i => i === 'code' ? 'code: (đã che)' : `${i}: ${JSON.stringify(old[i])} → ${JSON.stringify(p[i])}`).join('; ');
      audit(c.admin.name, old ? 'Sửa khuyến mãi' : 'Tạo khuyến mãi', `${p.title}: ${old ? diff || 'không đổi gì' : cheSk(p)}`);
      return dev ? { ...voiDau(k), them, phan: con(old, PT.phanThem), ...(p.suat && { tong: con(null), phanTong: con(null, PT.phanThem) }) } : { ...voiDau(k), them }; // them, tong (phan: tach chip va diem): phongthu.js dem vao han muc va muc can nguoi thu hai duyet
    }),
    'POST /api/admin/promo/order': admin(c => {
      const k = cfg(), i = k.promos.findIndex(x => x.id === c.body.id); if (i < 0 || ![1, -1].includes(c.body.huong)) bad();
      const j = i + c.body.huong;
      if (j >= 0 && j < k.promos.length) { [k.promos[i], k.promos[j]] = [k.promos[j], k.promos[i]]; setCfg(k); audit(c.admin.name, 'Xếp thứ tự sự kiện', `${k.promos[j].title}: vị trí ${i + 1} → ${j + 1}`); }
      return voiDau(k);
    }),
    'POST /api/admin/promo/delete': admin(c => {
      const k = cfg(), p = k.promos.find(x => x.id === c.body.id);
      if (!p) throw new Err(404, 'Khuyến mãi này không còn nữa');
      k.promos = k.promos.filter(x => x !== p); setCfg(k);
      audit(c.admin.name, 'Xóa khuyến mãi', `${p.title}: ${cheSk(p)}`);
      return voiDau(k);
    }),
    'POST /api/admin/game': admin(c => {
      const k = cfg(), g = /*{DEV*/[...GAMES, ...(dev?.troThem ?? [])] /* tro chi co o DEV */ /*LIVE:GAMES}*/.find(x => x.id === c.body.id);
      if (!g || typeof c.body.off !== 'boolean') bad();
      k.off = k.off.filter(x => x !== g.id); if (c.body.off) k.off.push(g.id);
      setCfg(k); audit(c.admin.name, c.body.off ? 'Tạm đóng trò chơi' : 'Mở lại trò chơi', g.name);
      return k;
    }),
    // Tro de xuat: toi da 8, hien tren banner va muc De xuat
    'POST /api/admin/feature': admin(c => {
      const k = cfg(), g = GAMES.find(x => x.id === c.body.id);
      if (!g || !g.ready || typeof c.body.on !== 'boolean') bad();
      k.feat = (k.feat || []).filter(x => x !== g.id);
      if (c.body.on) { if (k.feat.length >= 8) bad('Chỉ đề xuất tối đa 8 trò.'); k.feat.push(g.id); }
      setCfg(k); audit(c.admin.name, c.body.on ? 'Đề xuất trò chơi' : 'Bỏ đề xuất trò chơi', g.name);
      return k;
    }),
    'GET /api/admin/plays': admin(() => ({ list: q('SELECT game, n FROM plays ORDER BY n DESC').all() })),
    'GET /api/admin/players': admin(c => {
      const page = Math.max(0, Math.min(1e6, parseInt(c.query.get('page')) || 0));
      const like = '%' + (c.query.get('q') || '').slice(0, 40).normalize('NFKC').trim().toLowerCase().replace(/[\\%_]/g, '\\$&') + '%';
      const l = q("SELECT id, name, locked, w, seen FROM players WHERE key LIKE ? ESCAPE '\\' ORDER BY seen DESC, id DESC LIMIT 31 OFFSET ?").all(like, page * 30);
      return { more: l.length > 30, list: l.slice(0, 30).map(({ w, ...p }) => { w = JSON.parse(w); return { ...p, chip: w.chip, points: w.free + w.paid + w.locked, played: w.played }; }) };
    }),
    'GET /api/admin/player': admin(c => {
      const p = getPlayer(Number(c.query.get('id'))), w = JSON.parse(p.w), promos = cfg().promos;
      return { id: p.id, name: p.name, locked: p.locked, created: p.created, seen: p.seen, chip: w.chip, free: w.free, paid: w.paid, lockedPoints: w.locked, spins: w.spins, streak: w.streak, played: w.played, log: w.log,
        claims: q('SELECT promo, day FROM claims WHERE pid = ? ORDER BY day DESC LIMIT 20').all(p.id).map(x => ({ title: promos.find(y => y.id === x.promo)?.title ?? 'Khuyến mãi đã xóa', day: x.day })) };
    }),
    'POST /api/admin/player/lock': admin(c => {
      const p = getPlayer(c.body.id), r = reason(c);
      if (typeof c.body.locked !== 'boolean') bad();
      q('UPDATE players SET locked = ? WHERE id = ?').run(+c.body.locked, p.id);
      if (c.body.locked) q("DELETE FROM sessions WHERE kind = 'p' AND uid = ?").run(p.id);
      audit(c.admin.name, c.body.locked ? 'Khóa người chơi' : 'Mở khóa người chơi', `${p.name} (#${p.id}). Lý do: ${r}`);
      return {};
    }),
    'POST /api/admin/player/adjust': admin(c => {
      const p = getPlayer(c.body.id), r = reason(c), { field, amount } = c.body, w = JSON.parse(p.w);
      if (field !== 'chip' && field !== 'point') bad();
      if (!Number.isSafeInteger(amount) || !amount || Math.abs(amount) > 1e6) bad('Số lượng là số nguyên khác 0, tối đa 1.000.000.');
      // Khoa chong gui trung nhu qt/chinh, chung bang lenh. Trang mo tu ban cu chua gui khoa: van nhan, nhung lenh y het cua cung nguoi trong mot phut thi khong ap
      const { key } = c.body, nd = JSON.stringify(['adjust', [p.id, field, amount]]), coKhoa = key !== undefined;
      if (coKhoa) {
        if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) bad('Thiếu khóa chống gửi trùng.');
        const cu = q('SELECT nd FROM lenh WHERE key = ?').get(key);
        if (cu) { if (cu.nd !== nd) throw new Err(409, 'Khóa này đã dùng cho lệnh khác, không áp dụng.'); return { trung: true }; }
      } else if (q('SELECT 1 FROM (SELECT ai, nd, at FROM lenh ORDER BY rowid DESC LIMIT 500) WHERE ai = ? AND nd = ? AND at > ?').get(c.admin.name, nd, Date.now() - 60000)) throw new Err(409, 'Lệnh y hệt vừa được áp dụng. Tải lại trang để xem số dư; nếu muốn làm thêm lần nữa thì đợi một phút.');
      const have = field === 'chip' ? w.chip : w.free + w.paid;
      if (have + amount < 0) bad(`Người chơi chỉ còn ${have.toLocaleString('vi-VN')}, không trừ được chừng đó.`);
      if (field === 'chip' || amount > 0) give(w, field, amount);
      else { const f = Math.min(-amount, w.free); w.free -= f; w.paid -= -amount - f; }
      putW(p, w); qt.nguon(p.id, 'quantri', field === 'chip' ? 'chip' : 'diem', amount);
      const now = field === 'chip' ? w.chip : w.free + w.paid;
      audit(c.admin.name, 'Chỉnh số dư', `${p.name} (#${p.id}): ${amount > 0 ? '+' : ''}${amount} ${field === 'chip' ? 'chip' : 'điểm'} (${have} → ${now}). Lý do: ${r}`);
      q('INSERT INTO lenh VALUES(?, ?, ?, ?, ?)').run(coKhoa ? key : `cu-${crypto.randomUUID()}`, Date.now(), c.admin.name, nd, '{}');
      return { trung: false };
    }),
    'GET /api/admin/nghivan': admin(() => ({ list: docNghi(store) })),
    'GET /api/admin/audit': admin(c => {
      const l = pt.docNk(c.admin.vai, parseInt(c.query.get('before')) || Number.MAX_SAFE_INTEGER, 51);
      const ten = x => x.action === PT.XEM_HO_SO ? { ten: q('SELECT name FROM players WHERE id = ?').get(Number(x.detail.slice(1)))?.name } : null; // nhat ky chi giu ma so, ten tra luc xem
      return { more: l.length > 50, list: l.slice(0, 50).map(x => ({ ...x, ...ten(x) })) };
    }),
    'GET /api/admin/overview': admin(c => ({
      den: den(c.admin),
      ...q("SELECT COUNT(*) players, TOTAL(locked) locked, TOTAL(seen > ?) active, (SELECT TOTAL(van) FROM so_du WHERE loai = 'nguoi') played, (SELECT COUNT(*) FROM may) may FROM players WHERE loai = 'nguoi'").get(Date.now() - DAY),
      games: q('SELECT game, n FROM plays ORDER BY n DESC LIMIT 10').all(),
    })),
  };

  // May nghi nuoc bai o luong phu (maynghi.js): chi khi may chu giu van; luong mo luc co viec dau tien
  const nghi = dev || giuChip ? require('./maynghi.js').taoMayNghi({ Err, ...dev?.mayNghi }) : null;
  const casino = taoLive({ store, Err, playerOf, mine, putW, tat: id => dongTro().includes(id), tile: id => cfg().tile?.[id], /*{DEV*/mucNguoi: dev && ((pid, id) => dev.mucLive(store, cfg(), pid, id)), huHop: dev?.huHop, thu: dev?.banThu?.(store), vong: dev?.vong, phu: dev?.phu, /*LIVE:}*/chan: (...x) => { baoTri(); dev?.chan(...x); }, nha: dev?.nha, traVe: dev?.traVe, hu: dev && (id => dev.hu(cfg(), id)), onHu: phatNoHu, cb: dev?.cbLive?.(store), banThem: dev?.banThem, vaoBan: (id, pid) => them.some(x => x.vaoBan?.(id, pid)), mucBan: dev ? dev.mucBan(store) : {}, ...caiLive });
  Object.assign(routes, casino.routes({ pub, player }));
  const qt = require('./quantri.js').gan({ store, laDev: q('PRAGMA application_id').get().application_id === DAU_DEV, Err, GAMES, blank, day, cfg, setCfg, lim, reason, getPlayer, mine, putW, full, player, pub, playerOf, dongTro });
  Object.assign(routes, qt.routes);
  const pt = PT.gan({ store, Err, lim, LIM, pub, admin, day, playerOf, getPlayer, reason, checkPass, cleanName, cleanPass, hashPass, adminOf, xepBam, startSession, endSession, can2Lop: !dev && !!bat2Lop, inRa, guiNgoai: dev ? null : guiNgoai, blank, qt, duyet: !!dev, layDuong: duong => routes[duong], chanXoa: pid => them.forEach(x => x.chanXoa?.(pid)) });
  Object.assign(routes, pt.routes);
  store.cheDo.khiLech = () => pt.bao('che_do', true, 'Có máy chủ khác đã đổi chế độ giữ chip trên cùng dữ liệu. Máy chủ cũ còn chạy đang từ chối mọi lệnh: hãy tắt nó, chỉ để một máy chủ.');
  Object.assign(routes, require('./nhatloi.js').gan({ store, Err, lim, LIM, pub, admin, playerOf, ban: () => BAN }).routes);
  if (dev) { Object.assign(routes, dev.routes({ store, pub, player, playerOf, mine, putW, countPlays, publicCfg, startSession, phatNoHu, lim, skTien, chot: qt.luu, nguon: qt.nguon, admin, getPlayer, ghiNghi, day, phat: qt.phat, bao: pt.bao, casino, nghi, baoTri })); qt.noiDev(); }
  // LIVE may chu giu chip: rut ket qua, vi, so cai o may chu. Khong cu-Dev (khong ep duoc van), khong chan va traVe (gioi han nguoi choi: LIVE khong co bang gh_ngay)
  if (giuChip) {
    const V = require('./vi.js'), chung = { store, Err, player, mine, putW, chot: qt.luu, ghiNghi }; khoaVi = { cai: V.CAI, ve: V.VE };
    Object.assign(routes, V.gan({ ...chung, admin, getPlayer, day, phat: qt.phat, tuChoi: full }).routes,
      require('./choi.js').taoChoi({ ...chung, skTien, countPlays, publicCfg, lim, nghi, baoTri, cb: require('./congbang.js').taoCongBang({ store, Err }), onHu: (ten, tro, chip) => setImmediate(phatNoHu, { ten, tro, chip }) }).routes);
/*{DEV*/    const choiCu = routes['POST /api/choi']; routes['POST /api/choi'] = { ...choiCu, fn: c => { if (TRO_DU.some(g => g.chiDev && g.id === c.body.tro)) throw new Err(404, 'Trò này chưa chạy ở máy chủ.'); return choiCu.fn(c); } };
/*LIVE:}*/  }
  // Phan them: LIVE chi co ma khoi phuc. DEV: danh sach nam o dev.js (THEM), nen goi LIVE khong nhac toi tep nao cua no. Tung tep tu lo duong, tep tinh va html cua minh
  const them = [], canhDk = canhDangKy({ lim, LIM, bao: pt.bao }), capLive = dev ? null : taoCaptcha({ lim, LIM, Err, pub, can: c => captcha && canhDk.can(c) });
  // Goi truoc khi noi ten con hay het. Tra ve ham nha cho khi dang ky khong thanh. LIVE dem ngay luc nay nen gui song song khong lot
  const hoiMa = c => { if (dev) return dev.kiemDangKy(c); const a = capLive.kiem(c), b = canhDk.giu(c); return () => { a(); b(); }; };
  if (capLive) { Object.assign(routes, capLive.routes); them.push(require('./makhoiphuc.js').gan({ store, Err, player, pub, lim, playerOf, checkPass, cleanPass, hashPass, xepBam, LIM })); }
  if (dev) for (const m of dev.them) them.push(m.gan({ store, Err, mine, putW, player, pub, admin, getPlayer, reason, lim, qt, cfg, them, playerOf, checkPass, cleanPass, hashPass, xepBam, LIM, bao: pt.bao, canDuyet: LIM.canDuyet, daCong: pt.daCong, khiTuVao: pt.khiTuVao, mayChu, baoTri, casino, GAMES })); // khuyenmai.js doc cac phan truoc no qua them
  for (const x of them) Object.assign(routes, x.routes);
  them.forEach(x => x.boc?.(routes)); // boc duong cua phan khac, khi moi phan da khai xong

  // --- HTTP ---
  // Duong dan -> tep duoc phat; html cua DEV con duoc chen them ma cua tung phan
  const tepCua = p => dev?.file(p) || them.map(x => x.file(p)).find(Boolean) || (giuChip && GIU_CHIP.includes(p.slice(1)) ? p.slice(1) : staticFile(p, !!dev)), chen = (f, d) => dev && f.endsWith('.html') ? them.reduce((s, x) => x.html(f, s), dev.html(f, d.toString()))
    : giuChip && f === 'index.html' ? d.toString().replace('</body>', GIU_CHIP.map(x => `<script src="${x}"></script>`).join('') + '</body>') : d;
  const BAN = maBan(giuChip ? 'LIVE giu chip' : MOI, dev ? new Set(['', 'g/', 'dev/'].flatMap(d => fs.readdirSync(path.join(ROOT, d)).filter(f => /\.(html|js|css|svg|webmanifest)$/.test(f)).map(f => tepCua('/' + d + f)).filter(Boolean))) : giuChip ? [...HOP_LE, ...GIU_CHIP] : HOP_LE, chen);
  // Chan DNS rebinding: chi nhan localhost, dia chi IP, hoac ten mien khai trong TEN_MIEN
  let nhacProxy = false;
  const hostOk = h => { try { const n = new URL('http://' + h).hostname; return dev ? dev.hosts.includes(n) : n === 'localhost' || net.isIP(n.replace(/^\[|\]$/g, '')) > 0 || hosts.includes(n); } catch { return false; } };
  async function readBody(req, max) {
    const over = () => new Err(413, 'Dữ liệu gửi lên quá lớn');
    if (+req.headers['content-length'] > max) throw over();
    const parts = []; let n = 0;
    for await (const b of req) { if ((n += b.length) > max) throw over(); parts.push(b); }
    let v; try { v = JSON.parse(Buffer.concat(parts)); } catch { bad(); }
    return isObj(v) ? v : bad();
  }
  // Chu (html, js, css) giu san trong bo nho, moi kieu nen chi nen mot lan; tep doi thi doc lai. Anh da nen san, chi doc khi can gui
  const kho = new Map(), cacheAnh = () => { const s = mayChu.lay('cacheAnhGiay'); return s ? `public, max-age=${s}` : 'no-cache'; };
  async function phatTep(req, res, f, dung) {
    const file = path.join(ROOT, f), st = await fs.promises.stat(file), dau = `${st.mtimeMs}-${st.size}`, phong = f.endsWith('.woff2'), anh = phong || f.endsWith('.webp');
    let m = anh ? null : kho.get(f);
    if (!anh && m?.dau !== dau) {
      const data = Buffer.from(dung(await fs.promises.readFile(file)));
      m = { dau, tag: `W/"${sha(data).slice(0, 24)}"`, ban: { '': data } };
      kho.set(f, m);
    }
    const tag = anh ? `W/"${dau}"` : m.tag;
    // Anh dung lai (cacheAnhGiay, mac dinh 1 gio) khong can hoi; chu thi luon hoi lai (304 neu chua doi) de ban cap nhat hien ngay
    const h = { 'Content-Type': MIME[path.extname(f)], 'Cache-Control': phong ? PHONG_CACHE : anh ? cacheAnh() : 'no-cache', ETag: tag, ...(anh ? {} : { Vary: 'Accept-Encoding' }) };
    if (khop(req.headers['if-none-match'], tag)) { delete h['Content-Type']; res.writeHead(304, h); return res.end(); }
    let data;
    if (anh) data = req.method === 'HEAD' ? null : await fs.promises.readFile(file);
    else {
      const k = mayChu.lay('nen') ? kieuNen(req.headers['accept-encoding']) : '', goc = m.ban[''];
      if (k) { h['Content-Encoding'] = k; m.ban[k] ??= k === 'br' ? br(goc, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 9 } }) : gz(goc); }
      data = await m.ban[k];
    }
    res.writeHead(200, { ...h, 'Content-Length': data ? data.length : st.size });
    res.end(req.method === 'HEAD' ? undefined : data);
  }
  async function handle(req, res) {
    for (const [k, v] of Object.entries(HEADERS)) res.setHeader(k, v);
    if (dev?.csp) res.setHeader('Content-Security-Policy', HEADERS['Content-Security-Policy'] + dev.csp);
/*{DEV*/    if (dev?.nhungMinh) { res.setHeader('X-Frame-Options', 'SAMEORIGIN'); res.setHeader('Content-Security-Policy', res.getHeader('Content-Security-Policy').replace("frame-ancestors 'none'", "frame-ancestors 'self'")); } // khung doc dev/khungdoc.js: chi cung nguon
/*LIVE:}*/    if (https) res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    // Ban DEV khong hoi mat khau: yeu cau tu may khac, hay di qua duong ham, proxy ra mang thi tu choi, ke ca khi Host da doi thanh localhost
    if (dev && PT.devBiMo(req)) throw new Err(403, 'Bản DEV chỉ mở trên chính máy đang chạy nó, không cho đi qua mạng, proxy hay đường hầm.');
    if (!hostOk(req.headers.host)) throw new Err(421, 'Sai tên máy chủ');
    const [p, qs = ''] = req.url.split('?', 2);
    // Nuoc cua khach: chi tin header do proxy cung may dat, va chi khi bat PROXY. DEV: chan theo nuoc (vungtuoi.js); LIVE khong phan nao chan
    // Gui hai lan thi Node noi bang dau phay: lay muc cuoi (do proxy ghi), viet hoa roi moi xet
    const cf = String(req.headers['cf-ipcountry'] ?? '').split(',').pop().trim().toUpperCase();
    const nuoc = proxy && PT.tuMayNay(req.socket.remoteAddress) && /^[A-Z]{2}$/.test(cf) && cf !== 'XX' ? cf : null;
    for (const x of them) { const chan = x.chanNuoc?.(p, nuoc); if (chan) throw new Err(451, chan); }
    if (!p.startsWith('/api/')) {
      const f = tepCua(p);
      if (!f) throw new Err(404, 'Không tìm thấy');
      if (req.method !== 'GET' && req.method !== 'HEAD') throw new Err(405, 'Không hỗ trợ');
      // Dau hieu cho net.js va admin.js biet co API (may chu tinh thi khong co, khoi goi thu)
      const dung = d => f.endsWith('.html') ? d.toString().replace('<html', `<html data-api data-moi="${MOI}" data-ban="${BAN}"`) : d;
      const mat = e => { throw e.code === 'ENOENT' ? new Err(404, 'Không tìm thấy') : e; };
      if (!dev) return await phatTep(req, res, f, d => { const s = dung(boDevTep(f, d)); return giuChip ? chen(f, s) : s; }).catch(mat);
      let data = chen(f, dung(await fs.promises.readFile(path.join(ROOT, f)).catch(mat)));
      const anh = f.endsWith('.webp'), k = !anh && !f.endsWith('.woff2') && mayChu.lay('nen') ? kieuNen(req.headers['accept-encoding']) : ''; // DEV: hai muc nay tat san
      if (k) data = await (k === 'br' ? br(data, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }) : gz(data));
      res.writeHead(200, { 'Content-Type': MIME[path.extname(f)], 'Cache-Control': f.endsWith('.woff2') ? PHONG_CACHE : anh ? cacheAnh() : 'no-cache', ...(k && { 'Content-Encoding': k, Vary: 'Accept-Encoding' }) });
      return res.end(req.method === 'HEAD' ? undefined : data);
    }
    const r = Object.hasOwn(routes, `${req.method} ${p}`) && routes[`${req.method} ${p}`];
    if (!r) throw new Err(404, 'Không tìm thấy');
    // Sau reverse proxy cung may (bien PROXY=1): lay dia chi cuoi trong X-Forwarded-For, la dia chi do chinh proxy ghi. Cac muc truoc do khach tu khai duoc
    let ip = req.socket.remoteAddress?.replace(/^::ffff:/, '');
    if (!ip) return void res.destroy(); // khach da ngat: khong con dia chi de gioi han, va khong con ai nhan tra loi
    if (proxy && (ip === '127.0.0.1' || ip === '::1')) ip = String(req.headers['x-forwarded-for'] || '').split(',').pop().trim().replace(/^\[(.+)\](:\d+)?$/, '$1').replace(/^::ffff:(?=\d+\.)/i, '').replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, '$1') || ip; // proxy nghe chung IPv4, IPv6 ghi ::ffff:1.2.3.4; co proxy ghi kem cong
    else if (!dev && !proxy && !nhacProxy && 'x-forwarded-for' in req.headers && PT.tuMayNay(ip)) { nhacProxy = true; pt.bao('proxy', true, 'Trang đang đứng sau proxy nhưng chưa bật PROXY=1: mọi khách bị coi là một địa chỉ, giới hạn dò mật khẩu và đăng ký không còn đúng.'); }
    lim.take(`ip:${PT.mang(ip)}`, LIM.ip, 60000);
    const c = { req, res, query: new URLSearchParams(qs), ip, nuoc, body: {} };
    if (req.method !== 'GET') {
      const site = req.headers['sec-fetch-site'];
      if (req.headers.origin !== `http${https ? 's' : ''}://${req.headers.host}` || (site && site !== 'same-origin')) throw new Err(403, 'Yêu cầu không đến từ trang này');
      // Duong nhan tep lon (chi phan DEV khai luong: true, lehoi.js): kiem dang nhap va quyen TRUOC khi doc than, fn tu doc c.req theo luong ra dia
      if (r.luong) {
        c.kiemLai = () => tx(() => { if (r.role !== 'admin' || !(c.admin = adminOf(c))) throw new Err(401, 'Hãy đăng nhập quản trị.'); pt.truoc(c, `${req.method} ${p}`); }); c.kiemLai(); // fn goi lai khi than da xong
        if (!/^application\/octet-stream$/i.test(req.headers['content-type'] || '')) throw new Err(415, 'Cần gửi tệp');
        return send(res, 200, await r.fn(c));
      }
      if (!/^application\/json\s*(;|$)/i.test(req.headers['content-type'] || '')) throw new Err(415, 'Cần gửi JSON');
      c.body = await readBody(req, r.max);
    }
    // Kiem quyen sau khi doc xong body, roi chay fn dong bo ngay: khong co khe de phien vua bi huy van lot
    const run = () => {
      if (r.role === 'player' && !(c.player = playerOf(c))) throw new Err(401, 'Phiên đã hết, hãy đăng nhập lại.');
      if (r.role === 'player') chinhChu.add(c.player);
      if (r.role === 'player') lim.take(`u:${c.player.id}`, LIM.nguoi, 60000);
      if (r.role === 'admin' && !(c.admin = adminOf(c))) throw new Err(401, 'Hãy đăng nhập quản trị.');
      if (!['public', 'player', 'admin'].includes(r.role)) throw new Err(403, 'Không có quyền');
      const duong = `${req.method} ${p}`; if (r.role === 'admin') { pt.truoc(c, duong);
        c.conQuyen = () => { if (!(c.admin = adminOf(c))) throw new Err(401, 'Hãy đăng nhập quản trị.'); pt.truoc(c, duong); }; } // lenh cho luong phu tinh xong moi ghi: goi lai trong giao dich ghi
      const ra = r.fn(c); if (r.role === 'admin') pt.sau(c, duong, ra, r);
      return ra;
    };
    // Lenh phai doi van dang nghi (choi.js) thi chay lai tu dau, kiem quyen lai. e.sau chay ngay luc giao dich vua huy, nhu duoi day
    c.lai = () => { try { return tx(run); } catch (e) { const { sau } = e; if (sau) { e.sau = null; tx(sau); } throw e; } };
    let out;
    try { out = r.role === 'public' ? await run() : await tx(run); } // viec cho luong phu thi chay sau khi giao dich da dong
    catch (e) {
      if (e.sau) tx(e.sau); // choi.js: bo hat, giu ket qua van bi tu choi. Chay ngay, truoc moi yeu cau khac
      if (!e.canDuyet) throw e; // DEV: lenh lon da bi huy, ghi lai cho nguoi thu hai duyet
/*{DEV*/      const { id, coNguoi, tuDuyet } = tx(() => pt.xinDuyet(c, e.canDuyet));
      throw new Err(409, `Lệnh lớn: chưa áp dụng, đã ghi chờ ${tuDuyet ? '' : 'người thứ hai '}duyệt (lệnh #${id}, xem mục Bảo vệ).${tuDuyet ? ` Bạn là Chủ nên tự duyệt được${coNguoi ? ', hoặc chờ người thứ hai' : ''}.` : coNguoi ? '' : ' Hiện chưa có ai khác đủ quyền duyệt: cần thêm một tài khoản quản trị cho người thứ hai.'}`, { choDuyet: id });/*LIVE:      const { id, coNguoi } = tx(() => pt.xinDuyet(c, e.canDuyet));
      throw new Err(409, `Lệnh lớn: chưa áp dụng, đã ghi chờ người thứ hai duyệt (lệnh #${id}, xem mục Bảo vệ).${coNguoi ? '' : ' Hiện chưa có ai khác đủ quyền duyệt: cần thêm một tài khoản quản trị cho người thứ hai.'}`, { choDuyet: id });}*/
    }
    if (!res.headersSent) send(res, 200, out); // hinh, CSV va duong SSE cua Casino Live tu gui lay
  }
  function send(res, status, obj) {
    res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  }
  // keepAliveTimeout: lau hon 60 giay cua proxy thuong dung. Mac dinh 5 giay thi proxy hay trinh duyet dung lai dung ket noi vua bi dong, thanh loi 502 lac dac
  const server = http.createServer({ requestTimeout: dev?.choThan ?? 15000, headersTimeout: 10000, keepAliveTimeout: 65000 }, (req, res) => {
    handle(req, res).catch(e => {
      if (!(e instanceof Err)) { if (e.code === 'ECONNRESET' || req.destroyed && !req.complete) return res.destroy(); console.error(e); }
      if (res.headersSent) return res.destroy();
      if (!req.complete) res.setHeader('Connection', 'close');
      send(res, e instanceof Err ? e.status : 500, { error: e instanceof Err ? e.message : 'Máy chủ gặp lỗi, thử lại sau', ...e.extra });
    });
  });
  // Goi thang listen('0.0.0.0') voi ban DEV cung bi dong lai
  if (dev) server.on('listening', () => { const d = server.address()?.address; if (!PT.tuMayNay(d)) { server.close(); server.emit('error', new Err(403, `Bản DEV chỉ được nghe trên máy này (127.0.0.1), không được mở ra ${d}.`)); } });
  return { ...store, server, routes, mayChu, captcha: capLive, maCaptcha: id => capLive?._ma(id), phatNoHu, qt, casino, pt, nghi, close: async () => { await Promise.all([nghi?.dong(), capLive?.dong(), dev?.dong?.()]); if (store.soCai) await store.soCai.dong(); pt.dong(); casino.dong(); them.forEach(x => x.dong()); await qt.dong(); return new Promise(r => { server.close(() => { store.db.close(); r(); }); server.closeAllConnections(); }); } };
}

// ---- Dong lenh ----
function askHidden(label) { // go mat khau khong hien ra man hinh
  const rl = require('node:readline').createInterface({ input: process.stdin, output: new (require('node:stream').Writable)({ write(_, __, cb) { cb(); } }), terminal: !!process.stdin.isTTY });
  process.stdout.write(label);
  return new Promise(r => { let got = ''; rl.once('line', l => { got = l; rl.close(); }); rl.once('close', () => { process.stdout.write('\n'); r(got); }); });
}
// Hoi mat khau quan tri qua stdin, dung chung cho server.js va dev.js
async function hoiMatKhau() {
  const pass = await askHidden('Mật khẩu quản trị (ít nhất 10 ký tự, gõ không hiện chữ): ');
  if (process.stdin.isTTY && await askHidden('Gõ lại mật khẩu: ') !== pass) throw new Err(400, 'Hai lần gõ không giống nhau.');
  return pass;
}
async function main([cmd, ...args]) {
  let ch, mayChu; try { const { cauHinh } = require('./cauhinh.js'); mayChu = taoMayChu({ dir: cauHinh().dir }); ch = cauHinh(process.env, undefined, mayChu.choEnv()); } catch (e) { throw new Err(400, e.message); } // dia chi, ten mien, thu muc du lieu: mot cho
  const { dir, host, port, https, proxy, hosts } = ch; if (ch.tz) process.env.TZ = ch.tz;
  if (cmd === '--tao-admin') {
    if (args.length !== 1) throw new Err(400, 'Dùng: node server.js --tao-admin <tên>. Mật khẩu sẽ được hỏi sau, đừng ghi vào dòng lệnh.');
    cleanName(args[0]);
    const pass = await hoiMatKhau();
    const s = openDb(dir), fresh = await setAdmin(s, args[0], pass);
    s.db.close();
    return console.log(fresh ? 'Đã tạo tài khoản quản trị.' : 'Đã đặt lại mật khẩu và đăng xuất các phiên cũ.');
  }
  if (cmd === '--sao-luu') {
    const s = openDb(dir), out = path.join(dir, 'sao-luu'); let f;
    try { f = SL.chepDat({ store: s, openDb, dir, dau: 'omegavi' }).tep; } catch (e) { throw new Err(500, `Sao lưu thất bại, chưa có bản mới: ${e.message}`); } finally { s.db.close(); }
    console.log(`Đã sao lưu: ${f}\nChép tệp này sang máy khác. Chép riêng một lần tệp ${path.join(dir, PT.TEP_KHOA)} và cất chỗ khác: thiếu nó thì xác thực hai lớp phải cài lại và nhật ký không kiểm được.`);
    // Chep tay cung sang noi thu hai. Khong dua giu: chep tay khong bo ban nao o do
    if (ch.saoLuuThuHai) try { console.log(`Đã chép sang thư mục thứ hai: ${SL.chepThuHai({ dir, tep: f, dich: ch.saoLuuThuHai }).tep}`); } catch (e) { console.error(`Chép sang thư mục thứ hai thất bại: ${e.message} Bản ở ${out} vẫn còn.`); process.exitCode = 1; }
    return;
  }
  if (cmd === '--thu-khoi-phuc') { // mo mot ban CHEP cua ban sao luu trong thu muc tam, khong dung toi du lieu dang chay
    if (args.length !== 1 || !fs.existsSync(args[0])) throw new Err(400, 'Dùng: node server.js --thu-khoi-phuc <tệp sao lưu .db>');
    let kq; try { kq = SL.kiemBanSao(openDb, args[0], dir); } catch (e) { throw new Err(400, `Bản sao này KHÔNG dùng được, có thể bị hỏng, chép thiếu hoặc không phải của OmegaVI. Thử bản khác. (${e.message})`); }
    const { ok, nguoi, lanCuoi, nk } = kq;
    console.log(`Tệp ${ok === 'ok' ? 'lành' : 'HỎNG: ' + ok}. ${nguoi} người chơi, lần chơi cuối ${lanCuoi ? new Date(lanCuoi).toLocaleString('vi-VN') : 'chưa có'}. Nhật ký ${nk.so} dòng, ${nk.hong === null ? 'liền mạch' : `đứt ở dòng #${nk.hong}`}.`);
    if (ok !== 'ok' || nk.hong !== null) process.exitCode = 1;
    return;
  }
  if (cmd === '--thu-canh-bao') { // gui that mot tin thu toi CANH_BAO_URL; chi chay khi nguoi chu go lenh nay
    const gui = CB.taoGui(ch.canhBaoUrl);
    if (!gui) throw new Err(400, 'Cảnh báo ra ngoài đang tắt. Thêm CANH_BAO_URL vào may-chu.env để bật.');
    if (await gui('thu', false)) return console.log('Đã gửi tin thử.');
    throw new Err(502, 'Không gửi được tin thử.');
  }
  if (cmd === '--kiem-nhat-ky') {
    const s = openDb(dir), nk = s.kiemNhatKy(); s.db.close(); if (nk.hong !== null) process.exitCode = 1;
    return console.log(nk.hong === null ? `Nhật ký ${nk.so} dòng, liền mạch. Dấu cuối: ${nk.cuoi}\nChép dấu này ra giấy hoặc chỗ khác để sau này đối chiếu.` : `NHẬT KÝ BỊ ĐỨT ở dòng #${nk.hong}: có người sửa thẳng cơ sở dữ liệu, hoặc sai tệp khóa.`);
  }
  if (cmd === '--vai-tro' || cmd === '--tat-2lop') { // ai chay duoc lenh tren may chu thi da co moi quyen; van ghi nhat ky
    const vaiMoi = args[1], doi = cmd === '--vai-tro', haCuoi = doi && args[2] === '--ha-chu-cuoi', cach = `Dùng: node server.js --vai-tro <tên> <${Object.keys(PT.VAI).join('|')}, hoặc tên vai trò tự tạo> hoặc --tat-2lop <tên>`; if (args.length !== (doi ? 2 + haCuoi : 1)) throw new Err(400, cach);
    await create({ dir, giuChip: ch.giuChip }).close(); // tao du cot va bang neu day la co so du lieu cu
    const s = openDb(dir);
    try {
      const a = s.q('SELECT * FROM admins WHERE key = ?').get(args[0].normalize('NFKC').trim().toLowerCase()); if (!a) throw new Err(404, 'Không có quản trị này.');
      const vai = doi && PQ.timVai(s.q, vaiMoi); if (doi && !vai) throw new Err(400, `Không có vai trò này. ${cach}`);
      if (doi && vai !== 'chu' && a.vai === 'chu' && !haCuoi && s.q("SELECT COUNT(*) n FROM admins WHERE vai = 'chu'").get().n < 2) throw new Err(400, `${a.name} là Chủ cuối cùng. Hạ xuống thì không còn ai vào được mục chỉ Chủ, cho tới khi chạy lại lệnh này để đặt một Chủ. Vẫn muốn làm thì thêm --ha-chu-cuoi vào cuối lệnh.`);
      s.tx(() => { if (doi) s.q('UPDATE admins SET vai = ? WHERE id = ?').run(vai, a.id); else s.q('DELETE FROM admin_2lop WHERE aid = ?').run(a.id); s.q("DELETE FROM sessions WHERE kind = 'a' AND uid = ?").run(a.id); s.audit('(dòng lệnh)', doi ? 'Đổi vai trò quản trị' : 'Tắt xác thực hai lớp', `${a.name}${doi ? `: ${PQ.tenVai(s.q, a.vai) ?? 'không rõ'} → ${PQ.tenVai(s.q, vai)}` : ''}`); });
    } finally { s.db.close(); }
    return console.log('Xong. Các phiên của người này đã bị đăng xuất.');
  }
  if (cmd) throw new Err(400, 'Lệnh không có. Dùng: node server.js [--tao-admin <tên> | --sao-luu | --thu-khoi-phuc <tệp> | --thu-canh-bao | --kiem-nhat-ky | --vai-tro <tên> <vai> | --tat-2lop <tên>]');
  // Co khac trang thai ghi trong du lieu: chuyen truoc khi nhan nguoi choi. Sao luu hong, may chu cu chua tat hay chuyen loi thi nem ra, khong mo may
  { const s = openDb(dir), cu = !!giuChipLuc(s.q); s.db.close();
    if (cu !== ch.giuChip) {
      const r = await require('./chuyenvi.js').chuyen({ dir, bat: ch.giuChip, create, openDb, Err, ghiNghi, saoLuu: SL.saoLuu });
      console.log(`Đã chuyển sang chế độ ${ch.giuChip ? 'máy chủ' : 'trình duyệt'} giữ chip: đóng ${r.van} ván dở, hoàn ${r.chip.toLocaleString('vi-VN')} chip${r.ket ? `, ${r.ket} ván không hoàn được (xem Nghi vấn)` : ''}. Bản sao trước khi chuyển: ${r.tep}`);
    } }
  const app = create({ dir, mayChu, giuChip: ch.giuChip, captcha: ch.captcha, https, proxy, inRa: true, hosts, guiNgoai: CB.taoGui(ch.canhBaoUrl), saoLuuGio: ch.saoLuuGio });
  let dungLich = () => {};
  app.server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${port} đang có chương trình khác dùng. Đổi cổng bằng biến PORT.` : e.message); process.exit(1); });
  app.server.listen(port, host, () => {
    console.log(`[LIVE] Bản LIVE, dữ liệu thật: ${path.join(dir, 'omegavi.db')}`);
    console.log(`Sảnh: http://localhost:${port}   Quản trị: http://localhost:${port}/admin.html`);
    if (!PT.tuMayNay(app.server.address().address) && !https) console.warn('CẢNH BÁO: máy chủ đang mở ra mạng mà không có HTTPS. Người cùng mạng đọc được mật khẩu. Xem docs/phong-thu.md, mục đưa lên mạng.');
    if (new Date().getTimezoneOffset() !== -420) console.warn('CẢNH BÁO: máy chủ không chạy theo giờ Việt Nam, ngày mới (điểm danh, vòng quay, sự kiện) sẽ sai giờ. Thêm TZ=Asia/Ho_Chi_Minh vào may-chu.env rồi chạy lại.');
    if (https && !hosts.length) console.warn('CẢNH BÁO: HTTPS=1 nhưng chưa khai TEN_MIEN, người vào bằng tên miền sẽ bị từ chối.');
    if (ch.saoLuuThuHai && !ch.saoLuuGio) console.warn('CẢNH BÁO: đã đặt SAO_LUU_THU_HAI nhưng chưa đặt SAO_LUU_GIO nên KHÔNG có sao lưu tự động: thư mục thứ hai chỉ nhận bản khi chạy tay node server.js --sao-luu. Bật: thêm SAO_LUU_GIO=24 vào may-chu.env.');
    try { app.pt.quet(); } catch (e) { console.error(e); }
    console.log(ch.saoLuuGio ? `Sao lưu tự động mỗi ${ch.saoLuuGio} giờ, giữ ${ch.saoLuuGiu} bản trong ${path.join(dir, 'sao-luu')}.${ch.saoLuuThuHai ? ` Chép thêm sang ${ch.saoLuuThuHai}.` : ''}` : 'Sao lưu tự động đang tắt. Bật: thêm SAO_LUU_GIO=24 vào may-chu.env. Chép tay: node server.js --sao-luu');
    dungLich = SL.lenLich({ store: app, openDb, dir, gio: ch.saoLuuGio, giu: ch.saoLuuGiu, bao: app.pt.bao, lam: SL.saoLuuPhu, thuHai: ch.saoLuuThuHai });
    if (!app.q('SELECT 1 FROM admins').get()) console.log('Chưa có quản trị. Tạo bằng: node server.js --tao-admin <tên>');
  });
  for (const s of ['SIGINT', 'SIGTERM']) process.once(s, () => { dungLich(); app.close().then(() => process.exit(0)); });
}
module.exports = { create, taoHang, setAdmin, hoiMatKhau, openDb, docNghi, blank, cleanName, Err, GAMES };
if (require.main === module) main(process.argv.slice(2)).catch(e => { console.error(e instanceof Err ? e.message : e); process.exit(1); });
