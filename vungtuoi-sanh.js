// Sanh ban DEV: them o ngay sinh vao form dang ky (g/net.js gui kem) khi quan tri bat. LIVE khong nap tep nay
(() => {
  const body = document.getElementById('body');
  new MutationObserver(async () => {
    const f = body.querySelector('form.tkf');
    if (f?.elements.pass?.autocomplete !== 'new-password' || f.dataset.ns) return; // chi form dang ky, hoi mot lan moi form
    f.dataset.ns = '1';
    const r = await fetch('/api/vungtuoi').then(x => x.ok ? x.json() : null).catch(() => null);
    if (!r?.hoi) return;
    f.querySelector('.rule').insertAdjacentHTML('beforebegin', '<label>Ngày sinh<input name="ns" type="date" required min="1900-01-01" autocomplete="bday"></label><p class="rule">Chỉ dùng để xét đủ 18 tuổi, không lưu lại.</p>');
    f.elements.ns.max = new Date().toLocaleDateString('sv');
  }).observe(body, { childList: true, subtree: true });
})();
