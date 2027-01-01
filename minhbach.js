// Trang minh bach cho nguoi choi (chi DEV, dev.js THEM): moi tro co ti le tra dang cong bo, ti le do duoc, so van, sai so 95% va lich su doi ti le.
// CHI TRA SO GOP: khong ten quan tri, ly do, gio doi (chi ngay), ma hay so chip cua nguoi choi. Duoi VAN_IT van, duoi NGUOI_IT nguoi, hay mot nguoi chiem qua nua thi khong dua so nao;
// so van lam tron xuong tram, ti le do 0,1% de khong tru hai lan xem ra duoc mot van cua ai.
// Do tu tung van that o may chu (choi_van, lv_cuoc, pb_van_ng giu 30 ngay), khong tu tro_ngay: so ngay chi co tong nen khong tinh duoc phuong sai.
// Tinh o luong phu, ket noi chi doc, giu ket qua vai phut: goi don dap cung chi doc co so du lieu mot lan.
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads');
const NGAY = 864e5, CUA_SO = 28; // ngay; ngan hon 30 ngay luu de khong dinh van da bi don mat mot phan
const VAN_IT = 1000, NGUOI_IT = 3, PHAN_MAX = .5, HIEU_IT = 100; // HIEU_IT: so van quy doi theo muc cuoc, thap hon thi vai van cuoc lon quyet dinh ca con so. PHAN_MAX: phan lon nhat cua mot nguoi trong tong cuoc va trong so van, qua thi ti le do gan nhu la cua rieng nguoi do
const GIU = 5 * 60000, CU_NHAT = 30 * 60000, NGHI_LOI = 30000, HAN = 60000, DONG_SU = 30, CHAM_DO = 7 * 36e5; // CHAM_DO: hai nhip do cua dev/caudao.js deu hong
const TEP = Object.fromEntries(['minhbach.html', 'minhbach-web.js'].map(f => ['/' + f, f]));

// Ti le tra = tong tra / tong dat. Moi quan sat (d, t) la mot van doc lap; phuong sai tinh tu chenh lech that t - R.d cua tung van (uoc luong ti so).
// x: n, d = tong d, t = tong t, dd = tong d^2, tt = tong t^2, dt = tong d.t. sai = null: khong tinh duoc; tiLe = null: khong du van de noi gi
function uocLuong({ n, d, t, dd, tt, dt }) {
  if (!(n > 1) || !(d > 0) || d * d / dd < HIEU_IT) return { tiLe: null, sai: null };
  const R = t / d, du = tt - 2 * R * dt + R * R * dd;
  if (!(du > 1e-9 * (tt + dd))) return { tiLe: R, sai: null }; // moi van tra y het nhau thi mau khong noi gi ve sai so
  return { tiLe: R, sai: 1.96 * Math.sqrt(du * n / (n - 1)) / d };
}

// Hai chi muc du cot de khong phai mo dong choi_van (moi dong vai KB): 300.000 van doc het 0,4 giay thay vi hon 5 giay
// RIENG: van mo o muc rieng cua nguoi do (ti le rieng, khuyen mai: dev/kmtile.js), khac muc chung luc mo. Khong do chung voi muc cong bo, neu khong dev/caudao.js tuong tro tra lech; do rieng theo tung muc (cb.ap.tile; ban ca them cb.ap.ca, co hoi bat cua cac loai chinh rieng) cho dev/caudao.js
const EP = `instr(cb, '"ep":true') > 0`, RIENG = `instr(cb, '"rieng":true') > 0`, CHI_MUC = `CREATE INDEX IF NOT EXISTS choi_van_mb ON choi_van(pid, van, tro, luc, dat, tra, kb) WHERE van IS NOT NULL; CREATE INDEX IF NOT EXISTS choi_van_ep ON choi_van(pid, van) WHERE ${EP}; CREATE INDEX IF NOT EXISTS choi_van_rieng ON choi_van(pid, van) WHERE ${RIENG}`;

// Van that cua nguoi that tu moc cua tung tro. moc: { tro: ms }, banThem: { ma ban Live rieng: ma tro }. Khoa tra ve: ma tro la van o muc chung, 'ma tro:muc' (vd. taixiu:87) la van o muc rieng do, ca cuoc Casino Live; ban ca co loai chinh rieng thi them ':' va JSON cua cb.ap.ca (vd. luoi:85:{"com":460000})
function doVan(q, moc, banThem) {
  const AI = "pid IN (SELECT id FROM players WHERE loai = 'nguoi' AND id NOT IN (SELECT pid FROM dev_tk) AND id NOT IN (SELECT pid FROM dev_xoa))", M = 'm(tro, luc) AS MATERIALIZED (SELECT key, value FROM json_each(?))';
  const TONG = 'COUNT(*) n, TOTAL(d) d, TOTAL(t) t, TOTAL(1.0 * d * d) dd, TOTAL(1.0 * t * t) tt, TOTAL(1.0 * d * t) dt', ds = JSON.stringify(moc), ra = {};
  const cua = tro => ra[tro] ||= { n: 0, d: 0, t: 0, dd: 0, tt: 0, dt: 0, ai: new Map() }; // ai: pid -> [chip dat, so van co dat]
  const cong = (tro, x) => { const o = cua(tro); for (const k of ['n', 'd', 't', 'dd', 'tt', 'dt']) o[k] += x[k]; return o; };
  const gop = (o, x) => { const a = o.ai.get(x.pid) || [0, 0]; o.ai.set(x.pid, [a[0] + x.d, a[1] + x.n]); };
  // Van nhieu buoc va me ca gom moi dong cung ma van. Bo van con do, va ca van neu co buoc nao bi ep (kich ban, sap bai, quan tri danh thay)
  for (const x of q(`WITH ${M}, dang AS (SELECT json_extract(g, '$.van') van FROM choi_do WHERE json_extract(g, '$.van') IS NOT NULL),
      e AS (SELECT van FROM choi_van INDEXED BY choi_van_ep WHERE ${EP}),
      r AS MATERIALIZED (SELECT van, ':' || COALESCE(MAX(json_extract(cb, '$.ap.tile')), '') || COALESCE(':' || MAX(json_extract(cb, '$.ap.ca')), '') muc FROM choi_van INDEXED BY choi_van_rieng WHERE ${RIENG} AND van IS NOT NULL GROUP BY van),
      v AS (SELECT van, tro, pid, MIN(luc) luc, SUM(dat) d, SUM(tra) t, MAX(kb IS NOT NULL) ep FROM choi_van INDEXED BY choi_van_mb WHERE van IS NOT NULL AND van NOT IN (SELECT van FROM dang) AND van NOT IN (SELECT van FROM e WHERE van IS NOT NULL) AND ${AI} GROUP BY pid, van)
    SELECT v.tro || COALESCE(r.muc, '') tro, v.pid, ${TONG} FROM v JOIN m ON m.tro = v.tro LEFT JOIN r ON r.van = v.van WHERE v.luc >= m.luc AND v.ep = 0 AND v.d > 0 GROUP BY v.tro, r.muc, v.pid`).all(ds)) gop(cong(x.tro, x), x);
  // Casino Live: ca ban chung mot ket qua nen mot van cua ban la MOT quan sat, khong phai moi nguoi mot quan sat
  const coLive = q("SELECT 1 FROM sqlite_master WHERE name = 'lv_cuoc'").get(), ban = JSON.stringify(banThem);
  // Cuoc theo muc rieng (cot tile, live.js) khong do chung voi muc cong bo: moi muc mot nhom, cung khoa voi van rieng o tren. Trong mot van, cac cuoc cung muc la mot quan sat. Kho cu chua co cot thi moi cuoc la muc chung
  const coMuc = !!q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'tile'").get();
  const boEp = q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'ep'").get() ? 'AND l.ep = 0 ' : ''; // van bi ep ket qua khong phai mau do
  const coPhu = !!q("SELECT 1 FROM pragma_table_info('lv_cuoc') WHERE name = 'phu_dat'").get(); // cua phu Rong Ho (live.js): muc tra khac, khong do chung; van chi dat cua phu thi bo
  const khoaLive = x => x.tile === null ? x.tro : `${x.tro}:${x.tile}`; // ghep o JS: cot REAL ghep trong SQLite ra '94.0', lech khoa '94' cua choi_van
  const LIVE = `${M}, b(ban, tro) AS (SELECT key, value FROM json_each(?)), c AS (SELECT COALESCE(b.tro, l.ban) tro, l.ban, l.van, l.pid, ${coPhu ? 'l.dat - l.phu_dat dat, l.tra - l.phu_tra tra' : 'l.dat, l.tra'}, ${coMuc ? 'l.tile' : 'NULL'} tile FROM lv_cuoc l LEFT JOIN b ON b.ban = l.ban WHERE l.tra IS NOT NULL AND l.hoan = 0 ${coPhu ? 'AND l.dat > l.phu_dat ' : ''}${boEp}AND l.${AI}),
    h AS (SELECT c.* FROM c CROSS JOIN m ON m.tro = c.tro WHERE c.van >= m.luc)`; // CROSS JOIN: doc lv_cuoc truoc, tra moc theo tro. De SQLite tu chon thi no quet lai ca lv_cuoc cho moi tro (16 giay voi 100.000 dong)
  if (coLive) {
    for (const x of q(`WITH ${LIVE}, v AS (SELECT tro, tile, SUM(dat) d, SUM(tra) t FROM h GROUP BY tro, tile, ban, van) SELECT tro, tile, ${TONG} FROM v GROUP BY tro, tile`).all(ds, ban)) cong(khoaLive(x), x);
    for (const x of q(`WITH ${LIVE} SELECT tro, tile, pid, COUNT(*) n, TOTAL(dat) d FROM h GROUP BY tro, tile, pid`).all(ds, ban)) gop(cua(khoaLive(x)), x);
  }
  // Phong choi chung (dev/phong.js): chi van co MOT nguoi that, con lai la ghe may, moi la an thua voi nha nhu ban mot nguoi. Van tu hai nguoi that
  // thi chip chay giua ho voi nhau (dev/phong-chung.js), gop vao se sai ti le voi nha. nguoi ghi luc chia: xoa tai khoan khong bien van hai nguoi thanh van mot nguoi
  if (q("SELECT 1 FROM pragma_table_info('pb_van') WHERE name = 'nguoi'").get()) {
    const chung = JSON.parse(q('SELECT json FROM config').get().json).tile || {};
    for (const x of q(`WITH ${M}, v AS (SELECT p.tro, n.tile, n.pid, n.dat d, n.tra t FROM pb_van_ng n JOIN pb_van p ON p.van = n.van JOIN m ON m.tro = p.tro
        WHERE p.nguoi = 1 AND n.hoan = 0 AND n.tra IS NOT NULL AND n.luc >= m.luc AND n.${AI}) SELECT tro, tile, pid, ${TONG} FROM v GROUP BY tro, tile, pid`).all(ds)) {
      gop(cong(x.tile === null || x.tile === chung[x.tro] ? x.tro : `${x.tro}:${x.tile}`, x), x); // muc rieng: nhom rieng, cung khoa voi van mot nguoi
    }
  }
  return ra;
}

const phanTram = v => Math.round(v * 1e4) / 100, motLe = v => Math.round(v * 1e3) / 10, ngayCua = t => new Date(t).toLocaleDateString('sv');
function gonDo(x, tu) {
  if (!x || x.n < VAN_IT) return { thieu: 'van' };
  const { tiLe, sai } = uocLuong(x); if (tiLe === null) return { thieu: 'van' };
  const ai = [...x.ai.values()]; // mau so la tong cac phan nguoi: o Casino Live nhieu nguoi chung mot van
  if (ai.length < NGUOI_IT || [0, 1].some(k => ai.reduce((m, a) => Math.max(m, a[k]), 0) > PHAN_MAX * ai.reduce((s, a) => s + a[k], 0))) return { thieu: 'nguoi' };
  const o = { van: Math.floor(x.n / 100) * 100, tu: ngayCua(tu), tiLe: motLe(tiLe) };
  return sai === null ? o : { ...o, khoang: [Math.max(0, Math.floor((tiLe - sai) * 1e3) / 10), Math.ceil((tiLe + sai) * 1e3) / 10] }; // lam tron ra ngoai
}

// Toan bo trang tinh tren mot anh chup co so du lieu. run: hop tro cua sanh (maychoi.js nap), cung cong thuc voi bang cua quan tri
function tinh(q, run, { banThem = {}, luc = Date.now() } = {}) {
  const cfg = JSON.parse(q('SELECT json FROM config').get().json), tile = cfg.tile || {}, phao = cfg.phao || {};
  const J = s => JSON.parse(run(`JSON.stringify(${s})`)), bang = t => { run(`TILE.ap(${JSON.stringify(t)})`); return J('TILE.bang()'); };
  run(`CFG.phao = ${JSON.stringify(phao)}`);
  const goc = bang({}), nay = bang(tile), hu = J('Object.fromEntries(Object.entries(TILE.hu).map(([k, h]) => [k, { n: h.n, x: h.x }]))'), ca = J(`TILE.bangThem(${JSON.stringify(tile)}).ca`), PHAO = J('PHAO_GOC');
  const tro = J('GAMES.filter(g => g.ready).map(g => ({ id: g.id, ten: g.name }))');
/*{DEV*/  if (goc.longhoni) tro.push({ id: 'longhoni', ten: 'Long Hổ Đại Chiến' }); // ban ni rieng, khong nam trong GAMES cua may chu
/*LIVE:}*/  run('TILE.ap({}); CFG.phao = {}');
  const hep = l => { const a = l.map(x => x[1]); return [phanTram(Math.min(...a)), phanTram(Math.max(...a))]; };

  // Lich su: chi ngay, muc cu, muc moi
  const su = {}, moc = {}, them = (id, at, x) => { (su[id] ||= []).push({ at, ngay: ngayCua(at), ...x }); };
  for (const x of q('SELECT at, tro, truoc, sau FROM tile_so ORDER BY id DESC').all()) them(x.tro, x.at, { loai: 'chung', cu: x.truoc, moi: x.sau });
  for (const x of q('SELECT at, khoa, truoc, sau FROM them_so ORDER BY id DESC').all()) {
    const [loai, id, con] = x.khoa.split(':'), cu = JSON.parse(x.truoc), moi = JSON.parse(x.sau);
    if (loai === 'hu') { const g = h => h?.bat ? { n: h.n, x: h.x } : null; if (JSON.stringify(g(cu)) !== JSON.stringify(g(moi))) them(id, x.at, { loai, cu: g(cu), moi: g(moi) }); continue; }
    const c = ca[id]?.ds.find(f => f.id === con); if (c) them(id, x.at, { loai, con: c.ten, cu: cu === null ? null : phanTram(c.m * cu / 1e6), moi: moi === null ? null : phanTram(c.m * moi / 1e6) });
  }
  for (const x of q("SELECT at, tro, truoc, sau FROM sanh_so WHERE tro LIKE 'phao:%' ORDER BY id DESC").all()) {
    const g = s => { const { gia, bat, phi } = JSON.parse(s) ?? PHAO; return { gia, bat, phi }; }, cu = g(x.truoc), moi = g(x.sau);
    if (JSON.stringify(cu) !== JSON.stringify(moi)) them(x.tro.slice(5), x.at, { loai: 'phao', cu, moi }); // doi nhip ban khong doi ti le
  }
  // Chi do cac van bat dau sau lan doi gan nhat, de so do dung la cua muc dang cong bo
  const dau = luc - CUA_SO * NGAY;
  for (const { id } of tro) { su[id]?.sort((a, b) => b.at - a.at); moc[id] = Math.max(dau, ...(su[id] || []).slice(0, 1).map(x => x.at)); }
  const so = doVan(q, moc, banThem);
  // Tro Chu vua mo lai sau khi tu ngung: do rieng cac van tu luc mo lai, chi cho dev/caudao.js. So tren trang cong khai khong doi, van gom ca van cu
  const mocLai = q("SELECT 1 FROM sqlite_master WHERE name = 'ngung_tro'").get() ? Object.fromEntries(q('SELECT tro, mo FROM ngung_tro').all().filter(x => x.mo > moc[x.tro]).map(x => [x.tro, x.mo])) : {};
  const soLai = Object.keys(mocLai).length ? doVan(q, mocLai, banThem) : {}, gop = ({ n = 0, d = 0, t = 0, dd = 0, tt = 0, dt = 0 } = {}) => ({ n, d, t, dd, tt, dt });

  // tho: tong gop chua lam tron va luc doi ti le gan nhat, chi cho dev/caudao.js o may chu; gui() bo di truoc khi tra ra trang
  const thoCua = (id, khoa) => ({ ...gop(so[khoa]), doi: su[id]?.[0].at ?? 0, ...(mocLai[id] && { lai: gop(soLai[khoa]) }) }), tho = Object.fromEntries(tro.map(({ id }) => [id, thoCua(id, id)]));
  // rieng: van o muc rieng, moi (tro, muc) mot nhom kem ti le tra dung luat cua chinh muc do
  // Ban ca: tran lay tu loai tra cao nhat cua chinh nhom do, ca vien thuong lan vien phao; khong lay muc phao cong bo (cao hon muc rieng thi che mat tra cao that, thap hon thi bao oan)
  const phaoCua = (id, muc) => { const p = { ...PHAO, ...phao[id] }; return { muc: hep(muc.map(([m, c]) => ['', Math.min(1, c / 1e6 * p.bat) * m / p.gia])), phi: p.phi }; };
  for (const khoa of Object.keys(so)) {
    const [id, v] = khoa.split(':'), i = JSON.stringify(id); if (v === undefined || !nay[id]) continue;
    const ghi = khoa.slice(id.length + v.length + 2), chinh = ca[id]?.ds.filter(f => tile[`ca:${id}:${f.id}`] !== undefined) ?? [];
    // Me ghi truoc khi co cb.ap.ca: khong biet loai chinh rieng da giam hay cong bao nhieu, lay muc cao nhat duoc phep (99%) de khong ngung oan. Cac me nay het sau CUA_SO ngay
    const loai = ghi ? JSON.parse(ghi) : Object.fromEntries(chinh.map(f => [f.id, f.max])), muc = { ...(v && { [id]: +v }), ...Object.fromEntries(Object.entries(loai).map(([f, c]) => [`ca:${id}:${f}`, c])) };
    const cua = J(`(TILE.ap(${JSON.stringify(muc)}, ${i}), TILE.TRO[${i}].cua())`); run(`TILE.ap({}, ${i})`);
    const ds = ca[id] && J(`TILE.bangThem(${JSON.stringify(muc)}).ca[${i}].ds`), rl = ds?.filter(f => loai[f.id] !== undefined).map(f => ['', f.m * loai[f.id] / 1e6]) ?? [], rieng = rl.length ? hep(rl) : null;
    const so2 = x => String(x).replace('.', ','), ten = (v ? `${so2(v)}%` : 'mặc định') + (!rieng ? '' : ghi ? `, loài chỉnh riêng ${rieng[0] === rieng[1] ? '' : `${so2(rieng[0])}% đến `}${so2(rieng[1])}%` : ', có loài chỉnh riêng');
    (tho[id].rieng ||= []).push({ khoa, ten, muc: hep(cua), ...(ds && { phao: phaoCua(id, ds.map(f => [f.m, loai[f.id] ?? f.chung])) }), ...thoCua(id, khoa) });
  }
  return { luc, tho, khoa: khoaCua(cfg), nguong: VAN_IT, ngay: CUA_SO, tro: tro.map(({ id, ten }) => {
    const c = nay[id], o = { id, ten, chinh: !!c, do: gonDo(so[id], moc[id]), suN: su[id]?.length || 0, su: (su[id] || []).slice(0, DONG_SU).map(({ at: _, ...x }) => x) };
    if (c) Object.assign(o, { muc: hep(c), macDinh: hep(goc[id]), cua: c.map(([t, v]) => [t, phanTram(v)]) });
    if (hu[id]) o.hu = { ...hu[id], them: phanTram(hu[id].x / hu[id].n) };
    if (ca[id]) o.phao = phaoCua(id, ca[id].ds.map(f => [f.m, tile[`ca:${id}:${f.id}`] ?? f.chung]));
    return o;
  }) };
}
const khoaCua = c => JSON.stringify([c.tile || {}, c.phao || {}]);

function gan({ store, Err, pub, cfg }, { giu = GIU, han = HAN } = {}) {
  const file = store.q("SELECT file FROM pragma_database_list WHERE name = 'main'").get().file, { BAN } = require('./naprut.js');
  store.db.exec(CHI_MUC);
  let nho = null, dang = null, luong = null, loiLuc = 0, dong = false;
  const ban = () => new Err(503, 'Đang tính số liệu, đợi một lát rồi tải lại trang.');
  // Moi luc nhieu nhat mot luong; ai hoi trong luc dang tinh thi cho chung
  const chay = () => dang ||= new Promise((ok, loi) => {
    const w = luong = new Worker(__filename, { workerData: { minhBach: file, banThem: BAN } }); let het = false;
    const xong = (fn, v) => { if (het) return; het = true; clearTimeout(hen); fn(v); w.terminate(); };
    const hen = setTimeout(() => xong(loi, new Error('Trang minh bạch tính quá giờ')), han);
    w.on('message', m => m.loi ? xong(loi, new Error(m.loi)) : xong(ok, m.kq)); w.once('error', e => xong(loi, e)); w.once('exit', () => xong(loi, new Error('Luồng trang minh bạch dừng giữa chừng')));
  }).then(kq => { nho = kq; loiLuc = 0; return kq; }, e => { loiLuc = Date.now(); if (!dong) console.error(e); throw ban(); }).finally(() => { dang = luong = null; });
  const gui = ({ khoa: _, tho: __, ...x }) => x, xem = async () => gui(await soDo());
  async function soDo() {
    if (dong) throw ban();
    const now = Date.now(), cu = nho?.khoa === khoaCua(cfg()) && now - nho.luc < CU_NHAT ? nho : null; // vua doi ti le thi khong dua so cu
    if (cu && now - cu.luc < giu) return cu;
    if (!dang && now - loiLuc < NGHI_LOI) { if (cu) return cu; throw ban(); }
    if (cu) { chay().catch(() => {}); return cu; } // qua han mot chut: dua so cu ngay, tinh lai phia sau
    // Ti le doi trong luc dang tinh thi anh chup do da cu: tinh lai, nhieu nhat hai lan
    for (let i = 0; i < 3 && !dong; i++) { const kq = await chay(); if (!dong && kq.khoa === khoaCua(cfg())) return kq; }
    throw ban();
  }
  // Den ti le tra o trang tong quan quan tri: chi doc ket qua da co (dev/caudao.js cho do 2 phut sau khi mo may roi 3 gio mot lan), khong bao gio tu tinh lai.
  // Tro dang lech la dung cac dot canh bao dang mo; nguong, cach chong bao nham o dev/caudao.js
  function denTra() {
    const co = t => store.q('SELECT 1 FROM sqlite_master WHERE name = ?').get(t), ngung = co('ngung_tro') ? store.q('SELECT tro FROM ngung_tro WHERE co IS NOT NULL ORDER BY luc').all().map(x => x.tro) : [];
    if (ngung.length) return { muc: 'do', chu: `${ngung.length} trò đã tự ngừng nhận cược vì trả lệch xa mức công bố:`, tro: ngung };
    const tro = co('cau_dao') ? [...new Set(store.q('SELECT tro FROM cau_dao ORDER BY luc').all().map(x => x.tro.split(':')[0]))] : [];
    if (tro.length) return { muc: 'do', chu: `${tro.length} trò trả lệch xa mức công bố:`, tro };
    if (!nho) return { muc: 'xam', chu: 'Chưa đo xong từ lúc mở máy chủ. Lần đo đầu bắt đầu sau khoảng 2 phút.' };
    if (nho.khoa !== khoaCua(cfg())) return { muc: 'xam', chu: 'Tỉ lệ vừa đổi, chờ lần đo sau.' };
    if (Date.now() - nho.luc > CHAM_DO) return { muc: 'vang', chu: 'Đã hơn 7 giờ chưa đo lại được.' };
    const { khoang, xet } = require('./dev/caudao.js'), ds = nho.tro.map(x => [khoang(x), nho.tho[x.id]]).filter(([k]) => k), du = ds.filter(([k, s]) => xet(s, k) !== null).length;
    return du ? { muc: 'xanh', chu: `${du}/${ds.length} trò đã đủ ván để xét, không trò nào lệch xa mức công bố.` } : { muc: 'xam', chu: 'Chưa trò nào đủ ván để kết luận.' };
  }
  return {
    soDo, denTra, routes: { 'GET /api/minhbach': pub(0, xem) },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, d) => d, // khong con chen nut tren sanh
    dong: () => { dong = true; luong?.terminate(); },
  };
}
module.exports = { gan, tinh, uocLuong, doVan };

// maychoi.js cung nghe lenh cua luong nay, nen viec duoc giao qua workerData chu khong qua tin nhan
if (!isMainThread && workerData?.minhBach) {
  let tra;
  try { const { db, q } = require('./baocao-dev-luong.js').moDoc(workerData.minhBach); try { tra = { kq: tinh(q, require('./maychoi.js').nap(), workerData) }; } finally { db.close(); } }
  catch (e) { tra = { loi: e.stack || String(e) }; }
  parentPort.postMessage(tra);
}
