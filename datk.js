// Nhieu tai khoan mot nguoi va thong dong an hoa hong, ma, qua. CHI ban DEV (dev.js THEM).
// Luu TOI THIEU: ma bam co khoa bi mat cua dai mang (PT.mang) va cua mot so ngau nhien trong cookie, kem NGAY, giu 30 ngay.
// Khong luu dia chi mang, trinh duyet hay gio. Chi canh bao va khoa thuong khi quan tri bam; khong tu tru chip, khong tu khoa.
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads'), { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto'), PT = require('./phongthu.js'), { BAN } = require('./naprut.js'); // BAN: ban VIP theo luat cua ban nao
const XM = require('./xacminhkm.js'), NGAY = 864e5, GIU = 30; // cookie may song mot nam (XM.cookieMay) de xoa tai khoan roi cho qua thang van nhan ra; dau trong dtk_dau van chi 30 ngay
const TEP = { '/qt-datk.html': 'qt-datk.html', '/qt-datk.js': 'qt-datk.js', '/gioithieu.css': 'gioithieu.css' };
// Cac cap cua doi nhau tren ban Live: hai tai khoan om hai ben thi gan nhu khong mat gi ma van tinh doanh so
const DOI = { taixiu: [['tai', 'xiu']], baccarat: [['p', 'b'], ['tai', 'xiu']], longho: [['d', 't'], ['d_tai', 'd_xiu'], ['d_do', 'd_den'], ['d_chan', 'd_le'], ['t_tai', 't_xiu'], ['t_do', 't_den'], ['t_chan', 't_le']], sicbo: [['tai', 'xiu'], ['chan', 'le']], xocdia: [['chan', 'le']], roulette: [['red', 'black'], ['even', 'odd'], ['low', 'high']] };
const MUC = { cao: 3, vua: 2, thap: 1 };
const ngayCua = t => new Date(t).toLocaleDateString('sv');
const noiBo = ip => ip === '::1' || /^127\./.test(ip);

// ===== Nghi may choi ho va thang qua may =====
// CHI BAO tren trang nay cho Chu: khong khoa, khong tru chip, khong ghi gi them (ket qua chi nam trong bo nho, theo so tai khoan). Tinh o luong phu, ket noi chi doc, moi luc mot nguoi.
// Doc van may chu giu san 30 ngay (choi_van, lv_cuoc). Do bao nham va bat duoc: DATK_DO=2000 node --test test/datk-bot.test.js
const CUA_SO = 28, PHUT = 6e4, GIO = 60 * PHUT; // 28 ngay, ngan hon 30 ngay luu
// Choi lien: suot 'dai' khong co quang nao nghi du 'nghi'. Dong dau: khong nghi 10 phut; dong hai: khong co giac ngu
const LIEN = [{ ma: 'lien', nghi: 10 * PHUT, dai: 12 * GIO }, { ma: 'thuc', nghi: 3 * GIO, dai: 48 * GIO }];
const DEU = { van: 200, rong: 60, phan: .8 }; // 80% quang nghi giua hai van nam gon trong 60 ms
const DUOI = { van: 500, dai: 2 * GIO, ti: 2.6 }; // nguoi that thinh thoang ngap ngung lau; may cho ngau nhien (phan bo deu, chuan) thi khong
const NHA_LAC = { baucua: 9000 }; // nha cai lac theo dong ho 10 giay (g/baucua.js): quang tu day tro len la nhip cua dong ho; ngan hon la goi thang may chu, van xet
const NGHI_MAY = .01, MAY_CAO = 1e-4, VAN_IT = 20; // moi lan soi, xac suat bao nham BAT KY ai khong qua 1%
// Thang qua may. x = nhan lai - ti le tra . dat, chia cho muc dat hay mot co chip co dinh nen x > -1. Voi moi l trong (0, 1), exp(l.x - (-ln(1-l) - l).x^2) co ky vong khong qua 1,
// du nguoi choi doi muc dat hay dung luc nao. Vay xac suat gap tong S va tong binh phuong Q khong qua exp(-(l.S - (-ln(1-l) - l).Q)). Q do ngay tren van da choi, nen mot giai hiem khong bi bao nham.
// Can hai cach: moi van nhu nhau (bat nguoi thang deu), va theo chip (bat nguoi biet van nao thang moi dat lon). Moi l la mot phep thu, nhan vao tong so phep thu.
// TRAN: thu them ban cat phan lai qua 3 lan dat (cat bot lai thi can tren van dung), de vai van trung lon khong che mat viec thang deu.
const L1 = Array.from({ length: 10 }, (_, k) => 2 ** -(k + 1)), LC = Array.from({ length: 33 }, (_, k) => 2 ** -(k + 3)), TRAN = [Infinity, 3], PHEP = TRAN.length * (L1.length + LC.length);
const lnMay = (S, Q, ds) => ds.reduce((m, l) => Math.max(m, l * S + (Math.log1p(-l) + l) * Q), 0); // -ln cua can tren xac suat

// Ti le tra cao nhat tung ap trong cua so (mac dinh cua muc dang dat, moi lan doi, no hu, phao) cua tro co muc cong bo. Tro dau tri (Tien Len, Phom, Lieng, Xi Dach) khong co: nguoi gioi thang that.
// tuDong: tro co nut Tu quay, Tu ban (lay tu ma cua tro) hay loat van tu dong (loatGan o mini.js, g/*.js: them tro thi them ma o day, test giu)
function luatSoi(q, run, tu) {
  const J = s => JSON.parse(run(`JSON.stringify(${s})`)), cfg = JSON.parse(q('SELECT json FROM config').get().json), tile = cfg.tile || {}, su = {}, R = {}, them_ = {}, nho = new Map();
  const them = (k, v) => (su[k] ||= []).push(v), json = s => JSON.parse(s ?? 'null');
  for (const [k, v] of Object.entries(tile)) them(k, v);
  for (const [k, v] of Object.entries(cfg.phao || {})) them('phao:' + k, v);
  for (const x of q('SELECT tro, truoc, sau FROM tile_so WHERE at >= ?').all(tu)) them(x.tro, x.truoc), them(x.tro, x.sau);
  for (const x of q('SELECT khoa, truoc, sau FROM them_so WHERE at >= ?').all(tu)) them(x.khoa, json(x.truoc)), them(x.khoa, json(x.sau));
  for (const x of q("SELECT tro, truoc, sau FROM sanh_so WHERE tro LIKE 'phao:%' AND at >= ?").all(tu)) them(x.tro, json(x.truoc)), them(x.tro, json(x.sau));
  run('TILE.ap({})'); const goc = J('TILE.bang()'), ca = J('TILE.bangThem({}).ca'), phao = J('PHAO_GOC');
  // Ban ca: muc cao nhat giua cac loai, vien thuong lan vien phao (moi muc phao tung ap trong cua so). ds: [{ m, c: [co hoi bat phan trieu, ...] }]
  const caoCa = (id, ds) => Math.max(...ds.flatMap(f => f.c.flatMap(c => [c * f.m / 1e6, ...[{}, ...su['phao:' + id] ?? []].map(p => { const { gia, bat } = { ...phao, ...p }; return Math.min(1, c / 1e6 * bat) * f.m / gia; })])));
  for (const id in goc) {
    let r = Math.max(...goc[id].map(c => c[1]));
    for (const v of su[id] ?? []) if (v !== null) r = Math.max(r, ...J(`(TILE.ap(${JSON.stringify({ [id]: v })}, ${JSON.stringify(id)}), TILE.TRO[${JSON.stringify(id)}].cua())`).map(c => c[1]));
    if (ca[id]) r = caoCa(id, ca[id].ds.map(f => ({ m: f.m, c: [r * 1e6 / f.m, ...su[`ca:${id}:${f.id}`] ?? []] })));
    them_[id] = .001 + Math.max(0, ...(su['hu:' + id] ?? []).map(h => h?.bat ? h.x / h.n : 0)); R[id] = r + them_[id]; // .001: bang mo phong va lam tron
  }
  run('TILE.ap({})');
  // Van mo o muc rieng cao hon muc chung (dev/kmtile.js): so voi muc cua chinh van do, khong thi nguoi duoc dat ti le cao bi bao oan
  // Ban ca: loai: cb.ap.ca (JSON, choi.js banCa), co hoi bat cua cac loai chinh rieng; loai khac theo muc v, khong co v thi muc mac dinh.
  // Me ghi truoc khi co cb.ap.ca: loai tung chinh rieng trong cua so tinh muc cao nhat duoc phep (99%), nhu minhbach.js
  const rCa = (id, v, loai) => {
    const k = `${id}:${v ?? ''}:${loai ?? ''}`;
    if (!nho.has(k)) {
      const l = loai ? JSON.parse(loai) : Object.fromEntries(ca[id].ds.filter(f => su[`ca:${id}:${f.id}`]?.some(c => c !== null)).map(f => [f.id, f.max]));
      const ds = J(`TILE.bangThem(${JSON.stringify(typeof v === 'number' ? { [id]: v } : {})}).ca[${JSON.stringify(id)}].ds`);
      nho.set(k, Math.max(R[id], them_[id] + caoCa(id, ds.map(f => ({ m: f.m, c: [l[f.id] ?? f.chung] })))));
    }
    return nho.get(k);
  };
  const rMuc = (id, v, loai) => {
    if (ca[id]) return rCa(id, v, loai);
    if (R[id] === undefined || typeof v !== 'number') return R[id];
    const k = id + ':' + v, i = JSON.stringify(id);
    if (!nho.has(k)) { nho.set(k, Math.max(R[id], them_[id] + Math.max(...J(`(TILE.ap(${JSON.stringify({ [id]: v })}, ${i}), TILE.TRO[${i}].cua())`).map(c => c[1])))); run(`TILE.ap({}, ${i})`); }
    return nho.get(k);
  };
  return { R, rMuc, ca: new Set(Object.keys(ca)), tuDong: new Set(J("[...Object.keys(SL_GAME), ...Object.keys(QY), 'vuontrai', 'poker', 'thabi', ...Object.keys(LU_VUNG)]")) };
}

// rieng: { ma van: ti le tra cao nhat } cua cac van mo o muc rieng.
// Mot nguoi. dong: cac dong choi_van xep theo van { van, tro, luc, dat, tra, kb }; live: { tro, luc, dat, tra, r }, r: ti le tra cua cuoc (khong co thi muc chung); ep: ma cac van co can thiep
function soiNguoi(dong, live, { R, ca, tuDong }, ep = new Set(), rieng = new Map()) {
  const nhom = new Map(), luc = [], van = [], may = [];
  const cong = (k, d, x, deu) => {
    const g = nhom.get(k) ?? nhom.set(k, { tro: k, n: 0, d: 0, t: 0, max: 0, n1: 0, can: TRAN.map(() => [0, 0, 0, 0]) }).get(k); // can: S, Q theo chip roi S, Q moi van nhu nhau
    g.n++; g.d += d; g.t += x.tra; g.max = Math.max(g.max, d); if (deu) g.n1++;
    TRAN.forEach((tran, i) => { const c = g.can[i], lai = Math.min(x.lai, tran * d), y = lai / d; c[0] += lai; c[1] += lai * lai; if (deu) { c[2] += y; c[3] += y * y; } });
  };
  // Hai Nhip cho dat them sau khi thay vien dau: chia cho tong dat thi lech, chi can theo chip
  const tinh = (tro, dat, tra, r = R[tro]) => { if (!(dat > 0) || R[tro] === undefined) return; const x = { tra, lai: tra - r * dat }, deu = tro !== 'hainhip'; cong(tro, dat, x, deu); cong('', dat, x, deu); };
  let v = null;
  const xong = () => { if (!v) return; if (!v.ep && !ep.has(v.van)) tinh(v.tro, v.dat, v.tra, rieng.get(v.van)); if (!tuDong.has(v.tro)) van.push(v); v = null; };
  for (const x of dong) {
    if (ca.has(x.tro)) { if (x.kb === null && !ep.has(x.van)) tinh(x.tro, x.dat, x.tra, rieng.get(x.van)); continue; } // ban ca: tung loat dan la mot lan dat
    if (!tuDong.has(x.tro)) luc.push(x.luc);
    if (v?.van !== x.van) { xong(); v = { van: x.van, tro: x.tro, a: x.luc, b: x.luc, dat: 0, tra: 0, ep: false }; }
    v.a = Math.min(v.a, x.luc); v.b = Math.max(v.b, x.luc); v.dat += x.dat; v.tra += x.tra; if (x.kb !== null) v.ep = true;
  }
  xong();
  for (const x of live) { luc.push(x.luc); tinh(x.tro, x.dat, x.tra, x.r); }

  // Choi lien. Van tu quay, tu ban khong tinh la dang choi, nen quang chi co chung duoc tinh la nghi
  luc.sort((a, b) => a - b);
  for (const m of LIEN) {
    let dau = 0, hon = null;
    for (let i = 1; i <= luc.length; i++) if (i === luc.length || luc[i] - luc[i - 1] >= m.nghi) { const dai = luc[i - 1] - luc[dau]; if (dai >= m.dai && dai > (hon?.dai ?? 0)) hon = { ma: m.ma, dai, tu: luc[dau], lan: i - dau }; dau = i; }
    if (hon) may.push(hon);
  }
  // Nhip: tu luc xong van truoc toi luc dat van sau cua cung mot tro. Ban Live theo gio cua ban nen khong tinh
  van.sort((a, b) => a.a - b.a); const nhip = {};
  for (let i = 1; i < van.length; i++) { const k = van[i].a - van[i - 1].b; if (!(k >= NHA_LAC[van[i].tro]) && van[i].tro === van[i - 1].tro && k >= 0 && k < 10 * PHUT) (nhip[van[i].tro] ||= []).push(k); }
  for (const tro in nhip) {
    const l = nhip[tro].sort((a, b) => a - b), n = l.length, o = p => l[Math.floor(p * (n - 1))]; let tot = 0, dau = 0;
    if (n >= DEU.van) for (let i = 0, j = 0; i < n; i++) { while (l[i] - l[j] > DEU.rong) j++; if (i - j + 1 > tot) { tot = i - j + 1; dau = j; } }
    if (tot >= DEU.phan * n && n >= DEU.van) may.push({ ma: 'deu', tro, n, phan: tot / n, tu: l[dau], den: l[dau + tot - 1] });
    else if (n >= DUOI.van && l.reduce((s, x) => s + x, 0) >= DUOI.dai && o(.99) - o(.05) < DUOI.ti * (o(.5) - o(.05))) may.push({ ma: 'duoi', tro, n, giua: o(.5), lau: o(.99) });
  }
  if (nhom.size === 2) nhom.delete(''); // choi mot tro thi tong trung voi tro do
  const thu = [...nhom.values()].filter(g => g.n >= VAN_IT);
  for (const g of thu) { const lc = LC.filter(l => l * g.max < 1); g.ln = Math.max(...g.can.map(([s, q, s1, q1]) => Math.max(lnMay(s1, q1, L1), lnMay(s, q, lc)))); }
  return { may, thu, van: luc.length };
}
// Sau khi biet da soi bao nhieu nhom: moi (nguoi, tro) la PHEP phep thu, xac suat nhan voi tong so phep thu. Tra ve muc va xac suat da chinh
const chinhMay = (g, soThu) => { const p = Math.exp(Math.log(soThu * PHEP) - g.ln); return p < NGHI_MAY ? { muc: p < MAY_CAO ? 'cao' : 'vua', p } : null; };

function soiHet(db, run, luc = Date.now()) {
  const cau = new Map(), q = sql => cau.get(sql) ?? cau.set(sql, db.prepare(sql)).get(sql), tu = luc - CUA_SO * NGAY, luat = luatSoi(q, run, tu), ep = new Map(), rieng = new Map(), may = [], hen = [];
  const co = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t), coLive = co('lv_cuoc');
  for (const x of q(`SELECT pid, van FROM choi_van INDEXED BY choi_van_ep WHERE instr(cb, '"ep":true') > 0`).iterate()) (ep.get(x.pid) ?? ep.set(x.pid, new Set()).get(x.pid)).add(x.van);
  for (const x of q(`SELECT pid, van, tro, json_extract(cb, '$.ap.tile') tile, json_extract(cb, '$.ap.ca') ca FROM choi_van INDEXED BY choi_van_rieng WHERE instr(cb, '"rieng":true') > 0`).iterate()) { const r = luat.rMuc(x.tro, x.tile, x.ca); if (r > luat.R[x.tro]) (rieng.get(x.pid) ?? rieng.set(x.pid, new Map()).get(x.pid)).set(x.van, r); }
  // Chi muc choi_van_mb (minhbach.js) du cot: khong mo dong choi_van nang vai KB. Moi nguoi mot cau doc ngan, khong giu anh chup lau
  const doc = q('SELECT van, tro, luc, dat * 1.0 dat, tra * 1.0 tra, kb FROM choi_van INDEXED BY choi_van_mb WHERE pid = ? AND van IS NOT NULL AND luc >= ? ORDER BY van');
  // Cuoc Live theo muc rieng (cot tile, live.js) so voi muc cua chinh cuoc do nhu van choi mot minh; NULL hay kho cu chua co cot: muc chung
  const coMuc = coLive && !!q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'tile'").get();
  const boEp = coLive && q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get() ? ' AND ep = 0' : ''; // van bi ep ket qua: khong tinh vao thang bat thuong
  const docLive = coLive && q(`SELECT ban, van luc, dat * 1.0 dat, tra * 1.0 tra, ${coMuc ? 'tile' : 'NULL'} tile FROM lv_cuoc WHERE pid = ? AND van >= ? AND tra IS NOT NULL AND hoan = 0${boEp}`);
  const loc = function* (l) { for (const x of l) if (x.luc >= tu) { const tro = BAN[x.ban] ?? x.ban; yield { tro, luc: x.luc, dat: x.dat, tra: x.tra, r: luat.rMuc(tro, x.tile) }; } };
  let nguoi = 0, van = 0, soThu = 0;
  for (const { id } of q("SELECT id FROM players WHERE loai = 'nguoi' AND name NOT LIKE 'da\\_xoa\\_%' ESCAPE '\\'").all()) {
    let n = 0; const dem = function* (l) { for (const x of l) { n++; yield x; } };
    const r = soiNguoi(dem(doc.all(id, tu)), coLive ? dem(loc(docLive.all(id, tu))) : [], luat, ep.get(id), rieng.get(id)); // all() nhanh hon iterate() gan nua
    if (n) nguoi++; van += n; soThu += r.thu.length;
    if (r.may.length) may.push({ id, dau: r.may });
    for (const g of r.thu) if (g.ln > 4) hen.push({ id, g }); // duoi 4 thi khong bao gio dat nguong (can it nhat ln(PHEP / NGHI_MAY) = 9)
  }
  const maySo = new Map();
  for (const { id, g } of hen) { const m = chinhMay(g, soThu); if (m) (maySo.get(id) ?? maySo.set(id, []).get(id)).push({ tro: g.tro, n: g.n, dat: g.d, nhan: g.t, cho: g.t - g.can[0][0], lech: Math.sqrt(g.can[0][1]), deu: g.n1 ? g.can[0][2] / g.n1 : null, ...m }); }
  return { luc, ngay: CUA_SO, nguoi, van, may, thang: [...maySo].map(([id, dau]) => ({ id, dau: dau.sort((a, b) => a.p - b.p) })).sort((a, b) => a.dau[0].p - b.dau[0].p).slice(0, 200) };
}

function gan({ store, Err, admin, getPlayer, reason, qt, bao }) {
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); }, khoaMat = store.khoa;
  db.exec(`CREATE TABLE IF NOT EXISTS dtk_dau(pid INTEGER NOT NULL, loai TEXT NOT NULL, dau TEXT NOT NULL, ngay TEXT NOT NULL, PRIMARY KEY(pid, loai, dau)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS dtk_dau_dau ON dtk_dau(loai, dau);
    CREATE TABLE IF NOT EXISTS dtk_khoa(pid INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, lydo TEXT NOT NULL);`);
  const co = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
  const bam = (loai, v) => XM.bamDau(khoaMat, loai, v);
  // Xoa dau qua 30 ngay, dau cua tai khoan da xoa, va canh bao "dung chung thiet bi" cu (no cung noi hai tai khoan voi nhau).
  // Chay luc mo may va moi gio: khong ai dang nhap hay mo trang thi van het han
  const don = () => {
    const moc = Date.now() - GIU * NGAY;
    q('DELETE FROM dtk_dau WHERE ngay <= ?').run(ngayCua(moc));
    q("DELETE FROM dtk_dau WHERE pid NOT IN (SELECT id FROM players WHERE name NOT LIKE 'da\\_xoa\\_%' ESCAPE '\\')").run();
    if (co('canh_bao')) q("DELETE FROM canh_bao WHERE khoa LIKE '%|datk:%' AND luc < ?").run(moc);
  };
  don();
  const hen = setInterval(() => { try { don(); } catch (e) { console.error(e); } }, 36e5); hen.unref();

  // ---- Ghi dau: luc dang ky, dang nhap, nhan qua ----
  function thay(c, pid) {
    let may = XM.docMay(c.req);
    // Chi dat cookie khi may chu dang dat cookie phien (dang ky, dang nhap)
    const phien = c.res.getHeader('Set-Cookie');
    if (phien) { may ??= XM.maMayMoi(); c.res.setHeader('Set-Cookie', [].concat(XM.cookieMay(may), phien)); } // cookie phien dung cuoi
    don();
    const ghi = (loai, v) => q('INSERT INTO dtk_dau VALUES(?, ?, ?, ?) ON CONFLICT DO UPDATE SET ngay = excluded.ngay').run(pid, loai, bam(loai, v), ngayCua(Date.now()));
    if (!noiBo(c.ip)) ghi('m', PT.mang(c.ip)); // may chay DEV: moi nguoi cung mot dia chi, khong noi len gi
    if (!may) return;
    const khac = q("SELECT pid FROM dtk_dau WHERE loai = 't' AND dau = ? AND pid <> ?").all(bam('t', may), pid);
    const moi = !q("SELECT 1 FROM dtk_dau WHERE pid = ? AND loai = 't' AND dau = ?").get(pid, bam('t', may));
    ghi('t', may);
    if (moi && khac.length) bao?.(`datk:${pid}`, false, `Tài khoản #${pid} dùng chung thiết bị với ${khac.map(x => '#' + x.pid).join(', ')}. Xem trang Nhiều tài khoản.`);
  }

  // ---- Khoa thuong: chan moi duong phat di qua qt.phat. Khong dung toi chip dang co ----
  const biKhoa = pid => !!q('SELECT 1 FROM dtk_khoa WHERE pid = ?').get(pid);
  for (const k of ['sk', 'diemDanh', 'duyet', 'vongQuay']) {
    const cu = qt.phat[k];
    qt.phat[k] = (pid, ...a) => { if (biKhoa(pid)) loi(403, 'Phần thưởng của tài khoản này đang bị khóa. Liên hệ hỗ trợ.'); return cu?.(pid, ...a); };
  }

  // ---- Tim vu nghi. Tinh luc quan tri mo trang, khong luu ket luan ----
  function timVu() {
    don();
    const nguoi = new Map(q("SELECT id, name FROM players WHERE loai = 'nguoi' AND name NOT LIKE 'da\\_xoa\\_%' ESCAPE '\\'").all().map(p => [p.id, p.name]));
    const cha = new Map(co('gt_tv') ? q('SELECT pid, cha FROM gt_tv WHERE cha IS NOT NULL').all().map(x => [x.pid, x.cha]) : []);
    const tren = x => { const s = new Set(); for (let y = cha.get(x), n = 0; y != null && n < 5 && !s.has(y); y = cha.get(y), n++) s.add(y); return s; };
    const dayChuyen = (a, b) => tren(a).has(b) || tren(b).has(a);
    const qua = new Map(); // pid -> Set ma qua da nhan trong 30 ngay
    if (co('sk_nhan')) for (const x of q('SELECT DISTINCT pid, promo FROM sk_nhan WHERE at >= ?').all(Date.now() - GIU * NGAY)) (qua.get(x.pid) ?? qua.set(x.pid, new Set()).get(x.pid)).add(x.promo);
    const vu = new Map(), chungDau = new Set();
    const them = (ds, muc, lyDo) => {
      const ids = [...new Set(ds)].sort((a, b) => a - b), k = ids.join(',');
      const v = vu.get(k) ?? vu.set(k, { ids, muc, lyDo: [] }).get(k);
      if (MUC[muc] > MUC[v.muc]) v.muc = muc; v.lyDo.push(...lyDo);
    };
    const nhom = new Map();
    for (const x of q('SELECT pid, loai, dau FROM dtk_dau').all()) if (nguoi.has(x.pid)) (nhom.get(x.loai + x.dau) ?? nhom.set(x.loai + x.dau, []).get(x.loai + x.dau)).push(x.pid);
    for (const [k, ds] of nhom) {
      if (ds.length < 2) continue;
      ds.forEach(a => ds.forEach(b => a < b && chungDau.add(`${a},${b}`)));
      const dem = new Map(); for (const p of ds) for (const m of qua.get(p) ?? []) dem.set(m, (dem.get(m) ?? 0) + 1);
      const day = ds.filter(a => ds.some(b => a !== b && dayChuyen(a, b))), chung = [...dem].filter(([, n]) => n > 1).map(([m]) => m), cungQua = ds.filter(p => chung.some(m => qua.get(p)?.has(m)));
      const lyDay = 'Người giới thiệu và người được giới thiệu nằm trong cùng nhóm', lyQua = `Cùng nhận một quà hay mã: ${chung.length} loại`;
      if (k[0] === 't') { them(ds, 'cao', ['Cùng một thiết bị (trình duyệt)', ...day.length ? [lyDay] : [], ...chung.length ? [lyQua] : []]); continue; }
      // Cung mang thoi thi co the la mot nha, mot quan: can them dau hieu khac, hoac rat dong. Chi neu ten nguoi co dau hieu, khong keo ca quan vao
      if (day.length) them(day, 'vua', ['Cùng mạng', lyDay]);
      if (chung.length) them(cungQua, 'vua', ['Cùng mạng', lyQua]);
      if (ds.length >= 5) them(ds, 'thap', [`${ds.length} tài khoản cùng mạng`]);
    }
    if (co('lv_cuoc')) {
      const cap = new Map();
      for (const x of q('SELECT a.ban, a.pid x, b.pid y, a.cua ca, b.cua cb, MIN(a.dat, b.dat) dat FROM lv_cuoc a JOIN lv_cuoc b ON b.van = a.van AND b.ban = a.ban AND b.pid > a.pid WHERE a.van >= ? AND a.tra IS NOT NULL AND b.tra IS NOT NULL AND a.hoan = 0 AND b.hoan = 0').all(Date.now() - GIU * NGAY)) {
        if (!nguoi.has(x.x) || !nguoi.has(x.y)) continue;
        const k = `${x.x},${x.y}`, o = cap.get(k) ?? cap.set(k, { ids: [x.x, x.y], chung: 0, doi: 0, chip: 0, chipDoi: 0, phu: { doi: 0, chip: 0, chipDoi: 0 } }).get(k), a = JSON.parse(x.ca), b = JSON.parse(x.cb);
        o.chung++; o.chip += x.dat;
        // So phan LECH giua hai cua: dat them vai chip o cua ben kia khong che duoc
        const goc = x.ban === 'longhoni' ? 'longho' : BAN[x.ban] ?? x.ban, n = (DOI[goc] ?? []).reduce((n, [s, t]) => { const p = (a[s] || 0) - (a[t] || 0), r = (b[s] || 0) - (b[t] || 0); return p * r < 0 ? n + Math.min(Math.abs(p), Math.abs(r)) : n; }, 0);
        if (n) { o.doi++; o.chipDoi += n; }
        // Van co cua phu Rong Ho (khoa d_*, t_*): nhieu cap cua nen nguoi dat ngau nhien cung hay trung mot cap nguoc, dem them rieng de xet theo chip
        if (goc === 'longho' && Object.keys({ ...a, ...b }).some(c => c[1] === '_')) { o.phu.chip += x.dat; o.phu.chipDoi += n; if (n) o.phu.doi++; }
      }
      for (const [k, o] of cap) {
        const quen = chungDau.has(k) || dayChuyen(...o.ids);
        // Nguoi quen ngoi cung ban, dat tu do thi khoang nua so chip nam doi nhau: phai tu 70% moi la co y. Tinh theo chip, chen van nho cung cua khong che duoc
        const doiLa = o.doi - (o.phu.chipDoi >= o.phu.chip * 0.7 ? 0 : o.phu.doi); // nguoi khong quen: van co cua phu chi duoc dem khi chip nam doi nhau tu 70%
        if (quen ? o.doi >= 3 && o.chipDoi >= o.chip * 0.7 : doiLa >= 10 && doiLa >= o.chung * 0.8) them(o.ids, 'cao', [`Đặt hai cửa đối nhau ${o.doi} trên ${o.chung} ván chung`]);
      }
    }
    // Cay qua: doi mang, xoa cookie van lo o cho nhieu nguoi duoc gioi thieu chi nhan qua ma khong choi
    const choi = new Set(['lv_cuoc', 'choi_van'].filter(co).flatMap(t => q(`SELECT DISTINCT pid FROM ${t}`).all().map(x => x.pid)));
    for (const x of q("SELECT id FROM players WHERE CAST(json_extract(w, '$.played') AS INTEGER) > 0").all()) choi.add(x.id);
    const duoi = new Map(); for (const [p, c] of cha) if (nguoi.has(p) && nguoi.has(c) && qua.has(p) && !choi.has(p)) (duoi.get(c) ?? duoi.set(c, []).get(c)).push(p);
    for (const [c, ds] of duoi) if (ds.length >= 3) them([c, ...ds], 'vua', [`${ds.length} người được ${nguoi.get(c)} giới thiệu chỉ nhận quà hay mã, chưa chơi ván nào`]);

    const khoa = new Set(q('SELECT pid FROM dtk_khoa').all().map(x => x.pid));
    return [...vu.values()].map(v => ({
      muc: v.muc, lyDo: [...new Set(v.lyDo)],
      // Hoa hong da ghi tu chinh nguoi trong nhom: de quan tri can nhac, khong tu tru
      hoaHong: co('gt_so') ? q(`SELECT TOTAL(so) n FROM gt_so WHERE pid IN (${v.ids.map(() => '?')}) AND tu IN (${v.ids.map(() => '?')})`).get(...v.ids, ...v.ids).n : 0,
      nguoi: v.ids.map(id => ({ id, ten: nguoi.get(id), khoa: khoa.has(id) })),
    })).sort((a, b) => MUC[b.muc] - MUC[a.muc] || b.nguoi.length - a.nguoi.length).slice(0, 200);
  }

  // ---- Soi may choi ho, thang qua may: moi luc mot luong phu, giu ket qua 10 phut ----
  const file = q("SELECT file FROM pragma_database_list WHERE name = 'main'").get().file; let nho = null, dang = null, tatLuong = null;
  const soi = () => dang ??= new Promise((ok, sai) => {
    const w = new Worker(__filename, { workerData: { datkSoi: file } }), hen = setTimeout(() => { sai(new Error('Soi quá 2 phút nên đã dừng')); w.terminate(); }, 120000); hen.unref();
    tatLuong = () => w.terminate();
    w.once('message', m => { m.loi ? sai(new Error(m.loi)) : ok(nho = m.kq); w.terminate(); }); // maychoi.js cung nghe lenh nen luong khong tu het
    w.once('error', sai); w.once('exit', () => { clearTimeout(hen); sai(new Error('Luồng soi dừng giữa chừng')); });
  }).catch(e => { if (tatLuong) console.error(e); throw new Err(503, 'Chưa soi được số liệu ván. Đợi một lát rồi tải lại trang.'); }).finally(() => { dang = tatLuong = null; });
  async function nghi() {
    const kq = nho && Date.now() - nho.luc < 10 * PHUT ? nho : await soi(); // ten va khoa doc luc tra loi, khong giu cung ket qua
    const ten = id => q("SELECT p.id, p.name ten, k.pid IS NOT NULL khoa FROM players p LEFT JOIN dtk_khoa k ON k.pid = p.id WHERE p.id = ? AND p.name NOT LIKE 'da\\_xoa\\_%' ESCAPE '\\'").get(id);
    const gon = l => l.flatMap(({ id, dau }) => { const n = ten(id); return n ? [{ id, ten: n.ten, khoa: !!n.khoa, dau }] : []; });
    return { luc: kq.luc, ngay: kq.ngay, nguoi: kq.nguoi, van: kq.van, may: gon(kq.may), thang: gon(kq.thang) };
  }

  const routes = {
    'GET /api/admin/datk/nghi': admin(nghi),
    'GET /api/admin/datk': admin(() => ({ vu: timVu(), khoa: q('SELECT k.pid id, p.name ten, k.at, k.ai, k.lydo FROM dtk_khoa k JOIN players p ON p.id = k.pid ORDER BY k.at DESC').all() })),
    'POST /api/admin/datk/khoa': admin(c => {
      const p = getPlayer(c.body.id), r = reason(c); if (typeof c.body.khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (c.body.khoa) q('INSERT INTO dtk_khoa VALUES(?, ?, ?, ?) ON CONFLICT DO NOTHING').run(p.id, Date.now(), c.admin.name, r);
      else q('DELETE FROM dtk_khoa WHERE pid = ?').run(p.id);
      audit(c.admin.name, c.body.khoa ? 'Khóa thưởng' : 'Mở khóa thưởng', `${p.name} (#${p.id}). Lý do: ${r}`); return {};
    }),
  };
  return {
    routes, thay, dangKy: thay, timVu,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-datk.html">Nhiều tài khoản</a><a href="index.html">') : d,
    dong: () => { clearInterval(hen); const f = tatLuong; tatLuong = null; f?.(); },
  };
}
module.exports = { gan, soiNguoi, chinhMay, luatSoi, soiHet };

// Khong dung moDoc cua baocao-dev-luong.js: no giu mot anh chup suot luc tinh
if (!isMainThread && workerData?.datkSoi) {
  let tra;
  try { const db = new DatabaseSync(workerData.datkSoi, { readOnly: true }); db.exec('PRAGMA busy_timeout=5000; PRAGMA query_only=ON'); try { tra = { kq: soiHet(db, require('./maychoi.js').nap()) }; } finally { db.close(); } }
  catch (e) { tra = { loi: e.stack || String(e) }; }
  parentPort.postMessage(tra);
}
