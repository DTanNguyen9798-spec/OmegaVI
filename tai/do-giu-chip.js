// Tai LIVE bat MAY_CHU_GIU_CHIP: may chu o tien trinh rieng, du lieu tam. node tai/do-giu-chip.js <bai|ca> <so nguoi> <giay> [nghi_ms] [mot-mang] [tran-bo]
const R = __dirname + '/../', http = require('http'), os = require('os'), fs = require('fs'), path = require('path'), cp = require('child_process'), crypto = require('crypto'), { performance, monitorEventLoopDelay } = require('perf_hooks');
if (process.env.MAYCHU) (async () => {
  const { create, openDb } = require(R + 'server.js'), dir = process.env.MAYCHU;
  await require(R + 'chuyenvi.js').chuyen({ dir, bat: true, create, openDb, Err: Error, ghiNghi() {}, saoLuu: require(R + 'saoluu.js').saoLuu });
  const app = create({ dir, giuChip: true, proxy: true, limits: { register: 1e6, ...(process.env.TRAN && { ip: 1e9 }) } });
  const ce = console.error; let soLoi = 0; const mau = []; console.error = (...a) => { soLoi++; if (mau.length < 5) mau.push(a.map(String).join(' ').slice(0, 400)); };
  await new Promise(r => app.server.listen(0, '127.0.0.1', r));
  let tre, cpu, t0, elu;
  const co = () => ['omegavi.db', 'omegavi.db-wal'].reduce((s, f) => s + (fs.existsSync(path.join(dir, f)) ? fs.statSync(path.join(dir, f)).size : 0), 0); let b0;
  process.on('message', async m => {
    if (m.viec === 'chip') { for (const p of app.q('SELECT id, w FROM players').all()) { const n = 1e7, c = n - JSON.parse(p.w).chip; app.tx(() => { app.lyDo(p.id, 'chip', c, 'quantri'); app.qt.nguon(p.id, 'thu', 'chip', 0); app.q('UPDATE so_du SET so_chip = so_chip + ? WHERE pid = ?').run(c, p.id); app.q("UPDATE players SET w = json_set(w, '$.chip', ?), ver = ver + 1 WHERE id = ?").run(n, p.id); }); }
      tre = monitorEventLoopDelay({ resolution: 5 }); tre.enable(); cpu = process.cpuUsage(); t0 = performance.now(); elu = performance.eventLoopUtilization(); b0 = co(); process.send({}); }
    if (m.viec === 'xong') { const dt = performance.now() - t0, c = process.cpuUsage(cpu), r = app.soCai.doiChieu();
      process.send({ cpu: ((c.user + c.system) / 1000 / dt * 100).toFixed(0) + '% mot nhan', chinh: (performance.eventLoopUtilization(elu).utilization * 100).toFixed(0) + '%', treP99: (tre.percentile(99) / 1e6).toFixed(0), treMax: (tre.max / 1e6).toFixed(0), RAM: process.memoryUsage().rss / 1e6 | 0, MBphut: ((co() - b0) / 1e6 / dt * 60000).toFixed(1), lech: [r.lech.length, r.dut.length, r.khongRo.length], sodu: app.q('SELECT COUNT(*) n FROM so_du WHERE chip <> so_chip - cho - live').get().n, soLoi, mau }); await app.close(); process.exit(); }
  });
  process.send({ port: app.server.address().port });
})(); else (async () => {
  const [che, N, giay, nghi = '1500', mang = '', tranbo = ''] = process.argv.slice(2), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'tai-'));
  const con = cp.fork(__filename, { env: { ...process.env, MAYCHU: dir, TRAN: tranbo === 'tran-bo' ? '1' : '' } }), nhan = () => new Promise(r => con.once('message', r));
  const { port } = await nhan(), O = `http://127.0.0.1:${port}`, ag = new http.Agent({ keepAlive: true, maxSockets: 1000 });
  const lat = {}, loi = {}; let do_ = false;
  const goi = (nhom, m, p, b, ck, ip) => new Promise(ok => { const t = performance.now(), r = http.request({ host: '127.0.0.1', port, method: m, path: p, agent: ag, headers: { origin: O, 'x-forwarded-for': ip, ...(b && { 'content-type': 'application/json' }), ...(ck && { cookie: ck }) } }, s => { let d = ''; s.on('data', x => d += x); s.on('end', () => { let j; try { j = JSON.parse(d); } catch {} if (do_) { if (s.statusCode >= 400) { const k = `${nhom} ${s.statusCode} ${j?.error}`; (loi[k] ??= { n: 0, tu: ((performance.now() - bd) / 1000).toFixed(0) }).n++; } else (lat[nhom] ??= []).push(performance.now() - t); } ok({ st: s.statusCode, j, ck: s.headers['set-cookie']?.at(-1).split(';')[0] }); }); }); r.on('error', e => { loi[e.code] = (loi[e.code] || 0) + 1; ok({ st: 0 }); }); r.end(b && JSON.stringify(b)); });
  const ip = i => mang === 'mot-mang' ? '10.0.0.1' : `10.${i >> 8}.${i & 255}.1`, ngu = ms => new Promise(r => setTimeout(r, ms));
  const ng = [];
  for (let i = 0; i < +N; i += 20) await Promise.all(Array.from({ length: Math.min(20, +N - i) }, async (_, k) => { const j = i + k, a = await goi('dk', 'POST', '/api/register', { name: 'tai_' + j, pass: 'mat-khau-thu-' + j }, null, `11.${j >> 8}.${j & 255}.1`); if (a.st !== 200) throw new Error(a.j?.error); ng.push({ i: j, ck: a.ck, id: a.j.user.id }); }));
  con.send({ viec: 'chip' }); await nhan();
  for (const x of ng) x.ver = (await goi('s', 'GET', '/api/state', null, x.ck, `11.0.${x.i & 255}.1`)).j.ver;
  const { buocMau } = require(R + 'dev/angian.js'), { theoCa, hopLuat: L, CA_TRO } = require(R + 'choi.js');
  let ca; if (che === 'ca') ca = JSON.parse(JSON.stringify(theoCa(CA_TRO[0], {}, () => ({ ti: L('luLoai().map(luChet)'), hu: L(`TILE.hu.${CA_TRO[0]} ?? null`), id: L('luLoai()[0].id') }))));
  const van = { tienlen: 0, demla: 0 }, xong = { tienlen: 0, demla: 0 }; let bd = performance.now(); do_ = true; const het = bd + giay * 1000;
  const lenh = async (x, nhom, tro, cuoc) => { const ma = crypto.randomUUID(); for (;;) { const r = await goi(nhom, 'POST', '/api/choi', { uid: x.id, ver: x.ver, ma, tro, cuoc }, x.ck, ip(x.i)); if (r.j?.ver) x.ver = r.j.ver; if ((r.st === 503 || r.st === 429) && performance.now() < het) { await ngu(che === 'ca' ? 250 : (r.j.cho || 3) * 1000); if (che === 'ca') return r; continue; } return r; } };
  // nguoi dung ngoai cuoc: do do tre cua lenh nhe trong luc may dang ban
  const nhe = (async () => { while (performance.now() < het) { await goi('GET state (lenh nhe)', 'GET', '/api/state?ver=' + ng[0].ver, null, ng[0].ck, '12.0.0.1'); await ngu(500); } })();
  await Promise.all(ng.map(async x => {
    if (che === 'ca') { const { id, ...c } = ca; while (performance.now() < het) { await lenh(x, 'ban ca', CA_TRO[0], { viec: 'ban', ...c, dan: [[100, id, 0], [100, id, 0]] }); await ngu(250); } return; }
    const tro = x.i % 2 ? 'demla' : 'tienlen', ten = tro === 'demla' ? 'Dem La' : 'Tien Len', cho = () => ngu(+nghi * (0.5 + Math.random()));
    await ngu(Math.random() * +nghi * 2);
    let v = null;
    while (performance.now() < het) {
      if (!v || v.done) { const r = await lenh(x, ten + ' mo', tro, { viec: 'mo', muc: 100 }); if (r.st !== 200) { await ngu(1000); continue; } v = r.j.kq.live; van[tro]++; }
      else { const r = await lenh(x, ten + ' nuoc', tro, await buocMau(tro, v)); if (r.st !== 200) { await ngu(1000); v = null; continue; } v = r.j.kq.live; if (v.done) xong[tro]++; }
      await cho();
    }
  }));
  await nhe; const dt = (performance.now() - bd) / 1000; do_ = false; con.send({ viec: 'xong' }); const sv = await nhan();
  console.log(`== ${che} ${N} nguoi, ${dt.toFixed(0)}s, nghi ${nghi}ms ${mang} ${tranbo}`);
  for (const [k, l] of Object.entries(lat)) { l.sort((a, b) => a - b); const q = p => +l[Math.min(l.length - 1, Math.floor(l.length * p))].toFixed(1); console.log(' ', k, 'n', l.length, 'p50', q(.5), 'p95', q(.95), 'p99', q(.99), 'max', q(1)); }
  console.log('  loi', JSON.stringify(loi), 'van mo/xong', JSON.stringify([van, xong])); console.log('  may chu', JSON.stringify(sv));
  ag.destroy(); fs.rmSync(dir, { recursive: true, force: true }); process.exit();
})();
