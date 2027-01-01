// Chi ban DEV. Boss Lon ban 2, chuyen dong v3 (muot, nang): ghi de CU/LOAI cua bachtuoc, phuong, trephale, canhatang, nganho.
// Nap SAU boss-gl.js, boss-cu-1.js, boss-cu-3.js. Luoi: nguon/boss_luoi_v3.py (ten khop phai trung). Cong thuc: mythuat/boss2/CHUYEN-DONG.md. Can boss-gl.js co D, V, canh3, nhip.
(() => {
  const { CU, LOAI, canh3, nhip } = BOSS_GL, TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), duong = v => Math.max(0, v), cos = Math.cos;
  const doi = (s, k = .35) => s * (1 + k - k * s); // do uon tang dan doc dai, 0 o goc
  const nang = u => { const v = .5 - .5 * Math.sin(nhip(u, .2)); return v * v; }; // nhac len luc hoi, tron moi cho (thay cho max(0, sin))
  // song chay goc -> ngon tren mot dai D: bien do (do), pha, so vong nam doc dai, them: do cong tinh
  const song = (D, ten, a, pha, dai, them = 0) => D(ten, s => doi(s) * (a * sin(pha - dai * s) + them));

  // Bach Tuoc: phun nuoc day nguoi. Xuc tu khep manh, xoe cham (nhip), moi chiec mot dai lien tuc, mot pha; than vot len ngay sau luc khep, mu phong xep nguoc nhip
  CU.bachtuoc = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1), c0 = nhip(p, .24), c = cos(c0);
    const X_ = [['a', 38, .2, .6, 1, 12], ['b', 40, 0, .62, 1, -13], ['c', 38, .1, .62, 1, -11], ['d', 34, .42, .55, 1, 6], ['e', 36, .22, .65, -1, 10], ['f', 38, .3, .65, -1, 10], ['g', 40, .06, .62, -1, 13], ['h', 24, .55, .5, -1, 6]];
    X_.forEach(([t, bien, tre, dai, k, gam], i) => { const n = b.n(4 + i);
      D(t, s => { const e = doi(s); return e * (bien * a * cos(nhip(p - .1 - tre * .5 - dai * s * .8, .2)) * k + 8 * sin(p * .5 + i * .17 - .6 * s) * s + 5 * n + gam * g + 8 * h * k); }); });
    X('vay', 6 * cos(c0 - 2.4) + 8 * h, 1 + .03 * cos(c0 - 2), 1); X('tho', 0, 1 + .05 * cos(c0 - .5) + .06 * g, 1 - .045 * cos(c0 - .5) + .04 * g);
    X('dau', 3.5 * cos(c0 - 1.9) - 7 * h + 4 * g, 1, 1, -5 * cos(c0 - 1.2) - 16 * duong(g), -5 * cos(c0 - 2.2)); X('than', 2.5 * cos(c0 - 1.5) + 5 * b.r + 3 * h, 1, 1, 0, 24 * a * cos(c0 - 1)); };

  // Canh chim dung chung: xem CU.kimphuong
  const kp = {}, vo = (v, o) => { const { p, a, g, h, tre, giua, bien, quet } = kp, u = p - .03 * tre - .125 * v * (.55 + .45 * v), c = nhip(u, .2), l = .5 - .5 * Math.sin(c - .35), l2 = l * l;
    o[0] = giua + bien * (.82 + .3 * v) * a * cos(c) - 12 * l2 * v * v + 12 * g * v - 8 * h * (1 - v); o[1] = 1.04 - l2 * (.08 + .62 * v * v) + .05 * g; o[2] = (.1 * l2 - quet * (.5 - .5 * cos(c))) * v; o[3] = -20 * Math.sin(c) * v; o[4] = 1 - .2 * l2 * v; };
  const PH_GAN = canh3({ vai: [325, 478], X: [.93, .37], A: [.1, -1], B: [.3, .42], nghi: 66, dai: 609, vom: 105, giua: [28, 155, 135] }), PH_XA = canh3({ vai: [285, 425], X: [.93, .15], A: [.12, -1], B: [-.92, .2], nghi: 58, dai: 441, truoc: -1, sang: .05, vom: 110, giua: [-48, 63, 100] });
  CU.phuong = (b, X, S, D, V) => { const p = b.p, g = b.g, h = b.h, a = 1 + .1 * b.n(1), c0 = nhip(p, .2);
    Object.assign(kp, { p, a, g, h, tre: 0, giua: 21, bien: 56, quet: .45 }); V('g', PH_GAN(vo)); Object.assign(kp, { tre: 1, giua: 16, bien: 46, quet: .1 }); V('x', PH_XA(vo));
    [['a', 27, .1, .62], ['b', 28, .24, .6], ['c', 30, .4, .6]].forEach(([t, bien, tre, dai], i) => { const n = b.n(4 + i); D(t, s => doi(s) * (bien * a * sin(p - tre - dai * s) + 8 * sin(p * .5 + i * .27 - .5 * s) * s + 5 * n + 7 * h - 6 * g)); });
    D('m', s => s * (11 * cos(c0 - 2.2 - .9 * s) + 12 * g - 15 * h)); D('n', s => s * (12 * cos(c0 - 2.7 - .9 * s) + 14 * g - 14 * h));
    X('mao', 3 * sin(p - .45) + 1.5 * sin(2 * p) + 5 * h); X('dau', -3 * a * cos(c0 - 1.9) - 9 * g + 11 * h + 5 * b.r, 1 + .05 * duong(g), 1 + .05 * duong(g), -8 * duong(g), 5 * cos(c0 - 1.25)); X('nguc', 0, 1 + .02 * cos(c0 - 1.6), 1 + .035 * cos(c0 - 1.6));
    X('than', 3 * cos(c0 - 1.5) + 4 * b.r + 3 * h, 1, 1, 4 * cos(c0 - 2.4), 26 * a * cos(c0 - .95)); };

  // Ca Tre Pha Le: ca than la mot dai cong, song day tu mang ra duoi tang dan; dau bu nguoc de giu huong; vay, rau tre theo than
  CU.trephale = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1);
    D('d', s => doi(s, .2) * (27 * a * sin(p - .58 * s) - 6 * g * s + 5 * h)); // than, duoi
    [['r', 24, .1, .6, 9], ['s', 24, .3, .6, -8], ['t', 22, .05, .5, 7], ['u', 22, .5, .5, 9]].forEach(([t, bien, tre, dai, k], i) => { const n = b.n(5 + i); D(t, s => doi(s) * (bien * a * sin(p - .2 - tre - dai * s) + 7 * sin(p * .5 + i * .2) * s + 5 * n + k * h + 5 * g)); });
    S('lung', 9, 10, .0055, .002, p + .1); X('lung', 4 * sin(p - .15) + 6 * h); X('vay', 11 * a * sin(p - .5) + 10 * h); S('vay', 4, 70, .004, .01, p * 2); X('vay3', 13 * a * sin(p - .34) - 9 * g); X('vay4', 15 * sin(p - .12) + 9 * h);
    const q = nhip(p + .1, .24), l = .5 - .5 * Math.sin(q); X('nguc', 20 * a * cos(q) - 14 * g + 13 * h, 1, 1 - .2 * l * l); // vay nguc: quat manh, thu cham
    X('ham', -1 - 4 * sin(p) - 16 * duong(g) + 5 * h); X('mang', 0, 1 + .02 + .02 * sin(p - .1), 1 + .012 * sin(p - .1)); S('ngu', 5, 40, .011, .004, p * 2);
    X('dau', -5 * a * sin(p + .1) - 9 * h + 8 * g + 5 * b.r, 1, 1, -12 * duong(g), 5 * sin(p + .2));
    for (let i = 0; i < 6; i++) { const u = ((p * .25 + i * .29) % 1 + 1) % 1, k = Math.sin(Math.PI * u) ** .7; X('b' + i, 0, k, k, 9 * sin(u + i * .3), 24 - 62 * u); }
    X('than', 2.5 * sin(p - .12) + 5 * b.r + 3 * h, 1, 1, 0, 10 * sin(p + .1)); };

  // Ca Nha Tang: khoi luong lon, day duoi theo chieu doc nhu ca voi that: xuong nhanh, len cham, song di tu lung ra chot duoi; vay nguc mot dai deo tre hon; dau gat rat nhe nguoc lai
  CU.canhatang = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .1 * b.n(1), c0 = nhip(p, .2);
    S('lua', 12, 75, .004, 0, p); S('nuoc', 9, 75, .005, 0, p); X('vay2', -11 * a * sin(p - .1) - 10 * h); X('ham', -1.5 - 2 * sin(p - .2) + 13 * duong(g));
    D('vay', s => (.35 + .65 * s) * (24 * a * cos(nhip(p - .05 - .3 * s, .2)) + 16 * h - 20 * g));
    D('song', s => doi(s, 0) * (.45 + .55 * s) * (34 * a * cos(nhip(p - .18 - .42 * s, .2)) + 14 * g)); 
    X('dau', -2.8 * a * cos(c0 - .6) - 7 * h + 6 * g + 5 * b.r, 1, 1, 0, 12 * a * cos(c0 - 1.4)); };

  // Ngan Ho: ba chan buoc tre pha (dap nhanh, nhac cham), suc nang don tu vai len dau, duoi mot dai vut theo sau
  CU.nganho = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1), c0 = nhip(p, .2);
    D('duoi', s => doi(s) * (40 * a * sin(p - .1 - .5 * s) + 10 * sin(p * .5 - .4 * s) * s + 14 * g - 9 * h));
    X('tai', 5 * b.n(5) + 3 * sin(p - .4) + 20 * h); X('ham', -3 + 2 * sin(p - .25) - 14 * g); S('long', 6, 65, .0035, .005, p); S('set', 7, 20, .002, .005, p * 2);
    X('c1', 12 * a * cos(c0) - 6 * h, 1, 1, 0, -26 * nang(p)); X('c2', 11 * a * cos(nhip(p - .5, .2)) + 5 * h, 1, 1, 0, -23 * nang(p - .5)); X('c3', 11 * a * cos(nhip(p - .62, .2)) + 7 * h, 1, 1, 0, -11 * nang(p - .62));
    X('dau', 8.5 * a * cos(c0 - 1.7) + 11 * h + 10 * g, 1 + .07 * g, 1 + .07 * g, -17 * cos(c0 - 1.2) - 30 * g, 7 * cos(c0 - 2.1) - 10 * g); X('vai', 2.8 * cos(c0 - .8), 1 + .03 * cos(c0 - .6), 1 + .045 * cos(c0 - .6), -5 * cos(c0 - .5), -17 * cos(c0 - .9)); };

  for (const [t, n] of Object.entries({ bachtuoc: .55, phuong: .56, trephale: .6, canhatang: .42, nganho: .56 })) Object.assign(LOAI[t], { nhip: n });
})();
