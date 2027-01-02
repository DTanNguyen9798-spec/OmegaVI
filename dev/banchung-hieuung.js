// Ban chung (chi DEV): hieu ung tren o cuoc. Tong tung cua dem len kem chong chip, chip bay tu nguoi dat toi o, dem nguoc 5 giay cuoi,
// mo xong o thang sang, chip o thua bi vet di, chip thang bay ve nguoi trung. Chi de nhin: so lay tu goi ban, khong dung toi vi hay ket qua.
// Lop phu nam ngoai #body va khong nhan cu cham (pointer-events: none). Giam chuyen dong: chi hien so va chong chip, khong bay.
// May yeu: dong chip nam yen ve MOT lan vao canvas rieng cua tung o, chi chip dang bay ve lai moi khung tren mot canvas chung (chi xoa vung vua ve).
// Vong lap khong them bot phan tu DOM (moi lan them bot la trinh duyet tinh lai kieu ca trang).
(() => {
  const MAU = { longho: ['#ff2a3c', '#ffd23e'], longhoni: ['#ff2a3c', '#ffd23e'], baccarat: ['#ff7a00', '#fff03a'], roulette: ['#ff1f6b', '#ff9ec4'], sicbo: ['#ff8a00', '#ffd23e'], xocdia: ['#c13bff', '#e9b0ff'], taixiu: ['#ff2a3c', '#ffe27a'], baucua: ['#1e90ff', '#8fe0ff'], duathu: ['#7ed321', '#d9ff6a'], loto: ['#ff5a1f', '#ffb37a'] };
  let lop = null, id = '', o = new Map(), dang = 0, raf = 0, demCu = '';
  let cvBay = null, dang2 = [], vet = [], truoc = 0, tiengLuc = 0;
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
    lop.innerHTML = '<canvas class="hu-bay"></canvas><b class="hu-dem"></b>'; cvBay = lop.firstChild;
    $('dlg').append(lop);
    $('dlg').addEventListener('scroll', datCho, true); addEventListener('resize', datCho);
  }
  function dong() {
    clearTimeout(doanHen); cancelAnimationFrame(raf); raf = 0; lop?.remove(); lop = null; cvBay = null; o = new Map(); dang = 0; demCu = ''; dang2 = []; vet = [];
    $('dlg').removeEventListener('scroll', datCho, true); removeEventListener('resize', datCho);
  }
  // Doi chu tai cho (khong thay nut van ban): trinh duyet khoi tinh lai cac luat :has cua ca trang
  const datChu = (e, t) => { const n = e.firstChild; if (n && n.nodeType === 3 && !n.nextSibling) { if (n.data !== t) n.data = t; } else if (e.textContent !== t) e.textContent = t; };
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
  // Moi van bat dau trong; chip bay vao tung dong, cot cao dan theo nhip nguoi vao (cuocAo.day), cua dong hon thi day hon. Chi de nhin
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
  const bacDH = () => nhe() ? 0 : document.documentElement.dataset.dohoa === 'vua' ? 1 : 2; // Nhe, Vua, Cao
  // Mot o: so cho chip, cac cot. x, y luu theo phan cua o de doi co man ve lai dung cho
  function lapCot(v, r) {
    v.tran = Math.min([220, 700, 1200][bacDH()], Math.round(r.width * r.height / 60));
    const soCot = Math.max(2, Math.min(6, Math.round(r.width / 60))); v.cao = Math.max(4, Math.ceil(v.tran / (soCot * 2 * 4) * 1.15));
    const cot = Array.from({ length: soCot * 2 * 4 }, (_, i) => {
      const ben = i % 2, m = i >> 1, c = m % soCot, hang = Math.floor(m / soCot), x = .04 + .27 * (c + Math.random() * .7) / soCot;
      return { x: ben ? 1 - x : x, y: .96 - hang * .12 - Math.random() * .06 - (c % 2) * .025, n: 0, mau: MAU_CHIP[Math.floor(Math.random() * MAU_CHIP.length)] };
    });
    // thu tu mo cot: xao tron, cot hang duoi mo truoc nhieu hon
    v.cot = cot.map(c => [c, Math.random() + (1 - c.y) * 2]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
  }
  // Them mot cho chip: dau tien vai cot, cot cao dan, roi mo them cot
  function choMoi(v) {
    const mo = 6 + Math.floor((v.chip.length + v.bayCho) / 5);
    let l = v.cot.slice(0, mo).filter(c => c.n < v.cao); if (!l.length) l = v.cot.filter(c => c.n < v.cao);
    if (!l.length) return null;
    const c = l[Math.floor(Math.random() * l.length)];
    return { x: c.x + (Math.random() - .5) * .006, y: c.y, t: c.n++, mau: c.mau };
  }
  // So chip o nay can co luc nay
  function canChip(v, day) {
    if (!v.dich) return 0;
    const it = Math.min(v.tran, 2 + Math.floor(Math.log10(v.dich)));
    return Math.max(it, Math.round(v.tran * Math.min(1, day ?? Math.log10(v.dich) / 9)));
  }
  function taoDong(v) {
    const r = khung(oCua(v.k)); if (!r || r.height < 70 || r.width < 56 || oCua(v.k).ownerSVGElement || id === 'loto') return; // Lo To: o la to do, chip se che so
    v.dong = document.createElement('canvas'); v.dong.className = 'hu-dong'; lop.prepend(v.dong); v.chip = []; v.bayCho = 0; lapCot(v, r); v.e.classList.add('co-dong');
  }
  const coChip = W => Math.round(Math.max(11, Math.min(26, W * .075))); // W: be ngang o (px css)
  const truocSau = (a, b) => a.y - b.y || a.t - b.t;
  function veMot(g, v, p) { const a = hinhChip(p.mau, v.c); g.drawImage(a, Math.round(p.x * v.W - a.width / 2), Math.round(p.y * v.H - p.t * v.c * .13 - a.height / 2)); }
  // Ve lai ca dong: chi khi o doi co
  function veChip(v, r) {
    const d = window.DH?.dpr?.() ?? Math.min(2, window.devicePixelRatio || 1);
    v.W = v.dong.width = Math.round(r.width * d); v.H = v.dong.height = Math.round(r.height * d); v.c = Math.round(coChip(r.width) * d);
    const g = v.dong.getContext('2d'); for (const p of v.chip) veMot(g, v, p);
  }
  // Chip vua dap xuong: chi ve lai o vuong nho quanh no, cac chip de len nhau giu dung thu tu
  function dap(v, moi) {
    let i = v.chip.length; while (i && truocSau(v.chip[i - 1], moi) > 0) i--;
    v.chip.splice(i, 0, moi);
    if (!v.W) return;
    const g = v.dong.getContext('2d'), a = hinhChip(moi.mau, v.c), buoc = v.c * .13;
    const x = Math.round(moi.x * v.W - a.width / 2), y = Math.round(moi.y * v.H - moi.t * buoc - a.height / 2);
    if (i === v.chip.length - 1) return void g.drawImage(a, x, y);
    g.save(); g.beginPath(); g.rect(x, y, a.width, a.height); g.clip(); g.clearRect(x, y, a.width, a.height);
    for (const p of v.chip) if (Math.abs(p.x - moi.x) * v.W < a.width && Math.abs(p.y * v.H - p.t * buoc - (moi.y * v.H - moi.t * buoc)) < a.height) veMot(g, v, p);
    g.restore();
  }
  // Dong xu bay tren canvas chung. den(): xong thi dap xuong dong
  const TOI_DA = () => [8, 28, 60][bacDH()];
  function phong(v, p, tu) {
    const r = v.r; v.bayCho++;
    const q = { v, p, t0: performance.now() + Math.random() * 120, dur: (nhe() ? 260 : 400) + Math.random() * 200, cao: 40 + Math.random() * 90, quay: 2 + Math.random() * 3 };
    const mep = Math.random();
    // Nguoi that bay tu dong ten cua ho; dam dong bay vao tu hai mep man va duoi day
    [q.ax, q.ay] = tu && (!window.cuocAo || mep < .15) ? tu : mep < .4 ? [-20, r.top + Math.random() * r.height] : mep < .65 ? [innerWidth + 20, r.top + Math.random() * r.height] : [r.left + Math.random() * r.width, Math.min(innerHeight + 20, r.bottom + 90 + Math.random() * 160)];
    dang2.push(q);
  }
  // O khong co dong chip: mot dong xu luot toi giua o roi tan
  function luot(v, den, tu) {
    if (dang2.length >= TOI_DA() / 2) return;
    const a = !window.cuocAo || Math.random() < .2 ? tu : [Math.random() < .5 ? -20 : innerWidth + 20, innerHeight * (.3 + Math.random() * .7)];
    dang2.push({ v, den, ax: a[0], ay: a[1], p: { mau: MAU_CHIP[Math.floor(Math.random() * MAU_CHIP.length)] }, t0: performance.now(), dur: (nhe() ? 260 : 420) + Math.random() * 180, cao: 40 + Math.random() * 60, quay: 2 + Math.random() * 3 });
  }
  // Hat xu vang ban ra tu con so khi tang manh
  function banXu(x, y) {
    for (let i = 0, n = [0, 6, 12][bacDH()]; i < n; i++) vet.push({ x, y, vx: (Math.random() - .5) * 380, vy: -90 - Math.random() * 240, t0: performance.now(), dur: 500 + Math.random() * 350, c: 7 + Math.random() * 6 });
  }
  let daVe = [];
  function veBay(nay) {
    const g = cvBay?.getContext('2d'); if (!g) return;
    const d = Math.min(1.5, window.DH?.dpr?.() ?? 1), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d);
    if (cvBay.width !== W || cvBay.height !== H) { cvBay.width = W; cvBay.height = H; daVe = []; }
    for (const [x, y, w2, h2] of daVe) g.clearRect(x, y, w2, h2);
    daVe = [];
    const ve = (a, x, y, w2, h2) => { x = Math.round(x * d - w2 / 2); y = Math.round(y * d - h2 / 2); g.drawImage(a, x, y, w2, h2); daVe.push([x - 1, y - 1, Math.ceil(w2) + 2, Math.ceil(h2) + 2]); };
    for (let i = dang2.length - 1; i >= 0; i--) {
      const q = dang2[i], v = q.v, r = v.r, t = (nay - q.t0) / q.dur;
      if (t < 0) continue;
      if (t >= 1 || !r && !q.den) { dang2.splice(i, 1); if (!q.den) { v.bayCho--; dap(v, q.p); } continue; }
      const c = q.den ? 24 : coChip(r.width), [bx, by] = q.den ?? [r.left + q.p.x * r.width, r.top + q.p.y * r.height - q.p.t * c * .13], e = t * (2 - t);
      const a = hinhChip(q.p.mau, !q.den && v.c || Math.round(c * d)), to = c * d * (1.35 - .35 * t);
      ve(a, q.ax + (bx - q.ax) * e, q.ay + (by - q.ay) * e - Math.sin(Math.PI * t) * q.cao, to * Math.max(.3, Math.abs(Math.cos(t * q.quay * Math.PI))), to * a.height / a.width);
    }
    for (let i = vet.length - 1; i >= 0; i--) {
      const q = vet[i], t = (nay - q.t0) / q.dur, s = (nay - q.t0) / 1000;
      if (t >= 1) { vet.splice(i, 1); continue; }
      const a = hinhChip('#e8a400', 24), to = q.c * d * (1 - t * .5);
      ve(a, q.x + q.vx * s, q.y + q.vy * s + 420 * s * s, to * Math.max(.25, Math.abs(Math.cos(s * 14 + q.c))), to * a.height / a.width);
    }
  }
  // ----- Con so kieu may dem song bai: moi chu so mot cot cuon rieng, be rong co dinh nen khong giat bo cuc -----
  const DAI = Array.from({ length: 20 }, (_, i) => i % 10).join('\n');
  const beRong = chu => [...chu].reduce((a, c) => a + (/\d/.test(c) ? .6 : /[.,]/.test(c) ? .26 : .58), 0);
  function vietSo(v, chu) {
    if (v.chu === chu) return;
    const b = v.so, khuon = chu.replace(/\d/g, '0');
    if (v.khuon !== khuon) {
      v.khuon = khuon;
      b.innerHTML = [...chu].map(c => /\d/.test(c) ? `<i class="od-c" aria-hidden="true"><i class="od-s" data-d="${c}" style="transform:translateY(${-c * 5}%)">${DAI}</i></i>` : `<i class="od-d${/[.,]/.test(c) ? ' od-cham' : ''}" aria-hidden="true">${c}</i>`).join('');
      v.cot2 = [...b.querySelectorAll('.od-s')];
    } else {
      const so = chu.replace(/\D/g, ''), lan = !nhe() && !tinh();
      v.cot2.forEach((e, i) => {
        const cu = +e.dataset.d, moi = +so[i]; if (cu === moi) return;
        e.dataset.d = moi; e.style.transform = `translateY(${-moi * 5}%)`;
        if (lan && i >= v.cot2.length - 4) { e.a?.cancel(); // chi bon so cuoi cuon, hang lon doi thang cho de doc
          e.a = e.animate([{ transform: `translateY(${-moi * 5 + 1}%)` }, { transform: `translateY(${-moi * 5}%)` }], { duration: 110, easing: 'cubic-bezier(.3,.7,.4,1)' }); }
      });
    }
    v.chu = chu; b.setAttribute('aria-label', chu);
  }
  // So cang lon chu cang to (co tran), va khong rong hon o: khong vua thi viet gon (tr, ty). Co chu tinh theo so dich de khong doi khi dang chay
  function coChu(v, r) {
    const nho = r.width < 64, to = Math.min(nho ? 15 : r.height < 70 && r.width >= 170 ? 12 : manNho() ? r.height < 200 ? 16 : 30 : r.height < 150 ? 24 : 56, Math.max(15, r.height * .3), 16 + 6.5 * Math.max(0, Math.log10(v.dich || 1) - 2));
    const rong = Math.max(44, r.width * (nho ? 1.1 : .96)) - 14, dich = fmt(v.dich), gonLai = beRong(dich) * to > rong && (nho || beRong(dich) * 13 > rong);
    const px = Math.round(Math.max(10, Math.min(to, rong / beRong(gonLai ? gon(v.dich) : dich)))) + 'px';
    if (v.px !== px) v.so.style.fontSize = v.px = px;
    v.gonLai = gonLai; vietSo(v, gonLai ? gon(Math.round(v.hien)) : fmt(Math.round(v.hien)));
  }
  // Nhan tong cua mot o ni Baccarat: Con, Cai nam o goc ngoai, o khac sat day o; chu co vua be ngang o.
  // Moi cua deu co so cua ca ban (chu du an 02/01/2027), ke ca cua minh da dat: nhan cua minh (cuochay.js) tu ne cho
  function datBac(k, v, r) {
    const to = k === 'p' || k === 'b';
    v.e.classList.add('gon'); v.e.classList.toggle('thap', !to && r.height < 80); v.e.classList.toggle('nho', false); v.e.hidden = !v.dich; v.r = r;
    const px = Math.max(9, Math.min(to ? 17 : 12.5, (r.width - 14) / beRong(gon(v.dich)))); v.gonLai = !to || r.width < 250; // dien thoai: viet gon de lot vao goc ngoai cua o Con, Cai
    const s = Math.round(px) + 'px'; if (v.px !== s) v.so.style.fontSize = v.px = s;
    vietSo(v, v.gonLai ? gon(Math.round(v.hien)) : fmt(Math.round(v.hien)));
    const x = r.left + r.width * (to ? k === 'p' ? .2 : .8 : .5), y = to ? r.top + r.height * .42 : r.bottom - 1; // Con, Cai: goc ngoai phia tren, khong de len o Tai, Xiu
    const cho = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-100%)`; if (v.cho !== cho) v.e.style.transform = v.cho = cho;
  }
  // Dat lai vi tri cac o tong theo o cuoc dang thay
  function datCho() {
    if (!lop) return;
    const bo = document.querySelector('#body')?.getBoundingClientRect();
    for (const [k, v] of o) {
      const r = thay(k);
      const an = !r || !v.dich; if (v.e.hidden !== an) v.e.hidden = an; if (v.dong && v.dong.hidden !== an) v.dong.hidden = an; if (!r) { v.r = null; continue; }
      if (v.dong) { const c = `${r.left}|${r.top}|${r.width}|${r.height}`; if (v.dongCho !== c) { v.dongCho = c; Object.assign(v.dong.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); veChip(v, r); } }
      // O thuong: chong chip nam vat qua mep duoi, khong che chu trong o. Ni Rong Ho (SVG): nam o cho trong quanh chu
      // O cao: tong ca ban nam trong dau o (day o danh cho "Ban dat"); o thap: vat qua mep tren
      // Baccarat: o ni hep, cong: chi mot nhan gon nam trong chinh o (D4)
      if (id === 'baccarat' && oCua(k).ownerSVGElement) { datBac(k, v, r); continue; }
      const svg = !!oCua(k).ownerSVGElement, cao = r.height >= 150, y = svg ? (k === 'h' ? r.bottom + 20 : r.top + 32) : cao ? r.top + 6 : Math.min(r.bottom, bo?.bottom ?? r.bottom);
      v.e.classList.toggle('nho', r.width < 64); v.e.classList.toggle('thap', !cao && !svg); const thapMan = innerHeight <= 500, hep = manNho(), ben = !svg && r.height < 70 && r.width >= 170; // dien thoai: so nho, khong tran ra ngoai o; o det ma rong: so nam ben phai, chua ten cua
      v.e.classList.toggle('det', !svg && (r.height < 70 || hep && r.height < 200)); // o det: chong chip cao se de len ten cua
      v.r = r;
      // O ti hon (so Banh Xe Vinh, cua nho Sicbo): chi 1 den 3 dong xu o goc tren phai theo muc dat it hay nhieu, khong chu, khong che ten cua
      const ti = !svg && (r.height < 56 && r.width < 200 || r.height < 100 && r.width < 170 && id !== 'xocdia' && id !== 'duathu' && id !== 'baucua');
      v.e.classList.toggle('ti', ti);
      if (ti) {
        const n = String(v.dich < 5e6 ? 1 : v.dich < 1e8 ? 2 : 3); if (v.e.dataset.n !== n) v.e.dataset.n = n;
        const c = `translate(${Math.round(r.right - 2)}px,${Math.round(r.top + 2)}px) translate(-100%,0)`; if (v.cho !== c) v.e.style.transform = v.cho = c;
        continue;
      }
      coChu(v, r);
      const cho = ben ? `translate(${Math.round(r.right - 3)}px,${Math.round(r.top + r.height / 2)}px) translate(-100%,-50%)` : `translate(${Math.round(r.left + r.width / 2)}px,${Math.round(y)}px) translate(-50%,${svg ? -100 : cao ? hep && r.height < 200 ? thapMan ? -8 : -35 : r.height < 260 && !thapMan ? -45 : 0 : r.height >= 70 ? -85 : hep ? -75 : -60}%)`; if (v.cho !== cho) v.e.style.transform = v.cho = cho; // chi ghi khi doi cho
    }
  }
  // Mot vong lap cho ca chip va so: chip con thieu phong dan (vao giua van thi day trong khoang 1 giay), so chay muot toi dich
  function chay(nay) {
    raf = 0;
    const dt = Math.min(100, truoc ? nay - truoc : 16); truoc = nay;
    let con = false;
    for (const v of o.values()) {
      if (v.dong && v.r) {
        const thieu = v.can - v.chip.length - v.bayCho;
        if (thieu > 0) {
          con = true;
          v.du += thieu * Math.min(1, dt / 230);
          for (; v.du >= 1; v.du--) {
            const p = choMoi(v); if (!p) { v.can = 0; break; }
            if (tinh() || dang2.length >= TOI_DA()) dap(v, p); else phong(v, p, v.tu_cho?.());
          }
        }
      }
      if (v.hien !== v.dich) {
        const t = tinh() ? 1 : Math.max(0, Math.min(1, (nay - v.t0) / v.dur)); // nay cua khung hinh co the som hon t0
        v.hien = t >= 1 ? v.dich : v.tu + (v.dich - v.tu) * t;
        // chu so doi moi 130 ms (may yeu 250 ms): du mat thay cot cuon, khong ton moi khung
        if (t >= 1 || nay - v.veLuc >= (nhe() ? 250 : 130)) { v.veLuc = nay; vietSo(v, v.gonLai ? gon(Math.round(v.hien)) : fmt(Math.round(v.hien))); }
        con = true;
      }
    }
    veBay(nay);
    if (con || dang2.length || vet.length || daVe.length) raf = requestAnimationFrame(chay); else truoc = 0;
  }
  // tong: { cua: so chip }; tu(k): diem xuat phat cua chip moi dat vao cua k; day(k): do day cua dong chip 0..1; tienDo: 0..1 trong thoi gian dat
  function tong(t, tu, nguoiCua, day, tienDo = 0) {
    if (!lop) return;
    for (const [k, v] of o) if (!t[k]) { boCua(v); o.delete(k); }
    let tang1 = false;
    for (const [k, so] of Object.entries(t)) {
      let v = o.get(k);
      if (!v) {
        if (!so) continue;
        const e = document.createElement('span'); e.className = 'hu-tong'; e.dataset.cua = k; e.innerHTML = `<span class="hu-chong"></span><span class="hu-cot"><u class="od-loe"></u><b></b>${window.cuocAo ? '<small></small>' : ''}</span>`; lop.append(e);
        o.set(k, v = { e, k, so: e.querySelector('b'), loe: e.querySelector('.od-loe'), nho: e.querySelector('small'), chong: e.firstChild, hien: 0, dich: 0, tu: 0, t0: 0, dur: 1000, veLuc: 0, luc: 0, moi: true, can: 0, bayCho: 0, du: 0 });
      }
      const nguoiO = nguoiCua?.(k), chuNguoi = nguoiO ? `${fmt(nguoiO)} người` : '';
      if (v.nho) datChu(v.nho, chuNguoi);
      if (!v.dong) taoDong(v);
      if (v.dong) v.can = canChip(v, day?.(k));
      if (so === v.dich) { if (v.dong) v.can = canChip(v, day?.(k)); continue; }
      const truocSo = v.dich, tang = so > v.dich, nay = performance.now(); v.dich = so; v.tu = v.hien; v.t0 = nay; v.dur = v.moi ? 1000 : 420; v.moi = false;
      if (v.dong) { v.can = canChip(v, day?.(k)); v.tu_cho = () => tu(k); }
      const bacSo = Math.max(1, Math.min(8, Math.floor(Math.log10(so || 1)) + (so / 10 ** Math.floor(Math.log10(so || 1)) >= 5 ? 1 : 0)));
      if (!v.dong && v.chong.childElementCount !== bacSo) v.chong.innerHTML = '<i></i>'.repeat(bacSo);
      if (!tang) continue;
      tang1 = true;
      const r = khung(oCua(k));
      // O khong co dong chip (ni ve bang SVG, o thap): van co vai dong bay vao
      if (!v.dong && r && nay - v.luc > 340 && !tinh()) { v.luc = nay; luot(v, giua(r), tu(k)); }
      // Tang manh (hoac don cuoi van): so nay phong to, loe vang, ban xu
      if (!tinh() && nay - (v.nayLuc ?? 0) > 520 && (so - truocSo > so * .07 || tienDo > .6)) {
        v.nayLuc = nay;
        v.so.animate([{ transform: 'scale(1)' }, { transform: `scale(${tienDo > .75 ? 1.24 : 1.15})`, offset: .3 }, { transform: 'scale(1)' }], { duration: 360, easing: 'ease-out' });
        if (!nhe()) { v.loe.animate([{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)', offset: .3 }, { opacity: 0, transform: 'scale(1.3)' }], { duration: 480 }); const b = v.so.getBoundingClientRect(); if (b.width) banXu(b.left + b.width / 2, b.top + b.height / 2); }
      }
    }
    // Mau doi theo nhip: vang, cam nong, do ruc khi sap khoa
    const nhip = tienDo >= .82 ? '2' : tienDo >= .5 ? '1' : '0';
    if (lop.dataset.nhip !== nhip) lop.dataset.nhip = nhip;
    // Tieng xu, dap dan hon ve cuoi
    if (tang1 && tienDo > 0 && tienDo < 1 && !document.hidden) { const nay = performance.now(); if (nay - tiengLuc > 900 - 600 * tienDo) { tiengLuc = nay; window.sfx?.('chip'); } }
    datCho(); raf ||= requestAnimationFrame(chay);
  }
  function boCua(v) { dang2 = dang2.filter(q => q.v !== v); v.e.remove(); v.dong?.remove(); }
  // Mo lai tab: so chay tiep tu cho dang hien toi muc moi trong 1 giay
  addEventListener('visibilitychange', () => { if (document.hidden || !lop) return; const nay = performance.now(); truoc = 0; for (const v of o.values()) { v.tu = v.hien; v.t0 = nay; v.dur = 1000; } raf ||= requestAnimationFrame(chay); });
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
    const moiCua = Object.entries(window.cuocAo?.cua(id) ?? {}), chinh = moiCua.filter(([, he]) => he >= .4); // chi doan cua chinh, khong doan cua phu hiem trung
    const tat = (chinh.length ? chinh : moiCua).map(([k]) => k);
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
  const don = () => { if (!lop) return; xoaDoan(); for (const v of o.values()) boCua(v); o = new Map(); dang2 = []; vet = []; lop.dataset.nhip = '0'; raf ||= requestAnimationFrame(chay); lop.querySelectorAll('.hu-an, .hu-noi').forEach(e => e.remove()); };
  window.bcHieuUng = { mo, dong, doan, tong, dem, ketQua, don, datCho, noi, bay, datChu };
})();
