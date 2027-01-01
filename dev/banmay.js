// Ghe may o ban chung (live.js): quan tri bat tat va chinh so may tung tro. Chi ban DEV. May chi de ban co nguoi:
// hien bang biet danh (chu du an 29/12), cuoc cua may la cuoc ao, khong dung chip that, ti le tra, gioi han, hu hay bao cao tien.
const VONG = require('./banchung-luat.js'), MUC_BAN = { ...require('../live.js').MUC_BAN, ...VONG.MUC };
const TEN = { longho: 'Rồng Hổ', longhoni: 'Long Hổ Đại Chiến', baccarat: 'Baccarat', roulette: 'Bánh Xe Vịnh (Roulette)', sicbo: 'Sicbo', xocdia: 'Xóc Đĩa', ...VONG.TEN };
const MAC_DINH = 5, TOI_DA_MAY = 8;

// Tra ve ham ma tro -> so may (0 la tat)
function doc({ db, q }) {
  db.exec('CREATE TABLE IF NOT EXISTS bc_may(tro TEXT PRIMARY KEY, so INTEGER NOT NULL)');
  return tro => Object.hasOwn(MUC_BAN, tro) ? q('SELECT so FROM bc_may WHERE tro = ?').get(tro)?.so ?? MAC_DINH : 0;
}

function gan({ store, Err, admin, reason }) {
  const { q, audit } = store, may = doc(store), bad = m => { throw new Err(400, m); };
  const bang = () => ({ tro: Object.keys(MUC_BAN).map(id => ({ id, ten: TEN[id] ?? id, so: may(id) })), toiDa: TOI_DA_MAY });
  return {
    routes: {
      'GET /api/admin/banmay': admin(bang),
      // doi: { ma tro: so may, 0 la tat }
      'POST /api/admin/banmay': admin(c => {
        const lydo = reason(c), d = c.body.doi;
        if (!d || typeof d !== 'object' || Array.isArray(d) || !Object.keys(d).length) bad('Chưa đổi gì.');
        for (const [id, v] of Object.entries(d)) {
          if (!Object.hasOwn(MUC_BAN, id)) bad('Không có trò này.');
          if (!Number.isSafeInteger(v) || v < 0 || v > TOI_DA_MAY) bad(`Số máy từ 0 đến ${TOI_DA_MAY}.`);
        }
        for (const [id, v] of Object.entries(d)) q('INSERT INTO bc_may VALUES(?, ?) ON CONFLICT(tro) DO UPDATE SET so = excluded.so').run(id, v);
        audit(c.admin.name, 'Đổi số máy ở bàn chung', `${Object.entries(d).map(([id, v]) => `${TEN[id]}: ${v ? v + ' máy' : 'tắt'}`).join('; ')}. Lý do: ${lydo}`);
        return bang();
      }),
    },
    dong() {},
    file: p => p === '/dev/banmay-quantri.js' ? 'dev/banmay-quantri.js' : null,
    html: (f, d) => f === 'admin.html' ? d.replace('</body>', '<script src="/dev/banmay-quantri.js"></script></body>') : d,
  };
}
module.exports = { doc, gan };
