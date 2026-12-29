// Cong cu dieu khien may chu (may-chu/): bat tat that, sao luu, khoi phuc, chuyen may, chan Origin la. Cong 8170-8179, thu muc tam rieng.
const { xoa } = require('./win.js');
const test = require('node:test'), assert = require('node:assert'), http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { spawn, spawnSync } = require('node:child_process'), { DatabaseSync } = require('node:sqlite');
const { DieuHanh, ROOT } = require('../may-chu/dieu-hanh.js'), { taoTrang } = require('../may-chu/dieu-khien.js'), kho = require('../may-chu/kho.js'), TT = require('../may-chu/tien-trinh.js'), CH = require('../may-chu/cau-hinh.js'), DD = require('../may-chu/duong-dan.js');

const taoTam = () => fs.realpathSync.native(fs.mkdtempSync(path.join(os.tmpdir(), 'maychu-'))), tam = t => { const d = taoTam(); t.after(() => xoa(d)); return d; };
const dev = (d, ...a) => { const r = spawnSync(process.execPath, [path.join(ROOT, 'dev.js'), ...a], { encoding: 'utf8', timeout: 30000, env: { ...process.env, DEV_DATA: d } }); assert.equal(r.status, 0, r.stderr); return r.stdout; };
// May chinh dung ma that cua kho, du lieu trong thu muc tam
function dung(t, { cong = 8171, goc = ROOT, nguoi = true, cheDo = 'dev' } = {}) {
  // t.after chay theo thu tu dang ky: phai tat may truoc roi moi xoa thu muc. Xoa truoc thi Linux mat .chay.json, may chu con song va giu cong cua bai sau
  let dh; const d = taoTam(); t.after(async () => { try { if (dh) { for (const m of dh.tt.may) await dh.tatMay(m).catch(() => {}); dh.dong(); } } finally { xoa(d); } });
  const duLieu = path.join(d, 'cu'), thuMuc = path.join(d, 'cong-cu'); fs.mkdirSync(duLieu);
  if (nguoi) { dev(duLieu, 'accounts', 'seed', '3'); const ten = dev(duLieu, 'accounts', 'list').split('\n')[1].trim().split(/\s+/)[0]; dev(duLieu, 'accounts', 'credit', ten, 'chip', '12345'); }
  dh = new DieuHanh({ thuMuc, goc, duLieu, cheDo, noiSaoLuu: path.join(d, 'sao-luu') }); CH.sua(dh.tt.may[0].cauHinh, { cong }, cheDo);
  return { d, dh, m: dh.tt.may[0], duLieu };
}
const chip = d => kho.dauVan(path.join(d, kho.DB)).chip;
const sua = (d, n) => { const b = new DatabaseSync(path.join(d, kho.DB)); b.prepare("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = 1").run(n); b.close(); };
const goi = (cong, method, p, headers = {}, than) => new Promise((ok, loi) => { const r = http.request({ host: '127.0.0.1', port: cong, method, path: p, headers, agent: false }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => ok({ ma: s.statusCode, h: s.headers, d, j: (() => { try { return JSON.parse(d); } catch { return null; } })() })); }); r.on('error', loi); r.end(than); });

test('trang điều khiển: chặn Host lạ, Origin lạ, thiếu mã, sai kiểu; không phục vụ tệp khác', async t => {
  const { dh, m } = dung(t, { nguoi: false }), { server, ma } = taoTrang(dh), cong = 8170;
  await new Promise((ok, loi) => { server.once('error', loi); server.listen(cong, '127.0.0.1', ok); }); t.after(() => new Promise(r => { server.close(r); server.closeAllConnections(); }));
  const goc = `http://127.0.0.1:${cong}`, h = { host: `127.0.0.1:${cong}`, 'x-ma-truy-cap': ma }, js = { ...h, origin: goc, 'content-type': 'application/json' }, lenh = JSON.stringify({ lenh: 'cauHinh', may: m.ma, sua: { baoTri: true } });
  assert.equal((await goi(cong, 'GET', '/api/trang-thai', h)).ma, 200);
  assert.equal((await goi(cong, 'GET', '/api/trang-thai', { host: h.host })).ma, 401); assert.equal((await goi(cong, 'GET', '/api/trang-thai', { ...h, 'x-ma-truy-cap': 'x' })).ma, 401);
  for (const host of ['evil.example', `evil.example:${cong}`, '127.0.0.1', `127.0.0.1:${cong + 1}`]) { assert.equal((await goi(cong, 'GET', '/api/trang-thai', { ...h, host })).ma, 421, host); assert.equal((await goi(cong, 'GET', '/', { host })).ma, 421); }
  for (const origin of ['http://evil.example', 'null', `http://localhost:${cong}`, `https://127.0.0.1:${cong}`]) assert.equal((await goi(cong, 'POST', '/api/lam', { ...js, origin }, lenh)).ma, 403, origin);
  const { origin, ...thieu } = js; assert.equal((await goi(cong, 'POST', '/api/lam', thieu, lenh)).ma, 403);
  assert.equal((await goi(cong, 'POST', '/api/lam', { ...js, 'sec-fetch-site': 'cross-site' }, lenh)).ma, 403);
  assert.equal((await goi(cong, 'POST', '/api/lam', { ...js, 'content-type': 'text/plain' }, lenh)).ma, 415);
  assert.deepEqual(CH.doc(m.cauHinh), { cong: 8171 }, 'không lệnh nào bị chặn mà vẫn ghi');
  assert.equal((await goi(cong, 'POST', '/api/lam', js, lenh)).ma, 200); assert.equal(CH.doc(m.cauHinh).baoTri, true);
  for (const l of ['constructor', '__proto__', 'x', 7]) assert.equal((await goi(cong, 'POST', '/api/lam', js, JSON.stringify({ lenh: l }))).ma, 400);
  for (const p of ['/dieu-hanh.js', '/../server.js', '/%2e%2e/server.js', '/trang.html', '/api/lam']) assert.equal((await goi(cong, 'GET', p, h)).ma, 404, p);
  assert.equal((await goi(cong, 'GET', '/api/nhat-ky?may=../../x&loai=ra', h)).ma, 404);
  const trang = await goi(cong, 'GET', '/', { host: h.host }); assert.equal(trang.ma, 200); assert.ok(!trang.d.includes(ma)); assert.match(trang.h['content-security-policy'], /default-src 'none'/); assert.match(trang.h['content-security-policy'], /frame-ancestors 'none'/);
});

test('đường dẫn và cấu hình sai thì từ chối', t => {
  const d = tam(t), k = v => () => DD.kiemThuMuc(v, 'X', [path.join(d, 'a')]), win = process.platform === 'win32';
  for (const v of ['', null, 'abc', '../x', path.parse(d).root, os.homedir(), path.join(d, 'a'), path.join(d, 'a', 'b'), d, `${d}${path.sep}b${path.sep}..${path.sep}a`, `${d}\0x`, ...(win ? ['C:\\Windows\\x', '\\\\may\\o', '\\\\?\\C:\\x', '\\x', 'C:x', `${d}\\b:c`, `${d}\\b. `] : ['/etc/x', '/usr'])]) assert.throws(k(v), undefined, String(v));
  assert.equal(k(path.join(d, 'b', 'c'))(), path.join(d, 'b', 'c'));
  for (const s of [{ cong: 80 }, { cong: '8171' }, { la: 1 }, { __proto__: null, constructor: 1 }, { host: '0.0.0.0' }, { cdn: 'http://a.vn' }, { baoTri: 1 }, { thongBaoBaoTri: 'x'.repeat(201) }, { tenMien: 'https://a.vn' }, []]) assert.throws(() => CH.kiemSua(s, 'dev'), undefined, JSON.stringify(s));
  const f = path.join(d, 'may-chu.json'); fs.writeFileSync(f, '{"khoaLa":5,"nen":true}'); assert.deepEqual(CH.sua(f, { nen: null, cong: 8175 }, 'dev'), ['nen', 'cong']); assert.deepEqual(CH.doc(f), { khoaLa: 5, cong: 8175 });
  fs.writeFileSync(f, '{hong'); assert.throws(() => CH.sua(f, { nen: true }, 'dev'), /hỏng/); assert.equal(fs.readFileSync(f, 'utf8'), '{hong');
});

test('bật, bảo trì, đổi cổng, khởi động lại, tắt êm; không giết tiến trình lạ', { timeout: 180000 }, async t => {
  const { dh, m, duLieu } = dung(t), r = await dh.bat(m.ma); let x = await dh.xem(), y = x.may[0];
  assert.equal(y.trangThai, 'chay'); assert.equal(y.pid, r.pid); assert.equal(y.traLoi, true); assert.ok(kho.dangMo(duLieu));
  await assert.rejects(dh.bat(m.ma), /đang chạy/);
  assert.equal((await dh.ghiCauHinh(m.ma, { baoTri: true, thongBaoBaoTri: 'Nghỉ chút' })).canKhoiDongLai, false);
  for (let i = 0; i < 20; i++) { const s = await TT.thamDo(8171, undefined, duLieu); if (s.chiTiet?.baoTri) break; await TT.cho(300); if (i === 19) assert.fail('máy chủ không nhận bảo trì'); }
  assert.equal((await dh.ghiCauHinh(m.ma, { cong: 8173 })).canKhoiDongLai, true); y = (await dh.xem()).may[0]; assert.equal(y.cong, 8171); assert.equal(y.canKhoiDongLai, true);
  await dh.khoiDongLai(m.ma); y = (await dh.xem()).may[0]; assert.equal(y.cong, 8173); assert.equal(y.canKhoiDongLai, false); assert.notEqual(y.pid, r.pid);
  await assert.rejects(async () => new DieuHanh({ thuMuc: dh.dir }), /cửa sổ khác/);
  assert.equal((await dh.tat(m.ma)).em, true); assert.equal(TT.song(y.pid), false); assert.equal(kho.dangMo(duLieu), false); assert.equal((await dh.xem()).may[0].trangThai, 'tat');
  // So tien trinh cu nay la cua chuong trinh khac
  const la = spawn(process.execPath, ['-e', 'setInterval(()=>{},1000)'], { stdio: 'ignore' }); t.after(() => la.kill('SIGKILL'));
  CH.ghiJson(dh.tep(m.ma, '.chay.json'), { pid: la.pid, ma: 'a'.repeat(24), cong: 8173, host: '127.0.0.1' }); await dh.tat(m.ma); assert.equal(TT.song(la.pid), true);
  // Cong bi chuong trinh khac chiem: khong bat, khong tat no
  const s = http.createServer((q, p) => p.end('x')); await new Promise(ok => s.listen(8173, '127.0.0.1', ok)); t.after(() => s.close());
  await assert.rejects(dh.bat(m.ma), /Cổng 8173/); await assert.rejects(TT.dongNgoai(8173, '127.0.0.1'), /không phải máy chủ OmegaVI/);
});

test('máy chủ mở bằng tay: thấy được, phải xác nhận mới tắt', { timeout: 120000 }, async t => {
  const { dh, m, duLieu } = dung(t, { cong: 8174 }), c = spawn(process.execPath, [path.join(ROOT, 'dev.js')], { stdio: 'ignore', env: { ...process.env, DEV_DATA: duLieu, PORT: '8174' } }); t.after(() => c.kill('SIGKILL'));
  for (let i = 0; !(await TT.thamDo(8174)).laOmega; i++) { if (i > 80) assert.fail('không mở được'); await TT.cho(250); }
  assert.equal((await dh.xem()).may[0].trangThai, 'ngoai'); await assert.rejects(dh.bat(m.ma), /máy chủ khác mở/); await assert.rejects(dh.tat(m.ma), /mở bằng tay/); assert.ok(TT.song(c.pid));
  await dh.tat(m.ma, { ngoai: true }); assert.equal(kho.dangMo(duLieu), false);
});

test('sao lưu và khôi phục: đúng chip, giữ dữ liệu cũ, từ chối bản bị sửa, dọn bản tự động', { timeout: 180000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), goc = chip(duLieu); await dh.bat(m.ma);
  const ban = await dh.saoLuuNgay(m.ma); assert.equal(ban.chip, goc); const noi = path.join(d, 'sao-luu', ban.ten);
  assert.ok(fs.existsSync(path.join(noi, kho.KHOA))); await dh.tat(m.ma); sua(duLieu, 999); const doi = chip(duLieu); assert.notEqual(doi, goc);
  fs.writeFileSync(path.join(duLieu, 'ghi-chu.txt'), 'giu'); await dh.bat(m.ma);
  const k = await dh.khoiPhuc(m.ma, ban.ten); assert.equal(k.chip, goc); assert.equal((await dh.xem()).may[0].trangThai, 'chay', 'đang chạy thì bật lại'); await dh.tat(m.ma);
  assert.equal(chip(duLieu), goc); assert.equal(chip(k.giuLai), doi, 'dữ liệu trước khi khôi phục còn nguyên'); assert.equal(fs.readFileSync(path.join(duLieu, 'ghi-chu.txt'), 'utf8'), 'giu');
  for (const ten of ['../x', '..', ban.ten + '/..', 'x', null]) await assert.rejects(dh.khoiPhuc(m.ma, ten), /Tên bản sao lưu/);
  // Mat dien giua luc doi ten: tep cu nam trong giu-lai, chua co tep moi
  const g = path.join(duLieu, 'giu-lai-2026-01-01T00-00-00-000Z'); fs.mkdirSync(g); for (const f of fs.readdirSync(duLieu).filter(f => f.startsWith(kho.DB))) fs.renameSync(path.join(duLieu, f), path.join(g, f));
  CH.ghiJson(path.join(duLieu, 'dang-khoi-phuc.json'), { giuLai: path.basename(g) }); kho.donDo(duLieu); assert.equal(chip(duLieu), goc);
  // Ban bi sua
  sua(noi, 5e6); await assert.rejects(dh.khoiPhuc(m.ma, ban.ten), /mã kiểm không khớp/); assert.equal(chip(duLieu), goc);
  // Lich tu dong
  await dh.datSaoLuu({ thuMuc: path.join(d, 'sao-luu'), bat: true, gio: 1, giu: 1 }); assert.equal(await dh.nhip(), true); assert.equal(await dh.nhip(), false, 'chưa tới giờ');
  const cu = dh.tt.saoLuu, that = Date.now; try { Date.now = () => that() + 2 * 36e5; assert.equal(await dh.nhip(), true); } finally { Date.now = that; }
  const ds = kho.danhSach(cu.thuMuc); assert.equal(ds.filter(x => x.loai === 'tu-dong').length, 1); assert.ok(ds.some(x => x.ten === ban.ten), 'bản bấm tay không bị dọn');
  await assert.rejects(dh.datSaoLuu({ ...cu, thuMuc: path.join(duLieu, 'x') }), /trùng hoặc lồng/);
});

test('sao lưu, nạp sang thư mục khác: mang theo tệp quảng cáo của bản DEV; tệp mất thì đếm, không chặn', async t => {
  const { d, m, duLieu } = dung(t), a = 'a'.repeat(40), b = 'b'.repeat(40), le = path.join(duLieu, 'le-tep'), thuMuc = path.join(d, 'sl'), moi = path.join(d, 'nap'); fs.mkdirSync(le, { recursive: true }); fs.writeFileSync(path.join(le, a), 'hinh');
  const c = new DatabaseSync(path.join(duLieu, kho.DB)); c.exec('CREATE TABLE IF NOT EXISTS le_tep(ma TEXT PRIMARY KEY, kieu TEXT NOT NULL, loai TEXT NOT NULL, byte INTEGER NOT NULL, at INTEGER NOT NULL)'); for (const x of [a, b]) c.prepare("INSERT INTO le_tep VALUES(?, 'image/png', 'anh', 4, 1)").run(x); c.close();
  const ban = await kho.phu('saoLuu', { duLieu, thuMuc, may: m.ma, tenMay: 'A', loai: 'tay', cheDo: 'dev' }); assert.deepEqual(kho.danhSach(thuMuc).map(x => x.ten), [ban.ten]);
  const r = await kho.phu('khoiPhuc', { duLieu: moi, thuMuc, ten: ban.ten, cheDo: 'dev' }); assert.equal(r.thieuLe, 1); assert.deepEqual(fs.readdirSync(path.join(moi, 'le-tep')), [a]); assert.equal(fs.readFileSync(path.join(moi, 'le-tep', a), 'utf8'), 'hinh');
});

test('chuyển máy: dữ liệu khớp, chỉ máy mới chạy, máy cũ bị khóa; chuyển ngược lại', { timeout: 400000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), goc = chip(duLieu), moi = path.join(d, 'moi'); await dh.bat(m.ma);
  fs.mkdirSync(path.join(d, 'co-do')); fs.writeFileSync(path.join(d, 'co-do', 'a.txt'), 'x');
  await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: path.join(d, 'co-do'), cong: 8172 }), /thứ khác/); await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: path.join(ROOT, 'x'), cong: 8172 }), /trùng hoặc lồng/);
  await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: moi, cong: 8171 }), /Cổng 8171/); await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: moi, cong: 8172, loai: 'xa' }), /Chưa có/); assert.equal(fs.existsSync(moi), false);
  const cp = fs.promises.copyFile; fs.promises.copyFile = (...a) => { fs.promises.copyFile = cp; CH.sua(m.cauHinh, { dangKyMoiGio: 77 }, 'dev'); return cp(...a); }; // trang quan tri sua cau hinh giua luc chep ma
  const r = await dh.chuyen({ ten: 'Máy B', diaChi: 'choi.example.com', thuMuc: moi, cong: 8172 }); assert.equal(r.chip, goc); assert.equal(r.so.lech, 0); assert.equal(r.nhatKyDut, null);
  const x = await dh.xem(), b = x.may.find(y => y.dangDung); assert.equal(b.ten, 'Máy B'); assert.equal(b.trangThai, 'chay'); assert.equal(b.cong, 8172); assert.equal(x.may.find(y => y.ma === m.ma).trangThai, 'tat'); assert.equal(await TT.congTrong(8171), true);
  assert.deepEqual(CH.doc(b.cauHinh), { cong: 8172, dangKyMoiGio: 77, tenMien: 'choi.example.com' }); assert.equal(CH.doc(m.cauHinh).baoTri, true, 'máy cũ có ai mở tay cũng đang bảo trì');
  await assert.rejects(dh.bat(m.ma), /máy đang dùng/); await assert.rejects(dh.dungMayNay(m.ma), /vẫn đang chạy/); assert.equal(chip(duLieu), goc);
  assert.ok(fs.existsSync(path.join(moi, 'dev.js'))); for (const f of ['.git', 'may-chu.env', 'data/may-chu']) assert.equal(fs.existsSync(path.join(moi, f)), false, f);
  // Nguoc lai: may cu la thu muc goc co san ma, chi nap du lieu, du lieu cu cua no duoc giu
  await dh.tat(b.ma); dev(b.duLieu, 'accounts', 'credit', dev(b.duLieu, 'accounts', 'list').split('\n')[1].trim().split(/\s+/)[0], 'chip', '1000'); await dh.bat(b.ma);
  const n = await dh.chuyen({ ten: 'Máy chính', thuMuc: ROOT, cong: 8171 }); assert.equal(n.giuMa, true); assert.equal(n.chip, goc + 1000); assert.equal(chip(n.giuLaiDuLieu), goc); assert.equal(dh.tt.dangDung, m.ma); assert.equal(dh.tt.may.length, 2);
});

test('chuyển máy hỏng giữa chừng: quay về máy cũ và chạy lại; tắt ngang thì bấm quay về', { timeout: 300000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), goc = chip(duLieu), moMay = dh.moMay; await dh.bat(m.ma); await dh.ghiCauHinh(m.ma, { thongBaoBaoTri: 'của tôi' });
  dh.moMay = function (x) { return x === m ? moMay.call(this, x) : Promise.reject(new Error('hỏng thử.')); };
  await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: path.join(d, 'moi'), cong: 8172 }), /hỏng thử.*máy cũ còn nguyên và đã chạy lại/);
  assert.deepEqual(CH.doc(m.cauHinh), { cong: 8171, thongBaoBaoTri: 'của tôi' }); assert.equal(dh.tt.may.length, 1); assert.equal(dh.tt.chuyen, null); assert.equal((await dh.xem()).may[0].trangThai, 'chay');
  // Cong cu bi tat ngang khi dang chuyen
  dh.moMay = moMay; await dh.tat(m.ma); dh.tt.chuyen = { tu: m.ma, den: 'may-x', luc: 1, moiThem: true, dangChay: true, cauHinhCu: '{"cong":8171}' };
  await assert.rejects(dh.bat(m.ma), /chưa xong/); await dh.quayVe(); assert.equal((await dh.xem()).may[0].trangThai, 'chay'); await dh.tat(m.ma); assert.equal(chip(duLieu), goc);
});

test('đóng công cụ thì máy chủ vẫn chạy; mở lại nhận ra đúng tiến trình và tắt êm được', { timeout: 120000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), { pid } = await dh.bat(m.ma); dh.dong(); assert.ok(TT.song(pid));
  // Tien trinh khac, nhu cong cu that mo lai: khong con giu tay cam cua may chu
  const r = spawnSync(process.execPath, ['-e', `const { DieuHanh } = require(process.argv[1]); const dh = new DieuHanh({ thuMuc: process.argv[2] }); (async () => { const x = (await dh.xem()).may[0]; const k = await dh.tat(x.ma); dh.dong(); console.log(JSON.stringify([x.trangThai, x.pid, k.em])); })()`, path.join(ROOT, 'may-chu', 'dieu-hanh.js'), dh.dir], { encoding: 'utf8', timeout: 90000 });
  assert.equal(r.status, 0, r.stderr); assert.deepEqual(JSON.parse(r.stdout), ['chay', pid, true]); assert.equal(kho.dangMo(duLieu), false);
  dh.khoa = new DatabaseSync(path.join(d, 'x.db')); // de t.after dong duoc
});

test('bản máy chủ thường (server.js): bật, chuyển máy, mỗi máy một thư mục dữ liệu', { timeout: 200000 }, async t => {
  const { d, dh, m } = dung(t, { nguoi: false, cheDo: 'thuong' }), moi = path.join(d, 'moi'); await dh.bat(m.ma); assert.equal((await dh.xem()).may[0].chiTiet.moiTruong, 'LIVE');
  const r = await dh.chuyen({ ten: 'B', diaChi: 'a.example.com', thuMuc: moi, cong: 8172 }), b = dh.may(r.may); assert.equal(b.duLieu, path.join(moi, 'data')); assert.equal(r.so, null); assert.equal((await dh.xem()).may.find(x => x.dangDung).trangThai, 'chay');
});

test('cơ sở dữ liệu hỏng phần đầu: vẫn khôi phục được, giữ tệp hỏng; máy phụ hỏng không chặn máy chính', { timeout: 120000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), goc = chip(duLieu), ban = await dh.saoLuuNgay(m.ma), f = path.join(duLieu, kho.DB), pha = x => { const h = fs.openSync(x, 'r+'); fs.writeSync(h, Buffer.alloc(4096, 65), 0, 4096, 0); fs.closeSync(h); };
  pha(f); assert.equal(kho.dangMo(duLieu), false); const nd = fs.readFileSync(f);
  const k = await dh.khoiPhuc(m.ma, ban.ten); assert.equal(k.chip, goc); assert.equal(chip(duLieu), goc); assert.deepEqual(fs.readFileSync(path.join(k.giuLai, kho.DB)), nd);
  const phu = path.join(d, 'phu'); fs.mkdirSync(phu); fs.writeFileSync(path.join(phu, kho.DB), Buffer.alloc(8192, 65)); dh.tt.may.push({ ...m, ma: 'may-phu', ten: 'Phụ', duLieu: phu, cauHinh: path.join(phu, 'may-chu.json') });
  await dh.bat(m.ma); await dh.tat(m.ma);
  // Dang co nguoi mo ma tep hong thi van phai thay la dang mo
  const w = new DatabaseSync(f); w.exec('PRAGMA journal_mode=WAL; BEGIN; SELECT * FROM players'); try { pha(f); assert.equal(kho.dangMo(duLieu), true); } finally { w.close(); }
});

test('chuyển sang máy đã có mà lỗi: thư mục cũ của nó được trả lại; máy thiếu dữ liệu không bật được', { timeout: 200000 }, async t => {
  const { d, dh, m } = dung(t), g = path.join(d, 'phu'), dl = path.join(g, 'data', 'dev'), duCho = kho.duCho; fs.mkdirSync(dl, { recursive: true });
  for (const f of ['omegavi-may.json', 'rieng.txt', 'dev.js']) fs.writeFileSync(path.join(g, f), '{}'); fs.copyFileSync(path.join(m.duLieu, kho.DB), path.join(dl, kho.DB)); const phu = { ...m, ma: 'may-phu', ten: 'Phụ', goc: g, duLieu: dl, cauHinh: path.join(dl, 'may-chu.json') }; dh.tt.may.push(phu);
  const thu = async re => { await assert.rejects(dh.chuyen({ ten: 'Tên mới', thuMuc: g, cong: 8172 }), re); assert.ok(fs.existsSync(path.join(g, 'rieng.txt'))); assert.ok(fs.existsSync(path.join(dl, kho.DB))); assert.equal(phu.ten, 'Phụ'); assert.equal(dh.tt.chepDo ?? null, null); assert.deepEqual(fs.readdirSync(d).filter(x => x.startsWith('phu.giu-lai')), []); };
  t.after(() => { kho.duCho = duCho; });
  kho.duCho = () => { throw new Error('sắp đầy'); }; await thu(/sắp đầy/); assert.equal(fs.readdirSync(d).filter(x => x.startsWith('phu')).length, 1, 'hết chỗ thì chưa đổi tên gì'); kho.duCho = duCho;
  const cp = fs.promises.copyFile; let n = 0; fs.promises.copyFile = (...a) => ++n > 5 ? Promise.reject(new Error('hỏng lúc chép')) : cp(...a); try { await thu(/hỏng lúc chép/); } finally { fs.promises.copyFile = cp; }
  const moMay = dh.moMay; dh.moMay = function (x) { return x === m ? moMay.call(this, x) : Promise.reject(new Error('hỏng lúc bật.')); }; await thu(/hỏng lúc bật/);
  // Khong dat lai duoc thu muc: may cu van chay lai, chepDo con do; lan chuyen sau lam not truoc, khong ghi de
  await dh.bat(m.ma); dh.traMa = () => { throw new Error('tệp đang bị giữ'); };
  await assert.rejects(dh.chuyen({ ten: 'Tên mới', thuMuc: g, cong: 8172 }), /hỏng lúc bật.*đã chạy lại/); assert.ok(dh.dangChay(m)); const cd = { ...dh.tt.chepDo }; assert.equal(cd.goc, g); assert.ok(fs.existsSync(path.join(cd.giuLai, 'rieng.txt')));
  await assert.rejects(dh.chuyen({ ten: 'Tên mới', thuMuc: g, cong: 8172 }), /tệp đang bị giữ/); assert.deepEqual(CH.doc(dh.tepTT).chepDo, cd); assert.equal(CH.doc(dh.tepTT).may[0].coDuLieu, true); delete dh.traMa;
  await dh.tat(m.ma); await thu(/hỏng lúc bật/); dh.moMay = moMay;
  // Tat ngang giua luc chep: mo lai cong cu thi tra lai thu muc
  const giu = `${g}.giu-lai-1`; fs.renameSync(g, giu); fs.mkdirSync(g); fs.writeFileSync(path.join(g, 'omegavi-may.json'), '{}'); dh.traMa({ goc: g, giuLai: giu }); assert.ok(fs.existsSync(path.join(g, 'rieng.txt')));
  for (const f of fs.readdirSync(dl)) if (f.startsWith(kho.DB)) fs.rmSync(path.join(dl, f));
  await assert.rejects(dh.dungMayNay(phu.ma), /chưa có dữ liệu/); dh.tt.dangDung = phu.ma; await assert.rejects(dh.bat(phu.ma), /Không thấy cơ sở dữ liệu/); assert.equal(fs.existsSync(path.join(dl, kho.DB)), false); dh.tt.dangDung = m.ma;
});

test('công cụ không mở được trong thư mục máy do chuyển máy tạo ra', t => {
  const d = tam(t), g = path.join(d, 'ban'); fs.mkdirSync(path.join(g, 'may-chu'), { recursive: true }); fs.writeFileSync(path.join(g, 'omegavi-may.json'), JSON.stringify({ congCu: ROOT }));
  assert.throws(() => new DieuHanh({ thuMuc: path.join(d, 'x'), goc: g }), e => e.message.includes(ROOT) && /do công cụ điều khiển tạo ra/.test(e.message)); assert.equal(fs.existsSync(path.join(d, 'x')), false);
  // Chay that tu ban chep
  for (const f of fs.readdirSync(path.join(ROOT, 'may-chu'))) fs.copyFileSync(path.join(ROOT, 'may-chu', f), path.join(g, 'may-chu', f)); for (const f of ['cauhinh-may.js']) fs.copyFileSync(path.join(ROOT, f), path.join(g, f));
  const r = spawnSync(process.execPath, [path.join(g, 'may-chu', 'dieu-khien.js'), '--khong-mo'], { encoding: 'utf8', timeout: 15000, env: { ...process.env, DIEU_KHIEN_CONG: '8179' } }); assert.equal(r.status, 1); assert.match(r.stderr, /do công cụ điều khiển tạo ra/); assert.equal(fs.existsSync(path.join(g, 'data')), false);
});

test('tắt máy mở tay: máy chủ ở cổng đó mở dữ liệu khác thì không tắt', { timeout: 120000 }, async t => {
  const { d, dh, m, duLieu } = dung(t, { cong: 8174 }), khac = path.join(d, 'khac'), c = spawn(process.execPath, [path.join(ROOT, 'dev.js')], { stdio: 'ignore', env: { ...process.env, DEV_DATA: khac, PORT: '8174' } }); t.after(() => c.kill('SIGKILL'));
  for (let i = 0; !(await TT.thamDo(8174)).laOmega; i++) { if (i > 80) assert.fail('không mở được'); await TT.cho(250); }
  const giu = new DatabaseSync(path.join(duLieu, kho.DB)); giu.exec('PRAGMA journal_mode=WAL'); giu.prepare('SELECT COUNT(*) FROM players').get();
  try { await assert.rejects(dh.tat(m.ma, { ngoai: true }), /không phải tiến trình đang mở dữ liệu/); assert.ok(TT.song(c.pid)); } finally { giu.close(); }
});

test('bản thường: chuyển máy bỏ trống địa chỉ thì tên miền đang dùng còn nguyên, cả khi chuyển về thư mục có sẵn; ghi tên mới thì tên cũ hết nhận', { timeout: 400000 }, async t => {
  const { d, dh, m } = dung(t, { nguoi: false, cheDo: 'thuong' }), goc = path.join(d, 'goc'), tc = require('../may-chu/trinh-chuyen.js').taoTrinhChuyen('cung-may', dh), env = path.join(goc, 'may-chu.env');
  await tc.chepMa(ROOT, goc, (await tc.demMa(ROOT)).ds); m.goc = goc; fs.writeFileSync(env, 'TEN_MIEN=choi.vn\nSAO_LUU_GIU=9\n');
  const vao = async (cong, host) => (await goi(cong, 'GET', '/api/suckhoe', { host })).ma; await dh.bat(m.ma); assert.equal(await vao(8171, 'choi.vn'), 200);
  await dh.chuyen({ ten: 'B', diaChi: '', thuMuc: path.join(d, 'moi'), cong: 8172 }); assert.equal(await vao(8172, 'choi.vn'), 200); assert.match(fs.readFileSync(path.join(d, 'moi', 'may-chu.env'), 'utf8'), /SAO_LUU_GIU=9/);
  // Ve thu muc co san ma: cong cu khong dung toi may-chu.env o do, va tep do ghi ten khac
  fs.writeFileSync(env, 'TEN_MIEN=cu.vn\n'); assert.equal((await dh.chuyen({ ten: 'A', thuMuc: goc, cong: 8171 })).giuMa, true); assert.equal(await vao(8171, 'choi.vn'), 200); assert.equal(fs.readFileSync(env, 'utf8'), 'TEN_MIEN=cu.vn\n');
  await dh.chuyen({ ten: 'B', diaChi: 'moi.vn', thuMuc: path.join(d, 'moi'), cong: 8172 }); assert.equal(await vao(8172, 'moi.vn'), 200); assert.equal(await vao(8172, 'choi.vn'), 421);
});

test('HOST, HTTPS, PROXY, TEN_MIEN trong môi trường: công cụ báo rõ là không dùng, máy chủ không nhận', { timeout: 120000 }, async t => {
  const cu = { ...process.env }, dat = { HOST: '127.0.0.9', TEN_MIEN: 'a.vn', PROXY: '1', HTTPS: '' }; t.after(() => { for (const k in dat) if (k in cu) process.env[k] = cu[k]; else delete process.env[k]; });
  const { dh, m } = dung(t, { nguoi: false }), ghi = []; dh.ghi = s => ghi.push(s); Object.assign(process.env, dat);
  assert.deepEqual((await dh.xem()).bienBo, ['HOST', 'PROXY', 'TEN_MIEN']); const r = await dh.bat(m.ma); assert.deepEqual(r.bienBo, ['HOST', 'PROXY', 'TEN_MIEN']);
  assert.ok(ghi.some(s => /HOST, PROXY, TEN_MIEN/.test(s) && /Cấu hình/.test(s)), ghi.join('\n')); assert.match(dh.nhatKy(m.ma, 'loi'), /HOST, PROXY, TEN_MIEN/); assert.doesNotMatch((await dh.xem()).may[0].loiGanNhat ?? '', /TEN_MIEN/, 'lời nhắc không phải lỗi');
  await dh.tat(m.ma); for (const k in dat) delete process.env[k]; assert.deepEqual((await dh.xem()).bienBo, []);
});

test('khôi phục bị giết ở bất kỳ bước đổi tên nào: cơ sở dữ liệu và khóa luôn đi cùng nhau', { timeout: 180000 }, async t => {
  const { d, m, duLieu } = dung(t), thuMuc = path.join(d, 'sl'), khoa = x => { try { return fs.readFileSync(path.join(x, kho.KHOA), 'utf8'); } catch { return null; } };
  fs.writeFileSync(path.join(duLieu, kho.KHOA), 'khoa-moi'); const moi = chip(duLieu), ban = await kho.phu('saoLuu', { duLieu, thuMuc, may: m.ma, tenMay: 'A', loai: 'tay', cheDo: 'dev' });
  sua(duLieu, 999); const cu = chip(duLieu); assert.notEqual(cu, moi);
  const chan = path.join(d, 'chan.js'); fs.writeFileSync(chan, `const fs = require('node:fs'), path = require('node:path'), r = fs.renameSync; let n = Number(process.env.THU_BUOC);
fs.renameSync = (a, b) => { if (/^(omegavi\\.db|khoa-bi-mat)/.test(path.basename(a)) && n-- === 0) process.kill(process.pid, 'SIGKILL'); return r(a, b); };
const x = fs.rmSync; fs.rmSync = (f, o) => { if (path.basename(f) === 'dang-khoi-phuc.json' && n-- === 0) process.kill(process.pid, 'SIGKILL'); return x(f, o); };`);
  for (const [ten, coDb, coKhoa] of [['đủ hai', true, true], ['chỉ có khóa', false, true], ['chỉ có dữ liệu', true, false], ['trống', false, false]]) {
    let xong = false;
    for (let n = 0; !xong; n++) {
      assert.ok(n < 9); const x = path.join(d, `thu-${coDb}-${coKhoa}-${n}`), nhan = `${ten}, bước ${n}`; fs.mkdirSync(x);
      if (coDb) fs.copyFileSync(path.join(duLieu, kho.DB), path.join(x, kho.DB)); if (coKhoa) fs.writeFileSync(path.join(x, kho.KHOA), 'khoa-cu');
      const r = spawnSync(process.execPath, ['-r', chan, '-e', 'require(process.argv[1]).phu("khoiPhuc", JSON.parse(process.argv[2]))', path.join(ROOT, 'may-chu', 'kho.js'), JSON.stringify({ duLieu: x, thuMuc, ten: ban.ten, cheDo: 'dev' })], { encoding: 'utf8', timeout: 30000, env: { ...process.env, THU_BUOC: String(n) } });
      xong = r.status === 0; if (!xong) assert.equal(r.signal, 'SIGKILL', r.stderr);
      kho.donDo(x); kho.donDo(x); assert.equal(fs.existsSync(path.join(x, 'dang-khoi-phuc.json')), false);
      const co = [fs.existsSync(path.join(x, kho.DB)) ? chip(x) : null, khoa(x)], truoc = [coDb ? cu : null, coKhoa ? 'khoa-cu' : null];
      assert.ok([truoc, [moi, 'khoa-moi']].some(y => JSON.stringify(y) === JSON.stringify(co)), `${nhan}: ${JSON.stringify(co)}`); if (xong) assert.deepEqual(co, [moi, 'khoa-moi'], nhan);
    }
  }
});

test('khôi phục, chuyển máy, quay về, đổi máy đang dùng đều để lại dấu trong tệp chỉ thêm', { timeout: 200000 }, async t => {
  const { d, dh, m } = dung(t), tep = path.join(dh.dir, 'nhat-ky-viec.jsonl'), doc = () => fs.readFileSync(tep, 'utf8').trim().split('\n').map(x => JSON.parse(x)), ban = await dh.saoLuuNgay(m.ma); assert.equal(fs.existsSync(tep), false);
  const k = await dh.khoiPhuc(m.ma, ban.ten); let ds = doc(); assert.deepEqual(ds.map(x => [x.viec, x.tt]), [['Khôi phục', 'bat-dau'], ['Khôi phục', 'xong']]);
  assert.deepEqual(ds[0].vao, { may: m.ma, ban: ban.ten }); assert.equal(ds[1].ket.giuLai, k.giuLai); assert.equal(ds[1].ket.chip, k.chip); assert.equal(ds[0].ma, ds[1].ma); assert.ok(Date.parse(ds[0].luc) <= Date.parse(ds[1].luc));
  const dau = fs.readFileSync(tep, 'utf8'); await assert.rejects(dh.khoiPhuc(m.ma, 'x\ny')); ds = doc(); assert.equal(ds.length, 4); assert.equal(ds[3].tt, 'loi'); assert.match(ds[3].loi, /Tên bản sao lưu/);
  const moMay = dh.moMay; dh.moMay = () => Promise.reject(new Error('hỏng thử.')); await assert.rejects(dh.chuyen({ ten: 'B', diaChi: 'b.vn', thuMuc: path.join(d, 'moi'), cong: 8172 }), /hỏng thử/); dh.moMay = moMay;
  ds = doc(); assert.deepEqual(ds.slice(4).map(x => [x.viec, x.tt]), [['Chuyển máy', 'bat-dau'], ['Chuyển máy', 'loi']]); assert.deepEqual(ds[4].vao, { tu: m.ma, ten: 'B', diaChi: 'b.vn', thuMuc: path.join(d, 'moi'), cong: 8172 });
  await assert.rejects(dh.quayVe()); await dh.dungMayNay(m.ma); assert.deepEqual(doc().slice(6).map(x => [x.viec, x.tt]), [['Quay về máy cũ', 'bat-dau'], ['Quay về máy cũ', 'loi'], ['Đổi máy đang dùng', 'bat-dau'], ['Đổi máy đang dùng', 'xong']]);
  assert.ok(fs.readFileSync(tep, 'utf8').startsWith(dau)); if (process.platform !== 'win32') assert.equal(fs.statSync(tep).mode & 0o777, 0o600);
});

test('khôi phục bị ngắt lúc cơ sở dữ liệu cũ đã dời đi, rồi ai đó mở tay máy chủ làm nảy tệp rỗng: vẫn trả lại đúng dữ liệu cũ', async t => {
  const { d } = dung(t, { nguoi: false }), DO = 'dang-khoi-phuc.json', L = 'giu-lai-2026-01-01T00-00-00-000Z';
  const tao = (f, chu, wal) => { const b = new DatabaseSync(f); if (wal) b.exec('PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0'); b.exec(`CREATE TABLE players(id INTEGER PRIMARY KEY, name TEXT, w TEXT); INSERT INTO players VALUES(1, '${chu}', '{}')`); return b; };
  const ten = x => { const b = new DatabaseSync(path.join(x, kho.DB)); try { return b.prepare('SELECT name FROM players').get().name; } finally { b.close(); } };
  for (const coCu of [true, false]) {
    const x = path.join(d, `mo-tay-${coCu}`), tam = path.join(x, 'tam-nap-abc123'); fs.mkdirSync(tam, { recursive: true }); tao(path.join(tam, kho.DB), 'moi').close();
    if (coCu) { fs.mkdirSync(path.join(x, L)); tao(path.join(x, L, kho.DB), 'cu').close(); fs.writeFileSync(path.join(x, L, kho.KHOA), 'khoa-cu'); }
    CH.ghiJson(path.join(x, DO), { giuLai: L, tam: 'tam-nap-abc123', truoc: coCu ? [kho.DB, kho.KHOA] : [] });
    const b = tao(path.join(x, kho.DB), 'rong', true); fs.writeFileSync(path.join(x, kho.KHOA), 'khoa-rong');
    assert.throws(() => kho.donDo(x), /đang được một máy chủ mở/, 'máy chủ mở tay còn chạy thì không đổi tệp dưới chân nó'); assert.ok(fs.existsSync(path.join(x, DO)));
    // May chu mo tay bi giet: con lai nhat ky -wal cua tep rong, khong duoc de no dinh vao co so du lieu cu
    const wal = fs.readFileSync(path.join(x, kho.DB + '-wal')); assert.ok(wal.length); b.close(); fs.writeFileSync(path.join(x, kho.DB + '-wal'), wal);
    kho.donDo(x); assert.equal(fs.existsSync(path.join(x, DO)), false); assert.equal(fs.existsSync(path.join(x, kho.DB + '-wal')), false);
    if (coCu) { assert.equal(ten(x), 'cu'); assert.equal(fs.readFileSync(path.join(x, kho.KHOA), 'utf8'), 'khoa-cu'); } else for (const f of [kho.DB, kho.KHOA]) assert.equal(fs.existsSync(path.join(x, f)), false);
    assert.ok(fs.readdirSync(x).some(f => f.startsWith(`${kho.DB}.do-dang-`)), 'tệp rỗng chỉ đổi tên, không xóa');
  }
  // Da dat xong co so du lieu moi, chi chua kip xoa tep dau; may chu mo tay da ghi them vao do: giu ban moi
  const y = path.join(d, 'da-xong'); fs.mkdirSync(path.join(y, 'tam-nap-abc123'), { recursive: true }); fs.mkdirSync(path.join(y, L)); tao(path.join(y, L, kho.DB), 'cu').close();
  CH.ghiJson(path.join(y, DO), { giuLai: L, tam: 'tam-nap-abc123', truoc: [kho.DB] }); tao(path.join(y, kho.DB), 'moi').close(); kho.donDo(y); assert.equal(ten(y), 'moi'); assert.equal(fs.existsSync(path.join(y, DO)), false);
});

test('bản thường: chuyển về thư mục có sẵn mã thì mang cả HTTPS, PROXY, HOST của máy cũ; TEN_MIEN, HOST sai dạng thì báo trước khi tắt máy cũ', { timeout: 300000 }, async t => {
  const { d, dh, m } = dung(t, { nguoi: false, cheDo: 'thuong' }), tc = require('../may-chu/trinh-chuyen.js').taoTrinhChuyen('cung-may', dh), ds = (await tc.demMa(ROOT)).ds, A = path.join(d, 'a'), B = path.join(d, 'b');
  for (const x of [A, B]) await tc.chepMa(ROOT, x, ds); m.goc = A; const env = path.join(A, 'may-chu.env');
  const b = { ...m, ma: 'may-b', ten: 'B', goc: B, duLieu: path.join(B, 'data'), cauHinh: path.join(B, 'data', 'may-chu.json') };
  fs.writeFileSync(env, 'TEN_MIEN=https://choi.vn\nHTTPS=1\nPROXY=1\n'); const { pid } = await dh.bat(m.ma); dh.tt.may.push(b);
  await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: B, cong: 8172 }), /TEN_MIEN.*Máy cũ/s); assert.ok(TT.song(pid), 'máy cũ không bị tắt'); assert.equal(dh.tt.chuyen, null); assert.equal(CH.doc(m.cauHinh).baoTri, undefined);
  fs.writeFileSync(env, 'HTTPS=1\nPROXY=1\nHOST=sai_dang\n'); await assert.rejects(dh.chuyen({ ten: 'B', thuMuc: B, cong: 8172 }), /HOST.*Máy cũ/s); assert.ok(TT.song(pid));
  fs.writeFileSync(env, 'TEN_MIEN=https://choi.vn\nHTTPS=1\nPROXY=1\nHOST=localhost\n');
  // Co ten mien moi thi ten cu khong dung toi; HTTPS, PROXY van phai mang sang
  const r = await dh.chuyen({ ten: 'B', diaChi: 'moi.vn', thuMuc: B, cong: 8172 }); assert.equal(r.giuMa, true); assert.deepEqual(CH.doc(b.cauHinh), { cong: 8172, tenMien: 'moi.vn', https: true, proxy: true, host: 'localhost' });
  // May dang dung khong bat, may-chu.json ghi ro la tat: khong lay lai tu may-chu.env
  CH.sua(b.cauHinh, { https: false, proxy: null }, 'thuong'); fs.writeFileSync(path.join(B, 'may-chu.env'), 'HTTPS=1\nPROXY=1\n'); fs.writeFileSync(env, '');
  await dh.chuyen({ ten: 'A', thuMuc: A, cong: 8171 }); assert.deepEqual(CH.doc(m.cauHinh), { cong: 8171, tenMien: 'moi.vn', https: false, proxy: true, host: 'localhost' });
});

test('chuyển lại vào máy đích đang có lần nạp bị tắt ngang: dữ liệu và khóa cũ của nó còn nguyên, bị tắt ngang lần nữa cũng không lẫn', { timeout: 200000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), thuMuc = path.join(d, 'sao-luu'), DO = 'dang-khoi-phuc.json', khoa = x => fs.readFileSync(path.join(x, kho.KHOA), 'utf8');
  const khoaMoi = khoa(duLieu), moi = chip(duLieu), ban = await dh.saoLuuNgay(m.ma), goc = path.join(d, 'goc-cu'); fs.mkdirSync(goc);
  fs.copyFileSync(path.join(duLieu, kho.DB), path.join(goc, kho.DB)); fs.writeFileSync(path.join(goc, kho.KHOA), 'khoa-cu'); sua(goc, 999); const cu = chip(goc); assert.notEqual(cu, moi);
  const chan = path.join(d, 'chan.js'); fs.writeFileSync(chan, `const fs = require('node:fs'), path = require('node:path'), r = fs.renameSync; let n = Number(process.env.THU_BUOC);
fs.renameSync = (a, b) => { if (/^tam-nap-/.test(path.basename(path.dirname(a))) || /^giu-lai-/.test(path.basename(path.dirname(b)))) if (n-- === 0) process.kill(process.pid, 'SIGKILL'); return r(a, b); };`);
  const nap = (x, n) => { const r = spawnSync(process.execPath, ['-r', chan, '-e', 'require(process.argv[1]).phu("khoiPhuc", JSON.parse(process.argv[2]))', path.join(ROOT, 'may-chu', 'kho.js'), JSON.stringify({ duLieu: x, thuMuc, ten: ban.ten, cheDo: 'dev' })], { encoding: 'utf8', timeout: 30000, env: { ...process.env, THU_BUOC: String(n) } }); assert.equal(r.signal, 'SIGKILL', r.stderr); assert.ok(fs.existsSync(path.join(x, DO))); };
  // Buoc 0: truoc khi doi co so du lieu cu di; 1: truoc khi doi khoa cu di; 2, 3: truoc khi dat khoa, co so du lieu moi
  for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) {
    const x = path.join(d, `hai-lan-${a}-${b}`); fs.cpSync(goc, x, { recursive: true }); nap(x, a); nap(x, b); kho.donDo(x); assert.deepEqual([chip(x), khoa(x)], [cu, 'khoa-cu'], `tắt ngang ở bước ${a} rồi ${b}`);
  }
  // Chuyen that, may dich la thu muc co san ma (chi nap du lieu)
  const dl = path.join(d, 'phu'); fs.cpSync(goc, dl, { recursive: true }); nap(dl, 3); dh.tt.may.push({ ...m, ma: 'may-phu', ten: 'Phụ', duLieu: dl, cauHinh: path.join(dl, 'may-chu.json') });
  const r = await dh.chuyen({ ten: 'Phụ', thuMuc: ROOT, cong: 8172 }); assert.equal(r.giuMa, true); assert.equal(r.chip, moi); assert.equal(khoa(dl), khoaMoi);
  assert.ok(r.giuLaiDuLieu, 'phải giữ lại dữ liệu cũ'); assert.deepEqual([chip(r.giuLaiDuLieu), khoa(r.giuLaiDuLieu)], [cu, 'khoa-cu']); assert.equal(fs.existsSync(path.join(dl, DO)), false);
});

// Du lieu cu: mot co so du lieu bi tat ngang, phan ghi cuoi (chip) chi nam trong nhat ky -wal. Roi khoi phuc bi ngat ngay sau khi doi tep chinh di
const L_CU = 'giu-lai-2026-01-01T00-00-00-000Z', DO_TEP = 'dang-khoi-phuc.json';
function doDang(duLieu, n) {
  const f = path.join(duLieu, kho.DB), b = new DatabaseSync(f); b.exec('PRAGMA journal_mode=WAL; PRAGMA wal_autocheckpoint=0'); b.prepare("UPDATE players SET w = json_set(w, '$.chip', ?) WHERE id = 1").run(n);
  const giu = [f, f + '-wal'].map(x => fs.readFileSync(x)); b.close(); const tong = chip(duLieu); for (const x of ['', '-wal', '-shm']) fs.rmSync(f + x, { force: true });
  const g = path.join(duLieu, L_CU); fs.mkdirSync(g); fs.writeFileSync(path.join(g, kho.DB), giu[0]); fs.writeFileSync(f + '-wal', giu[1]);
  CH.ghiJson(path.join(duLieu, DO_TEP), { giuLai: L_CU, tam: 'tam-nap-abc123', truoc: [kho.DB, kho.DB + '-wal', kho.KHOA] }); return tong;
}
for (const cheDo of ['dev', 'thuong']) test(`khôi phục còn dở (${cheDo}): mở tay máy chủ hay gõ lệnh đều bị từ chối, nhật ký -wal cũ còn nguyên; bật bằng công cụ thì dữ liệu cũ về đủ`, { timeout: 120000 }, async t => {
  const { dh, m, duLieu } = dung(t, { cheDo, nguoi: cheDo === 'dev' });
  if (cheDo === 'thuong') { const s = require('../server.js').openDb(duLieu); s.q("INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES('a', 'a', x'00', x'00', '{\"chip\":1}', 0, 0)").run(); s.db.close(); }
  const tong = doDang(duLieu, 777), wal = path.join(duLieu, kho.DB + '-wal'), truoc = fs.readFileSync(wal), ds = fs.readdirSync(duLieu);
  for (const a of cheDo === 'dev' ? [['dev.js'], ['dev.js', 'accounts', 'list']] : [['server.js'], ['server.js', '--sao-luu'], ['server.js', '--kiem-nhat-ky']]) {
    const r = spawnSync(process.execPath, a, { cwd: ROOT, encoding: 'utf8', timeout: 20000, env: { ...process.env, [cheDo === 'dev' ? 'DEV_DATA' : 'OMEGAVI_DATA']: duLieu, PORT: '8174' } });
    assert.equal(r.status, 1, `${a}: ${r.stdout}`); assert.match(r.stderr, /^Lần khôi phục dữ liệu trước bị ngắt giữa chừng.*dieu-khien\.js/m); assert.deepEqual(fs.readdirSync(duLieu), ds); assert.deepEqual(fs.readFileSync(wal), truoc);
  }
  await dh.bat(m.ma); await dh.tat(m.ma); assert.equal(chip(duLieu), tong); assert.equal(fs.existsSync(path.join(duLieu, DO_TEP)), false);
});

test('máy có lần nạp bị ngắt: đổi máy đang dùng, sao lưu, chuyển máy đều đặt lại dữ liệu cũ thay vì báo chưa có dữ liệu', { timeout: 200000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), dl = path.join(d, 'phu'); fs.cpSync(duLieu, dl, { recursive: true }); fs.rmSync(path.join(dl, 'may-chu.json'));
  dh.tt.may.push({ ...m, ma: 'may-phu', ten: 'Phụ', duLieu: dl, cauHinh: path.join(dl, 'may-chu.json') }); const tong = doDang(dl, 555);
  await dh.dungMayNay('may-phu'); assert.equal(dh.tt.dangDung, 'may-phu'); assert.equal(chip(dl), tong);
  fs.rmdirSync(path.join(dl, L_CU)); const hai = doDang(dl, 666); assert.equal((await dh.saoLuuNgay('may-phu')).chip, hai);
  fs.rmdirSync(path.join(dl, L_CU)); const ba = doDang(dl, 888); assert.equal((await dh.chuyen({ ten: 'Mới', thuMuc: path.join(d, 'moi'), cong: 8172, chapNhanLech: true })).chip, ba);
});

test('đang đặt lại dữ liệu cũ mà bị ngắt lần nữa ở bất kỳ tệp nào: lần sau vẫn đủ phần ghi cuối trong nhật ký -wal', { timeout: 120000 }, async t => {
  const { d, duLieu } = dung(t), chan = path.join(d, 'chan.js');
  fs.writeFileSync(chan, `const fs = require('node:fs'), r = fs.renameSync; let n = Number(process.env.THU_BUOC); fs.renameSync = (a, b) => { if (n-- === 0) process.kill(process.pid, 'SIGKILL'); return r(a, b); };`);
  for (let i = 0; i < 4; i++) {
    const x = path.join(d, `don-${i}`); fs.cpSync(duLieu, x, { recursive: true }); const tong = doDang(x, 4321), g = path.join(x, L_CU);
    for (const f of [kho.DB + '-wal', kho.KHOA]) fs.renameSync(path.join(x, f), path.join(g, f));
    const r = spawnSync(process.execPath, ['-r', chan, '-e', 'require(process.argv[1]).donDo(process.argv[2])', path.join(ROOT, 'may-chu', 'kho.js'), x], { encoding: 'utf8', timeout: 30000, env: { ...process.env, THU_BUOC: String(i) } }); assert.equal(r.signal ?? r.status, i < 3 ? 'SIGKILL' : 0, r.stderr);
    kho.dangMo(x); kho.donDo(x); assert.equal(chip(x), tong, `bước ${i}`); assert.ok(fs.existsSync(path.join(x, kho.KHOA)));
  }
});

test('khôi phục bị tắt ngang: thư mục tạm (có khóa bí mật) và tệp dấu viết dở được dọn, dữ liệu và khóa còn đủ', { timeout: 200000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), thuMuc = path.join(d, 'sao-luu'), ban = await dh.saoLuuNgay(m.ma), tong = chip(duLieu), chan = path.join(d, 'chan.js');
  const rac = x => fs.readdirSync(x).filter(f => /^tam-nap-|\.tam$/.test(f));
  // chep: sau khi chep khoa vao thu muc tam, truoc khi co tep dau; dau: tep dau da ghi ra ten tam, chua doi ten; doi: co tep dau, chua doi tep nao
  fs.writeFileSync(chan, `const fs = require('node:fs'), path = require('node:path'), c = fs.copyFileSync, r = fs.renameSync, ct = () => process.kill(process.pid, 'SIGKILL'), o = process.env.THU_LUC;
fs.copyFileSync = (a, b, m) => { const x = c(a, b, m); if (o === 'chep' && path.basename(b) === 'khoa-bi-mat') ct(); return x; };
fs.renameSync = (a, b) => { if (o === 'dau' && path.basename(b) === 'dang-khoi-phuc.json' || o === 'doi' && /^giu-lai-/.test(path.basename(path.dirname(b)))) ct(); return r(a, b); };`);
  for (const luc of ['chep', 'dau', 'doi']) {
    const x = path.join(d, `rac-${luc}`); fs.cpSync(duLieu, x, { recursive: true }); fs.mkdirSync(path.join(x, 'tam-nap-ghi-chu-cua-toi')); fs.writeFileSync(path.join(x, 'khac.tam'), 'x');
    const r = spawnSync(process.execPath, ['-r', chan, '-e', 'require(process.argv[1]).phu("khoiPhuc", JSON.parse(process.argv[2]))', path.join(ROOT, 'may-chu', 'kho.js'), JSON.stringify({ duLieu: x, thuMuc, ten: ban.ten, cheDo: 'dev' })], { encoding: 'utf8', timeout: 30000, env: { ...process.env, THU_LUC: luc } }); assert.equal(r.signal, 'SIGKILL', r.stderr);
    assert.ok(rac(x).some(f => f !== 'khac.tam' && f !== 'tam-nap-ghi-chu-cua-toi'), luc); kho.donDo(x);
    assert.deepEqual(rac(x).sort(), ['khac.tam', 'tam-nap-ghi-chu-cua-toi'], luc); assert.equal(chip(x), tong, luc); assert.ok(fs.existsSync(path.join(x, kho.KHOA)));
  }
  kho.donDo(path.join(d, 'khong-co'));
});

test('sao lưu bị tắt ngang: thư mục tạm (có khóa bí mật) được dọn sau một giờ; bản thật, thư mục lạ và lần đang chép không bị đụng', { timeout: 200000 }, async t => {
  const { d, dh, m, duLieu } = dung(t), thuMuc = path.join(d, 'sao-luu'), that = await dh.saoLuuNgay(m.ma), chan = path.join(d, 'chan-sl.js'), xua = new Date(Date.now() - 2 * 36e5);
  const lui = x => { for (const f of fs.readdirSync(x)) fs.utimesSync(path.join(x, f), xua, xua); fs.utimesSync(x, xua, xua); }, tao = (ten, tep) => { const x = path.join(thuMuc, ten); fs.mkdirSync(x); for (const f of tep) fs.writeFileSync(path.join(x, f), 'x'); lui(x); return ten; };
  fs.writeFileSync(chan, `const fs = require('node:fs'), path = require('node:path'), c = fs.copyFileSync; fs.copyFileSync = (a, b, m) => { const x = c(a, b, m); if (path.basename(b) === 'khoa-bi-mat' && /^tam-/.test(path.basename(path.dirname(b)))) process.kill(process.pid, 'SIGKILL'); return x; };`);
  const r = spawnSync(process.execPath, ['-r', chan, '-e', 'require(process.argv[1]).phu("saoLuu", JSON.parse(process.argv[2]))', path.join(ROOT, 'may-chu', 'kho.js'), JSON.stringify({ duLieu, thuMuc, may: m.ma, tenMay: 'A', loai: 'tay', cheDo: 'dev' })], { encoding: 'utf8', timeout: 30000 }); assert.equal(r.signal, 'SIGKILL', r.stderr);
  const [rac] = fs.readdirSync(thuMuc).filter(x => /^tam-/.test(x)); assert.ok(fs.existsSync(path.join(thuMuc, rac, kho.KHOA)));
  const cu = tao('tam-sao-luu-aB3dE9', [kho.DB, kho.KHOA]), giu = [tao('tam-backup', [kho.DB, kho.KHOA]), tao('tam-ghichu', [kho.DB, 'cua-toi.txt']), tao('tam-anhtoi', []), tao('tam-banday', [kho.DB, kho.KHOA, 'thong-tin.json']), tao('tam-sao-luu-cua-toi', [kho.DB])];
  lui(path.join(thuMuc, that.ten)); kho.donTam(thuMuc);
  assert.deepEqual([rac, cu].map(x => fs.existsSync(path.join(thuMuc, x))), [true, false], 'chưa đủ một giờ thì có thể máy khác đang chép');
  lui(path.join(thuMuc, rac)); const moi = await dh.saoLuuNgay(m.ma);
  assert.deepEqual(fs.readdirSync(thuMuc).sort(), [...giu, that.ten, moi.ten].sort()); for (const b of [that, moi]) kho.kiemBan({ thuMuc, ten: b.ten, cheDo: 'dev' });
  kho.donTam(path.join(d, 'khong-co'));
});

test('công cụ bị giết lúc đang nạp dữ liệu khi chuyển máy: quay về rồi chuyển lại đúng máy đích đó, dữ liệu và khóa cũ của nó còn nguyên', { timeout: 300000 }, async t => {
  const { d, m, duLieu } = dung(t), DO = 'dang-khoi-phuc.json', doc = x => [chip(x), fs.readFileSync(path.join(x, kho.KHOA), 'utf8')], moi = doc(duLieu);
  const goc = path.join(d, 'goc-cu'); fs.mkdirSync(goc); fs.copyFileSync(path.join(duLieu, kho.DB), path.join(goc, kho.DB)); fs.writeFileSync(path.join(goc, kho.KHOA), 'khoa-cu'); sua(goc, 999); const cu = doc(goc);
  const chan = path.join(d, 'chan.js'); fs.writeFileSync(chan, `const fs = require('node:fs'), path = require('node:path'), r = fs.renameSync; let n = Number(process.env.THU_BUOC);
fs.renameSync = (a, b) => { if (/^tam-nap-/.test(path.basename(path.dirname(a))) || /^giu-lai-/.test(path.basename(path.dirname(b)))) if (n-- === 0) process.kill(process.pid, 'SIGKILL'); return r(a, b); };`);
  const lenh = `const { DieuHanh } = require(process.argv[1]); new DieuHanh({ thuMuc: process.argv[2] }).chuyen({ ten: 'Phụ', thuMuc: process.argv[3], cong: 8172, chapNhanLech: true });`;
  // Buoc 0: chua doi gi; 1: co so du lieu cu da doi di, khoa cu chua; 3: con thieu co so du lieu moi
  for (const n of [0, 1, 3]) {
    const dl = path.join(d, `phu-${n}`), thuMuc = path.join(d, `cong-cu-${n}`); fs.cpSync(goc, dl, { recursive: true });
    let dh = new DieuHanh({ thuMuc, duLieu, cauHinh: m.cauHinh, noiSaoLuu: path.join(d, 'sao-luu') });
    try {
      dh.tt.may.push({ ...m, ma: 'may-phu', ten: 'Phụ', duLieu: dl, cauHinh: path.join(dl, 'may-chu.json') }); dh.luu(); dh.dong(); dh = null;
      const r = spawnSync(process.execPath, ['-r', chan, '-e', lenh, path.join(ROOT, 'may-chu', 'dieu-hanh.js'), thuMuc, ROOT], { encoding: 'utf8', timeout: 60000, env: { ...process.env, THU_BUOC: String(n) } });
      assert.equal(r.signal, 'SIGKILL', r.stderr); assert.ok(fs.existsSync(path.join(dl, DO)), `bước ${n}: còn tệp đánh dấu`);
      dh = new DieuHanh({ thuMuc }); await dh.quayVe(); const k = await dh.chuyen({ ten: 'Phụ', thuMuc: ROOT, cong: 8172, chapNhanLech: true });
      assert.deepEqual(doc(dl), moi, `bước ${n}`); assert.deepEqual(doc(k.giuLaiDuLieu), cu, `bước ${n}: dữ liệu cũ của máy đích`); assert.equal(fs.existsSync(path.join(dl, DO)), false);
    } finally { if (dh) { for (const x of dh.tt.may) await dh.tatMay(x).catch(() => {}); dh.dong(); } }
  }
});
