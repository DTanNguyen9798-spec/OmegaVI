const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const doc = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const nap = ngu => {
  const c = { localStorage: { getItem: () => ngu }, window: {} };
  // Kiem tra ban LIVE (du 18 ma): bo phan /*{DEV*/...*/LIVE:}*/ de ban DEV chi con 8 ma khong anh huong
  vm.createContext(c); vm.runInContext(doc('g/en.js').replace(/\/\*\{DEV\*\/[^]*?\/\*LIVE:([^]*?)\}\*\//g, (_, t) => t) + ';this.enDich=enDich;this.enTu=EN_TU;this.ds=NGU_DS;this.ngu=NGU', c);
  return c;
};
const goc = nap('vi');
// Trang ho tro, cua hang mo phong (vanhanh-dich.js, chi DEV) cung can du 16 ngon ngu
const khoa = [...new Set((goc.enTu.trim() + '\n' + /VH_TU = `([^`]*)`/.exec(doc('vanhanh-dich.js'))[1].trim()).split('\n').map(l => l.slice(0, l.indexOf('|'))))];
const ma = goc.ds.map(x => x[0]).filter(x => x !== 'vi' && x !== 'en');
// km, lo chi co trong ban DEV (ban may dich, chua co nguoi ban ngu soat): co tep nhung khong nam trong ban LIVE
const maDev = ['km', 'lo'];
const dem = (s, k) => s.split(k).length;

test('bộ chọn có đủ ngôn ngữ, mỗi ngôn ngữ một tệp', () => {
  assert.deepEqual([...ma].sort(), 'zhcn zhtw hi es fr ar bn pt ru id ja de ko th nl pap'.split(' ').sort());
  assert.deepEqual(fs.readdirSync(path.join(__dirname, '..', 'g')).filter(f => /^ngu.+\.js$/.test(f)).sort(), [...ma, ...maDev].map(m => `ngu${m}.js`).sort());
});
// Moi khoa cua g/en.js thi 16 tep kia phai co (bai duoi), nen chi can so voi tieng Anh
test('câu báo của ván do máy chủ giữ (choi.js, g/choi.js, BN_LECH) đều có bản dịch', () => {
  const cau = f => [...doc(f).replace(/^\s*\/\/.*$/gm, '').replace(/new Error\('[^']*'\)/g, '').matchAll(/'([^'\\\n]+)'/g)].map(m => m[1]).filter(s => / /.test(s) && /[À-ỹ]/.test(s));
  const ds = [...cau('choi.js'), ...cau('g/choi.js'), /BN_LECH = '([^']+)'/.exec(doc('g/ban.js'))[1]]; assert.ok(ds.length > 15, String(ds.length));
  assert.deepEqual([...new Set(ds)].filter(s => /[ăâđêôơưạ-ỹ]/i.test(goc.enDich(s))), [], 'thêm vào g/en.js và mọi tệp g/ngu*.js');
});
for (const m of [...ma, ...maDev]) test(`g/ngu${m}.js: đủ khóa, đúng số ô # và @`, () => {
  let bang;
  vm.runInNewContext(doc(`g/ngu${m}.js`), { nguNap: s => { bang = s; } });
  const thay = new Map();
  for (const l of bang.trim().split('\n')) {
    const [vi, dich, du] = l.split('|');
    assert.ok(vi && dich && dich.trim() && du === undefined, l);
    assert.ok(!thay.has(vi), 'trùng: ' + vi);
    thay.set(vi, dich);
    assert.equal(dem(dich, '#'), dem(vi, '#'), l);
    assert.equal(dem(dich, '@'), dem(vi, '@'), l);
  }
  assert.deepEqual(khoa.filter(k => !thay.has(k)), [], 'thiếu khóa');
  assert.deepEqual([...thay.keys()].filter(k => !khoa.includes(k)), [], 'khóa thừa');
});
test('nạp bảng rồi dịch được câu ghép, giữ đúng số', () => {
  for (const m of ma) {
    const c = nap(m);
    assert.equal(c.ngu, m);
    vm.runInContext(doc(`g/ngu${m}.js`), c);
    const s = c.enDich('Thắng 1250 chip');
    assert.match(s, /1.?250/, m);
    assert.doesNotMatch(s, /Thắng|#/, m);
    assert.doesNotMatch(c.enDich('Hai Thành đánh 9♠'), /đánh|[#@]/, m);
  }
});
test('ô ngày sinh, câu chặn nước hay tuổi, mức tối đa bàn Live đều có bản dịch', () => {
  const c = nap('vi');
  vm.runInContext(doc('vanhanh-dich.js'), c);
  for (const s of ['Ngày sinh', 'Chỉ dùng để xét đủ 18 tuổi, không lưu lại.', 'Nhập ngày sinh của bạn để đăng ký.', 'Bạn chưa đủ 18 tuổi nên chưa đăng ký được.', 'Trang chưa phục vụ ở nước của bạn.', 'Mỗi ván đặt tối đa 1.000 chip.'])
    assert.doesNotMatch(c.enDich(s), /[ăâđêôơưạ-ỹ]/i, s);
});
test('mức cược từng bàn Live, khuyến mãi nạp, nạp rút: 17 thứ tiếng đều dịch, không tạm tiếng Anh', () => {
  const cau = ['10k - 1tỷ chip', '1.000 - 10tr chip', '100 - 500k chip', '10tr - 100tr chip', '10 - 5.000 chip', '-0,01 USD giả lập', '+0,50 USD giả lập', '1,2tr', '+1,5tr', '-1,5tr', '1,2tỷ', '+1,2tỷ', '-1,2tỷ', 'Thời hạn tự khóa', 'Lý do', 'Cam kết ván tới', 'Máy này đã đủ hai người nhận khuyến mãi, nên không nhận thêm được.',
    'Máy này đã có hai tài khoản bị khóa vì bào khuyến mãi, nên không nhận được khuyến mãi.', 'Bản này đang tắt xác minh số điện thoại.', 'Bàn này dành riêng.'], anh = [], vh = doc('vanhanh-dich.js');
  for (const m of ['en', ...ma]) {
    const c = nap(m); vm.runInContext(vh.slice(0, vh.indexOf('if (NGU ===')), c); if (m !== 'en') vm.runInContext(doc(`g/ngu${m}.js`), c);
    cau.forEach((s, i) => { const v = c.enDich(s); assert.doesNotMatch(v, /[đơưạ-ỹ]|\dtr\b/i, `${m}: ${s} => ${v}`); if (m === 'en') anh[i] = v; else if (s.length > 20) assert.notEqual(v, anh[i], `${m}: ${s}`); });
  }
});
test('LIVE phục vụ và đóng gói đủ tệp ngôn ngữ', () => {
  const { G } = require('../tep-live.js');
  for (const m of ma) assert.ok(G.includes(`ngu${m}.js`), m);
});
// Tỉ lệ trả riêng (g/tile.js, khối DEV) và dòng tin khi mức đổi (g/choi.js): câu ghép đúng như màn chơi dựng, số giữ nguyên chỗ
test('câu tỉ lệ trả riêng (chỉ DEV) dịch đủ ở mọi ngôn ngữ, giữ đúng số', () => {
  const vh = doc('vanhanh-dich.js'), rieng = 'Tỉ lệ trả thật của bạn ở trò này: khoảng 90,5%', cau = ['Ván đang dở giữ mức trả mặc định của trò, như lúc mở ván.', 'Ván sau theo tỉ lệ trả của bạn.', 'Tỉ lệ trả vừa đổi. Đóng trò rồi mở lại để xem mức mới.', `Tỉ lệ trả vừa đổi. ${rieng}.`, `Tỉ lệ trả vừa đổi. ${rieng} mỗi bước.`];
  for (const moi of ['', ' mỗi bước']) {
    cau.push(`Ván đang dở giữ tỉ lệ trả lúc mở ván: khoảng 96%${moi}. Ván sau theo tỉ lệ chung của trò: khoảng 95%${moi}.`);
    for (const chung of ['', ', tỉ lệ chung của trò là 95%']) for (const d of ['', ' (giảm 4,5 điểm vì bạn đang nhận khuyến mãi nạp)', ' (tăng 4,5 điểm vì bạn đang nhận khuyến mãi nạp)']) cau.push(`${rieng}${moi}${chung}${d}. Chỉ áp cho tài khoản của bạn.`);
  }
  for (const h of ['Thấp', 'Cao']) for (const k of ['từ 93,5% đến 95% tùy cửa', 'từ 87,02% đến 96,5% tùy loài', 'khoảng 95%']) cau.push(`${h} hơn mức chung (${k}) vì bạn đang nhận khuyến mãi nạp.`);
  cau.push('Tỉ lệ trả thật của bạn ở trò này: từ 85 đến 91,5% tùy loài.', 'Tỉ lệ trả vừa đổi. Tỉ lệ trả thật của bạn ở trò này: từ 85 đến 91,5%.', 'Ván sau theo mức phế của bạn.', 'Ván đang dở giữ mức phế lúc mở ván: 7,5% trên chip thắng.', 'Ván sau theo mức phế chung của trò: 5% trên chip thắng.', 'Mức phế của bạn ở trò này: 7,5% trên chip thắng, mức chung của trò là 5% (tăng 2,5 điểm vì bạn đang nhận khuyến mãi nạp).');
  cau.push('Người về nhất nhận số chip thu được, trừ 7,5% phế (làm tròn xuống).', 'Về nhất nhận cả bốn phần, trừ 7,5% phế (làm tròn xuống).', 'Người thắng nhận 92,5% cả gà, làm tròn xuống.', 'Tiền bàn giản lược: mỗi người góp mức cược, người nhất nhận 4 phần trừ 7,5% phế, tiền nhận được làm tròn xuống.');
  for (const m of ['en', ...ma, ...maDev]) {
    const c = nap('vi'); vm.runInContext(vh.slice(0, vh.indexOf('if (NGU ===')), c);
    if (m !== 'en') vm.runInContext(doc(`g/ngu${m}.js`), c);
    for (const s of cau) { const v = c.enDich(s); assert.doesNotMatch(v, /Tỉ lệ|Ván |trò|mức|phế|Phế|#/, `${m}: ${s} => ${v}`); const thu = (s.match(/\d+(?:,\d+)?/g) || []).map(n => n.replace(',', '[.,]')).join('[^]*'); assert.match(v, new RegExp(thu), `${m}: ${s} => ${v}`); } // số giữ đủ, đúng thứ tự
  }
});
// Bàn cá đổi mức, cảnh báo Thuyền, câu luật Mậu Binh và bắn cá theo mức riêng (chỉ DEV)
test('câu từ chối bàn cá, cảnh báo Thuyền, câu luật theo mức riêng dịch đủ ở mọi ngôn ngữ', () => {
  const cau = ['Tỉ lệ trả vừa đổi. Kéo lưới, đóng trò rồi mở lại.', 'Cập bến lúc này nhận ít hơn tiền đặt.', 'Đã qua 1 sóng, đang giữ 95 chip. Cập bến lúc này nhận đúng bằng tiền đặt.', 'Cập bến trước sóng 3 thì không lãi.',
    'Trả về lý thuyết 92,5% trên mỗi viên trúng cá, không phụ thuộc các viên trước.', 'Trả về lý thuyết trên mỗi viên trúng cá từ 90% đến 92% tùy loài, không phụ thuộc các viên trước.', 'Đo bằng máy: xếp theo gợi ý thu về khoảng 88%, xếp giỏi nhất khoảng 92% tổng đặt.'];
  for (const m of ['en', ...ma, ...maDev]) {
    const c = nap('vi');
    if (m !== 'en') vm.runInContext(doc(`g/ngu${m}.js`), c);
    for (const s of cau) assert.doesNotMatch(c.enDich(s), /Tỉ lệ|Kéo lưới|đóng trò|Cập bến|Trả về|không phụ thuộc|Đo bằng|#/, `${m}: ${s} => ${c.enDich(s)}`);
  }
});
