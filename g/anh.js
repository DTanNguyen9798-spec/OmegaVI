// Hinh 3D nhieu lop cho o tro choi. Moi lop: [ten tep, kieu chuyen dong, tam xoay, goc]. Tro chua co hinh 3D thi dung SVG trong art.js.
// Kieu: nen, xoe (bai dap xuong roi xoe), roi (roi xuong nay len), noi (lo lung ca lop), dua (dung dua), lac (rung lac), quay (xoay tron), bung (toe ra tu tam), lap (nhap nhay), nhay, up (nap up xuong roi mo), dam (hai ben lao vao nhau), song, luon, boi, quaynguoc, mua (roi tu tren xuong lien tuc)
const ANH = {
  tienlen: [['nen', 'nen'], ['o_ban', 'nen'], ['o_1', 'xoe', '50% 80%', 30], ['o_2', 'xoe', '50% 80%', 10], ['o_3', 'xoe', '50% 80%', -10], ['o_4', 'xoe', '50% 80%', -30], ['o_den', 'noi'], ['tia', 'bung', '50% 62%']],
  samloc: [['nen', 'nen'], ['l1', 'xoe', '50% 85%', 18], ['l2', 'xoe', '50% 85%', 0], ['l3', 'xoe', '50% 85%', -18], ['chu', 'roi', '50% 74%'], ['bui', 'lap']],
  demla: [['nen', 'nen'], ['l1', 'xoe', '50% 85%', 24], ['l2', 'xoe', '50% 85%', 8], ['l3', 'xoe', '50% 85%', -8], ['l4', 'xoe', '50% 85%', -24], ['so', 'roi', '50% 70%']],
  phom: [['nen', 'nen'], ['9s', 'xoe', '34% 72%', 16], ['9c', 'xoe', '34% 72%', 0], ['9d', 'xoe', '34% 72%', -16], ['5h', 'xoe', '66% 82%', 18], ['6h', 'xoe', '66% 82%', 0], ['7h', 'xoe', '66% 82%', -18], ['tien', 'noi'], ['canhbay', 'bung', '50% 60%'], ['dom', 'lap']],
  lieng: [['nen', 'nen'], ['b4', 'xoe', '50% 90%', 22], ['b5', 'xoe', '50% 90%', 0], ['b6', 'xoe', '50% 90%', -22], ['chip', 'roi', '50% 74%'], ['bui', 'lap']],
  maubinh: [['nen', 'nen'], ['chi3', 'roi', '50% 76%'], ['chi2', 'roi', '50% 52%'], ['chi1', 'roi', '50% 28%'], ['bui', 'lap']],
  baicao: [['nen', 'nen'], ['j', 'xoe', '50% 90%', 22], ['q', 'xoe', '50% 90%', 0], ['k', 'xoe', '50% 90%', -22], ['chin', 'roi', '50% 74%'], ['bui', 'lap']],
  leothap: [['nen', 'nen'], ['thap', 'lac', '50% 92%'], ['nguoi', 'noi'], ['bui', 'lap']],
  vuontrai: [['nen', 'nen'], ['cay', 'lac', '50% 0%'], ['trai', 'noi'], ['bui', 'lap']],
  caothe: [['nen', 'nen'], ['the', 'lac', '50% 60%'], ['xu', 'noi'], ['bui', 'lap']],
  pokerdoi: [['nen', 'nen'], ['l1', 'xoe', '50% 90%', 16], ['l2', 'xoe', '50% 90%', -2], ['moi', 'roi', '66% 50%'], ['giu', 'bung', '38% 74%'], ['bui', 'lap']],
  duathu: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  loto: [['nen', 'nen'], ['to', 'lac', '50% 60%'], ['bi', 'noi'], ['bui', 'lap']],
  vongquay: [['nen', 'nen'], ['vong', 'quay', '50% 52%'], ['kim', 'lac', '50% 10%'], ['bui', 'lap']],
  poker: [['nen', 'nen'], ['o_khay', 'nen'], ['o_10s', 'xoe', '50% 90%', 40], ['o_js', 'xoe', '50% 90%', 20], ['o_qs', 'xoe', '50% 90%', 0], ['o_ks', 'xoe', '50% 90%', -20], ['o_as', 'xoe', '50% 90%', -40], ['bay', 'noi'], ['bui', 'bung', '50% 60%']],
  taixiu: [['nen', 'nen'], ['o_canh', 'nen'], ['o_x1', 'noi'], ['o_x3', 'noi'], ['o_x2', 'noi']],
  caothap: [['nen', 'nen'], ['o_ks', 'xoe', '47% 78%', 14], ['o_9d', 'xoe', '57% 82%', -14], ['o_cao', 'nhay', '70% 44%'], ['o_thap', 'nhay', '30% 42%'], ['bay', 'noi'], ['bui', 'lap']],
  xidach: [['nen', 'nen'], ['o_ban', 'nen'], ['o_1', 'xoe', '50% 70%', 17], ['o_2', 'xoe', '50% 70%', -17], ['bay', 'noi'], ['bui', 'lap']],
  baucua: [['nen', 'nen'], ['o_canh', 'nen'], ['o_bau', 'noi'], ['o_cua', 'noi']],
  xocdia: [['nen', 'nen'], ['o_canh', 'nen'], ['o_dia', 'noi'], ['o_bat', 'noi']],
  sicbo: [['nen', 'nen'], ['x1', 'roi', '40% 55%'], ['x2', 'roi', '60% 55%'], ['x3', 'roi', '50% 41%'], ['bay', 'noi'], ['bui', 'lap']],
  hainhip: [['nen', 'nen'], ['set', 'lac', '50% 28%'], ['x1', 'roi', '20% 65%'], ['x2', 'roi', '36% 52%'], ['x3', 'roi', '39% 69%'], ['x4', 'roi', '80% 65%'], ['x5', 'roi', '64% 52%'], ['x6', 'roi', '61% 69%'], ['bay', 'noi'], ['tia', 'bung', '50% 72%']],
  baccarat: [['nen', 'nen'], ['gem', 'lac', '50% 15%'], ['9h', 'xoe', '34% 70%', 20], ['ks', 'xoe', '34% 70%', 2], ['8h', 'xoe', '66% 76%', -2], ['qs', 'xoe', '66% 76%', -22], ['bay', 'noi'], ['bui', 'lap']],
  longho: [['nen', 'nen'], ['o_rong', 'vot'], ['o_ho', 'vop'], ['tia', 'lap']],
  keno: [['nen', 'nen'], ['b6', 'roi', '50% 28%'], ['b4', 'roi', '26% 43%'], ['b5', 'roi', '74% 43%'], ['b1', 'roi', '31% 66%'], ['b2', 'roi', '69% 66%'], ['b3', 'roi', '50% 52%'], ['bay', 'noi'], ['bui', 'lap']],
  roulette: [['nen', 'nen'], ['banh', 'quay', '50% 41.2%'], ['bi', 'quaynguoc', '50% 41.2%'], ['bay', 'noi'], ['bui', 'lap']],
  thabi: [['nen', 'nen'], ['o_bang', 'nen'], ['o_b1', 'roi', '37% 28%'], ['o_b2', 'roi', '62% 42%'], ['o_b3', 'roi', '45% 53%'], ['o_b4', 'roi', '74% 21%'], ['o_b5', 'roi', '24% 45%'], ['bay', 'noi'], ['bui', 'lap']],
  ruong: [['nen', 'nen'], ['ruong', 'lac', '50% 80%'], ['da', 'noi'], ['bay', 'noi'], ['bui', 'lap']],
  khobau: [['nen', 'nen'], ['dua1', 'dua', '12% 72%'], ['dua2', 'dua', '90% 72%'], ['ruong', 'lac', '53% 78%'], ['bay', 'noi'], ['bui', 'lap'], ['tia', 'bung', '50% 55%']],
  thuyen: [['nen', 'nen'], ['thuyen', 'dua', '50% 80%'], ['song1', 'song'], ['song2', 'song'], ['bay', 'noi'], ['bui', 'lap']],
  dieu: [['nen', 'nen'], ['o_canh', 'nen'], ['o_may', 'noi'], ['o_kite', 'luon', '50% 36%'], ['bay', 'noi'], ['bui', 'lap']],
  trungthu: [['nen', 'nen'], ['sao1', 'dua', '15% 0%'], ['sao2', 'dua', '85% 0%'], ['banh2', 'roi', '23% 74%'], ['banh3', 'roi', '77% 74%'], ['banh1', 'lac', '50% 80%'], ['bay', 'noi'], ['bui', 'lap']],
  denlong: [['nen', 'nen'], ['den2', 'dua', '22% 0%'], ['den3', 'dua', '77% 0%'], ['den4', 'dua', '18% 0%'], ['den5', 'dua', '82% 0%'], ['den1', 'dua', '50% 0%'], ['bay', 'noi'], ['bui', 'lap']],
  luoi: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  longcung: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  mientay: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  bangcuc: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  vucsau: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  sanquai: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
/*{DEV*/  khongchien: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  thietgiap: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
/*LIVE:}*/  caoboi: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  movang: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  rongbien: [['nen', 'nen'], ['may1', 'song'], ['nv2', 'luon', '50% 85%'], ['may2', 'song'], ['xu', 'mua'], ['bui', 'lap']],
  xuongkeo: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  vinhkb: [['nen', 'nen'], ['ruong', 'dam', '72% 80%'], ['bay', 'bung', '72% 60%'], ['tia', 'lap']],
  thantai: [['nen', 'nen'], ['o_canh', 'nen'], ['o_chu', 'noi']],
  khongoc: [['nen', 'nen'], ['mat', 'lac', '50% 30%'], ['do', 'roi', '20% 65%'], ['lam', 'roi', '80% 65%'], ['hat', 'noi']],
};
/*{DEV*/// Quang cao Rong Ho: dau rong, dau ho chu du an gui (nguon/o_rongho_moi.py), khong dung dau cu
/*LIVE:}*/const anhLop = id => ANH[id].map(([f, k, o = '50% 50%', a = 0], i) => `<img class="k-${k}" style="transform-origin:${o};--a:${a}deg;--i:${i}" src="assets/generated/${/*{DEV*/id === 'longho' && (f === 'o_rong' || f === 'o_ho') ? 'cadev' : /*LIVE:}*/id}/lop/${f}.webp" alt="" loading="lazy"${k === 'nen' ? '' : ' fetchpriority="low"'} decoding="async" draggable="false">`).join('');
/*{DEV*/ANH.xathan = []; // o Xa Than: chi co o tinh va canh song (g/sanhsong.js: ssDaiDien)
/*LIVE:}*/const anh3d = id => ANH[id] && `<span class="anh" data-anh="${id}" aria-hidden="true"><i class="loe"></i><i class="vien"></i></span>`;
// Hinh gan vao sau, dung luc can, de sanh khong tai hinh chua ai thay:
// o tro choi: mot tam ghep san (sanh/lop/o_<tro>.webp, assets/generated/nguon/sanhnho.py) khi o sap vao man hinh; canh song (g/sanhsong.js) thay ngay sau do
// bang quang cao: du lop, chi bang dang hien va bang ke tiep; cho khac (man xem thu, tro tam dong): du lop ngay
const anhCo = new Set(); // o da tung hien: sanh ve lai thi gan hinh ngay cho khoi nhay
/*{DEV*/const ANH_CADEV = ['mientay', 'khongchien', 'thietgiap', 'xathan', 'luoi', 'vucsau', 'sanquai', 'bangcuc', 'longcung', 'longho', 'longhoni']; // o sanh DEV co anh tinh rieng: ca, logo Rong Ho chu du an gui (nguon/o_cadev.py, sanh_rhlogo.py)
/*LIVE:}*/function anhGan(a, sau) { // sau: chua toi man hinh, nhuong mang cho hinh dang thay
  const id = a.dataset.anh, o = a.closest('.tile'); delete a.dataset.anh;
  if (o) anhCo.add(id);
  a.insertAdjacentHTML('afterbegin', o ? `<img src="assets/generated/${/*{DEV*/ANH_CADEV.includes(id) ? 'cadev' : 'sanh'/*LIVE:'sanh'}*/}/lop/o_${id}.webp" alt=""${sau ? ' fetchpriority="low"' : ''} decoding="async" draggable="false">` : anhLop(id));
}
const anhTai = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { anhTai.unobserve(e.target); if (e.target.dataset.anh) anhGan(e.target, e.boundingClientRect.top > innerHeight); } }), { rootMargin: '50% 0px' });
let anhHen = 0;
function anhBang() {
  if (document.getElementById('dlg').open) return; // dang mo tro: danh mang cho tro
  const l = [...document.querySelectorAll('.banner .sl')], k = l.findIndex(b => b.classList.contains('on')), gan = b => { const a = b?.querySelector('.anh[data-anh]'); if (a) anhGan(a); };
  gan(l[k]); clearTimeout(anhHen); if (k >= 0) anhHen = setTimeout(() => { if (!document.getElementById('dlg').open) gan(l[(k + 1) % l.length]); }, 2500); // bang doi moi 5 giay
}
function anhXep() {
  document.querySelectorAll('.anh[data-anh]:not([data-cho])').forEach(a => {
    a.dataset.cho = '';
    if (a.closest('.banner')) return;
    if (a.closest('.tile') && anhTai && !anhCo.has(a.dataset.anh) && a.getBoundingClientRect().top > innerHeight) anhTai.observe(a); else anhGan(a);
  });
}
// O ngoai man hinh thi dung chuyen dong, do hao pin
const nhinO = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ngu', !e.isIntersecting)), { rootMargin: '40px' });
if (nhinO) new MutationObserver(() => document.querySelectorAll('.tile:has(.anh):not([data-nhin])').forEach(t => { t.dataset.nhin = 1; nhinO.observe(t); })).observe(document.body, { childList: true, subtree: true });
// Hop thoai mo thi sanh phia sau dung hoat canh. Dung lop thay cho body:has(dialog[open]) ... * trong CSS: cau do bat trinh duyet tinh lai kieu ca trang moi lan them mot the
if ('MutationObserver' in window) { const hop = () => document.body.classList?.toggle('co-hop', !!document.querySelector('dialog[open]')); new MutationObserver(hop).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] }); hop(); }
if ('MutationObserver' in window) {
  new MutationObserver(anhXep).observe(document.body, { childList: true, subtree: true });
  const b = document.getElementById('banner'), m = new MutationObserver(anhBang);
  if (b) { m.observe(b, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); m.observe(document.getElementById('dlg'), { attributes: true, attributeFilter: ['open'] }); }
}
