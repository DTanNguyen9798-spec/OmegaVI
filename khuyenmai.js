// Ma khuyen mai theo cap dai ly, va bao cao nhanh cua dai ly. CHI ban DEV (server.js gan).
// Khong phai he rieng: ma doi o dung o "Nhap ma" san co (POST /api/code), di qua claim() cua server.js, ghi claims va sk_nhan nhu ma su kien.
// Quan tri tao BO MA (phan thuong, han muc, cap dai ly duoc dung). Dai ly tao ma trong bo, khong vuot han muc; quan tri thay va khoa duoc tat ca.
const crypto = require('node:crypto'), { dangKhoa } = require('./dev/gioihan.js');
const CHU = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', NGAY = 864e5;
const TEP = { '/daily.html': 'daily.html', '/daily-web.js': 'daily-web.js', '/qt-khuyenmai.html': 'qt-khuyenmai.html', '/qt-khuyenmai.js': 'qt-khuyenmai.js', '/gioithieu.css': 'gioithieu.css' };
const THUONG = ['chip', 'point', 'spin'];
const ngayCua = t => new Date(t).toLocaleDateString('sv');
const lui = (d, n) => { const a = new Date(`${d}T12:00:00`); a.setDate(a.getDate() - n); return a.toLocaleDateString('sv'); };
const moc = (d, cong = 0) => { const a = new Date(`${d}T00:00:00`); a.setDate(a.getDate() + cong); return a.getTime(); };
const laNgay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v));

function gan({ store, Err, player, admin, getPlayer, reason, cfg, them, qt, bao, canDuyet }) {
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); }, gt = them.find(x => x.cau);
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS km_bo(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, reward TEXT NOT NULL, amount INTEGER NOT NULL, luot INTEGER NOT NULL, moiDaiLy INTEGER NOT NULL, tong INTEGER NOT NULL, moiNguoi INTEGER NOT NULL, tu TEXT NOT NULL, den TEXT NOT NULL, chiNhanh INTEGER NOT NULL, bat INTEGER NOT NULL, caps TEXT NOT NULL, dl TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS km_ma(ma TEXT PRIMARY KEY, bo INTEGER NOT NULL, chu INTEGER, nhan INTEGER, luot INTEGER NOT NULL, han TEXT NOT NULL, khoa INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS km_ma_bo ON km_ma(bo, chu);
    CREATE TABLE IF NOT EXISTS km_dl(pid INTEGER PRIMARY KEY, chon INTEGER NOT NULL DEFAULT 0, khoa INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS km_dung(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, pid INTEGER NOT NULL, ma TEXT NOT NULL, bo INTEGER NOT NULL, chu INTEGER, reward TEXT NOT NULL, amount INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS km_dung_at ON km_dung(at);
    CREATE INDEX IF NOT EXISTS km_dung_pid ON km_dung(pid, bo);
    CREATE TABLE IF NOT EXISTS km_nk(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, vai TEXT NOT NULL, ai TEXT NOT NULL, viec TEXT NOT NULL, bo INTEGER, ma TEXT, nd TEXT NOT NULL);
    ${['km_dung', 'km_nk'].map(chiThem).join('\n')}`);
  // tinh: so luot nhan cua bo da tinh vao han muc va muc can nguoi thu hai duyet. Bo co truoc cot nay la 0
  if (!q("SELECT 1 FROM pragma_table_info('km_bo') WHERE name = 'tinh'").get()) db.exec('ALTER TABLE km_bo ADD COLUMN tinh INTEGER NOT NULL DEFAULT 0');
  const nk = (vai, ai, viec, bo, ma, nd = '') => q('INSERT INTO km_nk(at, vai, ai, viec, bo, ma, nd) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), vai, ai, viec, bo, ma, nd);
  const ten = pid => pid == null ? null : q('SELECT name FROM players WHERE id = ?').get(pid)?.name ?? `#${pid}`;
  const tim = v => { const p = typeof v === 'string' && q("SELECT id FROM players WHERE key = ? AND loai = 'nguoi'").get(v.normalize('NFKC').trim().toLowerCase()); if (!p) loi(404, `Không thấy người chơi ${typeof v === 'string' ? v.slice(0, 30) : 'này'}.`); return p.id; };
  const bo = id => { const b = Number.isSafeInteger(id) && q('SELECT * FROM km_bo WHERE id = ?').get(id); if (!b) loi(404, 'Không có bộ mã này.'); return { ...b, caps: JSON.parse(b.caps), dl: JSON.parse(b.dl) }; };

  // Nhat ky chi giu ma so (#id), ten tra luc doc: xoa tai khoan thi ten khong con sot trong so chi them
  const theoMa = s => s.replace(/#(\d+)/g, (_, id) => ten(Number(id)));
  // Dong cua quan tri co chu tu go (ly do, ten bo): chi doi ma so o cho may chu ghi. Ten nguoi choi khong co dau # nen dong cu khong bi nham
  const hienTen = d => d.vai !== 'qt' ? { ...d, ai: theoMa(d.ai), nd: theoMa(d.nd) } : d.viec === 'Tạo mã' ? { ...d, nd: theoMa(d.nd) } : d.viec === 'Đổi quyền đại lý' ? { ...d, nd: d.nd.replace(/^#\d+(?=: )/, theoMa) } : d;

  // ---- Dai ly va nhanh ----
  const capCua = pid => Math.min(q('SELECT cap FROM gt_tv WHERE pid = ?').get(pid)?.cap ?? 0, gt.cau().cap.length - 1);
  const tinhTrang = pid => q('SELECT chon, khoa FROM km_dl WHERE pid = ?').get(pid) ?? { chon: 0, khoa: 0 };
  // Dai ly: dat cap tu bac 1 tro len, hoac duoc quan tri chi dinh
  const laDaiLy = pid => !!tinhTrang(pid).chon || capCua(pid) >= 1;
  // Dai ly tao ma rieng cho ai. Moi ly do tu choi cung mot cau, de dai ly khong biet nguoi do dang tu khoa cuoc
  const nhanDuoc = (b, chu, pid) => trongNhanh(chu, pid) && !dangKhoa(q, pid) && !q('SELECT locked FROM players WHERE id = ?').get(pid).locked && !q('SELECT nghi FROM gt_tv WHERE pid = ?').get(pid)?.nghi && q('SELECT COUNT(*) n FROM km_dung WHERE pid = ? AND bo = ?').get(pid, b.id).n < b.moiNguoi;
  const duocDung = (b, pid) => laDaiLy(pid) && !tinhTrang(pid).khoa && (b.dl.includes(pid) || b.caps.includes(capCua(pid)));
  // Ca nhanh duoi pid: [{ pid, tang }], theo cay hien tai
  function nhanh(pid) {
    const ds = [], thay = new Set([pid]); let lop = [pid];
    for (let tang = 1; lop.length && tang <= 50; tang++) {
      const sau = [];
      for (const x of lop) for (const { pid: y } of q('SELECT pid FROM gt_tv WHERE cha = ? ORDER BY pid').all(x)) if (!thay.has(y)) { thay.add(y); sau.push(y); ds.push({ pid: y, tang }); }
      lop = sau;
    }
    return ds;
  }
  const trongNhanh = (chu, pid) => { const thay = new Set(); for (let x = pid; x != null && !thay.has(x); x = q('SELECT cha FROM gt_tv WHERE pid = ?').get(x)?.cha) { thay.add(x); if (x !== pid && x === chu) return true; } return false; };

  // ---- Doi ma: server.js goi khi ma khong thuoc khuyen mai su kien ----
  function timMa(ma, c) {
    const m = /^[A-Z0-9]{4,20}$/.test(ma) && q('SELECT * FROM km_ma WHERE ma = ?').get(ma);
    const sai = () => { const ai = `#${c.player.id}`; setImmediate(() => { try { nk('nguoi', ai, 'Nhập mã sai', m ? m.bo : null, ma.slice(0, 20), 'Mã không có, đã khóa, hết hạn hay không dành cho người này'); } catch {} }); return null; };
    if (!m || m.khoa) return sai();
    const b = bo(m.bo), nay = ngayCua(Date.now()), pid = c.player.id;
    if (!b.bat || (b.tu && nay < b.tu) || (b.den && nay > b.den) || (m.han && nay > m.han)) return sai();
    if (m.nhan != null && m.nhan !== pid) return sai();
    if (m.chu != null && (m.chu === pid || tinhTrang(m.chu).khoa || q('SELECT locked FROM players WHERE id = ?').get(m.chu)?.locked || (b.chiNhanh && !trongNhanh(m.chu, pid)) || q('SELECT nghi FROM gt_tv WHERE pid = ?').get(pid)?.nghi)) return sai();
    if (q('SELECT COUNT(*) n FROM km_dung WHERE pid = ? AND bo = ?').get(pid, b.id).n >= b.moiNguoi) loi(400, 'Bạn đã dùng hết lượt của bộ mã này.');
    return { id: 'km-' + ma, on: true, type: 'code', title: b.ten, reward: b.reward, amount: b.amount, suat: m.luot, gioihan: 0, code: ma };
  }
  // Goi sau claim() trong cung giao dich
  function daDung(p, c) {
    if (!p.id.startsWith('km-')) return;
    const m = q('SELECT * FROM km_ma WHERE ma = ?').get(p.code);
    q('INSERT INTO km_dung(at, pid, ma, bo, chu, reward, amount) VALUES(?, ?, ?, ?, ?, ?, ?)').run(Date.now(), c.player.id, m.ma, m.bo, m.chu, p.reward, p.amount);
    nk('nguoi', `#${c.player.id}`, 'Đổi mã', m.bo, m.ma, `+${p.amount} ${p.reward}`);
  }

  // ---- Tao ma, dung chung cho quan tri va dai ly ----
  const demMa = (b, chu) => q(`SELECT COUNT(*) n FROM km_ma WHERE bo = ?${chu === undefined ? '' : ' AND chu = ?'}`).get(...chu === undefined ? [b] : [b, chu]).n;
  function taoMa(b, { so, luot, han, chu, nhan }) {
    const nguyen = (v, max, t) => { if (!Number.isSafeInteger(v) || v < 1 || v > max) loi(400, `${t} là số nguyên từ 1 đến ${max}.`); return v; };
    nguyen(so, 200, 'Số mã'); nguyen(luot, b.luot, 'Số lượt mỗi mã');
    if (han !== '' && (!laNgay(han) || han < ngayCua(Date.now()) || (b.den && han > b.den))) loi(400, 'Hạn mã không hợp lệ hoặc dài hơn hạn của bộ.');
    if (demMa(b.id) + so > b.tong) loi(400, `Bộ này chỉ còn ${Math.max(0, b.tong - demMa(b.id))} mã.`);
    const ds = [];
    while (ds.length < so) {
      const ma = Array.from({ length: 10 }, () => CHU[crypto.randomInt(CHU.length)]).join('');
      if (q('SELECT 1 FROM km_ma WHERE ma = ?').get(ma) || cfg().promos.some(x => x.code === ma)) continue;
      q('INSERT INTO km_ma(ma, bo, chu, nhan, luot, han, at) VALUES(?, ?, ?, ?, ?, ?, ?)').run(ma, b.id, chu, nhan, luot, han, Date.now()); ds.push(ma);
    }
    return ds;
  }
  // Suc chua: ma da tao giu so luot cua no, cac ma con duoc tao tinh theo so luot toi da cua bo. Dai ly tao ma trong bo khong lam so nay tang nen khong phai xin
  const luotMa = id => q('SELECT TOTAL(luot) n FROM km_ma WHERE bo = ?').get(id).n, sucChua = b => luotMa(b.id) + Math.max(0, b.tong - demMa(b.id)) * b.luot;
  // Gia mot luot nhan: chip hay diem, luot quay tinh theo o cao nhat (nhu su kien, phongthu.js)
  const giaLuot = b => b.amount * (b.reward === 'spin' ? qt.phat.quayToiDa?.() ?? 100 : 1);
  // Luot quay con co the phat tu moi bo: phat-dev.js tinh them khi nang o cao nhat
  qt.phat.luotKm = () => q("SELECT * FROM km_bo WHERE reward = 'spin'").all().reduce((s, b) => s + b.amount * Math.max(0, sucChua(b) - q('SELECT COUNT(*) n FROM km_dung WHERE bo = ?').get(b.id).n), 0);
  // Dau cua bo: lenh cho duyet khong de len bo vua bi nguoi khac sua hay tat
  const dauBo = b => crypto.createHash('sha256').update(JSON.stringify(COT.map(k => b[k]))).digest('hex'), dongBo = id => q('SELECT * FROM km_bo WHERE id = ?').get(id);
  const vi = n => n.toLocaleString('vi-VN'), DV = { chip: 'chip', point: 'điểm', spin: 'lượt quay' }, lenhKm = mota => ({ dem: (c, r) => r.them, lenh: { so: (c, r) => r.them, nhan: () => 'sk', mota, xin: c => { const x = c.body.bo; if (x?.id != null) x.cu ??= dauBo(dongBo(x.id)); } } }); // 'sk': cong chung mot muc voi moi su kien
  // Moi lan mo may: bo dang bat ma phan con co the phat chua tung duoc tinh (bo co tu truoc cot tinh) toi muc can nguoi thu hai thi tam tat. Bat lai phai qua duyet.
  // Xet ca tong: nhieu bo nho cong lai vuot muc thi tat tu bo lon nhat cho toi khi duoi muc. Bo het han khong phat duoc nua nen khong tinh; keo dai han thi luc sua se tinh
  // Luot chua ai tinh, va con phat duoc that: ma qua han khong dung duoc nua (han khong sua duoc), ma bi khoa van dem vi mo lai duoc
  const conLuot = b => {
    const dung = q('SELECT COUNT(*) n FROM km_dung WHERE bo = ?').get(b.id).n, chua = sucChua(b);
    const qua = q("SELECT TOTAL(MAX(0, m.luot - (SELECT COUNT(*) FROM km_dung d WHERE d.ma = m.ma))) n FROM km_ma m WHERE m.bo = ? AND m.han != '' AND m.han < ?").get(b.id, ngayCua(Date.now())).n;
    return Math.max(0, Math.min(chua - Math.max(b.tinh, dung), chua - qua - dung));
  };
  store.tx(() => {
    const cu = q("SELECT * FROM km_bo WHERE bat = 1 AND (den = '' OR den >= ?)").all(ngayCua(Date.now())).map(b => { const so = conLuot(b) * giaLuot(b); return { b, so, n: so * (b.reward === 'chip' ? 1 : qt.phat.heSoDiem?.() ?? 1) }; }).sort((x, y) => y.n - x.n); // n: quy ra chip nhu phongthu.js
    let tong = cu.reduce((s, x) => s + x.n, 0);
    for (const { b, so, n } of cu) {
      if (tong < canDuyet) break;
      const nd = `Bộ #${b.id} "${b.ten}" có từ trước, còn có thể phát ${vi(so)} ${b.reward === 'chip' ? 'chip' : `điểm (tính là ${vi(n)} chip)`} mà chưa ai duyệt${n < canDuyet ? `, cộng các bộ cũ khác là ${vi(tong)},` : ''} nên đã tạm tắt. Bật lại ở trang Mã khuyến mãi thì phải có người thứ hai duyệt.`;
      q('UPDATE km_bo SET bat = 0 WHERE id = ?').run(b.id); nk('qt', '(máy chủ)', 'Tạm tắt bộ mã', b.id, null, nd); audit('(máy chủ)', 'Tạm tắt bộ mã khuyến mãi', nd); bao(`km_cu:${b.id}`, true, nd); tong -= n;
    }
  });
  const dsMa = (dk, ts, gioiHan = 200, bo_ = 0) => q(`SELECT m.ma, m.bo, b.ten, b.reward, b.amount, m.chu, m.nhan, m.luot, m.han, m.khoa, m.at, (SELECT COUNT(*) FROM km_dung d WHERE d.ma = m.ma) daDung FROM km_ma m JOIN km_bo b ON b.id = m.bo ${dk} ORDER BY m.at DESC, m.ma LIMIT ? OFFSET ?`).all(...ts, gioiHan, bo_).map(x => ({ ...x, chu: ten(x.chu), nhan: ten(x.nhan) }));

  // ---- Khoang ngay ----
  function khoang(c) {
    const f = k => { const v = c.query.get(k) || ''; return laNgay(v) ? v : null; }, den = f('den') || ngayCua(Date.now()), tu = f('tu') || lui(den, 29);
    if (tu > den) loi(400, 'Ngày bắt đầu phải trước ngày kết thúc.');
    if ((moc(den) - moc(tu)) / NGAY > 1100) loi(400, 'Chọn khoảng tối đa 3 năm.');
    return [tu, den];
  }

  // ---- Bao cao nhanh cua mot dai ly ----
  function baoCaoNhanh(goc, tu, den) {
    const ds = nhanh(goc), co = t => !!q("SELECT 1 FROM sqlite_master WHERE name = ?").get(t);
    // Hoi mot lan cho ca nhanh thay vi tung nguoi. CROSS JOIN: di tu danh sach nguoi, tra theo khoa chinh, nhanh nho khong phai quet bang cua moi nguoi
    const ids = JSON.stringify(ds.map(x => x.pid)), trong = 'FROM json_each(?) j CROSS JOIN tro_nguoi t ON t.pid = j.value WHERE t.day BETWEEN ? AND ?';
    const so = new Map(q(`SELECT t.pid, TOTAL(t.dat) dat, TOTAL(t.tra) tra, TOTAL(t.van) van ${trong} GROUP BY t.pid`).all(ids, tu, den).map(x => [x.pid, x]));
    const gop = l => l.reduce((s, x) => { const v = so.get(x.pid) ?? { dat: 0, tra: 0, van: 0 }; s.nguoi++; s.dat += v.dat; s.thu += v.dat - v.tra; s.van += v.van; return s; }, { nguoi: 0, dat: 0, thu: 0, van: 0 });
    const chaCua = new Map(q('SELECT t.pid, t.cha FROM json_each(?) j CROSS JOIN gt_tv t ON t.pid = j.value').all(ids).map(x => [x.pid, x.cha]));
    const con = new Map(); for (const x of ds) { const cha = chaCua.get(x.pid); (con.get(cha) ?? con.set(cha, []).get(cha)).push(x); }
    const duoi = x => [x, ...(con.get(x.pid) ?? []).flatMap(duoi)];
    const dong = x => ({ id: x.pid, ten: ten(x.pid), tang: x.tang, daiLy: laDaiLy(x.pid), rieng: gop([x]), nhanh: gop(duoi(x)), tatCa: q('SELECT TOTAL(dat) n FROM tro_nguoi WHERE pid = ?').get(x.pid).n });
    const theoThang = (moc(den) - moc(tu)) / NGAY > 62, ky = new Map();
    for (const r of q(`SELECT t.day, TOTAL(t.dat) dat, TOTAL(t.tra) tra ${trong} GROUP BY t.day`).all(ids, tu, den)) {
      const k = theoThang ? r.day.slice(0, 7) : r.day, o = ky.get(k) ?? ky.set(k, { ky: k, dat: 0, thu: 0 }).get(k); o.dat += r.dat; o.thu += r.dat - r.tra;
    }
    return {
      tu, den, tong: gop(ds), tang: [...new Set(ds.map(x => x.tang))].map(t => ({ tang: t, ...gop(ds.filter(x => x.tang === t)) })),
      f1: ds.filter(x => x.tang === 1).slice(0, 500).map(dong), capCon: ds.filter(x => x.tang > 1 && laDaiLy(x.pid)).slice(0, 200).map(dong),
      theoKy: [...ky.values()].sort((a, b) => a.ky.localeCompare(b.ky)),
      hoaHong: co('gt_so') ? q('SELECT TOTAL(so) n FROM gt_so WHERE pid = ? AND ngay BETWEEN ? AND ?').get(goc, tu, den).n : 0,
      maPhat: q("SELECT TOTAL(amount) n FROM km_dung WHERE chu = ? AND reward = 'chip' AND at >= ? AND at < ?").get(goc, moc(tu), moc(den, 1)).n,
    };
  }

  // ---- Bao cao khuyen mai cua quan tri ----
  function tomTat(tu, den) {
    const a = moc(tu), b = moc(den, 1), l = q('SELECT d.*, p.created FROM km_dung d JOIN players p ON p.id = d.pid WHERE d.at >= ? AND d.at < ?').all(a, b);
    // Cuoc trong 7 ngay ke tu ngay doi ma, moi (nguoi, ngay) tinh mot lan
    const sau = ds => { const thay = new Set(); let n = 0; for (const d of ds) { const d0 = ngayCua(d.at); for (const r of q('SELECT day, TOTAL(dat) dat FROM tro_nguoi WHERE pid = ? AND day BETWEEN ? AND ? GROUP BY day').all(d.pid, d0, lui(d0, -6))) if (!thay.has(d.pid + r.day)) { thay.add(d.pid + r.day); n += r.dat; } } return n; };
    const gop = ds => { const o = { luot: ds.length, nguoi: new Set(ds.map(d => d.pid)).size, moi: new Set(ds.filter(d => d.at - d.created < 7 * NGAY).map(d => d.pid)).size, chip: 0, point: 0, spin: 0 }; for (const d of ds) o[d.reward] += d.amount; o.cuocSau = sau(ds); return o; };
    const nhom = (khoa, nhan) => [...Map.groupBy(l, khoa)].map(([k, v]) => ({ ...nhan(k), ...gop(v) })).sort((x, y) => y.chip - x.chip || y.luot - x.luot);
    const suKien = cfg().promos.filter(p => p.type === 'code').map(p => ({ ten: p.title, ma: p.code, ...q('SELECT COUNT(*) luot, TOTAL(amount) so FROM sk_nhan WHERE promo = ? AND at >= ? AND at < ?').get(p.id, a, b) }));
    return {
      tu, den, ...gop(l),
      maTao: q('SELECT COUNT(*) n FROM km_ma WHERE at >= ? AND at < ?').get(a, b).n,
      sucChua: q('SELECT TOTAL(luot) n FROM km_ma WHERE at >= ? AND at < ?').get(a, b).n,
      sai: q("SELECT COUNT(*) n FROM km_nk WHERE viec = 'Nhập mã sai' AND at >= ? AND at < ?").get(a, b).n,
      theoBo: nhom(d => d.bo, k => ({ bo: k, ten: q('SELECT ten FROM km_bo WHERE id = ?').get(k)?.ten })),
      theoDaiLy: nhom(d => d.chu, k => ({ ten: k == null ? '(quản trị)' : ten(k) })),
      theoNgay: nhom(d => ngayCua(d.at), k => ({ ngay: k })).sort((x, y) => x.ngay.localeCompare(y.ngay)),
      suKien,
    };
  }

  function docBo(x, cu) {
    const so = (v, min, max, t) => { if (!Number.isSafeInteger(v) || v < min || v > max) loi(400, `${t} là số nguyên từ ${min} đến ${max.toLocaleString('vi-VN')}.`); return v; };
    if (!x || typeof x !== 'object') loi(400, 'Dữ liệu không hợp lệ');
    const o = { ten: typeof x.ten === 'string' ? x.ten.trim() : '', reward: x.reward, amount: so(x.amount, 1, 100000, 'Phần thưởng mỗi lượt'), luot: so(x.luot, 1, 10000, 'Lượt tối đa mỗi mã'), moiDaiLy: so(x.moiDaiLy, 0, 10000, 'Số mã mỗi đại lý'), tong: so(x.tong, 1, 100000, 'Tổng số mã'), moiNguoi: so(x.moiNguoi, 1, 100, 'Số lần mỗi người'), tu: x.tu ?? '', den: x.den ?? '', chiNhanh: x.chiNhanh === true ? 1 : 0, bat: x.bat === true ? 1 : 0 };
    if (o.ten.length < 2 || o.ten.length > 60) loi(400, 'Tên bộ từ 2 đến 60 ký tự.');
    if (!THUONG.includes(o.reward)) loi(400, 'Phần thưởng là chip, điểm hoặc lượt quay.');
    for (const k of ['tu', 'den']) if (o[k] !== '' && !laNgay(o[k])) loi(400, 'Ngày không hợp lệ.');
    if (o.tu && o.den && o.den < o.tu) loi(400, 'Ngày kết thúc phải sau ngày bắt đầu.');
    if (o.amount * o.luot * o.tong > 1e9) loi(400, 'Tổng phát tối đa của bộ (thưởng × lượt × số mã) không quá 1.000.000.000.');
    if (!Array.isArray(x.caps) || x.caps.length > 8 || !x.caps.every(i => Number.isInteger(i) && i >= 0 && i < gt.cau().cap.length)) loi(400, 'Cấp đại lý không hợp lệ.');
    if (!Array.isArray(x.dl) || x.dl.length > 200) loi(400, 'Danh sách đại lý không hợp lệ.');
    // Phan thuong cua bo da tao thi khong doi: ma da phat phai dung nhu luc phat
    if (cu && (cu.reward !== o.reward || cu.amount !== o.amount)) loi(400, 'Không đổi được phần thưởng của bộ đã tạo. Tắt bộ này và tạo bộ mới.');
    o.caps = JSON.stringify([...new Set(x.caps)]); o.dl = JSON.stringify([...new Set(x.dl.map(tim))]);
    return o;
  }
  const COT = ['ten', 'reward', 'amount', 'luot', 'moiDaiLy', 'tong', 'moiNguoi', 'tu', 'den', 'chiNhanh', 'bat', 'caps', 'dl'];
  const chiDaiLy = pid => { if (!laDaiLy(pid)) loi(403, 'Tài khoản này chưa phải đại lý.'); };

  const routes = {
    'GET /api/dl': player(0, c => {
      const pid = c.player.id, anMa = dangKhoa(q, pid) > 0, cua = anMa ? [] : dsMa('WHERE m.nhan = ? AND m.khoa = 0 AND b.bat = 1', [pid], 50).filter(m => m.daDung < m.luot);
      // Dang tu khoa cuoc: khong bay ma ra moi. Chi an, khong huy; tu nhap ma da biet van doi duoc (nhu qua su kien) de khong mat quyen loi khi ma het han trong luc khoa
      const out = { daiLy: laDaiLy(pid), anMa, khoa: !!tinhTrang(pid).khoa, cuaToi: cua.map(({ ma, ten, reward, amount, han }) => ({ ma, ten, reward, amount, han })) };
      if (!out.daiLy) return out;
      const [tu, den] = khoang(c);
      // Xem sau mot nhanh con: chi trong nhanh cua chinh minh
      let goc = pid;
      if (c.query.get('id')) { goc = Number(c.query.get('id')); if (goc !== pid && !(Number.isSafeInteger(goc) && trongNhanh(pid, goc))) loi(403, 'Người này không thuộc nhánh của bạn.'); }
      const bos = q('SELECT id FROM km_bo WHERE bat = 1 ORDER BY id DESC').all().map(x => bo(x.id)).filter(b => duocDung(b, pid) && (!b.den || b.den >= ngayCua(Date.now())));
      return {
        ...out, cap: gt.cau().cap[capCua(pid)].ten, xem: goc === pid ? null : { id: goc, ten: ten(goc) }, baoCao: baoCaoNhanh(goc, tu, den),
        bo: bos.map(b => ({ id: b.id, ten: b.ten, reward: b.reward, amount: b.amount, luot: b.luot, den: b.den, chiNhanh: !!b.chiNhanh, hanMuc: b.moiDaiLy, daTao: demMa(b.id, pid), con: Math.max(0, Math.min(b.moiDaiLy - demMa(b.id, pid), b.tong - demMa(b.id))) })),
        ma: dsMa('WHERE m.chu = ?', [pid], 200).map(({ chu, ...m }) => m),
      };
    }),
    'POST /api/dl/tao': player(2048, c => {
      const pid = c.player.id; chiDaiLy(pid);
      const b = bo(c.body.bo); if (!duocDung(b, pid) || !b.bat || (b.den && ngayCua(Date.now()) > b.den)) loi(403, 'Bạn không được tạo mã trong bộ này.');
      const { so, luot, han = '', nhan = '' } = c.body;
      if (!Number.isSafeInteger(so) || demMa(b.id, pid) + so > b.moiDaiLy) loi(400, `Bạn còn tạo được ${Math.max(0, b.moiDaiLy - demMa(b.id, pid))} mã trong bộ này.`);
      let ai = null; if (nhan !== '') { ai = tim(nhan); if (!nhanDuoc(b, pid, ai)) loi(403, 'Không tạo được mã riêng cho người này: không thuộc nhánh của bạn hoặc không đủ điều kiện nhận mã.'); }
      const ds = taoMa(b, { so, luot, han, chu: pid, nhan: ai });
      nk('dl', `#${c.player.id}`, 'Tạo mã', b.id, null, `${ds.length} mã, ${luot} lượt${ai == null ? '' : `, cho #${ai}`}: ${ds.join(' ')}`);
      return { ds };
    }),
    'POST /api/dl/khoa': player(1024, c => {
      const m = q('SELECT * FROM km_ma WHERE ma = ?').get(typeof c.body.ma === 'string' ? c.body.ma : ''); chiDaiLy(c.player.id);
      if (!m || m.chu !== c.player.id) loi(404, 'Bạn không có mã này.');
      if (typeof c.body.khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      if (m.khoa === 2) loi(403, 'Quản trị đã khóa mã này.');
      q('UPDATE km_ma SET khoa = ? WHERE ma = ?').run(+c.body.khoa, m.ma); nk('dl', `#${c.player.id}`, c.body.khoa ? 'Khóa mã' : 'Mở mã', m.bo, m.ma);
      return {};
    }),

    'GET /api/admin/km': admin(c => {
      const [tu, den] = khoang(c), dai = (moc(den, 1) - moc(tu)) / NGAY;
      const ids = new Set([...q('SELECT pid FROM km_dl').all(), ...q('SELECT pid FROM gt_tv WHERE cap >= 1').all()].map(x => x.pid));
      return {
        cap: gt.cau().cap.map(k => k.ten),
        bo: q('SELECT id FROM km_bo ORDER BY id DESC').all().map(x => bo(x.id)).map(b => ({ ...b, cu: dauBo(dongBo(b.id)), dl: b.dl.map(ten), daTao: demMa(b.id), daDung: q('SELECT COUNT(*) n FROM km_dung WHERE bo = ?').get(b.id).n })),
        daiLy: [...ids].map(pid => ({ id: pid, ten: ten(pid), cap: gt.cau().cap[capCua(pid)].ten, ...tinhTrang(pid), ma: q('SELECT COUNT(*) n FROM km_ma WHERE chu = ?').get(pid).n, nhanh: nhanh(pid).length })),
        baoCao: tomTat(tu, den), truoc: tomTat(lui(tu, Math.round(dai)), lui(tu, 1)),
      };
    }),
    'POST /api/admin/km/bo': { ...admin(c => {
      const x = c.body.bo, cu = x?.id != null ? bo(x.id) : null, o = docBo(x, cu);
      if (cu && x.cu != null && x.cu !== dauBo(dongBo(cu.id))) loi(409, 'Bộ mã này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      let id = cu?.id;
      if (cu) q(`UPDATE km_bo SET ${COT.map(k => k + ' = ?').join(', ')} WHERE id = ?`).run(...COT.map(k => o[k]), id);
      else id = Number(q(`INSERT INTO km_bo(${COT.join(', ')}, at) VALUES(${COT.map(() => '?').join(', ')}, ?)`).run(...COT.map(k => o[k]), Date.now()).lastInsertRowid);
      nk('qt', c.admin.name, cu ? 'Sửa bộ mã' : 'Tạo bộ mã', id, null, JSON.stringify(o)); audit(c.admin.name, cu ? 'Sửa bộ mã khuyến mãi' : 'Tạo bộ mã khuyến mãi', `#${id} ${o.ten}: ${JSON.stringify(o)}`);
      // Dang tat thi chua ai tao hay doi duoc: tinh luc bat. Ha roi nang lai trong muc da tinh thi khong tinh them
      const b = dongBo(id), chua = sucChua(b), them = b.bat ? Math.max(0, chua - b.tinh) * giaLuot(b) : 0; if (b.bat && chua > b.tinh) q('UPDATE km_bo SET tinh = ? WHERE id = ?').run(chua, id);
      return { id, them, laDiem: b.reward !== 'chip' };
    }), ...lenhKm(c => { const b = c.body.bo; return `${b.id != null ? 'Sửa' : 'Tạo'} bộ mã khuyến mãi "${b.ten.trim()}": ${vi(b.amount)} ${DV[b.reward]} × ${vi(b.luot)} lượt × ${vi(b.tong)} mã, phần tăng thêm`; }) },
    'POST /api/admin/km/tao': { ...admin(c => {
      const b = bo(c.body.bo), { so, luot, han = '', chu = '', nhan = '' } = c.body;
      const dl = chu === '' ? null : tim(chu), ai = nhan === '' ? null : tim(nhan);
      if (ai != null && dangKhoa(q, ai)) loi(403, 'Người này đang tự khóa đặt cược, không gán mã khuyến mãi riêng được.');
      const truoc = Math.max(b.tinh, luotMa(b.id)), ds = taoMa(b, { so, luot, han, chu: dl, nhan: ai }), them = Math.max(0, luotMa(b.id) - truoc) * giaLuot(b); // chi bo chua tinh (co tu truoc, hay dang tat) moi con phan them
      if (them) q('UPDATE km_bo SET tinh = ? WHERE id = ?').run(luotMa(b.id), b.id);
      nk('qt', c.admin.name, 'Tạo mã', b.id, null, `${ds.length} mã${dl == null ? '' : `, giao đại lý #${dl}`}${ai == null ? '' : `, cho #${ai}`}: ${ds.join(' ')}`); audit(c.admin.name, 'Tạo mã khuyến mãi', `${b.ten}: ${ds.length} mã`);
      return { ds, them, laDiem: b.reward !== 'chip' };
    }), ...lenhKm(c => { const b = bo(c.body.bo); return `Tạo ${vi(c.body.so)} mã trong bộ "${b.ten}", mỗi mã ${vi(c.body.luot)} lượt × ${vi(b.amount)} ${DV[b.reward]}`; }) },
    'GET /api/admin/km/ma': admin(c => {
      const dk = [], ts = [], v = (c.query.get('q') || '').trim(), t = Math.max(0, Math.min(1e6, parseInt(c.query.get('trang')) || 0));
      if (c.query.get('bo')) { dk.push('m.bo = ?'); ts.push(parseInt(c.query.get('bo')) || 0); }
      if (v) { dk.push('(m.ma = ? OR m.chu IN (SELECT id FROM players WHERE key = ?) OR m.nhan IN (SELECT id FROM players WHERE key = ?))'); ts.push(v.toUpperCase(), v.toLowerCase(), v.toLowerCase()); }
      const l = dsMa(dk.length ? 'WHERE ' + dk.join(' AND ') : '', ts, 51, t * 50);
      return { more: l.length > 50, list: l.slice(0, 50) };
    }),
    'POST /api/admin/km/khoa': admin(c => {
      const m = q('SELECT * FROM km_ma WHERE ma = ?').get(typeof c.body.ma === 'string' ? c.body.ma : ''); if (!m) loi(404, 'Không có mã này.');
      if (typeof c.body.khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      q('UPDATE km_ma SET khoa = ? WHERE ma = ?').run(c.body.khoa ? 2 : 0, m.ma); nk('qt', c.admin.name, c.body.khoa ? 'Khóa mã' : 'Mở mã', m.bo, m.ma); audit(c.admin.name, c.body.khoa ? 'Khóa mã khuyến mãi' : 'Mở mã khuyến mãi', m.ma);
      return {};
    }),
    'POST /api/admin/km/daily': admin(c => {
      const pid = c.body.id != null ? getPlayer(c.body.id).id : tim(c.body.ten), r = reason(c), cu = tinhTrang(pid), { chon = !!cu.chon, khoa = !!cu.khoa } = c.body;
      if (typeof chon !== 'boolean' || typeof khoa !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
      q('INSERT INTO km_dl VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET chon = excluded.chon, khoa = excluded.khoa').run(pid, +chon, +khoa);
      const nd = `${chon ? 'chỉ định đại lý' : 'không chỉ định'}, ${khoa ? 'khóa quyền mã' : 'mở quyền mã'}. Lý do: ${r}`;
      nk('qt', c.admin.name, 'Đổi quyền đại lý', null, null, `#${pid}: ${nd}`); audit(c.admin.name, 'Đổi quyền đại lý', `${ten(pid)}: ${nd}`); return {};
    }),
    'GET /api/admin/km/nk': admin(c => {
      const l = q('SELECT * FROM km_nk WHERE id < ? ORDER BY id DESC LIMIT 51').all(parseInt(c.query.get('truoc')) || Number.MAX_SAFE_INTEGER);
      return { more: l.length > 50, list: l.slice(0, 50).map(hienTen) };
    }),
  };
  return {
    routes, timMa, daDung,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', '<a href="qt-khuyenmai.html">Mã khuyến mãi đại lý</a><a href="index.html">') : d,
    dong() {},
  };
}
module.exports = { gan };
