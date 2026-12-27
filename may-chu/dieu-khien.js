// Trang dieu khien may chu OmegaVI, chay ngoai may chu:  node may-chu/dieu-khien.js  [--khong-mo] [--thuong]
//   --khong-mo: khong tu mo trinh duyet     --thuong: may chinh chay server.js thay cho dev.js (chi co tac dung lan mo dau)
// Bien: DIEU_KHIEN_CONG (mac dinh 8190), DIEU_KHIEN_DATA (mac dinh data/may-chu). DEV_DATA, CAU_HINH duoc doc cho may chinh o lan mo dau.
// An toan: chi nghe 127.0.0.1; Host va Origin phai dung; ma truy cap moi lan chay mot ma, gui bang header nen trang khac khong gia duoc.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { DieuHanh, ROOT } = require('./dieu-hanh.js');
const TRANG = { '/': ['trang.html', 'text/html'], '/trang.js': ['trang.js', 'text/javascript'], '/trang.css': ['trang.css', 'text/css'] };
const DAU = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'no-referrer', 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Resource-Policy': 'same-origin',
  'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
const loi = (ma, s) => { throw Object.assign(new Error(s), { ma }); };

function taoTrang(dh, { ma = crypto.randomBytes(32).toString('base64url') } = {}) {
  const LENH = {
    bat: b => dh.bat(b.may), tat: b => dh.tat(b.may, { ngoai: b.ngoai === true }), khoiDongLai: b => dh.khoiDongLai(b.may, { ngoai: b.ngoai === true }),
    cauHinh: b => dh.ghiCauHinh(b.may, b.sua), saoLuu: b => dh.saoLuuNgay(b.may), datSaoLuu: b => dh.datSaoLuu(b), khoiPhuc: b => dh.khoiPhuc(b.may, b.ban, { ngoai: b.ngoai === true }),
    chuyen: b => dh.chuyen(b), quayVe: () => dh.quayVe(), themMay: b => dh.themMay(b), doiTen: b => dh.doiTen(b.may, b.ten), boMay: b => dh.boMay(b.may), dungMay: b => dh.dungMayNay(b.may),
  };
  const bam = s => crypto.createHash('sha256').update(String(s)).digest(), dung = bam(ma);
  const docThan = async req => {
    if (!/^application\/json\s*(;|$)/i.test(req.headers['content-type'] || '')) loi(415, 'Cần gửi JSON.');
    const l = []; let n = 0; for await (const x of req) { if ((n += x.length) > 65536) loi(413, 'Gửi quá dài.'); l.push(x); }
    let o; try { o = JSON.parse(Buffer.concat(l).toString('utf8')); } catch { loi(400, 'JSON không đúng.'); }
    return o && typeof o === 'object' && !Array.isArray(o) ? o : loi(400, 'JSON không đúng.');
  };
  async function xuLy(req, res) {
    const cong = server.address()?.port, h = req.headers.host, g = req.headers.origin, site = req.headers['sec-fetch-site'];
    if (h !== `127.0.0.1:${cong}` && h !== `localhost:${cong}`) loi(421, 'Sai địa chỉ.'); // ten mien la tro ve 127.0.0.1 (DNS rebinding) dung o day
    if (g !== undefined && g !== `http://${h}`) loi(403, 'Yêu cầu không đến từ trang này.');
    const u = new URL(req.url, `http://${h}`), p = u.pathname;
    if (Object.hasOwn(TRANG, p)) {
      if (req.method !== 'GET') loi(405, 'Không hỗ trợ.');
      const [f, kieu] = TRANG[p]; res.writeHead(200, { ...DAU, 'Content-Type': `${kieu}; charset=utf-8` }); return void res.end(fs.readFileSync(path.join(__dirname, f)));
    }
    if (site !== undefined && site !== 'same-origin') loi(403, 'Yêu cầu không đến từ trang này.');
    if (!crypto.timingSafeEqual(bam(req.headers['x-ma-truy-cap'] ?? ''), dung)) loi(401, 'Mã truy cập không đúng. Mở lại bằng địa chỉ in ở cửa sổ công cụ.');
    let kq;
    if (req.method === 'GET' && p === '/api/trang-thai') kq = await dh.xem();
    else if (req.method === 'GET' && p === '/api/nhat-ky') kq = { chu: dh.nhatKy(u.searchParams.get('may'), u.searchParams.get('loai')) };
    else if (req.method === 'POST' && p === '/api/lam') {
      if (g === undefined) loi(403, 'Yêu cầu không đến từ trang này.');
      const { lenh, ...b } = await docThan(req); if (typeof lenh !== 'string' || !Object.hasOwn(LENH, lenh)) loi(400, 'Không có lệnh này.');
      kq = { ket: await LENH[lenh](b) ?? null };
    } else loi(404, 'Không tìm thấy.');
    res.writeHead(200, { ...DAU, 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(kq));
  }
  const server = http.createServer({ requestTimeout: 15000 }, (req, res) => xuLy(req, res).catch(e => {
    if (res.headersSent || res.destroyed) return res.destroy();
    if (!req.complete) res.setHeader('Connection', 'close');
    res.writeHead(Number.isInteger(e.ma) ? e.ma : 400, { ...DAU, 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify({ loi: e.message }));
  }));
  return { server, ma };
}

function moTrinhDuyet(url) { // khong qua shell
  const [f, a] = process.platform === 'win32' ? [path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\rundll32.exe'), ['url.dll,FileProtocolHandler', url]] : [process.platform === 'darwin' ? '/usr/bin/open' : 'xdg-open', [url]];
  const c = require('node:child_process').spawn(f, a, { stdio: 'ignore', detached: true, shell: false }); c.on('error', () => {}); c.unref();
}
function main(args) {
  const la = args.find(a => !['--khong-mo', '--thuong'].includes(a)); if (la) throw new Error('Dùng: node may-chu/dieu-khien.js [--khong-mo] [--thuong]');
  const cong = Number(process.env.DIEU_KHIEN_CONG || 8190); if (!Number.isInteger(cong) || cong < 1024 || cong > 65535) throw new Error('DIEU_KHIEN_CONG phải là số từ 1024 đến 65535.');
  const thuong = args.includes('--thuong'), dh = new DieuHanh({ thuMuc: process.env.DIEU_KHIEN_DATA || path.join(ROOT, 'data', 'may-chu'), cheDo: thuong ? 'thuong' : 'dev', duLieu: (!thuong && process.env.DEV_DATA) || undefined, cauHinh: process.env.CAU_HINH || undefined, noiSaoLuu: process.env.DIEU_KHIEN_SAO_LUU || undefined, ghi: s => console.log(`${new Date().toLocaleTimeString('vi-VN')}  ${s}`) });
  const { server, ma } = taoTrang(dh);
  server.on('error', e => { console.error(e.code === 'EADDRINUSE' ? `Cổng ${cong} đang bận. Đổi bằng biến DIEU_KHIEN_CONG.` : e.message); process.exit(1); });
  server.listen(cong, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${cong}/#ma=${ma}`;
    console.log(`Trang điều khiển máy chủ, chỉ mở được trên máy này:\n${url}\nĐừng gửi địa chỉ này cho ai. Đóng cửa sổ này thì trang điều khiển và lịch sao lưu tự động dừng; máy chủ game vẫn chạy.`);
    dh.lenLich(); if (!args.includes('--khong-mo')) moTrinhDuyet(url);
  });
  let bao = false;
  for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => {
    if (dh.viec && !dh.viec.xong && !bao) { bao = true; return console.log(`Đang làm: ${dh.viec.ten}. Đợi xong hãy đóng. Bấm lần nữa để đóng ngay.`); }
    dh.dong(); process.exit(0);
  });
}
module.exports = { taoTrang };
if (require.main === module) try { main(process.argv.slice(2)); } catch (e) { console.error(e.message); process.exitCode = 1; }
