// Phan chung cua ba tep angian-tro-*.test.js: thu an gian tung tro
const test = require('node:test'), assert = require('node:assert'), { thu, NHOM } = require('../dev/angian.js');

// Nhung cach nay phai bi chan. Cach con lot thi ghi o docs/chong-an-gian.md, khong canh o day de khi va xong khoi do bai
const PHAI_CHAN = ['dev_khoa', 'dat_am', 'dat_le', 'chot2', 'gui_lai', 'hai_tab', 'dong_tab', 'bamdup', 'qua_chip', 'dat_nan', 'dat_lon'];
exports.chay = phan => { for (const tro of NHOM.slice(1).filter((_, i) => i % 3 === phan)) test(`an gian ${tro}: cac cach da chan van chan, chip khop phep tinh rieng, khong bao nham`, async () => {
  const r = await thu(tro, { van: 40 });
  assert.deepEqual(r.ds.filter(x => x.kq === 'LOI'), []);
  for (const m of PHAI_CHAN) assert.equal(r.ds.find(x => x.ma === m).kq, 'CHAN', m);
  assert.deepEqual(r.dungSai.dau, []); assert.deepEqual(r.dungSai.baoNham, []);
  // Cao The tung bi thu voi so thang bang 0 nen in CHAN gia; ban ca tung bao CHAN vi vien hoan duoc dem la thang
  if (r.ds.find(x => x.ma === 'khai').kq === 'LOT') assert.ok(r.ds.find(x => x.ma === 'khai').lech > 0); else assert.fail('LIVE nhận ví từ trình duyệt mà khai ván thắng lại CHẶN: công cụ thử sai');
  if (tro === 'baccarat') for (const m of ['bac_la', 'bac_lech', 'bac_cua', 'bac_he']) assert.ok(r.ds.find(x => x.ma === m).thay.some(x => ['van_do', 'sai_ket_qua'].includes(x)), m);
  const cong = r.ds.find(x => x.ma === 'cong'); if (cong.kq === 'LOT') assert.ok(cong.thay.includes('chip_thua'), 'tu cong chip phai bi ghi lai');
}); };
