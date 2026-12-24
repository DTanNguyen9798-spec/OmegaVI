// Chi ban DEV (dev.js): so chip bi lech thi tu ngung nhan cuoc va bao quan tri. Van dang do van choi not va nhan tra duoc.
// Lech la: vi khac tong so cai, so dut dong, chip doi ma khong duong nao nhan ('khong_ro'), hoac so Casino Live khong khop.
// Kiem nhanh ngay truoc moi lan dat (dong so moi, vi bi sua ngoai may chu dang cho ghi), kiem het ca so theo nhip.
// Da ngung thi chi quan tri mo lai duoc, kem ly do. Mo lai chap nhan cac dong 'khong_ro' cu; vi van khac so thi khong mo duoc.
function taoCanSoi({ store, Err, admin, bao = () => {}, casino, nhip = 60000 }) {
  const { db, q, tx, audit } = store;
  db.exec('CREATE TABLE IF NOT EXISTS dung_cuoc(id INTEGER PRIMARY KEY CHECK(id = 1), ack INTEGER NOT NULL, co TEXT, luc INTEGER); INSERT OR IGNORE INTO dung_cuoc VALUES(1, 0, NULL, NULL)');
  const trang = () => q('SELECT ack, co, luc FROM dung_cuoc').get();
  const vi = n => n.toLocaleString('vi-VN');
  let daXem = 0; // dong so da soi, khoi quet lai

  // Ca so: tra ve cac cho lech, rong la khop. khong_ro tinh tu sau lan quan tri xac nhan
  async function kiemHet() {
    tx(() => {}); // ghi not cac vi vua bi sua vao so
    const r = await store.soCai.doiChieuNen(), ra = []; // luong phu: so lon khong chan may chu
    for (const x of r.lech.filter(x => x.dv === 'chip')) ra.push(`Ví #${x.id} có ${vi(x.vi)} chip, sổ cái ghi ${vi(x.so ?? 0)}`);
    for (const x of r.dut.filter(x => x.dv === 'chip')) ra.push(`Sổ cái đứt ở dòng ${x.id} (tài khoản #${x.pid})`);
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
      setImmediate(() => { try { phat(nd); } catch (e) { console.error(e); } }); // ghi sau: giao dich cua van nay se bi huy
    }
    throw new Err(403, 'Tạm ngừng nhận cược để đối chiếu sổ chip. Ván đang dở vẫn chơi nốt được.', { dungCuoc: true });
  }
  const soi = async () => { const l = await kiemHet(); if (l.length) phat(l.join('; ')); return l; };
  // Mot lan soi hong (luong phu loi, o dia ban) thi nhip sau soi lai: khong duoc tu tat viec canh so
  const hen = setInterval(() => soi().catch(e => { if (db.isOpen === false) clearInterval(hen); else console.error(e); }), nhip);
  hen.unref();
  return {
    chan, soi,
    routes: {
      'GET /api/admin/dungcuoc': admin(() => { const t = trang(); return { dung: t.co, luc: t.luc }; }),
      'POST /api/admin/dungcuoc/mo': admin(c => {
        const lyDo = typeof c.body.reason === 'string' ? c.body.reason.trim() : '';
        if (lyDo.length < 3 || lyDo.length > 200) throw new Err(400, 'Nhập lý do, ít nhất 3 ký tự.');
        if (trang().co === null) throw new Err(400, 'Đang nhận cược bình thường.');
        // admin chay trong mot giao dich: dat ack truoc roi soi lai, con lech thi ca lenh huy
        q('UPDATE dung_cuoc SET ack = COALESCE((SELECT MAX(id) FROM so_cai), 0)').run();
        const r = store.soCai.doiChieu(), live = casino?.kiem() ?? [];
        if (r.lech.some(x => x.dv === 'chip') || r.dut.some(x => x.dv === 'chip') || live.length) throw new Err(409, 'Ví và sổ vẫn còn lệch, chưa mở được.');
        q('UPDATE dung_cuoc SET co = NULL, luc = NULL').run();
        audit(c.admin.name, 'Mở lại nhận cược', lyDo);
        return { dung: null };
      }),
    },
  };
}
module.exports = { taoCanSoi };
