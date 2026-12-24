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

// ----- Hinh dung 3D bang assets/generated/nguon/taingoc.py (khung 100x100); chu THAY la chu that de con dich duoc -----
const NC_HINH = Object.fromEntries(['do', 'lam', 'luc', 'kiem', 'binh', 'trong', 'bi', 'ma', 'laban'].map(k => [k, `<image href="assets/generated/khongoc/lop/s_${k}.webp" width="100" height="100"/>`]));
NC_HINH.ma += '<text x="50" y="93" font-size="13" font-weight="900" text-anchor="middle" fill="#ffe9a6" stroke="#3a0408" stroke-width="2.5" stroke-linejoin="round" paint-order="stroke">THAY</text>';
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
