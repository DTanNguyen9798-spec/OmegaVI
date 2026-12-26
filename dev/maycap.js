// Chi ban DEV (dev.js goi): may 5 cap, tu hoc. Thay cach danh cua ba ghe may trong van do may chu giu (MAY_BAI cua choi.js).
// Cau hinh va so lieu hoc nam trong co so du lieu Dev. Cap goc va tham so chua hoc thi may danh y het ban choi.
const fs = require('node:fs'), path = require('node:path');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const LUAT = fs.readFileSync(path.join(__dirname, 'maycap-luat.js'), 'utf8');

// ----- Luong phu: tu dau. So tham so dang dung voi mot ban lech di mot chut tren CUNG cac bo bai, hon ro moi nhan -----
function tuHoc({ tro, cap, th, van, chan, hat }, nap) {
  const run = nap(); run(LUAT);
  let tot = { ...th }, da = 0, doi = 0, x = hat >>> 0;
  const rd = () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 2 ** 32, KHOA = Object.keys(tot);
  const lo = Math.min(100, Math.max(20, van >> 2));
  while (da < van) {
    const k = KHOA[rd() * KHOA.length | 0], thu = { ...tot }, buoc = { trien: .4, mom: 6 }[k] ?? .15;
    thu[k] = Math.max(0, Math.min({ trien: 4, mom: 60 }[k] ?? 1, thu[k] + (rd() < .5 ? -buoc : buoc)));
    if (thu[k] === tot[k]) continue;
    const n = Math.min(lo, van - da); let tong = 0, tong2 = 0;
    for (let i = 0; i < n; i++) {
      const h = rd() * 2 ** 31 | 0, ghe = 1 + i % 3, ham = t => run(`capDau(${JSON.stringify(tro)}, ${cap}, ${JSON.stringify(t)}, ${JSON.stringify(tot)}, ${h}, ${ghe}, ${chan})`);
      const d = ham(thu) - ham(tot); tong += d; tong2 += d * d;
    }
    da += n;
    if (tong > 0 && tong > 1.5 * Math.sqrt(tong2)) { tot = thu; doi++; }
  }
  return { th: tot, van: da, doi };
}
if (!isMainThread && workerData?.maycap) parentPort.postMessage(tuHoc(workerData.maycap, require('../maychoi.js').nap));

// ----- Phia may chu -----
let kho = null; // cua may chu Dev dang mo: { cap(tro), th(tro, cap) }
let daGan = false;
function ganMay() {
  if (daGan) return; daGan = true;
  const { MAY_BAI, NHIEU, hopLuat } = require('../choi.js');
  hopLuat(`${LUAT}\n;null`);
  const G = hopLuat('({ capTl, capPm, capSmDi, smDem, smSo, smChanDuoc, tlDanh, tlLegal, tlMayDi, smMay, CAP_GOC, CAP_TH })');
  // Lieng: cap chi la nguong theo cua ba ghe, ghi vao van luc chia; van that chi dem so ban may thang
  const lgGoc = MAY_BAI.lieng;
  MAY_BAI.lieng = () => kho ? kho.cap('lieng') : lgGoc();
  for (const [viec, f] of Object.entries(NHIEU.lieng.viec)) NHIEU.lieng.viec[viec] = (g, ...a) => {
    const xong = g.done, ra = f(g, ...a);
    if (ra !== null && !xong && g.done && !g.sap && !g.ep) kho?.vanThat('lieng', g);
    return ra;
  };
  for (const tro of ['tienlen', 'demla', 'samloc', 'phom']) {
    const goc = MAY_BAI[tro];
    MAY_BAI[tro] = g => {
      // Kich ban thu (g.cap) va may chu chua mo cong cu: giu cach danh goc
      if (!kho || g.cap) return goc(g);
      g.capMay ||= [null, ...kho.cap(tro)];
      const cap = g.capMay[g.turn], th = kho.th(tro, cap);
      if (cap === G.CAP_GOC[tro] && JSON.stringify(th) === JSON.stringify(G.CAP_TH[tro])) {
        if (!g.mau || tro === 'phom') return goc(g);
        return tro === 'samloc' ? G.smMay(g, g.mau) : G.tlDanh(g, g.turn, G.tlMayDi(g, g.turn, g.mau)); // cap goc nhung nghi it van hon
      }
      return tro === 'phom' ? G.capPm(g, cap, th) : tro === 'samloc' ? G.capSmDi(g, cap, th) : G.tlDanh(g, g.turn, G.capTl(g, g.turn, cap, th));
    };
    // Cap cua ba ghe ghi vao van ngay luc chia: quan tri doi cap thi van sau moi theo, ke ca khi may chua di nuoc nao
    const mo = NHIEU[tro].mo, chia = mo.lam;
    mo.lam = (...a) => {
      const g = chia(...a);
      if (kho && !g.cap) { g.capMay ||= [null, ...kho.cap(tro)]; const m = kho.mau?.(tro); if (m) g.mau = m; } // ca so van thu cung chot luc chia
      return g;
    };
    // Thong ke van that: nguoi that chan bao nhieu lan khi chan duoc, may thang bao nhieu van. Van bi ep (kich ban, ep bai, quan tri danh thay ghe may) khong tinh
    for (const [viec, f] of Object.entries(NHIEU[tro].viec)) NHIEU[tro].viec[viec] = (g, ...a) => {
      if (tro !== 'phom' && (viec === 'danh' || viec === 'bo') && !g.done && !g.turn && g.table && (tro === 'samloc' ? G.smChanDuoc(G.smDem(g.hands[0]), G.smSo(g.table)) >= 0 : G.tlLegal(g.hands[0], g.table, g.must).length)) {
        g.hoc ||= [0, 0]; g.hoc[0]++; if (viec === 'danh') g.hoc[1]++;
      }
      const xong = g.done, ra = f(g, ...a);
      if (ra !== null && !xong && g.done && !g.sap && !g.ep && !g.canThiep && !g.cap) kho?.vanThat(tro, g);
      return ra;
    };
  }
}

function taoMayCap({ store, pub, Err, audit, mau = null }) { // mau(tro): so van thu moi nuoc cho van sap chia, undefined la nhu ban choi
  const { db, q } = store;
  db.exec(`CREATE TABLE IF NOT EXISTS dev_maycap(tro TEXT PRIMARY KEY, ghe TEXT NOT NULL) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS dev_mayhoc(tro TEXT NOT NULL, cap INTEGER NOT NULL, th TEXT, tudau INTEGER NOT NULL DEFAULT 0, doi INTEGER NOT NULL DEFAULT 0, that INTEGER NOT NULL DEFAULT 0, maythang INTEGER NOT NULL DEFAULT 0, PRIMARY KEY(tro, cap)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS dev_maychan(tro TEXT PRIMARY KEY, co INTEGER NOT NULL, chan INTEGER NOT NULL) WITHOUT ROWID;`);
  ganMay();
  const { CAP_TEN, CAP_GOC, CAP_TH } = require('../choi.js').hopLuat('({ CAP_TEN, CAP_GOC, CAP_TH })');
  const TRO = Object.keys(CAP_GOC), dang = new Map();
  const loi = m => { throw new Err(400, m); }, hopTro = t => TRO.includes(t) ? t : loi('Trò này không có máy chia cấp.'), hopCap = c => Number.isInteger(c) && c >= 1 && c <= 5 ? c : loi('Cấp từ 1 đến 5.');
  const cap = tro => { const h = q('SELECT ghe FROM dev_maycap WHERE tro = ?').get(tro); return h ? JSON.parse(h.ghe) : [CAP_GOC[tro], CAP_GOC[tro], CAP_GOC[tro]]; };
  const hang = (tro, c) => q('SELECT * FROM dev_mayhoc WHERE tro = ? AND cap = ?').get(tro, c);
  const th = (tro, c) => { const h = hang(tro, c); return h?.th ? JSON.parse(h.th) : { ...CAP_TH[tro] }; };
  const co = (tro, c) => q('INSERT OR IGNORE INTO dev_mayhoc(tro, cap) VALUES(?, ?)').run(tro, c);
  const chan = tro => { const h = q('SELECT co, chan FROM dev_maychan WHERE tro = ?').get(tro); return h && h.co >= 50 ? h.chan / h.co : null; };
  function vanThat(tro, g) {
    const thang = tro === 'phom' ? g.winner : g.win; // lieng: g.win la ghe thang, -1 la nguoi up
    for (const i of [1, 2, 3]) { const c = g.capMay?.[i] ?? CAP_GOC[tro]; co(tro, c); q('UPDATE dev_mayhoc SET that = that + 1, maythang = maythang + ? WHERE tro = ? AND cap = ?').run(+(thang === i), tro, c); }
    if (g.hoc) q('INSERT INTO dev_maychan VALUES(?, ?, ?) ON CONFLICT(tro) DO UPDATE SET co = co + excluded.co, chan = chan + excluded.chan').run(tro, g.hoc[0], g.hoc[1]);
  }
  kho = { cap, th, vanThat, mau };

  const bang = () => ({ ten: CAP_TEN.slice(1), tro: TRO.map(tro => ({ tro, goc: CAP_GOC[tro], ghe: cap(tro), chan: chan(tro),
    hoc: [1, 2, 3, 4, 5].map(c => { const h = hang(tro, c); return { cap: c, tudau: h?.tudau ?? 0, doi: h?.doi ?? 0, that: h?.that ?? 0, maythang: h?.maythang ?? 0, th: th(tro, c), dang: dang.has(`${tro}|${c}`) }; }) })) });
  const admin = fn => ({ role: 'admin', max: 2048, fn });
  function dat(c) {
    const tro = hopTro(c.body.tro), ghe = c.body.ghe;
    if (!Array.isArray(ghe) || ghe.length !== 3) loi('Cần cấp cho đủ ba ghế.');
    ghe.forEach(hopCap);
    q('INSERT OR REPLACE INTO dev_maycap VALUES(?, ?)').run(tro, JSON.stringify(ghe));
    audit(c.admin.name, 'Chỉnh cấp máy (DEV)', `${tro}: ${ghe.join(', ')}`);
    return bang();
  }
  // Tu dau chay o luong phu, moi (tro, cap) mot luot. Cap 1 danh bua nen khong co gi de hoc
  function hoc(c) {
    const tro = hopTro(c.body.tro), cp = hopCap(c.body.cap), van = c.body.van, k = `${tro}|${cp}`;
    if (tro === 'lieng') loi('Liêng giữ nguyên ngưỡng đã đo, không tự đấu.');
    if (cp === 1) loi('Cấp Tập sự đánh bừa, không học.');
    const toiDa = cp >= 4 ? 2000 : 20000;
    if (!Number.isInteger(van) || van < 20 || van > toiDa) loi(`Số ván tự đấu từ 20 đến ${toiDa}.`);
    if (dang.size) loi('Đang có một lượt tự đấu, chờ xong đã.');
    const w = new Worker(__filename, { workerData: { maycap: { tro, cap: cp, th: th(tro, cp), van, chan: chan(tro), hat: Date.now() % 2 ** 31 } } });
    w.unref(); dang.set(k, w);
    w.on('message', r => {
      if (dang.get(k) !== w) return; // da dat lai trong luc chay
      dang.delete(k);
      try { co(tro, cp); q('UPDATE dev_mayhoc SET th = ?, tudau = tudau + ?, doi = doi + ? WHERE tro = ? AND cap = ?').run(JSON.stringify(r.th), r.van, r.doi, tro, cp); } catch {} // may chu dang tat
    });
    w.on('error', e => { console.error(e); dang.delete(k); }); w.on('exit', () => { if (dang.get(k) === w) dang.delete(k); });
    audit(c.admin.name, 'Máy tự đấu (DEV)', `${tro}, cấp ${cp}, ${van} ván`);
    return bang();
  }
  function datLai(c) {
    const tro = hopTro(c.body.tro);
    for (const [k, w] of dang) if (k.startsWith(`${tro}|`)) { dang.delete(k); w.terminate(); }
    q('DELETE FROM dev_mayhoc WHERE tro = ?').run(tro); q('DELETE FROM dev_maychan WHERE tro = ?').run(tro);
    audit(c.admin.name, 'Đặt lại việc học của máy (DEV)', tro);
    return bang();
  }
  return {
    routes: {
      'GET /api/admin/maycap': admin(bang), 'POST /api/admin/maycap/dat': admin(dat), 'POST /api/admin/maycap/hoc': admin(hoc), 'POST /api/admin/maycap/datlai': admin(datLai),
      // Khach Dev: van nam o trinh duyet, can biet cap va tham so de may trong trinh duyet danh theo
      'GET /api/dev/maycap': pub(0, () => Object.fromEntries(TRO.map(tro => [tro, { ghe: cap(tro), th: cap(tro).map(c => th(tro, c)) }]))),
    },
  };
}
module.exports = { taoMayCap, tuHoc };
