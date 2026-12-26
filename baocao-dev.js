// Bao cao toan trang: so ky, nhieu chieu, du bao. server.js chi gan o ban DEV; LIVE khong co duong nao.
// Mo rong trang Bao cao san co (admin-bc.js): baocao-them.js them mot the "So ky va du bao". Phep tinh o baocao-kytinh.js.
// Chi DOC so cua quantri.js, khong ghi gi; tinh() chay o luong phu (baocao-dev-luong.js). Du lieu mau sinh trong bo nho luc hoi, khong bao gio vao co so du lieu.
const BC = require('./baocao-tinh.js'), KT = require('./baocao-kytinh.js'), { hangCua } = require('./baocao-dev-luong.js');
const TEP = { '/baocao-them.js': 'baocao-them.js', '/baocao-them.css': 'baocao-them.css' };
const BUOC = { ngay: 89, tuan: 181, thang: 364, quy: 729, nam: 1825 }; // khoang mac dinh cua duong xu huong (so ngay lui)

// So that: dung mot dang voi du lieu mau
function docSo(q, loai) {
  const dk = loai === 'tatca' ? '' : 'AND loai = ?', ts = loai === 'tatca' ? [] : [loai], dkp = loai === 'tatca' ? '' : 'AND p.loai = ?';
  const batDau = q('SELECT MIN(d) d FROM (SELECT MIN(day) d FROM tro_ngay UNION ALL SELECT MIN(day) FROM nguon_ngay)').get().d;
  const ten = {};
  const nguoi = q(`SELECT t.day, t.pid, p.name, TOTAL(t.dat) dat, TOTAL(t.tra) tra, TOTAL(t.van) van FROM tro_nguoi t JOIN players p ON p.id = t.pid WHERE 1 ${dkp} GROUP BY t.day, t.pid`).all(...ts)
    .map(({ name, ...x }) => { ten[x.pid] = name; return x; });
  return {
    batDau, ten, nguoi,
    tro: q(`SELECT day, tro, TOTAL(dat) dat, TOTAL(tra) tra, TOTAL(van) van FROM tro_ngay WHERE 1 ${dk} GROUP BY day, tro`).all(...ts),
    nguon: q(`SELECT day, nguon, TOTAL(vao) vao, TOTAL(ra) ra FROM nguon_ngay WHERE dv = 'chip' ${dk} GROUP BY day, nguon`).all(...ts),
    gio: q(`SELECT day, gio, TOTAL(dat) dat, TOTAL(van) van FROM tro_gio WHERE 1 ${dk} GROUP BY day, gio`).all(...ts),
    // Tai khoan tao truoc khi co so thi khong tinh la "moi"
    moi: q(`SELECT date(created / 1000, 'unixepoch', 'localtime') day, id pid FROM players WHERE 1 ${dk}`).all(...ts).filter(x => batDau && x.day >= batDau),
  };
}

// Tai khoan thu do cong cu Dev tao (dev_tk), va tai khoan da xoa bang cong cu do (dev_xoa: xoa xong thi khong con trong dev_tk)
const maThu = q => new Set(q('SELECT pid FROM dev_tk UNION SELECT pid FROM dev_xoa').all().map(x => x.pid));

// Du lieu mau: co dinh theo ngay hom nay, 800 ngay, 60 nguoi, co xu huong tang va nhip cuoi tuan
function duLieuMau(homNay, soNgay = 800) {
  let h = 20261224;
  const r = () => (h = (Math.imul(h, 1664525) + 1013904223) >>> 0) / 4294967296, TRO = ['taixiu', 'baucua', 'xocdia', 'baicao', 'poker', 'caothap'];
  const nguoi = [], tro = new Map(), nguon = [], gio = new Map(), moi = [], ten = {}, dau = BC.cong(homNay, 1 - soNgay);
  const vao = Array.from({ length: 60 }, (_, i) => { ten[i + 1] = `mau_${String(i + 1).padStart(2, '0')}`; const d = i < 15 ? 0 : Math.floor(r() * (soNgay - 1)); moi.push({ day: BC.cong(dau, d), pid: i + 1 }); return d; });
  const them = (m, k, moiDong, x) => { let o = m.get(k); if (!o) m.set(k, o = { ...moiDong, dat: 0, tra: 0, van: 0 }); o.dat += x.dat; o.tra += x.tra; o.van += x.van; };
  BC.dsNgay(dau, homNay).forEach((day, i) => {
    const thu = new Date(`${day}T12:00:00Z`).getUTCDay(), he = (1 + i / soNgay) * (thu === 0 || thu === 6 ? 1.35 : 1);
    let nhan = 0;
    vao.forEach((d, p) => {
      if (i < d || r() > .28 * (thu === 0 || thu === 6 ? 1.3 : 1)) return;
      const van = 3 + Math.floor(r() * 30), dat = Math.round(van * (50 + r() * 250) * he), tra = Math.round(dat * (.8 + r() * .36)), x = { dat, tra, van };
      nguoi.push({ day, pid: p + 1, ...x });
      const g = TRO[Math.floor(r() ** 1.6 * TRO.length)], gi = (19 + Math.floor(r() * 9) - 3 + 24) % 24;
      them(tro, day + g, { day, tro: g }, x); them(gio, day + '|' + gi, { day, gio: gi }, x); nhan++;
    });
    if (nhan) nguon.push({ day, nguon: 'diemdanh', vao: nhan * 200, ra: 0 });
    if (r() < .3) nguon.push({ day, nguon: 'ma', vao: Math.round((500 + r() * 5000) * he), ra: 0 });
    if (r() < .08) nguon.push({ day, nguon: 'quantri', vao: Math.round(r() * 4000), ra: Math.round(r() * 3000) });
    for (const m of moi) if (m.day === day) nguon.push({ day, nguon: 'dau', vao: 100000, ra: 0 });
  });
  return { batDau: dau, ten, nguoi, tro: [...tro.values()], nguon, gio: [...gio.values()], moi };
}

// Chay o luong phu nen khong nap quantri.js o dau tep: maychoi.js trong do cung nghe lenh cua luong phu
function tinh(q, { mau, loai, buoc, xt, xd, gt, gd, homNay, o, nguonTen }) {
  const data = mau ? duLieuMau(homNay) : docSo(q, loai);
  // Giu chan luon chi tinh nguoi that, du dang loc loai tai khoan nao
  const giuChan = { tu: gt, den: gd, ...KT.giuChan(mau || loai === 'nguoi' ? data : docSo(q, 'nguoi'), gt, gd, homNay, mau ? undefined : maThu(q)) };
  return { mau, loai, buoc, xt, xd, homNay, batDau: data.batDau, o, nguonTen, so: KT.soKy(data, o, homNay), xuHuong: KT.xuHuong(data, buoc, xt, xd, homNay), duBao: KT.duBaoHet(data, homNay), giuChan };
}

function gan({ store, Err, admin }) {
  const { NGUON } = require('./quantri.js'), hang = hangCua(store, Err), bad = m => { throw new Err(400, m); };
  store.bcNen = o => hang.hoi('bc', o); // phan doc nang cua qt/bc (quantri.js) cung chay o luong nay
  const hom = () => new Date().toLocaleDateString('sv'); // theo gio may chu, cung cach voi so
  function hoi(c) {
    const g = k => c.query.get(k) || '', homNay = hom();
    const ngay = (k, md) => { const v = g(k); if (!v) return md; if (!/^\d{4}-\d\d-\d\d$/.test(v) || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v || v < '2000-01-01' || v > '2100-01-01') bad('Ngày không hợp lệ.'); return v; };
    const mot = (k, ds, md) => { const v = g(k) || md; if (!ds.includes(v)) bad('Dữ liệu không hợp lệ'); return v; };
    const o = { kieu: mot('kieu', ['thang', 'quy', 'nam', 'tuy'], 'thang'), sanh: mot('sanh', ['truoc', 'namtruoc'], 'truoc'), moc: ngay('moc', homNay) };
    if (o.moc > homNay) bad('Mốc không được ở tương lai.');
    if (o.kieu === 'tuy') {
      Object.assign(o, { tu: ngay('tu', BC.cong(homNay, -29)), den: ngay('den', homNay), tu2: ngay('tu2', ''), den2: ngay('den2', '') });
      for (const [a, b] of [[o.tu, o.den], ...(o.tu2 || o.den2 ? [[o.tu2, o.den2]] : [])]) { if (!a || !b || a > b) bad('Ngày bắt đầu phải trước ngày kết thúc.'); if (BC.soNgay(a, b) > 731) bad('Mỗi kỳ tối đa 731 ngày.'); }
    }
    const loai = mot('loai', ['nguoi', 'may', 'tatca'], 'nguoi'), buoc = mot('buoc', Object.keys(BUOC), 'thang');
    const xd = ngay('xd', homNay), xt = ngay('xt', BC.cong(xd, -BUOC[buoc]));
    if (xt > xd) bad('Ngày bắt đầu phải trước ngày kết thúc.');
    const gd = ngay('gd', homNay), gt = ngay('gt', BC.cong(gd, -59));
    if (gt > gd) bad('Ngày bắt đầu phải trước ngày kết thúc.'); if (BC.soNgay(gt, gd) > 731) bad('Mỗi kỳ tối đa 731 ngày.');
    return hang.hoi('kytinh', { mau: g('mau') === '1', loai, buoc, xt, xd, gt, gd, homNay, o, nguonTen: NGUON });
  }
  return {
    routes: { 'GET /api/admin/qt/bc/kytinh': admin(hoi) },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('</head>', '<link rel="stylesheet" href="baocao-them.css"></head>').replace('</body>', '<script src="baocao-them.js"></script></body>') : d,
    dong: () => hang.dong(),
  };
}
module.exports = { gan, tinh, docSo, duLieuMau };
