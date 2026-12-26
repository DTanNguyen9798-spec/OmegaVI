// Tha Bi "dai quan sat dem": bang, dinh sao, bi thuy tinh, o bon mau, duong roi nhanh. Hinh: assets/generated/nguon/thabi_ban.py.
// Chi lo phan nhin: khong dung toi duong roi, so du hay muc tra. Nap sau mini.js (boc PLAY.thabi, thay tbRoi) va g/hanhdong.js.
// Moi truong test dung DOM gia khong ve duoc SVG: khong boc gi ca
if (document.createElementNS) {
  const HINH = 'assets/generated/thabi/lop/', ve = PLAY.thabi, NS = 'http://www.w3.org/2000/svg';
  const oTen = m => m < 1 ? 'o_lam' : m < 3 ? 'o_vang' : m < 10 ? 'o_cam' : 'o_do';
  let vuaRoi = null; // bi vua roi toi o nao (chi de dien cu vao o), lichSu: cac o vua trung cua minh
  const lichSu = [];
  const anh = (ten, x, y, w, h, lop) => { const e = document.createElementNS(NS, 'image'); for (const [k, v] of Object.entries({ href: HINH + ten + '.webp', x, y, width: w, height: h, class: lop || '', preserveAspectRatio: 'none' })) e.setAttribute(k, v); return e; };
  PLAY.thabi = (at, msg, path) => {
    ve(at, msg, path);
    const svg = $('pegs');
    if (!svg) return;
    svg.prepend(anh('bang', 0, 0, 280, 226, 'tb-bang'));
    svg.querySelectorAll('.peg').forEach(p => { p.setAttribute('href', HINH + 'chot.webp'); for (const [k, d] of [['x', -1.5], ['y', -1.5], ['width', 3], ['height', 3]]) p.setAttribute(k, +p.getAttribute(k) + d); });
    const pay9 = TB[tbLv][1];
    svg.querySelectorAll('[data-o]').forEach(g => {
      const k = +g.dataset.o, r = g.querySelector('rect'), t = g.querySelector('text'), m = pay9[k];
      r.replaceWith(anh(oTen(m), r.getAttribute('x'), 198, 28, 22));
      t.textContent = `x${m}`;
      t.setAttribute('class', 'tb-so'); t.removeAttribute('fill'); t.setAttribute('font-size', `${m}`.length > 2 ? 10.5 : 12);
    });
    const bi = $('tbBi').firstElementChild;
    bi.innerHTML = `<circle r="15" class="tb-quang"/><image href="${HINH}bi.webp" x="-10" y="-10" width="20" height="20"/>`;
    $('body').querySelector('h2 + p')?.insertAdjacentHTML('afterend', `<div class="tb-lich" role="img" aria-label="Kết quả gần nhất của bạn">${lichSu.map(m => `<i class="${oTen(m)}">x${m}</i>`).join('')}</div>`);
    if (vuaRoi !== null && at === vuaRoi && !path) { vuaRoi = null; vaoO(svg, at, pay9[at]); }
  };
  // Bi vao o: o lun roi bat lai, so noi len; tu x2 co cot sang, tu x10 co song sang qua cac dinh
  function vaoO(svg, k, m) {
    lichSu.unshift(m); lichSu.length = Math.min(lichSu.length, 8);
    $('body').querySelector('.tb-lich')?.insertAdjacentHTML('afterbegin', `<i class="${oTen(m)} moi">x${m}</i>`);
    $('body').querySelectorAll('.tb-lich i').forEach((e, i) => { if (i >= 8) e.remove(); });
    if (hdTat()) return;
    const g = svg.querySelector(`[data-o="${k}"]`), x = 140 + (k - 4) * 30;
    g.classList.add('tb-lun');
    const cot = m >= 2 ? `<rect class="tb-cot ${oTen(m)}" x="${x - 14}" y="${m >= 10 ? 20 : 108}" width="28" height="${m >= 10 ? 178 : 90}" fill="url(#tbCot)"/>` : '';
    g.insertAdjacentHTML('beforebegin', `<defs><linearGradient id="tbCot" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe9a6" stop-opacity=".85"/><stop offset="1" stop-color="#ffb13c" stop-opacity="0"/></linearGradient></defs>${cot}`);
    svg.insertAdjacentHTML('beforeend', `<text class="tb-noi ${m < 1 ? 'lo' : ''}" x="${Math.max(22, Math.min(258, x))}" y="192">x${m}</text>`);
    if (m >= 10) svg.querySelectorAll('.peg').forEach(p => { p.style.animationDelay = `${(226 - +p.getAttribute('y')) * 2}ms`; p.classList.add('tb-song'); });
  }
  // Canh thang: noi cac dinh sao bi vua cham thanh chom sao; lai vua them sao bang; lai lon thi qua cau pha le moc giua troi dem, co vanh dai va he so
  window.tbCanh = (bac, p, m) => {
    const diem = p.map((k, r) => [140 + (k - r / 2) * 30, r < 8 ? 18 + r * 22 : 200]), to = bac === 3;
    const bang = (x, y, d, i) => `<path class="tb-bang2" style="--i:${i}" d="M${x} ${y}l${-d} ${d * .55}l${d + 1.6} ${-d * .55 + 1.6}Z" fill="#dff3ff"/>`;
    canhVao('#pegs', `<g class="canh tb-canh b${bac}">${CANH_MAU}${to ? '<rect class="canh-man" width="280" height="226" fill="#030a1c"/>' : ''}
      <path class="tb-chom" pathLength="1" d="M${diem.map(q => q.join(' ')).join('L')}"/>${diem.slice(0, 8).map(([x, y], i) => canhSao(x, y, to ? 11 : 9, i)).join('')}
      ${bac > 1 ? [[250, 14, 46], [96, 10, 34], [190, 40, 40], [60, 64, 30], [268, 84, 38], [130, 22, 28]].slice(0, to ? 6 : 3).map(([x, y, d], i) => bang(x, y, d, i)).join('') : ''}
      ${to ? `${canhTia(140, 100, 150, 18)}<circle class="canh-hien" cx="140" cy="100" r="86" fill="url(#canhQ)"/><g class="tb-cau" style="--x:${diem[8][0] - 140}px"><path d="M66 112A76 17 -12 0 1 214 88" class="tb-vanh"/><image href="${HINH}bi.webp" x="96" y="56" width="88" height="88"/><path d="M66 112A76 17 -12 0 0 214 88" class="tb-vanh"/></g>${canhChu('x' + m, 140, 182, 44)}` : ''}</g>`);
  };
  // Duong roi theo day re da chot: hang dau 0,13 s, nhanh dan toi 0,09 s; dinh bi cham loe sang; bi keo duoi sang
  window.tbRoi = (pts, p, xong) => {
    const bi = $('tbBi'), svg = $('pegs'), t0 = performance.now(), moc = [120];
    for (let i = 0; i < 8; i++) moc.push(moc[i] + 130 - 40 * i / 7);
    const het = moc[8], ket = () => { vuaRoi = p[8]; xong(); };
    let raf = 0, cham = -1;
    const hen = setTimeout(ket, het + 60);
    onLeave = () => { cancelAnimationFrame(raf); clearTimeout(hen); hdDon(); };
    hdBoQua(ket);
    const duoi = [1, 2, 3, 4, 5].map(i => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('class', 'tb-duoi'); c.setAttribute('r', 7 - i); c.style.opacity = .55 - i * .09; c.setAttribute('cx', -50); c.setAttribute('cy', -50); svg.insertBefore(c, bi); return c; });
    const vet = [];
    const ve1 = () => {
      const t = performance.now() - t0;
      let x, y, u = 0, i = 0;
      if (t < moc[0]) { x = 140; y = 9 * Math.max(.1, t / moc[0]); }
      else {
        while (i < 7 && t >= moc[i + 1]) i++;
        u = Math.min(1, (t - moc[i]) / (moc[i + 1] - moc[i]));
        if (i > cham) {
          cham = i; window.sfx?.('peg', i / 8);
          const c = svg.querySelector(`[data-c="${i}-${p[i]}"]`);
          if (c) { c.classList.add('cham'); c.setAttribute('href', HINH + 'chotsang.webp'); setTimeout(() => c.setAttribute('href', HINH + 'chot.webp'), 260); if (i % 2) hdNo(c, { n: 4, luc: 22, to: 3, vong: false }); }
        }
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u * u - 30 * u * (1 - u);
      }
      bi.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((t / 2) % 360).toFixed(0)})`);
      vet.unshift([x, y]); vet.length = Math.min(vet.length, 12);
      duoi.forEach((c, k) => { const q = vet[(k + 1) * 2]; if (q) { c.setAttribute('cx', q[0].toFixed(1)); c.setAttribute('cy', q[1].toFixed(1)); } });
      if (t < het) raf = requestAnimationFrame(ve1);
    };
    raf = requestAnimationFrame(ve1);
  };
}
