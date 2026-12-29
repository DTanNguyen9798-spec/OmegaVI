// Nhanh 429 (may chu bao ban) cua trang rut, app ngan hang (chuyen) va nap gia lap: chua biet lenh da nhan hay chua, nen bam lai phai gui CUNG khoa chong trung.
// Loi khac tu 400 den 499 la may chu da tu choi han: lan sau dung khoa moi. Chay trang that trong DOM gia (nhu test/naprut.test.js)
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), NR = require('../naprut.js'), cho = () => new Promise(r => setTimeout(r, 5));
const NGAN = 'Ngân hàng Sao Biển (giả lập)', TK = [{ id: 1, ten: NGAN, so: 'GIA-000001' }];

// tra: hang doi [ma trang thai, than] cho cac lenh POST; ma 0 la mat mang
function mo(tep, D, tra) {
  const o = {}, nut = { disabled: false }, gui = [], el = id => o[id] ??= { elements: {}, scrollIntoView() {}, querySelector: () => nut }, loc = { pathname: '/', search: '' };
  o.tab = [{ dataset: { tab: 'rut' } }];
  const c = vm.createContext({ Date, URLSearchParams, crypto, confirm: () => true, setTimeout() {}, location: loc, addEventListener() {}, setInterval() {},
    document: { hidden: false, activeElement: null, getElementById: id => ['the', 'kmNap', 'kmDo', 'tuoi'].includes(id) ? null : el(id), querySelector: () => null, querySelectorAll: s => s === '#trang button' ? [nut] : s === '[data-tab]' ? o.tab : [] },
    fetch: async (u, b) => {
      if (!b?.body) return { ok: true, status: 200, json: async () => structuredClone(D) };
      gui.push([u, JSON.parse(b.body)]); const [st, j] = tra.shift(); if (!st) throw new TypeError('mat mang');
      return { ok: st < 300, status: st, json: async () => j };
    } });
  vm.runInContext(doc('vanhanh-chung.js') + '\n' + doc(tep), c);
  const nop = async (id, elements) => { await o[id].onsubmit({ preventDefault() {}, target: { elements, querySelector: () => nut } }); await cho(); };
  return { o, gui, nop, nut, khoa: () => gui.map(x => x[1].key) };
}
const D = { ten: 'a', uid: 1, ver: 1, chip: 5000, tuoi: true, gd: [], rut: [], lenh: [], ngan: [NGAN], tk: TK, nhan: [{ id: 0, ten: NGAN, so: 'GIA-000010' }], hang: [], vip: null, daMua: { ngay: 0, thang: 0 }, han: { ngay: 20000000, thang: 100000000 }, muc: { ...NR.CAU, ds: NR.CAU.muc, rutDa: 0 }, dk: { con: 0 }, km: null };
const BAN = [429, { error: 'Bạn thao tác quá nhanh' }], KHONG = [400, { error: 'Không nhận' }], MAT = [0], HONG = [500, { error: 'Lỗi' }];

const TRANG = {
  'rút': { duong: '/api/nr/rut', tep: 'naprut-web.js', D, xong: { id: 1 }, mo: h => h.o.tab[0].onclick(), gui: (h, so) => h.nop('rut', { chip: { value: String(so) }, nh: { value: '0' } }) },
  'chuyển': { duong: '/api/nr/chuyen', tep: 'nganhang-web.js', D: { ten: 'a', uid: 1, tk: TK, ds: [] }, xong: { ma: 'GL1', trung: false }, mo() {}, gui: (h, so) => h.nop('ck', { tk: { value: '1' }, tien: { value: String(so) }, nd: { value: 'NAPABCDEF' } }) },
  'nạp': { duong: '/api/nr/nap', tep: 'naprut-web.js', D, xong: { lenh: { id: 7 } }, mo() {}, gui: (h, so) => h.nop('nap', { tien: { value: String(so) }, ngan: { value: NGAN } }) },
};
for (const [ten, T] of Object.entries(TRANG)) {
  const chay = async tra => { const h = mo(T.tep, T.D, tra); await cho(); T.mo(h); return h; }, OK = [200, T.xong];
  test(`trang ${ten} giả lập: máy chủ báo bận (429) thì báo lỗi, mở lại nút và giữ khóa; bấm lại gửi đúng khóa cũ, xong thì khóa mới`, async () => {
    const h = await chay([BAN, BAN, OK, OK]);
    await T.gui(h, 1000); assert.equal(h.o.bao.textContent, 'Bạn thao tác quá nhanh'); assert.equal(h.nut.disabled, false);
    await T.gui(h, 1000); await T.gui(h, 1000); await T.gui(h, 1000);
    const k = h.khoa(); assert.equal(k.length, 4); assert.ok(h.gui.every(x => x[0] === T.duong)); assert.match(k[0], /^[\w-]{16,}$/);
    assert.deepEqual([k[1], k[2]], [k[0], k[0]]); assert.notEqual(k[3], k[0], 'lệnh mới sau khi đã nhận là lệnh khác');
  });
  test(`trang ${ten} giả lập: 429 rồi đổi số thì là lệnh khác, khóa mới; mất mạng và lỗi 500 cũng giữ khóa; bị từ chối 400 thì bỏ khóa`, async () => {
    let h = await chay([BAN, OK]); await T.gui(h, 1000); await T.gui(h, 2000); let k = h.khoa(); assert.notEqual(k[1], k[0]);
    h = await chay([MAT, HONG, BAN, KHONG, OK]); for (let i = 0; i < 5; i++) await T.gui(h, 1000);
    k = h.khoa(); assert.deepEqual([k[1], k[2], k[3]], [k[0], k[0], k[0]]); assert.notEqual(k[4], k[0]);
  });
}
