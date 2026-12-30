// Do bo do nhuong nhau o Phom, Lieng, Tien Len (dev/cansoi-phong.js): ti le bao oan va ti le bat duoc, tren van mo phong. Chay tay, khong nam trong node --test:
//   node test/phong-nhuong-do.js [so lan thu moi dong] [so van moi lan] [phom|lieng|tienlen]
// Nguoi that that: moi nguoi mot kieu danh rieng (nguong, do lieu), khong nhin bai nguoi khac. Cap bat tay: biet bai nhau, lam loi cho nhau voi xac suat p moi khi co dip.
// Van di qua dung bo noi cua phong (chia, di, rut so) roi ghi vao pb_van nhu may chu, soiNhuong doc lai.
const { DatabaseSync } = require('node:sqlite');
const { hopLuat } = require('../choi.js'), { soiNhuong } = require('../dev/cansoi-phong.js');
const { gieo } = require('./phong-do.js');
const L = hopLuat('({ pmDiscards, pmCanEat, pmBotEat, pmBotPick, pmView, pmKey, lgManh, tlLegal })');
const NOI = { phom: require('../dev/phong-phom.js'), lieng: require('../dev/phong-lieng.js'), tienlen: require('../dev/phong-tienlen.js') };

// Nuoc cua nguoi that. kieu: tinh cach co dinh cua tung nguoi; ban: ghe cua ban bat tay (hay undefined), p: muc bat tay
function nuocPhom(g, s, kieu, ban, p, rnd) {
  const v = L.pmView(g);
  if (g.phase === 'take') return { viec: L.pmBotEat(v) ? 'an' : 'boc' };
  const sau = (s + 1) % 4, ds = L.pmDiscards(v.hand, v.eaten);
  if (ban === sau && rnd(100) < p * 100) { const an = ds.find(i => L.pmCanEat(g.hands[sau], g.eaten[sau], v.hand[i])); if (an !== undefined) return { viec: 'danh', la: L.pmKey(v.hand[an]) }; }
  return { viec: 'danh', la: L.pmKey(v.hand[rnd(100) < kieu.lieu * 100 ? ds[rnd(ds.length)] : L.pmBotPick(v)]) };
}
function nuocLieng(g, s, kieu, ban, p, rnd) {
  const m = L.lgManh(g.tay[s]), thieu = g.cao > g.cuoc[s], to = g.cao < NOI.lieng.TRAN;
  if (ban !== undefined && !g.up[ban] && rnd(100) < p * 100) {
    const b = L.lgManh(g.tay[ban]);
    if (b >= .7 && to && m < b) return { viec: 'to' }; // ep nguoi ngoai gop them cho tay manh cua ban
    if (b > m && b >= .7 && thieu) return { viec: 'up' };
  }
  if (to && g.cao > 1 && rnd(100) < kieu.toLai) return { viec: 'to' }; // hay to lai khi da co nguoi to, chi nhin muc dang co
  if (to && (m >= kieu.to || rnd(100) < kieu.lieu * 100)) return { viec: 'to' };
  return { viec: !thieu || m >= kieu.theo + (g.cao - 2) * .05 ? 'theo' : 'up' };
}
// Tien Len: danh bo nho nhat chan duoc, thinh thoang giu bai; ban bat tay dang giu ban thi bo luot
function nuocTienLen(g, s, kieu, ban, p, rnd) {
  const ds = L.tlLegal(g.hands[s], g.table, g.must).sort((x, y) => Math.max(...x) - Math.max(...y));
  if (g.table && (ban === g.by && rnd(100) < p * 100 || rnd(100) < kieu.lieu * 100)) return { la: null };
  return { la: ds[0] ?? null };
}
const NUOC = { phom: nuocPhom, lieng: nuocLieng, tienlen: nuocTienLen };

// Mot bo du lieu: 'soNguoi' nguoi that cung ban qua 'soVan' van, ghe doi ngau nhien moi van (nhu vao ra ban). p > 0: nguoi 1 va 2 bat tay
function taoVan(tro, { soNguoi, soVan, p = 0, hat, rieng = [] }) { // rieng[i]: ep kieu danh cua nguoi i + 1
  const noi = NOI[tro], rnd = gieo(hat), ra = [];
  const kieu = Array.from({ length: soNguoi }, () => ({ lieu: rnd(20) / 100, toLai: [0, 0, 50, 90][rnd(4)], theo: .35 + rnd(30) / 100, to: .65 + rnd(30) / 100 })).map((k, i) => ({ ...k, ...rieng[i] }));
  for (let v = 0, truoc = null; v < soVan; v++) {
    const ghe = [0, 1, 2, 3]; for (let i = 3; i; i--) { const j = rnd(i + 1); [ghe[i], ghe[j]] = [ghe[j], ghe[i]]; }
    const nguoi = new Map(ghe.slice(0, soNguoi).map((g, i) => [g, i + 1])), that = [0, 1, 2, 3].map(g => nguoi.has(g));
    const rut = [], r = n => { const x = rnd(n); rut.push([n, x]); return x; }, t = truoc, g = noi.chia(100, t, r, that), nuoc = [];
    while (!noi.xong(g)) {
      const s = noi.luot(g), i = nguoi.get(s), ban = p && i <= 2 ? ghe[2 - i] : undefined;
      const lenh = i ? NUOC[tro](g, s, kieu[i - 1], ban, p, rnd) : noi.tuDong(g, s);
      if (noi.di(g, s, lenh) === null) throw new Error('nuoc sai ' + JSON.stringify(lenh)); nuoc.push([s, lenh]);
    }
    truoc = noi.thang(g);
    ra.push({ muc: 100, rut, kq: { ...noi.xem(g, null), truoc: t, nuoc, nguoi: that }, ghe: [...nguoi] });
  }
  return ra;
}
// Ghi cac van vao kho tam nhu may chu roi soi
function soi(tro, ds, nguong) {
  const db = new DatabaseSync(':memory:'), luc = Date.now();
  db.exec('CREATE TABLE pb_van(van TEXT PRIMARY KEY, tro TEXT, muc INTEGER, luc INTEGER, kq TEXT, rut TEXT, nguoi INTEGER); CREATE TABLE pb_van_ng(van TEXT, pid INTEGER, ghe INTEGER, hoan INTEGER, tra INTEGER); CREATE INDEX i ON pb_van_ng(van)');
  const a = db.prepare('INSERT INTO pb_van VALUES(?, ?, ?, ?, ?, ?, ?)'), b = db.prepare('INSERT INTO pb_van_ng VALUES(?, ?, ?, 0, 0)');
  db.exec('BEGIN');
  ds.forEach((v, i) => { a.run(`${i}`, tro, v.muc, luc, JSON.stringify(v.kq), JSON.stringify(v.rut), v.ghe.length); for (const [g, pid] of v.ghe) b.run(`${i}`, pid, g); });
  db.exec('COMMIT');
  return soiNhuong(s => db.prepare(s), nguong && { nguong });
}
module.exports = { taoVan, soi };

if (require.main === module && !process.env.NODE_TEST_CONTEXT) (async () => {
  const lan = +process.argv[2] || 30, soVan = +process.argv[3] || 400;
  for (const tro of process.argv[4] ? [process.argv[4]] : ['phom', 'lieng', 'tienlen']) for (const soNguoi of tro === 'lieng' ? [3, 4] : [2, 3, 4]) for (const p of [0, .5, 1]) {
    let bao = 0, oan = 0; const t = Date.now();
    for (let i = 0; i < lan; i++) {
      const l = await soi(tro, taoVan(tro, { soNguoi, soVan, p, hat: 1000 + i * 7919 }));
      const dung = x => p && Math.max(x.a, x.b) <= 2; bao += l.some(dung); oan += l.filter(x => !dung(x)).length;
    }
    const cap = lan * (soNguoi * (soNguoi - 1) - (p ? 2 : 0));
    console.log(`${tro} ${soNguoi} người, bắt tay ${p * 100}%: ${p ? `bắt được ${bao}/${lan} lần; ` : ''}báo oan ${oan}/${cap} cặp (${soVan} ván mỗi lần, ${((Date.now() - t) / 1000).toFixed(0)} giây)`);
  }
})();
