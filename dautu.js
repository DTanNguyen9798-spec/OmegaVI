// "Dau tu cung chung toi": tro MO PHONG bang chip. server.js chi gan o ban DEV; LIVE khong co duong nao.
// Muc tra la co dinh theo goi luc mua (chup lai vao hop dong); do thi chi de xem, khong anh huong tien tra.
// Khong co duong nap, rut hay mua ban chip nao o day.
// Gia, lai, suat tung goi CHI CHU chinh (phongthu.js: duong khong khai quyen thi chi Chu). Chip sinh them = suat con lai x (tong tra - gia), tinh chung nguong can nguoi thu hai voi su kien va ma khuyen mai.
const crypto = require('node:crypto'), { dangKhoa } = require('./dev/gioihan.js');
const TEP = { '/dautu.html': 'dautu.html', '/dautu-web.js': 'dautu-web.js', '/dautu-bieudo.js': 'dautu-bieudo.js', '/dautu-sanh.js': 'dautu-sanh.js', '/qt-dautu.html': 'qt-dautu.html', '/qt-dautu.js': 'qt-dautu.js', '/gioithieu.css': 'gioithieu.css', '/dautu.css': 'dautu.css' };
const SUAT = 1000; // tong so hop dong moi goi duoc ban tu truoc toi nay, muc dau
const goi = (id, ten, gia, ky, moiKy, cuoi) => ({ id, ten, gia, ky, phut: 1440, moiKy, cuoi, toiDa: 2, suat: SUAT, bat: true });
// Lai vua phai: +2%, +4%, +7%
const MAC_DINH = { bat: true, tranNo: 10000000, goi: [goi('mam', 'Gói Mầm', 1000, 3, 340, 0), goi('choi', 'Gói Chồi', 5000, 7, 100, 4500), goi('cay', 'Gói Cây', 20000, 30, 214, 15000)] };
const PHUT_NEN = [1, 5, 15, 30, 60, 240, 1440]; // do dai mot nen cua bieu do
const NGAY = 864e5, SINH_MAX = 1e9, tongTra = g => g.ky * g.moiKy + g.cuoi, laiChip = g => tongTra(g) - g.gia, vi = n => n.toLocaleString('vi-VN');
const bam = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 24);
const dauGoi = g => bam([g.gia, g.ky, g.phut, g.moiKy, g.cuoi]); // dieu kien nguoi mua dang nhin thay
// % lai co 4 so le, lam tron LEN de tinh nguoc lai (tron xuong) ra dung so chip cu. Gia toi 1 trieu nen khong lech chip nao
const phanTram = g => Math.ceil(laiChip(g) * 1e6 / g.gia) / 1e4;
// Tu gia va % lai ra so chip: lai tron XUONG, phan le khi chia deu don vao ky cuoi nen tong dung bang gia + lai
function chiaKy(g, sai) {
  const phan = Math.round(g.lai * 1e4), tong = g.gia + Math.floor(g.gia * phan / 1e6), moiKy = g.moiKy ?? Math.floor(tong / g.ky);
  if (g.ky * moiKy > tong) sai(`${g.ten}: trả mỗi kỳ ${vi(moiKy)} × ${g.ky} kỳ đã hơn tổng trả ${vi(tong)}. Để trống ô này để chia đều, hoặc nhập tối đa ${vi(Math.floor(tong / g.ky))}.`);
  return { moiKy, cuoi: tong - g.ky * moiKy };
}

// Goi gui len ghi muc tra theo mot trong hai cach: lai (% ca ky han), moiKy de trong thi chia deu; hoac moiKy va cuoi (so chip)
// cu: ban dang chay. Goi co tu truoc ma muc tra khong doi thi khong xet gioi han moi, khong thi mot goi cu chan viec luu moi goi khac
function kiemCau(x, loi, cu) {
  const sai = m => loi(400, m), so = (v, min, max, ten) => { if (!Number.isSafeInteger(v) || v < min || v > max) sai(`${ten} là số nguyên từ ${min} đến ${vi(max)}.`); return v; };
  if (!x || typeof x !== 'object' || typeof x.bat !== 'boolean' || !Array.isArray(x.goi) || x.goi.length < 1 || x.goi.length > 10) sai('Cần từ 1 đến 10 gói.');
  const c = { bat: x.bat, tranNo: so(x.tranNo, 0, 1e12, 'Trần còn phải trả'), goi: x.goi.map(g => {
    const id = typeof g?.id === 'string' && /^[a-z0-9]{2,12}$/.test(g.id) ? g.id : sai('Mã gói gồm 2 đến 12 chữ thường hoặc số.'), ten = typeof g.ten === 'string' ? g.ten.trim() : '';
    if (ten.length < 2 || ten.length > 30 || typeof g.bat !== 'boolean') sai('Tên gói từ 2 đến 30 ký tự.');
    const o = { id, ten, gia: so(g.gia, 10, 1e6, 'Giá gói'), ky: so(g.ky, 1, 365, 'Số kỳ'), phut: so(g.phut, 1, 10080, 'Số phút mỗi kỳ') }, moiKy = v => so(v, 0, 1e7, 'Trả mỗi kỳ');
    const coSan = cu.goi.find(c => c.id === id), nguyen = o => !!coSan && ['gia', 'ky', 'phut', 'moiKy', 'cuoi'].every(k => coSan[k] === o[k]);
    if (g.lai === undefined) Object.assign(o, { moiKy: moiKy(g.moiKy), cuoi: so(g.cuoi, 0, 1e7, 'Trả thêm kỳ cuối') });
    else {
      const daiLai = v => { if (typeof v !== 'number' || !(v >= -100 && v <= 100) || Math.abs(v * 1e4 - Math.round(v * 1e4)) > 1e-6) sai(`${ten}: lãi từ -50% đến 100% giá gói, tối đa 4 số lẻ.`); return v; };
      Object.assign(o, chiaKy({ ...o, lai: daiLai(g.lai), moiKy: g.moiKy == null ? null : moiKy(g.moiKy) }, sai));
    }
    if (!nguyen(o) && o.ky * o.phut > 525600) sai(`${ten}: cả gói tối đa 365 ngày.`);
    if (!nguyen(o) && g.lai < -50) sai(`${ten}: lãi từ -50% đến 100% giá gói, tối đa 4 số lẻ.`);
    Object.assign(o, { toiDa: so(g.toiDa, 1, 20, 'Số hợp đồng tối đa mỗi người'), suat: so(g.suat, 0, 1e6, 'Tổng số suất'), bat: g.bat });
    if (tongTra(o) > 2 * o.gia) sai(`${ten}: tổng trả ${vi(tongTra(o))} vượt 2 lần giá gói.`);
    if (!nguyen(o) && 2 * tongTra(o) < o.gia) sai(`${ten}: tổng trả ${vi(tongTra(o))} chưa tới nửa giá gói.`);
    return o;
  }) };
  if (new Set(c.goi.map(g => g.id)).size !== c.goi.length) sai('Mã gói bị trùng.');
  return c;
}

// Khac nhau giua hai ban, cho nhat ky va trang xem truoc
const TRUONG = { ten: 'tên', gia: 'giá', ky: 'số kỳ', phut: 'phút mỗi kỳ', moiKy: 'trả mỗi kỳ', cuoi: 'thêm kỳ cuối', toiDa: 'tối đa mỗi người', suat: 'tổng suất', bat: 'bán' };
const chu = v => typeof v === 'boolean' ? (v ? 'bật' : 'tắt') : typeof v === 'number' ? vi(v) : `"${v}"`, chuLai = g => `${phanTram(g).toLocaleString('vi-VN', { maximumFractionDigits: 4 })}%`;
function khac(cu, moi) {
  const ds = [], ca = g => Object.entries(TRUONG).map(([k, t]) => `${t} ${chu(g[k])}`).join(', ');
  for (const g of moi.goi) {
    const c = cu.goi.find(x => x.id === g.id); if (!c) { ds.push(`thêm gói ${g.id}: ${ca(g)}, lãi ${chuLai(g)}`); continue; }
    const l = Object.keys(TRUONG).filter(k => c[k] !== g[k]).map(k => `${TRUONG[k]} ${chu(c[k])} → ${chu(g[k])}`);
    if (chuLai(c) !== chuLai(g)) l.unshift(`lãi ${chuLai(c)} → ${chuLai(g)}`); if (l.length) ds.push(`${g.ten} (${g.id}): ${l.join(', ')}`);
  }
  for (const c of cu.goi) if (!moi.goi.some(g => g.id === c.id)) ds.push(`bỏ gói ${c.id}: ${ca(c)}, lãi ${chuLai(c)}`);
  if (cu.bat !== moi.bat) ds.push(`cho đăng ký mới ${chu(cu.bat)} → ${chu(moi.bat)}`); if (cu.tranNo !== moi.tranNo) ds.push(`trần còn phải trả ${vi(cu.tranNo)} → ${vi(moi.tranNo)}`);
  return ds;
}

// So ky da toi han, va so chip cua ky thu i (1..ky)
const toiHan = (m, nay) => Math.max(0, Math.min(m.ky, Math.floor((nay - m.at) / (m.phut * 60000))));
const soKy = (m, i) => m.moiKy + (i === m.ky ? m.cuoi : 0);
const den = (m, k) => k * m.moiKy + (k === m.ky ? m.cuoi : 0);

function gan({ store, Err, mine, putW, player, admin, qt, bao, lim, canDuyet = Infinity }) {
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); };
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS dt_mua(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, key TEXT NOT NULL, goi TEXT NOT NULL, ten TEXT NOT NULL, gia INTEGER NOT NULL, ky INTEGER NOT NULL, phut INTEGER NOT NULL, moiKy INTEGER NOT NULL, cuoi INTEGER NOT NULL, at INTEGER NOT NULL, UNIQUE(pid, key));
    CREATE TABLE IF NOT EXISTS dt_tra(mua INTEGER NOT NULL, ky INTEGER NOT NULL, pid INTEGER NOT NULL, so INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(mua, ky)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS dt_tra_pid ON dt_tra(pid);
    CREATE INDEX IF NOT EXISTS dt_mua_goi ON dt_mua(goi);
    CREATE TABLE IF NOT EXISTS dt_day(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, so INTEGER NOT NULL, ai TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS dt_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    ${['dt_mua', 'dt_tra', 'dt_day'].map(chiThem).join('\n')}`);
  const cau = () => { const r = q('SELECT json FROM dt_cau').get(); return r ? JSON.parse(r.json) : structuredClone(MAC_DINH); };
  const luuCau = c => q('INSERT INTO dt_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(c));
  // Hop dong kem so ky da tra
  // Chu da xoa tai khoan (ten nhu daXoa o cuahang.js): khong ai nhan duoc nua nen khong con no (boNo)
  const conChu = b => `EXISTS(SELECT 1 FROM players p WHERE p.id = ${b}.pid AND p.name NOT GLOB 'da_xoa_*')`; // tra theo khoa chinh, xoa han (ban Dev) cung tinh la khong con chu
  const hopDong = (dk = '', ...a) => q(`SELECT m.*, NOT ${conChu('m')} boNo, (SELECT COUNT(*) FROM dt_tra t WHERE t.mua = m.id) daKy, (SELECT TOTAL(so) FROM dt_tra t WHERE t.mua = m.id) daTra FROM dt_mua m ${dk} ORDER BY m.id DESC`).all(...a);
  const conNo = m => m.boNo ? 0 : tongTra(m) - m.daTra;
  // Suat dem theo ma goi, ca hop dong da xong: xoa goi roi tao lai cung ma thi khong ban lai suat cu
  const daBan = id => q('SELECT COUNT(*) n FROM dt_mua WHERE goi = ?').get(id).n, conSuat = g => Math.max(0, g.suat - daBan(g.id));
  const conSinh = g => conSuat(g) * Math.max(0, laiChip(g)), tongSinh = c => c.goi.reduce((s, g) => s + conSinh(g), 0); // chip goi con co the sinh ra, dem ca khi dang tat nen bat lai khong tinh nua
  // Phan them so voi ban dang chay, tung goi mot: ha goi nay khong bu cho goi kia
  const themSinh = (cu, moi) => moi.goi.reduce((s, g) => { const c = cu.goi.find(x => x.id === g.id); return s + Math.max(0, conSinh(g) - (c ? conSinh(c) : 0)); }, 0);
  const kiemTong = c => { const n = tongSinh(c); if (n > SINH_MAX) loi(400, `Các gói có thể sinh ra tới ${vi(n)} chip. Tối đa cho phép ${vi(SINH_MAX)}: giảm số suất hoặc lãi.`); return n; };
  // cu: ban nguoi gui dang thay, bat buoc, de trang cu hay lenh cho cu khong de len ban moi
  const kiemCu = c => { if (typeof c.body.cu !== 'string' || !c.body.cu) loi(409, 'Trang đang mở là bản cũ. Tải lại trang rồi làm lại.'); if (c.body.cu !== bam(cau())) loi(409, 'Các gói vừa được người khác sửa. Tải lại trang rồi làm lại.'); };
  // Kho co tu truoc khi co so suat: goi dang ban duoc them SUAT suat; goi dang tat khong con suat nen mo lai phai dat suat (va qua nguong duyet).
  // Tong chip chua ai duyet toi nguong thi tat tu goi lon nhat, nhu bo ma khuyen mai cu (khuyenmai.js)
  store.tx(() => {
    const c = cau(); if (c.goi.every(g => g.suat !== undefined)) return;
    for (const g of c.goi) g.suat ??= daBan(g.id) + (g.bat ? SUAT : 0);
    const tat = []; for (const g of [...c.goi].sort((a, b) => conSinh(b) - conSinh(a))) { if (tongSinh(c) < canDuyet) break; if (!conSinh(g)) continue; tat.push(`${g.ten} (${vi(conSinh(g))} chip)`); g.bat = false; g.suat = daBan(g.id); }
    luuCau(c); audit('(máy chủ)', 'Thêm số suất cho gói đầu tư', c.goi.map(g => `${g.id}: ${vi(g.suat)}`).join(', '));
    if (tat.length) { const nd = `Gói đầu tư có từ trước còn có thể sinh quá nhiều chip mà chưa ai duyệt nên đã tắt: ${tat.join(', ')}. Đặt lại số suất ở trang Đầu tư mô phỏng để bán tiếp.`; audit('(máy chủ)', 'Tạm tắt gói đầu tư', nd); bao?.('dt_cu', true, nd); }
  });
  const tongNo = () => q(`SELECT TOTAL(ky * moiKy + cuoi) n FROM dt_mua m WHERE ${conChu('m')}`).get().n - q(`SELECT TOTAL(so) n FROM dt_tra t WHERE ${conChu('t')}`).get().n;

  // Do thi mo phong: ham cua phut (ai hoi cung ra nhu nhau) cong cac lan quan tri day
  // Chi so tung phut tu p0 toi p1; cac lan day cong don mot luot nen chuoi dai van re
  function chiSo(p0, p1) {
    const day = q('SELECT at, so FROM dt_day ORDER BY at').all(), ds = []; let i = 0, lech = 0;
    for (let p = p0; p <= p1; p++) {
      while (i < day.length && Math.floor(day[i].at / 60000) <= p) lech += day[i++].so;
      const nhieu = ((Math.imul(p, 2654435761) >>> 0) % 1000) / 1000 - .5;
      ds.push(Math.round(Math.max(1, 100 + 8 * Math.sin(p / 37) + 4 * Math.sin(p / 11 + 1.7) + 4 * nhieu + lech) * 100) / 100);
    }
    return ds;
  }
  const doThi = (nay = Date.now()) => { const p1 = Math.floor(nay / 60000); return chiSo(p1 - 119, p1); };
  // Nen [mo, cao, thap, dong] gop tu chuoi tung phut. Mo = gia tri phut ngay truoc nen (dong cua nen truoc), nen cao/thap tinh ca diem mo.
  // Chi toi phut hien tai: khong bao gio tra gia tri tuong lai. lech: getTimezoneOffset() cua nguoi xem, de nen gio, nen ngay bat dau dung gio cua ho
  const nho = new Map(); let nhoPhut = '';
  function nen(tu, phut, lech, nay = Date.now()) {
    const p1 = Math.floor(nay / 60000), dau = p => Math.floor((p - lech) / phut) * phut + lech;
    const p0 = dau(Math.min(p1, Math.floor(tu / 60000))); // may nguoi xem chay nhanh gio: tra nen hien tai kem gio may chu
    if (!PHUT_NEN.includes(phut) || !Number.isInteger(lech) || Math.abs(lech) > 900 || !Number.isFinite(tu) || p1 - p0 > 32 * 1440 || (p1 - p0) / phut > 1500) loi(400, 'Khung xem không hợp lệ.');
    const luc = p1 + '|' + q('SELECT COALESCE(MAX(id), 0) n FROM dt_day').get().n, k = p0 + '|' + phut + '|' + lech;
    if (luc !== nhoPhut) { nho.clear(); nhoPhut = luc; }
    let ds = nho.get(k);
    if (!ds) {
      const v = chiSo(p0 - 1, p1); ds = [];
      for (let i = 1; i < v.length; i += phut) { let cao = v[i - 1], thap = cao, j = i; for (; j < v.length && j < i + phut; j++) { cao = Math.max(cao, v[j]); thap = Math.min(thap, v[j]); } ds.push([v[i - 1], cao, thap, v[j - 1]]); }
      if (nho.size < 100) nho.set(k, ds);
    }
    return { nay, tu: p0 * 60000, phut, nen: ds };
  }
  const chiPhi = c => c.goi.map(g => ({ id: g.id, ten: g.ten, bat: g.bat, gia: g.gia, ky: g.ky, moiKy: g.moiKy, cuoi: g.cuoi, tong: tongTra(g), laiChip: laiChip(g), lai: phanTram(g), suat: g.suat, daBan: daBan(g.id), con: conSuat(g), sinh: conSinh(g) }));
  const dung = c => { if (c.body.uid !== c.player.id) mine(c); };

  const routes = {
    'GET /api/dt': player(0, c => {
      const k = cau(), nay = Date.now(), choCua = m => den(m, toiHan(m, nay)) - m.daTra;
      // Den han truoc, roi con no, roi da xong; chi hien 50 nhung cho la tong cua MOI hop dong, dung bang so nut Nhan se tra
      const ds = hopDong('WHERE m.pid = ?', c.player.id), hang = m => choCua(m) > 0 ? 0 : conNo(m) > 0 ? 1 : 2;
      return {
        cho: ds.reduce((s, m) => s + choCua(m), 0),
        bat: k.bat, goi: k.goi.filter(g => g.bat).map(g => ({ id: g.id, ten: g.ten, gia: g.gia, ky: g.ky, phut: g.phut, moiKy: g.moiKy, cuoi: g.cuoi, toiDa: g.toiDa, het: !conSuat(g), dau: dauGoi(g) })), do: doThi(nay),
        hd: ds.toSorted((a, b) => hang(a) - hang(b)).slice(0, 50).map(m => { const h = toiHan(m, nay); return { id: m.id, ten: m.ten, gia: m.gia, ky: m.ky, daKy: m.daKy, daTra: m.daTra, tong: tongTra(m), cho: choCua(m), ke: h < m.ky ? m.at + (h + 1) * m.phut * 60000 : null }; }),
      };
    }),
    // Lich su chi so de ve bieu do, chi doc
    'GET /api/dt/nen': player(0, c => { lim.take(`dtnen:${c.player.id}`, 120, 60000); const so = k => { const v = c.query.get(k); return v === null || v === '' ? NaN : Number(v); }; return nen(so('tu'), so('phut'), so('lech')); }),
    'POST /api/dt/mua': player(1024, c => {
      dung(c);
      const { key } = c.body, pid = c.player.id;
      if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) loi(400, 'Thiếu khóa chống gửi trùng.');
      const cu = q('SELECT goi FROM dt_mua WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.goi !== c.body.goi) loi(409, 'Khóa này đã dùng cho gói khác.'); return { trung: true, ver: c.player.ver, chip: JSON.parse(c.player.w).chip }; }
      const het = dangKhoa(q, pid); if (het) loi(403, `Bạn đã tự khóa đặt cược tới ${new Date(het).toLocaleString('vi-VN')}, chưa mua gói mới được. Gói đang có vẫn chạy và nhận được.`);
      const k = cau(), g = k.bat && k.goi.find(x => x.id === c.body.goi && x.bat); if (!g) loi(400, 'Gói này đang tạm dừng.');
      if (typeof c.body.dau !== 'string' || !c.body.dau) loi(409, 'Trang đang mở là bản cũ. Tải lại trang rồi đăng ký lại.');
      if (c.body.dau !== dauGoi(g)) loi(409, 'Gói này vừa đổi điều kiện. Xem lại rồi hãy đăng ký.');
      if (hopDong('WHERE m.pid = ? AND m.goi = ?', pid, g.id).filter(m => conNo(m) > 0).length >= g.toiDa) loi(400, `Mỗi người giữ tối đa ${g.toiDa} hợp đồng ${g.ten} cùng lúc.`);
      if (!conSuat(g) || tongNo() + tongTra(g) > k.tranNo) loi(400, 'Gói đã hết suất, hãy quay lại sau.');
      const w = mine(c); if (w.chip < g.gia) loi(400, 'Không đủ chip.');
      w.chip -= g.gia; qt.nguon(pid, 'dautu', 'chip', -g.gia);
      q('INSERT INTO dt_mua(pid, key, goi, ten, gia, ky, phut, moiKy, cuoi, at) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(pid, key, g.id, g.ten, g.gia, g.ky, g.phut, g.moiKy, g.cuoi, Date.now());
      return { trung: false, ver: putW(c.player, w), chip: w.chip };
    }),
    'POST /api/dt/nhan': player(1024, c => {
      dung(c);
      const pid = c.player.id, nay = Date.now(), them = [];
      for (const m of hopDong('WHERE m.pid = ?', pid)) for (let i = m.daKy + 1; i <= toiHan(m, nay); i++) them.push([m.id, i, soKy(m, i)]);
      const so = them.reduce((s, x) => s + x[2], 0); if (!so) loi(400, 'Chưa tới hạn trả.');
      const w = mine(c); if (!Number.isSafeInteger(w.chip + so)) loi(400, 'Ví đã quá lớn.');
      // Khoa chinh (hop dong, ky) chan tra hai lan
      for (const [mua, ky, n] of them) q('INSERT INTO dt_tra VALUES(?, ?, ?, ?, ?)').run(mua, ky, pid, n, nay);
      w.chip += so; qt.nguon(pid, 'dautu', 'chip', so);
      return { ver: putW(c.player, w), so, chip: w.chip };
    }),

    'GET /api/admin/dt': admin(() => {
      const k = cau(), nay = Date.now(), ds = hopDong(), duBao = Array(30).fill(0), theo = {};
      let vao = 0, daTra = 0, conPhaiTra = 0, denHan = 0;
      for (const m of ds) {
        const h = toiHan(m, nay), t = theo[m.goi] ||= { goi: m.goi, ten: m.ten, ban: 0, chay: 0, vao: 0, daTra: 0, conNo: 0 };
        t.ban++; t.vao += m.gia; t.daTra += m.daTra; t.conNo += conNo(m); if (conNo(m) > 0) t.chay++;
        vao += m.gia; daTra += m.daTra; conPhaiTra += conNo(m); if (m.boNo) continue; denHan += den(m, h) - m.daTra;
        for (let i = h + 1; i <= m.ky; i++) { const d = Math.floor((m.at + i * m.phut * 60000 - nay) / NGAY); if (d < 30) duBao[Math.max(0, d)] += soKy(m, i); }
      }
      const ten = Object.fromEntries(q('SELECT id, name FROM players').all().map(p => [p.id, p.name]));
      return {
        cau: k, dau: bam(k), do: doThi(nay), canDuyet: Number.isFinite(canDuyet) ? canDuyet : null, sinh: tongSinh(k), goi: chiPhi(k),
        lichSu: q("SELECT at, admin, action, detail FROM audit WHERE action IN ('Đổi gói đầu tư mô phỏng', 'Tạm dừng gói đầu tư', 'Mở bán gói đầu tư', 'Tạm tắt gói đầu tư', 'Thêm số suất cho gói đầu tư') ORDER BY id DESC LIMIT 20").all(),
        baoCao: { hopDong: ds.length, dangChay: ds.filter(m => conNo(m) > 0).length, vao, daTra, conPhaiTra, denHan, phinh: daTra + conPhaiTra - vao, duBao, theoGoi: Object.values(theo) },
        hd: ds.filter(m => conNo(m) > 0).slice(0, 200).map(m => ({ id: m.id, nguoi: ten[m.pid] ?? '#' + m.pid, ten: m.ten, gia: m.gia, ky: m.ky, daKy: m.daKy, daTra: m.daTra, conNo: conNo(m), ke: m.at + Math.min(m.ky, toiHan(m, nay) + 1) * m.phut * 60000 })),
        day: q('SELECT at, so, ai FROM dt_day ORDER BY id DESC LIMIT 30').all(),
      };
    }),
    // Chi tinh, khong luu
    'POST /api/admin/dt/xem': admin(c => {
      const cu = cau(), moi = kiemCau(c.body.cau, loi, cu), sinh = kiemTong(moi), them = themSinh(cu, moi);
      return { goi: chiPhi(moi), sinhCu: tongSinh(cu), sinh, them, canDuyet: them >= canDuyet, nguong: Number.isFinite(canDuyet) ? canDuyet : null, khac: khac(cu, moi) };
    }),
    'POST /api/admin/dt/cau': { ...admin(c => {
      kiemCu(c);
      const cu = cau(), moi = kiemCau(c.body.cau, loi, cu), tong = kiemTong(moi), them = themSinh(cu, moi), ds = khac(cu, moi);
      if (!ds.length) return { cau: cu, them: 0, tong };
      luuCau(moi); audit(c.admin.name, 'Đổi gói đầu tư mô phỏng', `${ds.join('; ')}. Chip còn có thể sinh ra: ${vi(tongSinh(cu))} → ${vi(tong)}`);
      c.dtMoTa = `Đổi gói đầu tư mô phỏng (${ds.join('; ').slice(0, 300)}), chip sinh thêm tối đa`;
      return { cau: moi, them, tong };
    }), dem: (c, r) => r.them, lenh: { so: (c, r) => r.them, nhan: () => 'sk', mota: c => c.dtMoTa } }, // 'sk': chung mot muc voi su kien, ma khuyen mai (phongthu.js)
    'POST /api/admin/dt/goi': admin(c => {
      const k = cau(), g = k.goi.find(x => x.id === c.body.id), { bat } = c.body; if (!g || typeof bat !== 'boolean') loi(400, 'Không có gói này.');
      if (bat) kiemCu(c); // tat thi luon duoc, mo ban thi phai dung ban dang nhin thay
      if (g.bat === bat) return {};
      g.bat = bat; luuCau(k); audit(c.admin.name, bat ? 'Mở bán gói đầu tư' : 'Tạm dừng gói đầu tư', `${g.ten} (${g.id}): bán ${chu(!bat)} → ${chu(bat)}`); return {};
    }),
    'POST /api/admin/dt/day': admin(c => {
      const { so } = c.body; if (!Number.isInteger(so) || !so || Math.abs(so) > 30) loi(400, 'Mức đẩy từ -30 đến 30, khác 0.');
      q('INSERT INTO dt_day(at, so, ai) VALUES(?, ?, ?)').run(Date.now(), so, c.admin.name); audit(c.admin.name, 'Đẩy đồ thị đầu tư', `${so > 0 ? '+' : ''}${so}`);
      return { do: doThi() };
    }),
  };
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="dautu-sanh.js"></script></body>') : f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-dautu.html">Đầu tư mô phỏng</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan, MAC_DINH, dauGoi };
