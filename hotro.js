// Trung tam ho tro (docs/ke-hoach-van-hanh.md muc 5). Chi ban DEV. May chu giu phieu, han, gioi han gui va nhat ky.
const { vanCua } = require('./dev/bienlai.js');
const GIO = 36e5, NGAY = 864e5;
// Loai yeu cau: [ten hien, muc mac dinh]. Muc khan cho duoi 18, mat kiem soat, tai khoan bi chiem
const LOAI = {
  muaHang: ['Mua chip mô phỏng', 'cao'], hoanTien: ['Hoàn đơn mua', 'thuong'], khieuNai: ['Khiếu nại ván chơi', 'thuong'], loi: ['Lỗi trò chơi', 'thuong'],
  taiKhoan: ['Tài khoản', 'thuong'], biChiem: ['Tài khoản bị người khác dùng', 'khan'], duoi18: ['Người dưới 18 tuổi', 'khan'], kiemSoat: ['Tôi muốn dừng hoặc hạn chế chơi', 'khan'],
  duLieu: ['Dữ liệu cá nhân', 'thuong'], khangNghi: ['Không đồng ý với quyết định', 'thuong'], khac: ['Câu hỏi khác', 'thuong'],
};
const MUC = { khan: 'Khẩn', cao: 'Cao', thuong: 'Thường' }, TT = { moi: 'Mới', dang: 'Đang xử lý', cho: 'Chờ khách', xong: 'Đã giải quyết', dong: 'Đã đóng' };
// Han [tra loi dau, xu ly xong] tinh bang gio dong ho (chua tru ngoai gio truc)
const HAN_MUC = { khan: [1, 24], cao: [4, 24], thuong: [24, 72] }, HAN_LOAI = { khangNghi: [24, 240], duLieu: [48, 720] };
const han = (muc, loai) => (muc === 'thuong' && HAN_LOAI[loai]) || HAN_MUC[muc];
const FAQ = [
  ['Chip có đổi ra tiền được không?', 'Không. Chip chỉ để chơi, không đổi ra tiền, quà hay hàng hóa, không chuyển hay bán lại được.'],
  ['Cửa hàng chip có thu tiền thật không?', 'Không. Cửa hàng là bản mô phỏng, không thu tiền và không hỏi số thẻ.'],
  ['Tôi quên mật khẩu thì làm sao?', 'Bấm Quên mật khẩu ở sảnh. Dùng mã khôi phục được cấp lúc tạo tài khoản, hoặc gửi yêu cầu để người quản lý duyệt.'],
  ['Ai được chơi?', 'Chỉ người từ 18 tuổi.'],
  ['Tôi muốn hạn chế hoặc dừng chơi?', 'Mở trang Ván của tôi ở sảnh (/toi) để đặt giới hạn cược, giới hạn thời gian chơi hoặc tự khóa đặt cược. Trong cửa hàng bạn có thể hạ hạn mức mua hoặc tự khóa mua. Bạn cũng có thể gửi yêu cầu để được hỗ trợ.'],
  ['Bao lâu thì được trả lời?', 'Mỗi yêu cầu có hạn trả lời hiện ngay sau khi gửi.'],
];
// Mau tra loi ban dau (ke hoach muc 5.9). Quan tri sua duoc; phan trong ngoac vuong thay truoc khi gui
const MAU = [
  ['Trả tiền mà chưa có chip', 'Chào bạn, chúng tôi đã tìm thấy đơn [mã đơn] và vừa cộng [số] chip vào tài khoản của bạn. Bạn mở lại game để thấy số dư mới.'],
  ['Chưa thấy đơn', 'Chào bạn, chúng tôi chưa thấy đơn mua nào gắn với tài khoản [tên]. Bạn gửi giúp mã đơn. Đừng gửi số thẻ.'],
  ['Đồng ý hoàn đơn (mô phỏng)', 'Chào bạn, chúng tôi đã đồng ý hoàn đơn [mã đơn] và thu lại [số] chip của đơn này. Đây là cửa hàng mô phỏng nên không có tiền chuyển trả.'],
  ['Không hoàn đơn', 'Chào bạn, chúng tôi đã xem đơn [mã đơn] và không hoàn được vì [lý do]. Nếu không đồng ý, hãy trả lời "Xem lại", một người khác sẽ xét trong 10 ngày.'],
  ['Khiếu nại kết quả ván', 'Chào bạn, chúng tôi đã xem lại ván [mã ván] lúc [giờ]. Bạn đặt [số] chip, kết quả là [kết quả], số chip trả theo luật là [số].'],
  ['Game có lỗi', 'Chào bạn, bạn nói đúng. Trò [tên] có lỗi từ [giờ] đến [giờ]. Chúng tôi đã trả lại [số] chip cho bạn. Xin lỗi bạn vì việc này.'],
  ['Hỏi đổi chip ra tiền', 'Chào bạn, chip chỉ dùng để chơi và không đổi được ra tiền hay quà. Chúng tôi không có đại lý mua lại chip.'],
  ['Phụ huynh báo con mua', 'Chào anh/chị, chúng tôi đã khóa việc mua trên tài khoản [tên]. Anh/chị gửi giúp mã đơn để chúng tôi hoàn. Chúng tôi không cần giấy tờ của cháu ở bước này.'],
  ['Khách nói không dừng được', 'Chào bạn, cảm ơn bạn đã nói với chúng tôi. Chúng tôi có thể khóa mua ngay bây giờ, bạn chọn 30 ngày hoặc luôn. Nơi hỗ trợ tại [nước]: [địa chỉ đã kiểm].'],
  ['Xin mở khóa sớm', 'Chào bạn, bạn đã chọn khóa đến [ngày], nên chúng tôi không mở sớm. Đây là điều đã báo khi bạn đặt khóa.'],
  ['Xóa tài khoản', 'Chào bạn, chúng tôi đã nhận yêu cầu xóa tài khoản [tên]. Số chip còn lại sẽ mất và không khôi phục được.'],
  ['Tài khoản bị khóa', 'Chào bạn, tài khoản [tên] bị tạm khóa ngày [ngày] vì [lý do chung]. Nếu cho rằng nhầm, hãy trả lời trong 30 ngày; một người khác sẽ xem lại.'],
];
// 20 phieu mau de tap xu ly (ke hoach muc 5.10): [loai, so phieu]
const PHIEU_MAU = [['muaHang', 3], ['hoanTien', 3], ['khieuNai', 4], ['duoi18', 2], ['kiemSoat', 2], ['duLieu', 2], ['khac', 2], ['biChiem', 1], ['taiKhoan', 1]];

const co = (o, k) => typeof k === 'string' && Object.hasOwn(o, k); // Object.hasOwn doi ['ok'] thanh 'ok': chi nhan chuoi that
// Quyen tung duong khai o phongthu.js (QUYEN)
const nhanVien = q => require('./phanquyen.js').bang(true).nguoiCo(q, 'GET ht'); // nguoi mo duoc trang ho tro

function gan({ store, Err, player, pub, admin, lim, coSoThe, vip = () => null }) { // vip(pid): hang VIP gia lap (naprut.js): phieu thuong len muc cao, giao san nhan vien phu trach
  const { db, q, audit } = store, loi = (s, m) => { throw new Err(s, m); };
  const chiThem = b => `CREATE TRIGGER IF NOT EXISTS ${b}_upd BEFORE UPDATE ON ${b} BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END; CREATE TRIGGER IF NOT EXISTS ${b}_del BEFORE DELETE ON ${b} BEGIN SELECT RAISE(ABORT, 'nhat ky chi them'); END;`;
  const coMau = !!q("SELECT 1 FROM sqlite_master WHERE name = 'ht_mau'").get();
  db.exec(`CREATE TABLE IF NOT EXISTS ht_phieu(id INTEGER PRIMARY KEY AUTOINCREMENT, pid INTEGER, loai TEXT NOT NULL, muc TEXT NOT NULL, tieude TEXT NOT NULL, tt TEXT NOT NULL, nguoi TEXT NOT NULL DEFAULT '', luc INTEGER NOT NULL, han1 INTEGER NOT NULL, hanx INTEGER NOT NULL, tra1 INTEGER, xong INTEGER, cho_tu INTEGER, capnhat INTEGER NOT NULL, molai INTEGER NOT NULL DEFAULT 0, sao INTEGER, mau INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS ht_phieu_pid ON ht_phieu(pid, id);
    CREATE TABLE IF NOT EXISTS ht_tin(id INTEGER PRIMARY KEY AUTOINCREMENT, phieu INTEGER NOT NULL, at INTEGER NOT NULL, vai TEXT NOT NULL, ai TEXT NOT NULL, nd TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS ht_tin_phieu ON ht_tin(phieu, id);
    CREATE TABLE IF NOT EXISTS ht_log(id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, phieu INTEGER NOT NULL, ai TEXT NOT NULL, viec TEXT NOT NULL);
    CREATE INDEX IF NOT EXISTS ht_log_phieu ON ht_log(phieu, id);
    CREATE TABLE IF NOT EXISTS ht_mau(id INTEGER PRIMARY KEY AUTOINCREMENT, ten TEXT NOT NULL, nd TEXT NOT NULL);
    ${['ht_tin', 'ht_log'].map(chiThem).join('\n')}`);
  // van: ma van bi khieu nai (null voi yeu cau khac). Moi nguoi moi van mot phieu
  if (!q("SELECT 1 FROM pragma_table_info('ht_phieu') WHERE name = 'van'").get()) db.exec('ALTER TABLE ht_phieu ADD COLUMN van TEXT');
  if (!q("SELECT 1 FROM pragma_table_info('ht_phieu') WHERE name = 'chat'").get()) db.exec(`ALTER TABLE ht_phieu ADD COLUMN chat INTEGER NOT NULL DEFAULT 0; UPDATE ht_phieu SET chat = 1 WHERE tieude = 'Chat hỗ trợ' AND van IS NULL`); // phieu mo tu khung chat o sanh; phieu cu nhan theo tieu de, chi mot lan luc them cot
  db.exec('CREATE UNIQUE INDEX IF NOT EXISTS ht_phieu_van ON ht_phieu(pid, van) WHERE van IS NOT NULL');
  if (!coMau) for (const [t, n] of MAU) q('INSERT INTO ht_mau(ten, nd) VALUES(?, ?)').run(t, n);

  const log = (phieu, ai, viec) => q('INSERT INTO ht_log(at, phieu, ai, viec) VALUES(?, ?, ?, ?)').run(Date.now(), phieu, ai, viec);
  const tin = (phieu, vai, ai, nd) => q('INSERT INTO ht_tin(phieu, at, vai, ai, nd) VALUES(?, ?, ?, ?, ?)').run(phieu, Date.now(), vai, ai, nd);
  const chu = (v, min, max, ten) => {
    const s = typeof v === 'string' ? v.trim() : '';
    if (s.length < min || s.length > max) loi(400, `${ten} từ ${min} đến ${max} ký tự.`);
    if (coSoThe(s)) loi(400, 'Đừng gửi số thẻ hay thông tin trả tiền. Hãy xóa dãy số đó rồi gửi lại.');
    return s;
  };
  // Tin va nhat ky cua khach chi giu ma so (#id), ten tra luc doc: xoa tai khoan thi ten khong con sot trong so chi them
  const hienTen = d => /^#\d+$/.test(d.ai) ? { ...d, ai: q('SELECT name FROM players WHERE id = ?').get(Number(d.ai.slice(1)))?.name ?? d.ai } : d;
  const phieu = id => (Number.isSafeInteger(id) && q('SELECT * FROM ht_phieu WHERE id = ?').get(id)) || loi(404, 'Không có yêu cầu này.');
  const tre = (p, nay = Date.now()) => p.tt !== 'dong' && ((p.tra1 ?? nay) > p.han1 || (p.xong ?? (p.tt === 'cho' ? 0 : nay)) > p.hanx);
  // Cho khach qua 7 ngay khong tra loi thi dong (ke hoach muc 5.2)
  function donDep() {
    const nay = Date.now();
    for (const p of q("SELECT id FROM ht_phieu WHERE tt = 'cho' AND cho_tu < ?").all(nay - 7 * NGAY)) { q("UPDATE ht_phieu SET tt = 'dong', xong = ?, capnhat = ? WHERE id = ?").run(nay, nay, p.id); log(p.id, '(hệ thống)', 'Đóng vì khách không trả lời sau 7 ngày'); }
  }
  const moLaiDuoc = p => p.tt !== 'xong' && p.tt !== 'dong' || Date.now() - (p.xong ?? p.capnhat) <= 30 * NGAY;
  function taoPhieu(pid, loai, tieude, noidung, ten, mau = 0, van = null) {
    const nay = Date.now(), v = pid && vip(pid), muc = v?.uuTien && LOAI[loai][1] === 'thuong' ? 'cao' : LOAI[loai][1], [h1, hx] = han(muc, loai);
    const id = Number(q('INSERT INTO ht_phieu(pid, loai, muc, tieude, tt, luc, han1, hanx, capnhat, mau, van) VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(pid, loai, muc, tieude, 'moi', nay, nay + h1 * GIO, nay + hx * GIO, nay, mau, van).lastInsertRowid);
    tin(id, 'khach', ten, noidung); log(id, ten, `Tạo yêu cầu (${LOAI[loai][0]}, mức ${MUC[muc]})`);
    if (v?.nv) { q('UPDATE ht_phieu SET nguoi = ? WHERE id = ?').run(v.nv, id); log(id, '(hệ thống)', `Giao cho nhân viên phụ trách VIP: ${v.nv}`); }
    return q('SELECT * FROM ht_phieu WHERE id = ?').get(id);
  }
  // Tin khach moi nhat. Nhan vien gui kem tin dang thay (thay): khach vua viet them thi khong luu de, khong thi phieu ve "Cho khach" roi tu dong
  const dauThay = id => `${tinKhach(id)}|${q("SELECT MAX(id) n FROM ht_log WHERE phieu = ? AND viec <> 'Ghi chú nội bộ' AND viec NOT LIKE 'Đánh giá %'").get(id).n}`; // trang nhan vien gui lai luc luu. Ghi chu noi bo va cham sao khong doi gi o phieu nen khong tinh
  const tinKhach = id => q("SELECT MAX(id) n FROM ht_tin WHERE phieu = ? AND vai = 'khach'").get(id).n;
  const cuaToi = c => { const p = phieu(c.body.id); if (p.pid !== c.player.id) loi(404, 'Không có yêu cầu này.'); return p; }; // khong lo phieu nguoi khac co ton tai
  const congKhai = p => ({ id: p.id, loai: LOAI[p.loai][0], tt: p.tt, ttTen: TT[p.tt], tieude: p.tieude, chat: !!p.chat, van: p.van, luc: p.luc, han1: p.tra1 ? null : p.han1, sao: p.sao, traLoiDuoc: moLaiDuoc(p),
    tin: q("SELECT at, vai, nd FROM ht_tin WHERE phieu = ? AND vai <> 'noibo' ORDER BY id").all(p.id) }); // khong gui ghi chu noi bo, ten nhan vien

  const routes = {
    'GET /api/ht/faq': pub(0, () => ({ faq: FAQ, loai: Object.entries(LOAI).map(([id, [ten]]) => [id, ten]) })),
    'GET /api/ht/toi': player(0, c => { donDep(); return { ds: q('SELECT * FROM ht_phieu WHERE pid = ? ORDER BY id DESC LIMIT 30').all(c.player.id).map(congKhai) }; }),
    'POST /api/ht/gui': player(8192, c => {
      const pid = c.player.id, { loai } = c.body;
      if (!co(LOAI, loai)) loi(400, 'Chọn loại yêu cầu.');
      const tieude = chu(c.body.tieude, 5, 100, 'Tiêu đề'), noidung = chu(c.body.noidung, 10, 2000, 'Nội dung');
      // Mat mang roi bam lai: cung noi dung trong 10 phut thi tra lai phieu da co
      const gan = c.body.van == null && q("SELECT p.id, p.han1 FROM ht_phieu p JOIN ht_tin t ON t.phieu = p.id AND t.vai = 'khach' WHERE p.pid = ? AND p.loai = ? AND p.tieude = ? AND p.luc > ? AND p.van IS NULL AND t.nd = ? AND p.tt NOT IN ('xong', 'dong') LIMIT 1").get(pid, loai, tieude, Date.now() - 600000, noidung); if (gan) return { ...gan, trung: true };
      const van = c.body.van ?? null;
      if (van !== null) {
        if (loai !== 'khieuNai') loi(400, 'Khiếu nại ván phải chọn loại Khiếu nại ván chơi.');
        if (typeof van !== 'string' || van.length > 100 || !vanCua(q, pid, van)) loi(404, 'Không có ván này, hoặc ván đã quá hạn giữ.'); // cung cau tra loi cho van cua nguoi khac
        const cu = q('SELECT id FROM ht_phieu WHERE pid = ? AND van = ?').get(pid, van);
        if (cu) loi(409, `Ván này đã có yêu cầu số ${cu.id}. Hãy trả lời thêm trong yêu cầu đó.`);
      }
      // Gioi han luu trong co so du lieu nen khoi dong lai may chu khong xoa duoc
      if (q('SELECT COUNT(*) n FROM ht_phieu WHERE pid = ? AND luc > ?').get(pid, Date.now() - NGAY).n >= 5) loi(429, 'Bạn đã gửi 5 yêu cầu trong 24 giờ qua. Hãy trả lời thêm trong yêu cầu đã gửi.');
      if (q("SELECT COUNT(*) n FROM ht_phieu WHERE pid = ? AND tt NOT IN ('xong', 'dong')").get(pid).n >= 5) loi(429, 'Bạn đang có 5 yêu cầu chưa xong. Hãy trả lời thêm trong yêu cầu đã gửi.');
      const p = taoPhieu(pid, loai, tieude, noidung, `#${pid}`, 0, van);
      if (c.body.chat === true && van === null) q('UPDATE ht_phieu SET chat = 1 WHERE id = ?').run(p.id);
      return { id: p.id, han1: p.han1 };
    }),
    'POST /api/ht/them': player(8192, c => {
      const p = cuaToi(c), nd = chu(c.body.noidung, 2, 2000, 'Nội dung');
      if (!moLaiDuoc(p)) loi(400, 'Yêu cầu này đã đóng quá 30 ngày. Hãy gửi yêu cầu mới.');
      const cuoi = q('SELECT vai, nd, at FROM ht_tin WHERE phieu = ? ORDER BY id DESC LIMIT 1').get(p.id); if (cuoi?.vai === 'khach' && cuoi.nd === nd && Date.now() - cuoi.at < 600000 && p.tt !== 'xong' && p.tt !== 'dong' && p.tt !== 'cho') return { trung: true }; // mat mang roi bam lai
      if (p.chat) lim.take(`htchat:${c.player.id}`, 60, GIO); else lim.take(`ht:${c.player.id}`, 10, GIO); // khung chat o sanh gui nhieu tin ngan
      if (q("SELECT COUNT(*) n FROM ht_tin WHERE phieu = ? AND vai = 'khach'").get(p.id).n >= 30) loi(429, 'Yêu cầu này đã quá dài. Hãy gửi yêu cầu mới.');
      tin(p.id, 'khach', `#${c.player.id}`, nd);
      const xong = p.tt === 'xong' || p.tt === 'dong';
      q('UPDATE ht_phieu SET tt = ?, xong = NULL, cho_tu = NULL, capnhat = ?, molai = molai + ?, sao = NULL WHERE id = ?').run(p.tra1 ? 'dang' : 'moi', Date.now(), +xong, p.id);
      log(p.id, `#${c.player.id}`, xong ? 'Khách mở lại' : 'Khách trả lời');
      return {};
    }),
    'POST /api/ht/danhgia': player(256, c => {
      const p = cuaToi(c), { sao } = c.body;
      if (p.tt !== 'xong' && p.tt !== 'dong') loi(400, 'Chỉ đánh giá yêu cầu đã giải quyết.');
      if (!Number.isInteger(sao) || sao < 1 || sao > 5) loi(400, 'Chọn từ 1 đến 5 sao.');
      if (p.sao) loi(400, 'Bạn đã đánh giá rồi.');
      q('UPDATE ht_phieu SET sao = ? WHERE id = ?').run(sao, p.id); log(p.id, `#${c.player.id}`, `Đánh giá ${sao} sao`);
      return {};
    }),

    'GET /api/admin/ht': admin(c => {
      donDep();
      const f = k => c.query.get(k) || '', nay = Date.now(), s = f('q').normalize('NFKC').trim().toLowerCase();
      let ds = q('SELECT p.*, n.name ten FROM ht_phieu p LEFT JOIN players n ON n.id = p.pid ORDER BY p.id DESC').all().map(p => ({ ...p, ten: p.ten ?? (p.mau ? 'Khách mẫu' : `#${p.pid}`), tre: tre(p, nay), vip: p.pid ? vip(p.pid)?.ten : undefined }));
      const dem = { mo: ds.filter(p => p.tt !== 'xong' && p.tt !== 'dong').length, tre: ds.filter(p => p.tre && p.tt !== 'xong').length, chuaNhan: ds.filter(p => !p.nguoi && p.tt !== 'xong' && p.tt !== 'dong').length };
      if (f('tt') === 'mo') ds = ds.filter(p => p.tt !== 'xong' && p.tt !== 'dong'); else if (f('tt')) ds = ds.filter(p => p.tt === f('tt'));
      for (const k of ['muc', 'loai', 'nguoi']) if (f(k)) ds = ds.filter(p => p[k] === f(k));
      if (f('tre')) ds = ds.filter(p => p.tre);
      if (s) ds = ds.filter(p => p.tieude.toLowerCase().includes(s) || p.ten.toLowerCase().includes(s) || String(p.id) === s || p.van?.toLowerCase() === s);
      // Dang mo len truoc, gap nhat len dau
      const dong = p => +(p.tt === 'xong' || p.tt === 'dong');
      ds.sort((a, b) => dong(a) - dong(b) || (dong(a) ? b.id - a.id : a.hanx - b.hanx));
      return { dem, tong: ds.length, ds: ds.slice(0, 200), loai: LOAI, muc: MUC, tt: TT, admin: c.admin.co('POST ht/mau') ? nhanVien(q) : [], toi: c.admin.name, suaMau: c.admin.co('POST ht/mau') };
    }),
    'GET /api/admin/ht/phieu': admin(c => {
      const p = phieu(Number(c.query.get('id'))), khach = p.pid && q('SELECT id, name, locked, created FROM players WHERE id = ?').get(p.pid);
      return { phieu: { ...p, tre: tre(p), thay: dauThay(p.id) }, khach: khach || null, tin: q('SELECT at, vai, ai, nd FROM ht_tin WHERE phieu = ? ORDER BY id').all(p.id).map(hienTen), log: q('SELECT at, ai, viec FROM ht_log WHERE phieu = ? ORDER BY id').all(p.id).map(hienTen) };
    }),
    'POST /api/admin/ht/traloi': admin(c => {
      const p = phieu(c.body.id), nd = chu(c.body.noidung, 2, 2000, 'Nội dung'), { noibo, tt } = c.body, nay = Date.now();
      if (typeof noibo !== 'boolean' || (tt !== undefined && !co(TT, tt))) loi(400, 'Dữ liệu không hợp lệ'); if (!noibo) kiemThay(c, p);
      tin(p.id, noibo ? 'noibo' : 'nv', c.admin.name, nd); log(p.id, c.admin.name, noibo ? 'Ghi chú nội bộ' : 'Trả lời khách');
      if (!noibo) {
        const moi = tt ?? 'cho';
        if (/\[[^\]]*\]/.test(nd)) loi(400, 'Còn chỗ trong ngoặc vuông chưa điền.');
        q('UPDATE ht_phieu SET tt = ?, tra1 = COALESCE(tra1, ?), cho_tu = ?, xong = ?, capnhat = ?, nguoi = CASE nguoi WHEN \'\' THEN ? ELSE nguoi END WHERE id = ?')
          .run(moi, nay, moi === 'cho' ? nay : null, moi === 'xong' || moi === 'dong' ? nay : null, nay, c.admin.name, p.id);
        if (moi !== p.tt) log(p.id, c.admin.name, `Trạng thái: ${TT[p.tt]} → ${TT[moi]}`);
      }
      return {};
    }),
    'POST /api/admin/ht/sua': admin(c => {
      const p = phieu(c.body.id), tt = c.body.tt ?? p.tt, muc = c.body.muc ?? p.muc, nguoi = c.body.nguoi ?? p.nguoi, loai = c.body.loai ?? p.loai, nay = Date.now();
      if (!co(TT, tt) || !co(MUC, muc) || !co(LOAI, loai)) loi(400, 'Dữ liệu không hợp lệ'); kiemThay(c, p);
      if (nguoi !== '' && nguoi !== p.nguoi && !nhanVien(q).includes(nguoi)) loi(400, 'Không có nhân viên này, hoặc vai trò của họ không mở được trang hỗ trợ.');
      const doi = [['Trạng thái', TT[p.tt], TT[tt]], ['Mức', MUC[p.muc], MUC[muc]], ['Loại', LOAI[p.loai][0], LOAI[loai][0]], ['Người nhận', p.nguoi || 'chưa có', nguoi || 'chưa có']].filter(([, a, b]) => a !== b).map(([k, a, b]) => `${k}: ${a} → ${b}`);
      if (!doi.length) return {};
      // Doi muc hoac loai thi tinh lai han tu luc tao
      const [h1, hx] = han(muc, loai), dong = tt === 'xong' || tt === 'dong';
      q('UPDATE ht_phieu SET tt = ?, muc = ?, loai = ?, nguoi = ?, han1 = ?, hanx = ?, xong = ?, cho_tu = ?, capnhat = ? WHERE id = ?')
        .run(tt, muc, loai, nguoi, p.luc + h1 * GIO, p.luc + hx * GIO, dong ? p.xong ?? nay : null, tt === 'cho' ? p.cho_tu ?? nay : null, nay, p.id);
      log(p.id, c.admin.name, doi.join('; ')); audit(c.admin.name, 'Sửa yêu cầu hỗ trợ', `#${p.id}: ${doi.join('; ')}`);
      return {};
    }),
    'GET /api/admin/ht/mau': admin(() => ({ ds: q('SELECT * FROM ht_mau ORDER BY id').all() })),
    'POST /api/admin/ht/mau': admin(c => {
      const { id, xoa } = c.body, cu = id === undefined ? null : q('SELECT * FROM ht_mau WHERE id = ?').get(Number.isSafeInteger(id) ? id : -1) || loi(404, 'Không có mẫu này.');
      if (cu && c.body.cu !== undefined && c.body.cu !== `${cu.ten}\n${cu.nd}`) loi(409, 'Mẫu này vừa được người khác sửa. Tải lại trang rồi làm lại.');
      if (xoa) { if (!cu) loi(400, 'Dữ liệu không hợp lệ'); q('DELETE FROM ht_mau WHERE id = ?').run(cu.id); audit(c.admin.name, 'Xóa mẫu trả lời', cu.ten); return {}; }
      const ten = chu(c.body.ten, 3, 60, 'Tên mẫu'), nd = chu(c.body.noidung, 5, 2000, 'Nội dung');
      if (cu) q('UPDATE ht_mau SET ten = ?, nd = ? WHERE id = ?').run(ten, nd, cu.id);
      else { if (q('SELECT COUNT(*) n FROM ht_mau').get().n >= 100) loi(400, 'Quá nhiều mẫu.'); q('INSERT INTO ht_mau(ten, nd) VALUES(?, ?)').run(ten, nd); }
      audit(c.admin.name, cu ? 'Sửa mẫu trả lời' : 'Thêm mẫu trả lời', ten);
      return {};
    }),
    'GET /api/admin/ht/baocao': admin(c => {
      donDep();
      const ngay = (k, md) => { const v = c.query.get(k); if (!v) return md; const t = /^\d{4}-\d\d-\d\d$/.test(v) ? new Date(v + 'T00:00:00').getTime() : NaN; if (isNaN(t)) loi(400, 'Ngày không hợp lệ.'); return t; };
      const nay = Date.now(), den = ngay('den', nay) + (c.query.get('den') ? NGAY : 1), tu = ngay('tu', den - 30 * NGAY); // chi dat ngay cuoi: 30 ngay tinh toi ngay do
      if (den <= tu) loi(400, 'Ngày kết thúc phải từ ngày bắt đầu.');
      const ds = q('SELECT * FROM ht_phieu WHERE luc >= ? AND luc < ?').all(tu, den), co = a => a.length;
      const tb = a => a.length ? a.reduce((s, x) => s + x, 0) / a.length : null, pt = (a, b) => b ? Math.round(a * 1000 / b) / 10 : null;
      const theo = (k, ten) => Object.entries(Object.groupBy(ds, k)).map(([v, l]) => ({ ten: ten(v), so: co(l), mo: co(l.filter(p => p.tt !== 'xong' && p.tt !== 'dong')), tre: co(l.filter(p => tre(p, nay))) })).sort((a, b) => b.so - a.so);
      const daHan = ds.filter(p => p.tra1 || p.han1 < nay), sao = ds.filter(p => p.sao).map(p => p.sao), tien = ds.filter(p => (p.loai === 'muaHang' || p.loai === 'hoanTien') && (p.xong || p.luc + NGAY < nay));
      return {
        so: ds.length, mau: co(ds.filter(p => p.mau)), xong: co(ds.filter(p => p.xong)), tre: co(ds.filter(p => tre(p, nay))),
        traDungHan: pt(co(daHan.filter(p => p.tra1 && p.tra1 <= p.han1)), co(daHan)), tienTrong1Ngay: pt(co(tien.filter(p => p.xong && p.xong - p.luc <= NGAY)), co(tien)),
        moLai: pt(co(ds.filter(p => p.molai)), co(ds)), sao: tb(sao), soDanhGia: co(sao),
        gioTraDau: tb(ds.filter(p => p.tra1).map(p => (p.tra1 - p.luc) / GIO)), gioXong: tb(ds.filter(p => p.xong).map(p => (p.xong - p.luc) / GIO)),
        theoLoai: theo(p => p.loai, v => LOAI[v][0]), theoMuc: theo(p => p.muc, v => MUC[v]), theoNguoi: theo(p => p.nguoi || '-', v => v),
        theoNgay: Object.entries(Object.groupBy(ds, p => new Date(p.luc).toLocaleDateString('sv'))).map(([d, l]) => ({ ngay: d, so: l.length })).sort((a, b) => a.ngay < b.ngay ? 1 : -1),
      };
    }),
    'POST /api/admin/ht/phieumau': admin(c => {
      if (q('SELECT 1 FROM ht_phieu WHERE mau = 1').get()) loi(400, 'Đã nạp phiếu mẫu rồi.');
      let n = 0;
      for (const [loai, so] of PHIEU_MAU) for (let i = 1; i <= so; i++, n++) taoPhieu(null, loai, `[Mẫu] ${LOAI[loai][0]} số ${i}`, `Đây là phiếu mẫu để tập xử lý loại "${LOAI[loai][0]}". Không phải khách thật.`, 'Khách mẫu', 1);
      audit(c.admin.name, 'Nạp phiếu hỗ trợ mẫu', `${n} phiếu`);
      return { so: n };
    }),
  };
  function kiemThay(c, p) { const { thay } = c.body; if (thay === undefined || thay === dauThay(p.id)) return; loi(409, String(thay).split('|')[0] === String(tinKhach(p.id)) ? 'Yêu cầu này vừa có người khác xử lý. Bấm Mở để đọc rồi làm lại.' : 'Khách vừa viết thêm trong yêu cầu này. Bấm Mở để đọc rồi làm lại.'); } // chi nhan vien gap cau nay
  return { routes };
}
module.exports = { gan, LOAI, FAQ, nhanVien };
