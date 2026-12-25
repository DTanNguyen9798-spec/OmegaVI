'use strict';
// Captcha luc dang ky, tu ve, khong goi dich vu ngoai. DEV (dangky.js): bat thi luc nao cung hoi. LIVE: chi hoi khi can (canhDangKy), bat tat bang CAPTCHA_DANG_KY trong may-chu.env
const crypto = require('node:crypto'), zlib = require('node:zlib'), { mang } = require('./phongthu.js');
const PHUT = 60000, HAN = 5 * PHUT, NHIEU = 5000, DAI = 5, R = 210, C = 72;
// capMang, capChung: xem canhDangKy. capDoi, capDoiChung: luot doi thay cho go ma, moi mang mot ngay va ca may chu mot gio; capCho: phai doi bao lau
const MUC = { capMang: 3, capChung: 30, capDoi: 3, capDoiChung: 30, capCho: PHUT }, HAN_DOI = 15 * PHUT;
// Net tung chu so tren luoi 0..4 x 0..6. Bo 0, 1, 7 vi de doc nham
const NET = {
  2: [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2, 0, 6, 4, 6]], 3: [[0, 0, 4, 0, 2, 2.4, 4, 3.6, 4, 5, 3, 6, 1, 6, 0, 5]], 4: [[3, 6, 3, 0, 0, 4, 4, 4]], 5: [[4, 0, 0, 0, 0, 2.6, 3, 2.4, 4, 3.4, 4, 5, 3, 6, 0, 6]],
  6: [[3.6, 0, 1, 1.6, 0, 4, 1, 6, 3, 6, 4, 4.6, 3, 3, .4, 3.4]], 8: [[2, 2.8, .4, 1.6, 1, 0, 3, 0, 3.6, 1.6, 2, 2.8, 0, 4.4, 1, 6, 3, 6, 4, 4.4, 2, 2.8]], 9: [[3.8, 2.4, 1, 3, 0, 1.6, 1, 0, 3, 0, 4, 1.6, 3.6, 4, 1.4, 6]],
};
const bang = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = bang[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const khoi = (ten, d) => { const t = Buffer.concat([Buffer.from(ten), d]), o = Buffer.alloc(t.length + 8); o.writeUInt32BE(d.length); t.copy(o, 4); o.writeUInt32BE(crc(t), t.length + 4); return o; };
const ran = (a, b) => a + (b - a) * crypto.randomInt(1e6) / 1e6;

function ve(ma) { // anh PNG xam: chu xoay, lech, uon song, them net gach ngang
  const doan = [], them = (p, day) => { for (let i = 0; i + 3 < p.length; i += 2) doan.push([p[i], p[i + 1], p[i + 2], p[i + 3], day]); };
  [...ma].forEach((k, i) => {
    const g = ran(-.38, .38), s = ran(5.6, 7), cx = 26 + i * 39 + ran(-4, 4), cy = C / 2 + ran(-6, 6), n = ran(-.25, .25), day = ran(1.7, 2.6);
    for (const p of NET[k]) them(p.map((_, j) => { const x = (p[j - j % 2] - 2) * s, y = (p[j - j % 2 + 1] - 3) * s, u = x + n * y; return j % 2 ? cy + u * Math.sin(g) + y * Math.cos(g) : cx + u * Math.cos(g) - y * Math.sin(g); }), day);
  });
  for (let i = 0; i < 4; i++) them([0, ran(5, C - 5), R * .33, ran(5, C - 5), R * .66, ran(5, C - 5), R, ran(5, C - 5)], ran(.6, 1.2));
  const a = ran(2, 3.5), f = ran(.05, .09), ph = ran(0, 6), a2 = ran(1.5, 3), f2 = ran(.08, .14), px = Buffer.alloc((R + 1) * C);
  for (let y = 0; y < C; y++) for (let x = 0; x < R; x++) {
    const X = x + a2 * Math.sin(y * f2 + ph), Y = y + a * Math.sin(x * f + ph); let d = 9;
    for (const [x1, y1, x2, y2, w] of doan) { const vx = x2 - x1, vy = y2 - y1, t = Math.max(0, Math.min(1, ((X - x1) * vx + (Y - y1) * vy) / (vx * vx + vy * vy || 1))); d = Math.min(d, Math.hypot(X - x1 - t * vx, Y - y1 - t * vy) - w); }
    px[y * (R + 1) + 1 + x] = 28 + 205 * Math.max(0, Math.min(1, .5 - d)) + crypto.randomInt(22);
  }
  const h = Buffer.alloc(13); h.writeUInt32BE(R); h.writeUInt32BE(C, 4); h[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), khoi('IHDR', h), khoi('IDAT', zlib.deflateSync(px)), khoi('IEND', Buffer.alloc(0))]);
}

// can(c): lenh dang ky nay co phai qua captcha khong
function taoCaptcha({ lim, LIM, Err, pub, can }) {
  const L = { ...MUC, ...LIM }, cho = new Map(), doi = new Map(), loi = m => { throw new Err(400, m, { captcha: true }); };
  const don = (m, toiDa) => { for (const [k, v] of m) if (v.han < Date.now() || m.size >= toiDa) m.delete(k); else break; }; // Map giu thu tu: cu nhat truoc
  const idMoi = () => crypto.randomBytes(16).toString('base64url');
  return {
    // Moi ma dung mot lan, dung hay sai deu bo. Tra ve ham tra lai phieu doi khi dang ky khong thanh (ten da co...), de nguoi khong nhin duoc hinh khoi doi lai tu dau
    kiem(c) {
      if (!can(c)) return () => {};
      const { captcha: id, ma } = c.body;
      if (typeof id !== 'string') loi('Đang có nhiều tài khoản mới được tạo nên cần thêm một bước. Nhập mã trong hình rồi bấm lại.');
      const d = doi.get(id);
      if (d) {
        if (d.mang !== mang(c.ip) || d.han < Date.now()) loi('Lượt đợi đã hết hạn. Nhập mã trong hình, hoặc đợi lại từ đầu.');
        if (d.tu > Date.now()) throw new Err(400, 'Chưa đợi đủ thời gian. Đợi thêm một chút rồi bấm lại.', { captcha: true, doi: true });
        doi.delete(id); return () => doi.set(id, d);
      }
      const x = cho.get(id); cho.delete(id);
      if (!x || x.han < Date.now()) loi('Mã trong hình đã hết hạn. Nhập mã mới nhé.');
      if (typeof ma !== 'string' || ma.replace(/\s/g, '') !== x.ma) loi('Mã trong hình chưa đúng. Nhập mã mới nhé.');
      return () => {};
    },
    routes: {
      'GET /api/captcha': pub(0, c => {
        if (!can(c)) return { tat: true };
        lim.take(`cap:${mang(c.ip)}`, 40, 10 * PHUT); don(cho, NHIEU);
        const ds = Object.keys(NET), ma = Array.from({ length: DAI }, () => ds[crypto.randomInt(ds.length)]).join(''), id = idMoi();
        cho.set(id, { ma, han: Date.now() + HAN });
        return { id, hinh: 'data:image/png;base64,' + ve(ma).toString('base64') };
      }),
      // Khong nhin duoc hinh: doi mot phut roi dang ky, khong phai go gi. It luot (moi mang mot ngay, ca may chu mot gio) nen bot khong di duong nay hang loat
      'POST /api/captcha/doi': pub(256, c => {
        if (!can(c)) return { tat: true };
        try { lim.take(`capd:${mang(c.ip)}`, L.capDoi, 1440 * PHUT); try { lim.take('capd', L.capDoiChung, 60 * PHUT); } catch (e) { lim.refund(`capd:${mang(c.ip)}`); throw e; } }
        catch { throw new Err(429, 'Cách đợi này đang hết lượt. Thử lại sau, nhờ người khác đọc giúp mã, hoặc liên hệ theo mục 1 của Điều khoản sử dụng.'); }
        const id = idMoi(), now = Date.now(); don(doi, NHIEU); doi.set(id, { mang: mang(c.ip), tu: now + L.capCho, han: now + HAN_DOI });
        return { id, giay: Math.ceil(L.capCho / 1000) };
      }),
    },
    _ma: id => cho.get(id)?.ma, // cho test
  };
}

// LIVE: khi nao thi hoi. (1) mot mang da tao capMang tai khoan trong 24 gio; (2) ca may chu co capChung tai khoan moi trong 10 phut.
// Dem ngay luc nhan lenh, truoc khi bam mat khau, nen gui song song khong lot. Chi nam trong bo nho: mo lai may thi dem lai tu dau
function canhDangKy({ lim, LIM, bao }) {
  const L = { ...MUC, ...LIM }; let gan = [];
  const khoa = c => `cdk:${mang(c.ip)}`, bot = () => { const t = Date.now() - 10 * PHUT; if (gan[0]?.luc < t) gan = gan.filter(x => x.luc >= t); return gan.length; };
  return {
    can: c => lim.dem(khoa(c)) >= L.capMang || bot() >= L.capChung,
    giu(c) { // tra ve ham nha cho, goi khi khong tao duoc tai khoan
      const k = khoa(c), x = { luc: Date.now() }; lim.take(k, Infinity, 1440 * PHUT); gan.push(x);
      if (bot() === L.capChung) bao('dang_ky:don', false, `${L.capChung} tài khoản mới trong 10 phút trên toàn trang: máy chủ đang hỏi captcha mọi lượt đăng ký.`);
      return () => { lim.refund(k); gan = gan.filter(y => y !== x); };
    },
  };
}
module.exports = { taoCaptcha, canhDangKy, ve };
