// Do dung chung de test chay duoc ca tren Windows lan Linux. Khong phai bai kiem.
const fs = require('node:fs'), os = require('node:os'), path = require('node:path'), WIN = process.platform === 'win32';

// Xoa thu muc tam khi bai xong. Windows khong xoa duoc khi tep SQLite con mo (EPERM), ma loi trong t.after thi cac t.after sau (tat may chu) bi bo, ca bo test treo.
// Vay thi hoan toi luc tien trinh thoat; loi khac van nem ra.
const XOA = { recursive: true, force: true, maxRetries: 5, retryDelay: 100 };
const xoa = d => {
  try { fs.rmSync(d, XOA); } catch (e) {
    if (!WIN || !['EPERM', 'EBUSY', 'ENOTEMPTY'].includes(e.code)) throw e;
    process.once('exit', () => { try { fs.rmSync(d, XOA); } catch {} });
  }
};
const xoaSau = (t, d) => t.after(() => xoa(d));

// Tien trinh con tu giet dung cho (SIGKILL). Windows bao ma 1, giong het luc nem loi, nen de lai dau truoc khi chet; ben cha doi (pid, ma, tin hieu) thanh 'SIGKILL' khi co dau.
const dau = pid => path.join(os.tmpdir(), `ov-tugiet-${pid}`);
if (WIN) fs.rmSync(dau(process.pid), { force: true }); // dau cu cua tien trinh khac trung pid
const tuGiet = () => { if (WIN) fs.writeFileSync(dau(process.pid), ''); process.kill(process.pid, 'SIGKILL'); for (;;); };
const maChet = (pid, ma, tin) => { if (!WIN || tin || !fs.existsSync(dau(pid))) return tin ?? ma; fs.rmSync(dau(pid)); return ma === 1 ? 'SIGKILL' : ma; };

module.exports = { xoa, xoaSau, tuGiet, maChet };
