// Rong va phuong: dai khung dung san (assets/generated/nguon/linhthu.py), moi lan ve chi mot drawImage cho nhe may.
// Canh canvas o sanh (sanhsong.js) goi thuVe.
const THU = {
  rong: { anh: 'assets/generated/ca/lop/rong.webp', n: 40, cot: 5, chuKy: 2.5 },
  phuong: { anh: 'assets/generated/linhthu/lop/phuong.webp', n: 40, cot: 8, chuKy: 2.4 },
};
const THU_ANH = {};
function thuAnh(ten) {
  let i = THU_ANH[ten];
  if (!i) { i = THU_ANH[ten] = new Image(); i.src = THU[ten].anh; }
  return i.naturalWidth ? i : null;
}
// Ve khung tai giay t: tam (x, y), be ngang w, nghieng rot, lat = quay mat sang trai. Tra ve false khi hinh chua tai xong
function thuVe(c, ten, t, x, y, w, rot = 0, lat = false) {
  const i = thuAnh(ten);
  if (!i) return false;
  const d = THU[ten], q = Math.floor(((t / d.chuKy) % 1 + 1) % 1 * d.n), sw = i.naturalWidth / d.cot, sh = i.naturalHeight / Math.ceil(d.n / d.cot), h = w * sh / sw;
  c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (lat) c.scale(-1, 1);
  c.drawImage(i, q % d.cot * sw, Math.floor(q / d.cot) * sh, sw, sh, -w / 2, -h / 2, w, h);
  c.restore();
  return true;
}
