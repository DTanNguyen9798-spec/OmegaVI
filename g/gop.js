// Chi goi LIVE dung (dong-goi.js): thay cho hang the script o cuoi index.html. Trong kho index.html van goi tung tep, khong goi tep nay.
// Binh thuong nap mot tep g/gopma.js. Mot tep ben trong hong thi cac tep sau no chet theo, nen luc do mo lai trang mot lan voi ?roi=1 va nap tung tep rieng nhu trong kho.
// Dung document.write de cac tep van chay luc dang doc trang, truoc g/choi.js va DOMContentLoaded; CSP chi cho script tu may chu nen khong the chay tu chuoi
(() => {
  const JS = [], CSS = []; // dong-goi.js dien. JS: [dong dau trong gopma.js, tep], CSS: ten tep
  const u = new URL(location.href), the = f => `<script src="${f}"><\/script>`, kieu = document.querySelector('link[href="g/gopma.css"]');
  if (kieu && !kieu.sheet) kieu.outerHTML = CSS.map(f => `<link rel="stylesheet" href="${f}">`).join(''); // tep CSS gop tai hong
  if (u.searchParams.has('roi')) {
    u.searchParams.delete('roi'); history.replaceState(history.state, '', u); // tai lai trang thi lai thu ban gop
    document.write(JS.map(([, f]) => the(f)).join('')); return;
  }
  window.GOP = { dong: JS, xong: false }; // g/loi.js doi so dong ve tep goc; dong cuoi cua gopma.js dat xong
  document.write(the('g/gopma.js'));
  document.addEventListener('DOMContentLoaded', () => { if (!GOP.xong) { u.searchParams.set('roi', 1); location.replace(u); } });
})();
