// Nhieu tai khoan mot nguoi va thong dong an hoa hong, ma, qua. CHI ban DEV (dev.js THEM).
// Luu TOI THIEU: ma bam co khoa bi mat cua dai mang (PT.mang) va cua mot so ngau nhien trong cookie, kem NGAY, giu 30 ngay.
// Khong luu dia chi mang, trinh duyet hay gio. Chi canh bao va khoa thuong khi quan tri bam; khong tu tru chip, khong tu khoa.
const crypto = require('node:crypto'), PT = require('./phongthu.js'), { BAN } = require('./naprut.js'); // BAN: ban VIP theo luat cua ban nao
const NGAY = 864e5, GIU = 30, COOKIE = 'ov_may_dev';
const TEP = { '/qt-datk.html': 'qt-datk.html', '/qt-datk.js': 'qt-datk.js', '/gioithieu.css': 'gioithieu.css' };
// Cac cap cua doi nhau tren ban Live: hai tai khoan om hai ben thi gan nhu khong mat gi ma van tinh doanh so
const DOI = { baccarat: [['p', 'b']], longho: [['d', 't']], sicbo: [['tai', 'xiu'], ['chan', 'le']], xocdia: [['chan', 'le']], roulette: [['red', 'black'], ['even', 'odd'], ['low', 'high']] };
const MUC = { cao: 3, vua: 2, thap: 1 };
const ngayCua = t => new Date(t).toLocaleDateString('sv');
const noiBo = ip => ip === '::1' || /^127\./.test(ip);

function gan({ store, Err, admin, getPlayer, reason, qt, bao }) {
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); }, khoaMat = store.khoa;
  db.exec(`CREATE TABLE IF NOT EXISTS dtk_dau(pid INTEGER NOT NULL, loai TEXT NOT NULL, dau TEXT NOT NULL, ngay TEXT NOT NULL, PRIMARY KEY(pid, loai, dau)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS dtk_dau_dau ON dtk_dau(loai, dau);
    CREATE TABLE IF NOT EXISTS dtk_khoa(pid INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL, lydo TEXT NOT NULL);`);
  const co = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t);
  const bam = (loai, v) => crypto.createHmac('sha256', khoaMat).update(`dtk|${loai}|${v}`).digest('hex').slice(0, 24);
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
    let may = (c.req.headers.cookie || '').match(new RegExp(`(?:^|;\\s*)${COOKIE}=([\\w-]{22})(?:;|$)`))?.[1];
    // Chi dat cookie khi may chu dang dat cookie phien (dang ky, dang nhap)
    const phien = c.res.getHeader('Set-Cookie');
    if (phien) { may ??= crypto.randomBytes(16).toString('base64url'); c.res.setHeader('Set-Cookie', [].concat(`${COOKIE}=${may}; Path=/api; Max-Age=${GIU * 86400}; HttpOnly; SameSite=Strict`, phien)); } // cookie phien dung cuoi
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
        const k = `${x.x},${x.y}`, o = cap.get(k) ?? cap.set(k, { ids: [x.x, x.y], chung: 0, doi: 0, chip: 0, chipDoi: 0 }).get(k), a = JSON.parse(x.ca), b = JSON.parse(x.cb);
        o.chung++; o.chip += x.dat;
        // So phan LECH giua hai cua: dat them vai chip o cua ben kia khong che duoc
        const n = (DOI[BAN[x.ban] ?? x.ban] ?? []).reduce((n, [s, t]) => { const p = (a[s] || 0) - (a[t] || 0), r = (b[s] || 0) - (b[t] || 0); return p * r < 0 ? n + Math.min(Math.abs(p), Math.abs(r)) : n; }, 0);
        if (n) { o.doi++; o.chipDoi += n; }
      }
      for (const [k, o] of cap) {
        const quen = chungDau.has(k) || dayChuyen(...o.ids);
        // Nguoi quen ngoi cung ban, dat tu do thi khoang nua so chip nam doi nhau: phai tu 70% moi la co y. Tinh theo chip, chen van nho cung cua khong che duoc
        if (quen ? o.doi >= 3 && o.chipDoi >= o.chip * 0.7 : o.doi >= 10 && o.doi >= o.chung * 0.8) them(o.ids, 'cao', [`Đặt hai cửa đối nhau ${o.doi} trên ${o.chung} ván chung`]);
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

  const routes = {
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
    dong: () => clearInterval(hen),
  };
}
module.exports = { gan };
