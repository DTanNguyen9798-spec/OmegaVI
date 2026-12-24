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

// ----- Hinh tu ve (khung 100x100) -----
const tnG = (id, ...m) => `<linearGradient id="${id}" x1="0" y1="0" x2="${id === 'tnVang' ? '.3' : '0'}" y2="1">${m.map((c, i) => `<stop offset="${i / (m.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
document.body?.insertAdjacentHTML?.('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${tnG('tnVang', '#fff7cf', '#f2c14e', '#b87a12', '#6e4206', '#e7b445')}${tnG('tnNgoc', '#c9f7df', '#37b487', '#0d6b52', '#06382c')}${tnG('tnDo', '#e8564a', '#a3121c', '#4c030a')}${tnG('tnGo', '#b9824a', '#6b3f1c', '#2e1606')}${tnG('tnDa', '#ffe2c0', '#d99a6c', '#a4603c')}</defs></svg>`);
const tnBong = '<ellipse cx="50" cy="90" rx="34" ry="5" fill="#000" opacity=".45"/>';
const TN_HINH = {
  than: `<circle cx="50" cy="48" r="42" fill="url(#tnDo)" stroke="url(#tnVang)" stroke-width="4"/><circle cx="50" cy="48" r="36" fill="none" stroke="#f2c14e" stroke-width=".8" stroke-dasharray="2 3"/>
    <path d="M14 33Q30 26 34 30L32 38Q22 36 14 33ZM86 33Q70 26 66 30L68 38Q78 36 86 33Z" fill="url(#tnVang)"/><path d="M31 31Q32 10 50 10T69 31Z" fill="url(#tnVang)" stroke="#5a3404"/><circle cx="50" cy="21" r="5" fill="url(#tnNgoc)" stroke="#fff3c0"/><rect x="29" y="29" width="42" height="8" rx="3" fill="url(#tnVang)" stroke="#5a3404"/>
    <ellipse cx="50" cy="49" rx="18" ry="16" fill="url(#tnDa)"/><path d="M38 44q5-4 9 0M53 44q4-4 9 0" stroke="#3a1c08" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M41 48q2.500 2 5 0M54 48q2.500 2 5 0" stroke="#2a1204" stroke-width="2" fill="none"/><path d="M47 49q3 8 6 0" stroke="#8a4a2a" stroke-width="1.500" fill="none"/>
    <path d="M33 54Q42 52 50 56 58 52 67 54 68 74 58 80 56 70 54 82 50 88 46 82 44 70 42 80 32 74 33 54Z" fill="#f4efe4" stroke="#b9ad96"/><path d="M42 59q8 6 16 0-8 2-16 0Z" fill="#8e1a1a"/>`,
  nen: `${tnBong}<path d="M6 52Q14 40 26 52 34 30 50 28T74 52Q86 40 94 52 90 78 70 84H30Q10 78 6 52Z" fill="url(#tnVang)" stroke="#5a3404" stroke-width="1.500"/><path d="M26 52Q50 68 74 52" stroke="#6e4206" stroke-width="2.500" fill="none"/><ellipse cx="50" cy="46" rx="17" ry="14" fill="url(#tnVang)" stroke="#8a5a0a"/><path d="M12 54Q20 74 36 79" stroke="#fff7cf" stroke-width="3" fill="none" opacity=".8" stroke-linecap="round"/><ellipse cx="44" cy="39" rx="7" ry="4" transform="rotate(-25 44 39)" fill="#fff" opacity=".7"/>`,
  coc: `${tnBong}<path d="M14 82Q8 58 26 46 30 30 50 30T74 46Q92 58 86 82 70 90 50 86 30 90 14 82Z" fill="url(#tnNgoc)" stroke="#04261e" stroke-width="1.500"/><circle cx="32" cy="36" r="11" fill="url(#tnNgoc)" stroke="#04261e"/><circle cx="68" cy="36" r="11" fill="url(#tnNgoc)" stroke="#04261e"/><circle cx="32" cy="35" r="5.500" fill="#f2c14e"/><circle cx="68" cy="35" r="5.500" fill="#f2c14e"/><ellipse cx="32" cy="35" rx="1.600" ry="4.500" fill="#170a00"/><ellipse cx="68" cy="35" rx="1.600" ry="4.500" fill="#170a00"/>
    <path d="M24 56Q50 70 76 56" stroke="#04261e" stroke-width="2.500" fill="none"/><circle cx="50" cy="66" r="13" fill="url(#tnVang)" stroke="#5a3404" stroke-width="1.500"/><rect x="46" y="62" width="8" height="8" fill="#3a2202"/><path d="M22 82q-8 4-12 2M78 82q8 4 12 2M28 86l-4 6M72 86l4 6" stroke="#0d6b52" stroke-width="4" stroke-linecap="round"/><g fill="#06382c"><circle cx="22" cy="68" r="2.500"/><circle cx="78" cy="68" r="2.500"/><circle cx="50" cy="42" r="2"/><circle cx="42" cy="48" r="1.500"/><circle cx="60" cy="46" r="1.800"/></g>`,
  holo: `${tnBong}<path d="M50 14c10 0 15 8 14 16-1 6-6 8-4 12 16 4 22 16 20 27-3 14-15 19-30 19S23 83 20 69c-2-11 4-23 20-27 2-4-3-6-4-12-1-8 4-16 14-16Z" fill="url(#tnNgoc)" stroke="#04261e" stroke-width="1.500"/><path d="M37 41q13 7 26 0l1 6q-14 7-28 0Z" fill="url(#tnDo)" stroke="#f2c14e"/><path d="M50 48q-10 10-8 20M50 48q8 8 6 18" stroke="#c81e2a" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="45" y="6" width="10" height="10" rx="2" fill="url(#tnVang)"/><ellipse cx="33" cy="62" rx="4" ry="11" transform="rotate(18 33 62)" fill="#fff" opacity=".55"/><ellipse cx="42" cy="26" rx="2.500" ry="6" transform="rotate(20 42 26)" fill="#fff" opacity=".6"/>`,
  tien: `${tnBong}<circle cx="50" cy="50" r="38" fill="url(#tnVang)" stroke="#5a3404" stroke-width="2"/><circle cx="50" cy="50" r="32" fill="none" stroke="#6e4206" stroke-width="2.500"/><rect x="39" y="39" width="22" height="22" fill="#22100a" stroke="#fff3c0" stroke-width="2"/><g fill="#5a3404" font-family="serif" font-weight="700" font-size="15" text-anchor="middle"><text x="50" y="34">招</text><text x="50" y="77">寶</text><text x="28" y="55">財</text><text x="72" y="55">進</text></g><path d="M20 40A33 33 0 0 1 46 18" stroke="#fff" stroke-width="3" opacity=".6" fill="none" stroke-linecap="round"/>`,
  quat: `${tnBong}<path d="M50 84 7 42Q24 12 50 12T93 42Z" fill="url(#tnGo)" stroke="#f2c14e" stroke-width="2"/><path d="M13 42Q28 19 50 19T87 42" fill="none" stroke="url(#tnVang)" stroke-width="4"/><path d="M50 84 17 37M50 84 28 25M50 84 39 19M50 84V17M50 84 61 19M50 84 72 25M50 84 83 37" stroke="#e7b445" stroke-width="1" opacity=".7"/><path d="M38 40q12-12 24 0-12 12-24 0Z" fill="url(#tnDo)" stroke="#f2c14e"/><circle cx="50" cy="84" r="5" fill="url(#tnVang)" stroke="#5a3404"/><path d="M50 89v9M47 90l-3 8M53 90l3 8" stroke="#c81e2a" stroke-width="2"/>`,
};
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
