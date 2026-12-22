// Nhom mini game. He so ghi la tong nhan lai (da gom chip dat).
const later = (id, ms, fn) => { const el = $(id); setTimeout(() => el.isConnected && fn(), still() ? 0 : ms); };

// ===== Tai Xiu Hai Nhip: mo vien dau, he so doi, duoc dat them roi mo hai vien con lai
const HN_RATE = .97;
// Xac suat ra Tai khi da biet vien dau (hai vien con lai tong >= 11 - d)
const hnTai = d => { let n = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) if (a + b + d >= 11) n++; return n / 36; };
const hnMul = (d, tai) => Math.floor(100 * HN_RATE / (tai ? hnTai(d) : 1 - hnTai(d))) / 100;
PLAY.hainhip = (msg = '') => {
  const g = w.live.hainhip, on = g && !g.done, m = tai => (on ? hnMul(g.d[0], tai) : 1.94).toFixed(2);
  const name = tai => tai ? 'Tài' : 'Xỉu';
  $('body').innerHTML = `<h2>Tài Xỉu Hai Nhịp</h2>${balance()}<div class="table">${[0, 1, 2].map(i => g && g.d[i] ? dieCube(g.d[i], '#0ea573', '#fff') : '<span class="hid">?</span>').join('')}</div>
    <p class="msg">${msg || (on ? `Viên đầu ra ${g.d[0]}. Đặt thêm hoặc mở luôn` : 'Nhịp 1: chọn Tài hoặc Xỉu')}</p>${g ? `<p>${g.bets.map((b, i) => `Nhịp ${i + 1}: ${name(b.tai)} ${fmt(b.n)} x${b.m.toFixed(2)}`).join(' · ')}</p>` : ''}${chipsRow()}
    <div class="acts"><button class="go" id="tai">Tài x${m(true)}</button><button class="go alt" id="xiu">Xỉu x${m(false)}</button>${on ? '<button class="go" id="open2">Mở luôn</button>' : ''}</div>
    <p class="rule">Tổng 11-18 là Tài, 3-10 là Xỉu, tính cả bộ ba. Mở viên đầu xong hệ số đổi theo, bạn được đặt thêm một lần ở cửa bất kỳ.</p>`;
  onStake(() => PLAY.hainhip(msg));
  const finish = () => {
    g.d.push(rnd(6) + 1, rnd(6) + 1);
    const sum = g.d[0] + g.d[1] + g.d[2], tai = sum >= 11;
    const bet = g.bets.reduce((s, b) => s + b.n, 0), back = g.bets.reduce((s, b) => s + (b.tai === tai ? Math.floor(b.n * b.m + 1e-6) : 0), 0);
    g.done = true; settle('hainhip', bet, back); PLAY.hainhip(`${sum} điểm, ${name(tai)}. ${outcome(back - bet)}`);
    reveal(1300, 'roll two', back - bet, bet);
  };
  const pick = tai => {
    const mul = on ? hnMul(g.d[0], tai) : 1.94;
    if (!pay(stake)) return PLAY.hainhip(need);
    if (on) { g.bets.push({ tai, n: stake, m: mul }); return finish(); }
    w.live.hainhip = { d: [rnd(6) + 1], bets: [{ tai, n: stake, m: mul }] }; save(); PLAY.hainhip(); reveal(1000, 'roll');
  };
  $('tai').onclick = () => pick(true); $('xiu').onclick = () => pick(false);
  if (on) $('open2').onclick = finish;
};

// ===== Xoc Dia: bon dong hai mat, dat nhieu cua. ok nhan so mat do
const XD = {
  chan: ['Chẵn', 1.9, n => n % 2 === 0], le: ['Lẻ', 1.9, n => n % 2 === 1],
  do3: ['3 đỏ 1 trắng', 3.8, n => n === 3], trang3: ['3 trắng 1 đỏ', 3.8, n => n === 1],
  do4: ['4 đỏ', 15, n => n === 4], trang4: ['4 trắng', 15, n => n === 0],
};
let xdBets = {};
PLAY.xocdia = (res = [1, 0, 1, 0], msg = 'Chạm vào cửa để đặt') => {
  const total = Object.values(xdBets).reduce((a, b) => a + b, 0);
  $('body').innerHTML = `<h2>Xóc Đĩa</h2>${balance()}<div class="table"><span class="plate">${res.map(r => `<i class="${r ? 'red' : ''}" role="img" aria-label="${r ? 'Đỏ' : 'Trắng'}"></i>`).join('')}<svg class="bowl" viewBox="0 0 160 110" aria-hidden="true">${puff('<path d="M6 88Q8 14 80 14t74 74Q80 112 6 88Z" fill="#3b4fd8"/><rect x="62" y="2" width="36" height="18" rx="9" fill="#ffc62e"/>')}<path d="M22 68q19-34 38 0t38 0 38 0" stroke="#ffe27a" stroke-width="5" fill="none"/></svg></span></div><p class="msg">${msg}</p>
    <div class="bc two">${Object.entries(XD).map(([k, [n, m]]) => `<button data-xd="${k}">${n} x${m}<small>${xdBets[k] ? fmt(xdBets[k]) : ''}</small></button>`).join('')}</div>${chipsRow()}
    <div class="acts"><button class="go" id="shake" ${total ? '' : 'disabled'}>Xóc (${fmt(total)})</button><button class="go alt" id="clear" ${total ? '' : 'disabled'}>Xóa đặt</button></div><p class="rule">Bốn đồng, mỗi đồng ra đỏ hoặc trắng. Chẵn hay Lẻ tính theo số mặt đỏ, 0 đỏ là Chẵn.</p>`;
  onStake(() => PLAY.xocdia(res, msg));
  document.querySelectorAll('[data-xd]').forEach(b => b.onclick = () => {
    if (total + stake > w.chip) return PLAY.xocdia(res, need);
    xdBets[b.dataset.xd] = (xdBets[b.dataset.xd] || 0) + stake; PLAY.xocdia(res, 'Đặt thêm hoặc bấm Xóc');
  });
  $('clear').onclick = () => { xdBets = {}; PLAY.xocdia(res); };
  $('shake').onclick = () => {
    if (!pay(total)) return PLAY.xocdia(res, need);
    const r = [1, 2, 3, 4].map(() => rnd(2)), n = r.reduce((a, b) => a + b, 0);
    const back = Object.entries(xdBets).reduce((s, [k, v]) => s + (XD[k][2](n) ? Math.round(v * XD[k][1]) : 0), 0);
    xdBets = {}; settle('xocdia', total, back);
    PLAY.xocdia(r, `${n} đỏ ${4 - n} trắng, ${n % 2 ? 'Lẻ' : 'Chẵn'}. ${outcome(back - total)}`);
    reveal(1700, 'shake', back - total, total);
  };
};

// ===== Poker Nam La: chia nam la, tra theo bang
const PK = [['Sảnh rồng', 1000], ['Thùng phá sảnh', 400], ['Tứ quý', 150], ['Cù lũ', 45], ['Thùng', 25], ['Sảnh', 15], ['Ba lá', 9], ['Hai đôi', 6], ['Đôi J trở lên', 2]];
// Tra ve vi tri trong PK, -1 la khong co gi
function pkRank(h) {
  const r = h.map(c => c[0]).sort((a, b) => a - b), cnt = {};
  r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
  const c = Object.values(cnt).sort((a, b) => b - a), flush = h.every(x => x[1] === h[0][1]);
  const wheel = r.join() === '2,3,4,5,14', str = c.length === 5 && (r[4] - r[0] === 4 || wheel);
  if (str && flush) return r[0] === 10 ? 0 : 1;
  if (c[0] === 4) return 2;
  if (c[0] === 3) return c[1] === 2 ? 3 : 6;
  if (flush) return 4;
  if (str) return 5;
  if (c[0] === 2) return c[1] === 2 ? 7 : Object.keys(cnt).some(k => cnt[k] === 2 && +k >= 11) ? 8 : -1;
  return -1;
}
PLAY.poker = (h = null, msg = 'Chọn mức rồi chia bài', hit = -1) => {
  $('body').innerHTML = `<h2>Poker Năm Lá</h2>${balance()}<div class="table hand">${(h || Array(5).fill(null)).map(cardSvg).join('')}</div><p class="msg">${msg}</p>${chipsRow()}
    <button class="go" id="deal">Chia bài</button><div class="pays">${PK.map(([n, m], i) => `<span class="${i === hit ? 'got' : ''}">${n}<b>x${m}</b></span>`).join('')}</div>`;
  onStake(() => PLAY.poker(h, msg, hit));
  $('deal').onclick = () => {
    if (!pay(stake)) return PLAY.poker(h, need);
    const c = deck().slice(0, 5), k = pkRank(c), back = k < 0 ? 0 : stake * PK[k][1];
    settle('poker', stake, back); PLAY.poker(c, `${k < 0 ? 'Không có bộ' : PK[k][0]}. ${outcome(back - stake)}`, k);
    reveal(1100, 'deal', back - stake, stake);
  };
};

// ===== Ruong Vinh Biec: 3x3, nam duong, ngoc trai thay moi hinh
const RV_BAG = Object.entries(RV).flatMap(([k, v]) => Array(v[1]).fill(k));
const RV_LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 4, 8], [6, 4, 2]];
// He so cua mot duong: ba hinh giong nhau, ngoc trai thay duoc hinh khac
const rvLine = l => { const s = l.filter(k => k !== 'trai'); return !s.length ? RV.trai[2] : s.every(k => k === s[0]) ? RV[s[0]][2] : 0; };
PLAY.ruong = (grid = ['song', 'oc', 'sanho', 'sao', 'trai', 'sao', 'sanho', 'oc', 'song'], msg = 'Chọn mức rồi quay', win = []) => {
  $('body').innerHTML = `<h2>Rương Vịnh Biếc</h2>${balance()}<div class="reel">${grid.map((k, i) => `<span class="${win.includes(i) ? 'got' : ''}" style="--c:${i % 3}">${rvIcon(k)}<em>${[1, 3, 0, 2, 4].map(j => rvIcon(Object.keys(RV)[(j + i) % 5])).join('')}</em></span>`).join('')}</div><p class="msg">${msg}</p>${chipsRow()}
    <button class="go" id="act">Quay</button><div class="pays">${Object.values(RV).map(([n, , m]) => `<span>3 ${n}<b>x${m}</b></span>`).join('')}</div>
    <p class="rule">Năm đường: ba hàng ngang và hai đường chéo. Mức đặt chia đều cho năm đường. Ngọc trai thay được mọi hình.</p>`;
  onStake(() => PLAY.ruong(grid, msg, win));
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.ruong(grid, need);
    const g = Array.from({ length: 9 }, () => RV_BAG[rnd(RV_BAG.length)]);
    const hit = RV_LINES.map(l => rvLine(l.map(i => g[i]))), back = hit.reduce((a, b) => a + b, 0) * stake / 5;
    settle('ruong', stake, back);
    PLAY.ruong(g, `${hit.filter(Boolean).length} đường trúng. ${outcome(back - stake)}`, RV_LINES.filter((l, i) => hit[i]).flat());
    reveal(1600, 'spin', back - stake, stake);
  };
};

// ===== Tha Bi: tam hang chot, chin o, ba muc
const TB = {
  em: ['Êm', [5, 2, 1.1, .9, .6, .9, 1.1, 2, 5]],
  vua: ['Vừa', [13, 2.8, 1.3, .7, .3, .7, 1.3, 2.8, 13]],
  gat: ['Gắt', [29, 4, 1.4, .3, .1, .3, 1.4, 4, 29]],
};
let tbLv = 'em';
PLAY.thabi = (at = -1, msg = 'Chọn mức rồi thả bi', path = null) => {
  const pay9 = TB[tbLv][1], x = (row, k) => 140 + (k - row / 2) * 30, y = row => 18 + row * 22;
  const pts = path && path.map((k, row) => [x(row, k), y(row) - 9]);
  $('body').innerHTML = `<h2>Thả Bi</h2>${path ? '<p>Chip: <b>...</b></p>' : balance()}<svg class="pegs" id="pegs" viewBox="0 0 280 226">${Array.from({ length: 8 }, (_, r) => Array.from({ length: r + 1 }, (_, k) => `<image href="assets/generated/trong/lop/tbchot.webp" x="${x(r, k) - 6}" y="${y(r) - 6}" width="12" height="12" class="peg"/>`).join('')).join('')}
    ${pay9.map((m, k) => `<g ${k === at && !path ? 'class="hit"' : ''}><rect x="${x(8, k) - 14}" y="198" width="28" height="22" rx="6" fill="${m >= 2 ? 'url(#gRuby)' : m >= 1 ? 'url(#gGold)' : 'url(#gSea)'}" stroke="#fff" stroke-opacity=".5"/><text x="${x(8, k)}" y="213" font-size="12" font-weight="800" text-anchor="middle" fill="${m >= 2 ? '#fff' : '#2a0a4a'}">${m}</text></g>`).join('')}
    ${pts ? `<g><circle r="17" fill="url(#gFire)"/><image href="assets/generated/trong/lop/tbbi.webp" x="-11" y="-11" width="22" height="22"/><animateMotion dur="1.6s" fill="freeze" path="M${pts[0].join(' ')}${pts.slice(1).map((p, i) => `Q${(p[0] + pts[i][0]) / 2 + (p[0] - pts[i][0]) * .3} ${pts[i][1] - 9} ${p.join(' ')}`).join('')}"/></g>` : at >= 0 ? `<circle cx="${x(8, at)}" cy="185" r="17" fill="url(#gFire)"/><image href="assets/generated/trong/lop/tbbi.webp" x="${x(8, at) - 11}" y="174" width="22" height="22"/>` : ''}</svg>
    <p class="msg">${msg}</p><div class="lv">${Object.entries(TB).map(([k, [n]]) => `<button data-lv="${k}" aria-pressed="${k === tbLv}" ${path ? 'disabled' : ''}>${n}</button>`).join('')}</div>${chipsRow()}
    <button class="go" id="act" ${path ? 'disabled' : ''}>Thả bi</button><p class="rule">Bi chạm chốt thì rẽ trái hoặc phải, cơ hội như nhau. Rơi ô nào nhận mức đặt nhân số trên ô. Mức Gắt có ô lớn hơn nhưng dễ thua hơn.</p>`;
  if (path) { document.querySelectorAll('[data-stake]').forEach(b => b.disabled = true); return; }
  onStake(() => PLAY.thabi(at, msg));
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { tbLv = b.dataset.lv; PLAY.thabi(); });
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.thabi(at, need);
    const p = [0]; for (let i = 0; i < 8; i++) p.push(p[i] + rnd(2));
    const bet = stake, back = Math.round(bet * pay9[p[8]]);
    // Chot chip ngay, dong cua so giua chung khong mat ket qua
    settle('thabi', bet, back);
    PLAY.thabi(p[8], 'Bi đang rơi...', p);
    const tk = still() ? 0 : setInterval(() => beep(rand(500, 900)), 170);
    setTimeout(() => clearInterval(tk), 1500);
    later('pegs', 1700, () => { PLAY.thabi(p[8], `Ô x${pay9[p[8]]}. ${outcome(back - bet)}`); celebrate(back - bet, bet); });
  };
};

// ===== Thuyen Vuot Song: moi con song co xac suat qua p, dung luc nao cung duoc
const TV = { em: ['Biển êm', .95], vua: ['Gợn sóng', .88], dong: ['Biển động', .75], bao: ['Giông bão', .6] };
const TV_MAX = 10;
const tvMul = (lv, n) => n ? Math.floor(100 * .96 / TV[lv][1] ** n) / 100 : 1;
let tvLv = 'vua';
PLAY.thuyen = (msg = '') => {
  const g = w.live.thuyen, on = g && !g.done, lv = on ? g.lv : tvLv, n = g && (on || g.lv === tvLv) ? g.n : 0, sunk = g && !on && g.sunk && g.lv === tvLv;
  const pot = on ? Math.floor(g.bet * tvMul(lv, n) + 1e-6) : 0, from = Math.max(0, Math.min(n - 1, TV_MAX - 4));
  const col = i => 28 + (i - from) * 56;
  $('body').innerHTML = `<h2>Thuyền Vượt Sóng</h2>${balance()}<svg class="sea" viewBox="0 0 280 130" role="img" aria-label="Đã qua ${n} con sóng"><rect width="280" height="130" fill="${{ em: '#2b6fd6', vua: '#4a2fae', dong: '#3a1a6e', bao: '#1d0f38' }[lv]}"/><circle cx="238" cy="28" r="46" fill="url(#gHalo)"/><image href="assets/generated/trong/lop/tvtrang.webp" x="218" y="8" width="40" height="40"/><path class="back" d="M-60 88${'q14-16 28 0t28 0'.repeat(7)}V130H-60Z" fill="#1c86d8" opacity=".6"/>
    ${[0, 1, 2, 3, 4].map(k => from + k).filter(i => i <= TV_MAX).map(i => `<path d="M${col(i) - 28} 92q14-14 28 0t28 0V130H${col(i) - 28}Z" fill="${i <= n ? 'url(#gSea)' : '#16307a'}" stroke="#fff" stroke-opacity=".35"/><text x="${col(i)}" y="118" font-size="13" font-weight="800" text-anchor="middle" fill="${i === n ? '#ffc24b' : '#cfeaea'}">${i ? 'x' + tvMul(lv, i).toFixed(2) : 'Bến'}</text>`).join('')}
    <g transform="translate(${col(n)} ${sunk ? 92 : 78}) rotate(${sunk ? 70 : 0})"><g class="boat"><image href="assets/generated/trong/lop/ththuyen.webp" x="-42" y="-56" width="84" height="84"/></g></g></svg>
    <p class="msg">${msg || (on ? (n ? `Đã qua ${n} sóng, đang giữ ${fmt(pot)} chip` : 'Thuyền đã rời bến, vượt con sóng đầu') : 'Chọn biển, chọn mức rồi ra khơi')}</p>
    ${on ? `<div class="acts"><button class="go" id="next">Vượt sóng</button><button class="go alt" id="take" ${n ? '' : 'disabled'}>Cập bến, lấy ${fmt(pot)}</button></div>` : `<div class="lv">${Object.entries(TV).map(([k, [t]]) => `<button data-lv="${k}" aria-pressed="${k === tvLv}">${t}</button>`).join('')}</div>${chipsRow()}<button class="go" id="sail">Ra khơi</button>`}
    <p class="rule">Mỗi con sóng ở ${TV[lv][0].toLowerCase()} có ${Math.round(TV[lv][1] * 100)}% qua được. Lật thuyền thì mất mức đặt. Qua đủ ${TV_MAX} sóng tự cập bến.</p>`;
  onStake(() => PLAY.thuyen(msg));
  document.querySelectorAll('[data-lv]').forEach(b => b.onclick = () => { tvLv = b.dataset.lv; PLAY.thuyen(); });
  const take = () => {
    const back = Math.floor(g.bet * tvMul(g.lv, g.n) + 1e-6);
    g.done = true; tvLv = g.lv; settle('thuyen', g.bet, back); PLAY.thuyen(`Cập bến sau ${g.n} sóng. ${outcome(back - g.bet)}`); celebrate(back - g.bet, g.bet);
  };
  if (on) {
    $('next').onclick = () => {
      if (rnd(100) < Math.round(TV[g.lv][1] * 100)) { g.n++; save(); if (g.n === TV_MAX) return take(); PLAY.thuyen(); return reveal(600, 'sail'); }
      g.done = g.sunk = true; tvLv = g.lv; settle('thuyen', g.bet, 0); PLAY.thuyen(`Sóng đánh lật thuyền. ${outcome(-g.bet)}`); reveal(700, 'sink', -g.bet, g.bet);
    };
    $('take').onclick = take;
  } else $('sail').onclick = () => {
    if (!pay(stake)) return PLAY.thuyen(need);
    w.live.thuyen = { bet: stake, lv: tvLv, n: 0 }; save(); PLAY.thuyen();
  };
};
