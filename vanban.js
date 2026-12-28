// Trang Dieu khoan va Rieng tu (LIVE va DEV): chon ngon ngu. Ban tieng Viet nam san trong html la ban goc; tieng khac nap g/vb<ma>.js (may dich) roi thay noi dung.
// Dung DOM va textContent, khong ghep chuoi html. Dang chu: "## " muc, "- " gach dau dong, con lai la doan; dau dong "~" chi LIVE, "^" chi DEV; dong "@dev" mo phan chi DEV; `ma` thanh <code>
(() => {
  const DS = [['vi', 'Tiếng Việt'], ['en', 'English'], ['zhcn', '简体中文', 'zh-Hans'], ['zhtw', '繁體中文', 'zh-Hant'], ['hi', 'हिन्दी'], ['es', 'Español'], ['fr', 'Français'], ['ar', 'العربية'], ['bn', 'বাংলা'], ['pt', 'Português'],
    ['ru', 'Русский'], ['id', 'Bahasa Indonesia'], ['ja', '日本語'], ['de', 'Deutsch'], ['ko', '한국어'], ['th', 'ไทย'], ['nl', 'Nederlands'], ['pap', 'Papiamentu']]/*{DEV*/.concat([['km', 'ខ្មែរ'], ['lo', 'ລາວ']]).filter(x => ['vi', 'en', 'zhcn', 'zhtw', 'ja', 'ko', 'th', 'ru', 'km', 'lo'].includes(x[0]))/*LIVE:}*/;
  let ngu = 'vi';
  try { const v = localStorage.getItem('omegavi_lang'); if (DS.some(x => x[0] === v)) ngu = v; } catch {}
  const chon = document.getElementById('ngu');
  for (const [ma, ten] of DS) chon.append(new Option(ten, ma, false, ma === ngu));
  chon.hidden = false;
  chon.onchange = () => { try { localStorage.setItem('omegavi_lang', chon.value); } catch {} location.reload(); };
  if (ngu === 'vi') return;
  // Tieng chua co g/vb<ma>.js (chi ban DEV): giu ban tieng Viet goc va noi ro, khong tu dich van ban phap ly
  const THIEU = { /*{DEV*/km: 'ទំព័រនេះមិនទាន់មានការបកប្រែជាភាសាខ្មែរទេ។ ខាងក្រោមជាអត្ថបទដើមជាភាសាវៀតណាម។', lo: 'ໜ້ານີ້ຍັງບໍ່ມີຄຳແປເປັນພາສາລາວ. ດ້ານລຸ່ມແມ່ນສະບັບຕົ້ນເປັນພາສາຫວຽດ.'/*LIVE:}*/ };

  const the = (ten, chu, lop) => {
    const e = document.createElement(ten); if (lop) e.className = lop;
    String(chu).split('`').forEach((x, i) => { if (i % 2) { const c = document.createElement('code'); c.textContent = x; e.append(c); } else e.append(x); });
    return e;
  };
  function ve(goc, chu) {
    let cho = goc, ul = null, muc = 0;
    goc.replaceChildren();
    for (let l of chu.trim().split('\n')) {
      l = l.trim(); if (!l) continue;
      if (l === '@dev') { cho = the('section', '', 'dev'); goc.append(cho); ul = null; continue; }
      const lop = l[0] === '~' ? 'live' : l[0] === '^' ? 'dev' : ''; if (lop) l = l.slice(1);
      if (l.startsWith('- ')) { if (!ul) cho.append(ul = the('ul', '')); ul.append(the('li', l.slice(2), lop)); continue; }
      ul = null;
      if (l.startsWith('## ')) { const h = the('h2', l.slice(3), lop); if (document.body.dataset.vb === 'riengtu' && ++muc === 7) h.id = 'xoa'; cho.append(h); }
      else cho.append(the('p', l, lop));
    }
  }
  window.napVanBan = d => {
    const goc = document.documentElement, x = DS.find(y => y[0] === ngu), ten = document.body.dataset.vb, bai = document.getElementById('vb');
    goc.lang = x[2] ?? ngu; if (ngu === 'ar') goc.dir = 'rtl';
    for (const e of document.querySelectorAll('[data-k]')) if (d[e.dataset.k]) e.textContent = d[e.dataset.k];
    document.title = `OmegaVI · ${d[ten]}`;
    const t = document.querySelector('time'), ngay = new Date(t.dateTime + 'T12:00:00');
    try { t.textContent = ngay.toLocaleDateString(ngu === 'pap' ? 'nl' : goc.lang, { dateStyle: 'long' }); } catch {}
    // template: ban dich quan tri da sua (chi ban DEV co), may chu da thoat html
    const sua = document.querySelector(`template[data-ngu="${ngu}"]`);
    if (sua) { bai.replaceChildren(sua.content); document.querySelector('[data-k="may"]').textContent = sua.dataset.bao; return; }
    // data-tuy: ban DEV dang hien noi dung quan tri da sua, ban may dich khong con khop: giu tieng Viet va noi ro
    if (bai.dataset.tuy !== undefined) { bai.lang = 'vi'; bai.dir = 'ltr'; document.querySelector('[data-k="may"]').textContent = d.cu; return; }
    ve(bai, d.noi[ten]);
    if (location.hash === '#xoa') document.getElementById('xoa')?.scrollIntoView();
  };
  if (THIEU[ngu]) {
    const p = the('p', THIEU[ngu], 'goc'); p.lang = ngu; p.setAttribute('role', 'status');
    document.querySelector('[data-k="may"]').after(p);
    return;
  }
  const s = document.createElement('script'); s.src = `g/vb${ngu}.js`; document.head.append(s);
})();
