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
  LOAI.bachtuoc = { nhip: .62, don: 7, nut: [.75, .3, 1], tan: [.7, .35, 1] };
})();
