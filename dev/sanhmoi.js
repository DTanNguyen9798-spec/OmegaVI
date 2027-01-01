// CHI BAN DEV: sanh chinh kieu moi (viec #7, docs/cloud/so-sanh-khung.md). Nap sau cung. LIVE khong nap tep nay (test/sanhmoi.test.js canh).
// Chi sap lai man hinh: van la tile(), lobby() va cac nut data-game, data-cat, data-open cua app.js nen duong mo tro, tim kiem, ngon ngu, quyen giu nguyen.
(() => {
  const main = document.querySelector('main'), sanh = document.getElementById('lobby');
  if (!main || !sanh || typeof lobby !== 'function' || typeof GAMES !== 'object') return;
  const tao = (the, lop, chu) => { const e = document.createElement(the); if (lop) e.className = lop; if (chu) e.textContent = chu; return e; };
  // Chu rieng cua sanh nay (chi DEV, nen khong dua vao tu dien chung). km, lo la ban may dich
  const DICH = {
    en: ['Winners', 'Take a seat at the table', 'simulated', 'Chips are for play only and cannot be exchanged for money'],
    zhcn: ['赢家', '请入座', '模拟', '筹码仅供游戏，不能兑换现金'], zhtw: ['贏家', '請入座', '模擬', '籌碼僅供遊戲，不可兌換現金'],
    ru: ['Победители', 'Приглашаем за стол', 'симуляция', 'Фишки только для игры и не меняются на деньги'],
    ja: ['当選者', 'テーブルへどうぞ', 'シミュレーション', 'チップはゲーム専用で、現金に交換できません'],
    ko: ['당첨자', '테이블로 오세요', '모의', '칩은 게임 전용이며 돈으로 바꿀 수 없습니다'],
    th: ['ผู้ชนะ', 'เชิญเข้าโต๊ะ', 'จำลอง', 'ชิปใช้เล่นเท่านั้น แลกเป็นเงินไม่ได้'],
    km: ['អ្នកឈ្នះ', 'អញ្ជើញចូលតុ', 'ក្លែងធ្វើ', 'ឈីបសម្រាប់លេងប៉ុណ្ណោះ មិនអាចប្ដូរជាប្រាក់បានទេ'],
    lo: ['ຜູ້ຊະນະ', 'ເຊີນເຂົ້າໂຕະ', 'ຈຳລອງ', 'ຊິບໃຊ້ຫຼິ້ນເທົ່ານັ້ນ ແລກເປັນເງິນບໍ່ໄດ້'],
  };
  const [THANG, MOI, MO_PHONG, CHIP_CHOI] = DICH[typeof NGU === 'string' ? NGU : 'vi'] ?? ['Người thắng', 'Mời bạn vào bàn', 'mô phỏng', 'Chip chỉ để chơi, không quy đổi ra tiền'];
  const nut = (lop, chu, ds) => { const b = tao('button', lop, chu); b.type = 'button'; Object.assign(b.dataset, ds); return b; };

  const than = tao('div', 'sm-than'), chao = tao('div', 'sm-chao'), cot = tao('div', 'sm-cot'), noi = tao('div', 'sm-noi'), ke = tao('div', 'sm-ke');
  const dai = tao('div', 'sm-thang'), chay = tao('div', 'sm-chay'), dong = tao('div', 'sm-dong');
  // O moi vao ban: chu moi va logo, khong hinh nguoi (chu du an bao bo)
  chao.innerHTML = '<p class="sm-loi"></p><button type="button" class="sm-logo" data-game="luoi" aria-label="Mẻ Lưới Đầy"><img src="dev/chuga/logo-me-luoi.webp" alt="" draggable="false"></button>';
  chao.querySelector('.sm-loi').textContent = MOI;
  // Khung moi vao ban tren may tinh: luan phien hinh cac tro co san (khong co nguoi), bam la mo dung tro. Hinh chi nap khi toi luot
  const KHOE = [['longho', 'dev/rongho/rong.webp'], ['bosslon', 'dev/boss/o-bosslon.webp'], ['xathan', 'dev/chuga/linh-phuong.webp'], ['vucsau', 'dev/chuga/ca-nha-tang.webp'], ['longhoni', 'dev/rongho/ho.webp']];
  const khoe = tao('button', 'sm-khoe'), hinhKhoe = tao('img'), chuKhoe = tao('b'), cham = tao('span', 'sm-cham');
  khoe.type = 'button'; hinhKhoe.alt = ''; hinhKhoe.draggable = false; cham.append(...KHOE.map(() => tao('i'))); khoe.append(hinhKhoe, chuKhoe, cham); chao.append(khoe);
  let soKhoe = 0, dongHo = 0;
  function veKhoe(k) {
    const [id, anh] = KHOE[soKhoe = k % KHOE.length], ten = GAMES.find(g => g.id === id)?.name || id;
    khoe.dataset.game = id; khoe.setAttribute('aria-label', ten); chuKhoe.textContent = ten; hinhKhoe.src = anh;
    [...cham.children].forEach((c, i) => c.classList.toggle('on', i === soKhoe));
  }
  // Muc Nhe, giam chuyen dong: dung yen o hinh dau. Khuat man, dang mo tro, tab an: khong doi
  setInterval(() => {
    const dh = document.documentElement.dataset.dohoa || 'cao';
    if (dh === 'nhe' || w.calm || document.hidden || document.getElementById('dlg').open || !khoe.offsetParent || ++dongHo % (dh === 'cao' ? 1 : 2)) return;
    veKhoe(soKhoe + 1);
    hinhKhoe.animate?.([{ opacity: 0, transform: 'translateY(14px) scale(.86)' }, { opacity: 1, transform: 'translateY(-4px) scale(1.04)', offset: .6 }, { opacity: 1, transform: 'none' }], { duration: 620, easing: 'ease-out' });
  }, 4200);
  veKhoe(0);
  const LOAI = { all: '✦', dice: '⚄', card: '♠', reel: '7', table: '◎', fun: '★' };
  cot.setAttribute('role', 'group'); cot.setAttribute('aria-label', 'Thể loại');
  for (const [k, ten] of Object.entries(CATS)) { const b = nut('sm-loai', '', { cat: k }); b.append(tao('i', '', LOAI[k]), tao('span', '', ten)); cot.append(b); }
  const thich = nut('sm-loai', '', { sm: 'thich' }), nay = nut('sm-loai', '', { tab: 'daily' });
  thich.append(tao('i', '', '♥'), tao('span', '', 'Yêu thích')); nay.append(tao('i', '', '☀'), tao('span', '', 'Hôm nay'));
  // Nut Yeu thich o cot loai la mot muc rieng: hien moi tro yeu thich, khong kem loai dang chon
  thich.onclick = () => { cat = 'all'; document.getElementById('fav').click(); };
  cot.append(thich, nay);
  const lui = nut('sm-mui lui', '‹', { sm: 'lui' }), toi = nut('sm-mui toi', '›', { sm: 'toi' });
  lui.setAttribute('aria-label', 'Cuộn sang trái'); toi.setAttribute('aria-label', 'Cuộn sang phải');
  dai.append(tao('b', '', THANG), dong); dong.append(chay);

  // ----- Dung khung: giu nguyen cac phan tu san co, chi doi cho -----
  let hu = null, dung = false;
  const hepNgang = matchMedia('(orientation:landscape) and (max-height:500px)');
  const datHu = () => { if (hu) hepNgang.matches ? dai.after(hu) : noi.append(hu); };
  function dungKhung() {
    if (dung) return; dung = true;
    document.documentElement.classList.add('sm');
    const dinh = tao('div', 'sm-dinh'), header = document.querySelector('header'), khung = document.querySelector('.khung');
    main.prepend(dinh); dinh.append(header); if (khung) dinh.append(khung); 
    const hang = tao('div', 'sm-hang'), ban = document.getElementById('devThe'); dinh.after(hang); hang.append(dai); if (ban) hang.append(ban);
    hang.after(than);
    hu = document.querySelector('main>.mp-hu');
    const bang = document.getElementById('banner'); if (bang) noi.append(bang);
    than.append(chao, cot, noi, ke);
    // Cac dong bao truoc sanh (canh bao dat lai mat khau...) van nam tren ke
    const truoc = []; for (let e = sanh.previousElementSibling; e && e !== than && !e.matches('.sm-hang,.sm-dinh,.ticker,.tabs'); e = e.previousElementSibling) if (e !== hu) truoc.unshift(e);
    ke.append(...truoc, sanh, lui, toi);
    // Su kien le viet vao hang chu chay cu (lehoi-web.js), hang do bi an o day: chep chu sang dai nguoi thang
    const chu = document.querySelector('.ticker'); if (chu) new MutationObserver(veThang).observe(chu, { childList: true, subtree: true });
    // Cua dien thoai (dev/dienthoai.js), bang bao tri chen thanh len dau body: main tru phan do ra
    new MutationObserver(doTren).observe(document.body, { childList: true }); doTren();
    datHu(); hepNgang.addEventListener?.('change', () => { datHu(); xep(); });
    const day = document.querySelector('.bottom');
    const doDay = () => { document.documentElement.style.setProperty('--sm-day', `${day ? day.offsetHeight : 0}px`); xep(); };
    if (window.ResizeObserver) { new ResizeObserver(doDay).observe(day); new ResizeObserver(xep).observe(sanh); }
    addEventListener('resize', () => { doTren(); doDay(); }); doDay(); veThang();
  }

  function doTren() { document.documentElement.style.setProperty('--sm-tren', `${Math.max(0, Math.round(main.getBoundingClientRect().top + scrollY))}px`); }

  // So hang va be ngang o tinh theo cho con lai cua ke
  let hen = 0;
  function xep() { if (!hen) hen = requestAnimationFrame(() => { hen = 0; xepNgay(); }); }
  function xepNgay() {
    const o = sanh.querySelector('.sm-o');
    if (o) {
      const h = o.clientHeight, rong = o.clientWidth, gap = parseFloat(getComputedStyle(o).rowGap) || 8;
      if (h > 0 && rong > 0) {
        const hang = Math.max(1, Math.min(3, Math.floor((h + gap) / ((h < 340 ? 104 : 150) + gap)))), cao = Math.floor((h - gap * (hang - 1) - 12) / hang);
        const rongO = Math.floor(Math.min(cao * .86, (rong - gap * 2) / 2.15)), khoa = `${hang}|${rongO}`;
        if (o.dataset.xep !== khoa) { o.dataset.xep = khoa; o.style.gridTemplateRows = `repeat(${hang},minmax(0,1fr))`; o.style.gridAutoColumns = `${Math.max(90, rongO)}px`; window.ssTen_o?.(); }
      }
    }
    mui();
  }
  const cuon = () => sanh.querySelector('.sm-o');
  function mui() {
    const o = cuon(), du = o ? o.scrollWidth - o.clientWidth : 0;
    lui.hidden = !o || o.scrollLeft <= 4; toi.hidden = !o || o.scrollLeft >= du - 4;
  }
  const chayToi = v => cuon()?.scrollBy({ left: v * Math.max(160, cuon().clientWidth * .8), behavior: w.calm ? 'auto' : 'smooth' });
  lui.onclick = () => chayToi(-1); toi.onclick = () => chayToi(1);
  ke.addEventListener('wheel', e => { const o = cuon(); if (!o || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || e.ctrlKey) return; o.scrollLeft += e.deltaY * (e.deltaMode ? 30 : 1); e.preventDefault(); }, { passive: false });

  // ----- Ke ngang: gom moi o tro cua app.js vao mot luoi cuon ngang; muc Casino Live, quang cao xep cuoi ke -----
  let khoaCu = '', viTri = 0;
  const lobby0 = lobby;
  lobby = () => {
    const cu = cuon(); if (cu) viTri = cu.scrollLeft;
    lobby0();
    // Su kien le co the goi lobby() khi con dang nap tep (bien hu, loi tat chua dung xong): doi nap xong moi dung khung
    if (document.readyState !== 'loading') dungKhung();
    const khoa = `${tab}|${cat}|${onlyFav}`, moi = khoa !== khoaCu; khoaCu = khoa; if (moi) viTri = 0;
    for (const b of cot.children) b.setAttribute('aria-pressed', String(b.dataset.cat ? tab === 'game' && b.dataset.cat === cat && !(onlyFav && cat === 'all') : b.dataset.tab ? tab === 'daily' : onlyFav));
    vao = moi; gom();
  };
  // Gom moi thu trong #lobby vao mot ke, giu thu tu: quang cao, the su kien le o dau van o dau. Muc Casino Live xep cuoi.
  // Tep nap sau (su kien le) chen them sau khi sanh da ve: bo theo doi ben duoi goi lai ham nay
  let vao = false;
  function gom() {
    if (tab !== 'game' || !sanh.querySelector('.tile')) return void mui();
    let l = cuon(); const moiKe = !l;
    if (moiKe) { l = tao('div', 'games sm-o' + (vao && !w.calm ? ' sm-vao' : '')); l.addEventListener('scroll', mui, { passive: true }); }
    const con = [...sanh.children], vt = moiKe ? con.length : con.indexOf(l), truoc = [], sau = [], cuoi = [];
    con.forEach((e, i) => {
      if (e === l) return;
      if (e.matches('h2.sec')) return e.remove();
      const ra = i < vt ? truoc : sau;
      if (e.matches('.lvs')) cuoi.push(e); else if (e.matches('.games')) { ra.push(...e.children); e.remove(); } else ra.push(e);
    });
    if (!moiKe && !truoc.length && !sau.length && !cuoi.length) return;
    l.prepend(...truoc); l.append(...sau, ...cuoi);
    if (moiKe) sanh.append(l);
    l.querySelectorAll(':scope>.tile').forEach((t, i) => { t.style.setProperty('--i', Math.min(i, 17)); t.style.setProperty('--n', i % 7); if (!t.querySelector(':scope>.sm-tia')) t.append(tao('i', 'sm-tia')); });
    xepNgay(); l.scrollLeft = viTri; mui();
  }
  new MutationObserver(gom).observe(sanh, { childList: true });

  // ----- Nhip sanh: dung yen thi gan nhu khong ve lai (may chip onboard). Canvas: moi luc chi bang quang cao va SO_DONG o dang thay cu dong, 15 khung/giay;
  // o khac dung o khung cuoi. Vien, quang, tia sang: thay hoat canh CSS chay mai bang mot cu loe ngan, moi lan mot cho (Web Animations, chi transform va opacity) -----
  const SO_DONG = { cao: 2, vua: 1, nhe: 0 }, mucDh = () => document.documentElement.dataset.dohoa || 'cao', daVe = new WeakMap();
  let dien = new Set(), chiO = null;
  const doiCo = window.ResizeObserver && new ResizeObserver(l => { for (const e of l) daVe.delete(e.target); });
  const oThay = () => { const k = ke.getBoundingClientRect(); return [...sanh.querySelectorAll('.sm-o>.tile')].filter(t => { const r = t.getBoundingClientRect(); return r.left > k.left - 20 && r.right < k.right + 20 && r.top > k.top - 20 && r.bottom < k.bottom + 20; }); };
  window.ssLoc = (s, ms) => { // g/sanhsong.js hoi: khung nay co ve lai canh s khong
    if (!s.hien) { doiCo?.observe(s.cv); return true; }
    if (daVe.get(s.cv) !== ssMoi) { daVe.set(s.cv, ssMoi); return true; }
    if (w.calm) return false;
    if (s.rong) return mucDh() !== 'nhe';
    const o = s.cv.closest('.tile'); return o === chiO || dien.has(o);
  };
  ke.addEventListener('pointerover', e => { if (e.pointerType === 'mouse') chiO = e.target.closest('.sm-o>.tile'); }); ke.addEventListener('pointerleave', () => { chiO = null; });
  // Cham o tro: o nhun roi no vong sang va tia (0,32 giay, chi transform va opacity), xong moi mo tro. Lenh click() cua may thi mo ngay
  let dangNo = false;
  ke.addEventListener('click', e => {
    const b = e.target.closest('.sm-o>.tile>.play');
    if (!b || !e.isTrusted || w.calm || !b.animate) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (dangNo) return; dangNo = true;
    const r = b.getBoundingClientRect(), no = tao('div', 'sm-no');
    Object.assign(no.style, { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 2}px`, width: `${r.width}px`, height: `${r.width}px` });
    no.append(tao('b'), ...Array.from({ length: 10 }, (_, i) => { const t = tao('i'); t.style.setProperty('--g', `${i * 36 + 12}deg`); return t; }));
    document.body.append(no);
    b.parentNode.animate([{ transform: 'none' }, { transform: 'scale(.9)', offset: .25 }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'scale(1.06)' }], { duration: 320, easing: 'ease-out' });
    setTimeout(() => { dangNo = false; b.click(); no.remove(); }, 320);
  }, true);
  let luot = 0;
  const nghi = () => w.calm || document.hidden || document.getElementById('dlg').open;
  const loe = (e, khung, ms, them) => e?.isConnected && e.animate?.(khung, { duration: ms, easing: 'ease-in-out', ...them });
  setInterval(() => {
    if (nghi()) return;
    const ds = oThay(), n = SO_DONG[mucDh()]; dien = new Set(Array.from({ length: Math.min(n, ds.length) }, (_, i) => ds[(luot * n + i * Math.ceil(ds.length / n)) % ds.length]));
    if (mucDh() === 'nhe') return void luot++;
    const t = ds[luot * 5 % (ds.length || 1)]?.querySelector('.sm-tia'); loe(t, [{ opacity: 1, transform: 'translateX(-130%) skewX(-18deg)' }, { opacity: 1, transform: 'translateX(330%) skewX(-18deg)' }], 700);
    const nutDuoi = document.querySelectorAll('.bottom nav button :is(img,svg)'); if (luot % 2) loe(nutDuoi[(luot >> 1) % (nutDuoi.length || 1)], [{ transform: 'none' }, { transform: 'translateY(-5px) rotate(-9deg)' }, { transform: 'rotate(9deg) scale(1.08)' }, { transform: 'none' }], 600);
    else loe(document.querySelector('.k-dautu .k-dola'), [{ transform: 'none' }, { transform: 'scale(1.16) rotate(14deg)' }, { transform: 'none' }], 500);
    luot++;
  }, 2600);

  // ----- Dai nguoi thang: tin no hu cua may chu (GET /api/nohu qua window.noHu); tin gia lap cua ban DEV ghi ro "mô phỏng" -----
  const tin = []; let viTin = 0;
  const gon = t => t.length > 8 ? t.slice(0, 6) + '***' : t;
  function veThang() {
    const muc = tin.map(x => {
      const s = tao('span', 'sm-tin'), tro = GAMES.find(g => g.id === x.tro)?.name || String(x.tro);
      s.append(tao('b', '', gon(x.ten)), tao('em', '', tro), tao('strong', '', '+' + fmt(x.chip)));
      if (String(x.id).startsWith('gia')) s.append(tao('small', '', MO_PHONG));
      return s;
    });
    muc.unshift(...[...document.querySelectorAll('.ticker .dle-tin')].map(e => tao('span', 'sm-tin sm-le', '✦ ' + e.textContent.replace(/\s*·\s*$/, ''))));
    muc.push(tao('span', 'sm-tin', CHIP_CHOI));
    // Hai ban noi nhau: chay het ban dau thi ban hai dung dung cho cu, khong hut quang
    const hai = muc.map(x => { const c = x.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.classList.add('sm-lap'); return c; });
    chay.replaceChildren(...muc, ...hai);
    viTin = 0; chay.style.transition = 'none'; chay.style.transform = 'none';
  }
  // Moi 4 giay truot sang tin ke, dung lai cho doc: khong phai ve lai lien tuc nhu chu chay
  setInterval(() => {
    const ds = chay.children, n = ds.length / 2; if (nghi() || n < 1) return;
    if (viTin >= n) { viTin = 0; chay.style.transition = 'none'; chay.style.transform = 'none'; chay.getBoundingClientRect(); }
    viTin++; chay.style.transition = 'transform .5s ease-in-out'; chay.style.transform = `translateX(${ds[0].offsetLeft - ds[viTin].offsetLeft}px)`;
  }, 4000);
  const thay = new Set();
  function them(x) {
    if (!x || typeof x.ten !== 'string' || !Number.isSafeInteger(x.chip) || x.chip <= 0 || (x.id !== undefined && thay.has(x.id))) return;
    if (x.id !== undefined) thay.add(x.id);
    tin.unshift(x); if (tin.length > 8) tin.pop();
    veThang();
  }
  const noHu0 = window.noHu;
  window.noHu = x => { them(x); noHu0?.(x); };
  // khung.js dung bong chat sau lan ve sanh dau tien: dua no len thanh tren cho khoi de len ke tro
  document.addEventListener('DOMContentLoaded', () => { const bong = document.querySelector('.k-bong'); if (bong) (document.querySelector('.khung') || document.querySelector('.sm-dinh'))?.append(bong); });
  // Rong Ho: g/ban.js gan canh bang rieng (dau thu ve phang); sanh DEV ve logo dong chu du an gui (g/sanhsong.js ssLogo). longhoni: san cho tro Long Ho Dai Chien
  document.addEventListener('DOMContentLoaded', () => { if (typeof SS_CANHS === 'object') SS_CANHS.longho = SS_CANHS.longhoni = ssLogo; });
  // O Boss Lon: hinh dai dien dong rieng (assets/generated/boss/o-bosslon.webp) thay cho ca dai khung phuong hoang cua tro
  document.addEventListener('DOMContentLoaded', () => { if (typeof ART === 'object' && ART.bosslon) { ART.bosslon = () => '<image href="dev/boss/o-bosslon.webp" width="160" height="160" preserveAspectRatio="xMidYMid slice"/>'; lobby(); } });
  document.addEventListener('DOMContentLoaded', () => { if (window.noHuGia) for (let i = 0; i < 4; i++) them(window.noHuGia()); });
})();
