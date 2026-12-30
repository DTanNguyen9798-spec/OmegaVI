// Do Tien Len, Dem La o phong chung khi nhieu nguoi that thong dong. Chay tay, khong nam trong node --test:
//   node test/phong-thongdong-do.js [so van moi dong] [mau] [hat] [tienlen|demla]
// Nhom biet bai nhau (ba nguoi thi suy ra dung bai ghe may con lai), moi nuoc choi thu tiep nhieu lan tren bai kha di cua ghe may roi chon nuoc
// co loi nhat cho CA NHOM: nhuong nhau, moi la cho nhau ve, chan ghe may. Luat, cach danh ghe may, tien tra lay thang tu bo noi cua phong (muc tra mac dinh).
// Tien tinh hai cach tren cung cac van: 'luat cu' (ghe may gop nhu ban mot nguoi) va 'dang dung' (dev/phong-chung.js: tu hai nguoi that thi chi an chip cua nhau).
// Thu ve = tong chip tra lai / tong chip coc cua nhom. Tren 100% la nhom lay duoc chip cua nha. Day la CAN DUOI cua nguoi thong dong gioi nhat.
const { hopLuat } = require('../choi.js');
const wt = require('node:worker_threads');
const L = hopLuat('({ tlLegal, tlSort, tlRank, tlCost, tlBo, tlChiaBo, tlDuoc, tlNhanh, tlDi, dlPhat })');
const { tinhTien } = require('../dev/phong-chung.js');
const NOI = { tienlen: require('../dev/phong-tienlen.js'), demla: require('../dev/phong-demla.js') };
const gieo = a => () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

// Ghe r co chan duoc bo tren ban khong (dung cac kieu chan cua tlNhanh)
const chia = (s, r) => s.bo[r] ||= L.tlChiaBo(s.tay[r]);
function chan(s, r, on) {
  if (chia(s, r).some(m => L.tlDuoc(m, on))) return true;
  const h = s.tay[r], k = on.t + 1;
  return on.t <= 1 && h.some((c, i) => c > on.top && (k === 1 || (i && h[i - 1] >> 2 === c >> 2)));
}
// Cach danh cua nguoi trong nhom o van choi thu
function nuocNhom(s, q, T, rd) {
  const plan = chia(s, q), on = s.ban;
  if (plan.length === 1 && (!on || L.tlDuoc(plan[0], on))) return plan[0];
  if (on && T[s.by]) { // ban cung nhom dang giu ban: khong ghe may nao con chan duoc thi nhuong
    let nguy = false; for (let r = 0; r < 4; r++) if (!T[r] && !s.bo_qua[r] && chan(s, r, on)) nguy = true;
    if (!nguy) return null;
  }
  if (!on) for (let d = 1; d < 4; d++) { // moi bo nho cho ban con dung mot bo
    const r = (q + d) & 3; if (!T[r]) continue;
    const b = chia(s, r); if (b.length !== 1) continue;
    const e = b[0], k = e.t + 1, h = s.tay[q];
    let m = plan.filter(x => x.t === e.t && x.n === e.n && x.top < e.top).sort((a, b) => a.top - b.top)[0];
    if (!m && e.t <= 1) for (let i = k - 1; i < h.length && h[i] < e.top; i++) if (k === 1 || h[i - 1] >> 2 === h[i] >> 2) { m = { t: e.t, n: k, top: h[i], c: h.slice(i - k + 1, i + 1) }; break; }
    if (!m) continue;
    let ho = false; for (let j = 1; j < d; j++) if (!T[(q + j) & 3] && chan(s, (q + j) & 3, m)) ho = true;
    if (!ho) return m;
  }
  return L.tlNhanh(s, q, rd);
}
function diem(tay, thang, T, dem) { // loi cua ca nhom
  if (!dem) return T[thang] ? 1 : 0;
  let tong = 0, nhom = 0; for (let i = 0; i < 4; i++) { const x = i === thang ? 0 : L.dlPhat(tay[i]); tong += x; if (T[i]) nhom += x; }
  return (T[thang] ? tong * .95 : 0) - nhom;
}
function nghi(g, T, mau, rd) {
  const me = g.turn, hand = g.hands[me], moves = L.tlLegal(hand, g.table, g.must);
  if (!moves.length) return null;
  const het = moves.find(m => m.length === hand.length); if (het) return het;
  const xep = moves.map(m => ({ m, bo: L.tlBo(m), v: L.tlCost(hand.filter(c => !m.includes(c))) + L.tlRank(Math.max(...m)) * .06 - m.length * .15 })).sort((a, b) => a.v - b.v);
  const chon = new Set(xep.slice(0, 10)), dau = {}, cuoi = {};
  for (const o of [...xep].sort((a, b) => a.bo.top - b.bo.top)) { const k = o.bo.t + ',' + o.bo.n; dau[k] ||= o; cuoi[k] = o; } // bo nho nhat (moi ban) va lon nhat (chan) moi loai
  for (const o of [...Object.values(dau), ...Object.values(cuoi)]) if (chon.size < 18) chon.add(o);
  let con = [...chon].map(o => ({ ...o, tong: 0, n: 0 }));
  if (g.table) con.push({ m: null, bo: null, tong: 0, n: 0 });
  if (con.length === 1) return con[0].m;
  // Chi dung bai cua nhom, bai da ra va so la cua ghe may. Bai ghe may duoc xao lai, khong nhin bai that
  const biet = new Set([...(g.ra || []), ...g.hands.flatMap((h, i) => T[i] ? h : [])]), an = [];
  for (let c = 0; c < 52; c++) if (!biet.has(c)) an.push(c);
  const ban = g.table ? L.tlBo(g.table) : null, vong = Math.ceil(Math.log2(con.length)), ngan = mau * Math.min(con.length, 8);
  for (let v = 0; v < vong; v++) {
    const lap = Math.max(4, Math.floor(ngan / vong / con.length));
    for (let n = 0; n < lap; n++) {
      for (let i = an.length - 1; i > 0; i--) { const j = rd() * (i + 1) | 0; [an[i], an[j]] = [an[j], an[i]]; }
      let o = 0; const tay = g.hands.map((h, i) => T[i] ? h : an.slice(o, o += h.length).sort((a, b) => a - b)), bo = tay.map((h, i) => i === me ? null : L.tlChiaBo(h)), hat = rd() * 4294967296 | 0;
      for (const c of con) {
        const r2 = gieo(hat), s = { tay: tay.slice(), bo: bo.map(b => b && b.slice()), ban, by: g.by, bo_qua: g.passed.slice(), luot: me };
        let q = me, xong = L.tlDi(s, me, c.bo);
        for (let i = 0; !xong && i < 200; i++) { q = s.luot; xong = L.tlDi(s, q, T[q] ? nuocNhom(s, q, T, r2) : L.tlNhanh(s, q, r2)); }
        c.tong += diem(s.tay, q, T, !!g.gia); c.n++;
      }
    }
    con.sort((a, b) => b.tong / b.n - a.tong / a.n); con = con.slice(0, Math.ceil(con.length / 2));
  }
  return con[0].m;
}
// Tra ve tong theo tung khoi 20 van lien nhau (nguoi thang van truoc di truoc van sau, nen sai so tinh theo khoi)
const KHOI = 20;
function do_(tro, doi, khoi, hat, mau) {
  const noi = NOI[tro], rd = gieo(hat), rnd = n => rd() * n | 0, T = [0, 1, 2, 3].map(i => doi.includes(i)), ra = [];
  for (let k = 0; k < khoi; k++) {
    let truoc = null, thu = 0, thang = 0, moi = 0;
    for (let v = 0; v < KHOI; v++) {
      const g = noi.chia(100, truoc, rnd);
      while (!noi.xong(g)) { const p = noi.luot(g), lenh = mau && T[p] ? { la: nghi(g, T, mau, rd) } : noi.tuDong(g, p); if (noi.di(g, p, lenh) === null) throw new Error('nuoc sai'); }
      truoc = noi.thang(g); thang += T[truoc]; for (const p of doi) { thu += noi.tra(g, p, 100); moi += tinhTien(noi, g, p, 100, undefined, T).tra; }
    }
    ra.push([thu / KHOI / noi.coc(100) / doi.length, thang / KHOI, moi / KHOI / noi.coc(100) / doi.length]);
  }
  return ra;
}
module.exports = { do_, nghi };
if (!wt.isMainThread && wt.workerData?.doThongDong) { const d = wt.workerData; wt.parentPort.postMessage(do_(d.tro, d.doi, d.khoi, d.hat, d.mau)); }
else if (require.main === module && !process.env.NODE_TEST_CONTEXT) (async () => {
  const van = +process.argv[2] || 2000, mau = +(process.argv[3] ?? 150), hat = +process.argv[4] || 1, luong = require('node:os').availableParallelism();
  console.log(`mẫu ${mau}, hạt ${hat}; ± là 2 lần sai số chuẩn`);
  for (const tro of process.argv[5] ? [process.argv[5]] : ['tienlen', 'demla']) for (const doi of [[0], [0, 1], [0, 2], [0, 1, 2]]) {
    const khoi = Math.ceil(van / luong / KHOI), t = Date.now();
    const r = (await Promise.all(Array.from({ length: luong }, (_, i) => new Promise((ok, loi) => {
      const w = new wt.Worker(__filename, { workerData: { doThongDong: true, tro, doi, khoi, hat: Math.imul(hat * 1000 + i + 1, 2654435761), mau } }); w.on('message', x => { ok(x); w.terminate(); }); w.on('error', loi);
    })))).flat();
    const tb = j => r.reduce((s, x) => s + x[j], 0) / r.length, ss = j => 2 * Math.sqrt(r.reduce((s, x) => s + (x[j] - tb(j)) ** 2, 0) / (r.length - 1) / r.length), pt = x => (x * 100).toFixed(1);
    console.log(`${tro} ${doi.length} người thật (ghế ${doi.join(', ')}): đang dùng ${pt(tb(2))}% ± ${pt(ss(2))}, luật cũ ${pt(tb(0))}% ± ${pt(ss(0))}, nhóm về nhất ${pt(tb(1))}% ± ${pt(ss(1))}, ${r.length * KHOI} ván, ${((Date.now() - t) / 1000).toFixed(0)} giây`);
  }
})();
