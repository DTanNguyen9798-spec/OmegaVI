// Chi ban DEV (dev.js goi): khung phong choi chung theo luot cho tro bai. Nguoi that ngoi cung ban, may (biet danh) lap ghe trong va nhuong ghe
// khi co nguoi vao (biet danh lay tu dev/biet-danh.js). Phong dang co nguoi xem con co vai ban toan may tu choi, chi nam trong bo nho. May chu chia bai, giu bai va chip; moi nguoi chi nhan bai cua minh. Luat tung tro nam o bo noi (dev/phong-tienlen.js).
//
// Bo noi: { tro, soGhe, coc(muc) chip giu moi nguoi moi van, tra(g, ghe, muc, tile) chip tra lai khi xong, chia(muc, gheTruoc|null, rnd, [ghe co nguoi that]) -> g,
//   luot(g) -> ghe, xong(g), thang(g) -> ghe di truoc van sau, di(g, ghe, lenh) -> cau thong bao | null neu sai, tuDong(g, ghe) -> lenh, xem(g, ghe|null),
//   dat(g, ghe, muc) chip cuoc that neu it hon chip giu truoc (phan du tra lai), theoLa, tuGop, mat: xem dev/phong-chung.js (tien cua van tu hai nguoi that),
//   kmMotNguoi: van co tu hai nguoi that thi khong tinh vao dieu kien cuoc cua khuyen mai (khongTinhKm) va nhiem vu,
//   toiThieu(muc): co thi moi nguoi mang vao min(coc(muc), so chip dang co), it nhat toiThieu; chia() nhan them [chip moi ghe mang vao],
//   tap(g): van tap, hoan du chip, khong tinh vao khuyen mai, nhiem vu (Texas mot nguoi)
//   nhuong: cach do nhuong nhau cua tro nay (dev/cansoi-phong.js, dangKy), bo trong thi van cua tro khong duoc soi }
//
// Chong bat tay: nguoi co dau hieu la mot nguoi hay mot nhom thi xep khac ban (dev/phong-chan.js), ap cho moi bo noi. Nguoi choi khong chon duoc ban: ban vao
// duoc rut ngau nhien, roi ban roi vao lai trong NHO thi ve dung ban cu.
//
// Pha cua phong: 'cho' (doi nguoi bam San sang), 'choi', 'ket' (xem ket qua). Van dang choi giu danh sach nguoi RIENG (van.ai): roi ban hay nguoi moi vao
// khong doi ai dang ngoi trong van. Chip: tru khoi vi luc chia (pb_coc), tra luc xong van; so_du.live giu phan dang treo de so doi chieu van khop.
// May chu tat giua van: mo lai thi hoan coc. Ban nay chi nam trong bo nho, tru bang pb_coc.
//
// Cong bang va bien lai (dev/bienlai.js doc): moi van mot hat rieng, bam cua no (camKet) dua cho moi nguoi ngoi ban TRUOC khi chia; moi nguoi gop mot hat cua may minh
// (duong 'hat'), noi theo thu tu ghe. Van dang choi: hat va day so chi nam trong bo nho, khong nam trong co so du lieu hay cau tra loi nao, vi biet hat la biet bai ca ban.
// Hat chi ghi ra cung giao dich tra chip, luc ban da lat bai; van bi ngat thi khong mo hat. Bien lai chi co so ghe, khong co ten hay ma so nguoi khac.
const crypto = require('node:crypto');
const { bam, soDan } = require('../congbang.js'), { PHIEN } = require('../tinhlai.js'), { tinhTien, soNguoi } = require('./phong-chung.js'), CHAN = require('./phong-chan.js'), BD = require('./biet-danh.js'), { dangKy } = require('./cansoi-phong.js');

const N = { tick: 200, gom: 3000, cho: 20000, luot: 25000, mayIt: 800, mayNhieu: 2400, mat: 10000, ket: 5000, ngoi: 90000,
  // Ban toan may: ao ban moi tro dang co nguoi xem (aoSong ke tu lan hoi cuoi), tat ca khong qua aoTran; moi nhip nhieu nhat aoNuoc nuoc va mot ban moi
  // (tran CPU). Khong ai xem thi dung yen, qua aoGiu thi bo. doi: xac suat mot ghe tu dong (tru nguoi vua nhat) dung day sau van
  ao: 4, aoTran: 16, aoSong: 30000, aoGiu: 10 * 6e4, aoNuoc: 2, doi: .08 };
const TOI_DA_PHONG = 200, GIU = 30 * 864e5; // bien lai giu 30 ngay nhu choi_van
// Nguoi co dau hieu thi moi tai khoan mot ban: tran so ban dang co nguoi cung thiet bi, cung mang (mang rong hon vi 4G, wifi quan nhieu nguoi that chung dia chi)
const PHONG_MAY = 4, PHONG_MANG = 20;
const NHO = 10 * 6e4; // roi ban roi vao lai cung tro, cung muc: ve ban cu, khong roi di roi lai de chon ban cung choi

function taoPhong({ store, Err, player, publicCfg, chot, putW, mucDs, tileCua = () => undefined, chan = () => {}, nha = () => {}, traVe = () => {}, baoTri = () => {}, skTien = () => {}, countPlays = () => {}, noi: ds, lim = null, khongTinhKm = (pid, lam) => lam(), huCua = () => null, rutHu = () => 0, onHu = () => {}, thoi = {}, rnd = null, nay = Date.now }) {
  // Test truyen thoi (dong ho gia, hat co dinh) thi khong co ban toan may, tru khi tu dat ao
  const T = { ...N, ...thoi, ao: thoi.ao ?? (Object.keys(thoi).length ? 0 : N.ao) }, { db, q, tx } = store, loi = (st, m, them) => { throw new Err(st, m, them); };
  const NOI = Object.fromEntries(ds.map(x => [x.tro, x]));
  db.exec('CREATE TABLE IF NOT EXISTS pb_coc(van TEXT NOT NULL, pid INTEGER NOT NULL, tro TEXT NOT NULL, muc INTEGER NOT NULL, coc INTEGER NOT NULL, luc INTEGER NOT NULL, PRIMARY KEY(van, pid)) WITHOUT ROWID');
  // pb_van: phan chung cua van (khong ten, khong ma so nguoi). pb_van_ng: phan rieng cua tung nguoi. Bang rieng, khong ghi vao choi_van: noi do con nuoi thong ke, dieu kien cuoc
  db.exec(`CREATE TABLE IF NOT EXISTS pb_van(van TEXT PRIMARY KEY, tro TEXT NOT NULL, muc INTEGER NOT NULL, luc INTEGER NOT NULL, camKet TEXT NOT NULL, luat TEXT NOT NULL, hat TEXT, hatKhach TEXT, rut TEXT, kq TEXT, nguoi INTEGER) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS pb_van_luc ON pb_van(luc);
    CREATE TABLE IF NOT EXISTS pb_van_ng(pid INTEGER NOT NULL, van TEXT NOT NULL, luc INTEGER NOT NULL, ghe INTEGER NOT NULL, dat INTEGER NOT NULL, tra INTEGER, hoan INTEGER NOT NULL DEFAULT 0, tile REAL, hat TEXT, PRIMARY KEY(pid, van)) WITHOUT ROWID;
    CREATE INDEX IF NOT EXISTS pb_van_ng_luc ON pb_van_ng(pid, luc); CREATE INDEX IF NOT EXISTS pb_van_ng_cu ON pb_van_ng(luc);
    -- xoa tai khoan (tu xoa thanh da_xoa_, hay xoa han): bo phan rieng, ke ca hat; pb_van khong co ma so nguoi nen de het han 30 ngay
    CREATE TRIGGER IF NOT EXISTS pb_van_andanh AFTER UPDATE OF name ON players WHEN NEW.locked = 1 AND NEW.name LIKE 'da\\_xoa\\_%' ESCAPE '\\' BEGIN DELETE FROM pb_van_ng WHERE pid = NEW.id; END;
    CREATE TRIGGER IF NOT EXISTS pb_van_xoatk AFTER DELETE ON players BEGIN DELETE FROM pb_van_ng WHERE pid = OLD.id; END;`);
  // nguoi: so ghe nguoi that luc chia (khong phai ma so). minhbach.js va cansoi-phong.js can no: dong pb_van_ng cua tai khoan da xoa khong con de dem
  if (!q("SELECT 1 FROM pragma_table_info('pb_van') WHERE name = 'nguoi'").get()) db.exec('ALTER TABLE pb_van ADD COLUMN nguoi INTEGER');
  // hu: phan no hu (nam trong tra), huThu: so thu may trong day so cua van la luot rut hu cua nguoi do, huMuc: muc hu luc chia
  if (!q("SELECT 1 FROM pragma_table_info('pb_van_ng') WHERE name = 'hu'").get()) db.exec('ALTER TABLE pb_van_ng ADD COLUMN hu INTEGER NOT NULL DEFAULT 0; ALTER TABLE pb_van_ng ADD COLUMN huThu INTEGER; ALTER TABLE pb_van_ng ADD COLUMN huMuc TEXT');
  CHAN.taoBang(db);
  for (const x of ds) if (x.nhuong) dangKy(x.tro, x.nhuong);
  // rnd: chi test truyen, de hat (va bai) co dinh
  const moiSau = () => { const hat = rnd ? Array.from({ length: 64 }, () => rnd(16).toString(16)).join('') : crypto.randomBytes(32).toString('hex'); return { van: `phong:${crypto.randomUUID()}`, hat, camKet: bam(hat) }; };
  let donLuc = 0;
  function don(t) {
    if (t - donLuc < 36e5) return; donLuc = t; q('DELETE FROM pb_van WHERE luc < ?').run(t - GIU); q('DELETE FROM pb_van_ng WHERE luc < ?').run(t - GIU); q('DELETE FROM pb_cap WHERE luc < ?').run(t - CHAN.CAP_GIU);
    for (const [k, x] of daNgoi) if (t - x.luc > NHO) daNgoi.delete(k);
  }

  const phongDs = new Map(), cuaToi = new Map(); // cuaToi: `${pid}|${tro}` -> phong
  const khoaNg = (pid, tro) => `${pid}|${tro}`;
  const daNgoi = new Map(); // `${pid}|${tro}|${muc}` -> { id, luc }: ban vua ngoi
  // Ban toan may: rieng khoi phongDs nen khong chiem cho trong TOI_DA_PHONG, khong ghi gi vao co so du lieu. xemTro: tro -> luc co nguoi hoi gan nhat
  const aoDs = new Map(), xemTro = new Map();
  const boNguon = BD.dangKy(() => [...phongDs.values(), ...aoDs.values()].flatMap(P => P.may));
  const tinRieng = new Map(); // ly do bi moi khoi ban, cho lan hoi ke tiep
  const nguoiRow = pid => q('SELECT * FROM players WHERE id = ?').get(pid);
  const live = (pid, so) => q('UPDATE so_du SET live = live + ? WHERE pid = ?').run(so, pid);

  // ---- Chip ----
  function giu(p, x, van, tro, muc, ghe, tile, hat, hu, coc) { // goi trong giao dich
    const cu = JSON.parse(p.w), w = structuredClone(cu);
    w.chip -= coc;
    q('INSERT INTO pb_coc VALUES(?, ?, ?, ?, ?, ?)').run(van, p.id, tro, muc, coc, x);
    q('INSERT INTO pb_van_ng(pid, van, luc, ghe, dat, tile, hat, huMuc) VALUES(?, ?, ?, ?, ?, ?, ?, ?)').run(p.id, van, x, ghe, coc, tile ?? null, hat ?? null, hu ? JSON.stringify(hu) : null);
    live(p.id, coc); store.lyDo?.(p.id, 'chip', -coc, `van:${tro}`, van); chot(p, cu, w); putW(p, w);
  }
  // Hoan coc cua mot van (null: moi van dang treo, luc mo may). Tai khoan da xoa thi chi don dong coc
  const hoan = van => tx(() => {
    const l = van === null ? q('SELECT * FROM pb_coc').all() : q('SELECT * FROM pb_coc WHERE van = ?').all(van);
    for (const c of l) {
      const p = nguoiRow(c.pid);
      if (p) {
        const cu = JSON.parse(p.w), w = structuredClone(cu);
        w.chip = Math.min(Number.MAX_SAFE_INTEGER, w.chip + c.coc);
        live(c.pid, -c.coc); store.lyDo?.(c.pid, 'chip', c.coc, `van:${c.tro}`, c.van); chot(p, cu, w); putW(p, w); nha(c.pid, c.coc, c.luc);
      }
      q('UPDATE pb_van_ng SET tra = dat, hoan = 1 WHERE pid = ? AND van = ?').run(c.pid, c.van);
      q('DELETE FROM pb_coc WHERE van = ? AND pid = ?').run(c.van, c.pid);
    }
    return l.length;
  });
  const n0 = hoan(null); if (n0) console.log(`Phòng chơi chung: đã hoàn cọc ${n0} chỗ của ván bị ngắt.`);

  function chotVan(P) {
    const v = P.van, noi = NOI[P.tro];
    // Van toan may: chi tinh so de hien, khong chip, so, bien lai, thong ke hay hu
    if (v.ao) return void (v.ket = v.ai.map((_, i) => { const { dat, tra } = tinhTien(noi, v.g, i, P.muc, undefined, v.nguoi); return { ghe: i, lai: tra - dat, dat }; }));
    const cfg = publicCfg(), ket = [];
    const boKm = noi.tap?.(v.g) || noi.kmMotNguoi && soNguoi(v.nguoi) > 1, tin = [];
    tx(() => { v.ai.forEach((a, i) => {
      const coc = a.coc ?? noi.coc(P.muc), { dat, tra, so: ghiSo, hoan } = tinhTien(noi, v.g, i, P.muc, a.tile, v.nguoi);
      // Hu rut sau ket qua, tu day so da cam ket; van hoan chip khong co cuoc nen khong rut
      const huThu = a.hu && ghiSo[0] > 0 ? v.rut.length + 1 : null, hu = huThu ? rutHu(P.tro, a.hu, ghiSo[0], tra, v.r) : 0;
      ket.push({ ghe: i, lai: tra - dat, dat, ...(hu && { hu }), ...(hoan && { hoan }) }); // dat: chip cuoc that cua ghe, trang dung de xep co thang
      if (!a.pid) return;
      const p = nguoiRow(a.pid);
      if (p && q('SELECT 1 FROM pb_coc WHERE van = ? AND pid = ?').get(v.id, a.pid)) {
        const cu = JSON.parse(p.w), w = structuredClone(cu), truoc = w.played, them = Math.min(coc - dat + tra + hu, Number.MAX_SAFE_INTEGER - w.chip);
        w.chip += them;
        if (!hoan) { w.played++; w.log = [[P.tro, tra + hu - dat], ...(w.log || [])].slice(0, 20); }
        const so = w.so?.[P.tro] || [0, 0, 0]; if (!hoan) w.so = { ...w.so, [P.tro]: [so[0] + ghiSo[0], so[1] + ghiSo[1] + hu, so[2] + 1] };
        w.prog ||= {}; if (!boKm) skTien(w.prog, cfg.promos, P.tro); countPlays(truoc, w);
        live(a.pid, -coc); if (them) store.lyDo?.(a.pid, 'chip', them, `van:${P.tro}`, v.id);
        // Gioi han tu dat: phan giu truoc ma khong cuoc thi go khoi tong cuoc trong ngay; no hu khong tinh la thang
        const du = hoan ? coc : coc - dat; if (du) nha(a.pid, du, v.luc);
        if (!hoan && tra) traVe(a.pid, tra, v.luc);
        const ghi = () => { chot(p, cu, w); putW(p, w); }; boKm ? khongTinhKm(a.pid, ghi) : ghi();
        q('UPDATE pb_van_ng SET dat = ?, tra = ?, hu = ?, huThu = ? WHERE pid = ? AND van = ?').run(dat, tra + hu, hu, huThu, a.pid, v.id);
        if (hu) tin.push([a.ten, P.tro, hu]);
      }
      q('DELETE FROM pb_coc WHERE van = ? AND pid = ?').run(v.id, a.pid);
    });
      const { hand: _, ...kq } = noi.xem(v.g, null); // dung nhung gi ca ban vua thay luc lat bai, kem cac nuoc da di
      q('UPDATE pb_van SET hat = ?, hatKhach = ?, rut = ?, kq = ? WHERE van = ?').run(v.hat, v.hatKhach, JSON.stringify(v.rut), JSON.stringify({ ...kq, truoc: v.truoc, nuoc: v.nuoc, nguoi: v.nguoi }), v.id);
    });
    v.ket = ket; tin.forEach(x => onHu(...x));
  }

  // Chip it nhat phai co de ngoi ban
  const itNhat = (noi, muc) => (noi.toiThieu ?? noi.coc)(muc);

  // ---- Ghe ----
  const coNguoi = P => P.ghe.some(Boolean);
  const vang = (s, t) => t - s.thay > T.mat;
  function dungDay(P, i, tin) {
    const s = P.ghe[i]; if (!s) return;
    P.ghe[i] = null; cuaToi.delete(khoaNg(s.pid, P.tro)); daNgoi.set(`${s.pid}|${P.tro}|${P.muc}`, { id: P.id, luc: nay() });
    if (tin) tinRieng.set(khoaNg(s.pid, P.tro), tin);
    if (P.pha === 'choi') { const a = P.van.ai.find(x => x.pid === s.pid); if (a) a.tu = true; }
  }
  // Ten hien o ghe i: nguoi trong van (khi dang choi, dang xem ket qua), khong thi nguoi ngoi, con lai la may
  function gheHien(P, i, t) {
    const s = P.ghe[i], a = P.van?.ai[i];
    if (P.pha !== 'cho' && a) return { ten: a.ten, may: !a.pid, roi: !!a.pid && tuDanh(P, i, t), vao: s && s.pid !== a.pid ? s.ten : undefined };
    if (s) return { ten: s.ten, may: false, san: s.san };
    return { ten: tenMay(P, i), may: true };
  }
  // Biet danh ghe tu dong: giu nguyen khi con ngoi, nguoi that vao ghe do thi di, ghe trong lai thi nguoi khac vao. Khong trung ai trong ban
  const tenBan = P => [...P.ghe.map(s => s?.ten), ...P.may, ...(P.van?.ai.map(a => a.ten) ?? [])].filter(Boolean);
  const tenMay = (P, i) => P.may[i] ||= BD.lay(tenBan(P));
  const nhuongTen = (P, i, ten) => { P.may = P.may.map((t, k) => k === i || t?.toLowerCase() === ten.toLowerCase() ? null : t); };
  const doiNguoi = P => { P.may = P.may.map(t => t && t !== P.thang && t !== P.vuaNhat && Math.random() < T.doi ? null : t); };
  const banMoi = (tro, muc, t) => ({ id: crypto.randomUUID(), tro, muc, ghe: Array(NOI[tro].soGhe).fill(null), may: Array(NOI[tro].soGhe).fill(null), pha: 'cho', hen: 0, van: null, thang: null, nghi: t, thongBao: '', sau: moiSau() });

  // ---- Ghep ban ----
  // Ban P co ai nguoi nay khong duoc ngoi chung: nguoi dang ngoi, va nguoi dang cam bai trong van (ke ca da roi ghe, con quay lai duoc)
  function kieng(P, ng) {
    const t = nay(), co = P.ghe.filter(Boolean).concat(P.pha === 'choi' ? P.van.ai.filter(a => a.pid) : []);
    return co.some(x => CHAN.khongChung(store, x, ng, t));
  }
  // Ban cho nguoi ng = { pid, dau }: ban vua ngoi neu con vao duoc, khong thi rut ngau nhien trong cac ban dang co nguoi, het thi mo ban moi. null: day ban
  function chonBan(tro, muc, ng) {
    const t = nay(), hop = [...phongDs.values()].filter(x => x.tro === tro && x.muc === muc && x.ghe.some(s => !s) && !kieng(x, ng));
    const truoc = daNgoi.get(`${ng.pid}|${tro}|${muc}`), cu = truoc && t - truoc.luc <= NHO && hop.find(x => x.id === truoc.id);
    if (cu) return cu;
    const coNg = hop.filter(coNguoi), l = coNg.length ? coNg : hop;
    if (l.length) return l[crypto.randomInt(l.length)];
    if (phongDs.size >= TOI_DA_PHONG) return null;
    // Chi chan MO them ban: vao ban dang co thi khong dem. Chi dem tai khoan khac, mot nguoi choi nhieu tro khong bi tinh
    const soBan = k => ng.dau?.[k] ? [...phongDs.values()].filter(x => x.ghe.some(s => s && s.pid !== ng.pid && s.dau?.[k] === ng.dau[k])).length : 0;
    if (soBan('may') >= PHONG_MAY || soBan('mang') >= PHONG_MANG) return null;
    // Co ban toan may dung tro, dung muc thi vao do (rut ngau nhien): van dang choi thi ngoi cho het van, may nhuong ghe
    const ao = [...aoDs.values()].filter(x => x.tro === tro && x.muc === muc);
    const P = ao.length ? ao[crypto.randomInt(ao.length)] : banMoi(tro, muc, t);
    aoDs.delete(P.id);
    phongDs.set(P.id, P);
    return P;
  }
  // Cho ngoi s = { pid, ten, san, thay, vaoLuc, dau } vao ban P
  function ngoi(P, s) {
    // Ghe trong truoc; giua van thi uu tien ghe ma trong van do may ngoi
    const trong = P.ghe.map((x, i) => x ? -1 : i).filter(i => i >= 0), i = trong.find(k => !P.van?.ai[k]?.pid) ?? trong[0];
    P.ghe[i] = s; nhuongTen(P, i, s.ten); tinRieng.delete(khoaNg(s.pid, P.tro)); P.hen = P.pha === 'cho' ? 0 : P.hen; cuaToi.set(khoaNg(s.pid, P.tro), P);
    daNgoi.set(`${s.pid}|${P.tro}|${P.muc}`, { id: P.id, luc: nay() });
    batLai(P, s.pid);
  }
  // Ban tap sap thanh van chip that: nguoi dang ngoi da bam San sang cho van tap, phai bam lai (vao thang, bi chuyen ban toi hay quay lai van cua minh)
  function batLai(P, moi) {
    if (NOI[P.tro].tap && P.ghe.filter(Boolean).length === 2) P.ghe.forEach(x => { if (x && x.pid !== moi) { x.san = false; x.vaoLuc = nay(); } });
  }
  // Truoc khi chia: dau hieu co the moi co sau khi da ngoi (dang nhap them tai khoan tren cung may, cap vua bi do). Nguoi vao sau lang le sang ban khac, chua mat chip nao
  function tachBan(P, t) {
    const giuLai = [];
    for (const s of P.ghe.filter(Boolean).sort((a, b) => a.vaoLuc - b.vaoLuc)) {
      if (!giuLai.some(x => CHAN.khongChung(store, x, s, t))) { giuLai.push(s); continue; }
      const i = P.ghe.indexOf(s), Q = chonBan(P.tro, P.muc, s); // P con nguoi kieng voi s nen khong duoc chon lai
      if (!Q) { dungDay(P, i, 'Đang đầy bàn, thử lại sau.'); continue; }
      P.ghe[i] = null; ngoi(Q, { ...s, vaoLuc: t, hat: null });
    }
  }

  function chiaVan(P, t) {
    const noi = NOI[P.tro], cfg = publicCfg(), tatCa = () => P.ghe.forEach(s => { if (s) s.san = false; });
    P.hen = 0;
    try { baoTri(); } catch (e) { P.thongBao = e.message; return tatCa(); }
    if (cfg.off.includes(P.tro)) { P.thongBao = 'Trò này đang tạm đóng.'; return tatCa(); }
    P.ghe.forEach((s, i) => { if (s && (!s.san || vang(s, t))) dungDay(P, i, 'Bạn đã đứng dậy vì chưa sẵn sàng khi chia bài.'); });
    tachBan(P, t);
    const { van: id, hat, camKet } = P.sau, ai = []; let hatKhach = '';
    tx(() => {
      for (let i = 0; i < noi.soGhe; i++) {
        const s = P.ghe[i]; if (!s) continue;
        const p = nguoiRow(s.pid);
        const co = p && JSON.parse(p.w).chip, coc = noi.toiThieu ? Math.min(noi.coc(P.muc), co) : noi.coc(P.muc);
        let ly = !p || p.locked ? 'Tài khoản đang bị khóa.' : co < itNhat(noi, P.muc) ? 'Không đủ chip cho mức bàn này.' : '';
        if (!ly) {
          db.exec('SAVEPOINT pb');
          try { const tile = tileCua(cfg, s.pid, P.tro), hu = huCua(cfg, P.tro, tile); chan(s.pid, coc, coc); giu(p, t, id, P.tro, P.muc, i, tile, s.hat, hu, coc); db.exec('RELEASE pb'); ai[i] = { pid: s.pid, ten: s.ten, tile, hu, hat: s.hat, coc, dau: s.dau }; }
          catch (e) { db.exec('ROLLBACK TO pb; RELEASE pb'); if (!(e instanceof Err)) throw e; ly = e.message; }
        }
        if (ly) dungDay(P, i, ly);
      }
      // No hu khi co tu hai nguoi that: nguoi ve nhat an theo muc cua minh con ai cung rut hu, nen hu phai hop voi muc cua MOI nguoi. Mot nguoi muc rieng cao
      // (99%) ma nguoi khac van rut hu thi nhom nhuong nguoi do ve nhat thu tren 100%
      if (ai.some(a => a && !a.hu)) for (const a of ai) if (a?.hu) { a.hu = null; q('UPDATE pb_van_ng SET huMuc = NULL WHERE pid = ? AND van = ?').run(a.pid, id); }
      hatKhach = ai.filter(a => a?.hat).map(a => a.hat).join('.');
      if (ai.some(Boolean)) q('INSERT INTO pb_van(van, tro, muc, luc, camKet, luat, nguoi) VALUES(?, ?, ?, ?, ?, ?, ?)').run(id, P.tro, P.muc, t, camKet, PHIEN, ai.filter(Boolean).length);
    });
    P.sau = moiSau(); P.ghe.forEach(s => { if (s) s.hat = null; }); // moi hat mot van
    if (!coNguoi(P)) return;
    for (let i = 0; i < noi.soGhe; i++) if (!ai[i]) ai[i] = { pid: null, ten: tenMay(P, i) };
    const truoc = ai.findIndex(a => (a.pid ?? a.ten) === P.thang);
    P.thongBao = '';
    const so = soDan(hat, hatKhach), rut = [], r = n => { const v = so(rut.length, n); rut.push([n, v]); return v; };
    let g; try { g = noi.chia(P.muc, truoc < 0 ? null : truoc, r, ai.map(a => !!a.pid), ai.map(a => a.coc)); } catch (e) { hoan(id); throw e; } // da tru chip ma chua co van: tra lai ngay
    P.van = { id, luc: t, ai, nguoi: ai.map(a => !!a.pid), g, hat, hatKhach, rut, r, truoc: truoc < 0 ? null : truoc, nuoc: [], buoc: 0, nk: [], han: 0, may: 0 };
    P.pha = 'choi'; tatCa();
    henLuot(P, t);
  }
  // Sau moi nuoc (va luc chia): dat gio cho luot ke. Van xong thi de nhip ke tra chip: nhip() tu mo giao dich, con lenh cua trinh duyet da o trong mot giao dich
  function henLuot(P, t) {
    const v = P.van;
    // Moi nguoi mot nhip nghi (theo ten), thinh thoang nghi lau han
    const ten = NOI[P.tro].xong(v.g) ? '' : v.ai[NOI[P.tro].luot(v.g)].ten, nhanh = .5 + [...ten].reduce((s, c) => (s * 31 + c.codePointAt(0)) % 101, 7) / 100;
    v.han = t + T.luot; v.may = t + T.mayIt + Math.floor((T.mayNhieu - T.mayIt) * (Math.random() < .1 ? 1.5 + Math.random() * 1.5 : Math.random() * nhanh));
  }
  function ketVan(P, t) {
    const v = P.van, noi = NOI[P.tro];
    chotVan(P); P.pha = 'ket'; P.hen = t + T.ket;
    // Van toan may khong de lai nguoi di truoc: nguoi vua vao choi van dau nhu o ban moi mo
    const w = noi.thang(v.g); P.thang = v.ao ? null : v.ai[w].pid ?? v.ai[w].ten; P.vuaNhat = v.ai[w].ten; P.nghi = t;
  }
  // Chi giu dung truong cua lenh: phan la trong lenh se toi man hinh va bien lai cua nguoi khac
  const gon = l => l?.viec !== undefined ? { viec: l.viec, ...(l.viec === 'danh' && { la: l.la }), ...(l.viec === 'to' && Number.isSafeInteger(l.so) && { so: l.so }) } : l?.la !== undefined ? { la: l.la } : { bao: l?.bao };
  function di(P, ghe, lenh, t) {
    lenh = gon(lenh);
    const v = P.van, say = NOI[P.tro].di(v.g, ghe, lenh);
    if (say === null) return false;
    v.buoc++; v.say = `${v.ai[ghe].ten} ${say}`; v.nk.push({ n: v.buoc, ghe, lenh, say }); v.nk = v.nk.slice(-8); v.nuoc.push([ghe, lenh]);
    henLuot(P, t);
    return true;
  }
  // Ghe dang do may chu danh thay: may, da roi ban, hay mat ket noi
  // Tim theo nguoi, khong theo so ghe: ghe cu co nguoi khac ngoi thi nguoi quay lai ngoi ghe trong khac ma van cam bai cua minh
  const tuDanh = (P, i, t) => { const a = P.van.ai[i], s = a.pid && P.ghe.find(x => x?.pid === a.pid); return !s || a.tu || vang(s, t); };

  function nhipPhong(P, t) {
    const noi = NOI[P.tro];
    if (P.pha === 'choi') {
      if (noi.xong(P.van.g)) return ketVan(P, t);
      const i = noi.luot(P.van.g), v = P.van;
      if (tuDanh(P, i, t) ? t >= v.may : t >= v.han) {
        if (!di(P, i, noi.tuDong(v.g, i), t)) throw new Error('Đánh thay ra nước sai');
      }
    } else {
      P.ghe.forEach((s, i) => { if (s && vang(s, t)) dungDay(P, i); });
      if (P.pha === 'ket' && t >= P.hen) { P.pha = 'cho'; P.van = null; P.hen = 0; P.nghi = t; doiNguoi(P); }
      if (P.pha === 'cho') {
        P.ghe.forEach((s, i) => { if (s && !s.san && t - Math.max(P.nghi, s.vaoLuc) > T.ngoi) dungDay(P, i, 'Bạn đã đứng dậy vì ngồi lâu không chơi.'); });
        const ng = P.ghe.filter(Boolean), san = ng.filter(s => s.san).length;
        if (!san) P.hen = 0;
        else {
          const den = t + (san === ng.length ? T.gom : T.cho);
          if (!P.hen || den < P.hen) P.hen = den; // moi nguoi san sang thi chia som hon
          if (t >= P.hen) chiaVan(P, t);
        }
      }
    }
  }
  // ---- Ban toan may ----
  const ngau = n => Math.floor(Math.random() * n); // chi de dien, khong dinh toi chip cua ai
  function chiaAo(P, t) {
    const noi = NOI[P.tro], ai = P.may.map((_, i) => ({ pid: null, ten: tenMay(P, i) })), nguoi = ai.map(() => false), truoc = ai.findIndex(a => a.ten === P.vuaNhat);
    const g = noi.chia(P.muc, truoc < 0 ? null : truoc, ngau, nguoi, []);
    P.van = { id: `ao:${crypto.randomUUID()}`, ao: true, luc: t, ai, nguoi, g, truoc: truoc < 0 ? null : truoc, nuoc: [], buoc: 0, nk: [], han: 0, may: 0 };
    P.pha = 'choi'; P.hen = 0;
    henLuot(P, t);
  }
  const diMay = (P, t) => { const noi = NOI[P.tro], i = noi.luot(P.van.g); if (!di(P, i, noi.tuDong(P.van.g, i), t)) throw new Error('Đánh thay ra nước sai'); };
  // Tra ve 1 neu vua di mot nuoc
  function nhipAo(P, t, conNuoc) {
    if (P.pha === 'choi') {
      if (NOI[P.tro].xong(P.van.g)) ketVan(P, t);
      else if (conNuoc && t >= P.van.may) { diMay(P, t); return 1; }
    } else if (t >= P.hen) {
      if (P.pha === 'ket') { P.pha = 'cho'; P.van = null; P.hen = t + T.gom; doiNguoi(P); } else chiaAo(P, t);
    }
    return 0;
  }
  function moBanAo(tro, muc, t) {
    const P = banMoi(tro, muc, t); P.dung = t; aoDs.set(P.id, P); chiaAo(P, t);
    // Vao giua chung cho giong ban da choi tu truoc
    for (let k = ngau(4); k && !NOI[tro].xong(P.van.g); k--) diMay(P, t);
  }
  function chayAo(t) {
    if (!T.ao || !aoDs.size && !xemTro.size) return;
    const cfg = publicCfg(); let tam = false; try { baoTri(); } catch { tam = true; }
    for (const [tro, luc] of xemTro) if (t - luc > T.aoSong) xemTro.delete(tro);
    const song = tro => xemTro.has(tro);
    let conNuoc = T.aoNuoc;
    for (const P of aoDs.values()) {
      if (tam || cfg.off.includes(P.tro) || !mucDs(cfg, P.tro).includes(P.muc) || (!song(P.tro) && t - P.dung > T.aoGiu)) { aoDs.delete(P.id); continue; }
      if (!song(P.tro)) continue;
      P.dung = t;
      try { conNuoc -= nhipAo(P, t, conNuoc > 0); } catch (e) { console.error('Bàn toàn máy', P.tro, e); aoDs.delete(P.id); }
    }
    if (tam) return;
    for (const tro of xemTro.keys()) {
      const co = [...aoDs.values()].filter(P => P.tro === tro);
      if (co.length >= T.ao || cfg.off.includes(tro)) continue;
      if (aoDs.size >= T.aoTran) { const cu = [...aoDs.values()].find(P => !song(P.tro)); if (!cu) return; aoDs.delete(cu.id); }
      // Muc thap dong nguoi hon; moi muc mot ban truoc khi lap lai
      const ds = mucDs(cfg, tro), trong = ds.filter(m => !co.some(P => P.muc === m)), l = trong.length ? trong : ds;
      try { moBanAo(tro, l[Math.floor(Math.random() ** 2 * l.length)], t); } catch (e) { console.error('Bàn toàn máy', tro, e); }
      return; // mot ban moi moi nhip
    }
  }
  // Danh sach chi de xem: nguoi choi khong chon duoc ban (dev/phong-chan.js). Khong dua ban co nguoi that vao day, ten ho chi ban ho thay
  const dsAo = tro => [...aoDs.values()].filter(P => P.tro === tro).sort((a, b) => a.muc - b.muc)
    .map(P => ({ muc: P.muc, choi: P.pha === 'choi', ten: P.may.map((_, i) => P.van?.ai[i].ten ?? tenMay(P, i)) }));

  function nhip() {
    const t = nay(); try { don(t); } catch (e) { console.error('pb_van', e); }
    for (const P of phongDs.values()) {
      try { nhipPhong(P, t); }
      catch (e) { // loi giua van: hoan coc, dep van roi mo lai
        console.error('Phòng', P.tro, e);
        try { if (P.van && !P.van.ao) hoan(P.van.id); } catch (x) { console.error('Phòng hoàn cọc', x); }
        P.van = null; P.pha = 'cho'; P.hen = 0; P.nghi = t; P.thongBao = 'Ván bị ngắt, chip đặt đã được hoàn.'; P.ghe.forEach(s => { if (s) s.san = false; });
      }
      if (!coNguoi(P) && (P.pha !== 'choi' || P.van.ao)) phongDs.delete(P.id);
    }
    try { chayAo(t); } catch (e) { console.error('Bàn toàn máy', e); }
  }
  const hen = T.tick ? setInterval(nhip, T.tick) : null; hen?.unref?.();

  // ---- Goi tu trinh duyet ----
  const troHop = tro => typeof tro === 'string' && Object.hasOwn(NOI, tro) ? tro : // ['tienlen'] cung qua duoc hasOwn, roi lot qua cac phep so tro (dong tro, dang co van)
    loi(404, 'Trò này chưa có phòng chung.');
  function xem(pid, tro) {
    const P = cuaToi.get(khoaNg(pid, tro)), p = nguoiRow(pid), t = nay(), ver = p.ver, chip = JSON.parse(p.w).chip;
    if (T.ao) xemTro.set(tro, t);
    if (!P) {
      const tin = tinRieng.get(khoaNg(pid, tro)); tinRieng.delete(khoaNg(pid, tro)); // ly do bi moi ra, hien mot lan
      return { ngoai: true, ver, chip, muc: mucDs(publicCfg(), tro), ...(tin && { tin }), ...(T.ao && { ban: dsAo(tro) }) };
    }
    const noi = NOI[tro], i = P.ghe.findIndex(s => s?.pid === pid), v = P.van;
    const vi = v ? v.ai.findIndex(a => a.pid === pid) : -1;
    P.ghe[i].thay = t; if (vi >= 0) v.ai[vi].tu = false; // noi lai: cam lai bai cua minh
    return {
      phong: P.id, tro, muc: P.muc, ver, chip, pha: P.pha, toi: vi >= 0 ? vi : i, san: P.ghe[i].san, ghe: Array.from({ length: noi.soGhe }, (_, k) => gheHien(P, k, t)),
      con: P.pha === 'choi' ? Math.max(0, v.han - t) : P.hen ? Math.max(0, P.hen - t) : 0, thongBao: P.thongBao || undefined,
      cb: { van: P.sau.van, camKet: P.sau.camKet, ...(P.ghe[i].hat && { hat: P.ghe[i].hat }) }, // cam ket cua van KE, hat may nay da gop cho van do
      ...(v && { van: v.id, buoc: v.buoc, choi: vi >= 0, say: v.say, nk: v.nk, g: noi.xem(v.g, vi >= 0 ? vi : null), ket: v.ket }),
    };
  }
  const toi = (pid, tro) => cuaToi.get(khoaNg(pid, tro)) ?? loi(409, 'Bạn không còn ở bàn này.', { ngoai: true });

  function roiBan(pid, tro) {
    const P = cuaToi.get(khoaNg(pid, tro)); if (!P) return;
    dungDay(P, P.ghe.findIndex(s => s?.pid === pid));
    if (!coNguoi(P) && (P.pha !== 'choi' || P.van.ao)) phongDs.delete(P.id);
  }
  function vao(pid, ten, tro, muc, dau) {
    const noi = NOI[tro], t = nay(), cfg = publicCfg();
    if (cfg.off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    baoTri();
    if (!mucDs(cfg, tro).includes(muc)) loi(400, 'Mức bàn không có trong sảnh.');
    const p = nguoiRow(pid);
    let P = cuaToi.get(khoaNg(pid, tro));
    // Dang co van cua minh o ban nao (ke ca da roi ghe): quay lai ban do
    const dang = [...phongDs.values()].find(x => x.tro === tro && x.pha === 'choi' && x.van.ai.some(a => a.pid === pid));
    if (dang && P !== dang) {
      roiBan(pid, tro);
      const k = dang.van.ai.findIndex(a => a.pid === pid), i = !dang.ghe[k] ? k : dang.ghe.findIndex(s => !s);
      if (i < 0) loi(409, 'Ván của bạn đang chơi nốt, đợi xong rồi vào lại.');
      dang.ghe[i] = { pid, ten, san: false, thay: t, vaoLuc: t, dau }; nhuongTen(dang, i, ten); cuaToi.set(khoaNg(pid, tro), dang); batLai(dang, pid); return;
    }
    if (P && P.muc === muc) { const s = P.ghe.find(x => x?.pid === pid); s.thay = t; s.dau = dau; return; }
    if (P && P.pha === 'choi' && P.van.ai.some(a => a.pid === pid)) loi(409, 'Ván đang chơi, xong rồi hãy đổi bàn.');
    if (JSON.parse(p.w).chip < itNhat(noi, muc)) loi(400, 'Không đủ chip.', { thieu: true });
    lim?.take(`phong:${pid}`, 30, 60000);
    if (P) roiBan(pid, tro);
    P = chonBan(tro, muc, { pid, dau });
    if (!P) loi(503, 'Đang đầy bàn, thử lại sau.');
    ngoi(P, { pid, ten, san: true, thay: t, vaoLuc: t, dau });
  }
  function sanSang(pid, tro) {
    const P = toi(pid, tro), s = P.ghe.find(x => x?.pid === pid);
    if (P.pha === 'choi') return;
    baoTri();
    if (publicCfg().off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    if (JSON.parse(nguoiRow(pid).w).chip < itNhat(NOI[tro], P.muc)) loi(400, 'Không đủ chip.', { thieu: true });
    s.san = true; s.thay = nay(); P.thongBao = '';
  }
  // Gop hat cho van ke. Lan gop dau duoc giu; van da chia mat roi thi bo qua, trinh duyet doc cam ket moi trong cau tra loi. Khong nhan chu tu do: hat hien trong bien lai ca ban
  function gopHat(pid, tro, { van, camKet, hatKhach }) {
    const P = toi(pid, tro), s = P.ghe.find(x => x?.pid === pid);
    if (P.sau.van !== van) return;
    if (P.sau.camKet !== camKet || typeof hatKhach !== 'string' || !/^[0-9a-f]{32}$/.test(hatKhach)) loi(400, 'Hạt hoặc cam kết không hợp lệ.');
    s.hat ||= hatKhach;
  }
  function danh(pid, tro, van, buoc, lenh) {
    const P = toi(pid, tro);
    if (P.pha !== 'choi' || NOI[tro].xong(P.van.g) || P.van.id !== van || P.van.buoc !== buoc) return; // man cu: tra ve man moi
    const i = P.van.ai.findIndex(a => a.pid === pid);
    if (i < 0 || NOI[tro].luot(P.van.g) !== i) loi(400, 'Chưa tới lượt bạn.');
    const t = nay(); P.ghe.find(x => x?.pid === pid).thay = t; P.van.ai[i].tu = false;
    if (!di(P, i, lenh, t)) loi(400, 'Nước đi không hợp lệ.');
  }

  // uid di kem nhu moi lenh khac (server.js mine): tab con giu nguoi cu khong dat chip hay roi ban thay nguoi vua dang nhap
  const tro = c => { if (c.body.uid !== c.player.id) loi(409, 'Bạn vừa đổi tài khoản ở tab khác.', { other: true }); return troHop(c.body.tro); }, pid = c => c.player.id;
  const dangVan = pid => !!q('SELECT 1 FROM pb_coc WHERE pid = ?').get(pid);
  const routes = {
    'GET /api/phong/xem': player(0, c => xem(c.player.id, troHop(c.query.get('tro')))),
    'POST /api/phong/vao': player(1024, c => { const k = tro(c); vao(pid(c), c.player.name, k, c.body.muc, CHAN.dauVet(c)); return xem(pid(c), k); }),
    'POST /api/phong/san': player(512, c => { const k = tro(c); sanSang(pid(c), k); return xem(pid(c), k); }),
    'POST /api/phong/hat': player(512, c => { const k = tro(c); gopHat(pid(c), k, c.body); return xem(pid(c), k); }),
    'POST /api/phong/danh': player(1024, c => { const k = tro(c); danh(pid(c), k, c.body.van, c.body.buoc, c.body.lenh); return xem(pid(c), k); }),
    'POST /api/phong/roi': player(512, c => { const k = tro(c); roiBan(pid(c), k); return xem(pid(c), k); }),
  };
  return { routes, nhip, phong: phongDs, ao: aoDs, chanXoa: pid => { if (dangVan(pid)) loi(400, 'Bạn còn ván ở bàn chung. Đợi ván xong rồi xóa.'); }, dong: () => { clearInterval(hen); boNguon(); } };
}
module.exports = { taoPhong, N };
