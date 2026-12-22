// Ban choi: Banh Xe Vinh (roulette), Baccarat, Rong Ho. Tien to rieng: bn
// He so tra ve ghi trong cac ham la tong nhan lai (da gom chip dat).

// ===== Roulette mot so 0
const BN_WHEEL = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const BN_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const bnColor = n => !n ? 'xanh' : BN_RED.includes(n) ? 'đỏ' : 'đen';
const bnHex = n => !n ? '#0f9d58' : BN_RED.includes(n) ? '#d3164a' : '#221238';
// Cua ngoai: [ten, he so tong tra, dieu kien thang]. So 0 lam thua moi cua ngoai
const BN_OUT = {
  low: ['1-18', 2, n => n >= 1 && n <= 18], even: ['Chẵn', 2, n => n > 0 && n % 2 === 0], red: ['Đỏ', 2, n => BN_RED.includes(n)],
  black: ['Đen', 2, n => n > 0 && !BN_RED.includes(n)], odd: ['Lẻ', 2, n => n % 2 === 1], high: ['19-36', 2, n => n >= 19],
  d1: ['Tá 1-12', 3, n => n >= 1 && n <= 12], d2: ['Tá 13-24', 3, n => n >= 13 && n <= 24], d3: ['Tá 25-36', 3, n => n >= 25],
  c1: ['Cột 1', 3, n => n % 3 === 1], c2: ['Cột 2', 3, n => n % 3 === 2], c3: ['Cột 3', 3, n => n > 0 && n % 3 === 0],
};
const bnRouMul = (k, n) => k[0] === 'n' ? (+k.slice(1) === n ? 36 : 0) : BN_OUT[k][2](n) ? BN_OUT[k][1] : 0;

// ===== Giay bai 8 bo. Xao mot phan (Fisher-Yates) du so la can dung, moi van lam lai
const BN_SHOE = Array.from({ length: 416 }, (_, i) => [2 + (i % 13), Math.floor(i / 13) % 4]);
function bnShoe(n, r = rnd) {
  for (let i = 0; i < n; i++) { const j = i + r(416 - i); const t = BN_SHOE[i]; BN_SHOE[i] = BN_SHOE[j]; BN_SHOE[j] = t; }
  return BN_SHOE.slice(0, n);
}

// ===== Baccarat. next() tra ve la ke tiep [bac 2..14, chat]
const bnPt = c => c[0] === 14 ? 1 : c[0] >= 10 ? 0 : c[0];
const bnSum = h => h.reduce((s, c) => s + bnPt(c), 0) % 10;
// Nha Cai co rut la thu ba khong. x: diem la thu ba cua Con, null neu Con khong rut
const bnBankDraws = (b, x) => x === null ? b <= 5 : b <= 2 || (b === 3 && x !== 8) || (b === 4 && x >= 2 && x <= 7) || (b === 5 && x >= 4 && x <= 7) || (b === 6 && (x === 6 || x === 7));
function bnBacPlay(next) {
  const p = [], b = [];
  p.push(next()); b.push(next()); p.push(next()); b.push(next());
  if (bnSum(p) < 8 && bnSum(b) < 8) {
    let x = null;
    if (bnSum(p) <= 5) { p.push(next()); x = bnPt(p[2]); }
    if (bnBankDraws(bnSum(b), x)) b.push(next());
  }
  const ps = bnSum(p), bs = bnSum(b);
  return { p, b, ps, bs, win: ps > bs ? 'p' : bs > ps ? 'b' : 't' };
}
// p: Con 1:1, b: Cai 0,95:1 lam tron xuong, t: Hoa 9:1. Hoa thi hoan cua Con/Cai
function bnBacBack(bets, win) {
  const p = bets.p || 0, b = bets.b || 0, t = bets.t || 0;
  if (win === 't') return t * 10 + p + b;
  return win === 'p' ? p * 2 : b + Math.floor(b * 19 / 20);
}

// ===== Rong Ho: moi ben mot la, A nho nhat
const bnRank = c => c[0] === 14 ? 1 : c[0];
const bnLhWin = (d, t) => bnRank(d) > bnRank(t) ? 'd' : bnRank(d) < bnRank(t) ? 't' : 'h';
// d: Rong, t: Ho (1:1, Hoa thi hoan mot nua), h: Hoa 12:1
function bnLhBack(bets, win) {
  const d = bets.d || 0, t = bets.t || 0, h = bets.h || 0;
  if (win === 'h') return h * 13 + Math.floor(d / 2) + Math.floor(t / 2);
  return (win === 'd' ? d : t) * 2;
}

// ===== Chung: cua dang dat (chua tru chip), lich su, van truoc
const bnBets = { roulette: {}, baccarat: {}, longho: {} };
const bnMem = id => w.live[id] || (w.live[id] = { done: true, hist: [], last: null });
const bnTotal = b => Object.values(b).reduce((a, v) => a + v, 0);
const BN_DRAW = {
  roulette: () => { const n = BN_WHEEL[rnd(37)]; return { res: n, code: n, back: b => Object.entries(b).reduce((s, [k, v]) => s + v * bnRouMul(k, n), 0) }; },
  baccarat: () => { const cards = bnShoe(6); let i = 0; const r = bnBacPlay(() => cards[i++]); return { res: r, code: r.win, back: b => bnBacBack(b, r.win) }; },
  longho: () => { const [d, t] = bnShoe(2), win = bnLhWin(d, t); return { res: { d, t, win }, code: win, back: b => bnLhBack(b, win) }; },
};
// Mot van: tru chip, rut ket qua, chot chip ngay (truoc hoat canh). Tra null neu khong dat duoc
function bnRound(id) {
  const bets = bnBets[id], bet = bnTotal(bets);
  if (!bet || !pay(bet)) return null;
  bnBets[id] = {};
  const d = BN_DRAW[id](), back = d.back(bets), m = bnMem(id);
  m.hist = [...m.hist, d.code].slice(-10); m.last = bets;
  settle(id, bet, back);
  return { res: d.res, bets, bet, back, net: back - bet };
}

const bnShort = v => v < 1000 ? v : `${String(Math.round(v / 100) / 10).replace('.', ',')}k`;
// Chip chong tren cua: cang nhieu cang cao
const bnStack = v => v ? `<em class="bn-chip s${v >= 500 ? 3 : v >= 100 ? 2 : v >= 50 ? 1 : 0}">${bnShort(v)}</em>` : '';
function bnHist(id, look) {
  const h = bnMem(id).hist;
  if (!h.length) return '<div class="bn-hist"><small>Chưa có ván nào</small></div>';
  const kinds = look.kinds.map(([k, name, color]) => [name, color, h.filter(x => look.kind(x) === k).length]);
  return `<div class="bn-hist" aria-label="Lịch sử 10 ván, mới nhất bên phải"><div class="bn-beads">${h.map(x => `<i style="--k:${look.kinds.find(k => k[0] === look.kind(x))[2]}">${look.label(x)}</i>`).join('')}</div>
    <div class="bn-stat"><div class="bn-meter">${kinds.map(([, c, n]) => n ? `<s style="flex:${n};background:${c}"></s>` : '').join('')}</div><small>${kinds.map(([name, , n]) => `${name} ${n}`).join(' · ')}</small></div></div>`;
}
const bnDock = (id, verb, total) => `<div class="bn-dock">${chipsRow()}<div class="acts"><button class="go" id="bnGo" ${total ? '' : 'disabled'}>${verb} (${fmt(total)})</button><button class="go alt" id="bnClear" ${total ? '' : 'disabled'}>Xóa đặt</button><button class="go alt" id="bnAgain" ${bnMem(id).last ? '' : 'disabled'}>Đặt lại</button></div></div>`;
// Gan su kien chung. ms(ket qua): thoi gian dien; text(ket qua): cau bao
function bnBind(id, view, render, ms, kind, text) {
  const bets = bnBets[id], idle = { res: view.res, look: view.look };
  onStake(() => render(view));
  document.querySelectorAll('[data-bn]').forEach(b => b.onclick = () => {
    if (bnTotal(bets) + stake > w.chip) return render({ ...idle, msg: need });
    bets[b.dataset.bn] = (bets[b.dataset.bn] || 0) + stake; window.sfx?.('chip');
    render({ ...idle, msg: 'Đặt thêm cửa khác hoặc bắt đầu' });
  });
  $('bnClear').onclick = () => { bnBets[id] = {}; render(idle); };
  $('bnAgain').onclick = () => {
    const last = bnMem(id).last;
    if (!last) return;
    if (bnTotal(last) > w.chip) return render({ ...idle, msg: need });
    bnBets[id] = { ...last }; render({ ...idle, msg: 'Đã đặt lại như ván trước' });
  };
  $('bnGo').onclick = () => {
    const r = bnRound(id);
    if (!r) return render({ ...idle, msg: need });
    render({ res: r.res, shown: r.bets, msg: `${text(r.res)}. ${outcome(r.net)}`, look: Math.floor(Math.random() * 360) });
    $('dlg').scrollTop = 0;
    reveal(ms(r.res), kind, r.net, r.bet);
  };
}

// ===== Banh Xe Vinh
const bnArc = (r, a) => `${(r * Math.sin(a * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(a * Math.PI / 180)).toFixed(2)}`;
const BN_STEP = 360 / 37;
const bnPocket = (n, i, r0, r1) => { const a = (i - .5) * BN_STEP, b = (i + .5) * BN_STEP; return `<path d="M${bnArc(r1, a)}A${r1} ${r1} 0 0 1 ${bnArc(r1, b)}L${bnArc(r0, b)}A${r0} ${r0} 0 0 0 ${bnArc(r0, a)}Z" fill="${bnHex(n)}" stroke="#ffd86b" stroke-width=".6"/>`; };
const bnRotor = () => BN_WHEEL.map((n, i) => bnPocket(n, i, 58, 84) + `<text transform="rotate(${i * BN_STEP})" y="-73" font-size="8.2" font-weight="800" text-anchor="middle" fill="#fff">${n}</text>`).join('') +
  `<circle r="58" fill="#3a1a4a"/>${BN_WHEEL.map((n, i) => `<path d="M${bnArc(46, (i + .5) * BN_STEP)}L${bnArc(58, (i + .5) * BN_STEP)}" stroke="#ffd86b" stroke-width=".8"/>`).join('')}<circle r="46" fill="url(#gVio)" stroke="url(#gGold)" stroke-width="3"/>${[0, 90, 180, 270].map(a => `<g transform="rotate(${a + 45})"><path d="M-2 0V-36h4V0Z" fill="url(#gGold)"/><circle cy="-37" r="4.5" fill="url(#gGold)"/></g>`).join('')}`;
function bnWheelSvg(n, turn) {
  const at = BN_WHEEL.indexOf(n ?? 0) * BN_STEP;
  return `<svg class="bn-wheel" viewBox="-100 -100 200 200" role="img" aria-label="${n === undefined ? 'Bánh xe' : `Bi ở ô ${n} ${bnColor(n)}`}">
    <circle r="99" fill="url(#gGold)"/><circle r="95" fill="#7a3416"/><circle r="91" fill="#4a1c0c" stroke="#ffb45a" stroke-width="1"/>
    ${Array.from({ length: 12 }, (_, i) => `<circle class="bn-bulb" style="--i:${i % 2}" cx="${bnArc(95, i * 30).split(' ')[0]}" cy="${bnArc(95, i * 30).split(' ')[1]}" r="2.4" fill="#fff6b8"/>`).join('')}
    <g class="bn-rotor" style="--w:${turn}deg">${bnRotor()}<g class="bn-orbit" style="--a:${at}deg"><g class="bn-ball"><circle r="4.6" fill="#fff" stroke="#8a86a8" stroke-width=".8"/><circle cx="-1.4" cy="-1.6" r="1.4" fill="#fff"/></g></g></g>
    <circle r="23" fill="url(#gGold)" stroke="#8a4a00" stroke-width="1.5"/>
    ${n === undefined ? '<text y="10" font-size="28" font-weight="800" text-anchor="middle" fill="#7a2500">Ω</text>' : `<text class="bn-wait" y="10" font-size="28" font-weight="800" text-anchor="middle" fill="#7a2500">?</text><g class="bn-res"><circle r="19" fill="${bnHex(n)}" stroke="#fff" stroke-width="2"/><text y="8" font-size="22" font-weight="800" text-anchor="middle" fill="#fff">${n}</text></g>`}
  </svg>`;
}
// --v: o trong bang doc (dien thoai), --h: bang ngang (may tinh)
function bnBoard(bets, shown, res) {
  const chips = shown || bets;
  const spot = (k, label, v, h, cls, color) => `<button data-bn="${k}" class="${cls} ${res !== undefined && bnRouMul(k, res) ? 'bn-hit' : ''}" style="--v:${v};--h:${h}${color ? `;--k:${color}` : ''}" aria-label="${k[0] === 'n' ? `Số ${label} ${bnColor(+label)}` : BN_OUT[k][0]}${chips[k] ? `, đang đặt ${fmt(chips[k])}` : ''}">${label}${bnStack(chips[k])}</button>`;
  const num = n => spot('n' + n, n, `${Math.ceil(n / 3) + 1} / ${(n - 1) % 3 + 1}`, `${3 - (n - 1) % 3} / ${Math.ceil(n / 3) + 1}`, 'bn-num', bnHex(n));
  const outs = ['low', 'even', 'red', 'black', 'odd', 'high'];
  return `<div class="bn-board ${shown ? 'bn-old' : ''}">${spot('n0', 0, '1 / 1 / 2 / 4', '1 / 1 / 4 / 2', 'bn-num', bnHex(0))}${Array.from({ length: 36 }, (_, i) => num(i + 1)).join('')}
    ${[1, 2, 3].map(c => spot('c' + c, `Cột ${c}<small>2:1</small>`, `14 / ${c}`, `${4 - c} / 14`, 'bn-outer')).join('')}
    ${[1, 2, 3].map(d => spot('d' + d, `${d * 12 - 11}-${d * 12}<small>2:1</small>`, `15 / ${d}`, `4 / ${d * 4 - 2} / 5 / ${d * 4 + 2}`, 'bn-outer')).join('')}
    ${outs.map((k, i) => spot(k, BN_OUT[k][0], `${16 + (i / 3 | 0)} / ${i % 3 + 1}`, `5 / ${i * 2 + 2} / 6 / ${i * 2 + 4}`, `bn-outer ${k === 'red' ? 'bn-red' : k === 'black' ? 'bn-black' : ''}`)).join('')}</div>`;
}
PLAY.roulette = (view = {}) => {
  // look: goc dung cua banh xe, chi de nhin
  const { res, shown, look = 0, msg = 'Chọn chip rồi chạm vào ô để đặt' } = view;
  const bets = bnBets.roulette;
  $('body').innerHTML = `<h2>Bánh Xe Vịnh</h2>${balance()}<div class="bn-top"><div class="bn-wheelbox">${bnWheelSvg(res, look)}</div><div><p class="msg">${msg}</p>
    ${bnHist('roulette', { kind: n => bnColor(n), label: n => n, kinds: [['đỏ', 'Đỏ', '#d3164a'], ['đen', 'Đen', '#221238'], ['xanh', 'Xanh', '#0f9d58']] })}</div></div>
    ${bnBoard(bets, shown, res !== undefined && shown ? res : undefined)}
    <p class="rule">Bánh xe một số 0, 37 ô. Số đơn ăn 35:1. Đỏ/Đen, Chẵn/Lẻ, 1-18/19-36 ăn 1:1. Tá và Cột ăn 2:1. Ra số 0 thì mọi cửa ngoài đều thua. Cửa nào cũng trả về trung bình 97,30%.</p>${bnDock('roulette', 'Quay', bnTotal(bets))}`;
  bnBind('roulette', view, PLAY.roulette, () => 4600, 'bnspin', n => `Ra ${n} ${bnColor(n)}${n ? `, ${n % 2 ? 'Lẻ' : 'Chẵn'}` : ''}`);
};

// ===== Baccarat
const bnSpots = (list, bets, shown, win, push) => {
  const chips = shown || bets;
  return `<div class="bn-spots ${shown ? 'bn-old' : ''}">${list.map(([k, name, odds, cls]) => `<button data-bn="${k}" class="${cls} ${shown && win === k ? 'bn-hit' : ''}"><b>${name}</b><small>${odds}</small>${bnStack(chips[k])}${shown && chips[k] && push.includes(k) ? '<u>Hoàn chip</u>' : ''}</button>`).join('')}</div>`;
};
const bnCard = (c, i) => `<span class="bn-card" style="--i:${i}"><span><span class="bn-face">${cardSvg(c)}</span><span class="bn-rear">${cardSvg(null)}</span></span></span>`;
const bnMascot = k => `<svg class="bn-hero" viewBox="-60 -62 120 112" aria-hidden="true">${mascot(k, 0, 0)}<g class="bn-joy">${spark(-46, -38, 9)}${spark(46, -30, 8)}${spark(34, -52, 6)}</g><g class="bn-tear" fill="#7ad8ff" stroke="#1668b8" stroke-width="1.5"><path d="M-22 6q7 11 0 13t0-13Z"/><path d="M22 6q7 11 0 13t0-13Z"/></g></svg>`;
PLAY.baccarat = (view = {}) => {
  const { res, shown, msg = 'Chọn chip rồi chạm vào cửa để đặt' } = view;
  const bets = bnBets.baccarat;
  // Thu tu chia: Con, Cai, Con, Cai, roi la thu ba cua Con, cua Cai
  const order = (side, i) => i < 2 ? i * 2 + side : side && res.p.length === 3 ? 5 : 4;
  const side = (key, s, name, who) => {
    const h = res && res[key], mood = !res || res.win === 't' ? '' : res.win === key ? 'bn-won' : 'bn-lost';
    return `<div class="bn-side bn-${key} ${mood}">${bnMascot(who)}<h3>${name} <output>${res ? (key === 'p' ? res.ps : res.bs) : ''}</output></h3><div class="bn-cards">${h ? h.map((c, i) => bnCard(c, order(s, i))).join('') : bnCard(null, 0) + bnCard(null, 1)}</div></div>`;
  };
  $('body').innerHTML = `<h2>Baccarat</h2>${balance()}<div class="bn-felt ${res ? '' : 'bn-empty'}">${side('p', 0, 'Con', 'tho')}${side('b', 1, 'Cái', 'cao')}</div><p class="msg">${msg}</p>
    ${bnSpots([['p', 'Con', 'ăn 1:1', 'bn-blue'], ['t', 'Hòa', 'ăn 9:1', 'bn-green'], ['b', 'Cái', 'ăn 0,95:1', 'bn-ruby']], bets, shown, res?.win, res?.win === 't' ? ['p', 'b'] : [])}
    ${bnHist('baccarat', { kind: k => k, label: k => ({ p: 'Con', b: 'Cái', t: 'Hòa' }[k]), kinds: [['p', 'Con', '#1668d8'], ['b', 'Cái', '#d3164a'], ['t', 'Hòa', '#0f9d58']] })}
    <p class="rule">Giày 8 bộ, trộn lại mỗi ván. A tính 1, 10-J-Q-K tính 0, lấy hàng đơn vị. Rút lá thứ ba theo luật chuẩn. Hòa thì cửa Con, Cái được hoàn chip.<br>Trả về trung bình: Con 98,76% · Cái 98,94% · Hòa 95,16%. Tiền thắng cửa Cái làm tròn xuống: đặt 10 ăn 9 (còn 96,65%), đặt bội số của 20 thì đủ.</p>${bnDock('baccarat', 'Chia', bnTotal(bets))}`;
  bnBind('baccarat', view, PLAY.baccarat, r => (r.p.length + r.b.length) * 650 + 500, 'bnflip', r => `Con ${r.ps}, Cái ${r.bs}: ${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[r.win]}`);
};

// ===== Rong Ho: hai nhan vat rieng, co ba net mat (cho, mung, xiu)
// full=false (o sanh, khong co CSS an) thi chi ve net mat cho
const bnEyes = (y, dx, full) => `<g class="bn-idle">${eye(-dx, y, 8.5)}${eye(dx, y, 8.5, -1)}<path d="M${-dx - 10} ${y - 16}l18 7M${dx + 10} ${y - 16}l-18 7" ${OL} fill="none" stroke-width="4.5"/></g>` + (!full ? '' : `
  <g class="bn-joy" ${OL} fill="none">${[-dx, dx].map(x => `<path d="M${x - 8} ${y + 3}q8-14 16 0" stroke-width="4.5"/>`).join('')}</g>
  <g class="bn-tear">${eye(-dx, y + 2, 8, 0)}${eye(dx, y + 2, 8, 0)}<path d="M${-dx - 9} ${y - 10}l17-7M${dx + 9} ${y - 10}l-17-7" ${OL} fill="none" stroke-width="4"/><g fill="#7ad8ff" stroke="#1668b8" stroke-width="1.5"><path d="M${-dx} ${y + 11}q8 13 0 15t0-15Z"/><path d="M${dx} ${y + 11}q8 13 0 15t0-15Z"/></g></g>`);
const bnMouth = (y, full) => `<g class="bn-idle"><path d="M-12 ${y}q12 9 24 0" ${OL} fill="none"/><path d="M-9 ${y + 3}l3 7 4-5ZM9 ${y + 3}l-3 7-4-5Z" fill="#fff" stroke="#3d0b2e" stroke-width="1.5"/></g>` + (!full ? '' : `
  <g class="bn-joy">${smile(0, y, 13)}</g><g class="bn-tear"><path d="M-11 ${y + 9}q11-13 22 0" ${OL} fill="none"/></g>`);
const bnDragon = full => `${mir(`<path d="M-16-28Q-40-34-38-56-28-50-25-44-24-56-13-58-17-44-6-30Z" fill="url(#gGold)" ${OL}/><path class="wing" d="M-32-14Q-56-30-56-6L-46-6-58 8-44 8-52 26Q-34 26-30 12Z" ${rg('#8af0ff', '#0b63c9')} ${OL}/>`)}
  <path d="M0-36C26-36 38-20 36-4 46 10 40 32 22 38Q0 48-22 38C-40 32-46 10-36-4-38-20-26-36 0-36Z" ${rg('#5ff0d0', '#067a8a')} ${OL}/>
  <path d="M-10-36Q-8-50 0-46 8-50 10-36 4-28 0-33-4-28-10-36Z" ${rg('#ffe27a', '#ff7a1f')} ${OL}/><ellipse cy="20" rx="24" ry="17" fill="#d8fff2" ${OL}/>
  <path d="M-8 11q-3-2-4 1M8 11q3-2 4 1" ${OL} fill="none"/>${mir('<path class="wave" d="M-18 17Q-48 8-52 34-50 42-44 36" stroke="#ffc62e" stroke-width="4.5" fill="none" stroke-linecap="round"/>')}${bnEyes(-9, 15, full)}${bnMouth(23, full)}${blush(-28, 8)}${blush(28, 8)}`;
const bnTiger = full => `${mir(`<circle cx="-29" cy="-27" r="14" ${rg('#ffc25a', '#e8641a')} ${OL}/><circle cx="-29" cy="-27" r="6.5" fill="#ffd0c0"/>`)}
  <path d="M0-36C26-36 40-20 39 0L48 8 38 14 45 24 31 26Q18 40 0 40T-31 26L-45 24-38 14-48 8-39 0C-40-20-26-36 0-36Z" ${rg('#ffd060', '#f0721a')} ${OL}/>
  <g fill="#3d0b2e"><path d="M-10-35h20l-4 5h-12ZM-8-27h16l-3 4h-10ZM-2-32h4v12h-4Z"/>${mir('<path d="M-38-6l15 4-14 3ZM-36 10l14-1-12 7ZM-27-28l12 9-14-3Z"/>')}</g>
  <path d="M0 6C14 2 28 12 24 24 18 38 8 32 0 30-8 32-18 38-24 24-28 12-14 2 0 6Z" fill="#fff6e8" ${OL}/><path d="M-7 10h14l-7 8Z" fill="#c0274a" ${OL}/><path d="M0 18v5" ${OL}/>
  ${mir('<path class="wave" d="M-20 18-48 16M-20 23l-26 8" stroke="#3d0b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>')}${bnEyes(-9, 16, full)}${bnMouth(24, full)}${blush(-29, 8)}${blush(29, 8)}`;
// Trong tro dung phu dieu 3D ba net mat; o sanh cu van ve net
const bnMat3d = t => ['idle', 'joy', 'tear'].map(m => `<g class="bn-${m}"><image href="assets/generated/trong/lop/lh${t}${m}.webp" x="-66" y="-72" width="132" height="132"/></g>`).join('');
const bnBeast = (draw, x, y, k = 1, full) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="mas">${full && !window.VE_PHANG ? bnMat3d(draw === bnDragon ? 'rong' : 'ho') : draw(full)}</g></g>`;
PLAY.longho = (view = {}) => {
  const { res, shown, msg = 'Chọn chip rồi chạm vào cửa để đặt' } = view;
  const bets = bnBets.longho;
  const side = (key, i, name, draw) => {
    const mood = !res || res.win === 'h' ? '' : res.win === key ? 'bn-won' : 'bn-lost';
    return `<div class="bn-side bn-${key} ${mood}"><svg class="bn-hero" viewBox="-62 -66 124 118" role="img" aria-label="${name}">${bnBeast(draw, 0, 0, 1, true)}<g class="bn-joy">${spark(-48, -46, 9)}${spark(50, -40, 8)}${spark(0, -60, 7)}</g></svg><h3>${name}</h3><div class="bn-cards">${bnCard(res ? res[key] : null, i)}</div></div>`;
  };
  $('body').innerHTML = `<h2>Rồng Hổ</h2>${balance()}<div class="bn-felt ${res ? '' : 'bn-empty'}">${side('d', 0, 'Rồng', bnDragon)}<span class="bn-vs">VS</span>${side('t', 1, 'Hổ', bnTiger)}</div><p class="msg">${msg}</p>
    ${bnSpots([['d', 'Rồng', 'ăn 1:1', 'bn-blue'], ['h', 'Hòa', 'ăn 12:1', 'bn-green'], ['t', 'Hổ', 'ăn 1:1', 'bn-orange']], bets, shown, res?.win, [])}
    ${shown && res.win === 'h' && (shown.d || shown.t) ? '<p class="bn-note">Hòa: cửa Rồng, Hổ được hoàn một nửa</p>' : ''}
    ${bnHist('longho', { kind: k => k, label: k => ({ d: 'R', t: 'H', h: '=' }[k]), kinds: [['d', 'Rồng', '#1668d8'], ['t', 'Hổ', '#e8641a'], ['h', 'Hòa', '#0f9d58']] })}
    <p class="rule">Mỗi bên một lá từ giày 8 bộ, trộn lại mỗi ván. A nhỏ nhất, K lớn nhất, không tính chất. Hòa thì cửa Rồng, Hổ được hoàn một nửa (làm tròn xuống).<br>Trả về trung bình: Rồng, Hổ 96,27% · Hòa 97,11%.</p>${bnDock('longho', 'Chia', bnTotal(bets))}`;
  bnBind('longho', view, PLAY.longho, () => 2100, 'bnflip two', r => `Rồng ${face(r.d[0])}, Hổ ${face(r.t[0])}: ${{ d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' }[r.win]}`);
};

// ===== O game o sanh
Object.assign(ART, {
  roulette: () => halo(80, 62, 78) + mascot('vit', 80, 36, .78) + `<g transform="translate(80 92) scale(1 .62)"><circle r="68" cy="10" fill="#6a2a00"/><circle r="68" fill="url(#gGold)"/><circle r="62" fill="#5a240e"/><g transform="scale(.69)">${BN_WHEEL.map((n, i) => bnPocket(n, i, 50, 86)).join('')}<circle r="50" fill="url(#gVio)" stroke="url(#gGold)" stroke-width="6"/></g></g>` +
    puff('<path d="M76 92V68h8v24Z" fill="#ffc62e"/><circle cx="80" cy="66" r="9" fill="#ffd95e"/>') + '<circle cx="117" cy="86" r="8" fill="#fff" stroke="#8a86a8" stroke-width="2"/>' + coin(16, 110, 12) + coin(144, 108, 12, 18) + spark(22, 30, 9) + spark(138, 28, 10),
  baccarat: () => halo() + mascot('tho', 42, 52, .78) + mascot('cao', 118, 52, .78) + pcard('9', '♦', 62, 94, -12, .85) + pcard('8', '♠', 100, 94, 12, .85) + coin(22, 108, 12) + coin(138, 108, 12, 15) + coin(80, 118, 11) + spark(80, 22, 10),
  longho: () => halo(80, 62, 80) + '<path d="M90 4 68 56h16L66 116l38-68H86L104 4Z" fill="url(#gGold)" stroke="#fff6b8" stroke-width="2"/>' + bnBeast(bnDragon, 42, 70, .76) + bnBeast(bnTiger, 118, 70, .76) + coin(22, 114, 10) + coin(138, 114, 10, 14) + spark(80, 112, 8),
});
