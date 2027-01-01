// CHI BAN DEV: may tinh mac dinh choi trong khung DOC giua man (nhu dien thoai), nut doi Doc/Ngang, nho o localStorage 'omegavi_khung'. Nap dau <head>.
// Khung la mot iframe cung trang: moi luat @media cua tung tro thay dung be ngang dien thoai, khong phai sua CSS tung tro; ve it diem anh hon nen do nang may onboard.
// Dien thoai (cham tay) va man hep khong dong khung: van choi doc, ngang nhu cu. Trinh duyet tu dong (test) do bo cuc thang tren trang, tru khi dat 'doc'.
(() => {
  if (window.top !== window || !matchMedia('(min-width:900px) and (min-height:501px) and (pointer:fine)').matches) return;
  let chon = null; try { chon = localStorage.getItem('omegavi_khung'); } catch {}
  if (chon !== 'doc' && (chon === 'ngang' || navigator.webdriver)) { // dang Ngang: nut nho de quay ve Doc
    document.addEventListener('DOMContentLoaded', () => { if (!navigator.webdriver) nut('▯ Khung dọc', 'doc'); });
    return;
  }
  function nut(chu, sang) {
    const b = document.createElement('button'); b.type = 'button'; b.id = 'doiKhung'; b.textContent = chu;
    b.style.cssText = 'position:fixed;right:10px;bottom:10px;z-index:99;padding:8px 14px;border-radius:12px;border:2px solid #ffd23e;background:#1a0745;color:#ffe27a;font:700 14px system-ui,sans-serif;cursor:pointer';
    b.onclick = () => { try { localStorage.setItem('omegavi_khung', sang); } catch {} location.reload(); };
    document.body.append(b);
  }
  const src = location.href.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  // <plaintext> nuot het phan HTML con lai: trang ngoai khong chay gi them, chi co trang trong khung chay
  document.write(`<title>OmegaVI</title></head><body style="margin:0;height:100vh;overflow:hidden;background:radial-gradient(circle at 50% 40%,#2c1260,#0b041f 75%)"><iframe id="khungDoc" title="OmegaVI" src="${src}" allow="fullscreen; autoplay; clipboard-write" style="display:block;margin:0 auto;border:0;width:clamp(380px,58vh,500px);height:100%;box-shadow:0 0 40px #000c"></iframe><plaintext style="display:none">`);
  document.addEventListener('DOMContentLoaded', () => {
    nut('▭ Màn ngang', 'ngang');
    document.getElementById('khungDoc').addEventListener('load', e => { try { e.target.contentWindow.focus(); } catch {} });
  });
})();
