// Ban chung (chi DEV): hieu ung tren o cuoc. Tong tung cua dem len kem chong chip, chip bay tu nguoi dat toi o, dem nguoc 5 giay cuoi,
// mo xong o thang sang, chip o thua bi vet di, chip thang bay ve nguoi trung. Chi de nhin: so lay tu goi ban, khong dung toi vi hay ket qua.
// Lop phu nam ngoai #body va khong nhan cu cham (pointer-events: none). Chi chuyen dong transform, opacity. Giam chuyen dong: chi hien so.
(() => {
  const MAU = { longho: ['#d8232f', '#ffc44d'], baccarat: ['#0f9d6e', '#ffd982'], roulette: ['#b0103c', '#ffd257'], sicbo: ['#b8700e', '#ffe08a'], xocdia: ['#8a3b12', '#f5c26b'], taixiu: ['#a01020', '#ffd36b'], baucua: ['#16508a', '#ffd982'], duathu: ['#8a5a14', '#ffd23e'], loto: ['#8a1a12', '#f0c46a'] };
  let lop = null, id = '', o = new Map(), dang = 0, raf = 0, demCu = '';
  const nhe = () => document.documentElement.dataset.dohoa === 'nhe';
  const tinh = () => !!w.calm || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const gon = v => v < 1e3 ? fmt(v) : v < 1e6 ? `${fmt(Math.floor(v / 100) / 10)}k` : v < 1e9 ? `${fmt(Math.floor(v / 1e5) / 10)}tr` : `${fmt(Math.floor(v / 1e8) / 10)}tỷ`;
  const oCua = k => document.querySelector(`#body [data-bn="${k}"], #body [data-sb="${k}"], #body [data-xd="${k}"], #body [data-bcc="${k}"]`);
  const khung = e => { const r = e?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? r : null; };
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
    cancelAnimationFrame(raf); raf = 0; lop?.remove(); lop = null; o = new Map(); dang = 0; demCu = '';
    $('dlg').removeEventListener('scroll', datCho, true); removeEventListener('resize', datCho);
  }
  // Chip bay tu a toi b. Gioi han so chip dang bay de may yeu khong giat
  function bay(a, b, n = 1, tre = 0) {
    if (!lop || tinh()) return;
    const tran = nhe() ? 8 : 28;
    for (let i = 0; i < n && dang < tran; i++) {
      const c = document.createElement('i'); c.className = 'hu-chip'; lop.append(c); dang++;
      const lx = (Math.random() - .5) * 26, ly = (Math.random() - .5) * 16, cao = -40 - Math.random() * 40;
      const h = c.animate([{ transform: `translate(${a[0]}px,${a[1]}px) scale(.8)`, opacity: 0 }, { opacity: 1, offset: .12 },
        { transform: `translate(${(a[0] + b[0]) / 2 + lx}px,${Math.min(a[1], b[1]) + cao}px) scale(1.2) rotate(180deg)`, offset: .55 },
        { transform: `translate(${b[0] + lx}px,${b[1] + ly}px) scale(.9) rotate(360deg)`, opacity: 1 }], { duration: 520 + Math.random() * 160, delay: tre + i * 70, easing: 'cubic-bezier(.3,.6,.4,1)', fill: 'both' });
      h.onfinish = () => { c.remove(); dang--; };
    }
  }
  const noi = (p, chu, lopThem = '') => {
    if (!lop) return; const e = document.createElement('em'); e.className = 'hu-noi ' + lopThem; e.textContent = chu; lop.append(e);
    if (tinh()) { e.style.transform = `translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`; setTimeout(() => e.remove(), 1500); return; }
    e.animate([{ transform: `translate(${p[0]}px,${p[1]}px) translate(-50%,0) scale(.6)`, opacity: 0 }, { opacity: 1, transform: `translate(${p[0]}px,${p[1] - 18}px) translate(-50%,0) scale(1.15)`, offset: .25 }, { transform: `translate(${p[0]}px,${p[1] - 56}px) translate(-50%,0) scale(1)`, opacity: 0 }], { duration: 1600, easing: 'ease-out' }).onfinish = () => e.remove();
  };
  // Dat lai vi tri cac o tong theo o cuoc dang thay
  function datCho() {
    if (!lop) return;
    const bo = document.querySelector('#body')?.getBoundingClientRect();
    for (const [k, v] of o) {
      const r = khung(oCua(k));
      v.e.hidden = !r || !v.dich; if (!r) continue;
      // O thuong: chong chip nam vat qua mep duoi, khong che chu trong o. Ni Rong Ho (SVG): nam o cho trong quanh chu
      const svg = !!oCua(k).ownerSVGElement, y = svg ? (k === 'h' ? r.bottom + 20 : r.top + 32) : Math.min(r.bottom, bo?.bottom ?? r.bottom);
      v.e.classList.toggle('nho', r.width < 64);
      const cho = `translate(${Math.round(r.left + r.width / 2)}px,${Math.round(y)}px) translate(-50%,${svg ? -100 : -65}%)`; if (v.cho !== cho) v.e.style.transform = v.cho = cho; // chi ghi khi doi cho
      if (v.vien) Object.assign(v.vien.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
    }
  }
  function chay() {
    let con = false;
    for (const v of o.values()) {
      if (v.hien === v.dich) continue;
      v.hien = tinh() || Math.abs(v.dich - v.hien) < 2 ? v.dich : v.hien + Math.ceil((v.dich - v.hien) * .18);
      v.so.textContent = gon(v.hien); con = true;
    }
    raf = con ? requestAnimationFrame(chay) : 0;
  }
  // tong: { cua: so chip }; tu(k): diem xuat phat cua chip moi dat vao cua k
  function tong(t, tu) {
    if (!lop) return;
    for (const [k, v] of o) if (!t[k]) { v.e.remove(); v.vien?.remove(); o.delete(k); }
    for (const [k, so] of Object.entries(t)) {
      let v = o.get(k);
      if (!v) {
        const e = document.createElement('span'); e.className = 'hu-tong'; e.dataset.cua = k; e.innerHTML = '<span class="hu-chong"></span><b></b>'; lop.append(e);
        o.set(k, v = { e, so: e.lastChild, chong: e.firstChild, hien: 0, dich: 0 });
      }
      if (so === v.dich) continue;
      const tang = so > v.dich; v.dich = so;
      v.chong.innerHTML = '<i></i>'.repeat(Math.max(1, Math.min(8, Math.floor(Math.log10(so)) + (so / 10 ** Math.floor(Math.log10(so)) >= 5 ? 1 : 0))));
      if (tang) {
        const r = khung(oCua(k));
        if (r) { datCho(); bay(tu(k), giua(r), Math.min(3, 1 + Math.floor(Math.random() * 3))); }
        if (!tinh()) v.e.lastChild.animate([{ filter: 'brightness(2.2)', scale: 1.35 }, { filter: 'none', scale: 1 }], { duration: 380 });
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
      v.e.classList.add(an ? 'an' : 'thua');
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
  const don = () => { if (!lop) return; for (const v of o.values()) v.e.remove(); o = new Map(); lop.querySelectorAll('.hu-an, .hu-noi').forEach(e => e.remove()); };
  window.bcHieuUng = { mo, dong, tong, dem, ketQua, don, datCho, noi, bay };
})();
