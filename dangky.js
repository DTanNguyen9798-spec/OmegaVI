'use strict';
// So dien thoai cua tai khoan va captcha luc nao cung hoi: chi ban DEV. LIVE dung thang captcha.js, khong co so dien thoai
const { taoCaptcha, ve } = require('./captcha.js');

// So di dong Viet Nam, luu dang 0xxxxxxxxx
function chuanSo(s) {
  const t = typeof s === 'string' && s.length <= 30 ? s.replace(/[\s.()-]/g, '').replace(/^(\+84|84)(?=\d{9}$)/, '0') : '';
  return /^0[35789]\d{8}$/.test(t) ? t : null;
}
const che = s => `${s.slice(0, 3)}****${s.slice(-3)}`;

function taoDangKy({ store, lim, Err, pub, player, captcha }) {
  const { q } = store, cap = taoCaptcha({ lim, Err, pub, can: () => captcha });
  store.db.exec('CREATE TABLE IF NOT EXISTS sdt(pid INTEGER PRIMARY KEY REFERENCES players(id), so TEXT NOT NULL, xacminh INTEGER NOT NULL DEFAULT 0, at INTEGER NOT NULL)');
  const xem = pid => { const s = q('SELECT so, xacminh FROM sdt WHERE pid = ?').get(pid); return { sdt: s ? che(s.so) : null, xacminh: !!s?.xacminh }; };
  return {
    kiem: cap.kiem, _ma: cap._ma, dong: cap.dong,
    routes: {
      ...cap.routes,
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
  };
}
module.exports = { taoDangKy, chuanSo, ve };
