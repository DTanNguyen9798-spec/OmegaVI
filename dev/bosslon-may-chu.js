// Chi ban DEV: tro Boss Lon (bang loai trong dev/boss-lon.js). Ghi tro vao may ban ca (choi.js banCa), giong Xa Than (dev/xathan-may-chu.js).
// Vung 'bosslon' khong co bang rieng trong g/luoi.js, nen dangKy() chen bang loai bang hopLuat va chi ghi de luLoai() voi id 'bosslon'; cac vung khac giu nguyen.
// Khong sua g/luoi.js, khong doi he so cua loai cu. Ti le tra 95,5% va cong thuc xac suat bat la cua Me Luoi Day (luRoll). dev.js goi dangKy() khi mo may; server.js va goi LIVE khong nap tep nay.
// Phong san chung (boss, mau, ai ha) o duoi: taoPhongBoss, duong GET /api/dev/boss/nghe.
// Khong them vao GAMES cua may chu (xem dev/xathan-may-chu.js). dev.js dua vao troThem de quan tri dong, mo duoc.
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto');
const PHONG_BOSS = require('./phong-boss.js');
const { BOSS_LU_RTP, BOSS_LOAI } = require('./boss-lon.js');
const TRO = { id: 'bosslon', name: 'Boss Lớn' };
const THU_MUC = 'assets/generated/boss';
const HINH = fs.readdirSync(path.join(__dirname, '..', THU_MUC)).filter(f => /\.(webp|json)$/.test(f)); // json: luoi boss (boss-gl.js)
// Ma trinh duyet cua Boss Lon theo thu tu nap: tep nao co trong kho thi phuc vu va chen vao trang (may ve va luoi boss do phan khac them)
const MA = ['phong-boss', 'boss-gl', 'boss-cu-1', 'boss-cu-2', 'boss-cu-3', 'boss-v3-muot', 'boss-v3-may', 'boss-v3-sv', 'bosslon'].filter(n => fs.existsSync(path.join(__dirname, `${n}.js`)));
const SCRIPT = MA.map(n => `<script src="/dev/${n}.js"></script>`).join('');
// Bang quan tri (g/tile.js bangThem) tim hinh loai theo id: assets/generated/<thu>/lop/<id>.webp. Boss khong co lop/ rieng: tro duong dan do ve tep chinh cua loai.
const LOP = Object.fromEntries(BOSS_LOAI.map(f => [`assets/generated/boss/lop/${f.id}.webp`, `assets/generated/${f.nguon}`]));
// Hinh cua tung loai: tep that nam o nguon (co the la thu muc cua tro khac, vi du rongbien/, xathan/); khong sao chep, khong nam trong goi LIVE
const HINH_LOAI = Object.fromEntries(BOSS_LOAI.map(f => [`/dev/boss/${f.hinh}`, `assets/generated/${f.nguon}`]));
const TEP = { ...Object.fromEntries(MA.map(n => [`/dev/${n}.js`, `dev/${n}.js`])), '/dev/bosslon.css': 'dev/bosslon.css', ...Object.fromEntries(HINH.map(n => [`/dev/boss/${n}`, `${THU_MUC}/${n}`])), ...HINH_LOAI, ...Object.fromEntries(Object.entries(LOP).map(([k, v]) => ['/' + k, v])) };
// Bang cho may ban ca: id, ten, he so (m), trong so va so con toi da tren san (chi dung cho ben client, may chu chi can id va m)
const LOAI_CHO = BOSS_LOAI.map(f => ({ id: f.id, name: f.ten, m: f.m, wt: f.wt, max: f.max, len: f.len }));
// Khung hinh cho bang quan tri: tep 1 o (hinh don) co 1 khung; luoi nhieu o bo o cuoi (nhu boss cu)
const SO_KHUNG = f => f.luoi[0] * f.luoi[1] > 1 ? f.luoi[0] * f.luoi[1] - 1 : 1;
function dangKy() {
  const { CA_THEM, hopLuat } = require('../choi.js'), { LUAT } = require('../soi.js');
  if (CA_THEM.has(TRO.id)) return;
  hopLuat(`LU_VUNG.${TRO.id} = { ten: '${TRO.name}', thu: 'boss' }`); // co muc vung de cac ham cu chi doc ten, thu; bang loai do luLoai ben duoi tra ve
  // Khung hinh cho bang quan tri (g/tile.js): [so khung, so cot, trai, tren, rong, cao] tren tep chinh cua loai (bo o cuoi, nhu bo khung cua boss)
  hopLuat(`Object.assign(LU_ANH, ${JSON.stringify(Object.fromEntries(BOSS_LOAI.map(f => [f.id, [SO_KHUNG(f), f.luoi[0], 0, 0, ...f.o]])))})`);
  // Ghi de luLoai chi cho vung boss: tra dung moi loai trong bang, cung he so va trong so khai bao; cac id khac di qua ham cu nhu truoc
  hopLuat(`(() => { const goc = luLoai; luLoai = function (id = luVg) { return id === '${TRO.id}' ? ${JSON.stringify(LOAI_CHO)}.map(f => ({ ...f })) : goc(id); }; })()`);
  hopLuat(`TILE.caThem('${TRO.id}')`); // dang ky muc tra cho TILE.ap (g/tile.js): khong co thi muc rieng cua nguoi choi bi bo qua, ban van 95,5
  // Muc dan rieng cua Boss Lon (5 muc moi sanh, dev/phong-boss.js): chi doi danh sach muc may chu nhan cho vung nay
  hopLuat(`(() => { const goc = luSanhDs; luSanhDs = function () { return luVg === '${TRO.id}' ? ${JSON.stringify(PHONG_BOSS.SANH)} : goc(); }; })()`);
  CA_THEM.add(TRO.id);
  LUAT[TRO.id] = [Math.max(...BOSS_LOAI.map(f => f.m))]; // soi.js: thang cao nhat mot van = he so cao nhat cua bang
}
// ----- Phong san boss: moi sanh cuoc mot phong (dev/phong-boss.js), phat qua SSE nhu live.js. Khong dung chip: chip chi doi trong choi.js banCa -----
const GIU_NHIP = 60000; // phong trong qua 60 giay thi ngung nhip (mau boss van giu)
const NHO_CHET = 20000; // so ma boss da chet con nho (moi ban ghi vai chuc byte; boss chet thua hon 1 con moi vai giay nen du nhieu gio)
function taoPhongBoss({ Err, player, playerOf, publicCfg = () => ({ off: [] }), nay = Date.now, rnd01 = () => crypto.randomInt(2 ** 30) / 2 ** 30, nhipMs = 250 }) {
  let so = nay(), noi = 0, dung = false; // ma boss: duy nhat qua moi phong va ca lan chay lai may chu
  const phongs = new Map(), sanhs = PHONG_BOSS.SANH.map(s => ({ id: s.id, muc: s.muc[0], ds: [...s.muc] }));
  const daChet = new Map(); // cid -> { ca, ds: muc dan cua phong }
  const ghiChet = (cid, ca, ds) => { daChet.set(cid, { ca, ds }); if (daChet.size > NHO_CHET) daChet.delete(daChet.keys().next().value); };
  const loai = BOSS_LOAI.map(f => ({ id: f.id, m: f.m, dat: f.dat, sieu: f.sieu, nen: f.canh === 'vang' || f.canh === 'tuyet' ? 'lua' : f.canh })); // canh vang (2 boss) va tuyet (3 boss) it con: gop dot voi canh lua cho san khong thua
  const goi = (ten, d) => `event: ${ten}\ndata: ${JSON.stringify(d)}\n\n`;
  const ghi = (k, chu) => { if (k.res.writableEnded || k.res.destroyed) return; if (k.res.writableLength > 1e6) return void k.res.destroy(); k.res.write(chu); }; // may nghe qua cham: ngat, noi lai se nhan 'chup'
  function lay(id) {
    let P = phongs.get(id);
    if (P) return P;
    const s = sanhs.find(x => x.id === id);
    if (!s) return null;
    P = { id, mucDs: s.ds, ds: new Set(), nhip: null, vang: 0, bangLuc: 0, muc: new Map(), ban: new Map() }; // muc: ten -> muc dan vien gan nhat; ban: loat vua ban, cho gui
    P.phong = PHONG_BOSS.taoPhong({ loai, rnd01, nay, sanh: sanhs.indexOf(s), cidMoi: () => ++so, khiChet: (cid, ca) => ghiChet(cid, ca, s.ds), phat: (ten, d) => { const chu = goi(ten, d); for (const k of P.ds) ghi(k, chu); } });
    phongs.set(id, P);
    return P;
  }
  const soNguoi = P => new Set([...P.ds].map(k => k.pid)).size;
  function roi(P, k) { if (P.ds.delete(k)) { noi--; clearInterval(k.nhip); if (!P.ds.size) P.vang = nay(); } }
  // Nguoi that dang trong phong, de may khac ve sung cua ho: chi [ten hien thi, so sung 0-9] (toi da 12). Khong co ma tai khoan, khong co so du
  const dsNguoi = P => [...new Set([...P.ds].map(k => k.ten))].slice(0, 12).map(ten => [ten, PHONG_BOSS.sungCua(P.muc.get(ten) ?? P.mucDs[0])]);
  // Vien vua tinh cua mot nguoi: gom ca loat roi bao nguoi KHAC trong phong (chi de ve dan): [ten, so sung, ma boss, so vien]
  function baoBan(P, ten, muc, cid) {
    P.muc.set(ten, muc);
    if (!P.ban.size) queueMicrotask(() => {
      for (const [ai, sung, ma, n] of P.ban.values()) { const chu = goi('ban', [ai, sung, ma, n]); for (const k of P.ds) if (k.ten !== ai) ghi(k, chu); }
      P.ban.clear();
    });
    const khoa = `${ten} ${cid} ${muc}`, x = P.ban.get(khoa);
    if (x) x[3]++; else P.ban.set(khoa, [ten, PHONG_BOSS.sungCua(muc), cid, 1]);
  }
  function chay(P) {
    if (P.nhip) return;
    P.nhip = setInterval(() => {
      try {
        const t = nay();
        if (!P.ds.size && t - P.vang >= GIU_NHIP) { clearInterval(P.nhip); P.nhip = null; P.phong.xoaBang(); return; }
        P.phong.nhip(t);
        if (t - P.bangLuc < 1000 || !P.ds.size) return;
        P.bangLuc = t; const chung = { nay: t, may: P.phong.soMay(), nguoi: soNguoi(P), ng: dsNguoi(P), ds: P.phong.bang() };
        const x = P.phong.xepHang(), cua = (ds, ten) => { const i = ds.findIndex(d => d[0] === ten); return i < 0 ? [0, 0] : [i + 1, ds[i][1]]; }; // [hang, chip]
        chung.xh = { st: x.st.slice(0, 30), th: x.th.slice(0, 30) };
        for (const k of P.ds) ghi(k, goi('bang', { ...chung, toi: P.phong.stCua(k.ten), toiXh: { st: cua(x.st, k.ten), th: cua(x.th, k.ten) } }));
      } catch (e) { console.error('boss', e); }
    }, nhipMs);
    P.nhip.unref?.();
  }
  function nghe(c) {
    if (publicCfg().off.includes(TRO.id)) throw new Err(403, 'Trò này đang tạm đóng.');
    const P = lay(c.query.get('phong') || sanhs[0].id);
    if (!P) throw new Err(404, 'Không có phòng này.');
    const p = c.player, res = c.res;
    let cua = 0; for (const x of phongs.values()) for (const k of x.ds) if (k.pid === p.id) cua++;
    if (cua >= 6) throw new Err(429, 'Bạn đang mở quá nhiều phòng Boss.');
    if (noi >= 3000 || dung) throw new Err(503, 'Phòng Boss đang đầy, thử lại sau.');
    P.phong.nhip(nay()); // boss het duong trong luc phong ngu thi roi san truoc khi chup
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    const k = { res, c, pid: p.id, ten: p.name };
    P.ds.add(k); noi++;
    res.on('close', () => roi(P, k)); res.on('error', () => {});
    // Nhip 15 giay: kem gio may chu, va ngat nguoi het phien, bi khoa hay tro vua dong
    k.nhip = setInterval(() => {
      if (playerOf(k.c)?.id !== k.pid || publicCfg().off.includes(TRO.id)) { ghi(k, goi('het', {})); k.res.end(); return roi(P, k); }
      ghi(k, goi('nhip', { nay: nay() }));
    }, 15000);
    k.nhip.unref?.();
    ghi(k, `retry:${1000 + Math.floor(Math.random() * 2000)}\n${goi('chup', { ...P.phong.chup(), phong: P.id, ten: p.name, nguoi: soNguoi(P), ng: dsNguoi(P) })}`);
    chay(P);
  }
  // choi.js banCa hoi truoc khi boc so: 'song' (con song, tren san hay da roi san), 'chet', hay null (ma la, da quen, sai loai, boss cua sanh khac: choi.js tu choi ca loat, khong tru chip)
  const tim = cid => { for (const P of phongs.values()) { const b = P.phong.conSong(cid); if (b) return [P, b]; } return null; };
  function xet(cid, ca, muc) {
    const s = tim(cid);
    if (s) return s[1].f.id === ca && s[0].mucDs.includes(muc) ? 'song' : null;
    const c = daChet.get(cid);
    return c && c.ca === ca && c.ds.includes(muc) ? 'chet' : null;
  }
  return {
    routes: { 'GET /api/dev/boss/nghe': player(0, nghe) },
    xet,
    cauMat: 'Boss này không còn trong phòng. Chờ sân cập nhật rồi bắn tiếp.',
    // Goi SAU khi giao dich da ghi. p: co may ha cua vien nay; muc: chip cua vien; trung: may chu da boc trung; thang: chip tra
    vien: (cid, p, ten, muc, trung, thang) => {
      const P = tim(cid)?.[0];
      if (!P) return null;
      if ([...P.ds].some(k => k.ten === ten)) baoBan(P, ten, muc, cid);
      return P.phong.vien(cid, p, ten, muc, trung, thang) ?? null;
    },
    phong: id => lay(id)?.phong,
    dong() { dung = true; for (const P of phongs.values()) { clearInterval(P.nhip); P.nhip = null; for (const k of P.ds) { clearInterval(k.nhip); k.res.end(); } P.ds.clear(); } noi = 0; },
  };
}
module.exports = { SCRIPT, taoPhongBoss, TEP, TRO, dangKy, BOSS_LU_RTP, LOAI_CHO, HINH, LOP };
