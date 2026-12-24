// Vong Quay Loc (vongquay): banh xe 24 o bang nhau, moi o mot he so tong nhan lai. O dung = rnd(24), nen o nao cung dung 1/24.
// Chot chip truoc khi quay, hoat canh chi dien lai. Banh luon dung giua o (khong dung sat mep, khong suyt trung gia). Tong tra = tong he so / 24.
// Thu tu o tren banh, theo chieu kim dong ho tu kim chi
const VQ_GOC = [8, 0, .5, 0, 2, 0, 1.5, 0, 1, 0, 2, 0, 0, 3, 0, .5, 0, 2, 0, 1.5, 0, 1, 0, 0];
const VQ_HE = [...VQ_GOC]; // he so dang ap (quan tri co the doi qua g/tile.js)
const VQ_O = 360 / VQ_GOC.length, VQ_MS = 4200;
const VQ_MAU = { 0: ['#3b1420', '#c9a0a8'], .5: ['#1f5f8a', '#fff'], 1: ['#197a52', '#fff'], 1.5: ['#6b3bb0', '#fff'], 2: ['#c2302c', '#fff'], 3: ['#e8741c', '#fff'], 8: ['#ffd23e', '#5a1500'] };
const vqRtp = () => VQ_HE.reduce((s, x) => s + x, 0) / VQ_HE.length;
const vqSo = x => String(+x.toFixed(2)).replace('.', ',');
let vqGoc = 0, vqCu = null; // goc dung cua banh (chi de nhin), van vua xong

const vqDiem = (r, g) => `${(r * Math.sin(g * Math.PI / 180)).toFixed(2)} ${(-r * Math.cos(g * Math.PI / 180)).toFixed(2)}`;
function vqSvg(tu, den, v) {
  const o = VQ_HE.map((he, i) => {
    const [nen, chu] = VQ_MAU[VQ_GOC[i]];
    return `<g class="${v && v.i === i ? 'vq-trung' : ''}"><path d="M0 0L${vqDiem(88, (i - .5) * VQ_O)}A88 88 0 0 1 ${vqDiem(88, (i + .5) * VQ_O)}Z" fill="${nen}" stroke="#f0c46a" stroke-width=".7"/><text transform="rotate(${i * VQ_O - 90}) translate(84 0)" y="3.4" text-anchor="end" font-size="${he ? 10.5 : 9}" font-weight="800" fill="${chu}">x${vqSo(he)}</text></g>`;
  }).join('');
  const den2 = Array.from({ length: 24 }, (_, i) => `<circle class="vq-bong" style="--i:${i % 2}" cx="${vqDiem(93.5, (i + .5) * VQ_O).split(' ')[0]}" cy="${vqDiem(93.5, (i + .5) * VQ_O).split(' ')[1]}" r="2.1" fill="#fff6b8"/>`).join('');
  return `<svg class="vq-banh" viewBox="-100 -106 200 206" role="img" aria-label="${v ? `Kim chỉ ô x${vqSo(v.he)}` : 'Bánh xe 24 ô'}">
    <circle r="98" fill="url(#gGold)"/><circle r="94.5" fill="#6e0f18"/>${den2}
    <g class="vq-quay" style="--tu:${tu}deg;--den:${den}deg">${o}</g>
    <circle r="24" fill="url(#gGold)" stroke="#8a4a00" stroke-width="1.5"/><circle r="19" fill="#7a1220"/>
    ${v ? `<text class="vq-cho" y="9" font-size="24" font-weight="800" text-anchor="middle" fill="#ffe9a6">?</text><text class="vq-kq" y="6" font-size="${vqSo(v.he).length > 2 ? 14 : 18}" font-weight="800" text-anchor="middle" fill="#ffe9a6">x${vqSo(v.he)}</text>` : '<text y="8" font-size="22" font-weight="800" text-anchor="middle" fill="#ffe9a6">Lộc</text>'}
    <path d="M-9-105.5H9L0-87Z" fill="#fff3c4" stroke="#8a2a00" stroke-width="2" stroke-linejoin="round"/></svg>`;
}
// Bang he so kem so o: nguoi choi thay dung co hoi cua tung muc
function vqBang() {
  const dem = new Map();
  VQ_HE.forEach((he, i) => { const k = VQ_GOC[i]; dem.set(k, [he, (dem.get(k)?.[1] || 0) + 1]); });
  return [...dem].sort((a, b) => b[0] - a[0]).map(([k, [he, n]]) => `<span style="--k:${VQ_MAU[k][0]}"><b>x${vqSo(he)}</b><small>${n}/${VQ_HE.length}</small></span>`).join('');
}

PLAY.vongquay = (msg = 'Chọn mức rồi quay', tu = vqGoc) => {
  const p = typeof TILE === 'object' ? TILE.nay.vongquay : undefined;
  $('body').innerHTML = `<h2>Vòng Quay Lộc</h2>${balance()}<div class="vq-khung" style="--ms:${VQ_MS}ms">${vqSvg(tu, vqGoc, vqCu)}</div>
    <p class="msg" role="status">${msg}</p>${chipsRow()}<button class="go" id="vqQuay">Quay</button>
    <div class="vq-bang">${vqBang()}</div>
    <p class="rule">Bánh xe có 24 ô bằng nhau, ô nào cũng có cơ hội 1 phần 24.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${vqSo(p ?? vqRtp() * 100)}%.</p>`;
  onStake(() => PLAY.vongquay(msg));
  $('vqQuay').onclick = () => {
    if (!pay(stake)) return PLAY.vongquay(need);
    const i = rnd(VQ_HE.length), he = VQ_HE[i], bet = stake, back = tron(bet * he), net = back - bet;
    settle('vongquay', bet, back);
    vqDien(i, bet, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function vqDien(i, bet, back) {
    const he = VQ_HE[i], net = back - bet;
    // Quay them du 5 vong roi dung giua o i
    const cu = vqGoc % 360;
    vqGoc = 1800 + (360 - i * VQ_O) % 360;
    vqCu = { i, he };
    PLAY.vongquay(`Ô x${vqSo(he)}. ${outcome(net)}`, cu);
    reveal(VQ_MS, 'vongquay', net, bet);
}

// Hinh o sanh: banh xe 12 mui va kim
ART.vongquay = () => halo(80, 60, 80) + '<circle cx="80" cy="66" r="52" fill="url(#gGold)"/><circle cx="80" cy="66" r="47" fill="#6e0f18"/>'
  + Array.from({ length: 12 }, (_, i) => `<path transform="translate(80 66)" d="M0 0L${vqDiem(44, i * 30)}A44 44 0 0 1 ${vqDiem(44, i * 30 + 30)}Z" fill="${['#c2302c', '#3b1420', '#197a52', '#3b1420', '#6b3bb0', '#3b1420'][i % 6]}" stroke="#f0c46a"/>`).join('')
  + '<circle cx="80" cy="66" r="13" fill="url(#gGold)" stroke="#8a4a00" stroke-width="2"/><path d="M71 8H89L80 27Z" fill="#fff3c4" stroke="' + OL + '" stroke-width="3" stroke-linejoin="round"/>' + spark(22, 24, 8) + spark(140, 30, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.vongquay = s => tmCanh(s, ['vongquay/nen', 'vongquay/vong', 'vongquay/kim']);

// Quan tri doi ti le (g/tile.js): nhan deu moi he so
if (typeof TILE === 'object') {
  TILE.TRO.vongquay = {
    dat(L) {
      const x = L ? L / (VQ_GOC.reduce((s, v) => s + v, 0) / VQ_GOC.length) : 1;
      VQ_GOC.forEach((v, i) => { VQ_HE[i] = Math.round(v * x * 100) / 100; });
    },
    cua: () => [['Mỗi ván', vqRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
