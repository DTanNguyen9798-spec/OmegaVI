// Man "Xem thu": canh thang lon DUNG SAN cua tung tro, luon co chu MINH HOA. Khong phai van choi:
// khong goi pay / settle / celebrate / save, khong dung toi w (chip, lich su, bang cau), khong lay ket qua nao.
// Tu chieu mot lan khi mo tro lan dau trong phien; sau do chi chieu khi bam nut. Giam chuyen dong: khong tu chieu, bam nut thi hien hinh tinh.
const XT_MS = 5200, XT_SO = 88888;
let xtMan = null, xtHen = [], xtDem = 0, xtId = '';
const xtDaXem = () => { try { return JSON.parse(sessionStorage.getItem('omegavi_xemthu')) || []; } catch { return []; } };
const xtGhi = id => { try { sessionStorage.setItem('omegavi_xemthu', JSON.stringify([...new Set([...xtDaXem(), id])])); } catch { xtBoNho.add(id); } };
const xtBoNho = new Set();
// Chi chieu khi khong co van dang do va ban khong dang dien
const xtRanh = id => { const v = w.live[id]; return !(v && !v.done) && !$('body').inert && !document.querySelector('#body .chay, #body [aria-busy=true]') && !(typeof slBusy !== 'undefined' && slBusy) && !(typeof qyBusy !== 'undefined' && qyBusy); };
const xtHtml = id => `<div class="xt-rung"><i class="xt-tia"></i><div class="xt-hinh">${(typeof anh3d === 'function' && anh3d(id)) || `<svg viewBox="0 0 160 130" aria-hidden="true">${ART[id]?.() ?? ''}</svg>`}</div><i class="xt-kim"></i><div class="xt-chu"><strong>Thắng lớn</strong><b>${fmt(0)}</b></div></div>
  <div class="xt-nhan" data-goc><b>MINH HỌA · DEMO</b><small>Cảnh dựng sẵn, không phải kết quả thật<br>Staged scene, not a real result</small></div><p class="xt-cham">Chạm để tắt</p>`;
function xtDong() {
  xtHen.forEach(clearTimeout); xtHen = []; cancelAnimationFrame(xtDem);
  const e = xtMan; xtMan = null;
  if (e) { e.classList.add('tat'); setTimeout(() => e.remove(), still() ? 0 : 300); }
}
function xtMo(id) {
  xtDong();
  const e = document.createElement('div'), yen = still();
  e.className = 'xt' + (yen ? ' yen' : ''); e.setAttribute('role', 'button'); e.setAttribute('tabindex', '0'); e.setAttribute('aria-label', 'Minh họa. Chạm để tắt');
  e.innerHTML = xtHtml(id);
  // Cham chi de tat, khong lot xuong ban choi
  for (const k of ['pointerdown', 'pointerup']) e.addEventListener(k, x => x.stopPropagation());
  e.addEventListener('click', x => { x.stopPropagation(); xtDong(); });
  e.addEventListener('keydown', x => { if (x.key === 'Enter' || x.key === ' ') { x.preventDefault(); xtDong(); } });
  $('dlg').append(e); xtMan = e; e.focus({ preventScroll: true });
  const so = e.querySelector('.xt-chu b');
  const hen = (ms, f) => xtHen.push(setTimeout(f, ms));
  hen(XT_MS, xtDong);
  if (yen) { so.textContent = fmt(XT_SO); return; }
  const m = hdTaoMan(e, 'xt-hat', true), x = innerWidth / 2, y = innerHeight * .39, rung = e.querySelector('.xt-rung');
  const lac = (luc, ms) => rung.animate([0, 1, -.8, .6, -.4, .2, 0].map((k, i) => ({ translate: `${k * luc * (i % 2 ? 1 : .6)}px ${k * luc * .7}px` })), { duration: ms });
  m.bui(40, 4);
  hen(420, () => { m.no(x, y, { n: 60, luc: 230, to: 10 }); lac(9, 480); window.sfx?.('chop'); });
  hen(800, () => { m.no(x, innerHeight * .68, { n: 34, luc: 180, to: 8 }); m.mua(46, [x, innerHeight * .62]); m.mua(60); lac(6, 420); window.sfx?.('bigwin'); });
  hen(1700, () => { m.mua(60); m.bui(60, 3.4); });
  hen(2700, () => { m.mua(46); m.no(x, y, { n: 40, luc: 200, cho: 200 }); });
  hen(3300, () => { m.no(x, innerHeight * .72, { n: 44, luc: 210, to: 9 }); lac(7, 440); });
  const t0 = performance.now() + 950;
  const dem = t => { const k = Math.min(1, Math.max(0, (t - t0) / 2350)); so.textContent = fmt(Math.round(XT_SO * (1 - (1 - k) ** 3))); if (k < 1) xtDem = requestAnimationFrame(dem); };
  xtDem = requestAnimationFrame(dem);
}
// Nut va lan chieu dau tien
{
  const nut = document.createElement('button'), choi = play, roi = leave;
  nut.className = 'xt-nut'; nut.type = 'button'; nut.textContent = 'Xem thử'; nut.hidden = true;
  nut.onclick = () => { if (xtId && xtRanh(xtId)) xtMo(xtId); };
  $('dlg').append(nut);
  const soat = () => { nut.hidden = !xtId || !xtRanh(xtId); };
  if ('MutationObserver' in window) new MutationObserver(soat).observe($('body'), { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'inert'] });
  window.leave = () => { xtDong(); xtId = ''; nut.hidden = true; roi(); };
  window.play = id => {
    choi(id);
    if (!PLAY[id] || !canPlay(GAMES.find(g => g.id === id))) return;
    xtId = id; soat();
    if (still() || !xtRanh(id) || xtDaXem().includes(id) || xtBoNho.has(id)) return;
    xtGhi(id); xtMo(id);
  };
  // Phim Esc khi dang chieu: chi tat canh minh hoa
  $('dlg').addEventListener('cancel', e => { if (xtMan) { e.preventDefault(); xtDong(); } });
}
