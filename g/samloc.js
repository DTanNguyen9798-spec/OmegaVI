// Sam Loc: 1 nguoi 3 may, moi nha 10 la. Ma la bai, bo bai va may choi dung chung voi g/tienlen.js; luat rieng o day.
// Khac Tien Len: khong xet chat, khong co doi thong, co bao Sam. La so = bac * 4 + chat, bac 0..12 la 3..A, 2.
const SM_LA = 10;
// Bao Sam thanh cong nhan SM_SAM lan muc dat (da tru phe). Muc nay chot theo mo phong trong test/samloc.test.js
const SM_SAM = 4.75;
const smTraSam = bet => Math.floor(bet * SM_SAM);
const smType = cards => { const x = tlType(cards); return x && x.t !== 'thong' ? x : null; };
// Cung loai thi phai hon BAC (cung bac khac chat khong chan duoc). Chat heo: tu quy, theo tlBeats
const smBeats = (a, b) => !!a && a.t !== 'thong' && tlBeats(a, b) && (!b || a.t !== b.t || a.n !== b.n || tlRank(a.top) > tlRank(b.top));
const smLegal = (hand, table) => { const b = table ? smType(table) : null; return tlMoves(hand).filter(m => smBeats(smType(m), b)); };
// Cac bo cua tay bai: theo cach chia cua may Tien Len, doi thong thi tach thanh tung doi
const smGroups = hand => tlPlan(hand).flatMap(g => tlType(g).t === 'thong' ? Array.from({ length: g.length / 2 }, (_, i) => g.slice(i * 2, i * 2 + 2)) : [g]);

// ===== Uoc luong bo de bi chan, chi tu bai cua minh: 42 la chua thay, moi doi thu cam 10 la =====
const smC = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
// Xac suat mot doi thu co it nhat k la trong u la chua thay cua mot bac
const smCo = (u, k) => { let s = 0; for (let j = k; j <= u; j++) s += smC(u, j) * smC(42 - u, 10 - j) / smC(42, 10); return s; };
function smRisk(cards, hand) {
  const x = smType(cards), r = tlRank(x.top), u = Array(13).fill(4);
  hand.forEach(c => u[tlRank(c)]--);
  let ne = 1; // xac suat mot doi thu khong chan duoc
  if (x.t === 'sanh') for (let t = r + 1; t < 12; t++) { let p = 1; for (let i = 0; i < x.n; i++) p *= smCo(u[t - i], 1); ne *= 1 - p; }
  else {
    for (let t = r + 1; t < 13; t++) ne *= 1 - smCo(u[t], x.n);
    if (r === 12 && x.n <= 2) for (let t = 0; t < 12; t++) ne *= 1 - smCo(u[t], 4);
  }
  return 1 - ne ** 3;
}
// Thu tu danh khi bao Sam: bo chac nhat truoc, bo de bi chan nhat de cuoi (la cuoi ra het thi khong ai chan duoc nua)
const smThuTu = hand => smGroups(hand).map(g => [g, smRisk(g, hand)]).sort((a, b) => a[1] - b[1]);
// Kha nang (uoc luong) bao Sam tron lot
const smChac = hand => smThuTu(hand).slice(0, -1).reduce((p, x) => p * (1 - x[1]), 1);
const SM_NGUONG = .7; // may bao Sam khi uoc luong tu muc nay

const smNhoNhat = moves => moves.sort((a, b) => tlIsBomb(smType(a)) - tlIsBomb(smType(b)) || Math.max(...a) - Math.max(...b))[0];
// ===== May. Chi nhan bai cua minh, bai tren ban, so la moi ghe va ai dang bao Sam =====
function smBot(v) {
  const { hand, table, me, sam } = v;
  if (sam === me) return tlSort(smLegal(hand, table).find(m => m.length === hand.length) || smThuTu(hand)[0][0]);
  const moves = smLegal(hand, table);
  if (!moves.length) return null;
  // Co nguoi bao Sam: chan duoc la chan ngay, dung bo nho nhat, giu tu quy neu co cach khac
  if (sam != null) return tlSort(smNhoNhat(moves));
  if (!table) {
    // Con hai bo thi ra bo chac hon truoc
    const g = smGroups(hand);
    return g.length === 2 ? tlSort(smThuTu(hand)[0][0]) : tlBot(v, moves);
  }
  // Choi 10 la thi bo luot la thiet (mo phong): chan duoc la chan, bang nuoc it pha bo nhat
  const gia = m => tlCost(hand.filter(c => !m.includes(c))) + tlRank(Math.max(...m)) * .04;
  return tlSort(moves.map(m => [m, gia(m)]).sort((a, b) => a[1] - b[1])[0][0]);
}
const smView = (g, p) => ({ ...tlView(g, p), sam: g.sam });

// ===== Van bai =====
function smWhite(hand) {
  const c = tlByRank(hand).map(a => a.length);
  if (c[12] === 4) return 'Tứ quý heo';
  if (c.slice(0, 12).join('').includes('1111111111')) return 'Sảnh mười lá';
  if (c.reduce((s, x) => s + (x >> 1), 0) >= 5) return 'Năm đôi';
  return null;
}
// turn: ghe di truoc (rut ngau nhien moi van). cards: 52 la da xao. hoi: dang cho nguoi choi quyet bao Sam
function smNew(bet, turn, cards) {
  const hands = [0, 1, 2, 3].map(i => tlSort(cards.slice(i * SM_LA, i * SM_LA + SM_LA)));
  const g = { bet, hands, turn, table: null, by: -1, prev: null, passed: [false, false, false, false], sam: null, hoi: true, done: false };
  const kinds = ['Tứ quý heo', 'Sảnh mười lá', 'Năm đôi'];
  const w0 = [0, 1, 2, 3].map(i => (turn + i) % 4).map(p => [p, kinds.indexOf(smWhite(hands[p]))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
  if (w0) Object.assign(g, { done: true, hoi: false, win: w0[0], white: kinds[w0[1]] });
  return g;
}
// Nguoi choi quyet truoc (bao = true/false). Khong bao thi may xet theo thu tu di, moi may chi nhin bai minh
function smBao(g, bao) {
  if (!g.hoi || g.done) return false;
  const p = bao ? 0 : [0, 1, 2, 3].map(i => (g.turn + i) % 4).find(i => i && smChac(g.hands[i]) >= SM_NGUONG);
  g.hoi = false;
  if (p !== undefined) { g.sam = p; g.turn = p; }
  return true;
}
// Nhu tlApply; bao Sam ma bi chan thi van ket thuc ngay, nguoi chan thang
function smApply(g, p, cards) {
  if (g.hoi || (cards && !smBeats(smType(cards), g.table ? smType(g.table) : null))) return null;
  const ev = tlApply(g, p, cards);
  if (ev && cards && g.sam != null && p !== g.sam) Object.assign(g, { done: true, win: p, chan: true });
  return ev;
}
// Tien tra mot lan khi xong van (muc dat da thu luc chia)
const smTra = g => g.win !== 0 ? 0 : g.sam === 0 ? smTraSam(g.bet) : tlPrize(g.bet);

// ===== Giao dien: dung chung ban, ghe va dien cua g/tienlen.js =====
const TL_SAMLOC = {
  ...TL_THUONG, khoa: 'samloc', ten: 'Sâm Lốc', phu: 'Mười lá', logo: 'SÂM LỐC', soLa: SM_LA,
  tao: coc => smNew(coc, rnd(4), deck().map(tlCode)),
  di: smApply,
  may: (g, p) => smBot(smView(g, p)),
  loai: smType,
  chan: smBeats,
  nuoc: g => smLegal(g.hands[0], g.table),
  tra: smTra,
  ket: g => g.sam == null ? '' : g.chan ? ` ${tlWho(g.win)} chặn được Sâm của ${tlWho(g.sam)}.` : ` ${tlWho(g.sam)} báo Sâm thành công.`,
  hu: g => g.sam == null ? `Hũ ${fmt(tlPrize(g.bet))}` : `${tlWho(g.sam)} báo Sâm`,
  cuoc: () => `Bốn nhà cùng góp ${fmt(stake)}, về nhất nhận ${fmt(tlPrize(stake))} chip. Báo Sâm trọn lọt nhận ${fmt(smTraSam(stake))} chip.`,
  hoiHtml: g => `<div class="tl-hand">${g.hands[0].map((c, i) => `<button data-tl="${c}" style="--i:${i}" aria-label="${tlName(c)}">${tlCard(c)}</button>`).join('')}</div>
    <div class="tl-acts sm-hoi"><button class="go" id="sm-bao">Báo Sâm</button><button class="go alt" id="sm-khong">Không báo</button></div>
    <p class="rule">Báo Sâm trọn lọt nhận ${fmt(smTraSam(g.bet))}, bị chặn là thua. ${g.turn ? `Không báo thì ${tlWho(g.turn)} đi trước.` : 'Không báo thì bạn vẫn đi trước.'}</p>`,
  hoiGan(g) {
    const chon = bao => {
      if (tlState() !== g || !smBao(g, bao)) return;
      g.say = g.sam == null ? '' : `${tlWho(g.sam)} báo Sâm`;
      save(); tlRender(''); tlRun();
      if (g.sam != null) { tlShout('BÁO SÂM!'); window.sfx?.('chop'); }
    };
    $('sm-bao').onclick = () => chon(true);
    $('sm-khong').onclick = () => chon(false);
    $('tl-msg').textContent = 'Xem bài rồi chọn: báo Sâm hay không?';
  },
  luatChung: `<li>Mỗi nhà 10 lá. 3 nhỏ nhất, 2 (heo) lớn nhất. Không xét chất: cùng bậc thì không chặn được nhau.</li>
      <li>Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá (không chứa 2). Không có đôi thông. Chặn bằng bộ cùng loại, cùng số lá, bậc cao hơn.</li>
      <li>Người đi trước rút ngẫu nhiên mỗi ván. Đã bỏ lượt thì chờ hết vòng.</li>
      <li>Chặt heo: tứ quý chặt 1 heo hoặc đôi heo. Chặt chỉ giành lượt, không phạt thêm chip. Được về bằng heo, không phạt thối.</li>
      <li>Tới trắng, thắng ngay: tứ quý heo, sảnh mười lá liền nhau, năm đôi.</li>`,
  luat: `<li>Mỗi nhà góp một mức cược khi chia bài. Về nhất nhận cả bốn phần, trừ 5% phế (3,8 lần mức đặt, làm tròn xuống).</li>
      <li>Báo Sâm: trước lá đầu, bạn được hỏi trước, sau đó từng máy chỉ nhìn bài của mình mà quyết. Người báo đi trước và phải ra hết bài mà không bị ai chặn. Chặn được một lần là ván kết thúc ngay, người chặn thắng (bạn chặn được thì nhận 3,8 lần).</li>
      <li>Bạn báo Sâm trọn lọt thì nhận ${String(SM_SAM).replace('.', ',')} lần mức đặt (đã trừ phế). Báo hỏng chỉ mất mức đã đặt, không trừ thêm.</li>
      <li>Máy luôn chặn khi chặn được. Đây là trò đối kháng có kỹ năng: mô phỏng nhiều ván, đánh như máy thu về khoảng 95%, chọn lúc báo Sâm kỹ thì khoảng 97%. Người tính bài giỏi hơn máy có thể thu cao hơn.</li>`,
};
PLAY.samloc = () => { tlStop(); tlKieu = TL_SAMLOC; $('dlg').classList.add('g-tienlen'); tlRender(''); tlRun(); };

// O game
ART.samloc = () => halo(80, 62, 82) + pcard('10', '♥', 46, 74, -24, 1.15) + pcard('J', '♥', 68, 62, -8, 1.15) + pcard('Q', '♥', 92, 62, 8, 1.15) + pcard('K', '♥', 114, 74, 24, 1.15)
  + '<rect x="38" y="96" width="84" height="30" rx="15" fill="#12060c" stroke="url(#gGold)" stroke-width="4"/><text x="80" y="118" font-size="20" font-weight="800" text-anchor="middle" fill="#ffe9a6">SÂM!</text>' + spark(24, 26, 9) + spark(140, 24, 8);

if (typeof SS_CANHS === 'object') SS_CANHS.samloc = s => tmCanh(s, ['samloc/nen', 'samloc/l1', 'samloc/l2', 'samloc/l3', 'samloc/chu', 'samloc/bui']);
