// Nhom tro So: Sicbo (tien to sb) va Keno (tien to kn). He so ghi la tong nhan lai, da gom chip dat.

// ===== Sicbo =====
// Moi cua: nhom (tab), ten, nhan tren nut, mul(3 vien) tra ve he so (0 la thua)
const SB = {};
const sbAdd = (k, tab, name, label, m, win, sum = false) => SB[k] = { tab, name, label, m, mul: d => win(d, d[0] + d[1] + d[2]) ? m : 0 };
const sbCount = (d, n) => d.filter(x => x === n).length;
const sbTriple = d => d[0] === d[1] && d[1] === d[2];
const sbPips = (...n) => `<span class="sbdice">${n.map(x => dieFace(x)).join('')}</span>`;
const SB_TOTAL = { 4: 70, 5: 35, 6: 21, 7: 14, 8: 10, 9: 8.4, 10: 7.7, 11: 7.7, 12: 8.4, 13: 10, 14: 14, 15: 21, 16: 35, 17: 70 };
const SB_SINGLE = [0, 2, 3, 13];
sbAdd('tai', 'chinh', 'Tài', '<b>Tài</b><i>11-17</i>', 2, (d, s) => !sbTriple(d) && s >= 11);
sbAdd('xiu', 'chinh', 'Xỉu', '<b>Xỉu</b><i>4-10</i>', 2, (d, s) => !sbTriple(d) && s <= 10);
sbAdd('chan', 'chinh', 'Chẵn', '<b>Chẵn</b><i>tổng chẵn</i>', 2, (d, s) => !sbTriple(d) && s % 2 === 0);
sbAdd('le', 'chinh', 'Lẻ', '<b>Lẻ</b><i>tổng lẻ</i>', 2, (d, s) => !sbTriple(d) && s % 2 === 1);
Object.entries(SB_TOTAL).forEach(([n, m]) => sbAdd('t' + n, 'tong', `Tổng ${n}`, `<b>${n}</b>`, m, (d, s) => s === +n));
[1, 2, 3, 4, 5, 6].forEach(n => {
  SB['s' + n] = { tab: 'mat', name: `Mặt ${n}`, m: 2, label: sbPips(n), mul: d => SB_SINGLE[sbCount(d, n)] };
});
[1, 2, 3, 4, 5, 6].forEach(n => sbAdd('d' + n, 'doi', `Đôi ${n}`, sbPips(n, n), 13, d => sbCount(d, n) >= 2));
[1, 2, 3, 4, 5, 6].forEach(n => sbAdd('b' + n, 'doi', `Bộ ba ${n}`, sbPips(n, n, n), 210, d => sbCount(d, n) === 3));
sbAdd('any', 'chinh', 'Bộ ba bất kỳ', '<b>Ba bất kỳ</b>', 35, sbTriple);
for (let a = 1; a < 6; a++) for (let b = a + 1; b < 7; b++) sbAdd(`c${a}${b}`, 'cap', `Cặp ${a}-${b}`, sbPips(a, b), 7, d => d.includes(a) && d.includes(b));

const SB_TABS = {
  chinh: ['Chính', 'Ra bộ ba thì Tài, Xỉu, Chẵn, Lẻ đều thua.'],
  tong: ['Tổng', 'Tổng ba viên đúng bằng số đã chọn, tính cả bộ ba.'],
  mat: ['Một mặt', 'Mặt ra 1 viên x2, 2 viên x3, 3 viên x13.'],
  cap: ['Cặp', 'Cả hai số cùng xuất hiện: x7.'],
  doi: ['Đôi, ba', 'Đôi: ít nhất hai viên. Bộ ba: đủ ba viên.'],
};
let sbBets = {}, sbLast = null, sbTab = 'chinh', sbHist = [];
const sbSum = o => Object.values(o).reduce((a, b) => a + b, 0);
const sbBack = (bets, d) => Object.entries(bets).reduce((s, [k, v]) => s + tron(v * SB[k].mul(d)), 0);
// Chot mot van: tru chip, lac, tra chip, ghi van dung mot lan. null la khong dat duoc
function sbPlay() {
  const bet = sbSum(sbBets);
  if (!bet || !pay(bet)) return null;
  const d = [rnd(6) + 1, rnd(6) + 1, rnd(6) + 1], back = sbBack(sbBets, d);
  sbLast = sbBets; sbBets = {};
  settle('sicbo', bet, back);
  sbGhi(d);
  return { d, bet, back };
}
const sbGhi = d => { sbHist = [...sbHist, d[0] + d[1] + d[2]].slice(-10); };
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function sbDien(r) {
  const s = r.d[0] + r.d[1] + r.d[2], net = r.back - r.bet;
  const kind = sbTriple(r.d) ? `bộ ba ${r.d[0]}` : `${s >= 11 ? 'Tài' : 'Xỉu'}, ${s % 2 ? 'Lẻ' : 'Chẵn'}`;
  PLAY.sicbo(r.d, `${s} điểm, ${kind}. ${outcome(net)}`, true, sbLast);
  $('dlg').scrollTop = 0;
  reveal(1900, 'roll long', net, r.bet);
}
const sbBowl = '<i class="sbchup" aria-hidden="true"></i>'; // chup kinh, CSS trong g/dien.css

PLAY.sicbo = (dice = [1, 3, 5], msg = 'Chọn cửa, chạm để đặt chip', done = false, cu = {}) => {
  const total = sbSum(sbBets), won = k => done && SB[k].mul(dice) > 0;
  const door = k => `<button class="sbdoor ${sbBets[k] ? 'on' : ''} ${won(k) ? 'hit' : ''}" data-sb="${k}" aria-label="${SB[k].name}, hệ số ${SB[k].m}"><span>${SB[k].label}</span>${k[0] === 's' ? '<em>x' + SB_SINGLE.slice(1).join('·') + '</em>' : `<em>x${SB[k].m}</em>`}${cu[k] ? `<small class="luc">${fmt(cu[k])}</small><small class="tra" ${won(k) ? 'data-coc' : ''}>${won(k) ? '+' + fmt(+(cu[k] * SB[k].mul(dice)).toFixed(2)) : ''}</small>` : `<small>${sbBets[k] ? fmt(sbBets[k]) : ''}</small>`}</button>`;
  const grid = (cls, keys) => `<div class="sbgrid ${cls}">${keys.map(door).join('')}</div>`;
  const keys = Object.keys(SB).filter(k => SB[k].tab === sbTab);
  const panel = sbTab === 'chinh' ? grid('two', keys.filter(k => k !== 'any')) + grid('one', ['any']) : sbTab === 'tong' ? grid('five', keys) : sbTab === 'doi' ? grid('three', keys.filter(k => k[0] === 'd')) + grid('three', keys.filter(k => k[0] === 'b')) + grid('one', ['any']) : grid(sbTab === 'cap' ? 'five pairs' : 'three', keys);
  $('body').innerHTML = `<h2>Sicbo</h2>${balance()}<div class="table xx sbtable">${dice.map(n => dieCube(n, '#fff1d8', '#241032')).join('')}${sbBowl}${done ? `<em class="tong">${dice[0] + dice[1] + dice[2]}</em>` : ''}</div><p class="msg" aria-live="polite">${msg}</p>
    <div class="sbhist" aria-label="Tổng các ván gần đây">${sbHist.map(s => `<span class="${s >= 11 ? 'big' : ''}">${s}</span>`).join('')}</div>
    <div class="sbtabs">${Object.entries(SB_TABS).map(([k, [n]]) => {
      const staked = Object.keys(sbBets).some(b => SB[b].tab === k);
      return `<button data-tabsb="${k}" aria-pressed="${k === sbTab}">${n}${staked ? '<i></i>' : ''}</button>`;
    }).join('')}</div>
    <div class="sbpanel">${panel}<p class="rule">${SB_TABS[sbTab][1]}</p></div><div class="sbfoot">${chipsRow()}
    <div class="acts"><button class="go" id="sbshake" ${total ? '' : 'disabled'}>Lắc (${fmt(total)})</button>${!total && sbLast ? `<button class="go alt" id="sbagain">Đặt lại (${fmt(sbSum(sbLast))})</button>` : `<button class="go alt" id="sbclear" ${total ? '' : 'disabled'}>Xóa đặt</button>`}</div></div>
    <p class="rule">Số x là tổng chip nhận lại cho mỗi chip đặt ở cửa đó, đã gồm chip đặt. Được đặt nhiều cửa cùng lúc.</p>`;
  const again = () => PLAY.sicbo(dice, msg, done);
  onStake(again);
  document.querySelectorAll('[data-tabsb]').forEach(b => b.onclick = () => { sbTab = b.dataset.tabsb; again(); });
  document.querySelectorAll('[data-sb]').forEach(b => b.onclick = () => {
    if (total + stake > w.chip) return PLAY.sicbo(dice, need);
    const k = b.dataset.sb;
    sbBets[k] = (sbBets[k] || 0) + stake; PLAY.sicbo(dice, `${SB[k].name}: ${fmt(sbBets[k])}. Đặt thêm hoặc bấm Lắc`);
    datChip(document.querySelector(`[data-sb=${k}] small`));
  });
  if (total) $('sbclear').onclick = () => { sbBets = {}; PLAY.sicbo(dice); };
  else if (sbLast) $('sbagain').onclick = () => {
    if (sbSum(sbLast) > w.chip) return PLAY.sicbo(dice, need);
    sbBets = { ...sbLast }; PLAY.sicbo(dice, 'Đã đặt lại như ván trước');
  };
  $('sbshake').onclick = () => {
    const r = sbPlay();
    if (!r) return PLAY.sicbo(dice, need);
    sbDien(r);
  };
};

// ===== Keno =====
const KN_N = 40, KN_DRAW = 10, KN_MAX = 10;
// KN_PAY[so so chon][so so trung] = he so
const KN_PAY = {
  1: { 1: 3.8 },
  2: { 1: 1, 2: 10 },
  3: { 2: 3, 3: 45 },
  4: { 2: 1.7, 3: 9, 4: 100 },
  5: { 2: 1, 3: 3.5, 4: 28, 5: 350 },
  6: { 3: 3, 4: 13, 5: 100, 6: 1300 },
  7: { 3: 2, 4: 6, 5: 35, 6: 300, 7: 2500 },
  8: { 3: 1, 4: 4, 5: 20, 6: 100, 7: 800, 8: 5000 },
  9: { 4: 3, 5: 14, 6: 60, 7: 400, 8: 2000, 9: 8000 },
  10: { 4: 2, 5: 8, 6: 30, 7: 150, 8: 1000, 9: 4000, 10: 10000 },
};
// Lay k so khac nhau trong 1..40
function knDraw(k = KN_DRAW) {
  const a = Array.from({ length: KN_N }, (_, i) => i + 1);
  for (let i = 0; i < k; i++) { const j = i + rnd(KN_N - i); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, k);
}
const knMul = (k, hits) => KN_PAY[k]?.[hits] ?? 0;
let knPicks = [], knQuick = 5, knLast = null, knRun = null;
// Chot chip va ket qua truoc khi dien
function knPlay() {
  const k = knPicks.length, bet = stake;
  if (!k || k > KN_MAX || !pay(bet)) return null;
  const balls = knDraw(), hits = balls.filter(n => knPicks.includes(n)).length, back = tron(bet * knMul(k, hits));
  settle('keno', bet, back);
  return knLast = { balls, hits, back, bet, k };
}
const knBall = (n, cls = '') => `<span class="knball c${(n - 1) / 10 | 0} ${cls}">${n}</span>`;
const knGlobe = () => `<div class="knglobe" id="knglobe" aria-hidden="true">${[7, 12, 23, 31, 4, 38, 19, 26, 15, 34, 2, 40, 29, 11, 36, 21].map((n, i) =>
  `<b style="--x:${[10, 30, 50, 70, 20, 40, 60, 80, 34, 54, 16, 74, 26, 46, 64, 40][i] / 1.12}%;--y:${[62, 80, 82, 76, 70, 64, 66, 60, 50, 50, 48, 46, 36, 36, 38, 24][i] / 1.12}%;--i:${i}">${knBall(n)}</b>`).join('')}</div>`;
const knTray = r => Array.from({ length: KN_DRAW }, (_, i) => `<i id="knS${i}">${r ? knBall(r.balls[i], knPicks.includes(r.balls[i]) ? 'got' : '') : ''}</i>`).join('');
const knSay = r => `Trúng ${r.hits}/${r.k} số${knMul(r.k, r.hits) ? `, x${knMul(r.k, r.hits)}` : ''}. ${outcome(r.back - r.bet)}`;
function knStop() { if (knRun) { knRun.timers.forEach(clearTimeout); knRun = null; } }

PLAY.keno = (msg = '') => {
  knStop(); canhDon();
  const k = knPicks.length, r = knLast, shown = k || knQuick;
  $('body').innerHTML = `<h2>Keno</h2><p>Chip: <b id="knchip">${fmt(w.chip)}</b></p>
    <div class="knstage">${knGlobe()}<div class="kntray" aria-label="Bóng đã ra">${knTray(r)}</div></div>
    <p class="msg" id="knmsg" aria-live="polite">${msg || (r ? knSay(r) : k ? `Đã chọn ${k} số` : 'Chọn từ 1 đến 10 số')}</p>
    <div class="knboard">${Array.from({ length: KN_N }, (_, i) => i + 1).map(n => {
      const on = knPicks.includes(n), out = r && r.balls.includes(n);
      return `<button id="kn${n}" data-kn="${n}" class="${on ? 'on' : ''} ${out ? on ? 'hit' : 'out' : ''}" aria-pressed="${on}">${n}</button>`;
    }).join('')}</div>
    <div class="knpays"><span class="knhead">${k ? `${k} số, trúng:` : 'Chưa chọn số'}</span>${k ? Object.entries(KN_PAY[k]).map(([h, m]) => `<span data-hit="${h}" class="${r && r.hits === +h ? 'got' : ''}">${h}<b>x${m}</b></span>`).join('') : ''}</div>
    <div class="knacts"><button id="knless" aria-label="Bớt số lượng chọn nhanh">−</button><button class="go alt" id="knfast">Chọn nhanh ${shown}</button><button id="knmore" aria-label="Thêm số lượng chọn nhanh">+</button><button id="knclear" ${k ? '' : 'disabled'}>Xóa</button></div>
    ${chipsRow()}<div class="knfoot"><button class="go" id="knspin" ${k ? '' : 'disabled'}>Quay bóng</button><button class="go alt" id="knskip" hidden>Bỏ qua hoạt cảnh</button></div>
    <details class="kndetail"><summary>Luật và bảng trả đầy đủ</summary><p class="rule">Chọn 1 đến 10 số trong 40. Máy quay 10 bóng, không trùng nhau. Chip nhận lại bằng mức đặt nhân hệ số theo số trúng, đã gồm chip đặt. Mức không ghi thì thua.</p>${Object.entries(KN_PAY).map(([n, t]) => `<p class="rule"><b>Chọn ${n}:</b> ${Object.entries(t).map(([h, m]) => `trúng ${h} x${m}`).join(' · ')}</p>`).join('')}</details>`;
  onStake(() => { if (!knRun) PLAY.keno(msg); });
  const change = (picks, note = '') => { if (knRun) return; knPicks = picks; knLast = null; PLAY.keno(note); };
  document.querySelectorAll('[data-kn]').forEach(b => b.onclick = () => {
    const n = +b.dataset.kn;
    if (knPicks.includes(n)) return change(knPicks.filter(x => x !== n));
    if (knPicks.length >= KN_MAX) { if (!knRun) $('knmsg').textContent = 'Chỉ được chọn tối đa 10 số'; return; }
    change([...knPicks, n]);
  });
  const step = d => { const n = Math.min(KN_MAX, Math.max(1, shown + d)); knQuick = n; change(knDraw(n)); };
  $('knless').onclick = () => step(-1);
  $('knmore').onclick = () => step(1);
  $('knfast').onclick = () => { knQuick = shown; change(knDraw(shown)); };
  $('knclear').onclick = () => { if (k) knQuick = k; change([]); };
  $('knspin').onclick = () => {
    if (knRun) return;
    const res = knPlay();
    if (!res) return PLAY.keno(need);
    knDien(res);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function knDien(res) {
  PLAY.keno();
  $('dlg').scrollTop = 0;
  datChip($('knglobe'));
  if (still()) return celebrate(res.back - res.bet, res.bet);
  knAnimate(res);
}

// Dien lai ket qua da chot: tung bong bay ra khoi long
function knAnimate(res) {
  const run = knRun = { timers: [] };
  const mine = new Set(knPicks);
  const q = s => document.querySelectorAll(`.g-keno ${s}`);
  // Che ket qua cho toi khi bong ra
  $('knchip').textContent = fmt(w.chip - res.back);
  $('knmsg').textContent = 'Bóng đang quay...';
  $('knglobe').classList.add('run');
  q('[data-kn]').forEach(b => { b.classList.remove('hit', 'out'); b.disabled = true; });
  q('.knpays span').forEach(e => e.classList.remove('got'));
  q('.chips button, .knacts button').forEach(b => b.disabled = true);
  for (let i = 0; i < KN_DRAW; i++) $('knS' + i).innerHTML = '';
  $('knspin').hidden = true;
  $('knskip').hidden = false;
  // Long bong: 16 qua bi thoi tung, va vao thanh cau. Chi la hinh, so ra da chot tu truoc
  const long = $('knglobe'), R = long.clientWidth / 2, bi = [...long.children].map(e => ({ e, r: e.offsetWidth / 2, x: e.offsetLeft + e.offsetWidth / 2 - R, y: e.offsetTop + e.offsetWidth / 2 - R, u: rand(-200, 200), v: rand(-300, 0), g: 0 }));
  bi.forEach(q => { q.e.style.left = q.e.style.top = 0; });
  let truoc = performance.now();
  const khuay = () => {
    if (knRun !== run || !long.isConnected) return;
    const luc = performance.now(), dt = Math.min(.033, (luc - truoc) / 1000); truoc = luc;
    for (const q of bi) {
      q.v += 900 * dt; if (q.y > R * .35) { q.v -= rand(1500, 5200) * dt; q.u += rand(-1900, 1900) * dt; }
      q.x += q.u * dt; q.y += q.v * dt; q.g += q.u * dt * 5;
      const d = Math.hypot(q.x, q.y), m = R - q.r - 2;
      if (d > m) { const a = q.x / d, b = q.y / d, k = q.u * a + q.v * b; q.x = a * m; q.y = b * m; if (k > 0) { q.u -= 1.8 * k * a; q.v -= 1.8 * k * b; } }
      q.e.style.transform = `translate(${q.x + R - q.r}px,${q.y + R - q.r}px) rotate(${q.g}deg)`;
    }
    requestAnimationFrame(khuay);
  };
  khuay();
  let hits = 0;
  const show = i => {
    const n = res.balls[i], got = mine.has(n), slot = $('knS' + i);
    // Qua gan day nhat roi khoi long
    const roi = bi.reduce((a, b) => b.y > a.y ? b : a); bi.splice(bi.indexOf(roi), 1); roi.e.remove();
    long.classList.remove('nha'); void long.offsetWidth; long.classList.add('nha');
    slot.innerHTML = knBall(n, `fly ${got ? 'got' : ''}`);
    const a = $('knglobe').getBoundingClientRect(), b = slot.getBoundingClientRect();
    slot.firstChild.style.setProperty('--dx', `${a.left + a.width / 2 - b.left - b.width / 2}px`);
    slot.firstChild.style.setProperty('--dy', `${a.bottom - b.top - b.height}px`);
    $('kn' + n).classList.add(got ? 'hit' : 'out');
    if (got) {
      $('knmsg').textContent = `Đang trúng ${++hits}/${res.k} số`;
      q('.knpays [data-hit]').forEach(e => e.classList.toggle('got', +e.dataset.hit === hits));
    }
    window.sfx?.(got ? 'hit' : 'pop', hits);
  };
  const finish = () => {
    if (knRun !== run) return;
    const lai = res.back > res.bet;
    canhDat('keno', res.back - res.bet, res.bet, bac => knCanh(bac, res));
    PLAY.keno();
    if (lai) $('knchip').textContent = fmt(w.chip - res.back); // so du dem len cung luc voi loi chuc mung
    celebrate(res.back - res.bet, res.bet);
    if (lai) canhSau(() => { demLen($('knchip'), w.chip - res.back, w.chip); chipBay(document.querySelector('.g-keno .knpays .got'), $('knchip'), 7, 250); });
  };
  res.balls.forEach((_, i) => run.timers.push(setTimeout(() => show(i), 380 + i * 290)));
  run.timers.push(setTimeout(finish, 380 + KN_DRAW * 290 + 330));
  $('knskip').onclick = () => { vuaDat(); finish(); }; // cham sau cua cham doi roi dung nut Quay bong
  onLeave = knStop;
}

// Canh thang: bong trung nay len trong khay; lai vua thi bong trung bay thanh vong quanh he so; lai lon them tia sang va den chay
function knCanh(bac, res) {
  const trung = res.balls.map((n, i) => [n, i]).filter(([n]) => knPicks.includes(n)), san = document.querySelector('.g-keno .knstage');
  if (!san) return;
  if (bac === 1) return trung.forEach(([, i], j) => canhVao($('knS' + i), `<u class="canh kn-song" style="--i:${j}"></u>`));
  const o = hdO(san), n = trung.length;
  // Chia deu theo do dai vong bau duc (khay det thi chia theo goc se don bong ve hai dau)
  const diem = Array.from({ length: 121 }, (_, i) => { const a = (i / 120 - .25) * 6.283; return [50 + Math.cos(a) * 41, 50 + Math.sin(a) * 34]; }), dai = [0];
  for (let i = 1; i < 121; i++) dai.push(dai[i - 1] + Math.hypot((diem[i][0] - diem[i - 1][0]) * o.width, (diem[i][1] - diem[i - 1][1]) * o.height));
  const vong = (i, n) => diem[dai.findIndex(d => d >= dai[120] * i / n)];
  const so = 'x' + fmt(knMul(res.k, res.hits));
  canhVao(san, `<div class="canh kn-canh b${bac}" aria-hidden="true">${bac === 3 ? '<i class="kn-tia"></i>' : ''}<i class="kn-quang"></i>${canhTron(24, i => { const [x, y] = vong(i, 24); return `<s style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--i:${i}"></s>`; })}${trung.map(([b, i], j) => {
    const [x, y] = vong(j, n), t = hdO($('knS' + i));
    return `<b style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;--i:${j};--dx:${(t.x + t.width / 2 - o.x - o.width * x / 100).toFixed(0)}px;--dy:${(t.y + t.height / 2 - o.y - o.height * y / 100).toFixed(0)}px">${knBall(b, 'got')}</b>`;
  }).join('')}<em style="--n:${so.length}">${so}</em></div>`);
}

// ===== O game o sanh: gau truc lac bat (Sicbo), chim canh cut quay long bong (Keno) =====
const sbPanda = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mas">${mir(`<circle cx="-27" cy="-26" r="14" ${rg('#5a3a6a', '#170a24')} ${OL}/>`)}<ellipse rx="39" ry="33" ${rg('#ffffff', '#d8d0f0')} ${OL}/>${mir('<ellipse cx="-16" cy="-2" rx="12" ry="15" transform="rotate(38 -16 -2)" fill="#2a1240"/>')}${eye(-14, -3, 8)}${eye(14, -3, 8, -1)}<ellipse cy="10" rx="6" ry="4.5" fill="#3d0b2e"/>${smile(0, 17, 8)}${blush(-27, 15)}${blush(27, 15)}<path d="M-22-31Q0-48 22-31L18-24Q0-31-18-24Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/><circle cy="-41" r="6" fill="url(#gGold)" ${OL}/></g></g>`;
const knPenguin = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="mas">${mir(`<path class="wing" d="M-30 6Q-54 16-50 38-36 34-26 24Z" ${rg('#5a6ad0', '#141a5a')} ${OL}/>`)}<path d="M0-36C26-36 36-14 36 10 36 34 20 42 0 42S-36 34-36 10C-36-14-26-36 0-36Z" ${rg('#6a7ae8', '#161c62')} ${OL}/><path d="M0-14C10-26 30-20 28-2 34 22 22 38 0 38S-34 22-28-2C-30-20-10-26 0-14Z" fill="#fff"/>${eye(-12, -5, 8.5)}${eye(12, -5, 8.5, -1)}<path d="M-11 6Q0 1 11 6L0 18Z" ${rg('#ffd23e', '#ff7a1f')} ${OL}/>${blush(-22, 9)}${blush(22, 9)}<path d="M-20-32Q0-52 20-32Z" ${rg('#ff7a8c', '#c8102e')} ${OL}/><circle cy="-44" r="6" fill="#fff" ${OL}/></g></g>`;
const knArtBall = (x, y, n, c, r = 14) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#3d0b2e" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="${r * .62}" fill="#fff"/><text x="${x}" y="${y + r * .32}" font-size="${r * .85}" font-weight="800" text-anchor="middle" fill="#2a0a4a">${n}</text>`;
ART.sicbo = () => halo() + sbPanda(80, 54, 1.02) + iso(36, 100, 20, [6, 4, 5], '#e0174c', '#ffe9b0', -10) + iso(124, 100, 20, [6, 2, 4], '#ffb400', '#7a2500', 10) + iso(80, 104, 22, [6, 3, 5], '#f4f7ff', '#c3103f') + coin(12, 76, 10) + coin(148, 74, 10, 18) + spark(22, 28, 9) + spark(140, 26, 9);
ART.keno = () => halo(80, 60, 78) + knPenguin(110, 56, .95)
  + puff('<path d="M28 104h56l8 18H20Z" fill="#ffc62e"/>')
  + '<circle cx="56" cy="74" r="40" fill="#bfe8ff" fill-opacity=".35" stroke="url(#gGold)" stroke-width="6"/>'
  + knArtBall(42, 88, 7, '#ff3f6c') + knArtBall(70, 90, 21, '#2fd08a') + knArtBall(57, 66, 38, '#ffb400') + knArtBall(36, 62, 15, '#7a35e8', 11) + knArtBall(77, 64, 4, '#17a5f0', 11)
  + gl(40, 50, 6, 13, 40) + knArtBall(137, 104, 9, '#ff3f6c', 16) + spark(20, 24, 9) + spark(146, 26, 8);
