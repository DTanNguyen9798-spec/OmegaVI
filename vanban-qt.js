// Sua noi dung Dieu khoan va Rieng tu o trang quan tri. Chi ban DEV (dev.js THEM): LIVE khong co duong nao va phuc vu nguyen dieukhoan.html, riengtu.html.
// Bang vanban chi them: moi lan luu la mot phien ban (noidung NULL = ve ban mac dinh). Ban dang hien: lan luu sau cung trong cac ban co hieuluc <= hom nay.
// Nen luu ban moi la thay luon ban dang cho co ngay bang hoac sau no: ban cho cu khong tu hien len de ban sua sau.
// Noi dung la chu thuong: "## " muc, "- " gach dau dong, con lai moi dong mot doan, `ma` thanh <code>. Luon thoat HTML khi dung trang.
const fs = require('node:fs'), path = require('node:path');
const TEP = { '/qt-vanban.html': 'qt-vanban.html', '/qt-vanban.js': 'qt-vanban.js' };
const VAN = { dieukhoan: 'Điều khoản sử dụng', riengtu: 'Chính sách riêng tư' };
const TRUONG = { ten: ['Đơn vị vận hành', 'dv_ten', 120], diachi: ['Địa chỉ', 'dv_diachi', 200], lienhe: ['Liên hệ', 'dv_lienhe', 200], maychu: ['Nơi đặt máy chủ', 'dv_maychu', 120] };
const DAI = [50, 30000];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const homNay = () => new Date().toLocaleDateString('sv');
const ngayVn = d => d.split('-').reverse().join('/');

// Doc khoi <article> cua html mac dinh thanh dang chu. Dau dong: "~" chi LIVE, "^" chi DEV; "@dev" mo phan chi DEV (dung cho kiem ban dich)
function dangChu(html) {
  const than = /<article id="vb"[^>]*>([^]*)<\/article>/.exec(html)[1];
  const chu = s => s.replace(/<code>([^]*?)<\/code>/g, '`$1`').replace(/<[^>]+>/g, '').trim();
  const dau = a => / class="live"/.test(a) ? '~' : / class="dev"/.test(a) ? '^' : '';
  const ra = [];
  for (const [, mo, the, a, trong] of than.matchAll(/(<section class="dev">)|<(h2|p|li)(\s[^>]*)?>([^]*?)<\/\2>/g))
    ra.push(mo ? '@dev' : dau(a ?? '') + (the === 'h2' ? '## ' : the === 'li' ? '- ' : '') + chu(trong));
  return ra.join('\n');
}
// Ban chu ma trang DEV dang hien khi chua sua: bo dong chi LIVE, bo dau
const macDinhDev = html => dangChu(html).split('\n').filter(l => l[0] !== '~' && l !== '@dev').map(l => l[0] === '^' ? l.slice(1) : l).join('\n');
function thanhHtml(chu) {
  const trong = s => esc(s).replace(/`([^`]*)`/g, '<code>$1</code>');
  let ra = '', ul = false;
  for (const l of chu.split('\n').map(x => x.trim()).filter(Boolean)) {
    const li = l.startsWith('- ');
    if (li !== ul) { ra += li ? '<ul>\n' : '</ul>\n'; ul = li; }
    ra += li ? `<li>${trong(l.slice(2))}</li>\n` : l.startsWith('## ') ? `<h2>${trong(l.slice(3))}</h2>\n` : `<p>${trong(l)}</p>\n`;
  }
  return ra + (ul ? '</ul>\n' : '');
}

function gan({ store, Err, admin, reason }) {
  const { db, q } = store, bad = (m, ma = 400) => { throw new Err(ma, m); };
  db.exec('CREATE TABLE IF NOT EXISTS vanban(id INTEGER PRIMARY KEY AUTOINCREMENT, muc TEXT NOT NULL, luc INTEGER NOT NULL, admin TEXT NOT NULL, hieuluc TEXT NOT NULL, noidung TEXT, lydo TEXT NOT NULL)');
  const dang = muc => q('SELECT * FROM vanban WHERE muc = ? AND hieuluc <= ? ORDER BY id DESC LIMIT 1').get(muc, homNay());
  const verCua = muc => q('SELECT MAX(id) v FROM vanban WHERE muc = ?').get(muc).v ?? 0;
  const truong = () => { let x = {}; try { x = JSON.parse(dang('donvi')?.noidung ?? '{}') ?? {}; } catch {} return Object.fromEntries(Object.keys(TRUONG).map(k => [k, typeof x[k] === 'string' ? x[k] : ''])); };
  const tep = muc => fs.readFileSync(path.join(__dirname, muc + '.html'), 'utf8');

  function kiemChu(v) {
    if (typeof v !== 'string') bad('Dữ liệu không hợp lệ');
    const s = v.replace(/\r\n?/g, '\n').trim();
    if (s.length < DAI[0] || s.length > DAI[1]) bad(`Nội dung từ ${DAI[0]} đến ${DAI[1].toLocaleString('vi-VN')} ký tự.`);
    if (/[^\P{Cc}\n\t]/u.test(s)) bad('Nội dung có ký tự điều khiển lạ.');
    return s;
  }
  function kiemNgay(v) {
    const d = typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && new Date(v + 'T00:00:00Z');
    if (!d || isNaN(d) || d.toISOString().slice(0, 10) !== v) bad('Ngày hiệu lực không hợp lệ.');
    if (v < homNay() || v > `${+homNay().slice(0, 4) + 2}${homNay().slice(4)}`) bad('Ngày hiệu lực từ hôm nay tới tối đa 2 năm sau.');
    return v;
  }
  // Kiem truoc khi ghi: phai dua dung so phien ban dang nhin, de hai nguoi khong de len nhau
  function ghi(c, muc, hieuluc, noidung, viec) {
    const ly = reason(c);
    if (c.body.ver !== verCua(muc)) bad('Văn bản này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
    const id = Number(q('INSERT INTO vanban(muc, luc, admin, hieuluc, noidung, lydo) VALUES(?, ?, ?, ?, ?, ?)').run(muc, Date.now(), c.admin.name, hieuluc, noidung, ly).lastInsertRowid);
    store.audit(c.admin.name, viec, `${VAN[muc] ?? 'Thông tin đơn vị'}, phiên bản #${id}, hiệu lực ${ngayVn(hieuluc)}. Lý do: ${ly}`);
    return { id };
  }
  const mucVan = v => typeof v === 'string' && Object.hasOwn(VAN, v) ? v : bad('Không có văn bản này.');
  const viec = fn => ({ ...admin(fn), max: 262144 });

  const routes = {
    'GET /api/admin/vanban': admin(() => ({
      homNay: homNay(), dai: DAI, verDonVi: verCua('donvi'), truong: truong(), truongTen: Object.fromEntries(Object.entries(TRUONG).map(([k, [ten, , max]]) => [k, { ten, max }])),
      van: Object.entries(VAN).map(([muc, ten]) => ({ muc, ten, ver: verCua(muc), dang: dang(muc)?.id ?? null, macDinh: macDinhDev(tep(muc)), lichSu: q('SELECT id, luc, admin, hieuluc, noidung, lydo FROM vanban WHERE muc = ? ORDER BY id DESC LIMIT 20').all(muc) })),
    })),
    'POST /api/admin/vanban': viec(c => {
      if (c.body.muc !== 'donvi') { const muc = mucVan(c.body.muc); return ghi(c, muc, kiemNgay(c.body.hieuluc), kiemChu(c.body.noidung), 'Sửa văn bản'); }
      const x = c.body.truong; if (!x || typeof x !== 'object') bad('Dữ liệu không hợp lệ');
      const sach = Object.fromEntries(Object.entries(TRUONG).map(([k, [ten, , max]]) => {
        const v = x[k] ?? ''; if (typeof v !== 'string' || v.length > max || /\p{Cc}/u.test(v)) bad(`${ten}: một dòng, tối đa ${max} ký tự.`);
        return [k, v.trim()];
      }));
      return ghi(c, 'donvi', homNay(), JSON.stringify(sach), 'Sửa thông tin đơn vị vận hành');
    }),
    'POST /api/admin/vanban/macdinh': admin(c => ghi(c, mucVan(c.body.muc), kiemNgay(c.body.hieuluc), null, 'Đưa văn bản về mặc định')),
  };

  function trang(muc, d) {
    const x = truong(), dong = Object.entries(TRUONG).filter(([k]) => x[k]).map(([k, [ten, khoa]]) => `<div><b data-k="${khoa}">${ten}</b>: <span dir="auto">${esc(x[k])}</span></div>`);
    if (dong.length) d = d.replace('<!--donvi-->', () => `<div class="donvi">${dong.join('')}</div>`);
    const v = dang(muc); if (!v) return d;
    d = d.replace(/<time datetime="[^"]*">[^<]*<\/time>/, () => `<time datetime="${esc(v.hieuluc)}">${esc(ngayVn(v.hieuluc))}</time>`); // ve mac dinh cung la doi van ban: van theo ngay da dat
    return v.noidung === null ? d : d.replace(/<article id="vb">[^]*<\/article>/, () => `<article id="vb" data-tuy>\n${thanhHtml(v.noidung)}</article>`);
  }
  return {
    routes,
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => f === 'admin.html' ? d.replace('<a href="index.html">', () => '<a href="qt-vanban.html">Điều khoản, Riêng tư</a><a href="index.html">') : Object.hasOwn(VAN, f.replace('.html', '')) ? trang(f.replace('.html', ''), d) : d,
    dong() {},
  };
}
module.exports = { gan, dangChu, macDinhDev, thanhHtml };
