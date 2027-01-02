// Chi ban DEV: dam dong MO PHONG o ban chung (chu du an yeu cau 30/12). CHI LA HINH tren trinh duyet: khong gui may chu, khong vao so chip,
// bien lai, lich su, ti le hay hu; khong dung toi cuoc that. So cong them chi tinh tu (ban, so van, cua, so nhip da troi): khong co ket qua hay
// lich su trong do nen khong lo, khong goi y cua nao. Ban DEV khong gan nhan (chu du an bao 30/12);
// TRUOC KHI LEN LIVE phai bo dam dong nay hoac ghi ro nhan (docs/nhat-ky-quyet-dinh.md).
(() => {
  const NHIP = 350; // ms mot nhip nguoi vao
  // Do dong tuong doi cua tung cua (co dinh theo luat cua tro, khong theo van). Cua nao tren ban cung co nguoi (chu du an 02/01/2027), cua hiem thi it
  const ben = (b, ds) => Object.fromEntries(ds.map(([l, he]) => [`${b}_${l}`, he]));
  const PHU = [['tai', .2], ['xiu', .18], ['s0', .05], ['s1', .05], ['s2', .05], ['s3', .06], ['do', .09], ['den', .09]];
  const PHU_TOI = [['tai', .2], ['xiu', .18], ['chan', .12], ['le', .11], ['tdo', .04], ['tden', .04]]; // dong voi PHU cua hai ban
  const CUA = {
    longho: { d: 1, t: 1, h: .08, ...ben('d', PHU_TOI), ...ben('t', PHU_TOI) }, longhoni: { d: 1, t: 1, h: .08, ...ben('d', PHU), ...ben('t', PHU) },
    baccarat: { p: 1, b: 1, t: .12, pp: .05, bp: .05, ep: .08, pf: .02, tai: .35, xiu: .3 }, taixiu: { tai: 1, xiu: 1 },
    xocdia: { chan: 1, le: 1, do3: .25, trang3: .25, do4: .06, trang4: .06 },
    roulette: { red: 1, black: 1, even: .5, odd: .5, low: .5, high: .5, d1: .25, d2: .25, d3: .25, c1: .2, c2: .2, c3: .2, ...Object.fromEntries(Array.from({ length: 37 }, (_, i) => [`n${i}`, .025])) },
    sicbo: null, baucua: null, duathu: null, loto: { to: 1 }, // null: lay theo cac cua cua tro
  };
  // Sicbo: cua an cang nhieu cang it nguoi dat
  const sicbo = () => typeof SB === 'object' ? Object.fromEntries(Object.entries(SB).map(([k, v]) => [k, k === 'tai' || k === 'xiu' ? 1 : k === 'chan' || k === 'le' ? .4 : Math.min(.2, .7 / v.m)])) : { tai: 1, xiu: 1, chan: .4, le: .4 };
  const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  let sb = null;
  const dsCua = tro => CUA[tro] ?? (tro === 'sicbo' ? sb ??= sicbo() : Object.fromEntries(tro === 'baucua' ? Object.keys(typeof BC === 'object' ? BC : {}).map(k => [k, .7]) : tro === 'duathu' && typeof DT === 'object' ? DT.map(x => [x[0], Math.min(.8, 2.4 / (x[3] || 3))]) : []));
  // Moi van bat dau tu 0, tang dan theo so nhip da troi, cang ve cuoi cang don (toc do cuoi gap hon 6 lan luc dau). nhip nao cung co nguoi vao nhieu it khac nhau.
  // tongNhip: so nhip cua thoi gian dat (moc() dat theo goi ban; mac dinh 43 = 15 giay), day truoc khi khoa khoang nua giay
  let tongNhip = 43;
  const doLon = (khoa, n) => { if (!(n > 0)) return 0; const p = Math.min(1, (n - .5 + .9 * bam(`${khoa}|${n}`)) / tongNhip); return .25 * p + .75 * p ** 2.4; };
  const dinhCua = (tro, van, k) => { const he = dsCua(tro)[k]; return he ? 2e7 * 100 ** bam(`${tro}|${van}|${k}`) * he : 0; }; // 20 trieu .. 2 ty
  function so(tro, van, k, n) {
    const dinh = dinhCua(tro, van, k);
    return dinh ? Math.round(dinh * doLon(`${tro}|${van}|${k}`, n) / 100) * 100 : 0;
  }
  const nguoi = (tro, van, n) => Math.floor((900 + 2600 * bam(`${tro}|${van}|nguoi`)) * doLon(`${tro}|${van}|n`, n));

  // Dong ho: chi chay khi con nhan cuoc; khoa roi thi dung yen. Vao giua chung (khong thay pha dat) thi coi nhu da dong
  let khoa = '', tu = 0, n = 0;
  function nhip(tro, van, pha, nay = performance.now()) {
    const k = `${tro}|${van}`;
    if (k !== khoa) { khoa = k; tu = pha === 'dat' ? nay : 0; n = tu ? 0 : tongNhip; }
    if (pha === 'dat') { if (!tu) tu = nay - n * NHIP; n = Math.floor((nay - tu) / NHIP); }
    return n;
  }
  // Moc gio that cua pha dat theo goi may chu (con, lau: mili giay): vao giua van thi ra dung muc hien tai
  function moc(tro, van, con, lau, nay = performance.now()) {
    if (!(lau > 0)) return;
    tongNhip = Math.max(4, Math.floor((lau - 600) / NHIP));
    khoa = `${tro}|${van}`; tu = nay - Math.max(0, lau - con); n = Math.floor((nay - tu) / NHIP);
  }
  const tienDo = () => Math.min(1, n / tongNhip);
  // Do day dong chip cua mot cua (0..1): tang cung nhip voi tong, cua dong hon thi day hon. Khong phu thuoc ket qua
  function day(tro, van, k) {
    const cao = Math.max(...Object.keys(dsCua(tro)).map(c => dinhCua(tro, van, c)));
    return cao ? doLon(`${tro}|${van}|${k}`, n) * (.45 + .55 * Math.sqrt(dinhCua(tro, van, k) / cao)) : 0;
  }
  // Cong dam dong vao tong that cua tung cua (khong sua doi tuong goc)
  function cong(tro, van, pha, that) {
    const m = nhip(tro, van, pha), r = { ...that };
    for (const k in dsCua(tro)) r[k] = (r[k] || 0) + so(tro, van, k, m);
    return r;
  }
  // So nguoi o mot cua, chia tu dam dong theo do dong cua cua do (cung khong dung toi ket qua)
  // Moi van mot cua dong, mot cua thua khac nhau (bam theo ban, van, cua), khong dinh gi toi ket qua
  const nguoiCua = (tro, van, k) => { const d = dsCua(tro), nang = c => d[c] * (.3 + 1.4 * bam(`${tro}|${van}|${c}|ng`)), t = Object.keys(d).reduce((a, c) => a + nang(c), 0); const tat = nguoi(tro, van, n); return d[k] && tat ? Math.max(1, Math.round(tat * nang(k) / t)) : 0; };
  // May doan MOT cua moi van: cung van (khoa = phong|van) thi tra ve cua da chon, bam lai chi nhay lai; sang van moi moi doan lai.
  // nho: { khoa, k } da luu (vd. sessionStorage, de dong mo tro hay tai lai trang van do van ra dung cua do). Tra { k, nho } de ghi lai.
  const chonDoan = (khoa, cac, nho, ngau = Math.random) => {
    if (nho && nho.khoa === khoa && cac.includes(nho.k)) return { k: nho.k, nho };
    const k = cac[Math.floor(ngau() * cac.length)]; return { k, nho: { khoa, k } };
  };
  window.cuocAo = { so, nguoi, nguoiCua, nhip, moc, tienDo, day, cong, cua: dsCua, chonDoan };
})();
