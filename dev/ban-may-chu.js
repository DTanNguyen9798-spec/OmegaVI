// Chi ban DEV (dev.js goi): so cac ban bai dang choi. Van bai chay o trinh duyet nguoi choi, nen trinh duyet do gui trang
// thai len day theo nhip va nhan lai lenh cua quan tri. Chi giu trong bo nho: tat may chu la het.
//   Nguoi choi: POST /api/dev/ban/nhip, /api/dev/ban/lay (khong can dang nhap, may chu Dev chi nghe o may nay)
//   Quan tri:   /api/admin/ban/... (can dang nhap quan tri; cookie quan tri chi gui toi /api/admin)
const B = require('./banbai.js');
const CHO = 20000; // quan tri "tu danh" khong bam gi thi may danh ho nuoc do
const GHE_HET = 15000, BAN_AN = 15000, BAN_HET = 6e5, TOI_DA = 100;

function taoBan({ audit, Err, pub, nay = Date.now }) {
  const ds = new Map(); // id -> ban. Moi viec deu dong bo nen hai quan tri vao cung luc khong the trung mot ghe
  const loi = (st, m) => { throw new Err(st, m); };
  const admin = fn => ({ role: 'admin', max: 8192, fn });
  const MA = /^[\w-]{8,48}$/;
  function don() {
    const t = nay();
    for (const [id, b] of ds) {
      if (t - b.luc > BAN_HET) ds.delete(id);
      else for (const [i, g] of Object.entries(b.ghe)) if (t - g.luc > GHE_HET || t - b.luc > BAN_AN) delete b.ghe[i];
    }
  }
  const lay = id => { don(); return typeof id === 'string' && ds.get(id) || loi(404, 'Bàn này không còn nữa.'); };
  const gheCua = (b, ai) => { const i = Object.keys(b.ghe).find(k => b.ghe[k].qt === ai); return i === undefined ? null : +i; };
  const phaiNgoi = (c, id) => { const b = lay(id), i = gheCua(b, c.admin.name); if (i === null) loi(403, 'Bạn chưa ngồi ở bàn này.'); b.ghe[i].luc = nay(); return [b, i]; };
  const dangEp = b => !!(b.dat || b.rut.length || b.tt?.ep);
  const noiBan = b => `${B.TRO[b.tro].ten}, ${b.nguoi}`;
  const tom = b => ({ ban: b.id, tro: b.tro, ten: B.TRO[b.tro].ten, nguoi: b.nguoi, ep: dangEp(b), ghe: B.TRO[b.tro].may.map(i => ({ i, ten: B.TRO[b.tro].ghe[i], qt: b.ghe[i]?.qt ?? null, tu: !!b.ghe[i]?.tu })) });

  // ----- Phia trinh duyet nguoi choi -----
  function nhip(c) {
    const { ban, tro, tt, nguoi } = c.body;
    if (typeof ban !== 'string' || !MA.test(ban) || typeof tro !== 'string' || !Object.hasOwn(B.TRO, tro) || !tt || typeof tt !== 'object') loi(400, 'Dữ liệu không hợp lệ');
    don();
    let b = ds.get(ban);
    if (b && b.tro !== tro) loi(400, 'Dữ liệu không hợp lệ');
    if (!b) {
      if (ds.size >= TOI_DA) ds.delete([...ds].sort((x, y) => x[1].luc - y[1].luc)[0][0]);
      ds.set(ban, b = { id: ban, tro, ghe: {}, dat: null, rut: [], nuoc: null, nk: [] });
    }
    b.luc = nay(); b.tt = tt;
    b.nguoi = typeof nguoi === 'string' && nguoi ? nguoi.slice(0, 40) : 'Khách';
    if (typeof tt.noi === 'string' && tt.noi && b.nk.at(-1) !== tt.noi.slice(0, 120)) b.nk = [...b.nk, tt.noi.slice(0, 120)].slice(-30);
    const nuoc = b.nuoc; b.nuoc = null;
    // ghe[i].tu: quan tri cam ghe va tu danh; false thi may van danh, quan tri chi xem va chinh bai
    return { ghe: Object.fromEntries(Object.entries(b.ghe).map(([i, g]) => [i, { qt: g.qt, tu: g.tu }])), cho: CHO, nuoc, ep: dangEp(b) };
  }
  // Lay dung mot lan luc trinh duyet sap chia (dat) hoac sap rut (rut)
  function layLenh(c) {
    const b = typeof c.body.ban === 'string' && ds.get(c.body.ban);
    if (!b) return {};
    if (c.body.loai === 'chia') { const d = b.dat; b.dat = null; return { dat: d?.ghe ?? null }; }
    if (c.body.loai === 'rut') { const n = Number.isInteger(c.body.n) && c.body.n > 0 ? Math.min(c.body.n, 8) : 8; return { rut: b.rut.splice(0, n) }; }
    return {};
  }

  // ----- Phia quan tri -----
  function vao(c) {
    const b = lay(c.body.ban), ai = c.admin.name, t = B.TRO[b.tro];
    let i = gheCua(b, ai);
    if (i !== null) { b.ghe[i].luc = nay(); return { ghe: i }; }
    i = t.may.find(k => !b.ghe[k]);
    if (i === undefined) loi(409, 'Các máy trong phòng đã đầy.');
    for (const x of ds.values()) { const k = gheCua(x, ai); if (k !== null) delete x.ghe[k]; } // moi nguoi mot ghe
    b.ghe[i] = { qt: ai, luc: nay(), tu: !!t.danh };
    audit(ai, 'Vào bàn (DEV)', `${noiBan(b)}: ghế ${t.ghe[i]}`);
    return { ghe: i };
  }
  function ra(c) {
    const b = lay(c.body.ban), i = gheCua(b, c.admin.name);
    if (i !== null) { delete b.ghe[i]; if (b.nuoc?.ghe === i) b.nuoc = null; }
    return {};
  }
  // Cong tac "Tu danh" / "May tu choi"
  function che(c) {
    const [b, i] = phaiNgoi(c, c.body.ban);
    if (typeof c.body.tu !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
    if (c.body.tu && !B.TRO[b.tro].danh) loi(400, 'Nhà cái đánh theo luật cố định, không đánh tay được. Hãy chọn lá sắp ra.');
    b.ghe[i].tu = c.body.tu;
    if (!c.body.tu && b.nuoc?.ghe === i) b.nuoc = null;
    return {};
  }
  function xem(c) {
    const [b, i] = phaiNgoi(c, c.query.get('ban')), t = B.TRO[b.tro];
    return { ...tom(b), toi: i, tt: b.tt, nk: b.nk, dat: b.dat, rut: b.rut, nuocCho: !!b.nuoc, cho: CHO,
      info: { ghe: t.ghe, may: t.may, la: t.la, rut: t.rut ?? null, danh: !!t.danh, mau: Object.fromEntries(Object.entries(t.mau).map(([k, v]) => [k, v[0]])) } };
  }
  function dat(c) {
    const [b] = phaiNgoi(c, c.body.ban), yc = c.body.ghe, t = B.TRO[b.tro];
    if (yc === null) { b.dat = null; b.rut = []; audit(c.admin.name, 'Bỏ ép bài (DEV)', noiBan(b)); return {}; }
    const thu = B.chonBai(b.tro, yc); // thu truoc de bao loi ngay; mau duoc chon lai luc chia
    if (thu.loi) loi(400, thu.loi);
    b.dat = { ghe: yc, qt: c.admin.name };
    audit(c.admin.name, 'Ép bài ván sau (DEV)', `${noiBan(b)}: ${Object.entries(yc).map(([i, v]) => `${t.ghe[i]}: ${v.mau ? t.mau[v.mau][0] : v.la.map(B.ten).join(' ')}`).join('; ')}`);
    return {};
  }
  function rut(c) {
    const [b] = phaiNgoi(c, c.body.ban), t = B.TRO[b.tro], la = c.body.la;
    if (!t.rut) loi(400, 'Trò này không bốc hay rút giữa ván.');
    if (!B.dsLa(la, 8)) loi(400, 'Chọn tối đa 8 lá, không trùng nhau.');
    b.rut = la;
    audit(c.admin.name, 'Chọn lá sắp ra (DEV)', `${noiBan(b)}: ${la.map(B.ten).join(' ') || 'bỏ chọn'}`);
    return {};
  }
  // Danh thay may: chi nguoi ngoi dung ghe dang toi luot, dang "tu danh", va chi cho dung the bai dang xem (ma)
  function nuoc(c) {
    const [b, i] = phaiNgoi(c, c.body.ban), { ma, viec, la } = c.body;
    if (!B.TRO[b.tro].danh) loi(400, 'Nhà cái đánh theo luật cố định, không đánh tay được. Hãy chọn lá sắp ra.');
    if (!b.ghe[i].tu) loi(409, 'Ghế đang để máy tự chơi. Bật "Tự đánh" trước.');
    if (!b.tt || b.tt.xong || b.tt.luot !== i || b.tt.ma !== ma) loi(409, 'Chưa tới lượt ghế của bạn, hoặc lượt đã qua.');
    const ok = b.tro === 'phom' ? viec === 'boc' || viec === 'an' || (viec === 'danh' && B.dsLa(la, 1) && la.length === 1) : viec === 'bo' || (viec === 'danh' && B.dsLa(la, 13) && la.length > 0);
    if (!ok) loi(400, 'Nước đi không hợp lệ.');
    b.nuoc = { ghe: i, ma, viec, la: la ?? null };
    return {};
  }

  return {
    routes: {
      'POST /api/dev/ban/nhip': pub(65536, nhip),
      'POST /api/dev/ban/lay': pub(1024, layLenh),
      'GET /api/admin/ban/ds': admin(() => { don(); return { list: [...ds.values()].filter(b => nay() - b.luc <= BAN_AN).map(tom) }; }),
      'POST /api/admin/ban/vao': admin(vao),
      'POST /api/admin/ban/ra': admin(ra),
      'POST /api/admin/ban/che': admin(che),
      'GET /api/admin/ban/xem': admin(xem),
      'POST /api/admin/ban/dat': admin(dat),
      'POST /api/admin/ban/rut': admin(rut),
      'POST /api/admin/ban/nuoc': admin(nuoc),
    },
  };
}
module.exports = { taoBan, CHO };
