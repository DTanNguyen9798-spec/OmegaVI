// Chi ban DEV: chuyen dong boss may moc cho Boss Lon (nap SAU dev/boss-gl.js). Luoi: assets/generated/boss/luoi-<ten>.* (nguon/boss_luoi_may.py).
// Xich lan = doan xich xoay/tinh tien dung mot mat roi lap lai; banh va canh quat quay that; nong giat kem chop; lua phan luc dai ngan theo nhieu.
(() => {
  if (!window.BOSS_GL) return;
  const { CU, LOAI, nhieu, mem } = window.BOSS_GL;
  const TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), cos = x => Math.cos(x * TAU), le = v => v - Math.floor(v), duong = v => v > 0 ? v : 0;
  // do giat 0..1 cua nong thu i: tu ban theo nhip rieng, don rieng (b.g) thi ca loat giat
  const giat = (b, lech) => Math.min(1, b.giat(lech) + duong(b.g) * .8);
  const chop = (X, ten, gi) => { const s = gi > .4 ? gi : 0; X(ten, 0, s, s); };
  // lua phan luc: 3 khop (quay ve truc ngang, keo dai, quay lai)
  function lua(b, X, ten, goc, i, manh = 1) {
    const d = manh * (1 + .24 * nhieu(b.t * 13 + i * 7.3) + .1 * sin(b.t * 4.5 + i * .31) - .2 * duong(b.h));
    X(ten + 'a', -goc); X(ten + 'b', 0, d, .9 + .14 * nhieu(b.t * 17 + i * 3.1)); X(ten + 'c', goc);
  }
  // khoi: cum thu i trong n cum, bay tu mieng ong theo (dx, dy), no dan roi teo mat
  function khoi(X, ten, v, dx, dy) { const u = le(v), s = (.35 + 1.25 * u) * mem(u / .12) * (1 - mem((u - .62) / .38)); X(ten, u * 70, s, s, dx * u, dy * u); }
  // banh / quat nhin nghieng: keo thanh tron, quay, ep lai
  const banh = (X, ten, q, g) => { X(ten + 'a', 0, 1, 1 / q); X(ten + 'b', g, 1, q); };

  // ---------- hai chien ham: thap phao ngang nong, nong giat lan luot kem chop lua, dong co, quat hut, ra-da quay ----------
  const nong = (b, X, huong) => huong.forEach((h, i) => { const gi = giat(b, i * .23); X('g' + i, -h * (3.5 + 3.5 * sin(b.p * .45 + i * .23)) - h * 2 * b.h, 1, 1, -h * 17 * gi, 0); chop(X, 'c' + i, gi); });
  const tau = (b, X) => X('khung', 1.8 * sin(b.p * .8) + 2.4 * b.h, 1, 1, 9 * sin(b.p * .55), 15 * sin(b.p * .8 + .25));
  CU.tauxanh = (b, X) => {
    tau(b, X); nong(b, X, [-1, -1, -1, 1, 1]);
    for (let i = 0; i < 4; i++) X('f' + i, 7 * sin(b.p + i * .2), 1, 1 + .3 * nhieu(b.t * 12 + i * 9) + .16 * sin(b.t * 5 + i * .27));
    banh(X, 'q', 20.5 / 15.5, -430 * b.t); // quat dong co quay tron
    X('r0', 0, .2 + .8 * Math.abs(cos(b.t * .5)), 1); X('r1', 0, .2 + .8 * Math.abs(cos(b.t * .8 + .3)), 1);
    lua(b, X, 'h', 4, 5);
  };
  CU.tauxanh2 = (b, X) => {
    tau(b, X); nong(b, X, [-1, -1, 1, 1]);
    X('vay', 13 * sin(b.p * .5 + .2) + 10 * b.h); X('lai', 11 * sin(b.p * .8) - 6 * b.h); X('ra', 0, .25 + .75 * Math.abs(cos(b.t * .6)), 1);
    for (let i = 0; i < 4; i++) khoi(X, 'k' + i, b.t * .6 + i / 4, 150, -62);
    lua(b, X, 'h', 6, 2);
  };

  // ---------- xe tang: xich lan, banh quay, thap phao xoay, nong ngang va giat, dia ra-da quay, khoi ong xa ----------
  CU.xetang = (b, X) => {
    const v = b.t * 3.3, r = le(v), gi = giat(b, 0), rung = 2.2 * sin(b.t * 4.6) + 1.2 * sin(b.t * 7.3);
    X('x0', -33 * r); X('x1', 0, 1, 1, 33 * r, 0); X('x2', -23 * r); X('x3', -33 * r);
    [[15, 18], [13.5, 18], [9, 10], [8.5, 9], [8.5, 9], [8.5, 9], [9, 10], [8, 8], [7, 7]].forEach(([rx, ry], i) => banh(X, 'w' + i, ry / rx, -(3180 / Math.max(rx, 9)) * b.t));
    X('khung', .8 * sin(b.p) + 2 * b.h + .9 * gi, 1, 1 + .006 * sin(b.t * 4.6), 7 * gi, rung);
    X('thap', 1.6 * sin(b.p * .6) + 4 * b.h, 1 + .035 * sin(b.p * .45), 1, 9 * gi + 4 * b.h, 0);
    X('g0', 4 * sin(b.p * .5) + 2 + 7 * b.h, 1, 1, 36 * gi, 0); chop(X, 'c0', gi);
    for (let i = 0; i < 2; i++) X('d' + i, 9 * sin(b.p * .7 + i * .35) + 14 * b.h, .68 + .34 * cos(b.t * .55 + i * .35), 1);
    for (let i = 0; i < 6; i++) khoi(X, 'k' + i, b.t * .75 + i / 3 + (i > 2 ? .17 : 0), i > 2 ? 105 : 80, -95);
  };

  // ---------- Hac Long Chien Xa (hinh da lat: dau rong huong xuong-trai) ----------
  CU.xeden = (b, X) => {
    const r = le(b.t * 3), gi = [0, .5, .25, .75].map(l => giat(b, l)), g = duong(b.g);
    X('x0', 0, 1, 1, 13 * r, -8.4 * r); X('x1', -16 * r); X('x2', -18 * r); X('x3', 0, 1, 1, 10.4 * r, -10.4 * r); X('x4', -21 * r);
    [[17, 22], [17, 21], [17, 21], [15, 19], [20, 25], [18, 22], [20, 23], [15, 19]].forEach(([rx, ry], i) => banh(X, 'w' + i, ry / rx, -165 * b.t * 18 / rx));
    X('khung', .5 * sin(b.p) + 1.4 * b.h + .5 * gi[0], 1, 1 + .004 * sin(b.t * 4.2), 5 * gi[0], 1.8 * sin(b.t * 4.2) + sin(b.t * 6.7));
    X('thap', 1.8 * sin(b.p * .45) + 3 * b.h, 1 + .018 * sin(b.p * .3), 1, 7 * gi[0], -4 * gi[0] + 1.5 * sin(b.t * 2.1));
    gi.forEach((v_, i) => { const d = i ? 14 : 30; X('g' + i, (i ? 4 : 1.6) * sin(b.p * .55 + i * .27) + 3 * b.h, 1, 1, .86 * d * v_, -.51 * d * v_); chop(X, 'c' + i, v_); });
    X('ham', -4 - 3.5 * sin(b.p * .6) - 13 * g, 1, 1, 0, 6 * g);
    for (let i = 0; i < 6; i++) khoi(X, 'k' + i, b.t * .55 + i / 3 + (i > 2 ? .2 : 0), 72, -88);
  };

  // ---------- Tiem Kich Bao Lua (hinh da lat: mui huong len-trai, lua phut xuong-phai) ----------
  CU.tiemkich = (b, X) => {
    const s = b.p * .6;
    X('khung', 2 * sin(s) + 4 * b.h, 1, 1 + .045 * sin(s + .25), 5 * sin(s * .5), 10 * sin(s + .1));
    X('canh1', 2.6 * sin(s + .3) + 3 * b.h); X('canh2', -2.6 * sin(s + .3) - 2 * b.h);
    X('e1', 8 * sin(s * 1.5) + 6 * b.h); X('e2', -8 * sin(s * 1.5 + .15) - 6 * b.h); X('v1', 6 * sin(s * 1.2 + .4)); X('v2', 6 * sin(s * 1.2 + .55));
    for (let i = 0; i < 8; i++) lua(b, X, 'f' + i, 40, i, 1 + .25 * duong(b.g) + .08 * sin(s));
    for (let i = 0; i < 5; i++) { const gi = Math.max(b.giat(i * .2), b.g > .3 ? Math.max(0, sin(b.t * 6 + i * .2)) : 0); chop(X, 'c' + i, gi); }
    for (let i = 0; i < 2; i++) { const n = le(b.t * 1.3 + i * .5) < .16 ? 1.25 : .15; X('n' + i, 0, n, n); }
  };

  // ---------- Phao Dai Bay (hinh da lat: mui huong trai): sau canh quat quay, thap sung xoay ban, lua dong co, canh va duoi lai ----------
  CU.phaodai = (b, X) => {
    X('khung', 1.8 * sin(b.p * .9) + 2.5 * b.h, 1, 1 + .03 * sin(b.p * .65), 11 * sin(b.p * .6), 15 * sin(b.p * .9 + .3));
    X('canh1', .5 * sin(b.p * .8) + .8 * b.h, 1, 1 + .014 * sin(b.p)); X('canh2', -.5 * sin(b.p * .8) - .8 * b.h, 1, 1 + .014 * sin(b.p));
    X('e1', 4 * sin(b.p * .7) + 3 * b.h); X('e2', -4 * sin(b.p * .7) - 3 * b.h);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) X(`p${i}${j}`, 0, 1, cos(b.t * 3.3 + j / 3 + i * .13));
    for (let i = 0; i < 10; i++) { // 4 thap lon tren lung (0..3), 6 o sung hong: quet qua quet lai, ban lan luot
      const a = (i < 4 ? 38 : 24) * sin(b.t * (.13 + .02 * (i % 3)) + i * .29) + 5 * b.n(i + 2), gi = i < 4 ? giat(b, i * .27) : 0, d = (i ? -1 : 1) * 9 * gi;
      X('t' + i, a, 1, 1, -d * Math.cos(a * Math.PI / 180), -d * Math.sin(a * Math.PI / 180)); if (i < 4) chop(X, 'c' + i, gi);
    }
    for (let i = 0; i < 4; i++) lua(b, X, 'f' + i, 0, i);
  };

  // nhip: vong moi giay; don: giay giua hai loat ban / tap; nut, tan: mau vet nut va vien chay; may: it nga than
  Object.assign(LOAI, {
    tauxanh: { nhip: .8, don: 8, nut: [.3, .85, 1], tan: [.4, .9, 1], may: 1 }, tauxanh2: { nhip: .75, don: 9, nut: [1, .45, .1], tan: [1, .55, .15], may: 1 },
    xetang: { nhip: .9, don: 7, nut: [1, .55, .12], tan: [1, .6, .2], may: 1 }, xeden: { nhip: .7, don: 8, nut: [.25, .55, 1], tan: [.4, .7, 1], may: 1 },
    tiemkich: { nhip: 1.2, don: 6, nut: [1, .4, .1], tan: [1, .55, .15], may: 1 }, phaodai: { nhip: .7, don: 9, nut: [1, .3, .15], tan: [1, .5, .2], may: 1 },
  });
})();
