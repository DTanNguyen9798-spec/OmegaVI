// Bai Cao (baicao): ban va nha cai moi ben ba la tu mot bo 52 la xao moi (deck(), chi dung rnd).
// Khong co quyet dinh giua van nen van chot chip ngay khi chia, hoat canh chi dien lai. Tong tra tinh dung duoc (bcRtp).
const BC3_BT = 10; // diem cua Ba Tay, lon hon 9 nut
const BC3_HE = { thang: 1.9, batay: 3 }; // tong nhan lai theo lan muc dat; bang diem thi hoan chip
const bcDiem = h => h.every(([r]) => r >= 11 && r <= 13) ? BC3_BT : h.reduce((s, [r]) => s + (r === 14 ? 1 : r <= 9 ? r : 0), 0) % 10;
const bcTen = d => d === BC3_BT ? 'Ba Tây' : d ? `${d} nút` : 'Bù';
// kq: 1 thang, 0 hoa, -1 thua. he: tong tra tinh theo lan muc dat
function bcXet(me, cai) {
  const a = bcDiem(me), b = bcDiem(cai), kq = Math.sign(a - b);
  return { a, b, kq, he: kq > 0 ? BC3_HE[a === BC3_BT ? 'batay' : 'thang'] : kq ? 0 : 1 };
}
// Dem het moi cap tay bai theo nhom la (A..9, la 10, la Tay): so cach thang, thang bang Ba Tay, hoa tren tong so
let bcNhoDem;
function bcDem() {
  if (bcNhoDem) return bcNhoDem;
  const la = [14, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], to = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return Math.round(r); };
  const tay = con => {
    const ds = [];
    for (let i = 0; i < 11; i++) for (let j = i; j < 11; j++) for (let k = j; k < 11; k++) {
      const dung = Array(11).fill(0); dung[i]++; dung[j]++; dung[k]++;
      const cach = dung.reduce((p, n, t) => p * to(con[t], n), 1);
      if (cach) ds.push({ dung, cach, d: bcDiem([i, j, k].map(t => [la[t], 0])) });
    }
    return ds;
  };
  const bo = [...Array(10).fill(4), 12], x = { thang: 0, batay: 0, hoa: 0, tong: 0 };
  for (const a of tay(bo)) for (const b of tay(bo.map((n, t) => n - a.dung[t]))) {
    const n = a.cach * b.cach;
    x.tong += n;
    if (a.d === b.d) x.hoa += n; else if (a.d > b.d) x[a.d === BC3_BT ? 'batay' : 'thang'] += n;
  }
  return bcNhoDem = x;
}
const bcRtp = () => { const x = bcDem(); return (x.thang * BC3_HE.thang + x.batay * BC3_HE.batay + x.hoa) / x.tong; };

const bcSo = x => String(+x.toFixed(2)).replace('.', ',');
const bcLung = '<b class="bc-lung"></b>';
const bcMat = c => !c ? bcLung : typeof bnLa === 'function' ? bnLa(c) : cardSvg(c);
const bcLa = c => `<span class="la"><span>${bcMat(c)}<i aria-hidden="true">${bcLung}</i></span></span>`;
let bcCu = null; // van vua xong, chi de ve lai
const bcHang = (ben, ten, h, d, cls) => `<div class="bc-ben bc-${ben}"><p class="diem">${ten}${h ? `: ${bcTen(d)}` : ''}</p><div class="hang ${ben} ${cls}">${(h || [null, null, null]).map(bcLa).join('')}</div></div>`;
PLAY.baicao = (msg = 'Chọn mức rồi chia bài') => {
  const v = bcCu, kq = v ? v.kq : null;
  const p = typeof TILE === 'object' ? TILE.nay.baicao : undefined;
  $('body').innerHTML = `<h2>Bài Cào</h2>${balance()}<div class="bc-ban">${hopBai}${bcHang('nc', 'Nhà cái', v?.cai, v?.b, kq < 0 ? 'an' : kq > 0 ? 'kem' : '')}
    <p class="bc-giua">${v ? `<span class="coc" ${kq > 0 ? 'data-coc' : ''}><img src="${chipAnh(v.bet)}" alt=""><b>${fmt(v.bet)}</b></span>` : 'Ba lá so nút'}</p>${bcHang('toi', 'Bạn', v?.me, v?.a, kq > 0 ? 'an' : kq < 0 ? 'kem' : '')}</div>
    <p class="msg" role="status">${msg}</p>${chipsSanh('baicao')}<button class="go" id="deal">Chia bài</button>
    <div class="bc-bang"><span>Thắng<b>x${bcSo(BC3_HE.thang)}</b></span><span>Thắng bằng Ba Tây<b>x${bcSo(BC3_HE.batay)}</b></span><span>Bằng điểm<b>Hoàn chip</b></span></div>
    <p class="rule">Bạn và nhà cái mỗi bên ba lá. Điểm là hàng đơn vị của tổng ba lá: A tính 1, 2 đến 9 theo số, 10 J Q K tính 0.</p>
    <p class="rule">Ba lá đều là J, Q, K là Ba Tây, lớn nhất. Sau đó 9 nút xuống 1 nút, thấp nhất là Bù (0 nút). Không so chất.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${bcSo(p ?? bcRtp() * 100)}%. Bộ 52 lá xáo mới mỗi ván.</p>`;
  onStake(() => PLAY.baicao(msg));
  $('deal').onclick = () => {
    if (!pay(stake)) return PLAY.baicao(need);
    const d = deck(), me = [], cai = [];
    for (let i = 0; i < 3; i++) { me.push(d.pop()); cai.push(d.pop()); }
    const x = bcXet(me, cai), bet = stake, back = x.he === 1 ? bet : tron(bet * x.he), net = back - bet;
    settle('baicao', bet, back);
    bc3Dien(me, cai, bet, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (dev/choi.js)
function bc3Dien(me, cai, bet, back) {
  const x = bcXet(me, cai), net = back - bet;
  bcCu = { ...x, me, cai, bet };
  PLAY.baicao(`${x.kq ? (x.kq > 0 ? 'Bạn hơn điểm' : 'Nhà cái hơn điểm') : 'Bằng điểm'}. ${outcome(net)}`);
    if (still()) return reveal(0, 'bai', net, bet);
    stopReveal();
    const M = trongBody('.hang.toi .la'), C = trongBody('.hang.nc .la');
    // Chia xen ke: la cua ban ngua ngay, la cua nha cai up roi lat mot luot
    for (let i = 0; i < 3; i++) { chiaBai(M[i], i * 300); chiaBai(C[i], i * 300 + 150, { lat: false }); }
    C.forEach(e => e.classList.add('up'));
    C.forEach((e, i) => { chiaBai(e, 1250 + i * 90, { bay: false }); sau(1250 + i * 90, () => e.classList.remove('up')); });
    reveal(1900, 'bai', net, bet);
}

// Hinh o sanh: ba la J Q K xoe tren dia son mai
ART.baicao = () => halo(80, 60, 80) + '<ellipse cx="80" cy="94" rx="66" ry="22" fill="#3a0a10" stroke="url(#gGold)" stroke-width="3"/>'
  + pcard('J', '♠', 46, 66, -20, 1.2) + pcard('K', '♦', 114, 66, 20, 1.2) + pcard('Q', '♥', 80, 56, 0, 1.3)
  + '<circle cx="80" cy="104" r="17" fill="#14060a" stroke="url(#gGold)" stroke-width="3"/><text x="80" y="112" font-size="22" font-weight="800" text-anchor="middle" fill="#ffe9a6">9</text>' + spark(24, 24, 8) + spark(140, 28, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.baicao = s => tmCanh(s, ['baicao/nen', 'baicao/j', 'baicao/q', 'baicao/k', 'baicao/chin']);

// Quan tri doi ti le (g/tile.js): giu Ba Tay x3, doi he so thang thuong
if (typeof TILE === 'object') {
  TILE.TRO.baicao = {
    dat(L) {
      const x = bcDem();
      BC3_HE.thang = L ? Math.round((L * x.tong - x.hoa - x.batay * BC3_HE.batay) / x.thang * 100) / 100 : 1.9;
    },
    cua: () => [['Mỗi ván', bcRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
