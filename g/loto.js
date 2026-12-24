// Lo To (loto): mot to 3 hang, moi hang 5 so trong 1..90. Moi van rut 60 bi khong lap lai; "kinh" la mot hang du 5 so.
// He so theo bi thu may thi kinh. Moi to hop le co co hoi nhu nhau nen nguoi choi doi to tuy y. Chot chip truoc, keu so chi la dien lai.
const LO_BI = 60, LO_GOC = [[20, 100], [28, 25], [36, 9], [44, 4], [52, 2], [60, 1]]; // [kinh tu bi thu nay tro ve truoc, he so tong nhan lai]
const LO_BAC = LO_GOC.map(x => [...x]); // muc dang ap (quan tri co the doi qua g/tile.js)
let loTo = null, loVan = null, loNhanh = false, loBan = false, loTok = 0, loTimers = [];
const loSo = x => String(+x.toFixed(2)).replace('.', ',');
const loCot = n => Math.min(8, Math.floor(n / 10)); // cot tren to: 1-9, 10-19, ..., 80-90
// To giay: moi hang chon 5 trong 9 cot, moi cot lay mot so chua dung
function loTaoTo(r = rnd) {
  const dung = new Set();
  return [0, 1, 2].map(() => {
    const cot = Array.from({ length: 9 }, (_, i) => i);
    while (cot.length > 5) cot.splice(r(cot.length), 1);
    return cot.map(c => {
      const ds = Array.from({ length: 11 }, (_, i) => c * 10 + i).filter(n => n >= 1 && n <= 90 && loCot(n) === c && !dung.has(n)), n = ds[r(ds.length)];
      dung.add(n);
      return n;
    });
  });
}
const loHopTo = to => Array.isArray(to) && to.length === 3 && to.every(h => Array.isArray(h) && h.length === 5 && h.every(n => Number.isInteger(n) && n >= 1 && n <= 90)) && new Set(to.flat()).size === 15;
function loRut(r = rnd) {
  const a = Array.from({ length: 90 }, (_, i) => i + 1);
  for (let i = 0; i < LO_BI; i++) { const j = i + r(90 - i); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, LO_BI);
}
// k: bi thu may (tu 1) thi co hang dau tien du 5 so, 0 la khong kinh; hang: chi so hang do; he: he so tong nhan lai
function loXet(to, bi) {
  const o = new Map(bi.map((n, i) => [n, i + 1]));
  const xong = to.map(h => h.every(n => o.has(n)) ? Math.max(...h.map(n => o.get(n))) : 0);
  const k = Math.min(...xong.filter(x => x), Infinity);
  return k === Infinity ? { k: 0, hang: -1, he: 0 } : { k, hang: xong.indexOf(k), he: LO_BAC.find(b => k <= b[0])[1] };
}
// Xac suat kinh trong k bi dau: 3 hang roi nhau, moi hang 5 so (bao ham - loai tru)
function loP(k) {
  const du = m => { let p = 1; for (let i = 0; i < m; i++) p *= Math.max(0, k - i) / (90 - i); return p; }; // m so cho truoc deu da ra
  return 3 * du(5) - 3 * du(10) + du(15);
}
const loBacP = () => LO_BAC.map(([k], i) => loP(k) - (i ? loP(LO_BAC[i - 1][0]) : 0));
const loRtp = () => loBacP().reduce((s, p, i) => s + p * LO_BAC[i][1], 0);

// ===================== Man choi =====================
const loStop = () => { loTok++; loBan = false; loTimers.forEach(clearTimeout); loTimers = []; };
const loEls = s => Array.from(document.querySelectorAll(s));
function loToHtml() {
  return loTo.map((h, i) => {
    const o = Array(9).fill(0);
    h.forEach(n => { o[loCot(n)] = n; });
    return `<div class="lo-hang" id="lo-h${i}">${o.map(n => n ? `<b data-n="${n}">${n}</b>` : '<i></i>').join('')}</div>`;
  }).join('');
}
// Ve trang thai sau khi da keu m bi dau cua van loVan
function loDanh(m) {
  const bi = loVan ? loVan.bi.slice(0, m) : [], ra = new Set(bi), x = loVan && m >= (loVan.kq.k || LO_BI) ? loVan.kq : null;
  loEls('#loTo b').forEach(e => e.classList.toggle('co', ra.has(+e.dataset.n)));
  [0, 1, 2].forEach(i => $(`lo-h${i}`).classList.toggle('kinh', !!x && x.hang === i));
  const n = bi.at(-1);
  $('loBi').textContent = n ?? '?';
  $('loDem').textContent = `Bi ${bi.length}/${LO_BI}`;
  $('loDay').innerHTML = Array.from({ length: LO_BI }, (_, i) => `<span class="${i === m - 1 ? 'moi' : ''}">${bi[i] ?? ''}</span>`).join('');
}
function loBang() {
  const p = loBacP();
  return LO_BAC.map(([k, he], i) => `<div class="${loVan && !loBan && loVan.kq.k && LO_BAC.findIndex(b => loVan.kq.k <= b[0]) === i ? 'trung' : ''}"><span>Kinh trước bi ${k + 1}</span><em>1/${Math.round(1 / p[i]).toLocaleString('vi-VN')}</em><b>x${loSo(he)}</b></div>`).join('');
}

PLAY.loto = (msg = 'Chọn mức rồi dò số') => {
  loTo ||= loTaoTo();
  const p = typeof TILE === 'object' ? TILE.nay.loto : undefined, khoa = loBan ? ' disabled' : '';
  $('body').innerHTML = `<h2>Lô Tô</h2>${balance(loBan ? w.chip - loVan.che : w.chip)}
    <div class="lo-to" id="loTo" aria-busy="${loBan}">${loToHtml()}</div>
    <div class="lo-keu"><button class="go alt" id="loDoi"${khoa}>Đổi tờ</button><span class="lo-bi" id="loBi">?</span><small id="loDem"></small></div>
    <p class="msg" id="loMsg" role="status">${msg}</p>${chipsRow()}
    <div class="lo-nut"><button class="go alt" id="loNhanh" aria-pressed="${loNhanh}">Dò nhanh</button><button class="go" id="loDo"${khoa}>Dò số</button></div>
    <div class="lo-day" id="loDay" aria-label="Các bi đã ra"></div>
    <div class="lo-bang">${loBang()}</div>
    <p class="rule">Tờ có 3 hàng, mỗi hàng 5 số. Mỗi ván rút tối đa 60 bi trong 90 số, hàng nào đủ 5 số trước là Kinh.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Kinh càng sớm hệ số càng cao; tờ nào cũng có cơ hội như nhau.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${loSo(p ?? loRtp() * 100)}%.</p>`;
  loDanh(loBan ? 0 : loVan ? loVan.kq.k || LO_BI : 0);
  onStake(() => PLAY.loto(msg));
  if (loBan) loEls('#body [data-stake]').forEach(b => { b.disabled = true; });
  $('loNhanh').onclick = () => { loNhanh = !loNhanh; $('loNhanh').setAttribute('aria-pressed', loNhanh); };
  $('loDoi').onclick = () => { if (loBan) return; loTo = loTaoTo(); loVan = null; PLAY.loto(); };
  $('loDo').onclick = () => {
    if (loBan) return;
    if (!pay(stake)) return PLAY.loto(need);
    const bi = loRut(), bet = stake, back = tron(bet * loXet(loTo, bi).he), truoc = w.chip;
    settle('loto', bet, back);
    loDien(bi, loTo, bet, back, w.chip - truoc); // settle co the cong them no hu
  };
  onLeave = loStop;
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js). Nhip keu khong phu thuoc ket qua.
// che: chip da vao vi (tien tra va no hu), chua cho thay khi dang keu so
function loDien(bi, to, bet, back, che = back) {
  loStop();
  loTo = to;
  const kq = loXet(to, bi), net = back - bet, het = kq.k || LO_BI, tok = loTok;
  loVan = { bi, kq, back, che };
  const xong = () => {
    loBan = false;
    PLAY.loto(`${kq.k ? `Kinh ở bi thứ ${kq.k}!` : 'Chưa kinh.'} ${outcome(net)}`);
    celebrate(net, bet);
  };
  if (still()) return xong();
  loBan = true;
  PLAY.loto('Đang kêu số');
  let m = 0;
  const keu = () => {
    if (tok !== loTok) return;
    loDanh(++m);
    const e = $('loBi');
    e.classList.remove('nay'); void e.offsetWidth; e.classList.add('nay');
    window.sfx?.(to.some(h => h.includes(bi[m - 1])) ? 'chip' : 'stop', 0);
    loTimers.push(setTimeout(m < het ? keu : xong, m < het ? (loNhanh ? 45 : 120) : 500));
  };
  loTimers.push(setTimeout(keu, 150));
}

// Hinh o sanh: to giay do va qua bi
ART.loto = () => halo(80, 60, 80) + '<rect x="24" y="42" width="112" height="70" rx="8" fill="#efe2c0" stroke="#7a1a14" stroke-width="4"/>'
  + Array.from({ length: 3 }, (_, r) => Array.from({ length: 5 }, (_, c) => `<rect x="${32 + c * 20}" y="${50 + r * 19}" width="16" height="15" rx="3" fill="${(r + c) % 2 ? '#7a1a14' : '#2a0a08'}" opacity="${(r + c) % 2 ? .9 : .25}"/>`).join('')).join('')
  + '<circle cx="118" cy="38" r="24" fill="#f8efd8" stroke="url(#gGold)" stroke-width="5"/><text x="118" y="46" font-size="22" font-weight="800" text-anchor="middle" fill="#8a1a12">90</text>' + spark(28, 24, 8);

// Quan tri doi ti le (g/tile.js): nhan deu moi he so
if (typeof TILE === 'object') {
  TILE.TRO.loto = {
    dat(L) {
      const nen = LO_GOC.reduce((s, [k, he], i) => s + (loP(k) - (i ? loP(LO_GOC[i - 1][0]) : 0)) * he, 0), x = L ? L / nen : 1;
      LO_GOC.forEach(([, he], i) => { LO_BAC[i][1] = Math.round(he * x * 100) / 100; });
    },
    cua: () => [['Mỗi ván', loRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}

if (typeof SS_CANHS === 'object') SS_CANHS.loto = s => tmCanh(s, ['loto/nen', 'loto/to', 'loto/bi']);
