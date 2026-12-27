// Chan theo nuoc va hoi ngay sinh luc dang ky, chinh o trang quan tri. Chi ban DEV (dev.js THEM): LIVE khong co duong nao.
// Mac dinh: khong chan nuoc nao, khong hoi ngay sinh.
// Nuoc: KHONG goi dich vu ngoai. Chi doc header CF-IPCountry (hai chu ISO 3166) do reverse proxy CUNG MAY dat, va chi khi bat cau hinh PROXY (server.js kiem).
// GIOI HAN: proxy phai tu ghi de header nay (khong thi khach tu khai duoc); khong co header hay XX, T1 thi khong chan; VPN qua mat duoc;
// dev.js tu choi chay sau proxy nen chay bang node dev.js thi khong bao gio biet nuoc.
// Ngay sinh: nguoi choi tu khai, khong phai kiem tuoi, va KHONG luu lai; chi ap cho dang ky tai khoan moi.
// Khong bao gio chan trang va duong quan tri, de nguoi dat lenh chan khong tu khoa minh ngoai.
const TEP = { '/qt-vungtuoi.html': 'qt-vungtuoi.html', '/qt-vungtuoi.js': 'qt-vungtuoi.js', '/vungtuoi-sanh.js': 'vungtuoi-sanh.js' };
const MAC_DINH = { nuoc: [], hoiNgaySinh: false }, TUOI = 18, CHAN = 'Trang chưa phục vụ ở nước của bạn.';
// Trang quan tri (admin.html, qt-*.html) va hai van ban phap ly; duong API ma trang quan tri can
const TRANG_MO = /^\/(admin\.html|qt-[a-z]+\.html|dieukhoan\.html|riengtu\.html)$/, API_MO = /^\/api\/(admin\/|state$|suckhoe$|qc\/hinh$)/;
const nuocHopLe = x => typeof x === 'string' && /^[A-Z]{2}$/.test(x) && x !== 'XX';
const homNay = () => new Date().toLocaleDateString('sv');

// '' neu ngay sinh khong dung, nguoc lai la 'du' hay 'chua'
function xetNgaySinh(v, nay = homNay()) {
  const d = typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v + 'T00:00:00Z');
  if (!d || isNaN(d) || d.toISOString().slice(0, 10) !== v || v < '1900-01-01' || v > nay) return '';
  return v <= `${+nay.slice(0, 4) - TUOI}${nay.slice(4)}` ? 'du' : 'chua';
}

function gan({ store, Err, pub, admin, reason }) {
  const { db, q } = store, bad = (m, ma = 400) => { throw new Err(ma, m); };
  db.exec('CREATE TABLE IF NOT EXISTS vung_tuoi(id INTEGER PRIMARY KEY CHECK(id = 1), json TEXT NOT NULL, ver INTEGER NOT NULL)');
  const doc = () => { const r = q('SELECT json, ver FROM vung_tuoi').get(); return r ? { ...MAC_DINH, ...JSON.parse(r.json), ver: r.ver } : { ...MAC_DINH, ver: 0 }; };
  const moTa = x => `chặn nước: ${x.nuoc.join(', ') || 'không'}; hỏi ngày sinh: ${x.hoiNgaySinh ? 'bật' : 'tắt'}`;

  const routes = {
    'GET /api/vungtuoi': pub(0, () => ({ hoi: doc().hoiNgaySinh })),
    'GET /api/admin/vungtuoi': admin(c => ({ ...doc(), sua: c.admin.co('POST vungtuoi'), nuocCuaBan: c.nuoc ?? null })),
    'POST /api/admin/vungtuoi': admin(c => {
      const ly = reason(c), cu = doc(), { nuoc, hoiNgaySinh, ver } = c.body;
      if (!Array.isArray(nuoc) || nuoc.length > 250 || !nuoc.every(nuocHopLe)) bad('Mã nước gồm đúng hai chữ cái in hoa theo ISO 3166, ví dụ VN, US.');
      if (typeof hoiNgaySinh !== 'boolean') bad('Dữ liệu không hợp lệ');
      if (ver !== cu.ver) bad('Cài đặt này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
      const moi = { nuoc: [...new Set(nuoc)].sort(), hoiNgaySinh };
      if (moTa(moi) === moTa(cu)) return { ver: cu.ver };
      q('INSERT INTO vung_tuoi VALUES(1, ?, 1) ON CONFLICT(id) DO UPDATE SET json = excluded.json, ver = ver + 1').run(JSON.stringify(moi));
      store.audit(c.admin.name, 'Đổi chặn nước, hỏi ngày sinh', `Trước: ${moTa(cu)}. Sau: ${moTa(moi)}. Lý do: ${ly}`);
      return { ver: cu.ver + 1 };
    }),
  };

  return {
    routes,
    // server.js goi truoc moi yeu cau; nuoc da qua kiem proxy
    chanNuoc: (p, nuoc) => !!nuoc && (p.startsWith('/api/') ? !API_MO.test(p) : (p === '/' || p === '/toi' || /^\/dev\/?$/.test(p) || p.endsWith('.html')) && !TRANG_MO.test(p)) && doc().nuoc.includes(nuoc) ? CHAN : '',
    // server.js goi luc dang ky, truoc khi tao tai khoan
    kiemMa(c) {
      if (!doc().hoiNgaySinh) return;
      const x = xetNgaySinh(c.body.ns);
      if (!x) bad('Nhập ngày sinh của bạn để đăng ký.');
      if (x === 'chua') bad(`Bạn chưa đủ ${TUOI} tuổi nên chưa đăng ký được.`, 403);
    },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', () => '<a href="qt-vungtuoi.html">Chặn nước, ngày sinh</a><a href="index.html">') : f === 'index.html' ? d.replace('</body>', () => '<script src="/vungtuoi-sanh.js"></script></body>') : d,
    dong() {},
  };
}
module.exports = { gan, xetNgaySinh };
