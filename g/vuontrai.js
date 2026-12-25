// Vuon Trai Ngot (vuontrai): quay no day. Luoi 5 cot x 4 hang, 10 duong tra tinh tu trai sang.
// O trung no, trai phia tren roi xuong, trai moi lap cho trong; moi nac no lien tiep tang he so.
// Ca van quyet bang rnd truoc, settle mot lan roi moi dien. Math.random chi dung cho hinh.

// ===================== Toan =====================
// w: trong so moi o (doc lap); Hu mat vang (ong) chi co o cot 2, 3, 4. p: tra cho 3 / 4 / 5 trai tren mot duong, theo phan muoi muc dat.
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
  // Trai cua mot duong: so o dau lien nhau giong o cot 1 (Hu mat vang thay duoc); duoi 3 thi khong trung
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

// ===================== Hinh (dung 3D: assets/generated/nguon/sauo.py) =====================
// k: [ten, mau nen o, hinh trong khung 100x100]
const vtHinh = k => `<image href="assets/generated/vuontrai/lop/s_${k}.webp" x="-4" y="-4" width="108" height="108"/>`;
const VT_SYM = {
  man: ['Mận đỏ', '#3c1232', vtHinh('man')],
  chom: ['Chôm chôm', '#0c3426', vtHinh('chom')],
  khe: ['Khế vàng', '#10303a', vtHinh('khe')],
  mang: ['Măng cụt', '#0e3550', vtHinh('mang')],
  thanh: ['Thanh long', '#0d2c46', vtHinh('thanh')],
  xoai: ['Xoài chín', '#241642', vtHinh('xoai')],
  dua: ['Dưa hấu', '#3c0a16', vtHinh('dua')],
  ong: ['Hũ mật vàng', '#4a3204', vtHinh('ong')],
};
const vtIcon = k => `<svg class="vt-i" viewBox="0 0 100 100" role="img" aria-label="${VT_SYM[k][0]}"><rect x="1" y="1" width="98" height="98" rx="18" fill="${VT_SYM[k][1]}"/>${VT_SYM[k][2]}</svg>`;

// ===================== Dien =====================
let vtTok = 0, vtBusy = false, vtFast = false, vtAuto = 0, vtDau = 0, vtSkip = false, vtLast = null, vtCountT;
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
    <p class="rule">10 dây cố định, tính từ cột ngoài cùng bên trái. Mỗi dây trả một lần, các dây cộng dồn. Hũ mật vàng chỉ ra ở cột 2, 3, 4.</p>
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
  $('vtAuto').textContent = vtAuto ? `Dừng (${vtAuto})` : 'Tự quay';
  $('vtAuto').setAttribute('aria-pressed', vtAuto > 0);
}

function vtStop() {
  vtTok++; vtBusy = false; vtAuto = 0; vtSkip = false; vtCho.clear(); hdDon();
  vtTimers.forEach(t => clearTimeout(t)); vtTimers = [];
  clearInterval(vtCountT);
}

PLAY.vuontrai = () => {
  vtStop();
  // Tai san 8 hinh de luc quay khong bi trong o
  if (typeof Image === 'function') Object.keys(VT_SYM).forEach(k => { new Image().src = `assets/generated/vuontrai/lop/s_${k}.webp`; });
  // Man cho: chi de ngam, khong co duong trung
  if (!vtLast) { const k = Object.keys(VT.p); vtLast = Array.from({ length: VT.cols }, (_, c) => Array.from({ length: VT.rows }, (_, r) => k[(c * 3 + r * 2) % k.length])); }
  $('body').innerHTML = `<h2>Vườn Trái Ngọt</h2><p class="vt-bal"><span>Chip: <b id="vtChip">${fmt(w.chip)}</b></span><span class="vt-tong">Thắng: <b id="vtWin">0</b></span></p>
    <div class="vt-board" id="vtBoard"><div class="vt-mults" aria-label="Hệ số theo lần nổ">${VT.mul.map((m, i) => `<i class="${i ? '' : 'on'}">x${m}</i>`).join('')}</div>
      <div class="vt-frame"><div class="vt-grid">${Array.from({ length: VT.cols }, (_, c) => `<div class="vt-col">${Array.from({ length: VT.rows }, (_, r) => `<div class="vt-c" id="vt-${c}-${r}"></div>`).join('')}</div>`).join('')}</div>
      <svg class="vt-lines" id="vtLines" viewBox="0 0 500 400" preserveAspectRatio="none" aria-hidden="true"></svg></div></div>
    <p class="msg" id="vtMsg" role="status">Đủ 3 trái trên một dây là nổ</p>${chipsRow()}
    <div class="vt-btns"><button class="go alt" id="vtFast">Quay nhanh</button><button class="go vt-spin" id="act">Quay</button><button class="go alt" id="vtAuto">Tự quay</button></div>
    <div class="tq" id="vtTq" popover="manual" role="group" aria-label="Tự quay" hidden></div>
    <details class="vt-help"><summary>Bảng trả thưởng và luật</summary><div id="vtPay"></div></details>`;
  vtPaint(vtLast);
  $('vtPay').innerHTML = vtPaytable();
  onStake(() => { tqDong($('vtTq')); vtControls(); $('vtPay').innerHTML = vtPaytable(); }); // bang Tu quay ghi muc lo theo muc dat cu nen phai dong
  $('act').onclick = () => { if (!vtBusy) vtSpin(); };
  // Cham vao vuon khi dang dien: hien ket qua ngay
  $('vtBoard').onclick = () => { if (!vtBusy || vtSkip) return; vtSkip = true; hdDon(); [...vtCho].forEach(f => f()); };
  $('vtFast').onclick = () => { vtFast = !vtFast; vtControls(); };
  $('vtAuto').onclick = () => {
    if (vtAuto) { vtAuto = 0; return vtControls(); }
    tqMo($('vtTq'), false, () => {
      vtAuto = tq.n; vtDau = w.chip;
      if (vtBusy) vtControls(); else vtSpin();
    });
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

// Dien mot van da chot: dung chung voi van do may chu rut (g/choi.js)
async function vtDien(res, bet, tok) {
  const net = res.total - bet, no = res.steps.length - 1;
  vtSkip = false;
  vtTimers = [];
  vtLast = res.steps.at(-1).grid;
  vtBusy = true; tqDong($('vtTq'));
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
  const ly = vtAuto ? tqDung({ bet, net, bonus: false, chip: w.chip, dau: vtDau }) : '';
  if (ly) { vtAuto = 0; $('vtMsg').insertAdjacentHTML('beforeend', ` <span>${ly}</span>`); }
  vtControls();
  if (vtAuto) {
    await vtWait(still() ? 900 : net > 0 ? 1500 : 650);
    await tqCho(() => tok === vtTok && vtAuto && !vtBusy, vtWait, vtMsg);
    if (tok === vtTok && vtAuto && !vtBusy) vtSpin();
  }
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
