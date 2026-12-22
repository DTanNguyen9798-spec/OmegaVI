// Bieu tuong trong tro: thay hinh ve phang bang phu dieu 3D dung tu chinh hinh do (nguon: assets/generated/nguon/phu.py)
const PHU = 'assets/generated/trong/lop/';
const phuAnh = (n, x, y, s) => `<image href="${PHU}${n}.webp" x="${x}" y="${y}" width="${s}" height="${s}"/>`;
if (!window.VE_PHANG) {
for (const k in BC) BC[k][1] = phuAnh('bc' + k, -5, -5, 110);
for (const k in RV) RV[k][4] = `<g class="gem">${phuAnh('rv' + k, -5, -5, 110)}</g>`;
for (const k in SL_SYM) SL_SYM[k][2] = slAn(k, phuAnh('sl' + k, -5, -5, 110));
for (const k in MASCOT) MASCOT[k] = () => phuAnh('ma' + k, -66, -78, 132);
window.PHU3D = true;
document.querySelector('.ava').innerHTML = `<img src="${PHU}avaho.webp" alt="">`;
}
