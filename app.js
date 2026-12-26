const $ = id => document.getElementById(id);
let w = { free: 0, paid: 0, locked: 0, chip: 0, day: '', spun: '', streak: 0, fav: [], sound: true, calm: false, played: 0, log: [], live: {}, spins: 0, claims: {}, prog: {} };
try { Object.assign(w, JSON.parse(localStorage.getItem('omegavi'))); } catch {}
// Hinh luon chuyen dong; chi dung khi nguoi choi tu bat Giam chuyen dong
if (!w.calmTay) w.calm = false;
const fmt = n => n.toLocaleString('vi-VN');
// So ngau nhien deu trong [0, n)
function rnd(n) {
  const max = Math.floor(2 ** 32 / n) * n, a = new Uint32Array(1);
  do crypto.getRandomValues(a); while (a[0] >= max);
  return a[0] % n;
}
function save() {
  $('pts').textContent = fmt(w.free + w.paid + w.locked);
  $('chip').textContent = fmt(w.chip);
  $('lv').textContent = `Cấp ${1 + Math.floor(w.played / 20)}`;
  document.body.classList.toggle('calm', w.calm);
  try { localStorage.setItem('omegavi', JSON.stringify(w)); } catch {}
  window.onSave?.();
}
let ac;
function beep(...notes) {
  if (!w.sound) return;
  try {
    ac ||= new AudioContext();
    notes.forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * .1;
      o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.12, t); g.gain.exponentialRampToValueAtTime(.001, t + .18);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .2);
    });
  } catch {}
}

const BANNERS = [
  ['checkin', 'Ghé vịnh mỗi ngày', `Điểm danh nhận ${DIEM_NGAY_CHU} điểm`, 'denlong', '#ff5a4d,#5a0f6e'],
  ['spin', 'Quay một vòng', 'Mỗi ngày một lượt miễn phí', 'ruong', '#17a5f0,#2a1590'],
  ['baucua', 'Bầu cua tôm cá', 'Đặt chip, lắc ba viên, vui là chính', 'baucua', '#ffa51f,#b3123f'],
];
const PLAY = {}; // games.js, mini.js, g/*.js dien vao
// Tro nao co vong ve hay hen gio thi gan onLeave de don khi roi tro
let onLeave = null;
function leave() { const f = onLeave; onLeave = null; f?.(); window.hdDon?.(); traMuc(); stopReveal(); $('dlg').className = ''; }
let tab = 'game', cat = 'all', onlyFav = false;
const tile = (g, i) => `<div class="tile ${canPlay(g) ? '' : 'off'}" style="--c1:${g.bg.split(',')[0]};--c2:${g.bg.split(',')[1]};--d:${-i * .7}s"><button class="play" data-game="${g.id}">${anh3d(g.id) ?? `${WIDE}<svg viewBox="0 0 160 160" aria-hidden="true">${ART[g.id]?.() ?? ''}</svg>`}<b data-t="${g.name}">${g.name}</b></button>
  <button class="star" data-fav="${g.id}" aria-label="Yêu thích ${g.name}" aria-pressed="${w.fav.includes(g.id)}">★</button>${canPlay(g) ? g.fresh ? '<span class="tag">Mới</span>' : '' : `<span class="tag soon">${g.ready ? 'Tạm đóng' : 'Sắp mở'}</span>`}</div>`;
const canPlay = g => g.ready && PLAY[g.id] && !CFG.off.includes(g.id);
function lobby() {
  $('dot').hidden = !activePromos().some(p => p.type !== 'code' && skMoc(p).some(m => promoState(p, m) === 'ready'));
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === tab));
  $('fav').setAttribute('aria-pressed', onlyFav);
  if (tab === 'daily') {
    $('lobby').innerHTML = `<div class="grid2">
      <button class="cell" data-open="checkin">Điểm danh<small>${w.day === day() ? 'Đã nhận hôm nay' : `Đang chờ nhận ${DIEM_NGAY_CHU} điểm`}</small></button>
      <button class="cell" data-open="spin">Vòng quay<small>Còn ${spinsLeft()} lượt</small></button>
      <button class="cell" data-open="log">Lịch sử ván<small>${w.log.length} ván gần nhất</small></button>
      <button class="cell" data-open="shop">Đổi chip<small>10 điểm = 100 chip</small></button></div>`;
    return;
  }
  const list = GAMES.filter(g => (cat === 'all' || g.cat === cat) && (!onlyFav || w.fav.includes(g.id)));
  const sec = (title, l, mix = '') => l.length ? `<h2 class="sec"><span>${title}</span></h2><div class="games ${mix}">${l.map(tile).join('')}</div>` : '';
  if (!list.length) $('lobby').innerHTML = '<p class="empty">Chưa có trò nào ở đây. Bấm ★ trên ô game để thêm vào yêu thích.</p>';
  else if (cat !== 'all' || onlyFav) $('lobby').innerHTML = sec(`${onlyFav ? 'Yêu thích' : ''}${onlyFav && cat !== 'all' ? ' · ' : ''}${cat !== 'all' ? CATS[cat] : ''}`, list);
  else {
    // Quan tri chon tro de xuat thi theo danh sach do, khong thi giu cach chia san
    const feat = (CFG.feat || []).map(id => list.find(g => g.id === id)).filter(Boolean);
    $('lobby').innerHTML = sec('Đề xuất', feat.length ? feat : list.filter(g => !g.sec), 'mixa') + sec('Khám phá', feat.length ? list.filter(g => !feat.includes(g)) : list.filter(g => g.sec));
  }
}

const spinsLeft = () => (w.spun === day() ? 0 : 1) + w.spins;
// Khuyen mai: ready = nhan duoc, done = da nhan, wait = nhiem vu chua xong
// Them cua su kien: het = het suat, khach = can tai khoan, dk = chua du dieu kien. m: mot phan thuong trong skMoc(p)
function promoState(p, m = skMoc(p)[0]) {
  const got = w.claims[m.ma], tk = window.taiKhoan?.nguoi();
  if ((got && (p.type !== 'daily' || got === day())) || (p.gioihan && tk?.nhan?.[p.id] >= p.gioihan)) return 'done';
  if (p.het) return 'het';
  if (!tk && (p.dk || p.suat || p.gioihan || p.moc)) return 'khach';
  if (!skDuDk(p, { tao: tk?.tao, day: w.day, streak: w.streak })) return 'dk';
  return m.goal && (w.prog[m.tien] || 0) < m.goal ? 'wait' : 'ready';
}
function claim(p) {
  if (!duTuoi || !activePromos().some(x => x.id === p.id) || promoState(p) !== 'ready') return false;
  w.claims[p.id] = day();
  if (p.reward === 'chip') w.chip += p.amount;
  else if (p.reward === 'point') w.free += p.amount;
  else w.spins += p.amount;
  save(); beep(520, 660, 880); lobby(); return true;
}
const PRIZES = [10, 20, 30, 50, 80, 100];
// Hinh 3D cua giao dien (assets/generated/giaodien)
const hinh = (n, c = '') => `<img class="${c}" src="assets/generated/giaodien/lop/${n}.webp" alt="" draggable="false">`;
const dau = (vat, ten) => `<div class="dau">${hinh('dau', 'phong')}${hinh(vat, 'vat')}<h2>${ten}</h2></div>`;
const views = {
  promo() {}, // g/sukien.js
  checkin() {
    const done = w.day === day(), streak = done || w.day === day(1) ? w.streak : 0;
    const got = done ? (streak - 1) % 7 + 1 : streak % 7;
    $('body').innerHTML = `${dau('lich', 'Điểm danh 7 ngày')}<p>Chuỗi hiện tại: ${streak} ngày</p>
      <div class="week">${[1, 2, 3, 4, 5, 6, 7].map(i => `<span class="${i <= got ? 'got' : ''}">N${i}${hinh('xu')}<b>${DIEM_NGAY_CHU}</b></span>`).join('')}</div>
      <button class="go" id="act" ${done ? 'disabled' : ''}>${done ? 'Đã nhận hôm nay' : `Nhận ${DIEM_NGAY_CHU} điểm`}</button>`;
    $('act').onclick = () => {
      if (w.day === day()) return;
      w.streak = w.day === day(1) ? w.streak + 1 : 1;
      w.day = day(); w.free += DIEM_NGAY; save(); beep(520, 660, 780); lobby(); views.checkin();
    };
  },
  spin() {
    const done = !spinsLeft(), pt = a => `${100 + 96 * Math.sin(a * Math.PI / 180)} ${100 - 96 * Math.cos(a * Math.PI / 180)}`;
    const colors = ['#ff3f6c', '#fff4dc', '#7a35e8', '#2fe08a', '#fff4dc', '#17a5f0'];
    $('body').innerHTML = `<h2>Vòng quay miễn phí</h2><div class="wheelbox"><svg id="wheel" viewBox="0 0 200 200">${PRIZES.map((p, i) =>
      `<path d="M100 100L${pt(i * 60)}A96 96 0 0 1 ${pt(i * 60 + 60)}Z" fill="${colors[i]}"/><text x="100" y="38" font-size="20" font-weight="800" text-anchor="middle" fill="${i % 3 === 1 ? '#c3103f' : '#fff'}" transform="rotate(${i * 60 + 30} 100 100)">${p}</text>`).join('')}${coin(100, 100, 20, 0)}</svg>${hinh('vanh', 'rim')}</div>
      <p id="out">${done ? 'Mai quay tiếp nhé' : `Còn ${spinsLeft()} lượt`}</p><button class="go" id="act" ${done ? 'disabled' : ''}>Quay</button>`;
    $('act').onclick = () => {
      if (!spinsLeft()) return;
      const may = window.quayMayChu?.(); // vi khoa o may chu: may chu rut va cong diem (g/net.js)
      if (may) { $('act').disabled = true; may.then(i => i >= 0 && $('wheel') ? dien(i) : i >= 0 || views.spin()); return; }
      const i = rnd(6);
      if (w.spun !== day()) w.spun = day(); else w.spins--;
      w.free += PRIZES[i]; save(); lobby(); dien(i);
    };
    const dien = i => {
      const prize = PRIZES[i], out = $('out');
      $('act').disabled = true;
      $('wheel').style.transform = `rotate(${2160 - (i * 60 + 30) + rnd(41) - 20}deg)`;
      setTimeout(() => { out.textContent = `Trúng ${prize} điểm!`; if (out.isConnected) celebrate(prize, prize / 5); if (spinsLeft() && out.isConnected) { const a = $('act'); a.disabled = false; a.textContent = 'Quay tiếp'; a.onclick = () => views.spin(); } }, 3000);
    };
  },
  shop() {
    // LOCKED khong mua duoc chip
    $('body').innerHTML = `${dau('chip', 'Đổi chip')}<p>10 điểm = 100 chip</p><p>Điểm dùng được: ${fmt(w.free + w.paid)} · Điểm khóa: ${fmt(w.locked)}</p><p>Đang có ${fmt(w.chip)} chip</p>
      <button class="go" id="act" ${w.free + w.paid < 10 ? 'disabled' : ''}>Đổi 10 điểm</button><p class="rule">Chip chỉ để chơi, không đổi ngược ra điểm, tiền hay quà.</p>`;
    $('act').onclick = () => {
      if (w.free + w.paid < 10) return;
      const f = Math.min(10, w.free);
      w.free -= f; w.paid -= 10 - f; w.chip += 100; w.doi = (w.doi || 0) + 10; save(); beep(660); views.shop();
    };
  },
  search() {
    $('body').innerHTML = '<h2>Tìm kiếm</h2><input type="search" id="q" placeholder="Tên trò chơi" aria-label="Tên trò chơi"><div id="res"></div>';
    const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    const show = () => {
      const l = GAMES.filter(g => plain(g.name).includes(plain($('q').value.trim())));
      $('res').innerHTML = l.map(g => `<div class="row"><span>${g.name}</span><button class="go" data-game="${g.id}">${g.ready ? 'Chơi' : 'Xem'}</button></div>`).join('') || '<p class="empty">Không thấy trò nào.</p>';
    };
    $('q').oninput = show; show();
  },
  cats() {
    $('body').innerHTML = `<h2>Thể loại</h2><div class="grid2">${Object.entries(CATS).map(([k, n]) => `<button class="cell" data-cat="${k}">${n}<small>${GAMES.filter(g => k === 'all' || g.cat === k).length} trò</small></button>`).join('')}</div>`;
  },
  log() {
    $('body').innerHTML = `<h2>Lịch sử ván</h2>${w.log.map(l => `<div class="row"><span>${GAMES.find(g => g.id === l[0])?.name ?? ''}</span><b>${l[1] > 0 ? '+' : ''}${fmt(l[1])} chip</b></div>`).join('') || '<p class="empty">Chưa chơi ván nào.</p>'}`;
  },
  menu() {
    $('body').innerHTML = `${dau('rang', 'Tính năng')}<div class="grid2"><button class="cell" data-open="checkin">${hinh('lich')}Điểm danh</button><button class="cell" data-open="spin">${hinh('banh')}Vòng quay</button><button class="cell" data-open="shop">${hinh('chip')}Đổi chip</button><button class="cell" data-open="log">${hinh('so')}Lịch sử ván</button></div>
      <label class="row">Ngôn ngữ<select id="ngu" data-goc>${NGU_DS.map(([v, ten]) => `<option value="${v}" ${NGU === v ? 'selected' : ''}>${ten}</option>`).join('')}</select></label><label class="row">Âm thanh<input type="checkbox" id="snd" ${w.sound ? 'checked' : ''}></label><label class="row">Giảm chuyển động<input type="checkbox" id="calm" ${w.calm ? 'checked' : ''}></label>`+
      `<div class="grid2"><a class="cell" href="dieukhoan.html" style="color:inherit;text-decoration:none;display:block">Điều khoản sử dụng</a><a class="cell" href="riengtu.html" style="color:inherit;text-decoration:none;display:block">Chính sách riêng tư</a></div><p class="mo">Điểm và chip chỉ dùng trong game: không nạp, không rút, không đổi thưởng.</p><p class="mo"><span class="tuoi18">18+</span> Chỉ dành cho người từ 18 tuổi trở lên.</p>`;
    $('snd').onchange = e => { w.sound = e.target.checked; save(); beep(660); };
    $('calm').onchange = e => { w.calm = e.target.checked; w.calmTay = true; save(); };
    $('ngu').onchange = e => doiNgu(e.target.value);
    window.onMenu?.();
  },
};
// ----- Tu khai du 18 tuoi truoc khi vao sanh -----
// Chi la nguoi choi tu khai, khong phai kiem tuoi. Chi nho 'du' hay 'chua' o may nay: khong ngay sinh, khong gui may chu, khong dung toi vi w.
// Thu bang trinh duyet: dat san localStorage omegavi_tuoi = 'du' truoc khi mo trang
const TUOI = 'omegavi_tuoi';
let duTuoi = false;
{
  let cu = null; try { cu = localStorage.getItem(TUOI); } catch {} // bi chan thi hoi lai moi lan mo
  duTuoi = cu === 'du';
  if (!duTuoi) hoiTuoi(cu === 'chua');
}
function hoiTuoi(chua) {
  const hop = $('tuoi'), dlg = $('dlg'); let skCho = false;
  const nho = v => { try { v ? localStorage.setItem(TUOI, v) : localStorage.removeItem(TUOI); } catch {} };
  const ve = tuChoi => {
    $('tuoiHoi').hidden = tuChoi; $('tuoiChao').hidden = !tuChoi;
    const k = tuChoi ? 'tuoiChao' : 'tuoiHoi';
    hop.setAttribute('aria-labelledby', k + 'T'); hop.setAttribute('aria-describedby', k + 'M');
    $(k + 'T').focus(); // tieu de chu khong phai nut, de phim Enter lo tay khong tra loi thay
  };
  const mo = () => { if (duTuoi) return; if (!hop.open) hop.showModal(); ve(chua); };
  dlg.showModal = () => {}; // chua tra loi thi khong tro, qua hay su kien nao mo len duoc, ke ca noi goi thang dlg.showModal()
  hop.addEventListener('cancel', e => e.preventDefault());
  hop.addEventListener('close', mo); // Esc lien tiep hay nut Lui cua dien thoai van dong duoc hop: mo lai
  // Bat o window truoc moi trinh nghe khac: chua tra loi thi khong cu bam hay phim nao toi duoc sanh, nhac sanh cung chua bat
  const bat = e => {
    const b = e.type === 'click' && e.target.closest?.('[data-tuoi]');
    if (b && b.dataset.tuoi === 'du') return vao();
    e.stopPropagation(); if (e.key === 'Escape') e.preventDefault();
    if (b) { chua = b.dataset.tuoi === 'chua'; nho(b.dataset.tuoi); ve(chua); }
  };
  const LOAI = ['click', 'pointerdown', 'touchend', 'keydown'];
  LOAI.forEach(k => addEventListener(k, bat, true));
  function vao() {
    duTuoi = true; nho('du'); delete dlg.showModal; hop.close();
    LOAI.forEach(k => removeEventListener(k, bat, true));
    if (skCho) window.skVao(); // cua so su kien luc dang nhap da doi san
  }
  document.addEventListener('DOMContentLoaded', () => { const goc = window.skVao; if (goc) window.skVao = () => { if (duTuoi) goc(); else skCho = true; }; });
  $('tuoiNgu').innerHTML = NGU_DS.map(([v, ten]) => `<option value="${v}" ${NGU === v ? 'selected' : ''}>${ten}</option>`).join('');
  $('tuoiNgu').onchange = e => doiNgu(e.target.value);
  mo();
}
const open = () => { if (!$('dlg').open) $('dlg').showModal(); };
function play(id) {
  if (!duTuoi) return;
  leave();
  $('dlg').className = 'g-' + id;
  const g = GAMES.find(x => x.id === id);
  $('dlg').style.setProperty('--g', g.bg.split(',')[1]);
  const live = w.live[id] && !w.live[id].done;
  if (PLAY[id] && (canPlay(g) || live)) PLAY[id]();
  else $('body').innerHTML = `<h2>${g.name}</h2><div class="o-dong">${anh3d(id) ?? `<svg viewBox="0 0 160 130" aria-hidden="true">${ART[id]?.() ?? ''}</svg>`}</div><p>${g.ready ? 'Trò này đang tạm đóng.' : 'Trò này đang được làm, sẽ mở sau.'}</p>`;
  open();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.open) { leave(); $('dlg').style.removeProperty('--g'); views[d.open](); open(); }
  else if (d.game) play(d.game);
  else if (d.fav) { w.fav = w.fav.includes(d.fav) ? w.fav.filter(x => x !== d.fav) : [...w.fav, d.fav]; save(); lobby(); }
  else if (d.cat) { cat = d.cat; onlyFav = false; tab = 'game'; lobby(); $('dlg').close(); }
  else if (d.tab) { tab = d.tab; cat = 'all'; onlyFav = false; lobby(); }
});
$('fav').onclick = () => { onlyFav = !onlyFav; tab = 'game'; lobby(); };
$('close').onclick = () => $('dlg').close();
$('dlg').onclose = () => { if ($('dlg').open) return lobby(); leave(); lobby(); };
// Banner: canh vinh kho bau, cac tro de xuat, roi vong quay; cham nho ben duoi de chon
let slide = 0, slideTimer = 0;
const slideBtn = (to, t, sub, go, bg, art, cls = '') => `<button class="sl ${cls}" ${views[to] ? 'data-open' : 'data-game'}="${to}" style="--c1:${bg.split(',')[0]};--c2:${bg.split(',')[1]}"><strong>${t}</strong><span>${sub}</span><em>${go}</em><span class="tile3d">${anh3d(art)}</span></button>`;
function showSlide(i) {
  const b = [...$('banner').querySelectorAll('.sl')], d = [...$('banner').querySelectorAll('[data-dot]')];
  slide = (i + b.length) % b.length;
  b.forEach((x, k) => x.classList.toggle('on', k === slide));
  d.forEach((x, k) => x.setAttribute('aria-current', k === slide));
}
function runSlides() { clearInterval(slideTimer); slideTimer = setInterval(() => showSlide(slide + 1), 5000); }
function drawBanner() {
  const ids = (CFG.feat || []).length ? CFG.feat : DEFAULT_FEAT;
  const games = ids.map(id => GAMES.find(g => g.id === id)).filter(g => g && canPlay(g));
  const [a, b] = BANNERS;
  // Su kien quan tri dat len bang quang cao di truoc; bam thi mo dung su kien (g/sukien.js)
  const sk = activePromos().filter(p => p.type !== 'code' && ['bang', 'ca'].includes(p.noi)).slice(0, 8);
  const html = sk.map(p => `<button class="sl sks" data-sk="${esc(p.id)}"><span class="sk-dau">${skAnh(p)}</span><strong>${esc(p.title)}</strong><span class="sk-mt">${esc(p.desc)}</span><em>Xem sự kiện</em></button>`).join('') + slideBtn(a[0], a[1], a[2], 'Vào ngay', a[4], 'vinhkb', 'rong')
    + games.map(g => slideBtn(g.id, g.name, 'Trò được đề xuất', 'Chơi ngay', g.bg, g.id, 'tro')).join('')
    + slideBtn(b[0], b[1], b[2], 'Vào ngay', b[4], b[3]);
  const n = sk.length + games.length + 2;
  $('banner').innerHTML = `${html}<div class="dots">${Array.from({ length: n }, (_, i) => `<button data-dot="${i}" aria-label="${i + 1}/${n}"></button>`).join('')}</div>`;
  $('banner').querySelectorAll('[data-dot]').forEach(d => d.onclick = e => { e.stopPropagation(); showSlide(+d.dataset.dot); runSlides(); });
  showSlide(slide < n ? slide : 0);
}
runSlides();
// Trang quan tri o tab khac vua luu thi cap nhat ngay
window.addEventListener('storage', e => { if (e.key === 'omegavi_admin') applyCfg(loadCfg()); });
function applyCfg(c) { CFG = c; drawBanner(); lobby(); }
document.addEventListener('DOMContentLoaded', () => { drawBanner(); save(); lobby(); }); // cho g/*.js nap xong hinh
