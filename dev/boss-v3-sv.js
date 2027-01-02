// Chi ban DEV. Boss Lon ban 2, hinh moi v3 cua chu du an: ghi de chuyen dong 6 boss sinh vat (bangphuong, rongbien, huyenquy, cocvang, hoanglong,
// longden). Nap SAU boss-gl.js, boss-cu-1.js, boss-cu-3.js. Ten khop trung nguon/boss_luoi_v3_sv.py. Cong thuc (CHUYEN-DONG.md): tre pha tu goc ra
// ngon, luc nhanh hoi cham, than nguoc pha chi, moi duong tron (khong abs, khong max theo pha); nhip cham va nang. Can boss-gl.js co phep D.
(() => {
  const { CU, LOAI } = BOSS_GL, TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), duong = v => Math.max(0, v);
  const nhip = u => TAU * u + .18 * (1 - Math.cos(TAU * u)); // xuong ~44% chu ky, len ~56%, gia toc mem
  const cn = u => Math.cos(nhip(u)), nang = u => { const v = .5 - .5 * Math.sin(nhip(u)); return v * v; }; // cn: 1 -> -1 (luc) roi ve; nang: nhac chan luc hoi
  const doi = (s, k = .35) => s * (1 + k - k * s); // do uon tang dan doc dai
  const tron = v => { v = v < 0 ? 0 : v > 1 ? 1 : v; return v * v * (3 - 2 * v); };
  // chan: hong (t), co chan (t+'v'); buoc: dap lui nhanh, nhac len dua toi cham
  const chan = (X, t, u, a, b, cao) => { X(t, a * cn(u), 1, 1, 0, -cao * nang(u)); X(t + 'v', b * cn(u - .14)); };

  // Bang Phuong (cung dang Kim Phuong): moi canh la mot dai cong mem: goc quay tang muot tu vai, ngon tre pha va ru mem; ca mang giu be rong.
  // chieu: +1 canh gan (quay thuan la ha), -1 canh xa. Than nang khi canh dap, dau giu vung, 5 long duoi moi chiec mot song
  const canh = (X, D, t, chieu, p, giua, bien, g, h) => {
    D(t, s => { const u = p - .2 * s * s - .04 * s, c = nhip(u); return chieu * tron(s / .32) * (giua - bien * Math.cos(c - .2) + 15 * s * Math.sin(c) + (9 * g - 8 * h) * s); });
    const len = .5 - .5 * Math.sin(nhip(p - .08) - .35); X(t + 'c', 0, 1 - .05 * len * len, 1 - .12 * len * len); };
  CU.bangphuong = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .1 * b.n(1), c0 = nhip(p);
    canh(X, D, 'g', 1, p, 15, 31 * a, g, h); canh(X, D, 'x', -1, p - .045, 13, 26 * a, g, h);
    [['da', 19, .1, .6], ['db', 20, .18, .55], ['dc', 18, .28, .55], ['dd', 19, .4, .6], ['de', 20, .5, .65]].forEach(([t, bien, tre, dai], i) => { const n = b.n(4 + i), k = i < 3 ? 1 : -1;
      D(t, s => doi(s) * (bien * a * sin(p - tre - dai * s) + 6 * sin(p * .5 + i * .21 - .5 * s) * s + 3 * n + 6 * h * k - 5 * g)); });
    X('mao', 3 * sin(p - .45) + 1.2 * sin(2 * p - .2) + 5 * h); X('ham', -2 - 2 * duong(sin(p * .5)) - 16 * duong(g) + 4 * h);
    X('dau', -3.5 * a * Math.cos(c0 - 1.9) + 10 * h - 7 * g, 1 + .05 * duong(g), 1 + .05 * duong(g)); X('co', 4 * a * Math.cos(c0 - 1.3) - 6 * h + 5 * g + 5 * b.r, 1, 1, -12 * duong(g) + 4 * Math.cos(c0 - 2.2), 11 * Math.cos(c0 - 1.25));
    X('nguc', 0, 1 + .02 * Math.cos(c0 - 1.6), 1 + .03 * Math.cos(c0 - 1.6)); X('lung', 3 * Math.cos(c0 - 2) + 3 * h);
    X('mv', 10 * Math.cos(c0 - 2.9) + 15 * g - 9 * h); X('m', 7 * a * Math.cos(c0 - 2) + 11 * g - 13 * h); X('nv', 11 * Math.cos(c0 - 3.4) + 18 * g - 10 * h); X('n', 8 * a * Math.cos(c0 - 2.5) + 13 * g - 15 * h);
    X('than', 2.5 * Math.cos(c0 - 1.5) + 5 * b.r + 3 * h, 1, 1, 4 * Math.cos(c0 - 2.4), 22 * a * Math.cos(c0 - .95)); };

  // Rong Bien: song than chay tu nguc ra sau, duoi la dai rieng tre them, bon chan boi bat cheo, dau bu nguoc, ham gam, hai rau bay
  CU.rongbien = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .14 * b.n(1), q = p * 1.3;
    chan(X, 'a', p, 17 * a, 16, 16); chan(X, 'b', p - .5, 17 * a, 15, 14); chan(X, 'c', p - .58, 15 * a, 15, 14); chan(X, 'd', p - .08, 14 * a, 13, 10);
    S('song', 30 * a + 10 * g, 90, .00155, 0, p); S('bom', 6, 30, .01, .004, q - .2); S('vaylung', 7, 95, .008, 0, q - .35); S('quat', 11, 85, .006, .002, q - .7);
    D('duoi', s => doi(s) * (17 * a * sin(p - .62 - .55 * s) + 5 * b.n(5) - 7 * g + 8 * h));
    D('r1', s => doi(s, .6) * (10 * a * sin(q - .2 - .9 * s) + 8 * sin(p - .1 - .5 * s) + 9 * h)); D('r2', s => doi(s, .6) * (13 * sin(q - .55 - .8 * s) - 8 * g));
    X('ham', -2.5 - 3 * nang(p * .5) - 17 * duong(g) + 4 * h); X('nguc', 0, 1 + .022 * sin(p - .2), 1 + .03 * sin(p - .2));
    X('dau', 4.5 * a * sin(p - .22) + 8 * g - 9 * h, 1 + .05 * duong(g), 1 + .05 * duong(g)); X('co', -4 * a * cn(p - .1) + 5 * h - 3 * g + 4 * b.r, 1, 1, -22 * duong(g) + 7 * sin(p - .4), 12 * cn(p - .18));
    X('than', 2.2 * sin(p - .1) + 5 * b.r + 3 * h, 1, 1, 0, 16 * cn(p - .42)); };

  // Hoang Long: nhu rong bien nhung vong than cuon phong thu, duoi chu S dai quat, rau dai
  CU.hoanglong = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .14 * b.n(1), q = p * 1.3;
    chan(X, 'a', p, 15 * a, 15, 14); chan(X, 'b', p - .5, 18 * a, 18, 14); chan(X, 'c', p - .58, 14 * a, 14, 12); chan(X, 'd', p - .08, 13 * a, 12, 9);
    S('song', 22 * a + 8 * g, 90, .00145, 0, p); S('bom', 7, 25, .009, .005, q - .2); S('vong', 7 * a, 10, .002, .0022, p - .3); S('ria', 4.5, 75, .011, .006, q - .5);
    D('duoi', s => doi(s, .5) * (9 * a * sin(p - .55 - .75 * s) + 3 * b.n(5) - 3 * g + 5 * h));
    D('r1', s => doi(s, .6) * (8 * a * sin(q - .2 - .9 * s) + 7 * sin(p - .1 - .5 * s) + 8 * h)); D('r2', s => doi(s, .6) * (11 * sin(q - .55 - 1.1 * s) - 7 * g));
    X('ham', -2.5 - 3 * nang(p * .5) - 16 * duong(g) + 4 * h); X('nguc', 0, 1 + .022 * sin(p - .2), 1 + .03 * sin(p - .2));
    X('dau', 5 * a * sin(p - .22) + 8 * g - 9 * h, 1 + .05 * duong(g), 1 + .05 * duong(g)); X('co', -3.5 * a * cn(p - .1) + 5 * h - 3 * g + 4 * b.r, 1, 1, -22 * duong(g) + 7 * sin(p - .4), 13 * cn(p - .18));
    X('than', 2 * sin(p - .1) + 5 * b.r + 3 * h, 1, 1, 0, 17 * cn(p - .42)); };

  // Kim Long (rong vang bay, boss thuong): than uon song tu co toi chot duoi, bon chan buoc/boi trong khong lech pha, dau dan duong, ham ngoam, rau bay
  CU.kimlong = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .14 * b.n(1), q = p * 1.3;
    chan(X, 'a', p, 17 * a, 17, 18); chan(X, 'b', p - .5, 20 * a, 20, 18); chan(X, 'c', p - .58, 15 * a, 15, 14); chan(X, 'd', p - .08, 15 * a, 13, 12);
    S('song', 30 * a + 8 * g, 100, .0015, 0, p); S('bom', 8, 25, .009, .005, q - .2); S('vong', 9 * a, 10, .002, .0022, p - .3);
    D('duoi', s => doi(s, .5) * (13 * a * sin(p - .55 - .75 * s) + 3 * b.n(5) - 3 * g + 5 * h));
    D('r1', s => doi(s, .6) * (10 * a * sin(q - .2 - .9 * s) + 7 * sin(p - .1 - .5 * s) + 8 * h)); D('r2', s => doi(s, .6) * (12 * sin(q - .55 - 1.1 * s) - 7 * g));
    X('ham', -2.5 - 3 * nang(p * .5) - 16 * duong(g) + 4 * h); X('nguc', 0, 1 + .022 * sin(p - .2), 1 + .03 * sin(p - .2));
    X('dau', 6 * a * sin(p - .22) + 8 * g - 9 * h, 1 + .05 * duong(g), 1 + .05 * duong(g)); X('co', -4 * a * cn(p - .1) + 5 * h - 3 * g + 4 * b.r, 1, 1, -20 * duong(g) + 8 * sin(p - .4), 16 * cn(p - .18));
    X('than', 2.5 * sin(p - .1) + 5 * b.r + 3 * h, 1, 1, 0, 22 * cn(p - .42)); };

  // Ca Tre Pha Le hinh duoi thang: song chay tu mang ra chot duoi (dau gan nhu dung yen), vay duoi quat tre pha, sau rau moi cai mot nhip, vay quat, ham dop
  CU.trephale = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1);
    D('song', s => doi(s, .35) * s * (15 * a * sin(p - .8 * s) - 5 * g * s + 4 * h));
    ['r', 's', 't', 'u', 'v'].forEach((t, i) => { const n = b.n(5 + i); D(t, s => doi(s) * ((i ? 20 : 14) * a * sin(p - .2 - i * .17 - .55 * s) + 6 * sin(p * .5 + i * .2) * s + 5 * n + 6 * h + 5 * g)); });
    X('l1', 5 * a * sin(p - .5) + 6 * h); X('l2', 2.5 * sin(p - .65) + 3 * h); X('hau', -2.5 * sin(p - .7) - 3 * h);
    X('nguc', 13 * a * sin(p + .1) - 8 * g + 7 * h, 1 + .04 * sin(p + .3), 1 - .16 * duong(sin(p + .1))); X('bung', 10 * sin(p - .3) + 5 * h);
    X('ham', -1 - 4 * sin(p) - 15 * duong(g) + 5 * h); X('mang', 0, 1 + .03 + .03 * sin(p - .1), 1 + .02 * sin(p - .1));
    X('dau', -3 * a * sin(p + .1) - 7 * h + 6 * g + 4 * b.r, 1, 1, -10 * duong(g), 4 * sin(p + .2));
    X('than', 2 * sin(p - .12) + 4 * b.r + 3 * h, 1, 1, 0, 11 * sin(p + .1)); };

  // Huyen Quy: rua buoc bon chan bat cheo (nhac cao luc dua toi), dau rua gat gu va ngoam, ran uon lien tuc va mo, duoi ran quat, mai phap phong
  CU.huyenquy = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1), q = p * 1.2;
    chan(X, 'a', p, 13 * a, 12, 30); chan(X, 'b', p - .5, 12 * a, 11, 24); chan(X, 'c', p - .55, 12 * a, 11, 28); chan(X, 'd', p - .05, 11 * a, 10, 18);
    D('ran', s => doi(s, .5) * (8.5 * a * sin(q - .75 * s) + 3.5 * sin(p * .5 - .3 - .9 * s) + 2.5 * b.n(4) - 6 * g + 5 * h));
    X('daur', 6 * sin(q - .85) - 7 * g + 7 * h, 1 + .07 * duong(g), 1 + .07 * duong(g)); X('hamr', -2 - 9 * nang(p * .5 - .3) - 13 * duong(g) + 4 * h);
    D('duoi', s => doi(s, .5) * (15 * a * sin(p - .3 - .7 * s) + 4 * sin(1.5 * p - .2 - s) * s + 4 * b.n(5) + 8 * h));
    X('ham', -2 - 4 * nang(p * .5) - 16 * duong(g) + 4 * h); X('dau', 2.5 * sin(p * 1.3 - .35) + 4 * sin(p - .2) - 7 * g + 8 * h, 1 + .04 * duong(g), 1 + .04 * duong(g));
    X('co', 3.5 * sin(p - .05) + 3 * g - 4 * h + 4 * b.r, 1, 1, -26 * duong(g) + 7 * sin(p - .3), 9 * sin(1.3 * p - .25));
    S('ranmai', 3.5, 20, .002, .007, q - .2); X('mai', .8 * sin(q - .4), 1 + .012 * sin(p - .2), 1 + .026 * sin(p - .2));
    X('than', 1.4 * sin(p - .1) + 4 * b.r + 3 * h, 1, 1, 0, 9 * sin(1.5 * p - .05)); };

  // Coc Vang: phong toi theo tung nhip: chan sau dap duoi ra roi co lai, chan truoc vuon don, hong phong, ham ngam xu, tua rua va chuoi xu danh du
  CU.cocvang = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .12 * b.n(1), c = cn(p), c2 = cn(p - .12);
    X('a', 17 * a * cn(p - .2) - 6 * g + 6 * h); X('av', 16 * cn(p - .34)); X('b', 19 * a * cn(p - .28) - 5 * g - 7 * h); X('bv', 18 * cn(p - .43));
    X('c', -17 * a * c + 7 * g + 5 * h, 1 + .06 * c2, 1); X('cv', -19 * cn(p - .14)); X('d', -15 * a * cn(p - .08) - 5 * h); X('dv', -20 * cn(p - .23));
    ['u1', 'u2', 'u3'].forEach((t, i) => D(t, s => doi(s) * (24 * sin(p - .35 - .13 * i - .5 * s) + 6 * sin(1.5 * p - .2 - .21 * i - s) + 8 * h)));
    const ham = -2.5 - 5.5 * nang(p - .4) - 9 * duong(g) + 3 * h; X('ham', ham);
    X('xu', 4 * sin(p - .55) + 9 * h + 8 * g, .93 + .07 * Math.cos(TAU * (p - .2)), 1, -8 * duong(g), -2.6 * ham + 3 * sin(p - .6));
    const ph = sin(1.4 * p - .2); X('hong', 0, 1 + .045 * ph + .06 * duong(g), 1 + .075 * ph + .08 * duong(g)); S('xuchuoi', 4, 70, .012, .004, 1.4 * p - .4);
    X('mien', 3.5 * sin(p - .38) + 5 * h, 1, 1, 0, 5 * sin(p - .45)); X('mat', 0, 1 + .03 * duong(g), 1 - .03 * nang(p * .5));
    X('lung', 0, 1 + .02 * c2, 1 - .03 * c2); X('bung', 0, 1 - .025 * c, 1 + .05 * c);
    X('dau', 4.5 * a * cn(p - .12) - 7 * h + 5 * g, 1 + .03 * duong(g), 1 + .03 * duong(g), -14 * duong(g) + 5 * sin(p - .3), 7 * sin(p - .35));
    X('than', -5 * cn(p - .05) + 5 * b.r + 3 * h, 1, 1, -10 * c, 30 * a * cn(p - .22)); };

  // Quy Long Den: duoi quat (tre dan ra mep), vay lung gon song, vay nguc cheo, can den la mot dai lac theo, vien ngoc dong dua, ham dop, mang tho
  CU.longden = (b, X, S, D) => { const p = b.p, g = b.g, h = b.h, a = 1 + .15 * b.n(1), c = cn(p);
    X('duoiq', 12 * a * c + 8 * h, .93 + .07 * cn(p - .1), 1); X('duoim', 13 * a * cn(p - .18) - 5 * g, .88 + .12 * cn(p - .24), 1); S('ria', 12 * a, 100, .0065, .001, 1.3 * p - .3);
    X('nguc', 20 * a * cn(p * 1.35 - .15) + 12 * h, .9 + .1 * cn(p * 1.35 - .3), 1); X('vay2', 18 * a * cn(p * 1.35 - .4) - 10 * g, 1, .92 + .08 * cn(p * 1.35 - .52));
    D('can', s => doi(s, .4) * (7.5 * a * sin(p - .25 - .6 * s) + 2 * sin(1.4 * p - .3 - .8 * s) - 7 * g + 6 * h));
    X('ngoc', -15 * sin(p - .78) - 4 * sin(1.4 * p - .9) + 16 * h);
    X('ham', -1.5 - 5 * nang(p * .8) - 11 * duong(g) + 7 * b.can); X('moi', 1.8 * sin(p * .8 - .35) + 4 * duong(g));
    const th = sin(p * 1.3 - .2); X('tho', 0, 1 + .022 * th + .05 * duong(g), 1 + .03 * th + .06 * duong(g)); S('mang', 3, 10, .006, .01, 1.3 * p);
    X('than', 3.2 * sin(p - .2) + 5 * b.r + 3 * h, 1, 1, 7 * cn(p - .35), 16 * sin(p - .05)); };

  // nhip cham hon ban truoc ~38-45% (chu ky dai, nang)
  Object.assign(LOAI, {
    bangphuong: { nhip: .57, don: 8, nut: [.65, .9, 1], tan: [.6, .9, 1] }, rongbien: { nhip: .52, don: 8, nut: [.35, 1, .7], tan: [.4, .9, 1] },
    huyenquy: { nhip: .44, don: 9, nut: [1, .75, .2], tan: [.35, 1, .6] }, cocvang: { nhip: .6, don: 7, nut: [1, .45, .1], tan: [1, .8, .25] },
    hoanglong: { nhip: .5, don: 7, nut: [1, .25, .1], tan: [1, .75, .2] }, kimlong: { nhip: .66, don: 7, nut: [1, .25, .1], tan: [1, .75, .2] }, trephale: { nhip: .66, don: 8, nut: [.5, .85, 1], tan: [.7, .95, 1] }, longden: { nhip: .54, don: 7, nut: [.2, 1, .6], tan: [.3, 1, .6] },
  });
})();
