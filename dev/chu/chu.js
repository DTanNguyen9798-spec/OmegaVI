// CHI BAN DEV: ten tro o sanh to het co. Phong moi hep hon phong cu nen ssTen_o() (g/sanhsong.js) de chu nho; tep nay phong lai cho vua be ngang o.
// Nap SAU g/sanhsong.js va dev/sanhmoi.js. Khong doi chu, khong tach chu (trinh doc man hinh, tu dien van dung).
(() => {
  if (typeof window.ssTen_o !== 'function') return;
  const cu = window.ssTen_o, HE = { longho: 1.3 }; // Praise viet nho: cho phep to hon
  window.ssTen_o = () => {
    cu();
    const ds = [];
    for (const b of document.querySelectorAll('.tile>.play>b:not(.hai)')) {
      const nut = b.parentNode, W = nut.clientWidth, khoa = b.dataset.vua + '|' + b.style.fontSize;
      if (!W || b.dataset.ov === khoa) continue;
      const v = document.createRange(); v.selectNodeContents(b);
      const rong = v.getBoundingClientRect().width / (nut.getBoundingClientRect().width / W || 1), dai = !!nut.querySelector(':scope>.cs-o');
      ds.push({ b, W, H: nut.clientHeight, rong, dai, co: parseFloat(b.style.fontSize) || 20 });
    }
    for (const { b, W, H, rong, dai, co } of ds) {
      const cho = dai ? W - 52 : W - 22, toi = Math.min(W * (dai ? .19 : .215), H * .17, 46) * (HE[b.parentNode.dataset.game] || 1);
      b.style.fontSize = Math.max(co, Math.min(toi, co * cho / (rong || 1))).toFixed(1) + 'px';
      b.dataset.ov = b.dataset.vua + '|' + b.style.fontSize;
    }
  };
  window.ssTen_o();
})();
