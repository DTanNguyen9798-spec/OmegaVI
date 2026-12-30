// Chi ban DEV (dev.js): so chip bi lech thi tu ngung nhan cuoc va bao quan tri. Van dang do van choi not va nhan tra duoc.
// Lech la: vi khac tong so cai, so dut dong, chip doi ma khong duong nao nhan ('khong_ro'), hoac so Casino Live khong khop.
// Kiem nhanh ngay truoc moi lan dat (dong so moi, vi bi sua ngoai may chu dang cho ghi), kiem het ca so theo nhip.
// Da ngung thi chi quan tri mo lai duoc, kem ly do. Mo lai chap nhan cac dong 'khong_ro' va dong dut cu (toi moc ack); vi van khac tong so thi khong mo duoc.
const { soiNhuong, cauNhuong } = require('./cansoi-phong.js'), { taoBang, ghiCap } = require('./phong-chan.js');
function taoCanSoi({ store, Err, admin, bao = () => {}, casino, nhip = 60000, nhipBan = 6 * 36e5, dauBan = 3 * 60000 }) {
  const { db, q, tx, audit } = store;
  db.exec('CREATE TABLE IF NOT EXISTS dung_cuoc(id INTEGER PRIMARY KEY CHECK(id = 1), ack INTEGER NOT NULL, co TEXT, luc INTEGER); INSERT OR IGNORE INTO dung_cuoc VALUES(1, 0, NULL, NULL)');
  const trang = () => q('SELECT ack, co, luc FROM dung_cuoc').get();
  const vi = n => n.toLocaleString('vi-VN');
  let daXem = 0; // dong so da soi, khoi quet lai

  // Dong dut chua xac nhan. doiChieu chi tra 100 dong dau (xep theo nguoi): day thi tim thang trong phan so moi, de dong cu khong che dong moi
  function dutMoi(dut, ack) {
    const l = dut.filter(x => x.dv === 'chip' && x.id > ack); if (l.length || dut.length < 100) return l;
    return q(`SELECT x.id, x.pid FROM so_cai x WHERE x.id > ? AND x.dv = 'chip' AND (typeof(x.so) <> 'integer' OR typeof(x.sau) <> 'integer'
      OR x.sau <> x.so + COALESCE((SELECT CAST(y.sau AS INTEGER) FROM so_cai y WHERE y.pid = x.pid AND y.dv = 'chip' AND y.id < x.id ORDER BY y.id DESC LIMIT 1), 0)) ORDER BY x.id LIMIT 5`).all(ack);
  }
  // Ca so: tra ve cac cho lech, rong la khop. khong_ro va dong dut tinh tu sau lan quan tri xac nhan
  async function kiemHet() {
    tx(() => {}); // ghi not cac vi vua bi sua vao so
    const r = await store.soCai.doiChieuNen(), ra = []; // luong phu: so lon khong chan may chu
    for (const x of r.lech.filter(x => x.dv === 'chip')) ra.push(`Ví #${x.id} có ${vi(x.vi)} chip, sổ cái ghi ${vi(x.so ?? 0)}`);
    for (const x of dutMoi(r.dut, trang().ack)) ra.push(`Sổ cái đứt ở dòng ${x.id} (tài khoản #${x.pid})`);
    for (const x of q("SELECT pid, SUM(so) so FROM so_cai WHERE id > ? AND dv = 'chip' AND lydo = 'khong_ro' GROUP BY pid LIMIT 5").all(trang().ack)) ra.push(`Chip không rõ nguồn: #${x.pid}, ${vi(x.so)}`);
    const l = casino?.kiem() ?? []; if (l.length) ra.push(`Casino Live lệch ${l.length} chỗ`);
    return ra;
  }
  // Re: chi soi cai moi. Goi trong giao dich cua van
  function kiemNhanh() {
    const tu = Math.max(daXem, trang().ack), x = q("SELECT pid, so FROM so_cai WHERE id > ? AND dv = 'chip' AND lydo = 'khong_ro' LIMIT 1").get(tu);
    if (x) return `Chip không rõ nguồn: #${x.pid}, ${vi(x.so)}`;
    daXem = q('SELECT MAX(id) m FROM so_cai').get().m ?? 0;
    for (const { pid } of q('SELECT pid FROM so_cai_cho').all()) {
      const vic = q("SELECT json_extract(w, '$.chip') c FROM players WHERE id = ?").get(pid), so = q("SELECT sau FROM so_cai WHERE pid = ? AND dv = 'chip' ORDER BY id DESC LIMIT 1").get(pid);
      if (vic && so && vic.c !== so.sau) return `Ví #${pid} bị sửa ngoài máy chủ: ${vi(vic.c)} chip, sổ cái ghi ${vi(so.sau)}`;
    }
    return null;
  }
  function phat(nd) {
    if (trang().co !== null) return;
    tx(() => {
      q('UPDATE dung_cuoc SET co = ?, luc = ?').run(nd.slice(0, 500), Date.now());
      audit('(máy chủ)', 'Tự ngừng nhận cược', nd.slice(0, 500));
      bao('lech_so', true, `Đã tự ngừng nhận cược vì sổ chip lệch. ${nd}`);
    });
  }
  function chan() {
    let nd = trang().co;
    if (nd === null) {
      nd = kiemNhanh(); if (nd === null) return;
      setImmediate(() => { try { phat(nd); } catch (e) { if (db.isOpen !== false) console.error(e); } }); // ghi sau: giao dich cua van nay se bi huy
    }
    throw new Err(403, 'Tạm ngừng nhận cược để đối chiếu sổ chip. Ván đang dở vẫn chơi nốt được.', { dungCuoc: true });
  }
  const soi = async () => { const l = await kiemHet(); if (l.length) phat(l.join('; ')); return l; };
  // Mot lan soi hong (luong phu loi, o dia ban) thi nhip sau soi lai: khong duoc tu tat viec canh so
  const hen = setInterval(() => soi().catch(e => { if (db.isOpen === false) clearInterval(hen); else console.error(e); }), nhip);
  hen.unref();
  // Phong choi chung: dau hieu nguoi that cung ban nhuong nhau (dev/cansoi-phong.js). Bao quan tri xem lai va xep hai nguoi do khac ban: khong ngung cuoc, khong ghi nghi vao tai khoan, khong dung chip
  taoBang(db);
  async function soiBan() {
    const l = await soiNhuong(q); if (db.isOpen === false) return l;
    if (l.length) tx(() => { for (const x of l) ghiCap(q, x.a, x.b, x.moi); }); // tu nay hai nguoi nay xep khac ban (dev/phong-chan.js)
    // (pb_van.luc la gio chia bai, van dang do luc bao thi chua duoc xet: chua mot gio). Cua so 30 ngay xet lai nguyen: cap da bao ma chua co van moi thi khong bao lai (khoa canh bao gan theo ngay nen se thanh dong moi)
    const khoa = x => `nhuong_ban:${x.a}:${x.b}${x.loai === 'bo' ? '' : `:${x.loai}`}`;
    const moi = l.filter(x => !(q('SELECT MAX(luc) m FROM canh_bao WHERE khoa LIKE ?').get(`%|${khoa(x)}`).m >= x.moi + 36e5));
    if (moi.length) tx(() => { for (const x of moi) bao(khoa(x), false, cauNhuong(q, x)); });
    return l;
  }
  const chayBan = () => soiBan().catch(e => { if (db.isOpen !== false) console.error(e); });
  setTimeout(chayBan, dauBan).unref(); const henBan = setInterval(() => db.isOpen === false ? clearInterval(henBan) : chayBan(), nhipBan); henBan.unref();
  return {
    chan, soi, soiBan,
    routes: {
      'GET /api/admin/dungcuoc': admin(() => { const t = trang(); return { dung: t.co, luc: t.luc }; }),
      'POST /api/admin/dungcuoc/mo': admin(c => {
        const lyDo = typeof c.body.reason === 'string' ? c.body.reason.trim() : '';
        if (lyDo.length < 3 || lyDo.length > 200) throw new Err(400, 'Nhập lý do, ít nhất 3 ký tự.');
        const { co, ack } = trang(); if (co === null) throw new Err(400, 'Đang nhận cược bình thường.');
        // admin chay trong mot giao dich: dat ack truoc roi soi lai, con lech thi ca lenh huy
        q('UPDATE dung_cuoc SET ack = COALESCE((SELECT MAX(id) FROM so_cai), 0)').run();
        const r = store.soCai.doiChieu(), live = casino?.kiem() ?? [];
        if (r.lech.some(x => x.dv === 'chip') || live.length) throw new Err(409, 'Ví và sổ vẫn còn lệch, chưa mở được.');
        q('UPDATE dung_cuoc SET co = NULL, luc = NULL').run();
        const dut = dutMoi(r.dut, ack).map(x => x.id); // ghi ro dong nao duoc chap nhan
        audit(c.admin.name, 'Mở lại nhận cược', dut.length ? `${lyDo}. Đã chấp nhận dòng sổ đứt: ${dut.slice(0, 20).join(', ')}${dut.length > 20 ? ', ...' : ''}` : lyDo);
        return { dung: null };
      }),
    },
  };
}
module.exports = { taoCanSoi };
