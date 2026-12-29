// Chi ban DEV: ghe bai do may danh chi hien ten (Bay Phong, Tuyet Lan...), khong hien chu "Máy". LIVE khong co tep nay nen giu nhan cu.
// Sua ngay tren trang (khong dong vao g/*.js). Chi doi cau tieng Viet; nhan canh ten thi an o moi ngon ngu.
(() => {
  document.head.appendChild(document.createElement('style')).textContent = '#dlg .nhan-may{display:none!important}';
  if (typeof NGU !== 'undefined' && NGU !== 'vi') return;
  const BAI = /(?:^| )g-(tienlen|demla|samloc|phom|lieng|maubinh|baicao)(?: |$)/;
  // cau co o ngoai ban bai (hop bao loi, dong no hu cua moi tro)
  const CHUNG = [['Máy đang nghĩ nước', 'Đối thủ đang nghĩ nước'], ['Máy rút ngẫu nhiên', 'Hệ thống rút ngẫu nhiên']];
  const RIENG = [['Đo bằng máy chơi thử', 'Đo bằng cách chơi thử'], ['Đo bằng máy', 'Đo thử'], ['Ba lá đấu ba máy', 'Ba lá đấu ba nhà']];
  const doi = (s, bai) => {
    for (const [a, b] of CHUNG) s = s.replaceAll(a, b);
    if (!bai) return s;
    for (const [a, b] of RIENG) s = s.replaceAll(a, b);
    return s.replace(/(?<!\p{L})([Mm])áy(?!\p{L})(?! chủ| tính)/gu, (_, m) => m === 'M' ? 'Đối thủ' : 'đối thủ');
  };
  const dlg = () => document.getElementById('dlg');
  const chu = n => {
    if (!/áy/.test(n.data) || n.parentNode?.closest?.('[data-goc]')) return; // data-goc: chu nguoi dung go (chat), ten rieng
    const d = dlg(), moi = doi(n.data, !!d && d.contains(n) && BAI.test(d.className));
    if (moi !== n.data) n.data = moi;
  };
  const quet = g => {
    if (g.nodeType === 3) return chu(g);
    if (g.nodeType !== 1) return;
    const d = document.createTreeWalker(g, NodeFilter.SHOW_TEXT); while (d.nextNode()) chu(d.currentNode);
  };
  new MutationObserver(l => l.forEach(m => m.type === 'characterData' ? chu(m.target) : m.type === 'attributes' ? quet(m.target) : m.addedNodes.forEach(quet)))
    .observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['class'] });
  quet(document.body);
})();
