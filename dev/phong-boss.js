// Trang thai MOT phong Boss Lon o may chu: boss nao dang o san, duong di, mau chung, may ban, ai ha. Khong dung chip, khong dung cach boc so cua nguoi choi.
// PHUONG AN A (chu du an chot): moi vien trung boss he so m co xac suat ha co dinh p = ti le tra / (1000 m), y nhu cu, KHONG phu thuoc thanh mau.
// Thanh mau la cach HIEN tong nguy co da don len boss: L = tong p cua moi vien (nguoi) + nguy co cua may theo thoi gian; mau = (1 + L)^-3.
//   L luc chet luon phan bo mu trung binh 1, bat ke ai ban: nen mau tut deu, chet thuong roi vao luc mau thap, ma van khong luc nao vien dan manh hon luc khac.
//   Mau khong bao gio bang 0 khi boss con song (L huu han); chet luc mau con cao thi dien thanh don chi mang.
// Dung duoc ca o may chu (require) lan ban mau trong trinh duyet.
((goc, lam) => { if (typeof module === 'object') module.exports = lam(); else goc.PHONG_BOSS = lam(); })(globalThis, () => {
  const mauTu = L => (1 + L) ** -3, CHI_MANG = .4;
  // Thoi gian song trung binh tren san neu chi co may ban (giay): boss nho 40, boss lon nhat 170
  const songTB = m => 40 + 130 * Math.min(1, Math.log(m / 200) / Math.log(15));
  const gianh = mau => 1 + 1.6 * (1 - mau) ** 2; // mau cang thap may ban cang day (toi 2,6 lan)
  // Duong di: 9 diem dieu khien tu hat, noi bang B-spline bac 3 (gia toc lien tuc): moi may tinh ra cung mot duong tu (hat, luc). x, y theo phan san, x ngoai 0..1 la ngoai man
  const bam = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  function duong(hat, u, dat) {
    const c = bam(hat) < .5 ? 1 : -1, N = 9, D = i => { const k = (i - 1) / (N - 3), r = bam(hat * 3.1 + i * 7.7), q = bam(hat * 5.3 + i * 11.9); return [c > 0 ? -.45 + 1.9 * k + (i > 1 && i < N - 2 ? (r - .5) * .2 : 0) : 1.45 - 1.9 * k + (i > 1 && i < N - 2 ? (r - .5) * .2 : 0), dat ? .58 + q * .2 : .24 + q * .48]; };
    const s = Math.max(0, Math.min(.99999, u)) * (N - 3), i = Math.floor(s), t = s - i, B = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], V = [-((1 - t) ** 2) / 2, (3 * t * t - 4 * t) / 2, (-3 * t * t + 2 * t + 1) / 2, t * t / 2];
    let x = 0, y = 0, vx = 0, vy = 0; for (let k = 0; k < 4; k++) { const [a, b] = D(i + k); x += a * B[k]; y += b * B[k]; vx += a * V[k]; vy += b * V[k]; } return { x, y, vx: vx * (N - 3), vy: vy * (N - 3) };
  }

  // loai: [{ id, m, dat }] ; rnd01: nguon ngau nhien cua may chu ; phat(ten, goi): gui cho moi nguoi trong phong
  function taoPhong({ loai, rnd01, phat = () => {}, san = 3, nay = Date.now, soMay = () => 300, cidMoi = null, mucMay = 100, khiChet = () => {} }) { // cidMoi: ma boss dung chung nhieu phong; mucMay: muc dan quy doi cho may
    const con = loai.map((f, i) => ({ f, cid: 0, L: 0, song: false, trong: false, hen: 0, luot: null, lan: 0, i })); let so = 0, truoc = nay(), henMau = 0, canh = null, hetCanh = 0;
    const st = new Map(); // ten -> [sat thuong (chip da ban), 1 neu la may] tu luc phong mo (bang xep)
    const ghiSt = (ten, n, may = 0) => { const x = st.get(ten); if (x) x[0] += n; else st.set(ten, [n, may]); };
    const mau = b => mauTu(b.L), dangSan = b => b.song && b.trong;
    const goi = b => ({ cid: b.cid, id: b.f.id, mau: +mau(b).toFixed(4), lan: b.lan, ...b.luot });
    function vao(b, t) { // vao san: con song thi giu nguyen L (mau cu), chet roi thi con moi, mau day
      if (!b.song) { b.cid = cidMoi ? cidMoi() : ++so; b.L = 0; b.song = true; b.lan = 0; } b.lan++; b.trong = true;
      b.luot = { hat: 1 + Math.floor(rnd01() * 1e6), t0: t, dai: Math.max(9000, Math.min(Math.round((17 + 9 * rnd01()) * 1000), hetCanh + 2000 - t)) }; phat('ra', goi(b)); // cuoi dot thi ca dan roi san gan nhau, khong de mot con le loi
    }
    function chet(b, ai, t, thang = 0) {
      const con_ = mau(b), g = { cid: b.cid, id: b.f.id, ai, thang, mau: +con_.toFixed(4), chiMang: con_ >= CHI_MANG, hat: b.luot.hat % 997, luc: t + 220 }; // luc: moi may no va vo man hinh dung cung thoi diem
      b.song = b.trong = false; b.di = t; b.hen = t + 9000 + rnd01() * 12000; khiChet(b.cid, b.f.id); phat('ha', g); return g;
    }
    // Goi 4 lan moi giay
    function nhip(t = nay()) {
      const dt = Math.min(2, (t - truoc) / 1000); truoc = t;
      for (const b of con) if (dangSan(b)) {
        if (t >= b.luot.t0 + b.luot.dai) { b.trong = false; b.di = t; b.hen = t + 5000 + rnd01() * 9000; phat('di', { cid: b.cid }); continue; } // roi san: giu L
        const r = gianh(mau(b)) / songTB(b.f.m) * dt; b.L += r;
        // Sat thuong cua may: dung phan nguy co vua don len boss, quy ra chip o muc dan mucMay (r = so vien * ti le tra / (1000 m))
        const ten = 'Máy ' + (1 + Math.floor(rnd01() * soMay())); ghiSt(ten, r * b.f.m / .955 * mucMay, 1);
        if (rnd01() < 1 - Math.exp(-r)) chet(b, { may: 1, ten }, t);
      }
      const tren = con.filter(dangSan), moi = Math.max(0, ...tren.map(b => b.luot.t0));
      const som = tren.filter(b => t - b.luot.t0 < b.luot.dai * .6).length; // con chua sap roi san
      if (tren.length < san + 1 && som < san && (!tren.length || t - moi > (som < 2 ? 900 : 2000))) { // uu tien con dang mat mau quay lai de thay thanh mau duoc giu
        // Mot dot (60 toi 90 giay) chi co boss cung canh nen: xe tang khong ra giua day bien. Het dot thi doi san trong roi moi doi canh
        const cg = b => b.f.nen ?? '', san_ = con.filter(b => !b.trong && t >= b.hen); if (canh === null || (!tren.length && (t > hetCanh || !san_.some(b => cg(b) === canh)))) { const K = [...new Set(san_.map(cg))], L_ = K.filter(k => k !== canh); if (K.length) { canh = (L_.length ? L_ : K)[Math.floor(rnd01() * (L_.length || K.length))]; hetCanh = t + 60000 + rnd01() * 30000; } }
        let ds = t > hetCanh - 7000 ? [] : san_.filter(b => cg(b) === canh);
        // San thua (duoi 2 con con lau moi roi): canh it boss thi goi lai som, khong doi het gio nghi (roi san it nhat 3 giay). Chi doi lich ra san, khong dung toi xac suat
        if (!ds.length && som < 2 && t <= hetCanh - 7000) ds = con.filter(b => !b.trong && cg(b) === canh && t - (b.di ?? -1e9) >= 3000);
        const W = b => (b.song ? 3 : 1) * 30 / Math.sqrt(b.f.m); let r = rnd01() * ds.reduce((s, b) => s + W(b), 0); const b = ds.find(x => (r -= W(x)) <= 0) ?? ds[0]; if (b) vao(b, t);
      }
      if (t >= henMau) { henMau = t + 250; const ds = con.filter(dangSan).map(b => [b.cid, +mau(b).toFixed(4)]); if (ds.length) phat('mau', ds); }
    }
    // Boss con tren san khong
    const conBan = cid => con.find(b => b.cid === cid && dangSan(b) && nay() < b.luot.t0 + b.luot.dai) ?? null; // het duong thi coi nhu da roi san, du chua toi nhip
    // Sau khi may ban ca da boc so: bao ket qua cho phong. trung: vien nay ha boss (may chu da quyet)
    // Boss da roi san ma con song: khong cong vao thanh mau, nhung trung thi van chet, de mot con khong bi tra thuong hai lan
    function vien(cid, p, ten, muc, trung, thang) { const b = con.find(x => x.cid === cid && x.song); if (!b) return null; if (conBan(cid)) { b.L += p; ghiSt(ten, muc); } return trung ? chet(b, { ten }, nay(), thang) : null; }
    // 5 dong: nguoi that luon co cho (toi da 5), con lai la may; xep theo sat thuong. [ten, chip, 1 neu la may]
    const bang = () => { const ds = [...st].map(([ten, [n, may]]) => [ten, Math.round(n), may]).sort((a, b) => b[1] - a[1]), that = ds.filter(x => !x[2]).slice(0, 5); return [...that, ...ds.filter(x => x[2]).slice(0, 5 - that.length)].sort((a, b) => b[1] - a[1]); };
    const conSong = cid => con.find(b => b.cid === cid && b.song) ?? null; // tren san hay da roi san
    return { nhip, conBan, conSong, vien, con, mau, bang, stCua: ten => Math.round(st.get(ten)?.[0] ?? 0), xoaBang: () => st.clear(), chup: () => ({ nay: nay(), may: soMay(), con: con.filter(dangSan).map(goi) }) };
  }
  return { taoPhong, duong, mauTu, songTB, gianh, CHI_MANG };
});
