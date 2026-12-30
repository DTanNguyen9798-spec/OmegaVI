// Chi ban DEV (dev.js): bien lai tung van cua chinh nguoi choi. Tien lay tu so cai (socai.js, chi them), phan con lai cua van tu choi_van (choi.js, giu 30 ngay).
// banThem: { ma ban: ma tro } cua ban rieng (live.js).
// Trang thai cong bang: 'ep' van bi sap san (kich ban, ep bai, quan tri ngoi ghe may), 'kiem_duoc' da lo hat, 'dang_choi' chua lo, 'khong_co' van cu.
const { GOI } = require('../tinhlai.js'), { mucHu } = require('../choi.js');
const DONG = 200; // so buoc nhieu nhat liet ke trong mot bien lai
const MA_LIVE = /^live:([a-z-]+):([1-9]\d{0,15})$/; // moi van dung MOT cach viet: nhan so 0 dung dau thi mot van khieu nai duoc nhieu lan
// phien: phien ban ma luat luc mo van (PHIEN cua tinhlai.js), null voi van khong ghi. Doc tu cb ke ca van bi ep
const phienCua = cbv => cbv?.luat ?? cbv?.ap?.luat ?? null;
// Chu van con bien lai: hotro.js dung de chi nhan khieu nai van cua chinh nguoi gui
function vanCua(q, pid, van) {
  if (van.startsWith('phong:')) return !!q('SELECT 1 FROM pb_van_ng WHERE pid = ? AND van = ?').get(pid, van);
  const l = MA_LIVE.exec(van);
  return !!(l ? q('SELECT 1 FROM lv_cuoc WHERE van = ? AND ban = ? AND pid = ?').get(Number(l[2]), l[1], pid) : q('SELECT 1 FROM choi_van WHERE pid = ? AND van = ? LIMIT 1').get(pid, van));
}
function taoBienLai({ store: { db, q }, Err, player, lim = null, cbLive, banThem = {} }) {
  db.exec('CREATE INDEX IF NOT EXISTS so_cai_ma ON so_cai(pid, ma); DROP INDEX IF EXISTS choi_van_van; CREATE INDEX IF NOT EXISTS choi_van_vl ON choi_van(pid, van, luc, ver, dat, tra, hu, kb)');
  const doc = s => s ? JSON.parse(s) : null;
  // Casino Live (live.js): ma 'live:<ban>:<van>'. Tien nam o vi ban Live nen khong co dong so cai tung van; doi chieu voi tong cua van (lv_van)
  function live(pid, van) {
    const [, ban, so] = MA_LIVE.exec(van) ?? [], c = ban && q('SELECT * FROM lv_cuoc WHERE van = ? AND ban = ? AND pid = ?').get(Number(so), ban, pid);
    if (!c) return null;
    const t = q('SELECT * FROM lv_van WHERE van = ? AND ban = ?').get(c.van, ban), s = q('SELECT SUM(dat) dat, SUM(tra) tra, COUNT(*) n FROM lv_cuoc WHERE van = ? AND ban = ?').get(c.van, ban);
    const cbv = cbLive?.bienLai(c.van, ban, pid), tra = c.tra ?? 0, ep = !!c.ep && !c.hoan; // ep: ket qua do quan tri sap, khong dua hat ra de kiem
    if (cbv?.ap && c.tile != null) cbv.ap = { ...cbv.ap, tile: c.tile, rieng: true }; // cuoc nay tra theo muc rieng cua nguoi do (live.js)
    // Muc rieng cong hu ra ngoai khoang: cuoc nay khong an hu (live.js)
    const tro = banThem[ban] ?? ban, khongHu = !!cbv?.ap?.hu && c.tile != null && !mucHu(tro, { tile: { [`hu:${tro}`]: { ...cbv.ap.hu, bat: true } } }, c.tile);
    return {
      van, tro, live: true, phien: phienCua(cbv), luc: c.van, dat: c.dat, tra, hu: c.hu ?? 0, lai: c.tra === null ? 0 : tra - c.dat,
      khop: c.hoan ? tra === c.dat : c.tra === null || !!t && t.dat === s.dat && t.tra === s.tra && t.nguoi === s.n,
      soSau: null, dong: [],
      congBang: { trangThai: c.hoan ? 'hoan' : ep ? 'ep' : !cbv ? 'khong_co' : cbv.hat ? 'kiem_duoc' : 'dang_choi', ...(!ep && cbv), ...(c.huThu && cbv?.hat && { huThu: c.huThu }), ...(khongHu && { khongHu }) },
      buoc: [{ ma: van, luc: c.van, cuoc: { cua: JSON.parse(c.cua) }, dat: c.dat, tra }], kq: doc(t?.kq),
    };
  }
  // Phong choi chung (dev/phong.js): ma 'phong:<uuid>'. Chi dong cua chinh nguoi hoi; ghe khac chi co so ghe. Van chua xong thi pb_van chua co hat, day so, ket qua
  function phong(pid, van) {
    const c = q('SELECT n.*, v.tro, v.muc, v.camKet, v.luat, v.hat hatMay, v.hatKhach, v.rut, v.kq FROM pb_van_ng n JOIN pb_van v ON v.van = n.van WHERE n.pid = ? AND n.van = ?').get(pid, van);
    if (!c) return null;
    const dong = q("SELECT id, at, so, lydo, ma, sau FROM so_cai WHERE pid = ? AND ma = ? AND dv = 'chip' ORDER BY id").all(pid, van), tra = c.tra ?? 0, lai = dong.reduce((s, d) => s + d.so, 0);
    return {
      van, tro: c.tro, phong: true, phien: c.luat, luc: c.luc, dat: c.dat, tra, hu: c.hu, lai, khop: lai === tra - c.dat, soSau: dong.at(-1)?.sau ?? null, dong,
      congBang: { trangThai: c.hoan ? 'hoan' : c.hatMay ? 'kiem_duoc' : 'dang_choi', camKet: c.camKet, hatCuaBan: c.hat ?? '', thay: !!c.hat, ap: { tile: c.tile, hu: doc(c.huMuc), luat: c.luat }, ...(c.huThu && c.hatMay && { huThu: c.huThu }),
        ...(c.hatMay && { hat: c.hatMay, hatKhach: c.hatKhach, rut: JSON.parse(c.rut) }) },
      buoc: [{ ma: van, luc: c.luc, cuoc: { muc: c.muc, ghe: c.ghe }, dat: c.dat, tra }], soBuoc: 1, cat: false, kq: doc(c.kq),
    };
  }
  // Tien va trang thai cua nhieu van mot luc: me ca dai co hang chuc nghin dong nen chi cong tren chi muc choi_van_vl, roi doc dung dong cuoi cua van.
  // Co ep giu tu buoc bi ep toi het van (choi.js: g.sap, g.canThiep, me.dev) nen xem kb cua moi dong va cb cua dong cuoi la du. CROSS JOIN: tu van sang so cai, khong quet ca so cua nguoi choi
  function tong(pid, vans) {
    const loc = 'v.pid = ? AND v.van IN (SELECT value FROM json_each(?))', ds = JSON.stringify(vans);
    const tien = new Map(q(`SELECT v.van, SUM(s.so) lai, MAX(s.id) id FROM choi_van v INDEXED BY choi_van_vl CROSS JOIN so_cai s ON s.pid = v.pid AND s.ma = v.ma AND s.dv = 'chip' WHERE ${loc} GROUP BY v.van`).all(pid, ds).map(x => [x.van, x]));
    return new Map(q(`SELECT v.van, MAX(v.ver) ver, v.ma, COUNT(*) n, SUM(v.dat) dat, SUM(v.tra) tra, SUM(v.hu) hu, COUNT(v.kb) ep FROM choi_van v INDEXED BY choi_van_vl WHERE ${loc} GROUP BY v.van`).all(pid, ds).map(v => { // ma: cua dong co ver lon nhat (cach SQLite quy dinh khi chi co mot MAX)
      const { tro, luc, kq, cb } = q('SELECT tro, luc, kq, cb FROM choi_van WHERE pid = ? AND ma = ?').get(pid, v.ma), cbv = doc(cb), ep = v.ep > 0 || !!cbv?.ep, { luat: _, ...cbRa } = cbv ?? {}, s = tien.get(v.van), lai = s?.lai ?? 0;
      return [v.van, {
        ra: { van: v.van, tro, phien: phienCua(cbv), luc, dat: v.dat, tra: v.tra, hu: v.hu, lai, khop: lai === v.tra - v.dat, soSau: s ? q('SELECT sau FROM so_cai WHERE id = ?').get(s.id).sau : null }, // khop: so cai va bang van noi cung mot so
        congBang: { trangThai: ep ? 'ep' : !cbv ? 'khong_co' : cbv.hat ? 'kiem_duoc' : 'dang_choi', ...(cbv && !ep && cbRa) }, n: v.n, kq,
      }];
    }));
  }
  function mot(pid, van) {
    if (van.startsWith('live:')) return live(pid, van);
    if (van.startsWith('phong:')) return phong(pid, van);
    const v = tong(pid, [van]).get(van);
    if (!v) return null;
    // Tien o tren tinh du ca van; chi phan liet ke bi cat. Buoc dau luon co: trang /toi doi chieu cam ket theo ma cua no
    const buoc = q('SELECT ma, luc, cuoc, dat, tra FROM choi_van WHERE pid = ? AND van = ? ORDER BY ver LIMIT ?').all(pid, van, DONG);
    const dong = buoc.flatMap(b => q("SELECT id, at, so, lydo, ma, sau FROM so_cai WHERE pid = ? AND ma = ? AND dv = 'chip' ORDER BY id").all(pid, b.ma));
    return { ...v.ra, dong, congBang: v.congBang, buoc: buoc.map(b => ({ ...b, cuoc: doc(b.cuoc) })), soBuoc: v.n, cat: v.n > buoc.length, kq: doc(v.kq) };
  }
  return {
    mot,
    routes: {
      // Phan luat sinh tu maychoi.js, choi.js, live.js cho luong tinh lai cua trang /toi (dev/tinhlai-tho.js); cac tep luat khac no lay thang tu sanh
      'GET /api/tinhlai': player(0, c => {
        const tep = c.query.get('tep'); if (!Object.hasOwn(GOI, tep)) throw new Err(404, 'Không tìm thấy');
        c.res.writeHead(200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }); c.res.end(GOI[tep]);
      }),
      'GET /api/bienlai': player(0, c => {
        const pid = c.player.id, truoc = Number(c.query.get('truoc')) || Number.MAX_SAFE_INTEGER;
        lim?.take(`bl:${pid}`, 30, 60000);
        const l = q('SELECT van, MAX(luc) luc FROM choi_van WHERE pid = ? AND van IS NOT NULL GROUP BY van HAVING MAX(luc) < ? ORDER BY luc DESC LIMIT 30').all(pid, truoc);
        l.push(...q("SELECT 'live:' || ban || ':' || van van, van luc, 1 live FROM lv_cuoc WHERE pid = ? AND van < ? ORDER BY van DESC LIMIT 30").all(pid, truoc));
        l.push(...q('SELECT van, luc, 1 phong FROM pb_van_ng WHERE pid = ? AND luc < ? ORDER BY luc DESC LIMIT 30').all(pid, truoc));
        l.sort((a, b) => b.luc - a.luc).splice(30);
        const t = tong(pid, l.filter(x => !x.live && !x.phong).map(x => x.van));
        return { ds: l.map(x => {
          if (!x.live && !x.phong) { const { ra, congBang } = t.get(x.van); return { ...ra, trangThai: congBang.trangThai }; }
          const { dong: _, buoc: __, kq: ___, congBang, ...v } = (x.live ? live : phong)(pid, x.van); return { ...v, trangThai: congBang.trangThai }; // van Live chi co mot dong cuoc
        }) };
      }),
      'GET /api/bienlai/mot': player(0, c => {
        const van = String(c.query.get('van')), nhe = van.startsWith('live:'); // van Live chi doc vai dong nen duoc hoi day hon (cho mo hat)
        lim?.take(`${nhe ? 'bll' : 'blm'}:${c.player.id}`, nhe ? 600 : 60, 60000);
        return mot(c.player.id, van) ?? (() => { throw new Err(404, 'Không có biên lai này.'); })();
      }),
    },
  };
}
module.exports = { taoBienLai, vanCua };
