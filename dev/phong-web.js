// Chi ban DEV (dev/phong.js): phan chung o trinh duyet cua phong choi chung. Moi tro dang ky mot ham ve(d, moi); tep nay lo vao ban, hoi trang thai theo nhip,
// gui nuoc di, roi ban khi dong tro va dong bo vi. Khach chua dang nhap van choi mot minh nhu cu. Sanh cho ban co them danh sach ban dang chay (chi de xem).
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
  // Cam ket cua van ke: luu vao may nay (kho cua g/choi.js, khoa kem uid) roi gop mot hat. Trang /toi doi chieu voi bien lai sau van.
  // x: 1 = may chu chua xac nhan da giu dung hat nay. Gui lai thi dung hat cu; cam ket cua cung van bi doi thi de nguyen ban luu dau de /toi bao khong khop
  async function gopHat(s, cb) {
    if (!cb) return;
    try {
      const uid = window.taiKhoan.nguoi().id, khoa = `${cb.van}:${uid}`;
      let kho; try { kho = JSON.parse(localStorage.getItem('ov_camket')); } catch { }
      const { [khoa]: cu, ...con } = kho ?? {}, luu = m => localStorage.setItem('ov_camket', JSON.stringify(Object.fromEntries([...Object.entries(con), [khoa, m]].slice(-300))));
      if (cu && cu.c !== cb.camKet) return;
      if (cb.hat) { if (cu?.x && cu.h === cb.hat) luu({ c: cu.c, h: cu.h }); return; }
      if (s.gop) return;
      const h = cu?.h ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
      luu({ c: cb.camKet, h, x: 1 }); s.gop = true;
      const d = await goi('hat', { tro: s.tro, van: cb.van, camKet: cb.camKet, hatKhach: h }).finally(() => { s.gop = false; });
      if (d.ok && d.cb?.van === cb.van && d.cb.hat) gopHat(s, d.cb);
    } catch { } // het cho luu hay bi chan: van choi binh thuong, /toi bao khong doi chieu duoc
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
      const { con: _, ok: __, status: ___, cb: ____, ban: _____, ...phan } = d, ky = JSON.stringify(phan);
      if (ky !== s.ky) { s.ky = ky; s.ve(d, cu, s.loi); }
      veDs(s);
      const no = d.choi && d.ket && cu && !(cu.van === d.van && cu.ket) && d.ket.find(x => x.ghe === d.toi); // van vua xong: minh no hu thi dien nhu ban mot nguoi
      if (no?.hu) TILE.anHu(no.hu, no.dat);
      // Ban chung khong di qua reveal(): bao ket qua mot lan khi van vua xong (lai <= 0 thi chi co tieng, khong dien thang). Doi nuoc cuoi bay toi ban,
      // va doi nap xong vi: celebrate cua Lieng (games.js, TRO_DIEN) ghi lai so du bang w.chip. Vi chua nap duoc thi thoi, khong ghi de so cu
      else if (no) Promise.all([window.taiKhoan?.napViMay?.(), new Promise(r => setTimeout(r, 650))]).then(([ok]) => { if (ok && S === s && s.d?.van === d.van) window.celebrate?.(no.lai, no.dat); });
      s.gio?.(Math.ceil((s.den - performance.now()) / 1000));
      gopHat(s, d.cb);
    } else {
      if (d.status === 401) return dong();
      s.loi = loi; if (s.d) s.ve(s.d, s.d, loi); else s.ve(null, null, loi);
    }
  }
  // Ban toan ghe tu dong dang chay o may chu: ve rieng, khong ve lai ca man (muc Luat dang mo, muc chip dang chon giu nguyen). Khong bam chon duoc
  function veDs(s) {
    const body = typeof document.getElementById === 'function' && document.getElementById('body');
    if (!body || S !== s || !s.d?.ngoai || !s.d.ban?.length || !body.querySelector('#pb-vao')) return;
    let o = body.querySelector('.pb-ds');
    if (!o) { o = document.createElement('div'); o.className = 'pb-ds'; body.querySelector('#pb-vao').after(o); }
    const moi = `<h3>Bàn đang chạy</h3><ul>${s.d.ban.map(b => `<li><b>${gonMuc(b.muc)}</b><em>${b.choi ? 'Đang chơi' : 'Sắp chia'}</em><span data-goc>${b.ten.map(esc).join(' · ')}</span></li>`).join('')}</ul>`;
    if (o.dataset.ky !== moi) { o.dataset.ky = moi; o.innerHTML = moi; }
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
    else { S.ky = ''; if (S.d) S.ve(S.d, S.d, ''); veDs(S); }
    onLeave = dong;
  }
  addEventListener('pagehide', dong);
  // Chi ten nguoi nam trong data-goc (bo dich khong dung toi); phan chu nam ngoai de duoc dich
  const ten = s => `<span data-goc>${esc(s)}</span>`;
  // Ban co tu hai nguoi that (dev/phong-chung.js): so nguoi that, phan nguoi that ve nhat nhan o tro gop chung, va cac cau luat, cau bao dung chung
  const soNguoi = d => d.ghe.filter(x => !x.may).length;
  const gopNguoi = (tro, muc, n) => Math.floor(muc * n * (100 - +phePt(tro).replace(',', '.')) / 100);
  const luatHai = (tro, rieng) => [`Bàn có từ hai người thật: người thật chỉ ăn chip của nhau, ghế tự động không góp cũng không thu. ${rieng.replace('%PHE%', `${phePt(tro)}% phế`)}`, 'Ghế tự động về nhất thì hoàn chip cho mọi người.'];
  const hoan = d => !!d.ket?.some(x => x.hoan);
  const HOAN = '<span>Ghế tự động về nhất: hoàn chip</span>';
  // Cau bao nuoc vua di (d.say cua may chu dinh ten vao chu nen khong dich duoc): lay tu nhat ky. Them 'vừa' de khoa dich khong trung cau cua LIVE
  const nuoc = d => { const n = d.nk?.at(-1); return n ? `${ten(d.ghe[n.ghe].ten)} <span>${esc(n.say.startsWith('CHẶT') ? n.say : `vừa ${n.say}`)}</span>` : ''; };
  window.phongChung = { ten, nuoc, soNguoi, gopNguoi, luatHai, hoan, HOAN, coPhong, mo, gui, dong, ve: () => { if (!S) return; S.ve(S.d, S.d, S.loi); veDs(S); }, dang: () => !!S };
})();
