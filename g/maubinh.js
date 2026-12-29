// Mau Binh (maubinh): ban va nha cai moi ben 13 la, xep thanh chi dau 3 la, chi giua 5 la, chi cuoi 5 la (chi sau khong duoc yeu hon chi truoc).
// So tung chi voi nha cai, bang nhau tinh nha cai an; tra theo so chi an duoc (MB_TRA, tinh ca von). Nha cai xep theo luat co dinh, chi nhin bai cua no,
// nen nguoi choi gioi nhat tinh dung duoc cach xep tot nhat cho tung tay bai, va do duoc duoi 100% (test/maubinh-do.js). Doi MB_TRA hay MB_DIEM phai do lai.
// So chot 25/12/2026 (32 dot, 160.000 tay): nguoi gioi nhat thu 96,82% ±0,19, xep bang nut goi y 93,00% ±0,20.
const MB_TRA = [0, 60, 120, 210]; // phan tram muc dat theo so chi an 0..3, lam tron xuong
const MB_LOAI = ['Mậu thầu', 'Đôi', 'Hai đôi', 'Ba lá', 'Sảnh', 'Thùng', 'Cù lũ', 'Tứ quý', 'Thùng phá sảnh'];
// Suc mot chi (3 hoac 5 la): loai, roi tung bac tu quan trong nhat, moi thu 4 bit; so duoc ca chi 3 la voi chi 5 la. A 2 3 4 5 la sanh nho nhat
const mbDem = new Uint8Array(15);
function mbXet(h) {
  const n = h.length; mbDem.fill(0); // don truoc chu khong don sau: la hong lam nem loi giua chung thi lan goi sau van dung
  let co = 0, thung = n === 5, v = 0, nhom = 0, a = 0, b = 0;
  for (const [r, s] of h) { mbDem[r]++; co |= 1 << r; if (s !== h[0][1]) thung = false; }
  for (let k = 4; k; k--) for (let r = 14; r > 1; r--) if (mbDem[r] === k) { v = v * 16 + r; if (++nhom === 1) a = k; else if (nhom === 2) b = k; }
  v *= 16 ** (5 - nhom);
  let loai = a === 4 ? 7 : a === 3 ? b === 2 ? 6 : 3 : a === 2 ? b === 2 ? 2 : 1 : thung ? 5 : 0;
  if (nhom === 5) {
    const cao = co === (co & -co) * 31 ? v >> 16 : co === 0x403c ? 5 : 0;
    if (cao) { loai = thung ? 8 : 4; v = cao << 16; }
  }
  return loai * 2 ** 20 + v;
}
const mbLoai = v => v >> 20;
// Moi cach chia 13 vi tri thanh hai bo 5 la khong trung nhau, con lai la chi dau
let mbCach;
function mbLap() {
  const nam = [], so = new Int16Array(8192), ba = [], cap = [];
  for (let m = 0; m < 8192; m++) { let k = 0; for (let x = m; x; x &= x - 1) k++; if (k === 5) { so[m] = nam.length; nam.push(m); } else if (k === 3) { so[m] = ba.length; ba.push(m); } }
  for (let i = 0; i < nam.length; i++) for (let j = i + 1; j < nam.length; j++) if (!(nam[i] & nam[j])) cap.push(so[8191 ^ nam[i] ^ nam[j]], i, j);
  const vt = m => { const r = []; for (let i = 0; i < 13; i++) if (m >> i & 1) r.push(i); return r; };
  mbCach = { nam: nam.map(vt), ba: ba.map(vt), cap: Uint16Array.from(cap) };
}
// Goi fn(v dau, v giua, v cuoi, chi so) cho moi cach xep khong lung
function mbDuyet(h, fn) {
  if (!mbCach) mbLap();
  const { nam, ba, cap } = mbCach, lay = m => mbXet(m.map(i => h[i])), v5 = nam.map(lay), v3 = ba.map(lay);
  for (let k = 0; k < cap.length; k += 3) {
    const d = v3[cap[k]], x = v5[cap[k + 1]], y = v5[cap[k + 2]];
    if (x > y) { if (d <= y) fn(d, y, x, k); } else if (d <= x) fn(d, x, y, k);
  }
}
// Diem 0..1000 cua mot chi theo loai va bac lon nhat: phan nghin nha cai ma chi do hon. Moi dong: loai, roi 13 so cho bac 2..A
const MB_DIEM = [
  { 0: [0, 0, 0, 2, 4, 7, 12, 18, 28, 49, 91, 194, 417], 1: [575, 592, 611, 631, 652, 675, 699, 722, 745, 774, 817, 880, 956], 3: [994, 995, 996, 997, 998, 998, 998, 999, 999, 999, 1000, 1000, 1000] },
  { 0: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 14], 1: [25, 31, 39, 50, 63, 76, 91, 107, 123, 139, 159, 190, 240], 2: [271, 272, 275, 283, 296, 317, 347, 386, 438, 495, 553, 598, 622], 3: [635, 647, 658, 669, 678, 687, 695, 703, 710, 717, 724, 729, 733], 4: [735, 735, 735, 745, 768, 790, 811, 831, 848, 864, 879, 895, 909], 5: [916, 916, 916, 916, 916, 917, 918, 920, 925, 934, 947, 966, 984], 6: [993, 994, 995, 996, 997, 997, 998, 999, 999, 999, 1000, 1000, 1000], 7: [1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000], 8: [1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000, 1000] },
  { 0: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 1: [0, 0, 0, 0, 1, 2, 3, 4, 6, 8, 11, 13, 16], 2: [18, 19, 21, 23, 27, 32, 39, 49, 63, 80, 101, 121, 129], 3: [130, 130, 131, 131, 132, 132, 133, 134, 134, 135, 135, 136, 136], 4: [137, 137, 137, 143, 159, 177, 195, 213, 234, 256, 280, 306, 333], 5: [346, 346, 346, 346, 346, 347, 348, 353, 362, 380, 414, 475, 589], 6: [672, 691, 711, 732, 753, 776, 799, 823, 847, 873, 898, 924, 951], 7: [965, 967, 969, 971, 973, 975, 977, 979, 981, 983, 985, 987, 989], 8: [990, 990, 990, 991, 992, 993, 994, 995, 996, 997, 998, 999, 1000] },
];
const mbBang = MB_DIEM.map(o => { const t = new Int16Array(160); for (const k in o) o[k].forEach((x, i) => t[k * 16 + i + 2] = x); return t; });
const mbXepBai = h => [...h].sort((a, b) => b[0] - a[0] || b[1] - a[1]);
// Luat xep cua nha cai, cung la nut Xep goi y: thu moi cach khong lung, lay tong diem ba chi lon nhat; bang nhau thi chi cuoi, roi chi giua, roi chi dau manh hon
function mbGoiY(h) {
  h = mbXepBai(h);
  let k0 = 0, t0 = -1, d0 = 0, g0 = 0, c0 = 0;
  mbDuyet(h, (d, g, c, k) => {
    const t = mbBang[0][d >> 16] + mbBang[1][g >> 16] + mbBang[2][c >> 16];
    if (t > t0 || t === t0 && (c > c0 || c === c0 && (g > g0 || g === g0 && d > d0))) { t0 = t; k0 = k; d0 = d; g0 = g; c0 = c; }
  });
  const { nam, ba, cap } = mbCach, lay = m => m.map(i => h[i]), x = lay(nam[cap[k0 + 1]]), y = lay(nam[cap[k0 + 2]]);
  return [lay(ba[cap[k0]]), ...(mbXet(x) > mbXet(y) ? [y, x] : [x, y])];
}
// Thu tu mot cach xep: 13 vi tri trong tay bai, 0-2 chi dau, 3-7 chi giua, 8-12 chi cuoi
const mbTach = x => [x.slice(0, 3), x.slice(3, 8), x.slice(8)];
const mbChi = (h, xep) => mbTach(xep.map(i => h[i]));
const mbXepDung = x => Array.isArray(x) && x.length === 13 && x.every(i => Number.isInteger(i) && i >= 0 && i < 13) && new Set(x).size === 13;
// '' la khong lung, nguoc lai la cau bao vi sao
function mbLung(chi) {
  const [d, g, c] = chi.map(mbXet);
  return g > c ? 'Binh lủng: chi giữa mạnh hơn chi cuối' : d > g ? 'Binh lủng: chi đầu mạnh hơn chi giữa' : '';
}
/*{DEV*/// He so theo muc rieng (phan tram muc dat): lam tron hai so le truoc, vua de tra vua de hien, nen so chip nhan dung bang he so nguoi choi thay
const mbHe = (n, tile) => tile === undefined ? MB_TRA[n] : Math.round(MB_TRA[n] * tile / 97);
/*LIVE:}*/const mbTra = /*{DEV*/(muc, n, tile) => Math.floor(muc * mbHe(n, tile) / 100)/*LIVE:(muc, n) => Math.floor(muc * MB_TRA[n] / 100)}*/;
// bo: chia xen ke tu cuoi, ban truoc. Bai nha cai nam o g.cai, may chu khong gui khi van chua xong
function mbMoi(muc, bo) {
  const g = { bet: muc, me: [], cai: [], xep: [...Array(13).keys()], done: false };
  for (let i = 0; i < 13; i++) { g.me.push(bo.pop()); g.cai.push(bo.pop()); }
  g.me = mbXepBai(g.me); // tu lon toi nho: xep tam chua xet lung
  return g;
}
// Chot van: null neu cach xep sai hay binh lung; khong thi tra ve so chip nhan lai
function mbChot(g, xep) {
  if (g.done || !mbXepDung(xep) || mbLung(mbChi(g.me, xep))) return null;
  g.xep = [...xep]; g.caiChi = mbGoiY(g.cai);
  g.an = mbChi(g.me, xep).map((c, i) => mbXet(c) > mbXet(g.caiChi[i]) ? 1 : 0);
  g.done = true;
  return g.back = mbTra(g.bet, g.an[0] + g.an[1] + g.an[2]/*{DEV*/, g.tile/*LIVE:}*/);
}

const MB_CHI = ['Chi đầu', 'Chi giữa', 'Chi cuối'];
const mbMat = c => !c ? '<b class="mb-lung"></b>' : typeof bnLa === 'function' ? bnLa(c) : cardSvg(c);
const mbTen = c => MB_LOAI[mbXet(c) >> 20];
const mbSo = /*{DEV*/(n, tile) => String(mbHe(n, tile) / 100).replace('.', ',')/*LIVE:n => String(MB_TRA[n] / 100).replace('.', ',')}*/;
/*{DEV*/// Muc rieng doi he so nhan theo ti le muc/97 (mbHe) nen hai so do duoc cung doi theo
const mbDo = (tile = 97) => { const so = v => Math.round(v * 10) / 10 === Math.round(v) ? Math.round(v) : String(Math.round(v * 10) / 10).replace('.', ','); return `<p class="rule">Đo bằng máy: xếp theo gợi ý thu về khoảng ${so(Math.round(93 * tile / 97))}%, xếp giỏi nhất khoảng ${so(tile)}% tổng đặt.</p>`; };
/*LIVE:}*/const mbDat = xep => { const g = w.live.maubinh; if (!g || g.done) return; g.xep = xep; save(); tieng('card'); mbLuc = Math.min(mbLuc, performance.now() - 650); PLAY.maubinh(); }; // da xep tay: la het bay, chi con cho 350 ms
let mbChon = -1; // vi tri la dang cam (cham la thu hai thi doi cho)
let mbLuc = -1e9; // cham dup, hay cham cho nhanh luc bai con dang chia (13 la, khoang 1 giay), khong duoc roi trung nut Chot vua hien ra
const mbChamDoi = e => !!(e?.isTrusted && performance.now() - mbLuc < (still() ? 350 : 1000));
PLAY.maubinh = msg => {
  const g = w.live.maubinh, on = !!g && !g.done, xong = !!g?.done;
  if (!on) mbChon = -1;
  const chi = g ? mbChi(g.me, g.xep) : [[null, null, null], Array(5).fill(null), Array(5).fill(null)], lung = on ? mbLung(chi) : '';
  const hang = i => {
    const dau = [0, 3, 8][i], kq = xong ? g.an[i] : -1;
    const toi = chi[i].map((c, j) => { const k = dau + j; return `<button class="la${on && k === mbChon ? ' cam' : ''}" id="mbLa${k}" data-mb="${k}" ${on ? `aria-pressed="${k === mbChon}"` : 'disabled'} aria-label="${c ? `${face(c[0])}${'♠♣♦♥'[c[1]]}, ${MB_CHI[i]}` : 'Bài úp'}"><span>${mbMat(c)}</span></button>`; }).join('');
    const cai = (xong ? g.caiChi[i] : chi[i].map(() => null)).map(c => `<span class="la"><span>${mbMat(c)}</span></span>`).join('');
    return `<div class="mb-hang${kq === 1 ? ' an' : kq === 0 ? ' kem' : ''}"><p class="mb-ten"><b>${MB_CHI[i]}</b> ${g ? `<span>${mbTen(chi[i])}</span>` : ''}${kq >= 0 ? `<em>${kq ? 'Ăn' : 'Thua'}</em>` : ''}</p><p class="mb-ten cai">${xong ? `<span>${mbTen(g.caiChi[i])}</span>` : i ? '' : '<span>Nhà cái</span>'}</p><div class="mb-toi">${toi}</div><div class="mb-cai">${cai}</div></div>`;
  };
  const an = xong ? g.an[0] + g.an[1] + g.an[2] : -1;
  $('body').innerHTML = `<h2>Mậu Binh</h2>${balance()}<div class="mb-trai"><div class="mb-ban${lung ? ' lung' : ''}">${hopBai}${[0, 1, 2].map(hang).join('')}</div></div>
    <div class="mb-phai"><p class="msg" role="status">${msg || (lung ? `${lung}. Đổi lại rồi mới chốt được` : on ? 'Xếp xong thì bấm Chốt bài' : 'Chọn mức rồi chia bài')}</p>
    ${on ? `<p class="mb-coc"><img src="${chipAnh(g.bet)}" alt=""> Đã đặt <b>${fmt(g.bet)}</b> chip</p><div class="mb-nut"><button class="go alt" id="mbGoi">Xếp gợi ý</button><button class="go" id="mbChot" ${lung ? 'disabled' : ''}>Chốt bài</button></div>` : `${chipsSanh('maubinh')}<button class="go" id="deal">Chia bài</button>`}
    <div class="mb-bang">${[1, 2, 3].map(n => `<span class="${n === an ? 'got' : ''}">Ăn ${n} chi<b>x${mbSo(n/*{DEV*/, on || xong ? g.tile : typeof TILE === 'object' ? TILE.nay.maubinh : undefined/*LIVE:}*/)}</b></span>`).join('')}</div>
    <p class="rule">Bạn và nhà cái mỗi bên 13 lá, xếp thành chi đầu 3 lá, chi giữa 5 lá, chi cuối 5 lá. Chạm hai lá để đổi chỗ, hoặc kéo lá này thả lên lá kia.</p>
    <p class="rule">Chi cuối không được yếu hơn chi giữa, chi giữa không được yếu hơn chi đầu. Xếp sai là binh lủng: trò báo ngay và không cho chốt.</p>
    <p class="rule">So từng chi với nhà cái, bằng nhau thì nhà cái ăn chi đó. Hệ số là số chip nhận lại, gồm cả tiền đặt, làm tròn xuống. Không ăn chi nào thì mất tiền đặt.</p>
    <p class="rule">Từ nhỏ tới lớn: mậu thầu, đôi, hai đôi, ba lá, sảnh, thùng, cù lũ, tứ quý, thùng phá sảnh. Cùng loại thì so lá từ to xuống, không so chất. A 2 3 4 5 là sảnh nhỏ nhất. Không có thắng trắng.</p>
    <p class="rule">Nhà cái chỉ nhìn bài của nó và luôn xếp theo một luật cố định, giống hệt nút Xếp gợi ý: chấm điểm từng chi theo bảng có sẵn, lấy cách xếp có tổng điểm cao nhất.</p>
    <p class="rule">Đo bằng máy: xếp theo gợi ý thu về khoảng 93%, xếp giỏi nhất khoảng 97% tổng đặt.</p></div>`;
/*{DEV*/  { const p = Array.from($('body').querySelectorAll?.('.rule') ?? []).at(-1); if (p) p.outerHTML = mbDo(on || xong ? g.tile : typeof TILE === 'object' ? TILE.nay.maubinh : undefined); } // hai so theo muc dang hien o bang he so
/*LIVE:}*/  if (on) {
    mbKeo(g);
    $('mbGoi').onclick = () => { if (vanHet('maubinh', g)) return; mbChon = -1; const so = c => g.me.findIndex(x => x[0] === c[0] && x[1] === c[1]); mbDat(mbGoiY(g.me).flat().map(so)); $('mbChot')?.focus?.({ preventScroll: true }); };
    $('mbChot').onclick = e => {
      if (mbChamDoi(e) || vanHet('maubinh', g)) return;
      const back = mbChot(g, g.xep); if (back === null) return PLAY.maubinh();
      settle('maubinh', g.bet, back);
      mbDien(g);
    };
    return;
  }
  onStake(() => PLAY.maubinh(msg));
  $('deal').onclick = () => {
    if (vanDang('maubinh')) return;
    if (!pay(stake)) return PLAY.maubinh(need);
    w.live.maubinh = mbMoi(stake, deck()); save();
    mbChia();
  };
};
const mbDoi = (g, a, b) => { const x = [...g.xep]; [x[a], x[b]] = [x[b], x[a]]; mbChon = -1; mbDat(x); $('mbLa' + b)?.focus?.({ preventScroll: true }); };
// Cham hai la hoac keo tha: ca hai deu la doi cho hai la, nen ba chi luon du 3, 5, 5 la
function mbKeo(g) {
  let vuaKeo = false;
  for (const nut of trongBody('.mb-toi .la')) {
    const k = +nut.dataset.mb;
    nut.onclick = () => {
      if (vuaKeo) { vuaKeo = false; return; }
      if (w.live.maubinh !== g || g.done) return;
      if (mbChon >= 0 && mbChon !== k) return mbDoi(g, mbChon, k);
      mbChon = mbChon === k ? -1 : k;
      for (const x of trongBody('.mb-toi .la')) { const c = +x.dataset.mb === mbChon; x.classList.toggle('cam', c); x.setAttribute('aria-pressed', c); }
    };
    nut.onpointerdown = e => {
      if (e.button) return;
      const x0 = e.clientX, y0 = e.clientY; let keo = false, toi = null; vuaKeo = false;
      const duoi = e => { const o = document.elementsFromPoint(e.clientX, e.clientY).map(x => x.closest?.('.mb-toi .la')).find(x => x && x !== nut) || null; if (o !== toi) { toi?.classList.remove('nhan'); (toi = o)?.classList.add('nhan'); } };
      nut.setPointerCapture?.(e.pointerId);
      nut.onpointermove = e => {
        const x = e.clientX - x0, y = e.clientY - y0;
        if (!keo && Math.hypot(x, y) < 8) return;
        if (!keo) { keo = true; nut.classList.add('keo'); }
        nut.style.transform = `translate(${x}px,${y}px) scale(1.08)`; duoi(e);
      };
      const tha = roi => {
        nut.onpointermove = nut.onpointerup = nut.onpointercancel = null; nut.classList.remove('keo'); nut.style.transform = ''; toi?.classList.remove('nhan');
        if (!keo) return;
        vuaKeo = true; setTimeout(() => { vuaKeo = false; }, 0); // trinh duyet con ban click ngay sau khi tha
        if (roi && toi && w.live.maubinh === g && !g.done) mbDoi(g, k, +toi.dataset.mb);
      };
      nut.onpointerup = () => tha(true); nut.onpointercancel = () => tha(false);
    };
  }
}
function mbChia() {
  mbLuc = performance.now(); mbChon = -1;
  PLAY.maubinh();
  if (still()) return;
  trongBody('.mb-toi .la').forEach((e, i) => chiaBai(e, i * 70));
}
// Dien van da chot: lat tung chi cua nha cai. Dung chung voi van do may chu chia (g/choi.js)
function mbDien(g) {
  const net = g.back - g.bet, n = g.an[0] + g.an[1] + g.an[2];
  PLAY.maubinh(`${n ? `Bạn ăn ${n} chi` : 'Nhà cái ăn cả ba chi'}. ${outcome(net)}`);
  if (still()) return reveal(0, 'bai', net, g.bet);
  stopReveal();
  trongBody('.mb-hang').forEach((h, i) => {
    [...h.querySelectorAll('.mb-cai .la')].forEach((e, j) => chiaBai(e, i * 550 + j * 50, { bay: false }));
    for (const e of h.querySelectorAll('em,.cai span')) ve(e, [{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: i * 550 + 420 });
  });
  reveal(1750, 'bai', net, g.bet);
}

// Hinh o sanh: ba chi xep tang 3, 5, 5 la
ART.maubinh = () => halo(80, 60, 80) + [['Q', '♥', 54, 26], ['Q', '♠', 80, 24], ['5', '♦', 106, 26], ['9', '♣', 36, 58], ['9', '♥', 58, 56], ['4', '♠', 80, 55], ['4', '♦', 102, 56], ['K', '♣', 124, 58],
  ['10', '♥', 30, 94], ['J', '♥', 55, 92], ['Q', '♦', 80, 91], ['K', '♥', 105, 92], ['A', '♥', 130, 94]].map(([r, s, x, y]) => pcard(r, s, x, y, (x - 80) / 12, .8)).join('') + spark(20, 24, 8) + spark(142, 28, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.maubinh = s => tmCanh(s, ['maubinh/nen', 'maubinh/chi3', 'maubinh/chi2', 'maubinh/chi1']);
