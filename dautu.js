// "Dau tu cung chung toi": tro MO PHONG bang chip. server.js chi gan o ban DEV; LIVE khong co duong nao.
// Muc tra la co dinh theo goi luc mua (chup lai vao hop dong); do thi chi de xem, khong anh huong tien tra.
// Khong co duong nap, rut hay mua ban chip nao o day.
const { dangKhoa } = require('./dev/gioihan.js');
const TEP = { '/dautu.html': 'dautu.html', '/dautu-web.js': 'dautu-web.js', '/dautu-sanh.js': 'dautu-sanh.js', '/qt-dautu.html': 'qt-dautu.html', '/qt-dautu.js': 'qt-dautu.js', '/gioithieu.css': 'gioithieu.css' };
const goi = (id, ten, gia, ky, moiKy, cuoi) => ({ id, ten, gia, ky, phut: 1440, moiKy, cuoi, toiDa: 2, bat: true });
// Lai vua phai: +2%, +4%, +7%
const MAC_DINH = { bat: true, tranNo: 10000000, goi: [goi('mam', 'Gói Mầm', 1000, 3, 340, 0), goi('choi', 'Gói Chồi', 5000, 7, 100, 4500), goi('cay', 'Gói Cây', 20000, 30, 214, 15000)] };
const NGAY = 864e5, tongTra = g => g.ky * g.moiKy + g.cuoi;

function kiemCau(x, loi) {
  const sai = m => loi(400, m), so = (v, min, max, ten) => { if (!Number.isSafeInteger(v) || v < min || v > max) sai(`${ten} là số nguyên từ ${min} đến ${max.toLocaleString('vi-VN')}.`); return v; };
  if (!x || typeof x !== 'object' || typeof x.bat !== 'boolean' || !Array.isArray(x.goi) || x.goi.length < 1 || x.goi.length > 10) sai('Cần từ 1 đến 10 gói.');
  const c = { bat: x.bat, tranNo: so(x.tranNo, 0, 1e12, 'Trần còn phải trả'), goi: x.goi.map(g => {
    const id = typeof g?.id === 'string' && /^[a-z0-9]{2,12}$/.test(g.id) ? g.id : sai('Mã gói gồm 2 đến 12 chữ thường hoặc số.'), ten = typeof g.ten === 'string' ? g.ten.trim() : '';
    if (ten.length < 2 || ten.length > 30 || typeof g.bat !== 'boolean') sai('Tên gói từ 2 đến 30 ký tự.');
    const o = { id, ten, gia: so(g.gia, 10, 1e6, 'Giá gói'), ky: so(g.ky, 1, 365, 'Số kỳ'), phut: so(g.phut, 1, 10080, 'Số phút mỗi kỳ'), moiKy: so(g.moiKy, 0, 1e7, 'Trả mỗi kỳ'), cuoi: so(g.cuoi, 0, 1e7, 'Trả thêm kỳ cuối'), toiDa: so(g.toiDa, 1, 20, 'Số hợp đồng tối đa mỗi người'), bat: g.bat };
    if (tongTra(o) > 2 * o.gia) sai(`${ten}: tổng trả ${tongTra(o).toLocaleString('vi-VN')} vượt 2 lần giá gói.`);
    return o;
  }) };
  if (new Set(c.goi.map(g => g.id)).size !== c.goi.length) sai('Mã gói bị trùng.');
  return c;
}

// So ky da toi han, va so chip cua ky thu i (1..ky)
const toiHan = (m, nay) => Math.max(0, Math.min(m.ky, Math.floor((nay - m.at) / (m.phut * 60000))));
const soKy = (m, i) => m.moiKy + (i === m.ky ? m.cuoi : 0);
const den = (m, k) => k * m.moiKy + (k === m.ky ? m.cuoi : 0);

function gan({ store, Err, mine, putW, player, admin, qt }) {
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); };
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'so chi them'); END;`;
  db.exec(`CREATE TABLE IF NOT EXISTS dt_mua(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER NOT NULL, key TEXT NOT NULL, goi TEXT NOT NULL, ten TEXT NOT NULL, gia INTEGER NOT NULL, ky INTEGER NOT NULL, phut INTEGER NOT NULL, moiKy INTEGER NOT NULL, cuoi INTEGER NOT NULL, at INTEGER NOT NULL, UNIQUE(pid, key));
    CREATE TABLE IF NOT EXISTS dt_tra(mua INTEGER NOT NULL, ky INTEGER NOT NULL, pid INTEGER NOT NULL, so INTEGER NOT NULL, at INTEGER NOT NULL, PRIMARY KEY(mua, ky)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS dt_tra_pid ON dt_tra(pid);
    CREATE TABLE IF NOT EXISTS dt_day(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, so INTEGER NOT NULL, ai TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS dt_cau(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL);
    ${['dt_mua', 'dt_tra', 'dt_day'].map(chiThem).join('\n')}`);
  const cau = () => { const r = q('SELECT json FROM dt_cau').get(); return r ? JSON.parse(r.json) : structuredClone(MAC_DINH); };
  const luuCau = c => q('INSERT INTO dt_cau VALUES(1, ?) ON CONFLICT(id) DO UPDATE SET json = excluded.json').run(JSON.stringify(c));
  // Hop dong kem so ky da tra
  const hopDong = (dk = '', ...a) => q(`SELECT m.*, (SELECT COUNT(*) FROM dt_tra t WHERE t.mua = m.id) daKy, (SELECT TOTAL(so) FROM dt_tra t WHERE t.mua = m.id) daTra FROM dt_mua m ${dk} ORDER BY m.id DESC`).all(...a);
  const conNo = m => tongTra(m) - m.daTra;
  const tongNo = () => q('SELECT TOTAL(ky * moiKy + cuoi) n FROM dt_mua').get().n - q('SELECT TOTAL(so) n FROM dt_tra').get().n;

  // Do thi mo phong: ham cua phut (ai hoi cung ra nhu nhau) cong cac lan quan tri day
  function doThi(nay = Date.now()) {
    const p1 = Math.floor(nay / 60000), day = q('SELECT at, so FROM dt_day ORDER BY id').all(), ds = [];
    for (let p = p1 - 119; p <= p1; p++) {
      const nhieu = ((Math.imul(p, 2654435761) >>> 0) % 1000) / 1000 - .5, lech = day.reduce((s, x) => s + (Math.floor(x.at / 60000) <= p ? x.so : 0), 0);
      ds.push(Math.round(Math.max(1, 100 + 8 * Math.sin(p / 37) + 4 * Math.sin(p / 11 + 1.7) + 4 * nhieu + lech) * 100) / 100);
    }
    return ds;
  }
  const dung = c => { if (c.body.uid !== c.player.id) mine(c); };

  const routes = {
    'GET /api/dt': player(0, c => {
      const k = cau(), nay = Date.now();
      return {
        bat: k.bat, goi: k.goi.filter(g => g.bat), do: doThi(nay),
        hd: hopDong('WHERE m.pid = ?', c.player.id).slice(0, 50).map(m => { const h = toiHan(m, nay); return { id: m.id, ten: m.ten, gia: m.gia, ky: m.ky, daKy: m.daKy, daTra: m.daTra, tong: tongTra(m), cho: den(m, h) - m.daTra, ke: h < m.ky ? m.at + (h + 1) * m.phut * 60000 : null }; }),
      };
    }),
    'POST /api/dt/mua': player(1024, c => {
      dung(c);
      const { key } = c.body, pid = c.player.id;
      if (typeof key !== 'string' || !/^[\w-]{8,64}$/.test(key)) loi(400, 'Thiếu khóa chống gửi trùng.');
      const cu = q('SELECT goi FROM dt_mua WHERE pid = ? AND key = ?').get(pid, key);
      if (cu) { if (cu.goi !== c.body.goi) loi(409, 'Khóa này đã dùng cho gói khác.'); return { trung: true, ver: c.player.ver, chip: JSON.parse(c.player.w).chip }; }
      const het = dangKhoa(q, pid); if (het) loi(403, `Bạn đã tự khóa đặt cược tới ${new Date(het).toLocaleString('vi-VN')}, chưa mua gói mới được. Gói đang có vẫn chạy và nhận được.`);
      const k = cau(), g = k.bat && k.goi.find(x => x.id === c.body.goi && x.bat); if (!g) loi(400, 'Gói này đang tạm dừng.');
      if (hopDong('WHERE m.pid = ? AND m.goi = ?', pid, g.id).filter(m => conNo(m) > 0).length >= g.toiDa) loi(400, `Mỗi người giữ tối đa ${g.toiDa} hợp đồng ${g.ten} cùng lúc.`);
      if (tongNo() + tongTra(g) > k.tranNo) loi(400, 'Gói đã hết suất, hãy quay lại sau.');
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
        vao += m.gia; daTra += m.daTra; conPhaiTra += conNo(m); denHan += den(m, h) - m.daTra;
        for (let i = h + 1; i <= m.ky; i++) { const d = Math.floor((m.at + i * m.phut * 60000 - nay) / NGAY); if (d < 30) duBao[Math.max(0, d)] += soKy(m, i); }
      }
      const ten = Object.fromEntries(q('SELECT id, name FROM players').all().map(p => [p.id, p.name]));
      return {
        cau: k, do: doThi(nay),
        baoCao: { hopDong: ds.length, dangChay: ds.filter(m => conNo(m) > 0).length, vao, daTra, conPhaiTra, denHan, phinh: daTra + conPhaiTra - vao, duBao, theoGoi: Object.values(theo) },
        hd: ds.filter(m => conNo(m) > 0).slice(0, 200).map(m => ({ id: m.id, nguoi: ten[m.pid] ?? '#' + m.pid, ten: m.ten, gia: m.gia, ky: m.ky, daKy: m.daKy, daTra: m.daTra, conNo: conNo(m), ke: m.at + Math.min(m.ky, toiHan(m, nay) + 1) * m.phut * 60000 })),
        day: q('SELECT at, so, ai FROM dt_day ORDER BY id DESC LIMIT 30').all(),
      };
    }),
    'POST /api/admin/dt/cau': admin(c => {
      const moi = kiemCau(c.body.cau, loi), cu = cau();
      luuCau(moi); audit(c.admin.name, 'Đổi gói đầu tư mô phỏng', `${JSON.stringify(cu)} → ${JSON.stringify(moi)}`);
      return { cau: moi };
    }),
    'POST /api/admin/dt/goi': admin(c => {
      const k = cau(), g = k.goi.find(x => x.id === c.body.id); if (!g || typeof c.body.bat !== 'boolean') loi(400, 'Không có gói này.');
      g.bat = c.body.bat; luuCau(k); audit(c.admin.name, g.bat ? 'Mở bán gói đầu tư' : 'Tạm dừng gói đầu tư', g.ten); return {};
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
module.exports = { gan, MAC_DINH };
