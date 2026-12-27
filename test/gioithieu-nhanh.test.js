// Chot hoa hong va trang quan tri sau khi toi uu (25/12) phai ghi ra DUNG TUNG BYTE nhu ma cu.
// Cac ma bam duoi day do chinh ma truoc khi toi uu (gioithieu.js o commit 9715f0e) sinh ra tu cung du lieu nay. Chi doi ma bam khi co y doi cach tinh hoa hong.
process.env.TZ = 'UTC';
const test = require('node:test'), assert = require('node:assert'), crypto = require('node:crypto'), { DatabaseSync } = require('node:sqlite');
const NAY = Date.UTC(2026, 2, 17, 12), NGAY = 864e5, N = 300; Date.now = () => NAY;
const GT = require('../gioithieu.js'), bam = x => crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0, 16);
const ngay = i => new Date(NAY - i * NGAY).toISOString().slice(0, 10);

function chay(kichBan) {
  let hat = 5 + kichBan; const rnd = n => (hat = (Math.imul(hat, 1664525) + 1013904223) >>> 0) % n;
  const db = new DatabaseSync(':memory:'), q = s => db.prepare(s), x = (s, ...a) => q(s).run(...a);
  db.exec(`CREATE TABLE players(id INTEGER PRIMARY KEY, key TEXT, name TEXT, locked INTEGER NOT NULL, loai TEXT NOT NULL); CREATE TABLE audit(id INTEGER PRIMARY KEY, at INTEGER, admin TEXT, action TEXT, detail TEXT);
    CREATE TABLE lv_cuoc(van INTEGER, ban TEXT, pid INTEGER, dat INTEGER, tra INTEGER, hoan INTEGER); CREATE TABLE choi_van(pid INTEGER, dat INTEGER, tra INTEGER, hu INTEGER, kq TEXT, kb TEXT, luc INTEGER); CREATE TABLE sk_nhan(pid INTEGER, reward TEXT, amount INTEGER, at INTEGER)`);
  const store = { db, q, khoa: Buffer.alloc(32), audit() {}, tx: f => f() }, moi = () => GT.gan({ store, Err: Error, admin: f => f, player: (_, f) => f, qt: { phat: {} } });
  moi().dong(); // tao bang
  const c = structuredClone(GT.MAC_DINH);
  c.cap.forEach(k => { k.nhom /= 100; }); c.tyLeNhan = [1, 0.5, 0.2]; c.mocDs = [{ ds: 5000, thuong: 100 }, { ds: 60000, thuong: 900 }];
  if (kichBan === 1) c.tran = { nguoiNgay: 60, heThongNgay: 2500 }; // ca hai tran deu cham
  db.exec('DROP TRIGGER gt_cau_ls_upd'); x('UPDATE gt_cau_ls SET at = ?, json = ?', NAY - 40 * NGAY, JSON.stringify(c)); x('INSERT INTO gt_cau VALUES(1, ?)', JSON.stringify(c));
  if (kichBan === 2) { // vua ha muc hom nay: ngay cu chot theo ban cu, xet bac rieng
    const d = structuredClone(c); d.tyLe = [0.2, 0.1]; d.cap.forEach(k => { k.f1 *= 2; }); x('INSERT INTO gt_cau_ls(at, ai, json) VALUES(?, ?, ?)', NAY - 1000, 't', JSON.stringify(d)); x('UPDATE gt_cau SET json = ?', JSON.stringify(d));
  }
  for (let i = 1; i <= N; i++) {
    x('INSERT INTO players VALUES(?, ?, ?, ?, ?)', i, 'n' + i, 'n' + i, +(i % 23 === 0), i % 29 === 0 ? 'may' : 'nguoi');
    x('INSERT INTO gt_tv(pid, ma, cha, khoa, cap, cap_luc, nghi, luc) VALUES(?, ?, ?, ?, ?, ?, ?, 0)', i, 'M' + i, i === 1 ? null : i <= 12 ? 1 : 2 + rnd(i < 90 ? 11 : 80), +(i % 31 === 0), i % 7 === 0 ? 1 + rnd(4) : 0, NAY - rnd(60) * NGAY, +(i % 17 === 0));
  }
  for (let d = 0; d < 35; d++) for (let i = 1; i <= N; i += 1 + rnd(3)) x('INSERT INTO gt_ds VALUES(?, ?, ?, ?)', ngay(d), i, rnd(8000), d % 3 ? 0 : rnd(500));
  for (let i = 0; i < 2000; i++) {
    const at = NAY - rnd(9 * 86400) * 1000, pid = 1 + rnd(N);
    x('INSERT INTO lv_cuoc VALUES(?, ?, ?, ?, ?, 0)', at, 'longho', pid, 100 + rnd(20000), rnd(2) * 300);
    x('INSERT INTO choi_van VALUES(?, ?, ?, 0, ?, NULL, ?)', 1 + rnd(N), 100 + rnd(5000), rnd(9000), '{}', at);
    if (i % 4 === 0) x("INSERT INTO sk_nhan VALUES(?, 'chip', ?, ?)", pid, 1 + rnd(900), at);
  }
  // Da co so tu truoc (ca thuong doanh so thang): chot chi duoc bu phan thieu
  for (let i = 0; i < 400; i++) x('INSERT INTO gt_so(at, ngay, pid, loai, tu, tang, khoa, goc, so) VALUES(0, ?, ?, ?, ?, ?, ?, 1, ?)', ngay(rnd(8)), 1 + rnd(90), ['cuoc', 'nhan', 'quanly', 'doanhso'][rnd(4)], 1 + rnd(N), 1 + rnd(3), ngay(rnd(40)).slice(0, 7), 1 + rnd(30));
  x('UPDATE gt_chot SET ngay = ?', ngay(7)); // may tat tu 7 ngay truoc
  const gt = moi(); gt.dong(); // luc mo may: chot bu 7 ngay
  const bang = (b, xep) => q(`SELECT * FROM ${b} ORDER BY ${xep}`).all(), moiGhi = q('SELECT COUNT(*) n FROM gt_so WHERE at = ?').get(NAY).n;
  return { moiGhi, so: bam(bang('gt_so', 'id')), tv: bam(bang('gt_tv', 'pid')), ds: bam(bang('gt_ds', 'ngay, pid')), quanTri: bam(gt.routes['GET /api/admin/gt']({})), toi: bam(gt.routes['GET /api/gt/toi']({ player: { id: 1 } })) };
}

const CU = [
  { moiGhi: 5869, so: '28a0f83a91ed71b0', tv: '67fba666916692c1', ds: 'f5c03bf8e5a6a10b', quanTri: '5d052db5c1ea54f0', toi: 'dac309186850b5c1' },
  { moiGhi: 685, so: '1bded00789d565d8', tv: '3d883c447fa023d7', ds: '71c2877a3fb4ba29', quanTri: '7fcc69eb909a2a6d', toi: 'bafdb6227f436829' },
  { moiGhi: 5732, so: '8f185c01c4184055', tv: '86699c42efe4468b', ds: '73067b17e1d52a9f', quanTri: '734c95d53008becf', toi: 'c9b05e0393ab5497' },
];

test('chốt hoa hồng, trang quản trị và trang người chơi giống từng byte mã cũ', () => {
  for (const [i, cu] of CU.entries()) assert.deepEqual(chay(i), cu, 'kịch bản ' + i);
  assert.equal(CU.length, 3);
});