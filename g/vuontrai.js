// Vuon Trai Ngot (vuontrai): quay no day. Luoi 5 cot x 4 hang, 10 duong tra tinh tu trai sang.
// O trung no, trai phia tren roi xuong, trai moi lap cho trong; moi nac no lien tiep tang he so.
// Ca van quyet bang rnd truoc, settle mot lan roi moi dien. Math.random chi dung cho hinh.

// ===================== Toan =====================
// w: trong so moi o (doc lap); Ong vang (ong) chi co o cot 2, 3, 4. p: tra cho 3 / 4 / 5 trai tren mot duong, theo phan muoi muc dat.
// Tong tra ly thuyet 95,13% (mo phong 15 ti van, sai so chuan 0,003%): test/vuontrai.test.js
const VT = {
  cols: 5, rows: 4,
  w: { man: 18, chom: 17, khe: 15, mang: 13, thanh: 11, xoai: 9, dua: 7, ong: 4 },
  p: { man: [5, 18, 60], chom: [6, 20, 70], khe: [9, 30, 100], mang: [12, 40, 150], thanh: [18, 60, 250], xoai: [30, 100, 500], dua: [50, 250, 1000] },
  mul: [1, 2, 4, 7, 10],
  // Hang (0 tren cung) cua moi duong o tung cot
  lines: [[0, 0, 0, 0, 0], [1, 1, 1, 1, 1], [2, 2, 2, 2, 2], [3, 3, 3, 3, 3], [0, 1, 2, 1, 0], [3, 2, 1, 2, 3], [1, 2, 3, 2, 1], [2, 1, 0, 1, 2], [0, 1, 2, 3, 3], [3, 2, 1, 0, 0]],
  // Tui boc cua tung cot
  bags() {
    const bag = wild => Object.entries(this.w).flatMap(([k, n]) => k === 'ong' && !wild ? [] : Array(n).fill(k));
    return this.tui ||= Array.from({ length: this.cols }, (_, c) => bag(c > 0 && c < this.cols - 1));
  },
  // Trai cua mot duong: so o dau lien nhau giong o cot 1 (Ong vang thay duoc); duoi 3 thi khong trung
  line(cells) {
    let n = 1;
    while (n < cells.length && (cells[n] === cells[0] || cells[n] === 'ong')) n++;
    return n >= 3 ? n : 0;
  },
  // Cac duong trung cua mot man grid[cot][hang]
  wins(grid, bet, mult) {
    const out = [];
    this.lines.forEach((l, i) => {
      const n = this.line(l.map((r, c) => grid[c][r]));
      if (n) { const sym = grid[0][l[0]]; out.push({ i, sym, n, win: this.p[sym][n - 3] * bet / 10 * mult }); }
    });
    return out;
  },
  // Ca van: moi buoc la mot man hinh, cac duong trung va he so. Buoc cuoi khong con duong trung
  round(bet, r = rnd) {
    const bags = VT.bags(), draw = c => bags[c][r(bags[c].length)];
    let grid = bags.map((_, c) => Array.from({ length: VT.rows }, () => draw(c)));
    const steps = [];
    for (let i = 0; ; i++) {
      const mult = VT.mul[Math.min(i, VT.mul.length - 1)], wins = VT.wins(grid, bet, mult);
      steps.push({ grid, wins, mult, win: wins.reduce((s, x) => s + x.win, 0) });
      if (!wins.length) break;
      const no = vtNoO(wins);
      grid = grid.map((col, c) => {
        const con = col.filter((_, row) => !no.has(`${c}-${row}`));
        return [...Array.from({ length: VT.rows - con.length }, () => draw(c)), ...con];
      });
    }
    return { steps, total: tronBuoc(steps) };
  },
};
// Cac o no: hop cua moi duong trung
const vtNoO = wins => new Set(wins.flatMap(x => VT.lines[x.i].slice(0, x.n).map((r, c) => `${c}-${r}`)));

// ===================== Hinh (tu ve, khung 100x100) =====================
const VT_NET = 'stroke="#3a1030" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
const vtLa = (x, y, goc) => `<path d="M0 0Q12-16 30-6 18 10 0 0Z" transform="translate(${x} ${y}) rotate(${goc})" fill="#48c845" ${VT_NET}/>`;
const vtBong = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(35 ${x} ${y})" fill="#fff" opacity=".55"/>`;
// k: [ten, mau nen o, hinh]
const VT_SYM = {
  man: ['Mận đỏ', '#5a2050', `<path d="M50 20c-12 0-15 13-19 25-5 13-19 20-17 34 2 12 17 13 36 13s34-1 36-13c2-14-12-21-17-34-4-12-7-25-19-25Z" fill="#ff5a76" ${VT_NET}/><path d="M36 90q4-10 14-10t14 10" fill="none" stroke="#b81848" stroke-width="3"/><path d="M50 20q-1-9 6-13" fill="none" ${VT_NET}/>${vtLa(56, 10, 10)}${vtBong(35, 58, 5, 13)}`],
  chom: ['Chôm chôm', '#14503a', `<path d="${Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, p = (r, t) => `${(50 + r * Math.cos(t)).toFixed(1)} ${(54 + r * Math.sin(t)).toFixed(1)}`; return `M${p(28, a)}Q${p(40, a + .05)} ${p(43, a + .34)}`; }).join('')}" fill="none" stroke="#c8e83a" stroke-width="4.5" stroke-linecap="round"/><circle cx="50" cy="54" r="30" fill="#e8283c" ${VT_NET}/><g fill="#ffb03a">${[[38, 44], [56, 40], [66, 56], [46, 58], [58, 70], [36, 68]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>${vtBong(39, 40, 5, 9)}`],
  khe: ['Khế vàng', '#5a3a10', `<path d="M50 6 62 36 95 40 70 61 79 93 50 74 21 93 30 61 5 40 38 36Z" fill="#ffe23a" stroke="#6a8a10" stroke-width="4" stroke-linejoin="round"/><path d="M50 54V14M50 54 87 43M50 54 73 85M50 54 27 85M50 54 13 43" stroke="#d8a800" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="54" r="7" fill="#b8e83a" stroke="#6a8a10" stroke-width="2"/>`],
  mang: ['Măng cụt', '#123e5e', `<circle cx="50" cy="60" r="32" fill="#6a1e78" ${VT_NET}/><path d="M50 38Q34 18 15 32q9 18 35 11Zm0 0q16-20 35-6-9 18-35 11Zm0 3Q32 44 33 62q15-4 17-21Zm0 0q18 3 17 21-15-4-17-21Z" fill="#5ab83a" ${VT_NET}/><path d="M50 39V20" fill="none" stroke="#3a1030" stroke-width="6" stroke-linecap="round"/>${vtBong(33, 66, 4, 10)}`],
  thanh: ['Thanh long', '#123f68', `<ellipse cx="50" cy="55" rx="27" ry="37" fill="#ff3a96" ${VT_NET}/><path d="M37 25Q16 16 14 4q22 2 30 17ZM63 25q21-9 23-21-22 2-30 17ZM25 50Q6 48 4 34q18 0 26 9ZM75 50q19-2 21-16-18 0-26 9ZM28 74Q10 78 7 66q14-6 23-2ZM72 74q18 4 21-8-14-6-23-2Z" fill="#8ae040" ${VT_NET}/><path d="M39 47q11 9 22 0M39 68q11 9 22 0" fill="none" stroke="#a80a58" stroke-width="3.5" stroke-linecap="round"/>${vtBong(39, 40, 4, 11)}`],
  xoai: ['Xoài chín', '#31205e', `<path d="M66 16c22 8 30 36 16 56-16 23-48 27-62 14-9-9-4-20 6-25 11-6 10-17 14-28 5-13 14-21 26-17Z" fill="#ffae1a" ${VT_NET}/><path d="M76 34c8 20-6 44-36 52" fill="none" stroke="#e8620a" stroke-width="6" stroke-linecap="round" opacity=".7"/>${vtLa(64, 17, -40)}${vtBong(52, 34, 5, 12)}`],
  dua: ['Dưa hấu', '#5a0f20', `<path d="M5 32h90a45 52 0 0 1-90 0Z" fill="#1f9a3a" ${VT_NET}/><path d="M13 32h74a37 43 0 0 1-74 0Z" fill="#e8ffd0"/><path d="M19 32h62a31 36 0 0 1-62 0Z" fill="#ff3a4a"/><g fill="#2a0a14">${[[34, 42], [50, 39], [66, 42], [42, 55], [58, 55], [50, 63]].map(([x, y]) => `<path d="M${x} ${y - 5}q6 9 0 10-6-1 0-10Z"/>`).join('')}</g><path d="M5 32h90" fill="none" ${VT_NET}/>`],
  ong: ['Ong vàng', '#7a5200', `<path d="M42 34Q18 2 12 24t28 22ZM58 34q24-32 30-10T60 46Z" fill="#e8fbff" ${VT_NET}/><ellipse cx="50" cy="55" rx="28" ry="26" fill="#ffd21e" ${VT_NET}/><path d="M25 46q25 10 50 0M23 63q27 12 54 0" fill="none" stroke="#3a2008" stroke-width="7"/><circle cx="39" cy="40" r="4.5" fill="#2a1503"/><circle cx="61" cy="40" r="4.5" fill="#2a1503"/><path d="M42 31q-4-14-13-16M58 31q4-14 13-16" fill="none" ${VT_NET}/><rect x="14" y="75" width="72" height="20" rx="8" fill="#c3103f" ${VT_NET}/><text x="50" y="90" font-size="15" font-weight="800" text-anchor="middle" fill="#fff6b8">THAY</text>`],
};
const vtIcon = k => `<svg class="vt-i" viewBox="0 0 100 100" role="img" aria-label="${VT_SYM[k][0]}"><rect x="1" y="1" width="98" height="98" rx="18" fill="${VT_SYM[k][1]}"/>${VT_SYM[k][2]}</svg>`;

// ===================== Dien =====================
let vtTok = 0, vtBusy = false, vtFast = false, vtAuto = 0, vtSkip = false, vtLast = null, vtCountT;
const vtCho = new Set(); // cac lan cho dang treo: cham vao vuon thi xong ngay
let vtTimers = [];
const vtMs = ms => vtSkip ? 0 : ms * (vtFast ? .4 : 1);
const vtWait = ms => new Promise(ok => { const xong = () => { vtCho.delete(xong); ok(); }; vtCho.add(xong); vtTimers.push(setTimeout(xong, vtMs(ms))); });
const vtSfx = (name, arg) => vtSkip || window.sfx?.(name, arg);
const vtEls = sel => Array.from(document.querySelectorAll(sel));
const vtSo = x => fmt(Math.round(x * 10) / 10);
const vtPut = (c, r, k, cls = '') => { const e = $(`vt-${c}-${r}`); e.className = 'vt-c ' + cls; e.style.animationDelay = e.style.animationDuration = ''; e.innerHTML = vtIcon(k); return e; };
const vtPaint = grid => grid.forEach((col, c) => col.forEach((k, r) => vtPut(c, r, k)));
const vtMsg = t => { $('vtMsg').innerHTML = t; };
const vtBac = i => { const top = VT.mul.length - 1, on = Math.min(i, top); vtEls('.vt-mults i').forEach((e, j) => { e.className = j < on ? 'qua' : j === on ? 'on' : ''; }); };
// Duong trung ve de len luoi
const vtDay = wins => {
  $('vtLines').innerHTML = wins.map(x => {
    const d = VT.lines[x.i].slice(0, x.n).map((r, c) => `${c * 100 + 50},${r * 100 + 50 + (x.i % 3 - 1) * 7}`).join(' ');
    return `<polyline points="${d}" stroke="#3a1030" stroke-width="9"/><polyline points="${d}" stroke="hsl(${(x.i * 79 + 40) % 360},100%,68%)" stroke-width="4.5"/>`;
  }).join('');
};
// Trai roi vao o tu cach do "cao" o
function vtDrop(c, r, k, cao, delay) {
  const e = vtPut(c, r, k);
  e.style.setProperty('--d', cao);
  e.style.animationDelay = `${vtMs(delay)}ms`;
  e.style.animationDuration = `${vtMs(380)}ms`;
  void e.offsetWidth;
  e.classList.add('fall');
}
function vtCount(to, ms) {
  clearInterval(vtCountT);
  const el = $('vtWin'), from = +el.dataset.so || 0, t0 = performance.now(), dur = vtMs(ms);
  el.dataset.so = to;
  if (!dur) { el.textContent = fmt(to); return; }
  vtCountT = setInterval(() => {
    const k = Math.min(1, (performance.now() - t0) / dur);
    el.textContent = fmt(Math.round(from + (to - from) * k));
    if (k === 1) clearInterval(vtCountT);
  }, 50);
}

function vtPaytable() {
  const unit = stake / 10;
  const row = k => `<div>${vtIcon(k)}<em>${VT_SYM[k][0]}</em>${VT.p[k].map(v => `<b>${vtSo(v * unit)}</b>`).join('')}</div>`;
  const mini = l => `<svg viewBox="0 0 50 40" aria-hidden="true">${[0, 1, 2, 3, 4].flatMap(c => [0, 1, 2, 3].map(r => `<rect x="${c * 10 + 1}" y="${r * 10 + 1}" width="8" height="8" rx="2" fill="${l[c] === r ? '#ffd23e' : '#ffffff22'}"/>`)).join('')}</svg>`;
  const L = typeof TILE === 'object' ? TILE.nay.vuontrai : undefined; // quan tri doi muc tra (g/tile.js)
  return `<p class="rule">Chip nhận cho một dây ở mức đặt ${stake}, với 3 · 4 · 5 trái liền nhau, chưa nhân hệ số.</p>
    <div class="vt-pays"><div class="vt-head"><span></span><span></span><span>3</span><span>4</span><span>5</span></div>${Object.keys(VT.p).reverse().map(row).join('')}
      <div>${vtIcon('ong')}<em>${VT_SYM.ong[0]}</em><span>thay mọi trái</span></div></div>
    <p class="rule">10 dây cố định, tính từ cột ngoài cùng bên trái. Mỗi dây trả một lần, các dây cộng dồn. Ong vàng chỉ ra ở cột 2, 3, 4.</p>
    <div class="vt-mini">${VT.lines.map((l, i) => `<span>${mini(l)}${i + 1}</span>`).join('')}</div>
    <p class="rule">Trái trúng nổ, trái phía trên rơi xuống và trái mới lấp chỗ trống. Hết dây trúng thì xong ván.</p>
    <p class="rule">Hệ số theo từng lần nổ liên tiếp: x${VT.mul.join(', x')}, sau đó giữ x${VT.mul.at(-1)}.</p>
    <p class="rule">Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${L === undefined ? '95,1' : String(L).replace('.', ',')}%. Mỗi ô bốc ngẫu nhiên độc lập.</p>`;
}

function vtControls() {
  vtEls('#body [data-stake]').forEach(b => { b.disabled = vtBusy || vtAuto > 0; b.setAttribute('aria-pressed', +b.dataset.stake === stake); });
  $('act').disabled = vtBusy || vtAuto > 0;
  $('vtFast').setAttribute('aria-pressed', vtFast);
  $('vtAuto').textContent = vtAuto ? `Dừng (${vtAuto})` : 'Tự quay 10';
  $('vtAuto').setAttribute('aria-pressed', vtAuto > 0);
}

function vtStop() {
  vtTok++; vtBusy = false; vtAuto = 0; vtSkip = false; vtCho.clear(); hdDon();
  vtTimers.forEach(t => clearTimeout(t)); vtTimers = [];
  clearInterval(vtCountT);
}

PLAY.vuontrai = () => {
  vtStop();
  // Man cho: chi de ngam, khong co duong trung
  if (!vtLast) { const k = Object.keys(VT.p); vtLast = Array.from({ length: VT.cols }, (_, c) => Array.from({ length: VT.rows }, (_, r) => k[(c * 3 + r * 2) % k.length])); }
  $('body').innerHTML = `<h2>Vườn Trái Ngọt</h2><p class="vt-bal"><span>Chip: <b id="vtChip">${fmt(w.chip)}</b></span><span class="vt-tong">Thắng: <b id="vtWin">0</b></span></p>
    <div class="vt-board" id="vtBoard"><div class="vt-mults" aria-label="Hệ số theo lần nổ">${VT.mul.map((m, i) => `<i class="${i ? '' : 'on'}">x${m}</i>`).join('')}</div>
      <div class="vt-frame"><div class="vt-grid">${Array.from({ length: VT.cols }, (_, c) => `<div class="vt-col">${Array.from({ length: VT.rows }, (_, r) => `<div class="vt-c" id="vt-${c}-${r}"></div>`).join('')}</div>`).join('')}</div>
      <svg class="vt-lines" id="vtLines" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true"></svg></div></div>
    <p class="msg" id="vtMsg" role="status">Đủ 3 trái trên một dây là nổ</p>${chipsRow()}
    <div class="vt-btns"><button class="go alt" id="vtFast">Quay nhanh</button><button class="go vt-spin" id="act">Quay</button><button class="go alt" id="vtAuto">Tự quay 10</button></div>
    <details class="vt-help"><summary>Bảng trả thưởng và luật</summary><div id="vtPay"></div></details>`;
  vtPaint(vtLast);
  $('vtPay').innerHTML = vtPaytable();
  onStake(() => { vtControls(); $('vtPay').innerHTML = vtPaytable(); });
  $('act').onclick = () => { if (!vtBusy) vtSpin(); };
  // Cham vao vuon khi dang dien: hien ket qua ngay
  $('vtBoard').onclick = () => { if (!vtBusy || vtSkip) return; vtSkip = true; hdDon(); [...vtCho].forEach(f => f()); };
  $('vtFast').onclick = () => { vtFast = !vtFast; vtControls(); };
  $('vtAuto').onclick = () => {
    if (vtAuto) { vtAuto = 0; return vtControls(); }
    vtAuto = 10;
    if (vtBusy) vtControls(); else vtSpin();
  };
  vtControls();
  onLeave = vtStop;
};

// Chot chip truoc, dien sau
async function vtSpin() {
  const bet = stake;
  vtSkip = false;
  if (!pay(bet)) { vtAuto = 0; vtControls(); return vtMsg(need); }
  const res = VT.round(bet), tok = ++vtTok;
  settle('vuontrai', bet, res.total);
  return vtDien(res, bet, tok);
}

// Dien mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
async function vtDien(res, bet, tok) {
  const net = res.total - bet, no = res.steps.length - 1;
  vtSkip = false;
  vtTimers = [];
  vtLast = res.steps.at(-1).grid;
  vtBusy = true;
  if (vtAuto) vtAuto--;
  $('vtChip').textContent = fmt(w.chip - res.total);
  clearInterval(vtCountT); $('vtWin').textContent = '0'; $('vtWin').dataset.so = 0;
  $('vtLines').innerHTML = ''; vtBac(0); vtMsg('&nbsp;'); vtControls();
  if (still()) { vtPaint(vtLast); vtBac(Math.max(0, no - 1)); }
  else {
    vtSfx('chip');
    hdChip(hdChon(), '#vtBoard', { n: 3, ms: 260, nay: false }); hdNay($('act'), .9);
    await vtShow(res, tok);
    if (tok !== vtTok) return;
  }
  vtSkip = false;
  $('vtWin').textContent = fmt(res.total);
  $('vtChip').textContent = fmt(w.chip);
  vtMsg(!res.total ? `Chưa trúng. ${outcome(net)}` : `Nổ ${no} lần, nhận ${fmt(res.total)}. ${outcome(net)}`);
  celebrate(net, bet);
  if (net > 0) { hdNay('#vtWin', 1.5); hdChip('#vtBoard', '#vtChip', { n: 8 }); }
  vtBusy = false;
  if (vtAuto && w.chip < stake) { vtAuto = 0; vtMsg(need); }
  vtControls();
  if (vtAuto) { await vtWait(still() ? 900 : net > 0 ? 1500 : 650); if (tok === vtTok && vtAuto && !vtBusy) vtSpin(); }
}

async function vtShow(res, tok) {
  let sum = 0;
  // Trai cu rung khoi cay, man dau roi xuong lan luot tu trai sang (nhip nhu nhau moi van)
  for (let c = 0; c < VT.cols; c++) for (let r = 0; r < VT.rows; r++) { const e = $(`vt-${c}-${r}`); e.style.animationDelay = `${vtMs(c * 30)}ms`; e.className = 'vt-c out'; }
  await vtWait(360);
  if (tok !== vtTok) return;
  res.steps[0].grid.forEach((col, c) => col.forEach((k, r) => vtDrop(c, r, k, VT.rows, c * 90 + (VT.rows - 1 - r) * 35)));
  vtSfx('vtRoi');
  await vtWait(900);
  for (let i = 0; i < res.steps.length; i++) {
    if (tok !== vtTok) return;
    const s = res.steps[i];
    if (!s.wins.length) break;
    const no = vtNoO(s.wins);
    vtBac(i);
    s.grid.forEach((col, c) => col.forEach((k, r) => vtPut(c, r, k, no.has(`${c}-${r}`) ? 'trung' : 'dim')));
    vtDay(s.wins);
    vtMsg(`Lần nổ ${i + 1} · ${s.wins.length} dây · x${s.mult} · +${fmt(s.win)}`);
    sum += s.win;
    vtCount(sum, 500);
    await vtWait(850);
    if (tok !== vtTok) return;
    $('vtLines').innerHTML = '';
    no.forEach(id => { $(`vt-${id}`).className = 'vt-c boom'; });
    vtSfx('vtNo', i + 1);
    if (!vtSkip && !still()) { hdRung('.vt-frame', 3 + Math.min(i, 3) * 2, 240); vtEls('.vt-c.boom').slice(0, 12).forEach((e, j) => hdNo(e, { mau: HD_LUA, n: 6, luc: 55, to: 6, cho: j * 12, vong: false })); }
    await vtWait(320);
    if (tok !== vtTok) return;
    const next = res.steps[i + 1].grid;
    s.grid.forEach((col, c) => {
      const con = col.map((_, r) => r).filter(r => !no.has(`${c}-${r}`)), mat = VT.rows - con.length;
      next[c].forEach((k, r) => {
        const cao = r < mat ? mat : r - con[r - mat];
        if (cao) vtDrop(c, r, k, cao, c * 30); else vtPut(c, r, k);
      });
    });
    vtSfx('vtRoi');
    await vtWait(620);
  }
  if (tok === vtTok) vtPaint(res.steps.at(-1).grid);
}

// ===================== O game o sanh =====================
const vtAt = (k, x, y, s, rot = 0) => `<g transform="translate(${x} ${y}) scale(${s / 100}) rotate(${rot} 50 50)">${VT_SYM[k][2]}</g>`;
ART.vuontrai = () => halo(80, 56, 76) + vtAt('thanh', 4, 42, 62, -14) + vtAt('dua', 92, 58, 64, 10) + `<g class="mas">${vtAt('xoai', 42, 24, 82)}</g>`
  + vtAt('khe', 12, 4, 46, -10) + vtAt('man', 104, 6, 44, 14) + spark(80, 16, 8) + spark(150, 48, 7) + spark(20, 108, 6);
