// CHI BAN DEV (MOPHONG_CHI_DEV): cong tac cho "hu nhay so mo phong" va "suyt trung" (dev/mophong-web.js). KHONG DUOC LEN LIVE.
// Chi luu hai co bat/tat (mac dinh bat). Khong dung toi vi, so chip, hu that, bien lai, ti le hay ket qua.
const TEN = { hu: 'Hũ nhảy số mô phỏng', suyt: 'Suýt trúng' };
function gan({ store, Err, pub, admin }) {
  const { db, q, audit } = store;
  db.exec('CREATE TABLE IF NOT EXISTS mp_cai(k TEXT PRIMARY KEY, bat INTEGER NOT NULL)');
  const cai = () => Object.fromEntries(Object.keys(TEN).map(k => [k, q('SELECT bat FROM mp_cai WHERE k = ?').get(k)?.bat !== 0]));
  const routes = {
    'GET /api/dev/mophong': pub(0, cai),
    'GET /api/admin/mophong': admin(cai),
    'POST /api/admin/mophong': admin(c => {
      const moi = Object.entries(c.body ?? {});
      if (!moi.length || moi.some(([k, v]) => !Object.hasOwn(TEN, k) || typeof v !== 'boolean')) throw new Err(400, 'Lệnh không hợp lệ.');
      for (const [k, v] of moi) q('INSERT INTO mp_cai VALUES(?, ?) ON CONFLICT(k) DO UPDATE SET bat = excluded.bat').run(k, v ? 1 : 0);
      audit(c.admin.name, 'Đổi hiệu ứng mô phỏng (DEV)', moi.map(([k, v]) => `${TEN[k]}: ${v ? 'bật' : 'tắt'}`).join('; '));
      return cai();
    }),
  };
  return {
    routes, dong() {},
    file: p => p === '/dev/mophong-web.js' ? 'dev/mophong-web.js' : p === '/dev/mophong-quantri.js' ? 'dev/mophong-quantri.js' : null,
    html: (f, d) => f === 'index.html' ? d.replace('</body>', '<script src="/dev/mophong-web.js"></script></body>')
      : f === 'admin.html' ? d.replace('</body>', '<script src="/dev/mophong-quantri.js"></script></body>') : d,
  };
}
module.exports = { gan };
