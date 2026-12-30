// Chi ban DEV, man ngang: khung chung cho cac tro quay (canh kin man, nut Quay tron goc phai duoi, o tien thang o day, linh vat cu dong hai ben).
// Chi xep lai phan da co cua tung tro (id va lop giu nguyen nen g/*.js va g/choi.js chay y nhu cu). Khong dung toi ket qua, ti le, cach tra.
// Cho gan cho tep khac: #skfHu (hang tren, trong), .skf-giua (khung chua guong quay, position:relative), su kien 'skf:ve' tren #dlg sau moi lan dung khung.
(() => {
  const ANH_GOC = 'assets/generated/';
  const BAN = 'dealer/lop/nguoi', AO = 'nguoichia/lop/nguoi', RONG = 'rongbien/lop/nv1', PHUONG = 'linhthu/lop/phuong';
  // [ben trai, ben phai]
  const TRO = {
    denlong: [AO, PHUONG], trungthu: [PHUONG, BAN], thantai: [BAN, RONG], khongoc: [RONG, PHUONG], vuontrai: [AO, PHUONG],
    caoboi: [BAN, PHUONG], movang: [AO, RONG], rongbien: [PHUONG, RONG], xuongkeo: [BAN, PHUONG],
  };
  // Bo phan cu dong rieng, toa do theo phan cua anh: c tam vung, r ban kinh, p khop, a goc xoay (rad), f nhip (Hz), g lech pha, x/y truot
  const P = (cx, cy, r, px, py, a, f, g = 0, x = 0, y = 0) => ({ cx, cy, r, px, py, a, f, g, x, y });
  const XUONG = {
    [RONG]: { quay: 1, phan: [ // quay: rong quay dau sang phai, dat ben phai thi lat lai
      P(.76, .33, .25, .69, .50, .11, .42), P(.10, .34, .27, .17, .62, .17, .55, 2), P(.89, .66, .17, .71, .62, .2, .8, 1),
      P(.63, .78, .17, .61, .64, .13, .8, 3.4), P(.27, .77, .2, .29, .60, .11, .8, 5), P(.40, .46, .27, .40, .46, 0, .42, 1.5, 0, .016)] },
    [BAN]: { phan: [P(.50, .18, .25, .50, .39, .06, .23), P(.22, .86, .22, .23, .55, .06, .34, 1), P(.86, .90, .2, .80, .56, .06, .5, 2.6),
      P(.50, .50, .42, .50, .50, 0, .27, 0, 0, .007), P(.30, .40, .16, .40, .15, .035, .3, 4)] },
    [AO]: { phan: [P(.50, .21, .27, .50, .43, .06, .22), P(.54, .86, .22, .52, .80, .07, .6, 1, .008, .012), P(.22, .72, .2, .29, .50, .045, .34, 2),
      P(.80, .72, .2, .73, .50, .045, .34, 4), P(.50, .52, .42, .50, .52, 0, .27, 0, 0, .007), P(.33, .46, .16, .40, .2, .035, .3, 4)] },
  };
  const yen = () => !!w.calm || !!window.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
  const ngang = window.matchMedia('(orientation:landscape) and (min-width:600px)');
  const nap = {};
  const anh = f => nap[f] ||= new Promise((ok, hong) => { const i = new Image(); i.onload = () => ok(i); i.onerror = hong; i.src = `${ANH_GOC}${f}.webp`; });

  // ---- Linh vat: luoi tam giac ve bang WebGL, moi bo phan keo dinh luoi quanh khop cua no ----
  const N = 36;
  function roiAnh(cv, img, xuong) {
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
    if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, 'attribute vec2 p,t;varying vec2 v;void main(){v=t;gl_Position=vec4(p.x*2.-1.,1.-p.y*2.,0,1);}'));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D s;varying vec2 v;void main(){gl_FragColor=texture2D(s,v);}'));
    gl.linkProgram(pr); gl.useProgram(pr);
    const goc = new Float32Array((N + 1) * (N + 1) * 2), dinh = new Float32Array(goc.length), chi = [];
    for (let j = 0, k = 0; j <= N; j++) for (let i = 0; i <= N; i++, k += 2) { goc[k] = i / N; goc[k + 1] = j / N; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; chi.push(a, a + 1, b, a + 1, b + 1, b); }
    const dem = (loai, du, kieu) => { const b = gl.createBuffer(); gl.bindBuffer(loai, b); gl.bufferData(loai, du, kieu); return b; };
    const thuoc = ten => { const l = gl.getAttribLocation(pr, ten); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); };
    dem(gl.ARRAY_BUFFER, goc, gl.STATIC_DRAW); thuoc('t');
    const bp = dem(gl.ARRAY_BUFFER, goc, gl.DYNAMIC_DRAW); thuoc('p');
    dem(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(chi), gl.STATIC_DRAW);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // Trong so moi dinh tinh mot lan
    const nang = xuong.phan.map(b => Float32Array.from({ length: goc.length / 2 }, (_, i) => {
      const d = Math.hypot(goc[2 * i] - b.cx, goc[2 * i + 1] - b.cy) / b.r, u = Math.min(1, Math.max(0, (1 - d) / .6));
      return u * u * (3 - 2 * u);
    }));
    return (t, manh) => {
      dinh.set(goc);
      xuong.phan.forEach((b, n) => {
        const s = Math.sin(t * 6.2832 * b.f + b.g), a = b.a * s * manh, c = Math.cos(a), si = Math.sin(a), tl = nang[n];
        for (let i = 0; i < tl.length; i++) {
          const k = tl[i]; if (!k) continue;
          const x = goc[2 * i] - b.px, y = goc[2 * i + 1] - b.py;
          dinh[2 * i] += k * (x * c - y * si - x + b.x * s * manh);
          dinh[2 * i + 1] += k * (x * si + y * c - y + b.y * s * manh);
        }
      });
      // chua le 4% de phan vung khong bi cat mep khung
      for (let i = 0; i < dinh.length; i++) dinh[i] = dinh[i] * .92 + .04;
      gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bindBuffer(gl.ARRAY_BUFFER, bp); gl.bufferSubData(gl.ARRAY_BUFFER, 0, dinh);
      gl.drawElements(gl.TRIANGLES, chi.length, gl.UNSIGNED_SHORT, 0);
    };
  }

  let vatDs = [], raf = 0, lanVe = 0, vui = false, luc = 0, dongHo = 0;
  function dungVat() { cancelAnimationFrame(raf); raf = 0; vatDs = []; lanVe++; }
  const kho = {}; // moi linh vat chi dung mot lan: Than Tai, Kho Ngoc ve lai ca cua so moi van
  const chay = v => { vatDs.push(v); if (!raf && !yen()) raf = requestAnimationFrame(khung); };
  async function taoVat(o, f, phai) {
    const cu = kho[f + phai];
    o.dataset.vat = f.split('/')[0];
    if (cu) { o.append(cu.cv); return chay(cu); }
    const lan = lanVe, img = await anh(f).catch(() => null);
    if (!img || lan !== lanVe || !o.isConnected) return;
    const cv = document.createElement('canvas'), chim = f === PHUONG, xuong = XUONG[f];
    const cao = chim ? 365 / 370 : img.height / img.width;
    cv.width = chim ? 370 : Math.min(720, img.width); cv.height = Math.round(cv.width * cao);
    if (phai && xuong?.quay) cv.classList.add('lat');
    o.append(cv);
    let ve;
    if (chim) { // to anh 40 khung: canh, dau, duoi cu dong that
      const c = cv.getContext('2d');
      ve = t => { const i = Math.floor(t / 2.4 * 40) % 40; c.clearRect(0, 0, 370, 365); c.drawImage(img, i % 8 * 370, Math.floor(i / 8) * 365, 370, 365, 0, 0, 370, 365); };
      if (phai) cv.classList.add('lat');
    } else ve = roiAnh(cv, img, xuong);
    if (!ve) { cv.replaceWith(img.cloneNode()); return; }
    ve(0, 1); chay(kho[f + phai] = { cv, ve });
  }
  function khung(ms) {
    raf = 0;
    if (!$('dlg').open || !vatDs.length) return;
    if (ms - luc >= 30) { // ~30 hinh/giay
      dongHo += Math.min(100, ms - luc) / 1000 * (vui ? 2.1 : 1); luc = ms;
      if (!yen()) for (const v of vatDs) if (v.cv.isConnected) v.ve(dongHo, vui ? 1.9 : 1);
    }
    raf = requestAnimationFrame(khung);
  }

  // ---- Xep khung ----
  const tao = (lop, the = 'div') => { const e = document.createElement(the); e.className = lop; return e; };
  const nut = (lop, chu, nhan) => { const e = tao(lop, 'button'); e.type = 'button'; e.textContent = chu; if (nhan) e.setAttribute('aria-label', nhan); return e; };
  const BANG = { thantai: '.tn-may', khongoc: '.nc-may', vuontrai: '#vtBoard', denlong: '#slBoard', trungthu: '#slBoard' };
  const O_THANG = '#slWin,#qyWin,#vtWin';
  let tienThang = 0; // Than Tai, Kho Ngoc: tien thang cua van vua dien
  const tro = () => (/(?:^| )g-(\w+)/.exec($('dlg').className) || [])[1];

  // Muc dat -/+: bam dung nut chip co san cua tro
  const chipDs = () => [...$('body').querySelectorAll('.chips button:not([data-tu])')];
  function doiMuc(huong) {
    const ds = chipDs(), so = ds.map(b => +b.dataset.stake);
    const i = huong > 0 ? so.findIndex(x => x > stake) : so.length - 1 - [...so].reverse().findIndex(x => x < stake);
    if (i >= 0 && i < ds.length) ds[i].click();
  }

  function soDuong() { // Than Tai: trang luat co hinh 5 duong
    if (typeof TN_DUONG === 'undefined') return '';
    return `<div class="skf-duong">${TN_DUONG.map((l, i) => `<span><svg viewBox="0 0 30 30" aria-hidden="true">${Array.from({ length: 9 }, (_, o) => `<rect x="${o % 3 * 10 + 1}" y="${Math.floor(o / 3) * 10 + 1}" width="8" height="8" rx="2" fill="${l.includes(o) ? '#ffd23e' : '#ffffff22'}"/>`).join('')}</svg>${i + 1}</span>`).join('')}</div>`;
  }

  function xep() {
    const dlg = $('dlg'), body = $('body'), id = tro();
    if (!TRO[id] || !ngang.matches) return;
    const goc = body.querySelector(':scope>.qy') || body, bang = goc.querySelector(BANG[id] || '#qyBoard'), act = goc.querySelector('#act');
    if (!bang || !act || goc.querySelector(':scope>.skf-san')) return;
    dungVat();
    const q = s => goc.querySelector(`:scope>${s}`);
    const tren = tao('skf-tren'), san = tao('skf-san'), giua = tao('skf-giua'), trai = tao('skf-vat trai'), phai = tao('skf-vat phai');
    const day = tao('skf-day'), loi = tao('skf-loi'), goc2 = tao('skf-nut'), ngan = tao('skf-luat'), hu = tao('skf-hu');
    hu.id = 'skfHu';
    trai.setAttribute('aria-hidden', 'true'); phai.setAttribute('aria-hidden', 'true');
    const h2 = q('h2'), bal = q('p[class$="-bal"]') || (q('h2')?.nextElementSibling?.matches('p') ? q('h2').nextElementSibling : null);
    tren.append(...[h2, bal, hu].filter(Boolean));
    giua.append(bang); san.append(trai, giua, phai);

    // Hang day: muc dat -/+, o tien thang
    const muc = tao('skf-muc'), tru = nut('skf-pm', '−', 'Giảm mức đặt'), cong = nut('skf-pm', '+', 'Tăng mức đặt'), so = nut('skf-so', '', 'Tự đặt số chip');
    const chips = q('.chips');
    muc.append(tru, so, cong); if (chips) muc.append(chips);
    const thang = tao('skf-thang'); thang.innerHTML = '<small>Tiền thắng</small><b>0</b>';
    day.append(muc, thang);
    const veMuc = () => {
      const tu = chips?.querySelector('[data-tu]'), khoa = !!tu?.disabled || act.disabled || !!body.inert;
      // chi ghi khi doi: khung nay dang duoc theo doi, ghi lai y cu la lap vo tan
      const chu = `<small>Mức đặt</small><b>${fmt(stake)}</b>`;
      if (so.dataset.v !== chu) so.innerHTML = so.dataset.v = chu;
      for (const b of [tru, cong, so]) if (b.disabled !== khoa) b.disabled = khoa;
    };
    tru.onclick = () => doiMuc(-1); cong.onclick = () => doiMuc(1); so.onclick = () => chips?.querySelector('[data-tu]')?.click();

    // Goc phai duoi: nut Quay tron; giu lau de mo Tu quay
    const nhanh = goc.querySelector('[id$="Fast"]'), auto = goc.querySelector('[id$="Auto"]'), btns = act.parentElement === goc ? null : act.parentElement;
    const dung = nut('skf-dung', 'Dừng', 'Hiện kết quả ngay');
    act.classList.add('skf-quay');
    const phu = tao('skf-phu'); phu.append(...[nhanh, auto].filter(Boolean));
    goc2.append(phu, act, dung);
    if (btns) btns.hidden = true;
    dung.onclick = () => bang.onclick?.(new MouseEvent('click'));
    let giu = 0, daGiu = false;
    if (auto) {
      act.title = 'Giữ để tự quay';
      goc2.insertAdjacentHTML('beforeend', '<small class="skf-meo">Giữ để tự quay</small>');
      act.addEventListener('pointerdown', () => { daGiu = false; clearTimeout(giu); giu = setTimeout(() => { if (!act.disabled && !auto.disabled) { daGiu = true; auto.click(); } }, 550); });
      for (const k of ['pointerup', 'pointerleave', 'pointercancel']) act.addEventListener(k, () => clearTimeout(giu));
      act.addEventListener('click', e => { if (daGiu) { daGiu = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
      act.addEventListener('contextmenu', e => e.preventDefault());
    }

    // Loi nhan, phep tinh
    loi.append(...['.msg', '.tq-tinh', '.tq-cau'].map(q).filter(Boolean));

    // Ngan luat va bang tra
    const mo = nut('skf-mo', '?', 'Luật và bảng trả thưởng'), dong = nut('skf-dong', '×', 'Đóng bảng luật');
    ngan.hidden = true; ngan.setAttribute('role', 'region'); ngan.setAttribute('aria-label', 'Luật và bảng trả thưởng');
    ngan.append(dong);
    const tq = q('.tq');
    for (const e of [...goc.children]) if (e !== tq && e !== btns) ngan.append(e);
    ngan.querySelectorAll('details').forEach(d => { d.open = true; });
    if (id === 'thantai') ngan.insertAdjacentHTML('beforeend', soDuong());
    mo.onclick = () => { ngan.hidden = !ngan.hidden; }; dong.onclick = () => { ngan.hidden = true; };

    goc.append(tren, san, loi, day, goc2, mo, ngan);
    if (tq) goc.append(tq);
    dlg.classList.add('skf');
    dlg.style.setProperty('--skf-nen', `url("${new URL(`${ANH_GOC}${id}/lop/nen.webp`, document.baseURI).href}")`);

    // Guong quay to het cho con lai, giu dung ti le
    const vua = () => {
      if (!giua.isConnected) return;
      const W = giua.clientWidth, H = giua.clientHeight;
      if (!W || !H) return;
      let rong = Math.min(W, H * 1.5);
      for (let i = 0; i < 4; i++) {
        bang.style.setProperty('width', `${Math.floor(rong)}px`, 'important');
        const cao = bang.offsetHeight; if (!cao) return;
        const moi = Math.min(W, rong * H / cao);
        if (Math.abs(moi - rong) < 2 && cao <= H) break;
        rong = moi;
      }
    };
    new ResizeObserver(vua).observe(giua); vua();

    // Theo doi: khoa nut, o trung, tien thang
    const bThang = thang.querySelector('b'), nguon = goc.querySelector(O_THANG);
    const soat = () => {
      veMuc();
      const dang = !!(act.disabled && !!bang.onclick && (typeof slBusy !== 'undefined' && slBusy || typeof qyBusy !== 'undefined' && qyBusy || typeof vtBusy !== 'undefined' && vtBusy));
      if (dung.hidden === !!dang) dung.hidden = !dang;
      goc2.classList.toggle('dang', dang);
      const chay = !!body.inert || body.classList.contains('busy');
      const n = nguon ? nguon.textContent : chay ? '…' : fmt(tienThang);
      if (bThang.textContent !== n) bThang.textContent = n;
      thang.classList.toggle('co', !['0', '…', ''].includes(n));
      const trung = !chay && !!bang.querySelector('.got,.vt-c.trung');
      if (trung !== vui) { vui = trung; dlg.classList.toggle('skf-vui', trung); }
    };
    const theo = new MutationObserver(() => { if (!giua.isConnected) return theo.disconnect(); soat(); });
    theo.observe(body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'disabled', 'inert'] });
    soat();
    taoVat(trai, TRO[id][0], false); taoVat(phai, TRO[id][1], true);
    dlg.dispatchEvent(new CustomEvent('skf:ve', { detail: { tro: id } }));
  }

  function don() {
    const dlg = $('dlg');
    dungVat(); vui = false; dlg.classList.remove('skf', 'skf-vui'); dlg.style.removeProperty('--skf-nen');
  }

  // Than Tai va Kho Ngoc khong co o Thang: lay dung so van da chot luc dien lai
  if (typeof tnDien === 'function') { const g = tnDien; tnDien = (v, bet) => { tienThang = v.total; g(v, bet); }; }
  if (typeof ncDien === 'function') { const g = ncDien; ncDien = (r, bet) => { tienThang = r.total; g(r, bet); }; }

  const soat = () => { const id = tro(); if (!TRO[id]) { if ($('dlg').classList.contains('skf')) don(); return; } xep(); };
  new MutationObserver(soat).observe($('body'), { childList: true, subtree: true });
  $('dlg').addEventListener('close', () => { don(); tienThang = 0; });
  ngang.addEventListener?.('change', soat);
  soat();
})();
