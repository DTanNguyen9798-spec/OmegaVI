// CHI BAN DEV (MOPHONG_CHI_DEV): "hu nhay so mo phong" va "suyt trung" kieu cac game tham khao, de nghien cuu va test. KHONG DUOC LEN LIVE.
// Truoc khi len LIVE phai bo: dev/mophong.js, dev/mophong-web.js, dev/mophong-quantri.js (docs/nhat-ky-quyet-dinh.md). test/mophong.test.js canh.
// Chi la hinh. Khong goi rnd, pay, settle, save; khong sua ket qua, so chip, bien lai, ti le. Suyt trung chi dien khi van KHONG tra chip nao,
// va khi dung han thi cac o dang hien dung nhu ket qua da chot. Math.random chi de chon co dien hay khong va hinh troi qua.
(() => {
  const cai = { hu: true, suyt: true }, TY_LE = .5; // chung mot nua so van thua co dien suyt trung
  const TRO_HU = ['denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'vuontrai', 'thantai', 'khongoc', 'ruong', 'vongquay'];
  const lay = l => l[Math.floor(Math.random() * l.length)];
  const tinh = () => (typeof still === 'function' && still()) || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const nen = tra => cai.suyt && tra === 0 && !tinh() && Math.random() < (window.mpTyLe ?? TY_LE);

  // ----- Hu nhay so: ham cua dong ho nen o sanh va trong tro la cung mot so. Tang dan, 6 gio quay lai muc dau -----
  const huSo = (luc = Date.now()) => Math.floor(8.8e9 + (luc / 1000 % 21600) * 137913);
  const css = document.createElement('style');
  css.textContent = `.mp-hu{display:flex;flex-direction:column;align-items:center;margin:6px 12px;padding:6px 10px;border-radius:14px;border:2px solid #ffd23e;background:linear-gradient(#5a0618,#1c0208);box-shadow:0 0 14px #ffab2e88,inset 0 0 12px #ffab2e55;line-height:1.15;pointer-events:none}
.mp-hu small{font-size:11px;font-weight:700;color:#ffe9a6;letter-spacing:.08em}.mp-hu b{font-size:clamp(22px,7vw,40px);font-weight:800;color:#ffe27a;text-shadow:0 2px 0 #7a3000,0 0 12px #ffab2e;font-variant-numeric:tabular-nums}
#dlg>.mp-hu{margin:0 44px 4px;padding:2px 8px}#dlg>.mp-hu b{font-size:clamp(18px,5.4vw,28px)}.mp-hu[hidden]{display:none}
@media(orientation:landscape) and (max-height:500px){#dlg>.mp-hu{position:fixed;z-index:4;top:6px;left:108px;width:calc(50% - 180px);min-width:130px;margin:0;box-sizing:border-box}#dlg>.mp-hu b{font-size:18px}#dlg>.mp-hu small{font-size:9px}}
.mp-truot{position:absolute;z-index:6;overflow:hidden;pointer-events:none}.mp-truot>div{position:absolute;inset:0}.mp-truot>div>*{position:absolute!important;left:0;margin:0!important;animation:none!important;opacity:1!important}
.mp-truot svg,.mp-truot img{animation:none!important}.mp-truot .mp-lon{z-index:1;scale:1.12;filter:drop-shadow(0 0 8px #ffd23e) brightness(1.15)}`;
  css.textContent += '#skfHu>.mp-hu{margin:0;padding:1px 12px;border-width:1px}#skfHu>.mp-hu b{font-size:clamp(16px,2.4vw,26px)}#skfHu>.mp-hu small{font-size:9px}'; // trong khung tro quay man ngang
  document.head.append(css);
  const bien = () => {
    const e = document.createElement('div'); e.className = 'mp-hu'; e.hidden = true; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = '<small>HŨ LỚN · MÔ PHỎNG</small><b></b>'; return e;
  };
  const sanh = bien(), trong = bien();
  $('lobby')?.before(sanh); $('body')?.before(trong);
  let lanSanh = -1e4;
  function ve() {
    const dlg = $('dlg'); if (!dlg?.open) { if (performance.now() - lanSanh < 980) return; lanSanh = performance.now(); } // sanh: doi so moi giay mot lan cho may nhe viec
    const tro = dlg?.open && /(?:^| )g-(\w+)/.exec(dlg.className)?.[1];
    const cho = dlg?.open && $('skfHu'); // khung tro quay man ngang (dev/slotkhung.js) danh san cho cho hu; #body ve lai thi cho cu mat, gan lai
    if (cho) { if (trong.parentNode !== cho) cho.append(trong); } else if (trong.parentNode !== dlg) $('body')?.before(trong);
    for (const [e, an] of [[sanh, !cai.hu], [trong, !cai.hu || !TRO_HU.includes(tro)]]) if (e.hidden !== an) e.hidden = an; // chi ghi khi doi
    if (document.hidden || !cai.hu) return;
    const chu = fmt(huSo());
    for (const e of [sanh, trong]) if (!e.hidden) e.lastChild.textContent = chu;
  }
  async function hoi() {
    try { const r = await fetch('/api/dev/mophong'); if (r.ok) Object.assign(cai, await r.json()); } catch { }
    ve();
  }
  setInterval(ve, 100); setInterval(() => { if (!document.hidden) hoi(); }, 5000); hoi();

  // ----- Suyt trung: mot cot "cuon" tren lop phu roi dung cham, hinh lon troi sat mep duoi truoc khi o that lo ra -----
  // o: cac o cua cot, tren xuong, DA ve dung ket qua. lon / rac: noi dung o hinh lon va cac hinh troi qua. bo(): nguoi choi bo qua
  function truot(o, { lon, rac, ms, bo = () => false }) {
    const cha = o[0]?.parentElement;
    if (!cha || !o[0].offsetHeight) return Promise.resolve();
    if (getComputedStyle(cha).position === 'static') cha.style.position = 'relative';
    const rong = o[0].offsetWidth, cao = o[0].offsetHeight, buoc = o.length > 1 ? o[1].offsetTop - o[0].offsetTop : cao, K = Math.max(8, Math.round(ms / 110));
    const lop = document.createElement('div'), dai = document.createElement('div');
    lop.className = 'mp-truot'; lop.setAttribute('aria-hidden', 'true');
    lop.style.cssText = `left:${o[0].offsetLeft}px;top:${o[0].offsetTop}px;width:${rong}px;height:${o.at(-1).offsetTop + cao - o[0].offsetTop}px`;
    const the = (mau, i, html) => {
      const e = mau.cloneNode(true);
      e.removeAttribute('id'); e.querySelectorAll(':scope>i,:scope>em,:scope>.qy-n').forEach(x => x.remove());
      e.classList.remove('fall', 'land', 'out', 'got', 'hit', 'dim', 'mo');
      if (html !== undefined) e.innerHTML = html;
      e.style.cssText += `;top:${i * buoc}px;width:${rong}px;height:${cao}px`; dai.append(e); return e;
    };
    o.forEach((x, i) => the(x, i)); // ket qua that nam tren cung: dung o day
    the(o[0], o.length, lon).classList.add('mp-lon'); // ngay duoi dong cuoi
    for (let i = 1; i <= K; i++) the(o[0], o.length + i, rac());
    lop.append(dai); cha.append(lop);
    o.forEach(x => x.style.visibility = 'hidden');
    const y = v => `0 ${v}px`;
    const a = dai.animate([{ translate: y(-(K + 1) * buoc), easing: 'cubic-bezier(.2,.45,.35,1)' }, { offset: .82, translate: y(-buoc * .55) },
      { offset: .91, translate: y(-buoc * .5), easing: 'ease-in-out' }, { translate: y(0) }], { duration: ms, fill: 'forwards' });
    return new Promise(ok => {
      const xong = () => { clearInterval(canh); clearTimeout(hen); a.cancel(); lop.remove(); o.forEach(x => x.style.visibility = ''); ok(); };
      const canh = setInterval(() => { if (bo() || !lop.isConnected) xong(); }, 60), hen = setTimeout(xong, ms + 60);
    });
  }
  const oCot = (tien, c, so) => Array.from({ length: so }, (_, r) => $(`${tien}-${c}-${r}`));
  const cao = (bang, gia) => Object.keys(bang).reduce((a, b) => gia(b) > gia(a) ? b : a); // hinh tra cao nhat

  // ----- Pho Den Long, Dem Trung Thu (g/slot.js) -----
  let slChoi = null; // van dang dien co suyt trung
  const slO = (ms) => truot(oCot('sl', slChoi.g.length - 1, slChoi.g[0].length), { lon: slIcon(slChoi.lon), rac: () => slIcon(lay(slChoi.rac)), ms, bo: () => slLuot });
  if (typeof slShowDl === 'function') {
    const gocDl = slShowDl, gocCuon = slReels, gocTt = slShowTt, gocRoi = slDrop;
    slShowDl = async (res, bet, tok) => {
      slChoi = nen(res.total) ? { g: res.spins[0].grid, lon: 'wild', rac: Object.keys(SL_DL.p) } : null;
      try { await gocDl(res, bet, tok); } finally { slChoi = null; }
    };
    slReels = async (grid, tok) => {
      if (!slChoi) return gocCuon(grid, tok);
      const c = grid.length - 1;
      grid[c].forEach((k, r) => slPut(c, r, k));
      const cuoi = slO(slMs(420 + c * 200 + 1100)); // cot cuoi dung sau cac cot kia chung mot giay
      await gocCuon(grid.slice(0, c), tok); await cuoi;
      if (tok === slTok) slSfx('stop');
    };
    let cho = null;
    slDrop = (c, r, k, rows, delay) => {
      gocRoi(c, r, k, rows, delay);
      if (slChoi?.roi && c === slChoi.g.length - 1 && r === 0) queueMicrotask(() => { if (slChoi) cho = slO(slMs(2200)); });
    };
    slShowTt = async (res, bet, tok) => {
      slChoi = nen(res.total) ? { g: res.steps[0].grid, lon: 'trang', rac: Object.keys(SL_TT.p), roi: true } : null;
      cho = null;
      try { await gocTt(res, bet, tok); await cho; } finally { slChoi = null; }
    };
  }

  // ----- Bon tro cua g/quay.js -----
  if (typeof qyShow === 'function') {
    const goc = qyShow, gocCuon = qyReels, gocRoi = qyRoi;
    let van = null;
    const o = ms => {
      const g = QY[qyId], lon = g.sym.wild ? 'wild' : cao(g.T.p, k => Math.max(...[g.T.p[k]].flat()));
      return truot(oCot('qy', g.cols - 1, g.rows), { lon: qyImg(lon), rac: () => qyImg(qyMo(g)), ms, bo: () => qyLuot });
    };
    qyShow = async (res, party, tok) => {
      van = nen(res.total) ? res : null;
      try { await goc(res, party, tok); } finally { van = null; }
    };
    qyReels = async (grid, tok) => {
      if (!van) return gocCuon(grid, tok);
      const c = grid.length - 1;
      grid[c].forEach((k, r) => qyPut(c, r, k));
      const cuoi = o(qyMs(480 + c * 210 + 1100));
      await gocCuon(grid.slice(0, c), tok); await cuoi;
      if (tok === qyTok) qySfx('stop', c);
    };
    qyRoi = async (s, tok) => {
      if (!van) return gocRoi(s, tok);
      let cuoi;
      const hen = setTimeout(() => { if (tok === qyTok && !qyLuot) cuoi = o(qyMs(2200)); }, qyMs(460) + 30); // ngay sau khi man moi duoc ve
      await gocRoi(s, tok); clearTimeout(hen); await cuoi;
    };
  }

  // ----- Vuon Trai Ngot -----
  if (typeof vtShow === 'function') {
    const goc = vtShow, gocRoi = vtDrop;
    let van = false, cho = null;
    vtDrop = (c, r, k, caoO, delay) => {
      gocRoi(c, r, k, caoO, delay);
      if (!van || c !== VT.cols - 1 || r !== 0) return;
      const lon = cao(VT.p, x => VT.p[x][2]);
      queueMicrotask(() => { cho = truot(oCot('vt', c, VT.rows), { lon: vtIcon(lon), rac: () => vtIcon(lay(Object.keys(VT.p))), ms: vtMs(2200), bo: () => vtSkip }); });
    };
    vtShow = async (res, tok) => {
      van = nen(res.total); cho = null;
      try { await goc(res, tok); await cho; } finally { van = false; }
    };
  }

  // ----- Than Tai, Kho Ngoc Co, Ruong: dien qua hdDien, lop phu dung cung luc het phan quay (keo dai them THEM ms) -----
  const THEM = 900, boBusy = () => !$('body').classList.contains('busy') && !$('body').inert;
  let them = 0;
  if (typeof hdDien === 'function') {
    const goc = hdDien;
    hdDien = (ms, ...a) => { const t = them; them = 0; goc(ms + t, ...a); };
  }
  // ham: ham dien van; tra(args): chip tra cua van; cot(): cac o cot cuoi; hinh(): { lon, rac }; ms: do dai goc
  const phang = (ham, tra, cot, hinh, ms) => (...a) => {
    const co = nen(tra(a));
    them = co ? THEM : 0;
    ham(...a); them = 0;
    if (!co) return;
    // reveal() dat busy ngay trong ham(); neu khong co thi khong dien
    if (!boBusy()) truot(cot(), { ...hinh(), ms: ms + THEM, bo: boBusy });
  };
  const q = s => Array.from(document.querySelectorAll(s));
  if (typeof tnDien === 'function') tnDien = phang(tnDien, ([v]) => v.total, () => [2, 5, 8].map(i => q('.tn-o')[i]),
    () => ({ lon: tnIcon(cao(TN, k => TN[k][2])), rac: () => tnIcon(lay(Object.keys(TN))) }), 1150);
  if (typeof ncDien === 'function') ncDien = phang(ncDien, ([r]) => r.total, () => q('.nc-cot:last-child .nc-o'),
    () => ({ lon: ncIcon(cao(NC, k => NC[k][2].at(-1))), rac: () => ncIcon(lay(Object.keys(NC))) }), 1300);
  if (typeof ruongDien === 'function') ruongDien = phang(ruongDien, ([, , back]) => back, () => q('.reel>span:nth-child(3n)'),
    () => ({ lon: rvIcon(cao(RV, k => RV[k][2])), rac: () => rvIcon(lay(Object.keys(RV))) }), 1600);

  // ----- Vong Quay Loc: kim bo cham qua o ben canh roi moi ve dung o ket qua (cung thoi gian quay) -----
  if (typeof vqDien === 'function') {
    const goc = vqDien;
    vqDien = (i, bet, back) => {
      goc(i, bet, back);
      if (!nen(back) || boBusy()) return;
      const n = VQ_HE.length, truoc = VQ_HE[(i + 1) % n] >= VQ_HE[(i + n - 1) % n]; // o ben canh nao to hon thi la qua o do
      const chay = q('.vq-quay').map(e => {
        const tu = parseFloat(e.style.getPropertyValue('--tu')), den = parseFloat(e.style.getPropertyValue('--den')), r = g => `rotate(${g}deg)`;
        const giua = truoc ? [{ offset: .66, transform: r(den - VQ_O * .9), easing: 'linear' }, { offset: .9, transform: r(den - VQ_O * .52), easing: 'ease-out' }]
          : [{ offset: .82, transform: r(den + VQ_O * .44), easing: 'ease-in-out' }];
        return e.animate([{ transform: r(tu), easing: 'cubic-bezier(.12,.6,.3,1)' }, ...giua, { transform: r(den) }], { duration: VQ_MS });
      });
      const canh = setInterval(() => { if (boBusy() || chay.every(a => a.playState === 'finished')) { clearInterval(canh); chay.forEach(a => a.cancel()); } }, 60);
    };
  }
  window.mpHu = { so: huSo, cai, truot };
})();
