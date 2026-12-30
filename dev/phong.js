// Chi ban DEV (dev.js goi): khung phong choi chung theo luot cho tro bai. Nguoi that ngoi cung ban, may (biet danh) lap ghe trong va nhuong ghe
// khi co nguoi vao. May chu chia bai, giu bai va chip; moi nguoi chi nhan bai cua minh. Luat tung tro nam o bo noi (dev/phong-tienlen.js).
//
// Bo noi: { tro, soGhe, may: [biet danh], coc(muc) chip giu moi nguoi moi van, tra(g, ghe, muc, tile) chip tra lai khi xong, chia(muc, gheTruoc|null, rnd, [ghe co nguoi that]) -> g,
//   luot(g) -> ghe, xong(g), thang(g) -> ghe di truoc van sau, di(g, ghe, lenh) -> cau thong bao | null neu sai, tuDong(g, ghe) -> lenh, xem(g, ghe|null),
//   dat(g, ghe, muc) chip cuoc that neu it hon chip giu truoc (phan du tra lai), theoLa, tuGop, mat: xem dev/phong-chung.js (tien cua van tu hai nguoi that),
//   kmMotNguoi: van co tu hai nguoi that thi khong tinh vao dieu kien cuoc cua khuyen mai (khongTinhKm) va nhiem vu }
//
// Pha cua phong: 'cho' (doi nguoi bam San sang), 'choi', 'ket' (xem ket qua). Van dang choi giu danh sach nguoi RIENG (van.ai): roi ban hay nguoi moi vao
// khong doi ai dang ngoi trong van. Chip: tru khoi vi luc chia (pb_coc), tra luc xong van; so_du.live giu phan dang treo de so doi chieu van khop.
// May chu tat giua van: mo lai thi hoan coc. Ban nay chi nam trong bo nho, tru bang pb_coc.
//
// Cong bang va bien lai (dev/bienlai.js doc): moi van mot hat rieng, bam cua no (camKet) dua cho moi nguoi ngoi ban TRUOC khi chia; moi nguoi gop mot hat cua may minh
// (duong 'hat'), noi theo thu tu ghe. Van dang choi: hat va day so chi nam trong bo nho, khong nam trong co so du lieu hay cau tra loi nao, vi biet hat la biet bai ca ban.
// Hat chi ghi ra cung giao dich tra chip, luc ban da lat bai; van bi ngat thi khong mo hat. Bien lai chi co so ghe, khong co ten hay ma so nguoi khac.
const crypto = require('node:crypto');
const { bam, soDan } = require('../congbang.js'), { PHIEN } = require('../tinhlai.js'), { tinhTien, soNguoi } = require('./phong-chung.js');

const N = { tick: 200, gom: 3000, cho: 20000, luot: 25000, mayIt: 900, mayNhieu: 1700, mat: 10000, ket: 5000, ngoi: 90000 };
const TOI_DA_PHONG = 200, GIU = 30 * 864e5; // bien lai giu 30 ngay nhu choi_van

function taoPhong({ store, Err, player, publicCfg, chot, putW, mucDs, tileCua = () => undefined, chan = () => {}, nha = () => {}, traVe = () => {}, baoTri = () => {}, skTien = () => {}, countPlays = () => {}, noi: ds, lim = null, khongTinhKm = (pid, lam) => lam(), huCua = () => null, rutHu = () => 0, onHu = () => {}, thoi = {}, rnd = null, nay = Date.now }) {
  const T = { ...N, ...thoi }, { db, q, tx } = store, loi = (st, m, them) => { throw new Err(st, m, them); };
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
  // rnd: chi test truyen, de hat (va bai) co dinh
  const moiSau = () => { const hat = rnd ? Array.from({ length: 64 }, () => rnd(16).toString(16)).join('') : crypto.randomBytes(32).toString('hex'); return { van: `phong:${crypto.randomUUID()}`, hat, camKet: bam(hat) }; };
  let donLuc = 0;
  function don(t) { if (t - donLuc < 36e5) return; donLuc = t; q('DELETE FROM pb_van WHERE luc < ?').run(t - GIU); q('DELETE FROM pb_van_ng WHERE luc < ?').run(t - GIU); }

  const phongDs = new Map(), cuaToi = new Map(); // cuaToi: `${pid}|${tro}` -> phong
  const khoaNg = (pid, tro) => `${pid}|${tro}`;
  const tinRieng = new Map(); // ly do bi moi khoi ban, cho lan hoi ke tiep
  const nguoiRow = pid => q('SELECT * FROM players WHERE id = ?').get(pid);
  const live = (pid, so) => q('UPDATE so_du SET live = live + ? WHERE pid = ?').run(so, pid);

  // ---- Chip ----
  function giu(p, x, van, tro, muc, ghe, tile, hat, hu) { // goi trong giao dich
    const cu = JSON.parse(p.w), w = structuredClone(cu), coc = NOI[tro].coc(muc);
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
    const v = P.van, noi = NOI[P.tro], cfg = publicCfg(), ket = [];
    const boKm = noi.kmMotNguoi && soNguoi(v.nguoi) > 1, coc = noi.coc(P.muc), tin = [];
    tx(() => { v.ai.forEach((a, i) => {
      const { dat, tra, so: ghiSo, hoan } = tinhTien(noi, v.g, i, P.muc, a.tile, v.nguoi);
      // Hu rut sau ket qua, tu day so da cam ket; van hoan chip khong co cuoc nen khong rut
      const huThu = a.hu && ghiSo[0] > 0 ? v.rut.length + 1 : null, hu = huThu ? rutHu(P.tro, a.hu, ghiSo[0], tra, v.r) : 0;
      ket.push({ ghe: i, lai: tra - dat, ...(hu && { hu, dat }), ...(hoan && { hoan }) });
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

  // ---- Ghe ----
  const coNguoi = P => P.ghe.some(Boolean);
  const vang = (s, t) => t - s.thay > T.mat;
  function dungDay(P, i, tin) {
    const s = P.ghe[i]; if (!s) return;
    P.ghe[i] = null; cuaToi.delete(khoaNg(s.pid, P.tro));
    if (tin) tinRieng.set(khoaNg(s.pid, P.tro), tin);
    if (P.pha === 'choi') { const a = P.van.ai.find(x => x.pid === s.pid); if (a) a.tu = true; }
  }
  // Ten hien o ghe i: nguoi trong van (khi dang choi, dang xem ket qua), khong thi nguoi ngoi, con lai la may
  function gheHien(P, i, t) {
    const s = P.ghe[i], a = P.van?.ai[i];
    if (P.pha !== 'cho' && a) return { ten: a.ten, may: !a.pid, roi: !!a.pid && tuDanh(P, i, t), vao: s && s.pid !== a.pid ? s.ten : undefined };
    if (s) return { ten: s.ten, may: false, san: s.san };
    return { ten: noiTen(P, i), may: true };
  }
  // Biet danh ghe may: khong trung nhau trong phong
  function noiTen(P, i) {
    const may = NOI[P.tro].may;
    let k = 0; for (let j = 0; j < i; j++) if (!P.ghe[j]) k++;
    return may[k % may.length];
  }

  function chiaVan(P, t) {
    const noi = NOI[P.tro], cfg = publicCfg(), tatCa = () => P.ghe.forEach(s => { if (s) s.san = false; });
    P.hen = 0;
    try { baoTri(); } catch (e) { P.thongBao = e.message; return tatCa(); }
    if (cfg.off.includes(P.tro)) { P.thongBao = 'Trò này đang tạm đóng.'; return tatCa(); }
    P.ghe.forEach((s, i) => { if (s && (!s.san || vang(s, t))) dungDay(P, i, 'Bạn đã đứng dậy vì chưa sẵn sàng khi chia bài.'); });
    const { van: id, hat, camKet } = P.sau, coc = noi.coc(P.muc), ai = []; let hatKhach = '';
    tx(() => {
      for (let i = 0; i < noi.soGhe; i++) {
        const s = P.ghe[i]; if (!s) continue;
        const p = nguoiRow(s.pid);
        let ly = !p || p.locked ? 'Tài khoản đang bị khóa.' : JSON.parse(p.w).chip < coc ? 'Không đủ chip cho mức bàn này.' : '';
        if (!ly) {
          db.exec('SAVEPOINT pb');
          try { const tile = tileCua(cfg, s.pid, P.tro), hu = huCua(cfg, P.tro, tile); chan(s.pid, coc, coc); giu(p, t, id, P.tro, P.muc, i, tile, s.hat, hu); db.exec('RELEASE pb'); ai[i] = { pid: s.pid, ten: s.ten, tile, hu, hat: s.hat }; }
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
    const dungTen = new Set();
    for (let i = 0, k = 0; i < noi.soGhe; i++) if (!ai[i]) { let ten = noi.may[k++ % noi.may.length]; ai[i] = { pid: null, ten }; dungTen.add(ten); }
    const truoc = ai.findIndex(a => (a.pid ?? a.ten) === P.thang);
    P.thongBao = '';
    const so = soDan(hat, hatKhach), rut = [], r = n => { const v = so(rut.length, n); rut.push([n, v]); return v; };
    let g; try { g = noi.chia(P.muc, truoc < 0 ? null : truoc, r, ai.map(a => !!a.pid)); } catch (e) { hoan(id); throw e; } // da tru chip ma chua co van: tra lai ngay
    P.van = { id, luc: t, ai, nguoi: ai.map(a => !!a.pid), g, hat, hatKhach, rut, r, truoc: truoc < 0 ? null : truoc, nuoc: [], buoc: 0, nk: [], han: 0, may: 0 };
    P.pha = 'choi'; tatCa();
    henLuot(P, t);
  }
  // Sau moi nuoc (va luc chia): dat gio cho luot ke. Van xong thi de nhip ke tra chip: nhip() tu mo giao dich, con lenh cua trinh duyet da o trong mot giao dich
  function henLuot(P, t) {
    const v = P.van;
    v.han = t + T.luot; v.may = t + T.mayIt + Math.floor(Math.random() * Math.max(1, T.mayNhieu - T.mayIt));
  }
  function ketVan(P, t) {
    const v = P.van, noi = NOI[P.tro];
    chotVan(P); P.pha = 'ket'; P.hen = t + T.ket;
    const w = noi.thang(v.g); P.thang = v.ai[w].pid ?? v.ai[w].ten; P.nghi = t;
  }
  // Chi giu dung truong cua lenh: phan la trong lenh se toi man hinh va bien lai cua nguoi khac
  const gon = l => l?.viec !== undefined ? { viec: l.viec, ...(l.viec === 'danh' && { la: l.la }) } : l?.la !== undefined ? { la: l.la } : { bao: l?.bao };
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
      if (P.pha === 'ket' && t >= P.hen) { P.pha = 'cho'; P.van = null; P.hen = 0; P.nghi = t; }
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
  function nhip() {
    const t = nay(); try { don(t); } catch (e) { console.error('pb_van', e); }
    for (const P of phongDs.values()) {
      try { nhipPhong(P, t); }
      catch (e) { // loi giua van: hoan coc, dep van roi mo lai
        console.error('Phòng', P.tro, e);
        try { if (P.van) hoan(P.van.id); } catch (x) { console.error('Phòng hoàn cọc', x); }
        P.van = null; P.pha = 'cho'; P.hen = 0; P.nghi = t; P.thongBao = 'Ván bị ngắt, chip đặt đã được hoàn.'; P.ghe.forEach(s => { if (s) s.san = false; });
      }
      if (!coNguoi(P) && P.pha !== 'choi') phongDs.delete(P.id);
    }
  }
  const hen = T.tick ? setInterval(nhip, T.tick) : null; hen?.unref?.();

  // ---- Goi tu trinh duyet ----
  const troHop = tro => typeof tro === 'string' && Object.hasOwn(NOI, tro) ? tro : // ['tienlen'] cung qua duoc hasOwn, roi lot qua cac phep so tro (dong tro, dang co van)
    loi(404, 'Trò này chưa có phòng chung.');
  function xem(pid, tro) {
    const P = cuaToi.get(khoaNg(pid, tro)), p = nguoiRow(pid), t = nay(), ver = p.ver, chip = JSON.parse(p.w).chip;
    if (!P) {
      const tin = tinRieng.get(khoaNg(pid, tro)); tinRieng.delete(khoaNg(pid, tro)); // ly do bi moi ra, hien mot lan
      return { ngoai: true, ver, chip, muc: mucDs(publicCfg(), tro), ...(tin && { tin }) };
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
    if (!coNguoi(P) && P.pha !== 'choi') phongDs.delete(P.id);
  }
  function vao(pid, ten, tro, muc) {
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
      dang.ghe[i] = { pid, ten, san: false, thay: t, vaoLuc: t }; cuaToi.set(khoaNg(pid, tro), dang); return;
    }
    if (P && P.muc === muc) { const s = P.ghe.find(x => x?.pid === pid); s.thay = t; return; }
    if (P && P.pha === 'choi' && P.van.ai.some(a => a.pid === pid)) loi(409, 'Ván đang chơi, xong rồi hãy đổi bàn.');
    if (JSON.parse(p.w).chip < noi.coc(muc)) loi(400, 'Không đủ chip.', { thieu: true });
    lim?.take(`phong:${pid}`, 30, 60000);
    if (P) roiBan(pid, tro);
    const so = x => x.ghe.filter(Boolean).length;
    P = [...phongDs.values()].filter(x => x.tro === tro && x.muc === muc && so(x) < noi.soGhe).sort((a, b) => so(b) - so(a))[0];
    if (!P) {
      if (phongDs.size >= TOI_DA_PHONG) loi(503, 'Đang đầy bàn, thử lại sau.');
      P = { id: crypto.randomUUID(), tro, muc, ghe: Array(noi.soGhe).fill(null), pha: 'cho', hen: 0, van: null, thang: null, nghi: t, thongBao: '', sau: moiSau() };
      phongDs.set(P.id, P);
    }
    // Ghe trong truoc; giua van thi uu tien ghe ma trong van do may ngoi
    const trong = P.ghe.map((s, i) => s ? -1 : i).filter(i => i >= 0), i = trong.find(k => !P.van?.ai[k]?.pid) ?? trong[0];
    P.ghe[i] = { pid, ten, san: true, thay: t, vaoLuc: t }; tinRieng.delete(khoaNg(pid, tro)); P.hen = P.pha === 'cho' ? 0 : P.hen; cuaToi.set(khoaNg(pid, tro), P);
  }
  function sanSang(pid, tro) {
    const P = toi(pid, tro), s = P.ghe.find(x => x?.pid === pid);
    if (P.pha === 'choi') return;
    baoTri();
    if (publicCfg().off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    if (JSON.parse(nguoiRow(pid).w).chip < NOI[tro].coc(P.muc)) loi(400, 'Không đủ chip.', { thieu: true });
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
    'POST /api/phong/vao': player(1024, c => { const k = tro(c); vao(pid(c), c.player.name, k, c.body.muc); return xem(pid(c), k); }),
    'POST /api/phong/san': player(512, c => { const k = tro(c); sanSang(pid(c), k); return xem(pid(c), k); }),
    'POST /api/phong/hat': player(512, c => { const k = tro(c); gopHat(pid(c), k, c.body); return xem(pid(c), k); }),
    'POST /api/phong/danh': player(1024, c => { const k = tro(c); danh(pid(c), k, c.body.van, c.body.buoc, c.body.lenh); return xem(pid(c), k); }),
    'POST /api/phong/roi': player(512, c => { const k = tro(c); roiBan(pid(c), k); return xem(pid(c), k); }),
  };
  return { routes, nhip, phong: phongDs, chanXoa: pid => { if (dangVan(pid)) loi(400, 'Bạn còn ván ở bàn chung. Đợi ván xong rồi xóa.'); }, dong: () => { clearInterval(hen); } };
}
module.exports = { taoPhong, N };
