// Poker Doi Bai (pokerdoi): chia nam la, chon la giu, doi cac la con lai mot lan, tra theo nam la cuoi.
// Chip tru mot lan luc chia. Van do o w.live.pokerdoi { bet, c, giu, he, done }: dong lai mo tiep dung van.
// La thay the chi rut luc bam Doi (rnd) nen ban luu khong chua san ket qua nao de doc truoc.
// He so la tong nhan lai theo lan muc dat. Bang goc tra 96,147% khi giu toi uu: test/pokerdoi.test.js vet can chung minh.
const PD_GOC = [800, 50, 25, 7, 5, 4, 3, 2, 1]; // cung thu tu bo voi PK (mini.js)
const PD_HE = [...PD_GOC];
// Xac suat tung bo khi giu toi uu voi bang goc (vet can). Nhan ca bang voi mot so thi cach giu toi uu khong doi
const PD_P = [.00002489287743, .00010777060859, .00236213647333, .01151088060541, .01090369565156, .01128179097181, .07443153312994, .12925441418452, .21509061653897];
const pdRtp = (he = PD_HE) => PD_P.reduce((s, p, i) => s + p * he[i], 0);
const pdBo = () => Array.from({ length: 52 }, (_, i) => [2 + (i >> 2), i & 3]);
// La khong giu duoc thay bang la rut tu 47 la con lai; la da bo khong quay lai
function pdRut(c, giu, boc = rnd) {
  const con = pdBo().filter(x => !c.some(y => y[0] === x[0] && y[1] === x[1]));
  return c.map((la, i) => giu[i] ? la : con.splice(boc(con.length), 1)[0]);
}

const pdSo = x => String(+x.toFixed(3)).replace('.', ',');
const pdLung = '<b class="pd-lung"></b>';
const pdMat = c => !c ? pdLung : typeof bnLa === 'function' ? bnLa(c) : cardSvg(c);
const pdTen = k => k < 0 ? 'Chưa có bộ' : PK[k][0];
let pdLuc = -1e9; // luc bam Chia hoac Doi gan nhat: cham doi khong duoc lam ca hai viec
const pdChamDoi = e => { if (!e) return false; if (e.timeStamp - pdLuc < 450) return true; pdLuc = e.timeStamp; return false; };

// Dien chia bai va doi bai cua van o w.live.pokerdoi: dung chung voi van do may chu giu (dev/choi.js)
function pdDienChia() {
  PLAY.pokerdoi();
  if (still()) return;
  stopReveal();
  trongBody('.pd-ban .la').forEach((e, i) => chiaBai(e, i * 140));
  reveal(1200, 'bai');
}
function pdDienDoi(g, doi) {
  const k = pkRank(g.c), net = g.back - g.bet;
  PLAY.pokerdoi(`${k < 0 ? 'Không có bộ' : PK[k][0]}. ${outcome(net)}`);
  if (still() || !doi.length) return reveal(0, 'bai', net, g.bet);
  stopReveal();
  const L = trongBody('.pd-ban .la');
  doi.forEach((i, n) => chiaBai(L[i], n * 160));
  reveal(Math.max(800, doi.length * 160 + 650), 'bai', net, g.bet);
}

PLAY.pokerdoi = (msg = '') => {
  const g = w.live.pokerdoi, dang = !!g && !g.done, he = dang ? g.he : PD_HE, k = g ? pkRank(g.c) : -1;
  const trung = g ? pkBo(g.c, k) : [];
  const bangCu = !!g?.done && String(g.he) !== String(PD_HE); // quan tri doi muc khi van dang do: khong to sang bang moi
  const la = i => {
    const c = g?.c[i], giu = dang && g.giu[i];
    return `<button class="la ${giu ? 'giu' : ''} ${trung[i] ? 'len' : ''}" id="pdLa${i}" ${dang ? `aria-pressed="${!!giu}"` : 'disabled'} aria-label="${c ? `${face(c[0])}${'♠♣♦♥'[c[1]]}` : 'Bài úp'}"><span>${pdMat(c)}<i aria-hidden="true">${pdLung}</i></span><em>Giữ</em></button>`;
  };
  const doi = dang ? 5 - g.giu.filter(Boolean).length : 0;
  $('body').innerHTML = `<h2>Poker Đổi Bài</h2>${balance()}<div class="pd-trai"><div class="pd-bang">${PK.map(([n], i) => `<span class="${g?.done && !bangCu && i === k ? 'got' : ''}">${n}<b>x${pdSo(he[i])}</b></span>`).join('')}</div>
    <div class="table pd-ban">${hopBai}<div class="hang${g?.done && k >= 0 ? ' an' : ''}">${[0, 1, 2, 3, 4].map(la).join('')}</div></div></div>
    <div class="pd-phai">    <p class="msg" role="status">${msg || (dang ? k >= 0 ? `Đang có: ${PK[k][0]}. Chạm lá muốn giữ` : 'Chạm lá muốn giữ' : g ? k >= 0 ? PK[k][0] : 'Không có bộ' : 'Chọn mức rồi chia bài')}</p>
    ${bangCu && k >= 0 ? `<p class="rule">Ván vừa rồi trả x${pdSo(g.he[k])} theo bảng lúc chia. Bảng đang hiện áp dụng cho ván sau.</p>` : ''}
    ${dang ? `<p class="pd-coc"><img src="${chipAnh(g.bet)}" alt=""> Đã đặt <b>${fmt(g.bet)}</b> chip</p><button class="go" id="pdDoi">${doi ? `Đổi ${doi} lá` : 'Giữ cả năm lá'}</button>`
    : `${chipsSanh('pokerdoi')}<button class="go" id="pdChia">Chia bài</button>`}
    <p class="rule">Chia năm lá. Chạm để giữ, rồi đổi các lá còn lại một lần. Trả theo năm lá sau khi đổi.</p>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Chip lẻ làm tròn ngẫu nhiên, trung bình đúng hệ số.</p>
    <p class="rule">Tổng trả về lý thuyết khoảng ${pdSo(+(pdRtp(he) * 100).toFixed(2))}% khi giữ bài theo cách tối ưu, giữ cách khác thì thấp hơn. Bộ 52 lá xáo mới mỗi ván.</p></div>`;
  if (dang) {
    for (let i = 0; i < 5; i++) $('pdLa' + i).onclick = () => {
      if (w.live.pokerdoi !== g || g.done) return;
      g.giu[i] = g.giu[i] ? 0 : 1; save(); tieng('card'); PLAY.pokerdoi();
    };
    $('pdDoi').onclick = e => {
      if (w.live.pokerdoi !== g || g.done || pdChamDoi(e)) return;
      const doi = [0, 1, 2, 3, 4].filter(i => !g.giu[i]);
      g.c = pdRut(g.c, g.giu); g.done = true;
      const k = pkRank(g.c), back = k < 0 ? 0 : tron(g.bet * g.he[k]), net = back - g.bet;
      g.back = back; // soi.js doi chieu (chip le lam tron ngau nhien)
      settle('pokerdoi', g.bet, back); // settle luu ca van da xong
      pdDienDoi(g, doi);
    };
    return;
  }
  onStake(() => PLAY.pokerdoi(msg));
  $('pdChia').onclick = e => {
    if ((w.live.pokerdoi && !w.live.pokerdoi.done) || pdChamDoi(e)) return;
    if (!pay(stake)) return PLAY.pokerdoi(need);
    w.live.pokerdoi = { bet: stake, c: deck().slice(0, 5), giu: [0, 0, 0, 0, 0], he: [...PD_HE], done: false };
    save(); pdDienChia();
  };
};

// Hinh o sanh du phong: nam la xoe, hai la dang giu
ART.pokerdoi = () => halo(80, 60, 80) + pcard('A', '♠', 30, 74, -28) + pcard('A', '♥', 55, 62, -14, 1.1) + pcard('K', '♦', 82, 58, 0, 1.1) + pcard('7', '♣', 108, 66, 16) + pcard('2', '♦', 132, 80, 30)
  + '<rect x="42" y="92" width="50" height="22" rx="11" fill="url(#gGold)" stroke="#3a1c00" stroke-width="3"/><text x="67" y="108" font-size="15" font-weight="800" text-anchor="middle" fill="#2a1503">GIỮ</text>' + spark(24, 24, 8) + spark(140, 30, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.pokerdoi = s => tmCanh(s, ['pokerdoi/nen', 'pokerdoi/l1', 'pokerdoi/l2', 'pokerdoi/moi', 'pokerdoi/giu']);

// Quan tri doi ti le (g/tile.js): nhan ca bang voi cung mot so (giu ba chu so le) nen cach giu toi uu va ti le tra deu nhan theo.
// Van dang do giu bang he so ghi luc chia (w.live.pokerdoi.he).
if (typeof TILE === 'object') {
  TILE.TRO.pokerdoi = {
    dat(L) {
      const x = L ? L / pdRtp(PD_GOC) : 1;
      PD_GOC.forEach((m, i) => { PD_HE[i] = Math.round(m * x * 1000) / 1000; });
    },
    cua: () => [['Mỗi ván, giữ tối ưu', pdRtp()]], quay: 1,
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
