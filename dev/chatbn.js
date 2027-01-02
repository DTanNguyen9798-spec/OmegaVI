// Chi ban DEV: chat gon trong tung tro. Moi tro mot phong, chi nguoi dang nhap (tai khoan khoa bi player() chan), may khong co duong gui.
// May tu noi (dev/may*.js) nap cung trang DEV de khung chat co cau may; tin may khong luu len may chu.
// Chi giu GIU tin moi phong. Quan tri xoa tin, cam chat theo quyen 'chatbn' (dev/phanquyen-dev.js), moi lan ghi nhat ky.
const GIU = 50, GUI = 30, DAI = 200, TEP = { '/dev/chatbn-web.js': 'dev/chatbn-web.js', '/dev/chatbn-quantri.js': 'dev/chatbn-quantri.js', '/dev/may.js': 'dev/may.js', '/dev/may-cau.js': 'dev/may-cau.js', '/dev/may-chat-cau.js': 'dev/may-chat-cau.js', '/dev/may-chat.js': 'dev/may-chat.js' };
// bo ky tu dieu khien va dau doi chieu chu, gop khoang trang
const gon = s => s.replace(/[\u0000-\u001f\u007f-\u009f\u200b\u200e\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();

function gan({ store, Err, player, admin, getPlayer, reason, lim, cfg, baoTri, GAMES, nay = Date.now }) {
  const { db, q, audit } = store, loi = (st, m) => { throw new Err(st, m); };
  db.exec(`CREATE TABLE IF NOT EXISTS tro_chat(id INTEGER PRIMARY KEY AUTOINCREMENT, tro TEXT NOT NULL, pid INTEGER NOT NULL, nd TEXT NOT NULL, at INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS tro_chat_tro ON tro_chat(tro, id);
    CREATE TABLE IF NOT EXISTS tro_chat_cam(pid INTEGER PRIMARY KEY, den INTEGER NOT NULL);
    -- xoa tai khoan (tu xoa, hay cong cu Dev): tin chat la chu cua nguoi choi, bo theo. Xoa han hoac an danh thanh da_xoa_
    CREATE TRIGGER IF NOT EXISTS tro_chat_andanh AFTER UPDATE OF name ON players WHEN NEW.locked = 1 AND NEW.name LIKE 'da\\_xoa\\_%' ESCAPE '\\'
      BEGIN DELETE FROM tro_chat WHERE pid = NEW.id; DELETE FROM tro_chat_cam WHERE pid = NEW.id; END;
    CREATE TRIGGER IF NOT EXISTS tro_chat_xoatk AFTER DELETE ON players BEGIN DELETE FROM tro_chat WHERE pid = OLD.id; DELETE FROM tro_chat_cam WHERE pid = OLD.id; END;`);
  const phong = tro => GAMES.some(g => g.id === tro) ? tro : loi(400, 'Không có trò này.');
  const camDen = pid => { const x = q('SELECT den FROM tro_chat_cam WHERE pid = ?').get(pid); return x && x.den > nay() ? x.den : 0; };
  const xem = c => {
    const tro = phong(c.query.get('tro'));
    const l = q('SELECT t.id, t.pid, p.name ten, t.nd FROM tro_chat t JOIN players p ON p.id = t.pid AND p.locked = 0 WHERE t.tro = ? ORDER BY t.id DESC LIMIT ?').all(tro, GUI);
    return { cam: camDen(c.player.id), tin: l.reverse().map(({ id, pid, ten, nd }) => ({ id, ten, nd, toi: pid === c.player.id })) };
  };
  const gui = c => {
    baoTri();
    const tro = phong(c.body.tro), pid = c.player.id, nd = typeof c.body.nd === 'string' ? gon(c.body.nd) : '';
    if (!nd || nd.length > DAI) loi(400, `Tin nhắn từ 1 đến ${DAI} ký tự.`);
    if (cfg().off.includes(tro)) loi(403, 'Trò này đang tạm đóng.');
    if (camDen(pid)) loi(403, 'Bạn đang bị cấm chat.');
    lim.take(`chat:${pid}`, 8, 30000);
    q('INSERT INTO tro_chat(tro, pid, nd, at) VALUES(?, ?, ?, ?)').run(tro, pid, nd, nay());
    q('DELETE FROM tro_chat WHERE tro = ? AND id <= (SELECT id FROM tro_chat WHERE tro = ? ORDER BY id DESC LIMIT 1 OFFSET ?)').run(tro, tro, GIU);
    return {};
  };
  const ds = () => ({
    list: q('SELECT t.id, t.tro, t.pid, p.name ten, t.nd, t.at FROM tro_chat t JOIN players p ON p.id = t.pid ORDER BY t.id DESC LIMIT 100').all(),
    cam: q('SELECT c.pid, p.name ten, c.den FROM tro_chat_cam c JOIN players p ON p.id = c.pid WHERE c.den > ? ORDER BY c.den').all(nay()),
  });
  const xoa = c => {
    const lyDo = reason(c), t = (Number.isSafeInteger(c.body.id) && q('SELECT * FROM tro_chat WHERE id = ?').get(c.body.id)) || loi(404, 'Tin này không còn.');
    const p = q('SELECT name FROM players WHERE id = ?').get(t.pid);
    q('DELETE FROM tro_chat WHERE id = ?').run(t.id);
    audit(c.admin.name, 'Xóa tin chat (DEV)', `${p?.name ?? ''} (#${t.pid}), ${t.tro}: “${t.nd}”. Lý do: ${lyDo}`);
    return {};
  };
  const cam = c => {
    const lyDo = reason(c), p = getPlayer(c.body.pid), phut = c.body.phut;
    if (!Number.isInteger(phut) || phut < 0 || phut > 43200) loi(400, 'Số phút từ 0 đến 43200.');
    if (phut) q('INSERT INTO tro_chat_cam(pid, den) VALUES(?, ?) ON CONFLICT(pid) DO UPDATE SET den = excluded.den').run(p.id, nay() + phut * 60000);
    else q('DELETE FROM tro_chat_cam WHERE pid = ?').run(p.id);
    audit(c.admin.name, phut ? 'Cấm chat (DEV)' : 'Gỡ cấm chat (DEV)', `${p.name} (#${p.id})${phut ? `, ${phut} phút` : ''}. Lý do: ${lyDo}`);
    return {};
  };
  return {
    dong() {},
    routes: { 'GET /api/chat': player(0, xem), 'POST /api/chat/gui': player(2048, gui), 'GET /api/admin/chatbn': admin(ds), 'POST /api/admin/chatbn/xoa': admin(xoa), 'POST /api/admin/chatbn/cam': admin(cam) },
    file: p => Object.hasOwn(TEP, p) ? TEP[p] : null,
    html: (f, s) => f === 'index.html' ? s.replace('</body>', '<script src="/dev/may.js"></script><script src="/dev/may-cau.js"></script><script src="/dev/may-chat-cau.js"></script><script src="/dev/may-chat.js"></script><script src="/dev/chatbn-web.js"></script></body>') : f === 'admin.html' ? s.replace('</body>', '<script src="/dev/chatbn-quantri.js"></script></body>') : s,
  };
}
module.exports = { gan };
