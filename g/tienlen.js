// Tien Len mien Nam: nguoi choi (ghe 0) va ba may. La bai la so 0..51 = bac * 4 + chat.
// Bac 0..12 la 3..A, 2; chat 0..3 la bich, chuon, ro, co. So lon hon la la manh hon.
const tlRank = c => c >> 2;
const tlCode = ([r, s]) => (r === 2 ? 12 : r - 3) * 4 + s;
const tlPair = c => [tlRank(c) === 12 ? 2 : tlRank(c) + 3, c & 3];
const tlSort = h => h.slice().sort((a, b) => a - b);
const tlName = c => `${face(tlPair(c)[0])}${'♠♣♦♥'[c & 3]}`;
const tlPrize = /*{DEV*/(bet, muc) => bet * 4 - Math.floor(bet * 4 * (100 - (muc >= 85 ? muc : 95)) / 100)/*LIVE:bet => bet * 4 - Math.floor(bet * 4 * 5 / 100)}*/;
// May: ten, chan dung trong TL_MAT
const TL_BOTS = [null, ['Bảy Phong', 'phong'], ['Út Diễm', 'diem'], ['Năm Khôi', 'khoi']];
const tlWho = p => p ? TL_BOTS[p][0] : 'Bạn';

// ===== Nhan dang bo va so bai =====
// Tra ve { t, n, top } hoac null. t: rac, doi, ba, quy, sanh, thong
function tlType(cards) {
  const h = tlSort(cards), n = h.length, r = h.map(tlRank);
  if (!n) return null;
  const top = h[n - 1], same = r.every(x => x === r[0]), of = t => ({ t, n, top });
  if (same) return n <= 4 ? of(['rac', 'doi', 'ba', 'quy'][n - 1]) : null;
  if (r[n - 1] === 12) return null; // heo khong nam trong sanh hay doi thong
  if (n >= 3 && r.every((x, i) => x === r[0] + i)) return of('sanh');
  if (n >= 6 && n % 2 === 0 && r.every((x, i) => x === r[0] + (i >> 1))) return of('thong');
  return null;
}
// a, b la ket qua tlType. a co de duoc len b khong
function tlBeats(a, b) {
  if (!a) return false;
  if (!b) return true;
  if (a.t === b.t && a.n === b.n) return a.top > b.top;
  const heo = tlRank(b.top) === 12;
  const four = a.t === 'thong' && a.n >= 8;
  if (heo && b.t === 'rac') return a.t === 'quy' || a.t === 'thong';
  if (heo && b.t === 'doi') return a.t === 'quy' || four;
  return b.t === 'quy' && four;
}
const tlIsBomb = m => m.t === 'quy' || m.t === 'thong';
function tlLabel(cards) {
  const m = tlType(cards), r = c => face(tlPair(c)[0]), h = tlSort(cards);
  return m.t === 'rac' ? tlName(h[0]) : m.t === 'doi' ? `đôi ${r(h[0])}` : m.t === 'ba' ? `ba con ${r(h[0])}` : m.t === 'quy' ? `tứ quý ${r(h[0])}`
    : m.t === 'sanh' ? `sảnh ${r(h[0])}-${r(m.top)}` : `${m.n / 2} đôi thông`;
}

// ===== Sinh nuoc =====
const tlByRank = h => { const g = Array.from({ length: 13 }, () => []); tlSort(h).forEach(c => g[tlRank(c)].push(c)); return g; };
const tlSubsets = (a, k) => !k ? [[]] : a.flatMap((c, i) => tlSubsets(a.slice(i + 1), k - 1).map(s => [c, ...s]));
// Moi bo co the danh. Voi sanh va doi thong, cac bac duoi lay chat nho nhat vi chi la tren cung quyet dinh do manh
function tlMoves(hand) {
  const g = tlByRank(hand), out = [];
  for (let r = 0; r < 13; r++) for (let k = 1; k <= g[r].length; k++) out.push(...tlSubsets(g[r], k));
  for (const [k, min] of [[1, 3], [2, 3]]) for (let a = 0; a < 12; a++) {
    const low = [];
    for (let b = a; b < 12 && g[b].length >= k; b++) {
      if (b - a + 1 >= min) for (const top of tlSubsets(g[b], k)) out.push([...low, ...top]);
      low.push(...g[b].slice(0, k));
    }
  }
  return out;
}
// table: cac la dang nam tren ban (hoac null). must: nuoc phai co 3 bich
const tlLegal = (hand, table, must) => {
  const b = table ? tlType(table) : null;
  return tlMoves(hand).filter(m => tlBeats(tlType(m), b) && (!must || m.includes(0)));
};

// ===== Chia bo de may tinh toan va de xep bai =====
const tlMemo = new Map();
const tlWeight = (r, len, k) => len > 1 ? (k === 1 ? 1 : .5) : r === 12 ? (k === 1 ? .25 : .3) : k === 1 ? 1 + (11 - r) * .05 : k === 2 ? 1 + (11 - r) * .02 : k === 3 ? .95 : .4;
// cnt: so la moi bac. Tra ve { v: do "nang" con lai, g: bo dau tien [bac, so bac, so la moi bac] }
function tlSplit(cnt) {
  const key = cnt.join('');
  let best = tlMemo.get(key);
  if (best) return best;
  const r = cnt.findIndex(x => x);
  if (r < 0) return { v: 0 };
  best = { v: Infinity };
  const tryIt = (len, k) => {
    const c = cnt.slice();
    for (let i = 0; i < len; i++) c[r + i] -= k;
    const v = tlWeight(r, len, k) + tlSplit(c).v;
    if (v < best.v) best = { v, g: [r, len, k] };
  };
  for (let k = 1; k <= cnt[r]; k++) tryIt(1, k);
  for (const k of [1, 2]) for (let len = 1; r + len <= 12 && cnt[r + len - 1] >= k; len++) if (len >= 3) tryIt(len, k);
  if (tlMemo.size > 30000) tlMemo.clear();
  tlMemo.set(key, best);
  return best;
}
const tlCost = h => tlSplit(tlByRank(h).map(a => a.length)).v;
// Cac bo cua tay bai, bo yeu truoc
function tlPlan(hand) {
  const g = tlByRank(hand), out = [];
  while (g.some(a => a.length)) {
    const [r, len, k] = tlSplit(g.map(a => a.length)).g, group = [];
    for (let i = 0; i < len; i++) group.push(...g[r + i].splice(0, k));
    out.push(group);
  }
  return out.sort((a, b) => Math.max(...a) - Math.max(...b));
}

// ===== Cach danh don gian (nut Goi y, va mot nuoc ung vien cua may). Chi nhan bai cua minh, bai tren ban va so la moi ghe =====
function tlBot({ hand, table, must, left, me }) {
  const moves = tlLegal(hand, table, must);
  if (!moves.length) return null;
  const all = moves.find(m => m.length === hand.length);
  if (all) return tlSort(all);
  const cur = tlCost(hand), on = table ? tlType(table) : null;
  const danger = Math.min(...left.filter((x, i) => i !== me));
  const list = moves.map(m => {
    const x = tlType(m), rest = tlCost(hand.filter(c => !m.includes(c)));
    return { m, x, rest, d: rest - cur, top: tlRank(x.top), twos: m.filter(c => tlRank(c) === 12).length };
  });
  let pick;
  if (!on) {
    const s = o => o.rest + o.top * .06 + o.twos * 1.5 + (tlIsBomb(o.x) ? 1 : 0) - o.m.length * .12
      + (left[(me + 1) % 4] === 1 && o.m.length === 1 ? 3 - o.x.top * .06 : 0);
    pick = list.sort((a, b) => s(a) - s(b) || a.x.top - b.x.top)[0];
  } else {
    // Chat heo hay chat tu quy: luon ra tay, dung bo nho nhat
    const chop = list.filter(o => tlIsBomb(o.x) && (o.x.t !== on.t || o.x.n !== on.n));
    if (chop.length) return tlSort(chop.sort((a, b) => a.x.n - b.x.n || a.x.top - b.x.top)[0].m);
    const slack = danger <= 3 ? 2.5 : hand.length <= 5 ? .8 : .3;
    const ok = list.filter(o => o.d <= -.5 + (o.twos ? .35 : slack) || (danger <= 3 && o.d <= 2))
      // Giu heo khi chua gap va bai tren ban con nho
      .filter(o => !o.twos || danger <= 5 || hand.length <= 6 || tlRank(on.top) >= 10);
    if (!ok.length) return null;
    pick = ok.sort((a, b) => danger <= 2 ? b.x.top - a.x.top : (a.d + a.top * .05) - (b.d + b.top * .05) || a.x.top - b.x.top)[0];
  }
  return tlSort(pick.m);
}

// ===== May khon: dem bai da ra, rut thu bai con an roi choi thu toi het van =====
// Chi nhan thong tin ai ngoi vao ghe do cung thay: bai cua minh, bai da danh ra, bai tren ban, so la moi ghe, ai da bo luot.
// Bo sinh so lay hat tu chinh cac thong tin do, nen cung the bai thi cung nuoc di (test kiem duoc may khong nhin trom).
const TL_MAU = 240, TL_MO = 8; // so van choi thu moi nuoc, so nuoc dem ra thu
const tlKhoa = new Map(), TL_NAM = Array.from({ length: 13 }, (_, i) => 5 ** i);
function tlTach(c, key) {
  let best = tlKhoa.get(key);
  if (best) return best;
  let r = 0; while (r < 13 && !c[r]) r++;
  if (r === 13) return { v: 0 };
  let v = Infinity, len0 = 0, k0 = 0;
  const thu = (len, k) => {
    let kk = key;
    for (let i = 0; i < len; i++) { c[r + i] -= k; kk -= k * TL_NAM[r + i]; }
    const x = tlWeight(r, len, k) + tlTach(c, kk).v;
    for (let i = 0; i < len; i++) c[r + i] += k;
    if (x < v) { v = x; len0 = len; k0 = k; }
  };
  for (let k = 1; k <= c[r]; k++) thu(1, k);
  for (let k = 1; k <= 2; k++) for (let len = 1; r + len <= 12 && c[r + len - 1] >= k; len++) if (len >= 3) thu(len, k);
  best = { v, r, len: len0, k: k0 };
  if (tlKhoa.size > 200000) tlKhoa.clear();
  tlKhoa.set(key, best);
  return best;
}
// Bo: { t: 0 rac, 1 doi, 2 ba, 3 quy, 4 sanh, 5 thong; n; top; c: cac la }
const tlBo = cards => { const h = tlSort(cards), m = tlType(h); return { t: ['rac', 'doi', 'ba', 'quy', 'sanh', 'thong'].indexOf(m.t), n: m.n, top: m.top, c: h }; };
function tlChiaBo(hand) {
  const g = tlByRank(hand), c = g.map(a => a.length), out = [];
  let key = 0; for (let i = 0; i < 13; i++) key += c[i] * TL_NAM[i];
  while (key) {
    const { r, len, k } = tlTach(c, key), la = [];
    for (let i = 0; i < len; i++) { la.push(...g[r + i].splice(0, k)); c[r + i] -= k; key -= k * TL_NAM[r + i]; }
    out.push({ t: len === 1 ? k - 1 : k === 1 ? 4 : 5, n: la.length, top: la[la.length - 1], c: la });
  }
  return out;
}
function tlDuoc(a, b) {
  if (a.t === b.t && a.n === b.n) return a.top > b.top;
  const four = a.t === 5 && a.n >= 8;
  if (b.top >= 48 && b.t === 0) return a.t === 3 || a.t === 5;
  if (b.top >= 48 && b.t === 1) return a.t === 3 || four;
  return b.t === 3 && four;
}
// Cach danh trong van choi thu: nhanh, gan voi nguoi choi binh thuong. ban: bo tren ban (hoac null), gap: it la nhat cua nha khac
function tlNhanh(s, q, rd) {
  const hand = s.tay[q], plan = s.bo[q] || (s.bo[q] = tlChiaBo(hand)), on = s.ban;
  let gap = 14; for (let i = 0; i < 4; i++) if (i !== q && s.tay[i].length < gap) gap = s.tay[i].length;
  if (!on) {
    if (plan.length === 1) return plan[0];
    const ke = s.tay[(q + 1) & 3].length;
    let best = null, bv = Infinity;
    for (const m of plan) {
      const v = (m.top >> 2) - m.n * .9 + (m.top >= 48 ? 14 : 0) + (m.t === 3 || m.t === 5 ? 9 : 0) + (ke === 1 && m.t === 0 ? 16 - (m.top >> 2) : 0) + rd() * 3;
      if (v < bv) { bv = v; best = m; }
    }
    return best;
  }
  let best = null;
  for (const m of plan) if (tlDuoc(m, on) && (!best || m.top < best.top)) best = m;
  if (best) {
    if (best.t === 3 || best.t === 5) return best;
    if (best.top >= 48 && gap > 5 && hand.length > 6 && on.top >> 2 < 10 && rd() < .8) return null;
    return best;
  }
  // Khong co bo nguyen: be doi, ba, sanh ra chan (do 24/12: gia dinh nguoi khac chiu be bai de chan thi may manh hon ro)
  if (on.t > 1) return null;
  const k = on.t + 1;
  for (let i = k - 1; i < hand.length; i++) {
    const top = hand[i];
    if (top <= on.top || (k === 2 && hand[i - 1] >> 2 !== top >> 2)) continue;
    if (top >= 48 && gap > 4 && rd() < .6) return null;
    return { t: on.t, n: k, top, c: k === 1 ? [top] : [hand[i - 1], top], be: true };
  }
  return null;
}
function tlDi(s, q, m) {
  if (m) {
    s.tay[q] = s.tay[q].filter(c => !m.c.includes(c));
    const p = s.bo[q], i = p ? p.indexOf(m) : -1;
    if (i >= 0) p.splice(i, 1); else s.bo[q] = null;
    s.ban = m; s.by = q;
    if (!s.tay[q].length) return true;
  } else s.bo_qua[q] = true;
  let r = q, i = 0; do r = (r + 1) & 3; while (s.bo_qua[r] && ++i < 4); // the ban khong nhat quan (ca bon da bo) cung khong duoc lap mai
  s.luot = r;
  if (r === s.by || s.bo_qua[r]) { s.ban = null; s.bo_qua = [false, false, false, false]; }
  return false;
}
// Diem cua ghe me khi van xong: Tien Len la co ve nhat khong; Dem La la so la thu duoc (tru phe) hay phai tra
function tlDiem(tay, thang, me, dem) {
  if (!dem) return thang === me ? 1 : 0;
  const phat = h => h.length === 13 ? 26 : h.length ? Math.min(26, h.length + 2 * h.filter(c => c >= 48).length) : 0;
  return thang === me ? tay.reduce((t, h) => t + phat(h), 0) * .95 / 26 : -phat(tay[me]) / 26;
}
function tlKhon({ hand, table, must, left, me, by, passed, ra = [], dem }, mau = TL_MAU) {
  const moves = tlLegal(hand, table, must);
  if (!moves.length) return null;
  const all = moves.find(m => m.length === hand.length);
  if (all) return tlSort(all);
  // Loc bot nuoc: xep theo do "nang" cua bai con lai, giu vai nuoc dau va luon co bo luot
  const xep = moves.map(m => ({ m, bo: tlBo(m), v: tlCost(hand.filter(c => !m.includes(c))) + tlRank(Math.max(...m)) * .06 - m.length * .15 })).sort((a, b) => a.v - b.v).slice(0, TL_MO);
  const goi = tlBot({ hand, table, must, left, me }), key = m => m ? tlSort(m).join() : '';
  if (goi && !xep.some(o => key(o.m) === key(goi))) xep.push({ m: goi, bo: tlBo(goi) });
  if (table) xep.push({ m: null, bo: null });
  if (xep.length === 1) return xep[0].m && tlSort(xep[0].m);
  let hat = 2166136261;
  for (const x of [...hand, 99, ...ra, 98, ...(table || []), 97, ...left, me, by, ...passed.map(Number)]) hat = Math.imul(hat ^ x, 16777619) >>> 0;
  const rd = () => { hat = (hat + 0x6D2B79F5) | 0; let t = Math.imul(hat ^ hat >>> 15, 1 | hat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const thay = new Set([...hand, ...ra]), an = [];
  for (let c = 0; c < 52; c++) if (!thay.has(c)) an.push(c);
  const ban = table ? tlBo(table) : null;
  let con = xep.map(o => ({ ...o, tong: 0, n: 0 }));
  // Chia doi dan: moi vong thu cac nuoc con lai tren cung mot loat bai gia dinh roi bo nua kem
  const vong = Math.ceil(Math.log2(con.length)), ngan = mau * Math.min(con.length, 6);
  for (let v = 0; v < vong; v++) {
    const lap = Math.max(4, Math.floor(ngan / vong / con.length));
    for (let n = 0; n < lap; n++) {
      for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0, t = an[i]; an[i] = an[j]; an[j] = t; }
      let o = 0;
      const tay = [0, 1, 2, 3].map(q => q === me ? hand : an.slice(o, o += left[q]).sort((a, b) => a - b)), bo = [null, null, null, null], h0 = hat;
      for (const c of con) {
        hat = h0;
        const s = { tay: tay.slice(), bo: bo.slice(), ban, by, bo_qua: passed.slice(), luot: me };
        let xong = tlDi(s, me, c.bo), q = me;
        for (let i = 0; !xong && i < 200; i++) { q = s.luot; if (!s.bo[q]) s.bo[q] = bo[q] && s.tay[q] === tay[q] ? bo[q].slice() : tlChiaBo(s.tay[q]); if (s.tay[q] === tay[q] && !bo[q]) bo[q] = s.bo[q].slice(); xong = tlDi(s, q, tlNhanh(s, q, rd)); }
        c.tong += tlDiem(s.tay, q, me, dem); c.n++;
      }
    }
    con.sort((a, b) => b.tong / b.n - a.tong / a.n);
    con = con.slice(0, Math.ceil(con.length / 2));
  }
  return con[0].m && tlSort(con[0].m);
}

// ===== Van bai =====
function tlWhite(hand) {
  const c = tlByRank(hand).map(a => a.length);
  if (c[12] === 4) return 'Tứ quý heo';
  if (c.slice(0, 12).every(x => x)) return 'Sảnh rồng';
  if (c.reduce((s, x) => s + (x >> 1), 0) >= 6) return 'Sáu đôi';
  return null;
}
// lead: ghe thang van truoc, null la van dau. cards: 52 la da xao
function tlNew(bet, lead, cards) {
  const hands = [0, 1, 2, 3].map(i => tlSort(cards.slice(i * 13, i * 13 + 13)));
  const turn = lead ?? hands.findIndex(h => h.includes(0));
  const g = { bet, hands, turn, must: lead == null, table: null, by: -1, prev: null, ra: [], passed: [false, false, false, false], done: false };
  // Nhieu nha toi trang: tu quy heo, roi sanh rong, roi sau doi; bang nhau thi ai gan luot di truoc
  const kinds = ['Tứ quý heo', 'Sảnh rồng', 'Sáu đôi'];
  const w0 = [0, 1, 2, 3].map(i => (turn + i) % 4).map(p => [p, kinds.indexOf(tlWhite(hands[p]))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
  if (w0) Object.assign(g, { done: true, win: w0[0], white: kinds[w0[1]] });
  return g;
}
// cards = null la bo luot. Tra ve null neu nuoc khong hop le, nguoc lai { p, cards, chop }
function tlApply(g, p, cards) {
  if (g.done || p !== g.turn) return null;
  let chop = '';
  if (cards) {
    const h = g.hands[p], x = tlType(cards), on = g.table ? tlType(g.table) : null;
    if (new Set(cards).size !== cards.length || !cards.every(c => h.includes(c)) || !tlBeats(x, on) || (g.must && !cards.includes(0))) return null;
    if (on && tlIsBomb(x) && (tlIsBomb(on) || tlRank(on.top) === 12) && !(on.t === 'thong' && x.t === 'thong' && x.n === on.n)) chop = tlIsBomb(on) ? 'CHẶT CHỒNG!' : 'CHẶT HEO!';
    g.hands[p] = h.filter(c => !cards.includes(c));
    (g.ra ||= []).push(...cards); // cac la da danh ra, ca ban deu thay
    g.prev = g.table; g.table = tlSort(cards); g.by = p; g.must = false;
    if (!g.hands[p].length) { g.done = true; g.win = p; return { p, cards, chop }; }
  } else {
    if (!g.table) return null;
    g.passed[p] = true;
  }
  let q = p;
  do q = (q + 1) % 4; while (g.passed[q]);
  g.turn = q;
  if (q === g.by) { g.table = g.prev = null; g.passed = [false, false, false, false]; }
  return { p, cards, chop };
}
// Danh mot nuoc va ghi cau thong bao; may chu (choi.js) cung goi
function tlDanh(g, p, cards) {
  const ev = tlApply(g, p, cards);
  if (ev) g.say = ev.chop ? `${tlWho(p)}: ${ev.chop}` : ev.cards ? `${tlWho(p)} đánh ${tlLabel(ev.cards)}` : `${tlWho(p)} bỏ lượt`;
  return ev;
}
const tlView = (g, p) => ({ hand: g.hands[p].slice(), table: g.table && g.table.slice(), must: g.must, left: g.hands.map(h => h.length), me: p });
// Nuoc cua may: chi thong tin cong khai va bai cua ghe p. g.cap = 1: cach danh don gian (kich ban thu cua DEV can may di dung bai)
function tlMayDi(g, p, mau) { return g.cap === 1 ? tlBot(tlView(g, p)) : tlKhon({ ...tlView(g, p), by: g.by, passed: g.passed.slice(), ra: (g.ra || []).slice(), dem: !!g.gia }, mau); }

// ===== Giao dien =====
let tlSel = new Set(), tlT = 0, tlChatT = 0, tlSorted = false, tlHintAt = 0, tlDaKet = null;
// Bien the choi chung ban nay (g/demla.js) doi: khoa trong w.live, tien giu truoc, tien tra va may dong chu
const TL_THUONG = {
  khoa: 'tienlen', ten: 'Tiến Lên', phu: 'Miền Nam', logo: 'TIẾN LÊN', soLa: 13,
  // Luat danh: bien the khac luat (g/samloc.js) thay ca cum nay
  tao: (coc, old) => tlNew(coc, old ? old.win : null, deck().map(tlCode)),
  danh: (g, p, cards) => tlDanh(g, p, cards), may: g => tlAct(g.turn, tlMayDi(g, g.turn)), loai: c => tlType(c), chan: (a, b) => tlBeats(a, b),
  goiY: g => tlBot(tlView(g, 0)), nuoc: g => tlLegal(g.hands[0], g.table, g.must), noi: () => '',
  luatChung: `<li>3 nhỏ nhất, 2 (heo) lớn nhất. Chất: ♠ &lt; ♣ &lt; ♦ &lt; ♥.</li>
      <li>Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá, đôi thông từ 3 đôi. Sảnh và đôi thông không chứa 2.</li>
      <li>Ván đầu ai giữ 3♠ đi trước và phải đánh lá đó. Ván sau người về nhất đi trước.</li>
      <li>Đã bỏ lượt thì chờ hết vòng.</li>
      <li>3 đôi thông chặt 1 heo. Tứ quý chặt 1 heo hoặc đôi heo. 4 đôi thông chặt heo, đôi heo và tứ quý. Bộ cùng loại lớn hơn chặt bộ nhỏ.</li>
      <li>Tới trắng, thắng ngay: tứ quý heo, sảnh rồng 3 đến A, sáu đôi.</li>`,
  coc: () => stake, van() {}, tra: g => g.win === 0 ? tlPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/) : 0, ket: () => '',
  hu: g => `Hũ ${fmt(tlPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/))}`,
  cuoc: () => `Bốn nhà cùng góp ${fmt(stake)}, về nhất nhận ${fmt(tlPrize(stake/*{DEV*/, typeof TILE === 'object' ? TILE.nay.tienlen : undefined/*LIVE:}*/))} chip.`,
  luat: '<li>Mỗi nhà góp mức cược. Về nhất nhận cả bốn phần, trừ 5% phế (làm tròn xuống).</li><li>Chỉ tính nhất, không phạt thối heo.</li>',
};
let tlKieu = TL_THUONG;
/*{DEV*/// Phe trong cau luat theo muc cua van dang do, hay muc hien tai cua nguoi nay (g/tile.js mucBai). Sam Loc khong co phe nen giu nguyen
const tlLuat = () => tlKieu.luat.replace('5% phế', `${phePt(tlKieu.khoa)}% phế`);
const phePt = id => String(100 - ((typeof TILE === 'object' && TILE.mucBai(id)) || 95)).replace('.', ',');
/*LIVE:}*/// Van do may chu giu (g/choi.js): may chu da danh het cac nuoc cua may, o day dien lai tung nuoc.
// di: [[nuoc, ban sau nuoc do], ...], nuoc cuoi khong kem ban vi la chinh w.live; g: ban dang dien; chip: so chip truoc khi van chot. Roi tro hay tai lai thi thay ngay w.live
let tlPhat = null;
const tlState = () => tlPhat ? tlPhat.g : w.live[tlKieu.khoa];
const tlStop = () => { clearTimeout(tlT); tlChatDon(); tlPhat = null; hdDon(); document.querySelectorAll('.tl-shout').forEach(e => e.remove()); };
// Chot chip dung mot lan cho moi van
function tlSettle(g) {
  if (!g.done || g.paid) return;
  g.paid = true;
  settle(tlKieu.khoa, g.bet, tlKieu.tra(g));
}
const tlNet = g => tlKieu.tra(g) - g.bet;
function tlEnd(g) {
  const net = tlNet(g);
  return `${g.white ? `${g.white}! ` : ''}${g.win === 0 ? 'Bạn về nhất' : `${tlWho(g.win)} về nhất`}.${tlKieu.ket(g)} ${outcome(net)}`;
}
// ===== La bai va huy hieu tu ve =====
const TL_SUIT = ['M10 1C10 1 1 8 1 13a4.6 4.6 0 0 0 8 3c-.2 2-1 3-2.5 4h7c-1.500-1-2.300-2-2.500-4a4.600 4.600 0 0 0 8-3C19 8 10 1 10 1Z',
  'M10 1a4.4 4.4 0 0 1 3.800 6.600A4.4 4.4 0 1 1 11 14c.2 2.500 1 4.500 2.500 6h-7C8 18.500 8.800 16.500 9 14A4.4 4.4 0 1 1 6.200 7.600 4.4 4.4 0 0 1 10 1Z',
  'M10 0Q13 6 18 10Q13 14 10 20Q7 14 2 10Q7 6 10 0Z',
  'M10 19C4 14 1 11 1 6.500A4.800 4.800 0 0 1 10 4a4.800 4.800 0 0 1 9 2.500C19 11 16 14 10 19Z'];
const tlSuit = (s, x, y, size, fill, them = '') => `<path transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 20})" d="${TL_SUIT[s]}" fill="${fill}"${them}/>`;
// c = null la lung bai
function tlCard(c) {
  // Bo bai moi chung (bnLa, g/ban.js) va lung trong dong; khi test khong nap g/ban.js thi ve tay nhu cu
  if (typeof bnLa === 'function') return c == null
    ? `<svg class="pc tl-pc tl-lung" viewBox="0 0 63 88" role="img" aria-label="Bài úp"><image href="assets/generated/longho/lop/lung.webp" width="63" height="88" preserveAspectRatio="none"/></svg>`
    : bnLa(tlPair(c)).replace('class="bn-la"', `class="bn-la pc tl-pc${tlRank(c) === 12 ? ' tl-heo' : ''}"`);
  if (c == null) return `<svg class="pc tl-pc" viewBox="0 0 48 68" role="img" aria-label="Bài úp"><rect x=".6" y=".6" width="46.8" height="66.8" rx="5" fill="#f4ead2" stroke="#5a4217"/><rect x="3" y="3" width="42" height="62" rx="3.500" fill="#4a0c18" stroke="#d8b56a"/><path d="M3 17 17 3M3 31 31 3M3 45 45 3M3 59 45 17M11 65 45 31M25 65 45 45M39 65 45 59M31 3 45 17M17 3 45 31M3 3 45 45M3 17 45 59M3 31 37 65M3 45 23 65M3 59 9 65" stroke="#d8b56a" stroke-opacity=".3" stroke-width=".7" fill="none"/><ellipse cx="24" cy="34" rx="12" ry="15" fill="#2b050d" stroke="#e8c87a" stroke-width="1.200"/><text x="24" y="40.500" font-family="serif" font-size="18" font-weight="700" text-anchor="middle" fill="#f0d494">Ω</text></svg>`;
  const [r, s] = tlPair(c), t = face(r), mau = s > 1 ? '#b30f24' : '#141019', heo = r === 2;
  const goc = `<text x="11.500" y="19" font-family="'Times New Roman',serif" font-size="20" font-weight="700" text-anchor="middle"${r === 10 ? ' textLength="17" lengthAdjust="spacingAndGlyphs"' : ''} fill="${mau}">${t}</text>${tlSuit(s, 11.5, 27, 11, mau)}`;
  const giua = r >= 11 && r <= 13
    ? `<rect x="19" y="24" width="24" height="37" rx="3" fill="${s > 1 ? '#7d0d1e' : '#1b1830'}" stroke="#c99a3f" stroke-width="1.400"/><path d="M23 36l1-7 4 4 3-6 3 6 4-4 1 7Z" fill="#efcd7a"/><text x="31" y="53" font-family="serif" font-size="16" font-weight="700" text-anchor="middle" fill="#f7e3ab">${t}</text>`
    : r === 14 ? `<circle cx="28" cy="43" r="16" fill="none" stroke="#c99a3f" stroke-width="1.200"/><circle cx="28" cy="43" r="13.500" fill="none" stroke="#c99a3f" stroke-width=".6" stroke-dasharray="1.500 1.500"/>${tlSuit(s, 28, 43, 20, mau)}`
      : tlSuit(s, 29, 44, 27, mau);
  return `<svg class="pc tl-pc${heo ? ' tl-heo' : ''}" viewBox="0 0 48 68" role="img" aria-label="${t}${'♠♣♦♥'[s]}"><rect x=".6" y=".6" width="46.8" height="66.8" rx="5" fill="${heo ? '#fff3cc' : '#fbf7ec'}" stroke="#5a4217"/><path d="M5 1H47V22Q28 36 1 42V5Q1 1 5 1Z" fill="#fff" opacity=".5"/><rect x="2.400" y="2.400" width="43.200" height="63.200" rx="3.500" fill="none" stroke="#c99a3f" stroke-width="${heo ? 1.8 : .6}"/>${giua}${goc}</svg>`;
}
// Chan dung ba may (khung, mat va anh sang dung chung voi pmChan o g/phom.js, nap sau tep nay nen chi goi luc ve):
// Bay Phong toc chai nguoc, ria mep, ao khoac da; Ut Diem toc nau uon ngang vai, khuyen vang; Nam Khoi dau troc, rau quai non, ao co tru
const TL_MAT = {
  phong: ['#2c6470', '#06161c', () => `<path d="M38 58H63V80L50 90 38 80Z" fill="#935c3b"/><path d="M38 65Q50 78 63 64V77Q50 84 38 73Z" fill="#472414" opacity=".6"/>
    <path d="M34 78L50 98 66 78 70 104H30Z" fill="#b9ad97"/><path d="M50 98V104" stroke="#6e6250" stroke-width="1"/>
    <path d="M2 104Q6 84 35 75L47 104ZM98 104Q94 84 65 75L53 104Z" fill="url(#tlAoP)"/><path d="M35 74L25 84 38 95 47 104 40 85ZM65 74L75 84 62 95 53 104 60 85Z" fill="#7a4a2a" stroke="#c08a55" stroke-width=".9" stroke-linejoin="round"/>
    <path d="M29 41Q24.500 41 26 48.500T31 55ZM71 41Q75.500 41 74 48.500T69 55Z" fill="#9a603f"/>
    <path d="M50 18C35 18 30 29 30 43 30 51 31 58 34 64 39 70 44 73.500 50 73.500S61 70 66 64C69 58 70 51 70 43 70 29 65 18 50 18Z" fill="url(#tlDaP)"/><path d="M59 20C69 26 70 35 70 43 70 51 69 58 66 64 61 70 56 73.500 50 73.500 59 66 64 56 63 46Z" fill="#4a2214" opacity=".42"/>
    <path d="M41 33Q50 31 59 33M37 54Q39 59 38.500 62M64 54Q61.500 59 62 62M47.500 70Q50 71 52.500 70" fill="none" stroke="#5c2e1b" stroke-width="1" stroke-linecap="round" opacity=".7"/>
    <path d="M33.500 41Q38 36.500 47 40.500M53.500 40.500Q62 36.500 66.500 41" fill="none" stroke="#1c1310" stroke-width="2.700" stroke-linecap="round"/>${pmMatNhin(41, 45.5, .75)}${pmMatNhin(59.5, 45.5, .75)}
    <path d="M52 44Q52.500 51 55.500 54.500 51 57.500 46 55.500" fill="none" stroke="#5f2d1a" stroke-width="1.400" stroke-linecap="round"/><path d="M44 64.500Q50 63.500 56.500 64.500 50 68 44 64.500Z" fill="#8a4838"/>
    <path d="M38.500 64.500Q41 57.500 50 58.800 59 57.500 62 64.500 56 61.800 50 63 44.500 61.800 38.500 64.500Z" fill="#1c1310"/>
    <path d="M30 46C22 27 29 7 51 7S79 26 70 46L68.500 34Q66 26 58 24 47 21 39 25 32 28 31.500 35Z" fill="#1a1413"/><path d="M30 46L28.500 34 32.500 30 31.500 38ZM70 46L71.500 34 67.500 30 68.500 38Z" fill="#9a938c"/><path d="M36 25Q37 14 47 11M43 23Q44 14 54 11M51 22Q53 15 61 14M59 24Q62 19 66 20" fill="none" stroke="#7d6a60" stroke-width="1.100" stroke-linecap="round" opacity=".8"/>`],
  diem: ['#5b3a78', '#140a20', () => `<path d="M50 10C27 8 22 28 24 45 25 56 19 62 23 72 28 79 38 78 42 73H58C62 78 73 79 77 72 81 62 75 56 76 45 78 28 73 8 50 10Z" fill="#3a1a10"/>
    <path d="M43 60H58V78L50 85 43 78Z" fill="#c08865"/><path d="M43 64Q50 73 58 63V74Q50 78 43 70Z" fill="#6d3a2a" opacity=".55"/>
    <path d="M12 104Q14 86 38 79L50 92 63 79Q86 86 88 104Z" fill="#dba684"/><path d="M8 104Q10 88 31 81L50 99 69 81Q90 88 92 104Z" fill="url(#tlAoD)"/><path d="M31 81L50 99 69 81" fill="none" stroke="#a6e0cf" stroke-width="1.200"/><path d="M41 78Q50 91 60 78" fill="none" stroke="#e5bd72" stroke-width="1"/><circle cx="50.500" cy="85.500" r="1.900" fill="#f3d58c"/>
    <path d="M50 20C35 20 31 31 31.500 44 32 55 40 70 50 70S68 55 68.500 44C69 31 65 20 50 20Z" fill="url(#tlDaD)"/><path d="M58 22C68 27 69 36 68.500 44 68 55 60 70 50 70 58 62 63 54 62 45Z" fill="#7a3f2c" opacity=".32"/>
    <path d="M34.500 39.500Q40 34.500 47 38.500M54 38.500Q61 34.500 66 39.500" fill="none" stroke="#3a1a10" stroke-width="1.800" stroke-linecap="round"/><path d="M35 44.500Q40.500 38.500 47 44M54 44Q60 38.500 65.500 44.500" fill="none" stroke="#7a4a86" stroke-width="1.800" opacity=".6"/>${pmMatNhin(41, 45.5, 1.05)}${pmMatNhin(59.5, 45.5, 1.05)}
    <path d="M51.500 45Q52 51 53.500 54 51 56.500 47.500 55" fill="none" stroke="#94543c" stroke-width="1.100" stroke-linecap="round"/><path d="M42 60Q47 58.500 50 59.600 53 58.500 58 59.500 51 67.500 42 60Z" fill="#c23a4a"/><path d="M44 60.600Q50 62 56.500 60.200 50 64 44 60.600Z" fill="#fff3e6"/><path d="M41 59.500Q42 60.300 43 60.500M59 59Q58 60 57 60.200" fill="none" stroke="#6d2a24" stroke-width="1" stroke-linecap="round"/>
    <path d="M57 13C36 9 23 24 25 43 27 55 19 62 24 73 36 76 33 62 32 53 31 40 45 36 57 20 63 27 68 36 68 52 67 62 65 76 76 73 81 62 73 55 75 43 77 24 70 13 57 13Z" fill="url(#tlTocD)"/><path d="M54 16Q35 20 29 37M56 18Q42 32 30 44 30 58 26 68M60 17Q71 25 71 42 70 56 75 67" fill="none" stroke="#d08a58" stroke-width="1.100" stroke-linecap="round" opacity=".7"/>
    <circle cx="33" cy="61" r="3.300" fill="none" stroke="#f0cd7e" stroke-width="1.500"/><circle cx="67" cy="61" r="3.300" fill="none" stroke="#c99a4e" stroke-width="1.500"/>`],
  khoi: ['#3f7048', '#08180d', () => `<path d="M35 58H66V82L50 90 35 82Z" fill="#a86d49"/>
    <path d="M0 104Q4 84 33 77L50 86 67 77Q96 84 100 104Z" fill="url(#tlAoK)"/><path d="M33 72Q50 86 67 72L68 81Q58 88 50 89 42 88 32 81Z" fill="#d9a83f" stroke="#5a3c10" stroke-width=".9"/><path d="M50 89V104" stroke="#5a3c10" stroke-width="1"/><circle cx="50" cy="96" r="1.700" fill="#fff0c4"/>
    <path d="M27 42Q22 42 24 50T29.500 57ZM73 42Q78 42 76 50T70.500 57Z" fill="#b0714c"/>
    <path d="M50 12C32 12 27 27 27.500 43 28 55 30 63 37 69 42 73 46 75 50 75S58 73 63 69C70 63 72 55 72.500 43 73 27 68 12 50 12Z" fill="url(#tlDaK)"/><path d="M60 14C72 21 73 33 72.500 43 72 55 70 63 63 69 58 73 54 75 50 75 61 66 66 55 65 44 65 32 65 23 60 14Z" fill="#5a2c1a" opacity=".36"/>
    <path d="M34 24Q38 16 47 15.500 41 19 38 26Z" fill="#fff" opacity=".45"/><path d="M40 31Q50 29 60 31M42 35Q50 33.500 58 35" fill="none" stroke="#7a412a" stroke-width="1" stroke-linecap="round" opacity=".6"/>
    <path d="M27.500 45C26 60 29 71 38 77 45 82 55 82 62 77 71 71 74 60 72.500 45 70 51 69 56 64 58 58 56 54 57 50 58 46 57 42 56 36 58 31 56 30 51 27.500 45Z" fill="#241713"/><path d="M34 66Q38 73 44 76M40 69Q43 74 48 77M66 66Q62 73 56 76M60 69Q57 74 52 77" fill="none" stroke="#7a5f50" stroke-width="1" stroke-linecap="round" opacity=".8"/>
    <path d="M33 40.500Q39 37 46.500 40M54 40Q61 37 67 40.500" fill="none" stroke="#241713" stroke-width="2.600" stroke-linecap="round"/>${pmMatNhin(40.500, 45.5, .85)}${pmMatNhin(60, 45.5, .85)}
    <path d="M52 45Q53 51 56 54 51 57.500 45.500 55" fill="none" stroke="#753a23" stroke-width="1.500" stroke-linecap="round"/><path d="M42.500 63Q50 60.500 58 63 50 70 42.500 63Z" fill="#a9584a"/><path d="M42.500 63Q50 65 58 63" fill="none" stroke="#4d1c16" stroke-width="1"/>`],
};
const TL_SAC = () => [['tlDaP', '#dca67c', '#bd8258', '#7d4a2f'], ['tlDaD', '#fbdfc4', '#ecbc98', '#c08463'], ['tlDaK', '#f0c096', '#d69c6d', '#96603f'], ['tlAoP', '#6a4024', '#3a2010', '#160b05'], ['tlAoD', '#2f8f7c', '#155a4d', '#062a24'], ['tlAoK', '#e0b04a', '#a87420', '#4f3308'], ['tlTocD', '#8a4a28', '#5c2c18', '#2c120a']].map(m => PM_DEN(...m)).join('');
const tlBadge = p => `<svg viewBox="0 0 100 100" aria-hidden="true">${pmChan(TL_BOTS[p][1], TL_MAT, TL_SAC())}</svg>`;
function tlSeat(g, p) {
  const on = g && !g.done, n = g ? g.hands[p].length : tlKieu.soLa;
  return `<div class="tl-seat tl-s${p}${on && g.turn === p ? ' tl-on' : ''}${on && g.passed[p] ? ' tl-out' : ''}${g?.done && g.win === p ? ' tl-won' : ''}">
    <span class="tl-face">${tlBadge(p)}<i aria-label="Còn ${n} lá">${n}</i><span class="nhan-may">Máy</span></span><span class="tl-info"><b>${TL_BOTS[p][0]}</b><em>${g?.done && g.win === p ? 'Nhất!' : on && g.passed[p] ? 'Bỏ lượt' : on && g.turn === p ? 'Đang nghĩ…' : n === 1 && on ? 'Báo 1' : n === 2 && on ? 'Sắp hết!' : ''}</em></span>
    <span class="tl-fan" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<i style="--i:${i - (n - 1) / 2}"></i>`).join('')}</span></div>`;
}
function tlPile(cards, cls = '') {
  if (!cards) return '';
  return `<div class="tl-pile ${cls}${cards.length > 5 ? ' tl-long' : ''}" style="--n:${Math.max(1, cards.length - 1)}">${cards.map((c, i) => `<span style="--i:${i}">${tlCard(c)}</span>`).join('')}</div>`;
}
// Bang ket van tren ni: nhat dung dau (kem bo danh cuoi), ba nha con lai lat bai con tren tay
function tlKet(g) {
  const dong = p => {
    const nhat = p === g.win, la = !nhat || g.white ? g.hands[p] : g.table || [];
    return `<li${nhat ? ' class="tl-nhat"' : ''}><b>${tlWho(p)}${p ? '<span class="nhan-may">Máy</span>' : ''}</b><span class="tl-con" style="--n:${Math.max(1, la.length - 1)}">${la.map(c => `<span>${tlCard(c)}</span>`).join('')}</span><em>${nhat ? 'Nhất!' : `${g.hands[p].length} lá`}</em></li>`;
  };
  return `<div class="tl-ket">${g.white ? `<h3>${g.white}</h3>` : ''}<ol>${[g.win, ...[0, 1, 2, 3].filter(p => p !== g.win)].map(dong).join('')}</ol></div>`;
}
// Thu tu la trong tay: theo bac, hoac gom theo bo
const tlOrder = h => tlSorted ? tlPlan(h).flatMap((g, i) => g.map((c, j) => [c, j === 0 && i > 0])) : h.map(c => [c, false]);
// Vi sao chua danh duoc cac la dang chon
function tlWhy(g) {
  if (!tlSel.size) return '';
  const cards = [...tlSel], x = tlKieu.loai(cards);
  if (!x) return 'Các lá này không thành bộ';
  if (g.must && !tlSel.has(0)) return 'Nước đầu phải có 3♠';
  if (g.table && !tlKieu.chan(x, tlKieu.loai(g.table))) return `Không chặn được ${tlLabel(g.table)}`;
  return '';
}
function tlSay(g) {
  if (g.nghi) return 'Máy đang nghĩ nước, đợi một chút.'; // trang tai lai giua luc may chu nghi (g/choi.js)
  const noi = tlKieu.noi(g); if (noi) return noi;
  if (g.turn !== 0) return g.say || `Tới lượt ${tlWho(g.turn)}`;
  if (g.must) return 'Bạn giữ 3♠, hãy đánh trước';
  return `${g.say ? g.say + '. ' : ''}${g.table ? 'Tới bạn chặn' : 'Bạn được đánh tự do'}`;
}
function tlRender(msg) {
  const g = tlState(), on = g && !g.done;
  tlSel = new Set(on ? [...tlSel].filter(c => g.hands[0].includes(c)) : []);
  const center = !g ? `${tlPile([48, 49, 50, 51], 'tl-khoe')}<p class="tl-logo">${tlKieu.logo}<small>${tlKieu.phu}</small></p>`
    : g.white ? tlPile(tlSort([...g.hands[g.win]]), 'tl-now')
      : g.table ? tlPile(g.prev, 'tl-old') + tlPile(g.table, 'tl-now') + `<p class="tl-tag">${tlWho(g.by)}: ${tlLabel(g.table)}</p>`
        : `<p class="tl-tag">${on && !g.hoi ? 'Vòng mới' : ''}</p>`;
  const mine = on ? g.hoi ? tlKieu.hoiHtml(g) : `<div class="tl-hand${g.turn === 0 ? ' tl-turn' : ''}">${tlOrder(g.hands[0]).map(([c, gap], i) => `<button data-tl="${c}" class="${gap ? 'tl-gap' : ''}" style="--i:${i}" aria-pressed="${tlSel.has(c)}" aria-label="${tlName(c)}">${tlCard(c)}</button>`).join('')}</div>
    <div class="tl-acts"><button class="go" id="tl-play">Đánh</button><button class="go alt" id="tl-pass">Bỏ lượt</button><button class="go alt" id="tl-sort" aria-pressed="${tlSorted}">${tlSorted ? 'Xếp số' : 'Xếp bộ'}</button><button class="go alt" id="tl-hint">Gợi ý</button></div>`
    : `${chipsSanh(tlKieu.khoa)}<button class="go" id="tl-deal">${g ? 'Ván mới' : 'Chia bài'}</button><p class="rule">${tlKieu.cuoc()}</p>`;
  $('body').innerHTML = `<h2>${tlKieu.ten}</h2>${balance(tlPhat?.chip)}<div class="tl-felt"><span class="tl-den" aria-hidden="true"></span><span class="tl-in" aria-hidden="true">${tlKieu.logo}<small>♠ ♣ ♦ ♥</small></span>${[1, 2, 3].map(p => tlSeat(g, p)).join('')}<div class="tl-mid">${center}</div>
    ${g ? `<span class="tl-pot">${tlKieu.hu(g)}</span>${window.anhToi?.() ?? ''}<span class="tl-me">${on && g.passed[0] ? 'Bạn đã bỏ lượt' : ''}</span>` : ''}${g?.done ? tlKet(g) : ''}</div>
    <p class="msg${on && g.turn === 0 ? ' tl-luot' : ''}" id="tl-msg" aria-live="polite">${msg || (on ? tlSay(g) : g ? tlEnd(g) : 'Chọn mức rồi chia bài')}</p>${mine}
    <details class="tl-rules"><summary>Luật chơi</summary><ul>
      ${tlKieu.luatChung}
      <li>Máy đếm bài đã ra, giả định nhiều cách chia các lá còn ẩn rồi chơi thử để chọn nước. Máy không nhìn bài của bạn, không can thiệp chia bài hay kết quả.</li>
      ${/*{DEV*/tlLuat()/*LIVE:tlKieu.luat}*/}</ul></details>`;
  onLeave = tlStop;
  // Ve lai van da xong (doi muc cuoc) thi bang ket van hien ngay, khong nhap nhay
  if (g?.done) { if (tlDaKet === g) document.querySelector('.tl-ket').classList.add('tl-cu'); tlDaKet = g; }
  if (!on) {
    onStake(() => tlRender(msg));
    $('tl-deal').onclick = tlDeal;
    return;
  }
  if (g.hoi) return tlKieu.hoiGan(g);
  const buttons = () => {
    const mineTurn = g.turn === 0, why = tlWhy(g);
    $('tl-play').disabled = !mineTurn || !tlSel.size || !!why;
    $('tl-pass').disabled = !mineTurn || !g.table;
    $('tl-hint').disabled = !mineTurn;
    if (mineTurn) $('tl-msg').textContent = why || (tlSel.size ? `Đánh ${tlLabel([...tlSel])}` : msg || tlSay(g));
  };
  document.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => {
    const c = +b.dataset.tl;
    tlSel.has(c) ? tlSel.delete(c) : tlSel.add(c);
    b.setAttribute('aria-pressed', tlSel.has(c)); window.sfx?.('pick'); buttons();
  });
  $('tl-play').onclick = () => tlAct(0, [...tlSel]);
  $('tl-pass').onclick = () => { tlSel.clear(); tlAct(0, null); };
  $('tl-sort').onclick = () => { tlSorted = !tlSorted; tlRender(); };
  // Goi y: nuoc may se chon truoc, bam tiep de xem cac nuoc khac
  $('tl-hint').onclick = () => {
    const best = tlKieu.goiY(g), key = m => tlSort(m).join();
    const rest = tlKieu.nuoc(g).sort((a, b) => tlType(a).top - tlType(b).top);
    const list = best ? [best, ...rest.filter(m => key(m) !== key(best))] : rest;
    if (!list.length) { tlSel.clear(); return tlRender('Không chặn được, hãy bỏ lượt'); }
    tlSel = new Set(list[tlHintAt++ % list.length]);
    tlRender(); tlRun();
    if (!best) $('tl-msg').textContent = 'Chặn được, nhưng nên giữ bài';
  };
  buttons();
}
function tlShout(text) {
  if (still()) return;
  const e = document.createElement('div');
  e.className = 'tl-shout'; e.textContent = text;
  $('dlg').append(e); setTimeout(() => e.remove(), 1100);
}
// Chu "Chat!" dong ngay cho nguoi vua chat (ghe may: chan dung; minh: day ni). Nam ngoai #body nen nuoc ke ve lai van con.
// Tat hoat canh thi chi hien chu dung yen
function tlChatDon() { clearTimeout(tlChatT); document.querySelectorAll('.tl-chat').forEach(e => e.remove()); }
function tlChat(p) {
  tlChatDon();
  const o = hdO(p ? `.tl-s${p} .tl-face` : '.tl-felt');
  if (!o) return;
  const [x, y] = p ? hdTam(o) : [o.x + o.width / 2, o.y + o.height - 34], w2 = 66;
  hdThem('tl-chat' + (still() ? ' tl-im' : ''), '<b>Chặt!</b>', hdDiem(Math.max(w2, Math.min(window.innerWidth - w2, x)), y, w2 * 2));
  tlChatT = setTimeout(tlChatDon, 1400);
}
// ===== Dien nuoc di: do cho cu truoc khi ve lai, ve xong thi cho bai bay tu do sang cho moi =====
const tlGhe = p => hdO(p ? `.tl-s${p} .tl-face` : HD_VI);
const tlDo = () => ({ tay: new Map([...document.querySelectorAll('[data-tl]')].map(b => [+b.dataset.tl, hdO(b)])), ban: [...document.querySelectorAll('.tl-pile span')].map(e => [e.innerHTML, hdO(e)]) });
function tlBay(p, ev, cu) {
  if (hdTat()) return;
  const g = tlState(), felt = document.querySelector('.tl-felt'), f = hdO(felt);
  // Bai con lai tren tay don sat vao nhau
  document.querySelectorAll('[data-tl]').forEach(b => hdTruot(b, cu.tay.get(+b.dataset.tl)));
  if (ev.cards) {
    const la = [...document.querySelectorAll('.tl-now span')], ms = 210, manh = ev.chop || ev.cards.length > 4;
    la.forEach((e, i) => { const tu = p ? tlGhe(p) : cu.tay.get(tlSort(ev.cards)[i]); hdDen(e, tu, { ms, cho: i * 18, xoay: p ? 200 : -25, cong: p ? 26 : 44 }); });
    const cho = ms + (la.length - 1) * 18;
    hdSau(cho + 10, () => {
      window.sfx?.('place', p);
      const m = hdO(la[la.length >> 1]);
      // Quang sang loe tren ni o cho bai vua dap xuong
      if (m) {
        const q = hdThem('tl-loe' + (ev.chop ? ' tl-do' : ''), '', hdDiem(...hdTam(m), manh || ev.chop ? 300 : 190));
        hdDien2(q, [{ opacity: 0, scale: .3 }, { opacity: 1, scale: 1, offset: .25 }, { opacity: 0, scale: 1.35 }], { duration: 420, easing: 'ease-out', fill: 'both' }).addEventListener('finish', () => q.remove());
      }
      hdRung(felt, ev.chop ? 13 : manh ? 7 : 3, ev.chop ? 420 : 200);
      hdNo(m, ev.chop ? { mau: HD_LUA, n: 34, luc: 170, to: 11 } : { mau: HD_BUI, n: manh ? 14 : 6, luc: manh ? 90 : 46, to: 5, vong: manh });
      la.forEach((e, i) => { if (manh || ev.chop) hdKim(e, i * 40); });
      if (ev.chop) { const c = hdThem('hd-chop', '', f); hdDien2(c, [{ opacity: 0 }, { opacity: .85, offset: .2 }, { opacity: 0 }], { duration: 360 }).addEventListener('finish', () => c.remove()); }
    });
  } else {
    const ghe = p ? document.querySelector(`.tl-s${p}`) : document.querySelector('.tl-me');
    hdRung(ghe, 7, 300); hdChu('Bỏ lượt', p ? tlGhe(p) : hdDiem(f.x + f.width / 2, f.y + f.height - 34));
  }
  // Het vong: gom bai tren ban sang goc, nhuong cho vong moi
  if (!g.table && !g.done) cu.ban.forEach(([la, o], i) => hdBay(la, o, hdDiem(f.x + f.width - 34, f.y + 34, 26), { cls: 'tl-gom', ms: 260, cho: 70 + i * 12, xoay: -140, cong: 20, mo: true }));
}
// Bon nha gop chip, chia bai vong tron tu giua ban, bai minh lat ngua tung la. Tra ve do dai (ms)
function tlChia(g) {
  if (hdTat()) return 0;
  const f = hdO('.tl-felt'), noc = hdDiem(f.x + f.width / 2, f.y + f.height * .56, 46), hu = '.tl-pot', lung = tlCard(null);
  [0, 1, 2, 3].forEach(p => hdChip(p ? tlGhe(p) : hdO(HD_VI), hu, { n: 2, gia: g.bet, ms: 240, nay: !p }));
  const bo = [0, 1, 2].map(i => hdThem('', lung, { ...noc, x: noc.x - i * 2, y: noc.y - 14 - i * 3, height: 66 }));
  for (let i = 0; i < 6; i++) for (let p = 1; p < 4; p++) hdBay(lung, noc, hdDiem(...hdTam(tlGhe(p)), 34), { ms: 170, cho: 60 + i * 66 + p * 16, xoay: 220, cong: 10, mo: true, an: true });
  const tay = [...document.querySelectorAll('[data-tl]')];
  tay.forEach((b, i) => { const cho = 60 + i * 34; hdDen(b, noc, { ms: 200, cho, xoay: -170, cong: 0, an: true }); hdLat(b, cho + 130, 170); });
  hdSau(60, () => window.sfx?.('deal', .5)); hdSau(520, () => window.sfx?.('flip'));
  hdSau(600, () => bo.forEach(e => e.remove()));
  return 740;
}
// Hu ve tay nguoi nhat
const tlHu = g => { const den = g.win ? document.querySelector(`.tl-s${g.win} .tl-face`) : document.querySelector(HD_VI); hdChip('.tl-pot', den, { n: 9, gia: g.bet }); };
// Mot nuoc di cua ghe p: chot vao trang thai va chip truoc, roi moi dien
function tlAct(p, cards) {
  const g = tlState();
  if (!g || g.done) return;
  const ev = tlKieu.danh(g, p, cards);
  if (!ev) return;
  tlSettle(g); save();
  tlDien(ev);
}
function tlDien(ev) {
  const g = tlState(), p = ev.p, cu = tlDo();
  if ('bao' in ev) return tlKieu.dienBao(ev);
  tlHintAt = 0;
  if (p === 0 && ev.cards) tlSel.clear();
  tlRender('');
  tlBay(p, ev, cu);
  if (ev.chop) { tlChat(p); window.sfx?.('chop'); } else if (!ev.cards || hdTat()) window.sfx?.(ev.cards ? 'place' : 'pass', p);
  if (g.done) return hdDien(1100, 'tlend', tlNet(g), g.bet, () => tlHu(g));
  tlRun();
}
// Hen nuoc cua may neu dang toi luot may
function tlRun(them = 0) {
  clearTimeout(tlT);
  const g = tlState();
  if (!g || g.done || g.turn === 0 || g.nghi) return; // hoi bao Sam: toi nguoi choi thi turn cung la 0
  tlT = setTimeout(() => {
    if ($('dlg').open && tlState() === g && !g.done) tlPhat ? tlDuyet() : tlKieu.may(g);
  }, them + 380 + Math.random() * 220);
}
function tlDeal() {
  const old = tlState();
  if (old && !old.done) return;
  const coc = tlKieu.coc();
  if (!pay(coc)) return tlRender(need);
  tlSel.clear(); tlHintAt = 0;
  const g = w.live[tlKieu.khoa] = tlKieu.tao(coc, old);
  tlKieu.van(g);
  tlSettle(g); save();
  tlMoVan();
}
// Nhan cac nuoc may chu vua tinh roi dien tung nuoc
function tlNhan(di, chip) { tlPhat = { di, chip }; tlDuyet(); }
function tlDuyet() {
  const [ev, g] = tlPhat.di.shift();
  if (g) tlPhat.g = g; else tlPhat = null;
  if (ev.deal) { tlSel.clear(); tlHintAt = 0; tlMoVan(); } else tlDien(ev);
}
function tlMoVan() {
  const g = tlState();
  tlChatDon(); hdDon(); tlRender('');
  const ms = tlChia(g);
  if (g.done) return hdDien(1300, 'tlend', tlNet(g), g.bet, () => tlHu(g));
  if (ms) { hdBoQua(() => { hdDon(); tlRun(); }); hdSau(ms, () => { hdXong = null; }); }
  tlRun(ms);
}
PLAY.tienlen = msg => { tlStop(); if (msg) tlSel.clear(); tlKieu = TL_THUONG; tlRender(msg || ''); tlRun(); };

// O game: khi va cu thi tai sau bo tu quy heo
ART.tienlen = () => halo(80, 62, 82)
  + [[3, 6, 16, 54], [1, 100, 16, 54], [2, 51, 2, 58]].map(([p, x, y, c]) => tlBadge(p).replace('<svg ', `<svg x="${x}" y="${y}" width="${c}" height="${c}" `)).join('')
  + puff('<ellipse cx="80" cy="124" rx="78" ry="34" fill="#0f9a68" stroke="#ffc62e" stroke-width="5"/>')
  + [['♠', -33, 38, 98], ['♣', -11, 66, 87], ['♦', 11, 94, 87], ['♥', 33, 122, 98]].map(([s, r, x, y]) => pcard('2', s, x, y, r, .98)).join('')
  + coin(17, 110, 12) + coin(144, 111, 12, 18) + spark(14, 12, 9) + spark(16, 80, 7) + spark(146, 80, 7);
