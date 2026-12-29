// Chi ban DEV (dev/cansoi.js goi): tim dau hieu hai nguoi that o phong choi chung nhuong nhau, tu bien ban van (pb_van, pb_van_ng; giu 30 ngay).
// Chi xet Tien Len, Dem La, Sam Loc: co nuoc "bo luot" nen do duoc. Phom khong co, chua do.
// Do MOT viec: A bo luot trong khi tay bai chan duoc, khi B (nguoi that) dang giu ban. Chi bao khi ti le do cao hon HAN ca hai moc:
//   - chinh A khi ghe may giu ban (thoi quen giu bai cua A),
//   - ghe may khi B giu ban (kieu danh cua B: B hay ra bo lon thi ai cung it chan).
// Ba so deu lay tu van co tu hai nguoi that. Day la DAU HIEU de quan tri xem lai cac van, khong phai ket luan: khong tru chip, khong khoa, khong ghi nghi.
// Khong thay duoc: cach thong dong khong qua bo luot (nhuong quyen di bang la nho), nhom chi choi it van.
const { hopLuat } = require('../choi.js');
const L = hopLuat('({ tlLegal, smDem, smSo, smChanDuoc })');
const chanTL = (tay, ban) => L.tlLegal(tay, ban, null).length > 0;
const CHAN = { tienlen: chanTL, demla: chanTL, samloc: (tay, ban) => L.smChanDuoc(L.smDem(tay), L.smSo(ban)) >= 0 };
// IT: so lan chan duoc it nhat o moi so; VAN_IT: trai tren it nhat ngan ay van. LECH va Z: cao hon moc bay nhieu, va qua Z sai so chuan (nhieu cap nen de cao)
const NGUONG = { it: 40, van: 10, lech: .25, z: 4 }, TOI_DA_VAN = 5000, NGAY = 864e5;

// Mot van: moi lan mot ghe phai chon "de len hay bo" trong khi chan duoc thi cong(khoa, co bo khong). kq: bien ban (tay con lai va moi nuoc),
// nguoi: Map ghe -> ma so (ghe khong co trong do la ghe may). Khoa: 'n:a:b' nguoi a truoc ban cua nguoi b, 'a:a' nguoi a truoc ghe may, 'b:b' ghe may truoc nguoi b
function demVan(kq, nguoi, chan, cong) {
  // Tay luc chia = tay con lai + moi la da danh
  const tay = kq.hands.map(h => new Set(h));
  for (const [g, l] of kq.nuoc) for (const c of l.la ?? []) tay[g].add(c);
  let ban = null, giu = null;
  for (const [g, l] of kq.nuoc) {
    if (l.la === undefined) continue; // tra loi bao Sam
    // Di dau vong (chua co bai tren ban, hay ca ban da bo va den luot lai nguoi giu) thi khong phai lua chon de hay bo
    if (ban !== null && giu !== g && (l.la || chan([...tay[g]].sort((x, y) => x - y), ban))) {
      const a = nguoi.get(g), b = nguoi.get(giu), khoa = a !== undefined ? b !== undefined ? `n:${a}:${b}` : `a:${a}` : b !== undefined ? `b:${b}` : null;
      if (khoa) cong(khoa, !l.la);
    }
    if (l.la) { for (const c of l.la) tay[g].delete(c); ban = l.la; giu = g; }
  }
}
// Kiem dinh hai ti le: p1 = k1/n1 cao hon p0 = k0/n0 bao nhieu sai so chuan
function z(k1, n1, k0, n0) { const p = (k1 + k0) / (n1 + n0), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n0)); return se > 0 ? (k1 / n1 - k0 / n0) / se : 0; }

async function soiNhuong(q, { luc = Date.now(), nguong = NGUONG } = {}) {
  if (!q("SELECT 1 FROM pragma_table_info('pb_van') WHERE name = 'nguoi'").get()) return [];
  const tu = luc - 30 * NGAY, ghe = new Map();
  const CHON = 'FROM pb_van WHERE luc >= ? AND nguoi >= 2 AND kq IS NOT NULL ORDER BY luc DESC LIMIT ?';
  const ds = q(`SELECT van, tro, nguoi, kq, luc ${CHON}`).all(tu, TOI_DA_VAN);
  // Chi doc ghe cua cac van se xet, khong keo ca van mot nguoi
  for (const x of q(`SELECT van, pid, ghe FROM pb_van_ng WHERE hoan = 0 AND tra IS NOT NULL AND van IN (SELECT van ${CHON})`).all(tu, TOI_DA_VAN)) { if (!ghe.has(x.van)) ghe.set(x.van, new Map()); ghe.get(x.van).set(x.ghe, x.pid); }
  const dem = new Map(), vanCap = new Map();
  let i = 0;
  for (const v of ds) {
    if (++i % 100 === 0) await new Promise(r => setImmediate(r)); // khong giu luong chinh lau
    const nguoi = ghe.get(v.van), chan = CHAN[v.tro];
    // Thieu dong (tai khoan da xoa): khong biet ghe nao la may, bo ca van
    if (!chan || nguoi?.size !== v.nguoi) continue;
    demVan(JSON.parse(v.kq), nguoi, chan, (khoa, bo) => {
      const o = dem.get(khoa) ?? { n: 0, k: 0 }; o.n++; o.k += bo; dem.set(khoa, o);
      if (khoa[0] === 'n') { if (!vanCap.has(khoa)) vanCap.set(khoa, new Map()); vanCap.get(khoa).set(v.van, v.luc); }
    });
  }
  const ra = [];
  for (const [khoa, o] of dem) {
    if (khoa[0] !== 'n') continue;
    const [, a, b] = khoa.split(':').map(Number), A = dem.get(`a:${a}`), B = dem.get(`b:${b}`), van = vanCap.get(khoa).size;
    if (van < nguong.van || [o, A, B].some(x => !x || x.n < nguong.it)) continue;
    const p = o.k / o.n;
    if ([A, B].every(m => p - m.k / m.n >= nguong.lech && z(o.k, o.n, m.k, m.n) >= nguong.z)) ra.push({ a, b, van, n: o.n, k: o.k, rieng: A.k / A.n, may: B.k / B.n, moi: Math.max(...vanCap.get(khoa).values()) });
  }
  return ra;
}
function cauNhuong(q, { a, b, van, n, k, rieng, may }) {
  const ten = id => `${q('SELECT name FROM players WHERE id = ?').get(id)?.name ?? '?'} (#${id})`, pt = v => `${Math.round(v * 100)}%`;
  return `Phòng chung: ${ten(a)} bỏ lượt ${k}/${n} lần (${pt(k / n)}) dù chặn được bài của ${ten(b)}, qua ${van} ván. Với đối thủ tự động: ${pt(rieng)}; đối thủ tự động trước ${ten(b)}: ${pt(may)}. Chỉ là dấu hiệu, xem lại ván.`;
}
module.exports = { soiNhuong, cauNhuong, demVan, NGUONG };
