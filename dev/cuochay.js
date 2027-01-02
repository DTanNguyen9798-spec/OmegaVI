// Chi ban DEV: lop hieu ung cuoc dung chung cho moi tro co dat cuoc bang chip (hang chip .chips / .bc-chip): vien den chay, o cua tho va quet sang,
// nut dat quet sang, "Ban dat" to ro tren cua cua minh, chip to bay vao, dem nguoc gap dan, cua thang bung sang SAU khi da mo.
// Chi ve: so doc tu cuoc dang co, khong dung toi vi, ket qua hay ti le. Lop phu nam ngoai #body, khong nhan cu cham, khong doi bo cuc.
(() => {
  const dlg = $('dlg'), body = $('body');
  if (!dlg || !body || typeof PLAY !== 'object' || !window.MutationObserver) return;
  const CUA = '[data-bcc],[data-bn],[data-sb],[data-xd],[data-bc],[data-dt]';
  const NUT = ['tai', 'xiu', 'shake', 'deal', 'start', 'sail', 'act', 'loDo', 'dtGo', 'vqQuay', 'pdChia', 'ltGo', 'ctMua', 'bnGo', 'sbshake', 'knspin', 'dvFly', 'kbGo', 'pb-vao'].map(i => '#' + i).join();
  const gon = v => v < 1e4 ? fmt(v) : v < 1e6 ? `${fmt(Math.floor(v / 100) / 10)}k` : v < 1e9 ? `${fmt(Math.floor(v / 1e5) / 10)}tr` : `${fmt(Math.floor(v / 1e8) / 10)}tỷ`;
  const tong = o => Object.values(o).reduce((a, b) => a + (+b || 0), 0);
  const tinh = () => !!w.calm || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate;
  const nhe = () => document.documentElement.dataset.dohoa === 'nhe';
  const troNay = () => /(?:^| )g-(\w+)/.exec(dlg.className)?.[1] ?? '';
  const khoaCua = e => e.dataset.bcc ?? e.dataset.bn ?? e.dataset.sb ?? e.dataset.xd ?? e.dataset.bc ?? e.dataset.dt;

  const lop = document.createElement('div'); lop.className = 'ch-lop'; lop.setAttribute('aria-hidden', 'true');
  const o = new Map(), ban = new Map(); // phan tu -> khung phu; khoa cua -> the "Ban dat"
  let tro = '', nho = {}, don = null; // nho: cuoc cua minh luc bat dau dien; don: cuoc mot muc dang o tren ban { so, xong }

  // ----- Cuoc cua chinh minh -----
  function cuaToi(t) {
    const b = window.bcBan?.();
    if (b && b.id === t) return b.cua;
    let c = {};
    if (t === 'baucua' && typeof bets === 'object') c = bets;
    else if (t === 'xocdia' && typeof xdBets === 'object') c = xdBets;
    else if (t === 'sicbo' && typeof sbBets === 'object') c = sbBets;
    else if (t === 'duathu' && typeof dtBets === 'object') c = dtBets;
    else if (typeof bnBets === 'object' && bnBets[t]) c = bnBets[t];
    if (tong(c)) return (nho = { ...c });
    return body.inert ? nho : (nho = {}); // dang dien: giu cho toi khi mo xong
  }

  // ----- Khung phu len o cua, nut dat -----
  function thay(e, khung) { // chi ve o dang thay trong man
    const r = e.getBoundingClientRect();
    return r.width > 4 && r.height > 4 && r.bottom > Math.max(0, khung.top) + 4 && r.top < Math.min(innerHeight, khung.bottom) - 4 ? r : null;
  }
  const dat1 = (e, r, sv) => { const cho = `${r.left}|${r.top}|${r.width}|${r.height}`; if (sv.cho !== cho) { sv.cho = cho; Object.assign(e.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' }); } };
  function khungO(el, r, kieu) {
    let v = o.get(el);
    if (!v) {
      const e = document.createElement('div'), s = getComputedStyle(el);
      e.innerHTML = '<div class="ch-cat"><i class="ch-den tren"></i><i class="ch-den duoi"></i><i class="ch-quet"></i></div><i class="ch-tho"></i>';
      e.style.borderRadius = s.borderRadius; if (s.clipPath !== 'none') e.firstChild.style.clipPath = s.clipPath;
      lop.prepend(e); o.set(el, v = { e, tre: -(o.size * .37) % 2.4 });
      e.style.setProperty('--tre', v.tre + 's');
    }
    const cls = 'ch-o ' + kieu; if (v.e.className !== cls && !/ch-an|ch-tat/.test(v.e.className)) v.e.className = cls;
    dat1(v.e, r, v);
    return v;
  }
  // Nhan tien cua minh: gon (mot dong xu + so), mau tuong phan theo ban (cuochay.css), dat vao cho trong cua o: khong de len ten cua, ti le hay so cua ca ban
  function theBan(k, so, el, r, chu_) {
    let v = ban.get(k);
    if (!v) {
      const e = document.createElement('div'); e.className = 'ch-ban';
      e.innerHTML = '<span class="ch-chong"></span><span class="ch-so"><b></b></span>';
      lop.append(e); ban.set(k, v = { e, so: 0, o: null });
    }
    v.el = el; v.r = r;
    const nhoO = innerHeight <= 500 || innerWidth <= 560 || r.width < 90 || r.height < 64;
    v.e.classList.toggle('nho', nhoO);
    const to = Math.min(r.width < 70 ? 12 : nhoO ? 14 : 19, 14 + 1.5 * Math.max(0, Math.log10(so) - 1)), rong = Math.max(46, r.width) - (nhoO ? 14 : 30);
    const chu = fmt(so).length * to * .6 <= rong ? fmt : gon;
    v.e.lastChild.lastChild.style.fontSize = Math.max(10, Math.min(to, rong / (chu(so).length * .6))) + 'px';
    if (so !== v.so) {
      const tang = so > v.so, tu = v.so; v.so = so;
      v.e.firstChild.innerHTML = `<img src="${chipAnh(so)}" alt="">`;
      v.e.dataset.chu = chu(so);
      chay(v.e.lastChild.lastChild, tu, so, chu);
      if (tang) { bayChip(v.e); nay(v.e.lastChild); }
    } else if (v.e.dataset.chu !== chu(so)) { v.e.dataset.chu = chu(so); v.e.lastChild.lastChild.textContent = chu(so); }
  }
  // Cac vung chu tren man (ten cua, ti le, so cua ca ban): nhan cua minh phai ne
  function vungChu() {
    const ra = [], r = document.createRange(), di = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    for (let n; (n = di.nextNode());) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest('.rh-chu, .sr, [hidden]') || getComputedStyle(p).visibility === 'hidden') continue;
      const chu = p.ownerSVGElement && p.closest('text'); let l;
      if (chu) l = [chu.getBoundingClientRect()]; else { r.selectNodeContents(n); l = r.getClientRects(); }
      for (const q of l) if (q.width > 1 && q.height > 1) ra.push([q, 6]);
    }
    for (const e of dlg.querySelectorAll('.hu-tong:not([hidden]) .hu-cot, .ch-gio:not([hidden])')) { const q = e.getBoundingClientRect(); if (q.width) ra.push([q, 4]); }
    return ra;
  }
  const chong = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  function datCho() {
    if (!ban.size) return;
    const vung = vungChu();
    for (const v of ban.values()) {
      const r = v.r, w_ = v.e.offsetWidth, h = v.e.offsetHeight;
      if (!w_) continue;
      const cham = (x, y) => {
        const q = { left: x, top: y, right: x + w_, bottom: y + h };
        let d = 0; for (const [c, nang] of vung) d += chong(q, c) * nang;
        d += (w_ * h - chong(q, r)) * 2; // thoi ra ngoai o
        const trung = document.elementFromPoint(x + w_ / 2, Math.max(r.top + 1, Math.min(r.bottom - 1, y + h / 2)));
        if (trung && !v.el.contains(trung)) d += w_ * h * 5; // o cong (ni Baccarat): khong duoc sang o ben
        return d;
      };
      let tot = null;
      // Giu cho cu neu van sach, khoi nhay qua nhay lai
      if (v.o) { const x = r.left + v.o[0] * (r.width - w_), y = r.top + v.o[1] * (r.height - h); if (cham(x, y) < w_ * h * .3) tot = [x, y]; }
      if (!tot) {
        let it = Infinity, i = 0;
        for (const fy of [1, .82, .64, .46, .28, 0, 1.12, -.12]) for (const fx of [.5, .2, .8, 0, 1, .35, .65]) {
          const x = r.left + fx * (r.width - w_), y = r.top + fy * (r.height - h), d = cham(x, y) + i++;
          if (d < it) { it = d; tot = [x, y]; v.o = [fx, fy]; }
        }
      }
      const c = `translate(${Math.round(Math.max(2, Math.min(innerWidth - w_ - 2, tot[0])))}px,${Math.round(Math.max(2, Math.min(innerHeight - h - 2, tot[1])))}px)`;
      if (v.cho !== c) v.e.style.transform = v.cho = c;
    }
  }
  // So chay tu cu len moi; so cuoi luon la so that
  function chay(e, a, b, chu) {
    if (tinh() || b < a) { e.textContent = chu(b); e.dataset.so = b; return; }
    const t0 = performance.now(); e.dataset.so = b;
    const buoc = t => { if (!e.isConnected || e.dataset.so !== String(b)) return; const u = Math.min(1, Math.max(0, t - t0) / 420); e.textContent = chu(Math.round(a + (b - a) * u)); if (u < 1) requestAnimationFrame(buoc); };
    requestAnimationFrame(buoc); setTimeout(() => { if (e.dataset.so === String(b)) e.textContent = chu(b); }, 500);
  }
  const nay = e => { if (!tinh()) e.animate([{ scale: 1.45 }, { scale: .94, offset: .65 }, { scale: 1 }], { duration: 330, easing: 'ease-out' }); };
  // Chip to bay tu chip dang chon vao the
  function bayChip(den) {
    if (tinh() || nhe()) return;
    const tu = document.querySelector('#body .bc-chip [aria-pressed=true]') ?? document.querySelector('#body .chips [aria-pressed=true]');
    const a = tu?.getBoundingClientRect(); if (!a?.width) return;
    requestAnimationFrame(() => {
      const b = den.getBoundingClientRect(); if (!b.width) return;
      for (let i = 0; i < 3; i++) {
        const c = document.createElement('img'), x = a.left + a.width / 2, y = a.top + a.height / 2, u = b.left + b.width / 2 + (i - 1) * 7, v = b.top + b.height / 2;
        c.className = 'ch-chip'; c.src = chipAnh(); c.alt = ''; lop.append(c);
        const h = c.animate([{ transform: `translate(${x}px,${y}px) scale(.8)`, opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${(x + u) / 2}px,${Math.min(y, v) - 60}px) scale(1.35) rotate(200deg)`, offset: .55 }, { transform: `translate(${u}px,${v}px) scale(.9) rotate(360deg)`, opacity: 1 }], { duration: 400, delay: i * 55, easing: 'ease-in-out', fill: 'both' });
        h.onfinish = () => c.remove();
      }
    });
  }
  // Cuoc mot muc (chia bai, quay...): ghi o dong "Chip" dau tro
  function theDon(so) {
    const p = body.querySelector('h2 + p'), cu = body.querySelector('.ch-dat');
    if (!so || !p) return cu?.remove();
    if (cu && cu.dataset.so === String(so)) return;
    cu?.remove();
    const e = document.createElement('span'); e.className = 'ch-dat'; e.dataset.so = so;
    e.innerHTML = `<img src="${chipAnh(so)}" alt=""><b>${fmt(so)}</b>`;
    e.setAttribute('aria-label', `Bạn đặt ${fmt(so)}`);
    p.append(e); nay(e);
  }

  // Ban chung: dong ho giua ban (do khi sap khoa) va chu bao pha. Chi doc pha va so giay cua ban
  const gio = document.createElement('b'); gio.className = 'ch-gio'; const gioSo = gio.appendChild(document.createElement('i')); lop.append(gio); // vo giu vi tri, ruot moi nay (scale ngoai se keo lech translate)
  let phaCu = '';
  function dongHo(b, dsCua, khung, t2) {
    const pha = b?.pha ?? '';
    if (pha !== phaCu) {
      const chu = pha === 'dat' && phaCu ? 'Mở cược' : pha === 'khoa' ? 'Khóa cược' : pha === 'mo' ? 'Kết quả' : '';
      phaCu = pha;
      lop.querySelector('.ch-pha')?.remove();
      if (chu) {
        const e = document.createElement('strong'); e.className = 'ch-pha ' + pha; e.textContent = chu; lop.append(e);
        e.style.top = Math.max(60, Math.min(innerHeight - 120, khung.top + khung.height * .3)) + 'px'; setTimeout(() => e.remove(), 1300);
      }
    }
    const rs = pha === 'dat' ? dsCua.map(e => thay(e, khung)).filter(Boolean) : [];
    gio.hidden = !rs.length || t2 === 'longho' || t2 === 'baccarat'; // Rong Ho, Baccarat da co dong ho rieng giua ban
    dlg.classList.toggle('ch-cogio', !!rs.length); if (gio.hidden) return;
    // Tai Xiu: dong ho to giua hai cua (tren dia). Tro co dia xuc xac: nam o mep tren dia. Con lai: mep tren cum o cua
    const dia = t2 === 'taixiu' ? null : body.querySelector('.table:has(.cube), .table:has(.plate), .table.xd, .sbtable, .dt-san, .lo-bi, .bn-wheelbox'), rd = dia && thay(dia, khung);
    const trai = Math.min(...rs.map(r => r.left)), phai = Math.max(...rs.map(r => r.right)), tren = Math.min(...rs.map(r => r.top)), duoi = Math.max(...rs.map(r => r.bottom));
    // Dien thoai: hai cua sat nhau, dong ho nam ngay tren mep cua de khong che chu trong o
    const sat = t2 === 'taixiu' && rs.length === 2 && Math.abs(rs[1].left - rs[0].right) < 100;
    const x = rd ? rd.left + rd.width / 2 : (trai + phai) / 2, y = sat ? tren - 34 : rd ? rd.top + Math.min(40, rd.height / 2) : t2 === 'taixiu' ? (tren + duoi) / 2 : Math.max(26, tren);
    gio.classList.toggle('to', t2 === 'taixiu' && !sat);
    const chu = String(b.con); if (gioSo.textContent !== chu) { gioSo.textContent = chu; if (b.con <= 5 && b.con > 0) nay(gioSo); }
    gio.classList.toggle('do', b.con <= 5);
    gio.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)`;
  }
  // Tien chay ve o "Chip" khi thang
  function veVi(tu) {
    if (tinh() || nhe()) return;
    const den = body.querySelector('h2 + p') ?? body.querySelector('.bn-tren') ?? $('chip'), b = den?.getBoundingClientRect(), a = tu.getBoundingClientRect();
    if (!b?.width || !a.width) return;
    for (let i = 0; i < 8; i++) {
      const c = document.createElement('img'), x = a.left + a.width / 2, y = a.top + a.height / 2, u = b.left + b.width / 2, v = b.top + b.height / 2;
      c.className = 'ch-chip'; c.src = chipAnh(500); c.alt = ''; lop.append(c);
      const h = c.animate([{ transform: `translate(${x}px,${y}px) scale(.6)`, opacity: 0 }, { opacity: 1, offset: .15 }, { transform: `translate(${x + (i % 2 ? 50 : -50)}px,${y - 50}px) scale(1.2) rotate(180deg)`, offset: .4 }, { transform: `translate(${u}px,${v}px) scale(.55) rotate(360deg)`, opacity: .9 }], { duration: 620, delay: i * 60, easing: 'ease-in', fill: 'both' });
      h.onfinish = () => c.remove();
    }
  }

  function don0() { o.forEach(v => v.e.remove()); o.clear(); ban.forEach(v => v.e.remove()); ban.clear(); }
  function ve() {
    const t = troNay(), coCuoc = dlg.open && !!(don || body.querySelector('.chips [data-stake], .bc-chip button')); // Xi Dach, Cao Thap, Thuyen an hang chip giua van
    if (t !== tro) { tro = t; nho = {}; if (don && don.tro !== t) don = null; phaCu = ''; don0(); }
    dlg.classList.toggle('cuochay', coCuoc);
    if (!coCuoc) { don0(); theDon(0); gio.hidden = true; dlg.classList.remove('ch-cogio'); return; }
    if (lop.parentNode !== dlg) dlg.append(lop);
    lop.classList.toggle('ch-tinh', tinh()); lop.classList.toggle('ch-nhe', nhe()); dlg.classList.toggle('ch-yen', tinh() || nhe());
    const chung = window.bcBan?.(), con = chung?.id === t && chung.pha === 'dat' ? chung.con : 0;
    lop.classList.toggle('ch-gap1', con > 5 && con <= 10); lop.classList.toggle('ch-gap2', con > 0 && con <= 5);
    const khung = body.getBoundingClientRect(), mine = cuaToi(t), dung = new Set(), coBan = new Set();
    const dsCua = [...body.querySelectorAll(CUA)];
    if (t === 'taixiu') for (const id of ['txt', 'txx']) { const e = $(id); if (e && !e.dataset.bcc) dsCua.push(e); }
    dongHo(chung?.id === t ? chung : null, dsCua, khung, t);
    const nhieu = dsCua.length > 12; // Banh Xe Vinh: chi vien cho cua minh va cua an
    for (const el of dsCua) {
      const k = khoaCua(el) ?? (el.id === 'txt' ? 'tai' : 'xiu'), r = thay(el, khung);
      if (!r) continue;
      const so = +mine[k] || 0;
      if (!so) el.classList.remove('ch-coban');
      if ((!nhieu || so || /ch-an|ch-tat/.test(o.get(el)?.e.className)) && !el.ownerSVGElement) { dung.add(el); khungO(el, r, 'ch-cua' + (so ? ' ch-minh' : '')); }
      if (so && !coBan.has(k)) { coBan.add(k); theBan(k, so, el, r); }
      if (so) el.classList.add('ch-coban'); // an nhan cuoc nho san co cua tro, da co nhan noi
    }
    for (const el of body.querySelectorAll(NUT)) {
      const r = !el.disabled && !el.closest('[inert]') && thay(el, khung);
      if (r) { dung.add(el); khungO(el, r, 'ch-nut'); }
    }
    for (const [el, v] of o) if (!dung.has(el)) { v.e.remove(); o.delete(el); }
    for (const [k, v] of ban) if (!coBan.has(k)) { v.e.remove(); ban.delete(k); }
    datCho();
    if (don?.xong && !body.inert && performance.now() - don.xong > 2600) don = null;
    theDon(coBan.size || tong(mine) ? 0 : don?.so ?? 0);
  }
  let hen = 0;
  const som = () => { hen ||= requestAnimationFrame(() => { hen = 0; ve(); }); };
  new MutationObserver(som).observe(body, { childList: true, subtree: true });
  setInterval(() => { if (dlg.open || lop.parentNode) ve(); }, 250);
  dlg.addEventListener('scroll', som, true); addEventListener('resize', som);

  // ----- Cuoc mot muc: nghe cho tru chip (choi tai may) va cho gui may chu -----
  if (typeof pay === 'function') { const tra = pay; window.pay = n => { const ok = tra(n); if (ok) { don = { so: (don && !don.xong ? don.so : 0) + n, xong: 0, tro: troNay() }; som(); } return ok; }; }
  if (typeof settle === 'function') { const chot = settle; window.settle = (...a) => { chot(...a); if (don) don.xong = performance.now(); }; }
  const may = window.choiMayChu;
  if (may?.dat) {
    const gui = may.dat;
    may.dat = async (t, cuoc, ...a) => {
      const so = cuoc?.cua ? tong(cuoc.cua) : (!cuoc?.viec || cuoc.viec === 'mo') && +cuoc?.muc || 0;
      const r = await gui(t, cuoc, ...a);
      if (r?.ok && so && !cuoc.cua) { don = { so, xong: cuoc.viec ? 0 : performance.now(), tro: t }; som(); }
      return r;
    };
  }

  // ----- Cua thang bung sang: chi sau khi ket qua da lo -----
  function bung(el) {
    const r = thay(el, body.getBoundingClientRect()); if (!r || el.ownerSVGElement) return;
    const v = khungO(el, r, 'ch-cua'); v.e.classList.add('ch-an');
    v.e.insertAdjacentHTML('beforeend', `<i class="ch-no"></i>${r.height >= 70 ? '<b class="ch-thang">Thắng</b>' : ''}`);
    setTimeout(() => { v.e.classList.remove('ch-an'); v.e.querySelectorAll('.ch-no,.ch-thang').forEach(x => x.remove()); }, 2600);
  }
  const hu = window.bcHieuUng;
  if (hu) {
    const kq = hu.ketQua;
    hu.ketQua = (thang, ng) => {
      kq(thang, ng);
      const khung = body.getBoundingClientRect();
      body.querySelectorAll(CUA).forEach(el => {
        if (thang(khoaCua(el))) return bung(el);
        const r = thay(el, khung); if (!r || el.ownerSVGElement) return; // cua thua toi di
        const v = khungO(el, r, 'ch-cua'); v.e.classList.add('ch-tat'); setTimeout(() => v.e.classList.remove('ch-tat'), 2600);
      });
    };
  }
  if (typeof celebrate === 'function') {
    const mung = window.celebrate; // celebrate chi goi khi hoat canh mo da xong
    window.celebrate = (net, bet) => {
      mung(net, bet); if (!(net > 0)) return;
      if (!window.bcBan?.()) body.querySelectorAll('[data-bc].hit,[data-sb].hit,[data-dt].hit,[data-xd].hit,[data-xd].an,.txben.sang').forEach(bung);
      const tu = lop.querySelector('.ch-ban') ?? body.querySelector('.ch-dat') ?? body.querySelector('.table');
      if (tu) veVi(tu);
    };
  }
  window.cuocHay = { ve };
})();
