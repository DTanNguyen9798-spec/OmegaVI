// CHI BAN DEV, chi khi chay "node dev.js --dienthoai": cua rieng cho dien thoai cung wifi vao choi thu.
// May chu DEV van chi nghe 127.0.0.1 va giu nguyen moi hang rao. Tep nay mo MOT CUA RIENG o dia chi LAN, chi chuyen tiep dung cac duong co ten duoi day.
// Khong co ten thi 404: trang Dev, quan tri, /toi, ep bai, cong chip, quan sat, dang nhap bang mat khau... deu khong toi duoc may chu.
// Them mot dong vao danh sach thi tu hoi: nguoi la trong wifi goi duong nay thi doc duoc gi, sua duoc gi?
const http = require('node:http'), net = require('node:net'), os = require('node:os'), crypto = require('node:crypto');
const { G } = require('../tep-live.js'), { devBiMo } = require('../phongthu.js');

const API = new Set(['GET state', 'PUT save', 'POST loi', 'GET nohu', 'GET bxh', 'POST claim', 'POST code', 'POST checkin', 'POST quay', 'POST doidiem', 'GET doithuong', 'POST doithuong',
  'POST choi', 'GET choi/dieu', 'GET congbang/camket', 'GET congbang/live', 'GET gioihan',
  'GET live', 'GET live/nghe', 'GET live/ngoai', 'POST live/dat', 'POST live/xoa', 'POST live/nap', 'POST live/rut',
  'GET phong/xem', 'POST phong/vao', 'POST phong/san', 'POST phong/hat', 'POST phong/danh', 'POST phong/roi', 'GET phongcuoc', 'POST phongcuoc',
  'GET chat', 'POST chat/gui', 'GET qc/hinh', 'POST qc/dem', 'GET lh', 'POST lh/bam', 'GET le/tep', 'GET vungtuoi'].map(x => x.replace(' ', ' /api/')));
// Tep tinh cua sanh. The script, link trong index.html tro toi tep khong co o day thi bi bo khoi trang gui cho dien thoai (kichban, sanh, ban, quansat-web, khung...)
const TEP = new Set(['', 'index.html', 'bieutuong.svg', 'phong.js', 'style.css', 'config.js', 'art.js', 'sym.js', 'app.js', 'fx.js', 'games.js', 'mini.js', 'lehoi.css', 'lehoi-web.js', 'phat-sanh.js', 'vanhanh-dich.js', 'vungtuoi-sanh.js',
  'dieukhoan.html', 'riengtu.html', 'dieukhoan.css', 'vanban.js', 'assets/phong/phong.css', ...G.map(f => 'g/' + f), 'g/ngukm.js', 'g/ngulo.js',
  ...['choi.js', 'rongho.css', 'rongho-luat.js', 'rongho.js', 'banchung.css', 'banchung-hieuung.js', 'banchung-tro.js', 'banchung.js', 'cuocao.js', 'longhoni.css', 'longhoni.js', 'phong.css', 'biet-danh.js', 'phong-web.js', 'phong-tienlen-web.js', 'phong-phom-web.js', 'phong-lieng-web.js', 'phong-texas-web.js',
    'tenban.js', 'thangvan.css', 'thangvan.js', 'cuochay.css', 'cuochay.js', 'slotkhung.css', 'slotkhung.js', 'xeban.css', 'khungman.css', 'chuga.css', 'chuga.js', 'chatbn-web.js', 'cho.css', 'cho.js', 'may.js', 'may-cau.js', 'may-chat-cau.js', 'may-chat.js', 'phongcuoc-luat.js', 'phongcuoc-web.js', 'sanhmoi.css', 'sanhmoi.js', 'banbau.css', 'banbau.js', 'bansang.css', 'bansang.js'].map(f => 'dev/' + f)].map(f => '/' + f));
const HINH = /^\/(assets\/generated\/[a-z0-9]+\/lop\/[a-z0-9_]+\.webp|assets\/phong\/[a-z0-9.-]+\.woff2|dev\/(rongho|chuga)\/(ban\/)?[a-z0-9_-]+\.webp|dev\/bansang\/[a-z-]+\.(webp|svg)|dev\/sungphong\/[a-z0-9_-]+\.webp)$/;
const duocMo = (method, p) => p.startsWith('/api/') ? API.has(`${method} ${p}`) : (method === 'GET' || method === 'HEAD') && (TEP.has(p) || HINH.test(p));

// ---- Dia chi trong nha ----
const RIENG = new net.BlockList();
for (const [d, n] of [['10.0.0.0', 8], ['172.16.0.0', 12], ['192.168.0.0', 16], ['169.254.0.0', 16]]) RIENG.addSubnet(d, n, 'ipv4');
const boV6 = ip => String(ip ?? '').replace(/^::ffff:/i, '');
const laRieng = ip => net.isIPv4(boV6(ip)) && RIENG.check(boV6(ip), 'ipv4');
// Card mang ao, VPN: khong phai wifi nha
const CARD_AO = /vethernet|virtualbox|vmware|hyper-v|wsl|docker|veth|^br-|virbr|tailscale|zerotier|wireguard|openvpn|vpn|nordlynx|^wg|^tun|^tap|^utun/i;
function mangNha(card = os.networkInterfaces()) {
  const l = Object.entries(card).filter(([ten]) => !CARD_AO.test(ten)).flatMap(([ten, ds]) => ds.filter(x => x.family === 'IPv4' && !x.internal && laRieng(x.address)).map(x => ({ ten, ip: x.address, bit: Number(x.cidr.split('/')[1]) })));
  const that = l.filter(x => !x.ip.startsWith('169.254.')); // 169.254: chua duoc cap dia chi, chi dung khi khong con cach nao
  return that.length ? that : l;
}
// Chi nhan dia chi rieng VA cung mang voi card dang nghe
function cungMang({ ip, bit }) { const b = new net.BlockList(); b.addSubnet(ip, bit, 'ipv4'); return kia => laRieng(kia) && b.check(boV6(kia), 'ipv4'); }
const coProxy = req => devBiMo({ socket: { remoteAddress: '127.0.0.1' }, headers: req.headers }) || Object.keys(req.headers).some(k => /^(x-forwarded|cf-|x-original-|ngrok-)|^(true-client-ip|x-client-ip|x-real-ip|cdn-loop)$/.test(k));

// ---- Trang nho, khong can JavaScript ----
const ma12 = () => Array.from({ length: 12 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[crypto.randomInt(31)]).join(''); // bo i, l, o, 0, 1 cho de go; khoang 59 bit
const CHUNG = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' };
const CSP = "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'";
const trang = (dau, than) => `<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>OmegaVI DEV</title><style>body{margin:0;padding:24px 16px;background:#16052f;color:#fff;font:17px/1.5 system-ui,sans-serif}main{max-width:420px;margin:auto}h1{font-size:22px;color:#ffd76a}button,input{box-sizing:border-box;width:100%;min-height:52px;margin:0 0 10px;padding:10px 16px;border-radius:14px;font:700 17px system-ui,sans-serif}button{display:flex;justify-content:space-between;align-items:center;border:1.5px solid #ffc62e;background:#33116f;color:#ffe9a8}input{border:0}small{font-weight:500}</style><main><h1>${dau}</h1>${than}</main></html>`;
const FORM_MA = '<form action="/"><input name="ma" aria-label="Mã" placeholder="Mã 12 ký tự" autocomplete="off" autocapitalize="none" required><button>Vào chơi</button></form>';
const THANH = '<a href="/chon" style="display:block;padding:8px 12px;background:#ffd23e;color:#2a0a4a;font:800 14px system-ui,sans-serif;text-align:center;text-decoration:none">BẢN DEV · @ · Đổi tài khoản</a>';

// Trang http o dia chi mang (khong phai localhost) thi trinh duyet khong co crypto.randomUUID, ma g/net.js, g/choi.js can no de dat ma van: bu bang getRandomValues, ngau nhien nhu nhau.
// DH.batTrongTro: nut Do hoa trong tung tro, tren may tinh do dev/sanh.js bat (dien thoai khong nap tep do)
const JS = `crypto.randomUUID ??= () => { const b = crypto.getRandomValues(new Uint8Array(16)); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128; return [...b].map((x, i) => ([4, 6, 8, 10].includes(i) ? '-' : '') + x.toString(16).padStart(2, '0')).join(''); };
addEventListener('DOMContentLoaded', () => window.DH?.batTrongTro?.());
`;
const CHUYEN = ['accept', 'accept-encoding', 'content-type', 'if-none-match', 'last-event-id', 'range', 'user-agent']; // dau yeu cau duoc chuyen tiep; Cookie cua dien thoai thi khong bao gio
const BO = new Set(['set-cookie', 'connection', 'keep-alive', 'transfer-encoding']);
const TOI_DA_THAN = 65536 * 4, SAI = 5, KHOA = 10 * 60000, API_PHUT = 1200, MAY_TOI_DA = 30, NOI_MOI_MAY = 40;

// app: may chu DEV dang nghe o 127.0.0.1. ip, bit: card mang se nghe. diaChi, nay: chi test doi
function taoCua({ app, ip, bit = 24, ma = ma12(), diaChi = req => req.socket.remoteAddress, nay = Date.now }) {
  const cung = cungMang({ ip, bit }), phien = new Map(), dem = new Map(); // phien: cookie cua dien thoai -> { pid, ck }, ck la phien that o may chu DEV, dien thoai khong thay
  const tk = pid => app.q("SELECT p.id, p.name FROM players p JOIN dev_tk t ON t.pid = p.id WHERE p.id = ? AND p.locked = 0 AND p.id NOT IN (SELECT pid FROM dev_xoa)").get(pid);
  const laThu = p => p && /^thu_\d{3}$/.test(p.name) ? p : null;
  const dsThu = () => app.q('SELECT pid FROM dev_tk ORDER BY so').all().map(x => laThu(tk(x.pid))).filter(Boolean);
  const o = (khoa, han) => { let x = dem.get(khoa); if (!x || x.het <= nay()) { if (dem.size > 2000) for (const [k, v] of dem) if (v.het <= nay()) dem.delete(k); dem.set(khoa, x = { n: 0, het: nay() + han }); } return x; };
  const giongMa = s => { const bam = x => crypto.createHash('sha256').update(x).digest(); return crypto.timingSafeEqual(bam(s), bam(ma)); };

  // Goi may chu DEV tren chinh may nay. Host, Origin dat lai theo dia chi that cua no
  function goi(method, duong, dau, than) {
    const a = app.server.address(), noi = `localhost:${a.port}`;
    return new Promise((ok, no) => {
      const r = http.request({ host: a.address, port: a.port, method, path: duong, agent: false, headers: { ...dau, host: noi, ...(method !== 'GET' && method !== 'HEAD' && { origin: `http://${noi}`, 'content-length': than?.length ?? 0 }) } }, ok);
      r.on('error', no); r.end(than);
    });
  }
  const docHet = async s => { const l = []; for await (const b of s) l.push(b); return Buffer.concat(l); };
  async function vao(s, pid) {
    const r = await goi('POST', '/api/dev/login', { 'content-type': 'application/json', ...(s.ck && { cookie: s.ck }) }, Buffer.from(JSON.stringify({ pid }))); await docHet(r);
    const ck = r.statusCode === 200 && r.headers['set-cookie']?.map(x => x.split(';')[0]).findLast(x => /^ov_choi_dev=./.test(x));
    s.pid = ck ? pid : null; s.ck = ck || null; return !!ck;
  }

  async function xuLy(req, res) {
    const gui = (st, than, them = {}) => { if (!req.complete) them.Connection = 'close'; res.writeHead(st, { ...CHUNG, 'Content-Security-Policy': CSP, 'Content-Type': 'text/html; charset=utf-8', ...them }); res.end(than); };
    const loi = (st, chu) => gui(st, JSON.stringify({ error: chu }), { 'Content-Type': 'application/json; charset=utf-8' });
    const sang = (toi, them) => gui(303, '', { Location: toi, ...them });
    const kia = boV6(diaChi(req));
    if (!cung(kia)) return loi(403, 'Chỉ máy cùng mạng trong nhà mới vào được.');
    if (coProxy(req)) return loi(403, 'Không cho đi qua proxy hay đường hầm.');
    const cong = cua.address()?.port, host = req.headers.host;
    if (host !== `${ip}:${cong}` && !(cong === 80 && host === ip)) return loi(421, 'Sai tên máy chủ');
    const [p, ...sau] = req.url.split('?'), qs = sau.join('?'), doc = req.method === 'GET' || req.method === 'HEAD';
    if (!doc && (req.headers.origin !== `http://${host}` || !['same-origin', undefined].includes(req.headers['sec-fetch-site']))) return loi(403, 'Yêu cầu không đến từ trang này');

    const the = /(?:^|;\s*)ov_dt=([\w-]{43})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1], s = phien.get(the);
    const maGui = p === '/' && req.method === 'GET' ? new URLSearchParams(qs).get('ma') : null;
    if (maGui !== null) {
      const x = o('ma:' + kia, KHOA);
      if (x.n >= SAI) return gui(429, trang('Thử sai quá nhiều', '<p>Chờ 10 phút rồi thử lại.</p>'));
      if (!giongMa(maGui.trim().toLowerCase())) { x.n++; return gui(403, trang('Mã không đúng', FORM_MA)); }
      if (s) return sang('/');
      const moi = crypto.randomBytes(32).toString('base64url');
      if (phien.size >= MAY_TOI_DA) phien.delete(phien.keys().next().value); // bo may vao som nhat
      phien.set(moi, { pid: null, ck: null });
      // Lax chu khong Strict: mo duong link tu ung dung nhan tin thi trinh duyet khong gui cookie Strict o lan chuyen trang. Lenh ghi da co kiem Origin
      return sang('/', { 'Set-Cookie': `ov_dt=${moi}; Path=/; HttpOnly; SameSite=Lax` });
    }
    if (!s) return p.startsWith('/api/') ? loi(403, 'Cần mã để vào.') : gui(403, trang('Cần mã để vào', `<p>Nhập mã đang hiện ở cửa sổ lệnh trên máy tính.</p>${FORM_MA}`));

    const quaNhanh = () => ++o('api:' + kia, 60000).n > API_PHUT;
    if (!doc && (p === '/chon' || p === '/api/logout') && quaNhanh()) return loi(429, 'Gửi quá nhanh, chờ một phút.'); // moi lan doi tai khoan ghi mot phien vao co so du lieu
    if (p === '/chon') {
      if (req.method === 'GET') {
        const l = dsThu(), ban = new Set([...phien.values()].filter(x => x !== s && x.pid).map(x => x.pid));
        return gui(200, trang('Chọn tài khoản thử', l.length ? `<form method="post" action="/chon">${l.map(t => `<button name="pid" value="${t.id}">${t.name}<small>${t.id === s.pid ? 'đang chọn' : ban.has(t.id) ? 'máy khác đang dùng' : ''}</small></button>`).join('')}</form>` : '<p>Chưa có tài khoản thử. Tạo ở trang Dev trên máy tính rồi tải lại trang này.</p>'));
      }
      if (req.method !== 'POST') return loi(405, 'Không hỗ trợ');
      const than = await docThan(req, 200), pid = Number(new URLSearchParams(than?.toString()).get('pid'));
      if (!laThu(tk(pid))) return loi(403, 'Chỉ chọn được tài khoản thử.');
      return await vao(s, pid) ? sang('/') : loi(502, 'Không đăng nhập được, thử lại.');
    }
    if (p === '/api/logout' && req.method === 'POST') { const { ck } = s; s.pid = s.ck = null; if (ck) await docHet(await goi('POST', p, { cookie: ck, 'content-type': 'application/json' }, Buffer.from('{}'))); return loi(200); }
    if (p === '/dienthoai.js' && req.method === 'GET') return gui(200, JS, { 'Content-Type': 'text/javascript; charset=utf-8' });
    if (!duocMo(req.method, p)) return loi(404, 'Không tìm thấy');

    const trangSanh = p === '/' || p === '/index.html', ta = s.pid && laThu(tk(s.pid)); // hoi lai moi yeu cau: tai khoan vua bi khoa, xoa, doi ten thi thoi
    if (!ta) { s.pid = s.ck = null; return trangSanh ? sang('/chon') : p.startsWith('/api/') ? loi(401, 'Hãy chọn tài khoản thử.') : chuyen(); }
    if (p.startsWith('/api/') && quaNhanh()) return loi(429, 'Gửi quá nhanh, chờ một phút.');
    if (!trangSanh) return chuyen();
    // Phien that co the da het han hay bi dang xuat tu may tinh: vao lai dung tai khoan do truoc khi mo sanh
    const st = JSON.parse(await docHet(await goi('GET', '/api/state', { cookie: s.ck })));
    if (st.user?.id !== s.pid && !await vao(s, s.pid)) return sang('/chon');
    const r = await goi('GET', '/index.html', {}), goc = (await docHet(r)).toString();
    if (r.statusCode !== 200) return loi(502, 'Máy chủ gặp lỗi, thử lại sau');
    const html = goc.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>|<link\b[^>]*\bhref="([^"]+)"[^>]*>/g, (the, js, css) => TEP.has('/' + (js ?? css).split('?')[0].replace(/^\//, '')) ? the : '')
      .replace('<head>', '<head><script src="/dienthoai.js"></script>').replace(/<body[^>]*>/, b => b + THANH.replace('@', ta.name));
    return gui(200, req.method === 'HEAD' ? '' : html, { 'Content-Security-Policy': r.headers['content-security-policy'], 'Cache-Control': 'no-store' });

    async function chuyen() {
      const than = doc ? undefined : await docThan(req, TOI_DA_THAN);
      if (than === null) return loi(413, 'Dữ liệu gửi lên quá lớn');
      const dau = Object.fromEntries(CHUYEN.filter(k => k in req.headers).map(k => [k, req.headers[k]])); if (s.ck && p.startsWith('/api/')) dau.cookie = s.ck;
      const r = await goi(req.method, p + (p.startsWith('/api/') && qs ? '?' + qs : ''), dau, than);
      if (res.destroyed) return r.destroy();
      res.on('close', () => r.destroy()); r.on('error', () => res.destroy()); // SSE cua Casino Live: dien thoai ngat thi bo luon phia trong
      res.writeHead(r.statusCode, Object.fromEntries(Object.entries(r.headers).filter(([k]) => !BO.has(k)))); res.flushHeaders(); r.pipe(res);
    }
  }
  async function docThan(req, max) { const l = []; let n = 0; if (+req.headers['content-length'] > max) return null; for await (const b of req) { if ((n += b.length) > max) return null; l.push(b); } return Buffer.concat(l); }

  const cua = http.createServer({ requestTimeout: 15000, headersTimeout: 10000 }, (req, res) => xuLy(req, res).catch(e => { if (e.code !== 'ECONNRESET') console.error(e.message); if (res.headersSent) return res.destroy(); res.writeHead(502, { ...CHUNG, 'Content-Type': 'application/json; charset=utf-8' }); res.end('{"error":"Máy chủ gặp lỗi, thử lại sau"}'); }));
  cua.maxConnections = 200;
  const noi = new Map(); // so ket noi dang mo cua tung may: mot may khong duoc chiem het 200 cho cua may khac
  cua.on('connection', s => {
    const k = s.remoteAddress, n = (noi.get(k) ?? 0) + 1;
    if (n > NOI_MOI_MAY) return s.destroy();
    noi.set(k, n); s.once('close', () => { const con = noi.get(k) - 1; con ? noi.set(k, con) : noi.delete(k); });
  });
  return { server: cua, ma, dsThu, link: () => `http://${ip}:${cua.address().port}/?ma=${ma}`, dong: () => new Promise(r => { if (!cua.listening) return r(); cua.close(r); cua.closeAllConnections(); }) };
}

// Goi tu dev.js sau khi may chu DEV da nghe. mang: ket qua mangNha()
async function moCua({ app, mang, in_ = console.log }) {
  const { congCu } = require('../dev.js'), port = app.server.address().port, ma = ma12(), cac = mang.map(m => taoCua({ app, ...m, ma }));
  if (!cac[0].dsThu().length) { const { tao } = congCu(app).seed(5); if (tao) in_(`Đã tạo ${tao} tài khoản thử cho điện thoại chọn.`); }
  in_('\n[ĐIỆN THOẠI] Đang mở cho máy cùng wifi. Trên điện thoại, mở đường link:');
  const mo = [];
  for (const [i, c] of cac.entries()) await new Promise(ok => { c.server.once('error', e => { console.error(`Không mở được ở ${mang[i].ip}:${port} (${e.code ?? e.message}).`); ok(); }); c.server.listen(port, mang[i].ip, () => { mo.push(c); in_(`  ${c.link()}   (${mang[i].ten})`); ok(); }); });
  if (mo.length) in_('Mã đổi mỗi lần chạy. Ai có link này và cùng wifi thì chơi được bằng tài khoản thử. Tắt: Ctrl+C.\nĐiện thoại không mở được trang: xem mục "Điện thoại cùng wifi" trong HUONG-DAN.md (tường lửa Windows).');
  return { mo, dong: () => Promise.all(mo.map(c => c.dong())) };
}
module.exports = { taoCua, moCua, mangNha, cungMang, laRieng, duocMo, API, TEP };
