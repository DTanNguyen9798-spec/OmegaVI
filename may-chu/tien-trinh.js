// Mo, tat, nhan dien tien trinh may chu. Khong lenh nao ghep tu chu nguoi dung: spawn voi mang tham so, phan ghep vao PowerShell chi la so nguyen.
const fs = require('node:fs'), path = require('node:path'), http = require('node:http'), net = require('node:net'), crypto = require('node:crypto');
const { spawn, execFile } = require('node:child_process');
const WIN = process.platform === 'win32', cho = ms => new Promise(r => setTimeout(r, ms));

// Linux: tien trinh da chet ma cha chua don (zombie, trang thai Z) van nhan tin hieu 0, nhung khong con chay
const xacChet = pid => { if (process.platform !== 'linux') return false; try { const s = fs.readFileSync(`/proc/${pid}/stat`, 'utf8'); return s[s.lastIndexOf(')') + 2] === 'Z'; } catch { return false; } };
const song = pid => { try { process.kill(pid, 0); return !xacChet(pid); } catch (e) { return e.code === 'EPERM'; } };
const PS = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe');
const ps = (lenh, env) => new Promise((ok, loi) => execFile(PS, ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(`[Console]::OutputEncoding=[Text.Encoding]::UTF8; ${lenh}`, 'utf16le').toString('base64')], { windowsHide: true, timeout: 20000, env: { ...process.env, ...env }, encoding: 'utf8' }, (e, ra) => e ? loi(new Error('Không hỏi được hệ điều hành về tiến trình.')) : ok(ra.trim())));
const nguyen = n => { if (!Number.isInteger(n) || n < 1) throw new Error('Số tiến trình hoặc cổng không đúng.'); return n; };

// Dong lenh cua mot tien trinh; '' khi khong con
async function dongLenh(pid) {
  nguyen(pid); if (!song(pid)) return '';
  if (WIN) return ps(`(Get-CimInstance Win32_Process -Filter 'ProcessId=${pid}').CommandLine`);
  if (process.platform === 'linux') try { return fs.readFileSync(`/proc/${pid}/cmdline`, 'utf8').split('\0').join(' ').trim(); } catch { return ''; }
  return new Promise((ok, loi) => execFile('/bin/ps', ['-o', 'command=', '-p', String(pid)], (e, ra) => e && !ra ? (song(pid) ? loi(e) : ok('')) : ok(ra.trim())));
}
// Cac tien trinh nghe dung cong o dia chi do, ke ca dia chi chung 0.0.0.0, ::
const HEX = { '127.0.0.1': '0100007F', '::1': '00000000000000000000000001000000', '0.0.0.0': '00000000', '::': '0'.repeat(32) };
async function aiNghe(cong, host) {
  nguyen(cong); const dc = [diaChiThu(host), '0.0.0.0', '::'];
  if (WIN) return [...new Set((await ps(`Get-NetTCPConnection -State Listen -LocalPort ${cong} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.LocalAddress) $($_.OwningProcess)" }; exit 0`)).split(/\r?\n/).map(l => l.trim().split(' ')).filter(([a]) => dc.includes(a)).map(x => Number(x[1])).filter(Boolean))];
  if (process.platform !== 'linux') return [];
  const nghe = new Set(dc.map(a => HEX[a] ?? a.split('.').reverse().map(x => Number(x).toString(16).toUpperCase().padStart(2, '0')).join('')));
  const o = new Set(), hex = ':' + cong.toString(16).toUpperCase().padStart(4, '0');
  for (const f of ['/proc/net/tcp', '/proc/net/tcp6']) try { for (const l of fs.readFileSync(f, 'utf8').split('\n').slice(1)) { const c = l.trim().split(/\s+/); if (c[1]?.endsWith(hex) && nghe.has(c[1].split(':')[0]) && c[3] === '0A') o.add(`socket:[${c[9]}]`); } } catch {}
  return quetFd(x => o.has(x));
}
function quetFd(dung) { // Linux: tien trinh nao co tep, o cam dang mo thoa dieu kien
  const ra = new Set();
  for (const p of fs.readdirSync('/proc').filter(x => /^\d+$/.test(x))) try { for (const f of fs.readdirSync(`/proc/${p}/fd`)) try { if (dung(fs.readlinkSync(`/proc/${p}/fd/${f}`))) ra.add(Number(p)); } catch {} } catch {}
  return [...ra];
}
// Cac tien trinh dang mo tep nay. Windows: Restart Manager; duong dan dua qua bien moi truong, khong ghep vao lenh
const RM = `$ErrorActionPreference='Stop'; Add-Type -TypeDefinition @'
using System; using System.Runtime.InteropServices;
public static class OvRm {
  [StructLayout(LayoutKind.Sequential)] public struct UP { public int pid; public System.Runtime.InteropServices.ComTypes.FILETIME t; }
  [StructLayout(LayoutKind.Sequential, CharSet=CharSet.Unicode)] public struct PI { public UP p; [MarshalAs(UnmanagedType.ByValTStr, SizeConst=256)] public string a; [MarshalAs(UnmanagedType.ByValTStr, SizeConst=64)] public string s; public int ty; public uint st; public uint ses; [MarshalAs(UnmanagedType.Bool)] public bool r; }
  [DllImport("rstrtmgr.dll", CharSet=CharSet.Unicode)] static extern int RmStartSession(out uint h, int f, System.Text.StringBuilder k);
  [DllImport("rstrtmgr.dll")] static extern int RmEndSession(uint h);
  [DllImport("rstrtmgr.dll", CharSet=CharSet.Unicode)] static extern int RmRegisterResources(uint h, uint n, string[] f, uint a, IntPtr b, uint c, IntPtr d);
  [DllImport("rstrtmgr.dll")] static extern int RmGetList(uint h, out uint can, ref uint n, [In, Out] PI[] l, ref uint ly);
  public static string Ai(string f) {
    uint h; if (RmStartSession(out h, 0, new System.Text.StringBuilder(64)) != 0) throw new Exception("rm");
    try { if (RmRegisterResources(h, 1, new[] { f }, 0, IntPtr.Zero, 0, IntPtr.Zero) != 0) throw new Exception("rm");
      uint can, n = 64, ly = 0; var l = new PI[64]; if (RmGetList(h, out can, ref n, l, ref ly) != 0) throw new Exception("rm");
      var o = ""; for (int i = 0; i < n; i++) o += l[i].p.pid + " "; return o; } finally { RmEndSession(h); }
  }
}
'@
[OvRm]::Ai($env:OV_TEP)`;
async function aiMo(tep) {
  tep = fs.realpathSync.native(tep);
  if (WIN) return (await ps(RM, { OV_TEP: tep })).split(/\s+/).map(Number).filter(Boolean);
  return process.platform === 'linux' ? quetFd(x => x === tep) : [];
}
// Dung la tien trinh cong cu da mo: dong lenh phai co ma rieng cua lan mo do (so tien trinh co the bi dung lai)
const con = new Map(); // tien trinh do chinh lan chay nay mo: con giu tay cam thi so tien trinh khong the bi dung lai, khoi hoi he dieu hanh
const laCuaTa = async r => !!r && song(r.pid) && (con.has(r.ma) ? con.get(r.ma).exitCode === null && con.get(r.ma).signalCode === null : (await dongLenh(r.pid)).includes(`omegavi-${r.ma}`));

const congTrong = (cong, host = '127.0.0.1') => new Promise(ok => { const s = net.createServer(); s.once('error', () => ok(false)); s.listen({ port: cong, host, exclusive: true }, () => s.close(() => ok(true))); });
const diaChiThu = host => !host || ['0.0.0.0', '::', 'localhost'].includes(host) ? '127.0.0.1' : host;
const hoi = (cong, host, duong, them) => new Promise(ok => {
  const r = http.get({ host: diaChiThu(host), port: cong, path: duong, agent: false, timeout: 3000, headers: { host: `localhost:${cong}`, ...them } }, s => {
    let d = ''; s.setEncoding('utf8'); s.on('data', x => { d += x; if (d.length > 65536) r.destroy(); });
    s.on('end', () => { let j = null; try { j = JSON.parse(d); } catch {} ok({ ma: s.statusCode, json: j && typeof j === 'object' && !Array.isArray(j) ? j : null }); });
    s.on('error', () => ok(null));
  });
  r.on('timeout', () => r.destroy()); r.on('error', () => ok(null)); r.on('close', () => ok(null));
});
// Hoi may chu: laOmega khi tra loi dung kieu OmegaVI. hoTro: may chu da co duong trang thai rieng chua
// duLieu: thu muc du lieu cua may, de tinh ma may chu doi (cung cong thuc voi maTaiCho o phongthu.js; chep o day vi cong cu chay rieng, khong nap ma may chu).
// Thieu hay sai ma thi van nhan ra qua /api/suckhoe
const maTaiCho = d => crypto.createHmac('sha256', Buffer.from(fs.readFileSync(path.join(d, 'khoa-bi-mat'), 'utf8').trim(), 'hex')).update('may-chu/trang-thai').digest('hex');
async function thamDo(cong, host, duLieu) {
  let ma; try { ma = duLieu && maTaiCho(duLieu); } catch {}
  const a = await hoi(cong, host, '/api/may-chu/trang-thai', ma && { 'x-omegavi-tai-cho': ma });
  if (!a) return { traLoi: false };
  if (a.ma === 200 && a.json) return { traLoi: true, ma: 200, laOmega: true, hoTro: true, chiTiet: a.json };
  const b = await hoi(cong, host, '/api/suckhoe');
  return { traLoi: true, ma: b?.ma ?? a.ma, laOmega: ['on', 'hong'].includes(b?.json?.trangThai), hoTro: false, chiTiet: b?.json ?? null };
}

const BO = ['PORT', 'HOST', 'HTTPS', 'PROXY', 'TEN_MIEN', 'OMEGAVI_DATA', 'DEV_DATA', 'CAU_HINH', 'NODE_TEST_CONTEXT', 'NODE_CHANNEL_FD', 'NODE_OPTIONS'];
// Trong so do, cac muc nguoi dung co the da dat de mo may chu bang tay. Cong cu chi theo may-chu.json va may-chu.env, nen phai noi ra chu khong bo im lang
const bienBo = (env = process.env) => ['HOST', 'HTTPS', 'PROXY', 'TEN_MIEN'].filter(k => env[k]);
const nhacBo = ds => `Biến môi trường ${ds.join(', ')} đang được đặt nhưng KHÔNG áp dụng cho máy chủ bật bằng công cụ này. Cần dùng thì đặt ở mục Cấu hình.`;
// o: { goc, tep: 'dev.js' | 'server.js', env, nhatKy: { ra, loi }, tepTat }
function mo(o) {
  const ma = crypto.randomBytes(12).toString('hex'), env = {};
  for (const [k, v] of Object.entries(process.env)) if (!BO.includes(k.toUpperCase()) && !k.toUpperCase().startsWith('DIEU_KHIEN_')) env[k] = v;
  for (const f of [o.nhatKy.ra, o.nhatKy.loi]) try { if (fs.statSync(f).size > 5 * 2 ** 20) fs.renameSync(f, f + '.cu'); } catch {}
  fs.rmSync(o.tepTat, { force: true });
  const ra = fs.openSync(o.nhatKy.ra, 'a', 0o600), loi = fs.openSync(o.nhatKy.loi, 'a', 0o600);
  try {
    const bo = bienBo(), dau = `\n${bo.length ? nhacBo(bo) + '\n' : ''}--- ${new Date().toLocaleString('vi-VN')} mở máy chủ ---\n`; fs.writeSync(ra, dau); fs.writeSync(loi, dau);
    const c = spawn(process.execPath, [`--title=omegavi-${ma}`, '-r', path.join(__dirname, 'tat-em.js'), path.join(o.goc, o.tep)],
      { cwd: o.goc, env: { ...env, ...o.env, OMEGAVI_TEP_TAT: o.tepTat, OMEGAVI_MA_TAT: ma }, detached: true, windowsHide: true, stdio: ['ignore', ra, loi], shell: false });
    c.on('error', () => {}); c.unref();
    if (!c.pid) throw new Error('Không mở được tiến trình máy chủ.');
    con.set(ma, c); c.once('exit', () => con.delete(ma)); return { pid: c.pid, ma, batDau: Date.now() };
  } finally { fs.closeSync(ra); fs.closeSync(loi); }
}
const doiChet = async (pid, ms) => { for (const het = Date.now() + ms; song(pid);) { if (Date.now() > het) return false; await cho(100); } return true; };
// Tat em truoc, qua han moi giet; giet thi phai nhan dien lai. Tra ve true khi tat em
async function dong(r, tepTat, han = 20000) {
  if (!song(r.pid)) return true;
  if (!await laCuaTa(r)) return true; // so tien trinh da sang tay chuong trinh khac: may chu cua ta khong con
  fs.writeFileSync(tepTat, r.ma, { mode: 0o600 });
  try {
    if (await doiChet(r.pid, han)) return true;
    if (await laCuaTa(r)) { process.kill(r.pid, 'SIGKILL'); if (!await doiChet(r.pid, 10000)) throw new Error(`Không tắt được tiến trình ${r.pid}.`); }
    return false;
  } finally { fs.rmSync(tepTat, { force: true }); }
}
// May chu mo tay (khong qua cong cu): chi tat khi cong do tra loi dung kieu OmegaVI dong lenh la node chay server.js hay dev.js,
// va chinh tien trinh nghe cong do dang mo co so du lieu cua may nay (tepDb)
async function dongNgoai(cong, host, tepDb) {
  if (!(await thamDo(cong, host)).laOmega) throw new Error(`Chương trình ở cổng ${cong} không phải máy chủ OmegaVI, công cụ không tắt.`);
  const mo = await aiMo(tepDb), hai = (await aiNghe(cong, host)).filter(p => mo.includes(p));
  if (hai.length !== 1) throw new Error(`Máy chủ ở cổng ${cong} không phải tiến trình đang mở dữ liệu của máy này, công cụ không tắt.`);
  const pid = hai[0], l = await dongLenh(pid);
  if (pid === process.pid || !/\bnode(\.exe)?\b/i.test(l) || !/(^|[\\/\s"])(server|dev)\.js("|\s|$)/.test(l)) throw new Error(`Không nhận ra chắc chắn tiến trình ở cổng ${cong}. Hãy tự tắt ở cửa sổ đã mở nó.`);
  process.kill(pid, 'SIGTERM'); // Windows: giet ngang, WAL cua SQLite tu lanh khi mo lai
  if (!await doiChet(pid, 20000)) throw new Error(`Đã gửi lệnh tắt nhưng tiến trình ${pid} chưa dừng.`);
  return pid;
}
module.exports = { bienBo, nhacBo, song, mo, dong, dongNgoai, laCuaTa, aiNghe, aiMo, dongLenh, thamDo, congTrong, cho };
