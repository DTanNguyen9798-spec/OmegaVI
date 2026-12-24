// Chi ban DEV (dev.js): bien lai tung van cua chinh nguoi choi. Tien lay tu so cai (socai.js, chi them), phan con lai cua van tu choi_van (choi.js, giu 30 ngay).
// banThem: { ma ban: ma tro } cua ban rieng (live.js).
// Trang thai cong bang: 'ep' van bi sap san (kich ban, ep bai, quan tri ngoi ghe may), 'kiem_duoc' da lo hat, 'dang_choi' chua lo, 'khong_co' van cu.
function taoBienLai({ store: { db, q }, Err, player, cbLive, banThem = {} }) {
  db.exec('CREATE INDEX IF NOT EXISTS so_cai_ma ON so_cai(pid, ma); CREATE INDEX IF NOT EXISTS choi_van_van ON choi_van(pid, van)');
  const doc = s => s ? JSON.parse(s) : null;
  // Casino Live (live.js): ma 'live:<ban>:<van>'. Tien nam o vi ban Live nen khong co dong so cai tung van; doi chieu voi tong cua van (lv_van)
  function live(pid, van) {
    const [, ban, so] = /^live:([a-z-]+):(\d{1,16})$/.exec(van) ?? [], c = ban && q('SELECT * FROM lv_cuoc WHERE van = ? AND ban = ? AND pid = ?').get(Number(so), ban, pid);
    if (!c) return null;
    const t = q('SELECT * FROM lv_van WHERE van = ? AND ban = ?').get(c.van, ban), s = q('SELECT SUM(dat) dat, SUM(tra) tra, COUNT(*) n FROM lv_cuoc WHERE van = ? AND ban = ?').get(c.van, ban);
    const cbv = cbLive?.bienLai(c.van, ban, pid), tra = c.tra ?? 0;
    return {
      van, tro: banThem[ban] ?? ban, live: true, luc: c.van, dat: c.dat, tra, hu: 0, lai: c.tra === null ? 0 : tra - c.dat,
      khop: c.hoan ? tra === c.dat : c.tra === null || !!t && t.dat === s.dat && t.tra === s.tra && t.nguoi === s.n,
      soSau: null, dong: [],
      congBang: { trangThai: c.hoan ? 'hoan' : !cbv ? 'khong_co' : cbv.hat ? 'kiem_duoc' : 'dang_choi', ...cbv },
      buoc: [{ ma: van, luc: c.van, cuoc: { cua: JSON.parse(c.cua) }, dat: c.dat, tra }], kq: doc(t?.kq),
    };
  }
  function mot(pid, van) {
    if (van.startsWith('live:')) return live(pid, van);
    const ds = q('SELECT * FROM choi_van WHERE pid = ? AND van = ? ORDER BY ver').all(pid, van);
    if (!ds.length) return null;
    const dong = ds.flatMap(v => q("SELECT id, at, so, lydo, ma, sau FROM so_cai WHERE pid = ? AND ma = ? AND dv = 'chip' ORDER BY id").all(pid, v.ma));
    const dat = ds.reduce((s, v) => s + v.dat, 0), tra = ds.reduce((s, v) => s + v.tra, 0), lai = dong.reduce((s, x) => s + x.so, 0);
    const cuoi = ds.at(-1), cbv = [...ds].reverse().map(v => doc(v.cb)).find(Boolean) ?? null, ep = ds.some(v => v.kb !== null || doc(v.cb)?.ep);
    return {
      van, tro: cuoi.tro, luc: cuoi.luc, dat, tra, hu: ds.reduce((s, v) => s + v.hu, 0), lai,
      khop: lai === tra - dat, // so cai va bang van noi cung mot so
      soSau: dong.at(-1)?.sau ?? null, dong,
      congBang: { trangThai: ep ? 'ep' : !cbv ? 'khong_co' : cbv.hat ? 'kiem_duoc' : 'dang_choi', ...(cbv && !ep && cbv) },
      buoc: ds.map(v => ({ ma: v.ma, luc: v.luc, cuoc: doc(v.cuoc), dat: v.dat, tra: v.tra })), kq: doc(cuoi.kq),
    };
  }
  return {
    mot,
    routes: {
      'GET /api/bienlai': player(0, c => {
        const truoc = Number(c.query.get('truoc')) || Number.MAX_SAFE_INTEGER;
        const l = q('SELECT van, MAX(luc) luc FROM choi_van WHERE pid = ? AND van IS NOT NULL GROUP BY van HAVING MAX(luc) < ? ORDER BY luc DESC LIMIT 30').all(c.player.id, truoc);
        l.push(...q("SELECT 'live:' || ban || ':' || van van, van luc FROM lv_cuoc WHERE pid = ? AND van < ? ORDER BY van DESC LIMIT 30").all(c.player.id, truoc));
        l.sort((a, b) => b.luc - a.luc).splice(30);
        return { ds: l.map(x => { const { dong: _, buoc: __, kq: ___, congBang, ...v } = mot(c.player.id, x.van); return { ...v, trangThai: congBang.trangThai }; }) };
      }),
      'GET /api/bienlai/mot': player(0, c => mot(c.player.id, String(c.query.get('van'))) ?? (() => { throw new Err(404, 'Không có biên lai này.'); })()),
    },
  };
}
module.exports = { taoBienLai };
