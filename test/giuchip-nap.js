// Nap bang --require (live-giuchip-chaylai.test.js): bo test viet cho DEV (taoDev) chay tren may chu LIVE bat MAY_CHU_GIU_CHIP. Khong co bien GIUCHIP_CHAYLAI thi khong lam gi
// Chi luong chinh: --require cung nap vao luong phu (doi chieu so cai, may nghi), nap dev.js o do lam luong khong thoat
if (process.env.GIUCHIP_CHAYLAI && require('node:worker_threads').isMainThread) {
  const dev = require('../dev.js'), { create, openDb } = require('../server.js');
  const may = new Map(), goc = globalThis.fetch;
  dev.taoDev = tuy => {
    const s = openDb(tuy.dir, {}); // chua co trang thai thi ghi 'bat' nhu chuyenvi.js tren du lieu trong
    s.db.exec('CREATE TABLE IF NOT EXISTS giu_chip(id INTEGER PRIMARY KEY CHECK (id = 1), bat INTEGER NOT NULL, luc INTEGER NOT NULL)'); s.q('INSERT OR IGNORE INTO giu_chip VALUES(1, 1, ?)').run(Date.now()); s.db.close();
    const app = create({ ...tuy, giuChip: true, limits: { ip: 1e9, nguoi: 1e9, ...tuy.limits } }); // DEV khong gan tran LIVE cho moi phut: test goi don dap hon nguoi that
    app.server.once('listening', () => may.set(`http://127.0.0.1:${app.server.address().port}`, app));
    return app;
  };
  // LIVE khong co /api/dev/chip (cong chip cho tai khoan thu): lam thang o du lieu, co ghi so cai
  globalThis.fetch = async (u, o) => {
    const x = new URL(u), app = x.pathname === '/api/dev/chip' && may.get(x.origin); if (!app) return goc(u, o);
    const { pid, so } = JSON.parse(o.body);
    app.tx(() => { app.lyDo(pid, 'chip', so, 'quantri'); app.qt.nguon(pid, 'thu', 'chip', 0); app.q('UPDATE so_du SET so_chip = so_chip + ? WHERE pid = ?').run(so, pid); app.q("UPDATE players SET w = json_set(w, '$.chip', json_extract(w, '$.chip') + ?), ver = ver + 1 WHERE id = ?").run(so, pid); });
    return new Response('{}');
  };
  // Trang cua ban LIVE ghi data-moi="LIVE" (g/net.js theo do ma tai lai khi khoa vi, bo phan chi DEV co): sanh gia cua choi, noilai cung phai vay
  const X = require('../maychoi.js'), nap = X.nap;
  X.nap = (...a) => {
    const L = nap(...a), d = L('document'); let e = d.documentElement;
    Object.defineProperty(d, 'documentElement', { configurable: true, get: () => e, set: v => { if (v?.dataset) v.dataset.moi = 'LIVE'; e = v; } });
    return L;
  };
}
