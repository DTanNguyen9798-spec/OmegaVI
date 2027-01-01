// Chi ban DEV: chuyen dong ban 3 cua 8 boss may (ca map may, 2 chien ham, xe tang, Hac Long, Tiem Kich, Phao Dai Bay, Xich Long).
// Nap SAU dev/boss-gl.js va boss-cu-*: ghi de CU va LOAI cung khoa. Luoi mapmay, tauxanh, tauxanh2: nguon/boss_luoi_v3_may.py; con lai giu luoi cu.
// Muot (mythuat/boss2/CHUYEN-DONG.md): cham va nang; khong dung abs/max/nguong lam doi chieu dot ngot; giat sung va don rieng tu tinh bang
// duong bac 5 (khong dung b.giat, b.g, b.can vi vot trong 1-2 khung); cac phan lech pha; xich lui dung mot mat xich roi lap.
(() => {
  if (!window.BOSS_GL) return;
  const { CU, LOAI, nhieu } = window.BOSS_GL;
  const TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), cos = x => Math.cos(x * TAU), le = v => v - Math.floor(v);
  const em = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * v * (v * (v * 6 - 15) + 10); }; // 0..1, van toc va gia toc bang 0 o hai dau
  // len trong a giay, xuong trong h giay, s = giay tinh tu luc bat dau
  const song = (s, a, h) => s < a ? em(s / a) : 1 - em((s - a) / h);
  // don rieng (gam, ban ca loat): cung nhip voi boss-gl.js nhung len .9 giay, giu, ve 1,4 giay
  const don = b => { const T = LOAI[b.M?.ten]?.don || b.don || 8; return (b.t + (b.hat || 0) * 3.7) % T; };
  const gam = b => { const u = don(b); return u < 1.5 ? em(u / .9) : 1 - em((u - 1.5) / 1.6); };
  const NHIP_SUNG = 2.8;
  const sauBan = (b, lech) => le(b.t / NHIP_SUNG + lech) * NHIP_SUNG;          // giay ke tu phat gan nhat cua nong
  const giat = (b, lech) => song(sauBan(b, lech), .2, 1.7);                   // lui nhanh vua, hoi cham
  const chop = (X, ten, b, lech, k = 1) => { const n = k * song(sauBan(b, lech), .07, .22); X(ten, 0, n, n); };
  // lua: 3 khop (quay ve truc ngang, keo dai, quay lai)
  function lua(b, X, ten, goc, i, manh = 1) {
    const d = manh * (1 + .2 * nhieu(b.t * 6 + i * 7.3) + .1 * sin(b.t * 2.2 + i * .31) - .14 * b.h * b.h);
    X(ten + 'a', -goc); X(ten + 'b', 0, d, .92 + .1 * nhieu(b.t * 7 + i * 3.1)); X(ten + 'c', goc);
  }
  // khoi: cum bay tu mieng ong theo (dx, dy), no dan roi teo mat (ve cho cu khi dang bang 0 nen khong nhay)
  function khoi(X, ten, v, dx, dy) { const u = le(v), s = (.35 + 1.25 * u) * em(u / .18) * (1 - em((u - .55) / .45)); X(ten, u * 60, s, s, dx * u, dy * u); }
  // dia quay nhin nghieng: keo thanh tron, quay, ep lai
  const dia = (X, ten, q, g) => { X(ten + 'a', 0, 1, 1 / q); X(ten + 'b', g, 1, q); };
  const nhay = (v, rong = .25) => { const u = le(v) / rong; return u < 1 ? Math.sin(u * Math.PI) ** 2 : 0; }; // den nhay mem

  // ---------- Ca Map May ----------
  CU.mapmay = (b, X, S) => {
    const p = b.p * .68, a = 1 + .1 * b.n(1), g = gam(b), u = don(b);
    // than va duoi: song chay ve duoi, tre pha dan: than .1, duoi .45
    S('than', 40 * a + 10 * g, 90, .00105, 0, p + .1);
    X('duoi', 13 * a * sin(p - .34) + 4 * g, .9 + .1 * cos(2 * (p - .34)), 1, 0, 12 * sin(p - .22));
    X('dau', -2.8 * a * sin(p + .12) - 5 * b.h + 3 * g, 1, 1, -14 * g, 0);
    X('khung', 1.3 * sin(p * .5) + 1.6 * b.h, 1, 1 + .007 * sin(p), 5 * sin(p * .5), 7 * sin(p + .35));
    // ham: nhai cham; don rieng thi ha rong roi tap (dong trong .45 giay)
    X('ham', 5 + 7 * sin(p * .55) - 12 * g + 14 * song(u - 1.25, .45, .9) * (u > 1.25) - 3 * b.h);
    X('vay', 10 * a * sin(p - .02) + 10 * b.h - 7 * g, 1, 1 + .08 * sin(p + .2));
    X('vayxa', -10 * a * sin(p - .2) - 6 * b.h); X('lung', 2.2 * sin(p - .25) + 2.5 * b.h);
    X('s1', 9 * sin(p - .35)); X('s2', -10 * sin(p - .48)); X('s3', 10 * sin(p - .6));
    // sung: nhip 3,2 giay, quet cham; khai hoa thi nong tang toc em, lui em
    const v = le(b.t / 3.2), ban = song((v - .4) * 3.2, .45, 1.1) * (v > .4);
    X('sung', 7 * sin(b.t * .14) + 3 * sin(b.t * .33) + 3 * b.h, 1, 1, ban * (11 + 2.5 * sin(b.t * 5)), 0);
    const quay = b.t * .9 + 2 * (em((v - .3) / .7) + Math.floor(b.t / 3.2));
    for (let i = 0; i < 3; i++) { const f = quay + i / 3; X('o' + i, 0, 1, .82 + .16 * cos(f), 0, 14.5 * sin(f)); }
    const c = ban * (.35 + .65 * (.5 + .5 * sin(b.t * 8)) ** 2); X('c0', 0, c * 1.1, c * 1.1);
    const m = 1 + .04 * sin(b.t * 1.1) + .1 * g; X('mat', 0, m, m);
    // neon chay: S voi bien do 0 chi lam sang/toi theo song chay; lop neon ghi khop 'xa' 6 lan, 'xb' 3 lan nen thanh xung sang gon tu mui ra duoi
    S('xa', 0, 0, .0022, -.0004, b.t * .6); S('xb', 0, 0, .0044, -.0008, b.t * 1.2);
  };

  // ---------- hai chien ham moi ----------
  const dap = (b, X, p) => X('khung', 1.3 * sin(p - .1) + 2 * b.h, 1, 1 + .008 * sin(p + .1), 8 * sin(p * .5), 13 * sin(p + .15));
  // nong i: nguong len xuong cham, rut ngan khi thap xoay, giat lui theo truc nong (cx, cy: thanh phan truc)
  function phao(b, X, i, h, cx, cy, xa) {
    const gi = giat(b, i * .21), ngang = -h * (3 + 6 * sin(b.t * .11 + i * .13)) - h * 1.6 * b.h, xoay = 1 - .14 * (.5 + .5 * sin(b.t * .15 + i * .19));
    X('g' + i, ngang, xoay, 1, -h * xa * gi * cx, xa * gi * cy);
  }
  CU.tauxanh = (b, X) => {
    const p = b.p * .6; dap(b, X, p);
    for (let i = 0; i < 6; i++) { const h = i < 3 ? -1 : 1; phao(b, X, i, h, i < 3 ? .93 : .89, i < 3 ? .36 : .45, i < 5 ? 17 : 0); }
    for (let i = 0; i < 5; i++) chop(X, 'c' + i, b, i * .21);
    dia(X, 'q', 55.5 / 38, -280 * b.t);              // quat ong dong: duoi 5 do moi khung
    X('va', 0, 1, 1 / 1.4); X('vb', 340 * b.t, 1, 1.4);
    X('r0', 0, .64 + .36 * cos(b.t * .22), 1); X('r1', 0, .56 + .44 * cos(b.t * .45 + .3), 1);
    lua(b, X, 'f0', 112, 0); lua(b, X, 'f1', 112, 1); lua(b, X, 'f2', 96, 2, .9); lua(b, X, 'f3', 80, 3);
    for (let i = 0; i < 2; i++) { const n = 1 + .12 * nhieu(b.t * 5 + i * 5); X('l' + i, 30 * nhieu(b.t * 1.4 + i), n, n); }
    for (let i = 0; i < 4; i++) khoi(X, 'k' + i, b.t * .32 + i / 4, 150, -85);
    for (let i = 0; i < 8; i++) { const n = .85 + .2 * nhieu(b.t * .7 + i * 11.7); X('w' + i, 0, n, n); }
  };
  CU.tauxanh2 = (b, X) => {
    const p = b.p * .6; dap(b, X, p);
    for (let i = 0; i < 4; i++) { phao(b, X, i, i < 2 ? -1 : 1, .93, .36, 16); chop(X, 'c' + i, b, i * .21); }
    for (let i = 4; i < 7; i++) chop(X, 'c' + i, b, i * .29 + .1);
    X('va', 0, 1, 1 / 2.2); X('vb', 340 * b.t, 1, 2.2);
    X('lai', 4 * sin(b.t * .14) + 2.5 * b.h, .84 + .16 * cos(b.t * .12), 1); X('canh', 6 * sin(p - .35) + 5 * b.h);
    X('r0', 0, .58 + .42 * cos(b.t * .26), 1); X('r1', 2.6 * sin(p - .4) + 4 * b.h);
    lua(b, X, 'f0', 2, 0); lua(b, X, 'f1', 4, 1, 1.05); lua(b, X, 'f2', 6, 2, .95); lua(b, X, 'f3', 100, 3, .9);
    for (let i = 0; i < 2; i++) { const n = 1 + .12 * nhieu(b.t * 5 + i * 5); X('l' + i, 30 * nhieu(b.t * 1.4 + i), n, n); }
    for (let i = 0; i < 5; i++) khoi(X, 'k' + i, b.t * .3 + i / 5, 175, -80);
    for (let i = 0; i < 2; i++) { const n = .12 + 1.08 * nhay(b.t * .55 + i * .5); X('w' + i, 0, n, n); }
    for (let i = 2; i < 4; i++) { const n = .85 + .2 * nhieu(b.t * .7 + i * 11.7); X('w' + i, 0, n, n); }
  };

  // ---------- xe tang: xich lui dung mot mat xich (do tren hinh: 27, 22, 26, 28 px) roi lap, 2,6 mat moi giay ----------
  CU.xetang = (b, X) => {
    const p = b.p * .7, r = le(b.t * 2.6), gi = giat(b, 0), rung = 1.2 * sin(b.t * 2.3) + .5 * sin(b.t * 3.7 + .3);
    X('x0', -27.6 * r); X('x1', 0, 1, 1, 22 * r, -.7 * r); X('x2', -26.5 * r); X('x3', -29.4 * r);
    [[15, 18], [13.5, 18], [9, 10], [8.5, 9], [8.5, 9], [8.5, 9], [9, 10], [8, 8], [7, 7]].forEach(([rx, ry], i) => dia(X, 'w' + i, ry / rx, -(2000 / Math.max(rx, 9)) * b.t));
    X('khung', .6 * sin(p) + 1.6 * b.h + .8 * gi, 1, 1 + .004 * sin(b.t * 2.3), 7 * gi, rung);
    const g2 = song(sauBan(b, -.06), .25, 1.8); // thap va khung giat tre hon nong
    X('thap', 1.4 * sin(p * .6 - .2) + 3 * b.h, 1 + .03 * sin(p * .45), 1, 8 * g2 + 3 * b.h, 0);
    X('g0', 3.5 * sin(p * .5 - .35) + 2 + 5 * b.h, 1, 1, 32 * gi, 0); chop(X, 'c0', b, 0);
    for (let i = 0; i < 2; i++) X('d' + i, 7 * sin(p * .7 - .5 + i * .35) + 10 * b.h, .7 + .3 * cos(b.t * .3 + i * .35), 1);
    for (let i = 0; i < 6; i++) khoi(X, 'k' + i, b.t * .42 + i / 3 + (i > 2 ? .17 : 0), i > 2 ? 105 : 80, -95);
  };

  // ---------- Hac Long Chien Xa ----------
  CU.xeden = (b, X) => {
    const p = b.p * .7, r = le(b.t * 2.4), gi = [0, .5, .25, .75].map(l => giat(b, l)), g = gam(b);
    X('x0', 0, 1, 1, 27.7 * r, -17.9 * r); X('x1', -22 * r); X('x2', -21.5 * r); X('x3', 0, 1, 1, 23.3 * r, -23.3 * r); X('x4', -29 * r);
    [[17, 22], [17, 21], [17, 21], [15, 19], [20, 25], [18, 22], [20, 23], [15, 19]].forEach(([rx, ry], i) => dia(X, 'w' + i, ry / rx, -110 * b.t * 18 / rx));
    const g2 = song(sauBan(b, -.06), .25, 1.8);
    X('khung', .45 * sin(p) + 1.2 * b.h + .4 * g2, 1, 1 + .003 * sin(b.t * 2.1), 4 * g2, 1.1 * sin(b.t * 2.1) + .5 * sin(b.t * 3.4 + .2));
    X('thap', 1.6 * sin(p * .45 - .2) + 2.4 * b.h, 1 + .015 * sin(p * .3), 1, 6 * g2, -3 * g2 + 1.2 * sin(b.t * 1.2));
    gi.forEach((v, i) => { const d = i ? 13 : 27; X('g' + i, (i ? 3.4 : 1.4) * sin(p * .55 - .3 + i * .27) + 2.4 * b.h, 1, 1, .86 * d * v, -.51 * d * v); chop(X, 'c' + i, b, [0, .5, .25, .75][i]); });
    X('ham', -4 - 3 * sin(p * .45) - 12 * g, 1, 1, 0, 5 * g);
    for (let i = 0; i < 6; i++) khoi(X, 'k' + i, b.t * .3 + i / 3 + (i > 2 ? .2 : 0), 72, -88);
  };

  // ---------- Tiem Kich Bao Lua ----------
  CU.tiemkich = (b, X) => {
    const s = b.p * .36, g = gam(b);
    X('khung', 1.8 * sin(s) + 3 * b.h, 1, 1 + .035 * sin(s + .25), 5 * sin(s * .5), 10 * sin(s + .1));
    X('canh1', 2.2 * sin(s - .15) + 2.4 * b.h); X('canh2', -2.2 * sin(s - .25) - 1.6 * b.h);
    X('e1', 6 * sin(s * 1.5 - .3) + 4.5 * b.h); X('e2', -6 * sin(s * 1.5 - .45) - 4.5 * b.h); X('v1', 4.5 * sin(s * 1.2 - .55)); X('v2', 4.5 * sin(s * 1.2 - .7));
    for (let i = 0; i < 8; i++) lua(b, X, 'f' + i, 40, i, 1 + .22 * g + .06 * sin(s));
    for (let i = 0; i < 5; i++) chop(X, 'c' + i, b, i * .2);
    for (let i = 0; i < 2; i++) { const n = .15 + 1.1 * nhay(b.t * .8 + i * .5); X('n' + i, 0, n, n); }
  };

  // ---------- Phao Dai Bay ----------
  CU.phaodai = (b, X) => {
    const p = b.p * .7;
    X('khung', 1.5 * sin(p * .9) + 2 * b.h, 1, 1 + .025 * sin(p * .65), 11 * sin(p * .6), 14 * sin(p * .9 + .3));
    X('canh1', .45 * sin(p * .9 - .15) + .6 * b.h, 1, 1 + .012 * sin(p * .9 - .1)); X('canh2', -.45 * sin(p * .9 - .25) - .6 * b.h, 1, 1 + .012 * sin(p * .9 - .2));
    X('e1', 3 * sin(p * .7 - .4) + 2.4 * b.h); X('e2', -3 * sin(p * .7 - .55) - 2.4 * b.h);
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) X(`p${i}${j}`, 0, 1, cos(b.t * 2.2 + j / 3 + i * .13));
    for (let i = 0; i < 10; i++) { // 4 thap lon (0..3) ban lan luot, 6 o sung hong quet cham
      const a = (i < 4 ? 32 : 20) * sin(b.t * (.08 + .012 * (i % 3)) + i * .29) + 3 * nhieu(b.t * .3 + i * 17.3), d = i < 4 ? (i ? -1 : 1) * 8 * giat(b, i * .25) : 0;
      X('t' + i, a, 1, 1, -d * Math.cos(a * Math.PI / 180), -d * Math.sin(a * Math.PI / 180)); if (i < 4) chop(X, 'c' + i, b, i * .25);
    }
    for (let i = 0; i < 4; i++) lua(b, X, 'f' + i, 0, i);
  };

  // ---------- Trum Xich Long (luoi cu trong boss-gl.js) ----------
  CU.xedo = (b, X, S) => {
    const p = b.p * .7, g1 = giat(b, 0), g2 = giat(b, .5), g3 = song(sauBan(b, -.06), .25, 1.8), g4 = song(sauBan(b, .44), .25, 1.8);
    S('xich', 1.6, 120, .035, .02, b.t * 2.4);
    X('n1', 1 * sin(p * .6) + 2.4 * b.h, 1, 1, 28 * g1, -14 * g1); X('n2', 1 * sin(p * .6 - .25) + 2.4 * b.h, 1, 1, 28 * g2, -14 * g2);
    X('thap', 1.8 * nhieu(b.t * .35) + 3 * b.h, 1, 1, 7 * (g3 + g4), 1.4 * sin(b.t * 1.4));
    X('khung', 1.2 * sin(p) + 1.8 * b.h + .9 * (g3 + g4), 1, 1 + .005 * sin(b.t * 2.2), 6 * (g3 + g4), 2.6 * sin(b.t * 2.2));
  };

  // nhip: vong moi giay; don: giay giua hai don rieng; nut, tan: mau vet nut va vien chay; may: it nga than
  Object.assign(LOAI, {
    mapmay: { nhip: 1.15, don: 7, nut: [1, .25, .9], tan: [.3, .9, 1], may: 1 }, tauxanh: { nhip: .8, don: 8, nut: [1, .55, .15], tan: [1, .6, .2], may: 1 },
    tauxanh2: { nhip: .75, don: 9, nut: [1, .45, .1], tan: [1, .55, .15], may: 1 }, xedo: { nhip: .8, don: 8, nut: [1, .35, .08], tan: [1, .5, .1], may: 1 },
  });
})();
