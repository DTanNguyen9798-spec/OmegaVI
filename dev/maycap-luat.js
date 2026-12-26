// Chi ban DEV: nam cap may cho Tien Len, Dem La, Sam Loc, Phom. Chay trong hop luat cua may chu (dev/maycap.js) va trong trinh duyet Dev (dev/maycap-web.js).
// May chi nhan bai cua minh va thong tin ca ban deu thay. th: ba tham so tu hoc cua mot cap, deu 0 (hoac mac dinh) thi dung y cach danh goc cua cap.
const CAP_TEN = [null, 'Tập sự', 'Dễ', 'Khá', 'Giỏi', 'Cao thủ'];
const CAP_GOC = { tienlen: 5, demla: 5, samloc: 5, phom: 3, lieng: 3 }; // cap dang chay khi chua ai chinh: dung cach may cua ban choi
const CAP_TH = { tienlen: { chan: 0, bo: 0, heo: 0 }, phom: { trien: 1.6, mom: 30, khongAn: 0 }, lieng: {} }; // lieng khong tu hoc: nguong cua tung cap da do (g/lieng.js)
CAP_TH.demla = CAP_TH.samloc = CAP_TH.tienlen;
// Bo sinh so lay hat tu cac thong tin may duoc thay: cung the bai thi cung nuoc di
function capSo(a) {
  let h = 2166136261;
  for (const x of a) h = Math.imul(h ^ x, 16777619) >>> 0;
  return () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

// ----- Tien Len, Dem La -----
function capTl(g, p, cap, th = CAP_TH.tienlen) {
  const v = tlView(g, p), moves = tlLegal(v.hand, v.table, v.must);
  if (!moves.length) return null;
  const all = moves.find(m => m.length === v.hand.length);
  if (all) return tlSort(all);
  const rd = capSo([...v.hand, 99, ...(v.table || []), 98, ...v.left, p, cap]);
  const nho = l => l.slice().sort((a, b) => Math.max(...a) - Math.max(...b) || b.length - a.length)[0];
  let m;
  if (cap === 1) m = v.table && rd() < .5 ? null : moves[rd() * moves.length | 0]; // tap su: danh bua
  else if (cap === 2) m = v.table ? nho(moves) : moves.slice().sort((a, b) => Math.min(...a) - Math.min(...b) || b.length - a.length)[0]; // de: la nho ra truoc, chan duoc la chan
  else if (cap === 3) m = tlBot(v);
  else m = tlKhon({ ...v, by: g.by, passed: g.passed.slice(), ra: (g.ra || []).slice(), dem: !!g.gia }, cap === 4 ? Math.min(60, g.mau || 60) : g.mau); // g.mau: cap nghi Chu chon luc chia (maynghi-cap.js)
  if (cap > 1 && v.table) {
    const gap = Math.min(...v.left.filter((x, i) => i !== p));
    if (!m) { if (rd() < th.chan) m = nho(moves); }
    else if (rd() < th.bo || (gap > 5 && m.some(c => tlRank(c) === 12) && rd() < th.heo)) m = null;
  }
  return m && tlSort(m);
}

// ----- Sam Loc -----
// Cap 5 la cach danh cua ban choi (g/samloc.js); cap 4 cung cach nghi nhung it van choi thu; cap 3 chia bai thanh bo roi theo quy tac; cap 2 la nho ra truoc;
// cap 1 danh bua. Tat ca chi nhin smView: bai minh va nhung gi ca ban deu thay. thu: so van choi thu (tu dau dung it hon cho nhanh)
const capSmHat = (v, cap) => smBoSo(Math.imul(smHat(v), 31) + cap);
function capSmBao(g, p, cap, thu) {
  const v = smView(g, p);
  if (cap === 1) return capSmHat(v, cap)() < .1;
  if (cap === 2) return false;
  if (cap === 3) return smChia(v.h).bo.length <= 2;
  return smNenBao(v, thu ?? (cap === 4 ? 30 : undefined));
}
function capSm(g, p, cap, th = CAP_TH.samloc, thu) {
  const v = smView(g, p), l = smNuoc(v.h, v.on);
  if (!l.length) return null;
  const het = l.find(m => (m >> 4 & 15) === v.h.n);
  if (het !== undefined) return smLaBai(g.hands[p], het);
  const rd = capSmHat(v, cap);
  let m;
  if (cap === 1) m = v.on >= 0 && rd() < .5 ? -1 : l[rd() * l.length | 0];
  else if (cap === 2) m = v.on >= 0 ? smChanDuoc(v.h, v.on) : l.reduce((a, b) => (b & 15) < (a & 15) || ((b & 15) === (a & 15) && (b >> 4 & 15) > (a >> 4 & 15)) ? b : a);
  else if (cap === 3) m = smNhanh({ h: [v.h, ...[1, 2, 3].map(i => ({ n: v.n[i] }))], p: [null], on: v.on, sam: v.sam }, 0, rd);
  else m = smNghi(v, thu ?? (cap === 4 ? Math.min(12, g.mau || 12) : g.mau));
  if (cap > 1 && v.on >= 0) {
    const gap = Math.min(...v.n.slice(1));
    if (m < 0) { if (rd() < th.chan) m = smChanDuoc(v.h, v.on); }
    else if (rd() < th.bo || (gap > 5 && (m & 15) === 12 && rd() < th.heo)) m = -1;
  }
  return smLaBai(g.hands[p], m);
}
// Mot viec cua ghe dang toi luot (tra loi bao Sam hay danh), nhu smMay
const capSmDi = (g, cap, th, thu) => g.hoi ? smBao(g, g.turn, capSmBao(g, g.turn, cap, thu)) : smDanh(g, g.turn, capSm(g, g.turn, cap, th, thu));

// ----- Phom -----
const capPhomGia = (v, i, th) => {
  const b = pmBest(pmDrop(v.hand, i), v.eaten, v.final ? v.table : []);
  return b.pts + (b.mom ? th.mom : 0) - (v.final ? 0 : th.trien * pmHope(b.rest, [...v.seen, v.hand[i]])) - pmV(v.hand[i]) / 100;
};
const capBo = () => { const d = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]); return d; };
function capPhomBo(v, th) {
  let pick = -1, low = Infinity;
  for (const i of pmDiscards(v.hand, v.eaten)) { const x = capPhomGia(v, i, th); if (x < low) { low = x; pick = i; } }
  return pick;
}
// Mot nuoc cua ghe g.turn theo cach "kha" (dung trong van choi thu cua cap 5)
function capPhomNhanh(g, th) {
  if (g.phase === 'take') return pmTake(g, pmBotEat(pmView(g)));
  return pmDiscard(g, capPhomBo(pmView(g), th));
}
// Cap 4 (rut thu it) va cap 5 (rut thu nhieu): rut thu bai ba nha kia va noc tu cac la chua thay, choi toi het van. lam(g): ap nuoc dang xet. Tra ve so lan thang
function capPhomThu(g, viec, th, so, rd) {
  const p = g.turn, v = pmView(g), biet = new Set([...v.hand, ...g.discards.flat(), ...g.melds.flat(2), ...g.eaten.flat()].map(pmKey));
  const an = capBo().filter(c => !biet.has(pmKey(c))), tong = viec.map(() => 0);
  for (let n = 0; n < so; n++) {
    for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0, t = an[i]; an[i] = an[j]; an[j] = t; }
    let o = 0;
    // La da an nam tren tay chu cua no (ca ban deu thay); phan con lai cua tay moi rut thu
    const hands = g.hands.map((h, q) => q === p ? h : [...g.eaten[q].filter(c => h.some(x => pmKey(x) === pmKey(c))), ...an.slice(o, o += h.length - g.eaten[q].filter(c => h.some(x => pmKey(x) === pmKey(c))).length)]);
    // Van thu khong biet la an cua nha khac ghep voi la nao, nen coi nhu la thuong (khong thi bai rut thu co the khong xep duoc)
    const gia = JSON.stringify({ ...g, hands, eaten: g.eaten.map((e, q) => q === p ? e : []), stock: an.slice(o), di: undefined, capMay: undefined, hoc: undefined, sap: undefined });
    viec.forEach((lam, k) => {
      const s = JSON.parse(gia);
      lam(s);
      for (let i = 0; !s.done && i < 60; i++) capPhomNhanh(s, th);
      tong[k] += s.winner === p;
    });
  }
  return tong;
}
function capPm(g, cap, th = CAP_TH.phom, mau = 24) {
  const p = g.turn, v = pmView(g), rd = capSo([...v.hand.map(pmKey), 99, ...v.seen.map(pmKey), 98, v.last ? pmKey(v.last) : 0, p, g.turns[p], cap]);
  if (g.phase === 'take') {
    const duoc = !!v.last && pmCanEat(v.hand, v.eaten, v.last);
    let an = false;
    if (duoc) {
      if (cap === 1) an = rd() < .5;
      else if (cap >= 4) { const t = capPhomThu(g, [s => pmTake(s, true), s => pmTake(s, false)], th, cap === 4 ? mau / 2 : mau * 2, rd); an = t[0] === t[1] ? pmBotEat(v) : t[0] > t[1]; }
      else an = pmBotEat(v) && !(cap > 1 && rd() < th.khongAn);
    }
    const c = an ? g.last.c : null;
    pmTake(g, an);
    return { p, type: an ? 'eat' : 'draw', c };
  }
  const duoc = pmDiscards(v.hand, v.eaten);
  let i;
  if (cap === 1) i = duoc[rd() * duoc.length | 0]; // tap su: tha bua
  else if (cap === 2) { const le = pmBest(v.hand, v.eaten, []).rest, k = new Set(le.map(pmKey)); i = duoc.slice().sort((a, b) => k.has(pmKey(v.hand[b])) - k.has(pmKey(v.hand[a])) || pmV(v.hand[b]) - pmV(v.hand[a]))[0]; } // de: tha la le to nhat
  else if (cap === 3) i = capPhomBo(v, th);
  else {
    // Gioi, cao thu: chon vai la dang tha nhat roi choi thu tung la
    const xet = duoc.map(j => [j, capPhomGia(v, j, th)]).sort((a, b) => a[1] - b[1]).slice(0, cap === 4 ? 2 : 4).map(x => x[0]);
    const t = xet.length > 1 ? capPhomThu(g, xet.map(j => s => pmDiscard(s, j)), th, cap === 4 ? mau / 2 : mau, rd) : [0];
    i = xet[t.indexOf(Math.max(...t))];
  }
  const c = g.hands[p][i];
  pmDiscard(g, i);
  return { p, type: 'out', c, lay: g.turns[p] === 4 };
}

// ----- Tu dau: mot bo bai chia mot lan, ghe k thu hai bo tham so; tra ve diem cua ghe k -----
// chan: ti le nguoi that chan khi chan duoc (ghe 0 trong van tu dau bat chuoc), null neu chua du so lieu
function capDau(tro, cap, thK, thKia, hat, k, chan) {
  const rd = capSo([hat, 7]);
  if (tro === 'phom') {
    const d = capBo(); for (let i = 51; i; i--) { const j = rd() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; }
    const g = pmDeal(100, hat % 4, d);
    for (let i = 0; !g.done && i < 100; i++) capPm(g, cap, g.turn === k ? thK : thKia, 8);
    return g.winner === k ? 1 : 0;
  }
  const d = [...Array(52).keys()]; for (let i = 51; i; i--) { const j = rd() * (i + 1) | 0, t = d[i]; d[i] = d[j]; d[j] = t; }
  if (tro === 'samloc') {
    const g = smNew(100, hat % 4, d, hat), thu = cap === 4 ? 4 : cap === 5 ? 12 : undefined;
    for (let i = 0; !g.done && i < 1000; i++) {
      const p = g.turn;
      if (p === 0 && k && chan !== null && g.table && !g.hoi) { const m = smChanDuoc(smDem(g.hands[0]), smSo(g.table)); if (!smDanh(g, 0, m >= 0 && rd() < chan ? smLaBai(g.hands[0], m) : null)) throw new Error('nuoc loi'); }
      else if (!capSmDi(g, cap, p === k ? thK : thKia, thu)) throw new Error('nuoc loi');
    }
    return g.win === k ? 1 : 0;
  }
  const g = tlNew(100, hat % 4, d);
  for (let i = 0; !g.done && i < 1000; i++) {
    const p = g.turn;
    let m = capTl(g, p, cap, p === k ? thK : thKia);
    if (p === 0 && k && chan !== null && g.table) { const l = tlLegal(g.hands[0], g.table, g.must); m = l.length && rd() < chan ? tlSort(l.sort((a, b) => Math.max(...a) - Math.max(...b))[0]) : null; }
    if (!tlApply(g, p, m)) throw new Error('nuoc loi');
  }
  if (tro !== 'demla') return g.win === k ? 1 : 0;
  const phat = h => h.length === 13 ? 26 : h.length ? Math.min(26, h.length + 2 * h.filter(c => c >= 48).length) : 0;
  return g.win === k ? g.hands.reduce((s, h) => s + phat(h), 0) * .95 / 26 : -phat(g.hands[k]) / 26;
}
