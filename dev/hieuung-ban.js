// Hieu ung ban sung dung chung (CHI DEV; goi LIVE khong co tep nay va thu muc assets/generated/hieuung/). Chi la hinh, khong dung toi tien hay luat.
// Cach dung trong tro moi, tren canvas 2D:
//   const hu = HieuUng.tao();                        // mot bo cho moi san
//   hu.xuBay({x, y}, {x, y}, 40, { toi: i => {} });  // xu bung toa .3s roi tang toc bay cong ve dich; toi() goi moi khi mot xu cham dich (cong so tien o day)
//   hu.no(x, y, r); hu.set(x, y, goc, dai); hu.khung(x, y, rong, 2);   // chum xu no, tia set, khung canh vang hien 2 giay
//   hu.rung(3, .15); hu.giat(10, .05);               // rung man, giat nong
//   moi khung: hu.buoc(dt); const l = hu.lech(); ctx.translate(l.x, l.y); ...ve sung lui hu.lui() px...; hu.ve(ctx);
// Ve le tung thu, tu giu trang thai: HieuUng.veXu / veNo / veSet / veKhung (tra false khi anh chua toi). Giam chuyen dong: tro tu xet, dung goi.
(() => {
  const TEP = { xu: 'xu/xu_quay', no: 'no/xu_no', set: 'set/tia_set', khung: 'thang/khung_canh' }, kho = {};
  const anh = k => {
    if (typeof Image === 'undefined') return null;
    if (!kho[k]) { kho[k] = new Image(); kho[k].src = `assets/generated/hieuung/${TEP[k]}.webp`; }
    return kho[k].naturalWidth ? kho[k] : null;
  };
  function veXu(c, x, y, r, t) { // dong xu vang quay: 6 khung ngang, 9 khung moi giay
    const i = anh('xu'); if (!i) return false;
    const o = i.naturalHeight, f = Math.floor((t * 9 % 6 + 6) % 6); c.drawImage(i, f * o, 0, o, o, x - r, y - r, r * 2, r * 2); return true;
  }
  function veNo(c, x, y, r, t) { // chum xu no: 8 khung, .56 giay, cong sang
    const i = anh('no'); if (!i || t < 0 || t >= .56) return false;
    const o = i.naturalHeight; c.save(); c.globalCompositeOperation = 'lighter'; c.drawImage(i, (t / .07 | 0) * o, 0, o, o, x - r, y - r, r * 2, r * 2); c.restore(); return true;
  }
  function veSet(c, x, y, goc, dai, t) { // tia set lam 4x2 khung, .8 giay; (x, y) la mieng phun, goc: huong tia (radian)
    const i = anh('set'); if (!i || t < 0 || t >= .8) return false;
    const w = i.naturalWidth / 4, h = i.naturalHeight / 2, f = Math.min(7, t * 10 | 0), cao = dai * h / w;
    c.save(); c.translate(x, y); c.rotate(goc); c.globalCompositeOperation = 'lighter'; c.drawImage(i, f % 4 * w, (f / 4 | 0) * h, w, h, -dai * .2, -cao / 2, dai, cao); c.restore(); return true;
  }
  function veKhung(c, x, y, rong) { // khung thang lon canh vang; (x, y) la tam o do ghi so
    const i = anh('khung'); if (!i) return false;
    const cao = rong * i.naturalHeight / i.naturalWidth; c.drawImage(i, x - rong / 2, y - cao * .47, rong, cao); return true;
  }
  function tao() {
    let xu = [], lop = [], rung = null, giat = null, T = 0;
    return {
      xuBay(tu, den, so, { r = 14, toi, toa = 90 } = {}) {
        for (let i = 0; i < so; i++) { const a = Math.random() * 6.283, l = toa * (.4 + Math.random() * .8); xu.push({ i, tu, den, r, toi, t: -i * .008, vx: Math.cos(a) * l, vy: Math.sin(a) * l - toa * .5, x: tu.x, y: tu.y }); }
      },
      no(x, y, r) { lop.push({ t: 0, song: .56, ve: (c, t) => veNo(c, x, y, r, t) }); },
      set(x, y, goc, dai) { lop.push({ t: 0, song: .8, ve: (c, t) => veSet(c, x, y, goc, dai, t) }); },
      khung(x, y, rong, giay = 2) { lop.push({ t: 0, song: giay, ve: (c, t) => { const a = c.globalAlpha; c.globalAlpha = a * Math.min(1, t * 6, (giay - t) * 4); veKhung(c, x, y, rong); c.globalAlpha = a; } }); },
      rung(px = 3, giay = .15) { rung = { px, giay, t: 0 }; },
      giat(px = 10, giay = .05) { giat = { px, giay, t: 0 }; },
      buoc(dt) {
        T += dt;
        if (rung && (rung.t += dt) >= rung.giay) rung = null;
        if (giat && (giat.t += dt) >= giat.giay * 3) giat = null; // lui trong `giay`, tra ve trong gap doi
        lop = lop.filter(q => (q.t += dt) < q.song);
        xu = xu.filter(q => {
          if ((q.t += dt) < 0) return true;
          if (q.t < .3) { const e = 1 - (1 - q.t / .3) ** 2; q.x = q.tu.x + q.vx * e; q.y = q.tu.y + q.vy * e; return true; }
          const u = Math.min(1, (q.t - .3) / .7), v = u ** 2.4, m = 1 - v, ax = q.tu.x + q.vx, ay = q.tu.y + q.vy, gx = ax + q.vx, gy = Math.min(ay, q.den.y) - 70;
          q.x = m * m * ax + 2 * m * v * gx + v * v * q.den.x; q.y = m * m * ay + 2 * m * v * gy + v * v * q.den.y;
          if (u < 1) return true;
          lop.push({ t: 0, song: .25, ve: (c, t) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= 1 - t * 4; c.strokeStyle = '#ffd040'; c.lineWidth = 3; c.beginPath(); c.arc(q.den.x, q.den.y, q.r * (1 + t * 10), 0, 7); c.stroke(); c.restore(); } });
          q.toi?.(q.i); return false;
        });
      },
      lech: () => rung ? { x: Math.sin(T * 70) * rung.px * (1 - rung.t / rung.giay), y: Math.cos(T * 83) * rung.px * (1 - rung.t / rung.giay) } : { x: 0, y: 0 },
      lui: () => giat ? giat.px * (giat.t < giat.giay ? giat.t / giat.giay : 1 - (giat.t - giat.giay) / (giat.giay * 2)) : 0,
      ve(c) { for (const q of lop) q.ve(c, q.t); for (const q of xu) if (q.t >= 0 && !veXu(c, q.x, q.y, q.r, T + q.i * .1)) { c.fillStyle = '#ffc62e'; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); } },
      get dang() { return xu.length + lop.length; },
    };
  }
  globalThis.HieuUng = { tao, veXu, veNo, veSet, veKhung };
})();
