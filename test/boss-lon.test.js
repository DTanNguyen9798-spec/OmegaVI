// Bang boss lon moi (dev/boss-lon.js): chi DEV; RTP 95,5% nhu Me Luoi Day, thuong cao hon va ti le bat thap hon loai cao nhat cua Me Luoi Day
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const { BOSS_LU_RTP, BOSS_LOAI, bossXacSuat, bossRtp } = require('../dev/boss-lon.js');
const R = path.join(__dirname, '..');
const LUOI_CAO_NHAT = 150; // rong trong g/luoi.js (m: 150)

test('hai mươi mốt loài boss (thêm Kim Long), RTP đúng 95,5% như Mẻ Lưới Đầy', () => {
  assert.equal(BOSS_LOAI.length, 21);
  for (const f of BOSS_LOAI) assert.ok(Math.abs(bossRtp(f.m) - 0.955) < 1e-12, f.id);
  assert.equal(BOSS_LU_RTP, 955);
});

test('thưởng cao hơn loài cao nhất cũ, xác suất bắt thấp hơn', () => {
  for (const f of BOSS_LOAI) {
    assert.ok(f.m > LUOI_CAO_NHAT, f.id);
    assert.ok(bossXacSuat(f.m) < bossXacSuat(LUOI_CAO_NHAT), f.id);
  }
  assert.deepEqual(BOSS_LOAI.map(f => f.m), [...BOSS_LOAI.map(f => f.m)].sort((a, b) => a - b)); // xếp tăng dần theo thưởng
});

test('mã loài không trùng loài cũ; hình có thật (nguon trong assets/generated; khung hỏng trong boss/)', () => {
  const cu = fs.readFileSync(path.join(R, 'g/luoi.js'), 'utf8');
  assert.equal(new Set(BOSS_LOAI.map(f => f.id)).size, BOSS_LOAI.length);
  assert.equal(new Set(BOSS_LOAI.map(f => f.hinh)).size, BOSS_LOAI.length);
  for (const f of BOSS_LOAI) {
    assert.doesNotMatch(cu, new RegExp(`'${f.id}'`), f.id);
    assert.ok(fs.existsSync(path.join(R, 'assets/generated', f.nguon)), f.nguon);
    if (f.hu) assert.ok(fs.existsSync(path.join(R, 'assets/generated/boss', f.hu)), f.hu);
  }
});

test('tệp boss không nằm trong gói LIVE và không được máy chủ hay g/ nạp', () => {
  for (const f of ['g/luoi.js', 'dev.js', 'server.js', 'tools/dong-goi-tinh.js', 'dong-goi.js']) assert.doesNotMatch(fs.readFileSync(path.join(R, f), 'utf8'), /boss-lon/, f);
});
