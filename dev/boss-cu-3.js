// Chi ban DEV. Boss Lon ban 2: chuyen dong 3 boss sinh vat moi tren luoi (nap SAU boss-gl.js; ten khop trung nguon/boss_luoi_moi.py).
(() => {
  const { CU, LOAI } = BOSS_GL, TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), duong = v => Math.max(0, v);
  const chuoi = (X, ten, n, bien, pha, tre = .14, them = 0) => { for (let k = 0; k < n; k++) X(ten + k, bien * (.55 + .45 * k / Math.max(1, n - 1)) * sin(pha - k * tre) + them * (.4 + .6 * k / n)); };

  // Ca Tre Pha Le: song chay tu dau ra, duoi cuon 5 khop mo ra khep vao, bon rau dai vung tre, vay nguc quat, vay lung gon, ham dop, bong noi
  CU.trephale = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .22 * b.n(1);
    chuoi(X, 'r', 3, 12 * a, p - .25, .17, 9 * h); chuoi(X, 's', 3, 12 * a, p - .45, .17, -8 * h + 7 * g); chuoi(X, 't', 3, 15 * a, p - .1, .2, 8 * g); chuoi(X, 'u', 3, 14 * a, p - .65, .2, 10 * h);
    chuoi(X, 'd', 5, 8 * a, p - .35, .11, -4 * g + 5 * h);
    S('lung', 11, 10, .007, .002, 2 * p); X('lung', 5 * sin(p - .2) + 7 * h); X('vay', 14 * a * sin(p - .55) + 12 * h); S('vay', 5, 70, .004, .012, 3 * p);
    X('vay3', 18 * a * sin(p - .3) - 10 * g); X('vay4', 20 * sin(p * 2 - .1) + 9 * h); X('nguc', 20 * a * sin(p + .1) - 16 * g + 14 * h, 1 + .06 * sin(p + .3), 1 - .22 * duong(sin(p + .1)));
    X('ham', 2 - 6 * sin(p) - 17 * duong(g) + 5 * h); X('mang', 0, 1 + .045 * duong(sin(2 * p)), 1 + .02 * sin(2 * p)); S('ngu', 6, 40, .012, .004, 3 * p);
    X('dau', -6 * a * sin(p + .12) - 9 * h + 8 * g + 5 * b.r, 1, 1, -12 * duong(g), 7 * sin(p + .3)); S('song', 19 * a + 8 * g, 88, .0016, 0, p);
    for (let i = 0; i < 6; i++) { const u = ((p * .45 + i * .29) % 1 + 1) % 1, k = Math.min(1, u * 6, (1 - u) * 5); X('b' + i, 0, k, k, 9 * sin(u * 2 + i * .3), 24 - 62 * u); }
    X('than', 3.5 * sin(p - .12) + 5 * b.r + 3 * h, 1, 1, 0, 12 * sin(p + .15)); };
  LOAI.trephale = { nhip: .78, don: 8, nut: [.5, .85, 1], tan: [.7, .95, 1] };

  // Kim Phuong (bay ngang): dap canh het tam, ba khuc canh tre dan (vai, khuyu, co tay) va long canh rung; co dau ngang nguoc nhip; hai chan co duoi
  // va bop vuot; bay long duoi moi chiec mot song rieng chay tu goc ra ngon
  CU.kimphuong = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .16 * b.n(1), w = Math.min(1, a), dap = u => .5 - .5 * Math.cos(TAU * (u - .11 * sin(u))), s = dap(p), s2 = dap(p - .06), m = Math.sin(Math.PI * s);
    // canh gan: dung truc canh thang dung (khop g), co ngan theo truc, quay toi goc vay (gq): khong bao gio dep thanh vach
    X('g2', 20 * sin(p - .27) * a + 11 * h); X('g1', 13 * sin(p - .15) * a - 5 * g); X('g', -52, 1 + .06 * s, 1 - .5 * m - .14 * s + .06 * g); X('gq', 52 + (86 * s - 14) * w - 11 * g + 9 * h);
    S('glong', 7, 55, .006, .006, 2 * p - .2);
    const m2 = Math.sin(Math.PI * s2); X('x2', -18 * sin(p - .3) * a - 9 * h); X('x1', -11 * sin(p - .18) * a + 4 * g); X('x', 50, 1, 1 - .5 * m2 - .1 * s2 + .06 * g); X('xq', -50 + (8 - 50 * s2) * w + 9 * g - 7 * h);
    S('xlong', 5, 120, .007, .007, 2 * p - .35);
    const duoi = [['da', 4, 8.5, .18], ['db', 5, 8, .3], ['dc', 5, 8, .46], ['dd', 5, 7.5, .6], ['de', 4, 8.5, .74], ['df', 3, 10, .86], ['dg', 3, 11, .38]];
    duoi.forEach(([t, n, bien, tre], i) => chuoi(X, t.slice(1), n, bien * a, p - tre, .13, (i % 2 ? 2.5 : -2.5) * sin(p * .5 + i * .17) + (i < 3 ? 5 : -4) * h - 4 * g + 2.5 * b.n(4 + i)));
    X('mao', 4 * sin(p * 2 - .3) + 5 * h); X('ham', -3 - 4 * duong(sin(p * .5)) - 17 * duong(g) + 4 * h);
    X('dau', 5.5 * a * sin(p - .16) + 11 * h - 7 * g, 1 + .05 * duong(g), 1 + .05 * duong(g)); X('co', -6 * a * sin(p - .06) - 6 * h + 5 * g + 5 * b.r, 1, 1, -11 * duong(g) + 5 * sin(p - .3), 9 * sin(p - .22));
    X('nguc', 0, 1 + .02 * sin(p), 1 + .035 * sin(p - .1)); X('lung', 3.5 * sin(p - .2) + 3 * h);
    X('mv', 11 * sin(p - .42) + 16 * g - 9 * h); X('m', 10 * a * sin(p - .22) + 12 * g - 15 * h); X('nv', 13 * sin(p - .6) + 19 * g - 10 * h); X('n', 11 * a * sin(p - .38) + 14 * g - 17 * h);
    X('than', -3.5 * sin(p - .05) + 5 * b.r + 3 * h, 1, 1, 0, 30 * (.5 - dap(p - .07))); };

  // Bang Phuong (nhin truoc mat): dap canh hai khuc, than nhap nho nguoc nhip canh, 5 long duoi uon rieng
  CU.bangphuong = (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .18 * b.n(1), dap = u => .5 - .5 * Math.cos(TAU * (u - .11 * sin(u)));
    for (const [t, dau] of [['t', -1], ['p', 1]]) { const lech = t === 't' ? 0 : .012, v = dap(p - lech);
      S(t + 'l', 10, 20 * dau + 90, .004, .012, 2.5 * p + lech);
      X(t + '2', dau * (20 * (dap(p - .2 - lech) - .45) * a + 6 * h)); X(t + '1', dau * (24 * (dap(p - .1 - lech) - .45) * a - 5 * g));
      X(t, dau * ((36 * v - 13) * a - 12 * g + 11 * h), 1 - .2 * Math.sin(Math.PI * v), 1); }
    ['a', 'b', 'c', 'd', 'e'].forEach((n, i) => { const k = n === 'c' ? 0 : i < 2 ? -1 : 1, so = n === 'a' || n === 'e' ? 3 : 4; chuoi(X, n, so, 8.5 * a, p - .22 - i * .11, .15, k * (4 * sin(p - .1) - 6 * g) + 5 * h * (i % 2 ? 1 : -1) + 3 * b.n(4 + i)); });
    X('tho', 0, 1 + .09 * sin(p - .2) + .06 * g, 1 + .09 * sin(p - .2) + .06 * g); S('mao', 5, 10, .004, .02, 3 * p); X('dau', 5 * sin(p * .5 - .1) + 4 * b.n(2) + 9 * h + 4 * b.r, 1 + .07 * duong(g), 1 + .07 * duong(g), 0, 6 * sin(p - .3) - 10 * duong(g));
    X('nguc', 0, 1 + .025 * sin(p - .15) + .03 * g, 1 + .03 * sin(p - .1)); X('chan', 6 * sin(p - .35) - 8 * h, 1, 1, 0, -9 * duong(g) + 5 * sin(p - .3));
    X('than', 2.2 * sin(p * .5) + 5 * b.r + 3 * h, 1, 1, 0, 24 * (.5 - dap(p - .07))); };
  LOAI.kimphuong = { nhip: .85, don: 8, nut: [1, .5, .12], tan: [1, .85, .3] };
  LOAI.bangphuong = { nhip: .8, don: 8, nut: [.65, .9, 1], tan: [.6, .9, 1] };
})();
