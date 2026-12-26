// Một chỗ cấu hình địa chỉ máy chủ (cauhinh.js): mặc định như cũ, tệp may-chu.env, biến môi trường đè lên tệp
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), { cauHinh } = require('../cauhinh.js');
const ROOT = path.join(__dirname, '..');
test('cấu hình: mặc định chỉ máy này; tệp; biến môi trường thắng tệp; ghi sai thì báo dòng', t => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-')), f = path.join(d, 'may-chu.env'); t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  assert.deepEqual(cauHinh({}, f), { giuChip: false, captcha: true, saoLuuGio: 0, saoLuuGiu: 14, saoLuuThuHai: '', canhBaoUrl: '', dir: path.join(ROOT, 'data'), host: '127.0.0.1', port: 8123, https: false, proxy: false, hosts: [], tz: '' });
  fs.writeFileSync(f, '\ufeff# ghi chú\r\nTEN_MIEN = a.vn, www.a.vn\r\nHTTPS=1\r\nPROXY="1"\r\nPORT=9000\r\nOMEGAVI_DATA=/srv/x\r\nTZ=Asia/Ho_Chi_Minh\r\n');
  assert.deepEqual(cauHinh({ PORT: '9100' }, f), { giuChip: false, captcha: true, saoLuuGio: 0, saoLuuGiu: 14, saoLuuThuHai: '', canhBaoUrl: '', dir: path.resolve('/srv/x'), host: '127.0.0.1', port: 9100, https: true, proxy: true, hosts: ['a.vn', 'www.a.vn'], tz: 'Asia/Ho_Chi_Minh' });
  for (const [s, re] of [['HOTS=1', /dòng 1: không có mục HOTS/], ['# x\nabc', /dòng 2/], ['PORT=abc', /PORT/]]) { fs.writeFileSync(f, s); assert.throws(() => cauHinh({}, f), re); }
});
test('địa chỉ chỉ nằm ở cauhinh.js: trang web gọi cùng nơi, dev.js không đọc cấu hình bản thật', () => {
  const doc = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
  for (const f of [...fs.readdirSync(ROOT).filter(f => f.endsWith('.js')), ...fs.readdirSync(path.join(ROOT, 'g')).filter(f => f.endsWith('.js')).map(f => 'g/' + f)]) assert.doesNotMatch(doc(f), /(fetch|EventSource)\(\s*['"`]https?:/, f);
  assert.doesNotMatch(doc('server.js'), /process\.env\.(HOST|PORT|HTTPS|PROXY|TEN_MIEN|OMEGAVI_DATA)/); assert.doesNotMatch(doc('dev.js'), /cauhinh/);
});
test('MAY_CHU_GIU_CHIP: mặc định tắt, chỉ nhận 0 hoặc 1, giá trị lạ thì báo lỗi rõ', t => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-')), f = path.join(d, 'may-chu.env'), ten = 'MAY_CHU_GIU_CHIP'; t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const voi = (env, tep = '') => { fs.writeFileSync(f, tep); return cauHinh(env, f).giuChip; };
  assert.deepEqual([voi({}), voi({ [ten]: '' }), voi({ [ten]: '0' }), voi({ [ten]: '1' })], [false, false, false, true]);
  assert.deepEqual([voi({}, `${ten}=1`), voi({}, `${ten} = "0"`), voi({}, `${ten}=`), voi({ [ten]: '0' }, `${ten}=1`), voi({ [ten]: '1' }, `${ten}=0`)], [true, false, false, false, true], 'biến môi trường thắng tệp');
  for (const x of ['true', 'on', 'co', '2', '01', '-1', '1 0', ' 1']) assert.throws(() => voi({ [ten]: x }), e => e.message === `MAY_CHU_GIU_CHIP chỉ nhận 1 (bật) hoặc 0 (tắt), đang ghi: ${x}`, x);
  assert.throws(() => voi({}, `${ten}=bat`), /MAY_CHU_GIU_CHIP.*đang ghi: bat/);
});
test('CAPTCHA_DANG_KY: mặc định bật, 0 là tắt, giá trị lạ thì báo lỗi', t => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-')), f = path.join(d, 'may-chu.env'), ten = 'CAPTCHA_DANG_KY'; t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const voi = (env, tep = '') => { fs.writeFileSync(f, tep); return cauHinh(env, f).captcha; };
  assert.deepEqual([voi({}), voi({}, `${ten}=0`), voi({ [ten]: '1' }, `${ten}=0`), voi({ [ten]: '0' })], [true, false, true, false]);
  assert.throws(() => voi({}, `${ten}=tat`), /CAPTCHA_DANG_KY chỉ nhận 1 \(bật\) hoặc 0 \(tắt\), đang ghi: tat/);
});
test('SAO_LUU_THU_HAI: tắt sẵn, đọc từ tệp hay biến môi trường, phải là đường dẫn đầy đủ', t => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ch-')), f = path.join(d, 'may-chu.env'), a = path.join(d, 'a'), b = path.join(d, 'b'); t.after(() => fs.rmSync(d, { recursive: true, force: true }));
  const voi = (env, tep = '') => { fs.writeFileSync(f, tep); return cauHinh(env, f).saoLuuThuHai; };
  assert.deepEqual([voi({}), voi({}, `SAO_LUU_THU_HAI="${a}"`), voi({ SAO_LUU_THU_HAI: b }, `SAO_LUU_THU_HAI=${a}`)], ['', a, b]);
  assert.throws(() => voi({}, 'SAO_LUU_THU_HAI=sao-luu-2'), /SAO_LUU_THU_HAI phải là đường dẫn đầy đủ/);
});
