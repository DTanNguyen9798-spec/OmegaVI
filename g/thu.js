// Rong va phuong: dai khung dung san (assets/generated/nguon/linhthu.py), moi lan ve chi mot drawImage cho nhe may.
// Canh canvas (sanhsong.js) goi thuVe; o choi dung the <canvas data-thu="rong|phuong"> roi goi thuChay().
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
// Mot vong ve chung cho moi the data-thu, toi da 20 hinh/giay; tu dung khi khong con the nao
let thuVong = 0;
function thuChay() {
  if (thuVong || typeof requestAnimationFrame === 'undefined') return;
  let truoc = 0;
  const buoc = ms => {
    const ds = document.querySelectorAll('canvas[data-thu]');
    if (!ds.length) { thuVong = 0; return; }
    thuVong = requestAnimationFrame(buoc);
    if (ms - truoc < 48 || document.hidden) return;
    truoc = ms;
    const dung = typeof still === 'function' && still();
    ds.forEach(e => {
      const cw = e.clientWidth, ch = e.clientHeight;
      if (!cw || !ch) return;
      const d = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(cw * d), H = Math.round(ch * d);
      if (e.width !== W || e.height !== H) { e.width = W; e.height = H; e.dataset.xong = ''; }
      if (dung && e.dataset.xong) return;
      const c = e.getContext('2d'), rot = +(e.dataset.rot || 0) * Math.PI / 180, to = +(e.dataset.to || 1);
      c.clearRect(0, 0, W, H);
      // be ngang khung sao cho vua o (tinh ca khi xoay dung), nhan he so data-to
      const i = thuAnh(e.dataset.thu);
      if (!i) return;
      const t = THU[e.dataset.thu], tl = (i.naturalHeight / Math.ceil(t.n / t.cot)) / (i.naturalWidth / t.cot);
      const w = (Math.abs(Math.sin(rot)) > .7 ? Math.min(H, W / tl) : Math.min(W, H / tl)) * to;
      thuVe(c, e.dataset.thu, dung ? 0 : ms / 1000, W / 2, H / 2, w, rot, e.dataset.lat === '1');
      e.dataset.xong = '1';
    });
  };
  thuVong = requestAnimationFrame(buoc);
}
