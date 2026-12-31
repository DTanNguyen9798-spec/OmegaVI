// Khuyen mai nap va chong bao khuyen mai. CHI ban DEV (naprut.js goi); LIVE khong chep tep nay. Chip choi, nap rut GIA LAP.
// Luat chu du an (docs/cloud/hang-cho.md): mot khoan nap du dieu kien cua nhieu khuyen mai thi nhan duoc het.
//   Moi khuyen mai can (nap + thuong cua no) x ti le. Mot chip cuoc chi tinh cho MOT khuyen mai, thuong cao nhat truoc: 10tr voi 5, 3, 1 la 15 + 13 + 11 = 39tr.
//   Bat cong don: cac khuyen mai duoc chon chung mot lan tien nap: 15 + 3 + 1 = 19tr. Van xong cai nao tra cai do.
// Thuong chua xong nam o nr_km, KHONG vao vi. Xong thi tu cong vao vi va rut duoc ngay phan do; tien nap va phan con lai rut khi xong het.
// Song chung voi dkcuoc.js (thuong khac x5): dang co khuyen mai nap thi tien cuoc tinh cho khuyen mai nap truoc, trigger cua dkcuoc.js dung lai;
//   phan du cua van lam xong khuyen mai cuoi moi chuyen sang dkcuoc.js theo cong thuc cu cua no. Nen mot chip cuoc khong bao gio tinh hai lan.
// Ghi so: trigger trong dkcuoc.js chep van vua xong vao nr_km_cho trong CUNG giao dich voi vi (tat may giua chung khong mat, khong lap). O day doc hang do, tinh roi xoa trong mot giao dich.
// Nghi bao khuyen mai: ngung doc hang (van nam nguyen), chan duyet lenh rut, bao quan tri. Bo nghi thi tinh lai du cac van da giu. Khong tu tich thu.
const DC = require('./doicua.js'), { NGUON } = require('./quantri.js'), { dangKhoa } = require('./dev/gioihan.js');
const XM = require('./xacminhkm.js'), { LUAT, NHIEU, CA_TRO, CA_THEM } = require('./choi.js'), crypto = require('node:crypto');
Object.assign(NGUON, { kmnap: 'Khuyến mãi nạp (giả lập)' });
const NGAY = 864e5, HAN_NHAN = NGAY, CUA_SO = 30 * NGAY, VAN_MAX = 400, TRAN_MAX = 1e10;
// Rut giua chung o he so sat 1 gan nhu khong mat gi: chi tinh phan thang thua that, thua sach thi tinh du ca cuoc.
// Hai Nhip cung vay: thay vien dau roi dat them cua nguoc lai la om ca hai ben
const RUT_SOM = ['hainhip', 'caothap', 'thuyen', 'khobau', 'leothap', 'dieu', 'ngoai'];
const TRO = [...Object.keys(LUAT), ...Object.keys(NHIEU), ...CA_TRO, 'ngoai'];
// Tro ban ca them (Xa Than) chi dang ky khi mo may DEV, sau khi nap tep nay: gan() them vao TRO; laCa() xet luc chay
const laCa = tro => CA_TRO.includes(tro) || CA_THEM.has(tro);
// Ti le tinh cuoc tung tro (%), tro khong co ten la 100. Tien Len, Dem La: choi gioi thi khong mat gi nen mac dinh khong tinh; cac tro bai con lai tinh thap
const TY_LE = { tienlen: 0, demla: 0, phom: 10, samloc: 10, lieng: 10, maubinh: 10, xidach: 50, pokerdoi: 50 };
// tranPt: moi van dat nhieu nhat bao nhieu % muc cuoc phai dat cua khuyen mai dang do lon nhat; tranChip: tran bang chip, 0 la khong dat rieng
const CAU = { congDon: false, tranPt: 5, tranChip: 0, tyLe: TY_LE, nghi: { van: 10, doi: 80, che: 75, chung: 75, saiSo: 10 } };
const NGHI_HAN = { van: [4, 100], doi: [60, 100], che: [30, 100], chung: [30, 100], saiSo: [1, 100] };
const KIEU = { cap: 'Hai tài khoản đặt hai cửa đối nhau', nhom: 'Nhóm tài khoản ngồi cùng nhau, cộng lại gần như không có rủi ro', xoay: 'Nhiều tài khoản thay nhau đặt cửa đối diện', may: 'Nhiều tài khoản chung thiết bị cùng nhận một khuyến mãi' };
const COT = ['ten', 'pt', 'tran', 'min', 'tu', 'den', 'tile', 'tinh', 'don', 'lan', 'suat', 'bat'];
const nhanLe = (n, tile) => n * Math.round(tile * 10) / 10; // ti le le mot chu so: nhan so nguyen roi moi chia, 15tr x 1,1 khong thanh 16.500.001
const thuongCua = (ct, nap) => Math.min(ct.tran, Math.floor(nap * ct.pt / 100));
// Muc cuoc phai dat cua tung khuyen mai khi nhan cung mot khoan nap. ds: [{ thuong, tile, tinh, don }]
function tinhCan(ds, nap, congDon) {
  const xep = ds.map((x, i) => ({ ...x, i })).sort((a, b) => b.thuong - a.thuong || a.i - b.i), don = congDon ? xep.filter(x => x.don) : [], can = [];
  const chung = Math.max(0, ...don.filter(x => x.tinh === 'ca').map(x => x.tile)); // tien nap tinh mot lan, theo ti le cao nhat, gan vao khuyen mai thuong cao nhat
  for (const x of xep) can[x.i] = Math.max(1, Math.ceil(don.includes(x) ? (x.thuong * Math.round(x.tile * 10) + (x === don[0] ? nap * Math.round(chung * 10) : 0)) / 10 : nhanLe(x.thuong + (x.tinh === 'ca' ? nap : 0), x.tile)));
  return can;
}

function gan({ store, Err, lim, player, admin, reason, getPlayer, qt, bao, dung, congChip, viec, dk, doiCu }) {
  for (const t of CA_THEM) if (!TRO.includes(t)) TRO.splice(TRO.length - 1, 0, t); // truoc 'ngoai'
  const { db, q, audit } = store, loi = (s, m, them) => { throw new Err(s, m, them); }, so = n => n.toLocaleString('vi-VN'), ngayCua = t => new Date(t).toLocaleDateString('sv');
  const co = t => !!q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t), nguyen = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
  if (!q('SELECT 1 FROM nr_km_cau').get()) q('INSERT INTO nr_km_cau VALUES(1, ?)').run(JSON.stringify(CAU));
  const cau = () => { const x = JSON.parse(q('SELECT json FROM nr_km_cau').get().json); return { ...CAU, ...x, tyLe: { ...TY_LE, ...x.tyLe }, nghi: { ...CAU.nghi, ...x.nghi } }; };
  const dangCua = pid => q("SELECT k.*, c.ten FROM nr_km k JOIN nr_km_ct c ON c.id = k.km WHERE k.pid = ? AND k.tt = 'dang' ORDER BY k.thuong DESC, k.id").all(pid);
  const nghiCua = pid => q("SELECT n.id FROM nr_km_tv t JOIN nr_km_nghi n ON n.id = t.nghi WHERE t.pid = ? AND n.tt = 'cho' ORDER BY n.id LIMIT 1").get(pid)?.id ?? null;
  const duocRut = pid => q('SELECT duoc FROM nr_km_dot WHERE pid = ?').get(pid)?.duoc ?? null; // null: khong con khuyen mai do, khong gioi han
  const congDuoc = (pid, n) => q('UPDATE nr_km_dot SET duoc = MAX(0, duoc + ?) WHERE pid = ?').run(n, pid);
  const tenNg = pid => q('SELECT name FROM players WHERE id = ?').get(pid)?.name ?? `#${pid}`;
  const xm = XM.gan({ store, Err, lim, player, viec, reason, bao, dung, tenNg }); // nho thiet bi, xac minh so dien thoai, canh cao, khoa
  const tongChip = p => JSON.parse(p.w).chip + (q('SELECT live FROM so_du WHERE pid = ?').get(p.id)?.live ?? 0);

  // Chip chua bi khuyen mai nao giu. duoc khong giam khi thua, nen phai lay so nho hon: thua het roi nap lai thi phan cu khong con de rut
  const conCua = (p, goi = 0) => Math.min(duocRut(p.id) ?? Infinity, tongChip(p) + goi);

  // ===== Tien cuoc duoc tinh cua mot van =====
  function tinhVan(r, k) {
    const tro = DC.gocTro(r.tro), cua = r.cua && JSON.parse(r.cua); let v;
    if (r.tra === r.dat && !laCa(tro)) return 0; // hoa
    if (cua && DC.CUA_TRO.includes(tro)) v = DC.ruiRo(tro, cua, r.dat);
    else v = RUT_SOM.includes(tro) ? Math.min(r.dat, Math.abs(r.tra - r.dat)) : r.dat;
    return Math.floor(Math.max(0, v) * (k.tyLe[tro] ?? 100) / 100);
  }
  // Tran cuoc moi van khi con dieu kien
  function tranVan(ds, k = cau()) { if (!ds.length) return null; const t = Math.max(100, Math.floor(Math.max(...ds.map(x => x.can)) * k.tranPt / 100)); return k.tranChip ? Math.min(t, k.tranChip) : t; }
  store.kmChan = (pid, van) => { // dev.js goi truoc moi lan dat cuoc
    const t = tranVan(dangCua(pid)); if (t !== null && van > t) loi(403, `Đang có khuyến mãi nạp: mỗi ván đặt nhiều nhất ${so(t)} chip.`, { gioiHan: true });
  };
  const cuTinh = (r, phan) => { const n = laCa(r.tro) ? r.dat : Math.min(r.dat, Math.abs(r.tra - r.dat)); dk.congDa(r.pid, Math.floor(Math.max(0, n) * phan)); };

  // Doc cac van dang cho cua mot nguoi. Goi trong giao dich. Tra ve true neu vi doi
  function xuLy(pid) {
    if (nghiCua(pid)) return false;
    const hang = q('SELECT * FROM nr_km_cho WHERE pid = ? ORDER BY id').all(pid), k = cau(), ds = dangCua(pid); let doi = false;
    if (!hang.length && !ds.some(x => x.da >= x.can)) return false;
    const kv = new Map(hang.map(r => [r.id, r.cau ? JSON.parse(r.cau) : k])), them = hang.reduce((s, r) => s + tinhVan(r, kv.get(r.id)), 0), gan = Math.min(...ds.map(x => x.can - x.da));
    if (ds.length && soi(pid, them >= gan)) return false; // luon soi truoc khi mot khuyen mai kip xong
    for (const r of hang) {
      const k = kv.get(r.id); // luat luc van xong: van bi giu vi nghi khong doi theo cau hinh sua sau do
      const mo = ds.filter(x => x.da < x.can), hop = mo.filter(x => !r.van || r.van >= x.tu); // van Live mo truoc luc nhan thi khong tinh
      const t = hop.length ? Math.min(k.tranChip || Infinity, tinhVan(r, k)) : 0; let con = t, tiep = false;
      // Moi khuyen mai nhan tu mot van nhieu nhat theo tran cua CHINH no, khong thi cai phai cuoc it xong trong vai van nho tran cua cai phai cuoc nhieu.
      // Phan qua tran chuyen sang cai sau. tiep: van nay vua lam xong cai truoc, phan du vao cai sau khong xet tran
      for (const x of hop) { const n = Math.min(con, x.can - x.da, tiep ? Infinity : tranVan([x], k)); x.da += n; x.doi = true; con -= n; if (x.da >= x.can) tiep = true; if (!con) break; }
      if (!hop.length) cuTinh(r, 1); else if (con && hop.every(x => x.da >= x.can)) cuTinh(r, con / t);
      q('DELETE FROM nr_km_cho WHERE id = ?').run(r.id);
    }
    for (const x of ds) {
      const xong = x.da >= x.can; if (x.doi || xong) q('UPDATE nr_km SET da = ?, tt = ?, xong = ? WHERE id = ?').run(x.da, xong ? 'tra' : 'dang', xong ? Date.now() : null, x.id);
      if (xong && x.thuong) { congChip(getPlayer(pid), x.thuong, 'kmnap'); congDuoc(pid, x.thuong); doi = true; }
    }
    if (!dangCua(pid).length) q('DELETE FROM nr_km_dot WHERE pid = ?').run(pid);
    return doi;
  }
  const chuaDoc = () => q("SELECT DISTINCT pid FROM (SELECT pid FROM nr_km_cho UNION ALL SELECT pid FROM nr_km WHERE tt = 'dang' AND da >= can) h WHERE NOT EXISTS (SELECT 1 FROM nr_km_tv t JOIN nr_km_nghi n ON n.id = t.nghi WHERE t.pid = h.pid AND n.tt = 'cho')").all().map(x => x.pid);
  function docHet() { if (db.isOpen === false) return clearInterval(hen); for (const pid of chuaDoc()) try { store.tx(() => xuLy(pid)); } catch (e) { console.error('khuyennap', pid, e); }
    for (const pid of conSoi) if (Date.now() - (lanSoi.get(pid) ?? 0) >= 5000) { conSoi.delete(pid); try { store.tx(() => soi(pid)); } catch (e) { console.error('khuyennap', pid, e); } }
  }

  // ===== Soi nhieu tai khoan om hai ben =====
  const lanSoi = new Map(), conSoi = new Set(), chungMay = (a, b) => co('dtk_dau') && !!q("SELECT 1 FROM dtk_dau x JOIN dtk_dau y ON y.loai = x.loai AND y.dau = x.dau WHERE x.loai = 't' AND x.pid = ? AND y.pid = ?").get(a, b);
  const chungMang = (a, b) => co('dtk_dau') && !!q("SELECT 1 FROM dtk_dau x JOIN dtk_dau y ON y.loai = x.loai AND y.dau = x.dau WHERE x.loai = 'm' AND x.pid = ? AND y.pid = ?").get(a, b);
  const tren = pid => { const s = new Set(); if (co('gt_tv')) for (let x = pid, i = 0; i < 5; i++) { x = q('SELECT cha FROM gt_tv WHERE pid = ?').get(x)?.cha; if (x == null || s.has(x)) break; s.add(x); } return s; };
  const gioiThieu = (a, b) => tren(a).has(b) || tren(b).has(a), quen = (a, b) => chungMay(a, b) || gioiThieu(a, b);
  // Tu luc nao thi soi: khuyen mai nhan trong 30 ngay, nhung sau lan duyet nghi van gan nhat
  function tuLuc(pid) {
    const a = q("SELECT MIN(tu) t FROM nr_km WHERE pid = ? AND tt <> 'huy' AND tu > ?").get(pid, Date.now() - CUA_SO).t; if (a === null) return null;
    return Math.max(a, q("SELECT MAX(n.xong) t FROM nr_km_tv t JOIN nr_km_nghi n ON n.id = t.nghi WHERE t.pid = ? AND n.tt <> 'cho'").get(pid).t ?? 0);
  }
  function timNghi(pid) {
    const tu = tuLuc(pid); if (tu === null || !co('lv_cuoc')) return null;
    const cuaToi = q('SELECT van, ban, cua FROM lv_cuoc WHERE pid = ? AND van >= ? AND tra IS NOT NULL AND hoan = 0 ORDER BY van DESC LIMIT ?').all(pid, tu, VAN_MAX).reverse(); if (cuaToi.length < 4) return null;
    const van = cuaToi.map(v => ({ ...v, ban: DC.gocTro(v.ban), phong: v.ban, cua: JSON.parse(v.cua), khac: q('SELECT pid, cua FROM lv_cuoc WHERE van = ? AND ban = ? AND pid <> ? AND tra IS NOT NULL AND hoan = 0').all(v.van, v.ban, pid).map(o => ({ pid: o.pid, cua: JSON.parse(o.cua) })) }));
    const lucCua = b => new Map(q('SELECT van, ban, cua FROM lv_cuoc WHERE pid = ? AND van BETWEEN ? AND ? AND tra IS NOT NULL AND hoan = 0').all(b, van[0].van - 9e5, van.at(-1).van + 9e5).map(x => [x.van + x.ban, { van: x.van, ban: x.ban, cua: JSON.parse(x.cua) }]));
    const r = DC.soiDoi({ van, lucCua, quen: b => quen(pid, b), ng: cau().nghi }); if (!r) return null;
    const trong = new Set(r.ds), mau = van.filter(v => v.khac.some(o => trong.has(o.pid))).slice(-12).reverse().map(v => ({ van: v.van, ban: v.phong, ai: [{ pid, cua: v.cua }, ...v.khac.filter(o => trong.has(o.pid))] }));
    const chiaKm = b => q('SELECT DISTINCT a.km FROM nr_km a JOIN nr_km b ON b.km = a.km WHERE a.pid = ? AND b.pid = ?').all(pid, b).length;
    return { ...r, goc: pid, tu, tong: van.length, mau, dau: r.ds.map(b => ({ pid: b, may: chungMay(pid, b), mang: chungMang(pid, b), gioiThieu: gioiThieu(pid, b), chungKm: chiaKm(b) })) };
  }
  function moNghi(kieu, ids, nd) {
    const id = Number(q("INSERT INTO nr_km_nghi(luc, kieu, nd, tt) VALUES(?, ?, ?, 'cho')").run(Date.now(), kieu, JSON.stringify(nd)).lastInsertRowid);
    for (const p of new Set(ids)) q('INSERT INTO nr_km_tv VALUES(?, ?)').run(id, p);
    const chu = `Nghi bào khuyến mãi nạp #${id}: ${KIEU[kieu].toLowerCase()} (${[...new Set(ids)].map(x => '#' + x).join(', ')}). Đã ngừng tính cược và giữ lệnh rút. Xem trang Nạp, rút, tab Khuyến mãi.`;
    audit('(máy chủ)', 'Nghi bào khuyến mãi', chu); bao?.(`km_nghi:${id}`, true, chu); return id;
  }
  function soi(pid, ngay = false) { // tra ve ma vu nghi neu co
    const cu = nghiCua(pid); if (cu) return cu; if (!ngay && Date.now() - (lanSoi.get(pid) ?? 0) < 5000) { conSoi.add(pid); return null; }
    lanSoi.set(pid, Date.now()); if (lanSoi.size > 5000) lanSoi.clear();
    const r = timNghi(pid); return r && moNghi(r.kieu, [pid, ...r.ds], r);
  }

  // ===== Nhan khuyen mai cho mot khoan nap =====
  const ctDs = () => q('SELECT * FROM nr_km_ct ORDER BY bat DESC, id DESC').all(), daNhan = (km, pid) => q('SELECT COUNT(*) n FROM nr_km WHERE km = ? AND (?2 IS NULL OR pid = ?2)').get(km, pid ?? null).n;
  const coHan = (ct, t = Date.now()) => ct.bat && (!ct.tu || ngayCua(t) >= ct.tu) && (!ct.den || ngayCua(t) <= ct.den);
  const hopLe = (ct, pid, nap, luc) => coHan(ct, luc) && ct.bat && nap >= ct.min && thuongCua(ct, nap) > 0 && daNhan(ct.id, pid) < ct.lan && daNhan(ct.id) < ct.suat;
  // Vi sao khoan nap nay khong nhan khuyen mai duoc nua; null la duoc
  function vuongNap(p, x) {
    if (x.at < Date.now() - HAN_NHAN) return 'Chỉ nhận khuyến mãi trong 24 giờ sau khi nạp.';
    if (dangKhoa(q, p.id)) return 'Bạn đang tự khóa đặt cược nên không nhận khuyến mãi được.';
    if (co('dtk_khoa') && q('SELECT 1 FROM dtk_khoa WHERE pid = ?').get(p.id)) return 'Phần thưởng của tài khoản này đang bị khóa. Liên hệ hỗ trợ.';
    if (nghiCua(p.id)) return 'Khuyến mãi của bạn đang được xem xét, chưa nhận thêm được.';
    if (q("SELECT 1 FROM nr_rut r LEFT JOIN nr_rut_xl x ON x.rut = r.id WHERE r.pid = ? AND r.at >= ? AND COALESCE(x.kq, 'duyet') = 'duyet'").get(p.id, x.at)) return 'Đã rút chip sau khi nạp nên khoản này không nhận khuyến mãi được.';
    if (conCua(p) < Math.floor(x.chip)) return 'Số chip còn lại ít hơn khoản nạp nên khoản này không nhận khuyến mãi được.';
    if (co('choi_do') && q("SELECT 1 FROM choi_do WHERE pid = ? AND tao = ? AND json_extract(g, '$.van') IS NOT NULL").get(p.id, p.created)) return 'Còn ván đang dở'; // van nhieu buoc, me ca: xong moi vao so nen cuoc truoc luc nhan se bi tinh cho khuyen mai
    if (co('pb_coc') && q('SELECT 1 FROM pb_coc WHERE pid = ?').get(p.id)) return 'Còn ván đang dở'; // phong choi chung (dev/phong.js)
    if (co('lv_ngoai') && q('SELECT 1 FROM lv_ngoai WHERE pid = ? AND tra IS NULL AND huy = 0 AND dat > 0').get(p.id)) return 'Còn ván đang dở'; // casino ngoai: hang cho khong biet cuoc dat luc nao
    return null;
  }
  // Dau cua dieu dang hien cho nguoi choi: quan tri sua ngay truoc luc bam nhan thi khong bi gan dieu kien khac
  const dauXem = (ct, k) => crypto.createHash('sha256').update(JSON.stringify([ct.pt, ct.tran, ct.tile, ct.tinh, !!ct.don, k.congDon])).digest('hex').slice(0, 16);
  const khoanNap = (pid, gd) => q("SELECT gd, at, chip FROM nr_xl WHERE gd = ? AND pid = ? AND kq = 'cong'").get(gd, pid);
  const ctCong = ct => ({ id: ct.id, ten: ct.ten, pt: ct.pt, tran: ct.tran, min: ct.min, tu: ct.tu, den: ct.den, tile: ct.tile, tinh: ct.tinh, don: !!ct.don });
  function cuaNguoi(p, req) {
    const conLuot = x => xm.luot(p.id, x.id) < x.lan; // da nhan bang tai khoan da xoa thi khong hien nua
    const k = cau(), ct = ctDs().filter(x => x.bat), ds = dangCua(p.id);
    const nap = q("SELECT gd, at, chip FROM nr_xl WHERE pid = ? AND kq = 'cong' AND at > ? AND NOT EXISTS (SELECT 1 FROM nr_km k WHERE k.gd = nr_xl.gd) ORDER BY gd DESC LIMIT 5").all(p.id, Date.now() - HAN_NHAN);
    return {
      congDon: k.congDon, xm: xm.cua(p.id, req), ct: ct.filter(x => coHan(x) && conLuot(x) && daNhan(x.id) < x.suat).map(ctCong),
      cho: nap.map(x => ({ gd: x.gd, at: x.at, chip: Math.floor(x.chip), vuong: vuongNap(p, x), ds: ct.filter(c => hopLe(c, p.id, x.chip, x.at) && conLuot(c)).map(c => ({ ...ctCong(c), thuong: thuongCua(c, x.chip), dau: dauXem(c, k) })).sort((a, b) => b.thuong - a.thuong) })).filter(x => x.ds.length),
      dang: ds.map(x => ({ id: x.id, ten: x.ten, thuong: x.thuong, nap: x.nap, can: x.can, da: x.da })), tranVan: tranVan(ds, k), duoc: duocRut(p.id), nghi: !!nghiCua(p.id),
      xong: q("SELECT k.id, c.ten, k.thuong, k.tt, k.xong FROM nr_km k JOIN nr_km_ct c ON c.id = k.km WHERE k.pid = ? AND k.tt <> 'dang' ORDER BY k.xong DESC, k.id DESC LIMIT 10").all(p.id),
      khongTinh: TRO.filter(t => (k.tyLe[t] ?? 100) === 0).map(ten), motPhan: TRO.filter(t => (k.tyLe[t] ?? 100) > 0 && (k.tyLe[t] ?? 100) < 100).map(t => ({ ten: ten(t), pt: k.tyLe[t] })),
    };
  }
  const ten = t => qt.tenTro[t] ?? t;

  // ===== Quan tri =====
  const bamCau = k => crypto.createHash('sha256').update(JSON.stringify(k)).digest('hex').slice(0, 24);
  const dau = ct => crypto.createHash('sha256').update(JSON.stringify(COT.map(k => ct[k]))).digest('hex'), motCt = id => (Number.isSafeInteger(id) && q('SELECT * FROM nr_km_ct WHERE id = ?').get(id)) || loi(404, 'Không có khuyến mãi này.');
  const laNgay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().slice(0, 10) === s;
  function docCt(x) {
    const t = typeof x?.ten === 'string' ? x.ten.normalize('NFKC').replace(/\s+/g, ' ').trim() : '';
    if (t.length < 3 || t.length > 60 || /[<>]/.test(t)) loi(400, 'Tên khuyến mãi từ 3 đến 60 ký tự.');
    if (!nguyen(x.pt, 1, 500)) loi(400, 'Phần trăm thưởng là số nguyên từ 1 đến 500.');
    if (!nguyen(x.tran, 1, TRAN_MAX)) loi(400, 'Trần thưởng phải là số chip nguyên từ 1.');
    if (!nguyen(x.min, 1, TRAN_MAX)) loi(400, 'Mức nạp tối thiểu phải là số chip nguyên từ 1.');
    if (![x.tu, x.den].every(d => d === '' || laNgay(d)) || (x.tu && x.den && x.tu > x.den)) loi(400, 'Ngày bắt đầu, kết thúc không hợp lệ.');
    if (!(typeof x.tile === 'number' && x.tile >= .1 && x.tile <= 100 && Math.abs(x.tile * 10 - Math.round(x.tile * 10)) < 1e-9)) loi(400, 'Tỉ lệ cược từ 0,1 đến 100, lẻ nhiều nhất một chữ số.');
    if (!['ca', 'thuong'].includes(x.tinh) || typeof x.don !== 'boolean' || typeof x.bat !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
    if (!nguyen(x.lan, 1, 1000) || !nguyen(x.suat, 1, 1e6)) loi(400, 'Số lần mỗi người từ 1 đến 1.000, tổng số suất từ 1 đến 1.000.000.');
    if (!Number.isSafeInteger(x.suat * x.tran)) loi(400, 'Tổng chip có thể phát quá lớn.');
    return { ten: t, pt: x.pt, tran: x.tran, min: x.min, tu: x.tu, den: x.den, tile: x.tile, tinh: x.tinh, don: +x.don, lan: x.lan, suat: x.suat, bat: +x.bat };
  }
  function docCau(x) {
    if (typeof x.congDon !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
    if (!nguyen(x.tranPt, 1, 100)) loi(400, 'Trần cược mỗi ván là số nguyên từ 1 đến 100 phần trăm.');
    if (!(x.tranChip === 0 || nguyen(x.tranChip, 100, TRAN_MAX))) loi(400, 'Trần cược mỗi ván bằng chip là 0 hoặc từ 100.');
    if (!x.tyLe || !TRO.every(t => nguyen(x.tyLe[t], 0, 100))) loi(400, 'Tỉ lệ tính cược từng trò là số nguyên từ 0 đến 100 phần trăm.');
    if (!x.nghi || !Object.entries(NGHI_HAN).every(([i, [a, b]]) => nguyen(x.nghi[i], a, b))) loi(400, 'Ngưỡng nghi vấn ngoài khoảng cho phép.');
    return { congDon: x.congDon, tranPt: x.tranPt, tranChip: x.tranChip, tyLe: Object.fromEntries(TRO.map(t => [t, x.tyLe[t]])), nghi: Object.fromEntries(Object.keys(NGHI_HAN).map(i => [i, x.nghi[i]])) };
  }
  const phang = k => ({ congDon: k.congDon, tranPt: k.tranPt, tranChip: k.tranChip, ...Object.fromEntries(TRO.map(t => ['tyLe.' + t, k.tyLe[t] ?? 100])), ...Object.fromEntries(Object.entries(k.nghi).map(([i, v]) => ['nghi.' + i, v])) });
  const tt = { cho: 'Chờ xem', bo: 'Đã bỏ nghi', dung: 'Đã xác nhận' };
  const nghiDs = () => q("SELECT * FROM nr_km_nghi ORDER BY tt = 'cho' DESC, id DESC LIMIT 60").all().map(n => ({
    ...n, nd: JSON.parse(n.nd), ten: KIEU[n.kieu], ttTen: tt[n.tt],
    tv: q('SELECT pid FROM nr_km_tv WHERE nghi = ? ORDER BY rowid').all(n.id).map(({ pid }) => ({ pid, ten: tenNg(pid), dang: dangCua(pid).map(x => ({ ten: x.ten, thuong: x.thuong, da: x.da, can: x.can })), giu: q('SELECT COUNT(*) n FROM nr_km_cho WHERE pid = ?').get(pid).n, rut: q('SELECT TOTAL(chip) n FROM nr_rut r WHERE pid = ? AND NOT EXISTS (SELECT 1 FROM nr_rut_xl x WHERE x.rut = r.id)').get(pid).n })),
  }));
  const routes = {
    ...xm.routes,
    // gd: khoan nap; ds: cac khuyen mai duoc chon. Moi khoan nap nhan mot lan: gui lai dung danh sach cu thi tra ket qua cu
    'POST /api/nr/km/nhan': player(1024, c => {
      dung(c); const { gd, ds, dau: thay } = c.body, p = c.player;
      if (Object.keys(c.body).some(k => !['uid', 'gd', 'ds', 'dau'].includes(k)) || !Array.isArray(ds) || !ds.length || ds.length > 20 || !ds.every(Number.isSafeInteger) || new Set(ds).size !== ds.length) loi(400, 'Chọn ít nhất một khuyến mãi.');
      const x = Number.isSafeInteger(gd) && khoanNap(p.id, gd); if (!x) loi(404, 'Không có khoản nạp này.');
      const cu = q('SELECT km FROM nr_km WHERE gd = ?').all(gd).map(y => y.km);
      if (cu.length) { if (cu.length === ds.length && cu.every(i => ds.includes(i))) return { trung: true }; loi(409, 'Khoản nạp này đã nhận khuyến mãi rồi.'); }
      lim.take(`nrk:${p.id}`, 30, 600000);
      const v = vuongNap(p, x); if (v) loi(400, v);
      const nap = Math.floor(x.chip), ct = ds.map(motCt); for (const y of ct) if (!hopLe(y, p.id, nap, x.at)) loi(409, 'Khuyến mãi này không còn nhận được.');
      if (thay !== undefined && !(Array.isArray(thay) && thay.length === ct.length && ct.every((y, i) => thay[i] === dauXem(y, cau())))) loi(409, 'Khuyến mãi vừa đổi. Xem lại điều kiện rồi nhận.');
      const may = xm.kiem(c, p, ct);
      xuLy(p.id); // van da xong truoc luc nhan thuoc ve khuyen mai cu
      // Lan doc do vua mo vu nghi: hang con nguyen, nhan luc nay thi van cu se tinh cho khuyen mai moi. Loi o day lui ca vu nghi nen ghi lai o giao dich sau
      if (nghiCua(p.id)) { setImmediate(() => { try { store.tx(() => soi(p.id, true)); } catch {} }); loi(400, 'Khuyến mãi của bạn đang được xem xét, chưa nhận thêm được.'); }
      const luc = Date.now(), k = cau(), th = ct.map(y => thuongCua(y, nap)), can = tinhCan(ct.map((y, i) => ({ thuong: th[i], tile: y.tile, tinh: y.tinh, don: !!y.don })), nap, k.congDon);
      const goi = q(`SELECT ${vonGoi('?1')} n`).get(p.id).n, con = Math.max(0, conCua(getPlayer(p.id), goi) - nap); // von trong goi dau tu la chip cua minh, se quay ve vi
      q('INSERT INTO nr_km_dot(pid, duoc, tu) VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET duoc = excluded.duoc').run(p.id, con, luc); // tu: luc bat dau giu, khong doi khi nhan them
      ct.forEach((y, i) => q("INSERT INTO nr_km(gd, pid, km, nap, thuong, can, da, tt, tu) VALUES(?, ?, ?, ?, ?, ?, 0, 'dang', ?)").run(gd, p.id, y.id, nap, th[i], can[i], luc));
      xm.ghiNhan(p.id, may, ds); kiemMang(p.id, ds, luc); Object.assign(p, getPlayer(p.id));
      return { trung: false, can: can.reduce((a, b) => a + b, 0) };
    }),
    // Tao, sua. them: so chip co the phat tang them, tinh vao han muc va nguong nguoi thu hai nhu ma khuyen mai (khuyenmai.js)
    'POST /api/admin/nr/km': viec([], c => {
      const cu = c.body.id != null ? motCt(c.body.id) : null, o = docCt(c.body);
      if (cu && c.body.cu !== undefined && c.body.cu !== dau(cu)) loi(409, 'Khuyến mãi này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      let id = cu?.id;
      if (cu) q(`UPDATE nr_km_ct SET ${COT.map(k => k + ' = ?').join(', ')} WHERE id = ?`).run(...COT.map(k => o[k]), id);
      else { if (q('SELECT COUNT(*) n FROM nr_km_ct').get().n >= 200) loi(400, 'Tối đa 200 khuyến mãi.'); id = Number(q(`INSERT INTO nr_km_ct(${COT.join(', ')}, at) VALUES(${COT.map(() => '?').join(', ')}, ?)`).run(...COT.map(k => o[k]), Date.now()).lastInsertRowid); }
      const m = motCt(id), chua = q('SELECT TOTAL(thuong) n FROM nr_km WHERE km = ?').get(id).n + Math.max(0, m.suat - daNhan(id)) * m.tran, them = m.bat ? Math.max(0, chua - m.phat) : 0;
      if (them) q('UPDATE nr_km_ct SET phat = ? WHERE id = ?').run(chua, id);
      audit(c.admin.name, cu ? 'Sửa khuyến mãi nạp' : 'Tạo khuyến mãi nạp', `#${id} ${o.ten}: ${cu ? COT.filter(k => cu[k] !== o[k]).map(k => `${k}: ${cu[k]} → ${o[k]}`).join('; ') || 'không đổi gì' : JSON.stringify(o)}`);
      return { id, them };
    }, { dem: (c, r) => r.them, lenh: { so: (c, r) => r.them, nhan: () => 'sk', mota: c => `${c.body.id != null ? 'Sửa' : 'Tạo'} khuyến mãi nạp "${String(c.body.ten).trim()}": thưởng ${c.body.pt}%, tối đa ${so(c.body.tran)} chip × ${so(c.body.suat)} suất, phần tăng thêm`, xin: c => { if (c.body.id != null) c.body.cu ??= dau(motCt(c.body.id)); } } }),
    'POST /api/admin/nr/kmcau': viec([], c => {
      if (c.body.cu !== undefined && c.body.cu !== bamCau(cau())) loi(409, 'Phần này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      const r = reason(c), moi = docCau(c.body), a = phang(cau()), b = phang(moi);
      q('UPDATE nr_km_cho SET cau = ? WHERE cau IS NULL').run(JSON.stringify(cau())); // van da xong ma chua doc (dang nghi) giu luat luc choi
      q('UPDATE nr_km_cau SET json = ?').run(JSON.stringify(moi));
      audit(c.admin.name, 'Đổi luật khuyến mãi nạp', `${Object.keys(b).filter(i => a[i] !== b[i]).map(i => `${i}: ${a[i]} → ${b[i]}`).join('; ') || 'không đổi gì'}. Lý do: ${r}`);
      return {};
    }),
    // dung: false bo nghi, tinh lai du cac van da giu. true: xac nhan, bo thuong CHUA tra cua nhung nguoi trong huy; tien nap va chip trong vi giu nguyen
    'POST /api/admin/nr/kmnghi': viec([], c => {
      const r = reason(c), { id, dung: d, huy = [], coTinh = false } = c.body, n = Number.isSafeInteger(id) && q('SELECT * FROM nr_km_nghi WHERE id = ?').get(id); if (!n) loi(404, 'Không có vụ nghi này.');
      if (n.tt !== 'cho') loi(409, 'Vụ này đã xử lý rồi.'); const tv = q('SELECT pid FROM nr_km_tv WHERE nghi = ?').all(id).map(x => x.pid);
      if (typeof d !== 'boolean' || typeof coTinh !== 'boolean' || !Array.isArray(huy) || !huy.every(p => tv.includes(p))) loi(400, 'Dữ liệu không hợp lệ'); if (d && !huy.length) loi(400, 'Chọn ít nhất một tài khoản để bỏ thưởng.');
      q('UPDATE nr_km_nghi SET tt = ?, ai = ?, xong = ?, lydo = ? WHERE id = ?').run(d ? 'dung' : 'bo', c.admin.name, Date.now(), r, id); let bo = 0; const lan = [];
      if (d) for (const p of new Set(huy)) {
        for (const x of dangCua(p)) bo += x.thuong; q("UPDATE nr_km SET tt = 'huy', xong = ? WHERE pid = ? AND tt = 'dang'").run(Date.now(), p); q('DELETE FROM nr_km_dot WHERE pid = ?').run(p);
        if (coTinh) { const b = xm.baoCoTinh(p, n); lan.push(`#${p} ${b.dem ? `lần ${b.lan}` : `cùng đợt với lần ${b.lan}, không đếm thêm`}${b.khoa ? ', đã khóa' : ''}`); }
      }
      xm.xongVu(); for (const p of tv) xuLy(p);
      audit(c.admin.name, d ? 'Xác nhận bào khuyến mãi' : 'Bỏ nghi bào khuyến mãi', `Vụ #${id}: ${tv.map(p => `${tenNg(p)} (#${p})`).join(', ')}${d ? `. Bỏ ${so(bo)} chip thưởng chưa trả của ${huy.map(p => '#' + p).join(', ')}` : ''}${lan.length ? `. Cố tình: ${lan.join('; ')}` : ''}. Lý do: ${r}`);
      return { bo };
    }),
    'GET /api/admin/nr/km': viec([], c => {
      const k = cau();
      return { sua: c.admin.co('POST nr/km'), duyet: c.admin.co('POST nr/kmnghi'), cau: { ...k, tyLe: Object.fromEntries(TRO.map(t => [t, k.tyLe[t] ?? 100])) }, cuCau: bamCau(k), han: NGHI_HAN, tro: TRO.map(t => ({ id: t, ten: ten(t) })), ds: ctDs().map(x => ({ ...x, cu: dau(x), nhan: daNhan(x.id), dang: q("SELECT COUNT(*) n FROM nr_km WHERE km = ? AND tt = 'dang'").get(x.id).n, tra: q("SELECT TOTAL(thuong) n FROM nr_km WHERE km = ? AND tt = 'tra'").get(x.id).n })), nghi: nghiDs(), ...xm.quanTri() };
    }),
  };
  // Quan tri chuyen chip giua hai tai khoan: phan dang ngam trong dieu kien khong duoc dua sang tai khoan khac. Sua o day de tep cua LIVE khong doi
  const chuyen = qt.routes?.['POST /api/admin/qt/chuyen'];
  if (chuyen) routes['POST /api/admin/qt/chuyen'] = { ...chuyen, fn: c => {
    const p = Number.isSafeInteger(c.body.tu) ? c.body.tu : null, truoc = p === null ? null : duocRut(p), r = chuyen.fn(c); // goi lenh goc truoc: gui trung phai tra ket qua cu
    if (truoc !== null && c.body.dv === 'chip' && !r.trung) { if (c.body.so > truoc) loi(400, `Tài khoản gửi đang có khuyến mãi nạp chưa xong, chỉ chuyển được ${so(truoc)} chip.`); congDuoc(p, -c.body.so); }
    return r;
  } };

  // Cung thiet bi: xacminhkm.js cho hai nguoi, tu nguoi thu ba thi khong nhan. Cung mang (nha, quan, ky tuc xa): tu 3 tai khoan thi bao, khong giu
  function kiemMang(pid, ds, luc) {
    const mang = q(`SELECT DISTINCT pid FROM nr_km WHERE km IN (${ds.map(() => '?').join(', ')}) AND pid <> ? AND tu > ? AND tt <> 'huy'`).all(...ds, pid, luc - CUA_SO).map(x => x.pid).filter(b => chungMang(pid, b));
    if (mang.length >= 2) bao?.(`km_mang:${pid}`, false, `${mang.length + 1} tài khoản cùng mạng nhận cùng khuyến mãi nạp trong 30 ngày: ${[pid, ...mang].slice(0, 10).map(x => '#' + x).join(', ')}. Chưa giữ gì, chỉ báo để xem.`);
  }
  // Don vi cu: khuyen mai tao truoc moc giu muc toi thieu va tran thuong theo gia tri tien cu. Lam MOT LAN; so nao quan tri da sua sau moc (nhat ky) thi da la don vi moi, giu nguyen.
  // phat (so chip da duyet phat) ha theo, de nang tran lai van phai dem nhu phat them. Khoan da nhan (nr_km) giu nguyen
  if (doiCu && !q("SELECT 1 FROM nr_co WHERE ma = 'km-dong'").get()) store.tx(() => {
    const cu = doiCu();
    if (cu) for (const x of q('SELECT * FROM nr_km_ct WHERE at < ?').all(cu.moc)) {
      const sua = q("SELECT detail FROM audit WHERE action = 'Sửa khuyến mãi nạp' AND at >= ? AND detail LIKE ?").all(cu.moc, `#${x.id} %`).map(y => y.detail + ';');
      const doi = c => sua.some(y => y.includes(` ${c}: `) && y.includes(` → ${x[c]};`)) ? x[c] : Math.max(1, Math.round(x[c] * cu.he)), tran = doi('tran');
      q('UPDATE nr_km_ct SET min = ?, tran = ?, phat = ? WHERE id = ?').run(doi('min'), tran, tran === x.tran ? x.phat : Math.min(x.phat, q('SELECT TOTAL(thuong) n FROM nr_km WHERE km = ?').get(x.id).n + Math.max(0, x.suat - daNhan(x.id)) * tran), x.id);
    }
    q("INSERT INTO nr_co VALUES('km-dong')").run();
  });
  const hen = setInterval(docHet, 1000); hen.unref?.();
  return {
    routes, cuaNguoi, docHet, xuLy, soi, timNghi,
    // naprut.js goi
    daNap: (pid, chip) => congDuoc(pid, chip), // nap them ma khong nhan khuyen mai: khong bi dieu kien cuoc, rut duoc
    vuongRut(pid, chip) { const d = duocRut(pid); if (d !== null && chip > d) loi(400, `Đang có khuyến mãi nạp chưa xong: lúc này rút được nhiều nhất ${so(d)} chip. Phần còn lại rút được khi xong hết điều kiện.`); },
    daRut: (pid, chip) => congDuoc(pid, -chip), traRut: (pid, chip) => congDuoc(pid, chip),
    // Truoc khi duyet lenh rut: dang nghi thi giu. Vu vua thay phai ghi o giao dich sau, vi loi o day lui ca giao dich nay
    vuongDuyet(pid) {
      if (getPlayer(pid).locked) loi(409, 'Tài khoản này đang bị khóa nên không duyệt rút được. Gỡ khóa trước, hoặc từ chối để trả chip về ví.');
      const cu = nghiCua(pid); if (cu) loi(409, `Người chơi này đang có vụ nghi bào khuyến mãi #${cu}. Xem và xử lý ở tab Khuyến mãi trước.`);
      if (timNghi(pid)) { setImmediate(() => { try { store.tx(() => soi(pid, true)); } catch {} }); loi(409, 'Vừa thấy dấu hiệu bào khuyến mãi ở người chơi này nên lệnh rút được giữ lại. Xem tab Khuyến mãi.'); }
    },
    dong() { clearInterval(hen); xm.dong(); try { docHet(); } catch {} },
  };
}
// Von con nam trong cac goi dau tu cua mot nguoi (dautu.js), khong tinh lai; goi lo thi chi tinh phan se tra ve
const vonGoi = pid => `COALESCE((SELECT SUM(MAX(0, MIN(m.gia, m.ky * m.moiKy + m.cuoi) - COALESCE((SELECT SUM(t.so) FROM dt_tra t WHERE t.mua = m.id), 0))) FROM dt_mua m WHERE m.pid = ${pid}), 0)`;
// Bang tao o day, dkcuoc.js goi truoc khi tao trigger
function taoBang(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS nr_km_ct(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, pt INTEGER NOT NULL, tran INTEGER NOT NULL, min INTEGER NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, tile REAL NOT NULL, tinh TEXT NOT NULL, don INTEGER NOT NULL, lan INTEGER NOT NULL, suat INTEGER NOT NULL, bat INTEGER NOT NULL, phat INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
  CREATE TABLE IF NOT EXISTS nr_km_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS nr_km(id INTEGER PRIMARY KEY AUTOINCREMENT, gd INTEGER NOT NULL, pid INTEGER NOT NULL, km INTEGER NOT NULL, nap INTEGER NOT NULL, thuong INTEGER NOT NULL, can INTEGER NOT NULL, da INTEGER NOT NULL, tt TEXT NOT NULL CHECK(tt IN ('dang', 'tra', 'huy')), tu INTEGER NOT NULL, xong INTEGER, UNIQUE(gd, km));
  CREATE INDEX IF NOT EXISTS nr_km_pid ON nr_km(pid, tt);
  CREATE INDEX IF NOT EXISTS nr_km_km ON nr_km(km, pid);
  CREATE TABLE IF NOT EXISTS nr_km_dot(pid INTEGER PRIMARY KEY, duoc INTEGER NOT NULL, tu INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS nr_km_cho(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, tro TEXT NOT NULL, van INTEGER, cua TEXT, dat INTEGER NOT NULL, tra INTEGER NOT NULL, cau TEXT);
  CREATE INDEX IF NOT EXISTS nr_km_cho_pid ON nr_km_cho(pid, id);
  CREATE TABLE IF NOT EXISTS nr_km_nghi(id INTEGER PRIMARY KEY AUTOINCREMENT, luc INTEGER NOT NULL, kieu TEXT NOT NULL, nd TEXT NOT NULL, tt TEXT NOT NULL, ai TEXT, xong INTEGER, lydo TEXT);
  CREATE TABLE IF NOT EXISTS nr_km_tv(nghi INTEGER NOT NULL, pid INTEGER NOT NULL, PRIMARY KEY(nghi, pid));
  CREATE INDEX IF NOT EXISTS nr_km_tv_pid ON nr_km_tv(pid);`);
  // Kho DEV mo tu truoc chua co hai cot nay
  const co = (b, c) => db.prepare('SELECT 1 FROM pragma_table_info(?) WHERE name = ?').get(b, c);
  if (!co('nr_km_cho', 'cau')) db.exec('ALTER TABLE nr_km_cho ADD COLUMN cau TEXT');
  if (!co('nr_km_dot', 'tu')) db.exec('ALTER TABLE nr_km_dot ADD COLUMN tu INTEGER NOT NULL DEFAULT 0');
  db.exec("UPDATE nr_km_dot SET tu = COALESCE((SELECT MIN(tu) FROM nr_km WHERE pid = nr_km_dot.pid AND tt = 'dang'), 0) WHERE tu = 0"); // chay moi lan mo: tat may giua hai lenh van dien du
}
module.exports = { gan, taoBang, vonGoi, tinhCan, thuongCua, CAU, TY_LE, TRO, KIEU, RUT_SOM };
