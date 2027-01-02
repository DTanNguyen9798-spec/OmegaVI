// Casino Live: ban choi chung do MAY CHU dieu khien. server.js gan vao bang taoLive(); giao dien o g/live.js.
// Van: 'dat' (dem gio, nhan cuoc) -> 'khoa' (thoi nhan) -> 'mo' (rut ket qua bang crypto, tra chip, trinh duyet dien lai) -> van moi. Khong co ai ngoi thi ban 'nghi'.
//
// CHIP. PUT /api/save nhan nguyen cai vi tu trinh duyet, nen chip dang dat KHONG duoc nam trong ban luu w. Chip choi o day
// nam rieng trong bang lv_vi, trinh duyet khong co duong nao ghi vao:
//   - nap: w.chip -> lv_vi, rut: lv_vi -> w.chip. Ca hai kiem ver cua ban luu va tang ver trong cung giao dich, nen ban luu cu
//     (giu so chip truoc khi chuyen) bi tu choi 409 va lenh chuyen gui lap cung bi 409: khong xoa, khong nhan doi duoc chip.
//   - dat, tra, hoan: chi dung toi lv_vi, khong tang ver, nen van dang chay o day khong lam hong ban luu cua tro choi don.
// Luon dung: chip = nap - rut - dat + tra, va cuoc chua chot deu nam trong lv_cuoc (tra IS NULL). kiem() doi chieu.
const crypto = require('node:crypto');
const { nap: napTro } = require('./maychoi.js');
const MAX = Number.MAX_SAFE_INTEGER, TOI_DA = 1e9, IT_NHAT = 10; // moi cua it nhat 10 chip, so nguyen tuy y
// Muc cuoc tung ban (chu du an chot 26/12): [it nhat moi cua, toi da moi van]. Khoang nay khong vuot IT_NHAT, TOI_DA. Giao dien khong khai lai: lay muc tu goi may chu gui
const MUC_BAN = { longho: [1000, 1e7], baccarat: [1e4, 1e9], roulette: [100, 1e6], sicbo: [100, 5e5], xocdia: [10, 1e5] };
const NGAY = 864e5, GIU = 30 * NGAY;

// Dung lai dung cong thuc cua ban choi don: nap ca bo tro nhu sanh (maychoi.js), chi lay phan luat
const L = napTro();
const { bnShoe, bnLhWin, bnLhBack, bnBacPlay, bnBacBack, BN_BAC_CUA, bnRouMul, BN_OUT, SB, sbBack, XD, tron } = L('({ bnShoe, bnLhWin, bnLhBack, bnBacPlay, bnBacBack, BN_BAC_CUA, bnRouMul, BN_OUT, SB, sbBack, XD, tron })');
// Quan tri doi muc tra thi tinh bang chinh g/tile.js roi tra bang ve mac dinh ngay
const traTheo = (id, tile, b, kq) => { const i = JSON.stringify(id); return Number(L(`TILE.ap(${JSON.stringify({ [id]: tile })}, ${i}); { const x = TILE.ban(${i}, ${JSON.stringify(b)}, ${JSON.stringify(kq)}); TILE.ap({}, ${i}); x; }`)); };
const tong = o => Object.values(o).reduce((a, b) => a + b, 0);
// Giay Baccarat, Rong Ho giu thu tu tu van truoc. Chi khi co cam ket (DEV) moi xep lai nhu moi, de ket qua chi phu thuoc so cua van
const SHOE_MOI = L('BN_SHOE.slice()');
const xepLaiShoe = () => L('BN_SHOE').splice(0, SHOE_MOI.length, ...SHOE_MOI);

// cua: cac cua hop le; rut(r): r(n) la so deu trong [0, n); ma: ghi vao bang cau; tra: tong nhan lai (gom chip dat); dien: mili giay hoat canh
const LUAT = {
  longho: { cua: ['d', 't', 'h'], rut: r => { const [d, t] = bnShoe(2, r); return { d, t, win: bnLhWin(d, t) }; }, ma: k => k.win, tra: (b, k) => bnLhBack(b, k.win), dien: () => 3800 },
  baccarat: { cua: BN_BAC_CUA, rut: r => { const l = bnShoe(6, r); let i = 0; return bnBacPlay(() => l[i++]); }, ma: k => k.win, tra: (b, k) => bnBacBack(b, k), dien: k => 5400 + 1700 * (k.p.length + k.b.length - 4) },
  roulette: { cua: [...Array.from({ length: 37 }, (_, i) => 'n' + i), ...Object.keys(BN_OUT)], rut: r => ({ n: r(37) }), ma: k => k.n, tra: (b, k) => Object.entries(b).reduce((s, [c, v]) => s + v * bnRouMul(c, k.n), 0), dien: () => 5200 },
  sicbo: { cua: Object.keys(SB), rut: r => ({ d: [r(6) + 1, r(6) + 1, r(6) + 1] }), ma: k => tong(k.d), tra: (b, k) => sbBack(b, k.d), dien: () => 2800 },
  xocdia: { cua: Object.keys(XD), rut: r => ({ d: [r(2), r(2), r(2), r(2)] }), ma: k => tong(k.d), tra: (b, k) => Object.entries(b).reduce((s, [c, v]) => s + (XD[c][2](tong(k.d)) ? tron(v * XD[c][1]) : 0), 0), dien: () => 2800 },
};
for (const l of Object.values(LUAT)) l.cua = new Set(l.cua);
/*{DEV*/// Long Ho Dai Chien (chi DEV): tro rieng (so, dong mo, muc cuoc rieng), chia nhu Rong Ho; chi khac cua Hoa tra x12,8 (95,61%, khong qua 96%)
LUAT.longhoni = { ...LUAT.longho, cua: new Set(LUAT.longho.cua), tra: (b, k) => k.win === 'h' ? Math.floor((b.h || 0) * 128 / 10) + Math.floor((b.d || 0) / 2) + Math.floor((b.t || 0) / 2) : (b[k.win] || 0) * 2 };
/*LIVE:}*/
const BANG = `
  CREATE TABLE IF NOT EXISTS lv_vi(pid INTEGER PRIMARY KEY, chip INTEGER NOT NULL DEFAULT 0 CHECK(chip >= 0), nap INTEGER NOT NULL DEFAULT 0, rut INTEGER NOT NULL DEFAULT 0, dat INTEGER NOT NULL DEFAULT 0, tra INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS lv_van(van INTEGER NOT NULL, ban TEXT NOT NULL, kq TEXT NOT NULL, nguoi INTEGER NOT NULL, dat INTEGER NOT NULL, tra INTEGER NOT NULL, PRIMARY KEY(van, ban)) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS lv_cuoc(van INTEGER NOT NULL, ban TEXT NOT NULL, pid INTEGER NOT NULL, cua TEXT NOT NULL, dat INTEGER NOT NULL, tra INTEGER, hoan INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(van, ban, pid)) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS lv_cuoc_pid ON lv_cuoc(pid, van);
  CREATE INDEX IF NOT EXISTS lv_cuoc_treo ON lv_cuoc(pid) WHERE tra IS NULL;
  CREATE TABLE IF NOT EXISTS lv_lenh(pid INTEGER NOT NULL, ma TEXT NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY(pid, ma)) WITHOUT ROWID;
  CREATE INDEX IF NOT EXISTS lv_lenh_luc ON lv_lenh(luc);
  CREATE TABLE IF NOT EXISTS lv_ngoai(ma TEXT PRIMARY KEY, pid INTEGER NOT NULL, dat INTEGER NOT NULL, tra INTEGER, huy INTEGER NOT NULL DEFAULT 0, luc INTEGER NOT NULL) WITHOUT ROWID;`;

// nhip: { dat, khoa, xem } mili giay, dien la he so hoat canh; rnd: chi bai kiem thu moi doi. Mac dinh la crypto.randomInt
/*{DEV*/const BN_WHEEL = L('BN_WHEEL');
// Cua ghe may hay dat (chi de ban co nguoi)
const MAY_CUA = { longho: ['d', 't', 'd', 't', 'h'], baccarat: ['p', 'b', 'p', 'b', 't'], roulette: ['red', 'black', 'odd', 'even', 'low', 'high', 'd1', 'd2', 'c1', 'n7', 'n17'], sicbo: ['tai', 'xiu', 'tai', 'xiu', 'chan', 'le'], xocdia: ['chan', 'le', 'chan', 'le', 'do3', 'trang3'] };
MAY_CUA.longhoni = MAY_CUA.longho;
// Chu du an chot 01/01/2027: hai ban Rong Ho, Baccarat, Roulette nhan cuoc tu 10 chip (DEV)
MUC_BAN.longho = [10, 1e7]; MUC_BAN.longhoni = [10, 1e7]; MUC_BAN.baccarat = [10, 1e9]; MUC_BAN.roulette = [10, 1e6];
/*LIVE:}*/function taoLive({ store, Err, playerOf, mine, putW, tat = () => false, tile = () => undefined, nhip = {}, rnd = n => crypto.randomInt(n), env = process.env, chan = () => {}, nha = () => {}, traVe = () => {}, hu: hu0 = null, onHu = () => {}, cb = null, banThem = {}, vaoBan = () => false, mucBan = MUC_BAN/*{DEV*/, mucNguoi = null, huHop = () => true, thu = null, vong = null, phu = null/*LIVE:}*/ }) { // mucBan: bang { ma tro: [it, nhieu] } hay ham (ma tro) -> [it, nhieu] (ban DEV chinh duoc o quan tri). chan(pid, them, van), nha(pid, so, van), traVe(pid, so, luc), hu(id): { n, x } hay null la muc no hu dang bat, cb (cam ket bam, congbang.js): chi ban DEV truyen vao. banThem: { ma ban: ma tro }, ban rieng cung luat va muc tra voi tro do; ai vao duoc do vaoBan(ma, pid) quyet
  const { db, q, tx } = store, N = { dat: 15000, khoa: 1200, xem: 4000, dien: 1, gom: 400, ...nhip };
  const loi = (st, m, them) => { throw new Err(st, m, them); };
/*{DEV*/  // vong: { ma tro: luat } cua dev/banchung-luat.js (Tai Xiu, Bau Cua, Dua Thu, Lo To). Ca ban mot muc tra: muc rieng tung tai khoan khong ap o cac tro nay
  if (vong && mucNguoi) { const rieng = mucNguoi; mucNguoi = (pid, id) => Object.hasOwn(vong, id) ? undefined : rieng(pid, id); }
/*LIVE:}*/  db.exec(BANG);
  const mucCua = tro => { const m = typeof mucBan === 'function' ? mucBan(tro) : mucBan[tro]; return m && [m[0], m[1]]; }; // khong co muc rieng thi undefined, goi gui di khong co muc
  const kemMuc = m => m && { muc: m };
  // No hu (chi DEV): so rut tu hat da cam ket cua van nen phai co cb. hu: phan no hu nam trong cot tra; huThu: so thu may trong day so cua van la luot rut hu cua nguoi do
  const coHu = !!(hu0 && cb), hu = coHu ? hu0 : () => null;
  if (coHu) for (const k of ['hu', 'huThu']) if (!q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = ?").get(k)) db.exec(`ALTER TABLE lv_cuoc ADD COLUMN ${k} INTEGER NOT NULL DEFAULT 0`);

/*{DEV*/  // Muc tra rieng cua tung nguoi (dev/kmtile.js): chot o lan dat dau cua van, ghi vao lv_cuoc.tile; NULL la theo muc chung cua van
  // Muc rieng cong hu ra ngoai 85..99% (vd. 99% + hu 1,5%) thi cuoc do khong an hu, nhu mucHu() cua choi.js o ban mot nguoi. huHop(ma tro, muc rieng, hu)
  const boHu = (b, rieng, h) => !!h && rieng != null && !huHop(b.goc, rieng, h);
  if (mucNguoi && !q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'tile'").get()) db.exec('ALTER TABLE lv_cuoc ADD COLUMN tile REAL');
  // Van bi ep ket qua (dev_cho): danh dau tung cuoc. Bien lai goi dung ten; thong ke ti le tra, doanh so, dieu kien cuoc bo qua, nhu choi_van.kb o tro choi don
  if (thu && !q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get()) db.exec('ALTER TABLE lv_cuoc ADD COLUMN ep INTEGER NOT NULL DEFAULT 0');
  if (phu) for (const k of ['phu_dat', 'phu_tra']) if (!q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = ?").get(k)) db.exec(`ALTER TABLE lv_cuoc ADD COLUMN ${k} INTEGER NOT NULL DEFAULT 0`);
  db.exec('CREATE TABLE IF NOT EXISTS lv_cau(ban TEXT PRIMARY KEY, cau TEXT NOT NULL) WITHOUT ROWID'); // bang cau: ket qua that da mo cua tung ban, giu qua khoi dong lai
/*LIVE:}*/  // ---- Vi Live ----
  const vi = pid => q('SELECT chip FROM lv_vi WHERE pid = ?').get(pid)?.chip ?? 0;
  const cong = (pid, so) => { const r = q('UPDATE lv_vi SET chip = chip + ?, tra = tra + ? WHERE pid = ?').run(so, so, pid); if (!r.changes) throw new Error(`Không có ví Live của #${pid}`); };
  const tru = (pid, so) => { if (!q('UPDATE lv_vi SET chip = chip - ?, dat = dat + ? WHERE pid = ? AND chip >= ?').run(so, so, pid, so).changes) loi(400, 'Không đủ chip ở bàn. Mang thêm chip vào.', { thieu: true }); };
  const hoanTra = (pid, so) => q('UPDATE lv_vi SET chip = chip + ?, dat = dat - ? WHERE pid = ?').run(so, so, pid);
  const treo = pid => !!q('SELECT 1 FROM lv_cuoc WHERE pid = ? AND tra IS NULL LIMIT 1').get(pid);
  // Van bi ngat (tat may, loi khi chot): ket qua va tien tra ghi trong MOT giao dich, nen cuoc con tra IS NULL la chua ai duoc tra. Tra lai nguyen chip
  function hoan(dk = '', ...a) {
    return tx(() => {
      const l = q(`SELECT van, ban, pid, dat FROM lv_cuoc WHERE tra IS NULL${dk}`).all(...a);
      for (const c of l) { cong(c.pid, c.dat); traVe(c.pid, c.dat, c.van); q('UPDATE lv_cuoc SET tra = dat, hoan = 1 WHERE van = ? AND ban = ? AND pid = ?').run(c.van, c.ban, c.pid); }
      return l.length;
    });
  }
  const don = () => { const m = Date.now() - GIU; q('DELETE FROM lv_cuoc WHERE van < ? AND tra IS NOT NULL').run(m); q('DELETE FROM lv_van WHERE van < ?').run(m); q('DELETE FROM lv_lenh WHERE luc < ?').run(Date.now() - 600000); cb?.don(m); };
  const daHoan = hoan();
  if (daHoan) console.log(`Casino Live: đã hoàn chip cho ${daHoan} cược của ván bị ngắt.`);
  tx(don);

  // ---- Ban ----
/*{DEV*/  // Biet danh ghe may: kho chung voi phong chung. Chi nap khi co ghe may (thu), may chu LIVE khong nap gi trong dev/
  const BD = thu && require('./dev/biet-danh.js'), boNguon = BD && BD.dangKy(() => Object.values(ban).flatMap(b => b.tenMay ?? [])); // ten dang ngoi, de phong chung it trung
/*LIVE:}*/  let dung = false, noi = 0, vanCuoi = q('SELECT MAX(van) m FROM lv_cuoc').get().m ?? 0, donLuc = Date.now();
  // ngoi: pid -> { ten, noi: Set ket noi }; cuoc: pid -> { ten, cua, dat }, chi de hien, so that o lv_cuoc
/*{DEV*/  const luatPhu = Object.fromEntries(Object.keys(phu ?? {}).filter(k => LUAT[k]).map(k => [k, Object.assign(Object.create(LUAT[k]), { cua: new Set([...LUAT[k].cua, ...phu[k].CUA]) })])); // ke thua LUAT (rut, dien, tra van la cua LUAT), chi them cua; ban VIP dung chung mot luat voi ban goc
/*LIVE:}*/  const ban = Object.fromEntries([...Object.keys(LUAT)/*{DEV*/.filter(id => id !== 'longhoni' || phu?.longhoni)/*LIVE:}*/.map(id => [id, id]), /*{DEV*/...Object.keys(vong ?? {}).map(id => [id, id]), /*LIVE:}*/...Object.entries(banThem)].map(([id, goc]) => [id, { id, goc, luat: /*{DEV*/vong?.[goc] ?? luatPhu[goc] ?? /*LIVE:}*/LUAT[goc], van: 0, pha: 'nghi', den: 0, lau: 0, dien: 0, kq: null, ra: [], cau: [], ngoi: new Map(), cuoc: new Map(), lenh: new Map(), doi: new Set(), gom: null, hen: null }]));
/*{DEV*/  // Nap lai bang cau. Ban chua co dong nao (nang cap) thi lay tu lv_van: chi cac van co nguoi dat con luu
  for (const b of Object.values(ban)) {
    const r = q('SELECT cau FROM lv_cau WHERE ban = ?').get(b.id);
    try { b.cau = r ? JSON.parse(r.cau) : q('SELECT kq FROM lv_van WHERE ban = ? ORDER BY van DESC LIMIT 72').all(b.id).reverse().map(x => b.luat.ma(JSON.parse(x.kq))); }
    catch (e) { console.error('Casino Live: không đọc được bảng cầu', b.id, e); b.cau = []; }
  }
/*LIVE:}*/  const layBan = id => typeof id === 'string' && Object.hasOwn(ban, id) ? ban[id] : loi(404, 'Không có bàn này');
  const banVao = (id, pid) => { const b = layBan(id); return b.id === b.goc || vaoBan(b.id, pid) ? b : loi(403, 'Bàn này dành riêng.'); };
  const con = b => Math.max(0, b.den - Date.now());
  const goi = (ten, o) => `event:${ten}\ndata:${JSON.stringify(o)}\n\n`;
  const toi = (b, pid) => {
    const c = b.cuoc.get(pid), cu = q(`SELECT van, dat, tra, hoan${coHu ? ', hu' : ''} FROM lv_cuoc WHERE pid = ? AND ban = ? AND tra IS NOT NULL ORDER BY van DESC LIMIT 1`).get(pid, b.id);
/*{DEV*/    const rieng = mucNguoi && (c ? c.tile : mucNguoi(pid, b.goc));
/*LIVE:}*/    return { chip: vi(pid), van: b.van, cua: c?.cua ?? {}, dat: c?.dat ?? 0, treo: treo(pid), cu/*{DEV*/, ...(boHu(b, rieng, b.pha === 'nghi' ? hu(b.goc) : b.hu) && { khongHu: 1 }), ...(mucNguoi && b.id !== b.goc && mucAp(b, rieng))/*LIVE:}*/ };
  };
/*{DEV*/  // Trang ban VIP khong co cau hinh cua sanh: gui kem muc dang ap (tile, trang gui lai dung so nay khi dat) va muc rieng (rieng, null la theo muc chung)
  const mucAp = (b, rieng) => ({ rieng: rieng ?? null, tile: rieng ?? (b.pha === 'nghi' ? tile(b.goc) : b.tile) ?? null });
/*LIVE:}*/  const dong1 = (b, pid) => { const c = b.cuoc.get(pid); return [c?.ten ?? b.ngoi.get(pid).ten, c?.dat ?? 0, c?.cua ?? {}]; };
  function ghi(res, s) { // may qua cham thi cat, trinh duyet tu noi lai va nhan ban chup moi
    if (res.destroyed) return;
    res.write(s); if (res.writableLength > 262144) res.destroy();
  }
  // Mot goi cho ca ban; rieng(pid) neu co thi noi them phan cua tung nguoi
  function phat(b, s, rieng) { for (const [pid, g] of b.ngoi) { const r = s + (rieng?.(pid) ?? ''); for (const k of g.noi) ghi(k.res, r); } /*{DEV*/for (const nhan of b.xem ?? []) nhan(s); /*LIVE:}*/}
  const gui1 = (b, pid) => { const g = b.ngoi.get(pid); if (g) { const s = goi('toi', toi(b, pid)); for (const k of g.noi) ghi(k.res, s); } };
  function doi(b, pid) { // gom thay doi cuoc va cho ngoi, moi 0,4 giay phat mot lan
    b.doi.add(pid);
    if (!b.gom && !dung) b.gom = setTimeout(() => xa(b), N.gom);
  }
  function xa(b) {
    clearTimeout(b.gom); b.gom = null; if (!b.doi.size) return;
    const ds = [], roi = [];
    for (const pid of b.doi) { if (b.ngoi.has(pid) || b.cuoc.has(pid)) ds.push(dong1(b, pid)); else roi.push(b.ten.get(pid)); }
    b.doi.clear(); b.ten.clear(); phat(b, goi('doi', { n: b.ngoi.size, ds, roi: roi.filter(Boolean) }));
/*{DEV*/    guiMay(b);
/*LIVE:}*/  }
  for (const b of Object.values(ban)) b.ten = new Map(); // ten nguoi vua roi, cho goi ke tiep
  const hen = (b, ms, fn) => {
    clearTimeout(b.hen); if (dung) return;
    b.hen = setTimeout(() => { try { fn(b); } catch (e) { console.error('Casino Live', b.id, e); hen(b, 2000, ngat); } }, ms);
  };
  const vaoPha = (b, pha, ms) => { b.pha = pha; b.lau = ms; b.den = Date.now() + ms; };

/*{DEV*/  // Ghe may (chi DEV). May chi song trong bo nho: khong dong lv_*, khong dung vi, cuoc that, hu, gioi han hay so sach.
  // May nhuong ghe cho nguoi that: hien toi da (so quan tri dat - so nguoi dang ngoi).
  const goiMay = b => goi('may', { ds: [...(b.may ?? [])].slice(0, Math.max(0, thu.may(b.goc) - b.ngoi.size)).map(([t, v]) => [t, v.dat, v.cua, v.tra]) });
  const guiMay = b => { if (thu && !dung) phat(b, goiMay(b)); };
  function xepMay(b) {
    b.henMay?.forEach(clearTimeout); b.henMay = []; b.may = new Map(); if (!thu) return;
    const chon = l => l[Math.floor(Math.random() * l.length)], [it, nhieu] = b.muc ?? [IT_NHAT, TOI_DA], tran = thu.may(b.goc), van = b.van;
    // So may moi ban mot khac, van nay sang van sau them bot mot ghe; khong qua so quan tri dat
    const san = Math.max(Math.min(tran, 1), tran - 3), so = b.soMay = tran && Math.min(tran, Math.max(san, b.soMay === undefined ? san + Math.floor(Math.random() * (tran - san + 1)) : b.soMay + chon([-1, 0, 0, 1])));
    // Ghe giu biet danh qua cac van, thinh thoang mot nguoi doi ghe. Khong trung ten nguoi dang ngoi
    const thatTen = new Set([...b.ngoi.values()].map(g => g.ten)), l = (b.tenMay ?? []).filter(t => !thatTen.has(t) && Math.random() > .1).slice(0, so);
    while (l.length < so) l.push(BD.lay([...l, ...thatTen]));
    b.tenMay = l;
    for (const ten of l) {
      const v = { dat: 0, cua: {} }; b.may.set(ten, v);
      for (let j = chon([1, 2, 2, 3, 4]); j > 0; j--) b.henMay.push(setTimeout(() => {
        if (dung || b.van !== van || b.pha !== 'dat') return;
        const k = b.luat.mot && Object.keys(v.cua)[0] || chon(b.luat.may?.() ?? MAY_CUA[b.goc]), n = Math.min(nhieu - v.dat, it * chon([1, 1, 1, 2, 2, 3, 5, 10]));
        if (n >= it) { v.cua[k] = (v.cua[k] ?? 0) + n; v.dat += n; guiMay(b); }
      }, Math.round(N.dat * (.08 + Math.random() * .8))));
    }
  }
  // Ket qua sap san cua quan tri (dev_cho, cung kich ban voi tro choi don): q la day so thay cho so ngau nhien
  function epKq(b, x, so) {
    if (b.goc === 'roulette') return { n: BN_WHEEL[x.q[0]], ep: 1 };
    const l = [...x.q]; xepLaiShoe();
    return { ...b.luat.rut(n => { const v = l.length ? l.shift() : so(n); return typeof v === 'function' ? v(n) : v; }), ep: 1 };
  }
/*LIVE:}*/  function moVan(b) {
    if (Date.now() - donLuc > NGAY / 4) { donLuc = Date.now(); tx(don); }
    kiemPhien(b);
    const roi = [...b.cuoc].filter(([pid]) => !b.ngoi.has(pid)).map(([, c]) => c.ten); // da roi ban nhung con cuoc o van vua xong
    b.cuoc.clear(); b.lenh.clear(); b.kq = null; b.ra = [];
/*{DEV*/    b.henMay?.forEach(clearTimeout); b.may = new Map();
/*LIVE:}*/    const tam = tat(b.goc);
    if (tam || !b.ngoi.size) { vaoPha(b, 'nghi', 0); phat(b, goi('nghi', { tam, roi, ...kemMuc(mucCua(b.goc)) })); if (b.ngoi.size) hen(b, 5000, moVan); return; }
    b.van = vanCuoi = Math.max(vanCuoi + 1, Date.now());
    b.hu = hu(b.goc); b.tile = tile(b.goc); b.muc = mucCua(b.goc); // van nay tra theo muc tra va nhan theo muc cuoc luc mo van
    cb?.mo(b.van, b.id, { tile: b.tile ?? null, hu: b.hu }); // cam ket truoc khi nhan cuoc dau tien
    vaoPha(b, 'dat', N.dat); hen(b, N.dat, khoa);
    phat(b, goi('van', { van: b.van, con: N.dat, lau: N.dat, n: b.ngoi.size, roi, ...(coHu && { hu: b.hu }), ...kemMuc(b.muc) }), pid => goi('toi', toi(b, pid)));
/*{DEV*/    xepMay(b); guiMay(b);
/*LIVE:}*/  }
  function khoa(b) {
    vaoPha(b, 'khoa', N.khoa); xa(b); hen(b, N.khoa, mo);
    phat(b, goi('khoa', { van: b.van, con: N.khoa, lau: N.khoa }));
  }
  // Da khoa cuoc roi moi rut. Rut, tra chip va ghi van nam trong mot giao dich
  function mo(b) {
    const st = cb?.lay(b.van, b.id);
    if (cb && !st) throw new Error(`Mất hạt đã cam kết của ván ${b.van}`); // khong rut bang so khac: ngat() hoan chip
    if (st) xepLaiShoe();
    /*{DEV*/const gop = {}; for (const c of b.cuoc.values()) for (const k in c.cua) gop[k] = (gop[k] ?? 0) + c.cua[k];
    const ep = b.luat.vong ? null : thu?.ep(b.goc, gop), kq = ep ? epKq(b, ep, st ? st.so : rnd) : b.luat.rut(st ? st.so : rnd);
/*LIVE:const kq = b.luat.rut(st ? st.so : rnd);
}*/    const ds = tx(() => {
      const l = q(/*{DEV*/`SELECT pid, cua, dat${mucNguoi ? ', tile' : ''} FROM lv_cuoc WHERE van = ? AND ban = ? AND tra IS NULL ORDER BY pid`/*LIVE:'SELECT pid, cua, dat FROM lv_cuoc WHERE van = ? AND ban = ? AND tra IS NULL ORDER BY pid'}*/).all(b.van, b.id);
      for (const c of l) {
        c.tra = /*{DEV*/b.luat.vong ? b.luat.tra(JSON.parse(c.cua), kq, b.tile) : (c.tile ?? b.tile) === undefined ? b.luat.tra(JSON.parse(c.cua), kq) : traTheo(b.goc, c.tile ?? b.tile, JSON.parse(c.cua), kq)/*LIVE:b.tile === undefined ? b.luat.tra(JSON.parse(c.cua), kq) : traTheo(b.goc, b.tile, JSON.parse(c.cua), kq)}*/;
/*{DEV*/        if (phu?.[b.goc]) { // cua phu Rong Ho (dev/rongho-luat.js): muc tra co dinh, khong theo tile. Ghi rieng de so do ti le tra (minhbach.js) tru ra
          const o = JSON.parse(c.cua), dp = phu[b.goc].dat(o), tp = phu[b.goc].tra(o, kq); c.tra += tp;
          if (dp) q('UPDATE lv_cuoc SET phu_dat = ?, phu_tra = ? WHERE van = ? AND ban = ? AND pid = ?').run(dp, tp, b.van, b.id, c.pid);
        }
/*LIVE:}*/        if (!Number.isSafeInteger(c.tra) || c.tra < 0) throw new Error(`Số trả sai: ${c.tra}`);
/*{DEV*/        if (ep) q('UPDATE lv_cuoc SET ep = 1 WHERE van = ? AND ban = ? AND pid = ?').run(b.van, b.id, c.pid); // truoc khi ghi tra: trigger chot van doc cot nay
/*LIVE:}*/        if (c.tra) traVe(c.pid, c.tra, b.van); // gioi han thua khong tinh no hu
        // Moi nguoi mot luot, rut sau ket qua, theo thu tu ma tai khoan; muc hu chot luc mo van
        if (b.hu/*{DEV*/ && !ep/*LIVE:}*/) { c.hu = st.so(b.hu.n) === 0/*{DEV*/ && !boHu(b, c.tile, b.hu) /* van rut, de luot cua nguoi sau khong doi *//*LIVE:}*/ ? /*{DEV*/(c.dat - (phu?.[b.goc]?.dat(JSON.parse(c.cua)) ?? 0)) * b.hu.x/*LIVE:c.dat * b.hu.x}*/ : 0; c.tra += c.hu; if (!Number.isSafeInteger(c.tra)) throw new Error(`Số trả sai: ${c.tra}`); q('UPDATE lv_cuoc SET tra = ?, hu = ?, huThu = ? WHERE van = ? AND ban = ? AND pid = ?').run(c.tra, c.hu, st.thu(), b.van, b.id, c.pid); }
        else q('UPDATE lv_cuoc SET tra = ? WHERE van = ? AND ban = ? AND pid = ?').run(c.tra, b.van, b.id, c.pid);
        if (c.tra) cong(c.pid, c.tra);
/*{DEV*/        if (ep) thu.xong?.(c.pid, c.tra - c.dat); // lai lo vao so nguon 'epbai', khong vao so cua tro
/*LIVE:}*/      }
      if (l.length) {
        q('INSERT INTO lv_van VALUES(?, ?, ?, ?, ?, ?)').run(b.van, b.id, JSON.stringify(kq), l.length, l.reduce((s, c) => s + c.dat, 0), l.reduce((s, c) => s + c.tra, 0));
        q('INSERT INTO plays VALUES(?, ?) ON CONFLICT(game) DO UPDATE SET n = n + excluded.n').run(b.goc, l.length);
      }
      st?.luu(l.length);
/*{DEV*/      q('INSERT INTO lv_cau VALUES(?, ?) ON CONFLICT(ban) DO UPDATE SET cau = excluded.cau').run(b.id, JSON.stringify([...b.cau, b.luat.ma(kq)].slice(-72)));
/*LIVE:}*/      return l;
    });
    b.kq = kq; b.cau = [...b.cau, b.luat.ma(kq)].slice(-72); b.dien = Math.round(b.luat.dien(kq) * N.dien);
    b.ra = ds.map(c => [b.cuoc.get(c.pid)?.ten ?? '', c.dat, c.tra, ...(c.hu ? [c.hu] : [])]);
    // Tin no hu cho ca sanh doi trinh duyet dien xong ket qua
    const trung = ds.filter(c => c.hu); if (trung.length) setTimeout(() => { if (!dung) trung.forEach(c => onHu({ ten: q('SELECT name FROM players WHERE id = ?').get(c.pid)?.name, tro: b.goc, chip: c.hu })); }, b.dien + 500).unref();
    const co = new Set(ds.map(c => c.pid));
    vaoPha(b, 'mo', b.dien + N.xem); hen(b, b.lau, moVan);
    phat(b, goi('mo', { van: b.van, con: b.lau, lau: b.lau, dien: b.dien, kq, ra: b.ra, cau: b.cau }), pid => co.has(pid) ? goi('toi', toi(b, pid)) : '');
/*{DEV*/    b.henMay?.forEach(clearTimeout); for (const v of b.may?.values() ?? []) v.tra = b.luat.tra(v.cua, kq, b.tile); guiMay(b);
/*LIVE:}*/  }
  function ngat(b) { // co loi giua van: hoan chip van do roi mo van moi
    const l = [...b.cuoc.keys()], n = hoan(' AND van = ? AND ban = ?', b.van, b.id);
    b.cuoc.clear(); phat(b, goi('ngat', { van: b.van, n })); l.forEach(pid => gui1(b, pid)); moVan(b);
  }

  // ---- Noi (SSE) ----
  function chup(b) {
    const ds = [...new Set([...b.ngoi.keys(), ...b.cuoc.keys()])].map(pid => dong1(b, pid));
    return { ban: b.id, van: b.van, pha: b.pha, tam: b.pha === 'nghi' && tat(b.goc), con: con(b), lau: b.lau, dien: b.dien, n: b.ngoi.size, ds, kq: b.kq, ra: b.ra, cau: b.cau, ...(coHu && { hu: b.pha === 'nghi' ? hu(b.goc) : b.hu }), ...kemMuc(b.pha === 'nghi' ? mucCua(b.goc) : b.muc) };
  }
  function roi(b, k) {
    if (!k.song) return; k.song = false; noi--; clearInterval(k.nhip);
    const g = b.ngoi.get(k.pid); g.noi.delete(k);
    if (!g.noi.size) { b.ngoi.delete(k.pid); if (!dung) { b.ten.set(k.pid, g.ten); doi(b, k.pid); } }
  }
  function kiemPhien(b) { // phien het han, dang xuat, bi khoa, hay het quyen vao ban rieng thi moi ra
    for (const [pid, g] of b.ngoi) for (const k of g.noi) if (playerOf(k.c)?.id !== pid || (b.id !== b.goc && !vaoBan(b.id, pid))) { ghi(k.res, goi('het', {})); k.res.end(); roi(b, k); }
  }
  function nghe(c) {
    const b = banVao(c.query.get('ban'), c.player.id), p = c.player, res = c.res;
    let cua = 0; for (const x of Object.values(ban)) cua += x.ngoi.get(p.id)?.noi.size ?? 0;
    if (cua >= 6) loi(429, 'Bạn đang mở quá nhiều bàn Live.');
    if (noi >= 3000) loi(503, 'Bàn Live đang đầy, thử lại sau.');
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const k = { res, c, pid: p.id, song: true }; noi++;
    if (!b.ngoi.has(p.id)) { b.ngoi.set(p.id, { ten: p.name, noi: new Set() }); doi(b, p.id); }
    b.ngoi.get(p.id).noi.add(k);
    res.on('close', () => roi(b, k)); res.on('error', () => {});
    k.nhip = setInterval(() => ghi(res, goi('nhip', 1)), 15000);
    // Noi lai lech nhau de 300 may khong do vao cung luc
    ghi(res, `retry:${1000 + Math.floor(Math.random() * 2000)}\n${goi('chup', chup(b))}${goi('toi', { ...toi(b, p.id), uid: p.id, ten: p.name })}`);
/*{DEV*/    if (thu) ghi(res, goiMay(b));
    if (b.xem) ghi(res, goi('quansat', { n: b.xem.size }));
/*LIVE:}*/    if (b.pha === 'nghi') hen(b, 0, moVan);
  }
/*{DEV*/
  // Quan tri quan sat (dev/quansat.js): chi nhan dung goi chung cua ca ban (khong co 'toi'), khong ngoi ghe, khong lam ban chay. Tra ve ham roi ban
  function xem(id, nhan) {
    const b = layBan(id), ds = b.xem ??= new Set(); ds.add(nhan);
    phat(b, goi('quansat', { n: ds.size }));
    nhan(goi('chup', chup(b)));
    return () => { if (ds.delete(nhan) && !dung) phat(b, goi('quansat', { n: ds.size })); };
  }
/*LIVE:}*/

  // ---- Lenh cua nguoi choi. server.js chay moi lenh trong mot giao dich va da kiem phien ----
  const dungNguoi = c => { if (c.body.uid !== c.player.id) loi(409, 'Bạn vừa đổi tài khoản ở tab khác.', { other: true }); };
  const so = n => Number.isSafeInteger(n) && n > 0 ? n : loi(400, 'Số chip không hợp lệ.');
  const sauDo = (b, pid) => { doi(b, pid); setImmediate(() => { if (!dung) gui1(b, pid); }); }; // sau khi giao dich da xong
  function moCuoc(b, van) { if (van !== b.van || b.pha !== 'dat' || Date.now() >= b.den) loi(409, 'Đã khóa cược, đợi ván sau.', { khoa: true }); }
/*{DEV*/  // Ban dang mo giu muc luc mo (g/tile.js), dong mo lai moi lay muc moi (moLai); van dang chay co the con giu muc cu (can) toi van sau
  const cauDoiMuc = (can, moLai, gui) => 'Tỉ lệ trả vừa đổi. ' + (moLai === can ? 'Đóng bàn rồi mở lại.' : gui === moLai ? 'Đợi ván sau.' : 'Đóng bàn rồi mở lại. Đợi ván sau.');
/*LIVE:}*/  function dat(c) {
    dungNguoi(c);
    const { ma, van, cua } = c.body, pid = c.player.id, b = banVao(c.body.ban, pid);
    if (typeof ma !== 'string' || !/^[\w-]{8,40}$/.test(ma)) loi(400, 'Thiếu mã lệnh.');
    if (q('SELECT 1 FROM lv_lenh WHERE pid = ? AND ma = ?').get(pid, ma)) return { ...toi(b, pid), lap: true }; // gui lap: khong tru lan nua
    moCuoc(b, van);
/*{DEV*/    const rieng = b.cuoc.has(pid) ? b.cuoc.get(pid).tile : mucNguoi?.(pid, b.goc);
    // Dang co muc rieng thi lenh phai ghi muc nguoi choi da thay. Lech thi day ngay muc dang ap cho trang cua nguoi do
    if ((rieng !== undefined || 'tile' in c.body) && c.body.tile !== (rieng ?? b.tile ?? null)) setImmediate(() => { if (!dung) gui1(b, pid); });
/*LIVE:}*/    if (/*{DEV*/rieng !== undefined && !('tile' in c.body) || /*LIVE:}*/'tile' in c.body && c.body.tile !== (/*{DEV*/rieng ?? /*LIVE:}*/b.tile ?? null)) loi(400, /*{DEV*/cauDoiMuc(rieng ?? b.tile ?? null, mucNguoi?.(pid, b.goc) ?? tile(b.goc) ?? null, c.body.tile)/*LIVE:'Tỉ lệ trả vừa đổi. Đóng bàn rồi mở lại, hoặc đợi ván sau.'}*//*{DEV*/, { doiMuc: true }/*LIVE:}*/);
    const l = cua !== null && typeof cua === 'object' && !Array.isArray(cua) ? Object.entries(cua) : [];
    const [mucMin, mucMax] = b.muc ?? [IT_NHAT, TOI_DA]; // muc chot luc mo van; khong co muc rieng thi chi giu muc chung cua ca sanh
    if (!l.length || !l.every(([k, v]) => b.luat.cua.has(k) && Number.isSafeInteger(v) && v >= mucMin && v <= TOI_DA)) loi(400, `Cửa hoặc số chip không hợp lệ. Mỗi cửa đặt số nguyên từ ${mucMin.toLocaleString('vi-VN')} chip.`);
    const lan = (b.lenh.get(pid) ?? 0) + 1; if (lan > 200) loi(429, 'Đặt quá nhiều lần trong một ván.');
    const cu = b.cuoc.get(pid), them = tong(cua), moi = { ...cu?.cua }, dat = (cu?.dat ?? 0) + them;
    if (dat > mucMax) loi(400, `Mỗi ván đặt tối đa ${mucMax.toLocaleString('vi-VN')} chip.`);
    for (const [k, v] of l) moi[k] = (moi[k] ?? 0) + v;
/*{DEV*/    if (b.luat.mot && Object.keys(moi).length > 1) loi(400, b.luat.mot);
/*LIVE:}*/    cb?.gop(b.van, b.id, pid, c.body); // sai cam ket thi ca lenh huy
    chan(pid, them, dat, b.van); // b.van: luc mo van, cuoc tinh vao ngay do nhu luc rut va luc tra
    tru(pid, them);
    q('INSERT INTO lv_lenh VALUES(?, ?, ?)').run(pid, ma, Date.now());
    q('INSERT INTO lv_cuoc(van, ban, pid, cua, dat) VALUES(?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET cua = excluded.cua, dat = excluded.dat').run(b.van, b.id, pid, JSON.stringify(moi), dat);
/*{DEV*/    if (rieng !== undefined) q('UPDATE lv_cuoc SET tile = ? WHERE van = ? AND ban = ? AND pid = ?').run(rieng, b.van, b.id, pid);
/*LIVE:}*/    b.lenh.set(pid, lan); b.cuoc.set(pid, { ten: c.player.name, cua: moi, dat/*{DEV*/, tile: rieng/*LIVE:}*/ }); sauDo(b, pid);
    return toi(b, pid);
  }
  function xoa(c) {
    dungNguoi(c);
    const b = layBan(c.body.ban), pid = c.player.id, r = b.cuoc.get(pid); moCuoc(b, c.body.van);
    if (r) { cb?.bo(b.van, b.id, pid); hoanTra(pid, r.dat); nha(pid, r.dat, b.van); q('DELETE FROM lv_cuoc WHERE van = ? AND ban = ? AND pid = ?').run(b.van, b.id, pid); b.cuoc.delete(pid); sauDo(b, pid); }
    return toi(b, pid);
  }
  const baoVi = pid => setImmediate(() => { if (!dung) for (const b of Object.values(ban)) gui1(b, pid); });
  function nap(c) {
    const w = mine(c), n = so(c.body.so), pid = c.player.id;
    if (n > w.chip) loi(400, `Ví chỉ còn ${w.chip.toLocaleString('vi-VN')} chip.`);
    if (vi(pid) + n > MAX / 1000) loi(400, 'Ví ở bàn đã quá lớn.');
    w.chip -= n; store.lyDo?.(pid, 'chip', -n, 'live');
    q('INSERT INTO lv_vi(pid, chip, nap) VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET chip = chip + excluded.chip, nap = nap + excluded.nap').run(pid, n, n);
    baoVi(pid); return { ver: putW(c.player, w), chip: -n, live: vi(pid), treo: treo(pid) };
  }
  function rut(c) {
    const w = mine(c), pid = c.player.id, n = Math.min(vi(pid), MAX - w.chip);
    if (n > 0) { w.chip += n; store.lyDo?.(pid, 'chip', n, 'live'); q('UPDATE lv_vi SET chip = chip - ?, rut = rut + ? WHERE pid = ?').run(n, n, pid); baoVi(pid); }
    return { ver: n > 0 ? putW(c.player, w) : c.player.ver, chip: n, live: vi(pid), treo: treo(pid) };
  }
  const sanh = c => {
    const p = playerOf(c);
    return { ban: Object.values(ban).filter(b => b.id === b.goc).map(b => ({ id: b.id, pha: tat(b.id) ? 'dong' : b.pha, con: con(b), n: b.ngoi.size, cau: b.pha === 'mo' ? b.cau.slice(0, -1).slice(-8) : b.cau.slice(-8), ...kemMuc(mucCua(b.id)) })), toi: p ? { chip: vi(p.id), treo: treo(p.id) } : null };
  };

  // Cam ket cua van dang nhan cuoc: trinh duyet DEV hoi truoc khi dat
  const hoiCamKet = c => { const b = banVao(c.query.get('ban'), c.player.id); return b.pha === 'nghi' ? {} : { van: b.van, camKet: cb.camKet(b.van, b.id) }; };

  return {
    routes: ({ pub, player }) => ({
      ...(cb && { 'GET /api/congbang/live': player(0, hoiCamKet) }),
      'GET /api/live': pub(0, sanh), 'GET /api/live/nghe': player(0, nghe),
      'POST /api/live/dat': player(4096, dat), 'POST /api/live/xoa': player(1024, xoa), 'POST /api/live/nap': player(1024, nap), 'POST /api/live/rut': player(1024, rut),
    }),
    ban, /*{DEV*/xem, /*LIVE:}*/daHoan, cong: congNgoai({ store, vi, tru, cong, hoanTra, loi, env, chan, nha, traVe }),
    // Doi chieu so sach: tra ve danh sach sai lech, rong la khop
    kiem: () => [
      ...q('SELECT pid, chip, nap - rut - dat + tra AS phai FROM lv_vi WHERE chip <> nap - rut - dat + tra').all(),
      ...q(`SELECT v.van, v.ban, v.dat, v.tra FROM lv_van v JOIN lv_cuoc c ON c.van = v.van AND c.ban = v.ban GROUP BY v.van, v.ban HAVING SUM(c.dat) <> v.dat OR SUM(c.tra) <> v.tra OR COUNT(*) <> v.nguoi`).all(),
    ],
    dong() { dung = true; /*{DEV*/boNguon?.(); /*LIVE:}*/for (const b of Object.values(ban)) { clearTimeout(b.hen); clearTimeout(b.gom); /*{DEV*/b.henMay?.forEach(clearTimeout); /*LIVE:}*/for (const g of b.ngoi.values()) for (const k of g.noi) { clearInterval(k.nhip); k.res.end(); } } },
  };
}

// ---- Cong ngoai (nha cung cap casino live). MAC DINH TAT, chua noi hang nao. Xem docs/cong-casino.md ----
// Bo noi cua mot hang la doi tuong { dsBan(), vaoBan({ pid, ten, ban }) }, dang ky vao NHA_CUNG_CAP khi da co hop dong, tai lieu va khoa cua ho.
// Bat bang bien moi truong CASINO_NGOAI=<ten bo noi>. Ban noi bo o tren khong di qua lop nay.
const NHA_CUNG_CAP = {}; // ten -> env => bo noi
const HAM_CONG = ['dsBan', 'vaoBan'];
function congNgoai({ store: { q, tx }, vi, tru, cong, hoanTra, loi, env, chan, nha, traVe }) {
  const ten = env.CASINO_NGOAI;
  if (!ten) return null;
  if (!Object.hasOwn(NHA_CUNG_CAP, ten)) throw new Error(`CASINO_NGOAI=${ten}: chưa có bộ nối này. Xem docs/cong-casino.md`);
  const bo = NHA_CUNG_CAP[ten](env);
  for (const h of HAM_CONG) if (typeof bo[h] !== 'function') throw new Error(`Bộ nối ${ten} thiếu hàm ${h}()`);
  const lay = ma => q('SELECT * FROM lv_ngoai WHERE ma = ?').get(`${ten}:${ma}`), khoa = ma => typeof ma === 'string' && ma.length >= 1 && ma.length <= 100 ? `${ten}:${ma}` : loi(400, 'Mã giao dịch không hợp lệ.');
  const duong = n => { if (!Number.isSafeInteger(n) || n < 0 || n > TOI_DA * 1000) loi(400, 'Số chip không hợp lệ.'); return n; };
  return {
    ten, dsBan: () => bo.dsBan(), vaoBan: o => bo.vaoBan(o),
    // Vi chip vui cho cong ngoai: moi lenh theo ma giao dich dat cua hang, gui lap khong ap dung hai lan
    soDu: pid => vi(pid),
    dat: ({ pid, ma, so }) => tx(() => {
      const k = khoa(ma), r = lay(ma);
      if (r) { if (r.pid !== pid || r.huy || r.dat !== so) loi(409, 'Mã giao dịch đã dùng hoặc đã hủy.'); return { chip: vi(pid), lap: true }; }
      chan(pid, duong(so), so); tru(pid, so); q('INSERT INTO lv_ngoai(ma, pid, dat, luc) VALUES(?, ?, ?, ?)').run(k, pid, so, Date.now());
      return { chip: vi(pid) };
    }),
    tra: ({ ma, so }) => tx(() => {
      const r = lay(ma) ?? loi(404, 'Không có lệnh đặt này.');
      if (r.huy || (r.tra !== null && r.tra !== so)) loi(409, 'Lệnh đặt này đã hủy hoặc đã trả số khác.');
      if (r.tra !== null) return { chip: vi(r.pid), lap: true };
      q('UPDATE lv_ngoai SET tra = ? WHERE ma = ?').run(duong(so), r.ma); cong(r.pid, so); traVe(r.pid, so, r.luc);
      return { chip: vi(r.pid) };
    }),
    huy: ({ pid, ma }) => tx(() => {
      const k = khoa(ma), r = lay(ma);
      if (!r) { q('INSERT INTO lv_ngoai VALUES(?, ?, 0, NULL, 1, ?)').run(k, pid, Date.now()); return { chip: vi(pid) }; } // huy toi truoc dat: ghi lai de lenh dat den muon bi tu choi
      if (r.huy) return { chip: vi(r.pid), lap: true };
      if (r.tra !== null) loi(409, 'Lệnh đặt này đã trả, không hủy được.');
      hoanTra(r.pid, r.dat); nha(r.pid, r.dat, r.luc); q('UPDATE lv_ngoai SET huy = 1 WHERE ma = ?').run(r.ma);
      return { chip: vi(r.pid) };
    }),
  };
}
module.exports = { traTheo, taoLive, LUAT, xepLaiShoe, NHA_CUNG_CAP, MUC_BAN, IT_NHAT, TOI_DA };
