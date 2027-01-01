// Long Ho Dai Chien (chi DEV): tro rieng, ban ni xanh theo hinh chu du an gui. Ban chung (dev/banchung.js) goi qua window.bcTro:
// may chu dem gio, giu chip, rut la, tra chip (live.js: LUAT.longhoni; cua phu dev/rongho-luat.js). Tep nay chi ve va dien lai.
// Man VS, an mung, thu song dong lay tu dev/rongho.js (window.rhDung). Nap SAU dev/cuocao.js, dev/banchung-hieuung.js, TRUOC dev/banchung.js.
(() => {
  if (typeof PLAY !== 'object' || !window.rhDung || !window.bcTro || typeof bnLa !== 'function') return;
  const ID = 'longhoni', TEN = 'Long Hổ Đại Chiến', R = window.rhDung, PHU = window.rhPhu;
  const BEN = { d: 'Rồng', t: 'Hổ', h: 'Hòa' }, THU = { d: 'rong', t: 'ho' }, KQ = { d: 'Rồng thắng', t: 'Hổ thắng', h: 'Hòa' };
  if (!GAMES.some(g => g.id === ID)) GAMES.push({ id: ID, name: TEN, cat: 'table', sec: 1, ready: 1, fresh: 1, bg: '#1f7a4f,#3a0612' });
  // O tam o sanh (agent sanh thay bang logo rieng)
  ART[ID] = () => '<image href="/dev/rongho/rong.webp" x="-8" y="18" width="104" height="104"/><image href="/dev/rongho/ho.webp" x="64" y="18" width="104" height="104"/>';

  let banS = null, cuaMinh = {}, tuCuoc = false, vanTu = 0, dang = false, vanMoi = 0, soNguoi = 0;
  const guest = () => !window.taiKhoan?.nguoi?.();
  const noiKq = q => `Rồng ${face(q.d[0])}, Hổ ${face(q.t[0])}: ${KQ[q.win]}`;

  // ----- Hai nguoi chia bai doi ca (assets/generated/nguon/rongho_chia.py), chi nap dai cua nguoi dang truc. Moi lan vao ban hoac sau 8 van thi
  // doi nguoi, chi doi giua hai van. Dung yen: vai giay chop mat, thinh thoang mim cuoi. Cu chi: chao khi mo ban, co nguoi vao; moi khi mo cua
  // dat; vo tay khi minh thang; cuoi lon khi thang dam hoac Hoa; tiec khi minh thua. Cu chi nao cung di tu tu the tay dat ban (khung 0).
  // Chi ve lai khi doi khung; muc do hoa nhe tro xuong chi dung vai khung -----
  const KW = 260, KH = 364, COT = 8, CA_VAN = 8;
  const day = (a, b, ms) => Array.from({ length: b - a + 1 }, (_, i) => [a + i, ms]), nghi = ds => [[0, 150], ...ds, [0, 200]]; // [khung, ms]
  const NGUOI = [
    { tep: ['chia', 'chia_mat'], // 0..31 cu chi tay, 32.. bieu cam (moi tam 9 khung: cho, cuoi, cuoi lon, tiec, nguoi dan)
      du: { chop: [[2, 130]], cuoi: nghi(day(41, 49, 170)), vay: nghi(day(4, 19, 130)), moi: nghi([[28, 180], [29, 500], [30, 600], [31, 200]]),
        vo: nghi([20, 21, 22, 23, 22, 23, 24, 25, 26, 27, 26, 27, 20].map(k => [k, 125])), to: nghi([...day(50, 58, 130), [57, 500], [58, 600], [55, 150], [52, 150]]),
        buon: nghi([...day(59, 67, 150), ...day(68, 76, 150)]) },
      it: { chop: [[2, 130]], cuoi: [[3, 900]], vay: nghi([[6, 300], [10, 300], [13, 300]]), moi: nghi([[29, 900]]), vo: nghi([[21, 200], [22, 200], [21, 200], [22, 200]]),
        to: nghi([[53, 250], [57, 900]]), buon: nghi([[63, 900]]) } },
    { tep: ['chia2'], // 0..8 cho, 9..17 cuoi nhay mat, 18..26 cuoi lon, 27..35 tiec, 36..44 tiec ve mim cuoi
      du: { chop: [[1, 90], [2, 120]], cuoi: nghi(day(3, 8, 220)), vay: nghi(day(9, 17, 160)), moi: nghi([[3, 200], [4, 700], [5, 300]]),
        vo: nghi([...day(9, 17, 140), [13, 400]]), to: nghi([...day(18, 26, 130), [20, 500], [21, 600]]), buon: nghi([...day(27, 35, 150), ...day(36, 44, 150)]) },
      it: { chop: [[2, 130]], cuoi: [[3, 900]], vay: nghi([[10, 300], [13, 600]]), moi: nghi([[4, 900]]), vo: nghi([[10, 300], [13, 700]]), to: nghi([[20, 900]]), buon: nghi([[30, 900]]) } },
  ];
  const UU = { chop: 0, cuoi: 0, moi: 1, vay: 2, vo: 3, to: 3, buon: 3 }; // cu chi dang chay chi bi cu chi cao hon ngat
  const ANH = {};
  let khung = 0, hen = 0, hang = [], loai = '', vayLuc = -1e9, ca = -1, soVan = 0, roiBan = true;
  const nhe = () => (window.DH?.cfg().tiet ?? 0) >= 2;
  const bo = () => NGUOI[ca][nhe() ? 'it' : 'du'];
  function veChia() {
    const c = document.querySelector('#body .lh-chia'), n = NGUOI[ca];
    if (!c?.getContext || !n?.tep.every(t => ANH[t]?.naturalWidth)) return; // chua nap xong: giu hinh cu
    const t = n.tep.length > 1 && khung >= 32, i = t ? khung - 32 : khung, g = c.getContext('2d'); g.clearRect(0, 0, KW, KH);
    g.drawImage(ANH[n.tep[t ? 1 : 0]], i % COT * KW, Math.floor(i / COT) * KH, KW, KH, 0, 0, KW, KH);
  }
  function doiCa() {
    ca = (ca + 1) % NGUOI.length; soVan = 0; khung = 0; hang = []; loai = '';
    for (const t of NGUOI[ca].tep) if (!ANH[t]) { ANH[t] = new Image(); ANH[t].onload = veChia; ANH[t].src = `/dev/rongho/${t}.webp`; }
    veChia();
  }
  function nhipChia() {
    clearTimeout(hen);
    if (!hang.length) loai = '';
    const [k, ms] = hang.length ? hang.shift() : [0, 2200 + Math.random() * 2800];
    khung = k; veChia();
    hen = setTimeout(() => {
      if (!document.querySelector?.('#body .lh-chia') || still()) return void (dang = false);
      if (!loai && !document.hidden) { loai = Math.random() < .75 ? 'chop' : 'cuoi'; hang = [...bo()[loai]]; }
      nhipChia();
    }, ms);
  }
  function cuChi(ten) {
    if (still() || !dang || UU[loai] > 0 && UU[loai] >= UU[ten]) return;
    loai = ten; hang = [...bo()[ten]]; nhipChia();
  }
  const chaoVay = () => { if (performance.now() - vayLuc > 15000) { vayLuc = performance.now(); cuChi('vay'); } };
  function moChia() {
    if (roiBan) { roiBan = false; doiCa(); } // moi lan vao ban la mot ca moi
    veChia(); if (!dang && !still()) { dang = true; nhipChia(); chaoVay(); }
  }
  const tatChia = () => { clearTimeout(hen); dang = false; hang = []; loai = ''; khung = 0; vayLuc = -1e9; roiBan = true; };

  // ----- Man -----
  const he = l => `x${String(PHU.HE[l] / 100).replace('.', ',')}`;
  const chinh = (k, an, o) => {
    const v = o.chips[k], kq = !o.shown ? '' : o.res.win === k ? ' rh-thang' : ' rh-thua', hoan = o.res?.win === 'h' && k !== 'h' && o.shown?.[k] ? ' rh-hoan' : '';
    const kieu = o.shown ? o.res.win === k || o.res.win === 'h' ? 'gam' : 'thua' : '';
    return `<button type="button" class="lh-cua lh-k-${k} rh-k-${k}${kq}${hoan}" data-bn="${k}" aria-label="${BEN[k]}, ${an}${v ? `, đang đặt ${fmt(v)}` : ''}">
      ${THU[k] ? `<span class="rh-thu" data-than="${THU[k]}" data-kieu="${kieu}" aria-hidden="true"></span>` : ''}
      <span class="lh-ten">${BEN[k]}</span><span class="lh-an">${an}</span>${R.tenWin(k)}${R.chipMinh(k, v)}${R.xuVe(k, o)}</button>`;
  };
  const PHU_O = [['xiu', 'Xỉu', 'A–6'], ['tai', 'Tài', '8–K'], ['s3', '♥', 'cơ'], ['s2', '♦', 'rô'], ['s1', '♣', 'chuồn'], ['s0', '♠', 'bích'], ['den', 'Đen', 'lá đen'], ['do', 'Đỏ', 'lá đỏ']];
  const phu = (b, o) => `<div class="lh-phu lh-phu-${b}" role="group" aria-label="Cửa phụ ${BEN[b]}">${PHU_O.map(([l, chu, ghi]) => {
    const k = `${b}_${l}`, v = o.chips[k], kq = !o.shown ? '' : PHU.trung(k, o.res) ? ' rh-thang' : ' rh-thua';
    return `<button type="button" class="lh-p p-${l}${kq}" data-bn="${k}" aria-label="${PHU.ten(k)}, trả ${he(l)}${v ? `, đang đặt ${fmt(v)}` : ''}"><b>${chu}</b><small>${he(l)}</small><i>${ghi}</i>${R.chipMinh(k, v)}</button>`;
  }).join('')}</div>`;
  const LUAT = () => `<details class="bn-luat"><summary>Luật</summary><p class="rule">Mỗi bên một lá từ giày 8 bộ, trộn lại mỗi ván. A nhỏ nhất, K lớn nhất, không xét chất. Rồng, Hổ ăn 1:1. Hòa ăn 11,8:1 (nhận x12,8); Hòa thì cửa Rồng, Hổ được hoàn một nửa (làm tròn xuống).</p>
    <p class="rule">Cửa phụ (số "x" là tổng nhận lại gồm chip đặt, làm tròn xuống), chỉ xét lá của bên đó, cả khi Hòa: Tài là lá 8 đến K, Xỉu là lá A đến 6 (lá 7 thua cả hai), chất, Đen, Đỏ.</p>
    <p class="rule">Tỉ lệ trả về trung bình: Rồng, Hổ 96,27%; Hòa 95,61%; Tài, Xỉu 92,31%; chất, Đen, Đỏ 95%.</p></details>`;
  function html(view) {
    const { res, shown, tra, msg = guest() ? 'Đăng nhập để vào bàn và đặt chip' : 'Chọn chip rồi chạm vào cửa để đặt' } = view;
    const chips = shown || cuaMinh, cuoc = Object.values(chips).reduce((a, b) => a + b, 0), h = banS?.cau ?? [], dem = k => h.filter(x => x === k).length;
    const o = { res, shown, chips, tra, t: R.nhip() }, la = (k, i) => R.la(o, k, i);
    const hoan = res?.win === 'h' && (shown?.d || shown?.t) ? '<small>Hòa: cửa Rồng, Hổ được hoàn một nửa</small>' : '';
    return `<div class="bnc lh ${shown ? 'lh-xong' : ''} ${w.chiaNhanh ? 'bn-toc' : ''}">
      <div class="lh-tren"><h2><span>Long Hổ</span> <em>Đại Chiến</em></h2>
        <div class="lh-su" role="img" aria-label="Lịch sử ${h.length} ván: Rồng ${dem('d')}, Hòa ${dem('h')}, Hổ ${dem('t')}">${h.length ? h.slice(-16).map(k => `<i data-k="${k}">${{ d: 'R', t: 'H', h: '=' }[k]}</i>`).join('') : '<small>Chưa có ván nào</small>'}</div>
        <span class="lh-phien">Phiên <b data-van>${banS ? `#${banS.van % 1e7}` : '—'}</b> · Cược <b>${fmt(cuoc)}</b></span>
        <button type="button" class="lh-doi" id="rhDoi">Bàn tối: Rồng Hổ</button>${LUAT()}</div>
      ${guest() ? '<p class="bc-khach">Bàn này chơi chung: đăng nhập để vào bàn.</p>' : ''}
      <div class="lh-ban">
        <div class="lh-dau"><span class="lh-khay" aria-hidden="true"><i></i><i></i><i></i></span><canvas class="lh-chia" width="${KW}" height="${KH}" role="img" aria-label="Người chia bài"></canvas><span class="lh-khay" aria-hidden="true"><i></i><i></i><i></i></span></div>
        <div class="lh-bai"><b class="lh-nhan d" aria-hidden="true">Rồng</b><span class="lh-up" aria-hidden="true"></span>${la('d', 0)}<button class="go rh-dongho" id="bnGo" aria-label="Đồng hồ" disabled>…</button>${la('t', 1)}<span class="lh-up" aria-hidden="true"></span><b class="lh-nhan t" aria-hidden="true">Hổ</b></div>
        <p class="msg" aria-live="polite">${msg}${hoan}</p>
        <div class="lh-o">${phu('d', o)}<div class="lh-giua">${chinh('d', 'ăn 1:1', o)}${chinh('t', 'ăn 1:1', o)}${chinh('h', 'ăn 11,8:1', o)}</div>${phu('t', o)}</div>
      </div>
      <div class="bn-dock lh-dock"><div class="lh-nut">
        <button class="go alt" id="bnClear" disabled>Xóa đặt</button><button type="button" class="go alt" id="rhTu" aria-pressed="${tuCuoc}" ${banS ? '' : 'disabled'}>Tự cược</button>
        <button class="go alt" id="bnAgain" disabled>Cược lại</button><button class="go alt" id="bnDouble" disabled>Gấp đôi</button>
        <label class="rh-nhanh"><input type="checkbox" id="bnNhanh" ${w.chiaNhanh ? 'checked' : ''}><span>Chia nhanh</span></label></div>
        <div class="bn-thanh">${balance()}<p>Tổng cược: <b>${fmt(cuoc)}</b></p><p>Tổng thắng: <b>${fmt(shown && tra || 0)}</b></p></div></div></div>`;
  }
  window.lhHtml = view => html(view ?? {}); // cho bai kiem thu

  const ngung = () => { R.ngung(); tatChia(); tuCuoc = false; vanMoi = soNguoi = 0; };
  PLAY[ID] = (view = {}) => {
    const vao = !document.querySelector?.('#body .lh');
    if (vao) { tuCuoc = false; if (guest()) { banS = null; cuaMinh = {}; } }
    $('body').innerHTML = html(view);
    onLeave = ngung;
    if ($('rhDoi')) $('rhDoi').onclick = () => { if (!$('body').classList.contains('busy') && typeof play === 'function') play('longho'); };
    if ($('rhTu')) $('rhTu').onclick = e => { tuCuoc = !tuCuoc; e.currentTarget?.setAttribute?.('aria-pressed', tuCuoc); };
    if ($('bnNhanh')) $('bnNhanh').onchange = e => { w.chiaNhanh = !!e.target.checked; save(); $('body').querySelector?.('.bnc')?.classList.toggle('bn-toc', w.chiaNhanh); };
    // Khach: chi xem ban. Da dang nhap thi dev/banchung.js gan lai cac nut sau khi ve
    for (const e of document.querySelectorAll('#body [data-bn]')) e.onclick = () => { const m = document.querySelector('#body .msg'); if (m) m.textContent = 'Đăng nhập để vào bàn và đặt chip'; };
    if (view.shown && view.res) R.mo(view.res, view.tra); else R.tat();
    R.song(); moChia();
  };

  // ----- Phan ban chung can: ten cua, ket qua, dien lai -----
  // dev/banchung-tro.js coi moi tro THEM la "mot muc tra cho ca ban". Ban nay thi khac: may chu tra theo muc rieng cua tung nguoi (khuyen mai nap) nhu
  // Rong Ho, nen trang phai ap va gui dung muc do (khong thi may chu tu choi moi lenh dat), va noi ro so nhan lai that
  function mucRieng() {
    const mo = window.bcMucChung, ghi = window.bcGhiMuc;
    if (!mo || mo.lh) return;
    window.bcMucChung = Object.assign(id => id === ID ? TILE.ap({ ...CFG.tile, ...CFG.kmTile?.tile }, ID) : mo(id), { lh: true });
    window.bcGhiMuc = id => {
      if (id !== ID) return ghi(id);
      const L = CFG.kmTile?.tile?.[ID];
      let p = document.querySelector('#body .km-chu');
      if (L === undefined) return p?.remove();
      TILE.ap({ ...CFG.tile, ...CFG.kmTile.tile }, ID);
      if (!p) { p = document.createElement('p'); p.className = 'rule km-chu'; document.querySelector('#body .lh .msg')?.after(p); }
      p.textContent = `Khuyến mãi nạp của bạn: Rồng, Hổ nhận lại ${TILE.heLive(ID, 'd')}, Hòa ${TILE.heLive(ID, 'h')} (trả về khoảng ${String(L).replace('.', ',')}%), thay cho số ghi trên cửa. Cửa phụ không đổi.`;
    };
  }
  window.bcTro[ID] = {
    ten: k => BEN[k] ?? PHU.ten(k) ?? k,
    noi: noiKq,
    gan(cua, s) { mucRieng(); banS = s; cuaMinh = { ...cua }; },
    sau() { },
    dien(kq, cua, dat, tra) {
      PLAY[ID]({ res: kq, shown: cua, tra, msg: `${noiKq(kq)}. ${outcome(tra - dat)}` });
      $('dlg').scrollTop = 0;
      const lau = R.nhip();
      reveal(lau.ms, 'bnmo', tra - dat, dat);
      bnMoBai(lau, { net: tra - dat, bet: dat });
      const cu = kq.win === 'h' || dat && tra >= dat * 3 ? 'to' : tra > dat ? 'vo' : dat && tra < dat ? 'buon' : '';
      if (cu) setTimeout(() => cuChi(cu), lau.ms);
    },
    thang: q => k => q.win === k || PHU.trung(k, q),
    moi() { cuaMinh = {}; },
  };

  // Dam dong mo phong va may doan (dev/cuocao.js, dev/banchung-hieuung.js) tinh ban nay nhu ban Rong Ho: cung ba cua chinh
  const ve = t => t === ID ? 'longho' : t;
  if (window.cuocAo) {
    const c = window.cuocAo;
    window.cuocAo = { ...c, ...Object.fromEntries(['so', 'nguoi', 'nguoiCua', 'nhip', 'cong', 'cua'].map(f => [f, (t, ...x) => c[f](ve(t), ...x)])) };
  }
  if (window.bcHieuUng) { const mo = window.bcHieuUng.mo; window.bcHieuUng.mo = t => mo(ve(t)); }
  // So phien va tu cuoc: dev/banchung.js goi window.rhBan sau moi lan ve ban
  const rhBan = window.rhBan;
  window.rhBan = s => {
    if (s.id !== ID) return rhBan?.(s);
    banS = s;
    // Co nguoi vao thi vay tay; mo cua dat van moi thi moi
    if (soNguoi && s.n > soNguoi) chaoVay();
    soNguoi = s.n;
    if (s.pha === 'dat' && s.van !== vanMoi) { vanMoi = s.van; if (++soVan > CA_VAN) doiCa(); cuChi('moi'); }
    const van = document.querySelector('#body [data-van]'); if (van) van.textContent = `#${s.van % 1e7}`;
    const tu = document.getElementById('rhTu'); if (tu) tu.disabled = false;
    if (!tuCuoc || s.pha !== 'dat' || vanTu === s.van) return;
    const b = document.getElementById('bnAgain');
    if (b && !b.disabled) { vanTu = s.van; setTimeout(() => b.click(), 0); }
  };
})();
