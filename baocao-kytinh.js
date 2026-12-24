// Phep tinh so ky (thang, quy, nam, tuy chon), phan tich nhieu chieu va du bao cho Bao cao toan trang (baocao-dev.js, chi DEV).
// Ham thuan. Ngay la chuoi 'YYYY-MM-DD' theo gio may chu, cong tru o 12 gio UTC nen khong phu thuoc mui gio.
// Don vi la chip. Khong co tien.
const BC = require('./baocao-tinh.js');
const { cong, soNgay, dsNgay, kyTruoc } = BC;

const so2 = n => String(n).padStart(2, '0');
const cuoiThang = (y, m) => new Date(Date.UTC(y, m, 0, 12)).toISOString().slice(0, 10); // m: 1..12
// Ky lich chua ngay moc: thang, quy, nam
function ky(kieu, moc) {
  const y = +moc.slice(0, 4), m = +moc.slice(5, 7);
  if (kieu === 'nam') return { tu: `${y}-01-01`, den: `${y}-12-31`, ten: `Năm ${y}` };
  if (kieu === 'quy') { const q = Math.ceil(m / 3); return { tu: `${y}-${so2(q * 3 - 2)}-01`, den: cuoiThang(y, q * 3), ten: `Quý ${q}/${y}` }; }
  if (kieu === 'tuan') { const t = cong(moc, -((thu(moc) + 6) % 7)); return { tu: t, den: cong(t, 6), ten: `Tuần ${t.slice(8)}/${t.slice(5, 7)}` }; }
  if (kieu === 'ngay') return { tu: moc, den: moc, ten: `${moc.slice(8)}/${moc.slice(5, 7)}` };
  return { tu: `${y}-${so2(m)}-01`, den: cuoiThang(y, m), ten: `Tháng ${m}/${y}` };
}
const thu = d => new Date(`${d}T12:00:00Z`).getUTCDay(); // 0: chu nhat
const lienTruoc = (kieu, k) => ky(kieu, cong(k.tu, -1));
const namTruoc = (kieu, k) => ky(kieu, `${+k.tu.slice(0, 4) - 1}${k.tu.slice(4, 7)}-01`);

// Hai ky de so. a, b: ky lich day du. ha: phan da toi cua ky nay. hb: phan cung so ngay cua ky truoc (ca ky neu ky nay da xong)
function haiKy({ kieu, moc, sanh = 'truoc', tu, den, tu2, den2 }, homNay) {
  let a, b;
  if (kieu === 'tuy') {
    a = { tu, den, ten: 'Kỳ chọn' };
    const [x, y] = tu2 && den2 ? [tu2, den2] : kyTruoc(tu, den);
    b = { tu: x, den: y, ten: 'Kỳ so sánh' };
  } else { a = ky(kieu, moc); b = sanh === 'namtruoc' && kieu !== 'nam' ? namTruoc(kieu, a) : lienTruoc(kieu, a); }
  const xong = a.den < homNay, ha = { tu: a.tu, den: a.den > homNay ? homNay : a.den };
  let hb = { tu: b.tu, den: b.den };
  if (kieu !== 'tuy' && !xong && ha.den >= ha.tu) { const d = cong(b.tu, soNgay(ha.tu, ha.den) - 1); if (d < b.den) hb.den = d; }
  return { a, b, ha, hb, xong, cungKy: hb.den !== b.den };
}

// Khoang [tu, den] co du lieu toi muc nao. batDau: ngay som nhat co so (null: chua co gi)
function phu(tu, den, batDau, homNay) {
  if (tu > homNay) return 'tuonglai';
  if (!batDau || den < batDau) return 'khong';
  return tu < batDau ? 'motphan' : 'du';
}
// Chenh lech nay so voi truoc. pt null khi ky truoc bang 0 hoac thieu
function gap(nay, truoc) {
  if (nay == null || truoc == null) return { gap: null, pt: null, ly: 'thieu' };
  return { gap: nay - truoc, pt: truoc ? (nay - truoc) / Math.abs(truoc) : null, ly: truoc ? '' : 'truoc0' };
}

// data: { nguoi: [{day,pid,dat,tra,van}], tro: [{day,tro,dat,tra,van}], nguon: [{day,nguon,vao,ra}], gio: [{day,gio,dat,van}], moi: [{day,pid}], ten: {pid: ten}, batDau }
const trong = (l, tu, den) => l.filter(x => x.day >= tu && x.day <= den);
const tong = (l, k) => l.reduce((s, x) => s + (x[k] || 0), 0);
const CHI_SO = ['dat', 'tra', 'giu', 'phat', 'thu', 'van', 'choi', 'moi', 'tbNguoi'];
function chiSo(data, tu, den) {
  const tro = trong(data.tro, tu, den), ng = trong(data.nguon, tu, den), choi = new Set(trong(data.nguoi, tu, den).map(x => x.pid)).size;
  const dat = tong(tro, 'dat'), tra = tong(tro, 'tra');
  return { dat, tra, giu: dat - tra, phat: tong(ng, 'vao'), thu: tong(ng, 'ra'), van: tong(tro, 'van'), choi, moi: trong(data.moi, tu, den).length, tbNguoi: choi ? dat / choi : null };
}

// Gop theo khoa roi ghep hai ky
function ghep(la, lb, khoa, cot) {
  const gop = l => { const m = new Map(); for (const x of l) { const k = khoa(x); let o = m.get(k); if (!o) m.set(k, o = Object.fromEntries(cot.map(c => [c, 0]))); for (const c of cot) o[c] += x[c] || 0; } return m; };
  const a = gop(la), b = gop(lb), rong = Object.fromEntries(cot.map(c => [c, 0]));
  return [...new Set([...a.keys(), ...b.keys()])].map(k => ({ k, a: a.get(k) || rong, b: b.get(k) || rong }));
}

function soKy(data, o, homNay) {
  const k = haiKy(o, homNay), { ha, hb, b } = k;
  const phuA = phu(ha.tu, ha.den, data.batDau, homNay), phuB = phu(hb.tu, hb.den, data.batDau, homNay), phuCa = phu(b.tu, b.den, data.batDau, homNay);
  const co = p => p === 'du' || p === 'motphan';
  const A = co(phuA) ? chiSo(data, ha.tu, ha.den) : null, B = co(phuB) ? chiSo(data, hb.tu, hb.den) : null, Bca = co(phuCa) ? chiSo(data, b.tu, b.den) : null;
  const bang = CHI_SO.map(c => ({ c, a: A ? A[c] : null, b: B ? B[c] : null, ca: Bca ? Bca[c] : null, ...gap(A?.[c], B?.[c]) }));
  const cat = (l, x) => trong(l, x.tu, x.den), ab = l => [A ? cat(l, ha) : [], B ? cat(l, hb) : []];
  const dong = x => ({ ...x, ...gap(A ? x.a.dat : null, B ? x.b.dat : null) });
  const tro = ghep(...ab(data.tro), x => x.tro, ['dat', 'tra', 'van']).map(dong).sort((x, y) => y.a.dat - x.a.dat);
  const nguoi = ghep(...ab(data.nguoi), x => x.pid, ['dat', 'tra', 'van']).map(dong).sort((x, y) => y.a.dat - x.a.dat || y.b.dat - x.b.dat).slice(0, 30).map(x => ({ ...x, ten: data.ten[x.k] ?? `#${x.k}` }));
  const nguon = ghep(...ab(data.nguon), x => x.nguon, ['vao', 'ra']).map(x => ({ ...x, ...gap(A ? x.a.vao : null, B ? x.b.vao : null) })).sort((x, y) => y.a.vao - x.a.vao);
  const thuTrongTuan = ghep(...ab(data.tro), x => thu(x.day), ['dat', 'tra', 'van']).map(dong).sort((x, y) => (x.k + 6) % 7 - (y.k + 6) % 7);
  const gio = ghep(...ab(data.gio), x => x.gio, ['dat', 'van']).map(dong).sort((x, y) => x.k - y.k);
  // Nguoi moi (dang ky trong chinh ky do) va nguoi cu
  const nhomCua = x => { if (!x) return []; const l = cat(data.nguoi, x), moi = new Set(cat(data.moi, x).map(m => m.pid)); return l.map(r => ({ ...r, nhom: moi.has(r.pid) ? 'moi' : 'cu' })); };
  const nhom = ghep(nhomCua(A && ha), nhomCua(B && hb), x => x.nhom, ['dat', 'tra', 'van']).map(dong).sort((x, y) => x.k < y.k ? -1 : 1);
  return { ...k, phuA, phuB, phuCa, ngayA: Math.max(0, soNgay(ha.tu, ha.den)), ngayB: soNgay(hb.tu, hb.den), bang, tro, nguoi, nguon, thu: thuTrongTuan, gio, nhom };
}

// Duong xu huong theo ngay, tuan, thang, quy, nam. % chi tinh giua hai cot da tron ky va du du lieu
function xuHuong(data, buoc, tu, den, homNay) {
  const cot = [];
  for (let k = ky(buoc, tu); k.tu <= den && k.tu <= homNay && cot.length < 400; k = ky(buoc, cong(k.den, 1))) cot.push(k);
  let truoc = null;
  return cot.map(k => {
    const p = phu(k.tu, k.den > homNay ? homNay : k.den, data.batDau, homNay), tron = k.den < homNay && p === 'du';
    const x = p === 'du' || p === 'motphan' ? chiSo(data, k.tu, k.den) : null;
    const pt = tron && truoc ? Object.fromEntries(CHI_SO.map(c => [c, gap(x[c], truoc[c]).pt])) : null;
    truoc = tron ? x : null;
    return { ten: k.ten, tu: k.tu, den: k.den, phu: p, tron, so: x, pt };
  });
}

// ---- Du bao ----
const IT_NHAT = 14, TOI_DA_NGAY = 180;
const tb = l => l.reduce((s, x) => s + x, 0) / l.length;
// Mo hinh tu chuoi ngay y (ngay dau la dauThu). Tu 28 ngay: duong thang + lech theo thu; duoi do: trung binh 14 ngay cuoi
function moHinh(y, dauThu) {
  const n = y.length;
  if (n < 28) { const m = tb(y.slice(-14)); return { kieu: 'trungbinh', f: () => m, du: y.slice(-14).map(v => v - m) }; }
  const mx = (n - 1) / 2, my = tb(y);
  let tu = 0, mau = 0; y.forEach((v, i) => { tu += (i - mx) * (v - my); mau += (i - mx) ** 2; });
  const b = tu / mau, a = my - b * mx, lech = Array.from({ length: 7 }, () => []);
  y.forEach((v, i) => lech[(dauThu + i) % 7].push(v - a - b * i));
  const mua = lech.map(l => l.length ? tb(l) : 0), f = i => a + b * i + mua[(dauThu + i) % 7];
  return { kieu: 'xuhuong', f, du: y.map((v, i) => v - f(i)), doc: b };
}
// y: so tung ngay da tron (den hom qua). h: so ngay du bao tiep theo. am: chi so co the am
function duBao(y, dauThu, h, am = false) {
  if (y.length > TOI_DA_NGAY) { dauThu = (dauThu + y.length - TOI_DA_NGAY) % 7; y = y.slice(-TOI_DA_NGAY); }
  const n = y.length, coSo = y.filter(v => v).length;
  if (n < IT_NHAT) return { du: false, ly: `Chưa đủ dữ liệu: cần ít nhất ${IT_NHAT} ngày đã trọn, mới có ${n}.` };
  if (coSo < 7) return { du: false, ly: `Chưa đủ dữ liệu: chỉ có ${coSo} ngày khác 0.` };
  if (h > n) return { du: false, ly: `Mốc ${h} ngày dài hơn số ngày có dữ liệu (${n}), không dự báo.` };
  const chan = v => am ? v : Math.max(0, v), m = moHinh(y, dauThu), ngay = Array.from({ length: h }, (_, i) => chan(m.f(n + i))), tongDb = ngay.reduce((s, v) => s + v, 0);
  // Thu lai: giau nhung ngay cuoi, du bao tu phan con lai roi so
  const giau = Math.min(14, Math.max(3, Math.floor(n / 4))), t = moHinh(y.slice(0, -giau), dauThu), that = y.slice(-giau);
  const mauSo = that.reduce((s, v) => s + Math.abs(v), 0), saiSo = mauSo ? that.reduce((s, v, i) => s + Math.abs(v - chan(t.f(n - giau + i))), 0) / mauSo : null;
  let muc = saiSo == null || n < 28 || saiSo > .4 ? 0 : n >= 56 && saiSo <= .2 ? 2 : 1;
  if (h > n / 2) muc = Math.max(0, muc - 1);
  const sd = Math.sqrt(m.du.reduce((s, v) => s + v * v, 0) / Math.max(1, m.du.length - 1)), bien = 1.28 * sd * Math.sqrt(h);
  return { du: true, kieu: m.kieu, n, ngay, sd, tong: tongDb, thap: chan(tongDb - bien), cao: tongDb + bien, saiSo, giau, tin: ['Thấp', 'Trung bình', 'Cao'][muc] };
}

// Chuoi ngay da tron cua mot chi so, tu ngay co du lieu toi hom qua
function chuoiNgay(data, c, homNay) {
  if (!data.batDau || data.batDau >= homNay) return { dau: homNay, y: [] };
  const ds = dsNgay(data.batDau, cong(homNay, -1)).slice(-TOI_DA_NGAY), v = new Map(ds.map(d => [d, 0])), them = (d, x) => { if (v.has(d)) v.set(d, v.get(d) + x); };
  if (c === 'choi') { const thay = new Set(); for (const x of data.nguoi) if (!thay.has(x.day + '|' + x.pid)) { thay.add(x.day + '|' + x.pid); them(x.day, 1); } }
  else if (c === 'moi') for (const x of data.moi) them(x.day, 1);
  else if (c === 'phat') for (const x of data.nguon) them(x.day, x.vao);
  else for (const x of data.tro) them(x.day, c === 'giu' ? x.dat - x.tra : x[c]);
  return { dau: ds[0], y: [...v.values()] };
}
const DU_BAO = ['dat', 'giu', 'phat', 'van', 'choi', 'moi']; // choi: trung binh moi ngay, khong cong don
// Voi moi chi so: 7 ngay, 30 ngay toi, tang truong so voi 30 ngay vua qua, va tong du kien ca thang, quy, nam nay
function duBaoHet(data, homNay) {
  return DU_BAO.map(c => {
    const { dau, y } = chuoiNgay(data, c, homNay), tbNgay = c === 'choi', am = c === 'giu';
    const lam = h => { const r = duBao(y, thu(dau), h, am); return r.du && tbNgay ? { ...r, tong: r.tong / h, thap: Math.max(0, r.tong / h - 1.28 * r.sd), cao: r.tong / h + 1.28 * r.sd } : r; };
    const n30 = lam(30), vua = y.length >= 30 ? y.slice(-30).reduce((s, v) => s + v, 0) / (tbNgay ? 30 : 1) : null;
    const cuoi = ['thang', 'quy', 'nam'].map(kieu => {
      const k = ky(kieu, homNay), h = soNgay(homNay, k.den), r = lam(h); // gom ca hom nay
      if (!r.du) return { kieu, ten: k.ten, ...r };
      const tuDau = data.batDau > k.tu ? data.batDau : k.tu, homQua = cong(homNay, -1);
      let dat;
      if (tbNgay) { // trung binh moi ngay: tu dau ky (trong cua so du bao) toi het ky
        const tu = dau > tuDau ? dau : tuDau, soDa = Math.max(0, soNgay(tu, homQua)), da = dsNgay(dau, homQua).reduce((s, d, i) => d >= tu ? s + y[i] : s, 0), g = v => (da + v * h) / (soDa + h);
        dat = { tong: g(r.tong), thap: g(r.thap), cao: g(r.cao) };
      } else { // cong don: so that tu dau ky (khong bi cua so 180 ngay cat) cong phan du bao
        const da = tongThat(data, c, tuDau, homQua);
        dat = { tong: da + r.tong, thap: da + r.thap, cao: da + r.cao };
      }
      const thieu = data.batDau > k.tu ? `chỉ gồm số từ ${data.batDau}` : tbNgay && dau > tuDau ? `trung bình từ ${dau}` : '';
      return { kieu, ten: k.ten, du: true, tin: r.tin, h, thieu, ...dat };
    });
    const bay = lam(7), tang = n30.du && vua ? (n30.tong - vua) / Math.abs(vua) : null;
    return { c, tbNgay, bay, ba: n30, vua, tang, cuoi, lichSu: y.slice(-60), lichSuDau: y.length ? cong(homNay, -Math.min(60, y.length)) : null };
  });
}
// Tong that cua mot chi so cong don trong [tu, den]
function tongThat(data, c, tu, den) {
  if (den < tu) return 0;
  if (c === 'moi') return trong(data.moi, tu, den).length;
  if (c === 'phat') return tong(trong(data.nguon, tu, den), 'vao');
  const l = trong(data.tro, tu, den);
  return c === 'giu' ? tong(l, 'dat') - tong(l, 'tra') : tong(l, c);
}

// ---- Giu chan ----
// Nhom theo ngay dang ky trong [tu, den]: bao nhieu nguoi co choi dung ngay thu 1, 7, 30 sau ngay dang ky.
// Ngay thu N phai da tron (truoc hom nay) moi tinh, chua thi ve = null. bo: ma tai khoan khong tinh. Chi tra so dem, khong co ten hay ma nguoi
const MOC_GIU = [1, 7, 30];
function giuChan(data, tu, den, homNay, bo = new Set()) {
  const nhom = new Map(), cho = new Map(); // cho: 'ma nguoi|ngay can co mat' -> [nhom, thu tu moc]
  for (const { day, pid } of trong(data.moi, tu, den)) {
    if (bo.has(pid)) continue;
    let g = nhom.get(day); if (!g) { const han = MOC_GIU.map(m => cong(day, m)); nhom.set(day, g = { day, nguoi: 0, han, ve: han.map(h => h < homNay ? 0 : null) }); }
    g.nguoi++;
    g.han.forEach((h, i) => { if (g.ve[i] !== null) cho.set(`${pid}|${h}`, [g, i]); });
  }
  for (const x of data.nguoi) { const k = `${x.pid}|${x.day}`, c = cho.get(k); if (c) { c[0].ve[c[1]]++; cho.delete(k); } } // moi nguoi dem mot lan
  const dong = [...nhom.values()].map(({ day, nguoi, ve }) => ({ day, nguoi, ve })).sort((a, b) => a.day < b.day ? 1 : -1);
  // Dong chung: moi moc chi cong cac nhom da du ngay
  const chung = MOC_GIU.map((_, i) => { const l = dong.filter(x => x.ve[i] !== null); return { nguoi: tong(l, 'nguoi'), ve: l.length ? l.reduce((s, x) => s + x.ve[i], 0) : null }; });
  return { moc: MOC_GIU, dong, nguoi: tong(dong, 'nguoi'), chung };
}

module.exports = { giuChan, ky, lienTruoc, namTruoc, haiKy, phu, gap, chiSo, soKy, xuHuong, moHinh, duBao, duBaoHet, chuoiNgay, IT_NHAT };
