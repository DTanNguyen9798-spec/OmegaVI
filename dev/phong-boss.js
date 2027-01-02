// Trang thai MOT phong Boss Lon o may chu: boss nao dang o san, duong di, mau chung, may ban, ai ha. Khong dung chip, khong dung cach boc so cua nguoi choi.
// PHUONG AN A (chu du an chot): moi vien trung boss he so m co xac suat ha co dinh p = ti le tra / (1000 m), y nhu cu, KHONG phu thuoc thanh mau.
// Thanh mau la cach HIEN tong nguy co da don len boss: L = tong p cua moi vien (nguoi) + nguy co cua may theo thoi gian; mau = (1 + L)^-3.
//   L luc chet luon phan bo mu trung binh 1, bat ke ai ban: nen mau tut deu, chet thuong roi vao luc mau thap, ma van khong luc nao vien dan manh hon luc khac.
//   Mau khong bao gio bang 0 khi boss con song (L huu han); chet luc mau con cao thi dien thanh don chi mang.
// Dung duoc ca o may chu (require) lan ban mau trong trinh duyet.
((goc, lam) => { if (typeof module === 'object') module.exports = lam(); else goc.PHONG_BOSS = lam(); })(globalThis, () => {
  // Muc dan rieng cua Boss Lon: moi sanh 5 muc, moi muc mot sung (chu du an chot 02/01/2027). Khong doi ti le hay he so
  const SANH = [{ id: 'thuong', ten: 'Sảnh Thường', muc: [50, 100, 300, 400, 500] }, { id: 'lon', ten: 'Sảnh Lớn', muc: [1000, 2000, 3000, 4000, 5000] }];
  // Sung cua mot muc: 0-4 sanh Thuong, 5-9 sanh Lon. Sung to hon thi sat thuong (bang xep, thanh mau hien) nhinh hon; KHONG dung toi co may ha
  const sungCua = muc => { for (let s = 0; s < SANH.length; s++) { const i = SANH[s].muc.indexOf(muc); if (i >= 0) return s * 5 + i; } return 0; };
  const hsSung = muc => 1 + .04 * (sungCua(muc) % 5);
  const mauTu = L => (1 + L) ** -3, CHI_MANG = .4, SIEU_MS = 15000, CHUYEN = 3500; // CHUYEN: ms boss moi vao truoc khi boss cu ra
  // Thoi gian song trung binh tren san neu chi co may ban (giay): boss nho 40, boss lon nhat 170
  const songTB = m => 40 + 130 * Math.min(1, Math.log(m / 200) / Math.log(15));
  const gianh = mau => 1 + 1.6 * (1 - mau) ** 2; // mau cang thap may ban cang day (toi 2,6 lan)
  // Duong di tu (hat, luc): may nao cung ra cung mot cho o cung thoi diem. x, y theo phan san, x ngoai 0..1 la ngoai man.
  // x: boi vao nhanh (toi da 1,8 giay), luot cham qua san (luc rap luc tha), roi phong ra: ngoai man rat ngan, trong man gan het thoi gian o san.
  // nua: nua be ngang boss theo phan be ngang san (may ve tu do theo co man) de luc dau va cuoi duong boss nam han ngoai man; y: B-spline bac 3 qua 9 diem tu hat
  const bam = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
  const MEP = .14;
  // Vao trong / ra ngoai: co boss theo doan duong (xa thi nho, gan thi to), may nao cung ra nhu nhau
  const xaGan = (hat, v) => 1 + .25 * Math.sin(3 * Math.PI * v + 6.283 * bam(hat * 9.7));
  // kieu 'giua': boss sieu cap hien giua man roi tan (a: do ro); 'len' duoi trai -> tren phai; 'xp' tren trai -> duoi phai; 'xt' tren phai -> duoi trai; 'doc': tren xuong hay duoi len.
  // Cac kieu nay tra x, y theo phan ca man (thang: 1); toc: nhip nhanh cham de hinh cu dong theo
  function duongRieng(kieu, hat, u, nua, nuaY) {
    const v = Math.max(0, Math.min(1, u));
    if (kieu === 'giua') return { x: .5 + .05 * Math.sin(v * 6 * Math.PI), y: .46 + .035 * Math.sin(v * 4 * Math.PI) - .42 * Math.max(0, 1 - v / .13) ** 2, vx: 0, vy: 0, z: (.35 + .65 * Math.min(1, v / .09)) * (1 + .07 * Math.sin(v * 10 * Math.PI)) + Math.max(0, v - .88) * 1.6, toc: 1.1, a: Math.max(0, Math.min(1, v / .08, (1 - v) / .12)), thang: 1 };
    const w = 4 * Math.PI, s = v + .75 * Math.sin(w * v) / w, ds = 1 + .75 * Math.cos(w * v), ra = nua + .03;
    let x, y, vx, vy;
    if (kieu === 'doc') { const len = bam(hat * 3.1) < .5, rY = nuaY + .03; x = .22 + .56 * bam(hat * 1.7); y = -rY + (1 + 2 * rY) * s; vx = 0; vy = (1 + 2 * rY) * ds; if (len) { y = 1 - y; vy = -vy; } }
    else { x = -ra + (1 + 2 * ra) * s; vx = (1 + 2 * ra) * ds; if (kieu === 'xt') { x = 1 - x; vx = -vx; } y = kieu === 'len' ? .86 - .68 * s : .18 + .64 * s; vy = (kieu === 'len' ? -.68 : .64) * ds; }
    return { x, y, vx, vy, z: xaGan(hat, v), toc: ds, a: 1, thang: 1 };
  }
  function duong(hat, u, dat, nua = .3, dai = 20000, tang, kieu, nuaY = .2) { // tang: 0 tren, 1 giua, 2 duoi (may chu chia de boss khong chong len nhau)
    if (kieu) return duongRieng(kieu, hat, u, nua, nuaY);
    const c = bam(hat) < .5 ? 1 : -1, N = 9, D = i => { const q = bam(hat * 5.3 + i * 11.9); return dat ? .58 + q * .2 : tang >= 0 ? .27 + tang * .21 + (q - .5) * .1 : .24 + q * .48; };
    const v = Math.max(0, Math.min(1, u)), e = Math.min(.25, 1800 / dai), ra = MEP + nua + .03, w = 6 * Math.PI, pha = bam(hat * 2.7) < .5 ? 1 : -1;
    let x = MEP + (1 - 2 * MEP) * (v + pha * .72 * Math.sin(w * v) / w), vx = (1 - 2 * MEP) * (1 + pha * .72 * Math.cos(w * v));
    const toc = 1 + pha * .72 * Math.cos(w * v);
    const q = v < e ? 1 - v / e : v > 1 - e ? 1 - (1 - v) / e : 0, h = v < e ? -1 : 1; x += h * ra * q ** 3; vx += 3 * ra * q * q / e;
    const s = Math.min(.99999, v) * (N - 3), i = Math.floor(s), t = s - i, B = [(1 - t) ** 3 / 6, (3 * t ** 3 - 6 * t * t + 4) / 6, (-3 * t ** 3 + 3 * t * t + 3 * t + 1) / 6, t ** 3 / 6], V = [-((1 - t) ** 2) / 2, (3 * t * t - 4 * t) / 2, (-3 * t * t + 2 * t + 1) / 2, t * t / 2];
    let y = 0, vy = 0; for (let k = 0; k < 4; k++) { y += D(i + k) * B[k]; vy += D(i + k) * V[k]; }
    return { x: c > 0 ? x : 1 - x, y, vx: c * vx, vy: vy * (N - 3), z: xaGan(hat, v), toc: q ? 1.8 : toc, a: 1 };
  }

  // loai: [{ id, m, dat }] ; rnd01: nguon ngau nhien cua may chu ; phat(ten, goi): gui cho moi nguoi trong phong
  function taoPhong({ loai, rnd01, phat = () => {}, san = 3, nay = Date.now, soMay = () => 300, cidMoi = null, mucMay = 100, khiChet = () => {} }) { // cidMoi: ma boss dung chung nhieu phong; mucMay: muc dan quy doi cho may
    const con = loai.map((f, i) => ({ f, cid: 0, L: 0, song: false, trong: false, hen: 0, luot: null, lan: 0, i })); let so = 0, truoc = nay(), henMau = 0, canh = null, hetCanh = 0;
    const st = new Map(); // ten -> [sat thuong (chip da ban), 1 neu la may] tu luc phong mo (bang xep)
    const ghi = (m, ten, n, may) => { const x = m.get(ten); if (x) x[0] += n; else m.set(ten, [n, may]); };
    const th = new Map(), ghiSt = (ten, n, may = 0) => ghi(st, ten, n, may); // th: thuong san boss (chip) theo ten
    let henSieu = 0; // boss sieu cap (f.sieu): lich rieng, mot con moi luc, 15 giay o giua man, khong tinh vao so con cua san
    const mau = b => mauTu(b.L), dangSan = b => b.song && b.trong;
    const goi = b => ({ cid: b.cid, id: b.f.id, mau: +mau(b).toFixed(4), lan: b.lan, ...b.luot });
    function vao(b, t) { // vao san: con song thi giu nguyen L (mau cu), chet roi thi con moi, mau day
      if (!b.song) { b.cid = cidMoi ? cidMoi() : ++so; b.L = 0; b.song = true; b.lan = 0; } b.lan++; b.trong = true;
      const o = [0, 0, 0]; for (const x of con) if (x !== b && !x.f.sieu && dangSan(x) && x.luot.t0 + x.luot.dai - t > CHUYEN) o[x.luot.tang]++; // chon tang dang vang nhat
      const hat = 1 + Math.floor(rnd01() * 1e6), tang = b.f.dat ? 2 : [0, 1, 2].map(i => (i + hat) % 3).reduce((a, i) => o[i] < o[a] ? i : a);
      b.luot = { tang, hat, t0: t, dai: b.f.sieu ? SIEU_MS : Math.max(7000, Math.min(Math.round((15 + 8 * rnd01()) * 1000), hetCanh - t)) }; phat('ra', goi(b)); // cuoi dot thi ca dan roi san gan nhau, dot sau vao ngay
    }
    function chet(b, ai, t, thang = 0) {
      const con_ = mau(b), g = { cid: b.cid, id: b.f.id, ai, thang, mau: +con_.toFixed(4), chiMang: con_ >= CHI_MANG, hat: b.luot.hat % 997, luc: t + 220 }; // luc: moi may no va vo man hinh dung cung thoi diem
      const tien = ai.may ? b.f.m * mucMay : thang; if (tien) ghi(th, ai.ten, tien, ai.may ? 1 : 0);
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
      // San luon du nguoi nhin: "ben" = con con o san hon CHUYEN ms. Con moi boi vao truoc khi con cu boi ra; toi da 4 con tren san; con moi cach con truoc 0,3 giay (duoi 2 con ben thi khong cho)
      const sieu = con.filter(b => b.f.sieu);
      if (sieu.length) {
        henSieu ||= t + 12000 + rnd01() * 18000;
        if (t >= henSieu && !sieu.some(dangSan)) { const ds = sieu.filter(b => t >= b.hen); if (ds.length) { vao(ds[Math.floor(rnd01() * ds.length)], t); henSieu = t + 50000 + rnd01() * 40000; } }
      }
      const tren = con.filter(b => !b.f.sieu && dangSan(b)), moi = Math.max(0, ...tren.map(b => b.luot.t0)), ben = tren.filter(b => b.luot.t0 + b.luot.dai - t > CHUYEN).length;
      if (ben < san && tren.length < san + 1 && (ben < 2 || t - moi > 300)) { // uu tien con dang mat mau quay lai de thay thanh mau duoc giu
        // Mot dot (60 toi 90 giay) chi co boss cung canh nen: xe tang khong ra giua day bien. Gan het dot thi goi dot canh moi vao trong luc dot cu boi ra
        const cg = b => b.f.nen ?? '', cho = con.filter(b => !b.f.sieu && !b.trong && t >= b.hen);
        if (canh === null || t > hetCanh - CHUYEN) { const K = [...new Set(cho.map(cg))].filter(k => k !== canh); if (K.length) { canh = K[Math.floor(rnd01() * K.length)]; hetCanh = t + 60000 + rnd01() * 30000; } else if (canh !== null) hetCanh = t + 60000 + rnd01() * 30000; }
        let ds = cho.filter(b => cg(b) === canh);
        // San thua (chua du 3 con ben): canh it boss thi goi lai som, khong doi het gio nghi (roi san it nhat 1,5 giay). Chi doi lich ra san, khong dung toi xac suat
        if (!ds.length && ben < san) ds = con.filter(b => !b.f.sieu && !b.trong && cg(b) === canh && t - (b.di ?? -1e9) >= 1500);
        const W = b => (b.song ? 3 : 1) * 30 / Math.sqrt(b.f.m); let r = rnd01() * ds.reduce((s, b) => s + W(b), 0); const b = ds.find(x => (r -= W(x)) <= 0) ?? ds[0]; if (b) vao(b, t);
      }
      if (t >= henMau) { henMau = t + 250; const ds = con.filter(dangSan).map(b => [b.cid, +mau(b).toFixed(4)]); if (ds.length) phat('mau', ds); }
    }
    // Boss con tren san khong
    const conBan = cid => con.find(b => b.cid === cid && dangSan(b) && nay() < b.luot.t0 + b.luot.dai) ?? null; // het duong thi coi nhu da roi san, du chua toi nhip
    // Sau khi may ban ca da boc so: bao ket qua cho phong. trung: vien nay ha boss (may chu da quyet)
    // Boss da roi san ma con song: khong cong vao thanh mau, nhung trung thi van chet, de mot con khong bi tra thuong hai lan
    function vien(cid, p, ten, muc, trung, thang) { const b = con.find(x => x.cid === cid && x.song); if (!b) return null; if (conBan(cid)) { b.L += p * hsSung(muc); ghiSt(ten, muc * hsSung(muc)); } return trung ? chet(b, { ten }, nay(), thang) : null; }
    // 5 dong: nguoi that luon co cho (toi da 5), con lai la may; xep theo sat thuong. [ten, chip, 1 neu la may]
    const bang = () => { const ds = [...st].map(([ten, [n, may]]) => [ten, Math.round(n), may]).sort((a, b) => b[1] - a[1]), that = ds.filter(x => !x[2]).slice(0, 5); return [...that, ...ds.filter(x => x[2]).slice(0, 5 - that.length)].sort((a, b) => b[1] - a[1]); };
    // Bang xep day du hai muc (sat thuong, thuong san boss): [ten, chip, 1 neu la may] giam dan
    const xepHang = () => { const f = m => [...m].map(([ten, [n, may]]) => [ten, Math.round(n), may]).sort((a, b) => b[1] - a[1]); return { st: f(st), th: f(th) }; };
    const conSong = cid => con.find(b => b.cid === cid && b.song) ?? null; // tren san hay da roi san
    return { nhip, conBan, conSong, vien, con, mau, bang, xepHang, stCua: ten => Math.round(st.get(ten)?.[0] ?? 0), xoaBang: () => { st.clear(); th.clear(); }, chup: () => ({ nay: nay(), may: soMay(), con: con.filter(dangSan).map(goi) }) };
  }
  return { SANH, sungCua, hsSung, SIEU_MS, taoPhong, duong, mauTu, songTB, gianh, CHI_MANG };
});
