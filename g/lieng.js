// Lieng (lieng): ba la moi ben, ban dau ba may. Dat ga mot muc, xem bai roi up, theo (them 1 muc) hay to (them 3 muc).
// May quyet sau, chi tu bai cua no va nuoc cua ban: theo neu bai manh hon phan bai LG_CAP cua cap. Nhung vay nguoi choi gioi nhat tinh
// dung duoc nuoc tot nhat cho tung tay bai, va do duoc duoi 100% voi moi to hop cap (test/lieng-do.js). Doi LG_CAP hay LG_HE phai do lai.
const LG_HE = [19, 20]; // nguoi thang nhan 19/20 ca ga, lam tron xuong
const LG_THEM = { up: 0, theo: 1, to: 3 };
// Vi sao khong chia duoc o muc nay ('' la duoc). To la 4 lan muc, tran mot van 10 trieu; con duoi 2 lan muc thi chia xong chac chan phai up. choi.js dung chung
const LG_TRAN = 2500000;
const lgLoi = (muc, chip) => muc > LG_TRAN ? `Mỗi ván Liêng đặt tối đa ${(LG_TRAN * 4).toLocaleString('vi-VN')} chip, mà tố là 4 lần mức, nên mức cao nhất là ${LG_TRAN.toLocaleString('vi-VN')} chip. Chọn mức nhỏ hơn.`
  : chip < 2 * muc ? `Liêng cần ít nhất 2 lần mức để còn theo được: ${(2 * muc).toLocaleString('vi-VN')} chip. Chọn mức nhỏ hơn.` : '';
// [phan bai yeu hon can co de theo nuoc theo, de theo nuoc to] theo cap 1..5
const LG_CAP = [null, [.45, .65], [.5, .7], [.55, .7], [.55, .75], [.6, .75]], LG_CAP_GOC = 3;
// Sap > Lieng > Anh > diem; bang nhau thi so la to nhat roi chat (co 3 > ro 2 > chuon 1 > bich 0). Hai tay trong mot bo khong bao gio bang nhau
function lgXet(h) {
  const r = h.map(c => c[0]).sort((a, b) => a - b), top = Math.max(...h.map(c => c[0] * 4 + c[1]));
  if (r[0] === r[2]) return { ten: 'Sáp', v: 40000 + r[0] };
  const at = r[0] === 2 && r[1] === 3 && r[2] === 14;
  if (at || (r[1] === r[0] + 1 && r[2] === r[1] + 1)) { const cao = at ? 3 : r[2]; return { ten: 'Liêng', v: 30000 + cao * 4 + h.find(c => c[0] === cao)[1] }; }
  if (r.every(x => x >= 11 && x <= 13)) return { ten: 'Ảnh', v: 20000 + top };
  const d = h.reduce((s, [x]) => s + (x === 14 ? 1 : x < 10 ? x : 0), 0) % 10;
  return { ten: `${d} điểm`, v: d * 1000 + top };
}
let lgBang; // suc manh cua ca 22.100 tay bai, xep tang dan
function lgManh(h) {
  if (!lgBang) {
    const la = [];
    for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) la.push([r, s]);
    lgBang = [];
    for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) lgBang.push(lgXet([la[i], la[j], la[k]]).v);
    lgBang.sort((a, b) => a - b);
  }
  const v = lgXet(h).v;
  let a = 0, b = lgBang.length;
  while (a < b) { const m = a + b >> 1; if (lgBang[m] < v) a = m + 1; else b = m; }
  return a / lgBang.length; // phan tay bai yeu hon
}
const lgMayTheo = (h, cap, nuoc) => lgManh(h) >= LG_CAP[cap][nuoc === 'to' ? 1 : 0];
// bo: chia xen ke tu cuoi (ban, may 1, 2, 3); cap: cap cua ba ghe may
function lgMoi(muc, bo, cap = [LG_CAP_GOC, LG_CAP_GOC, LG_CAP_GOC]) {
  const tay = [[], [], [], []];
  for (let i = 0; i < 3; i++) for (const h of tay) h.push(bo.pop());
  return { muc, bet: muc, me: tay[0], tay: tay.slice(1), capMay: [null, ...cap] };
}
// Nuoc cua nguoi choi ket thuc van: tra ve so chip nhan lai (0 la thua hoac up). g.theoTay { ghe: theo hay up }: chi cong cu ghe may cua ban DEV dat, binh thuong khong co
function lgDi(g, nuoc) {
  g.nuoc = nuoc; g.bet += LG_THEM[nuoc] * g.muc; g.done = true; g.win = -1;
  g.theo = g.tay.map((h, i) => nuoc !== 'up' && (g.theoTay?.[i + 1] ?? lgMayTheo(h, g.capMay[i + 1], nuoc)));
  if (nuoc === 'up') return g.back = 0;
  const vao = g.theo.filter(Boolean).length, ga = g.bet * (1 + vao) + g.muc * (3 - vao);
  g.win = [g.me, ...g.tay].reduce((n, h, i, a) => (!i || g.theo[i - 1]) && lgXet(h).v > lgXet(a[n]).v ? i : n, 0);
  return g.back = g.win ? 0 : /*{DEV*/g.tile !== undefined ? Math.floor(ga * g.tile / 100) : /*LIVE:}*/Math.floor(ga * LG_HE[0] / LG_HE[1]);
}

const LG_TEN = ['Tuyết Lan', 'Tám Nghĩa', 'Hai Thành'];
const lgLung = '<b class="lg-lung"></b>';
const lgLa = c => `<span class="la"><span>${!c?.length ? lgLung : typeof bnLa === 'function' ? bnLa(c) : cardSvg(c)}</span></span>`;
const lgHang = (h, cls = '') => `<div class="hang ${cls}">${(h || [null, null, null]).map(lgLa).join('')}</div>`;
PLAY.lieng = msg => {
  const g = w.live.lieng, on = g && !g.done;
  const may = i => {
    const h = g?.done ? g.tay[i] : null, ben = g?.done && g.nuoc !== 'up' ? g.theo[i] ? 'Theo gà' : 'Úp' : '';
    return `<div class="lg-may${g?.done && g.win === i + 1 ? ' an' : ''}${ben === 'Úp' ? ' kem' : ''}"><p class="diem">${LG_TEN[i]}<span class="nhan-may">Máy</span></p>${lgHang(h)}<p class="lg-tt">${h ? `<span>${lgXet(h).ten}</span>` : ''}${ben ? `<b>${ben}</b>` : ''}</p></div>`;
  };
  const vao = g?.done ? g.theo.filter(Boolean).length : 0, ga = !g ? 0 : g.done && g.nuoc !== 'up' ? g.bet * (1 + vao) + g.muc * (3 - vao) : g.muc * 4;
  $('body').innerHTML = `<h2>Liêng</h2>${balance()}<div class="lg-ban">${hopBai}<div class="lg-hang-may">${[0, 1, 2].map(may).join('')}</div>
    <p class="lg-giua">${g ? `<img src="${chipAnh(g.muc)}" alt=""><b>Gà ${fmt(ga)}</b>` : 'Ba lá đấu ba máy'}</p>
    <div class="lg-toi${g?.done && g.win === 0 ? ' an' : ''}">${lgHang(g?.me, 'toi')}<p class="diem">${window.anhToi?.() ?? ''}Bạn${g ? `: ${lgXet(g.me).ten}` : ''}</p></div></div>
    <p class="msg" role="status">${msg || (on ? 'Đến lượt bạn: úp, theo hay tố' : 'Chọn mức rồi chia bài')}</p>
    ${on ? `<div class="lg-nut"><button class="go alt" id="lgUp">Úp</button><button class="go" id="lgTheo">Theo gà ${fmt(g.muc)}</button><button class="go" id="lgTo">Tố ${fmt(3 * g.muc)}</button></div>` : `${chipsSanh('lieng')}<button class="go" id="deal">Chia bài</button>`}
    <p class="rule">Bạn và ba máy mỗi bên ba lá. Đặt gà một mức, xem bài rồi chọn úp, theo (thêm 1 mức) hoặc tố (thêm 3 mức).</p>
    <p class="rule">Sáp (ba lá cùng số) lớn nhất, rồi Liêng (ba lá liên tiếp, Q K A lớn nhất, A 2 3 nhỏ nhất), rồi Ảnh (ba lá J, Q, K), cuối cùng tính điểm hàng đơn vị.</p>
    <p class="rule">Bằng nhau thì so lá to nhất, rồi chất: cơ, rô, chuồn, bích.</p>
    <p class="rule">Máy theo thì góp bằng bạn, máy úp mất phần gà. Máy chỉ nhìn bài của nó và nước của bạn.</p>
    <p class="rule">Phải có ít nhất 2 lần mức mới chia bài, để còn theo được. Mức cao nhất ${LG_TRAN.toLocaleString('vi-VN')} chip.</p>
    <p class="rule">Người thắng nhận ${/*{DEV*/String((typeof TILE === 'object' && TILE.mucBai('lieng')) || LG_HE[0] * 100 / LG_HE[1]).replace('.', ',')/*LIVE:LG_HE[0] * 100 / LG_HE[1]}*/}% cả gà, làm tròn xuống.</p>`;
  if (on) {
    for (const [id, nuoc] of [['lgUp', 'up'], ['lgTheo', 'theo'], ['lgTo', 'to']]) $(id).onclick = e => {
      if (lgChamDoi(e) || vanHet('lieng', g)) return;
      const them = LG_THEM[nuoc] * g.muc;
      if (them && !pay(them, 'lieng')) return PLAY.lieng(need);
      settle('lieng', g.bet + them, lgDi(g, nuoc));
      lgDien(g);
    };
    return;
  }
  onStake(() => PLAY.lieng(msg));
  $('deal').onclick = () => {
    if (vanDang('lieng')) return;
    const loi = w.chip >= stake || stake > LG_TRAN ? lgLoi(stake, w.chip) : ''; if (loi) return PLAY.lieng(loi);
    if (!pay(stake)) return PLAY.lieng(need);
    w.live.lieng = lgMoi(stake, deck()); save();
    lgChia();
  };
};
// Cham dup vao Chia bai: cu thu hai roi dung nut Theo ga vua hien ra, khong duoc tru them chip
let lgLuc = -1e9;
const lgChamDoi = e => !!(e?.isTrusted && performance.now() - lgLuc < 350);
function lgChia() {
  lgLuc = performance.now();
  PLAY.lieng();
  if (still()) return;
  trongBody('.hang.toi .la').forEach((e, i) => chiaBai(e, i * 260));
  trongBody('.lg-may .la').forEach((e, i) => chiaBai(e, i % 3 * 260 + 80 + (i / 3 | 0) * 50, { lat: false }));
}
// Dien van da chot: dung chung voi van do may chu chia (g/choi.js)
function lgDien(g) {
  const net = g.back - g.bet;
  PLAY.lieng(`${g.nuoc === 'up' ? 'Bạn úp bài' : g.win ? 'Máy thắng ván' : 'Bạn thắng ván'}. ${outcome(net)}`);
  if (still()) return reveal(0, 'bai', net, g.bet);
  stopReveal();
  trongBody('.lg-may .la').forEach((e, i) => chiaBai(e, (i / 3 | 0) * 220 + i % 3 * 60, { bay: false }));
  reveal(800, 'bai', net, g.bet);
}

// Hinh o sanh: lieng 4 5 6 xoe va chong chip
ART.lieng = () => halo(80, 60, 80) + '<ellipse cx="80" cy="94" rx="66" ry="22" fill="#14203a" stroke="url(#gGold)" stroke-width="3"/>'
  + pcard('4', '♥', 46, 66, -20, 1.2) + pcard('6', '♥', 114, 66, 20, 1.2) + pcard('5', '♥', 80, 56, 0, 1.3) + coin(80, 106, 14) + spark(24, 24, 8) + spark(140, 28, 7);

if (typeof SS_CANHS === 'object') SS_CANHS.lieng = s => tmCanh(s, ['lieng/nen', 'lieng/b4', 'lieng/b5', 'lieng/b6', 'lieng/chip']);
