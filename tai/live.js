// Do tai Casino Live: N nguoi ao cung noi, dat va nhan ket qua tren localhost, du lieu tam (xoa khi xong). Khong dung toi data/.
//   node tai/live.js [so nguoi=300] [so van=5] [--mot-ban]     mac dinh chia deu 5 ban; --mot-ban: tat ca ngoi mot ban
// May chu chay o tien trinh rieng, nhip that (dat 15 giay). Bao p50/p95/p99, loi, bo nho, va doi chieu tong chip.
const http = require('node:http'), fs = require('node:fs'), os = require('node:os'), path = require('node:path'), crypto = require('node:crypto'), { fork } = require('node:child_process'), { performance } = require('node:perf_hooks');

if (process.argv[2] === '--may-chu') { // tien trinh may chu
  const { create, blank } = require('../server.js'), { LUAT } = require('../live.js'), rut = {}, gio = () => performance.timeOrigin + performance.now();
  for (const [ban, l] of Object.entries(LUAT)) { const goc = l.rut; l.rut = r => { rut[app.casino.ban[ban].van + ban] = gio(); return goc(r); }; } // moc rut ket qua, de do tu luc rut toi luc may nguoi choi nhan
  const { monitorEventLoopDelay } = require('node:perf_hooks'), [, , , dir, N] = process.argv;
  const app = create({ dir }), tre = monitorEventLoopDelay({ resolution: 5 }); let dinh = 0;
  app.tx(() => { for (let i = 1; i <= +N; i++) {
    const id = Number(app.q('INSERT INTO players(name, key, salt, hash, w, created, seen) VALUES(?, ?, ?, ?, ?, ?, ?)').run(`tai_${i}`, `tai_${i}`, crypto.randomBytes(16), crypto.randomBytes(32), JSON.stringify({ ...blank(), chip: 100000 }), 0, 0).lastInsertRowid);
    app.q("INSERT INTO sessions(token, kind, uid, expires) VALUES(?, 'p', ?, ?)").run(crypto.createHash('sha256').update('phien' + i).digest('hex'), id, Date.now() + 864e5);
  } });
  setInterval(() => { dinh = Math.max(dinh, process.memoryUsage().rss); }, 200).unref(); tre.enable();
  process.on('message', async m => {
    if (m === 'dem') { const g = app.q(`SELECT (SELECT TOTAL(json_extract(w, '$.chip')) FROM players) vi, (SELECT TOTAL(chip) FROM lv_vi) ban, (SELECT TOTAL(dat) FROM lv_cuoc) dat, (SELECT TOTAL(tra) FROM lv_cuoc) tra, (SELECT COUNT(*) FROM lv_cuoc) cuoc, (SELECT COUNT(*) FROM lv_cuoc WHERE tra IS NULL) treo, (SELECT COUNT(*) FROM lv_van) van`).get();
      process.send({ ...g, sai: app.casino.kiem().length, rut, rss: process.memoryUsage().rss, heap: process.memoryUsage().heapUsed, dinh, cpu: process.cpuUsage(), tre: [50, 99, 100].map(p => tre.percentile(p) / 1e6) }); }
    if (m === 'dung') { await app.close(); process.exit(0); }
  });
  app.server.listen(0, '127.0.0.1', () => process.send({ port: app.server.address().port, rss: process.memoryUsage().rss }));
} else (async () => {
  const mot = process.argv.includes('--mot-ban'), [N = 300, VAN = 5] = process.argv.slice(2).filter(x => /^\d+$/.test(x)).map(Number), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'omegavi-tai-'));
  const mc = fork(__filename, ['--may-chu', dir, String(N)], { execArgv: ['--no-warnings'] }), hoi = m => new Promise(r => { mc.once('message', r); m && mc.send(m); });
  process.on('exit', () => { mc.kill(); fs.rmSync(dir, { recursive: true, force: true }); });
  const { port, rss: rss0 } = await hoi(), agent = new http.Agent({ keepAlive: true, maxSockets: N });
  const CUA = { longho: ['d', 't', 'h'], baccarat: ['p', 'b', 't'], roulette: ['red', 'black', 'n7', 'n0', 'd1', 'c2'], sicbo: ['tai', 'xiu', 'chan', 'le', 't10', 's3'], xocdia: ['chan', 'le', 'do3', 'trang4'] }, BAN = mot ? ['baccarat'] : Object.keys(CUA);
  const so = { noi: [], nap: [], dat: [], kq: [] }, loi = {}, ghiLoi = k => { loi[k] = (loi[k] || 0) + 1; }, cho = ms => new Promise(r => setTimeout(r, ms)), ngau = (a, b) => a + Math.random() * (b - a);
  let datTong = 0, traTong = 0, goi = 0, byte = 0; const phat = new Map(), nhanKq = [];
  const goiApi = (i, p, b) => new Promise(ok => { const t = performance.now(), r = http.request({ host: '127.0.0.1', port, agent, method: 'POST', path: '/api/live/' + p, headers: { cookie: 'ov_choi=phien' + i, origin: `http://127.0.0.1:${port}`, 'content-type': 'application/json' } }, s => { let d = ''; s.on('data', x => { d += x; }); s.on('end', () => ok({ ms: performance.now() - t, status: s.statusCode, ...JSON.parse(d) })); }); r.on('error', () => { ghiLoi('mạng ' + p); ok({ status: 0 }); }); r.end(JSON.stringify(b)); });

  async function nguoi(i) {
    const ban = BAN[i % BAN.length]; let xong = 0, chip = 0, ver = 1, ket, cuoc = 0, dang = null; const het = new Promise(r => { ket = r; });
    const n = await goiApi(i, 'nap', { uid: i, ver, so: 50000 }); if (n.status !== 200) return ghiLoi('nạp ' + n.status);
    so.nap.push(n.ms); ver = n.ver;
    const t0 = performance.now(), dau = http.get({ host: '127.0.0.1', port, agent: false, path: '/api/live/nghe?ban=' + ban, headers: { cookie: 'ov_choi=phien' + i } }, s => {
      if (s.statusCode !== 200) { ghiLoi('nối ' + s.statusCode); return ket(); }
      let d = ''; s.setEncoding('utf8'); s.on('close', () => { if (xong < VAN) ghiLoi('rớt kết nối'); ket(); });
      s.on('data', x => { byte += x.length; d += x; for (let k; (k = d.indexOf('\n\n')) >= 0; d = d.slice(k + 2)) { const g = d.slice(0, k), e = /^event:(.*)$/m.exec(g)?.[1]; if (e) { goi++; nhan(e, JSON.parse(/^data:(.*)$/m.exec(g)[1])); } } });
    }); dau.on('error', () => { ghiLoi('mạng nghe'); ket(); });
    function datCuoc(v) { // moi nguoi dat 1 den 3 lenh rai trong luc dem gio; mot phan don vao sat gio khoa
      cuoc = 0; const l = 1 + Math.floor(Math.random() * 3);
      dang = Promise.all(Array.from({ length: l }, async () => {
        await cho(Math.random() < .2 ? ngau(v.con - 1500, v.con - 600) : ngau(200, v.con - 1500));
        const c = CUA[ban], muc = 10 * Math.ceil(Math.random() * 20), b = { uid: i, ban, van: v.van, ma: crypto.randomUUID(), cua: { [c[Math.floor(Math.random() * c.length)]]: muc } }, r = await goiApi(i, 'dat', b);
        if (r.status !== 200) return ghiLoi(`đặt ${r.status} ${r.error ?? ''}`);
        so.dat.push(r.ms); cuoc += muc; datTong += muc;
        if (Math.random() < .1) { const lap = await goiApi(i, 'dat', b); if (!lap.lap) ghiLoi('gửi lặp bị trừ hai lần'); }
      }));
    }
    async function nhan(e, v) {
      if (e === 'chup') { so.noi.push(performance.now() - t0); if (v.pha === 'dat' && v.con > 3000) datCuoc(v); }
      if (e === 'toi') chip = v.chip;
      if (e === 'van') datCuoc(v);
      if (e === 'mo') {
        const k = v.van + ban, p = phat.get(k) ?? { kq: JSON.stringify(v.kq) }; phat.set(k, p);
        nhanKq.push([k, performance.timeOrigin + performance.now()]);
        if (p.kq !== JSON.stringify(v.kq)) ghiLoi('kết quả lệch nhau');
        const m = v.ra.find(x => x[0] === 'tai_' + i); if ((m?.[1] ?? 0) !== cuoc) ghiLoi('cược không khớp'); traTong += m?.[2] ?? 0;
        if (++xong === VAN) { await dang; await cho(200); const r = await goiApi(i, 'rut', { uid: i, ver }); if (r.status !== 200 || r.treo) ghiLoi('rút ' + r.status); if (r.chip !== chip) ghiLoi('số chip cuối lệch'); dau.destroy(); ket(); }
      }
    }
    await het;
  }
  console.log(`${N} người ảo, ${BAN.length} bàn, mỗi người ${VAN} ván. Mất khoảng ${Math.round(VAN * 26 / 60 * 10) / 10} phút...`);
  let giua; const t0 = performance.now(), nhip = setTimeout(async () => { giua = await hoi('dem'); }, VAN * 11000);
  await Promise.all(Array.from({ length: N }, (_, i) => nguoi(i + 1))); clearTimeout(nhip);
  const g = await hoi('dem'), giay = (performance.now() - t0) / 1000, MB = n => (n / 1048576).toFixed(0) + ' MB';
  const pt = (ten, l) => { l.sort((a, b) => a - b); const p = q => (l[Math.min(l.length - 1, Math.floor(l.length * q))] ?? NaN).toFixed(1).padStart(8); console.log(`${ten.padEnd(36)}${p(.5)}${p(.95)}${p(.99)}${p(1)}   (${l.length} mẫu)`); };
  console.log(`\n${'Độ trễ (ms)'.padEnd(36)}${['p50', 'p95', 'p99', 'max'].map(x => x.padStart(8)).join('')}`);
  so.kq = nhanKq.map(([k, t]) => t - g.rut[k]);
  pt('Vào bàn tới gói đầu tiên', so.noi); pt('Mang chip vào bàn', so.nap); pt('Đặt cược', so.dat); pt('Rút kết quả tới lúc máy khách nhận', so.kq);
  console.log(`\nVòng lặp máy chủ trễ thêm p50 / p99 / max: ${g.tre.map(x => x.toFixed(1)).join(' / ')} ms (đã gồm 5 ms chu kỳ đo)`);
  console.log(`Máy chủ: bộ nhớ ${MB(rss0)} lúc đầu, ${giua ? MB(giua.rss) : '?'} giữa chừng, đỉnh ${MB(g.dinh)}; CPU ${((g.cpu.user + g.cpu.system) / 1e4 / giay).toFixed(1)}% một nhân`);
  console.log(`Đã phát ${goi} gói, ${(byte / 1048576).toFixed(1)} MB, trung bình ${(byte / 1024 / N / giay).toFixed(2)} KB/giây mỗi người trong ${giay.toFixed(0)} giây`);
  console.log(`Ván có cược: ${g.van}, lượt cược: ${g.cuoc}. Lỗi: ${Object.keys(loi).length ? JSON.stringify(loi) : 'không có'}`);
  const dau = N * 100000, khop = g.vi + g.ban + (g.treo ? NaN : 0) === dau - g.dat + g.tra && g.dat === datTong && g.tra === traTong && !g.sai && !g.treo;
  console.log(`Tổng chip: đầu ${dau} - đặt ${g.dat} + trả ${g.tra} = ${dau - g.dat + g.tra}; thực có ${g.vi} trong ví + ${g.ban} ở bàn = ${g.vi + g.ban}. Người ảo tự cộng: đặt ${datTong}, trả ${traTong}. ${khop ? 'KHỚP' : 'LỆCH'}`);
  mc.send('dung'); mc.once('exit', () => process.exit(khop && !Object.keys(loi).length ? 0 : 1));
})();
