// Bao cao nang (phat/bc, qt/bc, qt/bc/kytinh) tinh o luong phu, ket noi chi doc rieng, de nguoi choi khong phai cho. Chi DEV; phat-dev.js va baocao-dev.js goi (qt/bc qua store.bcNen).
// Moi co so du lieu mot hang, moi luc mot luong. Luong mo xong bao 'san' roi may chu moi giao viec: anh chup luon moi hon luc hoi,
// nen ai hoi giong het truoc luc giao thi dung chung lan do; hoi sau luc giao thi dung chung lan ke tiep, vi anh chup dang tinh co the cu hon.
const { Worker, isMainThread, workerData, parentPort } = require('node:worker_threads'), { DatabaseSync } = require('node:sqlite');
const VIEC = { phat: './phat-dev.js', kytinh: './baocao-dev.js', bc: './quantri.js' }; // moi tep co ham tinh(q, o), chi doc. quantri.js keo theo maychoi.js (cung nghe parentPort) nhung luc do viec da nhan xong
const HAN = 60000, CHO = 8; // mot lan chay toi da (ms), so viec khac nhau duoc xep hang

function moDoc(file) {
  const db = new DatabaseSync(file, { readOnly: true }); db.exec('PRAGMA busy_timeout=5000; PRAGMA query_only=ON; BEGIN'); // BEGIN: moi cau doc cung mot anh chup
  // Doc so lon nhu q cua server.js: BigInt roi doi ve Number
  const nho = new Map(), doi = r => { if (r) for (const k in r) if (typeof r[k] === 'bigint') r[k] = Number(r[k]); return r; };
  return { db, q: sql => { let s = nho.get(sql); if (!s) { const g = db.prepare(sql); g.setReadBigInts(true); nho.set(sql, s = { get: (...a) => doi(g.get(...a)), all: (...a) => g.all(...a).map(doi) }); } return s; } };
}

function moHang({ q, Err }, { han = HAN, toiDa = CHO } = {}) {
  const file = q("SELECT file FROM pragma_database_list WHERE name = 'main'").get().file, cho = [];
  let luong = null, bo = null, dong = false;
  const tat = () => new Err(503, 'Máy chủ đang tắt.');
  function ke() {
    if (luong || dong || !cho.length) return;
    const w = luong = new Worker(__filename, { workerData: { baoCao: file } }); let x = null, het = false;
    // Tra loi mot lan roi tat luong; cho cua luong chi trong lai khi no dung han ('exit'), nen khong bao gio co hai luong
    const xong = (k, v) => { if (het) return; het = true; clearTimeout(hen); (x ?? cho.shift())?.[k](v); w.terminate(); };
    const hen = setTimeout(() => xong('loi', new Err(503, `Báo cáo tính quá ${Math.ceil(han / 1000)} giây nên đã dừng. Chọn khoảng ngày ngắn hơn hoặc thử lại sau.`)), han);
    bo = () => { xong('loi', tat()); return w.terminate(); };
    w.on('message', m => { if (m.san) { if (!het) { x = cho.shift(); w.postMessage(x.khoa); } } else if (m.loi) xong('loi', new Error(`Luồng báo cáo lỗi: ${m.loi}`)); else xong('ok', m.kq); });
    w.once('error', e => xong('loi', e));
    w.once('exit', ma => { xong('loi', new Error(`Luồng báo cáo dừng giữa chừng (mã ${ma}).`)); luong = bo = null; ke(); });
  }
  return {
    // Tra ve Promise; co so du lieu trong bo nho (khong co tep) thi tinh ngay tai cho
    hoi(viec, o) {
      if (!file) return require(VIEC[viec]).tinh(q, o);
      if (dong) throw tat();
      const khoa = JSON.stringify([viec, o]); let x = cho.find(y => y.khoa === khoa);
      if (!x) {
        if (cho.length >= toiDa) throw new Err(503, 'Đang có nhiều báo cáo chờ tính, đợi một lát rồi thử lại.');
        x = { khoa }; x.hua = new Promise((ok, loi) => Object.assign(x, { ok, loi })); x.hua.catch(() => {}); // nguoi hoi co the da bo di
        cho.push(x); ke();
      }
      return x.hua;
    },
    async dong() { if (dong) return; dong = true; const p = bo?.(); for (const x of cho.splice(0)) x.loi(tat()); await p; },
  };
}
const HANG = new WeakMap(); // hai bao cao cung mot co so du lieu dung chung mot hang
const hangCua = (store, Err) => { let h = HANG.get(store.db); if (!h) HANG.set(store.db, h = moHang({ q: store.q, Err })); return h; };
module.exports = { hangCua, moHang, moDoc };

if (!isMainThread && workerData?.baoCao) {
  parentPort.once('message', khoa => {
    let tra; // dong tep roi moi tra loi, vi luong chinh tat luong nay ngay khi nhan
    try { const [viec, o] = JSON.parse(khoa), { db, q } = moDoc(workerData.baoCao); try { tra = { kq: require(VIEC[viec]).tinh(q, o) }; } finally { db.close(); } }
    catch (e) { tra = { loi: e.stack || String(e) }; }
    parentPort.postMessage(tra);
  });
  parentPort.postMessage({ san: true });
}
