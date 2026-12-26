// Chi ban DEV: cap nghi cua may bai (so van choi thu moi nuoc), so do tai dang chay, canh bao va uoc tinh doanh thu cho trang quan tri.
// Mac dinh la co dinh o muc day du: khong ghi gi vao van, may danh y het. Cap chot luc chia (dev/maycap.js), nen doi cap co hieu luc tu van sau.
const fs = require('node:fs'), path = require('node:path');

// So van thu moi nuoc. Sam Loc goc chi thu 60 nen ha theo cung ti le. Muc dau la cach danh cua ban choi
const MUC = [
  { ma: 'day', ten: 'Đầy đủ (đang dùng)', tienlen: 240, demla: 240, samloc: 60 },
  { ma: 'nua', ten: 'Một nửa', tienlen: 120, demla: 120, samloc: 30 },
  { ma: 'tu', ten: 'Một phần tư', tienlen: 60, demla: 60, samloc: 15 },
  { ma: 'tam', ten: 'Một phần tám', tienlen: 30, demla: 30, samloc: 8 },
  { ma: 'it', ten: 'Tối thiểu', tienlen: 12, demla: 12, samloc: 4 },
];
const TRO = ['tienlen', 'demla', 'samloc'];
// nhe, nang: khi hang doi hoac p95 60 giay gan nhat toi nguong thi van moi dung muc ghi o do (khong bao gio cao hon muc co dinh)
const MAC_DINH = { che: 'codinh', muc: 'day', nhe: { hang: 6, p95: 1000, muc: 'tu' }, nang: { hang: 20, p95: 3000, muc: 'tam' }, canhP95: 1000, canhHang: 10 };
const IT_NHAT = 20; // so lenh it nhat trong 60 giay de tin p95
const phanVi = (l, q) => l.length ? l[Math.min(l.length - 1, Math.floor(l.length * q))] : null; // l da xep tang

// So do cua may nghi trong mot gio gan nhat, giu trong bo nho (tat may chu la mat)
function taoSoNghi({ gio = () => Date.now() } = {}) {
  let ds = [], nghe = null;
  const loc = ms => { const t = gio() - ms; return ds.filter(x => x.luc > t); };
  function tom(ms) {
    const l = loc(ms), xong = l.filter(x => !x.tuChoi), tong = xong.map(x => x.tong).sort((a, b) => a - b), chay = xong.map(x => x.chay).sort((a, b) => a - b);
    return { n: xong.length, p50: phanVi(tong, .5), p95: phanVi(tong, .95), chayP50: phanVi(chay, .5), tuChoi: l.length - xong.length, loi: xong.filter(x => x.loi).length, giay: ms / 1000 };
  }
  return {
    ghi(e) {
      const luc = gio();
      ds.push({ ...e, luc });
      if (ds.length > 20000 || ds[0].luc < luc - 36e5) ds = ds.filter(x => x.luc > luc - 36e5).slice(-15000);
      nghe?.();
    },
    tom,
    // Moi phut mot diem, 60 phut gan nhat
    phut() {
      const moc = Math.floor(gio() / 6e4);
      return Array.from({ length: 60 }, (_, i) => {
        const p = moc - 59 + i, l = ds.filter(x => Math.floor(x.luc / 6e4) === p), t = l.filter(x => !x.tuChoi).map(x => x.tong).sort((a, b) => a - b);
        return { luc: p * 6e4, n: t.length, p50: phanVi(t, .5), p95: phanVi(t, .95), tuChoi: l.length - t.length };
      });
    },
    theoDoi(f) { nghe = f; },
  };
}

// Muc cho van sap chia. tai: { hang, p95 } luc nay
function chonMuc(cfg, tai) {
  const i = m => MUC.findIndex(x => x.ma === m);
  let k = i(cfg.muc);
  if (cfg.che === 'tu') for (const b of [cfg.nhe, cfg.nang]) if (tai.hang >= b.hang || tai.p95 >= b.p95) k = Math.max(k, i(b.muc));
  return MUC[k];
}

// Khuyen nghi tu so do (bang cua tai/do-may-nghi.js) va tai that: muc cao nhat ma may nghi khong ban qua 70%
function khuyenNghi(do_, song, luong) {
  if (!do_?.cpu) return { muc: null, chu: 'Chưa có bảng đo. Chạy: node tai/do-may-nghi.js' };
  const nhip = (song.n + song.tuChoi) / song.giay; // lenh moi giay
  const qua = song.tuChoi > 0 || song.p95 >= 1000;
  if (song.n < 30 && !song.tuChoi) return { muc: 'day', chu: `Chưa đủ số đo tải thật (${song.n} lệnh trong ${song.giay / 60} phút). Giữ nguyên, không cần giới hạn máy.` };
  const ban = m => nhip * (do_.cpu[m]?.lenh?.tienlen?.tb + do_.cpu[m]?.lenh?.demla?.tb) / 2 / 1000 / luong;
  if (!qua && ban('day') < .7) return { muc: 'day', chu: `Máy chủ còn dư sức (máy nghĩ bận khoảng ${Math.round(ban('day') * 100)}%, p95 ${Math.round(song.p95 ?? 0)} ms). Không cần giới hạn máy.` };
  const m = MUC.slice(1).find(x => ban(x.ma) < .7);
  if (!m) return { muc: 'it', chu: `Đang quá tải tới mức hạ cấp nghĩ cũng chưa đủ (${nhip.toFixed(1)} lệnh mỗi giây). Cần thêm nhân máy chủ.` };
  return { muc: m.ma, chu: `Nên giới hạn: ${nhip.toFixed(1)} lệnh mỗi giây, p95 ${Math.round(song.p95 ?? 0)} ms, ${song.tuChoi} lần báo bận. Mức "${m.ten}" đưa máy nghĩ về khoảng ${Math.round(ban(m.ma) * 100)}% công suất.` };
}

const TEP_DO = path.join(__dirname, 'maynghi-so.json');
const docDo = () => { try { return JSON.parse(fs.readFileSync(TEP_DO, 'utf8')); } catch { return null; } };

function taoMayNghiQt({ store, Err, admin, bao = () => {}, nghi = null, so }) {
  const { db, q, audit } = store;
  db.exec('CREATE TABLE IF NOT EXISTS dev_maynghi(id INTEGER PRIMARY KEY CHECK(id = 1), cfg TEXT NOT NULL)');
  const cfg = () => { const h = q('SELECT cfg FROM dev_maynghi WHERE id = 1').get(); return h ? { ...MAC_DINH, ...JSON.parse(h.cfg) } : MAC_DINH; };
  const hang = () => nghi?.tinhTrang().doi ?? 0;
  // It hon IT_NHAT lenh trong 60 giay thi p95 chi la mot hai lenh cham (vd luong vua mo): khong dung de ha cap ca trang. Dong that ma it lenh xong thi hang doi da bao
  const taiLuc = (s = so.tom(6e4)) => ({ hang: hang(), p95: s.n >= IT_NHAT ? s.p95 : 0 });
  const loi = m => { throw new Err(400, m); };
  const mau = tro => {
    if (!TRO.includes(tro)) return;
    const c = cfg(), m = chonMuc(c, c.che === 'tu' ? taiLuc() : { hang: 0, p95: 0 });
    return m.ma === 'day' ? undefined : m[tro];
  };

  // Canh bao Chu: xet toi da 10 giay mot lan, ngoai giao dich dang chay
  let xet = 0;
  so.theoDoi(() => {
    if (Date.now() - xet < 10000) return;
    xet = Date.now();
    setImmediate(() => {
      try {
        const s = so.tom(6e4), c = cfg(), h = hang(), cham = s.n >= IT_NHAT && s.p95 >= c.canhP95;
        if (!s.tuChoi && !cham && h < c.canhHang) return;
        bao(s.tuChoi ? 'may_nghi_ban' : 'may_nghi', !!s.tuChoi, `Máy nghĩ bài đang nghẽn: chờ p95 ${Math.round(s.p95 ?? 0)} ms, ${h} lệnh đang đợi, ${s.tuChoi} lần báo bận trong 60 giây. Xem mục "Máy nghĩ (DEV)" để chọn cấp.`);
      } catch (e) { if (db.isOpen !== false) console.error(e); }
    });
  });

  // Tong cuoc that trong so: nguoi that (khong tinh tai khoan may), khong tinh van ep, sap san
  function cuoc(ngay) {
    const l = q(`SELECT v.tro, TOTAL(v.dat) dat, TOTAL(v.tra) tra, SUM(v.dat > 0) van FROM choi_van v JOIN players p ON p.id = v.pid WHERE p.loai = 'nguoi' AND v.kb IS NULL AND v.luc > ? AND v.tro IN ('tienlen', 'demla', 'samloc') GROUP BY v.tro`).all(Date.now() - ngay * 864e5);
    return Object.fromEntries(TRO.map(t => { const x = l.find(r => r.tro === t); return [t, { dat: x?.dat ?? 0, tra: x?.tra ?? 0, van: x?.van ?? 0 }]; }));
  }
  const bang = c => {
    const conf = cfg(), t = nghi?.tinhTrang(), s5 = so.tom(3e5), s1 = so.tom(6e4), luong = t?.toiDa ?? 1, do_ = docDo(), ngay = Math.min(365, Math.max(1, parseInt(c?.query.get('ngay'), 10) || 30));
    return {
      muc: MUC, cfg: conf, dangDung: chonMuc(conf, taiLuc(s1)).ma,
      song: { luong, viec: t?.viec ?? 0, hang: hang(), phut1: s1, phut5: s5, chuoi: so.phut() },
      khuyenNghi: khuyenNghi(do_, s5, luong), do: do_, ngay, cuoc: cuoc(ngay),
    };
  };
  function dat(c) {
    const b = c.body, cu = cfg(), hop = m => MUC.some(x => x.ma === m) ? m : loi('Mức nghĩ không hợp lệ.');
    const so_ = (v, ten, lon) => Number.isInteger(v) && v >= 1 && v <= lon ? v : loi(`${ten} từ 1 đến ${lon}.`);
    const bac = (x = {}, ten) => ({ hang: so_(x.hang, `${ten}: số lệnh đợi`, 120), p95: so_(x.p95, `${ten}: p95 (ms)`, 60000), muc: hop(x.muc) });
    if (!['codinh', 'tu'].includes(b.che)) loi('Chọn cố định hoặc tự hạ khi đông.');
    const moi = { che: b.che, muc: hop(b.muc), nhe: bac(b.nhe ?? cu.nhe, 'Đông'), nang: bac(b.nang ?? cu.nang, 'Rất đông'), canhP95: so_(b.canhP95 ?? cu.canhP95, 'Ngưỡng p95 cảnh báo (ms)', 60000), canhHang: so_(b.canhHang ?? cu.canhHang, 'Ngưỡng hàng chờ cảnh báo', 120) };
    q('INSERT OR REPLACE INTO dev_maynghi VALUES(1, ?)').run(JSON.stringify(moi)); // server.js da mo giao dich cho duong POST
    const ta = x => `${x.che === 'tu' ? `tự hạ khi đông (đông: ${x.nhe.muc}, rất đông: ${x.nang.muc})` : 'cố định'}, mức ${x.muc}, cảnh báo p95 ${x.canhP95} ms hoặc ${x.canhHang} lệnh đợi`;
    audit(c.admin.name, 'Đổi cấp nghĩ của máy (DEV)', `${ta(cu)} → ${ta(moi)}`);
    return bang();
  }
  return { mau, routes: { 'GET /api/admin/maynghi': admin(bang), 'POST /api/admin/maynghi/dat': admin(dat) } };
}
module.exports = { MUC, MAC_DINH, taoSoNghi, chonMuc, khuyenNghi, taoMayNghiQt };
