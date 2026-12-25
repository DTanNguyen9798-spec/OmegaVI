'use strict';
// Captcha luc dang ky, tu ve, khong goi dich vu ngoai. DEV (dangky.js): bat thi luc nao cung hoi. LIVE: chi hoi khi can (canhDangKy), bat tat bang CAPTCHA_DANG_KY trong may-chu.env
const crypto = require('node:crypto'), zlib = require('node:zlib'), { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads'), { mang } = require('./phongthu.js');
const PHUT = 60000, HAN = 5 * PHUT, NHIEU = 15000, DAI = 5, R = 210, C = 72;
// capMang, capChung: xem canhDangKy. capDoi, capDoiChung: luot doi thay cho go ma, moi mang mot ngay va ca may chu mot gio; capCho: phai doi bao lau.
// capGiay: ca may chu phat nhieu nhat bao nhieu hinh moi giay. Ke pha co ca ty mang IPv6 nen tran theo mang khong du
const MUC = { capMang: 3, capChung: 30, capDoi: 3, capDoiChung: 30, capCho: PHUT, capGiay: 40 }, HAN_DOI = 15 * PHUT;
// Net tung chu so tren luoi 0..4 x 0..6. Bo 0, 1, 7 vi de doc nham
const NET = {
  2: [[0, 1, 1, 0, 3, 0, 4, 1, 4, 2, 0, 6, 4, 6]], 3: [[0, 0, 4, 0, 2, 2.4, 4, 3.6, 4, 5, 3, 6, 1, 6, 0, 5]], 4: [[3, 6, 3, 0, 0, 4, 4, 4]], 5: [[4, 0, 0, 0, 0, 2.6, 3, 2.4, 4, 3.4, 4, 5, 3, 6, 0, 6]],
  6: [[3.6, 0, 1, 1.6, 0, 4, 1, 6, 3, 6, 4, 4.6, 3, 3, .4, 3.4]], 8: [[2, 2.8, .4, 1.6, 1, 0, 3, 0, 3.6, 1.6, 2, 2.8, 0, 4.4, 1, 6, 3, 6, 4, 4.4, 2, 2.8]], 9: [[3.8, 2.4, 1, 3, 0, 1.6, 1, 0, 3, 0, 4, 1.6, 3.6, 4, 1.4, 6]],
};
const bang = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const crc = b => { let c = ~0; for (const x of b) c = bang[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; };
const khoi = (ten, d) => { const t = Buffer.concat([Buffer.from(ten), d]), o = Buffer.alloc(t.length + 8); o.writeUInt32BE(d.length); t.copy(o, 4); o.writeUInt32BE(crc(t), t.length + 4); return o; };
const ran = (a, b) => a + (b - a) * crypto.randomInt(1e6) / 1e6;

// Anh PNG xam: chu xoay, lech, uon song, them net gach ngang. Ton vai ms nen chi luong phu goi (taoKho)
function ve(ma) {
  const doan = [], them = (p, day) => { for (let i = 0; i + 3 < p.length; i += 2) doan.push([p[i], p[i + 1], p[i + 2], p[i + 3], day]); };
  [...ma].forEach((k, i) => {
    const g = ran(-.38, .38), s = ran(5.6, 7), cx = 26 + i * 39 + ran(-4, 4), cy = C / 2 + ran(-6, 6), n = ran(-.25, .25), day = ran(1.7, 2.6);
    for (const p of NET[k]) them(p.map((_, j) => { const x = (p[j - j % 2] - 2) * s, y = (p[j - j % 2 + 1] - 3) * s, u = x + n * y; return j % 2 ? cy + u * Math.sin(g) + y * Math.cos(g) : cx + u * Math.cos(g) - y * Math.sin(g); }), day);
  });
  for (let i = 0; i < 4; i++) them([0, ran(5, C - 5), R * .33, ran(5, C - 5), R * .66, ran(5, C - 5), R, ran(5, C - 5)], ran(.6, 1.2));
  const a = ran(2, 3.5), f = ran(.05, .09), ph = ran(0, 6), a2 = ran(1.5, 3), f2 = ran(.08, .14), px = Buffer.alloc((R + 1) * C);
  // Moi net chi to quanh no: le du cho be day net (toi da 2.6), vien mo va do uon song (toi da 3.5 va 3)
  const gan = new Float64Array(R * C).fill(9), song = Float64Array.from({ length: R }, (_, x) => a * Math.sin(x * f + ph)), nhieu = crypto.randomBytes(R * C);
  for (const [x1, y1, x2, y2, w] of doan) {
    const vx = x2 - x1, vy = y2 - y1, l = vx * vx + vy * vy || 1, le = w + 5;
    const tu = Math.max(0, Math.floor(Math.min(x1, x2) - le)), toi = Math.min(R - 1, Math.ceil(Math.max(x1, x2) + le)), tren = Math.max(0, Math.floor(Math.min(y1, y2) - le)), duoi = Math.min(C - 1, Math.ceil(Math.max(y1, y2) + le));
    for (let y = tren; y <= duoi; y++) for (let x = tu, lech = a2 * Math.sin(y * f2 + ph); x <= toi; x++) {
      const X = x + lech - x1, Y = y + song[x] - y1, t = Math.max(0, Math.min(1, (X * vx + Y * vy) / l)), p = X - t * vx, q = Y - t * vy, d = Math.sqrt(p * p + q * q) - w, k = y * R + x;
      if (d < gan[k]) gan[k] = d;
    }
  }
  for (let y = 0; y < C; y++) for (let x = 0; x < R; x++) px[y * (R + 1) + 1 + x] = 28 + 205 * Math.max(0, Math.min(1, .5 - gan[y * R + x])) + nhieu[y * R + x] % 22;
  const h = Buffer.alloc(13); h.writeUInt32BE(R); h.writeUInt32BE(C, 4); h[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), khoi('IHDR', h), khoi('IDAT', zlib.deflateSync(px)), khoi('IEND', Buffer.alloc(0))]);
}

// Kho hinh ve san o luong phu: luong chinh chi lay ra. Luong mo khi co nguoi dau tien can, nghi NGHI khong ai lay thi tat (hinh da ve van giu), dong() thi tat han
const KHO = 40, CHO_LAU = 3000, NGHI = 5 * PHUT, MO_LAI = 5000;
function taoKho() {
  const kho = [], cho = []; let w = null, no = 0, hen = null, moLai = 0, dong = false; // no: so hinh da dat luong phu ve ma chua ve xong
  const tat = () => { clearTimeout(hen); const x = w; w = null; no = 0; return x?.terminate(); };
  function hong(x, e) { if (x !== w) return; if (e instanceof Error) console.error('Luồng vẽ captcha dừng:', e.message); moLai = Date.now() + MO_LAI; tat(); }
  function them() {
    if (dong || Date.now() < moLai) return;
    clearTimeout(hen); hen = setTimeout(tat, NGHI); hen.unref();
    const n = KHO + cho.length - kho.length - no; if (n < 1) return;
    if (!w) try {
      const x = w = new Worker(__filename, { workerData: { captcha: true } }); x.unref();
      x.on('message', h => { if (x !== w) return; no--; const c = cho.shift(); if (c) c(h); else kho.push(h); }); x.on('error', e => hong(x, e)); x.on('exit', () => hong(x));
    } catch (e) { console.error(e); moLai = Date.now() + MO_LAI; return; }
    no += n; w.postMessage(n);
  }
  return {
    // Hinh ke tiep; kho can thi doi mot chut (luc luong vua mo), van khong co thi null
    lay() {
      const h = kho.shift(); if (h) { them(); return h; }
      if (dong || cho.length >= KHO) return null;
      return new Promise(ok => { const xong = h => { clearTimeout(t); ok(h); }, t = setTimeout(() => { cho.splice(cho.indexOf(xong), 1); ok(null); }, CHO_LAU); cho.push(xong); them(); });
    },
    tinhTrang: () => ({ luong: +!!w, hinh: kho.length }),
    async dong() { dong = true; for (const c of cho.splice(0)) c(null); await tat(); },
  };
}
if (!isMainThread && workerData?.captcha) {
  if (process.platform === 'linux') try { require('node:os').setPriority(5); } catch {} // chi rieng luong nay: nhuong nhan cho luong chinh
  const ds = Object.keys(NET);
  parentPort.on('message', n => { while (n--) { const ma = Array.from({ length: DAI }, () => ds[crypto.randomInt(ds.length)]).join(''); parentPort.postMessage({ ma, hinh: 'data:image/png;base64,' + ve(ma).toString('base64') }); } });
}

// can(c): lenh dang ky nay co phai qua captcha khong
function taoCaptcha({ lim, LIM, Err, pub, can }) {
  const L = { ...MUC, ...LIM }, cho = new Map(), doi = new Map(), kho = taoKho(), loi = m => { throw new Err(400, m, { captcha: true }); };
  const don = (m, toiDa) => { for (const [k, v] of m) if (v.han < Date.now() || m.size >= toiDa) m.delete(k); else break; }; // Map giu thu tu: cu nhat truoc
  let giay = { het: 0, n: 0 }; // so hinh da phat trong giay nay, ca may chu
  const dong = () => { throw new Err(503, 'Đang có nhiều người cùng vào. Đợi vài giây rồi thử lại.', { cho: 2 }); };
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
      'GET /api/captcha': pub(0, async c => {
        if (!can(c)) return { tat: true };
        const now = Date.now(), k = `cap:${mang(c.ip)}`; if (giay.het <= now) giay = { het: now + 1000, n: 0 };
        if (giay.n >= L.capGiay) dong();
        lim.take(k, 40, 10 * PHUT); giay.n++;
        const h = await kho.lay(); if (!h) { lim.refund(k); dong(); } // kho can: khong tru luot cua mang
        const id = idMoi(); don(cho, NHIEU); cho.set(id, { ma: h.ma, han: Date.now() + HAN });
        return { id, hinh: h.hinh };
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
    dong: kho.dong, tinhTrang: kho.tinhTrang,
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
