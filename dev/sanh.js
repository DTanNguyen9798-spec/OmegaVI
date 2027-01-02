// Nap sau cung vao sanh, chi khi chay bang dev.js. Boc rnd, deck, pay, settle... de van ke dung ket qua da sap.
// Van bat dau khi pay() tru chip xong ma tro khong co van dang do; luc do hoi may chu (dong bo) va lay kich ban dung mot lan.
(() => {
  const KB = DEV_KICHBAN;
  const goc = { rnd, deck, pay, settle, save, leave, tlNew, smNew, pmDeal, luFire, luHit, luRefund };
  let van = null; // kich ban cua van dang dung, giu tu pay() toi settle() hoac toi khi van nam trong w.live
  let hien = null; // ket qua dang tren man la cua van sap san nao
  let cho = {}; // { tro: kich ban } dang cho, hoi dinh ky; chi de hien nhan va cho Me Luoi Day
  const lap = {}; // { tro: kich ban } tu sap lai sau moi van
  let mo = false; // bang chon kich ban dang mo
  let vien = null; // vien luoi danh dau vua cham ca

  const tro = () => /(?:^| )g-(\w+)/.exec($('dlg').className)?.[1];
  const laCa = id => id === 'luoi' || typeof LU_VUNG === 'object' && Object.hasOwn(LU_VUNG, id); // ban ca: lay kich ban theo tung vien
  const conDo = id => w.live[id] && !w.live[id].done;
  function goi(path, body) { // dong bo: pay() can cau tra loi truoc khi ket qua duoc rut
    try {
      const x = new XMLHttpRequest();
      x.open('POST', '/api/dev/' + path, false); x.setRequestHeader('Content-Type', 'application/json'); x.send(JSON.stringify(body));
      return x.status === 200 ? JSON.parse(x.responseText) : null;
    } catch { return null; }
  }
  const chot = (id, bet, back) => fetch('/api/dev/chot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, bet, back }), keepalive: true }).catch(() => {});
  // w.devBu: chip doi vi cong cu Dev chu khong vi van choi, de bo phat hien (soi.js) khong bao nham
  // Lay kich ban dang cho cua tro; null thi van ngau nhien nhu thuong
  function lay(id) {
    const p = goi('lay', { tro: id });
    delete cho[id];
    if (!p?.kb || !KB[id]?.[p.kb]) return null;
    if (p.lap === true) lap[id] = p.kb; else if (p.lap === false) delete lap[id]; // ban tinh: che do lap do kho chung giu
    if (lap[id] && goi('next', { tro: id, kb: lap[id] })) cho[id] = lap[id];
    try { return { tro: id, id: p.id, kb: p.kb, q: [], ...KB[id][p.kb].tao() }; }
    catch (e) { console.error('Kịch bản lỗi, ván này ngẫu nhiên', e); return null; }
  }

  pay = n => {
    const id = tro(), moi = id && !laCa(id) && KB[id] && !conDo(id);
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
  tlNew = (bet, lead, cards) => { const g = goc.tlNew(bet, van ? van.truoc ?? lead : lead, cards); if (van?.cap) g.cap = van.cap; return g; };
  smNew = (bet, dau, cards, ...muoi) => { const g = goc.smNew(bet, van?.truoc ?? dau, cards, ...muoi); if (van?.cap) g.cap = van.cap; return g; };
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
    Object.assign(w, cu); w.devBu = (w.devBu || 0) + back - bet; hien = { tro: id, kb: p.kb };
    save();
    if (!laCa(id)) chot(p.id, bet, back); // ban ca da ghi so theo tung vien
  };
  leave = () => { goc.leave(); hien = null; mo = false; ve(); veBang(); };

  // Ban ca: danh dau vien ban ra khi dang co kich ban cho; vien danh dau dau tien cham ca thi lay kich ban.
  // luHit khong biet vien nao goi, nen vien danh dau tu bao khi luStep doc b.bet ngay truoc do.
  luFire = () => {
    const truoc = lu.shots.at(-1);
    goc.luFire();
    const b = lu.shots.at(-1);
    if (!b || b === truoc || !cho[tro()]) return; // khong doc bet cua vien cu: doc la tinh thanh cham ca
    const bet = b.bet;
    Object.defineProperty(b, 'bet', { configurable: true, get() { vien = b; return bet; } });
  };
  luHit = (bet, f, r) => {
    const b = vien; vien = null;
    if (b) Object.defineProperty(b, 'bet', { value: bet });
    const p = b && lay(tro());
    if (!p) return goc.luHit(bet, f, r);
    van = p;
    w.live[p.tro].dev = { id: p.id, kb: p.kb };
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
#devThe{position:fixed;left:0;top:46%;z-index:5;writing-mode:vertical-rl;padding:12px 7px;min-width:32px;border-radius:0 12px 12px 0;background:#ffd23e;color:#2a0a4a;font-weight:800;text-decoration:none;box-shadow:0 2px 8px #000a}
@media(max-width:819px),(max-height:500px){#devThe{position:static;display:block;writing-mode:horizontal-tb;margin:0 0 8px;padding:3px 7px;line-height:34px;border-radius:12px;text-align:center}}`;
  css.textContent += `
#devBang{position:sticky;top:0;z-index:30;margin:0 44px 8px;text-align:center;font-weight:800;font-size:14px}#devBang:empty{display:none}
#devBang{pointer-events:none}#devBang>*{pointer-events:auto}\n#dlg:has(>#devBang:not(:empty)){--db:58px}
:is(.g-baccarat,.g-longho)[open]:has(>#devBang:not(:empty)) #body{height:calc(100dvh - 58px)}
#devBang button{min-height:44px;margin:3px;padding:6px 12px;border-radius:12px;border:2px solid #ffd23e;background:#1a0745;color:#ffe27a;font:inherit;cursor:pointer}
#devBang button.chon{background:#ffd23e;color:#2a0a4a}#devBang div{max-height:46vh;overflow:auto;margin-top:4px;padding:8px;border-radius:14px;background:#0d0326f2;border:2px dashed #ffd23e;text-align:left}
#devBang div button{display:block;width:100%;margin:0 0 6px;text-align:left}#devBang small{display:block;font-weight:500;color:#e9dcff}
/* 360px: nút thu gọn (g/ngang.css) hẹp và cao hơn một chút, không đè chữ đầu tên trò hay dòng Chip */
@media(max-width:560px){#dlg:is(.g-tienlen:not(:has(>.xt-nut:not([hidden]))),.g-keno,.g-taixiu,.g-khobau,.g-leothap,.g-phom)>#devBang>button.dv-nut{width:62px!important;margin-top:-6px!important;font-size:12px!important}}`;
  document.head.append(css);
  const nhan = document.createElement('div'); nhan.id = 'devNhan'; nhan.setAttribute('role', 'status');
  $('dlg').prepend(nhan);
  // Bang chon kich ban ngay trong tro
  const bang = document.createElement('div'); bang.id = 'devBang'; nhan.after(bang);
  // Lop thay cho #dlg:has(>#devBang:not(:empty)) o vai luat co chu the la the (b, span): :has do bat tinh lai kieu ca trang (ca sanh phia sau) moi lan mot chu doi
  if (window.MutationObserver) { const dh = () => $('dlg').classList.toggle('co-bang', !!bang.firstChild); new MutationObserver(dh).observe(bang, { childList: true }); new MutationObserver(dh).observe($('dlg'), { attributes: true, attributeFilter: ['class'] }); }
  function veBang() {
    const id = tro();
    if (!id || !KB[id]) return void (bang.innerHTML = '');
    bang.innerHTML = `<button class="dv-nut" data-dev="mo" aria-expanded="${mo}">Thử kết quả ${mo ? '▴' : '▾'}</button>` + (mo ? `<div><button data-dev="lap" aria-pressed="${!!lap[id]}" class="${lap[id] ? 'chon' : ''}">Lặp lại mỗi ván: ${lap[id] ? 'BẬT' : 'TẮT'}</button><button data-dev="chip">Cộng 1.000.000 chip thử</button>` +
      Object.entries(KB[id]).map(([k, x]) => `<button data-kb="${k}" class="${cho[id] === k ? 'chon' : ''}">${x.ten}<small>${x.mota}</small></button>`).join('') + '<button data-dev="huy">Ngẫu nhiên như thật</button></div>' : '');
  }
  bang.onclick = e => {
    const d = e.target.closest('button')?.dataset, id = tro();
    if (!d || !id) return;
    if (d.dev === 'mo') mo = !mo;
    else if (d.dev === 'chip') { if (window.taiKhoan) { if (window.choiMayChu?.co()) taiKhoan.chuyen('dev/nap', { kieu: 'cong' }); } else { w.chip += 1e6; w.devCong = (w.devCong || 0) + 1e6; w.devBu = (w.devBu || 0) + 1e6; goc.save(); } }
    else if (d.dev === 'lap') { if (lap[id]) { delete lap[id]; if (cho[id]) goi('next', { tro: id, kb: cho[id], lap: false }); } else if (cho[id] || hien?.tro === id) { lap[id] = cho[id] || hien.kb; if (goi('next', { tro: id, kb: lap[id], lap: true })) cho[id] = lap[id]; } }
    else if (d.dev === 'huy') { delete lap[id]; goi('clear', { tro: id }); delete cho[id]; mo = false; }
    else if (d.kb && goi('next', { tro: id, kb: d.kb })) { cho[id] = d.kb; if (lap[id]) lap[id] = d.kb; mo = false; }
    ve(); veBang();
  };
  const the = document.createElement('a'); the.id = 'devThe'; if (!window.DEV_TINH) the.href = '/dev'; the.textContent = 'BẢN DEV';
  (document.querySelector('main') || document.body).prepend(the); // màn hẹp: thẻ là một hàng đầu trang, không nổi đè lên nút
  let daVe = '';
  function ve() {
    const id = tro(), ten = k => KB[id]?.[k]?.ten ?? k, g = id && w.live[id];
    const nay = !id ? null : hien?.tro === id ? hien.kb : g?.dev?.kb;
    const s = id ? (nay ? `<b class="dv-n">VÁN SẮP SẴN: ${ten(nay)}</b>` : '') + (cho[id] ? `<i class="dv-n">${laCa(id) ? 'Đang chờ' : 'Ván kế'}${lap[id] ? ' (lặp lại)' : ''}: ${ten(cho[id])}</i>` : '') : '';
    if (s !== daVe) nhan.innerHTML = daVe = s;
  }
  // Ban DEV tu nap chip thu (chu du an yeu cau): con duoi 1 trieu thi bu len 5 trieu, khi mo trang va khi mo tro
  let dangNap = false; // da dang nhap thi may chu cong, trinh duyet khong tu sua vi
  // Co may chu (window.taiKhoan co mat, ke ca luc dang noi hoac chua dang nhap xong): so chip chi den tu may chu, khong bu cuc bo.
  // Bu cuc bo chi khi khong co may chu han (trang tinh khong co net.js). Sau khi nhan so du tu 409 (net.js) thi may chu la ban can, khong bu nua.
  function napThu() {
    if (window.taiKhoan) {
      if (window.choiMayChu?.co() && w.chip < 1e6 && !dangNap && !window.devChipTuMay) { dangNap = true; taiKhoan.chuyen('dev/nap', { kieu: 'bu' }).finally(() => { dangNap = false; }); }
      return;
    }
    const them = 5e6 - w.chip;
    if (!(w.chip < 1e6)) return;
    w.chip += them; w.devCong = (w.devCong || 0) + them; w.devBu = (w.devBu || 0) + them; goc.save();
  }
  napThu();
  window.DH?.batTrongTro?.(); // nut Do hoa trong tung tro (g/dohoa.js). Dua sang LIVE: chuyen dong nay vao cuoi g/dohoa.js
  if (window.MutationObserver) new MutationObserver(() => { napThu(); ve(); veBang(); }).observe($('dlg'), { attributes: true, attributeFilter: ['class'] });

  // Van do may chu rut (g/choi.js): kich ban da duoc lay o may chu, o day chi hien nhan va sap lai neu dang lap
  document.addEventListener('devVan', ({ detail: { tro: id, kb } }) => {
    if (kb === 'epbai') kb = null; // quan tri ep bai: nhan rieng o dev/ban.js, khong phai kich ban
    hien = kb ? { tro: id, kb } : null;
    if (kb) { delete cho[id]; if (lap[id] && goi('next', { tro: id, kb: lap[id] })) cho[id] = lap[id]; }
    ve();
  });

  // ----- Hoi dinh ky: van dang cho, va so du vua doi tu trang Dev thi nap lai -----
  let ver;
  async function hoi() {
    if (document.hidden) return;
    if (window.choiMayChu?.co()) napThu();
    try {
      const r = await fetch('/api/dev/cho');
      if (!r.ok) return;
      const d = await r.json();
      cho = d.cho; if (d.lap) { for (const k of Object.keys(lap)) delete lap[k]; for (const k in d.lap) if (cho[k]) lap[k] = cho[k]; } ve();
      if ($('dlg').open) return; // net.js chi nap lai khi khong mo tro
      if (ver !== undefined && ver !== d.ver) document.dispatchEvent(new Event('visibilitychange')); // net.js nghe su kien nay de dong bo
      ver = d.ver;
    } catch {}
  }
  setInterval(hoi, 2000); hoi();
})();
