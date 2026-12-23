// Kho Ngoc Co (khongoc): 5 cot x 3 o, 243 cach trung: hinh lien tiep tu cot trai, khong can thang hang.
// Mat na ngoc (chi o ba cot giua) thay moi hinh tru La ban. La ban tra theo so luong o bat ky.
// Moi o boc doc lap, van chot bang rnd truoc khi dien nen tong tra tinh dung duoc (ncRtp).
const NC = { // [ten, trong so, [he so 3 cot, 4 cot, 5 cot] theo don vi muc dat / 20]
  bi: ['Ngọc bích', 5, [18, 52, 190]], trong: ['Trống đồng', 6, [13, 36, 120]], binh: ['Đỉnh đồng', 7, [10, 26, 80]], kiem: ['Cổ kiếm', 8, [8, 18, 60]],
  do: ['Hồng ngọc', 10, [4, 10, 32]], lam: ['Lam ngọc', 11, [4, 9, 26]], luc: ['Lục ngọc', 12, [3, 8, 24]],
};
const NC_MA = ['Mặt nạ ngọc', 3], NC_LABAN = ['La bàn cổ', 2, { 3: 4, 4: 15, 5: 80 }]; // La ban: nhan voi ca muc dat
const NC_TEN = { ...Object.fromEntries(Object.entries(NC).map(([k, v]) => [k, v[0]])), ma: NC_MA[0], laban: NC_LABAN[0] };
const NC_GOC = { p: Object.fromEntries(Object.entries(NC).map(([k, v]) => [k, [...v[2]]])), sc: { ...NC_LABAN[2] } };
const ncGiua = c => c > 0 && c < 4;
const NC_TUI = [0, 1, 2, 3, 4].map(c => [...Object.entries(NC).flatMap(([k, v]) => Array(v[1]).fill(k)), ...Array(NC_LABAN[1]).fill('laban'), ...Array(ncGiua(c) ? NC_MA[1] : 0).fill('ma')]);

// grid[cot][hang]. Tra ve cac hinh trung { k, n cot, cach, don vi }, so la ban va tong don vi (muc dat / 20)
function ncXet(grid) {
  const trung = [];
  for (const k in NC) {
    let n = 0, cach = 1;
    while (n < 5) { const m = grid[n].filter(x => x === k || x === 'ma').length; if (!m) break; cach *= m; n++; }
    if (n >= 3) trung.push({ k, n, cach, dv: NC[k][2][n - 3] * cach });
  }
  const sc = grid.flat().filter(x => x === 'laban').length, scDv = sc >= 3 ? NC_LABAN[2][Math.min(sc, 5)] * 20 : 0;
  return { trung, sc, scDv, dv: trung.reduce((s, x) => s + x.dv, scDv) };
}
// Tong tra trung binh, tinh dung: cac cot doc lap, so o khop moi cot trung binh 3q, cot sau chuoi khong khop (1-q)^3
function ncRtp() {
  let e = 0;
  const q = (c, k) => (NC[k][1] + (ncGiua(c) ? NC_MA[1] : 0)) / NC_TUI[c].length;
  for (const k in NC) for (let n = 3; n <= 5; n++) {
    let x = NC[k][2][n - 3] / 20;
    for (let c = 0; c < n; c++) x *= 3 * q(c, k);
    if (n < 5) x *= (1 - q(n, k)) ** 3;
    e += x;
  }
  let pb = [1]; // phan bo so la ban tren 15 o
  for (let c = 0; c < 5; c++) for (let h = 0; h < 3; h++) { const r = NC_LABAN[1] / NC_TUI[c].length; const m = Array(pb.length + 1).fill(0); pb.forEach((v, i) => { m[i] += v * (1 - r); m[i + 1] += v * r; }); pb = m; }
  return pb.reduce((s, v, n) => s + (n >= 3 ? v * NC_LABAN[2][Math.min(n, 5)] : 0), e);
}
function ncVan(bet, r = rnd) {
  const grid = NC_TUI.map(t => [0, 1, 2].map(() => t[r(t.length)]));
  const x = ncXet(grid);
  return { grid, ...x, total: tron(x.dv * bet / 20) };
}

// ----- Hinh tu ve (khung 100x100) -----
const ncG = (id, ...m) => `<linearGradient id="${id}" x1="0" y1="0" x2=".4" y2="1">${m.map((c, i) => `<stop offset="${i / (m.length - 1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
document.body?.insertAdjacentHTML?.('beforeend', `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${ncG('ncVang', '#fff5c8', '#e8b64a', '#8a5a0c', '#d9a53c')}${ncG('ncNgoc', '#d8fbe6', '#4bbd8e', '#12705a', '#063a2e')}${ncG('ncDong', '#e6c79a', '#9a7240', '#4f3318', '#2a1808')}${ncG('ncRi', '#9fd8c4', '#3f8a78', '#1c4a44')}${ncG('ncThep', '#ffffff', '#b9c6d2', '#5a6a7a', '#c8d4de')}</defs></svg>`);
const ncBong = '<ellipse cx="50" cy="91" rx="32" ry="5" fill="#000" opacity=".5"/>';
// Vien ngoc cat mai: nen, cac mat sang toi, mat ban giua
const ncDa = (ngoai, trong, sang, mau, toi) => `${ncBong}<path d="${ngoai}" fill="${mau}" stroke="${toi}" stroke-width="2"/><path d="${trong}" fill="${sang}" opacity=".85"/>`;
const NC_HINH = {
  do: `${ncDa('M50 8 84 28V72L50 92 16 72V28Z', 'M50 26 68 37V63L50 74 32 63V37Z', '#ff7a80', '#b30f26', '#4a0008')}<path d="M50 8 84 28 68 37 50 26Z" fill="#e8384a"/><path d="M50 8 16 28 32 37 50 26Z" fill="#ff9aa0"/><path d="M84 72 50 92V74L68 63Z" fill="#6e0414"/><path d="M16 72 50 92V74L32 63Z" fill="#8a0a1c"/><path d="M36 38 48 31" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  lam: `${ncDa('M30 12H70L90 34 50 92 10 34Z', 'M34 24H66L76 36H24Z', '#8fd0ff', '#1557b8', '#031a4a')}<path d="M10 34H34L50 92Z" fill="#2f7fe0"/><path d="M90 34H66L50 92Z" fill="#0b3a86"/><path d="M34 34H66L50 92Z" fill="#1c66cc"/><path d="M30 12 24 36 10 34Z" fill="#63aef5"/><path d="M36 20h18" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
  luc: `${ncDa('M30 10H70L86 26V74L70 90H30L14 74V26Z', 'M36 24H64L72 32V68L64 76H36L28 68V32Z', '#5ae0a0', '#0c7a4a', '#02301c')}<path d="M30 10H70L64 24H36ZM14 26 30 10l6 14-8 8Z" fill="#8af0c0"/><path d="M86 74 70 90H30l6-14h28l8-8Z" fill="#054a2c"/><path d="M36 34V62M42 30h16" stroke="#d8ffe8" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
  kiem: `${ncBong}<g transform="rotate(38 50 50)"><path d="M50 2 58 14V62H42V14Z" fill="url(#ncThep)" stroke="#27323c" stroke-width="1.500"/><path d="M50 8V60" stroke="#46566a" stroke-width="2"/><path d="M30 62Q50 56 70 62L66 70Q50 65 34 70Z" fill="url(#ncVang)" stroke="#4a2c02"/><rect x="45" y="68" width="10" height="20" rx="3" fill="#3a1608"/><path d="M45 72l10 4M45 78l10 4" stroke="#e8b64a" stroke-width="1.500"/><circle cx="50" cy="92" r="6" fill="url(#ncNgoc)" stroke="#e8b64a" stroke-width="2"/></g>`,
  binh: `${ncBong}<path d="M22 34H78L72 68Q50 80 28 68Z" fill="url(#ncDong)" stroke="#1c0e02" stroke-width="1.500"/><path d="M18 26H82V36H18Z" fill="url(#ncDong)" stroke="#1c0e02"/><path d="M28 26V14H38V26M62 26V14H72V26" fill="none" stroke="url(#ncDong)" stroke-width="5"/><path d="M30 68 24 90H34L40 74ZM70 68 76 90H66L60 74ZM46 76V90H54V76Z" fill="url(#ncDong)" stroke="#1c0e02"/><path d="M28 44H72" stroke="url(#ncRi)" stroke-width="3"/><path d="M34 52h10v8h-6v-4M66 52H56v8h6v-4" stroke="#f0d494" stroke-width="2" fill="none"/><circle cx="50" cy="57" r="4" fill="#f0d494"/><path d="M28 39 34 64" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/>`,
  trong: `${ncBong}<circle cx="50" cy="49" r="41" fill="url(#ncDong)" stroke="#1c0e02" stroke-width="2"/><circle cx="50" cy="49" r="34" fill="url(#ncRi)" opacity=".55"/><circle cx="50" cy="49" r="34" fill="none" stroke="#f0d494" stroke-width="1.500"/><circle cx="50" cy="49" r="26" fill="none" stroke="#f0d494" stroke-width="3" stroke-dasharray="1.500 3.500"/><circle cx="50" cy="49" r="19" fill="none" stroke="#f0d494" stroke-width="1"/><path d="${Array.from({ length: 24 }, (_, i) => { const a = i * Math.PI / 12, d = i % 2 ? 6 : 17; return `${i ? 'L' : 'M'}${(50 + d * Math.cos(a)).toFixed(1)} ${(49 + d * Math.sin(a)).toFixed(1)}`; }).join('')}Z" fill="#f7dfa0" stroke="#5a3a08" stroke-width=".8"/><path d="M19 34A35 35 0 0 1 42 15" stroke="#fff" stroke-width="3" fill="none" opacity=".55" stroke-linecap="round"/>`,
  bi: `${ncBong}<path fill-rule="evenodd" d="M50 9a40 40 0 1 1 0 80 40 40 0 1 1 0-80ZM50 36a13 13 0 1 0 0 26 13 13 0 1 0 0-26Z" fill="url(#ncNgoc)" stroke="#032a20" stroke-width="2"/><circle cx="50" cy="49" r="17" fill="none" stroke="url(#ncVang)" stroke-width="3.500"/><circle cx="50" cy="49" r="34" fill="none" stroke="#bff5da" stroke-width="1" opacity=".7"/>${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<path d="M${(50 + 25 * Math.cos(a)).toFixed(1)} ${(49 + 25 * Math.sin(a)).toFixed(1)}q5 -4 6 2q-4 3 -6 -2" stroke="#d8fbe6" stroke-width="1.600" fill="none"/>`; }).join('')}<path d="M18 36A35 35 0 0 1 38 17" stroke="#fff" stroke-width="4" fill="none" opacity=".75" stroke-linecap="round"/>`,
  ma: `<circle cx="50" cy="50" r="46" fill="url(#gHalo)" opacity=".5"/><path d="M50 6C66 10 84 14 86 30 90 56 74 84 50 94 26 84 10 56 14 30 16 14 34 10 50 6Z" fill="url(#ncNgoc)" stroke="url(#ncVang)" stroke-width="4"/><path d="M50 8V34M34 14l6 18M66 14l-6 18" stroke="url(#ncVang)" stroke-width="3" fill="none"/><path d="M22 40Q32 30 45 41 34 50 22 40ZM78 40Q68 30 55 41 66 50 78 40Z" fill="#021a12" stroke="#e8b64a" stroke-width="2"/><circle cx="34" cy="41" r="3" fill="#ffe27a"/><circle cx="66" cy="41" r="3" fill="#ffe27a"/><path d="M50 40 44 62H56Z" fill="#0d6b52" stroke="#032a20"/><path d="M32 72Q50 64 68 72 60 84 50 84T32 72Z" fill="#05261c" stroke="#e8b64a" stroke-width="2"/><path d="M38 72v5M46 70v6M54 70v6M62 72v5" stroke="#eafff4" stroke-width="3"/><rect x="24" y="88" width="52" height="11" rx="5" fill="#3a1406" stroke="#e8b64a"/><text x="50" y="96.5" font-size="9" font-weight="800" text-anchor="middle" fill="#ffe9a6">THAY</text>`,
  laban: `${ncBong}<circle cx="50" cy="48" r="42" fill="url(#ncVang)" stroke="#4a2c02" stroke-width="2"/><circle cx="50" cy="48" r="33" fill="#1a1206" stroke="#fff3c0" stroke-width="1.500"/><circle cx="50" cy="48" r="27" fill="none" stroke="#c99a3f" stroke-width="5" stroke-dasharray="1.500 5.600"/><path d="M50 17 57 48H43Z" fill="#d3202c"/><path d="M50 79 43 48H57Z" fill="#dfe8f0"/><circle cx="50" cy="48" r="6" fill="url(#ncVang)" stroke="#4a2c02"/><g fill="#f7dfa0" font-size="10" font-weight="800" text-anchor="middle" font-family="serif"><text x="22" y="52">T</text><text x="78" y="52">Đ</text></g><path d="M16 34A36 36 0 0 1 36 15" stroke="#fff" stroke-width="3" fill="none" opacity=".65" stroke-linecap="round"/>`,
};
const ncIcon = k => `<svg viewBox="0 0 100 100" role="img" aria-label="${NC_TEN[k]}">${NC_HINH[k]}</svg>`;

const ncCu = { grid: [['bi', 'luc', 'kiem'], ['do', 'ma', 'lam'], ['binh', 'laban', 'trong'], ['lam', 'trong', 'do'], ['kiem', 'bi', 'luc']] };
const ncSo = x => String(+x.toFixed(2)).replace('.', ',');
// O nam trong mot chuoi trung (de to sang)
const ncSang = v => new Set(v ? [...v.trung.flatMap(t => Array.from({ length: t.n }, (_, c) => v.grid[c].map((x, h) => x === t.k || x === 'ma' ? `${c}-${h}` : '').filter(Boolean)).flat()),
  ...(v.scDv ? v.grid.flatMap((col, c) => col.map((x, h) => x === 'laban' ? `${c}-${h}` : '').filter(Boolean)) : [])] : []);
const ncBang = () => {
  const u = stake / 20;
  return `<div class="nc-bang">${Object.keys(NC).map(k => `<span>${ncIcon(k)}<em>${NC[k][0]}</em><b>${NC[k][2].map(x => fmt(+(x * u).toFixed(2))).join(' · ')}</b></span>`).join('')}
    <span>${ncIcon('laban')}<em>${NC_LABAN[0]}</em><b>${[3, 4, 5].map(n => fmt(+(NC_LABAN[2][n] * stake).toFixed(2))).join(' · ')}</b></span></div>`;
};
const ncLuat = () => {
  const p = typeof TILE === 'object' ? TILE.nay.khongoc : undefined;
  return `Tổng trả về lý thuyết ${p === undefined ? '' : 'khoảng '}${ncSo(p ?? Math.round(ncRtp() * 1000) / 10)}%. Mỗi ô bốc ngẫu nhiên độc lập.`;
};
PLAY.khongoc = (msg = 'Chọn mức rồi quay', v = null) => {
  const g = ncCu.grid, sang = ncSang(v), keys = Object.keys(NC_HINH);
  $('body').innerHTML = `<h2>Kho Ngọc Cổ</h2>${balance()}<div class="nc-may"><p class="nc-nhan">243 cách trúng</p><div class="nc-khung">${g.map((col, c) => `<div class="nc-cot" style="--c:${c}">${col.map((k, h) => `<span class="nc-o ${sang.has(`${c}-${h}`) ? 'got' : sang.size ? 'mo' : ''}">${ncIcon(k)}</span>`).join('')}<i aria-hidden="true">${[0, 3, 5, 1, 7, 2].map(j => ncIcon(keys[(j + c * 2) % keys.length])).join('').repeat(2)}</i></div>`).join('')}</div></div>
    <p class="msg" role="status">${msg}</p>${chipsRow()}<button class="go" id="act">Quay</button>
    <p class="rule">Chip nhận cho một cách trúng ở mức đặt ${fmt(stake)}, với 3 · 4 · 5 cột liền nhau:</p>${ncBang()}
    <p class="rule">Hình giống nhau ở các cột liền nhau tính từ trái là trúng, ở hàng nào cũng được. Số cách bằng số ô khớp của từng cột nhân với nhau, các hình cộng dồn. Mặt nạ ngọc chỉ ra ở ba cột giữa và thay mọi hình trừ La bàn. La bàn tính ở ô bất kỳ, 3 · 4 · 5 cái trở lên.</p><p class="rule">${ncLuat()}</p>`;
  onStake(() => PLAY.khongoc(msg, v));
  $('act').onclick = () => {
    if (!pay(stake)) return PLAY.khongoc(need);
    const r = ncVan(stake), bet = stake;
    settle('khongoc', bet, r.total);
    ncDien(r, bet);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function ncDien(r, bet) {
    const net = r.total - bet;
    ncCu.grid = r.grid;
    const loi = [...r.trung.map(t => `${NC[t.k][0]} ${t.n} cột × ${t.cach}`), ...(r.scDv ? [`${r.sc} La bàn`] : [])];
    PLAY.khongoc(`${loi.length ? loi.join(', ') : 'Chưa trúng'}. ${outcome(net)}`, r);
    hdChip(hdChon(), '.nc-may', { n: 3, ms: 260, nay: false });
    hdDien(1300, 'hd-ncspin', net, bet, () => {
      if (net <= 0) return;
      [...document.querySelectorAll('.nc-o.got')].slice(0, 10).forEach((e, i) => hdNo(e, { n: 6, luc: 48, cho: i * 35, vong: false }));
      hdChip('.nc-may', HD_VI, { n: 8 });
    });
    if (!hdTat()) [0, 1, 2, 3, 4].forEach(c => hdSau(420 + c * 180, () => { window.sfx?.('stop', Math.min(2, c)); hdRung('.nc-may', 3, 130); }));
}

ART.khongoc = () => halo(80, 60, 80) + [['do', 6, 68, 52], ['lam', 104, 70, 50]].map(([k, x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s / 100})">${NC_HINH[k]}</g>`).join('')
  + `<g transform="translate(30 6)">${NC_HINH.ma.replace('>THAY<', '><')}</g>` + coin(66, 116, 11) + coin(96, 114, 10, 14) + spark(24, 26, 9) + spark(138, 30, 8);

// Quan tri doi ti le: nhan ca bang tra cung mot so (g/tile.js)
if (typeof TILE === 'object') {
  TILE.TRO.khongoc = {
    dat(L) {
      for (const k in NC) NC[k][2] = [...NC_GOC.p[k]];
      Object.assign(NC_LABAN[2], NC_GOC.sc);
      if (!L) return;
      const x = L / ncRtp(), lam = m => m >= 100 ? Math.round(m) : m >= 20 ? Math.round(m * 10) / 10 : Math.round(m * 100) / 100;
      for (const k in NC) NC[k][2] = NC_GOC.p[k].map(m => lam(m * x));
      for (const n in NC_GOC.sc) NC_LABAN[2][n] = lam(NC_GOC.sc[n] * x);
    },
    cua: () => [['Mỗi ván', ncRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}

if (typeof SS_CANHS === 'object') SS_CANHS.khongoc = s => tmCanh(s, ['khongoc/nen', 'khongoc/mat', 'khongoc/do', 'khongoc/lam']);
