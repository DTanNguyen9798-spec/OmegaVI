// Hoat canh song cho o tro va bang quang cao o trang chu: moi tro mot canh canvas dien lai dung viec trong van choi.
// Moi canh la ham cua thoi gian (khong giu trang thai), chi ve o dang nhin thay, dung khi mo hop thoai hay Giam chuyen dong.
// Canh ve ca vao anh span .anh (g/anh.js); anh tinh van con do de dung khi chua tai xong.
const SS_GOC = 'assets/generated/', SS_IMG = {};
// Hinh co ban nho sanh/lop/<thumuc>_<ten>.webp cho dien thoai doc (assets/generated/nguon/sanhnho.py). Moi nhom: thu muc roi cac ten
const SS_NHO = new Set('baicao j k nen q; bangcuc o_canh o_chu; baucua o_bau o_canh; ca rong xu; caoboi o_canh o_chu; caothap nen nut_cao nut_thap; caothe nen the xu; demla l1 l2 l3 l4 nen; denlong nen; dieu dv_lang dv_may0 dv_may1 dv_may2; duathu o_canh o_chu; hainhip nen; keno nen; khobau nen; khongoc do lam mat nen; leothap nen nguoi thap; lieng b4 b6 nen; maubinh chi1 chi2 chi3 nen; linhthu phuong; longcung o_canh o_chu; longho dauho daurong hodong jden jdo kden nen qden qdo rongdong; loto bi to; luoi o_canh o_chu; mientay o_canh o_chu; movang o_canh o_chu; poker go khay; pokerdoi moi nen; rongbien nen nv2; roulette nen; ruong nen ruong; samloc l1 l2 l3 nen; sicbo nen; taixiu o_canh o_x1 o_x2 o_x3; thabi bang nen; thantai o_canh o_chu; thuyen nen thuyen; tienlen ban_doc ban_ngang den nen; trong dongdo rvoc rvsanho rvsao rvsong rvtrai slbanh slbanhtt slbuoi slca slcuoi slhang sllixi slquat slsao sltim sltrang slxanh; trungthu nen; vongquay nen vong; vucsau o_canh o_chu; sanquai o_canh o_chu; vuontrai cay nen trai; xidach ban_doc ban_ngang nen; xocdia o_bat o_canh o_dia; xuongkeo o_canh o_chu'.split('; ').flatMap(n => { const [d, ...ten] = n.split(' '); return ten.map(x => d + '/' + x); }));
/*{DEV*/for (const x of ['khongchien', 'thietgiap']) for (const y of ['o_canh', 'o_chu']) SS_NHO.add(`${x}/${y}`); // hai tro chi co o DEV
/*LIVE:}*/let ssNho = false; // man hep: ve bang ban nho (ssVe dat)
let ssMoi = 0; // tang moi khi co hinh tai xong
let ssThieu = 0; // so hinh khung dang ve con cho tai; hinh hong thi khong cho
const ssTen = p => 'sanh/' + p.replace('/', '_');
function ssImg(p) {
  const nho = ssNho && SS_NHO.has(p), k = nho ? ssTen(p) : p;
  let i = SS_IMG[k];
  if (!i) { i = SS_IMG[k] = new Image(); i.onload = i.onerror = () => { ssMoi++; }; i.fetchPriority = 'high'; i.src = `${SS_GOC}${k.replace('/', '/lop/')}.webp`; }
  if (i.naturalWidth) return i;
  if (nho && i.complete) { SS_NHO.delete(p); return ssImg(p); } // ban nho hong: dung hinh goc
  const tam = !nho && SS_IMG[ssTen(p)]; // vua xoay ngang: ve tam ban nho trong luc cho hinh goc
  if (tam && tam.naturalWidth) return tam;
  if (!i.complete) ssThieu++;
  return null;
}
const ssK = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, ssTron = (v, a, d) => ssK((v - a) / d), ssEm = v => v * v * (3 - 2 * v), ssLon = (a, b, v) => a + (b - a) * v;
const ssNgau = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
// Ve hinh theo chieu cao h, tam (x, y)
function ssAnh(c, p, x, y, h, rot = 0, sx = 1, sy = 1, a = 1) {
  const i = typeof p === 'string' ? ssImg(p) : p;
  if (!i || a <= 0) return;
  const w = h * i.width / i.height;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); c.globalAlpha *= a; c.drawImage(i, -w / 2, -h / 2, w, h); c.restore();
}
function ssSang(c, x, y, r, mau, a = 1) {
  if (r <= 0 || a <= 0) return;
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, mau); g.addColorStop(1, mau.slice(0, 7) + '00');
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
}
function ssGocTron(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
// Dong xu quay: dai 16 khung cua tro ban ca (khung vuong, 16 cot)
function ssXu(c, x, y, d, khung) {
  const i = ssImg('ca/xu');
  if (i) { const k = i.naturalWidth / 16; c.drawImage(i, (Math.floor(khung) % 16 + 16) % 16 * k, 0, k, k, x - d / 2, y - d / 2, d, d); }
}
// Chum xu no tu (x, y); p: 0..1
function ssNo(c, x, y, r, p, hat = 1, n = 9) {
  if (p <= 0 || p >= 1) return;
  ssSang(c, x, y, r * (.5 + p), '#ffd860', 1 - p);
  for (let i = 0; i < n; i++) {
    const g = i / n * 6.283 + ssNgau(hat + i), v = r * (.6 + ssNgau(hat * 3 + i));
    c.globalAlpha = 1 - p * p; ssXu(c, x + Math.cos(g) * v * p * 1.4, y + Math.sin(g) * v * p - r * p * (1 - p) * 2 + r * p * p, r * .34, p * 30 + i * 3); c.globalAlpha = 1;
  }
}
const ssMua = (s, n, d, toc = .16) => { for (let i = 0; i < n; i++) { const p = (ssNgau(i + 5) + s.t * toc * (.7 + ssNgau(i))) % 1; ssXu(s.c, ssNgau(i + 40) * s.W, p * (s.H + 2 * d) - d, d * (.6 + .5 * ssNgau(i + 9)), s.t * 16 + i * 5); } };
function ssBui(s, n, mau, len = -.06) {
  const c = s.c; c.fillStyle = mau;
  for (let i = 0; i < n; i++) {
    const p = ((ssNgau(i) + s.t * len * (.5 + ssNgau(i + 3))) % 1 + 1) % 1, r = s.u * (.004 + .008 * ssNgau(i + 7));
    c.globalAlpha = .35 + .5 * Math.abs(Math.sin(s.t * 2 + i)); c.beginPath(); c.arc((ssNgau(i + 11) * s.W + Math.sin(s.t + i) * s.u * .03), p * s.H, r, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
}
// ---- Nen: ve san mot lan roi chep lai ----
function ssNen(s, khoa, ve) {
  const k = `${khoa}|${s.cv.width}x${s.cv.height}`;
  if (s.nen?.k !== k || s.nen.v !== ssMoi) {
    const e = s.nen?.k === k ? s.nen.e : document.createElement('canvas'); e.width = s.cv.width; e.height = s.cv.height;
    const c = e.getContext('2d'), truoc = ssThieu; c.scale(e.width / s.W, e.height / s.H); ve(c);
    s.nen = { k, v: ssMoi, e, thieu: ssThieu - truoc };
  } else ssThieu += s.nen.thieu; // nen luu san con thieu hinh thi khung nay cung thieu
  s.c.drawImage(s.nen.e, 0, 0, s.W, s.H);
}
// Anh canh: phu kin; khung rat ngang thi lap guong de khong phong to mot dai trong
function ssCanh(s, p, toi = .25, giua = .55) {
  ssNen(s, 'c' + p, c => {
    c.fillStyle = '#12061c'; c.fillRect(0, 0, s.W, s.H);
    const i = ssImg(p);
    if (i) {
      const tl = i.width / i.height;
      if (s.W / s.H <= tl * 1.4) { const k = Math.max(s.W / i.width, s.H / i.height); c.drawImage(i, (s.W - i.width * k) / 2, (s.H - i.height * k) * giua, i.width * k, i.height * k); }
      else {
        const h = Math.max(s.H * 1.45, s.W / 3 / tl), w = h * tl, x0 = s.B.x + s.B.w / 2 - w / 2, y = (s.H - h) * giua;
        for (let n = -Math.ceil(x0 / w); x0 + n * w < s.W; n++) { c.save(); c.translate(x0 + n * w + w / 2, 0); if (n % 2) c.scale(-1, 1); c.drawImage(i, -w / 2 - .5, y, w + 1, h); c.restore(); }
      }
    }
    c.fillStyle = `rgba(8,2,14,${toi})`; c.fillRect(0, 0, s.W, s.H);
  });
}
// Ban choi: nhung xanh hoac do, vien vang, den chieu
function ssBan(s, sang, toi) {
  ssNen(s, 'b' + sang, c => {
    const g = c.createRadialGradient(s.cx, s.H * .42, 0, s.cx, s.H * .42, Math.max(s.W, s.H) * .7); g.addColorStop(0, sang); g.addColorStop(1, toi);
    c.fillStyle = g; c.fillRect(0, 0, s.W, s.H);
    c.strokeStyle = '#e9bd5866'; c.lineWidth = s.u * .012;
    for (const k of [1, .93]) { c.beginPath(); c.ellipse(s.cx, s.H * .56, Math.max(s.B.w * .62, s.W * .4) * k, s.H * .46 * k, 0, 0, 7); c.stroke(); }
    c.fillStyle = '#ffffff08';
    for (let i = 0; i < 900; i++) c.fillRect(ssNgau(i) * s.W, ssNgau(i + 999) * s.H, 1.5, 1.5);
  });
}

// ---- La bai ----
const SS_LA = {};
// Ten co dau * : bo bai moi dung trong tro (bnLa, g/ban.js; lung va J Q K: longho_bai.py)
function ssLaMoi(ten) {
  const lung = ten === '*lung', r = ten.slice(1, -1), ch = 'scdh'.indexOf(ten.slice(-1)), hinh = !lung && 'JQK'.includes(r);
  const im = lung || hinh ? ssImg('longho/' + (lung ? 'lung' : r.toLowerCase() + (ch > 1 ? 'do' : 'den'))) : null;
  const e = document.createElement('canvas'); e.width = 200; e.height = 280;
  const c = e.getContext('2d');
  if (lung && im) { c.drawImage(im, 0, 0, 200, 280); return SS_LA[ten] = e; }
  const g = c.createLinearGradient(0, 0, 200, 280); g.addColorStop(0, lung ? '#8a3418' : '#fffefa'); g.addColorStop(1, lung ? '#4a1808' : '#eee6d4');
  ssGocTron(c, 2, 2, 196, 276, 17); c.fillStyle = g; c.fill(); c.strokeStyle = '#b8964a'; c.lineWidth = 3; c.stroke();
  if (lung) return e;
  c.scale(200 / 63, 280 / 88); c.fillStyle = ch > 1 ? '#d2141f' : '#15151c';
  c.font = `700 ${r === '10' ? 34 : 38}px 'Baloo 2',sans-serif`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  c.fillText(r, 4, 34, r === '10' ? 38 : undefined);
  const nut = new Path2D(BN_CHAT[ch]);
  const ve = (x, y, k) => { c.save(); c.translate(x, y); c.scale(k, k); c.fill(nut); c.restore(); };
  ve(45, 6, .58);
  if (!hinh) ve(11.5, 41, 1.68); else if (im) c.drawImage(im, 5, 35, 53, 53); else return e;
  return SS_LA[ten] = e;
}
function ssLa(ten) {
  if (SS_LA[ten]) return SS_LA[ten];
  if (ten[0] === '*') return ssLaMoi(ten);
  const e = document.createElement('canvas'); e.width = 200; e.height = 280;
  const c = e.getContext('2d');
  ssGocTron(c, 3, 3, 194, 274, 18);
  if (ten === 'lung') {
    const g = c.createLinearGradient(0, 0, 200, 280); g.addColorStop(0, '#a1122c'); g.addColorStop(1, '#3d0413');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#f1cd74'; c.lineWidth = 7; c.stroke();
    ssGocTron(c, 16, 16, 168, 248, 10); c.lineWidth = 3; c.stroke(); c.save(); c.clip(); c.lineWidth = 1.5;
    for (let i = -280; i < 280; i += 22) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 280, 280); c.moveTo(i + 280, 0); c.lineTo(i, 280); c.stroke(); }
    c.restore(); c.fillStyle = '#f1cd74'; c.beginPath(); c.arc(100, 140, 36, 0, 7); c.fill();
    c.fillStyle = '#5a0618'; c.font = '700 46px serif'; c.textAlign = 'center'; c.fillText('Ω', 100, 156);
  } else {
    const r = ten.slice(0, -1), ch = ten.slice(-1), mau = ch === 'h' || ch === 'd' ? '#c80f2c' : '#15121e', nut = { s: '♠', h: '♥', d: '♦', c: '♣' }[ch];
    const g = c.createLinearGradient(0, 0, 200, 280); g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#e8ddc4');
    c.fillStyle = g; c.fill(); c.strokeStyle = '#b8964a'; c.lineWidth = 4; c.stroke();
    c.fillStyle = mau; c.textAlign = 'center'; c.font = 'bold 62px serif'; c.fillText(r, 46, 66); c.font = '52px serif'; c.fillText(nut, 46, 118);
    c.font = '150px serif'; c.fillText(nut, 120, 232);
  }
  return SS_LA[ten] = e;
}
// Ve la bai: tam (x, y), cao h, xoay rot, lat 0 (up) .. 1 (ngua)
function ssVeLa(c, ten, x, y, h, rot = 0, lat = 1, sang = 0) {
  const w = h * 5 / 7, k = Math.max(.04, Math.abs(Math.cos(lat * Math.PI))), nang = Math.sin(lat * Math.PI);
  c.save(); c.translate(x, y - nang * h * .12); c.rotate(rot); c.scale(k, 1 + nang * .06);
  c.fillStyle = '#0005'; ssGocTron(c, -w / 2 + h * .03, -h / 2 + h * (.05 + nang * .1), w, h, h * .06); c.fill();
  c.drawImage(ssLa(lat > .5 ? ten : ten[0] === '*' ? '*lung' : 'lung'), -w / 2, -h / 2, w, h);
  if (sang > 0) { c.strokeStyle = `rgba(255,214,80,${sang})`; c.lineWidth = h * .05; ssGocTron(c, -w / 2, -h / 2, w, h, h * .07); c.stroke(); }
  c.restore();
}
// La bay tu cho chia toi dich. v: 0..1
function ssBay(c, ten, tu, den, h, v, lat, rot = 0, sang = 0) {
  if (v <= 0) return;
  const e = 1 - (1 - v) ** 3;
  ssVeLa(c, ten, ssLon(tu[0], den[0], e), ssLon(tu[1], den[1], e) - Math.sin(v * Math.PI) * h * .5, h * ssLon(.6, 1, e), rot + (1 - e) * 4, lat, sang);
}
function ssChipBay(s, tu, den, chu, lech = 0, n = 4) {
  const chip = ['chipdo', 'chipxanh', 'chipluc', 'chiptim'];
  for (let i = 0; i < n; i++) {
    const v = ((s.t + lech) / chu + i * .06) % 1, e = ssEm(ssTron(v, .05, .25)), a = v > .9 ? (1 - v) * 10 : ssTron(v, 0, .05);
    ssAnh(s.c, 'trong/' + chip[i % 4], ssLon(tu[0], den[0], e) + (i - 1.5) * s.u * .04, ssLon(tu[1], den[1], e) - Math.sin(e * Math.PI) * s.u * .16 - i * s.u * .012, s.u * .13, 0, 1, .7, a);
  }
}
// Vung choi bai: chieu cao la, vi tri noi chia
const ssCho = s => ({ h: s.rong ? s.H * .42 : s.u * .29, bo: s.rong ? [s.B.x + s.B.w * .9, s.H * .5] : [s.cx + s.u * .3, s.H * .3], w: s.rong ? Math.min(s.B.w * .6, s.H * 2.3) : s.u, x: s.rong ? s.B.x + s.B.w * .4 : s.cx });
// Ban moi dung trong tro (banbai.py) dat tren nen cua tro: o vuong dung ban doc, bang rong dung ban ngang
function ssBanMoi(s, id) {
  ssCanh(s, id + '/nen', .3);
  const i = ssImg(id + (s.rong ? '/ban_ngang' : '/ban_doc'));
  if (!i) return;
  const { x, w } = ssCho(s), bw = s.rong ? Math.max(w * 1.3, s.H * 2.1) : s.W * 1.06, bh = s.H * (s.rong ? .99 : .8);
  s.c.drawImage(i, (s.rong ? x : s.cx) - bw / 2, s.H * (s.rong ? .005 : .09), bw, bh);
}
function ssTienLen(s) {
  ssBanMoi(s, 'tienlen');
  for (const d of [-1, 1]) ssAnh(s.c, 'tienlen/den', s.cx + d * (s.rong ? ssCho(s).w * .66 : s.W * .41), s.H * .16, s.H * (s.rong ? .3 : .2), Math.sin(s.t * 2.2 + d) * .1);
  const c = s.c, { h, bo, w, x } = ssCho(s), T = 4.2, v = s.t % T, ra = 1 - ssEm(ssTron(v, T - .45, .45));
  const tay = ['*3s', '*7d', '*9c', '*Jh', '*Qs', '*As', '*2h'], giua = [['*4s', '*5h', '*6d', '*7c'], ['*8d', '*9h', '*10s', '*Jc'], ['*2s', '*2d']];
  giua.forEach((bo3, n) => bo3.forEach((la, i) => {
    const d = v - .9 - n * .8 - i * .03, p = ssTron(d, 0, .24);
    if (!p) return;
    const den = [x + (i - (bo3.length - 1) / 2) * h * .4 + (n - 1) * h * .12, s.H * (s.rong ? .34 : .45) + n * h * .07];
    ssBay(c, la, n % 2 ? bo : [x, s.H * .92], [ssLon(bo[0], den[0], ra), ssLon(bo[1], den[1], ra)], h, p, 1, (i - 1.5) * .07 + (n - 1) * .12);
    if (!i) { const q = ssTron(d, .24, .4); if (q > 0 && q < 1) { c.strokeStyle = `rgba(255,224,130,${1 - q})`; c.lineWidth = h * .06 * (1 - q); c.beginPath(); c.ellipse(x, den[1], h * (.4 + q * 1.4), h * (.25 + q * .8), 0, 0, 7); c.stroke(); } }
  }));
  if (v > 2.74 && v < 3.5) ssNo(c, x, s.H * (s.rong ? .34 : .45), h * .8, (v - 2.74) / .76, 3);
  tay.forEach((la, i) => {
    const d = i - 3, p = ssTron(v, i * .08, .3), chon = i === 4 || i === 5 ? ssEm(ssTron(v, 2 + i * .05, .2)) * (1 - ssTron(v, 2.9, .2)) : 0;
    const den = [x + d * h * (s.rong ? .52 : .36), s.H * (s.rong ? .84 : .71) + d * d * h * .018 - chon * h * .2 + Math.sin(s.t * 4 + i) * h * .012];
    ssBay(c, la, bo, [ssLon(bo[0], den[0], ra), ssLon(bo[1], den[1], ra)], h, p, ssTron(v, .55 + i * .05, .25) * ra, d * .1, chon);
  });
}
function ssPhom(s) {
  ssBan(s, '#0f5f66', '#031c25');
  const c = s.c, { h, bo, w, x } = ssCho(s), T = 3.6, v = s.t % T, vong = Math.floor(s.t / T);
  const tay = ['5h', '6h', '7h', '9s', '9c', '9d', 'Ks'], moi = ['8h', '10h', '4h'][vong % 3], boc = [x + w * .02, s.H * (s.rong ? .34 : .42)];
  for (let i = 4; i >= 0; i--) ssVeLa(c, 'lung', boc[0] - i * h * .015, boc[1] - i * h * .02, h * .85, 0, 0);
  tay.forEach((la, i) => {
    const d = i - 3, phom = v > 1.5 && i < 3 ? ssEm(ssTron(v, 1.5, .25)) * (1 - ssTron(v, 3.2, .3)) : v > 1.9 && i > 2 && i < 6 ? ssEm(ssTron(v, 1.9, .25)) * (1 - ssTron(v, 3.2, .3)) : 0;
    const q = i === 6 ? ssEm(ssTron(v, 2.4, .35)) : 0, den = [x + d * h * (s.rong ? .55 : .37), s.H * (s.rong ? .8 : .7) + d * d * h * .016 - phom * h * .17 + Math.sin(s.t * 4 + i) * h * .012];
    ssVeLa(c, la, ssLon(den[0], boc[0] - h, q), ssLon(den[1], boc[1], q), h, ssLon(d * .09, -.5, q), 1, phom);
  });
  ssBay(c, moi, boc, [x + 3 * h * (s.rong ? .55 : .37), s.H * (s.rong ? .8 : .7) + h * .14 - ssEm(ssTron(v, 1.9, .25)) * (1 - ssTron(v, 3.2, .3)) * h * .1], h, ssTron(v, .5, .45), ssTron(v, .75, .3), .27);
  if (v > 2.2 && v < 3) ssNo(c, x, s.H * (s.rong ? .65 : .58), h * .9, (v - 2.2) / .8, 7);
}
const SS_PK = ['*10s', '*Js', '*Qs', '*Ks', '*As'], SS_PKTAM = ['*4h', '*9d', '*Kc', '*7s', '*2h', '*Qd', '*Ac', '*5d'];
function ssPoker(s) { // go mun, khay 5 o cuon roi dung, la thang bung quat giua man nhu trong tro
  ssCanh(s, 'poker/go', .05);
  const c = s.c, T = 5, v = s.t % T, n = Math.floor(s.t / T);
  const tw = s.rong ? Math.min(s.B.w * .86, s.H * 2.4) : s.W * 1.02, th = tw * .34, cx = s.cx, ty = s.H * (s.rong ? .6 : .57), ch = th * .6656, cw = tw * .162;
  const quat = ssEm(ssTron(v, 2.3, .4)) * (1 - ssEm(ssTron(v, T - .45, .4)));
  ssSang(c, cx, s.H * .1, s.u * .9, '#ffb860', .28);
  if (quat > 0) { // tia sang sau quat bai
    const r = s.u * .75, y = s.H * .36;
    c.save(); c.translate(cx, y); c.rotate(s.t * .5); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(255,190,80,${.16 * quat})`;
    for (let i = 0; i < 14; i++) { c.rotate(6.283 / 14); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -.09, .09); c.fill(); }
    c.restore(); ssSang(c, cx, y, r * .8, '#ffb632', .55 * quat);
  }
  ssAnh(c, 'poker/khay', cx, ty, th);
  const qh = s.rong ? s.H * .44 : s.u * .4;
  SS_PK.forEach((la, i) => {
    const x = cx - tw / 2 + tw * (.144 + .178 * i), dung = .55 + i * .2;
    if (v < dung) { // cot dang cuon
      const p = s.t * 11 + i * .37, goc = Math.floor(p), du = p - goc;
      c.save(); ssGocTron(c, x - cw / 2, ty - ch / 2, cw, ch, cw * .1); c.clip();
      for (let k = -1; k < 2; k++) ssVeLa(c, SS_PKTAM[(goc - k + i * 3) % 8], x, ty + (k + du) * ch, ch, 0, 1);
      c.restore(); return;
    }
    const nhun = Math.sin((v - dung) * 26) * Math.exp(-(v - dung) * 9) * ch * .12, d = i - 2, g = d * .24, R = qh * 1.45;
    const fx = cx + Math.sin(g) * R, fy = s.H * .38 + (1 - Math.cos(g)) * R;
    const thang = v > 1.6 ? ssEm(ssTron(v, 1.6, .2)) * (1 - ssEm(ssTron(v, T - .45, .4))) : 0;
    ssVeLa(c, la, ssLon(x, fx, quat), ssLon(ty + nhun - thang * ch * .09, fy, quat), ssLon(ch, qh, quat), g * quat, 1, thang * (.65 + .35 * Math.sin(s.t * 12)));
  });
  ssChipBay(s, [cx - s.u * .42, s.H * .95], [cx - s.u * .18, ty + th * .55], 2.5);
  if (v > 2.6 && v < 3.8) ssNo(c, cx, s.H * .34, s.u * .55, (v - 2.6) / 1.2, n, 14);
}
function ssXiDach(s) {
  ssBanMoi(s, 'xidach');
  const c = s.c, { h, bo, w, x } = ssCho(s), T = 4, v = s.t % T, thu = ssEm(ssTron(v, T - .45, .45));
  const bai = [['*7c', 0, -.5, .1, 2.2], ['*10d', 0, .5, .4, 2.4], ['*As', 1, -.6, .25, .8], ['*5h', 1, .1, .55, 1.05], ['*5d', 1, .8, 1.5, 1.85]];
  bai.forEach(([la, hang, d, td, tl], i) => {
    const den = [x + d * h * (s.rong ? .9 : .65), s.H * (hang ? (s.rong ? .7 : .65) : (s.rong ? .25 : .36))];
    ssBay(c, la, bo, [ssLon(den[0], bo[0] - w, thu), ssLon(den[1], bo[1], thu)], h, ssTron(v, td, .3), ssTron(v, tl, .25) * (1 - thu), d * .12, hang && v > 2.7 ? .6 + .4 * Math.sin(v * 14) : 0);
  });
  ssChipBay(s, [x - w * .5, s.H * .95], [x - w * .34, s.H * .62], 4);
  if (v > 2.7) ssNo(c, x, s.H * .66, h, (v - 2.7) / .9, 5);
}
function ssBaccarat(s) {
  ssBan(s, '#12407a', '#04102a');
  const c = s.c, { h, bo, w, x } = ssCho(s), T = 4, v = s.t % T, thu = ssEm(ssTron(v, T - .45, .45)), thang = Math.floor(s.t / T) % 2;
  [['9h', -1, 0], ['Ks', 1, 0], ['Qd', -1, 1], ['8c', 1, 1]].forEach(([la, ben, j], i) => {
    const den = [x + ben * h * (s.rong ? 1.05 : .72) + (j - .5) * h * .5, s.H * .53 + j * h * .06];
    const sang = v > 2.4 && (ben > 0) === !!thang ? .6 + .4 * Math.sin(v * 14) : 0;
    ssBay(c, la, bo, [ssLon(den[0], bo[0], thu), ssLon(den[1], bo[1], thu)], h, ssTron(v, i * .2, .32), ssTron(v, 1.1 + i * .3, .3) * (1 - thu), (j - .5) * .16, sang);
  });
  for (const ben of [-1, 1]) ssSang(c, x + ben * h * (s.rong ? 1.05 : .72), s.H * .54, h, ben < 0 ? '#3f8bff' : '#ff3d55', .25 + .2 * Math.sin(s.t * 3 + ben));
  if (v > 2.4) ssNo(c, x + (thang ? 1 : -1) * h * (s.rong ? 1.05 : .72), s.H * .52, h, (v - 2.4) / .9, 9);
  ssChipBay(s, [x, s.H * .98], [x + (thang ? 1 : -1) * w * .25, s.H * .76], 4, 2);
}
function ssCaoThap(s) { // la bai giua, nut Thap trai, nut Cao phai nhu trong tro
  ssCanh(s, 'caothap/nen', .3);
  const c = s.c, T = 2.2, n = Math.floor(s.t / T), v = s.t % T, day = ['*7h', '*Ks', '*4c', '*10d', '*2s', '*Qh', '*5d', '*As'], BAC = [7, 13, 4, 10, 2, 12, 5, 14];
  const d = s.rong ? s.H * .95 : Math.min(s.H, s.W / 1.9), H = d * .6, x = s.cx, y = s.H * .42;
  const truoc = day[n % 8], sau = day[(n + 1) % 8], cao = BAC[(n + 1) % 8] > BAC[n % 8], e = ssEm(ssTron(v, 1.75, .4)), biet = v > 1.05 && v < 1.95;
  ssSang(c, x, y, H * .9, biet ? cao ? '#ffb13c' : '#3f9bff' : '#b08cff', biet ? .65 : .3);
  for (const len of [-1, 1]) { // nut: phai = Cao, trai = Thap
    const bat = biet && (len > 0) === cao, lui = biet && !bat, nhip = bat ? 1.1 + .06 * Math.sin(s.t * 16) : 1 + .025 * Math.sin(s.t * 5 + len);
    const nx = x + len * d * (s.rong ? .68 : .6), ny = y + d * .05, nh = d * .36 * nhip;
    if (bat) ssSang(c, nx, ny, nh * 1.1, len > 0 ? '#ffc040' : '#50b0ff', .9);
    ssAnh(c, len > 0 ? 'caothap/nut_cao' : 'caothap/nut_thap', nx, ny, nh, 0, 1, 1, lui ? .45 : 1);
    c.save(); c.globalAlpha = lui ? .45 : 1; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${nh * .24}px 'Paytone One',sans-serif`; c.lineJoin = 'round';
    c.strokeStyle = '#1a0a02'; c.lineWidth = nh * .05; c.strokeText(len > 0 ? 'CAO' : 'THẤP', nx, ny + nh * .25); c.fillStyle = '#fff6da'; c.fillText(len > 0 ? 'CAO' : 'THẤP', nx, ny + nh * .25); c.restore();
  }
  for (let i = 3; i > 0; i--) ssVeLa(c, '*lung', x + i * d * .012, y - i * d * .012, H, 0, 0);
  ssVeLa(c, truoc, x - e * d * .2, y + e * d * .1, H * (1 - e * .4), -e * .25, 1);
  ssBay(c, sau, [x + d * .04, y - d * .04], [x, y], H, ssTron(v, .25, .35), ssTron(v, .75, .3), 0, biet ? .85 : 0);
  if (v > 1.05 && v < 1.8) ssNo(c, x, y, H * .7, (v - 1.05) / .75, n);
}

// ---- Xuc xac: khoi lap phuong that, moi mat mot hinh ----
const SS_MAT = [ // phap tuyen, truc u, truc v
  [[0, 0, 1], [1, 0, 0], [0, 1, 0]], [[0, 0, -1], [-1, 0, 0], [0, 1, 0]], [[1, 0, 0], [0, 0, -1], [0, 1, 0]],
  [[-1, 0, 0], [0, 0, 1], [0, 1, 0]], [[0, 1, 0], [1, 0, 0], [0, 0, -1]], [[0, -1, 0], [1, 0, 0], [0, 0, 1]],
];
function ssKhoi(c, x, y, canh, rx, ry, rz, mat) {
  const [a, b, g] = [rx - .55, ry + .6, rz], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
  const quay = ([px, py, pz]) => { const x1 = px * cb + pz * sb, z1 = -px * sb + pz * cb, y2 = py * ca - z1 * sa, z2 = py * sa + z1 * ca; return [x1 * cg - y2 * sg, x1 * sg + y2 * cg, z2]; };
  const h = canh / 2;
  SS_MAT.forEach((m, i) => {
    const n = quay(m[0]);
    if (n[2] <= .02 || !mat[i]) return;
    const u = quay(m[1]), v = quay(m[2]), im = mat[i];
    c.save(); c.transform(u[0] * canh / im.width, u[1] * canh / im.width, v[0] * canh / im.height, v[1] * canh / im.height, x + (n[0] - u[0] - v[0]) * h, y + (n[1] - u[1] - v[1]) * h);
    c.drawImage(im, 0, 0);
    c.fillStyle = `rgba(20,0,10,${ssK(.55 - n[2] * .6 + n[1] * .12, 0, .6)})`; c.fillRect(0, 0, im.width, im.height);
    c.strokeStyle = '#fff6'; c.lineWidth = im.width * .03; c.strokeRect(0, 0, im.width, im.height);
    c.restore();
  });
}
const ssMatXx = () => [1, 6, 2, 5, 3, 4].map(n => ssImg('taixiu/mat' + n));
// Vien xuc xac: nem tu tren, lon vong roi nam yen. v: giay tu luc nem
function ssLan(s, x, y, canh, v, hat, mat) {
  const p = ssTron(v, 0, .9), nay = Math.abs(Math.cos(p * Math.PI * 2.5)) * (1 - p) ** 1.4, con = (1 - p) ** 2;
  s.c.fillStyle = '#0006'; s.c.beginPath(); s.c.ellipse(x, y + canh * .62, canh * (.62 - nay * .2), canh * .2, 0, 0, 7); s.c.fill();
  ssKhoi(s.c, x + con * canh * (ssNgau(hat) - .5) * 5, y - nay * canh * 1.8, canh, con * 9 * (1 + ssNgau(hat + 1)), con * 11 * (ssNgau(hat + 2) - .3), con * 6 + (ssNgau(hat + 3) - .5) * .5, mat);
}
const ssGiua = (s, y = .52) => [s.cx, s.H * y];
const ssR = s => s.rong ? s.H * .42 : s.u * .38;
function ssSicbo(s) {
  ssCanh(s, 'sicbo/nen', .25);
  const c = s.c, [x, y] = ssGiua(s, .55), r = ssR(s), v = s.t % 4.2, n = Math.floor(s.t / 4.2), mat = ssMatXx(), lac = 1 - ssEm(ssTron(v, 2, .3));
  ssSang(c, x, y, r * 2.2, '#c060ff', .35 + .15 * Math.sin(s.t * 3));
  c.fillStyle = '#1a0624cc'; c.strokeStyle = '#f0c95c'; c.lineWidth = r * .07; c.beginPath(); c.ellipse(x, y + r * .55, r * 1.05, r * .34, 0, 0, 7); c.fill(); c.stroke();
  [-.55, 0, .55].forEach((d, i) => {
    const nx = Math.sin(s.t * (9 + i * 2) + i * 2) * r * .28, ny = -Math.abs(Math.sin(s.t * (11 + i) + i)) * r * .8, q = s.t * (8 + i);
    ssKhoi(c, x + d * r + nx * lac, y + r * .36 + (i === 1 ? r * .08 : 0) + ny * lac, r * .42, q * lac, q * 1.3 * lac + ssNgau(n + i) * .4, q * .5 * lac, mat.map((m, k) => mat[(k + n * 2 + i) % 6]));
  });
  c.save(); c.strokeStyle = '#ffffff88'; c.lineWidth = r * .025; c.beginPath(); c.ellipse(x, y + r * .5, r * 1.02, r * 1.3, 0, Math.PI, 0); c.stroke();
  c.fillStyle = '#ffffff12'; c.fill(); c.lineWidth = r * .08; c.strokeStyle = '#ffffff30'; c.beginPath(); c.ellipse(x, y + r * .5, r * .86, r * 1.12, 0, 3.6 + Math.sin(s.t) * .2, 4.4 + Math.sin(s.t) * .2); c.stroke(); c.restore();
  if (v > 2.4 && v < 3.8) ssNo(c, x, y, r, (v - 2.4) / 1.4, n, 12);
  if (s.rong) for (const d of [-1, 1]) ssKhoi(c, x + d * r * 2.3, y + Math.sin(s.t * 2 + d) * r * .25, r * .44, s.t * 1.4 * d, s.t * 2, 0, mat);
}
function ssHaiNhip(s) {
  ssCanh(s, 'hainhip/nen', .2);
  const [x, y] = ssGiua(s, .55), r = ssR(s), v = s.t % 4, n = Math.floor(s.t / 4), mat = ssMatXx();
  [[-1, 0], [1, 1.1]].forEach(([ben, tre], g) => {
    const gx = x + ben * r * (s.rong ? 1.25 : .6), c = s.c, q = v - .2 - tre;
    ssSang(c, gx, y, r * 1.1, g ? '#ff50c8' : '#40b0ff', .25 + (q > 1 ? .3 : 0));
    c.strokeStyle = g ? '#ff7ad8' : '#64c8ff'; c.lineWidth = r * .05; c.setLineDash([r * .5, r * .16]); c.lineDashOffset = -s.t * r * 1.4 * ben; c.beginPath(); c.ellipse(gx, y, r * .58, r * .72, 0, 0, 7); c.stroke(); c.setLineDash([]);
    [[-.2, -.24], [.22, -.02], [-.14, .3]].forEach(([dx, dy], i) => {
      if (q < 0) ssKhoi(c, gx + dx * r + Math.sin(s.t * 26 + i) * r * .07, y + dy * r + Math.cos(s.t * 31 + i * 2) * r * .09, r * .32, s.t * 13 + i, s.t * 11, i, mat);
      else ssLan(s, gx + dx * r, y + dy * r, r * .32, q, n * 5 + i + g * 3, mat.map((m, k) => mat[(k + n + i + g) % 6]));
    });
    if (q > .95 && q < 2) ssNo(c, gx, y, r * .8, q - .95, g + n);
  });
}
// ---- Cuon quay ----
const SS_HINH = {
  denlong: ['trong/sllan', 'trong/slca', 'trong/slquat', 'trong/slxanh', 'trong/sltim', 'trong/sllixi'], trungthu: ['trong/slbanhtt', 'trong/sltho', 'trong/sltrang', 'trong/slhang', 'trong/slcuoi', 'trong/slbuoi'],
  ruong: ['trong/rvtrai', 'trong/rvsao', 'trong/rvsanho', 'trong/rvoc', 'trong/rvsong'],
  rongbien: ['rongbien/sngoc', 'rongbien/sphuong', 'rongbien/stien', 'rongbien/ssen', 'rongbien/swild', 'rongbien/squat'],
};
function ssCuon(s, x, y, w, h, hinh, cot = 3, chu = 3.6) {
  const c = s.c, v = s.t % chu, n = Math.floor(s.t / chu), cw = w / cot, o = h / 3, L = hinh.length;
  c.save(); ssGocTron(c, x - w * .03, y - h * .06, w * 1.06, h * 1.12, h * .1);
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#12040af2'); g.addColorStop(.5, '#3a1424ee'); g.addColorStop(1, '#12040af2');
  c.fillStyle = g; c.fill(); c.strokeStyle = '#f2c65a'; c.lineWidth = h * .035; c.stroke();
  c.beginPath(); c.rect(x, y, w, h); c.clip();
  for (let i = 0; i < cot; i++) {
    const dung = 1.15 + i * .3, p = ssTron(v, 0, dung), e = 1 - (1 - p) ** 2.2, nhun = v > dung ? Math.sin((v - dung) * 26) * Math.exp(-(v - dung) * 9) * .18 : 0;
    const cuon = (n + e) * L * (2 + i) + nhun, goc = Math.floor(cuon), du = cuon - goc, nhoe = 1 + (1 - p) * .45 * (v < dung ? 1 : 0);
    c.fillStyle = '#ffffff0c'; if (i % 2) c.fillRect(x + i * cw, y, cw, h);
    for (let k = -1; k < 4; k++) {
      const id = ((goc - k + i * 2) % L + L) % L, sang = v > 2.25 && k === 1 ? 1 + .14 * Math.sin(v * 14) : 1;
      ssAnh(c, hinh[id], x + (i + .5) * cw, y + (k + du + .5) * o, Math.min(o, cw) * .88 * sang, 0, 1, nhoe);
    }
  }
  if (v > 2.25) { ssSang(c, x + w * ((v - 2.25) * 1.1), y + h / 2, h * .5, '#ffdc70', .8); c.strokeStyle = `rgba(255,225,120,${.6 + .4 * Math.sin(v * 14)})`; c.lineWidth = h * .025; c.strokeRect(x, y + o, w, o); }
  c.restore();
  if (v > 2.25) ssNo(c, x + w / 2, y + h / 2, h * .7, (v - 2.25) / 1.2, n, 12);
}
function ssLongDen(s, x, y, h, p, im) { // long den treo dong dua
  const c = s.c, a = Math.sin(s.t * 2.2 + p) * .16;
  c.save(); c.translate(x, 0); c.rotate(a); c.strokeStyle = '#e8b85a'; c.lineWidth = h * .025; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, y); c.stroke();
  ssSang(c, 0, y + h * .45, h, '#ff9a30', .4 + .15 * Math.sin(s.t * 5 + p)); ssAnh(c, im, 0, y + h * .45, h, -a * .5); c.restore();
}
function ssPho(s, id, nen, cot) {
  ssCanh(s, nen, .18); ssMua(s, s.rong ? 10 : 4, s.u * .08);
  const c = s.c, u = s.u;
  const den = id === 'denlong' ? ['trong/slxanh', 'trong/sltim', 'trong/sllixi'] : ['trong/slsao', 'trong/slbanh', 'trong/slsao'];
  [.1, .3, .72, .92].forEach((k, i) => ssLongDen(s, k * s.W, s.H * (.02 + .05 * (i % 2)), u * (s.rong ? .24 : .17), i * 1.7, den[i % 3]));
  const w = s.rong ? Math.min(s.B.w * .56, s.H * 1.6) : s.u * .9, h = s.rong ? s.H * .74 : s.u * .46, x = s.rong ? s.B.x + s.B.w * .1 : s.cx - w / 2, y = s.rong ? s.H * .15 : s.H * .44;
  ssCuon(s, x, y, w, h, SS_HINH[id], cot);
  const hero = id === 'denlong' ? 'trong/sllan' : 'trong/sltho', nhay = Math.abs(Math.sin(s.t * 4.4));
  const hx = s.rong ? x + w + (s.W - x - w) / 2 : s.cx + Math.sin(s.t * 2.2) * u * .18, hy = s.rong ? s.H * .56 : s.H * .23, hh = s.rong ? s.H * .82 : u * .42;
  ssSang(c, hx, hy, hh * .8, '#ffb040', .45);
  ssAnh(c, hero, hx, hy - nhay * hh * .12, hh, Math.sin(s.t * 4.4) * .2, 1 + (1 - nhay) * .06, 1 - (1 - nhay) * .06);
}
const ssDenLong = s => ssPho(s, 'denlong', 'denlong/nen', 3), ssTrungThu = s => ssPho(s, 'trungthu', 'trungthu/nen', 4);
function ssRuong(s) {
  ssCanh(s, 'ruong/nen', .12);
  const c = s.c, u = s.u, w = s.rong ? Math.min(s.B.w * .5, s.H * 1.6) : u * .9, h = s.rong ? s.H * .76 : u * .42, x = s.rong ? s.B.x + s.B.w * .08 : s.cx - w / 2, y = s.rong ? s.H * .13 : s.H * .08;
  ssCuon(s, x, y, w, h, SS_HINH.ruong, 3, 3.4);
  const rx = s.rong ? x + w + (s.W - x - w) / 2 : s.cx, ry = s.rong ? s.H * .62 : s.H * .7;
  ssRuongMo(s, rx, ry, s.rong ? s.H * 1.25 : u * .9);
}
function ssRuongMo(s, x, y, h) { // ruong rung roi phun ngoc va xu
  const c = s.c, v = s.t % 2.4, rung = v < .7 ? Math.sin(v * 45) * .07 * (v / .7) : 0, nay = v > .7 ? Math.sin((v - .7) * 16) * Math.exp(-(v - .7) * 5) : 0;
  ssSang(c, x, y - h * .12, h * .55, '#ffd050', .35 + (v > .7 ? .5 * (1 - ssTron(v, .7, 1.2)) : 0));
  ssAnh(c, 'ruong/ruong', x, y - nay * h * .05, h, rung, 1 + nay * .08, 1 - nay * .08);
  if (v > .7) {
    const p = (v - .7) / 1.5;
    ssNo(c, x, y - h * .14, h * .38, p, 3, 14);
    ['trong/rvtrai', 'trong/rvsao', 'trong/rvoc', 'trong/rvsanho'].forEach((t, i) => ssAnh(c, t, x + (i - 1.5) * h * .3 * p, y - h * .1 - Math.sin(ssK(p) * Math.PI * .8) * h * (.3 + .06 * (i % 2)), h * .14, p * 5 * (i - 1.5), 1, 1, 1 - ssTron(p, .75, .25)));
  }
}

// ---- Rong, phuong ----
// Dai khung nguyen con (g/thu.js); (x, y) tam, w be ngang
let ssNhe = false; // hinh tinh dang nhin thay da tai xong: moi bat dau tai va ve canh song
// Anh tinh dang trong man hinh da tai (hoac hong) het chua; anh ngoai man hinh thi khong cho
const ssTinhDu = ds => ds.length > 0 && [...ds].every(i => { if (i.complete) return true; const b = i.getBoundingClientRect(); return !b.width || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth; });
function ssThu(c, ten, ...a) {
  const p = { rong: 'ca/rong', phuong: 'linhthu/phuong' }[ten], n = ten + 'nho';
  if (SS_NHO.has(p)) THU[n] ??= { ...THU[ten], anh: `${SS_GOC}${ssTen(p).replace('/', '/lop/')}.webp` };
  const k = ssNho && THU[n] && !(THU_ANH[n]?.complete && !THU_ANH[n].naturalWidth) ? n : ten; // ban nho hong: dung hinh goc
  if (thuVe(c, k, ...a) || k === ten && THU_ANH[n]?.naturalWidth && thuVe(c, n, ...a)) return;
  if (!THU_ANH[k].complete) ssThieu++;
}
function ssRong(s, x, y, w, lat) { ssSang(s.c, x, y, w * .42, '#ff8a20', .22); ssThu(s.c, 'rong', s.t, x, y, w, 0, lat); }
function ssPhuong(s, x, y, w, lat) {
  ssSang(s.c, x, y, w * .55, '#ff7a20', .42); ssThu(s.c, 'phuong', s.t + .7, x, y, w, 0, lat);
}
function ssRongPhuong(s) {
  const rong = s.rong, W = rong ? s.B.w : s.W, x0 = rong ? s.B.x : 0, H = s.H, lac = (a, p) => Math.sin(s.t * a + p) * H * .025;
  if (rong) {
    ssPhuong(s, x0 + W * .79 + lac(.7, 2), H * .47 + lac(1.3, 1), Math.min(H * .98, W * .46), true);
    ssRong(s, x0 + W * .36 + lac(.5, 0) * 2, H * .53 + lac(1.1, 0), Math.min(H * 1.42, W * .66));
  } else {
    ssPhuong(s, W * .29 + lac(.7, 2), H * .25 + lac(1.3, 1), Math.min(H * .66, W * .5));
    ssRong(s, W * .5 + lac(.5, 0), H * .62 + lac(1.1, 0), Math.min(H * 1.5, W * .96));
  }
}
function ssRongBien(s) {
  ssCanh(s, 'rongbien/nen', 0);
  const c = s.c, T = 2.7, v = s.t % T, n = Math.floor(s.t / T);
  if (v < .35) { // set danh
    let x = ssNgau(n) * s.W, y = 0;
    c.fillStyle = `rgba(190,220,255,${.22 * (1 - v / .35)})`; c.fillRect(0, 0, s.W, s.H);
    c.strokeStyle = `rgba(225,240,255,${1 - v / .35})`; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y);
    for (let i = 0; i < 7; i++) { x += (ssNgau(n * 9 + i) - .5) * s.u * .2; y += s.H * .09; c.lineTo(x, y); } c.stroke();
  }
  for (let j = 0; j < 2; j++) { // may cuon
    const i = ssImg('rongbien/may' + (j + 1)), h = Math.max(s.H, s.W / 2), w = h, lech = ((s.t * (j ? 46 : 26)) % w + w) % w;
    if (i) for (let x = -lech; x < s.W; x += w) c.drawImage(i, x, s.H - h, w + 1, h);
  }
  ssMua(s, s.rong ? 12 : 5, s.u * .08);
  const h = s.rong ? s.H * 1.3 : s.u * 1.16; // rong that cua tro, bay luon nhe
  ssAnh(c, 'rongbien/nv2', s.cx + Math.sin(s.t * .8) * s.u * .03, s.H * (s.rong ? .5 : .45) + Math.sin(s.t * 1.5) * s.u * .03, h * (1 + .03 * Math.sin(s.t * 2.1)), Math.sin(s.t * 1.1) * .06);
}
function ssVinh(s) { ssCanh(s, 'ruong/nen', .1); ssMua(s, s.rong ? 22 : 8, s.u * .09, .24); ssRongPhuong(s); if (s.rong) ssRuongMo(s, s.B.x + s.B.w * .65, s.H * .83, s.H * .5); }

// ---- Vat chu de: nen mau rieng va mot vat that to (assets/generated/nguon/osanh.py) ----
// vien: mau phu quanh nen; lop: ten -> tam lop trong khung vuong (khop CHO trong osanh.py); mat: mat sang (x, y, r) theo khung
const SS_HOP = { taixiu: [.05, .06, .93, .71], baucua: [.03, .05, .97, .73], xocdia: [.04, .08, .96, .79], luoi: [.01, 0, .99, .86], longcung: [.03, .07, .97, .73],
  mientay: [.04, 0, .96, .82], vucsau: [.03, 0, .97, .89], bangcuc: [.05, 0, .95, .9], caoboi: [.08, .05, .92, .75], movang: [.13, 0, .87, .86], xuongkeo: [.11, 0, .89, .86], duathu: [.08, .04, .92, .76], thantai: [.07, 0, .93, .85], /*{DEV*/khongchien: [.02, .02, .98, .98], thietgiap: [.02, .02, .98, .98], /*LIVE:}*/sanquai: [.07, .12, .86, 1] };
// Cho trong con lai cua o, chua ten tro va dai so: tren, duoi (px), tam ngang, be ngang
function ssCho_o(s) {
  if (s.cho && s.cho.W === s.W && s.t - s.cho.t < .5 && s.t >= s.cho.t) return s.cho;
  const nut = s.cv.closest?.('.play'), b = nut?.querySelector(':scope>b'), dai = nut?.querySelector(':scope>.cs-o');
  const rongO = s.W > s.H * 1.3, ten = b?.offsetHeight ?? 0, so = dai?.offsetHeight ?? 0;
  const o = dai ? rongO ? { tren: s.H * .03, duoi: s.H - so + 7, cx: s.W * .69, ngang: s.W * .6 } : { tren: ten - 2, duoi: s.H - so + 9, cx: s.W * .5, ngang: s.W }
    : { tren: s.H * .025, duoi: s.H - ten * .8, cx: s.cx, ngang: s.W };
  return s.cho = { ...o, W: s.W, t: s.t };
}
const SS_VAT = {
  taixiu: { vien: '#3a0006', hat: '#ffd257', lop: { x1: [.27, .29], x3: [.73, .27], x2: [.5, .46] } },
  baucua: { vien: '#14030a', hat: '#ffb44a', lop: { bau: [.5, .41], cua: [.5, .41] } }, // cua: vong sau con cua anh tinh, canh song ve tung con (BC_QUANH)
  xocdia: { vien: '#0d0438', hat: '#63e8ff', lop: { dia: [.5, .5], bat: [.56, .23] } },
  luoi: { vien: '#041a5c', hat: '#cfefff', lop: { chu: [.5, .41] }, mat: [], mau: '#ffb000', bot: 1 },
  longcung: { vien: '#022c3c', hat: '#fff6b0', lop: { chu: [.5, .4] }, mat: [[.43, .41, .055], [.575, .41, .055]], mau: '#ffd21c', bot: 1 },
  mientay: { vien: '#0c3a12', hat: '#fff7a0', lop: { chu: [.5, .4] }, mat: [[.63, .19, .07]], mau: '#ffd21c', bot: 1 },
  vucsau: { vien: '#05010f', hat: '#ff8aea', lop: { chu: [.5, .41] }, mat: [[.11, .485, .06], [.43, .475, .065], [.11, .31, .13]], mau: '#9aff4a', bot: 1 },
  sanquai: { vien: '#12040c', hat: '#ffb070', lop: { chu: [.5, .5] }, mat: [], mau: '#ffb01a', bot: 1 },
/*{DEV*/  khongchien: { vien: '#04102c', hat: '#d8ecff', lop: { chu: [.5, .5] }, mat: [], mau: '#5ac8ff' },
  thietgiap: { vien: '#1c0c02', hat: '#ffc070', lop: { chu: [.5, .5] }, mat: [], mau: '#ff8a1a' },
/*LIVE:}*/  bangcuc: { vien: '#063a78', hat: '#ffffff', lop: { chu: [.5, .41] }, mat: [], mau: '#5ae8ff', bot: 1 },
  caoboi: { vien: '#4a0d04', hat: '#ffe9a0', lop: { chu: [.5, .4] } },
  movang: { vien: '#1d0c02', hat: '#fff2b0', lop: { chu: [.5, .41] } },
  xuongkeo: { vien: '#3c0650', hat: '#ffd9f2', lop: { chu: [.5, .41] } },
  duathu: { vien: '#04123e', hat: '#d8f0ff', lop: { chu: [.5, .4] } },
  thantai: { vien: '#4a0010', hat: '#ffd66a', lop: { chu: [.5, .41] } },
};
function ssLap(c, x, y, r, a) { // diem lap lanh bon canh
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= a; c.fillStyle = '#fff6d0';
  c.beginPath(); c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill(); c.restore();
}
function ssVong(c, x, y, r, p, mau) { // song gam lan ra
  if (p <= 0 || p >= 1) return;
  c.save(); c.globalCompositeOperation = 'lighter'; c.strokeStyle = mau;
  for (let k = 0; k < 2; k++) { const q = p - k * .18; if (q > 0) { c.globalAlpha = (1 - q) * .75; c.lineWidth = r * .09 * (1 - q); c.beginPath(); c.arc(x, y, r * (.25 + q), 0, 7); c.stroke(); } }
  c.restore();
}
const ssNhip = (t, chu, tu, dai) => { const p = (t % chu - tu) / dai; return p > 0 && p < 1 ? p : 0; };
// O sanh tro dat cua co dai so (g/cuaso.js): ten len dinh, dai so che day, hinh phai thu vao khoang giua
const ssDai = s => !s.rong && !!s.cv.closest?.('.play')?.querySelector(':scope>.cs-o');
/*{DEV*/// o tro ca sanh DEV: mot hinh chinh la ca chu du an gui, dai 30 khung that (6 cot x 5 hang) o cadev/lop
const SS_CADEV = { luoi: 'cduoiquat', vucsau: 'clongden', sanquai: 'cmapmay', bangcuc: 'ctre', longcung: 'ckimlong' };
/*LIVE:}*/function ssVat(s, id) {
  const c = s.c, v = SS_VAT[id], t = s.t, rong = s.rong;
  let d = s.H * 1.06, x0 = s.cx - d / 2, y0 = rong ? -s.H * (id === 'taixiu' || id === 'baucua' || id === 'xocdia' ? 0 : .03) : 0, tx = s.cx, ty = y0 + d * .41;
  if (!rong) { // o sanh: phong vat cho gan kin cho trong
    const o = ssCho_o(s), [a, b, e, f] = SS_HOP[id];
    d = Math.max(s.H * .3, Math.min(o.ngang * 1.04 / (e - a), (o.duoi - o.tren) / (f - b))); // o qua chat van con hinh
    x0 = o.cx - d * (a + e) / 2; y0 = (o.tren + o.duoi) / 2 - d * (b + f) / 2; tx = o.cx; ty = (o.tren + o.duoi) / 2;
  }
  ssNen(s, `v${id}|${Math.round(tx)}|${Math.round(ty)}`, k => {
    k.fillStyle = v.vien; k.fillRect(0, 0, s.W, s.H);
    const i = ssImg(id + '/o_canh'), w = rong ? 2 * Math.max(tx, s.W - tx) : 2.3 * Math.max(tx, s.W - tx, ty, s.H - ty);
    if (i) k.drawImage(i, tx - w / 2, ty - w * .41, w, w);
    const g = k.createRadialGradient(tx, ty, 0, tx, ty, Math.max(s.W, s.H) * .62); // quang sang sau vat cho mau ruc, vat tach nen
    g.addColorStop(0, v.hat + '8c'); g.addColorStop(1, v.hat + '00'); k.globalCompositeOperation = 'lighter'; k.fillStyle = g; k.fillRect(0, 0, s.W, s.H); k.globalCompositeOperation = 'source-over';
  });
  c.save(); c.translate(tx, ty); c.rotate(t * .22); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .09; c.fillStyle = v.hat;
  for (let i = 0; i < 9; i++) { c.rotate(6.283 / 9); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, rong ? s.W : d * .75, -.11, .11); c.fill(); }
  c.restore();
  ssSang(c, tx, ty, d * .5, v.hat, .16 + .1 * Math.sin(t * 2.6));
  // ve mot lop: lech (dx, dy) theo khung, co, goc; keo theo mat sang neu co
  const ve = (ten, dx = 0, dy = 0, co = 1, goc = 0, them) => {
    const i = ssImg(id + '/o_' + ten), [px, py] = v.lop[ten];
    if (!i) return;
    c.save(); c.translate(x0 + (px + dx) * d, y0 + (py + dy) * d); c.rotate(goc); c.scale(co, co); c.translate(-px * d, -py * d);
    c.drawImage(i, 0, 0, d, d); if (them) them(); c.restore();
  };
  const no = (p, x, y, r, hat) => ssNo(c, x0 + x * d, y0 + y * d, r * d, p, hat, 10);
  if (id === 'taixiu') {
    const p = ssNhip(t, 3.6, 2.9, .7);
    ['x1', 'x3', 'x2'].forEach((n, i) => {
      const nay = Math.sin(p * Math.PI) * (.1 + .02 * i);
      ve(n, Math.sin(p * Math.PI) * (i - 1) * .05, Math.sin(t * 2.3 + i * 2.1) * .022 - nay, 1 + nay * .5, Math.sin(t * 1.8 + i * 2) * .09 + Math.sin(p * Math.PI * 2) * (i % 2 ? -.5 : .5));
    });
    no(ssNhip(t, 3.6, .1, 1), .5, .6, .3, 3);
  } else if (id === 'baucua') {
    ssBauCua(s, x0, y0, d, tx, ty, ve);
    no(ssNhip(t, 3.2, 2.2, .9), .5, .17, .2, 7);
  } else if (id === 'xocdia') {
    const u = t % 4, up = 1 - ssEm(ssTron(u, 1.15, .35)) + ssEm(ssTron(u, 3.55, .35)), rung = u < 1.15 ? 1 : 0;
    ve('dia');
    ve('bat', -.06 * up + Math.sin(t * 34) * .035 * rung, .2 * up - Math.abs(Math.sin(t * 17)) * .05 * rung, 1 + .12 * up, .22 * (1 - up) + Math.sin(t * 27) * .1 * rung);
    ssSang(c, x0 + d * .5, y0 + d * .52, d * .34, '#fff0b0', .28 * (1 - up) * ssTron(u, 1.3, .2) * (1 - ssTron(u, 1.8, .8)));
    no(ssNhip(t, 4, 1.45, 1.1), .5, .46, .3, 5);
  /*{DEV*/} else if (SS_CADEV[id]) { // mot vong boi 30 khung trong 2 giay
    const i = ssImg('cadev/' + SS_CADEV[id]), k = Math.floor(t * 15) % 30;
    if (i) { const w = i.width / 6, h = i.height / 5, cao = d * Math.min(1.14 / w, .82 / h); c.drawImage(i, k % 6 * w, Math.floor(k / 6) * h, w, h, tx - w * cao / 2, ty + Math.sin(t * 2.1) * d * .015 - h * cao / 2, w * cao, h * cao); }
  /*LIVE:}*/} else if (v.bot) { // con thu: tho, roi lao toi gam
    const p = ssNhip(t, 3.4, 2.3, .75), lao = Math.sin(p * Math.PI), rung = lao * .012;
    ssVong(c, tx, ty + d * .05, d * .55, ssNhip(t, 3.4, 2.45, .8), v.hat);
    ve('chu', Math.sin(t * 77) * rung, Math.sin(t * 1.9) * .022 + Math.cos(t * 63) * rung, 1.01 + .045 * Math.sin(t * 2.1) + .15 * lao, Math.sin(t * 1.3) * .035, () => {
      for (const [mx, my, r] of v.mat) ssSang(c, mx * d, my * d, r * d * (1 + .5 * lao), v.mau, .55 + .3 * Math.sin(t * 4) + .4 * lao);
    });
  } else {
    const nay = id === 'movang' ? Math.sin(t * 31) * .006 : 0;
    ve('chu', nay, Math.sin(t * 2.2) * .016 + nay, 1 + .045 * Math.sin(t * 2.2), Math.sin(t * 1.4) * (id === 'xuongkeo' ? .09 : .04));
    if (id === 'caoboi') for (const [ben, tre] of [[-1, 0], [1, .8]]) { // lua dau nong
      const q = (t + tre) % 1.6, a = q < .2 ? 1 - q / .2 : 0, x = x0 + d * (.5 + ben * .38), y = y0 + d * .09;
      if (a) { ssSang(c, x, y, d * .18 * (1 + q * 2), '#ffd060', a); ssLap(c, x, y, d * .13, a); }
    }
    if (id === 'thantai') no(ssNhip(t, 3, .3, 1.2), .5, .2, .26, 13);
    if (id === 'movang') no(ssNhip(t, 2.6, .2, 1.2), .5, .34, .28, 11);
  }
  for (let i = 0; i < 9; i++) {
    const q = (t * (.55 + .3 * ssNgau(i + 3)) + ssNgau(i)) % 1, n = Math.floor(t * (.55 + .3 * ssNgau(i + 3)) + ssNgau(i));
    ssLap(c, x0 + d * (.06 + .88 * ssNgau(i * 7 + n)), y0 + d * (.06 + .62 * ssNgau(i * 13 + n * 3)), d * (.02 + .025 * ssNgau(i + 9)), Math.sin(q * Math.PI));
  }
  if (v.bot) ssBui(s, rong ? 22 : 10, '#d8f6ff', -.13);
}

// O sanh va bang quang cao Bau Cua: bat dia ba vien xuc xac o giua, sau con vat vang men noi vong quanh
// (assets/generated/nguon/baucua_ngoc.py, CHO_O). Bang rong: sau con trai rong sang hai ben cho day bang.
const BC_QUANH = [['nai', .235, .16, .23, -.8, -.25, .42], ['ga', .765, .16, .23, .8, -.25, .42], ['ca', .12, .39, .215, -1.22, .02, .4], ['tom', .88, .39, .215, 1.22, .02, .4], ['bau', .215, .62, .25, -.72, .25, .46], ['cua', .785, .62, .26, .72, .25, .48]];
function ssBauCua(s, x0, y0, d, tx, ty, ve) {
  const { c, t, rong, W, H } = s, gian = rong ? Math.min(H, (W - tx) / 1.46) : 0;
  ssSang(c, x0 + d * .5, y0 + d * .46, d * .34, '#ffd27a', .22 + .1 * Math.sin(t * 2));
  ve('bau', 0, Math.sin(t * 1.7) * .008, 1.02 + .015 * Math.sin(t * 1.7) + (rong ? .08 : 0));
  BC_QUANH.forEach(([k, px, py, co, rx, ry, rco], i) => {
    const hinh = ssImg(`baucua/con${k}`);
    if (!hinh) return;
    const pha = t * 1.9 + i * 1.7, x = rong ? tx + rx * gian : x0 + px * d, y = (rong ? H * (.5 + ry) : y0 + py * d) + Math.sin(pha) * d * .014;
    const r = (rong ? 1.12 * rco * Math.min(H, gian * 1.15) : co * d) * (1 + .03 * Math.sin(pha + 1));
    ssSang(c, x, y, r * .62, '#ffb44a', .12);
    c.save(); c.translate(x, y); c.rotate(Math.sin(pha * .7) * .07);
    c.shadowColor = '#140006cc'; c.shadowBlur = r * .12; c.shadowOffsetY = r * .08;
    c.drawImage(hinh, -r / 2, -r / 2, r, r); c.restore();
    const q = ssNhip(t + i * .55, 3.3, 0, .8);
    if (q) ssLap(c, x + r * .18, y - r * .24, r * .2, Math.sin(q * Math.PI));
  });
}

// O sanh cua tro co vat chu de san trong tro: mot vat that to tren nen mau ruc (bang quang cao giu canh day du)
// hinh, hop bao vat trong khung hinh, mau sang, mau vien
const SS_HERO = {
  denlong: ['trong/sllan', [.04, .02, .96, 1], '#ffb81e', '#6a0410'], trungthu: ['trong/sltho', [.03, .02, .96, 1], '#5a9cff', '#140a4a'],
  ruong: ['ruong/ruong', [.15, .23, .85, .84], '#28e0ff', '#032a4a'], rongbien: ['rongbien/nv2', [.05, .13, .98, .87], '#ff5a2a', '#1a0430'],
  // tro bai: quat bai to (canh chia bai co luc trong o, khong hop lam anh sanh)
  tienlen: [['*2s', '*2c', '*2d', '*2h'], null, '#19e08a', '#022a1c'], xidach: [['*Ks', '*Ah'], null, '#ff4a3a', '#3c0208'],
  phom: [['*5h', '*6h', '*7h', '*8h', '*9h'], null, '#22d8d0', '#032436'], baccarat: [['*9h', '*Ks', '*8d'], null, '#b05cff', '#1c0440'],
};
function ssHero(s) {
  const [anh, hop, mau, vien] = SS_HERO[s.id], [a, b, e, f] = hop ?? [0, 0, 1, 1], c = s.c, t = s.t, o = ssCho_o(s), tx = o.cx, ty = (o.tren + o.duoi) / 2;
  const d = Math.min(o.ngang * 1.02 / (e - a), (o.duoi - o.tren) / (f - b)), p = ssNhip(t, 3.4, 2.3, .75), lao = Math.sin(p * Math.PI), m = Math.max(s.W, s.H);
  ssNen(s, `h${s.id}|${Math.round(ty)}`, k => {
    const g = k.createRadialGradient(tx, ty, 0, tx, ty, m * .72); g.addColorStop(0, '#fff3c0'); g.addColorStop(.22, mau); g.addColorStop(1, vien); k.fillStyle = g; k.fillRect(0, 0, s.W, s.H);
  });
  c.save(); c.translate(tx, ty); c.rotate(t * .22); c.globalCompositeOperation = 'lighter'; c.fillStyle = '#ffffff1c';
  for (let i = 0; i < 9; i++) { c.rotate(6.283 / 9); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, m, -.11, .11); c.fill(); }
  c.restore();
  ssVong(c, tx, ty, d * .6, ssNhip(t, 3.4, 2.45, .8), '#fff0a0');
  if (hop) ssAnh(c, anh, tx - d * ((a + e) / 2 - .5), ty - d * ((b + f) / 2 - .5) + Math.sin(t * 2) * d * .014, d * (1 + .03 * Math.sin(t * 2.1) + .08 * lao), Math.sin(t * 1.4) * .035);
  else { // quat bai: xoe ra khep vao nhe, moi nhip bung mot cai
    const n = anh.length, h = Math.min((o.duoi - o.tren) * .9, o.ngang * .96 / (.714 + (n - 1) * .34)) * (1 + .05 * lao), xoe = 1 + .06 * Math.sin(t * 1.7) + .12 * lao;
    anh.forEach((la, i) => { const g = i - (n - 1) / 2; ssVeLa(c, la, tx + g * h * .34 * xoe, ty + g * g * h * .025 + Math.sin(t * 2.4 + i) * h * .014, h, g * .11 * xoe, 1, p ? lao : 0); });
  }
  for (let i = 0; i < 8; i++) { const q = (t * .7 + ssNgau(i)) % 1; ssLap(c, s.W * (.08 + .84 * ssNgau(i * 7 + 2)), o.tren + (o.duoi - o.tren) * ssNgau(i * 13 + 1), m * (.025 + .025 * ssNgau(i + 9)), Math.sin(q * Math.PI)); }
}

// ---- Cac tro con lai ----
const SS_DO = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
const SS_SO = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
function ssBanhXe(s, x, y, r, det, goc, mau, chu) { // banh xe nhin nghieng
  const c = s.c, n = chu.length, b = 6.283 / n;
  c.save(); c.translate(x, y); c.scale(1, det);
  c.fillStyle = '#0007'; c.beginPath(); c.arc(0, r * .2, r * 1.16, 0, 7); c.fill();
  const go = c.createLinearGradient(-r, -r, r, r); go.addColorStop(0, '#8a4a1c'); go.addColorStop(.5, '#3c1a08'); go.addColorStop(1, '#a86a2a');
  c.fillStyle = go; c.beginPath(); c.arc(0, 0, r * 1.14, 0, 7); c.fill(); c.strokeStyle = '#f3cd68'; c.lineWidth = r * .035; c.stroke();
  c.rotate(goc);
  c.textAlign = 'center'; c.font = `700 ${r * (n > 20 ? .1 : .2)}px serif`;
  for (let i = 0; i < n; i++) {
    c.fillStyle = mau(i); c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, -b / 2, b / 2); c.closePath(); c.fill(); c.strokeStyle = '#f3cd6899'; c.lineWidth = r * .008; c.stroke();
    c.fillStyle = '#fff'; c.save(); c.rotate(Math.PI / 2); c.fillText(chu[i], 0, -r * (n > 20 ? .87 : .72)); c.restore(); c.rotate(b);
  }
  const non = c.createRadialGradient(-r * .1, -r * .1, 0, 0, 0, r * .6); non.addColorStop(0, '#c98a42'); non.addColorStop(1, '#4a2008');
  c.fillStyle = non; c.beginPath(); c.arc(0, 0, r * .56, 0, 7); c.fill(); c.strokeStyle = '#f3cd68'; c.lineWidth = r * .03; c.stroke();
  c.lineCap = 'round'; c.lineWidth = r * .06; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(0, 0); c.lineTo(r * .34, 0); c.stroke(); c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(r * .36, 0, r * .05, 0, 7); c.fill(); c.rotate(Math.PI / 2); }
  c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(0, 0, r * .13, 0, 7); c.fill();
  c.restore();
}
function ssRoulette(s) {
  ssCanh(s, 'roulette/nen', .35); ssMua(s, s.rong ? 10 : 4, s.u * .08);
  const c = s.c, r = s.rong ? s.H * .72 : s.u * .41, x = s.rong ? s.B.x + s.B.w * .56 : s.cx, y = s.H * (s.rong ? .56 : .47), det = .6;
  const v = s.t % 5, goc = s.t * 1.7;
  ssBanhXe(s, x, y, r, det, goc, i => i ? SS_DO.includes(SS_SO[i]) ? '#b3122c' : '#141016' : '#0f7a3c', SS_SO);
  const roi = ssEm(ssTron(v, 2, 1.3)), o = Math.floor(s.t / 5) * 7 % 37, dich = goc + o * 6.283 / 37;
  const quay = -s.t * 6.5, a = quay + Math.atan2(Math.sin(dich - quay), Math.cos(dich - quay)) * ssEm(ssTron(v, 2.6, .9)), rb = r * ssLon(1.06, .78, roi) + (v > 2.2 && v < 3.4 ? Math.abs(Math.sin(v * 22)) * r * .08 * (1 - ssTron(v, 2.2, 1.2)) : 0);
  const bx = x + Math.cos(a) * rb, by = y + Math.sin(a) * rb * det - r * .06;
  ssSang(c, bx, by, r * .2, '#ffffff', .6); c.fillStyle = '#fdf8ea'; c.beginPath(); c.arc(bx, by, r * .065, 0, 7); c.fill();
  if (v > 3.6) { ssNo(c, x, y - r * .3, r * .6, (v - 3.6) / 1.2, o, 12); ssSang(c, bx, by, r * .4, '#ffd040', .5 + .5 * Math.sin(v * 12)); }
  ssChipBay(s, [s.rong ? x - r * 2.2 : s.u * .06, s.H * .92], [s.rong ? x - r * 1.45 : s.u * .24, s.H * .74], 2.5);
}
function ssVongQuay(s) {
  ssCanh(s, 'ruong/nen', .15); ssMua(s, 18, s.u * .09, .22);
  const c = s.c, r = s.H * .58, x = s.B.x + s.B.w * .6, y = s.H * .6, T = 4, n = Math.floor(s.t / T), v = s.t % T;
  const mau = ['#c81e48', '#e9a81e', '#5b1f9e', '#128a5a', '#e9601e', '#1464b4'], goc = (n + 1 - (1 - ssTron(v, 0, 3)) ** 3) * 6.283 * 3.17;
  ssSang(c, x, y, r * 1.7, '#ffc840', .4 + .2 * Math.sin(s.t * 6));
  ssBanhXe(s, x, y, r * .86, 1, goc, i => mau[i], [10, 20, 30, 50, 80, 100].map(String));
  for (let i = 0; i < 18; i++) { const a = i * .349; ssSang(c, x + Math.cos(a) * r * 1.02, y + Math.sin(a) * r * 1.02, r * .07, '#fff0b0', (i + Math.floor(s.t * 8)) % 3 ? .3 : 1); }
  c.fillStyle = '#ffd84a'; c.strokeStyle = '#6a3000'; c.lineWidth = 2; c.save(); c.translate(x, y - r * .92); c.rotate(v < 3 ? Math.sin(goc * 6) * .2 : 0); c.beginPath(); c.moveTo(-r * .09, -r * .08); c.lineTo(r * .09, -r * .08); c.lineTo(0, r * .14); c.closePath(); c.fill(); c.stroke(); c.restore();
  if (v > 3) ssNo(c, x, y - r * .5, r * .7, v - 3, n, 16);
  ssAnh(c, 'ruong/ruong', s.W - s.H * .34, s.H * .78, s.H * .72, Math.sin(s.t * 6) * .03);
}
function ssBong(c, x, y, r, mau, so, a = 0) {
  const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); g.addColorStop(0, '#fff'); g.addColorStop(.25, mau); g.addColorStop(1, '#14040c');
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
  if (so == null) return;
  c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#fbf5e4'; c.beginPath(); c.arc(0, 0, r * .56, 0, 7); c.fill(); c.fillStyle = '#1a0c14'; c.font = `700 ${r * .68}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(so, 0, r * .04); c.restore();
}
function ssKeno(s) {
  ssCanh(s, 'keno/nen', .35);
  const c = s.c, R = s.rong ? s.H * .42 : s.u * .3, x = s.rong ? s.B.x + s.B.w * .26 : s.cx, y = s.H * (s.rong ? .5 : .35), mau = ['#e8283c', '#2474e8', '#f0a814', '#18a858', '#9a34d8', '#f06a1e'];
  ssSang(c, x, y, R * 1.8, '#30e0e0', .3);
  c.fillStyle = '#04141cb0'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill();
  for (let i = 0; i < 16; i++) { // bi nhay trong long
    const a = s.t * (2.6 + ssNgau(i) * 2.4) * (i % 2 ? 1 : -1) + i, q = .2 + .62 * Math.abs(Math.sin(s.t * (1.9 + ssNgau(i + 5)) + i * 1.3));
    ssBong(c, x + Math.cos(a) * R * q, y + Math.sin(a * 1.13) * R * q, R * .15, mau[i % 6], i < 8 ? i * 5 + 3 : null, a);
  }
  c.strokeStyle = '#f3cd68'; c.lineWidth = R * .07; c.beginPath(); c.arc(x, y, R, 0, 7); c.stroke(); c.strokeStyle = '#ffffff55'; c.lineWidth = R * .05; c.beginPath(); c.arc(x, y, R * .86, 3.5, 4.6); c.stroke();
  for (let i = 0; i < 8; i++) { const a = i * .785 + s.t; ssSang(c, x + Math.cos(a) * R * 1.08, y + Math.sin(a) * R * 1.08, R * .09, '#fff2a0'); }
  const n = s.rong ? 7 : 5, T = .55, k = Math.floor(s.t / T), p = s.t / T - k, br = s.rong ? s.H * .12 : s.u * .082;
  const tx = s.rong ? x + R * 1.6 : s.cx - (n - 1) / 2 * br * 2.25, ty = s.H * (s.rong ? .56 : .74);
  for (let i = 0; i < n; i++) { // bi ra lan vao khay
    const id = k - i, so = 1 + Math.floor(ssNgau(id) * 40), e = 1 - (1 - ssK(p / .7)) ** 2, o = i ? i - 1 + e : e;
    const bx = i ? tx + o * br * 2.25 : ssLon(x, tx, e), by = i ? ty : ssLon(y + R, ty, e) - Math.sin(e * Math.PI) * br * 1.4;
    ssBong(c, bx, by, br, mau[((id % 6) + 6) % 6], so, (i ? (1 - e) : (1 - e) * 2) * 6);
  }
  if (p > .7) ssNo(c, tx, ty, br * 2.4, (p - .7) / .3, k, 6);
}
function ssThaBi(s) { // bang dem, chot sao, bi thuy tinh: cung toa do 280x226 nhu trong tro
  const k = s.rong ? s.H * .9 / 226 : Math.min(s.W * 1.04 / 280, s.H * .8 / 226), x0 = s.cx - 140 * k, y0 = s.H * (s.rong ? .05 : .02);
  const he = TB.vua[1], oTen = m => m < 1 ? 'o_lam' : m < 3 ? 'o_vang' : m < 10 ? 'o_cam' : 'o_do', X = (r, i) => 140 + (i - r / 2) * 30, Y = r => 18 + r * 22;
  const c = s.c, ve = (p, x, y, w, h = w) => { const i = ssImg(p); if (i) c.drawImage(i, x0 + x * k, y0 + y * k, w * k, h * k); };
  ssCanh(s, 'thabi/nen', .55);
  c.fillStyle = '#05060f'; ssGocTron(c, x0 + 2 * k, y0 + 2 * k, 276 * k, 222 * k, 10 * k); c.fill();
  ve('thabi/bang', 0, 0, 280, 226);
  for (let r = 0; r < 8; r++) for (let i = 0; i <= r; i++) ve('thabi/chot', X(r, i) - 10, Y(r) - 10, 20);
  const bi = [], trung = {};
  for (let q = 0; q < 4; q++) { // bon vien lech nhip, moi vien mot duong roi theo hat
    const T = 2.2, u = s.t / T + q / 4, hat = Math.floor(u) * 13 + q * 31, v = (u % 1) * 10;
    const re = [0]; for (let r = 0; r < 8; r++) re.push(re[r] + (ssNgau(hat + r) > .5 ? 1 : 0));
    const diem = t => {
      if (t < 1) return [140, 9 * Math.max(.1, t)];
      const i = Math.min(7, Math.floor(t - 1)), f = Math.min(1, t - 1 - i), ax = X(i, re[i]), bx = X(i + 1, re[i + 1]);
      return [ax + (bx - ax) * f, ssLon(Y(i) - 9, i === 7 ? 196 : Y(i + 1) - 9, f * f) - 30 * f * (1 - f)];
    };
    if (v < 9) {
      bi.push([0, 1, 2, 3, 4].map(j => diem(Math.max(0, v - j * .16))));
      const i = Math.floor(v - 1); if (i >= 0 && v - 1 - i < .5) ve('thabi/chotsang', X(i, re[i]) - 14, Y(i) - 14, 28);
    } else trung[re[8]] = Math.max(trung[re[8]] || 0, 10 - v);
  }
  he.forEach((m, i) => {
    const t = trung[i] || 0, x = X(8, i), y = 198 + Math.sin(ssK(1 - t) * Math.PI) * (t ? 4 : 0);
    if (t && m >= 1) { const g = c.createLinearGradient(0, y0 + 198 * k, 0, y0 + 100 * k); g.addColorStop(0, `rgba(255,220,130,${.75 * t})`); g.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = g; c.fillRect(x0 + (x - 14) * k, y0 + 100 * k, 28 * k, 98 * k); }
    ve('thabi/' + oTen(m), x - 14, y, 28, 22);
    if (t) ssSang(c, x0 + x * k, y0 + (y + 11) * k, 26 * k, '#fff0a0', t);
    c.font = `800 ${13 * k}px 'Baloo 2',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; c.strokeStyle = '#0a0712'; c.lineWidth = 2.2 * k;
    c.strokeText('x' + m, x0 + x * k, y0 + (y + 11.5) * k); c.fillText('x' + m, x0 + x * k, y0 + (y + 11.5) * k);
  });
  for (const vet of bi) {
    for (let j = 4; j > 0; j--) { c.fillStyle = `rgba(95,224,255,${.5 - j * .09})`; c.beginPath(); c.arc(x0 + vet[j][0] * k, y0 + vet[j][1] * k, (8 - j) * k, 0, 7); c.fill(); }
    const [x, y] = vet[0];
    ssSang(c, x0 + x * k, y0 + y * k, 20 * k, '#35d8ff', .7); ve('thabi/bi', x - 14, y - 14, 28);
  }
}
function ssSong(c, s, y, a, dai, toc, mau) {
  c.beginPath(); c.moveTo(0, s.H);
  for (let x = 0; x <= s.W + 8; x += 8) c.lineTo(x, y + Math.sin(x / dai + s.t * toc) * a + Math.sin(x / dai * 2.3 - s.t * toc * 1.6) * a * .35);
  c.lineTo(s.W, s.H); c.fillStyle = mau; c.fill();
}
function ssThuyen(s) {
  ssCanh(s, 'thuyen/nen', .05);
  const c = s.c, u = s.u, x = s.rong ? s.B.x + s.B.w * .55 : s.cx, y0 = s.H * (s.rong ? .72 : .66), dai = u * .2, a = u * .055, h = s.rong ? s.H * 1.25 : u * .86;
  const mat = px => y0 + Math.sin(px / dai + s.t * 3.2) * a + Math.sin(px / dai * 2.3 - s.t * 5.1) * a * .35, doc = (mat(x + u * .15) - mat(x - u * .15)) / (u * .3);
  ssSong(c, s, y0 - u * .08, a * .8, dai * 1.4, 2, '#1a2a7ac0');
  ssAnh(c, 'thuyen/thuyen', x + Math.sin(s.t * .9) * u * .06, mat(x) - h * .2, h, Math.atan(doc) * .8 + Math.sin(s.t * 2) * .03);
  ssSong(c, s, y0 + u * .02, a, dai, 3.2, '#10307ae0');
  ssSong(c, s, y0 + u * .12, a * .8, dai * .8, 4.4, '#081a4cf5');
  c.fillStyle = '#e8f6ff';
  for (let i = 0; i < 26; i++) { const p = (s.t * 1.3 + ssNgau(i)) % 1, d = i % 2 ? 1 : -1, px = x + d * u * (.24 + p * .25), py = mat(px) - Math.sin(p * Math.PI) * u * .11 * ssNgau(i + 3); c.globalAlpha = 1 - p; c.beginPath(); c.arc(px, py, u * .01, 0, 7); c.fill(); }
  c.globalAlpha = 1;
  const v = s.t % 4, so = Math.pow(1.6, v);
  c.font = `800 ${u * .13}px 'Paytone One',sans-serif`; c.textAlign = 'center'; c.fillStyle = v > 3.3 ? '#ffdd50' : '#fff'; c.strokeStyle = '#2a0a50'; c.lineWidth = u * .022;
  const tx = s.rong ? x - h * .62 : s.cx, ty = s.H * (s.rong ? .34 : .13); c.strokeText(so.toFixed(2) + 'x', tx, ty); c.fillText(so.toFixed(2) + 'x', tx, ty);
  if (v > 3.3) ssNo(c, tx, ty, u * .2, (v - 3.3) / .7, 1);
}
// Dieu Gap Gio: cung canh voi trong tro (g/bay.js): troi hoang hon, lang ben song, may, dieu sao va hai dai lua
function ssTroiDieu(c, W, H) {
  const [top, bot] = dvSkyAt(0), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, top); g.addColorStop(1, bot); c.fillStyle = g; c.fillRect(0, 0, W, H);
  dvSang(c, W * .72, H * .68, Math.max(W * .4, H * .7), '255,190,110', .6);
  const l = ssImg('dieu/dv_lang');
  if (l) { const w = Math.max(W, H * .46 * l.width / l.height), h = w * l.height / l.width; c.drawImage(l, (W - w) * .7, H - h, w, h); }
}
function ssDieu(s) {
  ssNen(s, 'dieu', c => ssTroiDieu(c, s.W, s.H));
  const c = s.c, u = s.rong ? s.H * 1.15 : s.u;
  for (let i = 0; i < (s.rong ? 5 : 3); i++) { // may troi nguoc chieu gio
    const im = ssImg('dieu/dv_may' + i % 3), w = u * (.55 + .4 * ssNgau(i + 5)), dai = s.W + w, x = ((ssNgau(i + 7) * dai - s.t * u * (.05 + .02 * i)) % dai + dai) % dai - w;
    if (im) { c.globalAlpha = i % 2 ? .6 : .85; c.drawImage(im, x, s.H * (.06 + .4 * ssNgau(i + 31)) - w / 6, w, w / 2); c.globalAlpha = 1; }
  }
  const k = u * (s.rong ? .76 : .8) / 200, kx = (s.rong ? s.B.x + s.B.w * .62 : s.W * .57) + Math.sin(s.t * 1.3) * u * .05, ky = s.H * .46 + Math.sin(s.t * 2.6) * u * .025;
  const x0 = s.rong ? s.B.x + s.B.w * .08 : s.W * .04, y0 = s.H * .84, rot = .14 + Math.sin(s.t * 2) * .09;
  c.lineCap = 'round';
  for (const [mau, day] of [['#ffcf7a55', 4], ['#fff2d8', 1.3]]) { c.strokeStyle = mau; c.lineWidth = day; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + kx) / 2 + u * .05, (y0 + ky) / 2 + u * .13, kx, ky); c.stroke(); }
  c.save(); c.globalCompositeOperation = 'lighter'; dvSang(c, kx, ky - 12 * k, 110 * k, '255,140,50', .42); c.restore();
  for (const d of [-1, 1]) { // hai dai lua o dau canh
    const dx = d * 80 * k, dy = -33 * k;
    dvLua(c, kx + dx * Math.cos(rot) - dy * Math.sin(rot), ky + dx * Math.sin(rot) + dy * Math.cos(rot), 2.75 + d * .12, 110 * k * (d < 0 ? 1.15 : .9), 5 * k, s.t * 1000, d * 2, d < 0 ? ['#ffd873', '#e0431f'] : ['#ff5a48', '#9a0c34']);
  }
  const im = ssImg('dieu/o_dieu'); // 12 khung phap phoi 256x192
  if (im) { const f = Math.floor(s.t * 9) % 12; c.save(); c.translate(kx, ky); c.rotate(rot); c.drawImage(im, f % 4 * 256, (f >> 2) * 192, 256, 192, -100 * k, -94.5 * k, 200 * k, 150 * k); c.restore(); }
  ssMua(s, s.rong ? 6 : 2, s.u * .08);
}
function ssKhoBau(s) {
  ssCanh(s, 'khobau/nen', .08);
  const c = s.c, u = s.u, T = 3.6, n = Math.floor(s.t / T), v = s.t % T;
  for (const [p, x, d] of [['khobau/dua1', s.rong ? s.W * .36 : s.u * .1, -1], ['khobau/dua2', s.rong ? s.W * .97 : s.W * .9, 1]]) {
    const i = ssImg(p);
    if (i) { c.save(); c.translate(x, s.H * .9); c.rotate(Math.sin(s.t * 2.2 + d) * .06); const h = u * 1.6, px = d < 0 ? .14 : .86; c.drawImage(i, -h * px, -h * .72, h, h); c.restore(); }
  }
  const cot = 4, o = s.rong ? s.H * .29 : u * .155, x0 = s.rong ? s.B.x + s.B.w * .14 : s.cx - o * cot / 2, y0 = s.H * (s.rong ? .08 : .06);
  const mo = [1, 6, 11, 4, 9].map(k => (k + n * 3) % 12);
  for (let i = 0; i < 12; i++) {
    const x = x0 + i % cot * o, y = y0 + Math.floor(i / cot) * o, th = mo.indexOf(i), p = th < 0 ? 0 : ssTron(v, .3 + th * .5, .35), k = Math.max(.05, Math.abs(Math.cos(p * Math.PI)));
    c.save(); c.translate(x + o / 2, y + o / 2); c.scale(k, 1);
    c.fillStyle = p > .5 ? '#0c3a3ce8' : '#c89448'; c.strokeStyle = '#ffe2a0'; c.lineWidth = o * .04; ssGocTron(c, -o * .45, -o * .45, o * .9, o * .9, o * .14); c.fill(); c.stroke();
    if (p > .5) ssAnh(c, th === 4 ? 'trong/rvtrai' : 'trong/dongdo', 0, 0, o * .68, 0);
    else { c.fillStyle = '#6a4418'; c.font = `800 ${o * .46}px serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 0); }
    c.restore();
    if (p > .5 && v - th * .5 < 1.4) ssNo(c, x + o / 2, y + o / 2, o * .7, v - .65 - th * .5, i, 6);
  }
  ssRuongMo(s, s.rong ? x0 + o * 4 + (s.W - x0 - o * 4) / 2 : s.cx, s.H * (s.rong ? .62 : .72), s.rong ? s.H * 1.2 : u * .76);
}
// Mat rong, mat ho trong dau thu (ti le anh, tu tam): sang dac, khong con nguoi
const SS_MAT_THU = { rong: [[-.03, .009, .1]], ho: [[-.042, -.154, .082], [-.222, -.162, .052]] };
function ssDauThu(s, loai, x, y, h, lech) { // mot dau thu quay ra ngoai: tho phong to thu nho, moi 3,6 giay gam mot lan
  const c = s.c, t = s.t + lech, ben = loai === 'rong' ? -1 : 1, p = ssNhip(t, 3.6, 1.7, 1), gam = Math.sin(ssK(p * 1.6) * Math.PI), mau = loai === 'rong' ? '#ffb020' : '#38d8ff';
  const dau = ssImg(`longho/dau${loai}`), mat = ssImg(`longho/mat${loai === 'rong' ? 'rong' : 'ho'}`);
  ssSang(c, x, y, h * .7, mau, .25 + .35 * gam);
  ssVong(c, x + ben * h * .16, y + h * .18, h * .62, ssNhip(t, 3.6, 1.85, .9), mau);
  if (!dau) return;
  const co = 1 + .11 * Math.sin(t * 2.3) + .15 * gam, w = h * dau.width / dau.height;
  c.save(); c.translate(x + Math.sin(t * 83) * h * .014 * gam, y + Math.cos(t * 67) * h * .014 * gam); c.scale(-co, co); c.rotate(.07 * gam);
  c.drawImage(dau, -w / 2, -h / 2, w, h);
  c.globalCompositeOperation = 'screen'; if (mat) c.drawImage(mat, -w / 2, -h / 2, w, h);
  for (const [mx, my, r] of SS_MAT_THU[loai]) {
    ssSang(c, mx * w, my * h, r * h * (1.2 + .5 * gam), mau, 1);
    ssSang(c, mx * w, my * h, r * h * .62, '#fffbe8', 1); ssSang(c, mx * w, my * h, r * h * .45, '#fffbe8', 1);
  }
  c.restore();
}
/*{DEV*/// sanh DEV: logo dong chu du an tu lam (nguon/sanh_rhlogo.py), chi tai khi canh duoc ve (o, bang dang thay). longhoni: tro Long Ho Dai Chien (chua co ma tro thi khong ai goi)
const SS_LOGO = { longho: ['cadev/sanh_rh', 5, 15, 1, 10, '#1a0a08', '#6a2412'], longhoni: ['cadev/sanh_rhni', 4, 12, 336 / 252, 9, '#06221e', '#1c7a64'] };
function ssLogo(s) {
  const c = s.c, [tep, cot, n, ti, toc, toi, sang] = SS_LOGO[s.id], W = s.W, H = s.H, r = s.rong, x = r ? s.B.x + s.B.w * .62 : W / 2;
  ssNen(s, 'logo' + s.id, k => { const g = k.createRadialGradient(x, H * .4, 0, x, H * .4, Math.max(W, H) * .75); g.addColorStop(0, sang); g.addColorStop(1, toi); k.fillStyle = g; k.fillRect(0, 0, W, H); });
  if (r && s.id === 'longho' && s.t % 4.5 > 2.8) { // quang cao: 2,8 giay 15 khung, roi 1,7 giay logo lon voi hai cu cao chop
    const u = s.t % 4.5 - 2.8, cao = (u > .6 && u < .75) || (u > .85 && u < 1.15), i = (cao && ssImg('cadev/sanh_rhqc_cao')) || ssImg('cadev/sanh_rhqc'), d = H * 1.08 * (1 + .04 * (cao ? 1 : Math.sin(s.t * 2)));
    ssSang(c, x, H * .5, H * .9, '#ff9a20', .28 + .12 * Math.sin(s.t * 3));
    if (i) c.drawImage(i, x - d / 2, H * .52 - d / 2, d, d);
    if (cao) ssSang(c, x, H * .4, H * .7, '#fff3c0', .35);
    return;
  }
  const i = ssImg(tep); if (!i) return;
  const w = i.width / cot, h = w / ti, f = Math.floor(s.t * toc), k = f < n || s.id !== 'longho' ? f % n : 1 + (f - n) % (n - 1), // khung 01 toi: chi mo man mot lan
    dai = ssDai(s);
  const rongVe = Math.min(W * 1.1, H * (r ? 1.02 : dai ? .66 : .74) * ti), caoVe = rongVe / ti;
  c.drawImage(i, k % cot * w, Math.floor(k / cot) * h, w, h, x - rongVe / 2, r ? (H - caoVe) / 2 : dai ? H * .01 + (H * .62 - caoVe) / 2 : H * .42 - caoVe / 2, rongVe, caoVe);
}
/*LIVE:}*/function ssLongHo(s) { // o sanh va bang quang cao: rong va ho (LIVE: hai dau thu quay lung vao nhau; DEV ve bang ssLogo), bang them hai la bai
  ssCanh(s, 'longho/nen', .42);
  const c = s.c, rong = s.rong, u = rong ? s.H * 1.05 : s.u, T = 3.2, v = s.t % T, n = Math.floor(s.t / T);
  const dai = ssDai(s), cx = rong ? s.B.x + s.B.w * .5 : s.cx, h = u * (rong ? .66 : dai ? .43 : .59), dx = rong ? Math.min(u * .42, s.W - cx - h * .46) : u * .2; // bang hep: khong de dau ho tran mep
  ssDauThu(s, 'rong', cx - dx, s.H * (rong ? .46 : dai ? .32 : .26), h, 0);
  ssDauThu(s, 'ho', cx + dx, s.H * (dai ? .42 : .5), h, 1.8);
  if (!rong) return;
  const lh = s.H * .34, ra = ssEm(ssTron(v, T - .4, .4)), la = [['*Ks', '*9h'], ['*4d', '*Qs'], ['*Jh', '*7c']][n % 3];
  [-1, 1].forEach((ben, i) => ssBay(c, la[i], [cx, s.H + lh], [cx + ben * u * .09, s.H * .72 + ra * s.H * .4], lh, ssTron(v, .15 + i * .15, .35), ssTron(v, .8 + i * .45, .3), ben * .09));
}
const SS_CANHS = {
  vuontrai: s => tmCanh(s, ['vuontrai/nen', 'vuontrai/cay', 'vuontrai/trai']),
  tienlen: ssTienLen, phom: ssPhom, poker: ssPoker, xidach: ssXiDach, baccarat: ssBaccarat, caothap: ssCaoThap,
  sicbo: ssSicbo, hainhip: ssHaiNhip,
  denlong: ssDenLong, trungthu: ssTrungThu, ruong: ssRuong, rongbien: ssRongBien,
  roulette: ssRoulette, keno: ssKeno, thabi: ssThaBi, thuyen: ssThuyen, dieu: ssDieu, khobau: ssKhoBau, longho: ssLongHo,
  checkin: ssVinh, spin: ssVongQuay,
  ...Object.fromEntries(Object.keys(SS_VAT).map(id => [id, s => ssVat(s, id)])),
};
/*{DEV*/// Bon o sanh DEV theo chu du an (02/01/2027): ca sau chua, chien ham hoang kim, thiet giap boc chay, phuong hoang lua.
// Dai khung luoi 6 cot o dev/chuga/ban/ (phong_chude.py, ban_linh.py, o_daidien.py). [ten, so khung, khung/giay, mau giua, mau mep, phu kin o]
const SS_DAI = { mientay: ['mientay-4', 22, 13, '#2e8a34', '#04200f'], khongchien: ['tile-hoangkim', 24, 16, '#2a6ab4', '#040c24'],
  thietgiap: ['tile-bocchay', 24, 18, '#3a1a06', '#120602', 1], xathan: ['linh-phuong', 22, 14, '#c85008', '#22040e'] }, SS_DAI_ANH = {};
function ssDaiDien(s) {
  const [ten, so, nhip, giua, mep, kin] = SS_DAI[s.id], { c, W, H, rong, t } = s;
  let i = SS_DAI_ANH[ten];
  if (!i) { i = SS_DAI_ANH[ten] = new Image(); i.onload = () => { ssMoi++; }; i.src = `dev/chuga/ban/${ten}.webp`; }
  const g = c.createRadialGradient(s.cx, H * .45, 0, s.cx, H * .45, Math.max(W, H) * .72); g.addColorStop(0, giua); g.addColorStop(1, mep);
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (!i.naturalWidth) { ssThieu++; return; }
  const o = i.naturalWidth / 6, k = Math.floor(t * nhip) % so, d = rong ? H * (kin ? 1.25 : 1.12) : Math.max(W, H) * (kin ? 1 : .96);
  c.drawImage(i, k % 6 * o, Math.floor(k / 6) * o, o, o, s.cx - d / 2, rong ? (H - d) / 2 : kin ? 0 : H * .44 - d / 2, d, d);
}
for (const id in SS_DAI) SS_CANHS[id] = ssDaiDien;
/*LIVE:}*/
// O sanh: phong canh [he so, tam doc theo ti le o] cho vat chinh gan kin o
const SS_PHONG = { poker: [1.14, .55], caothap: [1.16, .45], sicbo: [1.3, .66], hainhip: [1.18, .55], roulette: [1.2, .5], keno: [1.1, .5], thabi: [1.08, .5] };
// Ten tro kieu logo: co chu vua be ngang o (ten dai thi hai dong), dat lai khi doi co o, doi chu hay co them dai so
// Do het roi moi ghi het: xen ke tung o thi trinh duyet tinh lai bo cuc ca sanh 45 lan
function ssTen_o() {
  let ds = [];
  for (const b of document.querySelectorAll('.tile>.play>b')) {
    const nut = b.parentNode, W = nut.clientWidth, H = nut.clientHeight;
    if (!W) continue;
    const dai = !!nut.querySelector(':scope>.cs-o'), k = `${W}|${H}|${dai}|${b.textContent}`;
    if (b.dataset.vua !== k) ds.push({ b, nut, W, H, dai, rongO: W > H * 1.3, k });
  }
  for (const { b, k } of ds) { b.dataset.vua = k; b.classList.remove('hai'); b.style.fontSize = '20px'; }
  for (const o of ds) {
    const ve = document.createRange(); ve.selectNodeContents(o.b);
    o.chu = ve.getBoundingClientRect().width / (o.nut.getBoundingClientRect().width / o.W) || 1; // bo phong to khi re chuot
  }
  for (const o of ds) {
    const { b, W, H, dai, rongO, chu } = o, cho = dai && !rongO ? W - 44 : dai ? W * .4 : W - 10, toi = Math.min(30, (rongO ? H : W) * (dai && !rongO ? .12 : .16));
    let co = Math.min(toi, 20 * cho / chu);
    if (dai && rongO) { b.classList.add('hai'); co = Math.min(34, H * .2, W * .1); }
    else if (co < 12.5) { b.classList.add('hai'); co = Math.min(toi, Math.max(10, 20 * cho / chu * 1.7)); }
    b.style.fontSize = co.toFixed(1) + 'px'; o.co = co;
  }
  for (let i = 0; i < 6 && ds.length; i++) { // toi da hai dong
    ds = ds.filter(o => o.co > 9 && o.b.offsetHeight > o.co * 2.9);
    for (const o of ds) o.b.style.fontSize = (o.co *= .92).toFixed(1) + 'px';
  }
}
// ---- Vong ve ----
// Ve mot khung: W, H theo px man hinh; rong: bang quang cao (chu ben trai, hanh dong ben phai)
function ssVe(s, t) {
  const { c, W, H, rong } = s;
  ssNho = innerWidth <= 450; // sanhnho.py do co ve o man rong den 450px
  s.t = t; s.B = rong ? { x: W * .34, y: 0, w: W * .66, h: H } : { x: 0, y: 0, w: W, h: H * .84 };
  s.u = rong ? H * 1.05 : Math.min(W, H); s.cx = s.B.x + s.B.w / 2;
  c.setTransform(s.cv.width / W, 0, 0, s.cv.height / H, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  const p = !rong && SS_PHONG[s.id];
  if (p) { // nang len khoi ten tro, khong qua phan phong du (khoi ho day o)
    const nang = Math.min(H * (1 - p[1]) * (p[0] - 1), (s.cv.closest?.('.play')?.querySelector(':scope>b')?.offsetHeight ?? 0) * .5);
    c.translate(s.cx, H * p[1] - nang); c.scale(p[0], p[0]); c.translate(-s.cx, -H * p[1]);
  }
  if (!rong && SS_HERO[s.id]) ssHero(s); else SS_CANHS[s.id](s);
  if (rong) { // vung chu ben trai toi vua du doc, canh van thay qua
    const g = c.createLinearGradient(0, 0, W * .5, 0); g.addColorStop(0, '#0a0410e0'); g.addColorStop(.62, '#0a041078'); g.addColorStop(1, '#0a041000');
    c.fillStyle = g; c.fillRect(0, 0, W * .5, H);
  }
}
if (typeof document !== 'undefined' && 'IntersectionObserver' in window) {
  const san = new Map(); // canvas -> canh
  let khung = 0, nang = 1, cuoi = 0;
  const nhin = new IntersectionObserver(es => es.forEach(e => { const s = san.get(e.target); if (s) s.thay = e.isIntersecting; }), { rootMargin: '30px' });
  const nap = () => {
    for (const [cv] of san) if (!cv.isConnected) { nhin.unobserve(cv); san.delete(cv); }
    document.querySelectorAll('.tile .anh:not([data-song]), .banner .sl:not(.sks) .anh:not([data-song]), .banner .sks .sk-dau:not([data-song])').forEach(a => {
      // slide su kien khong co anh quan tri tai len thi cung ve canh song (rong phuong, mo ruong, vong quay)
      if (a.classList.contains('sk-dau') && !a.querySelector('.sk-vat')) return;
      const nut = a.closest('button'), id = nut.dataset.sk ? ['checkin', 'khobau', 'spin'][[...nut.parentNode.querySelectorAll('.sks')].indexOf(nut) % 3] : nut.dataset.open || nut.dataset.game;
      if (!SS_CANHS[id]) return;
      a.dataset.song = id;
      const cv = document.createElement('canvas'); cv.className = 'song'; cv.setAttribute('aria-hidden', 'true');
      a.insertBefore(cv, a.querySelector('.loe')); nut.classList.add('co-song');
      san.set(cv, { cv, c: cv.getContext('2d'), id, rong: !!a.closest('.banner'), sl: nut.classList.contains('sl') ? nut : null, thay: false, lech: san.size * .73, W: 0 });
      nhin.observe(cv);
    });
    ssTen_o();
  };
  new MutationObserver(l => { if (l.some(m => [...m.addedNodes].some(n => n.nodeType === 1))) nap(); }).observe(document.body, { childList: true, subtree: true }); // chi doi chu thi khong do lai ca sanh
  const vong = ms => {
    khung++;
    if (document.hidden || $('dlg').open) return;
    const dung = still();
    if (!ssNhe && khung % 5 === 0) { const ds = document.querySelectorAll('.anh img'); ssNhe = ssTinhDu(ds); }
    if (dung && khung % 20) return;
    if (!ssNhe) return; // mang danh cho hinh tinh truoc
    const dpr = DH.dpr(), ds = [...san.values()].filter(s => s.thay && (!s.sl || s.sl.classList.contains('on'))/*{DEV*/ && (!window.ssLoc || ssLoc(s, ms))/*LIVE:}*/);
    const bat = performance.now();
    ds.forEach((s, i) => {
      // may yeu: chia doi so o moi khung cho khoi giat
      if (nang > 1 && !s.rong && s.W && (i + khung) % nang) return;
      const W = s.cv.clientWidth, H = s.cv.clientHeight;
      if (!W || !H) return;
      // hinh tinh cua o nay xong roi moi tai hinh cua canh song
      if (!s.san && !(s.san = ssTinhDu(s.cv.parentNode.querySelectorAll('img')))) return;
      if (s.W !== W || s.H !== H) { s.W = W; s.H = H; s.cv.width = Math.round(W * dpr); s.cv.height = Math.round(H * dpr); }
      else if (dung && s.hien && s.moi === ssMoi) return;
      s.moi = ssMoi;
      ssThieu = 0;
      ssVe(s, dung ? 2.6 : ms / 1000 + s.lech);
      // du hinh roi moi thay anh tinh; truoc do canvas an (g/anh.css)
      if (!s.hien && !ssThieu) { s.hien = 1; s.cv.parentNode.classList.add('co-song'); }
    });
    cuoi = cuoi * .9 + (performance.now() - bat) * .1;
    nang = cuoi > 11 ? 3 : cuoi > 7 ? 2 : cuoi < 4 ? 1 : nang;
  };
  DH.khiDoi(() => { for (const s of san.values()) s.W = 0; ssTen_o(); });
  // phong chu toi sau (phong.js): bo la bai da ve bang phong cua may
  document.fonts?.addEventListener?.('loadingdone', () => { for (const k in SS_LA) delete SS_LA[k]; ssMoi++; for (const b of document.querySelectorAll('.tile>.play>b')) delete b.dataset.vua; ssTen_o(); });
  DH.vong(vong, () => /*{DEV*/window.ssLoc ? Math.min(15, DH.cfg().song) : /*LIVE:}*/DH.cfg().song);
}
// Co mang lai: bo cac hinh da tai hong de tai lai, khong thi o tro den toi khi tai lai trang
addEventListener('online', () => {
  for (const K of [SS_IMG, THU_ANH]) for (const k in K) if (K[k].complete && !K[k].naturalWidth) delete K[k];
  document.querySelectorAll('.anh img').forEach(i => { if (i.complete && !i.naturalWidth) i.src = i.src; }); ssMoi++;
});
