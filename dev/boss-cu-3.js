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

  // Hai phuong hoang: dap canh hai khuc (dap nhanh, nang cham, dau canh tre), than nhap nho nguoc nhip canh, 5-6 long duoi uon rieng
  const chim = (ten) => (b, X, S) => { const p = b.p, g = b.g, h = b.h, a = 1 + .18 * b.n(1), dap = u => .5 - .5 * Math.cos(TAU * (u - .11 * sin(u))), s = dap(p), s1 = dap(p - .09), s2 = dap(p - .17), m = Math.sin(Math.PI * s);
    for (const [t, dau] of [['t', -1], ['p', 1]]) { const lech = t === 't' ? 0 : .012, v = dap(p - lech);
      S(t + 'l', 10, 20 * dau + 90, .004, .012, 2.5 * p + lech);
      X(t + '2', dau * (20 * (dap(p - .2 - lech) - .45) * a + 6 * h)); X(t + '1', dau * (24 * (dap(p - .1 - lech) - .45) * a - 5 * g));
      X(t, dau * ((36 * v - 13) * a - 12 * g + 11 * h), 1 - .2 * Math.sin(Math.PI * v), 1); }
    const q = ten === 'kim' ? ['a', 'b', 'c', 'd', 'e', 'f'] : ['a', 'b', 'c', 'd', 'e'];
    q.forEach((n, i) => { const k = n === 'c' ? 0 : i < 2 ? -1 : 1, so = ten === 'kim' ? (n === 'd' ? 3 : 4) : n === 'a' || n === 'e' ? 3 : 4; chuoi(X, n, so, 8.5 * a, p - .22 - i * .11, .15, k * (4 * sin(p - .1) - 6 * g) + 5 * h * (i % 2 ? 1 : -1) + 3 * b.n(4 + i)); });
    X('tho', 0, 1 + .09 * sin(p - .2) + .06 * g, 1 + .09 * sin(p - .2) + .06 * g); S('mao', 5, 10, .004, .02, 3 * p); X('dau', 5 * sin(p * .5 - .1) + 4 * b.n(2) + 9 * h + 4 * b.r, 1 + .07 * duong(g), 1 + .07 * duong(g), 0, 6 * sin(p - .3) - 10 * duong(g));
    X('nguc', 0, 1 + .025 * sin(p - .15) + .03 * g, 1 + .03 * sin(p - .1)); X('chan', 6 * sin(p - .35) - 8 * h, 1, 1, 0, -9 * duong(g) + 5 * sin(p - .3));
    if (ten === 'kim') X('vong', 5 * sin(p * .5), 1 + .07 * sin(p * .5 + .25), 1 + .1 * sin(p * .5), 0, 14 * sin(p * .5));
    X('than', 2.2 * sin(p * .5) + 5 * b.r + 3 * h, 1, 1, 0, 24 * (.5 - dap(p - .07))); };
  CU.kimphuong = chim('kim'); CU.bangphuong = chim('bang');
  LOAI.kimphuong = { nhip: .85, don: 8, nut: [1, .5, .12], tan: [1, .85, .3] };
  LOAI.bangphuong = { nhip: .8, don: 8, nut: [.65, .9, 1], tan: [.6, .9, 1] };
})();
