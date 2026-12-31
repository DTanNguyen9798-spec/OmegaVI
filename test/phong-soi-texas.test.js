// Bo do nhuong nhau o Texas Hold'em (dev/cansoi-phong.js): bat duoc cap bat tay, khong bao oan nguoi choi that. Van mo phong, hat co dinh
const test = require('node:test'), assert = require('node:assert');
const { soi } = require('./phong-nhuong-do.js'), { cauNhuong, soiNhuong } = require('../dev/cansoi-phong.js'), { mo, gieo } = require('./phong-do.js'), N = require('../dev/phong-texas.js');

const q = () => ({ get: () => ({ name: 'lan_1' }) });
// Nguoi that that: moi nguoi mot kieu rieng (theo, to, do lieu, co cu to), chi nhin bai minh va ban
function that(g, s, k, rnd) {
  const c = N.chon(g, s), m = N.sucBai(g, s), pot = g.tong.reduce((x, y) => x + y, 0);
  if (c.toMin !== null && (m >= k.to || rnd(100) < k.lieu)) return rnd(100) < k.het ? { viec: 'het' } : { viec: 'to', so: Math.max(c.toMin, Math.min(c.toMax, Math.round(g.cao + pot * k.co))) };
  if (!c.theo) return { viec: 'xem' };
  return m >= k.theo + (c.theo > pot / 2 ? k.so : 0) || rnd(100) < k.lieu ? { viec: 'theo' } : { viec: 'up' };
}
const kieuMoi = rnd => ({ to: (50 + rnd(35)) / 100, lieu: rnd(15), theo: (10 + rnd(30)) / 100, so: rnd(30) / 100, co: [.5, .75, 1][rnd(3)], het: rnd(10) });
// Cap bat tay (nguoi 1, 2) biet bai nhau. kieu 'nhuong': doi tac cuoc thi up, du bai manh. 'day': doi tac cam bai manh, chua di, thi to day chip vao bang bai yeu
const GIAN = {
  nhuong: (g, s, ban, lan) => lan.to === ban && N.chon(g, s).theo ? { viec: 'up' } : null,
  day: (g, s, ban, lan) => { const c = N.chon(g, s); return g.vong === 0 && lan.to === null && !lan.daDi.has(ban) && c.toMin !== null && N.sucBai(g, ban) >= .55 ? { viec: 'to', so: c.toMin } : null; },
};
function taoVan({ soNguoi, soVan, gian, hat, rieng = [] }) {
  const rnd = gieo(hat), kieu = Array.from({ length: soNguoi }, () => kieuMoi(rnd)).map((k, i) => ({ ...k, ...rieng[i] })), ra = [];
  for (let v = 0, truoc = null; v < soVan; v++) {
    const ghe = [0, 1, 2, 3]; for (let i = 3; i; i--) { const j = rnd(i + 1); [ghe[i], ghe[j]] = [ghe[j], ghe[i]]; }
    const nguoi = new Map(ghe.slice(0, soNguoi).map((g, i) => [g, i + 1])), co = [0, 1, 2, 3].map(g => nguoi.has(g));
    const rut = [], r = n => { const x = rnd(n); rut.push([n, x]); return x; }, g = N.chia(100, truoc, r, co), nuoc = [], t = truoc, lan = { to: null, daDi: new Set() };
    while (!g.done) {
      const s = g.turn, i = nguoi.get(s), { vong, cao } = g;
      const lenh = (gian && i <= 2 && GIAN[gian](g, s, ghe[2 - i], lan)) || that(g, s, kieu[i - 1], rnd);
      assert.notEqual(N.di(g, s, lenh), null, JSON.stringify(lenh)); nuoc.push([s, lenh]); lan.daDi.add(s);
      if (g.vong !== vong) lan.to = null; else if (g.cao > cao) lan.to = s;
    }
    truoc = g.nut;
    ra.push({ muc: 100, rut, kq: { ...N.xem(g, null), truoc: t, nuoc, nguoi: co }, ghe: [...nguoi] });
  }
  return ra;
}
function dungCap(l, loai) {
  assert.ok(l.some(x => x.loai === loai), `phải bắt được (${loai})`);
  for (const x of l) {
    assert.deepEqual([x.a, x.b].sort(), [1, 2], JSON.stringify(x));
    const c = cauNhuong(q, x); assert.match(c, /Chỉ là dấu hiệu/); assert.doesNotMatch(c, /NaN|undefined|có nước đi lợi/); assert.ok(c.length <= 300, `${c.length}: ${c}`);
  }
}

test('dò Texas: người chơi thật, mỗi người một kiểu, không bị báo', async () => {
  for (const [soNguoi, soVan] of [[2, 1500], [3, 2000], [4, 2000]]) for (const hat of [11, 12, 13]) assert.deepEqual(await soi('texas', taoVan({ soNguoi, soVan, hat })), [], `${soNguoi} người, hạt ${hat}`);
});

test('dò Texas: người thận trọng ngồi với người hay tất tay không bị báo oan', async () => {
  for (const soNguoi of [3, 4]) {
    const rieng = [{ theo: .2, so: .7, lieu: 0 }, { to: .55, het: 100, lieu: 10 }, ...Array(soNguoi - 2).fill({ so: 0, theo: .2, het: 0 })];
    for (const hat of [31, 32, 33]) assert.deepEqual(await soi('texas', taoVan({ soNguoi, soVan: 2000, hat, rieng })), [], `${soNguoi} người, hạt ${hat}`);
  }
});

test('dò Texas: cặp úp bài mạnh nhường nhau bị báo đúng cặp (từ ba người thật), ít ván thì im', async () => {
  for (const [soNguoi, soVan] of [[3, 2000], [4, 3000]]) {
    assert.deepEqual(await soi('texas', taoVan({ soNguoi, soVan: 8, gian: 'nhuong', hat: 21 })), []);
    dungCap(await soi('texas', taoVan({ soNguoi, soVan, gian: 'nhuong', hat: 21 })), 'up');
  }
});

test('dò Texas: cặp tố đẩy chip khi đối tác cầm bài mạnh bị báo đúng cặp, kể cả bàn chỉ hai người', async () => {
  for (const [soNguoi, soVan] of [[2, 2000], [3, 3000]]) {
    assert.deepEqual(await soi('texas', taoVan({ soNguoi, soVan: 8, gian: 'day', hat: 21 })), []);
    dungCap(await soi('texas', taoVan({ soNguoi, soVan, gian: 'day', hat: 21 })), 'day');
  }
});

test('dò Texas: ván không dựng lại được thì bỏ cả ván, không báo gì', async () => {
  const ds = taoVan({ soNguoi: 3, soVan: 2000, gian: 'nhuong', hat: 21 });
  for (const v of ds) v.kq.nuoc.push([0, { viec: 'theo' }]); // nuoc thua sau khi van da xong
  assert.deepEqual(await soi('texas', ds), []);
});

test('dò Texas: biên bản ván thật của máy chủ (pb_van) dựng lại được, cả hai cách đo đều đếm', async t => {
  const m = await mo(t, undefined, undefined, 'texas'), ds = [await m.nguoi('lan_1'), await m.nguoi('binh_2'), await m.nguoi('cuc_3')];
  for (const x of ds) await x.vao();
  const SO_VAN = 40;
  for (let v = 0; v < SO_VAN; v++) {
    for (const x of ds) await x.san();
    await m.chia(); const V = m.phong()[0].van;
    await m.chay(async () => {
      if (V.g.done) return true;
      const x = ds.find(k => k.uid === V.ai[V.g.turn].pid), d = await x.xem(), c = d.g.chon;
      // Moi van mot nguoi khac cuoc nho o cac vong sau, con lai chi theo (moc can dip truoc it nhat hai nguoi cuoc)
      const r = await x.lenh(d, x === ds[v % 3] && d.g.vong && c.toMin !== null && !d.g.cao ? { viec: 'to', so: c.toMin } : { viec: c.theo ? 'theo' : 'xem' });
      assert.equal(r.st, 200, JSON.stringify(r.j)); return false;
    });
    await m.chay(() => m.phong()[0].pha !== 'choi');
  }
  assert.equal(m.app.q("SELECT COUNT(*) n FROM pb_van WHERE tro = 'texas' AND nguoi = 3 AND kq IS NOT NULL").get().n, SO_VAN);
  // Moc ha het xuong de cap nao co dip cung hien ra
  const l = await soiNhuong(m.app.q, { nguong: { it: 1, van: 1, lech: -2, z: -1e9 } });
  assert.deepEqual([...new Set(l.map(x => x.loai))].sort(), ['day', 'up'], JSON.stringify(l));
});
