// Chi ban DEV: moi 60 phut choi trong ngay thi bao thoi gian da choi, kem loi toi trang gioi han /toi (docs/ke-hoach-van-hanh.md muc 3.6).
// So phut la cua may chu (dev/gioihan.js, GET /api/gioihan), o day khong tu dem. Chi hien luc khong co van dang chay; van bat dau thi tam an.
(() => {
  if (!window.taiKhoan) return;
  const MOC = 60, NHIP = 250, YEN = 1500, NHIN = 10000, TRE = 180000, KHO = 'ov_nhacgio'; // YEN: ranh lien tuc bao lau moi hien; NHIN: da hien bay nhieu ma nguoi choi vao van moi thi coi nhu da xem; TRE: ban ca lien tay qua lau thi khong doi ngung ban nua
  const nguoi = () => window.taiKhoan.nguoi()?.id, moc = phut => Math.floor(phut / MOC);
  // Moc da bao cua tung tai khoan, chung cho moi tab: { uid: moc }
  let nho = {}; // trinh duyet chan localStorage thi nho trong trang
  const doc = () => { try { nho = JSON.parse(localStorage.getItem(KHO)) || {}; } catch { } return nho; };
  const ghi = (uid, m) => { nho = { ...doc(), [uid]: m }; try { localStorage.setItem(KHO, JSON.stringify(nho)); } catch { } };

  const laCa = () => $('dlg').open && $('dlg').classList.contains('lu-tro'); // ca 5 vung ban ca (g/luoi.js)
  // Sanh trong, hay dang o ban ma khong co van chay, khong dien ket qua, khong tu quay
  function ranh() {
    if (document.hidden) return false;
    if (!$('dlg').open) return true;
    const tro = /(?:^| )g-(\w+)/.exec($('dlg').className)?.[1];
    if (!tro) return false; // cua so khac (dang ky, cua hang, su kien): doi dong
    if (laCa()) { // me luoi luc nao cung "dang do" toi khi keo, nen xem tay sung chu khong xem w.live
      if ($('lu-cam')?.hidden === false || lu?.ngam) return false; // dang doc cam nang, dang ngam bom
      return Date.now() - tu >= TRE || !(lu && (lu.hold || lu.key || lu.tu || lu.shots.length));
    }
    if (tro === 'live') return ['dat', 'nghi'].includes($('lvGio')?.dataset.pha);
    return xtRanh(tro) && !$('body').classList.contains('nan') && !hdXong && !hdChay.length && !bnHiemDang && !loBan && !dtBan && !vtBusy && !tlPhat && !pmPhat && !(slAuto > 0) && !(qyAuto > 0) && !(vtAuto > 0);
  }

  const css = document.createElement('style');
  css.textContent = `#nhacGio{position:fixed;z-index:41;top:calc(58px + env(safe-area-inset-top));left:0;right:0;margin:auto;width:max-content;max-width:min(94vw,560px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;padding:6px 8px 6px 16px;border:2px solid #9a6cf0;border-radius:18px;background:#1a0745;color:#fff;font:600 15px/1.3 'Baloo 2',system-ui,sans-serif;box-shadow:0 6px 20px #000a}
#nhacGio[hidden]{display:none}#nhacGio :is(a,button){display:grid;place-items:center;min-height:44px;padding:0 14px;border:1px solid #9a6cf0;border-radius:14px;background:#33157a;color:#fff;font:inherit;text-decoration:none;cursor:pointer}
#nhacGio.ca{padding-block:2px;pointer-events:none}#nhacGio.ca :is(a,button){pointer-events:auto}
@media(min-aspect-ratio:1/1){#nhacGio.ca{left:190px;right:66px;max-width:calc(100vw - 256px)}}`; // ban ca: chua cho o chon sanh ben trai, cot ky nang ben phai; cham vao chu van ban duoc
  document.head.append(css);
  const hop = document.createElement('div'); hop.id = 'nhacGio'; hop.setAttribute('role', 'status'); hop.hidden = true;
  for (const k of ['click', 'pointerdown', 'pointerup', 'keydown']) hop.addEventListener(k, e => e.stopPropagation()); // cham vao day khong lot xuong ban choi
  document.body.append(hop);

  let cho = null, dang = null, yen = 0, nhin = 0, hen = 0, tu = 0; // cho: { uid, phut } doi luc ranh; dang: uid cua thong bao chua dong; tu: luc biet moc nay
  const dong = () => { dang = null; hop.hidden = true; hop.replaceChildren(); };
  function hien({ uid, phut }) {
    const gio = Math.floor(phut / 60), le = phut % 60, chu = document.createElement('span'), a = document.createElement('a'), b = document.createElement('button');
    chu.textContent = `Hôm nay bạn đã chơi ${gio} giờ${le ? ` ${le} phút` : ''}.`;
    a.href = '/toi'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Giới hạn chơi'; // tab moi: ban dang mo va cua da dat con nguyen
    b.type = 'button'; b.textContent = 'Đóng'; b.onclick = dong;
    dang = uid; nhin = 0; hop.replaceChildren(chu, a, b);
  }
  function nhip() {
    const uid = nguoi();
    if (cho && cho.uid !== uid) cho = null;
    if (dang && dang !== uid) dong();
    if (!cho && !dang) { clearInterval(hen); hen = 0; return; }
    yen = ranh() ? yen + NHIP : 0;
    if (cho && yen >= YEN) {
      const x = cho; cho = null;
      if (moc(x.phut) > (doc()[x.uid] ?? 0)) { ghi(x.uid, moc(x.phut)); hien(x); } // doc lai ngay truoc khi hien: tab khac co the vua bao
    }
    if (!dang) return;
    if (yen < YEN) { if (nhin >= NHIN && !document.hidden) dong(); else hop.hidden = true; return; }
    const cha = $('dlg').open ? $('dlg') : document.body; // hop thoai o lop tren cung: phai nam trong no moi thay va bam duoc
    if (hop.parentNode !== cha) cha.append(hop);
    hop.classList.toggle('ca', laCa()); hop.hidden = false; nhin += NHIP;
  }

  let luc = 0, cua = null;
  async function hoi() {
    const uid = nguoi();
    if (!uid || document.hidden || (cua === uid && Date.now() - luc < 60000)) return;
    luc = Date.now(); cua = uid;
    let phut; try { const r = await fetch('/api/gioihan'); if (r.ok) phut = (await r.json()).homNay.phut; } catch { }
    if (!Number.isFinite(phut) || nguoi() !== uid) return;
    const da = doc()[uid] ?? 0;
    if (phut <= da * MOC - 5) { ghi(uid, moc(phut)); return; } // may chu dem lai tu dau: sang ngay moi. Bot 5 phut de cau tra loi den cham cua tab khac khong xoa moc vua bao
    if (moc(phut) > da) { if (!cho && !dang) tu = Date.now(); cho = { uid, phut }; if (!hen) { yen = 0; hen = setInterval(nhip, NHIP); } }
  }
  setInterval(hoi, 5000);
  document.addEventListener('visibilitychange', hoi);
})();
