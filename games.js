// Bon tro choi bang chip. Chip bi tru khi dat, tra lai khi co ket qua.
let stake = 10;
const STAKES = [10, 50, 100, 500];
const chipsRow = () => `<div class="chips">${STAKES.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${s}</button>`).join('')}</div>`;
const balance = () => `<p>Chip: <b>${fmt(w.chip)}</b></p>`;
const need = 'Không đủ chip. <button class="go alt" data-open="shop">Đổi chip</button>';
function pay(n) { if (w.chip < n) return false; w.chip -= n; save(); return true; }
// bet: tong da dat, back: tong tra lai
const chime = win => win ? beep(520, 660, 880) : beep(300, 220);
function settle(id, bet, back) {
  w.chip += back; if (bet >= 10) w.played++;
  if (bet >= 10) activePromos().forEach(p => { if (p.type === 'mission' && (!p.game || p.game === id)) w.prog[p.id] = (w.prog[p.id] || 0) + 1; });
  w.log = [[id, back - bet], ...w.log].slice(0, 20);
  save();
}
const outcome = net => net > 0 ? `Thắng ${fmt(net)} chip` : net < 0 ? `Thua ${fmt(-net)} chip` : 'Hòa, hoàn chip';
const onStake = redraw => document.querySelectorAll('[data-stake]').forEach(b => b.onclick = () => { stake = +b.dataset.stake; redraw(); });

PLAY.taixiu = (dice = [1, 2, 3], msg = 'Chọn Tài hoặc Xỉu') => {
  $('body').innerHTML = `<h2>Tài Xỉu</h2>${balance()}<div class="table">${dice.map(n => dieCube(n)).join('')}</div><p class="msg">${msg}</p>${chipsRow()}
    <div class="acts"><button class="go" id="tai">Tài 11-17</button><button class="go alt" id="xiu">Xỉu 4-10</button></div><p class="rule">Thắng ăn 1:1. Ba viên giống nhau thì cả hai cửa đều thua.</p>`;
  onStake(() => PLAY.taixiu(dice, msg));
  const roll = tai => {
    if (!pay(stake)) return PLAY.taixiu(dice, need);
    const d = [1, 2, 3].map(() => rnd(6) + 1), sum = d[0] + d[1] + d[2];
    const triple = d[0] === d[1] && d[1] === d[2], win = !triple && (sum >= 11) === tai;
    settle('taixiu', stake, win ? stake * 2 : 0);
    PLAY.taixiu(d, `${sum} điểm, ${triple ? 'bộ ba' : sum >= 11 ? 'Tài' : 'Xỉu'}. ${outcome(win ? stake : -stake)}`);
    reveal(1300, 'roll', win ? stake : -stake, stake);
  };
  $('tai').onclick = () => roll(true); $('xiu').onclick = () => roll(false);
};

let bets = {};
PLAY.baucua = (res = ['bau', 'cua', 'ca'], msg = 'Chạm vào con vật để đặt', out = []) => {
  const total = Object.values(bets).reduce((a, b) => a + b, 0);
  $('body').innerHTML = `<h2>Bầu Cua</h2>${balance()}<div class="table">${res.map(bcCube).join('')}</div><p class="msg">${msg}</p>
    <div class="bc">${Object.keys(BC).map(k => `<button data-bc="${k}" class="${bets[k] ? 'on' : ''} ${out.includes(k) ? 'hit' : ''}">${bcIcon(k)}${BC[k][0]}<small>${bets[k] ? fmt(bets[k]) : ''}</small></button>`).join('')}</div>${chipsRow()}
    <div class="acts"><button class="go" id="shake" ${total ? '' : 'disabled'}>Lắc (${fmt(total)})</button><button class="go alt" id="clear" ${total ? '' : 'disabled'}>Xóa đặt</button></div><p class="rule">Ra 1, 2, 3 con thì ăn 1, 2, 3 lần tiền đặt.</p>`;
  onStake(() => PLAY.baucua(res, msg));
  document.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => {
    if (total + stake > w.chip) return PLAY.baucua(res, need);
    bets[b.dataset.bc] = (bets[b.dataset.bc] || 0) + stake; PLAY.baucua(res, 'Đặt thêm hoặc bấm Lắc');
  });
  $('clear').onclick = () => { bets = {}; PLAY.baucua(res); };
  $('shake').onclick = () => {
    if (!pay(total)) return PLAY.baucua(res, need);
    const keys = Object.keys(BC), r = [1, 2, 3].map(() => keys[rnd(6)]);
    const back = Object.entries(bets).reduce((s, [k, v]) => { const n = r.filter(x => x === k).length; return s + (n ? v * (n + 1) : 0); }, 0);
    bets = {}; settle('baucua', total, back);
    PLAY.baucua(r, `${r.map(k => BC[k][0]).join(', ')}. ${outcome(back - total)}`, r);
    reveal(1300, 'roll', back - total, total);
  };
};

// La bai: [bac 2..14, chat 0..3]
const face = r => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[r] || r);
// La bai dung hinh 3D (g/phu.js bat PHU3D); khong co thi ve tay
const la3d = c => `<svg class="pc" viewBox="0 0 48 68" role="img" aria-label="${c ? face(c[0]) + '♠♣♦♥'[c[1]] : 'Bài úp'}"><image href="assets/generated/trong/lop/${c ? 'lamat' : 'lalung'}.webp" x="-10" y="0" width="68" height="68"/>${c ? `<text x="6" y="21" font-size="${c[0] === 10 ? 16 : 19}" font-weight="800" fill="${c[1] % 3 ? '#e3173e' : '#1b1440'}">${face(c[0])}</text><image href="assets/generated/trong/lop/chat${'scdh'[c[1]]}.webp" x="7" y="25" width="34" height="34"/>` : ''}</svg>`;
const cardSvg = c => window.PHU3D ? la3d(c) : `<svg class="pc" viewBox="0 0 48 68" role="img" aria-label="${c ? face(c[0]) + '♠♣♦♥'[c[1]] : 'Bài úp'}">${c ? pcard(face(c[0]), '♠♣♦♥'[c[1]], 24, 34) : '<rect x="1" y="1" width="46" height="66" rx="7" fill="url(#gRuby)" stroke="#ffc62e" stroke-width="2"/><rect x="6" y="6" width="36" height="56" rx="4" fill="none" stroke="#ffe27a" stroke-dasharray="3 2"/><text x="24" y="43" font-size="26" font-weight="800" text-anchor="middle" fill="url(#gGold)">Ω</text>'}</svg>`;
function deck() {
  const d = [];
  for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]);
  for (let i = 51; i; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const score = h => {
  let t = h.reduce((s, [r]) => s + (r === 14 ? 11 : Math.min(r, 10)), 0), a = h.filter(c => c[0] === 14).length;
  while (t > 21 && a--) t -= 10;
  return t;
};
// Van dang do luu trong w.live nen dong cua so hay tai lai trang van choi tiep
PLAY.xidach = (msg = '') => {
  const g = w.live.xidach, on = g && !g.done;
  $('body').innerHTML = `<h2>Xì Dách</h2>${balance()}${g ? `<p>Nhà cái${on ? '' : `: ${score(g.b)}`}</p><div class="table">${g.b.map((c, i) => cardSvg(on && i ? null : c)).join('')}</div><p>Bạn: ${score(g.me)}</p><div class="table">${g.me.map(cardSvg).join('')}</div>` : ''}
    <p class="msg">${msg || (on ? `Đang đặt ${fmt(g.bet)}` : 'Chọn mức rồi chia bài')}</p>${on ? '<div class="acts"><button class="go" id="hit">Rút thêm</button><button class="go alt" id="stand">Dừng</button></div>' : chipsRow() + '<button class="go" id="deal">Chia bài</button>'}
    <p class="rule">Gần 21 hơn thì thắng, quá 21 là thua. Nhà cái rút tới 17. Hai lá đầu được 21 ăn 3:2.</p>`;
  onStake(() => PLAY.xidach(msg));
  const finish = () => {
    const nat = h => h.length === 2 && score(h) === 21, me = score(g2().me);
    const x = g2();
    if (me <= 21 && !nat(x.me)) while (score(x.b) < 17) x.b.push(x.d.pop());
    const b = score(x.b);
    const back = me > 21 ? 0 : nat(x.me) ? (nat(x.b) ? x.bet : x.bet * 2.5) : nat(x.b) ? 0 : b > 21 || me > b ? x.bet * 2 : me === b ? x.bet : 0;
    x.done = true; settle('xidach', x.bet, back); PLAY.xidach(outcome(back - x.bet)); reveal(700, 'deal', back - x.bet, x.bet);
  };
  const g2 = () => w.live.xidach;
  if (on) {
    $('hit').onclick = () => { g.me.push(g.d.pop()); save(); if (score(g.me) >= 21) return finish(); PLAY.xidach(); reveal(350, 'deal'); };
    $('stand').onclick = finish;
  } else $('deal').onclick = () => {
    if (!pay(stake)) return PLAY.xidach(need);
    const d = deck();
    w.live.xidach = { bet: stake, d, me: [d.pop(), d.pop()], b: [d.pop(), d.pop()] }; save();
    if (score(g2().me) === 21) return finish(); PLAY.xidach(); reveal(700, 'deal');
  };
};

const draw = () => [rnd(13) + 2, rnd(4)];
PLAY.caothap = (msg = '') => {
  const g = w.live.caothap, on = g && !g.done;
  // He so moi buoc = 0.96 / xac suat trung
  const mul = n => n ? Math.max(1.01, .96 * 13 / n) : 0, up = on ? 14 - g.c[0] : 0, down = on ? g.c[0] - 2 : 0;
  $('body').innerHTML = `<h2>Cao Thấp</h2>${balance()}<div class="table">${cardSvg(g ? g.c : null)}</div><p class="msg">${msg || (on ? `Đang giữ ${fmt(Math.floor(g.pot))} chip` : 'Chọn mức rồi lật lá đầu')}</p>
    ${on ? `<div class="acts"><button class="go" id="hi" ${up ? '' : 'disabled'}>Cao hơn x${mul(up).toFixed(2)}</button><button class="go alt" id="lo" ${down ? '' : 'disabled'}>Thấp hơn x${mul(down).toFixed(2)}</button><button class="go" id="take" ${g.n ? '' : 'disabled'}>Dừng, lấy ${fmt(Math.floor(g.pot))}</button></div>` : chipsRow() + '<button class="go" id="start">Lật bài</button>'}
    <p class="rule">Đoán lá sau cao hay thấp hơn. Bằng nhau tính là thua. A lớn nhất, 2 nhỏ nhất.</p>`;
  onStake(() => PLAY.caothap(msg));
  if (on) {
    const guess = (hi, m) => {
      const c = draw(), ok = hi ? c[0] > g.c[0] : c[0] < g.c[0];
      g.c = c;
      if (ok) { g.pot *= m; g.n++; save(); PLAY.caothap(`Đúng! Đang giữ ${fmt(Math.floor(g.pot))} chip`); reveal(450, 'deal'); }
      else { g.done = true; settle('caothap', g.bet, 0); PLAY.caothap(outcome(-g.bet)); reveal(450, 'deal', -g.bet, g.bet); }
    };
    $('hi').onclick = () => guess(true, mul(up)); $('lo').onclick = () => guess(false, mul(down));
    $('take').onclick = () => { const back = Math.floor(g.pot); g.done = true; settle('caothap', g.bet, back); PLAY.caothap(outcome(back - g.bet)); celebrate(back - g.bet, g.bet); };
  } else $('start').onclick = () => {
    if (!pay(stake)) return PLAY.caothap(need);
    w.live.caothap = { bet: stake, pot: stake, n: 0, c: draw() }; save(); PLAY.caothap(); reveal(450, 'deal');
  };
};
