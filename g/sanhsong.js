// Hoat canh song cho o tro va bang quang cao o trang chu: moi tro mot canh canvas dien lai dung viec trong van choi.
// Moi canh la ham cua thoi gian (khong giu trang thai), chi ve o dang nhin thay, dung khi mo hop thoai hay Giam chuyen dong.
// Canh ve ca vao anh span .anh (g/anh.js); anh tinh van con do de dung khi chua tai xong.
const SS_GOC = 'assets/generated/', SS_IMG = {};
// Hinh co ban nho sanh/lop/<thumuc>_<ten>.webp cho dien thoai doc (assets/generated/nguon/sanhnho.py). Moi nhom: thu muc roi cac ten
const SS_NHO = new Set('baicao j k nen q; bangcuc haicau nendoc nenngang; baucua nen; ca kiem map nendoc nenngang sung3 xu; caoboi nen nv1 nv2 sa schon sk sngua snoi sung sw2 sw3; caothap nen nut_cao nut_thap; caothe nen the xu; demla l1 l2 l3 l4 nen; denlong nen; dieu dv_lang dv_may0 dv_may1 dv_may2; hainhip nen; keno nen; khobau nen; khongoc do lam mat nen; leothap nen nguoi thap; lieng b4 b6 nen; maubinh chi1 chi2 chi3 nen; linhthu phuong; longcung nendoc nenngang; longho dauho daurong jden jdo kden nen qden qdo; loto bi to; mientay caloc cuadong nendoc nenngang tomcang; movang nen nv1 nv2 schui scuoc sda sden smu svang sxe; poker go khay; pokerdoi moi nen; rongbien nen; roulette nen; ruong nen ruong; samloc l1 l2 l3 nen; sicbo nen; taixiu bat dia nen; thabi bang nen; thantai coc nen tuong vang; thuyen nen thuyen; tienlen ban_doc ban_ngang den nen; trong bcbau bcca bccua bcga bcnai bctom dongdo rvoc rvsanho rvsao rvsong rvtrai slbanh slbanhtt slbuoi slca slcuoi slhang sllixi slquat slsao sltim sltrang slxanh; trungthu nen; vongquay nen vong; vucsau canden nendoc nenngang suaden; vuontrai cay nen ong trai; xidach ban_doc ban_ngang nen; xocdia nen quando quantrang; xuongkeo nen nv1 nv2 scam schanh sdau sdua snho ssao stim'.split('; ').flatMap(n => { const [d, ...ten] = n.split(' '); return ten.map(x => d + '/' + x); }));
let ssNho = false; // man hep: ve bang ban nho (ssVe dat)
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
const SS_MBC = {};
function ssMatBc(ten) {
  if (SS_MBC[ten]) return SS_MBC[ten];
  const i = ssImg('baucua/mat' + ten);
  if (!i) return null;
  const e = document.createElement('canvas'); e.width = e.height = 128;
  const c = e.getContext('2d'); c.drawImage(i, 0, 0, 128, 128);
  return SS_MBC[ten] = e;
}
const ssMatXx = () => [1, 6, 2, 5, 3, 4].map(n => ssImg('taixiu/mat' + n));
// Vien xuc xac: nem tu tren, lon vong roi nam yen. v: giay tu luc nem
function ssLan(s, x, y, canh, v, hat, mat) {
  const p = ssTron(v, 0, .9), nay = Math.abs(Math.cos(p * Math.PI * 2.5)) * (1 - p) ** 1.4, con = (1 - p) ** 2;
  s.c.fillStyle = '#0006'; s.c.beginPath(); s.c.ellipse(x, y + canh * .62, canh * (.62 - nay * .2), canh * .2, 0, 0, 7); s.c.fill();
  ssKhoi(s.c, x + con * canh * (ssNgau(hat) - .5) * 5, y - nay * canh * 1.8, canh, con * 9 * (1 + ssNgau(hat + 1)), con * 11 * (ssNgau(hat + 2) - .3), con * 6 + (ssNgau(hat + 3) - .5) * .5, mat);
}
// Dia va bat up: rung lac roi nhac bat len. mo: 0 up kin .. 1 da mo
function ssDiaBat(s, v, x, y, r, trong, batAnh) {
  const c = s.c;
  ssAnh(c, 'taixiu/dia', x, y, r * 2, 0, 1, .66);
  const mo = ssEm(ssTron(v, 1.3, .45)) * (1 - ssEm(ssTron(v, 3.6, .3))), rung = 1 - ssTron(v, 1.05, .2);
  if (v > 1.3 && v < 3.75) trong();
  const bx = x + Math.sin(v * 31) * r * .13 * rung + mo * r * .9, by = y - r * .2 - Math.abs(Math.sin(v * 17)) * r * .34 * rung - mo * r * 1.05;
  ssAnh(c, batAnh, bx, by, r * 1.45, Math.sin(v * 24) * .16 * rung + mo * .55, 1, .72, 1 - ssTron(mo, .85, .15) * .6);
  if (rung > .5) for (const d of [-1, 1]) { c.strokeStyle = '#ffe7a8aa'; c.lineWidth = r * .03; c.beginPath(); c.arc(x, y - r * .25, r * (1 + .06 * Math.sin(v * 40)), d < 0 ? 2.7 : -.45, d < 0 ? 3.6 : .45); c.stroke(); }
}
const ssGiua = (s, y = .52) => [s.cx, s.H * y];
const ssR = s => s.rong ? s.H * .42 : s.u * .38;
function ssTaiXiu(s) {
  ssCanh(s, 'taixiu/nen', .2); ssMua(s, s.rong ? 16 : 6, s.u * .09);
  const [x, y] = ssGiua(s, .56), r = ssR(s), v = s.t % 4, n = Math.floor(s.t / 4), mat = ssMatXx();
  ssDiaBat(s, v, x, y, r, () => [[-.42, -.05], [.4, -.1], [0, .22]].forEach(([dx, dy], i) => ssLan(s, x + dx * r, y + dy * r - r * .1, r * .42, v - 1.3 + .35, n * 9 + i, mat)), 'taixiu/bat');
  if (v > 2.2 && v < 3.6) ssNo(s.c, x, y - r * .4, r, (v - 2.2) / 1.4, n, 12);
  if (s.rong) for (const d of [-1, 1]) ssKhoi(s.c, x + d * r * 2.1, y + Math.sin(s.t * 2.4 + d) * r * .2, r * .46, s.t * 1.7 * d, s.t * 2.3, .2, mat);
}
function ssBauCua(s) {
  ssCanh(s, 'baucua/nen', .2); ssMua(s, s.rong ? 12 : 5, s.u * .09);
  const [x, y] = ssGiua(s, .55), r = ssR(s), v = s.t % 4, n = Math.floor(s.t / 4), ten = ['bau', 'cua', 'tom', 'ca', 'ga', 'nai'], mat = ten.map(ssMatBc);
  ssDiaBat(s, v, x, y, r, () => [[-.45, -.04], [.44, -.08], [0, .2]].forEach(([dx, dy], i) => ssLan(s, x + dx * r, y + dy * r - r * .14, r * .5, v - .95, n * 7 + i, mat.map((m, k) => mat[(k + n + i * 2) % 6]))), 'taixiu/bat');
  const bay = s.rong ? ten : ten.slice(0, 3);
  bay.forEach((t, i) => {
    const a = s.t * .9 + i / bay.length * 6.283, rx = s.rong ? r * 3 : r * 1.12;
    ssAnh(s.c, 'trong/bc' + t, x + Math.cos(a) * rx, s.H * .24 + Math.sin(a) * r * .34, r * (.5 + Math.sin(a) * .12), Math.sin(s.t * 3 + i) * .15);
  });
  if (v > 2.2 && v < 3.6) ssNo(s.c, x, y - r * .3, r, (v - 2.2) / 1.4, n, 12);
}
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
function ssXocDia(s) {
  ssCanh(s, 'xocdia/nen', .2); ssMua(s, s.rong ? 14 : 5, s.u * .09);
  const c = s.c, [x, y] = ssGiua(s, .57), r = ssR(s), v = s.t % 4, n = Math.floor(s.t / 4);
  ssDiaBat(s, v, x, y, r, () => {
    const p = ssTron(v, 1.3, .35);
    [[-.32, -.02], [.3, -.1], [.06, .2], [-.08, -.2]].forEach(([dx, dy], i) => {
      const do1 = ssNgau(n * 4 + i) > .5, nay = Math.abs(Math.sin(p * 9.4)) * (1 - p) * r * .3;
      ssAnh(c, do1 ? 'xocdia/quando' : 'xocdia/quantrang', x + dx * r, y + dy * r - nay, r * .42, 0, 1, .66);
    });
  }, 'taixiu/bat');
  if (v > 2 && v < 3.4) ssNo(c, x, y - r * .2, r, (v - 2) / 1.4, n, 10);
  for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { const a = s.t * 2 + i * 3 + d; ssAnh(c, i ? 'xocdia/quando' : 'xocdia/quantrang', x + d * r * (s.rong ? 2 + i * .8 : 1.05), s.H * (.2 + i * .2) + Math.sin(a) * r * .15, r * .3, 0, Math.cos(a * 1.7), 1); }
}

// ---- Cuon quay ----
const SS_HINH = {
  denlong: ['trong/sllan', 'trong/slca', 'trong/slquat', 'trong/slxanh', 'trong/sltim', 'trong/sllixi'], trungthu: ['trong/slbanhtt', 'trong/sltho', 'trong/sltrang', 'trong/slhang', 'trong/slcuoi', 'trong/slbuoi'],
  caoboi: ['caoboi/sa', 'caoboi/sngua', 'caoboi/schon', 'caoboi/sung', 'caoboi/snoi', 'caoboi/sk'], movang: ['movang/svang', 'movang/sxe', 'movang/smu', 'movang/sda', 'movang/sden', 'movang/schui'],
  xuongkeo: ['xuongkeo/sdau', 'xuongkeo/scam', 'xuongkeo/snho', 'xuongkeo/sdua', 'xuongkeo/stim', 'xuongkeo/ssao'], ruong: ['trong/rvtrai', 'trong/rvsao', 'trong/rvsanho', 'trong/rvoc', 'trong/rvsong'],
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
// Tro co nhan vat: cuon quay phia sau, nhan vat to dien phia truoc
function ssSan(s, id, cot = 3) {
  ssCanh(s, id + '/nen', .15);
  const w = s.rong ? Math.min(s.B.w * .42, s.H * 1.5) : s.u * .58, h = s.rong ? s.H * .72 : s.u * .4;
  const x = s.rong ? s.W - w - s.H * .12 : s.u * .05, y = s.rong ? s.H * .14 : s.H * .07;
  ssCuon(s, x, y, w, h, SS_HINH[id], cot, 3.2);
  const nh = s.rong ? s.H * 1.5 : s.u * .9;
  return { nh, nx: s.rong ? x - s.H * .7 : s.cx - s.u * .14, ny: s.rong ? s.H * .54 : s.H * .5 };
}
function ssSungLuc(c, x, y, d, goc) { // sung luc o quay
  c.save(); c.translate(x, y); c.rotate(goc); if (Math.cos(goc) < 0) c.scale(1, -1);
  const thep = c.createLinearGradient(0, -d * .18, 0, d * .08); thep.addColorStop(0, '#f2f5fa'); thep.addColorStop(.5, '#8a93a3'); thep.addColorStop(1, '#2b2f3a');
  c.fillStyle = '#5a2c12'; c.strokeStyle = '#1c0d06'; c.lineWidth = d * .025;
  c.beginPath(); c.moveTo(-d * .12, -d * .06); c.quadraticCurveTo(-d * .34, d * .05, -d * .3, d * .34); c.lineTo(-d * .13, d * .34); c.quadraticCurveTo(-d * .1, d * .1, d * .05, d * .04); c.fill(); c.stroke();
  c.fillStyle = thep; ssGocTron(c, 0, -d * .15, d * .72, d * .11, d * .03); c.fill(); c.stroke(); ssGocTron(c, -d * .16, -d * .16, d * .42, d * .2, d * .05); c.fill(); c.stroke();
  c.beginPath(); c.arc(d * .04, d * .08, d * .08, 0, Math.PI); c.stroke(); c.fillStyle = '#e8b64a'; c.fillRect(d * .68, -d * .19, d * .04, d * .05);
  c.restore();
}
function ssCaoBoi(s) {
  const { nh, nx, ny } = ssSan(s, 'caoboi'), c = s.c, T = 1.5, v = s.t % T, n = Math.floor(s.t / T);
  const rut = ssEm(ssTron(v, .15, .25)) * (1 - ssEm(ssTron(v, 1.15, .3))), giat = v > .55 ? Math.exp(-(v - .55) * 11) : 0;
  const bx = s.rong ? Math.max(nx - s.H * 1.25, s.W * .38) : s.u * .82, by = s.rong ? s.H * (.34 + .2 * ssNgau(n)) : s.H * (.52 + .1 * ssNgau(n));
  const ben = bx < nx ? -1 : 1, sx = nx + ben * nh * .17 - ben * giat * nh * .05, sy = ny + nh * (.14 - rut * .07), den = Math.atan2(by - sy, bx - sx);
  if (v < .62) ssAnh(c, n % 2 ? 'caoboi/sw3' : 'caoboi/sw2', bx, by + Math.sin(s.t * 5) * nh * .02, nh * .17, s.t * 2);
  else ssNo(c, bx, by, nh * .2, (v - .62) / .75, n, 12);
  ssAnh(c, v > .5 && v < 1.15 ? 'caoboi/nv2' : 'caoboi/nv1', nx, ny + Math.sin(s.t * 5) * nh * .008 + giat * nh * .015, nh, -ben * giat * .06, 1, 1 + Math.sin(s.t * 5) * .012);
  const goc = ben < 0 ? Math.PI - ssLon(-1.3, Math.PI - den, rut) + giat * .5 : ssLon(1.3, den, rut) - giat * .5;
  ssSungLuc(c, sx, sy, nh * .26, goc);
  const mx = sx + Math.cos(den) * nh * .2, my = sy + Math.sin(den) * nh * .2;
  if (giat > .15) { ssSang(c, mx, my, nh * .2 * giat, '#ffd060'); c.strokeStyle = '#fff4c0'; c.lineWidth = nh * .012 * giat; for (let i = -2; i < 3; i++) { c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + Math.cos(den + i * .35) * nh * .14 * giat, my + Math.sin(den + i * .35) * nh * .14 * giat); c.stroke(); } }
  const p = ssTron(v, .55, .08);
  if (p > 0 && p < 1) { c.strokeStyle = '#ffe9a0'; c.lineWidth = nh * .016; c.beginPath(); c.moveTo(ssLon(mx, bx, Math.max(0, p - .4)), ssLon(my, by, Math.max(0, p - .4))); c.lineTo(ssLon(mx, bx, p), ssLon(my, by, p)); c.stroke(); }
  if (v > .65) for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(235,220,200,${.3 * (1 - ssTron(v, .65, .8))})`; c.beginPath(); c.arc(mx + Math.cos(den) * i * nh * .03, my - (v - .65) * nh * .15 - i * nh * .012, nh * (.025 + (v - .65) * .05), 0, 7); c.fill(); }
}
function ssMoVang(s) {
  const { nh, nx, ny } = ssSan(s, 'movang'), c = s.c, T = .9, v = s.t % T / T, n = Math.floor(s.t / T);
  const rx = nx + (s.rong ? -nh * .5 : nh * .42), ry = s.rong ? s.H * .72 : s.H * .68, ben = rx < nx ? -1 : 1;
  const vung = v < .55 ? -ssEm(v / .55) : v < .72 ? -1 + (v - .55) / .17 * 1.9 : .9 * (1 - ssEm((v - .72) / .28));
  const cham = v > .72 ? (v - .72) / .28 : 0;
  ssAnh(c, 'movang/sda', rx + (cham ? Math.sin(cham * 30) * nh * .012 * (1 - cham) : 0), ry, nh * .3);
  ssAnh(c, v > .7 ? 'movang/nv2' : 'movang/nv1', nx, ny + vung * nh * .02, nh, ben * vung * .09);
  c.save(); c.translate(nx + ben * nh * .2, ny + nh * .02); c.scale(-ben, 1); c.rotate(-.25 - vung * 1.15); ssAnh(c, 'movang/scuoc', 0, -nh * .17, nh * .42); c.restore();
  if (cham) { ssNo(c, rx, ry - nh * .08, nh * .2, cham, n); for (let i = 0; i < 3; i++) { const g = -1.2 - i * .5 + ssNgau(n + i); ssAnh(c, 'movang/svang', rx + Math.cos(g) * cham * nh * .4, ry + Math.sin(g) * cham * nh * .4 + cham * cham * nh * .3, nh * .09, cham * 6 + i, 1, 1, 1 - cham * cham); } }
  const xe = (s.t * .28) % 1.4 - .2;
  ssAnh(c, 'movang/sxe', xe * s.W, s.H * (s.rong ? .82 : .8) + Math.sin(s.t * 30) * nh * .004, nh * .22, Math.sin(s.t * 15) * .03);
}
function ssXuongKeo(s) {
  const { nh, nx, ny } = ssSan(s, 'xuongkeo'), c = s.c, keo = ['sdau', 'scam', 'snho', 'sdua', 'stim', 'ssao', 'schanh'];
  const bx = nx + Math.sin(s.t * 2.6) * nh * .1, by = ny - nh * .06 + Math.sin(s.t * 5.2) * nh * .04;
  for (const d of [-1, 1]) { c.save(); c.translate(bx + d * nh * .17, by + nh * .02); c.rotate(d * (.5 + Math.sin(s.t * 38) * .35)); c.fillStyle = '#e8fbffaa'; c.strokeStyle = '#fff'; c.lineWidth = 1; c.beginPath(); c.ellipse(d * nh * .12, 0, nh * .15, nh * .065, 0, 0, 7); c.fill(); c.stroke(); c.restore(); }
  ssAnh(c, s.t % 2.4 > 1.5 ? 'xuongkeo/nv2' : 'xuongkeo/nv1', bx, by, nh * .9, Math.sin(s.t * 2.6 + 1) * .08);
  for (let i = 0; i < 9; i++) {
    const p = (s.t * .55 + i / 9) % 1, tu = i % 2 ? -.05 : 1.05;
    ssAnh(c, 'xuongkeo/' + keo[i % 7], ssLon(tu * s.W, bx, p), s.H * .95 - Math.sin(p * Math.PI) * s.H * .85 - (s.H * .95 - by) * p * .3, nh * .13, p * 7 * (i % 2 ? 1 : -1), 1, 1, 1 - ssTron(p, .85, .15));
  }
}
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
    ssRong(s, x0 + W * .36 + lac(.5, 0) * 2, H * .53 + lac(1.1, 0), Math.min(H * 1.62, W * .72));
  } else {
    ssPhuong(s, W * .29 + lac(.7, 2), H * .25 + lac(1.3, 1), Math.min(H * .66, W * .5));
    ssRong(s, W * .5 + lac(.5, 0), H * .62 + lac(1.1, 0), Math.min(H * 1.5, W * .96));
  }
}
// Rong luon qua lai trong vung hinh (khong chay ra sau chu), mat quay sang phai
function ssRongBay(s, w, cao) { ssRong(s, s.B.x + s.B.w * (.5 + .14 * Math.sin(s.t * .4)), s.H * (cao + .06 * Math.sin(s.t * 1.1)), Math.min(w, s.B.w * .72)); }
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
  ssMua(s, s.rong ? 12 : 5, s.u * .08); ssRongPhuong(s);
}
function ssVinh(s) { ssCanh(s, 'ruong/nen', .1); ssMua(s, s.rong ? 22 : 8, s.u * .09, .24); ssRongPhuong(s); if (s.rong) ssRuongMo(s, s.B.x + s.B.w * .65, s.H * .83, s.H * .5); }

// ---- Ban ca: ca boi quay duoi, sung ban, no xu ----
const SS_VUNG = {
  luoi: ['map', 'he', 'buom', 'xanh', 'kiem'], longcung: ['carong', 'cavang', 'koi', 'tien', 'haima'], mientay: ['casau', 'caloc', 'cuadong', 'tomcang', 'ech'],
  vucsau: ['muclua', 'denlong', 'suaden', 'canden', 'dailua'], bangcuc: ['voitrang', 'canhcut', 'tuyet', 'cobang', 'haicau'],
};
function ssCaVi(s, i, t) { // vi tri con ca thu i tai luc t
  const to = i % 5 === 0 ? 1 : 0, dai = s.u * (to ? (s.rong ? .95 : .5) : .24 + .1 * ssNgau(i + 2)), dir = i % 2 ? -1 : 1;
  const vung = s.W + dai * 1.4, p = ((ssNgau(i + 1) + t * s.u * (to ? .2 : .3 + .24 * ssNgau(i)) / vung) % 1 + 1) % 1;
  const lan = to ? .32 : .12 + .62 * ((i * .381) % 1);
  return [dir > 0 ? p * vung - dai * .7 : s.W + dai * .7 - p * vung, s.H * lan + Math.sin(t * 2.4 + i * 2) * s.u * .035, dai, dir, Math.cos(t * 2.4 + i * 2) * .09];
}
function ssBanCa(s, id) {
  const thu = LU_VUNG[id].thu, ten = SS_VUNG[id], c = s.c;
  ssCanh(s, `${thu}/nen${s.rong ? 'ngang' : 'doc'}`, id === 'bangcuc' ? .18 : .05, .5);
  for (let i = 0; i < 4; i++) { // vet nang loang
    const x = s.W * ((i * .29 + .06 * Math.sin(s.t * .8 + i * 2)) % 1);
    c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(150,220,255,${.05 + .025 * Math.sin(s.t * 2 + i)})`; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + s.u * .12, 0); c.lineTo(x + s.u * .5, s.H); c.lineTo(x + s.u * .2, s.H); c.fill(); c.restore();
  }
  const n = s.rong ? Math.min(14, 7 + Math.round(s.W / s.H)) : 7, P = .34, dan = Math.floor(s.t / P);
  const sx = s.rong ? s.B.x + s.B.w * .55 : s.cx, sy = s.H * (s.rong ? .9 : .74), sh = s.rong ? s.H * .5 : s.u * .3;
  const coTrum = i => id === 'luoi' && s.rong && i % 5 === 0; // bang co rong thi bot ca to cho do roi
  const dich = k => { // con ca ma vien thu k nham toi, tinh luc dan toi
    const t = k * P + .26;
    for (let j = 0; j < n; j++) { const i = (Math.floor(k / 4) * 3 + j) % n, f = ssCaVi(s, i, t); if (!coTrum(i) && f[0] > s.W * (s.rong ? .34 : .08) && f[0] < s.W * .92 && f[1] < sy - sh * .6) return [i, f]; }
    return [0, [s.cx, s.H * .3, 0]];
  };
  const trung = {};
  for (let j = 0; j < 3; j++) { const k = dan - j, tuoi = s.t - k * P - .26; if (tuoi >= 0 && tuoi < .22) trung[dich(k)[0]] = 1 - tuoi / .22; }
  for (let i = n - 1; i >= 0; i--) {
    if (coTrum(i)) continue; // xet truoc ssImg de khong tai hinh khong ve
    const sp = ten[i % 5 === 0 ? 0 : 1 + i % 4], im = ssImg(`${thu}/${sp}`), m = LU_ANH[sp];
    if (!im) continue;
    const [x, y, dai, dir, nghieng] = ssCaVi(s, i, s.t), g = luDang(sp), k = dai / 100, pha = s.t * (g.nhip || 1) * 1.25 + i * .37;
    const vay = g.dung ? 0 : m[5] * (g.uon === 0 ? 0 : g.tren ? .06 : .11), bong = ssImg(`${thu}/${sp}b`);
    const ve = (hinh, dx, dy) => { c.save(); c.translate(x + dx, y + dy); c.scale(dir, 1); c.rotate(nghieng); luKhung(c, hinh, m, pha, k, 0, .7, vay); c.restore(); };
    if (bong) { c.globalAlpha = .35; ve(bong, s.u * .03, s.u * .06); c.globalAlpha = 1; }
    ve(im, 0, 0);
    if (trung[i]) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = trung[i] * .7; ve(im, 0, 0); c.restore(); }
  }
  if (id === 'luoi' && s.rong) ssRongBay(s, s.H * 1.35, .42);
  // dan, luoi bung, xu
  for (let j = 0; j < 7; j++) {
    const k = dan - j, tuoi = s.t - k * P, [, f] = dich(k), tx = f[0], ty = f[1];
    if (tuoi < .26) {
      const p = tuoi / .26, a = Math.atan2(ty - sy, tx - sx), bx = sx + Math.cos(a) * sh * .45, by = sy + Math.sin(a) * sh * .45;
      for (let q = 5; q >= 0; q--) { const v = Math.max(0, p - q * .06); ssSang(c, ssLon(bx, tx, v), ssLon(by, ty, v), s.u * .045 * (1 - q / 8), '#7ff4ff', 1 - q / 7); }
      continue;
    }
    const q = (tuoi - .26) / .42;
    if (q < 1) {
      const r = s.u * (.05 + .11 * (1 - (1 - q) ** 3));
      c.strokeStyle = `rgba(160,245,255,${1 - q})`; c.lineWidth = s.u * .007; c.beginPath(); c.arc(tx, ty, r, 0, 7);
      for (let e = 0; e < 8; e++) { const g = e * .785 + k; c.moveTo(tx, ty); c.lineTo(tx + Math.cos(g) * r, ty + Math.sin(g) * r); }
      c.stroke(); c.beginPath(); c.arc(tx, ty, r * .6, 0, 7); c.stroke();
    }
    if (k % 4 === 0) {
      ssNo(c, tx, ty, s.u * .15, (tuoi - .26) / .7, k, 8);
      for (let e = 0; e < 5; e++) { const v = ssTron(tuoi, .8 + e * .06, .5); if (v > 0 && v < 1) ssXu(c, ssLon(tx, sx, v * v), ssLon(ty, sy, v * v) - Math.sin(v * Math.PI) * s.u * .1, s.u * .07, s.t * 20 + e); }
      if (tuoi > .3 && tuoi < 1.2) { c.font = `800 ${s.u * .09}px 'Paytone One',sans-serif`; c.textAlign = 'center'; c.fillStyle = '#ffd84a'; c.strokeStyle = '#4a1800'; c.lineWidth = s.u * .016; const chu = 'x' + [20, 45, 12, 70][(k / 4) % 4 & 3]; c.strokeText(chu, tx, ty - (tuoi - .3) * s.u * .14); c.fillText(chu, tx, ty - (tuoi - .3) * s.u * .14); }
    }
  }
  const [, f] = dich(dan), [, f0] = dich(dan - 1), e = ssEm(ssTron(s.t - dan * P, 0, .14));
  const a = Math.atan2(ssLon(f0[1], f[1], e) - sy, ssLon(f0[0], f[0], e) - sx), giat = Math.exp(-(s.t - dan * P) * 16);
  ssAnh(c, 'ca/sung3', sx - Math.cos(a) * sh * .1 * giat, sy - Math.sin(a) * sh * .1 * giat, sh, a + Math.PI / 2);
  if (giat > .2) ssSang(c, sx + Math.cos(a) * sh * .48, sy + Math.sin(a) * sh * .48, sh * .35 * giat, '#aaf6ff');
  ssBui(s, s.rong ? 34 : 16, '#cfefff', -.12);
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
function ssTiaSet(c, x0, y0, x1, y1, hat, lech, mau, day) { // tia set ngoan ngoeo tu (x0,y0) toi (x1,y1)
  c.beginPath(); c.moveTo(x0, y0);
  for (let q = 1; q < 7; q++) { const p = q / 7; c.lineTo(x0 + (x1 - x0) * p + (ssNgau(hat + q) - .5) * lech, y0 + (y1 - y0) * p + (ssNgau(hat + q * 7) - .5) * lech); }
  c.lineTo(x1, y1); c.strokeStyle = mau; c.lineWidth = day; c.stroke();
}
function ssLongHo(s) { // o sanh va bang quang cao: rong vang ben trai, ho bac ben phai, mat sang luan phien, gam vao nhau roi lat bai
  ssCanh(s, 'longho/nen', .42);
  const c = s.c, T = 3.2, v = s.t % T, n = Math.floor(s.t / T);
  // bang quang cao: canh nam ben phai, chua cho chu
  const u = s.rong ? Math.min(s.H * 1.35, s.W * .5) : s.u, cx = s.rong ? s.W - Math.max(u * .57, s.W * .27) : s.cx;
  const lao = v < 1.5 ? -.35 * ssEm(ssTron(v, 1, .5)) : ssLon(-.35, 1, ssEm(ssTron(v, 1.5, .16))) * (1 - ssEm(ssTron(v, 2.2, .6))), cham = ssTron(v, 1.66, .8), tan = 1 - cham;
  const h = u * .57 * (1 + .09 * Math.max(0, lao)), y = s.H * (s.rong ? .45 : .39), rung = cham > 0 && cham < .5 ? (1 - cham * 2) * u * .014 : 0;
  c.save(); c.translate(Math.sin(s.t * 91) * rung, Math.cos(s.t * 77) * rung);
  ssSang(c, cx - u * .24, y, u * .5, '#ffa020', .38 + .1 * Math.sin(s.t * 5));
  ssSang(c, cx + u * .24, y, u * .5, '#30c8ff', .38 + .1 * Math.cos(s.t * 5.6));
  [['longho/daurong', 'longho/matrong', -1, 0], ['longho/dauho', 'longho/matho', 1, 1.6]].forEach(([dau, mat, ben, tre]) => {
    const x = cx + ben * u * (.245 - .055 * lao), dy = y + Math.sin(s.t * 2.4 + tre) * u * .012;
    ssAnh(c, dau, x, dy, h, -ben * .05 * lao);
    const sang = cham > 0 && cham < .8 ? 1 : Math.max(0, Math.sin(s.t * 1.96 + tre * 1.96)) * .85;
    c.save(); c.globalCompositeOperation = 'screen'; ssAnh(c, mat, x, dy, h, -ben * .05 * lao, 1, 1, sang);
    ssAnh(c, mat, x, dy, h, -ben * .05 * lao, 1, 1, sang * .7); c.restore();
  });
  if (cham > 0 && cham < 1) {
    ssSang(c, cx, y, u * (.16 + .3 * cham), '#fff2c0', .7 * tan ** 2);
    c.save(); c.globalCompositeOperation = 'lighter';
    c.strokeStyle = `rgba(255,236,200,${.8 * tan * tan})`; c.lineWidth = u * .02 * tan + .5; c.beginPath(); c.arc(cx, y, u * .5 * (1 - tan ** 3), 0, 7); c.stroke();
    if (cham < .35) for (let j = 0; j < 6; j++) { const g = j * 1.047 + .4; ssTiaSet(c, cx, y, cx + Math.cos(g) * u * .36, y + Math.sin(g) * u * .3, Math.floor(s.t * 18) * 7 + j * 19, u * .08, j % 2 ? '#a8f4ff' : '#fff0c0', 1.6); }
    c.restore();
    ssNo(c, cx, y, u * .3, cham, n, 9);
  }
  c.restore();
  const lh = s.rong ? s.H * .34 : u * .24, ly = s.H * (s.rong ? .76 : .7), ra = ssEm(ssTron(v, T - .4, .4)), la = [['*Ks', '*9h'], ['*4d', '*Qs'], ['*Jh', '*7c']][n % 3];
  [-1, 1].forEach((ben, i) => ssBay(c, la[i], [cx, s.H + lh], [cx + ben * u * .11, ly + ra * s.H * .4], lh, ssTron(v, .15 + i * .15, .35), ssTron(v, .8 + i * .45, .3), ben * .09, v > 1.7 && !i ? .7 : 0));
}
const SS_CANHS = {
  vuontrai: s => tmCanh(s, ['vuontrai/nen', 'vuontrai/cay', 'vuontrai/trai', 'vuontrai/ong']),
  tienlen: ssTienLen, phom: ssPhom, poker: ssPoker, xidach: ssXiDach, baccarat: ssBaccarat, caothap: ssCaoThap,
  taixiu: ssTaiXiu, baucua: ssBauCua, sicbo: ssSicbo, hainhip: ssHaiNhip, xocdia: ssXocDia,
  denlong: ssDenLong, trungthu: ssTrungThu, caoboi: ssCaoBoi, movang: ssMoVang, xuongkeo: ssXuongKeo, ruong: ssRuong, rongbien: ssRongBien,
  roulette: ssRoulette, keno: ssKeno, thabi: ssThaBi, thuyen: ssThuyen, dieu: ssDieu, khobau: ssKhoBau, longho: ssLongHo,
  checkin: ssVinh, spin: ssVongQuay,
  ...Object.fromEntries(['luoi', 'longcung', 'mientay', 'vucsau', 'bangcuc'].map(id => [id, s => ssBanCa(s, id)])),
};

// ---- Vong ve ----
// Ve mot khung: W, H theo px man hinh; rong: bang quang cao (chu ben trai, hanh dong ben phai)
function ssVe(s, t) {
  const { c, W, H, rong } = s;
  ssNho = innerWidth <= 450; // sanhnho.py do co ve o man rong den 450px
  s.t = t; s.B = rong ? { x: W * .34, y: 0, w: W * .66, h: H } : { x: 0, y: 0, w: W, h: H * .84 };
  s.u = rong ? H * 1.05 : Math.min(W, H); s.cx = s.B.x + s.B.w / 2;
  c.setTransform(s.cv.width / W, 0, 0, s.cv.height / H, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  SS_CANHS[s.id](s);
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
      a.insertBefore(cv, a.querySelector('.loe'));
      san.set(cv, { cv, c: cv.getContext('2d'), id, rong: !!a.closest('.banner'), sl: nut.classList.contains('sl') ? nut : null, thay: false, lech: san.size * .73, W: 0 });
      nhin.observe(cv);
    });
  };
  new MutationObserver(nap).observe(document.body, { childList: true, subtree: true });
  const vong = ms => {
    khung++;
    if (document.hidden || $('dlg').open) return;
    const dung = still();
    if (!ssNhe && khung % 5 === 0) { const ds = document.querySelectorAll('.anh img'); ssNhe = ssTinhDu(ds); }
    if (dung && khung % 20) return;
    if (!ssNhe) return; // mang danh cho hinh tinh truoc
    const dpr = DH.dpr(), ds = [...san.values()].filter(s => s.thay && (!s.sl || s.sl.classList.contains('on')));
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
  DH.khiDoi(() => { for (const s of san.values()) s.W = 0; });
  // phong chu toi sau (phong.js): bo la bai da ve bang phong cua may
  document.fonts?.addEventListener?.('loadingdone', () => { for (const k in SS_LA) delete SS_LA[k]; ssMoi++; });
  DH.vong(vong, () => DH.cfg().song);
}
// Co mang lai: bo cac hinh da tai hong de tai lai, khong thi o tro den toi khi tai lai trang
addEventListener('online', () => {
  for (const K of [SS_IMG, THU_ANH]) for (const k in K) if (K[k].complete && !K[k].naturalWidth) delete K[k];
  document.querySelectorAll('.anh img').forEach(i => { if (i.complete && !i.naturalWidth) i.src = i.src; }); ssMoi++;
});
