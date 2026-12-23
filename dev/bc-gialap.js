// Lich su GIA LAP cho trang Bao cao cua ban DEV tinh: 300 tai khoan may, 60 ngay (30 ngay xem va 30 ngay de so ky truoc).
// Chi nap trong goi DEV (docs/dang-do/goidevqt.sh). server.js khong phuc vu tep nay, Live va may chu that khong bao gio co so gia.
// So co dinh theo (may, ngay) nen mo lai trang van thay nhu cu. Khong luu gi vao localStorage.
(goc => {
  const SO_NGAY = 60;
  // Bam so nguyen -> [0, 1)
  const bam = (a, b = 0, c = 0) => {
    let h = 2166136261;
    for (const v of [a, b, c]) h = Math.imul(h ^ v, 16777619) ^ (h >>> 13);
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // Ti trong theo gio: thap rang sang, cao buoi toi
  const GIO = [4, 2, 1, 1, 1, 1, 2, 3, 4, 5, 5, 7, 9, 7, 5, 5, 6, 7, 8, 11, 13, 14, 11, 7];
  const chon = (ti, r) => { let t = r * ti.reduce((a, b) => a + b, 0); for (let i = 0; i < ti.length; i++) if ((t -= ti[i]) < 0) return i; return ti.length - 1; };

  function lichSu({ N, ID0, troDs, homNay, gio, cong }) {
    const dong = [], vao = new Map(), tiTro = troDs.map((_, i) => .2 + bam(i, 7) ** 2 * 3);
    for (let i = 1; i <= N; i++) {
      const id = ID0 + i, moiVao = bam(i, 1) < .35, tuoi = moiVao ? Math.floor(bam(i, 2) * SO_NGAY) : SO_NGAY + Math.floor(bam(i, 3) * 200);
      vao.set(id, cong(homNay, -tuoi));
      const sieng = .12 + .6 * bam(i, 4), muc = Math.round(500 * 200 ** bam(i, 5) / 500) * 500; // cuoc quen tay 500 toi 100.000 chip
      for (let lui = Math.min(SO_NGAY - 1, tuoi); lui >= 0; lui--) {
        const day = cong(homNay, -lui), thu = new Date(day + 'T12:00Z').getUTCDay(), he = (thu === 0 || thu === 6 ? 1.3 : thu === 5 ? 1.12 : 1) * (1.08 - lui / SO_NGAY * .25);
        const d = SO_NGAY - lui + Math.floor(Date.parse(day + 'T12:00Z') / 864e5); // khoa theo ngay lich
        if (bam(i, d, 11) > sieng * he) continue;
        const lan = 1 + chon([6, 3, 1], bam(i, d, 12));
        for (let k = 0; k < lan; k++) {
          const g = chon(GIO, bam(i, d, 20 + k)); if (!lui && g > gio) continue; // hom nay chi toi gio hien tai
          const van = 4 + Math.floor(bam(i, d, 30 + k) ** 2 * 70), cuoc = muc * (1 + Math.floor(bam(i, d, 40 + k) * 3)), dat = van * cuoc;
          // Trung binh tra 98% nhu may tu choi; it van thi dao dong manh
          const z = Math.sqrt(-2 * Math.log(bam(i, d, 50 + k) || 1e-9)) * Math.cos(2 * Math.PI * bam(i, d, 60 + k));
          const tra = Math.round(dat * Math.max(0, .98 + z * 1.1 / Math.sqrt(van)) / 500) * 500;
          dong.push({ day, gio: g, pid: id, tro: troDs[chon(tiTro, bam(i, d, 70 + k))], dat, tra, van });
        }
      }
    }
    return { dong, vao };
  }
  // Doi tac mau, tien tinh bang phan nghin dong nhu may chu
  function quangCao({ homNay, gio, cong, soNguoi }) {
    const qc = [];
    for (let lui = SO_NGAY - 1; lui >= 0; lui--) {
      const day = cong(homNay, -lui), d = Math.floor(Date.parse(day + 'T12:00Z') / 864e5), phan = lui ? 1 : (gio + 1) / 24, n = soNguoi[day] || 0;
      const hien = Math.round(n * (7 + 5 * bam(d, 81))), bamA = Math.round(hien * (.015 + .02 * bam(d, 82)));
      const hienB = Math.round(n * (4 + 4 * bam(d, 83))), bamB = Math.round(hienB * (.02 + .03 * bam(d, 84))), hienC = Math.round(n * (2 + 3 * bam(d, 85))), bamC = Math.round(hienC * (.03 + .04 * bam(d, 86)));
      qc.push({ day, ten: 'Đối tác mẫu A (theo tháng)', hien, bam: bamA, tien: Math.round(3e6 / 30 * phan) * 1000 },
        { day, ten: 'Đối tác mẫu B (theo lượt hiện)', hien: hienB, bam: bamB, tien: hienB * 25000 },
        { day, ten: 'Đối tác mẫu C (theo lượt bấm)', hien: hienC, bam: bamC, tien: bamC * 1500 * 1000 });
    }
    return qc;
  }

  const G = { SO_NGAY, lichSu, quangCao };
  if (typeof module === 'object' && module.exports) module.exports = G; else goc.BC_GIALAP = G;
})(typeof window === 'object' ? window : globalThis);
