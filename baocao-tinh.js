// Phep tinh cho trang Bao cao (admin-bc.js, dev/quantri-tinh.js va test). Ham thuan, khong dung DOM hay mang.
// Chip khong co gia tri tien: "chenh lech" la chip dat tru chip tra. Tien that chi co doanh thu quang cao va chi phi tu nhap.
(goc => {
  const truaUTC = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10), 12); // ngay 'YYYY-MM-DD', khong dinh mui gio
  const cong = (s, n) => new Date(truaUTC(s) + n * 864e5).toISOString().slice(0, 10);
  const soNgay = (tu, den) => Math.round((truaUTC(den) - truaUTC(tu)) / 864e5) + 1;
  const dsNgay = (tu, den) => Array.from({ length: Math.max(0, soNgay(tu, den)) }, (_, i) => cong(tu, i));
  const kyTruoc = (tu, den) => [cong(tu, -soNgay(tu, den)), cong(tu, -1)]; // cung so ngay, ngay truoc ky nay
  const tong = (l, k) => l.reduce((s, x) => s + (x[k] || 0), 0);
  const chia = (a, b) => b ? a / b : null;
  const doi = (nay, truoc) => truoc ? (nay - truoc) / Math.abs(truoc) : null; // null: ky truoc khong co gi de so

  // Day so du moi ngay, ngay trong thi bang 0
  function chuoi(ngay, tu, den) {
    const o = Object.fromEntries(ngay.map(x => [x.day, x]));
    return dsNgay(tu, den).map(day => { const x = o[day] || {}, dat = x.dat || 0, tra = x.tra || 0; return { day, dat, tra, lech: dat - tra, van: x.van || 0, choi: x.choi || 0, moi: x.moi || 0 }; });
  }
  // choi: so nguoi khac nhau trong ca ky (khong phai tong cac ngay)
  function chiSo(chuoiNgay, choi) {
    const dat = tong(chuoiNgay, 'dat'), tra = tong(chuoiNgay, 'tra'), van = tong(chuoiNgay, 'van');
    return { choi, moi: tong(chuoiNgay, 'moi'), van, dat, tra, lech: dat - tra, tiLe: chia(tra, dat), datMoiNguoi: chia(dat, choi), vanMoiNguoi: chia(van, choi) };
  }

  // Muc dat cua mot tro (0..1): muc quan tri da dat, khong co thi trung binh cac cua mac dinh; null la khong biet
  function mucTro(id, muc = {}, macdinh = {}) {
    if (muc[id] != null) return muc[id] / 100;
    const c = macdinh[id]; return c?.length ? c.reduce((s, x) => s + x[1], 0) / c.length : null;
  }
  // Muc dat uoc tinh cua ca ky: trung binh theo chip dat cua nhung tro biet muc
  function mucChung(tro, muc, macdinh) {
    let a = 0, b = 0;
    for (const x of tro) { const m = mucTro(x.tro, muc, macdinh); if (m != null) { a += x.dat * m; b += x.dat; } }
    return chia(a, b);
  }

  // Chi phi tu nhap, dong. thang: chia deu cho moi ngay trong thang cua ngay ghi
  const ngayCuaThang = d => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7), 0)).getUTCDate();
  function phiNgay(phi, ds) {
    return ds.map(d => phi.reduce((s, p) => s + (p.thang ? p.day.slice(0, 7) === d.slice(0, 7) ? p.tien / ngayCuaThang(d) : 0 : p.day === d ? p.tien : 0), 0));
  }
  // qc: dong {day, ten, hien, bam, tien} voi tien tinh bang phan nghin dong. Tra ve dong
  function tienThat(qc, phi, tu, den) {
    const ds = dsNgay(tu, den), i = Object.fromEntries(ds.map((d, k) => [d, k])), dt = ds.map(() => 0), dtac = new Map();
    for (const x of qc) {
      const k = i[x.day]; if (k === undefined) continue;
      let o = dtac.get(x.ten); if (!o) dtac.set(x.ten, o = { ten: x.ten, hien: 0, bam: 0, tien: 0, ngay: ds.map(() => 0) });
      o.hien += x.hien; o.bam += x.bam; o.tien += x.tien / 1000; o.ngay[k] += x.tien / 1000; dt[k] += x.tien / 1000;
    }
    const chi = phiNgay(phi, ds), ngay = ds.map((day, k) => ({ day, doanhThu: Math.round(dt[k]), chiPhi: Math.round(chi[k]), lai: Math.round(dt[k]) - Math.round(chi[k]) }));
    return { ngay, doiTac: [...dtac.values()].sort((a, b) => b.tien - a.tien), doanhThu: tong(ngay, 'doanhThu'), chiPhi: tong(ngay, 'chiPhi'), lai: tong(ngay, 'lai') };
  }

  // Gop nhat ky van thanh dung dang may chu tra ve. dong: {day, gio, pid, tro, dat, tra, van}; vao: Map pid -> ngay bat dau; ten: pid -> ten
  function gop(dong, vao, ten, tu, den, tu2, den2) {
    const ngay = new Map(), tro = new Map(), gio = new Map(), nguoi = new Map(), choi = [new Set(), new Set()];
    const lay = (m, k, moi) => { let x = m.get(k); if (!x) m.set(k, x = moi()); return x; }, rong = () => ({ dat: 0, tra: 0, van: 0 });
    const them = (o, x) => { o.dat += x.dat; o.tra += x.tra; o.van += x.van; };
    const mot = day => lay(ngay, day, () => ({ day, ...rong(), ai: new Set(), moi: 0 }));
    for (const x of dong) {
      const nay = x.day >= tu && x.day <= den;
      if (!nay && !(x.day >= tu2 && x.day <= den2)) continue;
      const n = mot(x.day); them(n, x); n.ai.add(x.pid); choi[nay ? 0 : 1].add(x.pid);
      if (!nay) continue;
      const t = lay(tro, x.tro, () => ({ tro: x.tro, ...rong(), ai: new Set() })); them(t, x); t.ai.add(x.pid);
      them(lay(gio, x.gio, () => ({ gio: x.gio, ...rong() })), x);
      them(lay(nguoi, x.pid, () => ({ id: x.pid, ...rong() })), x);
    }
    for (const day of vao.values()) if ((day >= tu && day <= den) || (day >= tu2 && day <= den2)) mot(day).moi++;
    const p = [...nguoi.values()], rong10 = (l, xep) => l.sort(xep).slice(0, 10).map(x => ({ ...x, name: ten(x.id) }));
    return {
      ngay: [...ngay.values()].map(({ ai, ...x }) => ({ ...x, choi: ai.size })).sort((a, b) => a.day < b.day ? -1 : 1),
      choi: choi.map(s => s.size),
      tro: [...tro.values()].map(({ ai, ...x }) => ({ ...x, nguoi: ai.size })).sort((a, b) => b.dat - a.dat),
      gio: [...gio.values()].sort((a, b) => a.gio - b.gio),
      thang: rong10(p.filter(x => x.tra > x.dat), (a, b) => (b.tra - b.dat) - (a.tra - a.dat)),
      thua: rong10(p.filter(x => x.dat > x.tra), (a, b) => (b.dat - b.tra) - (a.dat - a.tra)),
    };
  }

  // CSV co dau nhan UTF-8 cho Excel; chu bat dau bang = + - @ bi chan cong thuc
  function csv(dau, dong) {
    const o = v => { let s = String(v ?? ''); if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    return '\ufeff' + [dau, ...dong].map(r => r.map(o).join(',')).join('\r\n') + '\r\n';
  }

  const BC = { cong, soNgay, dsNgay, kyTruoc, chia, doi, chuoi, chiSo, mucTro, mucChung, phiNgay, tienThat, gop, csv };
  if (typeof module === 'object' && module.exports) module.exports = BC; else goc.BC = BC;
})(typeof window === 'object' ? window : globalThis);
