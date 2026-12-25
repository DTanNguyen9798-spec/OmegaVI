// Thanh thong bao no hu, dung chung cho ban Live va ban Dev. Tin do may chu phat o GET /api/nohu.
// Moi tin hien mot lan, xep hang, bo cham (pointer-events: none) nen khong che nut choi. noHu(tin) dua tin vao hang tu trong trang.
(() => {
  const NHIP = 2000, HIEN = 6500, DAI = 8, hang = [], thay = new Set();
  let moc = '', dang = false, cho = 0;
  const thanh = document.createElement('div');
  thanh.id = 'noHu'; thanh.setAttribute('role', 'status');
  document.body.append(thanh);
  const anh = typeof NGU !== 'undefined' && NGU === 'en';
  const chu = (t, x) => { const e = document.createElement(t); e.textContent = x; return e; }; // textContent: ten nguoi choi khong thanh HTML
  // Tro dang dien thi doi, de tin khong lo ket qua van cua chinh minh
  const dien = () => $('body').inert || !!document.querySelector('#body .chay, #body [aria-busy=true]');

  // Ten rut gon tren bien: ten dai chi giu 6 ky tu dau
  const gon = t => t.length > 8 ? t.slice(0, 6) + '***' : t;
  function ve(x) {
    const tro = (typeof GAMES !== 'undefined' && GAMES.find(g => g.id === x.tro)?.name) || String(x.tro);
    const hinh = chu('span', ''); hinh.className = 'nh-hinh';
    if (typeof ANH !== 'undefined' && ANH[x.tro]) { const im = document.createElement('img'); im.alt = ''; im.src = `assets/generated/sanh/lop/o_${x.tro}.webp`; hinh.append(im); }
    const cau = document.createElement('p'), dau = chu('span', ''), duoi = chu('span', '');
    dau.append(chu('i', anh ? 'JACKPOT' : 'NỔ HŨ'), ' ', chu('b', anh && typeof enDich === 'function' ? enDich(tro) : tro));
    duoi.append(chu('b', gon(x.ten)), anh ? ' wins' : ' vừa nhận');
    cau.append(dau, duoi);
    const xu = [8, 24, 62, 78, 92].map((v, i) => { const u = chu('u', ''); u.style.cssText = `left:${v}%;top:${i % 2 ? -4 : 8}px;animation-delay:${i * .19}s`; return u; });
    thanh.replaceChildren(hinh, cau, chu('strong', fmt(x.chip)), ...xu);
  }
  function hien() {
    if (dang || !hang.length || document.hidden) return;
    if (dien() && cho++ < 60) return void setTimeout(hien, 500);
    cho = 0; dang = true;
    ve(hang.shift());
    // Hop thoai tro choi o lop tren cung, nen thanh phai nam trong no khi dang mo
    const cha = $('dlg').open ? $('dlg') : document.body;
    if (thanh.parentNode !== cha) cha.append(thanh);
    const tinh = still() || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    void thanh.offsetWidth; // vua dung hay vua chuyen cho: chot vi tri ngoai man de con truot vao
    thanh.className = tinh ? 'hien tinh' : 'hien';
    if (typeof sfx === 'function') sfx('gift');
    setTimeout(() => { thanh.className = tinh ? '' : 'ra'; setTimeout(() => { thanh.className = ''; setTimeout(() => { dang = false; hien(); }, 460); }, 460); }, HIEN);
  }
  window.noHu = x => {
    if (!x || typeof x.ten !== 'string' || !Number.isSafeInteger(x.chip) || x.chip <= 0 || thay.has(x.id)) return;
    if (x.id !== undefined) thay.add(x.id);
    hang.push(x); if (hang.length > DAI) hang.shift();
    hien();
  };

  if (!('api' in (document.documentElement?.dataset || {}))) return; // chay khong co may chu
  async function hoi() {
    let nghi = NHIP;
    if (!document.hidden) try {
      const r = await fetch('/api/nohu?tu=' + moc), d = await r.json();
      if (d.tat || r.status === 404) return; // may chu tat thong bao: thoi hoi
      if (r.ok) { d.ds.forEach(window.noHu); moc = d.moc; }
    } catch { nghi = 10000; }
    setTimeout(hoi, nghi * (.9 + Math.random() * .2)); // lech nhip nhau cho may chu do don
  }
  document.addEventListener('visibilitychange', hien);
  hoi();
})();
