// Than Tai 3x3 (thantai): 9 o boc doc lap, 5 duong (3 ngang, 2 cheo), muc dat chia deu 5 duong.
// Tuong Than Tai thay moi hinh; duong co tuong thay hinh khac duoc nhan doi. Van chot bang rnd truoc khi dien.
const TN = { // [ten, trong so, he so cua mot duong]
  than: ['Thần Tài', 2, 200], nen: ['Thỏi vàng', 4, 36], coc: ['Cóc ngậm tiền', 5, 18], holo: ['Hồ lô ngọc', 7, 9], tien: ['Tiền cổ', 9, 5], quat: ['Quạt trầm', 11, 3],
};
const TN_GOC = Object.fromEntries(Object.entries(TN).map(([k, v]) => [k, v[2]]));
const TN_X2 = 2;
const TN_DUONG = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 4, 8], [6, 4, 2]];
const tnTui = () => Object.entries(TN).flatMap(([k, v]) => Array(v[1]).fill(k));
const TN_TUI = tnTui();
// He so cua mot duong ba o (0 la khong trung)
function tnDuong(l) {
  const s = l.filter(k => k !== 'than');
  if (!s.length) return TN.than[2];
  return s.every(k => k === s[0]) ? TN[s[0]][2] * (s.length < 3 ? TN_X2 : 1) : 0;
}
// Tong tra trung binh tinh dung: cac o doc lap nen bang trung binh cua mot duong
function tnRtp() {
  const N = TN_TUI.length;
  let s = 0;
  for (const a in TN) for (const b in TN) for (const c in TN) s += tnDuong([a, b, c]) * TN[a][1] * TN[b][1] * TN[c][1];
  return s / N ** 3;
}
function tnVan(bet, r = rnd) {
  const grid = Array.from({ length: 9 }, () => TN_TUI[r(TN_TUI.length)]);
  const he = TN_DUONG.map(l => tnDuong(l.map(i => grid[i])));
  return { grid, he, total: tron(he.reduce((a, b) => a + b, 0) * bet / 5) };
}

// ----- Hinh dung 3D bang assets/generated/nguon/taingoc.py (khung 100x100) -----
const TN_HINH = Object.fromEntries(Object.keys(TN).map(k => [k, `<image href="assets/generated/thantai/lop/s_${k}.webp" width="100" height="100"/>`]));
const tnIcon = k => `<svg viewBox="0 0 100 100" role="img" aria-label="${TN[k][0]}">${TN_HINH[k]}</svg>`;

const tnCu = { grid: ['coc', 'nen', 'holo', 'tien', 'than', 'quat', 'holo', 'nen', 'coc'] };
const tnSo = x => String(+x.toFixed(2)).replace('.', ',');
const tnLuat = () => {
  const p = typeof TILE === 'object' ? TILE.nay.thantai : undefined;
  return `Tổng trả về lý thuyết ${p === undefined ? '' : 'khoảng '}${tnSo(p ?? Math.round(tnRtp() * 1000) / 10)}%. Mỗi ô bốc ngẫu nhiên độc lập.`;
};
PLAY.thantai = (msg = 'Chọn mức rồi quay', duong = []) => {
  const g = tnCu.grid, sang = new Set(duong.flatMap(i => TN_DUONG[i])), keys = Object.keys(TN);
  $('body').innerHTML = `<h2>Thần Tài 3x3</h2>${balance()}<div class="tn-may"><div class="tn-khung">${g.map((k, i) => `<span class="tn-o ${sang.has(i) ? 'got' : sang.size ? 'mo' : ''}" style="--c:${i % 3}">${tnIcon(k)}<i aria-hidden="true">${[1, 4, 2, 5, 3, 0].map(j => tnIcon(keys[(j + i) % keys.length])).join('')}</i></span>`).join('')}</div>
      <svg class="tn-duong" viewBox="0 0 300 300" preserveAspectRatio="none" aria-hidden="true">${duong.map(i => { const l = TN_DUONG[i]; return `<path pathLength="1" d="M${[l[0], l[2]].map(o => `${o % 3 * 100 + 50} ${Math.floor(o / 3) * 100 + 50}`).join('L')}"/>`; }).join('')}</svg></div>
    <p class="msg" role="status">${msg}</p>${chipsRow()}<button class="go" id="act">Quay</button>
    <div class="pays">${keys.map(k => `<span><em>${tnIcon(k)}3 ${TN[k][0]}</em><b>x${tnSo(TN[k][2])}</b></span>`).join('')}</div>
    <p class="rule">Năm đường: ba hàng ngang và hai đường chéo. Mức đặt chia đều cho năm đường. Tượng Thần Tài thay được mọi hình, đường có Thần Tài thay hình được nhân đôi.</p><p class="rule">${tnLuat()}</p>`;
  onStake(() => PLAY.thantai(msg, duong));
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.thantai(need);
    const v = tnVan(stake), bet = stake;
    settle('thantai', bet, v.total);
    tnDien(v, bet);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function tnDien(v, bet) {
    const net = v.total - bet, trung = v.he.map((h, i) => h ? i : -1).filter(i => i >= 0);
    tnCu.grid = v.grid;
    PLAY.thantai(`${trung.length ? `${trung.length} đường trúng` : 'Chưa trúng'}. ${outcome(net)}`, trung);
    hdChip(hdChon(), '.tn-may', { n: 3, ms: 260, nay: false });
    hdDien(1150, 'hd-tnspin', net, bet, () => {
      if (net <= 0) return;
      [...new Set(trung.flatMap(i => TN_DUONG[i]))].forEach((o, i) => hdNo(`.tn-o:nth-child(${o + 1})`, { n: 8, luc: 56, cho: i * 45, vong: false }));
      hdChip('.tn-may', HD_VI, { n: 8 });
    });
    if (!hdTat()) [0, 1, 2].forEach(c => hdSau(480 + c * 250, () => { window.sfx?.('stop', c); hdRung('.tn-may', 4, 160); }));
}

ART.thantai = () => halo(80, 58, 80) + [['nen', 2, 66, 62], ['coc', 96, 66, 62]].map(([k, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${TN_HINH[k]}</g>`).join('')
  + `<g transform="translate(30 4)">${TN_HINH.than}</g>` + coin(62, 114, 12) + coin(98, 116, 10, 14) + spark(24, 28, 8) + spark(140, 22, 9);

// Quan tri doi ti le: nhan ca bang tra cung mot so (g/tile.js)
if (typeof TILE === 'object') {
  TILE.TRO.thantai = {
    dat(L) {
      for (const k in TN) TN[k][2] = TN_GOC[k];
      if (!L) return;
      const x = L / tnRtp();
      for (const k in TN) { const m = TN_GOC[k] * x; TN[k][2] = m >= 100 ? Math.round(m) : m >= 20 ? Math.round(m * 10) / 10 : Math.round(m * 100) / 100; }
    },
    cua: () => [['Mỗi đường', tnRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}

// Canh song o trang chu cho cac tro trong tep rieng (thantai, khongoc, demla): nen, quang sang, cac lop hinh nhun va lac
function tmCanh(s, [nen, ...lop]) {
  ssCanh(s, nen, .2);
  const x = s.cx, y = s.H * (s.rong ? .5 : .43), h = s.rong ? s.H * 1.15 : Math.min(s.W, s.H) * .96;
  ssSang(s.c, x, y - h * .1, h * .55, '#ffd45a', .26 + .14 * Math.sin(s.t * 3));
  lop.forEach((p, i) => ssAnh(s.c, p, x, y + Math.sin(s.t * (2.4 + i * .4) + i * 1.9) * h * .022, h * (1 + Math.sin(s.t * 3.1 + i) * .014), Math.sin(s.t * 1.8 + i * 2) * .03));
  ssMua(s, s.rong ? 12 : 5, s.u * .08);
}
if (typeof SS_CANHS === 'object') SS_CANHS.thantai = s => tmCanh(s, ['thantai/nen', 'thantai/tuong', 'thantai/vang', 'thantai/coc']);
