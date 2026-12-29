// Bon tro choi bang chip. Chip bi tru khi dat, tra lai khi co ket qua.
// Muc dat: cac chip co san hoac so nguyen tu dat trong [CUOC_MIN, CUOC_MAX] va khong qua so chip dang co
const STAKES = [10, 50, 100, 500], CUOC_MIN = 10, CUOC_MAX = 1e7;
// Ban DEV: dev.js ghi data-moi, goi tinh DEV khong co thi tep chi DEV dat window.goiDev. LIVE khong co ca hai. Hoi luc dung, khong hoi luc nap
const laDev = () => window.goiDev === true || document.documentElement?.dataset?.moi === 'DEV';
const hopCuoc = n => Number.isSafeInteger(n) && n >= CUOC_MIN && n <= CUOC_MAX;
let stake = 10;
try { const m = +localStorage.getItem('omegavi_muc'); if (hopCuoc(m)) stake = m; } catch {}
let tuMuc = STAKES.includes(stake) ? 0 : stake; // so tu nhap gan nhat, hien tren chip thu nam
const nhoMuc = n => { if (!hopCuoc(n)) return; stake = n; if (!STAKES.includes(n)) tuMuc = n; try { localStorage.setItem('omegavi_muc', n); } catch {} };
const gonMuc = n => n < 1e4 ? fmt(n) : n < 1e6 ? `${fmt(Math.floor(n / 100) / 10)}k` : `${fmt(Math.floor(n / 1e5) / 10)}tr`;
const chipsRow = () => `<div class="chips">${STAKES.map(s => `<button data-stake="${s}" aria-pressed="${s === stake}">${s}</button>`).join('')}<button data-stake="${tuMuc}" data-tu aria-pressed="${!STAKES.includes(stake)}" aria-label="Tự đặt số chip">${tuMuc ? gonMuc(tuMuc) : 'Khác'}</button></div>`;
// Chuoi nguoi nhap -> so chip; chi nhan chu so (cho phep cham hay cach ngan nghin). Sai thi NaN
const docMuc = s => /^(\d+|\d{1,3}([. ]\d{3})+)$/.test(String(s).trim()) ? Number(String(s).replace(/[. ]/g, '')) : NaN;
// Hop nhap so chip (dung chung voi Casino Live). co: so chip dang dung duoc; xong(n) chi nhan so hop le
function hoiCuoc(dau, co, xong, toiThieu = CUOC_MIN, toiDa = CUOC_MAX) { // toiThieu, toiDa: khoang cuoc cua ban (Live), khong ra ngoai CUOC_MIN..CUOC_MAX. Rieng ban DEV: ban Live nhan tren CUOC_MAX thi theo muc cua ban
  const lo = Math.max(CUOC_MIN, toiThieu), d = document.createElement('dialog'), tran = laDev() ? toiDa : Math.min(CUOC_MAX, toiDa), max = Math.min(co, tran);
  if (!d.showModal) return;
  d.className = 'cuoc-hop';
  d.innerHTML = `<form novalidate><h3>Tự đặt số chip</h3><p>Từ ${fmt(lo)} đến ${fmt(tran)}, đang có <b>${fmt(co)}</b></p><input type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="${tran > CUOC_MAX ? 13 : 10}" aria-label="Số chip muốn đặt" value="${(hopCuoc(dau) || (Number.isSafeInteger(dau) && dau <= tran)) && dau >= lo ? dau : lo}">
    <div class="cuoc-nhanh"><button type="button" data-nhanh="nua">½</button><button type="button" data-nhanh="doi">x2</button><button type="button" data-nhanh="het">Tất tay</button></div><p class="cuoc-loi" role="alert"></p>
    <div class="cuoc-nut"><button type="button" data-nhanh="thoi">Đóng</button><button class="cuoc-ok">Đặt mức này</button></div></form>`;
  $('dlg').append(d);
  const o = d.querySelector('input'), loi = d.querySelector('.cuoc-loi'), dong = () => { d.close(); d.remove(); };
  d.addEventListener('close', () => d.remove());
  d.querySelectorAll('[data-nhanh]').forEach(b => b.onclick = () => {
    const k = b.dataset.nhanh, v = docMuc(o.value) || lo;
    if (k === 'thoi') return dong();
    o.value = Math.max(lo, Math.min(max, k === 'nua' ? Math.floor(v / 2) : k === 'doi' ? v * 2 : max)); loi.textContent = '';
  });
  d.querySelector('form').onsubmit = e => {
    e.preventDefault();
    const n = docMuc(o.value);
    if (!Number.isSafeInteger(n) || n > max || n < lo) { loi.textContent = co < lo ? 'Không đủ chip.' : `Nhập số nguyên từ ${fmt(lo)} đến ${fmt(max)}`; return; }
    dong(); xong(n);
  };
  d.showModal(); o.select?.();
}
const balance = (chip = w.chip) => `<p>Chip: <b>${fmt(chip)}</b></p>`;
const need = 'Không đủ chip. <button class="go alt" data-open="shop">Đổi chip</button>';
// Chong bam dup: vua dat hay vua chot mot van xong ma nguoi bam nut dat lan nua trong CHO_DUP ms thi khong tinh (Giam chuyen dong khong co hoat canh khoa nut).
// Chi xet cu bam that vao cac nut dat duoi day; loat tu dong, tu quay goi thang ham nen khong bi cham. Chip, cua dat, nut Thu / Dung, ban ca khong nam trong danh sach.
const CHO_DUP = 350, NUT_DAT = ['tai', 'xiu', 'txt', 'txx', 'shake', 'deal', 'start', 'sail', 'act', 'loDo', 'dtGo', 'vqQuay', 'pdChia', 'ltGo', 'ctMua', 'bnGo', 'sbshake', 'knspin', 'dvFly', 'kbGo', 'pm-deal', 'tl-deal'];
let datLuc = -1e9;
const vuaDat = () => { datLuc = performance.now(); };
const nutDat = e => { const b = e.isTrusted && e.target?.closest?.('#body button, #body .txben'); return b && NUT_DAT.includes(b.id); };
const chanBam = e => { e.preventDefault(); e.stopImmediatePropagation(); };
// Cham doi de bo qua hoat canh: cham dau mo khoa #body, cham sau roi vao nut nam san o cho do (Chia thanh Doi, Rut; dat van moi) thi khong tinh.
// Chi tinh khi chinh cu cham do mo khoa: hoat canh tu het thi cu bam ke tiep duoc nhan ngay
// Dang nan bat (#body.nan) thi #body khong inert de keo duoc bat, nhung cham ra ngoai bat cung la cham de bo qua
const dangNan = () => /(^| )nan( |$)/.test($('body')?.className) && !!$('body').querySelector('.table [role=button]'); // phai con bat dang nan: ban ve lai ma lop nan con sot thi khong duoc nuot cu bam
const banKhoa = () => !!$('body')?.inert || dangNan();
let dangKhoa = false, moLuc = -1e9, moTay = false, nhanLuc = null; // nhanLuc: luc nhan xuong cua cu cham nay; dangKhoa: ban con khoa luc su kien nay bat dau; moLuc: luc cham mo khoa gan nhat; moTay: mo khoa tu luc nhan xuong, chua nha tay
for (const loai of ['pointerdown', 'click']) { // co hoat canh bo qua luc nhan xuong (ben duoi), co cai luc click (mini.js)
  document.addEventListener(loai, e => { dangKhoa = e.isTrusted && banKhoa(); }, true);
  document.addEventListener(loai, e => { if (dangKhoa && !banKhoa()) { moLuc = e.timeStamp; moTay = loai === 'pointerdown'; } dangKhoa = false; });
}
document.addEventListener('pointerup', e => { if (moTay) { moTay = false; moLuc = e.timeStamp; } }, true);
document.addEventListener('pointerdown', e => { nhanLuc = e.timeStamp; moTay = false; }, true);
document.addEventListener('pointercancel', () => { nhanLuc = null; moTay = false; }, true); // vuot de cuon: khong co pointerup
document.addEventListener('click', e => { // tinh tu luc nhan xuong: giu tay lau hay may cham khong lam cham doi lot qua. detail 0: bam bang phim
  const luc = e.detail === 0 ? e.timeStamp : nhanLuc ?? e.timeStamp; nhanLuc = null;
  if (e.isTrusted && luc - moLuc < CHO_DUP && e.target?.closest?.('#body')) chanBam(e);
}, true);
let bamLuc = -1e9; // cu bam gan nhat duoc nhan
document.addEventListener('devVan', () => { datLuc = Math.max(datLuc, bamLuc); }); // may chu vua nhan lenh (g/choi.js): tinh tu luc bam, khong phai luc may chu tra loi, khong thi mang cham la nuot cu bam binh thuong
document.addEventListener('click', e => { if (!nutDat(e)) return; if (e.timeStamp - datLuc < CHO_DUP) return chanBam(e); bamLuc = e.timeStamp; }, true); // timeStamp: luc ngon tay bam, khong phai luc ham duoc chay
document.addEventListener('keydown', e => { if (e.repeat && e.key === 'Enter' && (nutDat(e) || nutBuoc(e, NUT_GIU))) chanBam(e); }, true); // giu Enter chi tinh mot lan
// Nut di mot buoc trong van. Giam chuyen dong khong co hoat canh khoa ban nen cu sau cua cham doi roi vao nut vua ve lai o cung cho: rut hai la, doan hai lan, hay doi muc dat ngay sau khi Dan
const NUT_BUOC = ['hit', 'stand', 'hi', 'lo', 'next', 'take', 'open2'], NUT_GIU = [...NUT_BUOC, 'mbChot', 'pdDoi', 'lgUp', 'lgTheo', 'lgTo'];
const nutBuoc = (e, ds) => { const b = e.isTrusted && e.target?.closest?.('#body button'); return !!b && ds.includes(b.id); };
let buocLuc = -1e9, moVanLuc = -1e9; // cu bam gan nhat duoc nhan vao nut buoc, vao nut dat
document.addEventListener('click', e => {
  if (!still() || !e.isTrusted) return;
  const buoc = nutBuoc(e, NUT_BUOC), muc = !!e.target?.closest?.('#body button')?.dataset?.stake;
  if (buoc && e.timeStamp - Math.max(buocLuc, moVanLuc) < CHO_DUP || muc && e.timeStamp - buocLuc < CHO_DUP) return chanBam(e);
  if (buoc) buocLuc = e.timeStamp; else if (nutDat(e)) moVanLuc = e.timeStamp;
}, true);
function pay(n) { if (!Number.isSafeInteger(stake) || stake <= 0 || !Number.isSafeInteger(n) || n <= 0 || w.chip < n) return false; w.chip -= n; vuaDat(); save(); return true; }
// bet: tong da dat, back: tong tra lai
const chime = win => win ? beep(520, 660, 880) : beep(300, 220);
function settle(id, bet, back) {
  vuaDat();
  w.chip += back; if (bet >= 10) w.played++;
  if (bet >= 10) skTien(w.prog, activePromos(), id);
  w.log = [[id, back - bet], ...w.log].slice(0, 20);
  save();
}
// Chip le chi co khi quan tri doi ti le (g/tile.js): lam tron len voi co hoi dung bang phan le, nen ti le tra khong lech
const tron = x => { const n = Math.round(x); return Math.abs(x - n) < 1e-6 ? n : Math.floor(x) + (crypto.getRandomValues(new Uint32Array(1))[0] / 2 ** 32 < x - Math.floor(x)); };
// Chot cho tro nhieu buoc: ham cua nut giu van g luc ve. Goi lai (goi thang, su kien toi tre) thi khong duoc dong vao chip lan nua.
// Chi ngan bam nham va goi thang, khong ngan nguoi sua ma hay sua w trong trinh duyet.
const vanHet = (id, g) => g.done || (w.live[id] !== g && (PLAY[id](), true)); // van da chot, hoac man dang ve van cu: ve lai theo van that
const vanDang = id => !!w.live[id] && !w.live[id].done && (PLAY[id](), true); // con van do thi khong mo van moi de len (mat tien dat cu)
const outcome = net => net > 0 ? `Thắng ${fmt(net)} chip` : net < 0 ? `Thua ${fmt(-net)} chip` : 'Huề vốn';
// Tro tra theo phan cua muc dat (muc le ra so le): lam tron tong mot lan bang tron(), chia lai cho tung buoc de cong khop
function tronBuoc(buoc) {
  const tong = tron(buoc.reduce((s, x) => s + x.win, 0));
  let a = 0, da = 0;
  buoc.forEach((s, i) => { a += s.win; const moi = i === buoc.length - 1 ? tong : Math.min(tong, Math.ceil(a - 1e-6)); s.win = moi - da; da = moi; });
  return tong;
}
const onStake = redraw => document.querySelectorAll('[data-stake]').forEach(b => b.onclick = () => {
  if (b.dataset.tu === undefined) { nhoMuc(+b.dataset.stake); return redraw(); }
  hoiCuoc(stake, w.chip, n => {
    nhoMuc(n);
    if (!STAKES.includes(n)) { b.dataset.stake = n; b.textContent = gonMuc(n); }
    b.setAttribute?.('aria-pressed', !STAKES.includes(n));
    redraw();
  });
});

// ===== Hoat canh ban choi (CSS: g/dien.css) =====
// Van da chot chip va ve san ket qua; phan nay chi dien lai. Dong ban, bo qua hay Giam chuyen dong deu khong doi ket qua.
const dien = { hen: [], hinh: [], xx: null, ket: null };
const TRO_DIEN = /g-(taixiu|baucua|hainhip|xidach|caothap|sicbo|baicao|lieng|maubinh|vongquay|pokerdoi)\b/;
const trongBody = s => [...document.querySelectorAll('#body ' + s)];
const sau = (ms, fn) => dien.hen.push(setTimeout(fn, ms));
const ve = (el, khung, o) => { const a = el.animate(khung, { fill: 'backwards', ...o }); dien.hinh.push(a); return a; };
const tieng = (...a) => window.sfx?.(...a);
const tam = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

// Chip bay theo vong cung tu cho nay sang cho kia (chi hinh)
const HINH_CHIP = { 10: 'chipdo', 50: 'chipxanh', 100: 'chipluc', 500: 'chiptim' };
const chipAnh = (muc = stake) => `assets/generated/trong/lop/${HINH_CHIP[muc] || 'chipdo'}.webp`;
function chipBay(tu, den, n = 3, tre = 0) {
  if (still() || !tu || !den) return;
  const [x, y] = tam(tu), [u, v] = tam(den);
  for (let i = 0; i < n; i++) {
    const e = document.createElement('img'), lx = rand(-16, 16), ly = rand(-9, 9), cong = rand(40, 95);
    e.className = 'chipbay'; e.src = chipAnh(); e.alt = '';
    $('dlg').append(e);
    e.animate([
      { transform: `translate(${x + lx}px,${y + ly}px) scale(.9)`, opacity: 1 },
      { transform: `translate(${(x + u) / 2 + lx}px,${(y + v) / 2 - cong}px) rotate(200deg) scale(1.25)`, opacity: 1, offset: .5 },
      { transform: `translate(${u + lx / 2}px,${v + ly / 2}px) rotate(360deg) scale(.7)`, opacity: 1, offset: .92 },
      { transform: `translate(${u}px,${v}px) rotate(360deg) scale(.3)`, opacity: 0 },
    ], { duration: 430, delay: tre + i * 55, easing: 'ease-in-out', fill: 'both' }).onfinish = () => e.remove();
  }
}
// Bui vang va rung man dung chung voi mini.js
const buiVang = (e, n, luc, vong = true, cho = 0) => { if (e && typeof hdNo === 'function') hdNo(e, { n, luc, vong, cho, to: 6 }); };
// So chip chay tu a len b; so cuoi luon la so that
function demLen(e, a, b) {
  if (!e || still()) return;
  const t0 = performance.now() + 500, buoc = () => {
    if (!e.isConnected) return;
    const u = Math.min(1, Math.max(0, (performance.now() - t0) / 700));
    e.textContent = fmt(u < 1 ? Math.round(a + (b - a) * u) : w.chip);
    if (u < 1) requestAnimationFrame(buoc);
  };
  buoc();
}
const datChip = den => { chipBay(document.querySelector('#body [data-stake][aria-pressed=true]'), den, 3); };

// ----- Xuc xac: khoi lap phuong CSS, JS tinh duong bay, vong xoay va do sang tung mat moi khung hinh -----
const nhan3 = (a, b) => a.map(r => [0, 1, 2].map(j => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j]));
function xoay3([x, y, z], g) {
  const c = Math.cos(g), s = Math.sin(g), t = 1 - c;
  return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]];
}
const XX_YAW = [-19, 13, -9]; // khop --z trong g/dien.css
const XX_MAT = [[0, 0, 1], [-1, 0, 0], [0, -1, 0], [0, 1, 0], [1, 0, 0], [0, 0, -1]]; // phap tuyen sau mat, theo thu tu i:nth-child
const XX_SANG = [-.33, -.56, .76]; // huong den
const xxNam = i => nhan3(xoay3([1, 0, 0], 21 * Math.PI / 180), xoay3([0, 0, 1], XX_YAW[i % 3] * Math.PI / 180));
function xxVe(v, R, x, y, h, nhoe, phong = 1.15) {
  const s = 1 + h * phong, m = [0, 1, 2].map(j => [0, 1, 2].map(i => (R[i][j] * s).toFixed(4)).join() + ',0').join();
  v.khoi.style.transform = `perspective(620px) translate(${x.toFixed(1)}px,${y.toFixed(1)}px) matrix3d(${m},0,0,0,1)`;
  v.el.style.filter = nhoe > .35 ? `blur(${nhoe.toFixed(1)}px)` : '';
  v.el.style.setProperty('--bx', `${(x + h * 26).toFixed(1)}px`); v.el.style.setProperty('--by', `${(y + h * 58).toFixed(1)}px`); v.el.style.setProperty('--h', h.toFixed(3));
  v.mat.forEach((e, i) => {
    const n = XX_MAT[i], d = [0, 1, 2].reduce((t, k) => t + XX_SANG[k] * (R[k][0] * n[0] + R[k][1] * n[1] + R[k][2] * n[2]), 0);
    e.style.setProperty('--t', (.62 - .66 * Math.max(0, d)).toFixed(2));
  });
}
// kieu: tung (nem len), bat (nam trong bat roi bung ra), long (nay lien tuc trong chup kinh). ms: luc ban choi mo khoa
function xxLan(ms, kieu, boDau) {
  const ban = document.querySelector('#body .table:has(.cube)');
  if (!ban) return;
  const ds = [...ban.querySelectorAll('.cube')].map((el, i) => ({ el, i, khoi: el.firstElementChild, mat: [...el.firstElementChild.children], R: xxNam(i) })).slice(boDau ? 1 : 0);
  const cx = ban.clientWidth / 2, cy = ban.clientHeight / 2, t0 = performance.now(), lay = kieu === 'bat' ? ms * .43 : kieu === 'long' ? 0 : ms * .16;
  for (const v of ds) {
    const a = rand(0, 6.283), z = rand(-.45, .45), k = Math.sqrt(1 - z * z);
    v.truc = [k * Math.cos(a), k * Math.sin(a), z];
    v.cham = ms - 300 + (v.i % 3) * 42; v.vong = rand(15, 20) * (ms / 1650); v.cao = rand(.86, 1.08); v.pha = rand(0, 6);
    v.x = v.el.offsetLeft + v.el.offsetWidth / 2 - cx; v.y = v.el.offsetTop + v.el.offsetHeight / 2 - cy;
  }
  const nay = (t, tu, dai, cao) => { const u = (t - tu) / dai; return u > 0 && u < 1 ? 4 * u * (1 - u) * cao : 0; };
  const mot = (v, t) => {
    const { cham } = v; let h, g, toc = 0;
    if (t < cham) {
      const u = t / cham; g = 1.25 + v.vong * (1 - u) ** 1.25; toc = (1 - u) ** .25;
      if (kieu === 'long') { const n = 5, k = u * n, f = k % 1; h = 4 * f * (1 - f) * (k < n - 1 ? .5 : .62) * v.cao; }
      else if (t < lay) { h = Math.abs(Math.sin(t / 48 + v.pha)) * .13; toc *= .8; }
      else { const f = (t - lay) / (cham - lay); h = 4 * f * (1 - f) * v.cao; }
    } else {
      const e = Math.min(1, (t - cham) / 210), q = 1 - e;
      g = 1.25 * q * q; h = nay(t, cham, 130, .17) + nay(t, cham + 130, 80, .05);
    }
    // Quanh tam dia: xoe rong khi len cao, xoay vong roi ve cho nam
    const u = Math.min(1, t / cham), q = (1 - u) * (kieu === 'long' ? 5 : 2.6), ra = 1 + h * (kieu === 'long' ? .12 : 1.02), gom = kieu === 'bat' && t < lay ? .6 : 1;
    const x = (v.x * Math.cos(q) - v.y * Math.sin(q)) * ra * gom, y = (v.x * Math.sin(q) + v.y * Math.cos(q)) * ra * gom - h * (kieu === 'long' ? 10 : 22);
    xxVe(v, nhan3(xoay3(v.truc, g), v.R), x - v.x, y - v.y, h, toc * 2.1, kieu === 'long' ? .45 : 1.15);
  };
  const ket = () => { ds.forEach(v => xxVe(v, v.R, 0, 0, 0, 0)); ban.classList.add('no'); ban.insertAdjacentHTML('beforeend', '<i class="quet" aria-hidden="true"></i>'); };
  const lan = { ket };
  const vong = () => {
    if (dien.xx !== lan) return;
    const t = performance.now() - t0;
    ds.forEach(v => {
      mot(v, Math.max(0, t));
      if (t >= v.cham && !v.da) { v.da = true; if (!ban.closest('.g-hainhip')) buiVang(v.el, 7, 46, false); } // cham dia: bui vang bat len (Hai Nhip co rieng)
    });
    requestAnimationFrame(vong);
  };
  dien.xx = lan; ds.forEach(v => mot(v, 0)); requestAnimationFrame(vong);
}

// ----- La bai: bay tu hop bai, xoay, roi lat ngua -----
const laLat = (c, cls = '') => `<span class="la ${cls}"><span>${cardSvg(c)}<i aria-hidden="true">${cardSvg(null)}</i></span></span>`;
const hopBai = '<span class="hopbai" aria-hidden="true"><i></i><i></i><i></i></span>';
function chiaBai(el, tre, { bay = true, lat = true, cham = 260 } = {}) {
  const hop = document.querySelector('#body .hopbai');
  if (!el || !hop) return;
  if (bay) {
    const [x, y] = tam(hop), [u, v] = tam(el), dx = x - u, dy = y - v;
    ve(el, [
      { transform: `translate(${dx}px,${dy}px) rotate(24deg) scale(.62)`, opacity: 0 },
      { transform: `translate(${dx * .92}px,${dy * .92}px) rotate(10deg) scale(.7)`, opacity: 1, offset: .1 },
      { transform: `translate(${dx * .3}px,${dy * .3 - 26}px) rotate(-190deg) scale(1.16)`, opacity: 1, offset: .62 },
      { transform: 'rotate(-360deg)', opacity: 1 },
    ], { duration: 340, delay: tre, easing: 'cubic-bezier(.3,.6,.4,1)' });
    sau(tre, () => tieng('card'));
  }
  if (lat) {
    const t = tre + (bay ? 270 : 0);
    ve(el.firstElementChild, [{ transform: 'rotateY(180deg)' }, { transform: 'translateY(-16px) rotateY(90deg) scale(1.2)', offset: .5 }, { transform: 'none' }], { duration: cham, delay: t, easing: 'ease-in-out' });
    sau(t + cham * .4, () => tieng('flip'));
  }
}

// ----- Boc reveal / stopReveal / celebrate: them lan xuc xac, nut bo qua va chip tra ve -----
{
  const cu = reveal, dung = stopReveal, mung = celebrate;
  window.stopReveal = () => {
    dien.hen.forEach(clearTimeout); dien.hen = [];
    dien.hinh.forEach(a => a.finish()); dien.hinh = [];
    dien.xx?.ket(); dien.xx = null; dien.ket = null;
    document.querySelectorAll('.boqua, .chipbay').forEach(e => e.remove());
    const vi = document.querySelector('#body>h2+p b.giu');
    if (vi) { vi.classList.remove('giu'); vi.textContent = fmt(w.chip); }
    dung();
  };
  window.reveal = (ms, kind = '', net, bet) => {
    const hen = dien.hen, hinh = dien.hinh; dien.hen = []; dien.hinh = []; // hen gio dat ngay truoc reveal la cua van nay
    cu(ms, kind, net, bet);
    dien.hen = hen; dien.hinh = hinh;
    if (still() || !TRO_DIEN.test($('dlg').className)) return;
    const vi = document.querySelector('#body>h2+p b');
    if (vi) { vi.textContent = fmt(w.chip - (net === undefined ? 0 : net + bet)); vi.classList.add('giu'); }
    if (/^bai/.test(kind)) clearInterval(rvTick); // tung la bai da co tieng rieng
    if (/roll/.test(kind)) xxLan(ms, /bat/.test(kind) ? 'bat' : /long/.test(kind) ? 'long' : 'tung', /two/.test(kind));
    if (ms < 700) return;
    const b = document.createElement('button'), luc = performance.now();
    b.className = 'boqua'; b.textContent = 'Bỏ qua hoạt cảnh';
    const ket = () => {
      if (dien.ket !== ket) return;
      if (typeof hdXong !== 'undefined' && hdXong) { const f = hdXong; hdXong = null; return f(); } // Hai Nhip tu don phan cua no (mini.js)
      stopReveal(); celebrate(net, bet);
    };
    dien.ket = ket; dien.luc = luc; b.onclick = ket;
    $('dlg').append(b);
  };
  window.celebrate = (net, bet) => {
    mung(net, bet);
    if (still() || !TRO_DIEN.test($('dlg').className)) return;
    if (net > 0) {
      const ban = document.querySelector('#body .table'), lon = net >= bet * 3;
      ban?.classList.add('thang');
      buiVang(document.querySelector('#body .txben.sang span, #body .hang.an, #body .la.moi') || ban, lon ? 46 : 24, lon ? 210 : 130);
      if (lon) { buiVang(ban, 40, 280, true, 180); if (typeof hdRung === 'function') hdRung($('body'), 7, 420, 60); }
      const vi = document.querySelector('#body>h2+p b'), coc = trongBody('[data-coc]').slice(0, 6);
      coc.forEach((e, i) => chipBay(e, vi, coc.length > 2 ? 3 : 6, 250 + i * 70));
      demLen(vi, w.chip - net - bet, w.chip);
      if (coc.length) vi?.animate([{ transform: 'none' }, { transform: 'scale(1.5)' }, { transform: 'none' }], { duration: 420, delay: 780 });
    }
  };
  // Cham bat ky dau trong luc dien cung la bo qua (tranh cham doi ngay sau nut dat)
  $('dlg').addEventListener('pointerdown', e => { if (dien.ket && !e.target.closest?.('#close,#body.nan .batup') && performance.now() - dien.luc > 280) dien.ket(); });
}

// kq: van vua xong { tai, bet, thang } de ben thang sang len
PLAY.taixiu = (dice = [1, 2, 3], msg = 'Chọn Tài hoặc Xỉu', kq = null) => {
  const sum = dice[0] + dice[1] + dice[2], ba = dice[0] === dice[1] && dice[1] === dice[2];
  const ben = tai => `<b class="txben ${tai ? 'tai' : 'xiu'} ${kq && !ba && sum >= 11 === tai ? 'sang' : ''}" id="${tai ? 'txt' : 'txx'}"><span>${tai ? 'Tài' : 'Xỉu'}</span>${kq && kq.tai === tai ? `<small ${kq.thang ? 'data-coc' : ''}>${fmt(kq.bet)}</small>` : ''}</b>`;
  $('body').innerHTML = `<h2>Tài Xỉu</h2>${balance()}<div class="table xx">${ben(true)}${dice.map(n => dieCube(n, '#8f0011', '#fff6e0')).join('')}${ben(false)}${kq ? `<em class="tong">${sum}</em>` : ''}</div><p class="msg">${msg}</p>${chipsRow()}
    <div class="acts"><button class="go" id="tai">Tài 11-17</button><button class="go alt" id="xiu">Xỉu 4-10</button></div><p class="rule">Thắng ăn 1:1. Ba viên giống nhau thì cả hai cửa đều thua.</p>`;
  onStake(() => PLAY.taixiu(dice, msg));
  const roll = tai => {
    if (!pay(stake)) return PLAY.taixiu(dice, need);
    const d = [1, 2, 3].map(() => rnd(6) + 1), sum = d[0] + d[1] + d[2];
    const triple = d[0] === d[1] && d[1] === d[2], win = !triple && (sum >= 11) === tai,
      back = win ? tron(stake * (window.tile?.('taixiu') ?? 2)) : 0;
    settle('taixiu', stake, back);
    PLAY.taixiu(d, `${sum} điểm, ${triple ? 'bộ ba' : sum >= 11 ? 'Tài' : 'Xỉu'}. ${outcome(back - stake)}`, { tai, bet: stake, thang: win });
    reveal(1650, 'roll', back - stake, stake);
    datChip($(tai ? 'txt' : 'txx'));
  };
  $('tai').onclick = () => roll(true); $('xiu').onclick = () => roll(false);
};

let bets = {};
const bcHe = n => window.tile?.('baucua')?.[n] ?? n + 1; // ra n con thi nhan lai may lan
// Hoan tra trung binh tren 216 kha nang; khi quan tri doi muc thi g/tile.js tu ghi dong rieng
const bcHoan = () => window.tile?.('baucua') ? '' : ` Hoàn trả trung bình khoảng ${((75 * bcHe(1) + 15 * bcHe(2) + bcHe(3)) / 216 * 100).toFixed(1).replace('.', ',')}%.`;
// cu: chip da dat o van vua xong, hien trong luc lac roi doi thanh so chip tra ve
PLAY.baucua = (res = ['bau', 'cua', 'ca'], msg = 'Chạm vào con vật để đặt', out = [], cu = {}) => {
  const total = Object.values(bets).reduce((a, b) => a + b, 0);
  const so = k => out.filter(x => x === k).length;
  const nho = k => cu[k] ? `<small class="luc">${fmt(cu[k])}</small><small class="tra" ${so(k) ? 'data-coc' : ''}>${so(k) ? '+' + fmt(+(cu[k] * bcHe(so(k))).toFixed(2)) : ''}</small>` : `<small>${bets[k] ? fmt(bets[k]) : ''}</small>`;
  $('body').innerHTML = `<h2>Bầu Cua</h2>${balance()}<div class="table xx">${res.map(bcCube).join('')}<i class="batup" aria-hidden="true"></i></div><p class="msg">${msg}</p>
    <div class="bc">${Object.keys(BC).map(k => `<button data-bc="${k}" class="${bets[k] ? 'on' : ''} ${out.includes(k) ? 'hit' : ''}">${bcIcon(k)}${BC[k][0]}${nho(k)}</button>`).join('')}</div>${chipsRow()}
    <div class="acts"><button class="go" id="shake" ${total ? '' : 'disabled'}>Lắc (${fmt(total)})</button><button class="go alt" id="clear" ${total ? '' : 'disabled'}>Xóa đặt</button></div><p class="rule">Ra 1, 2, 3 con thì ăn 1, 2, 3 lần tiền đặt.${bcHoan()}</p>`;
  onStake(() => PLAY.baucua(res, msg));
  document.querySelectorAll('[data-bc]').forEach(b => b.onclick = () => {
    if (total + stake > w.chip) return PLAY.baucua(res, need);
    const k = b.dataset.bc;
    bets[k] = (bets[k] || 0) + stake; PLAY.baucua(res, 'Đặt thêm hoặc bấm Lắc');
    datChip(document.querySelector(`[data-bc=${k}] small`));
  });
  $('clear').onclick = () => { bets = {}; PLAY.baucua(res); };
  $('shake').onclick = () => {
    const total = Object.values(bets).reduce((a, b) => a + b, 0); // cong lai luc bam: ham cu khong duoc tru theo so cu
    if (!total) return;
    if (!pay(total)) return PLAY.baucua(res, need);
    const keys = Object.keys(BC), r = [1, 2, 3].map(() => keys[rnd(6)]), dat = bets;
    const back = Object.entries(bets).reduce((s, [k, v]) => { const n = r.filter(x => x === k).length; return s + (n ? tron(v * bcHe(n)) : 0); }, 0);
    bets = {}; settle('baucua', total, back);
    bcDien(r, dat, total, back);
  };
};
// Dien lai mot van da chot: dung chung voi van do may chu rut (g/choi.js)
function bcDien(r, dat, total, back) {
  PLAY.baucua(r, `${r.map(k => BC[k][0]).join(', ')}. ${outcome(back - total)}`, r, dat);
  $('dlg').scrollTop = 0;
  reveal(1850, 'roll bat', back - total, total);
}

// La bai: [bac 2..14, chat 0..3]
const face = r => ({ 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[r] || r);
// La bai dung hinh 3D (g/phu.js bat PHU3D); khong co thi ve tay
const la3d = c => {
  const goc = c && `<text x="4" y="${c[0] === 10 ? 17 : 18}" font-size="${c[0] === 10 ? 15 : 18}" font-weight="800" ${c[0] === 10 ? 'textLength="15" lengthAdjust="spacingAndGlyphs"' : ''} fill="${c[1] > 1 ? '#a80f22' : '#17120f'}">${face(c[0])}</text>`;
  return `<svg class="pc" viewBox="0 0 48 68" role="img" aria-label="${c ? face(c[0]) + '♠♣♦♥'[c[1]] : 'Bài úp'}">${c ? `<rect x=".6" y=".6" width="46.8" height="66.8" rx="4.6" fill="#f7f0df" stroke="#6e5526"/><rect x="2.4" y="2.4" width="43.2" height="63.2" rx="3.2" fill="none" stroke="#b89a5a" stroke-opacity=".55" stroke-width=".6"/>${goc}<g transform="rotate(180 24 34)">${goc}</g><image href="assets/generated/trong/lop/chat${'scdh'[c[1]]}.webp" x="9" y="19" width="30" height="30"/>` : '<image href="assets/generated/trong/lop/lalung.webp" x="-10" y="0" width="68" height="68"/>'}</svg>`;
};
const cardSvg = c => window.PHU3D ? la3d(c) : `<svg class="pc" viewBox="0 0 48 68" role="img" aria-label="${c ? face(c[0]) + '♠♣♦♥'[c[1]] : 'Bài úp'}">${c ? pcard(face(c[0]), '♠♣♦♥'[c[1]], 24, 34) : '<rect x="1" y="1" width="46" height="66" rx="7" fill="url(#gRuby)" stroke="#ffc62e" stroke-width="2"/><rect x="6" y="6" width="36" height="56" rx="4" fill="none" stroke="#ffe27a" stroke-dasharray="3 2"/><text x="24" y="43" font-size="26" font-weight="800" text-anchor="middle" fill="url(#gGold)">Ω</text>'}</svg>`;
function deck() {
  const d = [];
  for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]);
  for (let i = 51; i; i--) { const j = rnd(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
const score = h => {
  let t = h.reduce((s, [r]) => s + (r === 14 ? 11 : Math.min(r, 10)), 0), a = h.filter(c => c[0] === 14).length;
  while (t > 21 && a--) t -= 10;
  return t;
};
// Xi Dach luat Viet (tai/do-xidach.js, bang 2: danh toi uu thu 96,298%). choi.js dung chung cac ham nay de tinh o may chu.
// g.luat = 2 ghi luc chia. Van do khong co dau nay la van chia truoc khi doi luat: choi not theo luat cu (score, dung luc nao cung duoc, 21 hai la an 3:2)
const XD_LUAT = 2, XD_DAN = 16, XD_CAI = 17, XD_HE = [1.9, 3, 2.5, 4]; // tong tra gom von: thang thuong, ngu linh, xi dach, xi bang
// A tinh 1, 10 hoac 11, lay cach cao nhat khong qua 21. Hai A cung tinh 10 thi chi hai la A A moi khong quac, ma A A la xi bang nen khong can xet
const xdDiem = h => {
  const t = h.reduce((s, [r]) => s + (r === 14 ? 1 : Math.min(r, 10)), 0);
  return !h.some(c => c[0] === 14) || t > 12 ? t : t === 12 ? 21 : t + 10;
};
// 3 xi bang, 2 xi dach, 1 ngu linh, 0 diem thuong
const xdBac = h => h.length === 2 && h.some(c => c[0] === 14) ? h[0][0] === h[1][0] ? 3 : xdDiem(h) === 21 ? 2 : 0 : h.length === 5 && xdDiem(h) <= 21 ? 1 : 0;
const xdSo = (g, h) => g.luat ? xdDiem(h) : score(h); // diem theo luat cua van
const xdDuDan = g => !g.luat || xdDiem(g.me) >= XD_DAN;
// Van tu ket thuc, khong cho nguoi choi: hai la dau dac biet, du 21, quac, du nam la
const xdHet = g => xdSo(g, g.me) >= 21 || !!g.luat && (g.me.length === 5 || xdBac(g.me) > 1 || xdBac(g.b) > 1);
// Nha cai rut cho xong roi so bai, tra ve tong nhan. lam: ham lam tron chip le (choi.js dua ham lay so cua van)
/*{DEV*/// He so cua nguoi co muc tra rieng (dev/kmtile.js): nhan theo ti le muc/96, lam tron hai so le. Khong co muc thi dung bang chung
const xdHeMuc = (x, muc) => muc === undefined ? XD_HE[x] : Math.round(XD_HE[x] * muc / 96 * 100) / 100;
/*LIVE:}*/function xdKet(g, lam = tron) {
  const me = xdSo(g, g.me);
  if (!g.luat) {
    const nat = h => h.length === 2 && score(h) === 21;
    if (me <= 21 && !nat(g.me)) while (score(g.b) < 17) g.b.push(g.d.pop());
    const b = score(g.b);
    return me > 21 ? 0 : nat(g.me) ? (nat(g.b) ? g.bet : Math.floor(g.bet * 2.5)) : nat(g.b) ? 0 : b > 21 || me > b ? g.bet * 2 : me === b ? g.bet : 0;
  }
  if (me > 21) return 0;
  if (xdBac(g.me) < 2 && xdBac(g.b) < 2) while (g.b.length < 5 && xdDiem(g.b) < XD_CAI) g.b.push(g.d.pop());
  const b = xdDiem(g.b), x = xdBac(g.me), y = xdBac(g.b), hon = b > 21 ? 1 : x - y || (x ? 0 : me - b);
  return hon > 0 ? lam(g.bet * /*{DEV*/xdHeMuc(x, g.tile)/*LIVE:XD_HE[x]}*/) : hon ? 0 : g.bet;
}
// Van dang do luu trong w.live nen dong cua so hay tai lai trang van choi tiep
// La bo moi (bnLa) va lung chung; khi test khong nap g/ thi la SVG cu
const xdLung = '<b class="xd-lung"></b>';
const xdLa = c => typeof bnLa !== 'function' ? laLat(c) : `<span class="la"><span>${c ? bnLa(c) : xdLung}<i aria-hidden="true">${xdLung}</i></span></span>`;
// moi: { me, b } la vi tri la moi dau tien moi ben, lat: lat la up cua nha cai, kq: 1 thang, 0 hue, -1 thua
PLAY.xidach = (msg = '', moi = {}) => {
  canhDon();
  const g = w.live.xidach, on = g && !g.done, { kq } = moi, cu = on && !g.luat, khoa = on && !xdDuDan(g);
  const so = l => xdSo(g, l), bac = l => g.luat ? xdBac(l) : l.length === 2 && score(l) === 21 ? 2 : 0, diem = l => bac(l) === 3 ? '' : `: ${so(l)}`; // xi bang khong tinh diem
  // Nhan tren bai: chi ghi dieu da ro (bai nha cai con up thi khong ghi). Luc dang dien thi g/xidach.css giau
  const nhan = l => so(l) > 21 ? ['Quắc', 'quac'] : bac(l) ? [['Ngũ linh', 'Xì dách', 'Xì bàng'][bac(l) - 1], 'xi'] : !on && g && l === g.me && xdDuDan(g) && bac(g.b) < 2 ? [g.luat ? 'Dằn' : 'Dừng', 'dung'] : null;
  const hang = (l, cls, up) => { const n = l.length && !up && nhan(l); return `<div class="hang ${cls}">${l.map((c, i) => xdLa(up && i ? null : c)).join('')}${n ? `<b class="xd-nhan ${n[1]}">${n[0]}</b>` : ''}</div>`; };
  const cho = (cls, chu, ten) => `<div class="xd-cho ${cls}"><span aria-hidden="true">${chu}</span><p class="diem">${ten}</p></div>`;
  $('body').innerHTML = `<h2>Xì Dách</h2>${balance()}<div class="xdban ${g ? '' : 'trong'}">${hopBai}${cho('xd-nc', 'C', `Nhà cái${!g || on ? '' : diem(g.b)}`)}${hang(g ? g.b : [], `cai ${kq < 0 ? 'an' : kq > 0 ? 'kem' : ''}`, on)}
    <div class="xd-giua">${g && (on || kq !== undefined) ? `<span class="coc" ${kq > 0 ? 'data-coc' : ''}><img src="${chipAnh(g.bet)}" alt=""><b>${fmt(g.bet)}</b></span>` : ''}</div>${hang(g ? g.me : [], `ban ${kq > 0 ? 'an' : kq < 0 ? 'kem' : ''}`)}${cho('xd-toi', 'B', g ? `Bạn${diem(g.me)}` : 'Bạn')}</div>
    <p class="msg">${msg || (khoa ? 'Đủ 16 điểm mới được dằn' : on ? `Đang đặt ${fmt(g.bet)}` : 'Chọn mức rồi chia bài')}</p>${on ? `<div class="acts"><button class="go" id="hit">Rút thêm</button><button class="go alt" id="stand" ${khoa ? 'disabled title="Đủ 16 điểm mới được dằn"' : ''}>${cu ? 'Dừng' : 'Dằn'}</button></div>` : chipsSanh('xidach') + '<button class="go" id="deal">Chia bài</button>'}
    ${cu ? '<p class="rule">Gần 21 hơn thì thắng, quá 21 là thua. Nhà cái rút tới 17. Hai lá đầu được 21 ăn 3:2.</p>' : `<ul class="xd-an">${[['Xì bàng', 3], ['Xì dách', 2], ['Ngũ linh', 1], ['Thắng thường', 0]].map(([t, i]) => `<li><span>${t}</span> <b>x${String(/*{DEV*/xdHeMuc(i, g && !g.done ? g.tile : typeof TILE === 'object' ? TILE.nay.xidach : undefined)/*LIVE:XD_HE[i]}*/).replace('.', ',')}</b></li>`).join('')}</ul>
    <p class="rule">Hệ số là số chip nhận lại, gồm cả tiền đặt. Cùng bậc hoặc bằng điểm thì hoàn chip.</p>
    <p class="rule">Xì bàng là hai lá A, xì dách là A với 10, J, Q hoặc K, ngũ linh là 5 lá không quá 21. Xếp từ lớn xuống: xì bàng, xì dách, ngũ linh, rồi tới điểm.</p>
    <p class="rule">Hai lá đầu, bạn hoặc nhà cái có xì dách hay xì bàng thì ván xong ngay, không được rút thêm.</p>
    <p class="rule">Gần 21 hơn thì thắng, quá 21 là thua. A tính 1, 10 hoặc 11. Đủ 16 điểm mới được dằn, nhà cái dằn từ 17.</p>`}`;
  onStake(() => PLAY.xidach(msg));
  const finish = tu => {
    const x = g2();
    if (!x || x.done) return;
    const back = xdKet(x);
    x.done = true; x.back = back; settle('xidach', x.bet, back); xiXong(tu, back, x.bet);
  };
  const g2 = () => w.live.xidach;
  if (on) {
    $('hit').onclick = () => { if (vanHet('xidach', g)) return; const n = g.me.length; g.me.push(g.d.pop()); save(); if (xdHet(g)) return finish(n); PLAY.xidach(); xiBai({ me: n }); };
    $('stand').onclick = () => { if (!vanHet('xidach', g) && xdDuDan(g)) finish(g.me.length); };
  } else $('deal').onclick = () => {
    if (vanDang('xidach')) return;
    if (!pay(stake)) return PLAY.xidach(need);
    const d = deck();
    w.live.xidach = { bet: stake, d, me: [d.pop(), d.pop()], b: [d.pop(), d.pop()], luat: XD_LUAT }; save();
    if (xdHet(g2())) return finish(0);
    const nut = document.querySelector('#body [data-stake][aria-pressed=true]').getBoundingClientRect();
    xiChia(nut);
  };
};
// Canh thang: canh nguyet que om lay bai cua ban; lai tu 1,5 lan (xi dach, ngu linh) them tia sang va sao; lai tu 3 lan (xi bang) them mu mien, hai la xoe ra
const xdQue = d => canhTron(8, i => { const a = 1.25 - i * .27, x = 120 + d * 96 * Math.cos(a), y = 74 + 62 * Math.sin(a), g = d * (90 - a * 57.3); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${g.toFixed(0)})"><path class="xd-que" style="--i:${i}" d="M0 0Q${d * 9} -7 ${d * 3} -20Q${d * -7} -9 0 0Z" fill="url(#canhV)" stroke="#5a340a" stroke-width=".6"/></g>`; });
function xdCanh(bac) {
  const n = trongBody('.ban .la').length;
  canhVao('#body .hang.ban', `<svg class="canh xd-canh b${bac}" style="--n:${n}" viewBox="0 0 240 160" aria-hidden="true">${CANH_MAU}${bac > 1 ? canhTia(120, 80, bac === 3 ? 170 : 130, 18) : ''}<ellipse class="canh-hien" cx="120" cy="80" rx="118" ry="78" fill="url(#canhQ)"/>${xdQue(-1)}${xdQue(1)}</svg>
    ${bac > 1 ? `<svg class="canh xd-canh truoc b${bac}" style="--n:${n}" viewBox="0 0 240 160" aria-hidden="true">${bac === 3 ? `<g class="xd-mien"><path d="M88 16L82-18L102-2L120-28L138-2L158-18L152 16Q120 6 88 16Z" fill="url(#canhV)" stroke="#5a340a" stroke-width="1.5"/><path d="M88 16Q120 6 152 16L151 23Q120 13 89 23Z" fill="#a3142c" stroke="#ffe3a0"/><g fill="#fff6d8" stroke="#b8701a"><circle cx="82" cy="-20" r="4"/><circle cx="120" cy="-30" r="5"/><circle cx="158" cy="-20" r="4"/></g><path d="M120-8l5 7-5 8-5-8Z" fill="#ff4d6a" stroke="#fff"/></g>` : ''}${[[22, 34], [218, 30], [48, 6], [192, 4], [8, 82], [232, 84]].slice(0, bac * 2).map(([x, y], i) => canhSao(x, y, 11 - i % 3 * 2, i + 2)).join('')}</svg>` : ''}`);
}
// Cac ham dien cua Xi Dach: dung chung voi van do may chu giu (g/choi.js)
// Dien: chia xen ke hai ben, lat la up, roi nha cai rut tung la
function xiBai({ me, b, lat }, net, bet) {
  if (still()) return reveal(0, 'bai', net, bet);
  stopReveal();
  const M = trongBody('.ban .la'), B = trongBody('.cai .la'); let t = 0;
  if (me === 0) for (const e of [M[0], B[0], M[1], B[1]]) { chiaBai(e, t, { lat: e !== B[1] }); t += 150; }
  else for (; me < M.length; me++) { chiaBai(M[me], t); t += 190; }
  if (lat) {
    t += me === 0 || t ? 330 : 0; chiaBai(B[1], t, { bay: false }); t += 330;
    for (let i = 2; i < B.length; i++) { chiaBai(B[i], t, { cham: 300 }); t += 420; }
  }
  reveal(t + 400, 'bai', net, bet);
}
function xiXong(tu, back, bet) {
  canhDat('xidach', back - bet, bet, xdCanh, [1.5, 3]); // mini.js
  PLAY.xidach(outcome(back - bet), { kq: Math.sign(back - bet) });
  xiBai({ me: tu, b: 2, lat: true }, back - bet, bet);
}
function xiChia(nut) {
  PLAY.xidach(); xiBai({ me: 0 }); chipBay({ getBoundingClientRect: () => nut }, document.querySelector('#body .coc'));
}

const draw = () => [rnd(13) + 2, rnd(4)];
let ctCu = null, ctLich = []; // la truoc va lich su doan (nhieu luot, khong luu), chi de ve
let ctDoan = null, ctMoBang = false; // nut vua bam (can khi hai la bang nhau), bang he so dang mo
// Ca van tren may (g/choi.js thay onclick) lan van may chu deu di qua day
document.addEventListener('click', e => { const id = e.target?.closest?.('#hi,#lo')?.id; if (id) ctDoan = id === 'hi'; }, true);
// Bo bai moi (bnLa, g/ban.js) va lung bai chung; khi test khong nap g/ thi dung la SVG cu
const ctLung = '<b class="ct-lung"></b>';
const ctMat = c => !c ? ctLung : typeof bnLa === 'function' ? bnLa(c) : cardSvg(c);
const ctLa = (c, cls) => `<span class="la ${cls}"><span>${ctMat(c)}<i aria-hidden="true">${ctLung}</i></span></span>`;
// He so mot buoc khi con n bac thang = 0.96 / xac suat trung
const ctMul = n => n ? Math.max(1.01, (window.tile?.('caothap') ?? .96) * 13 / n) : 0;
// Dien mot buoc da chot (van o w.live.caothap): dung chung voi van do may chu giu (g/choi.js)
function ctDien(kq, back) {
  const g = w.live.caothap;
  if (kq === 'mo') ctLich.push({ c: g.c });
  else if (kq !== 'lay') {
    // Hai la khac bac thi suy ra duoc da doan gi tu ket qua; bang nhau moi can nut vua bam
    const hi = ctCu && g.c[0] !== ctCu[0] ? (kq === 'dung') === (g.c[0] > ctCu[0]) : ctDoan;
    ctLich.push({ c: g.c, hi, ok: kq === 'dung', m: kq === 'dung' ? ctMul(hi ? 14 - ctCu[0] : ctCu[0] - 2) : 0 });
  }
  ctLich = ctLich.slice(-16);
  const lat = (net, bet) => { if (!still()) { stopReveal(); chiaBai(document.querySelector('#body .la.moi'), 0, { cham: 420 }); } reveal(760, 'bai', net, bet); };
  if (kq === 'dung') { PLAY.caothap(`Đúng! Đang giữ ${fmt(Math.floor(g.pot))} chip`, 'dung'); lat(); if (!still()) sau(700, () => { tieng('hit', g.n); if (typeof hdNo === 'function') hdNo(document.querySelector('#body .la.moi'), { n: 12 }); }); }
  else if (kq === 'sai') { PLAY.caothap(outcome(-g.bet), 'sai'); lat(-g.bet, g.bet); }
  else if (kq === 'lay') { PLAY.caothap(outcome(back - g.bet), 'lay'); celebrate(back - g.bet, g.bet); }
  else { PLAY.caothap('', 'mo'); lat(); }
}
// Mot o lich su: la da ra, doan gi, dung/sai, he so (sai thi mat: x0)
const ctO = x => `<li class="${x.ok === undefined ? 'ct-mo' : x.ok ? 'dung' : 'sai'}"><b class="${x.c[1] > 1 ? 'do' : ''}">${face(x.c[0])}${'♠♣♦♥'[x.c[1]]}</b><small>${x.ok === undefined ? 'Lá đầu' : `${x.hi === true ? '▲' : x.hi === false ? '▼' : ''}${x.ok ? '✓' : '✕'} x${x.ok ? x.m.toFixed(2) : 0}`}</small></li>`;
// Bang he so: cung ham ctMul voi luc tra, theo muc dang ap dung
const ctBang = () => `<details class="ct-bang"${ctMoBang ? ' open' : ''}><summary>Bảng hệ số</summary>
  <p>Hệ số mỗi bước = ${String(window.tile?.('caothap') ?? .96).replace('.', ',')} × 13 ÷ số bậc trúng, ít nhất x1.01. Các bước nhân dồn; số chip lấy về làm tròn xuống.</p>
  <table><thead><tr><th>Đoán cao từ lá</th><th>Đoán thấp từ lá</th><th>Bậc trúng</th><th>Hệ số</th></tr></thead><tbody>${Array.from({ length: 12 }, (_, i) => 12 - i).map(n => `<tr><td>${face(14 - n)}</td><td>${face(n + 2)}</td><td>${n}/13</td><td>x${ctMul(n).toFixed(2)}</td></tr>`).join('')}</tbody></table></details>`;
// kq: mo (la dau), dung, sai, lay (dung lai lay chip)
PLAY.caothap = (msg = '', kq = '') => {
  const g = w.live.caothap, on = g && !g.done;
  // He so moi buoc = 0.96 / xac suat trung
  const mul = n => n ? Math.max(1.01, (window.tile?.('caothap') ?? .96) * 13 / n) : 0, up = on ? 14 - g.c[0] : 0, down = on ? g.c[0] - 2 : 0;
  // Hai nut lon hai ben la bai; chua vao luot thi chi la tam khoa
  const nut = (id, ten, ben, n) => on ? `<button class="ct-nut ct-${id}" id="${id}" ${n ? '' : 'disabled'}><b>${ten} hơn</b>${n ? `<em>x${mul(n).toFixed(2)}</em><small>trúng ${n}/13 bậc</small>` : `<small>Không có lá ${ben} hơn</small>`}</button>` : `<span class="ct-nut ct-${id} cho"><b>${ten} hơn</b></span>`;
  if (g && `${ctLich.at(-1)?.c}` !== `${g.c}`) ctLich = [{ c: g.c }]; // mo lai tro: chi biet la dang nam
  $('body').innerHTML = `<h2>Cao Thấp</h2>${balance()}<ol class="ct-lich" aria-label="Lịch sử đoán">${ctLich.map(ctO).join('')}</ol>
    <div class="ct-khu">${nut('lo', 'Thấp', 'thấp', down)}<div class="ctsan ct ${kq}">${g && ctCu ? ctLa(ctCu, 'cu') : ''}${ctLa(g ? g.c : null, 'moi')}${hopBai}${kq === 'dung' ? '<b class="ct-dau">✓ Đúng</b>' : kq === 'sai' ? '<b class="ct-dau">✕ Chưa đúng</b>' : ''}${on || kq === 'lay' ? `<span class="coc chong" data-coc>${`<img src="${chipAnh(g.bet)}" alt="">`.repeat(Math.min(9, g.n + 1))}<b>${fmt(Math.floor(g.pot))}</b></span>` : ''}</div>${nut('hi', 'Cao', 'cao', up)}</div>
    <p class="msg">${msg || (on ? `Đang giữ ${fmt(Math.floor(g.pot))} chip` : 'Chọn mức rồi lật lá đầu')}</p>
    ${on ? `<button class="ct-dung" id="take" ${g.n ? '' : 'disabled'}>Dừng, lấy <u>${fmt(Math.floor(g.pot))}</u></button>` : chipsSanh('caothap') + '<button class="ct-batdau" id="start">Lật bài</button>'}
    <p class="rule">Đoán lá sau cao hay thấp hơn. Bằng nhau tính là thua. A lớn nhất, 2 nhỏ nhất.</p>${ctBang()}`;
  const bang = document.querySelector('#body .ct-bang');
  if (bang) bang.ontoggle = () => { ctMoBang = bang.open; };
  onStake(() => PLAY.caothap(msg));
  if (on) {
    const guess = hi => {
      if (vanHet('caothap', g)) return;
      ctDoan = hi;
      const m = mul(hi ? 14 - g.c[0] : g.c[0] - 2); // tinh theo la dang nam tren ban, khong theo la luc ve nut
      if (!m) return;
      const c = draw(), ok = hi ? c[0] > g.c[0] : c[0] < g.c[0];
      ctCu = g.c; g.c = c;
      if (ok) { g.pot *= m; g.n++; save(); ctDien('dung'); }
      else { g.done = true; settle('caothap', g.bet, 0); ctDien('sai'); }
    };
    $('hi').onclick = () => guess(true); $('lo').onclick = () => guess(false);
    $('take').onclick = () => { if (vanHet('caothap', g) || !g.n) return; const back = Math.floor(g.pot); g.done = true; settle('caothap', g.bet, back); ctDien('lay', back); };
  } else $('start').onclick = () => {
    if (vanDang('caothap')) return;
    if (!pay(stake)) return PLAY.caothap(need);
    w.live.caothap = { bet: stake, pot: stake, n: 0, c: draw(), ...window.tileMoi?.('caothap') }; ctCu = null; save(); ctDien('mo');
  };
};

// ===== Ban phim =====
// Esc luc dang mo bang con (Tu quay, Tu ban, Cam nang): chi dong bang do, khong dong ca tro (ban ca se keo luoi)
$('dlg').addEventListener('cancel', e => {
  const tq = document.querySelector('#body .tq:not([hidden])'), cam = document.querySelector('#body #lu-cam:not([hidden])'), tu = document.querySelector('#body .lu-tu-bang');
  if (e.target !== $('dlg') || !(tq || cam || tu)) return;
  e.preventDefault(); if (tq) { tq.hidden = true; tq.hidePopover?.(); } else (cam ? $('lu-dong') : $('lu-tu-thoi'))?.click();
});
// Ve lai #body xoa mat nut dang chon, nguoi dung ban phim phai Tab lai tu dau: bam bang phim xong thi tra focus ve nut cung ten, khi ban da mo khoa
{
  let phim = false, hen = 0, giu = false, tro = ''; // phim: lan thao tac cuoi la ban phim; tro: cho tim o cua tro (hay ban Casino Live) dang mo luc nhan phim (luc 'close' chay thi lop da bi xoa); giu: dang giu phim da bam, chua nha
  const ten = b => { if (b.id) return '#' + CSS.escape(b.id); return Object.entries(b.dataset).map(([k, v]) => `[data-${k.replace(/[A-Z]/g, c => '-' + c.toLowerCase())}="${CSS.escape(v)}"]`).join(''); }; // ghep du: bang Tu quay co nhieu nut cung data-tq, khac data-v
  // Dang dien thi moi nut deu khoa nen focus o ngoai: Enter hay phim cach la bo qua, nhu cham vao man
  const boQua = () => {
    const a = document.activeElement; if (!$('dlg').open || !a || a !== document.body && a !== $('dlg')) return false;
    const o = document.querySelector('#dlg .sl-big,#dlg .qy-big') || slBusy && $('slBoard') || qyBusy && $('qyBoard') || vtBusy && $('vtBoard') || dtBan && $('dtSan'); if (o) { o.click(); return true; }
    if (dien.ket) { if (performance.now() - dien.luc > 280) dien.ket(); return true; }
    if (hdXong) { if (performance.now() - hdLuc > 250) { const f = hdXong; hdXong = null; f(); } return true; }
    return false;
  };
  document.addEventListener('pointerdown', () => { phim = false; clearInterval(hen); }, true);
  document.addEventListener('keyup', () => { giu = false; }, true);
  document.addEventListener('keydown', e => {
    phim = true; const lop = (x, dau) => x?.className?.match?.(new RegExp(`(?:^| )${dau}-(\\w+)`))?.[1], id = lop($('dlg'), 'g'), ban = id === 'live' && lop($('dlg').querySelector('.lvr'), 'lv');
    tro = ban ? `[data-live="${ban}"]` : id ? `[data-game="${id}"]` : ''; if (e.key === 'Tab') clearInterval(hen);
    if (!e.repeat && (e.key === 'Enter' || e.key === ' ') && boQua()) { e.preventDefault(); giu = true; moLuc = e.timeStamp; return; } // cu bam ke trong 350 ms khong dat van moi, nhu cham doi
    if (e.repeat && giu && (e.key === 'Enter' || e.key === ' ') && e.target?.closest?.('#body button')) e.preventDefault(); // nut vua duoc tra focus: giu phim khong duoc bam tiep
  }, true);
  document.addEventListener('click', e => {
    const b = e.isTrusted && e.detail === 0 && phim && e.target?.closest?.('#body button'), t = b && ten(b); if (!t) return;
    clearInterval(hen); giu = true; const het = performance.now() + 20000, lop = $('dlg').className;
    hen = setInterval(() => {
      const a = document.activeElement;
      if (!$('dlg').open || $('dlg').className !== lop || performance.now() > het) return clearInterval(hen);
      if (a && a !== document.body && a !== $('dlg')) return b.isConnected || clearInterval(hen);
      const n = !$('body').inert && document.querySelector('#body ' + t); if (n && !n.disabled) { n.focus({ preventScroll: true }); if (document.activeElement === n) clearInterval(hen); }
    }, 60);
  }, true);
  // Dong tro: sanh ve lai nen focus cung mat, tra ve o cua tro vua dong
  $('dlg').addEventListener('close', () => { const id = tro; if (phim && id) setTimeout(() => { if (!$('dlg').open && document.activeElement === document.body) for (const b of document.querySelectorAll(id)) { b.focus({ preventScroll: true }); if (document.activeElement === b) break; } }, 0); });
}
