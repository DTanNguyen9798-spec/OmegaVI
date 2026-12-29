// Chi ban DEV (dev/phong.js): phan chung o trinh duyet cua phong choi chung. Moi tro dang ky mot ham ve(d, moi); tep nay lo vao ban, hoi trang thai theo nhip,
// gui nuoc di, roi ban khi dong tro va dong bo vi. Khach chua dang nhap van choi mot minh nhu cu.
(() => {
  if (document.documentElement?.dataset?.api === undefined) return;
  const NHIP = 900;
  let S = null; // { tro, ve, d, hen, so, dang, ver, ky, den }
  const coPhong = () => !!window.taiKhoan?.nguoi?.() && !!window.choiMayChu?.co();

  async function goi(path, body) {
    if (body) body = { uid: window.taiKhoan?.nguoi?.()?.id, ...body };
    try {
      const r = await fetch('/api/phong/' + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: path === 'roi', signal: AbortSignal.timeout(8000) } : { signal: AbortSignal.timeout(8000) });
      return { ...(await r.json().catch(() => ({ error: 'Không nối được máy chủ' }))), ok: r.ok, status: r.status };
    } catch { return { ok: false, status: 0, error: 'Không nối được máy chủ' }; }
  }
  // Cau tra loi den muon hon cau da ve thi bo
  function nhan(s, so, d) {
    if (S !== s || so < s.daNhan) return;
    s.daNhan = so;
    const loi = d.ok ? '' : d.error;
    if (d.ok) {
      // Vi doi o may chu (chia bai, tra thuong): nap lai vi qua net.js
      if (d.ver !== s.ver) { s.ver = d.ver; window.taiKhoan?.napViMay?.().then(ok => { if (!ok) s.ver = null; }); }
      const cu = s.d; s.d = d; s.den = performance.now() + (d.con || 0);
      const { con: _, ok: __, status: ___, ...phan } = d, ky = JSON.stringify(phan);
      if (ky !== s.ky) { s.ky = ky; s.ve(d, cu, s.loi); }
      s.gio?.(Math.ceil((s.den - performance.now()) / 1000));
    } else {
      if (d.status === 401) return dong();
      s.loi = loi; if (s.d) s.ve(s.d, s.d, loi); else s.ve(null, null, loi);
    }
  }
  async function hoi() {
    const s = S; if (!s) return;
    clearTimeout(s.hen);
    if (!document.hidden || s.d?.pha === 'choi') { const so = ++s.so; nhan(s, so, await goi('xem?tro=' + s.tro)); }
    if (S === s) { clearTimeout(s.hen); s.hen = setTimeout(hoi, NHIP); }
  }
  async function gui(viec, them = {}) {
    const s = S; if (!s || s.dang) return;
    s.uid = window.taiKhoan?.nguoi?.()?.id;
    s.dang = true; s.loi = '';
    const so = ++s.so, d = await goi(viec, { tro: s.tro, ...them });
    s.dang = false; nhan(s, so, d);
    // Dong tro luc lenh vao ban con tren duong: may chu da xep ghe ma dong() chua biet, khong roi thi bi chia bai va tru chip
    if (!S && viec === 'vao' && d.ok && !d.ngoai) goi('roi', { tro: s.tro, uid: s.uid }).then(() => window.taiKhoan?.napViMay?.());
    if (S === s && d.ok) s.loi = '';
  }
  // Dong tro: roi ban (dang giua van thi phan con lai duoc danh tu dong), roi nap vi
  function dong() {
    const s = S; if (!s) return; S = null; clearTimeout(s.hen); clearInterval(s.dem);
    if (s.d && !s.d.ngoai) goi('roi', { tro: s.tro }).then(() => window.taiKhoan?.napViMay?.());
  }
  function mo(tro, ve, gio) {
    if (S?.tro !== tro) { dong(); S = { tro, ve, gio, d: null, so: 0, daNhan: 0, ver: null, ky: '', loi: '', den: 0 }; const s = S; s.dem = setInterval(() => { if (S === s && s.d) s.gio?.(Math.max(0, Math.ceil((s.den - performance.now()) / 1000))); }, 250); ve(null, null, ''); hoi(); }
    else { S.ky = ''; if (S.d) S.ve(S.d, S.d, ''); }
    onLeave = dong;
  }
  addEventListener('pagehide', dong);
  window.phongChung = { coPhong, mo, gui, dong, ve: () => { if (S) S.ve(S.d, S.d, S.loi); }, dang: () => !!S };
})();
