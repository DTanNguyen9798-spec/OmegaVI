// Hinh 3D nhieu lop cho o tro choi. Moi lop: [ten tep, kieu chuyen dong, tam xoay, goc]. Tro chua co hinh 3D thi dung SVG trong art.js.
// Kieu: nen, xoe (bai dap xuong roi xoe), roi (roi xuong nay len), noi (lo lung ca lop), dua (dung dua), lac (rung lac), quay (xoay tron), bung (toe ra tu tam), lap (nhap nhay)
const ANH = {
  tienlen: [['nen', 'nen'], ['den1', 'dua', '7% -8%'], ['den2', 'dua', '93% -8%'], ['bich', 'xoe', '50% 80%', 39], ['chuon', 'xoe', '50% 80%', 13], ['ro', 'xoe', '50% 80%', -13], ['co', 'xoe', '50% 80%', -39], ['tien', 'noi'], ['tia', 'bung', '50% 74%']],
  phom: [['nen', 'nen'], ['9s', 'xoe', '34% 72%', 16], ['9c', 'xoe', '34% 72%', 0], ['9d', 'xoe', '34% 72%', -16], ['5h', 'xoe', '66% 82%', 18], ['6h', 'xoe', '66% 82%', 0], ['7h', 'xoe', '66% 82%', -18], ['tien', 'noi'], ['canhbay', 'bung', '50% 60%'], ['dom', 'lap']],
  poker: [['nen', 'nen'], ['gem', 'lac', '50% 22%'], ['10s', 'xoe', '50% 90%', 40], ['js', 'xoe', '50% 90%', 20], ['qs', 'xoe', '50% 90%', 0], ['ks', 'xoe', '50% 90%', -20], ['as', 'xoe', '50% 90%', -40], ['bay', 'noi'], ['bui', 'bung', '50% 60%']],
};
const anh3d = id => ANH[id] && `<span class="anh" aria-hidden="true">${ANH[id].map(([f, k, o = '50% 50%', a = 0], i) => `<img class="k-${k}" style="transform-origin:${o};--a:${a}deg;--i:${i}" src="assets/generated/${id}/lop/${f}.webp" alt="" loading="lazy" decoding="async" draggable="false">`).join('')}<i class="loe"></i><i class="vien"></i></span>`;
// O ngoai man hinh thi dung chuyen dong, do hao pin
const nhinO = 'IntersectionObserver' in window && new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('ngu', !e.isIntersecting)), { rootMargin: '40px' });
if (nhinO) new MutationObserver(() => document.querySelectorAll('.tile:has(.anh):not([data-nhin])').forEach(t => { t.dataset.nhin = 1; nhinO.observe(t); })).observe(document.body, { childList: true, subtree: true });
