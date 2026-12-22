// Nap sau cung vao sanh, chi khi chay bang dev.js. Boc rnd, deck, pay, settle... de van ke dung ket qua da sap.
// Van bat dau khi pay() tru chip xong ma tro khong co van dang do; luc do hoi may chu (dong bo) va lay kich ban dung mot lan.
(() => {
  const KB = DEV_KICHBAN;
  const goc = { rnd, deck, pay, settle, save, leave, tlNew, pmDeal, luFire, luHit, luRefund };
  let van = null; // kich ban cua van dang dung, giu tu pay() toi settle() hoac toi khi van nam trong w.live
  let hien = null; // ket qua dang tren man la cua van sap san nao
  let cho = {}; // { tro: kich ban } dang cho, hoi dinh ky; chi de hien nhan va cho Me Luoi Day
  let vien = null; // vien luoi danh dau vua cham ca

  const tro = () => /(?:^| )g-(\w+)/.exec($('dlg').className)?.[1];
  const conDo = id => w.live[id] && !w.live[id].done;
  function goi(path, body) { // dong bo: pay() can cau tra loi truoc khi ket qua duoc rut
    try {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/dev/' + path, false); x.setRequestHeader('Content-Type', 'application/json'); x.send(JSON.stringify(body));
      return x.status === 200 ? JSON.parse(x.responseText) : null;
    } catch { return null; }
  }
  const chot = (id, bet, back) => fetch('/api/dev/chot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, bet, back }), keepalive: true }).catch(() => {});
  // Lay kich ban dang cho cua tro; null thi van ngau nhien nhu thuong
  function lay(id) {
    const p = goi('lay', { tro: id });
    delete cho[id];
    if (!p?.kb || !KB[id]?.[p.kb]) return null;
    try { return { tro: id, id: p.id, kb: p.kb, q: [], ...KB[id][p.kb].tao() }; }
    catch (e) { console.error('Kịch bản lỗi, ván này ngẫu nhiên', e); return null; }
  }

  pay = n => {
    const id = tro(), moi = id && id !== 'luoi' && KB[id] && !conDo(id);
    if (!goc.pay(n)) return false;
    if (moi) { hien = null; van = lay(id); if (van) hien = { tro: id, kb: van.kb }; ve(); }
    return true;
  };
  rnd = n => {
    const id = tro(), q = van ? van.q : conDo(id) ? w.live[id].dev?.q : null;
    if (!q?.length) return goc.rnd(n);
    let v = q.shift();
    if (typeof v === 'function') v = v(n);
    if (Number.isInteger(v) && v >= 0 && v < n) return v;
    q.length = 0; console.error('Kịch bản không khớp với trò', id); return goc.rnd(n);
  };
  deck = () => { const b = van?.bai; if (!b) return goc.deck(); van.bai = null; return b; };
  tlNew = (bet, lead, cards) => goc.tlNew(bet, van ? van.truoc ?? lead : lead, cards);
  pmDeal = (bet, first, d) => goc.pmDeal(bet, van?.truoc ?? first, d);
  // Van nhieu buoc: ghi phan con lai cua kich ban vao van dang do, tai lai trang van dung
  save = () => {
    if (van && conDo(van.tro)) { w.live[van.tro].dev = { id: van.id, kb: van.kb, q: van.q }; van = null; }
    goc.save(); ve();
  };
  settle = (id, bet, back) => {
    const g = w.live[id], p = van?.tro === id ? van : g?.dev && !g.dev.xong ? g.dev : null;
    if (!p) return goc.settle(id, bet, back);
    if (p === van) van = null; else g.dev.xong = true;
    // Chip chot nhu that, con so van, lich su va tien do nhiem vu thi tra ve nhu cu: may chu dem plays tu hai muc dau
    const cu = { played: w.played, log: w.log, prog: { ...w.prog } };
    goc.settle(id, bet, back);
    Object.assign(w, cu); hien = { tro: id, kb: p.kb };
    save();
    if (id !== 'luoi') chot(p.id, bet, back); // ban ca da ghi so theo tung vien
  };
  leave = () => { goc.leave(); hien = null; ve(); };

  // Ban ca: danh dau vien ban ra khi dang co kich ban cho; vien danh dau dau tien cham ca thi lay kich ban.
  // luHit khong biet vien nao goi, nen vien danh dau tu bao khi luStep doc b.bet ngay truoc do.
  luFire = () => {
    const truoc = lu.shots.at(-1);
    goc.luFire();
    const b = lu.shots.at(-1);
    if (!b || b === truoc || !cho.luoi) return; // khong doc bet cua vien cu: doc la tinh thanh cham ca
    const bet = b.bet;
    Object.defineProperty(b, 'bet', { configurable: true, get() { vien = b; return bet; } });
  };
  luHit = (bet, f, r) => {
    const b = vien; vien = null;
    if (b) Object.defineProperty(b, 'bet', { value: bet });
    const p = b && lay('luoi');
    if (!p) return goc.luHit(bet, f, r);
    van = p;
    w.live.luoi.dev = { id: p.id, kb: p.kb };
    const win = goc.luHit(bet, f, rnd);
    van = null;
    chot(p.id, bet, win); ve();
    return win;
  };
  luRefund = (...a) => { vien = null; return goc.luRefund(...a); };

  // ----- Nhan -----
  const css = document.createElement('style');
  css.textContent = `#devNhan{margin:0 44px 6px;text-align:center;font-weight:800;font-size:14px;line-height:1.3}#devNhan:empty{display:none}#devNhan b,#devNhan i{display:inline-block;margin:2px;padding:3px 12px;border-radius:12px;font-style:normal}
#devNhan b{background:#ffd23e;color:#2a0a4a;border:2px dashed #c3103f}#devNhan i{background:#1a0745;color:#ffe27a;border:2px dashed #ffd23e}
#devThe{position:fixed;left:0;top:46%;z-index:5;writing-mode:vertical-rl;padding:12px 7px;min-width:32px;border-radius:0 12px 12px 0;background:#ffd23e;color:#2a0a4a;font-weight:800;text-decoration:none;box-shadow:0 2px 8px #000a}`;
  document.head.append(css);
  const nhan = document.createElement('div'); nhan.id = 'devNhan'; nhan.setAttribute('role', 'status');
  $('dlg').prepend(nhan);
  const the = document.createElement('a'); the.id = 'devThe'; the.href = '/dev'; the.textContent = 'BẢN DEV';
  document.body.append(the);
  let daVe = '';
  function ve() {
    const id = tro(), ten = k => KB[id]?.[k]?.ten ?? k, g = id && w.live[id];
    const nay = !id ? null : hien?.tro === id ? hien.kb : g?.dev?.kb;
    const s = id ? (nay ? `<b>VÁN SẮP SẴN: ${ten(nay)}</b>` : '') + (cho[id] ? `<i>${id === 'luoi' ? 'Đang chờ' : 'Ván kế'}: ${ten(cho[id])}</i>` : '') : '';
    if (s !== daVe) nhan.innerHTML = daVe = s;
  }
  if (window.MutationObserver) new MutationObserver(ve).observe($('dlg'), { attributes: true, attributeFilter: ['class'] });

  // ----- Hoi dinh ky: van dang cho, va so du vua doi tu trang Dev thi nap lai -----
  let ver;
  async function hoi() {
    if (document.hidden) return;
    try {
      const r = await fetch('/api/dev/cho');
      if (!r.ok) return;
      const d = await r.json();
      cho = d.cho; ve();
      if ($('dlg').open) return; // net.js chi nap lai khi khong mo tro
      if (ver !== undefined && ver !== d.ver) document.dispatchEvent(new Event('visibilitychange')); // net.js nghe su kien nay de dong bo
      ver = d.ver;
    } catch {}
  }
  setInterval(hoi, 2000); hoi();
})();
