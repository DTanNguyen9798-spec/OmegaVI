// Do may nghi bai theo cap nghi (dev/maynghi-cap.js). Lap lai duoc: cung bo bai (hat co dinh), cung duong ma cua ban DEV. Khong nam trong test.
//   node tai/do-may-nghi.js cpu [so-lenh]                     CPU moi nuoc va moi lenh, mot luong (chay khi may ranh)
//   node tai/do-may-nghi.js tai [giay-moi-o]                  hang cho that cua maynghi.js: nang luc 1..3 luong, va 10/50/100/300 nguoi
//   node tai/do-may-nghi.js thu <tep-ra> <phut> <phan>/<tong> <don|gioi> <tro>   phan nguoi choi thu lai, chay nhieu tien trinh duoc
//   node tai/do-may-nghi.js gop <tep...>                      gop cac tep thu vao bang
//   node tai/do-may-nghi.js phom <giay> <phan>/<tong> <tep-ra>   Phom cap 3, 4, 5 tren cung bo bai: CPU moi nuoc, moi luot va phan nguoi choi (danh nhu cap 3) thu lai; tep ra: tung van, gop bang phomgop
//   node tai/do-may-nghi.js phomgop <tep...>
// Ket qua (tru phom) gop vao dev/maynghi-so.json (kem ngay va cau hinh may); trang quan tri DEV doc tep do.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const { MAY_BAI, NHIEU, hopLuat } = require('../choi.js');
require('../dev/maycap-phu.js'); // gan may chia cap: cung cach tinh voi may chu DEV (g.mau)
const { MUC } = require('../dev/maynghi-cap.js'), { taoMayNghi } = require('../maynghi.js');
const G = hopLuat('({ tlView, tlBot, tlMayDi, tlDanh, tlCode, smDanh, smBao, smMay, capSm, capSmBao })');
const TEP = path.join(__dirname, '../dev/maynghi-so.json'), PHU = path.join(__dirname, '../dev/maycap-phu.js');
const hat = h => () => { h = (h + 0x6D2B79F5) | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const tron = x => Math.floor(x + 1e-6), COC = 1000;

// Mot van cua may chu voi bo bai thu i. Ghe may dung cap nghi muc; ghe 0 danh kieu nguoi. truocMay(g): goi moi khi toi luot mot ghe may
function chia(tro, i) {
  const rd = hat(i * 7919 + 13), r = n => rd() * n | 0, bai = Array.from({ length: 52 }, (_, k) => [2 + (k >> 2), k & 3]);
  for (let j = 51; j; j--) { const x = r(j + 1), t = bai[j]; bai[j] = bai[x]; bai[x] = t; }
  const c = { muc: COC };
  return { g: NHIEU[tro].mo.lam(c, r, bai, i % 4, () => 'cho'), dat: NHIEU[tro].mo.dat(c) }; // nguoi = 'cho': chia xong dung lai, chua may nao di
}
function nguoiDi(tro, g, kieu) {
  if (tro === 'samloc') {
    if (kieu === 'don') return g.hoi ? G.smBao(g, 0, G.capSmBao(g, 0, 3)) : G.smDanh(g, 0, G.capSm(g, 0, 3));
    return G.smMay(g);
  }
  return G.tlDanh(g, 0, kieu === 'don' ? G.tlBot(G.tlView(g, 0)) : G.tlMayDi(g, 0));
}
function van(tro, i, muc, kieu, nghe) {
  const { g, dat } = chia(tro, i);
  if (muc.ma !== 'day') g.mau = muc[tro];
  for (let n = 0; !g.done && n < 1000; n++) {
    if (g.turn) { nghe?.(g); MAY_BAI[tro](g); }
    else { const mau = g.mau; delete g.mau; if (!nguoiDi(tro, g, kieu)) throw new Error('nuoc loi'); if (mau) g.mau = mau; } // nguoi choi khong bi ha theo may
  }
  if (!g.done) throw new Error('van khong dung');
  return NHIEU[tro].xong(g) / dat;
}
// Cac "lenh" that: trang thai ngay sau nuoc cua nguoi choi, luong phu danh cho toi luot nguoi choi
function khoLenh(tro, so) {
  const l = [], muc = MUC[2];
  for (let i = 0; l.length < so; i++) {
    const { g } = chia(tro, 1e6 + i);
    for (let n = 0; !g.done && n < 1000 && l.length < so; n++) {
      if (g.turn) { l.push(JSON.stringify(g)); g.mau = muc[tro]; while (!g.done && g.turn) MAY_BAI[tro](g); delete g.mau; }
      else nguoiDi(tro, g, 'don');
    }
  }
  return l;
}
// So nhan bi tien trinh KHAC chiem tu luc goi toi luc goi ham tra ve: may dung chung thi so do sai
function doNgoai() {
  const ban = () => os.cpus().reduce((s, c) => s + c.times.user + c.times.nice + c.times.sys, 0), b0 = ban(), m0 = process.cpuUsage(), t0 = performance.now();
  return () => { const m = process.cpuUsage(m0); return +Math.max(0, (ban() - b0 - (m.user + m.system) / 1000) / (performance.now() - t0)).toFixed(2); };
}
// Do lai khi bi chen (toi da 4 lan), giu lan it bi chen nhat
let choCon = 1500;
async function sach(fn) {
  let tot;
  for (let lan = 0; lan < 4; lan++) {
    while (choCon > 0) { // cho may ranh, tong ca luot do khong qua 25 phut
      choCon -= 5; const xem = doNgoai(); await new Promise(x => setTimeout(x, 5000));
      if (xem() <= .25) break;
    }
    const xong = doNgoai(), r = await fn(); r.nhanKhac = xong();
    if (!tot || r.nhanKhac < tot.nhanKhac) tot = r;
    if (tot.nhanKhac <= .3 || choCon <= 0) break; // het gio cho thi ghi so bi chen, khong do lai
    console.log('may bi tien trinh khac chiem', r.nhanKhac, 'nhan, do lai'); 
  }
  return tot;
}
const xep = l => l.sort((a, b) => a - b), pv = (l, q) => l[Math.min(l.length - 1, Math.floor(l.length * q))];
const tomMs = l => { xep(l); return { n: l.length, tb: +(l.reduce((a, b) => a + b, 0) / l.length).toFixed(2), p50: +pv(l, .5).toFixed(2), p95: +pv(l, .95).toFixed(2), max: +pv(l, 1).toFixed(1) }; };
const may = () => ({ cpu: os.cpus()[0].model.trim(), nhan: os.availableParallelism(), ramGB: Math.round(os.totalmem() / 2 ** 30), node: process.version, he: `${os.type()} ${os.release()}`, taiLucBatDau: +os.loadavg()[0].toFixed(2) });
const doc = () => { try { return JSON.parse(fs.readFileSync(TEP, 'utf8')); } catch { return {}; } };
const luu = them => fs.writeFileSync(TEP, JSON.stringify({ ...doc(), ...them }, null, 1) + '\n');

// Mo phong hang cho cua maynghi.js tu gio CPU tung lenh da do: L luong, N nguoi vong kin (nhan tra loi, nghi U(0.5..1.5)*nghi, gui tiep), hang toi da 120 lenh.
// Khong tinh gio may chu web, truyen mang, hay may bi viec khac chen: la can duoi cua thoi gian cho
function moPhong(mau, { luong = 3, nguoi, nghi, giay = 1800, hangDai = 120 }) {
  const rd = hat(nguoi * 131 + nghi), sk = [], hang = [], cho = [], HET = giay * 1000, BO = 30000; // sk: su kien xep theo gio
  const them = x => { let i = sk.length; while (i && sk[i - 1].t < x.t) i--; sk.splice(i, 0, x); }; // giam dan, lay tu cuoi
  let ban = 0, tong = 0, xong = 0;
  for (let i = 0; i < nguoi; i++) them({ t: rd() * nghi, gui: true });
  const lam = (t, vao) => them({ t: t + mau[rd() * mau.length | 0], vao });
  for (let x; (x = sk.pop()) && x.t < HET;) {
    if (x.gui) {
      if (tong >= hangDai) { if (x.t > BO) ban++; them({ t: x.t + 3000, gui: true }); continue; }
      tong++;
      if (tong <= luong) lam(x.t, x.t); else hang.push(x.t);
    } else {
      tong--; if (x.t > BO) { xong++; cho.push(x.t - x.vao); }
      if (hang.length) lam(x.t, hang.shift());
      them({ t: x.t + nghi * (.5 + rd()), gui: true });
    }
  }
  xep(cho);
  return { n: cho.length, lenhGiay: +(xong / (giay - BO / 1000)).toFixed(1), p50: cho.length ? Math.round(pv(cho, .5)) : null, p95: cho.length ? Math.round(pv(cho, .95)) : null, ban: +(ban / Math.max(1, ban + xong) * 100).toFixed(1) };
}
async function doCpu(so) {
  const info = may(), ra = {}, mp = { nangLuc: {}, nguoi: { 5000: {}, 1500: {} } }, mauLenh = {};
  const kho = Object.fromEntries(['tienlen', 'demla', 'samloc'].map(t => [t, khoLenh(t, so)]));
  for (const m of MUC) {
    ra[m.ma] = { nuoc: {}, lenh: {} };
    for (const [tro, l] of Object.entries(kho)) {
      const xong = doNgoai(), nuoc = [], lenh = [];
      for (const s of l) {
        const g = JSON.parse(s); if (m.ma !== 'day') g.mau = m[tro];
        let tong = 0;
        while (!g.done && g.turn) { const t = process.cpuUsage(); MAY_BAI[tro](g); const c = process.cpuUsage(t), d = (c.user + c.system) / 1000; nuoc.push(d); tong += d; } // gio CPU, khong tinh luc bi may khac chen
        lenh.push(tong);
      }
      const x = { nuoc: tomMs(nuoc), lenh: tomMs(lenh), nhanKhac: xong() };
      (mauLenh[m.ma] ||= {})[tro] = { lenh, nuocMoiLenh: nuoc.length / lenh.length };
      ra[m.ma].nuoc[tro] = x.nuoc; ra[m.ma].lenh[tro] = x.lenh; ra[m.ma].nhanKhac = Math.max(ra[m.ma].nhanKhac ?? 0, x.nhanKhac);
      console.log(m.ma, tro, 'nhan khac', x.nhanKhac, 'nuoc', JSON.stringify(x.nuoc), 'lenh', JSON.stringify(x.lenh));
    }
  }
  for (const m of MUC) { // hang cho: tron deu Tien Len va Dem La
    const x = mauLenh[m.ma], mau = [...x.tienlen.lenh, ...x.demla.lenh], tb = mau.reduce((a, b) => a + b, 0) / mau.length, moiLenh = (x.tienlen.nuocMoiLenh + x.demla.nuocMoiLenh) / 2;
    mp.nangLuc[m.ma] = Object.fromEntries([1, 2, 3].map(k => [k, { lenhGiay: +(k * 1000 / tb).toFixed(1), nuocGiay: +(k * 1000 / tb * moiLenh).toFixed(1) }]));
    for (const nghi of [5000, 1500]) mp.nguoi[nghi][m.ma] = Object.fromEntries([10, 50, 100, 300].map(n => [n, moPhong(mau, { nguoi: n, nghi })]));
    console.log('mo phong', m.ma, JSON.stringify(mp.nangLuc[m.ma][3]), JSON.stringify(mp.nguoi[5000][m.ma]), JSON.stringify(mp.nguoi[1500][m.ma]));
  }
  luu({ moPhong: mp, cpu: ra, cpuInfo: { ngay: new Date().toISOString(), may: info, soLenh: so } });
}

// Chay that hang cho cua maynghi.js. nghi 0: moi nguoi gui lien tuc (do nang luc)
async function chayHang(kho, muc, luong, nguoi, nghi, giay) {
  const m = taoMayNghi({ Err: class extends Error { constructor(st, chu) { super(chu); } }, luong, phu: PHU });
  let xong = 0, nuoc = 0, ban = 0, loi = 0, chay = true; const cho = [];
  const ngu = ms => new Promise(r => setTimeout(r, ms)), rd = hat(nguoi * 31 + luong);
  const lay = i => { const tro = i % 2 ? 'demla' : 'tienlen', g = JSON.parse(kho[tro][rd() * kho[tro].length | 0]); if (muc.ma !== 'day') g.mau = muc[tro]; return { tro, g }; };
  // Nong may: moi luong phu nap xong roi moi tinh gio
  await Promise.all(Array.from({ length: luong }, (_, i) => m.hoi(-1 - i, lay(i))));
  let dem = false;
  const ds = Array.from({ length: nguoi }, async (_, i) => {
    if (nghi) await ngu(rd() * nghi);
    while (chay) {
      const t = performance.now();
      try { m.xem(i); const r = await m.hoi(i, lay(i)); if (dem && chay) { xong++; nuoc += r.di.length; cho.push(performance.now() - t); } }
      catch (e) { if (dem && chay) { if (/quá nhiều/.test(e.message)) ban++; else loi++; } if (chay) await ngu(3000); }
      if (nghi && chay) await ngu(nghi * (.5 + rd()));
    }
  });
  await ngu(Math.min(4000, nghi || 500)); dem = true; const t0 = performance.now(); // bo doan dau chua on dinh
  await ngu(giay * 1000);
  const dt = (performance.now() - t0) / 1000; chay = false; await m.dong(); await Promise.race([Promise.all(ds), ngu(8000)]);
  xep(cho);
  return { n: cho.length, lenhGiay: +(xong / dt).toFixed(1), nuocGiay: +(nuoc / dt).toFixed(1), p50: cho.length ? Math.round(pv(cho, .5)) : null, p95: cho.length ? Math.round(pv(cho, .95)) : null, ban: +(ban / Math.max(1, ban + xong) * 100).toFixed(1), loi };
}
async function doTai(giay) {
  const info = may(), kho = { tienlen: khoLenh('tienlen', 300), demla: khoLenh('demla', 300) }, nangLuc = {}, nguoi = {};
  for (const m of MUC) {
    nangLuc[m.ma] = {};
    for (const k of [1, 2, 3]) { nangLuc[m.ma][k] = await sach(() => chayHang(kho, m, k, k * 3, 0, giay)); console.log('nang luc', m.ma, k, JSON.stringify(nangLuc[m.ma][k])); }
  }
  for (const nghi of [5000, 1500]) {
    nguoi[nghi] = {};
    for (const m of MUC) {
      nguoi[nghi][m.ma] = {};
      for (const n of [10, 50, 100, 300]) { nguoi[nghi][m.ma][n] = await sach(() => chayHang(kho, m, 3, n, nghi, Math.min(60, Math.max(giay, 300 * nghi / n / 1000)))); console.log('nguoi', nghi, m.ma, n, JSON.stringify(nguoi[nghi][m.ma][n])); }
    }
  }
  luu({ tai: { nangLuc, nguoi }, taiInfo: { ngay: new Date().toISOString(), may: info, giayMoiO: giay, luong: 3 } });
  process.exit(0);
}

// Phan nguoi choi thu lai: moi bo bai choi o ca nam muc (so chenh tren cung bai). Ghi tung van de gop va tinh khoang tin cay
function doThu(ra, phut, phan, kieu, tro) {
  const [k, tong] = phan.split('/').map(Number), het = Date.now() + phut * 60000, l = [];
  let ghi = Date.now();
  const luuTam = () => fs.writeFileSync(ra, JSON.stringify({ tro, kieu, l }));
  for (let i = k; Date.now() < het; i += tong) {
    l.push([i, ...MUC.map(m => +van(tro, i, m, kieu).toFixed(4))]);
    if (Date.now() - ghi > 30000) { ghi = Date.now(); luuTam(); }
  }
  luuTam();
}
const tk = a => { const n = a.length, m = a.reduce((s, x) => s + x, 0) / n; return [+(100 * m).toFixed(2), +(196 * Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (n - 1) / n)).toFixed(2)]; };
function gop(tep) {
  const theo = {};
  for (const f of tep) { const x = JSON.parse(fs.readFileSync(f, 'utf8')), o = (theo[`${x.tro}|${x.kieu}`] ||= new Map()); for (const [i, ...v] of x.l) o.set(i, v); }
  const thu = {};
  for (const [k, o] of Object.entries(theo)) {
    const [tro, kieu] = k.split('|'), l = [...o.values()];
    ((thu[tro] ||= {})[kieu] = { n: l.length, muc: Object.fromEntries(MUC.map((m, j) => { const [tb, ci] = tk(l.map(v => v[j])), [chenh, chenhCi] = tk(l.map(v => v[j] - v[0])); return [m.ma, { tb, ci, chenh, chenhCi }]; })) });
    console.log(tro, kieu, l.length, 'van |', MUC.map(m => { const x = thu[tro][kieu].muc[m.ma]; return `${m.ma} ${x.tb}±${x.ci} (chenh ${x.chenh}±${x.chenhCi})`; }).join(' | '));
  }
  luu({ thu, thuInfo: { ngay: new Date().toISOString(), may: may() } });
}

// Phom: ba ghe may cung cap, ghe 0 danh nhu cap 3. So chenh voi cap 3 tren cung bo bai va cung nguoi di truoc. Lieng: ba may tra bang nguong, khong choi thu nen khong can do
const PM = hopLuat('({ capPm, pmPrize })'), PM_CAP = [3, 4, 5];
function vanPhom(i, cap, nuoc, luot) {
  const { g } = chia('phom', i); let L = 0;
  for (let n = 0; !g.done && n < 300; n++) {
    if (!g.turn) { if (L) luot.push(L); L = 0; PM.capPm(g, 3); continue; }
    const t = process.cpuUsage(); PM.capPm(g, cap); const c = process.cpuUsage(t), ms = (c.user + c.system) / 1000; nuoc.push(ms); L += ms;
  }
  if (!g.done) throw new Error('van khong dung'); if (L) luot.push(L);
  return g.winner === 0 ? PM.pmPrize(COC) / COC : 0;
}
function doPhom(giay, phan, ra) {
  const [k, tong] = phan.split('/').map(Number), het = Date.now() + giay * 1000, l = [], nuoc = PM_CAP.map(() => []), luot = PM_CAP.map(() => []);
  for (let i = k; Date.now() < het; i += tong) l.push([i, ...PM_CAP.map((c, j) => vanPhom(i, c, nuoc[j], luot[j]))]);
  fs.writeFileSync(ra, JSON.stringify({ l, nuoc: nuoc.map(tomMs), luot: luot.map(tomMs) }));
}
function gopPhom(tep) {
  const ds = tep.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), l = [...new Map(ds.flatMap(x => x.l).map(v => [v[0], v])).values()];
  PM_CAP.forEach((c, j) => { const [tb, ci] = tk(l.map(v => v[j + 1])), [ch, chCi] = tk(l.map(v => v[j + 1] - v[1])); console.log(`cap ${c}: ${l.length} van, thu ${tb}% +-${ci}, chenh cap 3 ${ch} +-${chCi} | ms tung tep, nuoc tb/p95: ${ds.map(x => `${x.nuoc[j].tb}/${x.nuoc[j].p95}`).join(' ')} | luot: ${ds.map(x => `${x.luot[j].tb}/${x.luot[j].p95}`).join(' ')}`); });
}

const [che, ...a] = process.argv.slice(2);
if (che === 'cpu') doCpu(+a[0] || 200);
else if (che === 'tai') doTai(+a[0] || 20);
else if (che === 'thu' && a.length === 5) doThu(a[0], +a[1], a[2], a[3], a[4]);
else if (che === 'gop' && a.length) gop(a);
else if (che === 'phom' && a.length === 3) doPhom(+a[0], a[1], a[2]);
else if (che === 'phomgop' && a.length) gopPhom(a);
else { console.error('Xem cách dùng ở đầu tệp.'); process.exit(1); }
