// Chi ban DEV. Boss Lon ban 2: chuyen dong 6 boss sinh vat cu tren luoi (nap SAU boss-gl.js; ten khop trung nguon/boss_luoi_cu.py).
// b.p pha bay (vong), b.g don rieng -0,3..1, b.h lo xo trung don, b.r nga than, b.n(k) nhieu muot. Quy uoc: hinh goc quay sang trai.
(() => {
  const { CU, LOAI } = BOSS_GL, TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), duong = v => Math.max(0, v);
  // Chi n khop noi tiep (khop <ten>0 o goc .. <ten>(n-1) o ngon): song chay tu goc ra ngon, ngon vung manh hon va tre hon
  const chuoi = (X, ten, n, bien, pha, tre = .14, them = 0) => { for (let k = 0; k < n; k++) X(ten + k, bien * (.55 + .45 * k / Math.max(1, n - 1)) * sin(pha - k * tre) + them * (.4 + .6 * k / n)); };

  CU.bachtuoc = (b, X) => { const p = b.p, g = b.g, h = b.h, a = 1 + .22 * b.n(1), c = sin(p); // c: nhip phun nuoc: xuc tu bung ra roi khep lai
    chuoi(X, 'a', 3, 15 * a, p - .22, .16, 14 * g + 9 * h); chuoi(X, 'b', 4, 12 * a, p, .15, -7 * c - 13 * g - 8 * h); chuoi(X, 'c', 4, 12 * a, p - .1, .15, -6 * sin(p - .1) - 10 * g);
    chuoi(X, 'd', 3, 16 * a, p - .45, .17, 7 * b.n(5)); chuoi(X, 'e', 4, 11 * a, p - .2, .15, 5 * b.n(6) + 10 * h); chuoi(X, 'f', 4, 11 * a, p - .3, .15, 6 * sin(p - .2) + 9 * g);
    chuoi(X, 'g', 4, 12 * a, p - .42, .15, 8 * sin(p - .3) + 13 * g + 8 * h); chuoi(X, 'h', 2, 20 * a, p - .6, .2, 10 * h);
    X('vay', 7 * sin(p - .3) + 8 * h, 1 + .04 * sin(2 * p), 1); X('tho', 0, 1 + .045 * c + .06 * g, 1 - .035 * c + .04 * g); X('dau', 3.5 * sin(p + .2) - 7 * h + 4 * g, 1, 1, -7 * sin(p + .1) - 16 * g, -6 * c);
    X('than', 2.5 * sin(p - .1) + 5 * b.r + 3 * h, 1, 1, 0, -17 * sin(p + .12)); };
  // Phuong: dap canh nhanh, nang cham; hai khuc canh (ngoai tre hon), gap canh bang co theo truc doc; dau, duoi 3 dai, chan dong rieng
  CU.phuong = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .18 * b.n(1), dap = u => .5 - .5 * Math.cos(TAU * (u - .1 * sin(u))), s = dap(p), s2 = dap(p - .13);
    // canh: dung truc canh thang dung (khop g), co ngan theo truc, roi quay toi goc vay (khop gq): khong bao gio dep thanh vach
    const w = Math.min(1, a), ng = 1 - .52 * sin(p * .5 - .05) ** 2, vay = (88 * s - 10) * w - 12 * g + 10 * h;
    X('g2', 24 * sin(p - .2) * a + 14 * h); X('g', -36, 1 + .08 * s, (1 - .56 * Math.sin(Math.PI * s) - .12 * s) + .07 * g); X('gq', 36 + vay);
    X('x2', -18 * sin(p - .24) * a + 10 * h); X('x', 33, 1, 1 - .52 * Math.sin(Math.PI * s2)); X('xq', -33 + (14 - 52 * s2) * a + 8 * g);
    chuoi(X, 'a', 4, 11 * a, p - .2, .16, 5 * sin(p - .1) + 7 * h); chuoi(X, 'b', 4, 12 * a, p - .36, .16, 4 * sin(p - .25) - 6 * g); chuoi(X, 'c', 3, 13 * a, p - .5, .18, 8 * h);
    chuoi(X, 'm', 2, 9, p - .25, .2, 9 * g - 16 * h); chuoi(X, 'n', 2, 9, p - .45, .2, 12 * g - 13 * h);
    S('mao', 4, 60, .006, .012, 3 * p); X('dau', -5 * sin(p - .12) - 10 * g + 12 * h + 5 * b.r, 1 + .05 * g, 1 + .05 * g, -8 * duong(g), 7 * sin(p - .3)); X('nguc', 0, 1 + .02 * sin(p), 1 + .035 * sin(p - .1));
    X('than', -4 * sin(p - .05) + 4 * b.r + 3 * h, 1, 1, 0, 30 * (.5 - dap(p - .06))); };
  LOAI.phuong = { nhip: .95, don: 8, nut: [1, .85, .2], tan: [1, .55, .1] };
  // Rong bien: song chay tu co ra duoi, dau ngang nguoc lai, ham, rau bay, bon chan cao nuoc lech pha, duoi 3 khop, dai nuoc cuon
  CU.rongbien = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .22 * b.n(1), m = v => duong(sin(v));
    X('ria1', 11 * sin(2 * p) + 14 * h); X('ria2', 14 * sin(2 * p - .3) - 12 * h); X('ham', -7 - 6 * sin(p * .5) - 20 * duong(g) + 6 * h);
    X('dau', -6.5 * a * sin(p + .18) - 9 * h + 8 * g + 5 * b.r, 1 + .05 * duong(g), 1 + .05 * duong(g), -10 * duong(g), 8 * sin(p + .3));
    chuoi(X, 'd', 3, 17 * a, p - .55, .17, 12 * g + 8 * h); S('nuoc', 10, 70, .004, .008, 2.4 * p);
    X('c1', 22 * a * sin(p) - 14 * g, 1, 1, 14 * sin(p + .25), -14 * m(p + .25)); X('c2', 22 * a * sin(p - .45) + 12 * h, 1, 1, 14 * sin(p - .2), -16 * m(p - .2));
    X('c3', 20 * a * sin(p - .25) + 10 * g, 1, 1, 9 * sin(p), -11 * m(p)); X('c4', 20 * a * sin(p - .7) - 10 * h, 1, 1, 9 * sin(p - .45), -11 * m(p - .45));
    S('than', 30 * a + 10 * g, 90, .00185, 0, p); };
  LOAI.rongbien = { nhip: .72, don: 8, nut: [.35, 1, .7], tan: [.4, .9, 1] };
  // Huyen Quy: rua va ran cu dong rieng (hai dau, hai ham), hai chan buoc nuoc, ran truon quanh mai, lua xanh va song nuoc
  CU.huyenquy = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .2 * b.n(1), m = v => duong(sin(v));
    X('ham', 2 + 7 * duong(sin(p * .5)) + 20 * duong(g) - 4 * h); X('dau', 7 * a * sin(p + .12) - 13 * h + 9 * g, 1 + .05 * duong(g), 1 + .05 * duong(g), -9 * sin(p + .35) - 22 * duong(g), 7 * sin(2 * p));
    X('hamr', -7 - 9 * sin(2.5 * p) - 10 * duong(g)); X('ran', 11 * a * sin(p + .5) + 17 * h, 1, 1, -16 * sin(2 * p + .2) - 18 * duong(g), 7 * sin(p));
    S('cuon', 9, 60, .0042, .0025, 2 * p); S('duoi', 13, 10, .002, .006, p - .2); X('mai', 0, 1 + .018 * sin(p), 1 + .032 * sin(p + .1));
    X('c1', 13 * a * sin(p) + 7 * h - 9 * g, 1, 1, 0, -30 * m(p + .25)); X('c2', 14 * a * sin(p - .5) - 8 * h + 8 * g, 1, 1, 0, -28 * m(p - .25));
    S('lua', 15, 80, .005, .009, 2.6 * p); S('nuoc', 10, 88, .0075, 0, 1.7 * p); S('nuoc', 6, 10, .003, .006, 2.4 * p);
    X('than', 2.6 * sin(p - .1) + 3 * b.r + 3 * h, 1, 1, 0, 10 * sin(2 * p + .1)); };
  LOAI.huyenquy = { nhip: .6, don: 9, nut: [1, .75, .2], tan: [.35, 1, .6] };
  // Coc Vang: nhay lay da roi luot: 4 chan co duoi lech nhau, dau ngang, ham ngam xu, hong phong, ba chuoi xu bay, bao vat troi quanh
  CU.cocvang = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .18 * b.n(1), c = sin(p), d = sin(p - .22);
    X('c1', 17 * a * sin(p - .05) - 16 * g + 8 * h, 1, 1, -12 * c, -16 * duong(sin(p + .2))); X('c2', 20 * a * sin(p - .18) + 14 * g, 1, 1, -10 * d, -18 * duong(sin(p + .05)));
    X('s3', -18 * a * sin(p - .3) + 12 * g - 9 * h, 1 + .07 * sin(p - .3), 1, 12 * sin(p - .3)); X('s4', -22 * a * sin(p - .45) + 10 * h, 1, 1, 9 * sin(p - .45));
    X('ham', -5 - 6 * sin(p * 2 - .1) * .6 - 12 * duong(g) - 4 * h); X('hong', 0, 1 + .06 * duong(sin(2 * p + .2)) + .07 * duong(g), 1 + .09 * duong(sin(2 * p + .2)) + .07 * duong(g));
    X('mao', 5 * sin(p - .33) + 7 * h); X('dau', -6 * a * sin(p + .1) - 9 * h + 8 * g + 5 * b.r, 1, 1, -6 * duong(g), 6 * sin(p - .2)); X('chuoi', 13 * sin(p - .35) + 16 * h); S('quang', 3, 45, .008, .008, 2 * p);
    chuoi(X, 'a', 3, 13 * a, p - .3, .17, 9 * h); chuoi(X, 'b', 3, 12 * a, p - .48, .17, -7 * g); chuoi(X, 'd', 3, 14 * a, p - .65, .17, 6 * h);
    const q = p * .5; X('lua', 7 * sin(2 * p), 1 + .06 * sin(3 * p) + .08 * duong(g), 1 + .08 * sin(3 * p + .2) + .08 * duong(g), 10 * sin(q), 14 * sin(q + .25)); S('lua', 6, 20, .012, .02, 4 * p);
    for (let i = 0; i < 9; i++) X('v' + i, 40 * sin(p * .5 + i * .23), Math.cos(TAU * (p * .35 + i * .19)) * .35 + .65, 1, 13 * sin(q + i * .31), 16 * sin(q + i * .31 + .25));
    X('thoi', 7 * sin(p + .4), 1, 1, 10 * sin(q + .6), 12 * sin(p + .1));
    X('than', -5 * sin(p + .22) + 5 * b.r + 3 * h, 1 + .035 * d, 1 - .05 * d, -5 * c, -24 * c - 12 * duong(g)); };
  LOAI.cocvang = { nhip: .85, don: 7, nut: [1, .45, .1], tan: [1, .8, .25] };
  // Hoang Long: dau rong va bom, ham gam, hai rau, than cuon uon, duoi 4 khop, ba vuot (vuot truoc cam ngoc lua), may va xu troi
  CU.hoanglong = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .22 * b.n(1), q = p * .5;
    X('ham', -5 - 6 * sin(p * .5) - 18 * duong(g) + 5 * h); X('dau', -7 * a * sin(p + .15) - 9 * h + 9 * g + 5 * b.r, 1 + .05 * duong(g), 1 + .05 * duong(g), -14 * duong(g) + 9 * sin(p + .3), 11 * sin(p - .05));
    chuoi(X, 'x', 2, 13, 2 * p, .2, 10 * h); chuoi(X, 'r', 3, 11 * a, p * 1.5 - .1, .18, -8 * h); S('bom', 9, 50, .007, .006, 2.4 * p);
    chuoi(X, 'd', 4, 11 * a, p - .4, .14, 4 * g + 5 * h); S('co', 9, 5, 0, .0042, p - .1); S('cuon', 11, 75, .0045, .002, p); S('cuon', 5, -20, .002, .006, 2 * p); S('bung', 9, 92, .004, 0, p - .25);
    X('c1', 16 * a * sin(p) - 13 * g, 1, 1, 10 * sin(p + .25), -14 * duong(sin(p + .2))); X('ngoc', 6 * sin(2 * p), 1 + .07 * sin(3 * p) + .1 * duong(g), 1 + .07 * sin(3 * p) + .1 * duong(g));
    X('c2', 10 * a * sin(p - .3) + 12 * g - 7 * h, 1, 1, -10 * duong(g), 14 * sin(p - .2)); X('c3', 17 * a * sin(p - .55) + 9 * h, 1, 1, 7 * sin(p - .3), -12 * duong(sin(p - .3)));
    for (let i = 0; i < 7; i++) X('v' + i, 30 * sin(q + i * .23), Math.cos(TAU * (p * .35 + i * .19)) * .35 + .65, 1, 12 * sin(q + i * .31), 15 * sin(q + i * .31 + .25));
    X('may1', 0, 1, 1, 24 * sin(q), 7 * sin(p - .3));
    X('than', 2.6 * sin(p - .1) + 5 * b.r + 3 * h, 1, 1, 0, 18 * sin(p + .1)); };
  LOAI.hoanglong = { nhip: .68, don: 7, nut: [1, .25, .1], tan: [1, .75, .2] };
  LOAI.bachtuoc = { nhip: .62, don: 7, nut: [.75, .3, 1], tan: [.7, .35, 1] };
})();
