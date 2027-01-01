// Muc cuoc tung ban Casino Live, chinh o trang quan tri. Chi ban DEV (dev.js): goi LIVE khong chep tep nay, LIVE khong co duong nao va khong doc bang nay.
// Ban nao chua chinh thi theo MUC_BAN trong live.js. live.js chot muc luc mo van: van dang nhan cuoc giu muc cu, doi muc khong dung toi cuoc da nhan hay tien tra.
const { MUC_BAN: MUC_LIVE, IT_NHAT, TOI_DA } = require('../live.js'), VONG = require('./banchung-luat.js');
const MUC_BAN = { ...MUC_LIVE, ...VONG.MUC }; // them vong chung cua Tai Xiu, Bau Cua, Dua Thu, Lo To
const TEN = { longho: 'Rồng Hổ', longhoni: 'Long Hổ Đại Chiến', baccarat: 'Baccarat', roulette: 'Roulette', sicbo: 'Sicbo', xocdia: 'Xóc Đĩa', ...VONG.TEN };
const TRAN_IT = 1e7; // muc it nhat khong vuot CUOC_MAX cua o tu dat so chip (games.js), qua do thi nguoi choi khong tu go duoc

const vi = n => n.toLocaleString('vi-VN');
const chu = ([a, b]) => `${vi(a)} đến ${vi(b)}`;
const hop = v => Array.isArray(v) && v.length === 2 && v.every(Number.isSafeInteger) && v[0] >= IT_NHAT && v[0] <= TRAN_IT && v[1] >= v[0] && v[1] <= TOI_DA;

// Tra ve ham ma ban -> [it nhat moi cua, toi da moi van]. Dong luu hong (sua tay trong tep) thi ve mac dinh
function doc({ db, q }) {
  db.exec('CREATE TABLE IF NOT EXISTS mb_muc(ban TEXT PRIMARY KEY, it INTEGER NOT NULL, nhieu INTEGER NOT NULL)');
  return ban => {
    if (!Object.hasOwn(MUC_BAN, ban)) return undefined;
    const r = q('SELECT it, nhieu FROM mb_muc WHERE ban = ?').get(ban), v = r && [r.it, r.nhieu];
    return v && hop(v) ? v : [...MUC_BAN[ban]];
  };
}

function gan({ store, Err, admin, reason }) {
  const { q, audit } = store, muc = doc(store), bad = m => { throw new Err(400, m); };
  const bang = () => ({ ban: Object.keys(MUC_BAN).map(id => ({ id, ten: TEN[id] ?? id, muc: muc(id), macDinh: [...MUC_BAN[id]] })), itNhat: IT_NHAT, tranIt: TRAN_IT, toiDa: TOI_DA });
  const routes = {
    'GET /api/admin/mucban': admin(bang),
    // doi: { ma ban: [it, nhieu] | null la ve mac dinh }. Kiem het roi moi ghi; ca lenh nam trong mot giao dich
    'POST /api/admin/mucban': admin(c => {
      const lydo = reason(c), d = c.body.doi;
      if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
      const doi = [];
      for (const [id, v] of Object.entries(d)) {
        if (!Object.hasOwn(MUC_BAN, id)) bad('Không có bàn này.');
        if (v !== null && !hop(v)) bad(`${TEN[id]}: nhập số nguyên, mức ít nhất từ ${vi(IT_NHAT)} đến ${vi(TRAN_IT)}, mức tối đa không nhỏ hơn mức ít nhất và không quá ${vi(TOI_DA)}.`);
        const cu = muc(id), moi = v ?? [...MUC_BAN[id]];
        if (cu[0] !== moi[0] || cu[1] !== moi[1]) doi.push([id, v, cu, moi]);
      }
      if (!doi.length) bad('Mức mới giống mức đang chạy.');
      for (const [id, v] of doi) {
        if (v === null) q('DELETE FROM mb_muc WHERE ban = ?').run(id);
        else q('INSERT INTO mb_muc VALUES(?, ?, ?) ON CONFLICT(ban) DO UPDATE SET it = excluded.it, nhieu = excluded.nhieu').run(id, v[0], v[1]);
      }
      audit(c.admin.name, 'Đổi mức cược bàn Live', `${doi.map(([id, v, cu, moi]) => `${TEN[id]}: ${chu(cu)} → ${chu(moi)}${v === null ? ' (mặc định)' : ''}`).join('; ')}. Lý do: ${lydo}`);
      return bang();
    }),
  };
  return {
    routes, dong() {},
    file: p => p === '/dev/mucban-quantri.js' ? 'dev/mucban-quantri.js' : null,
    html: (f, d) => f === 'admin.html' ? d.replace('</body>', '<script src="/dev/mucban-quantri.js"></script></body>') : d,
  };
}
module.exports = { doc, gan, TRAN_IT };
