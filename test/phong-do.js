// Dung chung cho test phong choi chung (phong-ban.test.js, phong-demla-samloc.test.js): may chu DEV tam, dong ho gia, nguoi choi hoi trang thai theo nhip
const assert = require('node:assert'), fs = require('node:fs'), os = require('node:os'), path = require('node:path');
const { blank } = require('../server.js'), { taoDev } = require('../dev.js');
const MK = 'mat-khau-thu-1', CHIP = 2e6; // tren 1 trieu de cac phep bu chip cua DEV khong chen vao

// Chia bai theo hat co dinh: khong de van toi trang (lat bai ngay) lam bai test luc duoc luc khong
const gieo = x => n => (x = (x * 48271) % 2147483647) % n;

async function mo(t, dir = fs.mkdtempSync(path.join(os.tmpdir(), 'phong-')), tao = taoDev, tro = 'tienlen') {
  let gio = Date.now(), dong = false;
  const app = tao({ dir, limits: { register: 1000, login: 1000, loginIp: 1000, loginName: 1000 }, phong: { demla: true, samloc: true, phom: true, tick: 0, nay: () => gio, gom: 200, cho: 2000, luot: 1000, mayIt: 100, mayNhieu: 100, mat: 3000, ket: 300, ngoi: 20000, rnd: gieo(7) } });
  const tat = async () => { if (!dong) { dong = true; app.server.closeAllConnections(); await app.close(); } };
  t.after(async () => { await tat(); try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }); } catch {} });
  await new Promise(r => app.server.listen(0, '127.0.0.1', r)); const g = `http://127.0.0.1:${app.server.address().port}`;
  const khach = (ck = '') => { const f = async (m, p, b) => { const r = await fetch(`${g}/api/${p}`, { method: m, headers: { cookie: ck, ...(m !== 'GET' && { origin: g, 'content-type': 'application/json' }) }, body: b && JSON.stringify(b) }); ck = r.headers.getSetCookie().map(x => x.split(';')[0]).join('; ') || ck; return { st: r.status, j: await r.json().catch(() => ({})) }; }; return f; };
  const song = new Set(); // nguoi dang mo tro: hoi trang thai theo nhip
  function boc(c, uid, ten) {
    const x = {
      uid, ten, c,
      chip: () => JSON.parse(app.q('SELECT w FROM players WHERE id = ?').get(uid).w).chip,
      lech: () => app.q('SELECT chip + cho + live - so_chip n FROM so_du WHERE pid = ?').get(uid).n,
      live: () => app.q('SELECT live FROM so_du WHERE pid = ?').get(uid).live,
      xem: async () => (await c('GET', 'phong/xem?tro=' + tro)).j,
      vao: (muc = 100) => { song.add(x); return c('POST', 'phong/vao', { uid, tro, muc }); },
      san: () => c('POST', 'phong/san', { uid, tro }),
      roi: () => { song.delete(x); return c('POST', 'phong/roi', { uid, tro }); },
      danh: (d, la) => x.lenh(d, { la }),
      lenh: (d, lenh) => c('POST', 'phong/danh', { uid, tro, van: d.van, buoc: d.buoc, lenh }),
    };
    return x;
  }
  const nguoi = async (ten, chip = CHIP) => {
    const c = khach(), r = await c('POST', 'register', { name: ten, pass: MK, w: blank() }); assert.equal(r.st, 200, JSON.stringify(r.j));
    app.q('UPDATE players SET w = ?, ver = ver + 1 WHERE id = ?').run(JSON.stringify({ ...blank(), chip }), r.j.user.id);
    return boc(c, r.j.user.id, ten);
  };
  const buoc = async (ms = 100) => { gio += ms; for (const x of song) await x.xem(); app.phong.nhip(); };
  const chay = async (dk, toiDa = 1500) => { for (let i = 0; i < toiDa; i++) { if (await dk()) return; await buoc(); } assert.fail('cho qua lâu'); };
  const phong = () => [...app.phong.phong.values()];
  const chia = () => chay(() => phong().every(P => P.pha === 'choi'));
  const xong = () => chay(() => phong().every(P => P.pha !== 'choi'));
  const coc = () => app.q('SELECT COUNT(*) n FROM pb_coc').get().n;
  return { app, dir, khach, boc, nguoi, song, buoc, chay, phong, chia, xong, coc, tat, gio: ms => { gio += ms; } };
}
module.exports = { mo, gieo, MK, CHIP };
