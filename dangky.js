'use strict';
// Captcha luc dang ky va so dien thoai cua tai khoan. Dang chi gan vao ban DEV.
const crypto = require('node:crypto'), zlib = require('node:zlib');
const HAN = 5 * 60000, NHIEU = 5000, DAI = 5, R = 210, C = 72;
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

// So di dong Viet Nam, luu dang 0xxxxxxxxx
function chuanSo(s) {
  const t = typeof s === 'string' && s.length <= 30 ? s.replace(/[\s.()-]/g, '').replace(/^(\+84|84)(?=\d{9}$)/, '0') : '';
  return /^0[35789]\d{8}$/.test(t) ? t : null;
}
const che = s => `${s.slice(0, 3)}****${s.slice(-3)}`;

function taoDangKy({ store, lim, Err, pub, player, captcha }) {
  const { q } = store, cho = new Map();
  store.db.exec('CREATE TABLE IF NOT EXISTS sdt(pid INTEGER PRIMARY KEY REFERENCES players(id), so TEXT NOT NULL, xacminh INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL)');
  const xem = pid => { const s = q('SELECT so, xacminh FROM sdt WHERE pid = ?').get(pid); return { sdt: s ? che(s.so) : null, xacminh: !!s?.xacminh }; };
  return {
    // Moi ma dung mot lan, dung hay sai deu bo
    kiem(c) {
      if (!captcha) return;
      const { captcha: id, ma } = c.body, x = typeof id === 'string' && cho.get(id);
      if (x) cho.delete(id);
      if (!x || x.han < Date.now()) throw new Err(400, 'Mã trong hình đã hết hạn. Nhập mã mới nhé.', { captcha: true });
      if (typeof ma !== 'string' || ma.replace(/\s/g, '') !== x.ma) throw new Err(400, 'Mã trong hình chưa đúng. Nhập mã mới nhé.', { captcha: true });
    },
    routes: {
      'GET /api/captcha': pub(0, c => {
        if (!captcha) return { tat: true };
        lim.take(`cap:${c.ip}`, 40, 600000);
        for (const [k, v] of cho) if (v.han < Date.now() || cho.size >= NHIEU) cho.delete(k); else break; // Map giu thu tu: cu nhat truoc
        const ds = Object.keys(NET), ma = Array.from({ length: DAI }, () => ds[crypto.randomInt(ds.length)]).join(''), id = crypto.randomBytes(16).toString('base64url');
        cho.set(id, { ma, han: Date.now() + HAN });
        return { id, hinh: 'data:image/png;base64,' + ve(ma).toString('base64') };
      }),
      'GET /api/sdt': player(0, c => xem(c.player.id)),
      'POST /api/sdt': player(1024, c => {
        const so = chuanSo(c.body.so);
        if (!so) throw new Err(400, 'Số điện thoại chưa đúng. Nhập số di động Việt Nam, ví dụ 0912 345 678.');
        lim.take(`sdt:${c.player.id}`, 10, 3600000);
        // Doi so thi phai xac minh lai. Chua chan trung so: so chua xac minh thi chua chac la cua ho
        q('INSERT INTO sdt(pid, so, at) VALUES(?, ?, ?) ON CONFLICT(pid) DO UPDATE SET xacminh = CASE WHEN so = excluded.so THEN xacminh ELSE 0 END, so = excluded.so, at = excluded.at').run(c.player.id, so, Date.now());
        return xem(c.player.id);
      }),
    },
    _ma: id => cho.get(id)?.ma, // cho test
  };
}
module.exports = { taoDangKy, chuanSo, ve };
