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
const CAU_CHUAN = [CAU, '18+. Virtual chips only. Chips cannot be cashed out or swapped for prizes. Winning here says nothing about real-money gambling.']; // da duyet, khong loc
const LOAI_TRU = 'Người dưới 18, người đang tự khóa, người đang khiếu nại hoặc có dấu hiệu mất kiểm soát';
const PHI = 15, MOC = KT.giuChan({ moi: [], nguoi: [] }, '', '', '').moc; // phi kho ung dung, phan tram (muc 3.4); moc quay lai 1, 7, 30 ngay
const TOI_DA = { cd: 50, ngay: 92, sau: 180, moi: 500, tien: 1e7 }; // sau: con ghi tiep duoc tien thu bao nhieu ngay sau khi het chay
// So mau: xau, trung binh, tot. cpi: xu moi nguoi moi; mua x arppu (xu) thu deu trong 90 ngay. Lay tu khoang tham khao muc 4.6
const KB = { xau: { ten: 'Xấu', cpi: 900, ve: [.15, .03, .005], mua: .02, arppu: 500 }, vua: { ten: 'Trung bình', cpi: 500, ve: [.22, .04, .007], mua: .0495, arppu: 1140 }, tot: { ten: 'Tốt', cpi: 200, ve: [.4, .12, .04], mua: .0495, arppu: 1140 } };

// ---- Noi dung: khong nham nguoi duoi 18, nguoi tu khoa; khong hua tien (docs/marketing/thong-diep.md) ----
// Bo loc chi bat cau thuong gap, khong thay nguoi duyet mau. Mau la regex: ' ' khop ca dau noi (kiếm-tiền) va viet lien, {n} la chen toi da n chu
const DUOI18 = 'không được nhắm người dưới 18 tuổi', CAM_CHU = [
  [DUOI18, ['trẻ em', 'trẻ con', 'trẻ nhỏ', 'trẻ thơ', 'cho bé', 'em bé', 'các bé', 'bé yêu', 'bé trai', 'bé gái', 'nhi đồng', 'thiếu nhi', 'thiếu niên', 'vị thành niên', 'học sinh', 'học trò', 'tuổi teen', 'dưới 18', 'chưa (?:đủ|đến|tới|tròn) 18', 'kids?', 'child', 'children', 'teens?', 'teenagers?', 'under 18', 'minors']],
  ['không được nhắm người đang tự khóa', ['tự kh(?:óa|oá)', 'đã khóa chơi', 'mở khóa tài khoản', 'self excluded', 'self exclusion']],
  ['không được hứa hay gợi ý kiếm tiền', ['ăn thật', 'chơi là có tiền', '(?:kiếm|rút|đổi){3} tiền(?! l[eê]n)', '(?:rút|đổi){2} (?:ra|lấy|thành|sang) (?:quà|vàng|thẻ cào|usdt?)', 'kiếm thu nhập', 'đổi thưởng', 'làm giàu', 'đổi đời', 'tiền thật', 'tiền mặt', 'real money', 'cash(?:ed)? out', 'earn money']],
];
const boDau = s => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd'), TRON = c => `(?<![\\p{L}\\d])(?:${c})(?![\\p{L}\\d])`;
const NOI = '(?:[^\\p{L}\\d.,;:!?]|[.,;:!?](?=\\S))+', KHONG = '(?:không|khong|chẳng|chang|chưa|chua|hết|het|mất|mat|miễn|mien)(?![\\p{L}\\d])'; // chu chen giua khong duoc la tu phu dinh: "đổi bàn không mất tiền"
const doiMau = c => c.replace(/ /g, () => NOI.slice(0, -1) + '*').replace(/\{(\d)\}/g, (_, n) => `(?:${NOI}(?!${KHONG})[\\p{L}\\d]+){0,${n}}`);
// Tim ca khi go khong dau. Khong bo dau chu nguoi viet: "từ khóa" se thanh "tự khóa"
const LOC = CAM_CHU.map(([ly, ds]) => [ly, new RegExp(TRON([...new Set(ds.flatMap(c => [c, boDau(c)]))].map(doiMau).join('|')), 'gu')]);
// Tuoi duoi 18 viet bang chu so hay bang chu. So chu: khong lay duoi cua so lon hon ("hai mươi sáu tuổi")
const SO = 'một|hai|ba|bốn|năm|sáu|bảy|bẩy|tám|chín', LE = 'một|hai|ba|bốn|lăm|nhăm|sáu|bảy|bẩy', EN = 'one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen';
const tuoiChu = [`(?<!(?:${SO}|mươi|mười) )(?:mười(?: (?:${LE}))?|${SO}) tuổi`].flatMap(c => [c, boDau(c)]).concat(`(?:${EN})[ -]years?[ -]old`);
const LOC_TUOI = new RegExp(TRON(tuoiChu.join('|')), 'gu');
const LOC_SO = [/(?<![\d.,])(\d{1,3})(?:\s*(?:-|–|đến|den|to)\s*\d{1,3})?[\s-]*(?:tuổi|tuoi|years?[ -]old|trở lên|tro len|and (?:up|over))/gu,
  /(?<![\d.,])(\d{1,2}) ?\+(?!\s*(?:\d|(?:trò|tro|games?|ván|bàn|phòng|kiểu|chủ đề|ngôn ngữ|người chơi)(?![\p{L}\d])))/gu]; // "12+" la tuoi, "10+ trò" thi khong
// Cau phu dinh duoc phep: "không dành cho người dưới 18", "chip không rút tiền được". Giua tu phu dinh va chu cam chi duoc co chu noi trong danh sach, nen "không khó kiếm tiền" van bi chan. Cau hoi thi khong tinh la phu dinh
const CHU_NOI = 'được|thể|có|phải(?: để)?|dành|cho|nhắm|tới|đến|nhận|mời|phục vụ|hỗ trợ|các|bạn|người|đang|chơi|đánh bạc|bằng|dùng|cần|cược|nạp|mất|liên quan|giá trị|quy|hay|hoặc|trẻ em|học sinh|dưới 18|tuổi|rút|đổi|tiền|thưởng|for|to|the|any|be|people|players|or';
const PHU_DINH = new RegExp(`(?<![\\p{L}\\d])(?<!(?:sao|thể|không|khong|chẳng|why) )(?:không|khong|cấm|cam|no|not|never|cannot)(?: (?:${CHU_NOI}|${boDau(CHU_NOI)}))* $`, 'u');
const phuDinh = (t, m) => PHU_DINH.test(t.slice(0, m.index)) && !/^[^.!\n?]*\?/.test(t.slice(m.index + m[0].length));
function loiNoiDung(s) {
  for (const c of CAU_CHUAN) s = s.replaceAll(c, '\n');
  const t = s.normalize('NFKC').toLowerCase().replace(/\p{Cf}/gu, '').normalize('NFC').replace(/[^\S\n]+/g, ' ')
    .replace(/(?<![\p{L}\d])\p{L}(?:[^\p{L}\d]\p{L}){2,}(?![\p{L}\d])/gu, x => x.replace(/[^\p{L}]/gu, '')); // "k.i.ế.m" thanh "kiếm"
  const bao = (m, ly) => `Nội dung có "${m[0].trim()}": ${ly}.`;
  for (const [ly, re] of LOC) for (const m of t.matchAll(re)) if (!phuDinh(t, m)) return bao(m, ly);
  for (const re of LOC_SO) for (const m of t.matchAll(re)) if (+m[1] < 18 && !phuDinh(t, m)) return bao(m, DUOI18);
  for (const m of t.matchAll(LOC_TUOI)) if (!phuDinh(t, m)) return bao(m, DUOI18);
  return '';
}

// ---- Phep tinh. dong: [{ day, chi, moi, ve: [d1, d7, d30] (null: chua nhap), thu, ns }] xep theo ngay ----
// Cong thang theo ngay, ra dung nhu ham giu chan cua bao cao. Tung moc chi lay ngay da qua moc va da nhap so cho moc do: chua nhap khong bi tinh la 0
function giu(dong, homNay) {
  return MOC.map((m, i) => {
    const han = cong(homNay, -m); let nguoi = 0, ve = null, thieu = 0;
    for (const d of dong) if (d.moi && d.day < han) if (d.ve[i] === null) thieu++; else { nguoi += d.moi; ve += d.ve[i]; }
    return { nguoi, ve, thieu };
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
// Co dinh theo ngay, kich ban va ngan sach cua ngay do: bam lai ra dung so cu
function soMau(cd, kb, homNay, muc = () => cd.nsNgay) {
  const k = KB[kb], ra = [], doan = [], duVe = MOC.map(() => 0); let du = 0; // du, duVe: phan le don sang ngay sau, khong thi lam tron mat het nhom quay lai 30 ngay
  for (let day = cd.tu; day <= homNay && day <= cong(cd.den, TOI_DA.sau); day = cong(day, 1)) {
    const r = (Math.imul(Date.parse(day) / 864e5 + 7, 2654435761) >>> 0) / 4294967296, chay = day <= cd.den, ns = muc(day);
    const chi = chay ? Math.min(TOI_DA.tien, Math.round(ns * (.7 + r * .4))) : 0, moi = Math.min(TOI_DA.moi, Math.floor(chi / k.cpi));
    doan.push(moi); du += doan.slice(-90).reduce((s, n) => s + n, 0) * k.mua * k.arppu / 90;
    const thu = Math.floor(du); du -= thu;
    const ve = MOC.map((m, i) => { if (cong(day, m) >= homNay) return null; const n = Math.floor(duVe[i] += moi * k.ve[i]); duVe[i] -= n; return n; });
    ra.push({ day, chi, moi, ve, thu, ns });
  }
  return ra;
}

function gan({ store, Err, admin, reason }) {
  const { db, q, tx, audit } = store, bad = m => { throw new Err(400, m); }, laChu = c => c.admin.vai === 'chu', hom = () => new Date().toLocaleDateString('sv');
  const datNs = (id, day, ns) => q('INSERT INTO mk_ns VALUES(?, ?, ?) ON CONFLICT DO UPDATE SET ns = excluded.ns').run(id, day, ns), tuNay = tu => tu > hom() ? tu : hom();
  const mucNs = x => { const l = q('SELECT day, ns FROM mk_ns WHERE cd = ? ORDER BY day').all(x.id); return day => (l.findLast(o => o.day <= day) ?? l[0])?.ns ?? x.nsNgay; }; // muc cua dung ngay do
  db.exec(`CREATE TABLE IF NOT EXISTS mk_cd(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, kenh TEXT NOT NULL, nuoc TEXT NOT NULL, tuoi INTEGER NOT NULL CHECK(tuoi >= 18), nsNgay INTEGER NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, mau TEXT NOT NULL, bat INTEGER NOT NULL DEFAULT 0, batLuc INTEGER);
    CREATE TABLE IF NOT EXISTS mk_ngay(cd INTEGER NOT NULL, day TEXT NOT NULL, chi INTEGER NOT NULL, moi INTEGER NOT NULL, ve TEXT NOT NULL, thu INTEGER NOT NULL, ns INTEGER NOT NULL, nguon TEXT NOT NULL, PRIMARY KEY(cd, day)) WITHOUT ROWID;
    CREATE TABLE IF NOT EXISTS mk_nuoc(ma TEXT PRIMARY KEY, luat INTEGER NOT NULL, moBan INTEGER NOT NULL, kenh TEXT NOT NULL, ly TEXT NOT NULL, ai TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS mk_ns(cd INTEGER NOT NULL, day TEXT NOT NULL, ns INTEGER NOT NULL, PRIMARY KEY(cd, day)) WITHOUT ROWID`); // mk_ns: ngan sach moi ngay, tinh tu ngay day tro di
  tx(nangCap);
  function nangCap() {
    // Nguoi bo duyet tach khoi nguoi duyet. Dong cu chi co mot ten: khong con dieu nao duoc duyet, hoac ten do khong phai Chu, thi do la nguoi bo duyet
    if (!q("SELECT 1 FROM pragma_table_info('mk_nuoc') WHERE name = 'boAi'").get()) {
      db.exec("ALTER TABLE mk_nuoc ADD COLUMN boLy TEXT NOT NULL DEFAULT ''; ALTER TABLE mk_nuoc ADD COLUMN boAi TEXT NOT NULL DEFAULT ''; ALTER TABLE mk_nuoc ADD COLUMN boAt INTEGER");
      db.exec("UPDATE mk_nuoc SET boLy = ly, boAi = ai, boAt = at, ly = '', ai = '', at = 0 WHERE luat = 0 AND moBan = 0 AND kenh = '[]' OR ai IN (SELECT name FROM admins WHERE vai <> 'chu')");
    }
    // Chua co lich su ngan sach: dung lai tu muc da ghi o tung ngay; truoc ngay ghi dau dung muc dau. Muc dang dat khac muc cuoi thi tinh tu hom nay
    for (const x of q('SELECT id, tu, nsNgay FROM mk_cd').all()) {
      let cuoi = q('SELECT ns FROM mk_ns WHERE cd = ? ORDER BY day DESC LIMIT 1').get(x.id)?.ns;
      if (cuoi === undefined) {
        for (const d of q('SELECT day, ns FROM mk_ngay WHERE cd = ? ORDER BY day').all(x.id)) if (d.ns !== cuoi) { datNs(x.id, cuoi === undefined ? x.tu : d.day, d.ns); cuoi = d.ns; }
        if (cuoi === undefined) { datNs(x.id, x.tu, x.nsNgay); continue; }
      }
      if (cuoi !== x.nsNgay) datNs(x.id, tuNay(x.tu), x.nsNgay);
    }
  }
  const so = (v, min, max, ten) => Number.isSafeInteger(v) && v >= min && v <= max ? v : bad(`${ten} không hợp lệ (từ ${min.toLocaleString('vi-VN')} đến ${max.toLocaleString('vi-VN')}).`);
  const tien = (v, min, ten) => Number.isSafeInteger(v) && v >= min && v <= TOI_DA.tien ? v : bad(`${ten} từ ${usd(min)} đến ${usd(TOI_DA.tien)}.`);
  const ngay = v => typeof v === 'string' && /^20\d\d-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v ? v : bad('Ngày không hợp lệ.');
  const chu = (v, min, max, ten) => { const s = typeof v === 'string' ? v.normalize('NFC').trim() : ''; return s.length >= min && s.length <= max ? s : bad(`${ten} từ ${min} đến ${max} ký tự.`); };
  const lay = id => (Number.isSafeInteger(id) && q('SELECT * FROM mk_cd WHERE id = ?').get(id)) || bad('Không có chiến dịch này.');
  const dongCua = id => q('SELECT day, chi, moi, ve, thu, ns, nguon FROM mk_ngay WHERE cd = ? ORDER BY day').all(id).map(x => ({ ...x, ve: JSON.parse(x.ve) }));
  const dauNuoc = x => JSON.stringify([x.luat, x.moBan, x.kenh]); // dau cua dieu trang dang hien
  const duyet = ma => { const x = q('SELECT * FROM mk_nuoc WHERE ma = ?').get(ma); return x ? { ...x, at: x.at || null, luat: !!x.luat, moBan: !!x.moBan, kenh: JSON.parse(x.kenh) } : { ma, luat: false, moBan: false, kenh: [], ly: '', ai: '', at: null, boLy: '', boAi: '', boAt: null }; };
  // Muc 4.1: thieu mot trong ba dieu thi khong chay. '' la duoc
  function chanNuoc(ma, kenh) {
    if (Object.hasOwn(CAM, ma)) return `Không chạy ở ${CAM[ma][0]}: ${CAM[ma][1]}.`;
    const d = duyet(ma), thieu = [!d.luat && 'luật sư chưa duyệt', !d.moBan && 'chưa mở bán', !d.kenh.includes(kenh) && `kênh ${KENH[kenh]} chưa được phép`].filter(Boolean);
    return thieu.length ? `${NUOC[ma]} chưa được duyệt: ${thieu.join(', ')}.` : '';
  }
  const chanBat = x => chanNuoc(x.nuoc, x.kenh) || loiNoiDung(`${x.ten}\n${x.mau}`) || (x.den < hom() ? 'Chiến dịch đã hết ngày chạy.' : '');
  const viec = (vai, fn) => ({ ...admin(fn), vai }), XEM = ['quanly', 'ketoan'], SUA = ['quanly']; // Chu luon lam duoc (phongthu.js)
  // So nhap tay giu ns luc ghi dau: doi ngan sach sau khong che duoc ngay da vuot. So mau de len so mau thi chi va ns cung di theo muc cua ngay do
  const ghiNgay = (cd, d, nguon) => q(`INSERT INTO mk_ngay VALUES(?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO UPDATE SET chi = excluded.chi, moi = excluded.moi, ve = excluded.ve, thu = excluded.thu,
    ns = CASE WHEN mk_ngay.nguon = 'mau' AND excluded.nguon = 'mau' THEN excluded.ns ELSE mk_ngay.ns END, nguon = excluded.nguon`).run(cd.id, d.day, d.chi, d.moi, JSON.stringify(d.ve), d.thu, d.ns, nguon);

  const routes = {
    'GET /api/admin/mk': viec(XEM, c => {
      const homNay = hom(), tat = [], cd = q('SELECT * FROM mk_cd ORDER BY id DESC').all().map(x => {
        const dong = dongCua(x.id); tat.push({ x, dong });
        return { ...x, bat: !!x.bat, tt: !x.batLuc ? 'Nháp' : !x.bat ? 'Đang dừng' : homNay < x.tu ? 'Chờ tới ngày' : homNay > x.den ? 'Hết ngày chạy' : 'Đang chạy', chan: chanBat(x), ...tinh(dong, homNay), hoanVon: hoanVon(dong, x.tu), canh: canhBao(dong, x.tu, homNay), dong: dong.slice(-31).reverse() };
      });
      const nhom = (k, ten) => Object.entries(Object.groupBy(tat, o => o.x[k])).map(([ma, l]) => ({ ten: ten(ma), so: l.length, ...tinh(l.flatMap(o => o.dong), homNay) }));
      return { homNay, sua: c.admin.co('POST mk/cd'), chu: laChu(c), phi: PHI, cau: CAU, loaiTru: LOAI_TRU, kenh: KENH, kb: Object.fromEntries(Object.entries(KB).map(([k, v]) => [k, v.ten])), cam: Object.entries(CAM).map(([ma, [ten, ly]]) => ({ ma, ten, ly })),
        nuoc: Object.entries(NUOC).map(([ma, ten]) => ({ ...duyet(ma), ten, cu: dauNuoc(duyet(ma)) })), cd, tong: tinh(tat.flatMap(o => o.dong), homNay), theoKenh: nhom('kenh', k => KENH[k]), theoNuoc: nhom('nuoc', k => NUOC[k]) };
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
      if (!cu?.batLuc) { q('DELETE FROM mk_ns WHERE cd = ?').run(id); datNs(id, x.tu, x.nsNgay); } else if (x.nsNgay !== cu.nsNgay) datNs(id, tuNay(x.tu), x.nsNgay); // da chay thi muc moi tinh tu hom nay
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
      q('DELETE FROM mk_cd WHERE id = ?').run(x.id); q('DELETE FROM mk_ns WHERE cd = ?').run(x.id); audit(c.admin.name, 'Xóa chiến dịch mô phỏng', `#${x.id} ${x.ten}`); return {};
    }),
    'POST /api/admin/mk/ngay': viec(SUA, c => {
      const b = c.body, x = lay(b.id), homNay = hom(), day = ngay(b.day); if (!x.batLuc) bad('Chiến dịch chưa từng bật nên chưa có số.');
      if (day < x.tu || day > homNay || day > cong(x.den, TOI_DA.sau)) bad('Ngày phải từ ngày bắt đầu chạy đến hôm nay.');
      const chi = tien(b.chi, 0, 'Chi phí'), moi = so(b.moi, 0, TOI_DA.moi, 'Số người mới'), thu = tien(b.thu, 0, 'Tiền thu');
      if (day > x.den && (chi || moi)) bad('Sau ngày kết thúc chỉ ghi được tiền thu.');
      if (!Array.isArray(b.ve) || b.ve.length !== MOC.length) bad('Dữ liệu không hợp lệ');
      const ve = b.ve.map((v, i) => v === null ? null : cong(day, MOC[i]) < homNay ? so(v, 0, moi, `Số người quay lại sau ${MOC[i]} ngày`) : bad(`Chưa qua ${MOC[i]} ngày kể từ ${ngayVn(day)}: để trống ô quay lại này.`));
      ghiNgay(x, { day, chi, moi, ve, thu, ns: mucNs(x)(day) }, 'tay'); audit(c.admin.name, 'Nhập số marketing mô phỏng', `#${x.id} ${day}: chi ${usd(chi)}, ${moi} người mới, quay lại ${ve.map(v => v ?? '-').join('/')}, thu ${usd(thu)}`); return {};
    }),
    'POST /api/admin/mk/mau': viec(SUA, c => {
      const x = lay(c.body.id), kb = c.body.kb; if (!x.batLuc) bad('Chiến dịch chưa từng bật nên chưa có số.');
      if (typeof kb !== 'string' || !Object.hasOwn(KB, kb)) bad('Chọn kịch bản.');
      const tay = new Set(dongCua(x.id).filter(d => d.nguon === 'tay').map(d => d.day)), ds = soMau(x, kb, hom(), mucNs(x)).filter(d => !tay.has(d.day)); // so nhap tay khong bi de
      if (!ds.length) bad('Chưa tới ngày chạy, hoặc mọi ngày đã nhập tay.');
      ds.forEach(d => ghiNgay(x, d, 'mau')); audit(c.admin.name, 'Điền số mẫu marketing mô phỏng', `#${x.id} kịch bản ${KB[kb].ten}, ${ds.length} ngày`); return { n: ds.length };
    }),
    // Duyet nuoc MO PHONG: chi Chu. Quan ly chi bo duyet duoc (dung khan cap). Bo mot dieu thi chien dich dang bat o nuoc do dung ngay
    'POST /api/admin/mk/nuoc': viec(SUA, c => {
      const { ma, luat, moBan, kenh } = c.body, ly = reason(c);
      if (typeof ma === 'string' && Object.hasOwn(CAM, ma)) bad(chanNuoc(ma));
      if (typeof ma !== 'string' || !Object.hasOwn(NUOC, ma)) bad('Nước này không có trong danh sách cho phép.');
      if (typeof luat !== 'boolean' || typeof moBan !== 'boolean' || !Array.isArray(kenh) || kenh.some(k => typeof k !== 'string' || !Object.hasOwn(KENH, k))) bad('Dữ liệu không hợp lệ');
      const cu = duyet(ma); if (c.body.cu !== undefined && c.body.cu !== dauNuoc(cu)) throw new Err(409, 'Nước này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      const them = luat && !cu.luat || moBan && !cu.moBan || kenh.some(k => !cu.kenh.includes(k)), bo = !luat && cu.luat || !moBan && cu.moBan || cu.kenh.some(k => !kenh.includes(k));
      if (them && !laChu(c)) throw new Err(403, 'Chỉ Chủ được duyệt nước. Quản lý chỉ bỏ duyệt được.');
      if (!them && !bo) bad('Không có gì thay đổi.');
      const ai = [ly, c.admin.name, Date.now()], duyetBoi = them ? ai : [cu.ly, cu.ai, cu.at ?? 0], boBoi = bo ? ai : [cu.boLy, cu.boAi, cu.boAt]; // bo duyet khong che ten nguoi da duyet
      q('INSERT OR REPLACE INTO mk_nuoc(ma, luat, moBan, kenh, ly, ai, at, boLy, boAi, boAt) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(ma, +luat, +moBan, JSON.stringify([...new Set(kenh)]), ...duyetBoi, ...boBoi);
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
