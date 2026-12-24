// Chi ban DEV (dev.js): cam ket bam truoc van, lo hat sau van. choi.js lay so tu day nen nguoi choi tinh lai duoc.
//   Truoc van may chu cong bo camKet = SHA-256(hat). Trinh duyet gop them hatKhach cua minh luc dat. Van xong moi tra hat.
//   Van sap san (kich ban, ep bai) hay quan tri ngoi ghe may danh thi danh dau ep: KHONG duoc goi la da kiem chung.
// Gioi han: hat nam trong co so du lieu, ai mo duoc tep do thi doc duoc. Cach nay chi chung minh so khong bi doi sau khi cam ket.
const crypto = require('node:crypto');
const T = require('./congbang-tinh.js');
const GIU_SO = 5000; // so lan rut nhieu nhat ghi lai (me ca dai)

const bam = hat => crypto.createHash('sha256').update(hat).digest('hex');
function soThu(hat, hatKhach, i, n) {
  for (let k = 0; ; k++) { const v = T.chon(crypto.createHmac('sha256', hat).update(T.thu(hatKhach, i, k)).digest(), n); if (v !== null) return v; }
}

function taoCongBang({ store: { db, q }, Err }) {
  db.exec('CREATE TABLE IF NOT EXISTS cb_cam(pid INTEGER NOT NULL, tro TEXT NOT NULL, hat TEXT NOT NULL, PRIMARY KEY(pid, tro)) WITHOUT ROWID');
  function hatCho(pid, tro) {
    const co = q('SELECT hat FROM cb_cam WHERE pid = ? AND tro = ?').get(pid, tro);
    if (co) return co.hat;
    const hat = crypto.randomBytes(32).toString('hex'); q('INSERT INTO cb_cam VALUES(?, ?, ?)').run(pid, tro, hat);
    return hat;
  }
  const camKet = (pid, tro) => bam(hatCho(pid, tro));
  return {
    camKet,
    // Mo van: dung hat da cam ket va bo no khoi hang cho (moi hat mot van). Chay trong giao dich cua van nen van hong thi hat con nguyen
    lay(pid, tro, cuoc) {
      const hat = hatCho(pid, tro), ck = bam(hat), k = cuoc?.hatKhach;
      if (cuoc?.camKet !== undefined && cuoc.camKet !== ck) throw new Err(400, 'Cam kết vừa đổi. Đặt lại.');
      q('DELETE FROM cb_cam WHERE pid = ? AND tro = ?').run(pid, tro);
      return { hat, camKet: ck, hatKhach: typeof k === 'string' && /^[\w-]{1,64}$/.test(k) ? k : '', thay: cuoc?.camKet === ck, i: 0, rut: [] };
    },
    so(st, n) { const v = soThu(st.hat, st.hatKhach, st.i++, n); if (st.rut.length < GIU_SO) st.rut.push([n, v]); return v; },
    // Van con do: chi cam ket, khong lo hat
    dong: (st, ep) => ({ camKet: st.camKet, hatKhach: st.hatKhach, thay: st.thay, ...(ep && { ep: true }) }),
    mo: (pid, tro, st, ep) => ({ camKet: st.camKet, hat: st.hat, hatKhach: st.hatKhach, thay: st.thay, rut: st.rut, ...(st.i > st.rut.length && { cat: true }), ...(ep && { ep: true }), camKetSau: camKet(pid, tro) }),
  };
}
module.exports = { taoCongBang, bam, soThu };
