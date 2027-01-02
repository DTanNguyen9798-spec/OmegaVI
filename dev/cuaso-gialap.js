// CHI BAN DEV. So MO PHONG cho tong cuoc, so nguoi tung cua va thong bao no hu gia, de xem bo cuc.
// Ban LIVE khong duoc chua tep nay (test/cuaso.test.js). So o day chi de hien: khong dung rnd(), khong dung toi ket qua, chip, vi hay ti le.
(() => {
  // [tro]: tong cuoi van cua tung cua (chip), do lech nhip giua cac tro (giay)
  const VAN = { taixiu: [{ tai: 3.4e8, xiu: 3.2e8 }, 0], sicbo: [{ tai: 1.3e8, xiu: 1.2e8 }, 11], baucua: [{ nai: 4.2e7, bau: 5.1e7, ga: 3.8e7, ca: 4.6e7, cua: 4.9e7, tom: 4.0e7 }, 23],
    xocdia: [{ chan: 2.6e8, le: 2.5e8, do3: 3.1e7, trang3: 3.0e7, do4: 8e6, trang4: 7e6 }, 31], longho: [{ d: 1.9e8, t: 1.8e8, h: 2.1e7 }, 5] };
  const DAT = 30, MO = 8, NHIP = .7; // giay nhan cuoc, giay mo, giay moi lan so nhay
  const bam = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 15, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
  // Ham cua gio, nen o sanh va trong ban cung mot so. Trong mot van so chi tang
  function so(tro, luc = Date.now()) {
    const [cua, lech] = VAN[tro] ?? [];
    if (!cua) return null;
    const t = luc / 1000 + lech, van = Math.floor(t / (DAT + MO)), giay = t - van * (DAT + MO), buoc = Math.floor(DAT / NHIP), b = Math.min(buoc, Math.floor(giay / NHIP));
    const ra = {};
    for (const k in cua) {
      const khoa = `${tro}|${van}|${k}`, p = (b + 1 + .8 * bam(`${khoa}|${b}`)) / (buoc + 1.8), cuoi = cua[k] * (.7 + .6 * bam(khoa));
      const tong = Math.round(cuoi * (.08 + .92 * p ** .75));
      ra[k] = [tong, Math.max(1, Math.round(tong / (cuoi / (40 + 600 * Math.min(1, cuoi / 3e8)))))];
    }
    return { cua: ra, con: giay < DAT ? Math.ceil(DAT - giay) : null };
  }
  window.soGiaLap = so;
  window.cuaSo?.nguon(so);

  // Cam ket bam la THAT (congbang.js, may chu Dev): chi hien khi may chu dang giu chip va tra cam ket cho tro dang mo
  const coCam = new Set(['taixiu', 'sicbo', 'baucua', 'xocdia', 'longho', 'longhoni']); // longho (ban toi), longhoni: ban chung, cam ket cua van dang chay
  let cam = null, lanHoi = 0;
  async function veCam() {
    const dlg = document.getElementById('dlg'), tro = dlg?.open && /(?:^| )g-(\w+)/.exec(dlg.className)?.[1];
    if (!coCam.has(tro) || !window.choiMayChu?.co?.() || document.hidden) return;
    const than = document.getElementById('body'), chung = dlg.classList.contains('bc-chung'); // ban chung: cam ket cua van dang chay, khong phai cua tro choi mot minh
    // Ban vua ve lai (mat thanh) thi van truoc co the da dung cam ket cu: hoi lai, khong hien so cu
    if (cam?.tro !== tro || Date.now() - cam.luc > (chung ? 1500 : 5000) || !than.querySelector(':scope>.cs-cam')) {
      const lan = ++lanHoi;
      let ma = ''; try { ma = (await (await fetch(chung ? '/api/congbang/live?ban=' + tro : '/api/congbang/camket?tro=' + tro)).json()).camKet || ''; } catch { }
      if (lan !== lanHoi) return;
      cam = { tro, ma, luc: Date.now() };
      if (!dlg.open || !dlg.classList.contains('g-' + tro)) return;
    }
    let o = than.querySelector(':scope>.cs-cam');
    if (!cam.ma) return o?.remove();
    if (!o) {
      o = document.createElement('div'); o.className = 'cs-cam';
      o.innerHTML = '<b>Cam kết ván tới</b><code></code><button type="button">COPY</button>';
      o.lastChild.onclick = async e => { const n = e.currentTarget; try { await navigator.clipboard.writeText(n.previousSibling.textContent); n.textContent = 'Đã chép'; } catch { n.textContent = 'Không chép được'; } };
      than.append(o);
    }
    if (chung) o.firstChild.textContent = 'Cam kết ván này';
    if (o.children[1].textContent !== cam.ma) o.children[1].textContent = cam.ma;
  }
  setInterval(veCam, 800);

  // No hu gia: chi la bien bao (window.noHu, g/nohu.js), khong cong chip cho ai
  const TEN = ['thanhlong88', 'bac_ty_phu', 'haiyen_9x', 'vuatrochoi', 'locphat68', 'minhkhoi', 'sontung_pro', 'meomay2026', 'anhbasg', 'ngoctrinh7'];
  const TRO = ['thantai', 'khongoc', 'denlong', 'trungthu', 'caoboi', 'movang', 'rongbien', 'xuongkeo', 'vuontrai', 'ruong'];
  const lay = l => l[Math.floor(Math.random() * l.length)];
  let n = 0;
  const gia = () => ({ id: 'gia' + ++n, ten: lay(TEN), tro: lay(TRO), chip: Math.round(5 + Math.random() ** 3 * 800) * 100000 });
  window.noHuGia = gia;
  const hen = ms => setTimeout(() => { if (!document.hidden) window.noHu?.(gia()); hen(25000 + Math.random() * 25000); }, ms);
  hen(6000);
})();
