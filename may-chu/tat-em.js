// Nap truoc may chu (node -r) khi cong cu dieu khien mo no. Windows khong gui duoc SIGTERM cho tien trinh khac (chi giet ngang),
// nen cong cu ghi mot tep co ma rieng; thay tep do thi tu phat SIGTERM de may chu dong van, dong co so du lieu nhu binh thuong.
const fs = require('node:fs'), { isMainThread } = require('node:worker_threads');
const tep = process.env.OMEGAVI_TEP_TAT, ma = process.env.OMEGAVI_MA_TAT;
delete process.env.OMEGAVI_TEP_TAT; delete process.env.OMEGAVI_MA_TAT; // tien trinh con (sao luu) khong duoc nhan lenh nay
if (isMainThread && tep && ma) {
  const hen = setInterval(() => {
    let s; try { s = fs.readFileSync(tep, 'utf8').trim(); } catch { return; }
    if (s !== ma) return;
    clearInterval(hen); try { fs.rmSync(tep, { force: true }); } catch {}
    if (process.listenerCount('SIGTERM')) process.emit('SIGTERM', 'SIGTERM'); else process.exit(0);
  }, 300);
  hen.unref();
}
