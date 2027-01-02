// Chi ban DEV (dev/chatbn.js): nut chat nho trong hop thoai tro va khung chat gon. Moi tro mot phong.
// Du cho thi khung dung ben canh hop thoai; khong thi noi o day man hinh, tro giu nguyen cho (dong bang dau ×).
(() => {
  const dlg = document.getElementById('dlg'); if (!dlg) return;
  const RONG = 270, NHIP = 4000;
  document.head.appendChild(document.createElement('style')).textContent = `
#chbnNut{position:absolute;top:11px;left:11px;width:40px;height:40px;border-radius:50%;border:2px solid #ffe27a;background:#2a0710;color:#fff;font-size:19px;line-height:1;padding:0;z-index:5;cursor:pointer}
#chbn{display:flex;flex-direction:column;box-sizing:border-box;width:100%;min-height:150px;margin:0;border:2px solid #e9b04a;border-radius:14px;background:#22060ff2;color:#fff;text-align:left;font:14px/1.35 'Baloo 2',system-ui,sans-serif;z-index:40}
#chbn.canh{position:fixed;right:8px;bottom:8px;width:${RONG - 16}px;height:min(360px,calc(100dvh - 16px))}
#chbn.noi{position:fixed;inset:auto 8px calc(8px + env(safe-area-inset-bottom)) 8px;width:auto;max-width:520px;margin:0 auto;height:min(260px,45dvh)}
#chbn header{display:flex;align-items:center;justify-content:space-between;padding:2px 4px 2px 10px;font-weight:800}
#chbn header button{width:32px;height:32px;border:0;background:none;color:#fff;font-size:22px;cursor:pointer}
#chbnTin{flex:1;min-height:0;overflow:auto;padding:0 10px;overscroll-behavior:contain;overflow-wrap:anywhere}
#chbnTin p{margin:0 0 4px}#chbnTin b{color:#ffd23e;margin-right:5px}
#chbnBao{margin:0;padding:0 10px;color:#ffb3b3;font-size:13px}#chbnBao:empty{display:none}
#chbn form{display:flex;gap:6px;padding:6px}
#chbn input{flex:1;min-width:0;min-height:36px;border-radius:10px;border:1px solid #c98a36;background:#1c0409;color:#fff;padding:0 8px;font:inherit;font-size:16px}
#chbn form button{min-height:36px;border-radius:10px;border:1px solid #e9b04a;background:#8a5a12;color:#fff;font-weight:800;padding:0 12px;cursor:pointer}
#dlg.chbn-lech[open]{margin-left:8px;margin-right:auto}
#chbnTin p.may{margin:0 0 4px;padding:2px 6px;border-radius:8px;background:#ffffff0d}
#chbnTin em.maynhan{display:inline-block;margin:0 3px 0 4px;padding:0 5px;border-radius:7px;background:#1757ac;color:#fff;font:700 10px/1.6 'Baloo 2',system-ui,sans-serif;font-style:normal;vertical-align:1px}`;
  const nut = Object.assign(document.createElement('button'), { id: 'chbnNut', type: 'button', textContent: '💬', hidden: true });
  nut.setAttribute('aria-label', 'Chat trong trò này'); nut.setAttribute('aria-expanded', 'false');
  const khung = document.createElement('section'); khung.id = 'chbn'; khung.setAttribute('aria-label', 'Chat trong trò này');
  khung.innerHTML = '<header><span>Chat trò này</span><button type="button" aria-label="Đóng chat">×</button></header><div id="chbnTin" data-goc role="log"></div><p id="chbnBao" role="status"></p><form><input maxlength="200" autocomplete="off" aria-label="Tin nhắn" placeholder="Nhắn gì đó…"><button>Gửi</button></form>';
  dlg.append(nut);
  const tin = khung.querySelector('#chbnTin'), bao = khung.querySelector('#chbnBao'), form = khung.querySelector('form'), o = form.querySelector('input');
  let tro = '', hen = null, cu = '', luot = 0, loiTai = '', dangGui = false;
  // Tin may (chi o day, khong len may chu) va tin that: xep theo thu tu xuat hien. cau: bo sinh cau cua tro nay, null khi chua nap may
  let tinSv = [], tinMay = [], sv = new Map(), thu = 0, cau = null, henMay = null;
  const phong = () => { const m = dlg.open && /^g-([\w-]+)/.exec(dlg.className); return m && GAMES.some(g => g.id === m[1]) ? m[1] : ''; };
  const dong = () => { clearTimeout(hen); clearTimeout(henMay); cau = null; tinMay = []; khung.remove(); khung.className = ''; dlg.classList.remove('chbn-lech'); nut.setAttribute('aria-expanded', 'false'); };
  // Cho ben phai du rong thi dat canh hop thoai, neu can thi dich hop thoai sang trai
  function dat() {
    if (!khung.isConnected) return;
    const w = dlg.getBoundingClientRect().width, du = innerWidth - w;
    const canh = du / 2 >= RONG || du - 16 >= RONG;
    khung.classList.toggle('canh', canh); khung.classList.toggle('noi', !canh);
    const lech = canh && du / 2 < RONG; if (dlg.classList.contains('chbn-lech') !== lech) dlg.classList.toggle('chbn-lech', lech);
  }
  async function goi(url, body) {
    const r = await fetch(url, body && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error(r.status === 401 ? 'Đăng nhập để chat.' : d.error || 'Chưa gửi được.'), { st: r.status });
    return d;
  }
  async function tai() {
    clearTimeout(hen); const t = tro, l = ++luot; // chi luot moi nhat duoc ve va hen tiep, khong chong nhieu vong hoi
    if (!khung.isConnected || !t) return;
    if (!document.hidden) try {
      const d = await goi(`/api/chat?tro=${encodeURIComponent(t)}`);
      if (l !== luot || t !== tro) return;
      const moi = JSON.stringify(d.tin);
      if (moi !== cu) {
        cu = moi;
        tinSv = d.tin; ve();
      }
      o.disabled = form.lastElementChild.disabled = !!d.cam;
      if (bao.textContent === loiTai) bao.textContent = ''; // het loi tai, het bi cam thi bo dong bao cu; loi luc gui thi giu
      loiTai = d.cam ? 'Bạn đang bị cấm chat.' : ''; if (loiTai) bao.textContent = loiTai;
    } catch (e) { if (l !== luot) return; bao.textContent = loiTai = e.message; }
    hen = setTimeout(tai, NHIP);
  }
  // Cau may cua tro nay: may nap (dev/may.js) va bo sinh cau (dev/may-cau.js) thi co, thieu thi khung chi co tin that
  const phongTen = () => GAMES.find(g => g.id === tro)?.name ?? tro;
  function taoCau() {
    const goc = window.DEV_MAY && window.DEV_CAU?.taoCau({ tenTro: phongTen, troDs: [tro] });
    return goc ? (window.DEV_CAU_THEM ? DEV_CAU_THEM.taoThem(goc, { tenTro: phongTen }) : goc) : null;
  }
  const thuTu = k => { if (!sv.has(k)) sv.set(k, ++thu); return sv.get(k); };
  const nhan = id => [Object.assign(document.createElement('b'), { textContent: DEV_MAY.ten(id) }), Object.assign(document.createElement('em'), { className: 'maynhan', textContent: 'Máy' })];
  // Cau may: {@id} la ten may (co nhan Máy), {@0} la nguoi choi
  const cauMay = chu => chu.split(/\{@(\d+)\}/).flatMap((doan, i) => i % 2 ? (+doan ? nhan(+doan) : [document.createTextNode('bạn')]) : doan ? [document.createTextNode(doan)] : []);
  function ve() {
    const xep = [...tinSv.map(x => ({ s: thuTu('s' + x.id), ten: x.ten, nd: x.nd })), ...tinMay].sort((p, q) => p.s - q.s).slice(-60);
    const duoi = !tin.childElementCount || tin.scrollHeight - tin.scrollTop - tin.clientHeight < 60;
    tin.replaceChildren(...xep.map(x => {
      const p = document.createElement('p');
      if (x.may) { p.className = 'may'; p.append(...nhan(x.id), document.createTextNode(' '), ...cauMay(x.chu)); }
      else { const b = document.createElement('b'); b.textContent = x.ten; p.append(b, document.createTextNode(x.nd)); }
      return p;
    }));
    if (duoi) tin.scrollTop = tin.scrollHeight;
  }
  const dangBat = () => { const M = window.DEV_MAY; return M && cau && M.cai().chat ? M.ds().filter(x => x.bat) : []; };
  function them(t) { tinMay.push({ s: ++thu, may: true, id: t.id, chu: t.chu }); if (tinMay.length > 40) tinMay.shift(); ve(); }
  function may(ms) { clearTimeout(henMay); if (khung.isConnected && cau) henMay = setTimeout(noiMay, ms ?? 2800 + Math.random() * 3200); }
  // May tu noi: mot cau, co khi may khac dap lai; thang lon thi noi don dap hon
  function noiMay() {
    if (!khung.isConnected || !cau) return;
    if (document.hidden) return may(4000);
    const ds = dangBat(); if (!ds.length) return may(6000);
    const [a, b] = cau.nen(ds);
    if (a) them(a);
    if (b) setTimeout(() => { if (khung.isConnected && window.DEV_MAY?.lay(b.id)?.bat) them(b); }, 1200 + Math.random() * 1800);
    may(a?.y === 'an' ? 700 + Math.random() * 900 : undefined);
  }
  function mo() {
    cu = ''; tinSv = []; tinMay = []; sv.clear(); tin.replaceChildren(); bao.textContent = ''; o.disabled = false; cau = taoCau();
    dlg.insertBefore(khung, document.getElementById('body')); nut.setAttribute('aria-expanded', 'true'); dat(); tai(); may(1500);
  }
  // Dong ho con 5 giay (dev/thuc.js): mot may keu sap het gio
  addEventListener('ov-sap-het-gio', () => {
    const ds = khung.isConnected && cau ? dangBat() : [], l = window.DEV_CAU_THEM?.KHO.nen.giay.filter(c => c.includes('sắp') && !c.includes('{'));
    if (ds.length && l?.length) them({ id: ds[Math.floor(Math.random() * ds.length)].id, chu: l[Math.floor(Math.random() * l.length)] });
  });
  nut.onclick = () => khung.isConnected ? dong() : mo();
  khung.querySelector('header button').onclick = () => { dong(); nut.focus(); };
  // phim cua tro (cach, mui ten...) khong duoc an theo khi dang go
  khung.addEventListener('keydown', e => e.stopPropagation()); khung.addEventListener('click', e => e.stopPropagation());
  form.onsubmit = async e => {
    e.preventDefault(); const nd = o.value.trim(); if (!nd || dangGui) return; // bam Enter lien tiep luc mang cham khong gui trung
    dangGui = true;
    try { await goi('/api/chat/gui', { tro, nd }); if (o.value.trim() === nd) o.value = ''; bao.textContent = ''; tai();
      // May trong tro dap lai cau vua go (chi hien o day, khong len may chu)
      const ds = dangBat(); if (cau && ds.length) { const t = cau.dap(nd, ds[Math.floor(Math.random() * ds.length)]); setTimeout(() => { if (khung.isConnected) them(t); }, 1100 + Math.random() * 1500 + Math.min(1400, t.chu.length * 18)); }
    } catch (x) { bao.textContent = x.message; } finally { dangGui = false; }
  };
  // Nut o hang tren cung: lay cho dau tien khong de len nut hay chu nao cua tro (goc trai, sau "Xem thử", truoc nut dong...)
  function choNut() {
    if (nut.hidden) return;
    const xt = dlg.querySelector('.xt-nut'), sauXt = xt && !xt.hidden ? xt.offsetLeft + xt.offsetWidth + 6 : 0;
    const cho = [['left', 11, 11], ['left', sauXt, 11], ['right', 57, 11], ['right', 105, 11], ['left', 11, 57], ['right', 11, 57], ['right', 47, 54], ['left', 58, 57], ['left', 11, 103], ['right', 11, 103]].filter(x => x[1]);
    const vuong = () => {
      const r = nut.getBoundingClientRect();
      return [...dlg.querySelectorAll('button,input,select,label,a,h2,h3,p,b,small,.bc-ban span,.lu-hud span,[role=button]')].some(x => {
        if (x === nut || khung.contains(x) || x.closest('#noHu')) return false; // bien no hu chi ghe qua va tu ne nut: khong de no day nut chat xuong thanh mot hang rieng (ca trang cuon them ~90px)
        const v = x.getBoundingClientRect();
        if (!v.width || getComputedStyle(x).visibility === 'hidden') return false;
        let k = v;
        if (/^(H2|H3|P)$/.test(x.tagName)) { const g = document.createRange(); g.selectNodeContents(x); k = g.getBoundingClientRect(); } // khoi chu rong ca hang: chi tinh phan co chu
        return r.left < k.right && k.left < r.right && r.top < k.bottom - 3 && k.top < r.bottom - 3; // cham mep vai px khong tinh: hang Chip o Tai Xiu, Sicbo sat duoi nut 2px
      });
    };
    if (nut.parentNode !== dlg || nut.nextElementSibling) dlg.append(nut);
    for (const [ben, x, y] of cho) {
      nut.style.cssText = `${ben}:${x}px;${ben === 'left' ? 'right' : 'left'}:auto;top:${y}px`;
      if (!vuong()) return;
    }
    // het cho: nut chiem rieng mot hang o dau hop thoai
    nut.style.cssText = 'position:static;display:block;margin:48px 44px 6px auto';
    dlg.insertBefore(nut, document.getElementById('body'));
  }
  let cho = 0;
  const xepLai = () => { cho ||= setTimeout(() => { cho = 0; choNut(); }, 250); };
  new MutationObserver(l => { if (l.some(m => m.target !== nut && !khung.contains(m.target))) xepLai(); }).observe(dlg, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  function doi() {
    const moi = phong(); nut.hidden = !moi; xepLai();
    if (moi !== tro) { const dangMo = khung.isConnected; dong(); tro = moi; if (dangMo && moi) mo(); } else dat();
  }
  new MutationObserver(doi).observe(dlg, { attributes: true, attributeFilter: ['class', 'open'] });
  addEventListener('resize', () => { dat(); xepLai(); });
  doi();
})();
