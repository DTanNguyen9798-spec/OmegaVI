// Pho̓m (ta la) 4 nguoi: nguoi choi + 3 may. La bai [bac 2..14, chat 0..3], 14 la A va tinh la 1.
// Phan luat (pmDeal, pmTake, pmDiscard...) khong dung DOM de kiem thu duoc.
const pmV = c => c[0] === 14 ? 1 : c[0];
const pmKey = c => c[0] * 4 + c[1];
const pmName = c => face(c[0]) + '♠♣♦♥'[c[1]];
const pmSum = h => h.reduce((s, c) => s + pmV(c), 0);
const pmPrize = /*{DEV*/(bet, muc) => Math.floor(bet * 4 * (muc >= 85 ? muc : 95) / 100) /* muc >= 85: goi qua map() thi tham so hai la chi so *//*LIVE:bet => Math.floor(bet * 4 * 95 / 100)}*/;

// Moi phom co the co trong tay, dang bitmask theo vi tri la
function pmMelds(h) {
  const out = [], ranks = {}, suits = [[], [], [], []];
  h.forEach((c, i) => { (ranks[c[0]] ||= []).push(i); suits[c[1]].push(i); });
  for (const g of Object.values(ranks)) if (g.length >= 3) {
    const all = g.reduce((m, i) => m | 1 << i, 0);
    out.push(all);
    if (g.length === 4) g.forEach(i => out.push(all & ~(1 << i)));
  }
  for (const s of suits) {
    s.sort((a, b) => pmV(h[a]) - pmV(h[b]));
    for (let i = 0; i < s.length; i++) for (let j = i + 1, m = 1 << s[i]; j < s.length && pmV(h[s[j]]) === pmV(h[s[j - 1]]) + 1; j++) {
      m |= 1 << s[j];
      if (j - i >= 2) out.push(m);
    }
  }
  return out;
}
// Duyet moi cach ghep; la da an bat buoc nam trong phom. fn(phom, la le)
function pmArr(h, eaten, fn) {
  const all = pmMelds(h), must = new Set(eaten.map(pmKey)), melds = [], rest = [];
  const cards = m => h.filter((c, i) => m >> i & 1);
  const go = (i, used) => {
    if (i === h.length) return fn(melds.map(cards), [...rest]);
    if (used >> i & 1) return go(i + 1, used);
    for (const m of all) if ((m & -m) === 1 << i && !(m & used)) { melds.push(m); go(i + 1, used | m); melds.pop(); }
    if (!must.has(pmKey(h[i]))) { rest.push(h[i]); go(i + 1, used); rest.pop(); }
  };
  go(0, 0);
}
const pmIsSet = m => m[0][0] === m[1][0];
function pmFits(m, c) {
  if (pmIsSet(m)) return m.length < 4 && c[0] === m[0][0];
  const v = m.map(pmV);
  return c[1] === m[0][1] && (pmV(c) === Math.min(...v) - 1 || pmV(c) === Math.max(...v) + 1);
}
// Gui la le vao cac phom da ha. Uu tien day vi noi day con mo duong cho la sau
function pmSend(rest, table) {
  const t = table.map(m => [...m]), left = [...rest], sent = [];
  for (let again = t.length > 0; again;) {
    again = false;
    for (let i = 0; i < left.length; i++) {
      let k = t.findIndex(m => !pmIsSet(m) && pmFits(m, left[i]));
      if (k < 0) k = t.findIndex(m => pmFits(m, left[i]));
      if (k < 0) continue;
      sent.push({ c: left[i], m: k }); t[k].push(left[i]); left.splice(i--, 1); again = true;
    }
  }
  return { rest: left, sent };
}
// Cach ghep tot nhat: khong mom, it diem le, it la le. null neu la da an khong ghep duoc
function pmBest(h, eaten = [], table = []) {
  let best = null;
  pmArr(h, eaten, (melds, rest) => {
    const mom = !melds.length, s = mom ? { rest, sent: [] } : pmSend(rest, table), pts = pmSum(s.rest);
    if (!best || (mom - best.mom || pts - best.pts || s.rest.length - best.rest.length) < 0) best = { melds, rest: s.rest, sent: s.sent, pts, mom };
  });
  return best;
}
// U: chi con toi da 1 la ngoai phom (la do danh di)
function pmU(h, eaten = []) {
  let u = null;
  pmArr(h, eaten, (melds, rest) => { if (rest.length <= 1 && (!u || rest.length < u.rest.length)) u = { melds, rest }; });
  return u;
}
const pmDrop = (h, i) => h.filter((c, j) => j !== i);
// Vi tri cac la duoc phep danh
function pmDiscards(h, eaten) {
  const must = new Set(eaten.map(pmKey));
  return h.map((c, i) => i).filter(i => !must.has(pmKey(h[i])) && pmBest(pmDrop(h, i), eaten));
}
function pmCanEat(h, eaten, c) {
  const nh = [...h, c], ne = [...eaten, c];
  return !!pmU(nh, ne) || pmDiscards(nh, ne).length > 0;
}

// ===== Dien bien van =====
function pmDeal(bet, first = 0, d = deck()) {
  const hands = [0, 1, 2, 3].map(p => d.splice(-(p === first ? 10 : 9)));
  const g = { bet, first, turn: first, phase: 'discard', stock: d, hands, eaten: [[], [], [], []], discards: [[], [], [], []], melds: [[], [], [], []], sent: [], order: [], turns: [0, 0, 0, 0], last: null, done: false };
  pmCheckU(g);
  return g;
}
function pmCheckU(g) {
  const p = g.turn, a = pmU(g.hands[p], g.eaten[p]);
  if (!a) return;
  g.melds[p] = a.melds; g.discards[p].push(...a.rest); g.hands[p] = [];
  g.u = p; g.winner = p; g.done = true;
}
const pmEatable = g => !g.done && g.phase === 'take' && !!g.last && pmCanEat(g.hands[g.turn], g.eaten[g.turn], g.last.c);
function pmTake(g, eat) {
  if (g.done || g.phase !== 'take' || (eat && !pmEatable(g))) return false;
  const p = g.turn;
  if (eat) {
    const c = g.discards[g.last.p].pop();
    g.hands[p].push(c); g.eaten[p].push(c); g.last = null;
  } else g.hands[p].push(g.stock.pop());
  g.phase = 'discard';
  pmCheckU(g);
  return true;
}
function pmDiscard(g, i) {
  const p = g.turn;
  if (g.done || g.phase !== 'discard' || !pmDiscards(g.hands[p], g.eaten[p]).includes(i)) return false;
  const [c] = g.hands[p].splice(i, 1);
  g.discards[p].push(c); g.last = { c, p }; g.turns[p]++;
  if (g.turns[p] === 4) pmLay(g, p);
  g.turn = (p + 1) % 4; g.phase = 'take';
  if (g.turns.every(n => n === 4)) pmScore(g);
  return true;
}
function pmLay(g, p) {
  const table = g.order.flatMap(q => g.melds[q]), b = pmBest(g.hands[p], g.eaten[p], table);
  b.sent.forEach(s => { table[s.m].push(s.c); g.sent.push({ by: p, c: s.c }); });
  g.melds[p] = b.melds; g.hands[p] = b.rest; g.order.push(p);
}
// Xep hang: khong mom truoc, it diem truoc, bang diem thi ha truoc
function pmRank(g) {
  return [0, 1, 2, 3].map(p => ({ p, mom: !g.melds[p].length, pts: pmSum(g.hands[p]), at: g.order.indexOf(p) }))
    .sort((a, b) => (b.p === g.u) - (a.p === g.u) || a.mom - b.mom || a.pts - b.pts || a.at - b.at);
}
function pmScore(g) { g.winner = pmRank(g)[0].p; g.done = true; }

// ===== May: chi thay bai cua minh va la da lo =====
const pmView = g => {
  const p = g.turn;
  return { hand: g.hands[p], eaten: g.eaten[p], last: g.last?.c, final: g.turns[p] === 3,
    table: g.order.flatMap(q => g.melds[q]), seen: [...g.discards.flat(), ...g.melds.flat(2), ...g.eaten.flat()] };
};
// Trien vong cua la le: cap cung bac hoac cung chat gan nhau, con bao nhieu la chua lo
function pmHope(rest, seen) {
  const gone = new Set(seen.map(pmKey));
  let s = 0;
  rest.forEach((a, i) => rest.slice(i + 1).forEach(b => {
    if (a[0] === b[0]) s += [0, 1, 2, 3].filter(x => x !== a[1] && x !== b[1] && !gone.has(a[0] * 4 + x)).length;
    else if (a[1] === b[1]) {
      const lo = Math.min(pmV(a), pmV(b)), hi = Math.max(pmV(a), pmV(b));
      if (hi - lo > 2) return;
      s += (hi - lo === 2 ? [lo + 1] : [lo - 1, hi + 1]).filter(v => v >= 1 && v <= 13 && !gone.has((v === 1 ? 14 : v) * 4 + a[1])).length;
    }
  }));
  return s;
}
function pmBotPick(v) {
  let pick = -1, low = Infinity;
  for (const i of pmDiscards(v.hand, v.eaten)) {
    const b = pmBest(pmDrop(v.hand, i), v.eaten, v.final ? v.table : []);
    const val = b.pts + (b.mom ? 30 : 0) - (v.final ? 0 : 1.6 * pmHope(b.rest, [...v.seen, v.hand[i]])) - pmV(v.hand[i]) / 100;
    if (val < low) { low = val; pick = i; }
  }
  return pick;
}
function pmBotEat(v) {
  if (!v.last || !pmCanEat(v.hand, v.eaten, v.last)) return false;
  const h = [...v.hand, v.last], e = [...v.eaten, v.last];
  if (pmU(h, e)) return true;
  const table = v.final ? v.table : [], now = pmBest(v.hand, v.eaten, table);
  return now.mom || pmDiscards(h, e).some(i => pmBest(pmDrop(h, i), e, table).pts <= now.pts);
}
// Mot buoc cua may; tra ve viec vua lam de dien hoat canh
function pmBotStep(g) {
  const p = g.turn;
  if (g.phase === 'take') {
    const c = g.last?.c, eat = pmBotEat(pmView(g));
    pmTake(g, eat);
    return { p, type: eat ? 'eat' : 'draw', c: eat ? c : null };
  }
  const i = pmBotPick(pmView(g)), c = g.hands[p][i];
  pmDiscard(g, i);
  return { p, type: 'out', c, lay: g.turns[p] === 4 };
}

// ===== Giao dien =====
const PM_WHO = [['Bạn', null], ['Tuyết Lan', 'lan'], ['Tám Nghĩa', 'nghia'], ['Hai Thành', 'thanh']];
// Chan dung ba may, ve trong o 100x100, den roi tu ben trai: Tuyet Lan bui toc deo ngoc trai, Tam Nghia toc muoi tieu deo kinh, Hai Thanh vest toi
const PM_DEN = (id, a, b, c) => `<linearGradient id="${id}" x2="1" y2=".25"><stop stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
// Mat nhin thang: hoc mat toi, mi tren dam, long den nho co mot diem sang
const pmMatNhin = (x, y, k = 1) => `<path d="M${x - 5.5} ${y + .4}Q${x} ${y - 3.6 * k} ${x + 5.5} ${y + .2} ${x} ${y + 2.8 * k} ${x - 5.5} ${y + .4}Z" fill="#e9dccb"/><circle cx="${x}" cy="${y - .2}" r="${2.1 * k}" fill="#1d0f0a"/><circle cx="${x - .7}" cy="${y - 1}" r=".55" fill="#fff"/><path d="M${x - 6} ${y + .6}Q${x} ${y - 4.6 * k} ${x + 6} ${y}" fill="none" stroke="#1d0f0a" stroke-width="1.3" stroke-linecap="round"/>`;
const PM_MAT = {
  lan: ['#7d2236', '#1d050c', () => `<path d="M50 11C28 10 25 32 29 50 31 60 37 67 43 69H57C63 67 69 60 71 50 75 32 72 10 50 11Z" fill="#140c0e"/><ellipse cx="50" cy="13" rx="13" ry="8.500" fill="#1b1012"/><path d="M40 11Q49 5 60 11" fill="none" stroke="#6b4a44" stroke-width="1.200"/>
    <path d="M42 60H58V78L50 84 42 78Z" fill="#b97e5e"/><path d="M42 64Q50 73 58 63V74Q50 78 42 70Z" fill="#6d3a2a" opacity=".6"/>
    <path d="M10 104Q12 84 40 77L50 82 60 77Q88 84 90 104Z" fill="url(#pmAoL)"/><path d="M40 70Q50 77 60 70L61 79Q50 86 39 79Z" fill="url(#pmAoL)"/><path d="M40 70Q50 77 60 70M39 79Q50 86 61 79Q66 90 80 97" fill="none" stroke="#e5bd72" stroke-width="1.200"/>
    <path d="M50 20C35 20 31 32 32 45 33 57 42 69 50 69S67 57 68 45C69 32 65 20 50 20Z" fill="url(#pmDaL)"/><path d="M57 22C68 26 69 36 68 45 67 57 58 69 50 69 57 62 62 54 61 46Z" fill="#7a3f2c" opacity=".35"/>
    <path d="M35 40Q41 36.500 46.500 39M54 39Q60 36.500 65.500 40" fill="none" stroke="#2a1713" stroke-width="1.500" stroke-linecap="round"/>${pmMatNhin(41, 45)}${pmMatNhin(59.5, 45)}
    <path d="M51.500 44Q52 51 53.500 54 51 56.500 47.500 55" fill="none" stroke="#8a4a35" stroke-width="1.100" stroke-linecap="round"/><path d="M43.500 60.500Q47.500 58.300 50 59.400 52.500 58.300 56.500 60.500 50 66 43.500 60.500Z" fill="#a3283a"/><path d="M43.500 60.500Q50 62 56.500 60.500" fill="none" stroke="#5a1220" stroke-width=".8"/>
    <path d="M44 17C28 20 27 38 30 53 34 46 33 36 44 24 58 26 67 33 69 53 74 36 72 17 50 14Z" fill="#1b1012"/><path d="M42 19Q32 25 31 38M49 18Q63 20 69 34" fill="none" stroke="#6b4a44" stroke-width="1" opacity=".8"/>
    <circle cx="31.500" cy="58" r="2.300" fill="#fff6e4"/><circle cx="68.500" cy="58" r="2.300" fill="#d9c4a4"/>`],
  nghia: ['#6b5230', '#1a0f06', () => `<path d="M37 60H63V80L50 88 37 80Z" fill="#9a6748"/><path d="M37 66Q50 78 63 65V76Q50 82 37 72Z" fill="#54301f" opacity=".6"/>
    <path d="M36 76L50 96 64 76 70 104H30Z" fill="#efe7d8"/><path d="M36 76L42 88 50 82 58 88 64 76 62 72 50 81 38 72Z" fill="#fffaf0"/><path d="M50 82V104" stroke="#b9ab94" stroke-width=".9"/>
    <path d="M2 104Q7 83 35 75L50 101 65 75Q93 83 98 104Z" fill="url(#pmAoN)"/><path d="M35 75L50 101 65 75" fill="none" stroke="#c99a4e" stroke-width="1.200"/>
    <path d="M28.500 42Q24.500 42 26 49.500T31 56ZM71.500 42Q75.500 42 74 49.500T69 56Z" fill="#a87050"/>
    <path d="M50 17C33 17 29 30 29.500 44 30 54 31.500 61 37 67 42 71.500 46 73 50 73S58 71.500 63 67C68.500 61 70 54 70.500 44 71 30 67 17 50 17Z" fill="url(#pmDaN)"/><path d="M59 19C70 25 71 35 70.500 44 70 54 68.500 61 63 67 58 71.500 54 73 50 73 59 65 64 55 63 46Z" fill="#5c3020" opacity=".36"/>
    <path d="M40 30.500Q50 28.500 60 30.500M44.500 56.500Q40.500 59 40 63.500M57 56.500Q60.500 59 61 63.500M47 69.500Q50 70.500 53 69.500" fill="none" stroke="#6d3d28" stroke-width="1" stroke-linecap="round" opacity=".7"/>
    <path d="M34 38.500Q40 35 46.500 38M54 38Q60 35 66.500 38.500" fill="none" stroke="#77706a" stroke-width="2.100" stroke-linecap="round"/>${pmMatNhin(41, 45.5, .8)}${pmMatNhin(59.5, 45.5, .8)}
    <path d="M52 46Q52.500 51 55 54.500 51 57.500 46.500 55.500" fill="none" stroke="#6d3a26" stroke-width="1.300" stroke-linecap="round"/><path d="M44 63Q50 61.500 56.500 62.500 50 66.500 44 63Z" fill="#a0604c"/><path d="M43 62.500Q50 64 57.500 62" fill="none" stroke="#5c2a20" stroke-width="1.100" stroke-linecap="round"/>
    <path d="M33 41H48L47 49Q41 53 35 49ZM52.500 41H67.500L65.500 49Q60 53 53.500 49Z" fill="#fff" fill-opacity=".1" stroke="#e5bd72" stroke-width="1.300" stroke-linejoin="round"/><path d="M48 43Q50 41.500 52.500 43M33 42.500L29 44M67.500 42.500L71 44" fill="none" stroke="#e5bd72" stroke-width="1.200"/>
    <path d="M29.500 46C22 26 32 10 52 11S79 27 70.500 46L69 36Q67 29 62 27 48 28 40 22 33 27 32 35Z" fill="url(#pmTocN)"/><path d="M39 22Q48 14 60 17M43 24Q54 25 65 24M29.500 36L30.500 42" fill="none" stroke="#fff" stroke-width=".9" opacity=".5"/>`],
  thanh: ['#3a4a6e', '#0a0f1e', () => `<path d="M39 58H62V80L50 88 39 80Z" fill="#a06a48"/><path d="M39 64Q50 77 62 62V77Q50 82 39 71Z" fill="#50291a" opacity=".6"/>
    <path d="M36 76L50 95 64 76 68 104H32Z" fill="#ece4d6"/><path d="M4 104Q8 83 37 75L50 104ZM96 104Q92 83 63 75L50 104Z" fill="url(#pmAoT)"/><path d="M37 75L31 86 38 88 50 104M63 75L69 86 62 88 50 104" fill="none" stroke="#7484ab" stroke-width="1"/>
    <path d="M30 41Q26 41 27.500 48T32 54ZM70 41Q74 41 72.500 48T68 54Z" fill="#a87050"/>
    <path d="M50 17C34 17 30.500 29 31 43 31 52 33 59 38 65 43 71 46 72 50 72S57 71 62 65C67 59 69 52 69 43 69.500 29 66 17 50 17Z" fill="url(#pmDaT)"/><path d="M58 19C69 25 70 35 69 43 69 52 67 59 62 65 57 71 54 72 50 72 58 64 63 54 62 46Z" fill="#54291a" opacity=".42"/>
    <path d="M32 53Q36 60 43 58 50 55.500 57 58 64 60 68 53 67 60 62 65 57 72 50 72S43 71 38 65 33 60 32 53Z" fill="#2a1a16" opacity=".28"/>
    <path d="M34 39.500Q40 36 46.500 39.500M54 39.500Q60 36 66 39.500" fill="none" stroke="#1d110d" stroke-width="2.300" stroke-linecap="round"/>${pmMatNhin(41, 45, .85)}${pmMatNhin(59.5, 45, .85)}
    <path d="M52 43Q52.500 50 54.500 54 51 56.500 47 55" fill="none" stroke="#6d3823" stroke-width="1.300" stroke-linecap="round"/><path d="M43.500 62Q50 60 56.500 61.500 50 66 43.500 62Z" fill="#8f4a3a"/><path d="M43 62Q50 62.800 57.500 61" fill="none" stroke="#4d2018" stroke-width="1.100" stroke-linecap="round"/>
    <path d="M31 43C25 25 33 10 52 10S76 24 69 43L67 33Q64 27 60 25 47 28 38 23 33 29 33 34Z" fill="#17100f"/><path d="M38 21Q46 13 57 15M45 23Q56 23 64 21" fill="none" stroke="#6b5648" stroke-width="1" opacity=".8"/>`],
};
const PM_MAU = PM_DEN('pmDaL', '#f8d9ba', '#e6b48f', '#b97a5a') + PM_DEN('pmDaN', '#e6b58c', '#c98f66', '#8f5a3c') + PM_DEN('pmDaT', '#efc299', '#d39a6e', '#935b3c') + PM_DEN('pmAoL', '#b8324c', '#7a1730', '#3a0815') + PM_DEN('pmAoN', '#5a4630', '#33241a', '#120a06') + PM_DEN('pmAoT', '#33405f', '#1a2238', '#080c18') + PM_DEN('pmTocN', '#c9c4bc', '#8b857e', '#3f3b39');
// Dung chung voi ba may ban Tien Len, Dem La: tlBadge (g/tienlen.js) dua vao bo mat va bo mau rieng
// Moi hinh mot bo id rieng: trung id voi hinh trong cua so dang dong thi mat mau da
let pmSoChan = 0;
const pmChan = (k, mat = PM_MAT, mau = PM_MAU) => { const [a, b, ve] = mat[k], so = ++pmSoChan; return `<defs>${mau}<radialGradient id="pmNen-${k}" cx=".32" cy=".28" r=".85"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient><clipPath id="pmO-${k}"><circle cx="50" cy="50" r="40"/></clipPath></defs><image href="assets/generated/tienlen/lop/vanh.webp" width="100" height="100"/><g clip-path="url(#pmO-${k})"><path d="M0 0H100V100H0Z" fill="url(#pmNen-${k})"/><g transform="translate(3 5.500) scale(.94)">${ve()}</g></g>`.replace(/id="|url\(#/g, `$&c${so}-`); };
let pmDue = 0; // gio bot se di; ve lai (cham bai, xep bai) khong duoc hen lai tu dau
let pmTimer, pmSel = null, pmSort = 0;
// Van do may chu giu (g/choi.js): dien lai tung buoc may chu da tinh, cung cach voi tlPhat (g/tienlen.js)
let pmPhat = null;
const pmState = () => pmPhat ? pmPhat.g : w.live.phom;
const pmAva = p => `<span class="pm-ava">${PM_WHO[p][1] ? `<svg viewBox="0 0 100 100" aria-hidden="true">${pmChan(PM_WHO[p][1])}</svg>` : bcIcon('cua')}</span>`;
// Bo bai moi chung (bnLa, g/ban.js) va lung trong dong; khi test khong nap g/ban.js thi la SVG cu
const pmLa = c => typeof bnLa !== 'function' ? cardSvg(c) : c ? bnLa(c).replace('class="bn-la"', 'class="bn-la pc"')
  : '<svg class="pc" viewBox="0 0 63 88" role="img" aria-label="Bài úp"><image href="assets/generated/longho/lop/lung.webp" width="63" height="88" preserveAspectRatio="none"/></svg>';
const pmMini = (c, cls = '') => `<span class="pm-mini ${c[1] > 1 ? 'red' : ''} ${c[0] === 10 ? 'muoi' : ''} ${cls}" role="img" aria-label="${pmName(c)}">${face(c[0])}<i>${'♠♣♦♥'[c[1]]}</i></span>`;
const pmByRank = (a, b) => pmV(a) - pmV(b) || a[1] - b[1];
const pmBySuit = (a, b) => a[1] - b[1] || pmV(a) - pmV(b);
const pmMeldHtml = (g, p) => g.melds[p].length ? `<div class="pm-melds">${g.melds[p].map(m => `<span class="pm-meld">${[...m].sort(pmByRank).map(c => pmMini(c, [g.sent.some(s => pmKey(s.c) === pmKey(c)) && 'sent', g.eaten[p].some(x => pmKey(x) === pmKey(c)) && 'an'].filter(Boolean).join(' '))).join('')}</span>`).join('')}</div>` : '';
const pmPile = (g, p) => `<div class="pm-pile">${g.discards[p].map(c => pmMini(c)).join('')}</div>`;
const pmScoreText = (g, r) => r.p === g.u ? 'Ù!' : g.u !== undefined ? 'Thua ù' : r.mom ? 'Móm' : `${r.pts} điểm`;

function pmSeat(g, p) {
  if (!g) return `<div class="pm-seat" data-ghe="${p}">${pmAva(p)}<b>${PM_WHO[p][0]}<span class="nhan-may">Máy</span></b></div>`;
  const on = !g.done && g.turn === p, r = g.done && pmRank(g).find(x => x.p === p);
  return `<div class="pm-seat ${on ? 'on' : ''} ${g.done && g.winner === p ? 'win1' : ''}" data-ghe="${p}">${pmAva(p)}<b>${PM_WHO[p][0]}<span class="nhan-may">Máy</span></b>
    <small${g.done ? '' : ' class="con"'}>${g.done ? pmScoreText(g, r) : `${g.hands[p].length} lá${g.turns[p] === 4 ? ' · đã hạ' : ''}`}</small>
    ${g.done && g.hands[p].length ? `<div class="pm-left">${[...g.hands[p]].sort(pmBySuit).map(c => pmMini(c)).join('')}</div>` : ''}${pmMeldHtml(g, p)}${pmPile(g, p)}</div>`;
}

// Thu tu la tren tay va nhom phom de to sang
function pmHandView(g) {
  const h = g.hands[0], b = h.length ? pmBest(h, g.eaten[0]) : null, group = new Map();
  b?.melds.forEach((m, k) => m.forEach(c => group.set(pmKey(c), k)));
  const order = [...h];
  if (pmSort === 1) order.sort(pmByRank);
  else if (pmSort === 2) order.sort(pmBySuit);
  else order.sort((a, c) => (group.get(pmKey(a)) ?? 9) - (group.get(pmKey(c)) ?? 9) || (group.has(pmKey(a)) ? pmByRank(a, c) : pmBySuit(a, c)));
  return { order, group, pts: b ? pmSum(b.rest) : 0 };
}

function pmMessage(g, fx) {
  if (g.done) return `${g.u !== undefined ? `${PM_WHO[g.u][0]} ù! ` : `${PM_WHO[g.winner][0]} về nhất. `}${outcome(g.winner === 0 ? pmPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/) - g.bet : -g.bet)}`;
  const said = fx?.p && fx.type ? `${PM_WHO[fx.p][0]} ${fx.type === 'eat' ? `ăn ${pmName(fx.c)}` : fx.type === 'draw' ? 'bốc nọc' : `đánh ${pmName(fx.c)}${fx.lay ? ' và hạ bài' : ''}`}` : '';
  if (g.nghi) return 'Máy đang nghĩ nước, đợi một chút.'; // trang tai lai giua luc may chu nghi (g/choi.js)
  if (g.turn !== 0) return said || `${PM_WHO[g.turn][0]} đang tính…`;
  if (g.phase === 'take') return `${said ? said + '. ' : ''}Đến lượt bạn: ${pmEatable(g) ? 'ăn được đấy!' : 'bốc nọc'}`;
  return g.turns[0] === 3 ? 'Lượt cuối: đánh 1 lá, phỏm tự hạ và gửi' : 'Chọn 1 lá rồi bấm Đánh';
}

const PM_RULE = `<details class="pm-rules"><summary>Luật chơi</summary>
  <p class="rule">Người đi đầu 10 lá, còn lại 9 lá. Đến lượt: bốc nọc, hoặc ăn lá người trước vừa đánh nếu ghép được phỏm, rồi đánh 1 lá. Phỏm là 3 hoặc 4 lá cùng bậc, hoặc dây cùng chất từ 3 lá (A là 1, nhỏ nhất).</p>
  <p class="rule">Lá đã ăn phải nằm trong phỏm, không được đánh ra. Mỗi người đánh 4 lượt; lượt cuối tự hạ phỏm và gửi lá vào phỏm đã hạ. Ít điểm lá lẻ nhất thắng, bằng điểm thì ai hạ trước thắng. Không có phỏm là móm (cả bốn cùng móm thì so điểm). Ù khi không còn lá lẻ, thắng ngay.</p>
  <p class="rule">Tiền bàn giản lược: mỗi người góp mức cược, người nhất nhận 4 phần trừ 5% phế, tiền nhận được làm tròn xuống. Không tính ăn chốt, không đền.</p></details>`;

function pmDraw(fx, msg) {
  clearTimeout(pmTimer);
  const g = pmState(), mine = g && !g.done && g.turn === 0, can = mine && g.phase === 'discard';
  const view = g ? pmHandView(g) : null;
  if (!view?.order.some(c => pmKey(c) === pmSel)) pmSel = null;
  const legal = can ? new Set(pmDiscards(g.hands[0], g.eaten[0]).map(i => pmKey(g.hands[0][i]))) : null;
  const eatable = mine && pmEatable(g), eaten = new Set(g?.eaten[0].map(pmKey));
  const hand = view?.order.map(c => {
    const k = pmKey(c), m = view.group.get(k);
    const cls = [m === undefined ? '' : `meld m${m}`, pmSel === k ? 'sel' : '', eaten.has(k) ? 'ate' : '', can && !legal.has(k) ? 'lock' : ''].join(' ');
    return `<button class="pm-card ${cls}" data-pm="${k}" aria-pressed="${pmSel === k}" aria-label="${pmName(c)}">${pmLa(c)}</button>`;
  }).join('') ?? '';
  const center = !g ? `<p class="pm-hello">Bàn đã sẵn, chọn mức rồi chia bài</p>` : g.done ? `<ol class="pm-res">${pmRank(g).map(r => `<li class="${r.p === g.winner ? 'first' : ''}"><span>${PM_WHO[r.p][0]}</span><b>${pmScoreText(g, r)}</b></li>`).join('')}</ol>`
    : `<div class="pm-mid"><span class="pm-stock" style="--d:${(g.stock.length / 10).toFixed(2)}px">${pmLa(null)}<small>Nọc ${g.stock.length}</small></span>
      <span class="pm-last ${eatable ? 'hot' : ''}">${g.last ? pmLa(g.last.c) : '<i></i>'}<small>${g.last ? PM_WHO[g.last.p][0] + ' đánh' : 'Chưa có lá'}</small></span></div>`;

  $('body').innerHTML = `<h2>Phỏm</h2>${balance(pmPhat?.chip)}<div class="pm-felt"><div class="pm-foes">${[3, 2, 1].map(p => pmSeat(g, p)).join('')}</div>
    ${center}${g ? `<div class="pm-me ${mine ? 'on' : ''}">${pmPile(g, 0)}${pmMeldHtml(g, 0)}${g.done && g.hands[0].length ? `<div class="pm-left">${view.order.map(c => pmMini(c)).join('')}</div>` : ''}</div>` : ''}</div>
    <p class="msg" aria-live="polite">${msg || (g ? pmMessage(g, fx) : '')}</p>
    ${g && !g.done ? `<div class="pm-hand">${hand}</div><p class="pm-info">${window.anhToi?.() ?? ''}Điểm lẻ của bạn: <b>${view.pts}</b> · Đang đặt ${fmt(g.bet)} · Lượt ${Math.min(4, g.turns[0] + 1)}/4</p>` : ''}
    ${g && !g.done ? `<div class="acts pm-acts"><button class="go" id="pm-draw" ${mine && g.phase === 'take' ? '' : 'disabled'}>Bốc</button><button class="go alt" id="pm-eat" ${eatable ? '' : 'disabled'}>Ăn</button><button class="go" id="pm-out" ${can && legal.has(pmSel) ? '' : 'disabled'}>Đánh</button><button class="go alt" id="pm-sort">Xếp bài</button></div>`
      : `${chipsSanh('phom')}<button class="go" id="pm-deal">${g ? 'Ván mới' : 'Chia bài'} (${fmt(stake)})</button><p class="rule">Nhất bàn nhận ${fmt(pmPrize(stake/*{DEV*/, typeof TILE === 'object' ? TILE.nay.phom : undefined/*LIVE:}*/))} chip</p>`}${/*{DEV*/PM_RULE.replace('5% phế', `${phePt('phom')}% phế`)/*LIVE:PM_RULE}*/}`;

  onLeave = () => { clearTimeout(pmTimer); pmPhat = null; hdDon(); };
  document.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => {
    const k = +b.dataset.pm;
    if (can && !legal.has(k)) return void (document.querySelector('.g-phom .msg').textContent = eaten.has(k) ? 'Lá đã ăn phải giữ lại trong phỏm' : 'Đánh lá này sẽ phá phỏm có lá đã ăn');
    pmSel = pmSel === k ? null : k; window.sfx?.('pick'); pmDraw();
  });
  if (!g || g.done) {
    onStake(() => pmDraw());
    $('pm-deal').onclick = () => pmMo();
  } else {
    $('pm-draw').onclick = () => pmMyTake(false);
    $('pm-eat').onclick = () => pmMyTake(true);
    $('pm-sort').onclick = () => { pmSort = (pmSort + 1) % 3; pmDraw(); };
    $('pm-out').onclick = () => pmOut();
    if (g.nghi) return; // cho may chu, trinh duyet khong tu di
    if (g.turn !== 0) pmDue ||= Date.now() + 600 + Math.random() * 300;
    if (g.turn !== 0) pmTimer = setTimeout(() => {
      if (!$('dlg').open || pmState() !== g || g.done) return;
      if (pmPhat) return pmDuyet();
      const act = pmBotStep(g);
      pmTieng(act); pmAfter(act);
    }, Math.max(0, pmDue - Date.now()));
  }
}
const pmTieng = fx => window.sfx?.(fx.type === 'out' ? fx.lay ? 'meld' : 'place' : fx.type, fx.p);
function pmMo() {
  const g = w.live.phom;
  if (g && !g.done) return; // con van do
  if (!pay(stake)) return void (document.querySelector('.g-phom .msg').innerHTML = need);
  pmSel = null;
  w.live.phom = pmDeal(stake, g ? g.winner : 0);
  pmAfter({ p: w.live.phom.turn, deal: true });
}
function pmOut() {
  const g = w.live.phom; if (!g) return;
  const i = g.hands[0].findIndex(c => pmKey(c) === pmSel), c = g.hands[0][i];
  if (i >= 0 && pmDiscard(g, i)) { const fx = { p: 0, type: 'out', c, lay: g.turns[0] === 4 }; pmSel = null; pmTieng(fx); pmAfter(fx); }
}
// Nhan cac buoc may chu vua tinh roi dien tung buoc
function pmNhan(di, chip) { pmPhat = { di, chip }; pmDuyet(); }
function pmDuyet() {
  const [fx, g] = pmPhat.di.shift();
  if (g) pmPhat.g = g; else pmPhat = null;
  if (!fx.p || fx.deal) pmSel = null;
  if (!fx.deal) pmTieng(fx);
  pmAfter(fx);
}
function pmMyTake(eat) {
  const g = w.live.phom; if (!g) return;
  const c = eat ? g.last?.c : g.stock.at(-1);
  if (g.turn !== 0 || !pmTake(g, eat)) return;
  window.sfx?.(eat ? 'eat' : 'draw');
  pmSel = null;
  pmAfter({ p: 0, type: eat ? 'eat' : 'draw', got: pmKey(c) });
}
// ===== Dien: do cho cu truoc khi ve lai roi cho bai bay sang cho moi =====
const pmGhe = p => hdO(p ? `[data-ghe="${p}"] .pm-ava` : '.pm-me');
const pmDo = () => ({ tay: new Map([...document.querySelectorAll('[data-pm]')].map(b => [+b.dataset.pm, hdO(b)])), noc: hdO('.pm-stock .pc'), la: hdO('.pm-last .pc') });
// Lat bai voi lung bo moi (hdLat trong mini.js dung lung cu)
const pmLat = (b, ...o) => { hdLat(b, ...o); const l = b.querySelector('.hd-lung'); if (l) l.innerHTML = pmLa(null); };
const pmGop = (g, den) => [0, 1, 2, 3].forEach(p => hdChip(p ? pmGhe(p) : hdO(HD_VI), den, { n: 2, gia: g.bet, ms: 340, nay: false }));
function pmBay(g, fx, cu) {
  if (hdTat()) return;
  const p = fx.p, lung = pmLa(null), felt = document.querySelector('.pm-felt'), tay = [...document.querySelectorAll('[data-pm]')];
  if (fx.deal) {
    const noc = hdO('.pm-stock .pc') || hdDiem(...hdTam(hdO(felt)), 52);
    pmGop(g, '.pm-stock');
    for (let i = 0; i < 6; i++) for (let q = 1; q < 4; q++) hdBay(lung, noc, hdDiem(...hdTam(pmGhe(q)), 34), { ms: 240, cho: 140 + i * 105 + q * 28, xoay: 220, cong: 10, mo: true, an: true });
    tay.forEach((b, i) => { const cho = 140 + i * 70; hdDen(b, noc, { ms: 280, cho, xoay: -170, cong: 0, an: true }); pmLat(b, cho + 200, 220); });
    hdSau(130, () => window.sfx?.('deal', .7)); hdSau(850, () => window.sfx?.('flip'));
    return;
  }
  tay.forEach(b => { if (+b.dataset.pm !== fx.got) hdTruot(b, cu.tay.get(+b.dataset.pm)); });
  const moi = tay.find(b => +b.dataset.pm === fx.got);
  if (fx.type === 'draw') {
    hdNay('.pm-stock .pc', .9);
    if (p) hdBay(lung, cu.noc, hdDiem(...hdTam(pmGhe(p)), 34), { ms: 330, xoay: 160, mo: true, xong: () => hdNay(`[data-ghe="${p}"] .pm-ava`, 1.12) });
    else if (moi) { hdDen(moi, cu.noc, { ms: 320, xoay: 170, cong: 30 }); pmLat(moi, 200, 240); }
  } else if (fx.type === 'eat') {
    const den = p ? hdDiem(...hdTam(pmGhe(p)), 40) : moi;
    if (p) hdBay(pmLa(fx.c), cu.la, den, { ms: 380, xoay: -200, mo: true }); else hdDen(moi, cu.la, { ms: 360, xoay: -200 });
    hdSau(375, () => { hdNo(den, { n: 14, luc: 70 }); hdChu('Ăn', p ? pmGhe(p) : den); if (p) hdRung(`[data-ghe="${p}"]`, 5); });
  } else if (fx.type === 'out') {
    hdDen(document.querySelector('.pm-last .pc'), p ? pmGhe(p) : cu.tay.get(pmKey(fx.c)), { ms: 300, xoay: p ? 200 : -30, cong: 40 });
    hdSau(310, () => { hdRung(felt, 3, 180); hdNo('.pm-last .pc', { mau: HD_BUI, n: 7, luc: 48, to: 5, vong: false }); });
  }
  // Ha phom, gui bai hoac u: tung bo dap xuong ban
  const ha = q => [...document.querySelectorAll(q ? `[data-ghe="${q}"] .pm-meld` : '.pm-me .pm-meld')];
  if (fx.lay || g.u === p) {
    ha(p).forEach((m, i) => { hdDen(m, hdDiem(...hdTam(p ? pmGhe(p) : [...cu.tay.values()][4] || pmGhe(0)), 90), { ms: 340, cho: 200 + i * 170, xoay: 40, cong: 50 }); hdSau(555 + i * 170, () => { window.sfx?.('meld'); hdNo(m, { n: 10, luc: 60 }); hdKim(m); hdRung(felt, 5, 180); }); });
    if (g.u === p) hdSau(300, () => { hdChu('Ù!', felt, 'to'); hdNo(felt, { mau: HD_LUA, n: 30, luc: 170, to: 11 }); window.sfx?.('chop'); });
  }
}
// Luu van; het van thi tra chip dung mot lan roi moi dien. Tra ve true neu van da xong
function pmAfter(fx) {
  const g = pmState(), may = pmPhat || g.may, end = g.done && (may || !g.paid); // may: may chu da chot chip
  const back = g.winner === 0 ? pmPrize(g.bet/*{DEV*/, g.tile/*LIVE:}*/) : 0;
  pmDue = 0;
  if (may) { /* chi dien */ } else if (end) { g.paid = true; settle('phom', g.bet, back); } else save();
  const cu = pmDo();
  hdXong = null;
  if (fx.deal) { hdDon(); if (!end && !hdTat() && g.turn) pmDue = Date.now() + 1800; }
  pmDraw(fx); pmBay(g, fx, cu);
  // Gop chip roi don ca ve ghe nhat
  if (end) hdDien(1200, 'pm-end', back - g.bet, g.bet, () => pmGop(g, g.winner ? `[data-ghe="${g.winner}"] .pm-ava` : HD_VI));
  else if (fx.deal && !hdTat()) { hdBoQua(() => { hdDon(); if (g.turn) { pmDue = Date.now() + 400; pmDraw(); } }); hdSau(1300, () => { hdXong = null; }); }
  return end;
}
PLAY.phom = msg => { pmSel = null; pmDue = 0; pmPhat = null; pmDraw(null, msg); };

ART.phom = () => halo(80, 56, 78) + [['thanh', 4, 12, 56], ['lan', 100, 12, 56], ['nghia', 50, 0, 60]].map(([k, x, y, c]) => `<svg x="${x}" y="${y}" width="${c}" height="${c}" viewBox="0 0 100 100">${pmChan(k)}</svg>`).join('')
  + puff('<ellipse cx="80" cy="112" rx="74" ry="24" fill="#0f9f6e"/>') + '<ellipse cx="80" cy="110" rx="62" ry="17" fill="none" stroke="#ffe27a" stroke-width="2" stroke-dasharray="5 4"/>'
  + pcard('5', '♥', 46, 96, -20, .92) + pcard('6', '♥', 80, 86, 0, 1) + pcard('7', '♥', 114, 96, 20, .92)
  + coin(16, 108, 12, -20) + coin(144, 108, 12, 18) + spark(12, 12, 8) + spark(148, 10, 9);
