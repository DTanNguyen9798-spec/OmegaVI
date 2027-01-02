// Cao The (caothe): mua the bang chip, ket qua rut va chot chip NGAY LUC MUA; lop phu canvas chi de mo ra xem.
// Van o w.live.caothe { bet, o: [9 hinh], he, back, done, mo }. mo: da mo het lop phu chua (khong lien quan den chip).
// Buoc 1 rut hang giai: rnd(10000) doi chieu CT_W. Buoc 2 xep 9 o, khong co "suyt trung" co y:
//   thua: xao bo 14 hinh (moi hinh 2 cai) lay 9; trung: 3 hinh trung + 6 hinh tu bo 12 hinh con lai, roi xao 9 vi tri.
//   Moi hinh duoc doi xu nhu nhau (hinh giai lon khong xuat hien theo cap nhieu hon hinh giai nho).
const CT_W = [5, 30, 100, 300, 500, 1400, 1550]; // co hoi moi hang tren 10.000
const CT_GOC = [100, 25, 10, 5, 3, 2, 1]; // tong nhan lai; tong CT_W x CT_GOC / 10.000 = 0,96
const CT_HE = [...CT_GOC]; // he so dang ap (quan tri co the doi qua g/tile.js)
const CT_TEN = ['Vương miện', 'Viên ngọc', 'Chuông vàng', 'Đèn lồng', 'Ngôi sao', 'Cỏ bốn lá', 'Đồng xu'];
const ctRtp = () => CT_HE.reduce((s, x, i) => s + x * CT_W[i], 0) / 1e4;
const ctSo = (x, le = 4) => String(+x.toFixed(le)).replace('.', ',');

function ctHang(boc = rnd) {
  let r = boc(1e4);
  for (let k = 0; k < CT_W.length; k++) if ((r -= CT_W[k]) < 0) return k;
  return -1;
}
function ctXep(k, boc = rnd) {
  const bo = CT_W.flatMap((_, i) => i === k ? [] : [i, i]), n = k < 0 ? 9 : 6;
  for (let i = 0; i < n; i++) { const j = i + boc(bo.length - i); [bo[i], bo[j]] = [bo[j], bo[i]]; }
  const o = bo.slice(0, n);
  if (k < 0) return o;
  o.push(k, k, k);
  for (let i = 8; i; i--) { const j = boc(i + 1); [o[i], o[j]] = [o[j], o[i]]; }
  return o;
}
// Hang trung doc tu 9 o: hinh co du 3 cai; -1 neu khong
const ctDoc = o => CT_W.findIndex((_, k) => o.filter(x => x === k).length === 3);

// Hinh dung 3D (assets/generated/nguon/catleo.py), h0..h6 theo thu tu CT_TEN
const CT_ANH = 'assets/generated/caothe/lop/';
const CT_HINH = CT_W.map((_, k) => `<image href="${CT_ANH}h${k}.webp" width="40" height="40"/>`);
const ctSvg = k => `<svg viewBox="0 0 40 40" aria-hidden="true">${CT_HINH[k]}</svg>`;

let ctXong = -1e9, ctMuaLuc = -1e9; // luc vua mo xong, luc vua mua (chan bam dup vao nut cung cho)
const ctCho = g => !!g && !g.mo;
function ctMo(g) {
  if (!ctCho(g) || g !== w.live.caothe) return false;
  g.mo = true; save(); ctXong = performance.now(); PLAY.caothe(); window.sfx?.('flip');
  celebrate(g.back - g.bet, g.bet);
  return true;
}

// La nhom cua lop phu: nap tu luc mo tro. Chua nap xong thi lop phu van to kin bang mau thuong
let ctNhom = null;
function ctNap() {
  if (ctNhom || typeof Image !== 'function') return;
  ctNhom = new Image(); ctNhom.src = CT_ANH + 'phu.webp';
  CT_W.forEach((_, k) => { new Image().src = `${CT_ANH}h${k}.webp`; });
}
// Lop phu: to kin roi xoa theo ngon tay / chuot. Cao duoc khoang 60% thi mo het. Chi la hinh, khong dung den chip
function ctPhu(g) {
  const cv = $('ctCao');
  if (!cv?.getContext) return;
  const ve = () => {
    const W = cv.offsetWidth, H = cv.offsetHeight;
    if (!(W > 0) || g.mo) return;
    const k = window.devicePixelRatio || 1, c = cv.getContext('2d'), N = 24, da = new Set();
    cv.width = Math.round(W * k); cv.height = Math.round(H * k); c.scale(k, k);
    const to = () => {
      const nen = c.createLinearGradient(0, 0, W, H);
      [[0, '#9a9ba8'], [.3, '#f2f2f6'], [.55, '#a9abb8'], [.8, '#dcdde4'], [1, '#85869a']].forEach(([i, m]) => nen.addColorStop(i, m));
      c.fillStyle = nen; c.fillRect(0, 0, W, H);
      if (ctNhom?.naturalWidth) c.drawImage(ctNhom, 0, 0, W, H);
      // Bien chu dap noi o giua
      const x = W * .2, y = H * .41, a = W * .6, b = H * .18, r = b / 2, bien = c.createLinearGradient(0, y, 0, y + b);
      [[0, '#fff0b8'], [.45, '#f0b93c'], [.55, '#d8952a'], [1, '#ffd977']].forEach(([i, m]) => bien.addColorStop(i, m));
      c.save(); c.shadowColor = '#1a0830aa'; c.shadowBlur = 8 * k; c.shadowOffsetY = 3 * k; c.fillStyle = bien; c.beginPath(); c.roundRect(x, y, a, b, r); c.fill(); c.restore();
      c.strokeStyle = '#8a5210'; c.lineWidth = 1.5; c.stroke();
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${Math.round(W / 10)}px 'Baloo 2', sans-serif`;
      for (const [d, m] of [[1.2, '#fff3c4'], [0, '#5a1a00']]) { c.fillStyle = m; c.fillText('Cào ở đây', W / 2, H / 2 + d, a * .9); } // g/en.js tu dich chu ve len canvas
    };
    to();
    if (ctNhom && !ctNhom.complete) ctNhom.addEventListener('load', () => { if (!da.size && cv.isConnected) to(); }, { once: true });
    cv.style.background = 'none';
    c.globalCompositeOperation = 'destination-out'; c.lineCap = 'round'; c.lineJoin = 'round';
    const R = W * .085;
    let cu = null;
    const diem = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
    const cao = (a, b) => {
      c.lineWidth = 2 * R; c.beginPath(); c.moveTo(...a); c.lineTo(b[0] + .1, b[1]); c.stroke();
      const dx = b[0] - a[0], dy = b[1] - a[1], d2 = dx * dx + dy * dy || 1;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = (i + .5) * W / N, y = (j + .5) * H / N, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / d2));
        if (Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) <= R) da.add(i * N + j);
      }
      if (da.size >= .6 * N * N) ctMo(g);
    };
    cv.onpointerdown = e => { e.preventDefault?.(); cv.setPointerCapture?.(e.pointerId); cu = diem(e); cao(cu, cu); };
    cv.onpointermove = e => { if (!cu) return; const p = diem(e); cao(cu, p); cu = p; };
    cv.onpointerup = cv.onpointercancel = () => { cu = null; };
  };
  requestAnimationFrame(ve); // cho cua so mo xong moi do duoc co
}

// Cu cham tre vao nut vua doi tu "Mo het" sang "Mua the", hoac con the chua mo: khong mua
const ctChan = e => !!(e?.isTrusted && performance.now() - ctXong < 600) || ctCho(w.live.caothe);
// Dien the vua mua (da nam o w.live.caothe): dung chung voi the do may chu rut (g/choi.js)
function ctDienMua() { ctMuaLuc = performance.now(); PLAY.caothe(); window.sfx?.('deal', .5); }

PLAY.caothe = (msg = '') => {
  ctNap();
  const g = w.live.caothe, cho = ctCho(g), k = g ? ctDoc(g.o) : -1, p = typeof TILE === 'object' ? TILE.nay.caothe : undefined;
  const o = Array.from({ length: 9 }, (_, i) => g ? `<span class="${!cho && g.o[i] === k ? 'trung' : ''}"${cho ? '' : ` role="img" aria-label="${CT_TEN[g.o[i]]}"`}>${ctSvg(g.o[i])}</span>` : '<span class="trong">?</span>').join('');
  if (!msg) msg = !g ? 'Chọn mức rồi mua thẻ' : cho ? 'Chip đã chốt lúc mua. Cào hoặc bấm Mở hết'
    : k < 0 ? `Không trúng. ${outcome(g.back - g.bet)}` : `Ba ${CT_TEN[k].toLowerCase()}, x${ctSo(g.he)}. ${outcome(g.back - g.bet)}`;
  // The con che thi so du chua cong tien thuong, de khong lo ket qua
  $('body').innerHTML = `<h2>Cào Thẻ</h2><p>Chip: <b>${fmt(cho ? Math.max(0, w.chip - g.back) : w.chip)}</b></p>
    <div class="ct-khung"><div class="ct-the${!cho && g && o.includes('class="trung"') ? ' co-trung' : ''}" ${cho ? 'aria-hidden="true"' : ''}>${o}</div>${cho ? '<canvas id="ctCao" role="img" aria-label="Lớp phủ để cào"></canvas>' : ''}</div>
    <p class="msg" role="status">${msg}</p>
    ${cho ? '<button class="go alt ct-nut" id="ctMoHet">Mở hết</button>' : `<button class="go ct-nut" id="ctMua">Mua thẻ</button>${chipsRow()}`}
    <table class="ct-bang"><tr><th>Ba hình giống nhau</th><th>Nhận lại</th><th>Xác suất</th></tr>
    ${CT_HE.map((he, i) => `<tr><td><i>${ctSvg(i)}</i>${CT_TEN[i]}</td><td>x${ctSo(he)}</td><td>${ctSo(CT_W[i] / 100, 2)}%</td></tr>`).join('')}
    <tr><td>Không trúng</td><td>x0</td><td>${ctSo(100 - CT_W.reduce((s, x) => s + x, 0) / 100, 2)}%</td></tr></table>
    <p class="rule">Hạng giải rút ngẫu nhiên lúc mua theo bảng trên, chip chốt ngay. Cào chỉ để xem.</p>
    <p class="rule">Thẻ không trúng: xáo 14 hình, mỗi loại đúng 2 hình, rồi lấy 9 hình.</p>
    <p class="rule">Thẻ trúng: 3 hình trúng, 6 ô còn lại lấy từ các loại khác (mỗi loại nhiều nhất 2), rồi xáo vị trí.</p>
    <p class="rule">Hai hình giống nhau không được gì. Loại nào cũng xếp như nhau, không cố làm cho giống sắp trúng.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả giá thẻ. Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${ctSo(p ?? ctRtp() * 100, 2)}%.</p>`;
  if (cho) {
    $('ctMoHet').onclick = e => {
      if (e?.isTrusted && performance.now() - ctMuaLuc < 350) return;
      ctMo(g);
    };
    ctPhu(g);
    return;
  }
  onStake(() => PLAY.caothe());
  $('ctMua').onclick = e => {
    if (ctChan(e)) return;
    if (!pay(stake)) return PLAY.caothe(need);
    const bet = stake, hang = ctHang(), he = hang < 0 ? 0 : CT_HE[hang], back = tron(bet * he);
    w.live.caothe = { bet, o: ctXep(hang), he, back, done: true, mo: false };
    settle('caothe', bet, back); // settle luu luon ca the
    ctDienMua();
  };
};

// Hinh o sanh du phong: tam the vang dang cao
ART.caothe = () => halo(80, 62, 78) + '<g transform="rotate(-8 80 66)"><rect x="34" y="18" width="92" height="100" rx="12" fill="url(#gGold)" stroke="#4a2400" stroke-width="3"/><rect x="44" y="30" width="72" height="72" rx="8" fill="#3a1050"/>'
  + [0, 1, 2].map(i => `<svg x="${47 + i * 22}" y="56" width="22" height="22" viewBox="0 0 40 40">${CT_HINH[0]}</svg>`).join('') + '</g>' + spark(24, 26, 8) + spark(138, 34, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.caothe = s => tmCanh(s, ['caothe/nen', 'caothe/the', 'caothe/xu']);

// Quan tri doi ti le (g/tile.js): nhan deu moi he so, khong doi co hoi. The da mua giu he so luc mua (g.he)
if (typeof TILE === 'object') {
  TILE.TRO.caothe = {
    dat(L) { const x = L ? L / .96 : 1; CT_GOC.forEach((v, i) => { CT_HE[i] = Math.round(v * x * 1e4) / 1e4; }); },
    cua: () => [['Mỗi thẻ', ctRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
