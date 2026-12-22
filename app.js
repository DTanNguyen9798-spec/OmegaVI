const $ = id => document.getElementById(id);
let w = { free: 0, paid: 0, locked: 0, chip: 0, day: '', spun: '', streak: 0 };
try { Object.assign(w, JSON.parse(localStorage.getItem('omegavi'))); } catch {}
const day = (back = 0) => new Date(Date.now() - back * 864e5).toLocaleDateString('sv');
function save() {
  $('pts').textContent = w.free + w.paid + w.locked;
  $('chip').textContent = w.chip;
  try { localStorage.setItem('omegavi', JSON.stringify(w)); } catch {}
}
const views = {
  checkin() {
    const done = w.day === day();
    $('body').innerHTML = `<h2>Điểm danh</h2><p>Chuỗi: ${w.streak} ngày</p><p>Mỗi ngày nhận 100 điểm FREE</p>
      <button class="go" id="act" ${done ? 'disabled' : ''}>${done ? 'Đã nhận hôm nay' : 'Nhận 100 điểm'}</button>`;
    $('act').onclick = () => {
      if (w.day === day()) return;
      w.streak = w.day === day(1) ? w.streak + 1 : 1;
      w.day = day(); w.free += 100; save(); views.checkin();
    };
  },
  spin() {
    const done = w.spun === day();
    $('body').innerHTML = `<h2>Vòng quay miễn phí</h2><p>▼</p><div id="wheel"></div><p id="out">Mỗi ngày một lượt</p>
      <button class="go" id="act" ${done ? 'disabled' : ''}>Quay</button>`;
    $('act').onclick = () => {
      if (w.spun === day()) return;
      const prize = [10, 20, 30, 50, 80, 100][Math.floor(Math.random() * 6)];
      w.spun = day(); w.free += prize; save();
      $('act').disabled = true;
      $('wheel').style.transform = `rotate(${1800 + Math.random() * 360}deg)`;
      const out = $('out');
      setTimeout(() => { out.textContent = `Trúng ${prize} điểm FREE!`; }, 3000);
    };
  },
  shop() {
    // LOCKED khong mua duoc chip
    $('body').innerHTML = `<h2>Đổi chip</h2><p>10 điểm = 100 chip</p><p>FREE ${w.free} · PAID ${w.paid} · LOCKED ${w.locked}</p>
      <button class="go" id="act" ${w.free + w.paid < 10 ? 'disabled' : ''}>Đổi</button>`;
    $('act').onclick = () => {
      if (w.free + w.paid < 10) return;
      const f = Math.min(10, w.free);
      w.free -= f; w.paid -= 10 - f; w.chip += 100; save(); views.shop();
    };
  },
};
const open = () => { if (!$('dlg').open) $('dlg').showModal(); };
document.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { views[b.dataset.open](); open(); });
document.querySelectorAll('[data-game]').forEach(b => b.onclick = () => {
  $('body').innerHTML = `<h2>${b.dataset.game}</h2><p>Bàn này sắp mở.</p>`; open();
});
$('close').onclick = () => $('dlg').close();
save();
