// Kiem duong dan nguoi dung go vao. Chi nhan duong dan day du tren o dia cua may nay, khong nhan goc o dia, thu muc he thong, o mang (UNC).
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const WIN = process.platform === 'win32', gon = p => WIN ? p.toLowerCase() : p;

// Theo lien ket toi cho that, ke ca khi phan cuoi chua co tren dia
function thuc(p) {
  let d = path.resolve(p); const duoi = [];
  for (;;) {
    try { return path.join(fs.realpathSync.native(d), ...duoi); } catch (e) { if (e.code !== 'ENOENT') throw e; }
    const cha = path.dirname(d); if (cha === d) return path.join(d, ...duoi);
    duoi.unshift(path.basename(d)); d = cha;
  }
}
const trong = (con, cha) => { const r = path.relative(gon(thuc(cha)), gon(thuc(con))); return r === '' || (r !== '..' && !r.startsWith('..' + path.sep) && !path.isAbsolute(r)); };
const cung = (a, b) => gon(thuc(a)) === gon(thuc(b));

const HE_THONG = (WIN ? [process.env.SystemRoot || 'C:\\Windows', process.env.ProgramFiles, process.env['ProgramFiles(x86)'], process.env.ProgramData]
  : ['/bin', '/boot', '/dev', '/etc', '/lib', '/lib64', '/proc', '/root/.ssh', '/run', '/sbin', '/sys', '/usr']).filter(Boolean);

// tranh: cac thu muc ma duong dan moi khong duoc nam trong, cung khong duoc bao lay
function kiemThuMuc(v, ten, tranh = []) {
  const loi = s => { throw new Error(`${ten}: ${s}`); };
  if (typeof v !== 'string' || !(v = v.trim())) loi('chưa nhập thư mục.');
  if (v.length > 200) loi('đường dẫn quá dài.');
  if (/[\x00-\x1f<>"|?*]/.test(v)) loi('có ký tự không dùng được.');
  if (WIN ? !/^[A-Za-z]:[\\/]/.test(v) : !v.startsWith('/')) loi(`cần đường dẫn đầy đủ trên máy này, ví dụ ${WIN ? 'D:\\OmegaVI-moi' : '/srv/omegavi-moi'}.`);
  if (WIN && v.indexOf(':', 2) >= 0) loi('có dấu hai chấm sai chỗ.');
  if (v.split(/[\\/]/).some(x => x === '..' || x === '.' || (WIN && /[. ]$/.test(x)))) loi('không dùng . hoặc .. trong đường dẫn.');
  const p = thuc(v);
  if (WIN && !/^[A-Za-z]:\\/.test(p)) loi('trỏ ra ổ mạng, bản này chưa hỗ trợ.');
  if (path.dirname(p) === p) loi('không dùng thẳng gốc ổ đĩa.');
  if (cung(p, os.homedir())) loi('không dùng thẳng thư mục người dùng.');
  if (HE_THONG.some(h => trong(p, h) || trong(h, p))) loi('là thư mục của hệ điều hành.');
  for (const t of tranh) if (trong(p, t) || trong(t, p)) loi(`trùng hoặc lồng với ${t}. Chọn chỗ khác.`);
  return p;
}
module.exports = { kiemThuMuc, thuc, trong, cung };
