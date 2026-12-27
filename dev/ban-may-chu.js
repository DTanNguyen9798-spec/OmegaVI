// Chi ban DEV (dev.js goi): so cac ban bai dang choi. Chi giu trong bo nho: tat may chu la het.
// Nguoi da dang nhap: van do MAY CHU giu (choi.js) nen bai, luot va lenh ep deu doc va ap ngay o day; nhip cua trinh duyet chi de biet ban nao dang mo.
//   chia() bo bai da xep cho van moi, buoc() la sap ra, may() nuoc cua ghe quan tri, sau() bai vua ra: choi.js goi trong giao dich cua van
//   Van co nuoc quan tri chon thanh van ep (kb 'epbai') truoc khi nuoc do duoc di: buoc() tra ve { q: [] }, choi.js bo ca van khoi so cuoc, lich su, viec hoc cua may
//   Lieng: ghe may khong co luot, quan tri chon san (b.lg) va buoc() dua vao van luc nguoi choi theo hay to
//   Ghe quan tri "tu danh" toi luot thi van dung lai; nhip tra tiep: true khi di tiep duoc (co nuoc, het gio, tra ghe) va trinh duyet gui viec 'may'
// Khach: van con o trinh duyet cua ho, trinh duyet gui trang thai theo nhip va tu lay lenh (dev/ban.js).
//   Nguoi choi: POST /api/dev/ban/nhip, /api/dev/ban/lay (khong can dang nhap, may chu Dev chi nghe o may nay)
//   Quan tri:   /api/admin/ban/... (can dang nhap quan tri; cookie quan tri chi gui toi /api/admin)
const crypto = require('node:crypto'), B = require('./banbai.js'), { NHIEU, hopLuat } = require('../choi.js');
const { pmEatable, pmDiscards, lgMayTheo } = hopLuat('({ pmEatable, pmDiscards, lgMayTheo })');
const CHO = 20000; // quan tri "tu danh" khong bam gi thi may danh ho nuoc do
const GHE_HET = 15000, BAN_AN = 15000, BAN_HET = 6e5, TOI_DA = 100;

const doiLa = c => [c >> 2 === 12 ? 2 : (c >> 2) + 3, c & 3]; // ma la cua Tien Len -> [bac, chat], nhu tlPair
function boBai() { // bo 52 la xao bang crypto: phan khong bi ep van ngau nhien that
  const d = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) d.push([r, s]);
  for (let i = 51; i; i--) { const j = crypto.randomInt(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

// playerOf(c): nguoi choi dang dang nhap; vanDo(pid, tro): van may chu dang giu (du ca bai up), hay van vua xong; null neu chua co
function taoBan({ audit, Err, pub, nay = Date.now, playerOf = () => null, vanDo = () => null }) {
  const ds = new Map(); // id -> ban. Moi viec deu dong bo nen hai quan tri vao cung luc khong the trung mot ghe
  const loi = (st, m) => { throw new Err(st, m); };
  const admin = fn => ({ role: 'admin', max: 8192, fn });
  const MA = /^[\w-]{8,48}$/;
  function don() {
    const t = nay();
    for (const [id, b] of ds) {
      if (t - b.luc > BAN_HET) ds.delete(id);
      else for (const [i, g] of Object.entries(b.ghe)) if (t - g.luc > GHE_HET || t - b.luc > BAN_AN) { delete b.ghe[i]; boNuoc(b, i); }
    }
  }
  const lay = id => { don(); return typeof id === 'string' && ds.get(id) || loi(404, 'Bàn này không còn nữa.'); };
  const gheCua = (b, ai) => { const i = Object.keys(b.ghe).find(k => b.ghe[k].qt === ai); return i === undefined ? null : +i; };
  const phaiNgoi = (c, id) => { const b = lay(id), i = gheCua(b, c.admin.name); if (i === null) loi(403, 'Bạn chưa ngồi ở bàn này.'); b.ghe[i].luc = nay(); return [b, i]; };
  const KHONG_TAY = 'Nhà cái đánh theo luật cố định, không đánh tay được. Hãy chọn lá sắp ra.';
  const dangEp = b => !!(b.dat || b.rut.length || b.tt?.ep);
  const noiBan = b => `${B.TRO[b.tro].ten}, ${b.nguoi}`;
  const tom = b => ({ ban: b.id, tro: b.tro, ten: B.TRO[b.tro].ten, nguoi: b.nguoi, ep: dangEp(b), ghe: B.TRO[b.tro].may.map(i => ({ i, ten: B.TRO[b.tro].ghe[i], qt: b.ghe[i]?.qt ?? null, tu: !!b.ghe[i]?.tu })) });

  // ----- Van do may chu giu -----
  const cuaNguoi = (pid, tro) => [...ds.values()].filter(b => b.pid === pid && b.tro === tro && nay() - b.luc <= BAN_AN).sort((x, y) => !!Object.keys(y.ghe).length - !!Object.keys(x.ghe).length || y.luc - x.luc)[0]; // ban co quan tri ngoi truoc, roi ban moi nhat: mo ban khac khong ne duoc
  const maVan = g => `${g.van}|${g.buoc}`;
  function dayLen(b, noc, la) { const thieu = B.dayLen(noc, la); b.loi = thieu.length ? `${thieu.map(B.ten).join(' ')} không còn trong nọc` : ''; }
  const nua = (ghe = null) => ({ id: null, kb: 'epbai', q: [], ...ghe });
  // Van sap chia: tra ve bo da xep cho choi.js, null neu quan tri khong dat gi. truoc: ghe di truoc cua van nay
  function chia(pid, tro, truoc) {
    const b = cuaNguoi(pid, tro); if (!b) return null;
    b.nuoc = b.han = null;
    if (tro === 'caothap') { const [c] = b.rut.splice(0, 1); return c ? nua({ q: [c[0] - 2, c[1]] }) : null; }
    const d = b.dat, ke = tro === 'baccarat' ? b.rut.splice(0, 2) : []; b.dat = null;
    if (!d && !ke.length) return null;
    const x = d ? B.chonBai(tro, d.ghe) : { ghe: {} };
    b.loi = x.loi || '';
    return x.loi ? null : nua({ bai: B.chia(tro, x.ghe, boBai(), { first: truoc ?? 0, ke }) });
  }
  // Truoc mot buoc cua van dang do: dua cac la da chon len dau noc, hay tra ve cac so de rut dung la do
  function buoc(pid, tro, g, viec, cuoc) {
    don();
    const b = cuaNguoi(pid, tro); if (!b) return null;
    if (tro === 'lieng') { const t = lgTay(b, maVan(g), viec); if (!t) return null; g.theoTay = t; return { q: [] }; }
    if (!b.rut.length) return coNuoc(b, g) ? { q: [] } : null;
    if (tro === 'xidach') { dayLen(b, g.d, b.rut.splice(0)); return { q: [] }; }
    if (tro === 'phom') { dayLen(b, g.stock, b.rut.splice(0)); return { q: [] }; }
    if (tro === 'caothap' && viec !== 'lay') { const [c] = b.rut.splice(0, 1); return { q: [c[0] - 2, c[1]] }; }
    if (tro === 'pokerdoi' && Array.isArray(cuoc.giu)) { // nhu pdRut: moi la doi rut mot vi tri trong cac la con lai, xep theo thu tu bo
      const con = []; for (let r = 2; r < 15; r++) for (let s = 0; s < 4; s++) if (!g.c.some(y => y[0] === r && y[1] === s)) con.push([r, s]);
      const q = [], thieu = [], muon = b.rut.splice(0, cuoc.giu.filter(x => !x).length);
      for (const giu of cuoc.giu) {
        if (giu) continue;
        let j = -1; while (muon.length && j < 0) { const c = muon.shift(); j = con.findIndex(y => B.khoa(y) === B.khoa(c)); if (j < 0) thieu.push(c); }
        if (j < 0) j = crypto.randomInt(con.length);
        q.push(j); con.splice(j, 1);
      }
      b.loi = thieu.length ? `${thieu.map(B.ten).join(' ')} đã có trong năm lá chia` : '';
      return { q };
    }
    return null;
  }
  // Lieng: nuoc chon san cua cac ghe quan tri dang tu danh, { ghe: true theo, false up }; null neu khong ai chon cho nuoc nay cua nguoi choi
  function lgTay(b, ma, nuoc) {
    if (b.lg?.ma !== ma || (nuoc !== 'theo' && nuoc !== 'to')) return null;
    const l = Object.entries(b.lg.ghe).filter(([i, x]) => b.ghe[i]?.tu && b.ghe[i].qt === x.qt && typeof x[nuoc] === 'boolean');
    return l.length ? Object.fromEntries(l.map(([i, x]) => [i, x[nuoc]])) : null;
  }
  const coNuoc = (b, g) => !!(g.turn && b.ghe[g.turn]?.tu && b.nuoc?.ghe === g.turn && b.nuoc.ma === maVan(g));
  // Nuoc cua ghe may dang toi luot. Khong co quan tri tu danh thi null: may tu di
  function xemMay(b, g) {
    const s = b.ghe[g.turn];
    if (!s?.tu) return null;
    if (coNuoc(b, g)) return b.nuoc;
    return b.han?.ghe === g.turn && nay() >= b.han.den ? null : 'cho';
  }
  function may(pid, tro, g) {
    don();
    const b = cuaNguoi(pid, tro); if (!b) return null;
    let l = xemMay(b, g);
    if (l === b.nuoc && l && !g.sap) l = 'cho'; // quan tri vua ngoi vao va chon trong luc may dang nghi: van chua danh dau ep, doi buoc 'may' ke tiep (qua buoc()) roi moi di
    if (l === 'cho') { if (b.han?.ghe !== g.turn) b.han = { ghe: g.turn, den: nay() + CHO }; } else b.han = b.nuoc = null;
    return l;
  }
  // Chup phan chia(), buoc(), may() se lay di; ham tra ve dat lai nhu cu (lenh bi tu choi, giao dich huy)
  function chup(pid, tro) { const b = cuaNguoi(pid, tro); if (!b) return null; const { dat, loi, nuoc, han } = b, rut = [...b.rut]; return () => Object.assign(b, { dat, loi, nuoc, han, rut }); }
  const sau = (pid, tro, kq, ep) => { const b = cuaNguoi(pid, tro); if (b) b.cuoi = { kq, ep }; };
  // Trang thai ban doc tu van may chu giu; tt: phan trinh duyet gui, chi dung khi van do trinh duyet giu
  function docVan(b) {
    const tro = b.tro, g = vanDo(b.pid, tro), o = { ep: g ? g.sap?.kb === 'epbai' || !!g.ep : !!b.cuoi?.ep, loi: b.loi || '', xong: true, bai: [] };
    if (tro === 'tienlen' || tro === 'demla' || tro === 'samloc') {
      if (!g?.hands) return o;
      const la = l => l.map(doiLa);
      Object.assign(o, { xong: !!g.done, bai: g.hands.map(la), giua: g.table ? la(g.table) : [], luot: g.turn, ma: maVan(g), boLuot: g.passed, noi: g.say || '', phaiBaBich: g.must, ...(tro === 'samloc' && { hoi: g.hoi }) });
    } else if (tro === 'phom') {
      if (!g?.hands) return o;
      Object.assign(o, { xong: !!g.done, bai: g.hands, luot: g.turn, ma: maVan(g), buoc: g.phase, ke: g.done ? [] : g.stock.slice(-6).reverse(), noc: g.stock.length,
        daDanh: g.discards, phom: g.melds, giua: g.last ? [g.last.c] : [], noi: g.last ? `${B.TRO.phom.ghe[g.last.p]} đánh ${B.ten(g.last.c)}` : '',
        an: pmEatable(g), duocDanh: !g.done && g.phase === 'discard' ? pmDiscards(g.hands[g.turn], g.eaten[g.turn]).map(i => g.hands[g.turn][i]) : [] });
    } else if (tro === 'xidach') { if (g?.me) Object.assign(o, { xong: !!g.done, bai: [g.me, g.b], ke: g.done ? [] : g.d.slice(-6).reverse() }); }
    else if (tro === 'maubinh') { if (g?.cai) Object.assign(o, { xong: !!g.done, bai: [g.me, g.cai] }); }
    else if (tro === 'pokerdoi') { if (g?.c) Object.assign(o, { xong: !!g.done, bai: [g.c, []], giu: g.giu }); }
    else if (tro === 'caothap') { if (g?.c) Object.assign(o, { xong: !!g.done, bai: [[g.c], []] }); }
    else if (tro === 'lieng') { if (g?.me) Object.assign(o, { xong: !!g.done, bai: [g.me, ...g.tay], noi: B.lgNoi(g), ...(!g.done && { ma: maVan(g), mayTheo: g.tay.map((h, i) => ['theo', 'to'].map(n => lgMayTheo(h, g.capMay[i + 1], n))) }) }); }
    else if (b.cuoi) { const k = b.cuoi.kq; o.bai = tro === 'baicao' ? [k.me, k.cai] : tro === 'poker' ? [k, []] : tro === 'baccarat' ? [k.p, k.b] : [[k.d], [k.t]]; }
    if (!o.xong && b.han?.ghe === o.luot && b.ghe[o.luot]?.tu) o.han = Math.max(0, b.han.den - nay());
    return o;
  }
  const tuoi = b => { if (b.pid) b.tt = docVan(b); return b; };

  // ----- Phia trinh duyet nguoi choi -----
  // ghe[i].tu: quan tri cam ghe va tu danh; false thi may van danh, quan tri chi xem va chinh bai
  const gheRa = b => Object.fromEntries(Object.entries(b.ghe).map(([i, g]) => [i, { qt: g.qt, tu: g.tu }]));
  // Khach tu khai trang thai ban: cac muc la bai chi giu la that, trang quan tri ve thang ra man hinh
  const dsBai = l => Array.isArray(l) ? l.slice(0, 52).filter(x => B.dsLa([x], 1)) : [], theoGhe = (l, fn) => Array.isArray(l) ? l.slice(0, 4).map(fn) : [];
  const locBai = tt => {
    const o = { ...tt };
    for (const k of ['ke', 'giua', 'duocDanh']) if (k in o) o[k] = dsBai(o[k]);
    for (const k of ['bai', 'daDanh']) if (k in o) o[k] = theoGhe(o[k], dsBai);
    if ('phom' in o) o.phom = theoGhe(o.phom, g => Array.isArray(g) ? g.slice(0, 13).map(dsBai) : []);
    return o;
  };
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
    b.luc = nay(); b.tt = locBai(tt); { const pid = c.body.may === true ? playerOf(c)?.id ?? null : null; if (pid !== b.pid) { Object.assign(b, { dat: null, nuoc: null, han: null, lg: null }); b.rut = []; } b.pid = pid; } tuoi(b); // doi cach giu van thi bo moi lenh cho: khong thi nguoi choi tat co may la doc duoc nuoc, bai quan tri da chon
    b.nguoi = typeof nguoi === 'string' && nguoi ? nguoi.slice(0, 40) : 'Khách';
    const noi = b.tt.noi; if (typeof noi === 'string' && noi && b.nk.at(-1) !== noi.slice(0, 120)) b.nk = [...b.nk, noi.slice(0, 120)].slice(-30);
    if (b.pid) { // van may chu giu: lenh ap ngay trong van, trinh duyet chi can biet khi nao di tiep
      const g = B.TRO[tro].danh && vanDo(b.pid, tro);
      return { ghe: gheRa(b), cho: CHO, nuoc: null, ep: dangEp(b), tiep: !!(g && !g.done && g.turn && xemMay(b, g) !== 'cho') };
    }
    const nuoc = b.nuoc; b.nuoc = null;
    return { ghe: gheRa(b), cho: CHO, nuoc, ep: dangEp(b) };
  }
  // Lay dung mot lan luc trinh duyet sap chia (dat) hoac sap rut (rut)
  function layLenh(c) {
    const b = typeof c.body.ban === 'string' && ds.get(c.body.ban);
    if (!b || b.pid) return {};
    if (c.body.loai === 'lieng') return { theoTay: lgTay(b, c.body.ma, c.body.nuoc) };
    if (c.body.loai === 'chia') { const d = b.dat; b.dat = b.lg = null; return { dat: d?.ghe ?? null }; }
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
    for (const x of ds.values()) { const k = gheCua(x, ai); if (k !== null) { delete x.ghe[k]; boNuoc(x, k); } } // moi nguoi mot ghe
    b.ghe[i] = { qt: ai, luc: nay(), tu: !!t.danh };
    audit(ai, 'Vào bàn (DEV)', `${noiBan(b)}: ghế ${t.ghe[i]}`);
    return { ghe: i };
  }
  function boNuoc(b, i) { if (b.nuoc?.ghe === +i) b.nuoc = null; delete b.lg?.ghe[i]; }
  function ra(c) {
    const b = lay(c.body.ban), i = gheCua(b, c.admin.name);
    if (i !== null) { delete b.ghe[i]; boNuoc(b, i); }
    return {};
  }
  // Cong tac "Tu danh" / "May tu choi"
  function che(c) {
    const [b, i] = phaiNgoi(c, c.body.ban);
    if (typeof c.body.tu !== 'boolean') loi(400, 'Dữ liệu không hợp lệ');
    if (c.body.tu && !B.TRO[b.tro].danh) loi(400, KHONG_TAY);
    b.ghe[i].tu = c.body.tu;
    if (!c.body.tu) boNuoc(b, i);
    return {};
  }
  function xem(c) {
    const id = c.query.get('ban'); if (gheCua(lay(id), c.admin.name) === null) loi(403, 'Bạn không còn ngồi ở bàn này: người chơi đã rời bàn, hoặc bạn đã vào bàn khác.');
    const [b, i] = phaiNgoi(c, id), t = B.TRO[b.tro]; tuoi(b);
    return { ...tom(b), toi: i, tt: b.tt, nk: b.nk, dat: b.dat, rut: b.rut, nuocCho: !!b.nuoc, chon: b.lg && b.lg.ma === b.tt?.ma && b.lg.ghe[i]?.qt === c.admin.name ? { theo: b.lg.ghe[i].theo, to: b.lg.ghe[i].to } : {}, cho: CHO,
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
    if (!B.TRO[b.tro].danh) loi(400, KHONG_TAY);
    if (!b.ghe[i].tu) loi(409, 'Ghế đang để máy tự chơi. Bật "Tự đánh" trước.');
    tuoi(b);
    if (B.TRO[b.tro].datTruoc) { // khi: nuoc cua nguoi choi; viec 'may': bo chon, de may cua ghe quyet
      const { khi } = c.body, ai = c.admin.name;
      if (!['theo', 'to'].includes(khi) || !['theo', 'up', 'may'].includes(viec)) loi(400, 'Nước đi không hợp lệ.');
      if (typeof ma !== 'string' || !b.tt || b.tt.xong || b.tt.ma !== ma) loi(409, 'Ván này đã xong. Chờ người chơi chia ván mới.');
      if (b.lg?.ma !== ma) b.lg = { ma, ghe: {} };
      if (b.lg.ghe[i]?.qt !== ai) b.lg.ghe[i] = { qt: ai };
      b.lg.ghe[i][khi] = viec === 'may' ? undefined : viec === 'theo';
      return {};
    }
    if (!b.tt || b.tt.xong || b.tt.luot !== i || b.tt.ma !== ma) loi(409, 'Chưa tới lượt ghế của bạn, hoặc lượt đã qua.');
    const ok = b.tro === 'samloc' && b.tt.hoi ? viec === 'bao' || viec === 'khong' : b.tro === 'phom' ? viec === 'boc' || viec === 'an' || (viec === 'danh' && B.dsLa(la, 1) && la.length === 1) : viec === 'bo' || (viec === 'danh' && B.dsLa(la, 13) && la.length > 0);
    if (!ok) loi(400, 'Nước đi không hợp lệ.');
    if (b.pid && !NHIEU[b.tro].thay(structuredClone(vanDo(b.pid, b.tro)), { viec, la })) loi(400, 'Nước đó không hợp lệ theo luật.');
    b.nuoc = { ghe: i, ma, viec, la: la ?? null };
    return {};
  }

  return {
    chia, buoc, may, sau, chup,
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
