// Ban chung (chi DEV): hieu ung tren o cuoc. Tong tung cua dem len kem chong chip, chip bay tu nguoi dat toi o, dem nguoc 5 giay cuoi,
// mo xong o thang sang, chip o thua bi vet di, chip thang bay ve nguoi trung. Chi de nhin: so lay tu goi ban, khong dung toi vi hay ket qua.
// Lop phu nam ngoai #body va khong nhan cu cham (pointer-events: none). Chi chuyen dong transform, opacity. Giam chuyen dong: chi hien so.
(() => {
  const MAU = { longho: ['#ff2a3c', '#ffd23e'], longhoni: ['#ff2a3c', '#ffd23e'], baccarat: ['#00d68f', '#8dffcf'], roulette: ['#ff1f6b', '#ff9ec4'], sicbo: ['#ff8a00', '#ffd23e'], xocdia: ['#c13bff', '#e9b0ff'], taixiu: ['#ff2a3c', '#ffe27a'], baucua: ['#1e90ff', '#8fe0ff'], duathu: ['#7ed321', '#d9ff6a'], loto: ['#ff5a1f', '#ffb37a'] };
  let lop = null, id = '', o = new Map(), dang = 0, raf = 0, demCu = '';
  const nhe = () => document.documentElement.dataset.dohoa === 'nhe';
  const manNho = () => innerHeight <= 500 || innerWidth <= 560; // dien thoai ngang hoac doc
  const tinh = () => !!w.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const gon = v => v < 1e3 ? fmt(v) : v < 1e6 ? `${fmt(Math.floor(v / 100) / 10)}k` : v < 1e9 ? `${fmt(Math.floor(v / 1e5) / 10)}tr` : `${fmt(Math.floor(v / 1e8) / 10)}tỷ`;
  const oCua = k => document.querySelector(`#body [data-bn="${k}"], #body [data-sb="${k}"], #body [data-xd="${k}"], #body [data-bcc="${k}"]`);
  const khung = e => { const r = e?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
  // O thap bi thanh nut che (cuon khuat): coi nhu khong thay, de tong va khung may doan khong de len nut
  const thay = k => { const e = oCua(k), r = khung(e); if (!r || r.height >= 150 || e.ownerSVGElement) return r; const tren = document.elementFromPoint(r.left + r.width / 2, r.bottom - 3); return tren && e.contains(tren) ? r : null; };
  const giua = r => [r.left + r.width / 2, r.top + r.height * .6];
  function mo(tro) {
    dong(); id = tro;
    lop = document.createElement('div'); lop.className = 'hu-lop'; lop.setAttribute('aria-hidden', 'true');
    lop.style.setProperty('--hu1', MAU[tro][0]); lop.style.setProperty('--hu2', MAU[tro][1]);
    lop.innerHTML = '<b class="hu-dem"></b>';
    $('dlg').append(lop);
    $('dlg').addEventListener('scroll', datCho, true); addEventListener('resize', datCho);
  }
  function dong() {
    clearTimeout(doanHen); cancelAnimationFrame(raf); raf = 0; lop?.remove(); lop = null; o = new Map(); dang = 0; demCu = '';
    $('dlg').removeEventListener('scroll', datCho, true); removeEventListener('resize', datCho);
  }
  // Chip bay tu a toi b. Gioi han so chip dang bay de may yeu khong giat
  // Khung bay: chip vao cung cong, lat dong xu (rotateY), cham cua thi nay va bep nhe. Nhe (may yeu/giam chuyen dong) thi it khung
  const KHUNG_BAY = (a, b, lx, ly, cao, du) => {
    const n = du ? 14 : 5, k = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, ham = Math.sin(Math.PI * t), x = a[0] + (b[0] + lx - a[0]) * t, y = a[1] + (b[1] + ly - a[1]) * t - ham * cao;
      const bep = t > .94 ? .8 : 1; // cham cua thi bep
      k.push({ transform: `translate(${x}px,${y}px) rotateY(${Math.round(t * 1080)}deg) scaleY(${bep}) scale(${t < .1 ? .8 + t * 2 : 1})`, opacity: t < .08 ? t * 12 : 1, offset: t });
    }
    return k;
  };
  function bay(a, b, n = 1, tre = 0) {
    if (!lop || tinh()) return;
    const du = !nhe(), h = +window.DH?.cfg?.().hat, tran = Math.round((nhe() ? 12 : 70) * (h > 0 ? Math.min(1, h) : 1));
    for (let i = 0; i < n && dang < tran; i++) {
      const c = document.createElement('i'); c.className = 'hu-chip'; lop.append(c); dang++;
      const lx = (Math.random() - .5) * 26, ly = (Math.random() - .5) * 16, cao = -40 - Math.random() * 40;
      const h2 = c.animate(KHUNG_BAY(a, b, lx, ly, cao, du), { duration: (du ? 520 : 300) + Math.random() * 160, delay: tre + i * 40, easing: 'linear', fill: 'both' });
      h2.onfinish = () => { c.remove(); dang--; };
    }
  }
  const noi = (p, chu, lopThem = '') => {
    if (!lop) return; const e = document.createElement('em'); e.className = 'hu-noi ' + lopThem; e.textContent = chu; lop.append(e);
    if (tinh()) { e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; setTimeout(() => e.remove(), 1500); return; }
    e.animate([{ transform: `translate(${p[0]}px,${p[1]}px) translate(-50%,0) scale(.6)`, opacity: 0 }, { opacity: 1, transform: `translate(${p[0]}px,${p[1] - 18}px) translate(-50%,0) scale(1.15)`, offset: .25 }, { transform: `translate(${p[0]}px,${p[1] - 56}px) translate(-50%,0) scale(1)`, opacity: 0 }], { duration: 1600, easing: 'ease-out' }).onfinish = () => e.remove();
  };
  // Chip dam dong: hang tram, hang nghin chip chat cot o hai ben o cuoc, ve tren canvas. Chua giua o cho hinh, ten cua, ti le va tong.
  // Cua nhieu tien thi nhieu chip hon (kem chut ngau nhien moi van). Chi them, khong xep lai. Chi de nhin, khong lien quan ket qua
  const MAU_CHIP = ['#c4182c', '#1668c4', '#14904c', '#7a2ab8', '#d98a0c', '#2a2430'], anhChip = new Map();
  function hinhChip(mau, c) {
    const khoa = mau + c; let a = anhChip.get(khoa); if (a) return a;
    a = document.createElement('canvas'); a.width = c + 2; a.height = Math.ceil(c * .8) + 2;
    const g = a.getContext('2d'), rx = c / 2, ry = c * .3, x = rx + 1, y = ry + 1, day = c * .16;
    const bau = (cy, m, k = 1) => { g.fillStyle = m; g.beginPath(); g.ellipse(x, cy, rx * k, ry * k, 0, 0, 7); g.fill(); };
    bau(y + day + 1, '#0009'); bau(y + day, mau); bau(y + day * .5, '#ffffffaa'); bau(y, mau);
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(1.5, c * .11); g.setLineDash([c * .14, c * .24]); g.beginPath(); g.ellipse(x, y, rx * .8, ry * .8, 0, 0, 7); g.stroke();
    g.setLineDash([]); g.strokeStyle = '#ffe9a6'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, rx * .42, ry * .42, 0, 0, 7); g.stroke();
    anhChip.set(khoa, a); return a;
  }
  function rai(v, lonNhat) {
    const el = oCua(v.k), r = khung(el); if (!r || r.height < 70 || r.width < 56 || el.ownerSVGElement) return;
    if (!v.dong) { v.dong = document.createElement('canvas'); v.dong.className = 'hu-dong'; lop.prepend(v.dong); v.chip = []; v.he = .75 + Math.random() * .5; }
    const tran = Math.min(nhe() ? 260 : 1600, Math.round(r.width * r.height / 60));
    const can = Math.min(tran, Math.round(tran * Math.min(1, (.12 + .88 * ((v.dich || 0) / (lonNhat || 1)) ** .7) * v.he)));
    const them = can - v.chip.length; if (them <= 0) return;
    // moi ben vai cot; chip vao cot ngau nhien, cot day thi bo qua. x, y luu theo phan cua o
    const soCot = Math.max(2, Math.min(6, Math.round(r.width / 60))), cao = Math.max(4, Math.ceil(tran / (soCot * 2 * 4)));
    v.cot ??= Array.from({ length: soCot * 2 * 4 }, (_, i) => {
      const ben = i % 2, m = i >> 1, cot = m % soCot, hang = Math.floor(m / soCot), x = .04 + .27 * (cot + Math.random() * .7) / soCot;
      return { x: ben ? 1 - x : x, y: .96 - hang * .12 - Math.random() * .06 - (cot % 2) * .025, n: 0, mau: MAU_CHIP[Math.floor(Math.random() * MAU_CHIP.length)] };
    });
    for (let k = 0; k < them; k++) {
      const trong = v.cot.filter(c => c.n < cao); if (!trong.length) break;
      // uu tien hang thap (mep duoi): o it tien thi chip nam gon phia duoi
      const c = trong[Math.floor(Math.random() ** 1.7 * trong.length)];
      v.chip.push({ x: c.x + (Math.random() - .5) * .006, y: c.y, t: c.n++, mau: c.mau });
    }
    veChip(v, r);
  }
  function veChip(v, r) {
    const cv = v.dong, d = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * d), H = Math.round(r.height * d);
    if (cv.width !== W) cv.width = W; if (cv.height !== H) cv.height = H;
    const g = cv.getContext('2d'), c = Math.round(Math.max(11, Math.min(26, r.width * .075)) * d), buoc = c * .13;
    g.clearRect(0, 0, W, H);
    for (const p of [...v.chip].sort((a, b) => a.y - b.y || a.t - b.t)) { const a = hinhChip(p.mau, c); g.drawImage(a, Math.round(p.x * W - a.width / 2), Math.round(p.y * H - p.t * buoc - a.height / 2)); }
  }
  // So cang lon chu cang to (co tran), va khong rong hon o: khong vua thi viet gon (tr, ty)
  function coChu(v, r) {
    const day = fmt(v.hien), nho = r.width < 64, to = Math.min(nho ? 15 : r.height < 70 && r.width >= 170 ? 12 : manNho() ? r.height < 200 ? 16 : 30 : r.height < 150 ? 24 : 56, Math.max(15, r.height * .3), 16 + 6.5 * Math.max(0, Math.log10(v.hien || 1) - 2));
    const rong = Math.max(44, r.width * (nho ? 1.1 : .96)) - 14, chu = day.length * to * .56 <= rong ? day : gon(v.hien);
    const px = Math.round(Math.max(10, Math.min(to, rong / (chu.length * .56)))) + 'px';
    if (v.so.textContent !== chu) v.so.textContent = chu;
    if (v.px !== px) v.so.style.fontSize = v.px = px;
  }
  // Dat lai vi tri cac o tong theo o cuoc dang thay
  function datCho() {
    if (!lop) return;
    const bo = document.querySelector('#body')?.getBoundingClientRect();
    for (const [k, v] of o) {
      const r = thay(k);
      v.e.hidden = !r || !v.dich; if (v.dong) v.dong.hidden = v.e.hidden; if (!r) continue;
      if (v.dong) { const c = `${r.left}|${r.top}|${r.width}|${r.height}`; if (v.dongCho !== c) { v.dongCho = c; Object.assign(v.dong.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); veChip(v, r); } }
      // O thuong: chong chip nam vat qua mep duoi, khong che chu trong o. Ni Rong Ho (SVG): nam o cho trong quanh chu
      // O cao: tong ca ban nam trong dau o (day o danh cho "Ban dat"); o thap: vat qua mep tren
      const svg = !!oCua(k).ownerSVGElement, cao = r.height >= 150, y = svg ? (k === 'h' ? r.bottom + 20 : r.top + 32) : cao ? r.top + 6 : Math.min(r.bottom, bo?.bottom ?? r.bottom);
      v.e.classList.toggle('nho', r.width < 64); v.e.classList.toggle('thap', !cao && !svg); const thapMan = innerHeight <= 500, hep = manNho(), ben = !svg && r.height < 70 && r.width >= 170; // dien thoai: so nho, khong tran ra ngoai o; o det ma rong: so nam ben phai, chua ten cua
      v.e.classList.toggle('det', !svg && (r.height < 70 || hep && r.height < 200)); // o det: chong chip cao se de len ten cua
      v.r = r; coChu(v, r);
      const cho = ben ? `translate(${Math.round(r.right - 3)}px,${Math.round(r.top + r.height / 2)}px) translate(-100%,-50%)` : `translate(${Math.round(r.left + r.width / 2)}px,${Math.round(y)}px) translate(-50%,${svg ? -100 : cao ? hep && r.height < 200 ? thapMan ? -8 : -35 : r.height < 260 && !thapMan ? -45 : 0 : r.height >= 70 ? -85 : hep ? -75 : -60}%)`; if (v.cho !== cho) v.e.style.transform = v.cho = cho; // chi ghi khi doi cho
    }
  }
  function chay() {
    let con = false;
    for (const v of o.values()) {
      if (v.hien === v.dich) continue;
      v.hien = tinh() || nhe() || Math.abs(v.dich - v.hien) < 2 ? v.dich : v.hien + Math.ceil((v.dich - v.hien) * .32);
      if (v.r) coChu(v, v.r); else v.so.textContent = gon(v.hien); con = true; // o rong do datCho nho lai: khong do lai moi khung hinh
    }
    raf = con ? requestAnimationFrame(chay) : 0;
  }
  // tong: { cua: so chip }; tu(k): diem xuat phat cua chip moi dat vao cua k
  function tong(t, tu, nguoiCua) {
    if (!lop) return;
    for (const [k, v] of o) if (!t[k]) { v.e.remove(); v.dong?.remove(); o.delete(k); }
    for (const [k, so] of Object.entries(t)) {
      let v = o.get(k);
      if (!v) {
        const e = document.createElement('span'); e.className = 'hu-tong'; e.dataset.cua = k; e.innerHTML = `<span class="hu-chong"></span><span class="hu-cot"><b></b>${window.cuocAo ? '<small></small>' : ''}</span>`; lop.append(e);
        o.set(k, v = { e, k, so: e.querySelector('b'), nho: e.querySelector('small'), chong: e.firstChild, hien: 0, dich: 0, luc: 0 });
      }
      const nguoiO = nguoiCua?.(k), chuNguoi = nguoiO ? `${fmt(nguoiO)} người` : '';
      if (v.nho && v.nho.textContent !== chuNguoi) v.nho.textContent = chuNguoi;
      if (so === v.dich) continue;
      const tang = so > v.dich; v.dich = so;
      rai(v, Math.max(...Object.values(t)));
      const tang1 = Math.max(1, Math.min(8, Math.floor(Math.log10(so)) + (so / 10 ** Math.floor(Math.log10(so)) >= 5 ? 1 : 0)));
      if (v.chong.childElementCount !== tang1) v.chong.innerHTML = '<i></i>'.repeat(tang1);
      if (tang) {
        const r = khung(oCua(k));
        const nay = performance.now();
        if (r && nay - v.luc > 340 && !(window.cuocAo && nhe() && Math.random() < .85)) { // may yeu: thua chip bay han // nhip vua phai: khong nhay qua 3 lan moi giay
          v.luc = nay;
          // Dam dong mo phong: chip bay vao tu hai mep man va duoi day
          const mep = () => [[0, innerHeight * Math.random()], [innerWidth, innerHeight * Math.random()], [innerWidth * Math.random(), innerHeight]][Math.floor(Math.random() * 3)];
          bay(window.cuocAo && Math.random() < .75 ? mep() : tu(k), giua(r), 3 + Math.floor(Math.random() * 6));
          if (!tinh()) v.so.animate([{ scale: 1.16 }, { scale: 1 }], { duration: 300 });
        }
      }
    }
    datCho(); raf ||= requestAnimationFrame(chay);
  }
  // 5 giay cuoi: so to nhip giua man, tieng tich
  function dem(con) {
    const e = lop?.querySelector('.hu-dem'); if (!e) return;
    const t = con > 0 && con <= 5 ? String(con) : '';
    if (t === demCu) return; demCu = t; e.textContent = t;
    if (!t) return;
    window.sfx?.('peg', con);
    if (!tinh()) e.animate([{ scale: 1.9, opacity: 0 }, { scale: 1, opacity: 1, offset: .3 }, { scale: .85, opacity: .35 }], { duration: 900 });
  }
  // Da thay ket qua. thang(k): cua an; nguoi: [{ diem, lai, cua }] nguoi trung va diem tren man
  function ketQua(thang, nguoi) {
    if (!lop) return;
    const dinh = [innerWidth / 2, 70];
    let tre = 0;
    for (const [k, v] of o) {
      const r = khung(oCua(k)), an = thang(k);
      v.e.classList.add(an ? 'an' : 'thua'); v.dong?.classList.toggle('thua', !an);
      if (r && !an) bay(giua(r), dinh, nhe() ? 1 : 3, tre += 60);
    }
    for (const e of document.querySelectorAll('#body [data-bn], #body [data-sb], #body [data-xd], #body [data-bcc]')) {
      const k = e.dataset.bn ?? e.dataset.sb ?? e.dataset.xd ?? e.dataset.bcc, r = thang(k) && khung(e); if (!r) continue;
      const vien = document.createElement('u'); vien.className = 'hu-an'; lop.append(vien);
      Object.assign(vien.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    }
    setTimeout(() => {
      for (const n of nguoi) {
        const k = Object.keys(n.cua).find(thang), r = khung(oCua(k));
        bay(r ? giua(r) : dinh, n.diem, nhe() ? 2 : 5); noi(n.diem, '+' + gon(n.lai), 'lai');
      }
      if (nguoi.length) window.sfx?.('chip');
    }, tinh() ? 0 : 650);
  }
  // May doan cua: chon ngau nhien thuan (Math.random), khong nhin ket qua, lich su hay cuoc cua ai; khong tu dat chip. ten(k): ten cua de hien
  let doanHen = 0;
  const xoaDoan = () => { clearTimeout(doanHen); lop?.querySelectorAll('.hu-doan').forEach(e => e.remove()); };
  // Moi van may doan dung MOT cua: chon qua cuocAo.chonDoan, nho vao sessionStorage de bam lai, dong mo hay tai trang van do van ra dung cua do
  const DOAN_NHO = () => `omegavi_mayDoan|${id}`; // nho rieng tung ban
  function doan(ten, van) {
    const tat = Object.keys(window.cuocAo?.cua(id) ?? {});
    if (!lop || !tat.length) return;
    let nho = null; try { nho = JSON.parse(sessionStorage.getItem(DOAN_NHO()) || 'null'); } catch { }
    const { k, nho: moi } = window.cuocAo.chonDoan(`${id}|${van}`, tat, nho);
    try { sessionStorage.setItem(DOAN_NHO(), JSON.stringify(moi)); } catch { }
    const ds = tat.filter(thay);
    if (!ds.length) return;
    xoaDoan();
    const vien = document.createElement('u'), chu = document.createElement('em');
    vien.className = 'hu-doan'; chu.className = 'hu-doan hu-doan-chu'; lop.append(vien, chu);
    const toi = (kk, xong) => {
      const r = khung(oCua(kk)); if (!r) return xoaDoan();
      Object.assign(vien.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
      chu.textContent = xong ? `🔮 Máy đoán: ${ten(kk)}` : '🔮 …';
      Object.assign(chu.style, { left: Math.max(90, Math.min(innerWidth - 90, r.left + r.width / 2)) + 'px', top: Math.max(30, r.top + r.height * .5) + 'px' });
      if (xong) { vien.classList.add('chot'); window.sfx?.('chip'); doanHen = setTimeout(xoaDoan, 4000); }
    };
    // Chay qua vai cua roi dung o cua da chon (cua do luon la cua trong van nay, khong doi khi bam lai)
    const vi = ds.indexOf(k);
    let buoc = tinh() || vi < 0 ? 0 : 6;
    const chay = () => { toi(buoc ? ds[((vi - buoc) % ds.length + ds.length) % ds.length] : k, !buoc); if (buoc--) doanHen = setTimeout(chay, 340); };
    chay();
  }
  const don = () => { if (!lop) return; xoaDoan(); for (const v of o.values()) { v.e.remove(); v.dong?.remove(); } o = new Map(); lop.querySelectorAll('.hu-an, .hu-noi').forEach(e => e.remove()); };
  window.bcHieuUng = { mo, dong, doan, tong, dem, ketQua, don, datCho, noi, bay };
})();
