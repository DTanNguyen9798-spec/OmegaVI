// Sua noi dung Dieu khoan va Rieng tu o trang quan tri. Chi ban DEV (dev.js THEM): LIVE khong co duong nao va phuc vu nguyen dieukhoan.html, riengtu.html.
// Bang vanban chi them: moi lan luu la mot phien ban (noidung NULL = ve ban mac dinh). Ban dang hien: lan luu sau cung trong cac ban co hieuluc <= hom nay.
// Nen luu ban moi la thay luon ban dang cho co ngay bang hoac sau no: ban cho cu khong tu hien len de ban sua sau.
// Ban dich sua tay: cung bang, muc la 'dieukhoan/en'... (cot goc: dau cua ban tieng Viet co hieu luc vao ngay ban dich co hieu luc). Dau khong khop ban tieng Viet dang hien thi ban dich da cu:
// khong dua ra, trang lam nhu tieng chua sua (tieng Viet con mac dinh: ban may dich; da sua: tieng Viet kem loi bao).
// Noi dung la chu thuong: "## " muc, "- " gach dau dong, con lai moi dong mot doan, `ma` thanh <code>. Luon thoat HTML khi dung trang.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const TEP = { '/qt-vanban.html': 'qt-vanban.html', '/qt-vanban.js': 'qt-vanban.js' };
const VAN = { dieukhoan: 'Điều khoản sử dụng', riengtu: 'Chính sách riêng tư' };
// Cung cac tieng voi vanban.js (test/vanban.test.js canh)
const NGU = { en: 'Tiếng Anh', zhcn: 'Tiếng Trung giản thể', zhtw: 'Tiếng Trung phồn thể', hi: 'Tiếng Hindi', es: 'Tiếng Tây Ban Nha', fr: 'Tiếng Pháp', ar: 'Tiếng Ả Rập', bn: 'Tiếng Bengal', pt: 'Tiếng Bồ Đào Nha',
  ru: 'Tiếng Nga', id: 'Tiếng Indonesia', ja: 'Tiếng Nhật', de: 'Tiếng Đức', ko: 'Tiếng Hàn', th: 'Tiếng Thái', nl: 'Tiếng Hà Lan', pap: 'Tiếng Papiamento' };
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
const macDinhDev = html => boDau(dangChu(html));
const boDau = chu => chu.trim().split('\n').filter(l => l[0] !== '~' && l !== '@dev').map(l => l[0] === '^' ? l.slice(1) : l).join('\n');
const mayDich = {}; // g/vb<ma>.js: tep cua kho ma, khong phai du lieu nguoi dung
function mayCua(ngu) {
  if (!mayDich[ngu]) vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'g', `vb${ngu}.js`), 'utf8'), { napVanBan: d => { mayDich[ngu] = d; } });
  return mayDich[ngu];
}
// Loi bao dau trang cua ban dich sua tay: bo cau "ban may dich", giu cau "ban tieng Viet la ban goc"
const baoGoc = ngu => mayCua(ngu).may.replace(/^[^.。।]*?(?:[.。।]\s*|เครื่อง )/, '');
const dauCua = chu => crypto.createHash('sha256').update(chu).digest('hex').slice(0, 16);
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
  db.exec('CREATE TABLE IF NOT EXISTS vanban(id INTEGER PRIMARY KEY AUTOINCREMENT, muc TEXT NOT NULL, luc INTEGER NOT NULL, admin TEXT NOT NULL, hieuluc TEXT NOT NULL, noidung TEXT, lydo TEXT NOT NULL, goc TEXT)');
  if (!q('PRAGMA table_info(vanban)').all().some(x => x.name === 'goc')) db.exec('ALTER TABLE vanban ADD COLUMN goc TEXT'); // kho co tu truoc khi sua duoc ban dich
  const dang = (muc, ngay = homNay()) => q('SELECT * FROM vanban WHERE muc = ? AND hieuluc <= ? ORDER BY id DESC LIMIT 1').get(muc, ngay);
  const verCua = muc => q('SELECT MAX(id) v FROM vanban WHERE muc = ?').get(muc).v ?? 0;
  const truong = () => { let x = {}; try { x = JSON.parse(dang('donvi')?.noidung ?? '{}') ?? {}; } catch {} return Object.fromEntries(Object.keys(TRUONG).map(k => [k, typeof x[k] === 'string' ? x[k] : ''])); };
  const tep = muc => fs.readFileSync(path.join(__dirname, muc + '.html'), 'utf8');
  const khoa = (muc, ngu) => ngu === 'vi' ? muc : `${muc}/${ngu}`, viLuc = (muc, ngay) => dang(muc, ngay)?.noidung ?? macDinhDev(tep(muc));
  // Ban dich cua mot tieng vao mot ngay: may (ban may dich, khop ban mac dinh), sua (da sua, khop), cu (da sua nhung tieng Viet doi roi), thieu (tieng Viet da sua, chua co ban dich)
  function tinh(muc, ngu, ngay, dau = dauCua(viLuc(muc, ngay))) {
    const r = dang(khoa(muc, ngu), ngay);
    return r && r.noidung !== null ? r.goc === dau ? 'sua' : 'cu' : (dang(muc, ngay)?.noidung ?? null) === null ? 'may' : 'thieu';
  }
  // Hom nay va cac ngay toi se doi ban tieng Viet
  function moc(muc) {
    const ra = [homNay()]; let cuoi = dang(muc)?.id;
    for (const { hieuluc } of q('SELECT DISTINCT hieuluc FROM vanban WHERE muc = ? AND hieuluc > ? ORDER BY hieuluc').all(muc, homNay())) { const id = dang(muc, hieuluc).id; if (id !== cuoi) { ra.push(hieuluc); cuoi = id; } }
    return ra;
  }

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
  // Kiem truoc khi ghi: phai dua dung so phien ban dang nhin, de hai nguoi khong de len nhau. Ban dich: tieng Viet cung phai chua doi tu luc mo trang, khong thi ghi nham la dich tu ban moi
  function ghi(c, muc, ngu, hieuluc, noidung, viec) {
    const ly = reason(c), k = khoa(muc, ngu);
    if (c.body.ver !== verCua(k)) bad('Văn bản này vừa được sửa ở nơi khác. Tải lại trang rồi làm lại.', 409);
    if (ngu !== 'vi' && c.body.verVi !== verCua(muc)) bad('Bản tiếng Việt vừa được sửa ở nơi khác. Tải lại trang rồi xem lại bản dịch.', 409);
    const goc = ngu !== 'vi' && noidung !== null ? dauCua(viLuc(muc, hieuluc)) : null;
    const id = Number(q('INSERT INTO vanban(muc, luc, admin, hieuluc, noidung, lydo, goc) VALUES(?, ?, ?, ?, ?, ?, ?)').run(k, Date.now(), c.admin.name, hieuluc, noidung, ly, goc).lastInsertRowid);
    store.audit(c.admin.name, viec, `${VAN[muc] ?? 'Thông tin đơn vị'}${ngu === 'vi' ? '' : ` (${NGU[ngu]})`}, phiên bản #${id}, hiệu lực ${ngayVn(hieuluc)}. Lý do: ${ly}`);
    return { id };
  }
  const mucVan = v => typeof v === 'string' && Object.hasOwn(VAN, v) ? v : bad('Không có văn bản này.');
  const nguVan = (v = 'vi') => v === 'vi' || typeof v === 'string' && Object.hasOwn(NGU, v) ? v : bad('Không có ngôn ngữ này.');
  const viec = fn => ({ ...admin(fn), max: 262144 });

  const routes = {
    'GET /api/admin/vanban': admin(c => { // ?ngu=en: noi dung cua mot tieng; tinh trang thi luc nao cung du moi tieng
      const ngu = nguVan(c.query.get('ngu') ?? 'vi');
      return {
        sua: c.admin.co('POST vanban'), homNay: homNay(), dai: DAI, verDonVi: verCua('donvi'), truong: truong(), truongTen: Object.fromEntries(Object.entries(TRUONG).map(([k, [ten, , max]]) => [k, { ten, max }])),
        ngu, nguTen: { vi: 'Tiếng Việt', ...NGU },
        van: Object.entries(VAN).map(([muc, ten]) => {
          const k = khoa(muc, ngu), ngay = moc(muc), dau = ngay.map(x => dauCua(viLuc(muc, x)));
          return {
            muc, ten, ver: verCua(k), verVi: verCua(muc), dang: dang(k)?.id ?? null, macDinh: ngu === 'vi' ? macDinhDev(tep(muc)) : boDau(mayCua(ngu).noi[muc]),
            lichSu: q('SELECT id, luc, admin, hieuluc, noidung, lydo FROM vanban WHERE muc = ? ORDER BY id DESC LIMIT 20').all(k),
            moc: ngay, tinh: Object.fromEntries(Object.keys(NGU).map(n => [n, ngay.map((x, i) => tinh(muc, n, x, dau[i]))])), vi: ngu === 'vi' ? [] : ngay.map(x => viLuc(muc, x)),
          };
        }),
      };
    }),
    'POST /api/admin/vanban': viec(c => {
      if (c.body.muc !== 'donvi') { const muc = mucVan(c.body.muc); return ghi(c, muc, nguVan(c.body.ngu), kiemNgay(c.body.hieuluc), kiemChu(c.body.noidung), 'Sửa văn bản'); }
      const x = c.body.truong; if (!x || typeof x !== 'object') bad('Dữ liệu không hợp lệ');
      const sach = Object.fromEntries(Object.entries(TRUONG).map(([k, [ten, , max]]) => {
        const v = x[k] ?? ''; if (typeof v !== 'string' || v.length > max || /\p{Cc}/u.test(v)) bad(`${ten}: một dòng, tối đa ${max} ký tự.`);
        return [k, v.trim()];
      }));
      return ghi(c, 'donvi', 'vi', homNay(), JSON.stringify(sach), 'Sửa thông tin đơn vị vận hành');
    }),
    'POST /api/admin/vanban/macdinh': admin(c => ghi(c, mucVan(c.body.muc), nguVan(c.body.ngu), kiemNgay(c.body.hieuluc), null, 'Đưa văn bản về mặc định')),
  };

  function trang(muc, d) {
    const x = truong(), dong = Object.entries(TRUONG).filter(([k]) => x[k]).map(([k, [ten, khoa]]) => `<div><b data-k="${khoa}">${ten}</b>: <span dir="auto">${esc(x[k])}</span></div>`);
    if (dong.length) d = d.replace('<!--donvi-->', () => `<div class="donvi">${dong.join('')}</div>`);
    // Ban dich sua tay con khop: de trong <template>, vanban.js lay dung tieng nguoi xem chon
    const co = q("SELECT DISTINCT muc FROM vanban WHERE muc LIKE ? || '/%'").all(muc).map(r => r.muc.slice(muc.length + 1)).filter(n => Object.hasOwn(NGU, n) && tinh(muc, n) === 'sua');
    if (co.length) d = d.replace(/<\/article>\s*<\/main>/, m => m.replace('</main>', () => co.map(n => `<template data-ngu="${n}" data-bao="${esc(baoGoc(n))}">\n${thanhHtml(dang(khoa(muc, n)).noidung)}</template>\n`).join('') + '</main>'));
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
module.exports = { gan, dangChu, macDinhDev, thanhHtml, NGU, baoGoc };
