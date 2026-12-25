// Sam Loc: 1 nguoi 3 may, moi nha 10 la. La bai, ban, ghe va phan dien dung chung voi g/tienlen.js; luat danh, bao Sam, cach tra va cach may nghi o day.
// Khac Tien Len: khong xet chat, khong co doi thong, co bao Sam. La so = bac * 4 + chat, bac 0..12 la 3..A, 2.
const SM_LA = 10;
// He so tra theo muc dat, da gom von: ve nhat, bao Sam tron lot. Thua thi moi la da ra duoc hoan SM_HOAN muc dat (bao Sam hong thi khong).
// Phan hoan lam nguoi danh binh thuong do thiet so voi nguoi rat gioi. Chot theo so do cua test/samloc-do.js; doi luat, cach may danh hay SM_MAU phai do lai
const SM_GOC = [2.1, 2.3], SM_HE = [...SM_GOC], SM_HOAN = .1;
const smType = cards => { const x = tlType(cards); return x && x.t !== 'thong' ? x : null; };
// Cung loai thi phai hon BAC (cung bac khac chat khong chan duoc). Chat heo: tu quy, theo tlBeats
const smBeats = (a, b) => !!a && a.t !== 'thong' && tlBeats(a, b) && (!b || a.t !== b.t || a.n !== b.n || tlRank(a.top) > tlRank(b.top));

// ===== May: dem bai da ra, rut thu bai con an roi choi thu toi het van =====
// Luat khong xet chat nen o day tay bai la { c: 13 so dem theo bac, n: so la, k: khoa }. Nuoc la mot so: loai << 8 | so la << 4 | bac tren cung;
// loai 0 rac, 1 doi, 2 ba, 3 tu quy, 4 sanh; -1 la bo luot.
// SM_MAU: so van choi thu cho moi nuoc xet; SM_MO: so nuoc xet; SM_PHAT: do tin vao viec mot nha da bo luot; SM_MAU_BAO: so van thu khi xet bao Sam
const SM_MAU = 60, SM_MO = 9, SM_PHAT = .35, SM_MAU_BAO = 120;
const SM_NAM = Array.from({ length: 13 }, (_, i) => 5 ** i);
const smTay = () => ({ c: new Int8Array(13), n: 0, k: 0 }), smChep = h => ({ c: h.c.slice(), n: h.n, k: h.k });
const smThem = (h, r) => { h.c[r]++; h.n++; h.k += SM_NAM[r]; };
const smDem = cards => { const h = smTay(); for (const c of cards) smThem(h, tlRank(c)); return h; };
const smSo = cards => { const x = smType(cards); return ['rac', 'doi', 'ba', 'quy', 'sanh'].indexOf(x.t) << 8 | x.n << 4 | tlRank(x.top); };
const smHon = (m, on) => (m >> 4 === on >> 4 && (m & 15) > (on & 15)) || (m >> 8 === 3 && (on & 15) === 12 && on >> 8 <= 1);
function smNuoc(h, on) {
  const out = [];
  for (let r = 0; r < 13; r++) for (let k = 1; k <= h.c[r]; k++) { const m = k - 1 << 8 | k << 4 | r; if (on < 0 || smHon(m, on)) out.push(m); }
  for (let r = 0, d = 0; r < 12; r++) { d = h.c[r] ? d + 1 : 0; for (let n = 3; n <= d; n++) { const m = 1024 | n << 4 | r; if (on < 0 || smHon(m, on)) out.push(m); } }
  return out;
}
function smBoRa(h, m) { // bo cac la cua nuoc m khoi tay bai
  const r = m & 15, n = m >> 4 & 15;
  if (m < 1024) { h.c[r] -= n; h.k -= n * SM_NAM[r]; } else for (let i = 0; i < n; i++) { h.c[r - i]--; h.k -= SM_NAM[r - i]; }
  h.n -= n;
}
// Chia tay bai thanh cac bo sao cho tong do "nang" nho nhat. Nho lai theo khoa: { v, bo: [nuoc] }
const smNang = (r, len, k) => len > 1 ? 100 : r === 12 ? (k === 1 ? 25 : 30) : k === 1 ? 100 + (11 - r) * 5 : k === 2 ? 100 + (11 - r) * 2 : k === 3 ? 95 : 40;
const smNho = new Map();
function smChia(h) {
  let x = smNho.get(h.k);
  if (x) return x;
  if (!h.n) x = { v: 0, bo: [] };
  else {
    let r = 0, v = Infinity, m0 = 0, con = null; while (!h.c[r]) r++;
    const thu = (m, len, k) => { const g = smChep(h); smBoRa(g, m); const y = smChia(g), t = smNang(r, len, k) + y.v; if (t < v) { v = t; m0 = m; con = y; } };
    for (let k = 1; k <= h.c[r]; k++) thu(k - 1 << 8 | k << 4 | r, 1, k);
    for (let len = 1; r + len <= 12 && h.c[r + len - 1]; len++) if (len >= 3) thu(1024 | len << 4 | r + len - 1, len, 1);
    x = { v, bo: [m0, ...con.bo] };
  }
  if (smNho.size > 300000) smNho.clear();
  smNho.set(h.k, x);
  return x;
}
const smBoSo = hat => { let x = hat | 0; return () => { x = (x + 0x6D2B79F5) | 0; let t = Math.imul(x ^ x >>> 15, 1 | x); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
// Cach danh nhanh trong van choi thu. s: { h: 4 tay, p: 4 cach chia (hoac null), on, by, bo: mat na da bo luot, luot, sam, thang }
function smNhanh(s, q, rd) {
  const h = s.h[q], on = s.on, bo = (s.p[q] ||= smChia(h)).bo;
  if (on < 0) {
    if (bo.length === 1) return bo[0];
    const ke = s.h[(q + 1) & 3].n; let best = 0, bv = 1e9;
    for (const m of bo) {
      const t = m >> 8, r = m & 15, n = m >> 4 & 15;
      const v = s.sam === q ? -r - (t === 3 ? 20 : 0) + rd() : r - n * .9 + (r === 12 ? 14 : 0) + (t === 3 ? 9 : 0) + (ke === 1 && n === 1 ? 16 - r : 0) + rd() * 3;
      if (v < bv) { bv = v; best = m; }
    }
    return best;
  }
  let best = -1; const r0 = on & 15;
  for (const m of bo) if (smHon(m, on) && (best < 0 || (m & 15) < (best & 15))) best = m;
  if (best >= 0) {
    if (best >> 8 !== 3 && (best & 15) === 12 && s.sam < 0 && h.n > 6 && r0 < 10) {
      let gap = 14; for (let i = 0; i < 4; i++) if (i !== q && s.h[i].n < gap) gap = s.h[i].n;
      if (gap > 5 && rd() < .5) return -1;
    }
    return best;
  }
  return smChanDuoc(h, on);
}
// Nuoc nho nhat chan duoc on (be bo neu can), -1 neu khong co
function smChanDuoc({ c }, on) {
  const t = on >> 8, r = on & 15, n = on >> 4 & 15;
  if (t < 4) { for (let i = r + 1; i < 13; i++) if (c[i] >= n) return t << 8 | n << 4 | i; }
  else for (let i = 0, d = 0; i < 12; i++) { d = c[i] ? d + 1 : 0; if (d >= n && i > r) return 1024 | n << 4 | i; }
  if (r === 12 && t <= 1) for (let i = 0; i < 12; i++) if (c[i] === 4) return 832 | i;
  return -1;
}
function smBuoc(s, q, m) { // true la het van
  if (m >= 0) {
    smBoRa(s.h[q], m); s.p[q] = null; s.on = m; s.by = q;
    if (!s.h[q].n || (s.sam >= 0 && q !== s.sam)) { s.thang = q; return true; }
  } else s.bo |= 1 << q;
  let r = q; do r = (r + 1) & 3; while (s.bo >> r & 1);
  s.luot = r;
  if (r === s.by) { s.on = -1; s.bo = 0; }
  return false;
}
const smHet = (s, rd) => { for (let i = 0; i < 300; i++) { const q = s.luot; if (smBuoc(s, q, smNhanh(s, q, rd))) return s.thang; } throw new Error('Ván thử không dừng'); };
// Rut thu ba tay bai an. Nha da bo luot truoc mot bo thi it kha nang dang cam bai chan duoc bo do
function smRut(v, rd, an, phat) {
  for (let lan = 0; ; lan++) {
    for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0, t = an[i]; an[i] = an[j]; an[j] = t; }
    const tay = [v.h]; let o = 0, w = 1;
    for (let q = 1; q < 4; q++) { const h = smTay(); for (let i = 0; i < v.n[q]; i++) smThem(h, an[o++]); tay.push(h); }
    for (const [q, on] of v.bq) if (smChanDuoc(tay[q], on) >= 0) w *= phat;
    if (lan >= 3 || rd() < w) return tay;
  }
}
const smHat = v => { let x = v.muoi ^ 2166136261; for (const l of [v.h.c, v.n, v.ra, [v.on, v.by, v.bo, v.sam]]) for (const a of l) x = Math.imul(x ^ a, 16777619); return x; };
const smAn = v => { const an = []; for (let r = 0; r < 13; r++) for (let i = v.h.c[r] + v.ra[r]; i < 4; i++) an.push(r); return an; };
const smVanThu = (tay, on, by, bo, luot, sam) => ({ h: tay.map(smChep), p: tay.map(smChia), on, by, bo, luot, sam, thang: -1 });
// Cac nuoc dem ra thu: bai con lai it "nang" nhat, nuoc nho nhat chan duoc, va bo luot
function smUngVien(v) {
  const l = smNuoc(v.h, v.on);
  if (!l.length) return [-1];
  const het = l.find(m => (m >> 4 & 15) === v.h.n); if (het !== undefined) return [het];
  if (v.sam === 0 && v.on >= 0) return [l[0]];
  const con = l.map(m => { const h = smChep(v.h); smBoRa(h, m); return [m, smChia(h).v + (m & 15) * 6 - (m >> 4 & 15) * 15]; }).sort((a, b) => a[1] - b[1]).slice(0, SM_MO).map(x => x[0]);
  if (v.on < 0) { for (const m of smChia(v.h).bo) if (!con.includes(m)) con.push(m); return con; }
  const lon = m => (m & 15) + (m >> 8 === 3 ? 20 : 0); let nho = l[0]; for (const m of l) if (lon(m) < lon(nho)) nho = m;
  if (!con.includes(nho)) con.push(nho);
  if (v.sam < 0) con.push(-1); // co nguoi bao Sam thi chan duoc la thang, khong xet bo luot
  return con;
}
// v: phan ghe nay duoc thay, ghe doi ve tuong doi (0 la minh). Chia doi dan: moi vong thu cac nuoc con lai tren cung mot loat bai gia dinh roi bo nua kem
function smNghi(v, mau = SM_MAU) {
  let con = smUngVien(v).map(m => ({ m, t: 0, n: 0 }));
  if (con.length === 1) return con[0].m;
  const rd = smBoSo(smHat(v)), an = smAn(v), vong = Math.ceil(Math.log2(con.length)), ngan = mau * Math.min(con.length, 6);
  for (let k = 0; k < vong; k++) {
    const lap = Math.max(4, Math.floor(Math.floor(ngan / vong) / con.length));
    for (let i = 0; i < lap; i++) {
      const tay = smRut(v, rd, an, SM_PHAT), h0 = rd() * 4294967296;
      for (const c of con) { const s = smVanThu(tay, v.on, v.by, v.bo, 0, v.sam); c.t += (smBuoc(s, 0, c.m) ? s.thang : smHet(s, smBoSo(h0))) === 0; c.n++; }
    }
    con.sort((a, b) => b.t * a.n - a.t * b.n);
    con = con.slice(0, (con.length + 1) >> 1);
  }
  return con[0].m;
}
// May co bao Sam khong: choi thu ca hai cach, bao khi de thang hon va tron lot tu 20%
function smNenBao(v, mau = SM_MAU_BAO) {
  if (smChia(v.h).bo.length > 5) return false;
  const rd = smBoSo(smHat(v)), an = smAn(v); let bao = 0, khong = 0;
  for (let i = 0; i < mau; i++) {
    const tay = smRut(v, rd, an, 1);
    bao += smHet(smVanThu(tay, -1, -1, 0, 0, 0), rd) === 0;
    khong += smHet(smVanThu(tay, -1, -1, 0, v.dau, -1), rd) === 0;
  }
  return bao > khong && bao > mau * .2;
}
// Phan ghe p duoc thay: bai minh va nhung gi ca ban deu thay (la da ra, so la moi nha, bai tren ban, ai da bo luot truoc bo nao). Khong co bai cua nha khac
function smView(g, p) {
  const doi = q => (q - p) & 3, ra = new Int8Array(13); for (const c of g.ra) ra[tlRank(c)]++;
  let bo = 0; g.passed.forEach((x, q) => { if (x) bo |= 1 << doi(q); });
  return { h: smDem(g.hands[p]), n: [0, 1, 2, 3].map(i => g.hands[(p + i) & 3].length), ra, on: g.table ? smSo(g.table) : -1, by: g.by < 0 ? -1 : doi(g.by), bo, sam: g.sam == null ? -1 : doi(g.sam), dau: doi(g.dau), bq: g.bq.filter(x => x[0] !== p).map(([q, on]) => [doi(q), on]), muoi: g.muoi ?? 0 };
}
// Nuoc (so) -> cac la that: lay la nho nhat cua moi bac, vi khong xet chat
function smLaBai(hand, m) {
  if (m < 0) return null;
  const l = tlByRank(hand), r = m & 15, n = m >> 4 & 15;
  return m < 1024 ? l[r].slice(0, n) : Array.from({ length: n }, (_, i) => l[r - n + 1 + i][0]);
}
const smMayDi = (g, p, mau) => smLaBai(g.hands[p], smNghi(smView(g, p), mau));

// ===== Van bai =====
function smWhite(hand) {
  const c = tlByRank(hand).map(a => a.length);
  if (c[12] === 4) return 'Tứ quý heo';
  if (c.slice(0, 12).map(x => x ? 1 : 0).join('').includes('1111111111')) return 'Sảnh mười lá';
  if (c.reduce((s, x) => s + (x >> 1), 0) >= 5) return 'Năm đôi';
  return null;
}
// dau: ghe di truoc (rut ngau nhien moi van). cards: 52 la da xao. he: he so ghi luc chia, van do giu nguyen khi quan tri doi muc.
// hoi: 1 cho nguoi choi quyet bao Sam, 2 toi luot tung may quyet, 0 la xong. bq: [ghe, bo tren ban] cac lan bo luot, ca ban deu thay.
// muoi: so rieng cua van cho may nghi, may chu khong gui ra: biet ca ma nguon cung khong doan nguoc duoc bai may tu nuoc di
function smNew(bet, dau, cards, muoi = rnd(2 ** 31)) {
  const hands = [0, 1, 2, 3].map(i => tlSort(cards.slice(i * SM_LA, i * SM_LA + SM_LA)));
  const g = { bet, he: [...SM_HE], hands, dau, turn: 0, table: null, by: -1, prev: null, ra: [], passed: [false, false, false, false], bq: [], sam: null, hoi: 1, muoi, done: false };
  const kinds = ['Tứ quý heo', 'Sảnh mười lá', 'Năm đôi'];
  const w0 = [0, 1, 2, 3].map(i => (dau + i) % 4).map(p => [p, kinds.indexOf(smWhite(hands[p]))]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0];
  if (w0) Object.assign(g, { done: true, hoi: 0, win: w0[0], white: kinds[w0[1]] });
  return g;
}
// Tra loi bao Sam: nguoi choi truoc, roi tung may theo thu tu di. null la khong hop le
function smBao(g, p, bao) {
  if (g.done || !g.hoi || p !== g.turn || typeof bao !== 'boolean') return null;
  const may = [0, 1, 2, 3].map(i => (g.dau + i) % 4).filter(Boolean), ke = p ? may[may.indexOf(p) + 1] : may[0];
  if (bao) Object.assign(g, { sam: p, hoi: 0, turn: p });
  else if (ke) Object.assign(g, { hoi: 2, turn: ke });
  else Object.assign(g, { hoi: 0, turn: g.dau });
  g.say = `${tlWho(p)} ${bao ? 'báo Sâm' : 'không báo Sâm'}`;
  return { p, bao };
}
// Nhu tlDanh; bao Sam ma bi chan thi van ket thuc ngay, nguoi chan thang
function smDanh(g, p, cards) {
  if (g.hoi || p !== g.turn || (cards && !smBeats(smType(cards), g.table ? smType(g.table) : null))) return null;
  const on = g.table && smSo(g.table), ev = tlDanh(g, p, cards);
  if (!ev) return null;
  if (cards) { if (g.sam != null && p !== g.sam) Object.assign(g, { done: true, win: p, chan: true }); }
  else { const x = g.bq.find(x => x[0] === p && x[1] >> 4 === on >> 4); if (!x) g.bq.push([p, on]); else if (on < x[1]) x[1] = on; }
  return ev;
}
// Mot viec cua ghe may dang toi luot; may chu (choi.js) cung goi
const smMay = (g, mau) => g.hoi ? smBao(g, g.turn, g.cap !== 1 && smNenBao(smView(g, g.turn))) : smDanh(g, g.turn, smMayDi(g, g.turn, mau));
// Tien tra mot lan khi xong van (muc dat da thu luc chia), nho trong g.back vi chip le lam tron ngau nhien. lam: may chu dua cach lam tron cua no vao
const smTra = (g, lam = tron) => g.back ??= lam(g.bet * (g.win ? g.sam === 0 ? 0 : SM_HOAN * (SM_LA - g.hands[0].length) : g.he[g.sam === 0 ? 1 : 0]));

// Ti le thu ve cua tung kieu nguoi choi, do bang test/samloc-do.js: [ten, phan van ve nhat, phan van bao Sam tron lot, phan muc dat duoc hoan trung binh]
// Do 25/12/2026 o he so 2,2 / 2,4, hai hat doc lap, 6.016 van: nguoi gioi thu 98,1% ±1,5, sat 100% nen ha goc xuong 2,1 / 2,3. 'Gioi nhat do duoc' la nguoi mo phong manh nhat da dung, khong phai can tren da chung minh.
const SM_DO = [['Đánh đơn giản, chặn được là chặn', .2141, 0, .3796], ['Đánh và báo Sâm như máy', .2422, .0078, .294], ['Người chơi giỏi nhất đo được', .2779, .0079, .3506]];
const smTiLe = (he = SM_HE) => SM_DO.map(([ten, a, b, c]) => [ten, a * he[0] + b * he[1] + c]);

// ===== Giao dien: dung chung ban, ghe va dien cua g/tienlen.js =====
const smX = (v, le = 3) => String(+v.toFixed(le)).replace('.', ',');
const TL_SAMLOC = {
  ...TL_THUONG, khoa: 'samloc', ten: 'Sâm Lốc', phu: 'Mười lá', logo: 'SÂM LỐC', soLa: SM_LA,
  tao: coc => smNew(coc, rnd(4), deck().map(tlCode)),
  danh: smDanh, may: g => g.hoi ? smTraLoi(smMay(g)) : tlAct(g.turn, smMayDi(g, g.turn)), loai: smType, chan: smBeats,
  // Nut Goi y: cung cach nghi voi may nhung it van thu hon; roi toi cac nuoc khac
  goiY: g => smMayDi(g, 0, 12), nuoc: g => smNuoc(smDem(g.hands[0]), g.table ? smSo(g.table) : -1).map(m => smLaBai(g.hands[0], m)),
  tra: g => smTra(g),
  ket: g => (g.win && g.back ? ` Hoàn ${fmt(g.back)} chip cho ${SM_LA - g.hands[0].length} lá bạn đã ra.` : '') + (g.sam == null ? '' : g.chan ? ` ${tlWho(g.win)} chặn được Sâm của ${g.sam ? tlWho(g.sam) : 'bạn'}.` : ` ${tlWho(g.sam)} báo Sâm thành công.`),
  hu: g => g.sam == null ? `Về nhất ${fmt(Math.floor(g.bet * g.he[0] + 1e-6))}` : `${tlWho(g.sam)} báo Sâm`,
  cuoc: () => `Về nhất nhận ${fmt(Math.floor(stake * SM_HE[0] + 1e-6))} chip, báo Sâm trọn lọt ${fmt(Math.floor(stake * SM_HE[1] + 1e-6))} chip. Thua thì mỗi lá đã ra được hoàn ${fmt(Math.floor(stake * SM_HOAN))} chip.`,
  hoiHtml: g => `<div class="tl-hand">${g.hands[0].map((c, i) => `<button data-tl="${c}" style="--i:${i}" aria-label="${tlName(c)}" tabindex="-1">${tlCard(c)}</button>`).join('')}</div>
    <div class="tl-acts sm-hoi"><button class="go" id="sm-bao" ${g.hoi === 1 ? '' : 'disabled'}>Báo Sâm</button><button class="go alt" id="sm-khong" ${g.hoi === 1 ? '' : 'disabled'}>Không báo</button></div>
    <p class="rule">Báo Sâm: đi trước, ra hết bài mà không ai chặn được thì nhận x${smX(g.he[1])}, bị chặn là thua. ${g.dau ? `Không báo thì ${tlWho(g.dau)} đi trước.` : 'Không báo thì bạn vẫn đi trước.'}</p>`,
  hoiGan() { $('sm-bao').onclick = () => smHoi(true); $('sm-khong').onclick = () => smHoi(false); },
  dienBao(ev) {
    tlRender('');
    if (ev.bao) { tlShout('BÁO SÂM!'); window.sfx?.('chop'); } else window.sfx?.('pass', ev.p);
    if (!hdTat()) hdChu(ev.bao ? 'Báo Sâm!' : 'Không báo', ev.p ? tlGhe(ev.p) : hdO('.tl-me'));
    tlRun();
  },
  noi: g => g.hoi === 1 ? 'Xem bài rồi chọn: báo Sâm hay không?' : g.hoi ? 'Các nhà khác xét báo Sâm…' : '',
  luatChung: `<li>Mỗi nhà 10 lá. 3 nhỏ nhất, 2 (heo) lớn nhất. Không xét chất: cùng bậc thì không chặn được nhau.</li>
      <li>Bộ: rác, đôi, ba, tứ quý, sảnh từ 3 lá (không chứa 2). Không có đôi thông. Chặn bằng bộ cùng loại, cùng số lá, bậc cao hơn.</li>
      <li>Người đi trước rút ngẫu nhiên mỗi ván. Đã bỏ lượt thì chờ hết vòng.</li>
      <li>Chặt heo: tứ quý chặt 1 heo hoặc đôi heo. Chặt chỉ giành lượt, không phạt thêm chip. Được về bằng heo, không phạt thối.</li>
      <li>Tới trắng, thắng ngay: tứ quý heo, sảnh mười lá liền nhau, năm đôi.</li>`,
  get luat() { return `<li>Về nhất nhận x${smX(SM_HE[0])} mức đặt, tính cả vốn. Thua thì mỗi lá bạn đã ra được hoàn 1/10 mức đặt.</li>
      <li>Báo Sâm: trước lá đầu, bạn được hỏi trước, sau đó từng máy chỉ nhìn bài của mình mà quyết. Người báo đi trước và phải ra hết bài mà không bị ai chặn. Chặn được một lần là ván kết thúc ngay, người chặn thắng và nhận như về nhất.</li>
      <li>Bạn báo Sâm trọn lọt thì nhận x${smX(SM_HE[1])} mức đặt. Báo hỏng mất cả mức đặt, không được hoàn.</li>
      <li>Đây là trò đối kháng có kỹ năng nên tỉ lệ trả về tùy cách đánh. Đo bằng máy chơi thử nhiều ván:</li>
      ${smTiLe().map(([ten, v]) => `<li>${ten}: khoảng ${smX(v * 100, 1)}%.</li>`).join('')}`; },
};
// Ghi loi dap bao Sam roi dien. Van do may chu giu thi g/choi.js thay smHoi
function smTraLoi(ev) { if (!ev) return; save(); tlDien(ev); }
let smHoi = bao => { const g = tlState(); if (g) smTraLoi(smBao(g, 0, bao)); };
PLAY.samloc = msg => { tlStop(); if (msg) tlSel.clear(); tlKieu = TL_SAMLOC; $('dlg').classList.add('g-tienlen'); tlRender(msg || ''); tlRun(); };

// O game
ART.samloc = () => halo(80, 62, 82) + pcard('10', '♥', 46, 74, -24, 1.15) + pcard('J', '♥', 68, 62, -8, 1.15) + pcard('Q', '♥', 92, 62, 8, 1.15) + pcard('K', '♥', 114, 74, 24, 1.15)
  + '<rect x="38" y="96" width="84" height="30" rx="15" fill="#12060c" stroke="url(#gGold)" stroke-width="4"/><text x="80" y="118" font-size="20" font-weight="800" text-anchor="middle" fill="#ffe9a6">SÂM!</text>' + spark(24, 26, 9) + spark(140, 24, 8);
if (typeof SS_CANHS === 'object') SS_CANHS.samloc = s => tmCanh(s, ['samloc/nen', 'samloc/l1', 'samloc/l2', 'samloc/l3', 'samloc/chu', 'samloc/bui']);

// Quan tri doi muc (g/tile.js): muc la ti le thu ve cua nguoi choi gioi nhat do duoc (nhu Poker Doi Bai tinh theo cach giu toi uu). Doi he so ve nhat va bao Sam, giu phan hoan.
// Van dang do giu he so ghi luc chia (he). tran: muc cao nhat ma can tren 95% cua nguoi gioi nhat van duoi 100%; cao hon thi TILE.kiem khong cho luu
if (typeof TILE === 'object') {
  TILE.TRO.samloc = {
    dat(L) {
      const [, a, b, c] = SM_DO.at(-1), k = SM_GOC[1] / SM_GOC[0], x = L && (L - c) / (a + b * k);
      SM_HE[0] = L ? Math.round(x * 100) / 100 : SM_GOC[0]; SM_HE[1] = L ? Math.round(x * k * 100) / 100 : SM_GOC[1];
    },
    cua: () => smTiLe().map(([ten, v], i) => [i ? ten : `Về nhất x${smX(SM_HE[0])}, Sâm x${smX(SM_HE[1])}. ${ten}`, v]), quay: 1,
    tran: 98, loiTran: 'Đặt cao hơn thì người chơi giỏi có thể thu về từ 100% trở lên.',
  };
  if (typeof CFG === 'object') TILE.ap(CFG.tile);
}
