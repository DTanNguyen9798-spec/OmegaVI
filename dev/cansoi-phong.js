// Chi ban DEV (dev/cansoi.js goi): tim dau hieu hai nguoi that o phong choi chung nhuong nhau, tu bien ban van (pb_van, pb_van_ng; giu 30 ngay).
// Moi tro mot cach do (DO, hay bo noi tu dang ky qua truong 'nhuong', xem dev/phong.js). Cach do nao cung chung mot dang: "A lam viec X nhieu bat thuong khi viec do co loi cho B":
//   - Tien Len, Dem La, Sam Loc (loai 'bo'): A bo luot trong khi tay bai chan duoc, luc B giu ban. Moc: chinh A truoc ghe may, va ghe may truoc B.
//   - Phom (loai 'tha'): B ngoi ngay sau A, A dang co ca la B an duoc lan la B khong an duoc, ma danh la B an duoc. Moc nhu tren. Dung lai van tu day so da rut.
//   - Lieng (loai 'to', can tu ba nguoi that): A tay yeu ma to truoc tien khi B (chua di nuoc nao) cam tay manh. Moc: chinh A cung tinh huong do luc B khong manh.
//     Chi tinh dip CHUA AI TO va B CHUA DI: nuoc da thay khi do khong phu thuoc bai B, nguoi choi that co kieu danh nao thi hai ti le van nhu nhau. Tinh ca dip da co
//     nguoi to thi bao oan nguoi hay to lai, va nguoi ngoai ngoi cung cap bat tay (cu to cua nguoi trong cap lo bai cua nguoi kia).
//   - Texas, hai cach do rieng:
//     'up' (can tu ba nguoi that): A cam bai manh ma van up truoc cu cuoc khong qua co pot cua B. Moc: A cung tinh huong truoc NGUOI KHAC, va nguoi khac truoc B.
//       Cu cuoc lon hon pot khong tinh: nguoi than trong up truoc nguoi hay tat tay la chuyen thuong.
//     'day' (hai nguoi that cung do duoc): nhu Lieng, chi o vong dau, A tay yeu ma to luc chua ai to va B (chua di) cam tay manh. Moc: chinh A luc B khong manh.
// Chi bao khi ti le do cao hon HAN moi moc. Cac so deu lay tu van co tu hai nguoi that.
// Day la DAU HIEU: quan tri xem lai cac van, va hai nguoi do tu nay xep khac ban (dev/phong-chan.js). Khong tru chip, khong khoa, khong ghi nghi.
// Khong thay duoc: nhom chi choi it van; Texas nhuong bang cach cu theo bai rac, up truoc cu cuoc lon hon pot, hay ban chi hai nguoi ma khong to day chip; Tien Len, Dem La, Sam Loc nhuong bang cach khac bo luot (la nho); Phom giu bai, an ho, chan may; Lieng up nhuong ban, hay chi co
// hai nguoi that.
const { hopLuat } = require('../choi.js');
const L = hopLuat('({ tlLegal, smDem, smSo, smChanDuoc })');
const chanTL = (tay, ban) => L.tlLegal(tay, ban, null).length > 0;
const chan = { tienlen: chanTL, demla: chanTL, samloc: (tay, ban) => L.smChanDuoc(L.smDem(tay), L.smSo(ban)) >= 0 };
// IT: so lan co dip chon it nhat o moi so; VAN_IT: trai tren it nhat ngan ay van. LECH va Z: cao hon moc bay nhieu, va qua Z sai so chuan (nhieu cap nen de cao)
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
// ---- Phom ----
// Phan luat nap khi can: dev/phong-phom.js va choi.js
let PM;
const phom = () => PM ??= { noi: require('./phong-phom.js'), ...hopLuat('({ pmDiscards, pmCanEat, pmMelds, pmKey })') };
// Dung lai van tu day so da rut. v: { muc, rut, kq }. Van khong dung lai duoc (luat da doi) thi bo ca van
function demPhom(v, nguoi, cong) {
  const { noi, pmDiscards, pmCanEat, pmMelds, pmKey } = phom();
  let i = 0;
  const g = noi.chia(v.muc, v.kq.truoc, () => v.rut[i++][1]), ra = [];
  // Loc nhanh truoc khi hoi pmCanEat (cham): la c phai ghep duoc vao mot phom voi tay nguoi sau
  const an = (p, c) => { const h = [...g.hands[p], c], bit = 1 << (h.length - 1); return pmMelds(h).some(m => m & bit) && pmCanEat(g.hands[p], g.eaten[p], c); };
  for (const [s, l] of v.kq.nuoc) {
    const sau = (s + 1) % 4, a = nguoi.get(s), b = nguoi.get(sau);
    // La cuoi cung cua van khong ai an duoc nua
    if (l.viec === 'danh' && (a !== undefined || b !== undefined) && g.turns.reduce((x, y) => x + y) < 15) {
      const h = g.hands[s], ds = pmDiscards(h, g.eaten[s]).map(k => [pmKey(h[k]), an(sau, h[k])]);
      if (ds.some(x => x[1]) && ds.some(x => !x[1])) ra.push([a !== undefined ? b !== undefined ? `n:${a}:${b}` : `a:${a}` : `b:${b}`, !!ds.find(x => x[0] === l.la)?.[1]]);
    }
    if (noi.di(g, s, l) === null) return;
  }
  ra.forEach(x => cong(...x));
}

// ---- Lieng ----
// YEU, MANH: phan tay bai yeu hon tay do (lgManh). Tay yeu ma to la khong co ly do tu bai cua minh
const YEU = .5, MANH = .7;
let LG;
function demLieng(v, nguoi, cong) {
  LG ??= hopLuat('({ lgManh })');
  if (nguoi.size < 3) return; // hai nguoi that thi khong co nguoi thu ba (ghe may khong duoc chia bai)
  const manh = v.kq.hands.map(h => h.length ? LG.lgManh(h) : 0);
  const daDi = [false, false, false, false];
  let cao = 1;
  for (const [g, l] of v.kq.nuoc) {
    const a = nguoi.get(g);
    if (a !== undefined && cao === 1 && manh[g] < YEU) for (const [k, b] of nguoi) if (k !== g && !daDi[k]) cong(manh[k] >= MANH ? `n:${a}:${b}` : `a:${a}:${b}`, l.viec === 'to');
    daDi[g] = true; if (l.viec === 'to') cao++;
  }
}

// ---- Texas ----
// TX_MANH_UP: bai tu doi cao nhat tro len (vong dau: doi 6 tro len, A-K dong chat). TX_YEU, TX_MANH: muc yeu va manh cua hai la dau (TX.sucBai)
const TX_MANH_UP = .65, TX_YEU = .35, TX_MANH = .55;
let TX;
// Dung lai van tu day so da rut; xem(g, ghe, lenh, chon, to) goi truoc moi nuoc, to: ghe to gan nhat cua vong. Tra ve false neu khong dung lai duoc (luat da doi)
function choiTexas(v, xem) {
  TX ??= require('./phong-texas.js');
  let i = 0, to = null;
  const g = TX.chia(v.muc, v.kq.truoc, () => v.rut[i++][1], v.kq.nguoi, v.kq.vao);
  for (const [s, l] of v.kq.nuoc) {
    const { vong, cao } = g;
    xem(g, s, l, TX.chon(g, s), to);
    if (TX.di(g, s, l) === null) return false;
    // Tat tay ma khong vuot muc dang co chi la theo
    if (g.vong !== vong) to = null; else if (g.cao > cao) to = s;
  }
  return true;
}
function demTexasUp(v, nguoi, cong) {
  const ra = [];
  const ok = choiTexas(v, (g, s, l, c, to) => {
    const a = nguoi.get(s), b = nguoi.get(to);
    // theo <= nua pot (da gom cu cuoc): cu cuoc khong qua co pot truoc no
    if (a !== undefined && b !== undefined && c.theo > 0 && c.theo * 2 <= g.tong.reduce((x, y) => x + y) && TX.sucBai(g, s) >= TX_MANH_UP) ra.push([`n:${a}:${b}`, l.viec === 'up']);
  });
  if (ok) ra.forEach(x => cong(...x));
}
function demTexasDay(v, nguoi, cong) {
  const ra = [], daDi = new Set();
  const ok = choiTexas(v, (g, s, l, c, to) => {
    const a = nguoi.get(s);
    // Chi vong dau: tu vong sau nuoc cua B o cac vong truoc da lo bai
    if (a !== undefined && g.vong === 0 && to === null && c.toMax !== null && TX.sucBai(g, s) < TX_YEU)
      for (const [k, b] of nguoi) if (k !== s && !daDi.has(k)) ra.push([TX.sucBai(g, k) >= TX_MANH ? `n:${a}:${b}` : `a:${a}:${b}`, l.viec === 'to' || l.viec === 'het']);
    daDi.add(s);
  });
  if (ok) ra.forEach(x => cong(...x));
}

// ---- Cac cach do ----
// loai: cac tro cung loai cong chung so. moc: so moc phai vuot (2: chinh A, va nguoi khac truoc B; 1: chi chinh A). dem(v, nguoi, cong): v = { tro, muc, rut, kq },
// nguoi: Map ghe -> ma so, cong(khoa, co): khoa 'n:a:b' dip A lam loi cho B; 'a:a' hay 'a:a:b' dip cua A de lam moc; 'b:b' dip cua ghe may truoc B
const DO = {};
// Mot tro co the co nhieu cach do (mang), moi cach mot loai rieng
function dangKy(tro, cach) { DO[tro] = [cach].flat().map(c => ({ loai: tro, moc: 2, ...c })); }
for (const tro of Object.keys(chan)) dangKy(tro, { loai: 'bo', dem: (v, nguoi, cong) => demVan(v.kq, nguoi, chan[tro], cong) });
dangKy('phom', { loai: 'tha', dem: demPhom });
dangKy('lieng', { loai: 'to', moc: 1, dem: demLieng });
dangKy('texas', [{ loai: 'up', dem: demTexasUp }, { loai: 'day', moc: 1, dem: demTexasDay }]);

// Kiem dinh hai ti le: p1 = k1/n1 cao hon p0 = k0/n0 bao nhieu sai so chuan
function z(k1, n1, k0, n0) { const p = (k1 + k0) / (n1 + n0), se = Math.sqrt(p * (1 - p) * (1 / n1 + 1 / n0)); return se > 0 ? (k1 / n1 - k0 / n0) / se : 0; }

async function soiNhuong(q, { luc = Date.now(), nguong = NGUONG } = {}) {
  if (!q("SELECT 1 FROM pragma_table_info('pb_van') WHERE name = 'nguoi'").get()) return [];
  const tu = luc - 30 * NGAY, ghe = new Map();
  const CHON = 'FROM pb_van WHERE luc >= ? AND nguoi >= 2 AND kq IS NOT NULL ORDER BY luc DESC LIMIT ?';
  const ds = q(`SELECT van, tro, muc, nguoi, kq, rut, luc ${CHON}`).all(tu, TOI_DA_VAN);
  // Chi doc ghe cua cac van se xet, khong keo ca van mot nguoi
  for (const x of q(`SELECT van, pid, ghe FROM pb_van_ng WHERE hoan = 0 AND tra IS NOT NULL AND van IN (SELECT van ${CHON})`).all(tu, TOI_DA_VAN)) { if (!ghe.has(x.van)) ghe.set(x.van, new Map()); ghe.get(x.van).set(x.ghe, x.pid); }
  const dem = new Map(), vanCap = new Map();
  let nghi = Date.now();
  for (const v of ds) {
    if (Date.now() - nghi >= 20) { await new Promise(r => setImmediate(r)); nghi = Date.now(); } // khong giu luong chinh lau (Phom phai dung lai van)
    const nguoi = ghe.get(v.van), cacCach = Object.hasOwn(DO, v.tro) && DO[v.tro];
    // Thieu dong (tai khoan da xoa): khong biet ghe nao la may, bo ca van
    if (!cacCach || nguoi?.size !== v.nguoi) continue;
    for (const cach of cacCach) {
      const cong = (khoa, co) => {
        const k = `${cach.loai}|${khoa}`, o = dem.get(k) ?? { n: 0, k: 0, cach, khoa }; o.n++; o.k += co; dem.set(k, o);
        if (khoa[0] === 'n') { if (!vanCap.has(k)) vanCap.set(k, new Map()); vanCap.get(k).set(v.van, v.luc); }
      };
      try { cach.dem({ tro: v.tro, muc: v.muc, rut: JSON.parse(v.rut ?? '[]'), kq: JSON.parse(v.kq) }, nguoi, cong); }
      catch (e) { console.error('Dò nhường nhau', v.tro, e.message); } // mot van hong khong lam dung ca lan soi
    }
  }
  // Tong dip cua moi nguoi voi nguoi that khac, cong mot luot (khong quet lai ca bang cho tung cap: nhieu nguoi thi so cap len toi hang tram nghin)
  const truoc = new Map(), sau = new Map(), them = (m, k, o) => { const t = m.get(k) ?? { n: 0, k: 0 }; t.n += o.n; t.k += o.k; m.set(k, t); };
  const nghiCap = async () => { if (Date.now() - nghi >= 20) { await new Promise(r => setImmediate(r)); nghi = Date.now(); } };
  let i = 0;
  for (const o of dem.values()) {
    if (++i % 1000 === 0) await nghiCap();
    if (o.khoa[0] !== 'n') continue;
    const [, a, b] = o.khoa.split(':');
    them(truoc, `${o.cach.loai}|${a}`, o); them(sau, `${o.cach.loai}|${b}`, o);
  }
  const ra = [];
  for (const [k, o] of dem) {
    if (++i % 1000 === 0) await nghiCap();
    // Loc truoc: it van, it dip, hay ti le chua toi LECH thi khong moc nao lam no thanh dau hieu
    const p = o.k / o.n;
    if (o.khoa[0] !== 'n' || o.n < nguong.it || p < nguong.lech || vanCap.get(k).size < nguong.van) continue;
    const [, a, b] = o.khoa.split(':').map(Number), { loai, moc } = o.cach, so = x => dem.get(`${loai}|${x}`);
    // Moc la ghe may. Ban bon nguoi that khong co ghe may nen co the thieu mau: gop them dip cua A truoc NGUOI KHAC (moc A), cua nguoi khac truoc B (moc B)
    const bu = (x, tong) => x?.n >= nguong.it ? x : { n: (x?.n ?? 0) + tong.n - o.n, k: (x?.k ?? 0) + tong.k - o.k, gop: true };
    // Moc 1 (Lieng): chi chinh A luc dieu kien khong co, khong gop dip 'n' (la dip dang nghi) lam moc
    const A = so(`a:${a}:${b}`) ?? (moc > 1 ? bu(so(`a:${a}`), truoc.get(`${loai}|${a}`)) : so(`a:${a}`)), B = moc > 1 && bu(so(`b:${b}`), sau.get(`${loai}|${b}`)), mocs = moc === 1 ? [A] : [A, B];
    if (mocs.some(m => !m || m.n < nguong.it)) continue;
    if (mocs.every(m => p - m.k / m.n >= nguong.lech && z(o.k, o.n, m.k, m.n) >= nguong.z)) ra.push({ a, b, loai, van: vanCap.get(k).size, n: o.n, k: o.k, rieng: A.k / A.n, ...(A.gop && { gopA: true }), ...(moc > 1 && { may: B.k / B.n }), ...(B?.gop && { gopB: true }), moi: Math.max(...vanCap.get(k).values()) });
  }
  return ra;
}
// Moc co gop dip truoc nguoi that thi khong duoc ghi la 'doi thu tu dong'
const DOI = gop => gop ? 'người khác' : 'đối thủ tự động';
const haiMoc = (B, x, pt) => `Với ${DOI(x.gopA)}: ${pt(x.rieng)}; ${DOI(x.gopB)} trước ${B}: ${pt(x.may)}.`;
const CAU = {
  bo: (A, B, so, x, pt) => `${A} bỏ lượt ${so} dù chặn được bài của ${B}, qua ${x.van} ván. ${haiMoc(B, x, pt)}`,
  tha: (A, B, so, x, pt) => `${A} thả lá ${B} ăn được ${so} dù còn lá khác, qua ${x.van} ván. ${haiMoc(B, x, pt)}`,
  to: (A, B, so, x, pt) => `${A} tố khi bài yếu ${so} lúc chưa ai tố và ${B} (chưa đi) cầm bài mạnh, qua ${x.van} ván; lúc ${B} không mạnh: ${pt(x.rieng)}.`,
  up: (A, B, so, x, pt) => `${A} úp bài mạnh ${so} khi ${B} cược không quá cỡ pot, qua ${x.van} ván. ${haiMoc(B, x, pt)}`,
};
CAU.day = CAU.to; // Texas vong dau: cung mot cau voi Lieng
function cauNhuong(q, x) {
  const ten = id => `${q('SELECT name FROM players WHERE id = ?').get(id)?.name ?? '?'} (#${id})`, pt = v => `${Math.round(v * 100)}%`;
  const loai = x.loai ?? 'bo', so = `${x.k}/${x.n} lần (${pt(x.k / x.n)})`;
  const cau = Object.hasOwn(CAU, loai) ? CAU[loai] : (A, B) => `${A} có nước đi lợi cho ${B} ${so}, qua ${x.van} ván; bình thường: ${pt(x.rieng)}.`;
  return `Phòng chung: ${cau(ten(x.a), ten(x.b), so, x, pt)} Chỉ là dấu hiệu, xem lại ván.`;
}
module.exports = { soiNhuong, cauNhuong, demVan, dangKy, NGUONG };
