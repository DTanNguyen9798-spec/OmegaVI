// Marketing MO PHONG (docs/ke-hoach-van-hanh.md muc 4). Chi ban DEV: dev.js THEM, LIVE khong co duong nao.
// Khong noi voi kenh quang cao nao, khong gui gi cho ai, khong dung toi vi hay tai khoan nguoi choi. Moi con so la USD gia lap (xu) va so nguoi nhap tay, hoac so mau.
const KT = require('./baocao-kytinh.js'), { cong, soNgay } = require('./baocao-tinh.js');
const TEP = { '/qt-marketing.html': 'qt-marketing.html', '/qt-marketing.js': 'qt-marketing.js' };
const KENH = { google: 'Google Ads', meta: 'Meta (Facebook, Instagram)', tiktok: 'TikTok', play: 'Trang Google Play', web: 'Trang web, email', nguoi: 'Người sáng tạo nội dung' };
// Danh sach CHO PHEP: nuoc khong co ten o day thi khong chon duoc. Muc 4.3
const NUOC = { CW: 'Curaçao', CA: 'Canada', AU: 'Úc', DE: 'Đức', FR: 'Pháp', GB: 'Anh', MX: 'Mexico' };
const LY_META = 'nằm trong danh sách nước kênh quảng cáo không cho chạy';
const CAM = { VN: ['Việt Nam', 'loại game này không được cấp phép, không bán và không quảng cáo'], US: ['Mỹ', 'rủi ro kiện tụng, đã quyết không chạy'],
  ...Object.fromEntries(Object.entries({ AZ: 'Azerbaijan', BD: 'Bangladesh', KH: 'Campuchia', EG: 'Ai Cập', HK: 'Hong Kong', IN: 'Ấn Độ', ID: 'Indonesia', KR: 'Hàn Quốc', KG: 'Kyrgyzstan', MY: 'Malaysia', MN: 'Mông Cổ', MM: 'Myanmar', PK: 'Pakistan', PH: 'Philippines', SA: 'Ả Rập Xê Út', SG: 'Singapore', TW: 'Đài Loan', TH: 'Thái Lan' }).map(([k, v]) => [k, [v, LY_META]])) };
const CAU = '18+. Chỉ chơi bằng chip ảo. Chip không đổi ra tiền hay quà. Chơi thắng ở đây không nói lên gì về đánh bạc tiền thật.'; // luon kem theo mau
const LOAI_TRU = 'Người dưới 18, người đang tự khóa, người đang khiếu nại hoặc có dấu hiệu mất kiểm soát';
const PHI = 15, MOC = KT.giuChan({ moi: [], nguoi: [] }, '', '', '').moc; // phi kho ung dung, phan tram (muc 3.4); moc quay lai 1, 7, 30 ngay
const TOI_DA = { cd: 50, ngay: 92, sau: 180, moi: 500, tien: 1e7 }; // sau: con ghi tiep duoc tien thu bao nhieu ngay sau khi het chay
// So mau: xau, trung binh, tot. cpi: xu moi nguoi moi; mua x arppu (xu) thu deu trong 90 ngay. Lay tu khoang tham khao muc 4.6
const KB = { xau: { ten: 'Xấu', cpi: 900, ve: [.15, .03, .005], mua: .02, arppu: 500 }, vua: { ten: 'Trung bình', cpi: 500, ve: [.22, .04, .007], mua: .0495, arppu: 1140 }, tot: { ten: 'Tốt', cpi: 200, ve: [.4, .12, .04], mua: .0495, arppu: 1140 } };

// ---- Noi dung: khong nham nguoi duoi 18, nguoi tu khoa; khong hua tien (docs/marketing/thong-diep.md) ----
const CAM_CHU = [
  ['không được nhắm người dưới 18 tuổi', ['trẻ em', 'trẻ con', 'trẻ nhỏ', 'thiếu nhi', 'thiếu niên', 'vị thành niên', 'học sinh', 'học trò', 'tuổi teen', 'dưới 18', 'kids', 'children', 'teen', 'teens', 'teenager', 'teenagers', 'under 18', 'minors']],
  ['không được nhắm người đang tự khóa', ['tự khóa', 'tự khoá', 'đã khóa chơi', 'mở khóa tài khoản', 'self-excluded', 'self excluded', 'self-exclusion']],
  ['không được hứa hay gợi ý kiếm tiền', ['ăn thật', 'chơi là có tiền', 'kiếm tiền', 'kiếm thu nhập', 'rút tiền', 'đổi thưởng', 'làm giàu', 'đổi đời', 'tiền thật', 'real money', 'cash out', 'earn money']],
];
const boDau = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
function loiNoiDung(s) {
  const t = s.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').replace(/\s+/g, ' '), co = c => new RegExp(`(?<![\\p{L}\\d])${c}(?![\\p{L}\\d])`, 'u').test(t);
  // Tim ca khi go khong dau. Khong bo dau chu nguoi viet: "từ khóa" se thanh "tự khóa"
  for (const [ly, ds] of CAM_CHU) for (const c of ds) if (co(c) || co(boDau(c))) return `Nội dung có "${c}": ${ly}.`;
  for (const m of t.matchAll(/(\d{1,3})(?:\s*(?:-|–|đến|den|to)\s*\d{1,3})?\s*(?:tuổi|tuoi|years? old)/g)) if (+m[1] < 18) return `Nội dung có "${m[0]}": không được nhắm người dưới 18 tuổi.`;
  return '';
}

// ---- Phep tinh. dong: [{ day, chi, moi, ve: [d1, d7, d30] (null: chua nhap), thu, ns }] xep theo ngay ----
// Moi nguoi moi thanh mot ma gia de dung dung ham giu chan cua bao cao. Tung moc chi lay ngay da nhap so cho moc do: chua nhap khong bi tinh la 0
function giu(dong, homNay) {
  return MOC.map((m, i) => {
    const moi = [], nguoi = []; let pid = 0;
    for (const d of dong) if (d.ve[i] !== null) for (let k = 0; k < d.moi; k++) { moi.push({ day: d.day, pid: ++pid }); if (k < d.ve[i]) nguoi.push({ day: cong(d.day, m), pid }); }
    return { ...KT.giuChan({ moi, nguoi }, '0', '9', homNay).chung[i], thieu: dong.filter(d => d.moi && d.ve[i] === null && cong(d.day, m) < homNay).length };
  });
}
// Hoan von: ngay thu may ke tu ngay chay dau thi tien thu sau phi du bu chi phi va giu du toi nay. Chua du: uoc theo tien thu 7 ngay cuoi, coi nhu ngung chi
function hoanVon(dong, tu) {
  let con = 0, dat = null, chi = 0;
  for (const d of dong) { chi += d.chi; con += d.thu * (100 - PHI) - d.chi * 100; if (con < 0) dat = null; else dat ??= d.day; }
  if (!chi) return { tt: 'chua' };
  if (dat) return { tt: 'xong', ngay: soNgay(tu, dat) };
  const cuoi = dong.at(-1).day, n = Math.min(7, soNgay(tu, cuoi)), thu = dong.reduce((s, d) => s + (d.day > cong(cuoi, -n) ? d.thu : 0), 0);
  return thu ? { tt: 'uoc', ngay: soNgay(tu, cuoi) + Math.ceil(-con * n / (thu * (100 - PHI))) } : { tt: 'khong' };
}
function tinh(dong, homNay) {
  const t = k => dong.reduce((s, d) => s + d[k], 0), chi = t('chi'), moi = t('moi'), thu = t('thu');
  return { chi, moi, thu, giaMoi: moi ? chi / moi : null, hoi: chi ? thu * (100 - PHI) / 100 / chi : null, giu: giu(dong, homNay) };
}
const usd = x => `${(x / 100).toLocaleString('vi-VN', { maximumFractionDigits: 2 })} USD giả lập`, ngayVn = d => d.split('-').reverse().join('/');
function canhBao(dong, tu, homNay) {
  const ra = [], vuot = dong.filter(d => d.chi > d.ns), cuoi = dong.at(-1);
  if (vuot.length) { const v = vuot.at(-1); ra.push({ nang: true, nd: `Vượt ngân sách ${vuot.length} ngày, tổng vượt ${usd(vuot.reduce((s, d) => s + d.chi - d.ns, 0))}. Gần nhất ${ngayVn(v.day)}: chi ${usd(v.chi)}, ngân sách ${usd(v.ns)}.` }); }
  if (cuoi?.day === homNay && cuoi.chi <= cuoi.ns && cuoi.chi >= cuoi.ns * .8 && cuoi.chi) ra.push({ nang: false, nd: `Hôm nay đã chi ${usd(cuoi.chi)}, sắp chạm ngân sách ngày ${usd(cuoi.ns)}.` });
  if (soNgay(tu, homNay) > 30) { // luat dung, muc 4.7
    const { hoi } = tinh(dong, homNay), h = hoanVon(dong, tu);
    if (hoi !== null && hoi < .1) ra.push({ nang: true, nd: 'Sau 30 ngày chưa thu lại 10% chi phí: không tăng tiền.' });
    if (h.tt === 'khong' || h.tt === 'uoc' && h.ngay > 180) ra.push({ nang: true, nd: 'Đường tính tới 180 ngày không hoàn vốn: không tăng tiền.' });
  }
  return ra;
}
// Co dinh theo ngay va kich ban: bam lai ra dung so cu
function soMau(cd, kb, homNay) {
  const k = KB[kb], ra = [], doan = [], duVe = MOC.map(() => 0); let du = 0; // du, duVe: phan le don sang ngay sau, khong thi lam tron mat het nhom quay lai 30 ngay
  for (let day = cd.tu; day <= homNay && day <= cong(cd.den, TOI_DA.sau); day = cong(day, 1)) {
    const r = (Math.imul(Date.parse(day) / 864e5 + 7, 2654435761) >>> 0) / 4294967296, chay = day <= cd.den;
    const chi = chay ? Math.min(TOI_DA.tien, Math.round(cd.nsNgay * (.7 + r * .4))) : 0, moi = Math.min(TOI_DA.moi, Math.floor(chi / k.cpi));
    doan.push(moi); du += doan.slice(-90).reduce((s, n) => s + n, 0) * k.mua * k.arppu / 90;
    const thu = Math.floor(du); du -= thu;
    const ve = MOC.map((m, i) => { if (cong(day, m) >= homNay) return null; const n = Math.floor(duVe[i] += moi * k.ve[i]); duVe[i] -= n; return n; });
    ra.push({ day, chi, moi, ve, thu });
  }
  return ra;
}

function gan({ store, Err, admin, reason }) {
  const { db, q, audit } = store, bad = m => { throw new Err(400, m); }, laChu = c => c.admin.vai === 'chu', hom = () => new Date().toLocaleDateString('sv');
  db.exec(`CREATE TABLE IF NOT EXISTS mk_cd(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, kenh TEXT NOT NULL, nuoc TEXT NOT NULL, tuoi INTEGER NOT NULL CHECK(tuoi >= 18), nsNgay INTEGER NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, mau TEXT NOT NULL, bat INTEGER NOT NULL DEFAULT 0, batLuc INTEGER);
    CREATE TABLE IF NOT EXISTS mk_ngay(cd INTEGER NOT NULL, day TEXT NOT NULL, chi INTEGER NOT NULL, moi INTEGER NOT NULL, ve TEXT NOT NULL, thu INTEGER NOT NULL, ns INTEGER NOT NULL, nguon TEXT NOT NULL, PRIMARY KEY(cd, day)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS mk_nuoc(ma TEXT PRIMARY KEY, luat INTEGER NOT NULL, moBan INTEGER NOT NULL, kenh TEXT NOT NULL, ly TEXT NOT NULL, ai TEXT NOT NULL, at INTEGER NOT NULL)`);
  const so = (v, min, max, ten) => Number.isSafeInteger(v) && v >= min && v <= max ? v : bad(`${ten} không hợp lệ (từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}).`);
  const tien = (v, min, ten) => Number.isSafeInteger(v) && v >= min && v <= TOI_DA.tien ? v : bad(`${ten} từ ${usd(min)} đến ${usd(TOI_DA.tien)}.`);
  const ngay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v ? v : bad('Ngày không hợp lệ.');
  const chu = (v, min, max, ten) => { const s = typeof v === 'string' ? v.normalize('NFC').trim() : ''; return s.length >= min && s.length <= max ? s : bad(`${ten} từ ${min} đến ${max} ký tự.`); };
  const lay = id => (Number.isSafeInteger(id) && q('SELECT * FROM mk_cd WHERE id = ?').get(id)) || bad('Không có chiến dịch này.');
  const dongCua = id => q('SELECT day, chi, moi, ve, thu, ns, nguon FROM mk_ngay WHERE cd = ? ORDER BY day').all(id).map(x => ({ ...x, ve: JSON.parse(x.ve) }));
  const duyet = ma => { const x = q('SELECT * FROM mk_nuoc WHERE ma = ?').get(ma); return x ? { ...x, luat: !!x.luat, moBan: !!x.moBan, kenh: JSON.parse(x.kenh) } : { ma, luat: false, moBan: false, kenh: [], ly: '', ai: '', at: null }; };
  // Muc 4.1: thieu mot trong ba dieu thi khong chay. '' la duoc
  function chanNuoc(ma, kenh) {
    if (Object.hasOwn(CAM, ma)) return `Không chạy ở ${CAM[ma][0]}: ${CAM[ma][1]}.`;
    const d = duyet(ma), thieu = [!d.luat && 'luật sư chưa duyệt', !d.moBan && 'chưa mở bán', !d.kenh.includes(kenh) && `kênh ${KENH[kenh]} chưa được phép`].filter(Boolean);
    return thieu.length ? `${NUOC[ma]} chưa được duyệt: ${thieu.join(', ')}.` : '';
  }
  const chanBat = x => chanNuoc(x.nuoc, x.kenh) || loiNoiDung(`${x.ten}\n${x.mau}`) || (x.den < hom() ? 'Chiến dịch đã hết ngày chạy.' : '');
  const viec = (vai, fn) => ({ ...admin(fn), vai }), XEM = ['quanly', 'ketoan'], SUA = ['quanly']; // Chu luon lam duoc (phongthu.js)
  const ghiNgay = (cd, d, nguon) => q('INSERT INTO mk_ngay VALUES(?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET chi = excluded.chi, moi = excluded.moi, ve = excluded.ve, thu = excluded.thu, nguon = excluded.nguon') // ns giu muc luc ghi dau: doi ngan sach sau khong che duoc ngay da vuot
    .run(cd.id, d.day, d.chi, d.moi, JSON.stringify(d.ve), d.thu, cd.nsNgay, nguon);

  const routes = {
    'GET /api/admin/mk': viec(XEM, c => {
      const homNay = hom(), tat = [], cd = q('SELECT * FROM mk_cd ORDER BY id DESC').all().map(x => {
        const dong = dongCua(x.id); tat.push({ x, dong });
        return { ...x, bat: !!x.bat, tt: !x.batLuc ? 'Nháp' : !x.bat ? 'Đang dừng' : homNay < x.tu ? 'Chờ tới ngày' : homNay > x.den ? 'Hết ngày chạy' : 'Đang chạy', chan: chanBat(x), ...tinh(dong, homNay), hoanVon: hoanVon(dong, x.tu), canh: canhBao(dong, x.tu, homNay), dong: dong.slice(-31).reverse() };
      });
      const nhom = (k, ten) => Object.entries(Object.groupBy(tat, o => o.x[k])).map(([ma, l]) => ({ ten: ten(ma), so: l.length, ...tinh(l.flatMap(o => o.dong), homNay) }));
      return { homNay, sua: laChu(c) || SUA.includes(c.admin.vai), chu: laChu(c), phi: PHI, cau: CAU, loaiTru: LOAI_TRU, kenh: KENH, kb: Object.fromEntries(Object.entries(KB).map(([k, v]) => [k, v.ten])), cam: Object.entries(CAM).map(([ma, [ten, ly]]) => ({ ma, ten, ly })),
        nuoc: Object.entries(NUOC).map(([ma, ten]) => ({ ...duyet(ma), ten })), cd, tong: tinh(tat.flatMap(o => o.dong), homNay), theoKenh: nhom('kenh', k => KENH[k]), theoNuoc: nhom('nuoc', k => NUOC[k]) };
    }),
    'POST /api/admin/mk/cd': viec(SUA, c => {
      const b = c.body, cu = b.id == null ? null : lay(b.id);
      if (typeof b.kenh !== 'string' || !Object.hasOwn(KENH, b.kenh)) bad('Chọn kênh.');
      if (typeof b.nuoc === 'string' && Object.hasOwn(CAM, b.nuoc)) bad(chanNuoc(b.nuoc, b.kenh));
      if (typeof b.nuoc !== 'string' || !Object.hasOwn(NUOC, b.nuoc)) bad('Nước này không có trong danh sách cho phép.');
      if (!Number.isSafeInteger(b.tuoi) || b.tuoi < 18 || b.tuoi > 99) bad('Chỉ được nhắm từ 18 tuổi trở lên.');
      const x = { ten: chu(b.ten, 3, 60, 'Tên chiến dịch'), kenh: b.kenh, nuoc: b.nuoc, tuoi: b.tuoi, nsNgay: tien(b.nsNgay, 0, 'Ngân sách ngày'), tu: ngay(b.tu), den: ngay(b.den), mau: chu(b.mau, 10, 500, 'Mẫu quảng cáo') };
      const nd = loiNoiDung(`${x.ten}\n${x.mau}`); if (nd) bad(nd);
      if (x.tu > x.den || soNgay(x.tu, x.den) > TOI_DA.ngay) bad(`Ngày kết thúc phải sau ngày bắt đầu, tối đa ${TOI_DA.ngay} ngày.`);
      if (cu?.batLuc && (x.kenh !== cu.kenh || x.nuoc !== cu.nuoc || x.tu !== cu.tu)) bad('Chiến dịch đã từng chạy: không đổi kênh, nước, ngày bắt đầu. Tạo chiến dịch mới.');
      if (cu && dongCua(cu.id).some(d => d.day > x.den && (d.chi || d.moi))) bad('Đã có số sau ngày kết thúc này.');
      if (!cu && q('SELECT COUNT(*) n FROM mk_cd').get().n >= TOI_DA.cd) bad(`Tối đa ${TOI_DA.cd} chiến dịch.`);
      const v = [x.ten, x.kenh, x.nuoc, x.tuoi, x.nsNgay, x.tu, x.den, x.mau];
      const id = cu ? (q('UPDATE mk_cd SET ten = ?, kenh = ?, nuoc = ?, tuoi = ?, nsNgay = ?, tu = ?, den = ?, mau = ? WHERE id = ?').run(...v, cu.id), cu.id) : Number(q('INSERT INTO mk_cd(ten, kenh, nuoc, tuoi, nsNgay, tu, den, mau) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(...v).lastInsertRowid);
      audit(c.admin.name, cu ? 'Sửa chiến dịch mô phỏng' : 'Tạo chiến dịch mô phỏng', `#${id} ${JSON.stringify(x)}`); return { id };
    }),
    'POST /api/admin/mk/bat': viec(SUA, c => {
      const x = lay(c.body.id); if (typeof c.body.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
      if (c.body.bat) { const l = chanBat(x); if (l) bad(l); }
      q('UPDATE mk_cd SET bat = ?, batLuc = COALESCE(batLuc, ?) WHERE id = ?').run(+c.body.bat, c.body.bat ? Date.now() : null, x.id);
      audit(c.admin.name, c.body.bat ? 'Bật chiến dịch mô phỏng' : 'Dừng chiến dịch mô phỏng', `#${x.id} ${x.ten}`); return {};
    }),
    'POST /api/admin/mk/xoa': viec(SUA, c => {
      const x = lay(c.body.id); if (x.batLuc) bad('Chỉ xóa được bản nháp chưa từng bật.');
      q('DELETE FROM mk_cd WHERE id = ?').run(x.id); audit(c.admin.name, 'Xóa chiến dịch mô phỏng', `#${x.id} ${x.ten}`); return {};
    }),
    'POST /api/admin/mk/ngay': viec(SUA, c => {
      const b = c.body, x = lay(b.id), homNay = hom(), day = ngay(b.day); if (!x.batLuc) bad('Chiến dịch chưa từng bật nên chưa có số.');
      if (day < x.tu || day > homNay || day > cong(x.den, TOI_DA.sau)) bad('Ngày phải từ ngày bắt đầu chạy đến hôm nay.');
      const chi = tien(b.chi, 0, 'Chi phí'), moi = so(b.moi, 0, TOI_DA.moi, 'Số người mới'), thu = tien(b.thu, 0, 'Tiền thu');
      if (day > x.den && (chi || moi)) bad('Sau ngày kết thúc chỉ ghi được tiền thu.');
      if (!Array.isArray(b.ve) || b.ve.length !== MOC.length) bad('Dữ liệu không hợp lệ');
      const ve = b.ve.map((v, i) => v === null ? null : cong(day, MOC[i]) < homNay ? so(v, 0, moi, `Số người quay lại sau ${MOC[i]} ngày`) : bad(`Chưa qua ${MOC[i]} ngày kể từ ${ngayVn(day)}: để trống ô quay lại này.`));
      ghiNgay(x, { day, chi, moi, ve, thu }, 'tay'); audit(c.admin.name, 'Nhập số marketing mô phỏng', `#${x.id} ${day}: chi ${usd(chi)}, ${moi} người mới, quay lại ${ve.map(v => v ?? '-').join('/')}, thu ${usd(thu)}`); return {};
    }),
    'POST /api/admin/mk/mau': viec(SUA, c => {
      const x = lay(c.body.id), kb = c.body.kb; if (!x.batLuc) bad('Chiến dịch chưa từng bật nên chưa có số.');
      if (typeof kb !== 'string' || !Object.hasOwn(KB, kb)) bad('Chọn kịch bản.');
      const tay = new Set(dongCua(x.id).filter(d => d.nguon === 'tay').map(d => d.day)), ds = soMau(x, kb, hom()).filter(d => !tay.has(d.day)); // so nhap tay khong bi de
      if (!ds.length) bad('Chưa tới ngày chạy, hoặc mọi ngày đã nhập tay.');
      ds.forEach(d => ghiNgay(x, d, 'mau')); audit(c.admin.name, 'Điền số mẫu marketing mô phỏng', `#${x.id} kịch bản ${KB[kb].ten}, ${ds.length} ngày`); return { n: ds.length };
    }),
    // Duyet nuoc MO PHONG: chi Chu. Quan ly chi bo duyet duoc (dung khan cap). Bo mot dieu thi chien dich dang bat o nuoc do dung ngay
    'POST /api/admin/mk/nuoc': viec(SUA, c => {
      const { ma, luat, moBan, kenh } = c.body, ly = reason(c);
      if (typeof ma === 'string' && Object.hasOwn(CAM, ma)) bad(chanNuoc(ma));
      if (typeof ma !== 'string' || !Object.hasOwn(NUOC, ma)) bad('Nước này không có trong danh sách cho phép.');
      if (typeof luat !== 'boolean' || typeof moBan !== 'boolean' || !Array.isArray(kenh) || kenh.some(k => typeof k !== 'string' || !Object.hasOwn(KENH, k))) bad('Dữ liệu không hợp lệ');
      const cu = duyet(ma); if (!laChu(c) && (luat && !cu.luat || moBan && !cu.moBan || kenh.some(k => !cu.kenh.includes(k)))) throw new Err(403, 'Chỉ Chủ được duyệt nước. Quản lý chỉ bỏ duyệt được.');
      q('INSERT INTO mk_nuoc VALUES(?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET luat = excluded.luat, moBan = excluded.moBan, kenh = excluded.kenh, ly = excluded.ly, ai = excluded.ai, at = excluded.at').run(ma, +luat, +moBan, JSON.stringify([...new Set(kenh)]), ly, c.admin.name, Date.now());
      const dung = q('SELECT id, kenh FROM mk_cd WHERE nuoc = ? AND bat = 1').all(ma).filter(x => chanNuoc(ma, x.kenh)); dung.forEach(x => q('UPDATE mk_cd SET bat = 0 WHERE id = ?').run(x.id));
      audit(c.admin.name, 'Duyệt nước marketing (mô phỏng)', `${NUOC[ma]}: luật sư ${luat ? 'có' : 'không'}, mở bán ${moBan ? 'có' : 'không'}, kênh ${kenh.map(k => KENH[k]).join(', ') || 'không'}. Lý do: ${ly}${dung.length ? `. Đã dừng chiến dịch ${dung.map(x => '#' + x.id).join(', ')}` : ''}`);
      return { dung: dung.map(x => x.id) };
    }),
  };
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-marketing.html" data-vai="quanly ketoan">Marketing (mô phỏng)</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan, loiNoiDung, giu, hoanVon, canhBao, tinh, soMau, KB, CAM, NUOC, KENH };
