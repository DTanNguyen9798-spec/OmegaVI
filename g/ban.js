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
// Cua phu: [ten, tong nhan lai tren 100 chip (gom chip dat), cach an]. He so chu du an chot theo anh mau 25/12 (ngoai khoang 94-97%, xem PLAN.md)
const BN_PHU = {
  pp: ['Con đôi', 1200, 'ăn 11:1'], bp: ['Cái đôi', 1200, 'ăn 11:1'], pf: ['Đôi hoàn hảo', 2600, 'ăn 25:1'],
  ep: ['Một bên đôi', 600, 'ăn 5:1'], tai: ['Tài', 154, 'ăn 0,54:1'], xiu: ['Xỉu', 250, 'ăn 1,5:1'],
};
const BN_BAC_CUA = ['p', 'b', 't', ...Object.keys(BN_PHU)];
const bnDoi = h => h[0][0] === h[1][0], bnDoiHao = h => bnDoi(h) && h[0][1] === h[1][1]; // hai la dau: cung bac (K va Q khong phai doi), hoan hao thi cung chat
// Cua k co trung van r = bnBacPlay(...) khong. Cua phu chi nhin bai, ke ca khi Hoa
function bnBacTrung(k, r) {
  if (k === 'pp') return bnDoi(r.p);
  if (k === 'bp') return bnDoi(r.b);
  if (k === 'ep') return bnDoi(r.p) || bnDoi(r.b);
  if (k === 'pf') return bnDoiHao(r.p) || bnDoiHao(r.b); // tra mot lan du ca hai ben deu co
  if (k === 'tai') return r.p.length + r.b.length > 4;
  if (k === 'xiu') return r.p.length + r.b.length === 4;
  return r.win === k;
}
// p: Con 1:1, b: Cai 0,95:1 lam tron xuong, t: Hoa 8:1. Hoa thi hoan cua Con/Cai.
// kq: ca van bnBacPlay; chi dat ba cua chinh thi truyen rieng 'p', 'b', 't' cung duoc (dat cua phu ma thieu bai thi nem loi, khong tra mo)
function bnBacBack(bets, kq) {
  const win = kq.win ?? kq, p = bets.p || 0, b = bets.b || 0, t = bets.t || 0;
  let s = win === 't' ? t * 9 + p + b : win === 'p' ? p * 2 : b + Math.floor(b * 19 / 20);
  for (const k in BN_PHU) if (bets[k] && bnBacTrung(k, kq)) s += Math.floor(bets[k] * BN_PHU[k][1] / 100);
  return s;
}
// Luat cua phu de ghi trong tro. he(k): chu he so cua cua do (quan tri doi muc tra thi g/tile.js dua he so dang ap; luc do chip le tron ngau nhien, cau do g/tile.js ghi). Moi cau, moi muc co mot dong dich rieng
const bnLuatPhu = he => `Cửa phụ xét theo lá bài, kể cả khi Hòa. Đôi là hai lá đầu của một bên cùng bậc. Con đôi, Cái đôi xét riêng từng bên, Một bên đôi là Con hoặc Cái có đôi. Đôi hoàn hảo là đôi cùng chất ở Con hoặc Cái, trả một lần dù cả hai bên đều có. Tài là cả ván dùng 5 hoặc 6 lá, Xỉu là đúng 4 lá. ${he ? '' : 'Tiền thắng cửa phụ làm tròn xuống. '}Hệ số cửa phụ: ${Object.keys(BN_PHU).map(k => `${BN_PHU[k][0]} ${he ? he(k) : BN_PHU[k][2]}`).join(' · ')}.`;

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
const BN_COT = 12; // so cot bang cau, moi cot 6 van
const bnTotal = b => Object.values(b).reduce((a, v) => a + v, 0);
const BN_DRAW = {
  roulette: () => { const n = BN_WHEEL[rnd(37)]; return { res: n, code: n, back: b => Object.entries(b).reduce((s, [k, v]) => s + v * bnRouMul(k, n), 0) }; },
  baccarat: () => { const cards = bnShoe(6); let i = 0; const r = bnBacPlay(() => cards[i++]); return { res: r, code: r.win, back: b => bnBacBack(b, r) }; },
  longho: () => { const [d, t] = bnShoe(2), win = bnLhWin(d, t); return { res: { d, t, win }, code: win, back: b => bnLhBack(b, win) }; },
};
// Mot van: tru chip, rut ket qua, chot chip ngay (truoc hoat canh). Tra null neu khong dat duoc
function bnRound(id) {
  const bets = bnBets[id], bet = bnTotal(bets);
  if (!bet || !pay(bet)) return null;
  bnBets[id] = {};
  const d = BN_DRAW[id](), back = d.back(bets);
  bnGhi(id, bets, d.code, d.res);
  settle(id, bet, back);
  return { res: d.res, bets, bet, back, net: back - bet };
}

// res: ca ket qua cua van. Baccarat giu them la cua van gan nhat (la) de soi.js tinh lai duoc cua phu
function bnGhi(id, bets, code, res) {
  const m = bnMem(id), cau = [...(m.cau || m.hist), code];
  m.hist = [...m.hist, code].slice(-10); m.last = bets;
  if (id === 'baccarat') m.la = [res.p, res.b];
  m.cau = cau.length > BN_COT * 6 ? cau.slice(6) : cau; // bang cau day thi bo cot cu nhat
}
// Hoan tac (Baccarat, Rong Ho): cac lan xep truoc do. Chi gan voi dung bo cua hien tai, nen chot van, Xoa dat hay may chu nhan van (bnBets thanh {} moi) la lich su tu bo
const bnLui = {};
const bnLuiDs = id => bnLui[id]?.cua === bnBets[id] ? bnLui[id].ds : [];
// Moi lan xep la mot bo cua moi, bo cu giu nguyen de quay ve
function bnXep(id, cua) {
  const cu = bnBets[id], giong = Object.keys(cua).length === Object.keys(cu).length && Object.entries(cua).every(([k, v]) => cu[k] === v);
  if (giong) return;
  bnLui[id] = { cua, ds: [...bnLuiDs(id), cu] }; bnBets[id] = cua;
}
function bnHoanTac(id) {
  const ds = bnLuiDs(id);
  if (!ds.length) return false;
  const cua = ds.at(-1);
  bnLui[id] = { cua, ds: ds.slice(0, -1) }; bnBets[id] = cua;
  return true;
}
let bnGapLuc = -1e9; // cu bam Gap doi truoc: bam dup khong thanh gap bon
// Dien lai mot van da chot cua tung tro, do bnBind gan. Dung chung voi van do may chu rut (g/choi.js)
const bnDien = {};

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
const bnDock = (id, verb, total) => `<div class="bn-dock">${chipsSanh(id)}<div class="acts"><button class="go" id="bnGo" ${total ? '' : 'disabled'}>${verb} (${fmt(total)})</button><button class="go alt" id="bnClear" ${total ? '' : 'disabled'}>Xóa đặt</button><button class="go alt" id="bnAgain" ${bnMem(id).last ? '' : 'disabled'}>Đặt lại</button></div></div>`;
// Quan tri dat muc sanh thi moi cua phai ghep duoc tu cac muc do: "van truoc" va chip dang nam tren cua co the con tu muc cu
const bnDungSanh = (id, b) => { const ds = mucSanh(id)?.flatMap(s => s.muc); return !ds || Object.values(b).every(v => ghepMuc(v, ds)); };
const BN_LECH = 'Mức của sảnh đã đổi, hãy chọn chip và đặt lại từ đầu';
// Gan su kien chung. ms(ket qua): thoi gian dien; text(ket qua): cau bao
function bnBind(id, view, render, ms, kind, text) {
  const bets = bnBets[id], idle = { res: view.res, look: view.look };
  onStake(() => render({ ...view, cu: true }));
  document.querySelectorAll('[data-bn]').forEach(b => {
    if (b.tagName === 'g') b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); b.onclick(); } }; // o SVG khong tu bam duoc bang phim
    b.onclick = () => {
      if (bnTotal(bets) && $('bnGo')?.disabled === true) return; // dang cho may chu chot van (g/choi.js khoa cac nut, o SVG thi khong): chip them luc nay khong nam trong lenh da gui
      if (bnTotal(bets) + stake > w.chip) return render({ ...idle, msg: need });
      bnXep(id, { ...bets, [b.dataset.bn]: (bets[b.dataset.bn] || 0) + stake }); window.sfx?.('chip');
      const tu = document.querySelector?.('.bnc .chips [aria-pressed=true]')?.getBoundingClientRect(), k = b.dataset.bn;
      render({ ...idle, msg: 'Đặt thêm cửa khác hoặc bắt đầu' }); bnBay(k, tu);
    };
  });
  $('bnClear').onclick = () => { bnBets[id] = {}; render(idle); };
  $('bnAgain').onclick = () => {
    const last = bnMem(id).last;
    if (!last) return;
    if (!bnDungSanh(id, last)) return render({ ...idle, msg: BN_LECH });
    if (bnTotal(last) > w.chip) return render({ ...idle, msg: need });
    bnXep(id, { ...last }); render({ ...idle, msg: 'Đã đặt lại như ván trước' });
  };
  // Hoan tac, Gap doi (chi co o ban Baccarat, Rong Ho): chi xep lai cua dat, chip van tru luc chot van
  const lui = $('bnUndo'), doi = $('bnDouble');
  if (lui) lui.onclick = () => {
    if (!bnHoanTac(id)) return;
    if (!bnDungSanh(id, bnBets[id])) { bnBets[id] = {}; return render({ ...idle, msg: BN_LECH }); }
    render({ ...idle, msg: bnTotal(bnBets[id]) ? 'Đặt thêm cửa khác hoặc bắt đầu' : 'Chọn chip rồi chạm vào cửa để đặt' });
  };
  if (doi) doi.onclick = e => {
    const luc = e?.timeStamp ?? performance.now(), dup = luc - bnGapLuc < CHO_DUP;
    bnGapLuc = luc;
    const cu = bnBets[id], tong = bnTotal(cu);
    if (dup || !tong) return;
    if (!bnDungSanh(id, cu)) { bnBets[id] = {}; return render({ ...idle, msg: BN_LECH }); }
    if (tong * 2 > w.chip) return render({ ...idle, msg: need });
    bnXep(id, Object.fromEntries(Object.entries(cu).map(([k, v]) => [k, v * 2]))); window.sfx?.('chip');
    render({ ...idle, msg: 'Đặt thêm cửa khác hoặc bắt đầu' });
  };
  const dien = bnDien[id] = r => {
    render({ res: r.res, shown: r.bets, tra: r.back, msg: `${text(r.res)}. ${outcome(r.net)}`, look: Math.floor(Math.random() * 360) });
    $('dlg').scrollTop = 0;
    bnHiemDat(id, r.res, r.bets, r.net, r.bet);
    const lau = ms(r.res);
    reveal(lau.ms || lau, kind, r.net, r.bet);
    if (lau.ms) bnMoBai(lau, r);
  };
  $('bnGo').onclick = () => {
    if (!bnDungSanh(id, bnBets[id])) { bnBets[id] = {}; return render({ ...idle, msg: BN_LECH }); } // chua tru chip nen chi can bo cua
    const r = bnRound(id);
    if (!r) return render({ ...idle, msg: need });
    dien(r);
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

// ===== Ban casino chung cho Baccarat va Rong Ho: ni phu kin man, o cuoc ve thang tren ni (SVG), bam vao o la dat chip dang chon
const BN_CHAT = ['M12 1C18 7.5 22.5 10.5 22.5 15 22.5 18 20.3 19.8 17.8 19.8 15.8 19.8 14 18.8 13.2 17.2 13.4 19.6 14.2 21.6 16 23H8C9.8 21.6 10.6 19.6 10.8 17.2 10 18.8 8.2 19.8 6.2 19.8 3.7 19.8 1.5 18 1.5 15 1.5 10.5 6 7.5 12 1Z',
  'M12 1A5.3 5.3 0 0 1 16.3 9.4 5.4 5.4 0 1 1 13.3 16.9C13.5 19.5 14.3 21.6 16 23H8C9.7 21.6 10.5 19.5 10.7 16.9A5.4 5.4 0 1 1 7.7 9.4 5.3 5.3 0 0 1 12 1Z', 'M12 .5 20.5 12 12 23.5 3.5 12Z', 'M12 22C5 16 1 12.3 1 7.7 1 4.4 3.5 2 6.4 2 8.8 2 11 3.4 12 5.8 13 3.4 15.2 2 17.6 2 20.5 2 23 4.4 23 7.7 23 12.3 19 16 12 22Z'];
const bnLa = c => `<svg class="bn-la" viewBox="0 0 63 88" preserveAspectRatio="none" role="img" aria-label="${face(c[0])}${'♠♣♦♥'[c[1]]}" fill="${c[1] > 1 ? '#d2141f' : '#15151c'}"><text x="4" y="34" font-size="${c[0] === 10 ? 34 : 38}" ${c[0] === 10 ? 'textLength="38" lengthAdjust="spacingAndGlyphs"' : ''}>${face(c[0])}</text><path transform="translate(45 6) scale(.58)" d="${BN_CHAT[c[1]]}"/>${c[0] > 10 && c[0] < 14 ? `<image href="assets/generated/longho/lop/${'jqk'[c[0] - 11]}${c[1] > 1 ? 'do' : 'den'}.webp" x="5" y="35" width="53" height="53"/>` : `<path transform="translate(11.5 41) scale(1.68)" d="${BN_CHAT[c[1]]}"/>`}</svg>`;
// Nhip mot van, giay. chia: luc la bai toi o, lat: luc bat dau ven (moi la khoang 1 giay), ms: ca phan dien
const BN_LH = { chia: [.15, .5], lat: [1.2, 2.5], ms: 3800 };
function bnBacNhip(r) {
  const chia = [.15, .75, 0], lat = [1.6, 2.3, 0], chiaC = [.45, 1.05, 0], latC = [3.5, 4.2, 0]; let t = 5.4;
  if (r.p[2]) { chia[2] = t; lat[2] = t + .5; t += 1.7; }
  if (r.b[2]) { chiaC[2] = t; latC[2] = t + .5; t += 1.7; }
  return { p: [chia, lat], b: [chiaC, latC], ms: Math.round(t * 1000) };
}
// Tieng theo dung nhip, va cham man hinh thi bo qua phan dien
function bnMoBai(n, r) {
  const dlg = $('dlg'), dang = () => $('body')?.classList?.contains('bnmo'), phat = (g, ten) => setTimeout(() => dang() && window.sfx?.(ten), g * 1000);
  if (!dang()) return;
  clearInterval(rvTick); // co tieng bai rieng, khong can tieng cho
  n.chia.forEach(g => phat(g, 'card')); n.lat.forEach(g => phat(g, 'flip'));
  const luc = dlg.bnBo = e => {
    if (e.target !== dlg || dlg.bnBo !== luc || !dang()) return;
    dlg.bnBo = null; stopReveal(); celebrate(r.net, r.bet);
  };
  setTimeout(() => dlg.addEventListener('click', luc), 0);
  setTimeout(() => dlg.removeEventListener('click', luc), n.ms);
}
// Chip bay tu thanh chip vao o vua dat
function bnBay(k, tu) {
  const den = document.querySelector?.(`.bnc [data-chip="${k}"] .bn-xu`);
  if (!tu || !den?.animate || w.calm) return;
  const d = den.getBoundingClientRect();
  den.animate([{ transform: `translate(${tu.x + tu.width / 2 - d.x - d.width / 2}px,${tu.y + tu.height / 2 - d.y - d.height / 2}px) scale(1.2)` }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.3,1)' });
}
// Cau lon (Baccarat): cung ben thi xuong, doi ben thi sang cot moi, cham day hoac vuong thi re ngang. Hoa chi gach vao o truoc
function bnLon(h, mau) {
  const o = new Map(); let ben, cot = -1, x = 0, y = 0, cuoi;
  for (const k of h) {
    if (k === 't') { if (cuoi) cuoi.hoa = true; continue; }
    if (k !== ben) { ben = k; cot++; while (o.has(cot + ',0')) cot++; x = cot; y = 0; } else if (y < 5 && !o.has(`${x},${y + 1}`)) y++; else x++;
    o.set(`${x},${y}`, cuoi = { x, y, k });
  }
  const bo = Math.max(0, Math.max(0, ...[...o.values()].map(c => c.x)) - 17); // giu 18 cot moi nhat
  return [...o.values()].filter(c => c.x >= bo).map(c => `<i class="${c.hoa ? 'hoa' : ''}" style="--k:${mau(c.k)};grid-area:${c.y + 1}/${c.x - bo + 1}"></i>`).join('');
}
// Bang cau: 6 hang, dien tung cot tu trai sang
function bnCau(id, look) {
  const h = bnMem(id).cau || bnMem(id).hist, mau = k => look.find(l => l[0] === k);
  // Cau lon hai ban: du, va bo van cuoi (CSS hien ban nay khi dang mo bai; Hoa chi gach len o van truoc nen khong an o cuoi duoc)
  const ve = l => bnLon(l, k => mau(k)[2]), lon = id === 'baccarat' ? `<div class="bn-lon" aria-hidden="true"><b class="bn-lon-du">${ve(h)}</b><b class="bn-lon-cho">${ve(h.slice(0, -1))}</b></div>` : '';
  return `<div class="bn-cau"><div class="bn-luoi" role="img" aria-label="Lịch sử ${h.length} ván, mới nhất bên phải">${h.map(k => `<i style="--k:${mau(k)[2]}">${mau(k)[3]}</i>`).join('')}</div>${lon}
    <div class="bn-tong">${look.map(([k, ten, c]) => `<span style="--k:${c}">${ten} ${h.filter(x => x === k).length}</span>`).join('')}</div></div>`;
}
// Tay bai mot ben. Du ba la: la thu ba nam ngang, diem hai la dau hien truoc, mo la thu ba moi doi sang diem cuoi.
// kq: 'thang' | 'thua' | '' (hoa), chi de to sang toi sau khi mo
function bnTay(cards, pt, cho, kq) {
  const ba = cards[2], so = ba ? `<i class="bn-truoc">${bnSum(cards.slice(0, 2).map(c => c[0]))}</i><i class="bn-sau">${pt}</i>` : pt;
  return `<div class="bn-tay bn-${cho} ${kq && `bn-${kq}`}">${cards.map(([c, g, l], i) => `<span class="bn-bai ${i > 1 ? 'bn-ngang' : ''}" style="--n:${[.6, -.9, 90][i]}deg;--tc:${g}s;--tl:${l}s">${bnLa(c)}<i class="bn-lung"></i><i class="bn-nep"></i></span>`).join('')}<output style="--tl:${Math.max(...cards.slice(0, 2).map(c => c[2]))}s${ba ? `;--t3:${ba[2]}s` : ''}">${so}</output></div>`;
}
// sides: [khoa, ten, cach an, la bai [[la, luc chia, luc lat]], diem, hinh chim], ben trai truoc. tie: [khoa, ten, cach an]
// Hinh o tren ni (khung 620 288 652 336): d duong vien, o cho dat chip, chu [x, y, co, goc] hoac cung (duong chu chay theo)
const bnGuong = d => d.replace(/([MLQCHV])([^MLQCHVZ]*)/g, (m, l, so) => l === 'H' ? `H${so.trim().split(/\s+/).map(x => 1892 - x).join(' ')} ` : l === 'V' ? m : l + so.trim().split(/\s+/).map((x, i) => i % 2 ? x : 1892 - x).join(' ') + ' ');
const BN_O_DOI = { d: 'M646 296H722Q736 296 735 310L728 388Q727 399 716 400L640 405Q627 406 628 393L634 308Q635 296 646 296Z', o: [681, 378], chu: [682, 330, 19, -3] };
const BN_O_HH = { d: 'M762 297H840Q854 297 854 311V379Q854 390 843 391L760 393Q746 394 747 381L750 310Q751 297 762 297Z', o: [836, 384], chu: [801, 324, 18, -1] };
const BN_O_TAI = { d: 'M756 404L848 393C874 417 904 431 938 436V504Q938 517 925 515C857 503 798 466 755 418Q746 406 756 404Z', o: [906, 488], chu: [846, 448, 30, 27] };
const BN_O_CON = { d: 'M636 420L730 408C774 478 846 522 938 534V608Q938 620 925 618C790 602 682 532 630 434Q624 421 636 420Z', o: [912, 577], cung: 'M668 454C725 535 815 577 930 586' };
const bnLatO = o => ({ d: bnGuong(o.d), o: [1892 - o.o[0], o.o[1]], ...o.chu && { chu: [1892 - o.chu[0], o.chu[1], o.chu[2], -o.chu[3]] } });
const BN_BAN = {
  baccarat: {
    pp: BN_O_DOI, pf: BN_O_HH, ep: bnLatO(BN_O_HH), bp: bnLatO(BN_O_DOI), tai: BN_O_TAI, xiu: bnLatO(BN_O_TAI), p: BN_O_CON,
    b: { d: bnGuong(BN_O_CON.d), o: [980, 577], cung: 'M962 586C1077 577 1167 535 1224 454' },
    t: { d: 'M884 296H1008Q1024 296 1024 312V368C1024 402 985 418 946 418S868 402 868 368V312Q868 296 884 296Z', o: [946, 392], chu: [946, 338, 40, 0] },
  },
  longho: {
    d: { d: 'M652 320H838Q856 320 858 338C866 402 896 432 938 440V608Q938 620 925 618C790 602 682 532 630 434Q622 420 624 404L634 336Q636 320 652 320Z', o: [884, 540], cung: 'M652 385C690 500 800 570 934 576' },
    t: { d: 'M1240 320H1054Q1036 320 1034 338C1026 402 996 432 954 440V608Q954 620 967 618C1102 602 1210 532 1262 434Q1270 420 1268 404L1258 336Q1256 320 1240 320Z', o: [1008, 540], cung: 'M958 576C1092 570 1202 500 1240 385' },
    h: { d: 'M886 300H1006Q1022 300 1022 316V382C1022 410 984 424 946 424S870 410 870 382V316Q870 300 886 300Z', o: [946, 397], chu: [946, 344, 38, 0] },
  },
};
// Cac cua Baccarat ngoai Con, Cai, Hoa: cach an lay tu BN_PHU (phan luat tra thuong), chua co thi o khoa, khong nhan chip
const BN_BAC_THEM = [['pp', 'Con đôi'], ['pf', 'Đôi hoàn hảo'], ['ep', 'Một bên đôi'], ['bp', 'Cái đôi'], ['tai', 'Tài'], ['xiu', 'Xỉu']];
const bnAnThem = k => typeof BN_PHU === 'undefined' ? '' : BN_PHU[k]?.[2] ?? '';
const bnTrungThem = (k, res) => typeof bnBacTrung === 'function' && !!res.p?.length && bnBacTrung(k, res);
const bnTram = (v, doc) => (doc ? (v - 288) / 3.36 : (v - 620) / 6.52).toFixed(2); // toa do tren ni ra phan tram
function bnNi(id, cua, chips, { shown, res, hoa, ben, trong = '' }) {
  const ra = [], chip = [];
  for (const [k, ten, an] of cua) {
    const o = BN_BAN[id][k], v = chips[k], mo = !!an, trung = shown && (res.win === k || id === 'baccarat' && bnTrungThem(k, res));
    const ve = shown && (trung || hoa && ben.includes(k));
    const lop = `bn-cua bn-k-${k} ${mo ? '' : 'bn-tat'} ${trung ? 'bn-hit' : shown && !ve ? 'bn-thua' : ''} ${ve ? 'bn-ve' : ''}`;
    let chu;
    if (o.cung) chu = `<path id="bnc-${k}" d="${o.cung}" fill="none" stroke="none"/><text class="bn-ten-cua bn-to"><textPath href="#bnc-${k}" startOffset="50%">${ten}</textPath></text><text class="bn-an" dy="22"><textPath href="#bnc-${k}" startOffset="50%">${an}</textPath></text>`;
    else {
      const [x, y, co, goc] = o.chu;
      if (co < 25) { // o nho: chu la HTML nam tren o, tu xuong dong, de ca cum dich mot lan
        chu = ''; chip.push(`<span class="bn-chu ${mo ? '' : 'bn-tat'} ${shown && !ve ? 'bn-thua' : ''}" aria-hidden="true" style="left:${bnTram(x, 0)}%;top:${bnTram(y, 1)}%;--g:${goc}deg"><b>${ten}</b><small>${an}</small></span>`);
      } else chu = `<g transform="rotate(${goc} ${x} ${y})"><text class="bn-ten-cua" x="${x}" y="${y}" font-size="${co}">${ten}</text><text class="bn-an" x="${x}" y="${y + Math.max(17, co * .66)}">${an}</text></g>`;
    }
    ra.push(`<g class="${lop}" ${mo ? `data-bn="${k}" role="button" tabindex="0"` : 'aria-disabled="true"'} aria-label="${ten}${an ? `, ${an}` : ''}${v ? `, đang đặt ${fmt(v)}` : ''}"><path class="bn-vien" d="${o.d}"/>${chu}</g>`);
    if (v) chip.push(`<span class="bn-o ${ve ? 'bn-ve' : ''}" data-chip="${k}" style="left:${bnTram(o.o[0], 0)}%;top:${bnTram(o.o[1], 1)}%"><i class="bn-xu s${v >= 500 ? 3 : v >= 100 ? 2 : v >= 50 ? 1 : 0}"></i><em class="bn-tien">${bnShort(v)}</em></span>`);
  }
  return `<div class="bn-ni-o"><div class="bn-ni-k"><svg class="bn-ni" viewBox="620 288 652 336">${ra.join('')}</svg>${trong}${chip.join('')}</div></div>`;
}
const bnDockBan = (id, total) => `<div class="bn-dock"><div class="bn-nut"><button class="go alt" id="bnUndo" ${bnLuiDs(id).length ? '' : 'disabled'}>Hoàn tác</button><button class="go alt" id="bnClear" ${total ? '' : 'disabled'}>Xóa đặt</button><div class="bn-giua"><button class="go bn-chia" id="bnGo" ${total ? '' : 'disabled'}><i aria-hidden="true"></i>Chia bài</button><label class="bn-nhanh"><input type="checkbox" id="bnNhanh" ${w.chiaNhanh ? 'checked' : ''}><span>Chia nhanh</span></label></div><button class="go alt" id="bnDouble" ${total ? '' : 'disabled'}>Gấp đôi</button><button class="go alt" id="bnAgain" ${bnMem(id).last ? '' : 'disabled'}>Đặt lại</button></div>${chipsSanh(id)}</div>`;
// Chia nhanh: rut ngan nhip chia, lat (chi la hoat canh, ket qua da chot tu truoc)
const bnToc = () => w.chiaNhanh ? .4 : 1;
function bnCasino(id, name, { mau, sides, tie, them = [], look, rule }, view, msg) {
  const { res, shown, cu, tra } = view, chips = shown ? cu ? {} : shown : bnBets[id], hoa = res && res.win === tie[0];
  const tay = ([k, , , cards, pt], cho) => shown ? bnTay(cards, pt, cho, hoa ? '' : res.win === k ? 'thang' : 'thua') : `<div class="bn-tay bn-${cho}"></div>`;
  const thu = (ten, cho, k) => ten ? `<div class="bn-thu bn-${cho}"><canvas data-thu="${ten}" data-kieu="${shown ? res.win === k || hoa ? 'gam' : 'thua' : ''}" aria-hidden="true"></canvas></div>` : '';
  const cua = [sides[0], tie, sides[1], ...them];
  const cuoc = shown && !cu ? bnTotal(shown) : bnTotal(bnBets[id]);
  $('body').innerHTML = `<div class="bnc bn-${mau} ${shown ? 'bn-xong' : ''} ${shown && sides.some(x => x[3].length > 2) ? 'bn-sau-la' : ''} ${w.chiaNhanh ? 'bn-toc' : ''}"><div class="bn-san">${id === 'baccarat' ? '<i class="bn-khay" aria-hidden="true"></i><i class="bn-hop" aria-hidden="true"></i>' : ''}
    ${tay(sides[0], 'trai')}${tay(sides[1], 'phai')}
    ${bnNi(id, cua, chips, { shown, res, hoa, ben: [sides[0][0], sides[1][0]], trong: thu(sides[0][5], 'trai', sides[0][0]) + thu(sides[1][5], 'phai', sides[1][0]) })}
    <p class="msg">${msg}</p><p class="bn-cho-mo">Đang mở bài, chạm để xem ngay</p>${bnDockBan(id, bnTotal(bnBets[id]))}</div>
    ${bnCau(id, look)}<div class="bn-thanh">${balance()}<p>Tổng cược: <b>${fmt(cuoc)}</b></p><p>Tổng thắng: <b>${fmt(shown && tra || 0)}</b></p></div>
    <div class="bn-tren"><h2>${name}</h2><details class="bn-luat"><summary>Luật chơi</summary><p class="rule">${rule}</p></details></div></div>`;
  if ($('bnNhanh')) $('bnNhanh').onchange = e => { w.chiaNhanh = !!e.target.checked; save(); $('body').querySelector?.('.bnc')?.classList.toggle('bn-toc', w.chiaNhanh); };
}
PLAY.baccarat = (view = {}) => {
  const { res, msg = 'Chọn chip rồi chạm vào cửa để đặt' } = view;
  const n = res && bnBacNhip(res), q = bnToc(), hand = k => res ? res[k].map((c, i) => [c, n[k][0][i] * q, n[k][1][i] * q]) : [];
  bnCasino('baccarat', 'Baccarat', {
    mau: 'tim',
    sides: [['p', 'Con', 'ăn 1:1', hand('p'), res ? res.ps : '', ''], ['b', 'Cái', 'ăn 0,95:1', hand('b'), res ? res.bs : '', '']],
    tie: ['t', 'Hòa', 'ăn 8:1'], them: BN_BAC_THEM.map(([k, ten]) => [k, ten, bnAnThem(k)]),
    look: [['p', 'Con', '#1762c4', 'Con'], ['b', 'Cái', '#cf1f2e', 'Cái'], ['t', 'Hòa', '#12904a', 'H']],
    rule: `Giày 8 bộ, trộn lại mỗi ván. A tính 1, 10-J-Q-K tính 0, lấy hàng đơn vị. Rút lá thứ ba theo luật chuẩn. Hòa thì cửa Con, Cái được hoàn chip. ${bnLuatPhu()}<br>Trả về trung bình: Con 98,76% · Cái 98,94% · Hòa 85,64% · Con đôi 89,64% · Cái đôi 89,64% · Đôi hoàn hảo 86,97% · Một bên đôi 86,29% · Tài 95,65% · Xỉu 94,72%. Tiền thắng cửa Cái làm tròn xuống: đặt 10 ăn 9 (còn 96,65%), đặt bội số của 20 thì đủ.`,
  }, view, view.shown ? `<b class="bn-ten">${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[res.win]}</b>${msg}` : msg);
  bnBind('baccarat', view, PLAY.baccarat, r => { const n = bnBacNhip(r), co = i => [...n.p[i], ...n.b[i]].filter(Boolean); const q = bnToc(); return { ms: n.ms * q, chia: co(0).map(x => x * q), lat: co(1).map(x => x * q) }; }, 'bnmo', r => `Con ${r.ps}, Cái ${r.bs}: ${{ p: 'Con thắng', b: 'Cái thắng', t: 'Hòa' }[r.win]}`);
};

// ===== Rong Ho: hai nhan vat ve net cho o sanh; trong tro dung hinh chim in tren o cuoc
const bnEyes = (y, dx) => `<g>${eye(-dx, y, 8.5)}${eye(dx, y, 8.5, -1)}<path d="M${-dx - 10} ${y - 16}l18 7M${dx + 10} ${y - 16}l-18 7" ${OL} fill="none" stroke-width="4.5"/></g>`;
const bnMouth = y => `<g><path d="M-12 ${y}q12 9 24 0" ${OL} fill="none"/><path d="M-9 ${y + 3}l3 7 4-5ZM9 ${y + 3}l-3 7-4-5Z" fill="#fff" stroke="#3d0b2e" stroke-width="1.5"/></g>`;
const bnDragon = () => `${mir(`<path d="M-16-28Q-40-34-38-56-28-50-25-44-24-56-13-58-17-44-6-30Z" fill="url(#gGold)" ${OL}/><path class="wing" d="M-32-14Q-56-30-56-6L-46-6-58 8-44 8-52 26Q-34 26-30 12Z" ${rg('#8af0ff', '#0b63c9')} ${OL}/>`)}
  <path d="M0-36C26-36 38-20 36-4 46 10 40 32 22 38Q0 48-22 38C-40 32-46 10-36-4-38-20-26-36 0-36Z" ${rg('#5ff0d0', '#067a8a')} ${OL}/>
  <path d="M-10-36Q-8-50 0-46 8-50 10-36 4-28 0-33-4-28-10-36Z" ${rg('#ffe27a', '#ff7a1f')} ${OL}/><ellipse cy="20" rx="24" ry="17" fill="#d8fff2" ${OL}/>
  <path d="M-8 11q-3-2-4 1M8 11q3-2 4 1" ${OL} fill="none"/>${mir('<path class="wave" d="M-18 17Q-48 8-52 34-50 42-44 36" stroke="#ffc62e" stroke-width="4.5" fill="none" stroke-linecap="round"/>')}${bnEyes(-9, 15)}${bnMouth(23)}${blush(-28, 8)}${blush(28, 8)}`;
const bnTiger = () => `${mir(`<circle cx="-29" cy="-27" r="14" ${rg('#ffc25a', '#e8641a')} ${OL}/><circle cx="-29" cy="-27" r="6.5" fill="#ffd0c0"/>`)}
  <path d="M0-36C26-36 40-20 39 0L48 8 38 14 45 24 31 26Q18 40 0 40T-31 26L-45 24-38 14-48 8-39 0C-40-20-26-36 0-36Z" ${rg('#ffd060', '#f0721a')} ${OL}/>
  <g fill="#3d0b2e"><path d="M-10-35h20l-4 5h-12ZM-8-27h16l-3 4h-10ZM-2-32h4v12h-4Z"/>${mir('<path d="M-38-6l15 4-14 3ZM-36 10l14-1-12 7ZM-27-28l12 9-14-3Z"/>')}</g>
  <path d="M0 6C14 2 28 12 24 24 18 38 8 32 0 30-8 32-18 38-24 24-28 12-14 2 0 6Z" fill="#fff6e8" ${OL}/><path d="M-7 10h14l-7 8Z" fill="#c0274a" ${OL}/><path d="M0 18v5" ${OL}/>
  ${mir('<path class="wave" d="M-20 18-48 16M-20 23l-26 8" stroke="#3d0b2e" stroke-width="2.2" fill="none" stroke-linecap="round"/>')}${bnEyes(-9, 16)}${bnMouth(24)}${blush(-29, 8)}${blush(29, 8)}`;
const bnBeast = (draw, x, y, k = 1) => `<g transform="translate(${x} ${y}) scale(${k})"><g class="mas">${draw()}</g></g>`;
// ===== Rong Ho: hai dau thu cu dong (dai 8 khung cua assets/generated/nguon/longho_dong.py: ham khep -> gam, mom nhan, bom bay).
// Canvas: tho, phong to thu nho, dinh ky gam nhe nanh; mat phat sang thuan. Dung chung cho ban, man chao va bang quang cao.
const LH_DIEM = {"rong":{"mat":[[[0.497,0.504,0.03]],[[0.497,0.503,0.03]],[[0.496,0.503,0.03]],[[0.496,0.502,0.03]],[[0.495,0.502,0.03]],[[0.495,0.501,0.03]],[[0.494,0.5,0.03]],[[0.494,0.5,0.03]]],"mom":[[0.709,0.667],[0.71,0.671],[0.712,0.676],[0.713,0.68],[0.715,0.684],[0.717,0.688],[0.72,0.692],[0.722,0.696]]},"ho":{"mat":[[[0.377,0.391,0.04],[0.621,0.391,0.04]],[[0.377,0.394,0.04],[0.621,0.394,0.04]],[[0.377,0.398,0.04],[0.621,0.398,0.04]],[[0.377,0.401,0.04],[0.621,0.401,0.04]],[[0.377,0.405,0.04],[0.621,0.405,0.04]],[[0.377,0.408,0.04],[0.621,0.408,0.04]],[[0.377,0.412,0.04],[0.621,0.412,0.04]],[[0.377,0.415,0.04],[0.621,0.415,0.04]]],"mom":[[0.499,0.673],[0.499,0.685],[0.499,0.696],[0.499,0.708],[0.499,0.719],[0.499,0.73],[0.499,0.741],[0.499,0.752]]}}; // toa do mat, mom tung khung theo ti le khung hinh (longho_dong.py xuat)
const LH_COT = 4, LH_SO = 8, LH_ANH = {};
const lhAnh = ten => LH_ANH[ten] || (LH_ANH[ten] = Object.assign(new Image(), { src: `assets/generated/longho/lop/${ten}dong.webp` }));
const lhEm = p => { p = Math.min(1, Math.max(0, p)); return p * p * (3 - 2 * p); };
// Muc gam 0..1 tai giay v ke tu luc bat dau gam, keo dai dai giay
const lhMuc = (v, dai = 1.5) => v < 0 || v > dai ? 0 : lhEm(v / .28) * (1 - lhEm((v - dai + .45) / .45));
// Ve mot con o (x, y) tam, canh h. gam 0..1: ha ham, lao toi, rung; sang: do sang them cua mat
function lhVeThu(c, anh, ten, t, x, y, h, gam, sang = 0) {
  if (!anh?.naturalWidth) return false;
  const tre = ten === 'ho' ? 1.7 : 0, tho = Math.sin(t * 2.3 + tre);
  const f = Math.min(LH_SO - 1, Math.max(0, (.9 + .9 * tho) * (1 - gam) + gam * (LH_SO - 1.5 + .5 * Math.sin(t * 34))));
  const k = 1 + .035 * tho + .17 * gam, rung = gam * gam * h * .007, huong = ten === 'rong' ? 1 : 0; // ho nhin thang: khong lao ngang, hoi phun xuong
  const cx = x + huong * gam * h * .025 + Math.sin(t * 77 + tre) * rung, cy = y + Math.sin(t * 1.15 + tre) * h * .014 + Math.cos(t * 63) * rung;
  const s = h * k, a = Math.floor(f), pha = f - a, o = anh.naturalWidth / LH_COT, x0 = cx - s / 2, y0 = cy - s / 2;
  const nen = c.globalAlpha, khung = i => c.drawImage(anh, i % LH_COT * o, Math.floor(i / LH_COT) * o, o, o, x0, y0, s, s);
  c.save(); c.translate(cx, cy); c.rotate(huong * (.018 * Math.sin(t * .9 + tre) - .045 * gam)); c.translate(-cx, -cy);
  khung(a); if (pha > .04) { c.globalAlpha = nen * pha; khung(a + 1); c.globalAlpha = nen; }
  const d = LH_DIEM[ten], i = Math.round(f);
  if (d) {
    c.globalCompositeOperation = 'lighter';
    const nhip = Math.min(1, .5 + .2 * Math.sin(t * 3.1 + tre) + .5 * gam + sang), mau = ten === 'rong' ? '255,110,20' : '40,160,255';
    for (const [ex, ey, er] of d.mat[i]) {
      const px = x0 + ex * s, py = y0 + ey * s, r = er * s * (1.5 + 1.1 * nhip);
      const g = c.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(255,250,225,${.85 * nhip})`); g.addColorStop(.22, `rgba(${mau},${.7 * nhip})`); g.addColorStop(1, `rgba(${mau},0)`);
      c.fillStyle = g; c.fillRect(px - r, py - r, 2 * r, 2 * r);
    }
    if (gam > .25) { // hoi gam phun ra tu mom
      const [mx, my] = d.mom[i], px = x0 + mx * s, py = y0 + my * s;
      for (let j = 0; j < 7; j++) {
        const p = (t * 1.9 + j / 7) % 1, r = s * (.02 + .09 * p), qx = px + huong * s * .3 * p, qy = py + s * (.06 * p + .1 * p * Math.sin(j * 2.4)) + (huong ? 0 : s * .12 * p), ngang = huong ? 0 : s * .18 * p * Math.sin(j * 2.4);
        const g = c.createRadialGradient(qx + ngang, qy, 0, qx + ngang, qy, r); g.addColorStop(0, `rgba(${ten === 'rong' ? '255,160,60' : '190,225,255'},${.22 * gam * (1 - p)})`); g.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = g; c.fillRect(qx + ngang - r, qy - r, 2 * r, 2 * r);
      }
    }
  }
  c.restore();
  return true;
}
let lhTrong = false, lhKhung = 0, lhMo = null;
// Mot vong ve cho moi canvas [data-thu] dang co trong ban; het canvas thi dung
function lhVong(ms) {
  lhKhung = 0;
  const ds = document.querySelectorAll('canvas[data-thu]');
  if (!lhTrong || !ds.length) return;
  if (window.DH?.nghiKhung?.('longho', ms)) { lhKhung = requestAnimationFrame(lhVong); return; }
  const t = ms / 1000, tinh = still();
  ds.forEach(cv => {
    const ten = cv.dataset.thu, kieu = cv.dataset.kieu, mo = kieu === 'mo', anh = lhAnh(ten);
    const W = cv.clientWidth, H = cv.clientHeight;
    if (!W || !H) return;
    const bat = !mo && $('body').classList.contains('busy');
    const dpr0 = Math.min(2, window.devicePixelRatio || 1), dpr = window.DH?.dprTro?.(dpr0) ?? dpr0, w0 = Math.round(W * dpr), h0 = Math.round(H * dpr);
    if (cv.width !== w0 || cv.height !== h0) { cv.width = w0; cv.height = h0; cv.dataset.ve = ''; }
    else if (tinh && cv.dataset.ve === '' + bat) return;
    const c = cv.getContext('2d');
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); c.globalCompositeOperation = 'source-over';
    // cho: nam yen (tho); thang: gam hai nhip roi ve nhu cu; thua: nam im, toi di
    let gam = 0;
    if (kieu === 'gam' && !bat) { cv.dataset.luc ||= t; const v = t - +cv.dataset.luc; if (v < 3.4) gam = lhMuc(v % 1.7, 1.6); }
    if (mo) gam = lhMuc(t - +cv.dataset.luc - (ten === 'ho' ? .55 : .2), 1.9);
    if (tinh) gam = kieu === 'gam' ? .55 : 0;
    c.filter = kieu === 'thua' && !bat ? 'brightness(.45) saturate(.6)' : 'none';
    const vao = mo && !tinh ? lhEm((t - +cv.dataset.luc) / .6) : 1, h = Math.min(W * .93, H * .86) * (.45 + .55 * vao);
    c.globalAlpha = vao;
    if (lhVeThu(c, anh, ten, tinh ? 0 : t, W / 2, H / 2, h, gam, kieu === 'gam' ? .4 : 0)) cv.dataset.ve = '' + bat;
  });
  lhKhung = requestAnimationFrame(lhVong);
}
function lhTatMo() { lhMo?.remove?.(); lhMo = null; }
// Goi sau moi lan ve ban: chay vong ve; vao ban lan dau thi co man chao hai con gam (cham de bo qua)
function lhSan(vao) {
  lhTrong = true;
  onLeave = () => { lhTrong = false; cancelAnimationFrame(lhKhung); lhKhung = 0; lhTatMo(); };
  if (vao && !still() && document.createElement) {
    const e = document.createElement('button');
    if (e?.setAttribute) {
      e.type = 'button'; e.className = 'lh-mo'; e.setAttribute('aria-label', 'Bỏ qua màn chào');
      const luc = performance.now() / 1000;
      e.innerHTML = `<canvas data-thu="rong" data-kieu="mo" data-luc="${luc}"></canvas><canvas data-thu="ho" data-kieu="mo" data-luc="${luc}"></canvas><b>Rồng <i>Hổ</i></b>`;
      e.onclick = lhTatMo; lhTatMo(); lhMo = e; $('dlg').appendChild?.(e);
      setTimeout(() => lhMo === e && lhTatMo(), 2700);
    }
  }
  if (!lhKhung) lhKhung = requestAnimationFrame(lhVong) || 0;
}
// Bang quang cao va o trang chu: thay canh cu (hai dau lao vao nhau) bang canh phong to, thu nho va gam (nap sau g/sanhsong.js)
function lhBang(s) {
  const c = s.c, rong = s.rong, u = rong ? Math.min(s.H * 1.5, s.W * .34) : Math.min(s.W * .66, s.H * .66);
  ssNen(s, 'lh', n => { // nen do lua ben rong, xanh bang ben ho
    n.fillStyle = '#0c0610'; n.fillRect(0, 0, s.W, s.H);
    for (const [x, y, mau] of [[rong ? .55 : .2, rong ? .5 : .2, '#8a2408'], [rong ? .9 : .82, rong ? .5 : .66, '#0b4a8a']]) {
      const g = n.createRadialGradient(s.W * x, s.H * y, 0, s.W * x, s.H * y, Math.max(s.W, s.H) * .5); g.addColorStop(0, mau); g.addColorStop(1, mau + '00'); n.fillStyle = g; n.fillRect(0, 0, s.W, s.H);
    }
  });
  const ve = [['rong', rong ? s.W - u * 1.3 : s.W * .33, rong ? s.H * .52 : s.H * .32, 0], ['ho', rong ? s.W - u * .47 : s.W * .67, rong ? s.H * .54 : s.H * .57, 2.2]];
  for (const [ten, x, y, tre] of ve) {
    const gam = lhMuc((s.t + tre) % 4.4, 1.7), anh = ssImg(`longho/${ten}dong`);
    ssSang(c, x, y, u * (.62 + .12 * gam), ten === 'rong' ? '#ff8a18' : '#2aa8ff', .34 + .24 * gam);
    if (!anh) continue;
    c.save(); c.translate(x, 0); c.scale(-1, 1); lhVeThu(c, anh, ten, s.t, 0, y, u, gam); c.restore(); // quay lung vao nhau, khong dau dau
  }
}
if (typeof document !== 'undefined') document.addEventListener('DOMContentLoaded', () => { if (typeof SS_CANHS !== 'undefined') SS_CANHS.longho = lhBang; });

PLAY.longho = (view = {}) => {
  const { res, shown, msg = 'Chọn chip rồi chạm vào cửa để đặt' } = view;
  const half = shown && res.win === 'h' && (shown.d || shown.t);
  const q = bnToc(), side = (k, i, name) => [k, name, 'ăn 1:1', res ? [[res[k], BN_LH.chia[i] * q, BN_LH.lat[i] * q]] : [], res ? face(res[k][0]) : '', i ? 'ho' : 'rong'];
  const vao = !lhTrong;
  bnCasino('longho', 'Rồng Hổ', {
    mau: 'xanh',
    sides: [side('d', 0, 'Rồng'), side('t', 1, 'Hổ')], tie: ['h', 'Hòa', 'ăn 12:1'],
    look: [['d', 'Rồng', '#cf1f2e', 'R'], ['t', 'Hổ', '#1762c4', 'H'], ['h', 'Hòa', '#12904a', '=']],
    rule: 'Mỗi bên một lá từ giày 8 bộ, trộn lại mỗi ván. A nhỏ nhất, K lớn nhất, không tính chất. Hòa thì cửa Rồng, Hổ được hoàn một nửa (làm tròn xuống).<br>Trả về trung bình: Rồng, Hổ 96,27% · Hòa 97,11%.',
  }, view, half ? `${msg}<small>Hòa: cửa Rồng, Hổ được hoàn một nửa</small>` : msg);
  lhSan(vao);
  bnBind('longho', view, PLAY.longho, () => { const q = bnToc(); return { ms: BN_LH.ms * q, chia: BN_LH.chia.map(x => x * q), lat: BN_LH.lat.map(x => x * q) }; }, 'bnmo', r => `Rồng ${face(r.d[0])}, Hổ ${face(r.t[0])}: ${{ d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' }[r.win]}`);
};

// ===== Canh rieng khi trung cua hiem: Hoa, dung mot so, bon dong cung mau, bo ba. Xoc Dia va Sicbo dung chung (g/xocdia.js, g/sicbo.js).
// Chi de nhin: chay sau khi ket qua da mo, truoc man chuc mung, cham de bo qua. Khong co gi trong trang truoc luc do.
const BN_HIEM_MS = 1700;
// Cua hiem nguoi choi vua trung, null neu ca van khong co lai, khong dat cua do hay ket qua khong hiem
function bnHiemCua(id, kq, cuoc, net) {
  if (!(net > 0)) return null;
  const tong = Array.isArray(kq) ? kq.reduce((a, b) => a + b, 0) : 0;
  const cua = { baccarat: () => kq.win === 't' && ['t'], longho: () => kq.win === 'h' && ['h'], roulette: () => ['n' + kq], xocdia: () => tong === 4 ? ['do4'] : tong === 0 && ['trang4'], sicbo: () => kq[0] === kq[1] && kq[1] === kq[2] && ['b' + kq[0], 'any'] }[id]?.();
  return (cua || []).find(k => cuoc?.[k] > 0) ?? null;
}
let bnHiemCho = null, bnHiemDang = null, bnHiemGan = false;
// Goi ngay truoc reveal(): nho canh cho toi luc chuc mung cua dung van nay
function bnHiemDat(id, kq, cuoc, net, bet) {
  bnHiemCho = !hdTat() && bnHiemCua(id, kq, cuoc, net) ? { id, kq, net, bet } : null;
  if (!bnHiemCho || bnHiemGan) return;
  bnHiemGan = true; // boc luc dung lan dau nen nam ngoai cung: tieng thang cung doi het canh
  const mung = window.celebrate, dung = window.stopReveal;
  window.stopReveal = () => { bnHiemDang?.huy(); dung(); };
  window.celebrate = (...a) => {
    const c = bnHiemCho; bnHiemCho = null;
    if (!c || c.net !== a[0] || c.bet !== a[1] || hdTat() || !$('dlg').open || !$('dlg').classList.contains('g-' + c.id)) return mung(...a);
    bnHiemDien(c, () => mung(...a));
  };
}
// Viec phai doi het canh (chip bay ve vi)
const bnHiemSau = fn => { if (bnHiemDang) bnHiemDang.sau.push(fn); else fn?.(); };
function bnHiemDien(c, xong) {
  const dlg = $('dlg'), body = $('body'), luc = performance.now();
  // So du khong bi che: canh nam duoi so du; so du o cot trai (Banh Xe, dien thoai xoay ngang) thi canh nam ben phai no
  const o = hdO('.bn-tren') || hdO('#body>h2+p'), duoi = Math.max(0, o ? o.y + o.height + 6 : 0), ben = duoi > innerHeight * .4 && o.x + o.width < innerWidth * .4;
  const x = ben ? o.x + o.width + 6 : 0, y = ben ? 0 : Math.min(innerHeight * .4, duoi);
  const e = hdThem('bn-hiem' + (ben ? ' bnh-ben' : ''), `<svg viewBox="0 0 400 300">${BN_HIEM_KHUNG}${BN_HIEM[c.id](c.kq)}</svg>`, { x, y, width: innerWidth - x, height: innerHeight - y });
  // Tro dem so du luc chuc mung (games.js) thi giu so cu toi luc do, khoi nhay len roi tut xuong
  const vi = TRO_DIEN.test(dlg.className) && document.querySelector(HD_VI);
  if (vi) { vi.textContent = fmt(w.chip - c.net - c.bet); vi.classList.add('giu'); }
  body.inert = true; window.sfx?.('gem', 6);
  const no = setTimeout(() => { const r = hdO(e.querySelector('.bnh-tam')); if (r) hdNo(r, { n: 12, luc: 90, to: 6, vong: false }); }, 520);
  const ket = () => { if (bnHiemDang !== m) return; m.huy(); vi && vi.classList.remove('giu'); xong(); m.sau.forEach(f => f?.()); };
  const cham = ev => { if (ev.target.id !== 'close' && performance.now() - luc > 250) ket(); }; // 250 ms dau la chinh cu cham vua mo ket qua
  const hen = setTimeout(ket, BN_HIEM_MS), m = bnHiemDang = { sau: [], huy() { clearTimeout(hen); clearTimeout(no); dlg.removeEventListener('click', cham); e.remove(); body.inert = false; bnHiemDang = null; } };
  dlg.addEventListener('click', cham);
}
const BN_HIEM_KHUNG = `<defs><linearGradient id="bnhV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".42" stop-color="#f0cd80"/><stop offset=".56" stop-color="#a8762c"/><stop offset="1" stop-color="#ffe9b4"/></linearGradient>
  <radialGradient id="bnhQ"><stop offset="0" stop-color="#ffe3a0" stop-opacity=".55"/><stop offset=".5" stop-color="#d99a3c" stop-opacity=".18"/><stop offset="1" stop-color="#d99a3c" stop-opacity="0"/></radialGradient>
  <radialGradient id="bnhB" cx=".38" cy=".25" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>
  <circle class="bnh-quang" cx="200" cy="118" r="190" fill="url(#bnhQ)"/>`;
// Ten canh: chu co chan, hai vach manh keo ra hai ben
const bnHiemTen = t => `<g class="bnh-ten"><text x="200" y="274" text-anchor="middle" fill="url(#bnhV)">${t}</text></g><path class="bnh-vach" d="M70 292H190M210 292H330M200 287l5 5-5 5-5-5Z" stroke="url(#bnhV)" stroke-width="1.2" fill="#f0cd80"/>`;
// Huy hieu tron men mau, vien vang
const bnHiemHuy = (x, y, r, mau, chu, co) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bnhV)"/><circle cx="${x}" cy="${y}" r="${r * .92}" fill="#1a0d08"/><circle cx="${x}" cy="${y}" r="${r * .87}" fill="${mau}"/><circle cx="${x}" cy="${y}" r="${r * .87}" fill="url(#bnhB)"/><circle cx="${x}" cy="${y}" r="${r * .76}" fill="none" stroke="#ffe9b4" stroke-opacity=".5"/><text x="${x}" y="${y + co * .34}" font-size="${co}" text-anchor="middle" fill="#fff8e6">${chu}</text>`;
const BN_HIEM = {
  // Hai diem so khep vao giua, duong vang noi lien
  baccarat: r => `<path class="bnh-noi" d="M130 118H270" stroke="url(#bnhV)" stroke-width="3"/><path class="bnh-noi" d="M150 111H250M150 125H250" stroke="#f0cd80" stroke-opacity=".5"/><g class="bnh-trai">${bnHiemHuy(104, 118, 52, '#1762c4', r.ps, 62)}</g><g class="bnh-phai">${bnHiemHuy(296, 118, 52, '#b81a28', r.bs, 62)}</g><path class="bnh-tam" d="M200 98l12 20-12 20-12-20Z" fill="url(#bnhV)"/>${bnHiemTen('Hòa')}`,
  // Rong va ho hien lon dan roi gam tai cho o hai ben, hai la cung bac dung yen o giua
  longho: r => `<path class="bnh-tia" d="${Array.from({ length: 24 }, (_, i) => { const a = i * 15, d = i % 2 ? 96 : 128; return `M${bnArc(38, a - .9)}L${bnArc(d, a)}L${bnArc(38, a + .9)}Z`; }).join('')}" fill="#ffe3a0"/><image class="bnh-trai" href="assets/generated/longho/lop/daurong.webp" x="-8" y="26" width="184" height="184"/><image class="bnh-phai" href="assets/generated/longho/lop/dauho.webp" x="224" y="26" width="184" height="184"/>
    <g class="bnh-la">${[r.d, r.t].map((c, i) => `<g transform="translate(${i ? 202 : 144} 80) scale(.86)"><rect x="-2" y="-2" width="67" height="92" rx="7" fill="url(#bnhV)"/>${bnLa(c).replace('<svg ', '<svg width="63" height="88" ')}</g>`).join('')}</g><rect class="bnh-tam" x="185" y="103" width="30" height="30" fill="none"/>${bnHiemTen('Hòa')}`,
  // Vanh so quay ve, ranh trung dung tren dinh, so khac noi o giua
  roulette: n => `<g transform="translate(200 118)"><g class="bnh-vanh"><g transform="rotate(${-BN_WHEEL.indexOf(n) * BN_STEP})">${BN_WHEEL.map((x, i) => bnPocket(x, i, 82, 106) + `<text transform="rotate(${i * BN_STEP})" y="-90" font-size="10" text-anchor="middle" fill="#fff">${x}</text>`).join('')}</g></g>
    <circle r="107" fill="none" stroke="url(#bnhV)" stroke-width="3"/><circle r="80" fill="#1a0d08" stroke="url(#bnhV)" stroke-width="2.5"/><path class="bnh-ranh" d="M${bnArc(108, -BN_STEP / 2)}A108 108 0 0 1 ${bnArc(108, BN_STEP / 2)}L${bnArc(80, BN_STEP / 2)}A80 80 0 0 0 ${bnArc(80, -BN_STEP / 2)}Z" fill="none" stroke="#fff3c8" stroke-width="3"/><circle class="bnh-lua" r="112" pathLength="1" fill="none" stroke="#ffe3a0" stroke-width="2.5" transform="rotate(-90)"/><g class="bnh-so">${bnHiemHuy(0, 0, 66, bnHex(n), n, 74)}</g><circle class="bnh-tam" cy="-73" r="5.5" fill="#fff" stroke="#b9ad98"/></g>${bnHiemTen(`Số ${n}`)}`,
  // Bon dong roi dia, xep vong quanh vanh sang
  xocdia: r => `<circle cx="200" cy="118" r="108" fill="#16070a" stroke="url(#bnhV)" stroke-width="3"/><circle class="bnh-men ${r[0] ? 'do' : ''}" cx="200" cy="118" r="101"/><circle class="bnh-lua" cx="200" cy="118" r="94" pathLength="1" fill="none" stroke="#ffe3a0" stroke-width="1.6" transform="rotate(-90 200 118)"/>${[[0, -1], [1, 0], [0, 1], [-1, 0]].map(([x, y], i) => `<g style="--x:${-x * 50}px;--y:${-y * 50}px;--i:${i}" class="bnh-xu"><image href="assets/generated/xocdia/lop/quan${r[0] ? 'do' : 'trang'}.webp" x="${166 + x * 50}" y="${84 + y * 50}" width="68" height="68"/></g>`).join('')}<path class="bnh-tam" d="M200 108l6 10-6 10-6-10Z" fill="url(#bnhV)"/>${bnHiemTen(r[0] ? '4 đỏ' : '4 trắng')}`,
  // Ba vien nga xep hang, kinh nut sang phia sau
  sicbo: d => `<g class="bnh-nut" fill="none" stroke="#fff3d6" stroke-width="1.4">${[[-168, -46, -96, -58, -40, -20], [-150, 66, -88, 38, -34, 14], [172, -58, 104, -34, 44, -22], [160, 62, 92, 50, 38, 16], [-36, -112, -22, -66, -8, -28], [48, -108, 24, -70, 10, -26], [-58, 104, -20, 62, -6, 26], [40, 108, 30, 66, 8, 26]].map(p => `<path pathLength="1" d="M200 118L${200 + p[4]} ${118 + p[5]} ${200 + p[2]} ${118 + p[3]} ${200 + p[0]} ${118 + p[1]}"/>`).join('')}</g>${d.map((n, i) => `<g class="bnh-vien" style="--i:${i}"><g transform="translate(${62 + i * 96} 76)"><rect x="-1" y="3" width="86" height="86" rx="17" fill="#000" opacity=".5"/><rect width="84" height="84" rx="16" fill="url(#bnhV)"/><rect x="2" y="2" width="80" height="80" rx="14.5" fill="#f7efdd"/><rect x="7" y="7" width="70" height="70" rx="22" fill="#fffaf0"/>${PIPS[n].map(([a, b]) => `<circle cx="${42 + a * 21}" cy="${42 + b * 21}" r="${n === 1 ? 13 : 7.6}" fill="${n === 1 || n === 4 ? '#b3121f' : '#1d1620'}"/>`).join('')}</g></g>`).join('')}<rect class="bnh-khung" x="46" y="60" width="308" height="116" rx="20" pathLength="1" fill="none" stroke="url(#bnhV)" stroke-width="2"/><rect class="bnh-tam" x="185" y="103" width="30" height="30" fill="none"/>${bnHiemTen(`Bộ ba ${d[0]}`)}`,
};

// ===== O game o sanh
Object.assign(ART, {
  roulette: () => halo(80, 62, 78) + mascot('vit', 80, 36, .78) + `<g transform="translate(80 92) scale(1 .62)"><circle r="68" cy="10" fill="#6a2a00"/><circle r="68" fill="url(#gGold)"/><circle r="62" fill="#5a240e"/><g transform="scale(.69)">${BN_WHEEL.map((n, i) => bnPocket(n, i, 50, 86)).join('')}<circle r="50" fill="url(#gVio)" stroke="url(#gGold)" stroke-width="6"/></g></g>` +
    puff('<path d="M76 92V68h8v24Z" fill="#ffc62e"/><circle cx="80" cy="66" r="9" fill="#ffd95e"/>') + '<circle cx="117" cy="86" r="8" fill="#fff" stroke="#8a86a8" stroke-width="2"/>' + coin(16, 110, 12) + coin(144, 108, 12, 18) + spark(22, 30, 9) + spark(138, 28, 10),
  baccarat: () => halo() + mascot('tho', 42, 52, .78) + mascot('cao', 118, 52, .78) + pcard('9', '♦', 62, 94, -12, .85) + pcard('8', '♠', 100, 94, 12, .85) + coin(22, 108, 12) + coin(138, 108, 12, 15) + coin(80, 118, 11) + spark(80, 22, 10),
  longho: () => halo(80, 62, 80) + '<path d="M90 4 68 56h16L66 116l38-68H86L104 4Z" fill="url(#gGold)" stroke="#fff6b8" stroke-width="2"/>' + bnBeast(bnDragon, 42, 70, .76) + bnBeast(bnTiger, 118, 70, .76) + coin(22, 114, 10) + coin(138, 114, 10, 14) + spark(80, 112, 8),
});
