// Muc phat chip mien phi: quan tri chinh, may chu ap, thong ke va bao cao. server.js chi gan o ban DEV; LIVE khong co duong nao va giu muc cu.
// Tran tinh bang chip quy doi (10 diem = 100 chip), theo ngay cua may chu. Cac ham duyet() va vongQuay() chay TRONG giao dich cua duong phat
// (server.js chay moi duong nguoi choi trong tx dong bo) nen gui song song khong vuot tran.
const BC = require('./baocao-tinh.js'), { ky } = require('./baocao-kytinh.js'), { docPhat, luuHanh, mocSoCai, noiSoCai, quyChip, ngayCua } = require('./phat-so.js'), { hangCua } = require('./baocao-dev-luong.js');
const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
const { DIEM_NGAY, skMoc } = vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'config.js'), 'utf8') + ';({ DIEM_NGAY, skMoc })', { structuredClone, localStorage: { getItem: () => null } });

const TEP = { '/phat-them.js': 'phat-them.js', '/phat-sanh.js': 'phat-sanh.js' };
// Hoat dong. muc: so muc chinh duoc o day (su kien chinh theo tung su kien). tran: may chu kiem duoc tran
const HD = {
  diemdanh: { ten: 'Điểm danh (ngày 1 đến 7 của chuỗi)', dv: 'diem', muc: Array(7).fill(DIEM_NGAY), tran: true },
  vongquay: { ten: 'Vòng quay mỗi ngày (6 ô)', dv: 'diem', muc: [10, 20, 30, 50, 80, 100], tran: true },
  quachao: { ten: 'Quà chào', tran: true }, maqua: { ten: 'Mã quà', tran: true }, nhiemvu: { ten: 'Nhiệm vụ', tran: true }, sukien: { ten: 'Sự kiện khác', tran: true },
  gioithieu: { ten: 'Hoa hồng giới thiệu', tran: true, dv: 'chip', ghi: 'tỉ lệ đặt ở trang Giới thiệu' }, khuyenmai: { ten: 'Mã khuyến mãi theo cấp', tran: true, dv: 'chip', ghi: 'mức theo từng mã' },
  kmnap: { ten: 'Khuyến mãi nạp (giả lập)', tran: true, dv: 'chip', ghi: 'mức theo từng khuyến mãi ở trang Nạp, rút' },
};
const hoatDong = p => !p ? 'sukien' : p.id.startsWith('km-') ? 'khuyenmai' : p.id === 'chao' ? 'quachao' : p.type === 'code' ? 'maqua' : p.type === 'mission' ? 'nhiemvu' : 'sukien';
const TOI_DA = 1e6, TRAN_MAX = 1e12;
// Nguon la phep doi hay chuyen: chi phan chenh moi la phat hay thu, khong dem hai lan khi doi diem sang chip
const DOI = new Set(['doidiem', 'doithuong', 'chuyen', 'dautu']);
const NHOM = { dau: 'mang', dev: 'dev', lech: 'lech', khong_ro: 'lech', epbai: 'ep', cuahang: 'mua', napgia: 'mua', rutgia: 'mua' }; // cuahang, napgia, rutgia: chip mua, nap, rut mo phong, cung khong tinh la phat mien phi, nhu so mang vao, cong cu Dev, lech da xac nhan, van thu bi ep
const SK_DV = { chip: 'chip', point: 'diem', spin: 'luot' };

// Mo phong tran tren cac lan phat da co: ds [{day, pid, n}] (chip quy doi). Tra ve tong duoc phat
function quaTran(ds, { bat = true, capNguoi = null, capMay = null }) {
  if (!bat) return 0;
  const ngay = new Map(), nguoi = new Map(); let tong = 0;
  for (const x of ds) {
    const k = x.day + '|' + x.pid, a = ngay.get(x.day) || 0, b = nguoi.get(k) || 0;
    if ((capMay !== null && a + x.n > capMay) || (capNguoi !== null && b + x.n > capNguoi)) continue;
    ngay.set(x.day, a + x.n); nguoi.set(k, b + x.n); tong += x.n;
  }
  return tong;
}

// Thong ke cho 'phat/bc': chi doc, chay o luong phu (baocao-dev-luong.js) nen khong nap quantri.js o dau tep (maychoi.js trong do cung nghe lenh cua luong phu)
function tinh(q, { tu, den, nhom, nguonTen }) {
  const so = docPhat(q, { tu, den }), ca = docPhat(q), promos = JSON.parse(q('SELECT json FROM config').get().json).promos;
  // Phan phat, thu cua cac dong nguon (chip quy doi), theo nguon va loai tai khoan
  const gop = dong => {
    const m = new Map();
    for (const x of dong) { const k = x.nguon + '|' + x.loai; let o = m.get(k); if (!o) m.set(k, o = { nguon: x.nguon, loai: x.loai, chip: 0, diem: 0, raChip: 0, raDiem: 0 }); if (x.dv === 'chip') { o.chip += x.vao; o.raChip += x.ra; } else { o.diem += x.vao; o.raDiem += x.ra; } }
    // Lenh rut huy hay bi tu choi co ca dong ra lan dong vao trong so cai (chi them): chi hien phan chenh, khong thi tuong la chip phat
    for (const o of m.values()) if (o.nguon === 'rutgia') { const n = o.chip - o.raChip; o.chip = Math.max(0, n); o.raChip = Math.max(0, -n); }
    return [...m.values()].map(o => {
      const vao = o.chip + quyChip('diem', o.diem), ra = o.raChip + quyChip('diem', o.raDiem), loaiNguon = DOI.has(o.nguon) ? 'doi' : NHOM[o.nguon] ?? 'phat';
      return { ...o, nhom: loaiNguon, phat: loaiNguon === 'phat' ? vao : loaiNguon === 'doi' ? Math.max(0, vao - ra) : 0, thu: loaiNguon === 'phat' ? ra : loaiNguon === 'doi' ? Math.max(0, ra - vao) : 0, mang: loaiNguon === 'phat' || loaiNguon === 'doi' ? 0 : vao - ra };
    });
  };
  // Nguoi nhan khac nhau va so lan theo khoa
  const nguoiNhan = (ds, khoa) => { const m = new Map(); for (const x of ds) { const k = khoa(x); if (k === null) continue; let o = m.get(k); if (!o) m.set(k, o = { ai: new Set(), lan: 0, chip: 0, diem: 0, luot: 0, quy: 0 }); o.ai.add(x.pid); o.lan++; const dv = x.dv ?? SK_DV[x.reward], n = x.vao ?? x.amount; o[dv] += n; o.quy += quyChip(dv, n); } return m; };
  const nhan = nguoiNhan(so.nguoi.filter(x => x.vao), x => x.nguon + '|' + x.loai);
  const nguon = gop(so.ngay).map(x => { const n = x.nguon === 'rutgia' ? 0 : nhan.get(x.nguon + '|' + x.loai)?.ai.size || 0; return { ...x, ten: nguonTen[x.nguon] ?? (x.nguon === 'khong_ro' ? 'Đổi ví không rõ nguồn' : x.nguon), nguoi: n, tb: n ? Math.round((x.chip + quyChip('diem', x.diem)) / n) : null }; }).sort((a, b) => b.phat - a.phat);
  const hang = m => [...m].map(([k, o]) => ({ k, chip: o.chip, diem: o.diem, luot: o.luot, quy: o.quy, lan: o.lan, nguoi: o.ai.size, tb: Math.round(o.quy / o.ai.size) })).sort((a, b) => b.quy - a.quy);
  const theoLoai = (l, khoa) => nguoiNhan(l, x => x.loai === null ? null : `${khoa(x)}|${x.loai}`);
  const khac = so.nguoi.filter(x => x.vao && ['diemdanh', 'vongquay', 'gioithieu', 'khuyenmai', 'kmnap'].includes(x.nguon));
  const hd = hang(new Map([...theoLoai(khac, x => x.nguon), ...theoLoai(so.sk, x => hoatDong(promos.find(p => p.id === x.promo) ?? { id: x.promo }))])).map(x => { const [id, loai] = x.k.split('|'); return { ...x, id, loai, ten: HD[id]?.ten ?? id }; });
  const suKien = hang(theoLoai(so.sk, x => x.promo.startsWith('km-') ? 'km-*' : x.promo)).map(x => { const [id, loai] = x.k.split('|'); return { ...x, id, loai, ten: id === 'km-*' ? 'Mã khuyến mãi đại lý' : promos.find(p => p.id === id)?.title ?? `Sự kiện đã xóa (${id})` }; });
  // Cuoc va thang cuoc. Van DEV bi ep khong vao tro_ngay: may chu ghi lai lo cua no vao so nguon 'epbai'
  const cuoc = q('SELECT day, loai, TOTAL(dat) dat, TOTAL(tra) tra FROM tro_ngay WHERE day BETWEEN ? AND ? GROUP BY day, loai').all(tu, den);
  const tongHop = loai => {
    const l = gop(so.ngay).filter(x => x.loai === loai), tatCa = gop(ca.ngay).filter(x => x.loai === loai), t = (ds, k) => ds.reduce((s, x) => s + x[k], 0);
    const cu = cuoc.filter(x => x.loai === loai), e = l.filter(x => x.nhom === 'ep'), sd = q('SELECT TOTAL(chip) chip, TOTAL(cho + live) treo, TOTAL(diem) diem, COUNT(*) n FROM so_du WHERE loai = ?').get(loai);
    const so_ = luuHanh(q, loai); // vi (so_du) phai bang so cai, lech thi bao ra
    const dat = t(cu, 'dat'), tra = t(cu, 'tra'), phat = t(l, 'phat'), thu = t(l, 'thu');
    return { phatTatCa: t(tatCa, 'phat'), thuTatCa: t(tatCa, 'thu'), phat, thu, dat, thang: tra, epThang: t(e, 'chip') + quyChip('diem', t(e, 'diem')), epThua: t(e, 'raChip') + quyChip('diem', t(e, 'raDiem')), mang: t(l.filter(x => x.nhom === 'mang'), 'mang'), mua: t(l.filter(x => x.nhom === 'mua'), 'mang'), dev: t(l.filter(x => x.nhom === 'dev'), 'mang'), phinh: phat - thu + tra - dat, luuHanhChip: so_.chip + sd.treo, luuHanhDiem: so_.diem, lechViChip: sd.chip - so_.chip, lechViDiem: sd.diem - so_.diem, taiKhoan: sd.n };
  };
  // Theo ngay, tuan, thang
  const cot = [];
  for (let k = ky(nhom, tu); k.tu <= den && cot.length < 800; k = ky(nhom, BC.cong(k.den, 1))) {
    const trong = x => x.day >= k.tu && x.day <= k.den, mot = { ten: k.ten, tu: k.tu < tu ? tu : k.tu, den: k.den > den ? den : k.den };
    for (const loai of ['nguoi', 'may']) {
      const l = gop(so.ngay.filter(x => x.loai === loai && trong(x))), cu = cuoc.filter(x => x.loai === loai && trong(x)), t = (ds, c2) => ds.reduce((s, x) => s + x[c2], 0);
      mot[loai] = { phat: t(l, 'phat'), thu: t(l, 'thu'), thang: t(cu, 'tra'), dat: t(cu, 'dat') };
    }
    cot.push(mot);
  }
  return { tu, den, nhom, batDau: q('SELECT MIN(day) d FROM nguon_ngay').get().d, mocSoCai: mocSoCai(q), tong: { nguoi: tongHop('nguoi'), may: tongHop('may') }, nguon, hoatDong: hd, suKien, cot };
}

function gan({ store, Err, admin, qt, cfg, reason }) {
  const { NGUON } = require('./quantri.js'), hang = hangCua(store, Err), { db, q, audit } = store, bad = m => { throw new Err(400, m); }, vi = n => n.toLocaleString('vi-VN');
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS phat_doi(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, ai TEXT NOT NULL, khoa TEXT NOT NULL, tu INTEGER NOT NULL, truoc TEXT NOT NULL, sau TEXT NOT NULL, lydo TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS phat_huy(doi INTEGER PRIMARY KEY, at INTEGER NOT NULL, ai TEXT NOT NULL);
    ${['phat_doi', 'phat_huy'].map(chiThem).join('\n')}`);
  noiSoCai(db);

  // ----- Muc dang chay: dong moi nhat (theo gio ap, roi theo thu tu) da toi gio va chua bi huy -----
  const macDinh = khoa => { const [loai, id] = khoa.split(':'); return { bat: true, muc: loai === 'hd' ? HD[id].muc?.slice() ?? null : null, capNguoi: null, capMay: null }; };
  const muc = (khoa, luc = Date.now()) => { const r = q('SELECT sau FROM phat_doi WHERE khoa = ? AND tu <= ? AND id NOT IN (SELECT doi FROM phat_huy) ORDER BY tu DESC, id DESC LIMIT 1').get(khoa, luc); return r ? JSON.parse(r.sau) : macDinh(khoa); };
  const skCo = id => cfg().promos.find(p => p.id === id);

  // ----- Kiem tran, goi trong giao dich cua duong phat -----
  // Cac lan phat hom nay cua mot hoat dong hay mot su kien: [{ day, pid, n }]
  function lanPhat(so, khoa, promos) {
    const [loai, id] = khoa.split(':'), sk = l => l.map(x => ({ day: x.day, pid: x.pid, n: quyChip(SK_DV[x.reward], x.amount) }));
    if (loai === 'sk') return sk(so.sk.filter(x => id === 'km-*' ? x.promo.startsWith('km-') : x.promo === id && !id.startsWith('km-')));
    if (['quachao', 'maqua', 'nhiemvu', 'sukien', 'khuyenmai'].includes(id)) return sk(so.sk.filter(x => hoatDong(promos.find(p => p.id === x.promo) ?? { id: x.promo }) === id));
    return so.nguoi.filter(x => x.nguon === id && x.vao).map(x => ({ day: x.day, pid: x.pid, n: quyChip(x.dv, x.vao) }));
  }
  // So chip quy doi con phat duoc hom nay, xet tran moi nguoi va tran may chu; khong tran la Infinity
  function conTran(pid, khoa, m = muc(khoa)) {
    const hom = ngayCua(Date.now()), con = (tran, them) => tran === null ? Infinity : Math.max(0, tran - lanPhat(docPhat(q, { tu: hom, den: hom, tran: true, ...them }), khoa, cfg().promos).reduce((s, x) => s + x.n, 0));
    return Math.min(con(m.capNguoi, { pid }), con(m.capMay));
  }
  function kiem(pid, khoa, them, m = muc(khoa)) {
    if (!m.bat) bad('Phần thưởng này đang tạm dừng.');
    if (!them || (m.capNguoi === null && m.capMay === null)) return;
    const hom = ngayCua(Date.now()), promos = cfg().promos, tong = l => l.reduce((s, x) => s + x.n, 0);
    if (m.capNguoi !== null && tong(lanPhat(docPhat(q, { tu: hom, den: hom, pid, tran: true }), khoa, promos)) + them > m.capNguoi) bad('Hôm nay bạn đã nhận đủ mức của phần thưởng này.');
    if (m.capMay !== null && tong(lanPhat(docPhat(q, { tu: hom, den: hom, tran: true }), khoa, promos)) + them > m.capMay) bad('Hôm nay phần thưởng này đã phát hết mức, mai quay lại nhé.');
  }
  // so: chip quy doi sap phat. Duong phat cua phan khac (gioi thieu, ma khuyen mai, vong quay o may chu) chi can goi ham nay
  const duyet = (pid, id, so) => kiem(pid, 'hd:' + id, so), con = (pid, id) => conTran(pid, 'hd:' + id);
  function diemDanh(pid, chuoi) {
    const m = muc('hd:diemdanh'), so = m.muc[(chuoi - 1) % 7];
    kiem(pid, 'hd:diemdanh', quyChip('diem', so), m); return so;
  }
  // Vong quay (vi.js): tran kiem theo o CAO NHAT truoc khi quay, nen khong vuot va khong quay lai de chon o duoc
  function vongQuay(pid) {
    const m = muc('hd:vongquay'); kiem(pid, 'hd:vongquay', quyChip('diem', Math.max(...m.muc)), m); return m.muc;
  }
  // Muc rieng cua mot su kien thay cho muc ghi trong su kien: m la mot phan thuong cua skMoc(promo), sua tai cho
  const apSk = (promo, m, r) => { const i = skMoc(promo).findIndex(x => x.ma === m.ma); if (r.muc?.[i] !== undefined) m.amount = r.muc[i]; return m; };
  function sk(pid, promo, m) {
    const r = muc('sk:' + promo.id); apSk(promo, m, r);
    const so = quyChip(SK_DV[m.reward], m.amount);
    kiem(pid, 'sk:' + promo.id, so, r); kiem(pid, 'hd:' + hoatDong(promo), so);
  }
  // Cau hinh gui xuong sanh: muc ghi tren sanh lay tu day
  function cong(c) {
    const { bat, muc: a } = muc('hd:diemdanh'), v = muc('hd:vongquay');
    const promos = c.promos.filter(p => muc('sk:' + p.id).bat && muc('hd:' + hoatDong(p)).bat).map(p => {
      const r = muc('sk:' + p.id); if (!r.muc) return p;
      return p.moc?.length ? { ...p, moc: p.moc.map((m, i) => ({ ...m, amount: r.muc[i] ?? m.amount })) } : { ...p, amount: r.muc[0] ?? p.amount };
    });
    return { ...c, promos, phat: { diemdanh: { bat, muc: a }, vongquay: { bat: v.bat, muc: v.muc } } };
  }
  // O vong quay cao nhat ma may chu chap nhan khi luu vi (soi.js). Tat thi 0. Ha muc thi nguoi dang mo trang cu duoc them 3 ngay
  function giaiToiDa() {
    const r = muc('hd:vongquay'); if (!r.bat) return 0;
    const cu = q("SELECT truoc, sau FROM phat_doi WHERE khoa = 'hd:vongquay' AND tu > ? AND tu <= ? AND id NOT IN (SELECT doi FROM phat_huy)").all(Date.now() - 3 * 864e5, Date.now()).flatMap(x => [JSON.parse(x.truoc), JSON.parse(x.sau)]);
    return Math.max(...[r, ...cu].flatMap(x => x.muc));
  }
  // Su kien co the phat toi da bao nhieu (phongthu.js phatThem) tinh theo muc cao nhat dang chay HOAC da hen, ke ca khi dang tat: bat lai hay toi gio hen thi khong phai tinh them
  const { phanThem, giaPhan } = require('./phongthu.js'), cacMuc = khoa => [muc(khoa), ...q('SELECT sau FROM phat_doi WHERE khoa = ? AND tu > ? AND id NOT IN (SELECT doi FROM phat_huy)').all(khoa, Date.now()).map(x => JSON.parse(x.sau))];
  const quayToiDa = () => Math.max(100, ...cacMuc('hd:vongquay').flatMap(m => m.muc));
  function apCao(p) {
    const ds = cacMuc('sk:' + p.id), cao = (i, goc) => Math.max(...ds.map(m => m.muc?.[i] ?? goc));
    return p.moc?.length ? { ...p, moc: p.moc.map((m, i) => ({ ...m, amount: cao(i, m.amount) })) } : { ...p, amount: cao(0, p.amount) };
  }
  // [chip, diem] moi su kien co suat con co the phat. Su kien khong co tran tong (co tu truoc) thi khong tinh duoc nen bo qua
  function conPhat() {
    const quay = quayToiDa();
    return [[0, (qt.phat.luotKm?.() ?? 0) * quay], ...cfg().promos.filter(p => p.suat).map(p => phanThem(p, null, q('SELECT COUNT(*) n FROM claims WHERE promo = ?').get(p.id).n, quay, apCao)[0])]; // luotKm: luot quay con trong cac bo ma khuyen mai (khuyenmai.js)
  }
  Object.assign(qt.phat, { duyet, con, diemDanh, vongQuay, sk, cong, giaiToiDa, quayToiDa, apCao });

  // ----- Quan tri -----
  function docKhoa(khoa) {
    if (typeof khoa !== 'string') bad();
    const [loai, ...r] = khoa.split(':'), id = r.join(':');
    if (loai === 'hd' && Object.hasOwn(HD, id)) return { khoa, ten: HD[id].ten, soMuc: HD[id].muc?.length ?? 0, id, tran: HD[id].tran };
    const p = loai === 'sk' && skCo(id); if (!p) throw new Err(404, 'Không có hoạt động hay sự kiện này.');
    return { khoa, ten: p.title, soMuc: skMoc(p).length, id, tran: true, promo: p };
  }
  function docMuc(k, x) {
    if (!x || typeof x.bat !== 'boolean') bad('Dữ liệu không hợp lệ');
    const tran = v => { if (v === null || v === undefined) return null; if (!Number.isSafeInteger(v) || v < 0 || v > TRAN_MAX) bad('Trần là số chip nguyên từ 0 trở lên, để trống là không giới hạn.'); return v; };
    const o = { bat: x.bat, muc: null, capNguoi: tran(x.capNguoi), capMay: tran(x.capMay) };
    if (x.muc !== null && x.muc !== undefined) {
      if (!Array.isArray(x.muc) || x.muc.length !== k.soMuc) bad(k.soMuc ? `Cần đúng ${k.soMuc} mức.` : 'Hoạt động này chỉnh mức ở từng sự kiện.');
      const nho = k.promo ? 1 : k.id === 'vongquay' ? 10 : 0, lon = k.id === 'vongquay' ? 1e4 : TOI_DA;
      for (const n of x.muc) if (!Number.isSafeInteger(n) || n < nho || n > lon || (k.id === 'vongquay' && n % 10)) bad(`Mỗi mức là số nguyên từ ${vi(nho)} đến ${vi(lon)}${k.id === 'vongquay' ? ', chia hết cho 10' : ''}.`);
      o.muc = x.muc.slice();
    } else if (!k.promo && k.soMuc) o.muc = HD[k.id].muc.slice();
    return o;
  }
  // Nguon khong co tong suat (diem danh, vong quay moi ngay, su kien chua khai suat): khong tinh duoc tong phat nen moi lan NANG deu can nguoi thu hai, tru khi co tran
  // may chu moi ngay (khi do tinh bang tran x NGAY_TRAN). Nang: muc nao cao hon, hay tran noi hon, lan dang BAT gan nhat va cao hon muc goc. Tat thi khong phai nang; bat lai thi so nhu tren
  const NGAY_TRAN = 30; // tran lap lai moi ngay va dung mai, khong phai phat mot lan: tinh nhu phat het tran trong 30 ngay
  function nang(k, moi, tu) {
    if (!moi.bat || !(k.promo ? !k.promo.suat : ['diemdanh', 'vongquay'].includes(k.id))) return false;
    const that = m => m.muc ?? skMoc(k.promo).map(x => x.amount), noi = (a, b) => b !== null && (a === null || a > b);
    const hon = b => { const x = that(b); return that(moi).some((n, i) => n > (x[i] ?? 0)) || noi(moi.capNguoi, b.capNguoi) || noi(moi.capMay, b.capMay); };
    const nen = q('SELECT sau FROM phat_doi WHERE khoa = ? AND tu <= ? AND id NOT IN (SELECT doi FROM phat_huy) ORDER BY tu DESC, id DESC').all(k.khoa, tu).map(x => JSON.parse(x.sau)).find(m => m.bat), goc = macDinh(k.khoa);
    return hon(goc) && (!nen || hon(nen));
  }
  const chuMuc = m => `${m.bat ? 'bật' : 'tắt'}, mức ${m.muc ? m.muc.map(vi).join('/') : 'theo sự kiện'}, trần người ${m.capNguoi === null ? 'không' : vi(m.capNguoi)}, trần máy chủ ${m.capMay === null ? 'không' : vi(m.capMay)}`;

  // Uoc tinh chip quy doi phat moi ngay: chay lai cac lan phat toi da 30 ngay da tron voi muc va tran moi
  function uoc(khoa, moi) {
    const hom = ngayCua(Date.now()), dau = q('SELECT MIN(day) d FROM nguon_ngay').get().d, tu = [BC.cong(hom, -30), dau].filter(Boolean).sort().at(-1), den = BC.cong(hom, -1);
    const soNgay = dau && tu <= den ? BC.soNgay(tu, den) : 0; if (!soNgay) return { ngay: 0 };
    const k = docKhoa(khoa), ds = lanPhat(docPhat(q, { tu, den }), khoa, cfg().promos); if (!ds.length) return { ngay: soNgay, nay: 0, moi: null };
    const cu = muc(khoa), tb = l => l.reduce((s, x) => s + x, 0) / l.length, goc = k.promo ? skMoc(k.promo).map(x => x.amount) : null;
    const a = tb(cu.muc ?? goc ?? [1]), b = tb(moi.muc ?? goc ?? [1]), he = cu.muc || moi.muc ? b / a || 0 : 1;
    const nay = ds.reduce((s, x) => s + x.n, 0);
    return { ngay: soNgay, nay: Math.round(nay / soNgay), moi: Math.round(quaTran(ds.map(x => ({ ...x, n: Math.round(x.n * he) })), moi) / soNgay), luot: +(ds.length / soNgay).toFixed(1) };
  }

  // Muc dang chay va so lan hen, huy hen: nguoi khac vua hen doi thi trang cu cung bi bao, du chua toi gio ap
  const dauMuc = khoa => `${JSON.stringify(muc(khoa))}|${q('SELECT COUNT(*) n FROM phat_doi WHERE khoa = ?').get(khoa).n}|${q('SELECT COUNT(*) n FROM phat_huy h JOIN phat_doi d ON d.id = h.doi WHERE d.khoa = ?').get(khoa).n}`;
  function cauHinh() {
    const promos = cfg().promos, xem = khoa => { const m = muc(khoa); return { khoa, ...m, cu: dauMuc(khoa) }; }; // cu: trang gui lai luc luu, muc da doi thi bao
    return {
      bayGio: Date.now(),
      hoatDong: Object.entries(HD).map(([id, h]) => ({ ...xem('hd:' + id), ten: h.ten, dv: h.dv ?? null, ghi: h.ghi, soMuc: h.muc?.length ?? 0, tran: h.tran })),
      suKien: promos.map(p => ({ ...xem('sk:' + p.id), ten: p.title, dv: SK_DV[p.reward], hd: hoatDong(p), goc: skMoc(p).map(x => x.amount), soMuc: skMoc(p).length, tran: true, dangBat: p.on })),
      lichSu: q('SELECT d.*, h.at huy, h.ai aiHuy FROM phat_doi d LEFT JOIN phat_huy h ON h.doi = d.id ORDER BY d.id DESC LIMIT 100').all().map(x => ({ ...x, truoc: JSON.parse(x.truoc), sau: JSON.parse(x.sau) })),
    };
  }

  // ----- Thong ke -----
  function baoCao(c) {
    const g = k => c.query.get(k) || '', hom = ngayCua(Date.now());
    const ngay = (k, md) => { const v = g(k); if (!v) return md; if (!/^\d{4}-\d\d-\d\d$/.test(v) || isNaN(Date.parse(v)) || new Date(v).toISOString().slice(0, 10) !== v || v < '2000-01-01' || v > '2100-01-01') bad('Ngày không hợp lệ.'); return v; };
    const nhom = g('nhom') || 'ngay'; if (!['ngay', 'tuan', 'thang'].includes(nhom)) bad('Dữ liệu không hợp lệ');
    const den = ngay('den', hom), tu = ngay('tu', BC.cong(den, -29)); if (tu > den) bad('Ngày bắt đầu phải trước ngày kết thúc.'); if (BC.soNgay(tu, den) > 731) bad('Chọn khoảng tối đa 731 ngày.');
    const o = { tu, den, nhom, nguonTen: NGUON };
    // Vi vua bi sua thang, so cai chua ghi (hiem): cuoi giao dich nay no se duoc ghi 'khong_ro', luong phu doc sau do thi khong con thay lech. Tinh ngay tai day
    return q('SELECT 1 FROM so_cai_cho LIMIT 1').get() ? tinh(q, o) : hang.hoi('phat', o);
  }

  const routes = {
    'GET /api/admin/phat': admin(cauHinh),
    'GET /api/admin/phat/bc': admin(baoCao),
    'POST /api/admin/phat/uoc': admin(c => { const k = docKhoa(c.body.khoa); return uoc(k.khoa, docMuc(k, c.body.muc)); }),
    'POST /api/admin/phat': admin(c => {
      const lydo = reason(c), k = docKhoa(c.body.khoa), moi = docMuc(k, c.body.muc), bayGio = Date.now();
      let tu = c.body.tu ?? bayGio; if (!Number.isSafeInteger(tu) || tu > bayGio + 366 * 864e5) bad('Giờ áp dụng không hợp lệ.'); tu = Math.max(tu, bayGio);
      const cu = muc(k.khoa, tu); const dau = x => c.daDuyet ? String(x).split('|')[0] : x; /* lenh cho nguoi thu hai: chi so muc dang chay, cac lan hen khac trong luc cho khong lam hong lenh */ if (c.body.cu !== undefined && dau(c.body.cu) !== dau(dauMuc(k.khoa))) throw new Err(409, 'Mức này vừa được người khác đổi. Tải lại trang rồi làm lại.'); if (JSON.stringify(cu) === JSON.stringify(moi)) bad('Mức mới giống mức đang chạy.');
      const truoc = conPhat(), len = nang(k, moi, tu);
      q('INSERT INTO phat_doi(at, ai, khoa, tu, truoc, sau, lydo) VALUES(?, ?, ?, ?, ?, ?, ?)').run(bayGio, c.admin.name, k.khoa, tu, JSON.stringify(cu), JSON.stringify(moi), lydo);
      audit(c.admin.name, 'Đổi mức phát chip', `${k.ten} (${k.khoa}): ${chuMuc(cu)} → ${chuMuc(moi)}. Áp từ ${new Date(tu).toLocaleString('vi-VN')}. Lý do: ${lydo}`);
      const muc_ = m => m.muc ?? (k.promo ? skMoc(k.promo).map(x => x.amount) : null), so = m => `${muc_(m)?.map(vi).join('/') ?? 'theo sự kiện'} (${m.capMay === null ? 'không có trần ngày' : `trần ngày ${vi(m.capMay)}`})`;
      const phan = [...conPhat().map((x, i) => [...x, ...truoc[i]]).filter(([a, b, c2, d]) => a > c2 || b > d), ...(len && moi.capMay ? [[moi.capMay * NGAY_TRAN]] : [])]; // capMay la chip quy doi
      return { tu, khongTran: len && moi.capMay === null, mota: `, ${k.ten}: ${so(cu)} → ${so(moi)}, áp từ ${new Date(tu).toLocaleString('vi-VN')}`,
        them: giaPhan(phan, 1), phan }; // them: phongthu.js dem vao han muc va muc can nguoi thu hai duyet, chung voi lenh sua su kien
    }),
    'POST /api/admin/phat/huy': admin(c => {
      const x = Number.isSafeInteger(c.body.id) && q('SELECT * FROM phat_doi WHERE id = ? AND tu > ? AND id NOT IN (SELECT doi FROM phat_huy)').get(c.body.id, Date.now());
      if (!x) bad('Chỉ hủy được thay đổi chưa tới giờ áp.');
      q('INSERT INTO phat_huy VALUES(?, ?, ?)').run(x.id, Date.now(), c.admin.name); audit(c.admin.name, 'Hủy hẹn mức phát', `${x.khoa}, hẹn ${new Date(x.tu).toLocaleString('vi-VN')}`); return {};
    }),
  };
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="phat-sanh.js"></script></body>')
      : f === 'admin.html' ? d.replace('<button data-page="audit">', '<button data-page="phat">Phát chip</button><button data-page="audit">').replace('</body>', '<script src="phat-them.js"></script></body>') : d,
    dong: () => hang.dong(),
  };
}
module.exports = { gan, tinh, HD, hoatDong, quaTran };
