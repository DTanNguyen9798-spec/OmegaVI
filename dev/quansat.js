// Chi ban DEV: quan tri xem nguoi choi co dang online khong, dang mo tro nao, va QUAN SAT CONG KHAI ban Casino Live ho dang ngoi.
// Chi doc. Nguoi quan sat khong ngoi ghe, khong co duong nao de dat cuoc hay lam gi trong ban, va chi nhan dung goi chung ma moi nguoi trong ban
// deu nhan (casino.xem o live.js): khong co vi cua ai, khong co hat hay ket qua truoc luc mo. Nguoi trong ban thay nhan "Quản trị đang xem".
// Tro danh voi may khong co phong: chi bao ten tro. Quyen quansat.xem mac dinh chi Chu; moi lan vao phong ghi mot dong nhat ky.
const crypto = require('node:crypto'), path = require('node:path');
const HET = 70000; // khong thay nhip qua chung nay thi coi nhu da roi (trinh duyet an tab co the chi chay hen gio moi phut mot lan)
const TEP = { '/dev/quansat-web.js': 'dev/quansat-web.js', '/dev/quansat-quantri.js': 'dev/quansat-quantri.js' };
const VIEC = 'Quan sát phòng (DEV)';
const CHO = { vang: 8000 }; // nguoi duoc xem roi ban qua chung nay (cho rot mang noi lai) thi dong duong xem

function gan({ store, Err, player, admin, getPlayer, lim, LIM, GAMES, casino, nay = Date.now }) {
  const { q, audit } = store, nhip = new Map(), dangXem = new Set(); // nhip: pid -> Map(tab -> { tro, luc })
  const loi = (st, m) => { throw new Err(st, m); };
  function con(pid) {
    const tab = nhip.get(pid); if (!tab) return [];
    for (const [k, v] of tab) if (nay() - v.luc > HET) tab.delete(k);
    if (!tab.size) nhip.delete(pid);
    return [...tab.values()];
  }
  let donLuc = 0;
  function bao(c) {
    const { tab, tro } = c.body, pid = c.player.id;
    if (typeof tab !== 'string' || !/^[\w-]{4,40}$/.test(tab) || typeof tro !== 'string') loi(400, 'Dữ liệu không hợp lệ');
    if (nay() - donLuc > HET) { donLuc = nay(); for (const id of [...nhip.keys()]) con(id); }
    let m = nhip.get(pid); if (!m) nhip.set(pid, m = new Map());
    m.delete(tab); m.set(tab, { tro: GAMES.some(g => g.id === tro) ? tro : '', luc: nay() });
    if (m.size > 8) m.delete(m.keys().next().value);
    return {};
  }
  const phongCua = pid => Object.values(casino.ban).filter(b => b.ngoi.has(pid) && !b.luat.vong); // vong chung cua Tai Xiu, Bau Cua, Dua Thu, Lo To: khong mo quan sat
  // Ngoi o ban Live la may chu biet chac; tro dang mo la trinh duyet cua nguoi do khai
  function xemNguoi(c) {
    const p = getPlayer(Number(c.query.get('id')));
    const coPhien = !!q("SELECT 1 FROM sessions WHERE kind = 'p' AND uid = ? AND expires > ?").get(p.id, nay());
    const phong = phongCua(p.id).map(b => ({ ban: b.id, n: b.ngoi.size })), tab = coPhien && !p.locked ? con(p.id) : [];
    const tro = [...new Set(tab.map(x => x.tro).filter(Boolean))];
    return { online: tab.length > 0 || phong.length > 0, tro, phong };
  }
  function nghe(c) {
    const p = getPlayer(Number(c.query.get('id'))), ban = c.query.get('ban'), b = phongCua(p.id).find(x => x.id === ban);
    if (!b) loi(409, 'Người này không còn ngồi ở phòng đó.');
    if (dangXem.size >= 20) loi(429, 'Đang có quá nhiều cửa sổ quan sát.');
    const token = /(?:^|;\s*)ov_quantri_dev=([^;]*)/.exec(c.req.headers.cookie || '')?.[1] ?? '', khoa = crypto.createHash('sha256').update(token).digest('hex'), quanTri = c.admin, res = c.res;
    // Kiem lai truoc MOI goi: dang xuat, het phien, mat quyen la dung ngay. Khong cap nhat seen: duong SSE mo khong giu phien quan tri song mai
    const duoc = () => {
      const s = q("SELECT uid, seen FROM sessions WHERE token = ? AND kind = 'a' AND expires > ?").get(khoa, Date.now());
      const a = s && Date.now() - s.seen <= LIM.nghiQt * 60000 && q('SELECT vai FROM admins WHERE id = ?').get(s.uid);
      if (!a) return false; quanTri.vai = a.vai; return quanTri.co('GET /api/admin/quansat/nghe');
    };
    audit(quanTri.name, VIEC, `${p.name} (#${p.id}), bàn ${GAMES.find(g => g.id === b.id)?.name ?? b.id}`);
    res.writeHead(200, { 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' });
    let roi = null, hen = null, canh = null, vangTu = 0, xong = false;
    const k = { dong() { if (xong) return; xong = true; clearInterval(hen); clearInterval(canh); dangXem.delete(k); roi?.(); res.end(); } };
    const ghi = s => {
      if (xong || res.destroyed) return;
      if (!duoc()) { res.write('event:het\ndata:{}\n\n'); return k.dong(); }
      res.write(s); if (res.writableLength > 262144) res.destroy();
    };
    dangXem.add(k); res.on('close', () => k.dong()); res.on('error', () => {});
    hen = setInterval(() => ghi('event:nhip\ndata:1\n\n'), 15000); hen.unref?.();
    roi = casino.xem(b.id, ghi); if (xong) return roi();
    // Chi duoc xem khi nguoi do con ngoi o ban
    canh = setInterval(() => {
      if (b.ngoi.has(p.id)) vangTu = 0;
      else if (!vangTu) vangTu = Date.now();
      else if (Date.now() - vangTu >= CHO.vang) { res.write('event:het\ndata:{"roi":1}\n\n'); k.dong(); }
    }, Math.min(1000, CHO.vang / 4)); canh.unref?.();
  }
  return {
    routes: { 'POST /api/dev/hiendien': player(512, bao), 'GET /api/admin/quansat': admin(xemNguoi), 'GET /api/admin/quansat/nghe': admin(nghe) },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, s) => f === 'index.html' ? s.replace('</body>', '<script src="/dev/quansat-web.js"></script></body>') : f === 'admin.html' ? s.replace('</body>', '<script src="/dev/quansat-quantri.js"></script></body>') : s,
    dong: () => { for (const k of [...dangXem]) k.dong(); },
  };
}
module.exports = { gan, VIEC, CHO };
